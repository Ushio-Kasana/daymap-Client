use crate::api::{array_items, field_bool, field_f64, field_i64, field_string};
use crate::auth::{current_user, with_authenticated, AppState};
use crate::cache;
use crate::messages::{MessageError, PortalClient};
use crate::models::{AssignmentBundle, AssignmentDetail, AssignmentFile, AssignmentResult};
use reqwest::Client;
use serde_json::{json, Value};
use std::path::Path;
use std::time::Duration;
use tauri::{AppHandle, State};
use url::Url;

const UPLOAD_TIMEOUT_SECONDS: u64 = 300;

fn failure(text: impl Into<String>) -> MessageError {
    MessageError::Message(text.into())
}

/// Loads a task's detail, its class resources and the student's uploaded work.
pub async fn fetch_assignment(
    http: &Client,
    api_base: &str,
    token: &str,
    student_id: i64,
    task_id: i64,
) -> Result<AssignmentBundle, MessageError> {
    let portal = PortalClient::new(http.clone(), api_base)?;
    let student = student_id.to_string();
    let task = task_id.to_string();

    let detail_query = [("studentId", student.clone()), ("taskId", task.clone())];
    let resources_query = [("fileType", "1".to_string()), ("linkId", task.clone())];
    let submission_query = [("studentId", student), ("taskId", task)];

    let detail_future = portal.get(
        "/lms/api/assessment/gettaskandoutcomes",
        token,
        &detail_query,
    );
    let resources_future = portal.get("/lms/api/files/filelist", token, &resources_query);
    let submission_future = portal.get(
        "/lms/api/assessment/studentresults",
        token,
        &submission_query,
    );

    let (detail_response, resources_response, submission_response) =
        tokio::join!(detail_future, resources_future, submission_future);

    let detail_value = detail_response?;
    let resources_value = resources_response.unwrap_or(Value::Array(Vec::new()));
    let submission_value = submission_response.unwrap_or(Value::Null);

    // The portal returns the task under a lowercase "task" key; older
    // responses used "Task". Without this fallback every field silently
    // defaulted, which hid the description and the upload button.
    let detail_object = detail_value
        .get("Task")
        .or_else(|| detail_value.get("task"))
        .cloned()
        .unwrap_or_else(|| detail_value.clone());

    let detail = AssignmentDetail {
        id: field_i64(&detail_object, &["ID", "Id", "id", "TaskID"]).unwrap_or(task_id),
        name: field_string(&detail_object, &["Name", "name"])
            .unwrap_or_else(|| "Assignment".to_string()),
        description: field_string(&detail_object, &["Description", "description"]),
        class_name: field_string(&detail_object, &["ClassName", "className"]),
        class_code: field_string(&detail_object, &["ClassCode", "classCode"]),
        task_type: field_string(&detail_object, &["Type", "type"]),
        teacher_name: field_string(&detail_object, &["TeacherName", "teacherName"]),
        status: field_string(&detail_object, &["Status", "status"]),
        max_mark: field_f64(&detail_object, &["MaxMark", "maxMark"]),
        due_date: field_string(&detail_object, &["DueDate", "dueDate"]),
        set_date: field_string(&detail_object, &["SetDate", "setDate"]),
        work_received: field_string(&detail_object, &["WorkReceived", "workReceived"]),
        student_can_upload: field_bool(&detail_object, &["StudentCanUpload", "studentCanUpload"])
            .unwrap_or(false),
        student_can_delete_work: field_bool(
            &detail_object,
            &["StudentCanDeleteWork", "studentCanDeleteWork"],
        )
        .unwrap_or(false),
        overdue: field_bool(&detail_object, &["Overdue", "overdue"]).unwrap_or(false),
        marked: field_bool(&detail_object, &["Marked", "marked"]).unwrap_or(false),
        graded: field_bool(&detail_object, &["Graded", "graded"]).unwrap_or(false),
    };

    let resources = normalize_files(resources_value);
    let work = submission_value
        .get("Work")
        .or_else(|| submission_value.get("work"))
        .map(|value| normalize_files(value.clone()))
        .unwrap_or_default();
    let work_received = submission_value
        .get("WorkReceived")
        .or_else(|| submission_value.get("workReceived"))
        .and_then(Value::as_str)
        .map(str::to_string)
        .or(detail.work_received.clone());

    let mut result = read_result(&detail_object, &detail_value, &submission_value);
    if result.max_mark.is_none() {
        result.max_mark = detail.max_mark;
    }

    // Anything Daymap attaches to the submission as a result: marked work or
    // the similarity report as a file, when the school releases it that way.
    let results = submission_value
        .get("Results")
        .or_else(|| submission_value.get("results"))
        .map(|value| normalize_files(value.clone()))
        .unwrap_or_default()
        .into_iter()
        .filter(|file| file.name != "File")
        .collect();

    Ok(AssignmentBundle {
        detail,
        resources,
        work,
        work_received,
        result,
        results,
    })
}

/// Schools name released results and plagiarism checks differently, so keys are
/// matched case-insensitively. Every value is optional: whatever Daymap didn't
/// send simply isn't shown.
const MARK_KEYS: &[&str] = &[
    "mark",
    "awardedmark",
    "achievedmark",
    "studentmark",
    "resultmark",
    "finalmark",
    "grademark",
    "score",
];
const MAX_MARK_KEYS: &[&str] = &["maxmark", "maximummark", "outof", "totalmark"];
const GRADE_KEYS: &[&str] = &[
    "grade",
    "lettergrade",
    "resultgrade",
    "gradecode",
    "gradeletter",
    "band",
];
const SIMILARITY_KEYS: &[&str] = &[
    "similarity",
    "similarityscore",
    "similaritypercentage",
    "similarityindex",
    "plagiarism",
    "plagiarised",
    "plagiarismscore",
    "plagiarismpercentage",
    "originalityscore",
    "turnitinsimilarity",
];
const REPORT_KEYS: &[&str] = &[
    "reporturl",
    "reportlink",
    "similarityreport",
    "similarityreporturl",
    "turnitinreport",
    "turnitinreporturl",
    "originalityreport",
    "plagiarismreport",
    "report",
];

fn number_value(value: &Value) -> Option<f64> {
    match value {
        Value::Number(number) => number.as_f64(),
        Value::String(text) => text
            .trim()
            .trim_end_matches('%')
            .trim()
            .parse::<f64>()
            .ok(),
        _ => None,
    }
}

fn object_number(value: &Value, keys: &[&str]) -> Option<f64> {
    let object = value.as_object()?;
    for (key, entry) in object {
        if keys.contains(&key.to_lowercase().as_str()) {
            if let Some(number) = number_value(entry) {
                return Some(number);
            }
        }
    }
    None
}

fn nested_number(value: &Value, keys: &[&str], depth: u8) -> Option<f64> {
    if depth > 3 {
        return None;
    }
    if let Some(number) = object_number(value, keys) {
        return Some(number);
    }
    match value {
        Value::Object(object) => object
            .values()
            .find_map(|entry| nested_number(entry, keys, depth + 1)),
        Value::Array(items) => items
            .iter()
            .find_map(|entry| nested_number(entry, keys, depth + 1)),
        _ => None,
    }
}

/// Looks at the payload's own fields first, so a rubric criterion's mark nested
/// deeper down doesn't stand in for the overall result.
fn find_number(value: &Value, keys: &[&str]) -> Option<f64> {
    object_number(value, keys).or_else(|| nested_number(value, keys, 0))
}

fn object_text(value: &Value, keys: &[&str]) -> Option<String> {
    let object = value.as_object()?;
    for (key, entry) in object {
        if !keys.contains(&key.to_lowercase().as_str()) {
            continue;
        }
        let Some(text) = entry.as_str() else { continue };
        let text = text.trim();
        if !text.is_empty() {
            return Some(text.to_string());
        }
    }
    None
}

fn nested_text(value: &Value, keys: &[&str], depth: u8) -> Option<String> {
    if depth > 3 {
        return None;
    }
    if let Some(text) = object_text(value, keys) {
        return Some(text);
    }
    match value {
        Value::Object(object) => object
            .values()
            .find_map(|entry| nested_text(entry, keys, depth + 1)),
        Value::Array(items) => items
            .iter()
            .find_map(|entry| nested_text(entry, keys, depth + 1)),
        _ => None,
    }
}

fn find_text(value: &Value, keys: &[&str]) -> Option<String> {
    object_text(value, keys).or_else(|| nested_text(value, keys, 0))
}

/// Some responses carry the report only as a bare link, without a field name
/// that says what it is, so fall back to any link that mentions the check.
fn matching_url(value: &Value, depth: u8) -> Option<String> {
    const NEEDLES: &[&str] = &["turnitin", "similarity", "plagiar", "originality"];
    if depth > 4 {
        return None;
    }
    match value {
        Value::String(text) => {
            let lowered = text.to_lowercase();
            (lowered.starts_with("http") && NEEDLES.iter().any(|needle| lowered.contains(needle)))
                .then(|| text.clone())
        }
        Value::Object(object) => object
            .values()
            .find_map(|entry| matching_url(entry, depth + 1)),
        Value::Array(items) => items
            .iter()
            .find_map(|entry| matching_url(entry, depth + 1)),
        _ => None,
    }
}

/// Daymap reports an unreleased mark as `-1` (or similar), so anything outside
/// zero to the maximum is treated as "not marked yet" rather than as a mark.
fn valid_mark(mark: f64, max_mark: Option<f64>) -> Option<f64> {
    if mark < 0.0 {
        return None;
    }
    if max_mark.is_some_and(|max| max > 0.0 && mark > max) {
        return None;
    }
    Some(mark)
}

/// A similarity score is a percentage; anything outside that isn't one.
fn valid_similarity(value: f64) -> Option<f64> {
    (0.0..=100.0).contains(&value).then_some(value)
}

fn read_result(
    detail_object: &Value,
    detail_value: &Value,
    submission: &Value,
) -> AssignmentResult {
    let roots = [detail_object, detail_value, submission];
    let grade = roots.iter().find_map(|root| {
        // A numeric "Result" is a mark, not a letter grade.
        find_text(root, GRADE_KEYS)
            .filter(|text| number_value(&Value::String(text.clone())).is_none())
            .filter(|text| text.len() <= 24)
    });
    let max_mark = roots
        .iter()
        .find_map(|root| find_number(root, MAX_MARK_KEYS));
    let mark = roots
        .iter()
        .find_map(|root| find_number(root, MARK_KEYS))
        .and_then(|mark| valid_mark(mark, max_mark));
    let similarity = roots
        .iter()
        .find_map(|root| find_number(root, SIMILARITY_KEYS))
        .or_else(|| roots.iter().find_map(|root| similarity_number(root, 0)))
        .and_then(valid_similarity);
    AssignmentResult {
        mark,
        max_mark,
        grade,
        similarity,
        report_url: roots.iter().find_map(|root| {
            find_text(root, REPORT_KEYS)
                .filter(|text| text.starts_with("http"))
                .or_else(|| matching_url(root, 0))
        }),
    }
}

/// Similarity checks often arrive as a named object rather than a flat field,
/// such as `{"SimilarityReport": {"Percentage": 12, "Url": "…"}}`, so the
/// score inside a similarity-named object is read too.
fn similarity_number(value: &Value, depth: u8) -> Option<f64> {
    const NAMES: &[&str] = &[
        "similarity",
        "similarityreport",
        "turnitin",
        "turnitinreport",
        "plagiarism",
        "plagiarismreport",
        "originality",
        "originalityreport",
    ];
    const SCORE_KEYS: &[&str] = &["percentage", "percent", "score", "value", "similarity", "index"];
    if depth > 4 {
        return None;
    }
    match value {
        Value::Object(object) => {
            for (key, entry) in object {
                if !NAMES.contains(&key.to_lowercase().as_str()) {
                    continue;
                }
                if let Some(number) = number_value(entry) {
                    return Some(number);
                }
                if let Some(number) = nested_number(entry, SCORE_KEYS, 0) {
                    return Some(number);
                }
            }
            object
                .values()
                .find_map(|entry| similarity_number(entry, depth + 1))
        }
        Value::Array(items) => items
            .iter()
            .find_map(|entry| similarity_number(entry, depth + 1)),
        _ => None,
    }
}

pub(crate) fn normalize_files(value: Value) -> Vec<AssignmentFile> {
    array_items(
        value,
        &["Files", "files", "Items", "items", "Work", "work", "Results"],
    )
    .into_iter()
    .filter_map(|item| {
        let file_id = field_i64(
            &item,
            &["FileID", "FileId", "fileID", "fileId", "ID", "Id", "id"],
        );
        let name = field_string(
            &item,
            &["Name", "name", "FullName", "fullName", "FileName", "fileName"],
        )
        .unwrap_or_else(|| "File".to_string());
        let external_url = field_string(&item, &["URL", "Url", "url"])
            .filter(|link| file_id.is_none() && link.starts_with("http"));

        if file_id.is_none() && external_url.is_none() {
            return None;
        }

        Some(AssignmentFile {
            id: file_id,
            name,
            extension: extension_from_item(&item),
            description: field_string(&item, &["Description", "description"]),
            modified: field_string(&item, &["Modified", "ModifiedDate", "modified"]),
            external_url,
        })
    })
    .collect()
}

/// The type a file list entry carries, when it carries one at all. `Name` is
/// usually a title without an extension, so the rest of the entry is checked
/// for a type, a file name or a content type.
fn extension_from_item(item: &Value) -> Option<String> {
    for key in [
        "Extension",
        "extension",
        "FileExtension",
        "fileExtension",
        "ContentType",
        "contentType",
        "MimeType",
        "mimeType",
        "FileName",
        "fileName",
        "OriginalFileName",
        "originalFileName",
        "StoragePath",
        "storagePath",
    ] {
        let Some(value) = field_string(item, &[key]) else {
            continue;
        };
        let value = value.trim();
        if value.is_empty() {
            continue;
        }
        // A content type such as "application/pdf; charset=binary".
        let media_type = value.split(';').next().unwrap_or("").trim().to_lowercase();
        if media_type.contains('/') {
            if let Some(extension) = extension_for_mime(&media_type) {
                return Some(extension);
            }
        }
        if let Some(extension) = file_extension(value) {
            return Some(extension);
        }
        // A bare extension: "docx" or ".docx".
        if let Some(extension) = file_extension(&format!("file.{value}")) {
            return Some(extension);
        }
    }
    None
}

/// Progress event for a file the user asked to download.
const DOWNLOAD_EVENT: &str = "assignment-download-progress";

#[derive(Clone, serde::Serialize)]
#[serde(rename_all = "camelCase")]
struct DownloadProgress {
    file_id: i64,
    downloaded: u64,
    total: Option<u64>,
}

/// What the server reported about a file, so a destination that arrived
/// without an extension can be saved with its real type.
struct DownloadedFile {
    name: String,
    mime: String,
    /// The first bytes of the file, kept so its type can be recognised from
    /// them when the headers name nothing.
    head: Vec<u8>,
}

/// Streams a file to disk so the timetable can show byte progress, instead of
/// holding the whole response in memory until it finishes.
async fn fetch_file_to_path(
    app: &tauri::AppHandle,
    http: &Client,
    api_base: &str,
    token: &str,
    file_id: i64,
    destination: &str,
) -> Result<DownloadedFile, MessageError> {
    use tauri::Emitter;
    use tokio::io::AsyncWriteExt;

    let portal = PortalClient::new(http.clone(), api_base)?;
    let url = portal.url(&format!("/lms/api/files/file/{file_id}"))?;
    let mut response = portal
        .http
        .get(url)
        .bearer_auth(token)
        .send()
        .await
        .map_err(|_| failure("Couldn't download the file. Check your connection and try again."))?;
    if response.status().as_u16() == 401 {
        return Err(MessageError::Unauthorized);
    }
    if !response.status().is_success() {
        return Err(failure(format!(
            "Daymap returned HTTP {} for that file.",
            response.status().as_u16()
        )));
    }

    let name = header_text(&response, "content-disposition")
        .and_then(|value| filename_from_disposition(&value))
        .unwrap_or_default();
    let mime = header_text(&response, "content-type")
        .map(|value| value.split(';').next().unwrap_or("").trim().to_lowercase())
        .unwrap_or_default();

    let total = response.content_length().filter(|size| *size > 0);
    let mut file = if let Some(path) = crate::paths::local_path(destination) {
        tokio::fs::File::create(path)
            .await
            .map_err(|error| failure(format!("Couldn't save the file: {error}")))?
    } else {
        let file = crate::paths::open_write(app, destination)
            .map_err(|error| failure(format!("Couldn't save the file: {error}")))?;
        tokio::fs::File::from_std(file)
    };
    let mut downloaded = 0u64;
    let mut head: Vec<u8> = Vec::with_capacity(HINT_BYTES);
    let _ = app.emit(DOWNLOAD_EVENT, DownloadProgress { file_id, downloaded, total });

    while let Some(chunk) = response
        .chunk()
        .await
        .map_err(|_| failure("The download stopped part-way through."))?
    {
        file.write_all(&chunk)
            .await
            .map_err(|error| failure(format!("Couldn't save the file: {error}")))?;
        if head.len() < HINT_BYTES {
            let room = HINT_BYTES - head.len();
            head.extend_from_slice(&chunk[..chunk.len().min(room)]);
        }
        downloaded += chunk.len() as u64;
        let _ = app.emit(DOWNLOAD_EVENT, DownloadProgress { file_id, downloaded, total });
    }
    file.flush()
        .await
        .map_err(|error| failure(format!("Couldn't finish saving the file: {error}")))?;
    if downloaded == 0 {
        return Err(failure("Daymap returned an empty file."));
    }
    Ok(DownloadedFile { name, mime, head })
}

fn header_text(response: &reqwest::Response, name: &str) -> Option<String> {
    response
        .headers()
        .get(name)
        .and_then(|value| value.to_str().ok())
        .map(|value| value.trim().to_string())
        .filter(|value| !value.is_empty())
}

/// The file name a `Content-Disposition` header suggests, including the
/// percent-encoded `filename*` form.
fn filename_from_disposition(value: &str) -> Option<String> {
    let lower = value.to_lowercase();
    if let Some(index) = lower.find("filename*=") {
        let rest = &value[index + "filename*=".len()..];
        let encoded = rest.split(';').next().unwrap_or("").trim();
        // The charset and language come before the name: UTF-8''name.zip
        let encoded = encoded.splitn(3, '\'').nth(2).unwrap_or(encoded);
        let name = percent_decode(encoded);
        if !name.trim().is_empty() {
            return Some(name.trim().to_string());
        }
    }
    if let Some(index) = lower.find("filename=") {
        let rest = &value[index + "filename=".len()..];
        let name = rest.split(';').next().unwrap_or("").trim();
        let name = name.trim_matches('"').trim();
        if !name.is_empty() {
            return Some(name.to_string());
        }
    }
    None
}

fn percent_decode(value: &str) -> String {
    fn hex(byte: u8) -> Option<u8> {
        match byte {
            b'0'..=b'9' => Some(byte - b'0'),
            b'a'..=b'f' => Some(byte - b'a' + 10),
            b'A'..=b'F' => Some(byte - b'A' + 10),
            _ => None,
        }
    }
    let bytes = value.as_bytes();
    let mut decoded = Vec::with_capacity(bytes.len());
    let mut index = 0;
    while index < bytes.len() {
        if bytes[index] == b'%' && index + 2 < bytes.len() {
            if let (Some(high), Some(low)) = (hex(bytes[index + 1]), hex(bytes[index + 2])) {
                decoded.push(high * 16 + low);
                index += 3;
                continue;
            }
        }
        decoded.push(bytes[index]);
        index += 1;
    }
    String::from_utf8_lossy(&decoded).to_string()
}

/// The extension at the end of a file name, when it looks like one. Bare
/// numbers are turned down so "Game 1.2" is not read as a file type.
fn file_extension(name: &str) -> Option<String> {
    let base = name.rsplit(['/', '\\']).next()?;
    let (_, extension) = base.rsplit_once('.')?;
    let extension = extension.trim().to_lowercase();
    let valid = if extension == "7z" {
        true
    } else {
        extension.len() <= 12
            && extension.starts_with(|first: char| first.is_ascii_alphabetic())
            && extension.chars().all(|value| value.is_ascii_alphanumeric())
    };
    valid.then_some(extension)
}

/// The usual extension for a content type, for when the server sends neither a
/// name nor a useful one.
fn extension_for_mime(mime: &str) -> Option<String> {
    let extension = match mime.trim().to_lowercase().as_str() {
        "application/pdf" => "pdf",
        "application/msword" => "doc",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document" => "docx",
        "application/vnd.ms-excel" => "xls",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" => "xlsx",
        "application/vnd.ms-powerpoint" => "ppt",
        "application/vnd.openxmlformats-officedocument.presentationml.presentation" => "pptx",
        "application/zip" | "application/x-zip-compressed" => "zip",
        "application/vnd.rar" | "application/x-rar-compressed" => "rar",
        "application/x-7z-compressed" => "7z",
        "application/x-tar" => "tar",
        "text/plain" => "txt",
        "text/csv" => "csv",
        "text/html" => "html",
        "application/json" => "json",
        "application/rtf" => "rtf",
        "image/png" => "png",
        "image/jpeg" => "jpg",
        "image/gif" => "gif",
        "image/webp" => "webp",
        "image/heic" | "image/heif" => "heic",
        "video/mp4" => "mp4",
        "video/quicktime" => "mov",
        "audio/mpeg" => "mp3",
        "audio/wav" | "audio/x-wav" => "wav",
        "audio/mp4" | "audio/x-m4a" => "m4a",
        _ => return None,
    };
    Some(extension.to_string())
}

/// Gives a saved file the type the server reported when the user's chosen name
/// has none, so a downloaded "Game" becomes "Game.zip". A name already taken
/// is left alone: the new name gets a number instead.
fn save_with_type(path: &std::path::Path, file: &DownloadedFile) -> std::path::PathBuf {
    if path.extension().is_some() {
        return path.to_path_buf();
    }
    let extension = file_extension(&file.name)
        .or_else(|| sniff_extension(&file.head).map(str::to_string))
        .or_else(|| extension_for_mime(&file.mime));
    let Some(extension) = extension else {
        return path.to_path_buf();
    };
    let stem = path
        .file_name()
        .map(|value| value.to_string_lossy().to_string())
        .unwrap_or_default();
    if stem.is_empty() {
        return path.to_path_buf();
    }
    let folder = path
        .parent()
        .map(std::path::Path::to_path_buf)
        .unwrap_or_default();
    let mut candidate = path.with_extension(&extension);
    let mut index = 1;
    while candidate.exists() {
        candidate = folder.join(format!("{stem} ({index}).{extension}"));
        index += 1;
    }
    // Renaming can fail on a read-only folder; the file is still saved where
    // the user asked, so that is not worth failing the download over.
    if std::fs::rename(path, &candidate).is_err() {
        return path.to_path_buf();
    }
    candidate
}

/// Uploads student work through Daymap's SAS flow: ask Daymap for a
/// short-lived Azure Blob target, send the file straight there, then tell
/// Daymap the upload finished.
pub async fn send_work(
    http: &Client,
    api_base: &str,
    token: &str,
    student_id: i64,
    task_id: i64,
    file_name: &str,
    mime: &str,
    data: &[u8],
) -> Result<(), MessageError> {
    let portal = PortalClient::new(http.clone(), api_base)?;
    let sas = portal
        .get(
            "/lms/api/files/upload/sas/studentwork",
            token,
            &[
                ("studentId", student_id.to_string()),
                ("taskId", task_id.to_string()),
                ("fileName", file_name.to_string()),
                ("size", data.len().to_string()),
            ],
        )
        .await?;

    let account = field_string(&sas, &["account", "Account"])
        .ok_or_else(|| failure("Daymap didn't return an upload account."))?;
    let container = field_string(&sas, &["container", "Container"])
        .ok_or_else(|| failure("Daymap didn't return an upload container."))?;
    let blob_token = field_string(&sas, &["token", "Token"])
        .ok_or_else(|| failure("Daymap didn't return an upload token."))?;
    let storage_path = field_string(&sas, &["storagePath", "StoragePath"])
        .ok_or_else(|| failure("Daymap didn't return an upload path."))?;
    let file_id = field_i64(&sas, &["fileId", "FileId", "fileID", "FileID"])
        .ok_or_else(|| failure("Daymap didn't return the uploaded file's ID."))?;

    let mut base = Url::parse(&format!("https://{account}.blob.core.windows.net/"))
        .map_err(|_| failure("Couldn't build the upload address."))?;
    {
        let mut segments = base
            .path_segments_mut()
            .map_err(|_| failure("Couldn't build the upload address."))?;
        segments.push(&container);
        for part in storage_path.split('/').filter(|part| !part.is_empty()) {
            segments.push(part);
        }
    }
    // The SAS token is already URL-encoded, so append it verbatim instead of
    // letting the URL builder encode the percent signs a second time.
    let upload_url = Url::parse(&format!(
        "{}?{}",
        base.as_str().trim_end_matches('/'),
        blob_token
    ))
    .map_err(|_| failure("Couldn't build the upload address."))?;

    let response = portal
        .http
        .put(upload_url)
        .header("x-ms-blob-type", "BlockBlob")
        .header("x-ms-version", "2021-12-02")
        .header("Content-Type", mime)
        .header("x-ms-blob-content-type", mime)
        .body(data.to_vec())
        .timeout(Duration::from_secs(UPLOAD_TIMEOUT_SECONDS))
        .send()
        .await
        .map_err(|_| failure("Couldn't send the file. Check your connection and try again."))?;

    if !response.status().is_success() {
        return Err(failure(format!(
            "The upload was rejected (HTTP {}).",
            response.status().as_u16()
        )));
    }

    portal
        .post(
            "/lms/api/files/upload/success",
            token,
            &json!({ "fileId": file_id }),
        )
        .await?;
    Ok(())
}

fn student_id(session: &crate::models::StoredSession) -> Result<i64, MessageError> {
    session
        .user
        .daymap_id
        .filter(|id| *id > 0)
        .ok_or_else(|| failure("Daymap didn't return a student ID for this account."))
}

pub(crate) fn guess_mime(file_name: &str) -> String {
    let extension = Path::new(file_name)
        .extension()
        .map(|value| value.to_string_lossy().to_lowercase())
        .unwrap_or_default();
    match extension.as_str() {
        "pdf" => "application/pdf",
        "doc" => "application/msword",
        "docx" => "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "ppt" => "application/vnd.ms-powerpoint",
        "pptx" => "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        "xls" => "application/vnd.ms-excel",
        "xlsx" => "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "png" => "image/png",
        "jpg" | "jpeg" => "image/jpeg",
        "gif" => "image/gif",
        "webp" => "image/webp",
        "heic" => "image/heic",
        "txt" => "text/plain",
        "csv" => "text/csv",
        "rtf" => "application/rtf",
        "zip" => "application/zip",
        "mp4" => "video/mp4",
        "mov" => "video/quicktime",
        "mp3" => "audio/mpeg",
        "wav" => "audio/wav",
        _ => "application/octet-stream",
    }
    .to_string()
}

#[tauri::command]
pub async fn load_assignment(
    app: AppHandle,
    task_id: i64,
    refresh: Option<bool>,
    state: State<'_, AppState>,
) -> Result<AssignmentBundle, String> {
    let user = current_user(&state).ok_or_else(|| "You are not signed in.".to_string())?;
    // A task already saved in this run opens without another request.
    if !refresh.unwrap_or(false) {
        if let Some(bundle) = cache::assignment_fresh(&app, &user, task_id, state.started_at) {
            return Ok(bundle);
        }
    }
    let http = state.http.clone();
    let result = with_authenticated(state.inner(), move |session, token| {
        let http = http.clone();
        async move {
            let id = student_id(&session)?;
            fetch_assignment(&http, &session.api_base, &token, id, task_id).await
        }
    })
    .await;

    match result {
        Ok(bundle) => {
            let _ = cache::save_assignment(&app, &user, task_id, &bundle);
            Ok(bundle)
        }
        // Fall back to the saved copy so a task opened before still works offline.
        Err(error) => match cache::assignment(&app, &user, task_id) {
            Some(bundle) => Ok(bundle),
            None => Err(error),
        },
    }
}

#[tauri::command]
pub fn cached_assignment(
    app: AppHandle,
    task_id: i64,
    state: State<'_, AppState>,
) -> Result<Option<AssignmentBundle>, String> {
    let user = current_user(&state).ok_or_else(|| "You are not signed in.".to_string())?;
    Ok(cache::assignment(&app, &user, task_id))
}

#[tauri::command]
pub async fn download_assignment_file(
    app: tauri::AppHandle,
    file_id: i64,
    destination: String,
    state: State<'_, AppState>,
) -> Result<String, String> {
    if destination.trim().is_empty() {
        return Err("Choose where to save the file first.".to_string());
    }
    let http = state.http.clone();
    let task_app = app.clone();
    let target = destination.clone();
    let result = with_authenticated(state.inner(), move |session, token| {
        let http = http.clone();
        let task_app = task_app.clone();
        let target = target.clone();
        async move {
            fetch_file_to_path(
                &task_app,
                &http,
                &session.api_base,
                &token,
                file_id,
                &target,
            )
            .await
        }
    })
    .await;
    let local = crate::paths::local_path(&destination);
    match result {
        Ok(file) => {
            if let Some(path) = local.as_ref() {
                let saved = save_with_type(path, &file);
                Ok(saved.to_string_lossy().to_string())
            } else {
                Ok(crate::paths::saved_label(&app, &destination))
            }
        }
        Err(error) => {
            // Don't leave a half-written file behind after a failed download.
            // A save-dialog URI is owned by the system picker, so it is left as is.
            if let Some(path) = local.as_ref() {
                let _ = std::fs::remove_file(path);
            }
            Err(error)
        }
    }
}

/// Reads a file's real type without downloading it, so a row Daymap listed
/// without an extension can still show its badge.
#[tauri::command]
pub async fn file_extension_hint(
    file_id: i64,
    state: State<'_, AppState>,
) -> Result<String, String> {
    let http = state.http.clone();
    let extension: Result<String, String> = with_authenticated(state.inner(), move |session, token| {
        let http = http.clone();
        async move { hint_file_extension(&http, &session.api_base, &token, file_id).await }
    })
    .await;
    extension
}

/// The first bytes of a file, and no more: enough to recognise its type
/// without downloading it.
const HINT_BYTES: usize = 8192;

async fn hint_file_extension(
    http: &Client,
    api_base: &str,
    token: &str,
    file_id: i64,
) -> Result<String, MessageError> {
    let portal = PortalClient::new(http.clone(), api_base)?;
    let url = portal.url(&format!("/lms/api/files/file/{file_id}"))?;
    // A range request keeps this to one small response; a server that ignores
    // it still only has the first chunk read before the connection is dropped.
    let mut response = portal
        .http
        .get(url)
        .bearer_auth(token)
        .header(reqwest::header::RANGE, format!("bytes=0-{}", HINT_BYTES - 1))
        .timeout(Duration::from_secs(20))
        .send()
        .await
        .map_err(|_| failure("Couldn't reach Daymap."))?;
    if response.status().as_u16() == 401 {
        return Err(MessageError::Unauthorized);
    }
    if !response.status().is_success() && response.status().as_u16() != 206 {
        return Err(failure("Daymap didn't answer for that file."));
    }

    let from_name = header_text(&response, "content-disposition")
        .and_then(|value| filename_from_disposition(&value))
        .and_then(|name| file_extension(&name));
    let from_type = header_text(&response, "content-type")
        .map(|value| value.split(';').next().unwrap_or("").trim().to_lowercase())
        .and_then(|mime| extension_for_mime(&mime));
    let from_url = response
        .url()
        .path_segments()
        .and_then(|segments| segments.last())
        .and_then(file_extension);

    let mut head: Vec<u8> = Vec::with_capacity(HINT_BYTES);
    while head.len() < HINT_BYTES {
        match response.chunk().await {
            Ok(Some(chunk)) => {
                let room = HINT_BYTES - head.len();
                head.extend_from_slice(&chunk[..chunk.len().min(room)]);
            }
            Ok(None) => break,
            Err(_) => break,
        }
    }
    // The rest of the file is not wanted; letting go of the response closes the
    // connection instead of finishing the download.
    drop(response);

    if let Some(extension) = from_name {
        return Ok(extension);
    }
    // The bytes themselves are the most reliable answer: Daymap's own headers
    // carry no file name or send `application/octet-stream`.
    if let Some(extension) = sniff_extension(&head) {
        return Ok(extension.to_string());
    }
    if let Some(extension) = from_type {
        return Ok(extension);
    }
    Ok(from_url.unwrap_or_default())
}

/// The type a file announces in its opening bytes. Office files are zip
/// archives, so their part names separate docx, xlsx and pptx from a plain zip.
fn sniff_extension(bytes: &[u8]) -> Option<&'static str> {
    if bytes.starts_with(b"%PDF") {
        return Some("pdf");
    }
    if bytes.starts_with(b"PK\x03\x04") {
        if contains_bytes(bytes, b"word/") {
            return Some("docx");
        }
        if contains_bytes(bytes, b"xl/") {
            return Some("xlsx");
        }
        if contains_bytes(bytes, b"ppt/") {
            return Some("pptx");
        }
        return Some("zip");
    }
    if bytes.starts_with(&[0x89, b'P', b'N', b'G', 0x0D, 0x0A, 0x1A, 0x0A]) {
        return Some("png");
    }
    if bytes.starts_with(&[0xFF, 0xD8, 0xFF]) {
        return Some("jpg");
    }
    if bytes.starts_with(b"GIF87a") || bytes.starts_with(b"GIF89a") {
        return Some("gif");
    }
    if bytes.starts_with(b"BM") {
        return Some("bmp");
    }
    if bytes.len() >= 12 && &bytes[0..4] == b"RIFF" {
        return match &bytes[8..12] {
            b"WEBP" => Some("webp"),
            b"WAVE" => Some("wav"),
            b"AVI " => Some("avi"),
            _ => None,
        };
    }
    if bytes.len() >= 12 && &bytes[4..8] == b"ftyp" {
        return match &bytes[8..12] {
            b"qt  " => Some("mov"),
            b"heic" | b"heix" | b"heim" | b"heis" | b"mif1" | b"msf1" => Some("heic"),
            b"avif" => Some("avif"),
            b"M4A " | b"M4B " => Some("m4a"),
            _ => Some("mp4"),
        };
    }
    if bytes.starts_with(b"OggS") {
        return Some("ogg");
    }
    if bytes.starts_with(b"fLaC") {
        return Some("flac");
    }
    if bytes.starts_with(b"ID3") {
        return Some("mp3");
    }
    if bytes.len() > 1 && bytes[0] == 0xFF && (bytes[1] & 0xE0) == 0xE0 {
        return Some("mp3");
    }
    if bytes.starts_with(b"Rar!") {
        return Some("rar");
    }
    if bytes.starts_with(&[0x37, 0x7A, 0xBC, 0xAF, 0x27, 0x1C]) {
        return Some("7z");
    }
    if bytes.starts_with(&[0x1F, 0x8B]) {
        return Some("gz");
    }
    if bytes.len() > 262 && &bytes[257..262] == b"ustar" {
        return Some("tar");
    }
    if bytes.starts_with(b"SQLite format 3") {
        return Some("sqlite");
    }
    None
}

fn contains_bytes(haystack: &[u8], needle: &[u8]) -> bool {
    haystack
        .windows(needle.len())
        .any(|window| window == needle)
}

/// Opens a file the user just downloaded, from the completion popup.
#[tauri::command]
pub fn open_downloaded_file(path: String) -> Result<(), String> {
    let path = std::path::PathBuf::from(&path);
    if !path.is_file() {
        return Err("That file is no longer there. Download it again.".to_string());
    }
    open::that_detached(&path).map_err(|error| format!("Couldn't open the file: {error}"))
}

/// Opens the folder that holds a downloaded file.
#[tauri::command]
pub fn open_downloaded_folder(path: String) -> Result<(), String> {
    let path = std::path::PathBuf::from(&path);
    let folder = if path.is_dir() {
        path
    } else {
        path.parent()
            .map(std::path::Path::to_path_buf)
            .ok_or_else(|| "That file is no longer there.".to_string())?
    };
    if !folder.is_dir() {
        return Err("That folder is no longer there.".to_string());
    }
    open::that_detached(&folder).map_err(|error| format!("Couldn't open the folder: {error}"))
}

#[tauri::command]
pub async fn upload_assignment_file(
    app: AppHandle,
    task_id: i64,
    path: String,
    mime: Option<String>,
    state: State<'_, AppState>,
) -> Result<(), String> {
    let file_name = crate::paths::file_name(&path)
        .ok_or_else(|| "That file has no name.".to_string())?;
    let data = crate::paths::read_bytes(&app, &path)
        .map_err(|error| format!("Couldn't read the selected file: {error}"))?;
    if data.is_empty() {
        return Err("The selected file is empty.".to_string());
    }
    let mime = mime
        .map(|value| value.trim().to_string())
        .filter(|value| !value.is_empty())
        .unwrap_or_else(|| guess_mime(&file_name));

    let http = state.http.clone();
    with_authenticated(state.inner(), move |session, token| {
        let http = http.clone();
        let file_name = file_name.clone();
        let mime = mime.clone();
        let data = data.clone();
        async move {
            let id = student_id(&session)?;
            send_work(
                &http,
                &session.api_base,
                &token,
                id,
                task_id,
                &file_name,
                &mime,
                &data,
            )
            .await
        }
    })
    .await?;

    // The task detail now includes this upload, so the saved copy is dropped
    // rather than shown the next time it is opened.
    if let Some(user) = current_user(&state) {
        let _ = cache::forget_assignment(&app, &user, task_id);
    }
    Ok(())
}
