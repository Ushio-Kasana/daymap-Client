use crate::api::{field_bool, field_f64, field_i64, field_string};
use crate::auth::AppState;
use crate::canvas::{self, CanvasAccount};
use chrono::{Duration as ChronoDuration, Local, Utc};
use reqwest::{Client, Method, StatusCode};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::{HashMap, HashSet};
use std::time::Duration;
use tauri::{AppHandle, State};
use url::Url;

const MAX_ASSIGNMENT_COURSES: usize = 15;
const MAX_COURSE_PAGES: usize = 5;
const MAX_FILE_PAGES: usize = 5;
const MAX_CONTEXT_CHUNK: usize = 10;
const MAX_DOWNLOAD: u64 = 200 * 1024 * 1024;
const MAX_UPLOAD: u64 = 200 * 1024 * 1024;
/// Files up to this size are downloaded automatically for offline use.
const AUTO_CACHE_FILE_LIMIT: u64 = 2 * 1024 * 1024;

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CanvasCourseSummary {
    pub id: String,
    pub name: String,
    pub code: String,
    pub score: Option<String>,
    pub grade: Option<String>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CanvasTask {
    pub id: String,
    pub course_id: String,
    pub course_name: String,
    pub title: String,
    pub due_at: Option<String>,
    pub points: Option<f64>,
    pub html_url: Option<String>,
    pub description: Option<String>,
    pub submitted: bool,
    pub graded: bool,
    pub missing: bool,
    pub late: bool,
    pub score: Option<f64>,
    pub submission_types: Vec<String>,
    pub files: Vec<CanvasFile>,
    pub work: Vec<CanvasFile>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CanvasAnnouncement {
    pub id: String,
    pub title: String,
    pub message: String,
    pub posted_at: Option<String>,
    pub author: Option<String>,
    pub course_name: Option<String>,
    pub html_url: Option<String>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CanvasConversation {
    pub id: String,
    pub subject: String,
    pub preview: String,
    pub updated_at: Option<String>,
    pub unread: bool,
    pub people: Vec<String>,
    pub message_count: usize,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CanvasEvent {
    pub id: String,
    pub title: String,
    pub start_at: Option<String>,
    pub end_at: Option<String>,
    pub all_day: bool,
    pub location: Option<String>,
    pub description: Option<String>,
    pub course_name: Option<String>,
    pub html_url: Option<String>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CanvasDashboard {
    pub account: CanvasAccount,
    pub courses: Vec<CanvasCourseSummary>,
    pub tasks: Vec<CanvasTask>,
    pub announcements: Vec<CanvasAnnouncement>,
    pub conversations: Vec<CanvasConversation>,
    pub events: Vec<CanvasEvent>,
    pub fetched_at: String,
    pub partial: bool,
    /// True when this copy came from the offline cache rather than Canvas.
    #[serde(default)]
    pub offline: bool,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CanvasAttachment {
    pub name: String,
    pub url: Option<String>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CanvasThreadMessage {
    pub id: String,
    pub body: String,
    pub created_at: Option<String>,
    pub author: String,
    pub attachments: Vec<CanvasAttachment>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CanvasThread {
    pub id: String,
    pub subject: String,
    pub people: Vec<String>,
    pub messages: Vec<CanvasThreadMessage>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CanvasFile {
    pub id: String,
    pub name: String,
    pub url: Option<String>,
    pub size: Option<u64>,
    pub content_type: Option<String>,
    pub updated_at: Option<String>,
}

fn date_string(days_from_today: i64) -> String {
    (Local::now().date_naive() + ChronoDuration::days(days_from_today))
        .format("%Y-%m-%d")
        .to_string()
}

fn format_score(value: Option<&Value>) -> Option<String> {
    let value = value?;
    let number = match value {
        Value::Number(number) => number.as_f64()?,
        Value::String(text) => text.trim().parse::<f64>().ok()?,
        _ => return None,
    };
    if !number.is_finite() {
        return None;
    }
    let text = if number.fract().abs() < 0.05 {
        format!("{number:.0}")
    } else {
        format!("{number:.1}")
    };
    Some(format!("{text}%"))
}

fn stringish(value: Option<&Value>) -> Option<String> {
    match value? {
        Value::String(text) if !text.trim().is_empty() => Some(text.trim().to_string()),
        Value::Number(number) => Some(number.to_string()),
        _ => None,
    }
}

fn strip_html(input: &str) -> String {
    let mut out = String::new();
    let mut in_tag = false;
    for character in input.chars() {
        match character {
            '<' => in_tag = true,
            '>' => {
                in_tag = false;
                out.push(' ');
            }
            _ if !in_tag => out.push(character),
            _ => {}
        }
    }
    let decoded = out
        .replace("&nbsp;", " ")
        .replace("&amp;", "&")
        .replace("&lt;", "<")
        .replace("&gt;", ">")
        .replace("&quot;", "\"")
        .replace("&#39;", "'");
    let collapsed = decoded.split_whitespace().collect::<Vec<_>>().join(" ");
    if collapsed.chars().count() > 180 {
        format!("{}…", collapsed.chars().take(179).collect::<String>())
    } else {
        collapsed
    }
}

fn course_from(item: &Value) -> Option<CanvasCourseSummary> {
    let id = canvas::id_string(item)?;
    let name = field_string(item, &["name"]).unwrap_or_else(|| "Canvas course".to_string());
    let code = field_string(item, &["course_code", "code"]).unwrap_or_default();
    let mut score = None;
    let mut grade = None;
    if let Some(enrollments) = item.get("enrollments").and_then(Value::as_array) {
        let chosen = enrollments
            .iter()
            .find(|entry| field_string(entry, &["type"]).as_deref() == Some("student"))
            .or_else(|| enrollments.first());
        if let Some(enrollment) = chosen {
            score = format_score(enrollment.get("computed_current_score"))
                .or_else(|| format_score(enrollment.get("computed_final_score")));
            grade = stringish(enrollment.get("computed_current_grade"))
                .or_else(|| stringish(enrollment.get("computed_final_grade")));
        }
    }
    Some(CanvasCourseSummary {
        id,
        name,
        code,
        score,
        grade,
    })
}

fn files_from_attachments(value: Option<&Value>) -> Vec<CanvasFile> {
    value
        .and_then(Value::as_array)
        .map(|items| items.iter().filter_map(file_from).collect())
        .unwrap_or_default()
}

fn decode_html(input: &str) -> String {
    input
        .replace("&nbsp;", " ")
        .replace("&amp;", "&")
        .replace("&lt;", "<")
        .replace("&gt;", ">")
        .replace("&quot;", "\"")
        .replace("&#39;", "'")
}

fn attribute(tag: &str, name: &str) -> Option<String> {
    let lower = tag.to_ascii_lowercase();
    let needle = format!("{name}=");
    let mut from = 0usize;
    while let Some(offset) = lower[from..].find(&needle) {
        let start = from + offset;
        let boundary = tag[..start]
            .chars()
            .last()
            .map(|character| character.is_whitespace())
            .unwrap_or(true);
        from = start + needle.len();
        if !boundary {
            continue;
        }
        let rest = &tag[start + needle.len()..];
        let Some(quote) = rest.chars().next() else {
            continue;
        };
        if quote != '"' && quote != '\'' {
            continue;
        }
        let Some(end) = rest[1..].find(quote) else {
            continue;
        };
        return Some(decode_html(&rest[1..1 + end]));
    }
    None
}

/// Canvas file links come in several shapes: `/files/:id/download`,
/// `/courses/:course/files/:id?verifier=...&wrap=1` (a preview page), and the
/// API form `/api/v1/courses/:course/files/:id`. All of them can be turned
/// into the authenticated download route.
fn file_link(href: &str) -> Option<(String, String)> {
    let trimmed = href.trim();
    if trimmed.is_empty() {
        return None;
    }
    let cleaned = trimmed.split('#').next().unwrap_or(trimmed);
    let (origin, path_and_query) = if let Some(scheme) = cleaned.find("://") {
        let after_scheme = &cleaned[scheme + 3..];
        let slash = after_scheme.find('/').unwrap_or(after_scheme.len());
        (&cleaned[..scheme + 3 + slash], &after_scheme[slash..])
    } else {
        ("", cleaned)
    };
    let (raw_path, query) = match path_and_query.split_once('?') {
        Some((path, query)) => (path, query),
        None => (path_and_query, ""),
    };
    let mut path = raw_path.trim_end_matches('/').to_string();
    if path.is_empty() {
        return None;
    }
    let lower_path = path.to_ascii_lowercase();
    if let Some(rest) = lower_path.strip_prefix("/api/v1") {
        if rest.starts_with('/') {
            path = path["/api/v1".len()..].to_string();
        }
    }
    let path_for_match = path.to_ascii_lowercase();
    let files_pos = path_for_match.find("/files/")?;
    let after_files = &path[files_pos + "/files/".len()..];
    let id: String = after_files
        .chars()
        .take_while(|character| character.is_ascii_digit() || *character == '~')
        .collect();
    if id.is_empty() {
        return None;
    }
    let after_id = &after_files[id.len()..];
    let after_lower = after_id.to_ascii_lowercase();
    let tail_ok = match after_lower.chars().next() {
        None | Some('?') => true,
        Some('/') => {
            let segment = after_lower[1..].split('/').next().unwrap_or("");
            segment.is_empty() || segment == "download" || segment == "preview"
        }
        _ => false,
    };
    if !tail_ok {
        return None;
    }
    let base_path = &path[..files_pos + "/files/".len() + id.len()];
    let download_path = if after_lower.starts_with("/download") {
        base_path.to_string()
    } else {
        format!("{base_path}/download")
    };
    let mut pairs: Vec<String> = query
        .split('&')
        .filter(|part| !part.is_empty() && !part.to_ascii_lowercase().starts_with("wrap="))
        .map(str::to_string)
        .collect();
    if !pairs
        .iter()
        .any(|pair| pair.to_ascii_lowercase().starts_with("download_frd="))
    {
        pairs.push("download_frd=1".to_string());
    }
    let query_string = pairs.join("&");
    let mut url = if origin.is_empty() {
        if download_path.starts_with('/') {
            download_path
        } else {
            format!("/{download_path}")
        }
    } else {
        format!("{origin}{download_path}")
    };
    if !query_string.is_empty() {
        url.push('?');
        url.push_str(&query_string);
    }
    Some((id, url))
}

/// Teacher files on an assignment are usually uploaded into its brief, which
/// Canvas returns as links to the course's file routes.
fn description_files(html: &str) -> Vec<CanvasFile> {
    let mut files = Vec::new();
    let lower = html.to_ascii_lowercase();
    let mut cursor = 0usize;
    while let Some(offset) = lower[cursor..].find("<a") {
        let start = cursor + offset;
        let after_name = lower[start + 2..].chars().next();
        if !matches!(
            after_name,
            Some(' ') | Some('\t') | Some('\n') | Some('\r') | Some('>')
        ) {
            cursor = start + 2;
            continue;
        }
        let Some(end_offset) = lower[start..].find('>') else {
            break;
        };
        let end = start + end_offset;
        let tag = &html[start..=end];
        cursor = end + 1;
        let mut link = attribute(tag, "href").and_then(|href| file_link(&href));
        if link.is_none() {
            link = attribute(tag, "data-api-endpoint").and_then(|href| file_link(&href));
        }
        let Some((id, url)) = link else {
            continue;
        };
        if files.iter().any(|existing: &CanvasFile| existing.id == id) {
            continue;
        }
        let text_end = lower[cursor..]
            .find("</a>")
            .map(|index| cursor + index)
            .unwrap_or(cursor);
        let label = decode_html(&strip_html(&html[cursor..text_end]))
            .trim()
            .to_string();
        let title = attribute(tag, "title")
            .map(|value| decode_html(&value).trim().to_string())
            .unwrap_or_default();
        let name = if !label.is_empty() && !label.eq_ignore_ascii_case("download") {
            label
        } else if !title.is_empty() {
            title
        } else {
            format!("File {id}")
        };
        files.push(CanvasFile {
            id,
            name,
            url: Some(url),
            size: None,
            content_type: None,
            updated_at: None,
        });
    }
    files
}

fn task_from(item: &Value, course_id: &str, course_name: &str) -> Option<CanvasTask> {
    let id = canvas::id_string(item)?;
    let submission = item.get("submission");
    let workflow = submission
        .and_then(|value| field_string(value, &["workflow_state"]))
        .unwrap_or_default();
    let submitted_at = submission.and_then(|value| field_string(value, &["submitted_at"]));
    let score = submission.and_then(|value| field_f64(value, &["score"]));
    let graded = workflow == "graded" || score.is_some();
    let submitted = matches!(workflow.as_str(), "submitted" | "graded" | "pending_review")
        || submitted_at.is_some()
        || field_bool(item, &["has_submitted_submissions"]).unwrap_or(false);
    let missing = submission
        .and_then(|value| field_bool(value, &["missing"]))
        .unwrap_or(false);
    let late = submission
        .and_then(|value| field_bool(value, &["late"]))
        .unwrap_or(false);
    let submission_types = item
        .get("submission_types")
        .and_then(Value::as_array)
        .map(|types| {
            types
                .iter()
                .filter_map(|value| value.as_str().map(str::to_string))
                .collect()
        })
        .unwrap_or_default();
    let mut files = files_from_attachments(item.get("attachments"));
    if let Some(description) = field_string(item, &["description"]) {
        for file in description_files(&description) {
            if !files
                .iter()
                .any(|existing| existing.url == file.url || existing.id == file.id)
            {
                files.push(file);
            }
        }
    }
    let work = files_from_attachments(submission.and_then(|value| value.get("attachments")));
    Some(CanvasTask {
        id,
        course_id: course_id.to_string(),
        course_name: course_name.to_string(),
        title: field_string(item, &["name"]).unwrap_or_else(|| "Untitled assignment".to_string()),
        due_at: field_string(item, &["due_at"]),
        points: field_f64(item, &["points_possible"]),
        html_url: field_string(item, &["html_url"]),
        description: field_string(item, &["description"]),
        submitted,
        graded,
        missing,
        late,
        score,
        submission_types,
        files,
        work,
    })
}

fn course_name_for(context: Option<&str>, course_names: &HashMap<String, String>) -> Option<String> {
    context
        .and_then(|code| code.strip_prefix("course_"))
        .and_then(|id| course_names.get(id).cloned())
}

fn announcement_from(
    item: &Value,
    course_names: &HashMap<String, String>,
) -> Option<CanvasAnnouncement> {
    let id = canvas::id_string(item)?;
    let author = item
        .get("author")
        .and_then(|author| field_string(author, &["display_name", "name"]))
        .or_else(|| field_string(item, &["author_name", "user_name"]));
    let context = field_string(item, &["context_code"]);
    Some(CanvasAnnouncement {
        id,
        title: field_string(item, &["title"]).unwrap_or_else(|| "Announcement".to_string()),
        message: field_string(item, &["message"]).unwrap_or_default(),
        posted_at: field_string(item, &["posted_at"]),
        author,
        course_name: course_name_for(context.as_deref(), course_names),
        html_url: field_string(item, &["html_url"]),
    })
}

fn names_of(participants: Option<&Value>, account: &CanvasAccount) -> Vec<String> {
    let mut names = Vec::new();
    let Some(items) = participants.and_then(Value::as_array) else {
        return names;
    };
    for participant in items {
        let id = field_string(participant, &["id", "user_id"]);
        let name = field_string(participant, &["name", "full_name", "display_name"]);
        let is_self = id.as_deref() == Some(account.user_id.as_str())
            || name
                .as_deref()
                .map(|name| name.eq_ignore_ascii_case(&account.name))
                .unwrap_or(false);
        if is_self {
            continue;
        }
        if let Some(name) = name {
            if !names.contains(&name) {
                names.push(name);
            }
        }
    }
    names
}

fn conversation_from(item: &Value, account: &CanvasAccount) -> Option<CanvasConversation> {
    let id = canvas::id_string(item)?;
    let subject = field_string(item, &["subject"]).unwrap_or_else(|| "(No subject)".to_string());
    let preview = field_string(item, &["last_message"])
        .or_else(|| {
            item.get("messages")
                .and_then(Value::as_array)
                .and_then(|messages| messages.last())
                .and_then(|message| field_string(message, &["body"]))
                .map(|body| strip_html(&body))
        })
        .unwrap_or_default();
    let unread = field_string(item, &["workflow_state"]).as_deref() == Some("unread")
        || field_bool(item, &["unread"]).unwrap_or(false);
    let message_count = field_i64(item, &["message_count"])
        .map(|count| count.max(0) as usize)
        .or_else(|| {
            item.get("messages")
                .and_then(Value::as_array)
                .map(|messages| messages.len())
        })
        .unwrap_or(0);
    Some(CanvasConversation {
        id,
        subject,
        preview,
        updated_at: field_string(item, &["last_message_at"])
            .or_else(|| field_string(item, &["updated_at"])),
        unread,
        people: names_of(item.get("participants"), account),
        message_count,
    })
}

fn event_from(item: &Value, course_names: &HashMap<String, String>) -> Option<CanvasEvent> {
    let id = canvas::id_string(item)?;
    let start_at = field_string(item, &["start_at"]);
    let all_day = field_bool(item, &["all_day"])
        .unwrap_or_else(|| start_at.as_deref().map(|value| value.len() == 10).unwrap_or(false));
    let context = field_string(item, &["context_code"]);
    Some(CanvasEvent {
        id,
        title: field_string(item, &["title"]).unwrap_or_else(|| "Event".to_string()),
        start_at,
        end_at: field_string(item, &["end_at"]),
        all_day,
        location: field_string(item, &["location_name"]).or_else(|| field_string(item, &["location"])),
        description: field_string(item, &["description"]),
        course_name: course_name_for(context.as_deref(), course_names),
        html_url: field_string(item, &["html_url"]),
    })
}

async fn fetch_course_tasks(
    http: &Client,
    account: &CanvasAccount,
    token: &str,
    course_id: &str,
    course_name: &str,
) -> Result<Vec<CanvasTask>, String> {
    let url = canvas::api_url(
        account,
        &format!("api/v1/courses/{course_id}/assignments"),
        &[
            ("per_page", "100".to_string()),
            ("include[]", "submission".to_string()),
        ],
    )?;
    let items = canvas::canvas_get_all(http, token, url, 5).await?;
    let mut tasks: Vec<CanvasTask> = items
        .iter()
        .filter_map(|item| task_from(item, course_id, course_name))
        .collect();
    enrich_linked_files(http, account, token, &mut tasks).await;
    Ok(tasks)
}

/// A link in an assignment brief often uses a label instead of the file name
/// (such as "Guide"). Canvas's file record has the real name and content type,
/// which gives the file its extension before it is listed or downloaded.
async fn enrich_linked_files(
    http: &Client,
    account: &CanvasAccount,
    token: &str,
    tasks: &mut [CanvasTask],
) {
    let mut requests = Vec::new();
    for (task_index, task) in tasks.iter().enumerate() {
        for (file_index, file) in task.files.iter().enumerate() {
            if file.size.is_none()
                && file.content_type.is_none()
                && file.id.chars().all(|character| character.is_ascii_digit())
            {
                requests.push((task_index, file_index, file.id.clone()));
            }
        }
    }
    if requests.is_empty() {
        return;
    }
    for chunk in requests.chunks(8) {
        let mut set = tokio::task::JoinSet::new();
        for (task_index, file_index, id) in chunk {
            let http = http.clone();
            let account = account.clone();
            let token = token.to_string();
            let id = id.clone();
            let task_index = *task_index;
            let file_index = *file_index;
            set.spawn(async move {
                let url = canvas::api_url(&account, &format!("api/v1/files/{id}"), &[])?;
                let (value, _) = canvas::canvas_json(&http, &token, Method::GET, url, None).await?;
                Ok::<_, String>((task_index, file_index, value))
            });
        }
        while let Some(result) = set.join_next().await {
            if let Ok(Ok((task_index, file_index, value))) = result {
                if let Some(task) = tasks.get_mut(task_index) {
                    if let Some(existing) = task.files.get_mut(file_index) {
                        if let Some(metadata) = file_from(&value) {
                            if extension_of(&existing.name).is_none()
                                && !metadata.name.is_empty()
                            {
                                existing.name = metadata.name;
                            }
                            if extension_of(&existing.name).is_none() {
                                if let Some(extension) = metadata
                                    .content_type
                                    .as_deref()
                                    .and_then(extension_for_mime)
                                {
                                    existing.name =
                                        format!("{}.{}", existing.name.trim_end_matches('.'), extension);
                                }
                            }
                            if metadata.url.is_some() {
                                existing.url = metadata.url;
                            }
                            if existing.size.is_none() {
                                existing.size = metadata.size;
                            }
                            if existing.content_type.is_none() {
                                existing.content_type = metadata.content_type;
                            }
                            if existing.updated_at.is_none() {
                                existing.updated_at = metadata.updated_at;
                            }
                        }
                    }
                }
            }
        }
    }
}

async fn fetch_conversations(
    http: &Client,
    account: &CanvasAccount,
    token: &str,
) -> Result<Vec<CanvasConversation>, String> {
    let url = canvas::api_url(
        account,
        "api/v1/conversations",
        &[
            ("per_page", "50".to_string()),
            ("scope", "inbox".to_string()),
        ],
    )?;
    let items = canvas::canvas_get_all(http, token, url, 2).await?;
    Ok(items
        .iter()
        .filter_map(|item| conversation_from(item, account))
        .collect())
}

async fn fetch_events(
    http: &Client,
    account: &CanvasAccount,
    token: &str,
    course_ids: &[String],
    course_names: &HashMap<String, String>,
) -> Result<Vec<CanvasEvent>, String> {
    let mut events = Vec::new();
    for chunk in course_ids.chunks(MAX_CONTEXT_CHUNK) {
        let mut query: Vec<(&str, String)> = vec![
            ("type", "event".to_string()),
            ("start_date", date_string(-14)),
            ("end_date", date_string(56)),
            ("per_page", "100".to_string()),
        ];
        for id in chunk {
            query.push(("context_codes[]", format!("course_{id}")));
        }
        let url = canvas::api_url(account, "api/v1/calendar_events", &query)?;
        let items = canvas::canvas_get_all(http, token, url, 3).await?;
        events.extend(
            items
                .iter()
                .filter_map(|item| event_from(item, course_names)),
        );
    }
    Ok(events)
}

async fn fetch_canvas_dashboard(
    http: Client,
    account: CanvasAccount,
    token: String,
) -> Result<CanvasDashboard, String> {
    let course_url = canvas::api_url(
        &account,
        "api/v1/courses",
        &[
            ("enrollment_state", "active".to_string()),
            ("include[]", "total_scores".to_string()),
            ("per_page", "100".to_string()),
        ],
    )?;
    let course_items = canvas::canvas_get_all(&http, &token, course_url, MAX_COURSE_PAGES).await?;
    let mut partial = false;
    let mut courses = Vec::new();
    let mut course_names: HashMap<String, String> = HashMap::new();
    for item in &course_items {
        if field_bool(item, &["access_restricted_by_date"]).unwrap_or(false) {
            partial = true;
            continue;
        }
        if let Some(course) = course_from(item) {
            course_names.insert(course.id.clone(), course.name.clone());
            courses.push(course);
        }
    }
    let course_ids: Vec<String> = courses.iter().map(|course| course.id.clone()).collect();

    // Assignments for up to fifteen courses, eight requests at a time. A
    // course that can't be read leaves the rest of the dashboard usable.
    let mut tasks = Vec::new();
    for chunk in courses.iter().take(MAX_ASSIGNMENT_COURSES).collect::<Vec<_>>().chunks(8) {
        let mut set = tokio::task::JoinSet::new();
        for course in chunk {
            let http = http.clone();
            let account = account.clone();
            let token = token.clone();
            let course_id = course.id.clone();
            let course_name = course.name.clone();
            set.spawn(async move {
                let result =
                    fetch_course_tasks(&http, &account, &token, &course_id, &course_name).await;
                result
            });
        }
        while let Some(result) = set.join_next().await {
            match result {
                Ok(Ok(mut course_tasks)) => tasks.append(&mut course_tasks),
                _ => partial = true,
            }
        }
    }
    tasks.sort_by(|left, right| match (left.due_at.as_deref(), right.due_at.as_deref()) {
        (Some(left), Some(right)) => left.cmp(right),
        (Some(_), None) => std::cmp::Ordering::Less,
        (None, Some(_)) => std::cmp::Ordering::Greater,
        (None, None) => left.title.to_lowercase().cmp(&right.title.to_lowercase()),
    });

    // Announcements in chunks of ten courses, with a per-course retry so one
    // restricted course can't hide the others' notices.
    let mut announcements = Vec::new();
    for chunk in course_ids.chunks(MAX_CONTEXT_CHUNK) {
        let mut query: Vec<(&str, String)> = vec![
            ("start_date", date_string(-90)),
            ("end_date", date_string(1)),
            ("per_page", "50".to_string()),
        ];
        for id in chunk {
            query.push(("context_codes[]", format!("course_{id}")));
        }
        let url = canvas::api_url(&account, "api/v1/announcements", &query)?;
        match canvas::canvas_get_all(&http, &token, url, 3).await {
            Ok(items) => announcements.extend(
                items
                    .iter()
                    .filter_map(|item| announcement_from(item, &course_names)),
            ),
            Err(_) => {
                for id in chunk {
                    let query: Vec<(&str, String)> = vec![
                        ("start_date", date_string(-90)),
                        ("end_date", date_string(1)),
                        ("per_page", "50".to_string()),
                        ("context_codes[]", format!("course_{id}")),
                    ];
                    let url = canvas::api_url(&account, "api/v1/announcements", &query)?;
                    match canvas::canvas_get_all(&http, &token, url, 2).await {
                        Ok(items) => announcements.extend(
                            items
                                .iter()
                                .filter_map(|item| announcement_from(item, &course_names)),
                        ),
                        Err(_) => partial = true,
                    }
                }
            }
        }
    }
    let mut seen = HashSet::new();
    announcements.retain(|item| seen.insert(item.id.clone()));
    announcements.sort_by(|left, right| right.posted_at.cmp(&left.posted_at));

    let mut conversations = match fetch_conversations(&http, &account, &token).await {
        Ok(items) => items,
        Err(_) => {
            partial = true;
            Vec::new()
        }
    };
    conversations.sort_by(|left, right| right.updated_at.cmp(&left.updated_at));

    let mut events = match fetch_events(&http, &account, &token, &course_ids, &course_names).await {
        Ok(items) => items,
        Err(_) => {
            partial = true;
            Vec::new()
        }
    };
    let mut seen_events = HashSet::new();
    events.retain(|item| seen_events.insert(item.id.clone()));
    events.sort_by(|left, right| left.start_at.cmp(&right.start_at));

    Ok(CanvasDashboard {
        account,
        courses,
        tasks,
        announcements,
        conversations,
        events,
        fetched_at: Utc::now().to_rfc3339(),
        partial,
        offline: false,
    })
}

fn dashboard_files(dashboard: &CanvasDashboard) -> Vec<CanvasFile> {
    let mut files = Vec::new();
    for task in &dashboard.tasks {
        files.extend(task.files.iter().cloned());
        files.extend(task.work.iter().cloned());
    }
    files
}

/// Downloads small files in the background so they open offline without
/// delaying the page that listed them.
fn queue_file_cache(
    app: &AppHandle,
    http: &Client,
    account: &CanvasAccount,
    token: &str,
    files: Vec<CanvasFile>,
) {
    if files.is_empty()
        || canvas::is_guest()
        || !crate::prefs::content_enabled(app)
        || !crate::prefs::files_enabled(app)
    {
        return;
    }
    let app = app.clone();
    let http = http.clone();
    let account = account.clone();
    let token = token.to_string();
    tauri::async_runtime::spawn(async move {
        cache_files(&app, &http, &account, &token, files).await;
    });
}

async fn cache_files(
    app: &AppHandle,
    http: &Client,
    account: &CanvasAccount,
    token: &str,
    files: Vec<CanvasFile>,
) {
    let mut seen = HashSet::new();
    let mut pending = Vec::new();
    for file in files {
        if file.id.is_empty() || file.url.is_none() || !seen.insert(file.id.clone()) {
            continue;
        }
        if file.size.is_some_and(|size| size > AUTO_CACHE_FILE_LIMIT) {
            continue;
        }
        if crate::canvas_cache::has_file(app, account, &file.id) {
            continue;
        }
        pending.push(file);
    }
    for chunk in pending.chunks(4) {
        let mut set = tokio::task::JoinSet::new();
        for file in chunk {
            let http = http.clone();
            let account = account.clone();
            let token = token.to_string();
            let file = file.clone();
            set.spawn(async move {
                let Some(url) = file.url.clone() else {
                    return None;
                };
                let bytes = download_bytes(
                    &http,
                    &account,
                    &token,
                    &url,
                    AUTO_CACHE_FILE_LIMIT,
                )
                .await
                .ok()?;
                Some((file, bytes))
            });
        }
        while let Some(result) = set.join_next().await {
            if let Ok(Some((file, bytes))) = result {
                let _ = crate::canvas_cache::save_file(app, account, &file, &bytes);
            }
        }
    }
}

/// Reads a Canvas file into memory, stopping as soon as it passes the size
/// limit instead of saving a file that is too large.
async fn download_bytes(
    http: &Client,
    account: &CanvasAccount,
    token: &str,
    url: &str,
    limit: u64,
) -> Result<Vec<u8>, String> {
    let target = if url.starts_with('/') {
        canvas::api_url_base(&account.base_url, url, &[])?
    } else {
        Url::parse(url.trim()).map_err(|_| "Canvas gave an invalid download link.".to_string())?
    };
    if target.scheme() != "https" {
        return Err("Canvas download links must use HTTPS.".to_string());
    }
    let mut request = http
        .get(target.clone())
        .header("Accept", "*/*")
        .timeout(Duration::from_secs(30));
    if canvas::same_canvas_host(account, &target) {
        request = request.header("Authorization", format!("Bearer {token}"));
    }
    let mut response = request
        .send()
        .await
        .map_err(|_| "Can't reach Canvas to download that file.".to_string())?;
    let status = response.status();
    if !status.is_success() {
        let text = response.text().await.unwrap_or_default();
        canvas::check_status(status, &text)?;
        return Err(format!("Canvas returned HTTP {}.", status.as_u16()));
    }
    if let Some(length) = response.content_length() {
        if length > limit {
            return Err("That file is larger than the offline file limit.".to_string());
        }
    }
    let mut bytes = Vec::new();
    while let Some(chunk) = response
        .chunk()
        .await
        .map_err(|_| "Canvas stopped sending the file.".to_string())?
    {
        if bytes.len() as u64 + chunk.len() as u64 > limit {
            return Err("That file is larger than the offline file limit.".to_string());
        }
        bytes.extend_from_slice(&chunk);
    }
    if bytes.is_empty() {
        return Err("Canvas returned an empty file.".to_string());
    }
    Ok(bytes)
}

/// A saved Canvas dashboard, painted before the live request or when offline.
#[tauri::command]
pub fn canvas_cached_dashboard(app: AppHandle) -> Result<Option<CanvasDashboard>, String> {
    if canvas::is_guest() {
        return Ok(None);
    }
    let Some(account) = canvas::load_account(&app)? else {
        return Ok(None);
    };
    Ok(crate::canvas_cache::dashboard(&app, &account))
}

#[tauri::command]
pub async fn canvas_dashboard(
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<CanvasDashboard, String> {
    let (account, token) = canvas::session(&app)?;
    let result =
        fetch_canvas_dashboard(state.http.clone(), account.clone(), token.clone()).await;
    match result {
        Ok(dashboard) => {
            let _ = crate::canvas_cache::save_dashboard(&app, &account, &dashboard);
            queue_file_cache(
                &app,
                &state.http,
                &account,
                &token,
                dashboard_files(&dashboard),
            );
            Ok(dashboard)
        }
        Err(error) => {
            // A rejected token still has to reach the screen so the user can
            // enter a new one; a connection failure falls back to the cache.
            if !canvas::is_token_error(&error) {
                if let Some(cached) = crate::canvas_cache::dashboard(&app, &account) {
                    return Ok(cached);
                }
            }
            Err(error)
        }
    }
}

fn thread_from(value: &Value, fallback_id: &str, account: &CanvasAccount) -> CanvasThread {
    let id = canvas::id_string(value).unwrap_or_else(|| fallback_id.to_string());
    let subject = field_string(value, &["subject"]).unwrap_or_else(|| "Canvas conversation".to_string());
    let participants = value.get("participants");
    let people = names_of(participants, account);
    let mut names_by_id: HashMap<String, String> = HashMap::new();
    if let Some(items) = participants.and_then(Value::as_array) {
        for participant in items {
            if let (Some(id), Some(name)) = (
                field_string(participant, &["id", "user_id"]),
                field_string(participant, &["name", "full_name", "display_name"]),
            ) {
                names_by_id.insert(id, name);
            }
        }
    }
    let mut messages: Vec<CanvasThreadMessage> = value
        .get("messages")
        .and_then(Value::as_array)
        .map(|items| {
            items
                .iter()
                .filter_map(|message| {
                    let id = canvas::id_string(message)?;
                    let author_id = field_string(message, &["author_id"]);
                    let author = if author_id.as_deref() == Some(account.user_id.as_str()) {
                        account.name.clone()
                    } else {
                        author_id
                            .as_deref()
                            .and_then(|id| names_by_id.get(id).cloned())
                            .unwrap_or_else(|| "Canvas user".to_string())
                    };
                    let attachments = message
                        .get("attachments")
                        .and_then(Value::as_array)
                        .map(|items| {
                            items
                                .iter()
                                .filter_map(|attachment| {
                                    let name = field_string(
                                        attachment,
                                        &["filename", "display_name", "name"],
                                    )
                                    .unwrap_or_else(|| "Attachment".to_string());
                                    Some(CanvasAttachment {
                                        name,
                                        url: field_string(attachment, &["url"]),
                                    })
                                })
                                .collect()
                        })
                        .unwrap_or_default();
                    Some(CanvasThreadMessage {
                        id,
                        body: field_string(message, &["body"]).unwrap_or_default(),
                        created_at: field_string(message, &["created_at"]),
                        author,
                        attachments,
                    })
                })
                .collect()
        })
        .unwrap_or_default();
    messages.sort_by(|left, right| {
        left.created_at
            .cmp(&right.created_at)
            .then_with(|| left.id.cmp(&right.id))
    });
    CanvasThread {
        id,
        subject,
        people,
        messages,
    }
}

#[tauri::command]
pub async fn canvas_thread(
    app: AppHandle,
    state: State<'_, AppState>,
    id: String,
) -> Result<CanvasThread, String> {
    let (account, token) = canvas::session(&app)?;
    let path = format!("api/v1/conversations/{id}");
    let url = canvas::api_url(&account, &path, &[])?;
    let value = match canvas::canvas_json(&state.http, &token, Method::GET, url, None).await {
        Ok((value, _)) => value,
        Err(error) => {
            if !canvas::is_token_error(&error) {
                if let Some(thread) = crate::canvas_cache::thread(&app, &account, &id) {
                    return Ok(thread);
                }
            }
            return Err(error);
        }
    };
    let thread = thread_from(&value, &id, &account);
    let _ = crate::canvas_cache::save_thread(&app, &account, &thread);
    // Best effort: the thread still opens if marking it read is refused.
    if let Ok(read_url) = canvas::api_url(&account, &path, &[]) {
        let _ = canvas::canvas_form(
            &state.http,
            &token,
            Method::PUT,
            read_url,
            &[("conversations[read]", "true")],
        )
        .await;
    }
    Ok(thread)
}

#[tauri::command]
pub async fn canvas_reply(
    app: AppHandle,
    state: State<'_, AppState>,
    id: String,
    body: String,
) -> Result<(), String> {
    let (account, token) = canvas::session(&app)?;
    if body.trim().is_empty() {
        return Err("Write a message before sending.".to_string());
    }
    let url = canvas::api_url(
        &account,
        &format!("api/v1/conversations/{id}/add_message"),
        &[],
    )?;
    canvas::canvas_form(&state.http, &token, Method::POST, url, &[("body", body.as_str())]).await?;
    Ok(())
}

fn extension_of(name: &str) -> Option<&str> {
    let base = name.rsplit(['/', '\\']).next().unwrap_or(name);
    let (_, extension) = base.rsplit_once('.')?;
    if extension.is_empty() || extension.len() > 5 {
        return None;
    }
    if !extension.chars().all(|character| character.is_ascii_alphanumeric()) {
        return None;
    }
    if extension.chars().all(|character| character.is_ascii_digit()) {
        return None;
    }
    Some(extension)
}

fn extension_for_mime(value: &str) -> Option<&'static str> {
    let mime = value.split(';').next().unwrap_or("").trim().to_ascii_lowercase();
    match mime.as_str() {
        "application/pdf" => Some("pdf"),
        "image/png" => Some("png"),
        "image/jpeg" => Some("jpg"),
        "image/gif" => Some("gif"),
        "image/webp" => Some("webp"),
        "application/msword" => Some("doc"),
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document" => Some("docx"),
        "application/vnd.ms-powerpoint" => Some("ppt"),
        "application/vnd.openxmlformats-officedocument.presentationml.presentation" => Some("pptx"),
        "application/vnd.ms-excel" => Some("xls"),
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" => Some("xlsx"),
        "text/plain" => Some("txt"),
        "text/csv" => Some("csv"),
        "application/zip" => Some("zip"),
        "audio/mpeg" => Some("mp3"),
        "video/mp4" => Some("mp4"),
        "video/quicktime" => Some("mov"),
        "application/json" => Some("json"),
        "text/html" => Some("html"),
        "application/rtf" => Some("rtf"),
        _ => None,
    }
}

fn file_from(item: &Value) -> Option<CanvasFile> {
    let id = canvas::id_string(item)?;
    let content_type = field_string(item, &["content-type", "content_type", "mime_class"]);
    let mut name = field_string(item, &["display_name"])
        .or_else(|| field_string(item, &["filename"]))
        .unwrap_or_else(|| "File".to_string());
    if extension_of(&name).is_none() {
        if let Some(extension) = content_type.as_deref().and_then(extension_for_mime) {
            name = format!("{}.{}", name.trim_end_matches('.'), extension);
        }
    }
    Some(CanvasFile {
        id,
        name,
        url: field_string(item, &["url"]),
        size: field_i64(item, &["size"])
            .filter(|size| *size >= 0)
            .map(|size| size as u64),
        content_type,
        updated_at: field_string(item, &["updated_at", "modified_at"]),
    })
}

fn files_from(items: Vec<Value>) -> Vec<CanvasFile> {
    let mut files: Vec<CanvasFile> = items.iter().filter_map(file_from).collect();
    files.sort_by(|left, right| right.updated_at.cmp(&left.updated_at));
    files
}

#[tauri::command]
pub async fn canvas_course_files(
    app: AppHandle,
    state: State<'_, AppState>,
    course_id: String,
) -> Result<Vec<CanvasFile>, String> {
    let (account, token) = canvas::session(&app)?;
    let url = canvas::api_url(
        &account,
        &format!("api/v1/courses/{course_id}/files"),
        &[("per_page", "100".to_string())],
    )?;
    match canvas::canvas_get_all(&state.http, &token, url, MAX_FILE_PAGES).await {
        Ok(items) => {
            let files = files_from(items);
            let _ = crate::canvas_cache::save_course_files(&app, &account, &course_id, &files);
            queue_file_cache(&app, &state.http, &account, &token, files.clone());
            Ok(files)
        }
        Err(error) => {
            if !canvas::is_token_error(&error) {
                if let Some(files) = crate::canvas_cache::course_files(&app, &account, &course_id) {
                    return Ok(files);
                }
            }
            Err(error)
        }
    }
}

#[tauri::command]
pub async fn canvas_my_files(
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<Vec<CanvasFile>, String> {
    let (account, token) = canvas::session(&app)?;
    let url = canvas::api_url(
        &account,
        "api/v1/users/self/files",
        &[("per_page", "100".to_string())],
    )?;
    match canvas::canvas_get_all(&state.http, &token, url, MAX_FILE_PAGES).await {
        Ok(items) => {
            let files = files_from(items);
            let _ = crate::canvas_cache::save_my_files(&app, &account, &files);
            queue_file_cache(&app, &state.http, &account, &token, files.clone());
            Ok(files)
        }
        Err(error) => {
            if !canvas::is_token_error(&error) {
                if let Some(files) = crate::canvas_cache::my_files(&app, &account) {
                    return Ok(files);
                }
            }
            Err(error)
        }
    }
}

fn mime_for(name: &str) -> &'static str {
    let extension = name
        .rsplit_once('.')
        .map(|(_, extension)| extension.to_ascii_lowercase())
        .unwrap_or_default();
    match extension.as_str() {
        "pdf" => "application/pdf",
        "png" => "image/png",
        "jpg" | "jpeg" => "image/jpeg",
        "gif" => "image/gif",
        "webp" => "image/webp",
        "doc" => "application/msword",
        "docx" => "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "ppt" => "application/vnd.ms-powerpoint",
        "pptx" => "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        "xls" => "application/vnd.ms-excel",
        "xlsx" => "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "txt" => "text/plain",
        "csv" => "text/csv",
        "zip" => "application/zip",
        "mp3" => "audio/mpeg",
        "mp4" => "video/mp4",
        "mov" => "video/quicktime",
        "json" => "application/json",
        "html" | "htm" => "text/html",
        "rtf" => "application/rtf",
        _ => "application/octet-stream",
    }
}

fn percent_decode(input: &str) -> String {
    let bytes = input.as_bytes();
    let mut out = Vec::with_capacity(bytes.len());
    let mut index = 0;
    while index < bytes.len() {
        if bytes[index] == b'%' && index + 2 < bytes.len() {
            if let Ok(hex) = std::str::from_utf8(&bytes[index + 1..index + 3]) {
                if let Ok(value) = u8::from_str_radix(hex, 16) {
                    out.push(value);
                    index += 3;
                    continue;
                }
            }
        }
        out.push(bytes[index]);
        index += 1;
    }
    String::from_utf8_lossy(&out).to_string()
}

fn disposition_extension(value: &str) -> Option<String> {
    let lower = value.to_ascii_lowercase();
    let candidate = if let Some(index) = lower.find("filename*=") {
        let rest = &value[index + "filename*=".len()..];
        let end = rest.find(';').unwrap_or(rest.len());
        let part = rest[..end].trim().trim_matches('"');
        let encoded = part.rsplit("''").next().unwrap_or(part);
        percent_decode(encoded)
    } else if let Some(index) = lower.find("filename=") {
        let rest = &value[index + "filename=".len()..];
        let end = rest.find(';').unwrap_or(rest.len());
        rest[..end].trim().trim_matches('"').to_string()
    } else {
        return None;
    };
    extension_of(&candidate).map(str::to_string)
}

fn upload_name(path: &str) -> String {
    std::path::Path::new(path)
        .file_name()
        .and_then(|name| name.to_str())
        .filter(|name| !name.is_empty())
        .unwrap_or("upload")
        .to_string()
}

fn resolve_location(base: &Url, location: &str) -> Result<Url, String> {
    let target = match Url::parse(location) {
        Ok(url) => url,
        Err(url::ParseError::RelativeUrlWithoutBase) => base
            .join(location)
            .map_err(|_| "Canvas gave an invalid upload address.".to_string())?,
        Err(_) => return Err("Canvas gave an invalid upload address.".to_string()),
    };
    if target.scheme() != "https" {
        return Err("Canvas sent an upload redirect that is not secure.".to_string());
    }
    Ok(target)
}

async fn finish_upload(
    account: &CanvasAccount,
    token: &str,
    client: &Client,
    upload_url: &Url,
    status: StatusCode,
    first_location: Option<String>,
    first_text: String,
) -> Result<String, String> {
    if status.is_success() {
        if let Ok(value) = serde_json::from_str::<Value>(&first_text) {
            if let Some(id) = canvas::id_string(&value) {
                return Ok(id);
            }
        }
    }
    if !status.is_success() && !status.is_redirection() {
        canvas::check_status(status, &first_text)?;
    }
    let mut base = upload_url.clone();
    let mut location = first_location;
    for _ in 0..6 {
        let Some(location_text) = location.take() else {
            break;
        };
        let next = resolve_location(&base, &location_text)?;
        let mut request = client.get(next.clone()).header("Accept", "application/json");
        if canvas::same_canvas_host(account, &next) {
            request = request.header("Authorization", format!("Bearer {token}"));
        }
        let response = request
            .send()
            .await
            .map_err(|_| "Can't reach Canvas to finish the upload.".to_string())?;
        let status = response.status();
        let next_location = response
            .headers()
            .get(reqwest::header::LOCATION)
            .and_then(|value| value.to_str().ok())
            .map(str::to_string);
        let body = response.text().await.unwrap_or_default();
        if status.is_redirection() {
            base = next;
            location = next_location;
            continue;
        }
        canvas::check_status(status, &body)?;
        if let Ok(value) = serde_json::from_str::<Value>(&body) {
            if let Some(id) = canvas::id_string(&value) {
                return Ok(id);
            }
        }
        return Err("Canvas uploaded the file but didn't return its id.".to_string());
    }
    Err("Canvas uploaded the file but didn't return its id.".to_string())
}

async fn upload_file(
    app: &AppHandle,
    http: &Client,
    account: &CanvasAccount,
    token: &str,
    endpoint: &str,
    path: &str,
    extra_fields: &[(&str, String)],
) -> Result<String, String> {
    let bytes = crate::paths::read_bytes(app, path)
        .map_err(|error| format!("Couldn't read that file: {error}"))?;
    let size = bytes.len() as u64;
    if size > MAX_UPLOAD {
        return Err("That file is larger than the 200 MB upload limit.".to_string());
    }
    let name = crate::paths::file_name(path).unwrap_or_else(|| upload_name(path));
    let mime = mime_for(&name);

    let mut fields: Vec<(String, String)> = vec![
        ("name".to_string(), name.clone()),
        ("size".to_string(), size.to_string()),
        ("content_type".to_string(), mime.to_string()),
    ];
    fields.extend(
        extra_fields
            .iter()
            .map(|(key, value)| (key.to_string(), value.clone())),
    );
    let url = canvas::api_url(account, endpoint, &[])?;
    let step = {
        let refs: Vec<(&str, &str)> = fields
            .iter()
            .map(|(key, value)| (key.as_str(), value.as_str()))
            .collect();
        let response = http
            .request(Method::POST, url)
            .header("Authorization", format!("Bearer {token}"))
            .header("Accept", "application/json")
            .form(&refs)
            .send()
            .await
            .map_err(|_| "Can't reach Canvas to upload that file.".to_string())?;
        let status = response.status();
        let text = response
            .text()
            .await
            .map_err(|_| "Canvas didn't respond properly.".to_string())?;
        canvas::check_status(status, &text)?;
        serde_json::from_str::<Value>(&text)
            .map_err(|_| "Canvas returned data this app couldn't read.".to_string())?
    };
    let upload_url_text = field_string(&step, &["upload_url"])
        .ok_or_else(|| "Canvas didn't give an upload address.".to_string())?;
    let upload_url = if upload_url_text.starts_with('/') {
        canvas::api_url_base(&account.base_url, &upload_url_text, &[])?
    } else {
        Url::parse(&upload_url_text)
            .map_err(|_| "Canvas gave an invalid upload address.".to_string())?
    };
    if upload_url.scheme() != "https" {
        return Err("Canvas gave an upload address that is not secure.".to_string());
    }

    let mut form = reqwest::multipart::Form::new();
    if let Some(params) = step.get("upload_params").and_then(Value::as_object) {
        for (key, value) in params {
            let text = match value {
                Value::String(text) => text.clone(),
                Value::Number(number) => number.to_string(),
                Value::Bool(value) => value.to_string(),
                _ => continue,
            };
            form = form.text(key.clone(), text);
        }
    }
    let part = reqwest::multipart::Part::bytes(bytes)
        .file_name(name)
        .mime_str(mime)
        .map_err(|_| "Couldn't prepare that file for upload.".to_string())?;
    form = form.part("file", part);
    let upload_client = Client::builder()
        .connect_timeout(Duration::from_secs(30))
        .redirect(reqwest::redirect::Policy::none())
        .user_agent(format!("DaymapTauri/{}", env!("CARGO_PKG_VERSION")))
        .build()
        .map_err(|_| "Couldn't prepare the upload.".to_string())?;
    let mut request = upload_client.post(upload_url.clone()).multipart(form);
    if canvas::same_canvas_host(account, &upload_url) {
        request = request.header("Authorization", format!("Bearer {token}"));
    }
    let response = request
        .send()
        .await
        .map_err(|_| "Can't reach Canvas to upload that file.".to_string())?;
    let status = response.status();
    let location = response
        .headers()
        .get(reqwest::header::LOCATION)
        .and_then(|value| value.to_str().ok())
        .map(str::to_string);
    let text = response.text().await.unwrap_or_default();
    finish_upload(
        account,
        token,
        &upload_client,
        &upload_url,
        status,
        location,
        text,
    )
    .await
}

#[tauri::command]
pub async fn canvas_submit_file(
    app: AppHandle,
    state: State<'_, AppState>,
    course_id: String,
    assignment_id: String,
    path: String,
) -> Result<(), String> {
    let (account, token) = canvas::session(&app)?;
    let endpoint = format!(
        "api/v1/courses/{course_id}/assignments/{assignment_id}/submissions/self/files"
    );
    let file_id = upload_file(&app, &state.http, &account, &token, &endpoint, &path, &[]).await?;
    let url = canvas::api_url(
        &account,
        &format!("api/v1/courses/{course_id}/assignments/{assignment_id}/submissions"),
        &[],
    )?;
    canvas::canvas_form(
        &state.http,
        &token,
        Method::POST,
        url,
        &[
            ("submission[submission_type]", "online_upload"),
            ("submission[file_ids][]", file_id.as_str()),
        ],
    )
    .await?;
    Ok(())
}

#[tauri::command]
pub async fn canvas_submit_entry(
    app: AppHandle,
    state: State<'_, AppState>,
    course_id: String,
    assignment_id: String,
    kind: String,
    value: String,
) -> Result<(), String> {
    let (account, token) = canvas::session(&app)?;
    if value.trim().is_empty() {
        return Err("Enter an answer or link before submitting.".to_string());
    }
    let (field, submission_type) = match kind.as_str() {
        "text" => ("body", "online_text_entry"),
        "url" => ("url", "online_url"),
        _ => return Err("Unsupported submission type.".to_string()),
    };
    let url = canvas::api_url(
        &account,
        &format!("api/v1/courses/{course_id}/assignments/{assignment_id}/submissions"),
        &[],
    )?;
    let field_key = format!("submission[{field}]");
    canvas::canvas_form(
        &state.http,
        &token,
        Method::POST,
        url,
        &[
            ("submission[submission_type]", submission_type),
            (field_key.as_str(), value.as_str()),
        ],
    )
    .await?;
    Ok(())
}

#[tauri::command]
pub async fn canvas_upload_my_file(
    app: AppHandle,
    state: State<'_, AppState>,
    path: String,
) -> Result<(), String> {
    let (account, token) = canvas::session(&app)?;
    upload_file(
        &app,
        &state.http,
        &account,
        &token,
        "api/v1/users/self/files",
        &path,
        &[("on_duplicate", "rename".to_string())],
    )
    .await?;
    Ok(())
}

#[tauri::command]
pub async fn canvas_download_file(
    app: AppHandle,
    _state: State<'_, AppState>,
    url: String,
    destination: String,
    file_id: Option<String>,
) -> Result<String, String> {
    let (account, token) = canvas::session(&app)?;
    // A file saved for offline use is written straight away, so it opens
    // without a connection and without asking Canvas again.
    if let Some(id) = file_id.as_deref() {
        if let Some(bytes) = crate::canvas_cache::file_bytes(&app, &account, id) {
            let mut destination = destination;
            if !crate::paths::is_uri(&destination) && extension_of(&destination).is_none() {
                if let Some(name) = crate::canvas_cache::file_name(&app, &account, id) {
                    if let Some(extension) = extension_of(&name) {
                        destination =
                            format!("{}.{}", destination.trim_end_matches('.'), extension);
                    }
                }
            }
            return write_cached_file(&app, &destination, &bytes);
        }
    }
    let target = if url.starts_with('/') {
        canvas::api_url_base(&account.base_url, &url, &[])?
    } else {
        Url::parse(url.trim()).map_err(|_| "Canvas gave an invalid download link.".to_string())?
    };
    if target.scheme() != "https" {
        return Err("Canvas download links must use HTTPS.".to_string());
    }
    let client = Client::builder()
        .connect_timeout(Duration::from_secs(30))
        .user_agent(format!("DaymapTauri/{}", env!("CARGO_PKG_VERSION")))
        .build()
        .map_err(|_| "Couldn't prepare the download.".to_string())?;
    let mut request = client.get(target.clone()).header("Accept", "*/*");
    // The token only goes to Canvas itself, never to a pre-signed storage link.
    if canvas::same_canvas_host(&account, &target) {
        request = request.header("Authorization", format!("Bearer {token}"));
    }
    let mut response = request
        .send()
        .await
        .map_err(|_| "Can't reach Canvas to download that file.".to_string())?;
    let status = response.status();
    if !status.is_success() {
        let text = response.text().await.unwrap_or_default();
        canvas::check_status(status, &text)?;
        return Err(format!("Canvas returned HTTP {}.", status.as_u16()));
    }
    if let Some(length) = response.content_length() {
        if length > MAX_DOWNLOAD {
            return Err("That file is larger than the 200 MB download limit.".to_string());
        }
    }
    // A link label like "Guide" has no extension; the response name or type
    // says what the file actually is, so the saved file keeps its extension.
    let remote_destination = crate::paths::is_uri(&destination);
    let mut destination = destination;
    if !remote_destination && extension_of(&destination).is_none() {
        let extension = response
            .headers()
            .get(reqwest::header::CONTENT_DISPOSITION)
            .and_then(|value| value.to_str().ok())
            .and_then(disposition_extension)
            .or_else(|| {
                response
                    .headers()
                    .get(reqwest::header::CONTENT_TYPE)
                    .and_then(|value| value.to_str().ok())
                    .and_then(extension_for_mime)
                    .map(str::to_string)
            });
        if let Some(extension) = extension {
            destination = format!("{}.{}", destination.trim_end_matches('.'), extension);
        }
    }
    use tokio::io::AsyncWriteExt as _;
    // A save-dialog URI (content:// on Android, file:// on iOS) is written
    // through the platform resolver; a plain path keeps the part-file rename.
    let temp_path = if remote_destination {
        None
    } else {
        Some(format!("{destination}.daymap-part"))
    };
    let mut file = if let Some(temp) = &temp_path {
        tokio::fs::File::create(temp)
            .await
            .map_err(|error| format!("Couldn't save that file: {error}"))?
    } else {
        let file = crate::paths::open_write(&app, &destination)
            .map_err(|error| format!("Couldn't save that file: {error}"))?;
        tokio::fs::File::from_std(file)
    };
    let mut total: u64 = 0;
    let mut failed: Option<String> = None;
    loop {
        match response.chunk().await {
            Ok(Some(chunk)) => {
                total += chunk.len() as u64;
                if total > MAX_DOWNLOAD {
                    failed = Some("That file is larger than the 200 MB download limit.".to_string());
                    break;
                }
                if let Err(error) = file.write_all(&chunk).await {
                    failed = Some(format!("Couldn't save that file: {error}"));
                    break;
                }
            }
            Ok(None) => break,
            Err(_) => {
                failed = Some("Canvas stopped sending the file. Try the download again.".to_string());
                break;
            }
        }
    }
    if failed.is_none() {
        if let Err(error) = file.flush().await {
            failed = Some(format!("Couldn't save that file: {error}"));
        }
    }
    drop(file);
    if let Some(error) = failed {
        if let Some(temp) = &temp_path {
            let _ = tokio::fs::remove_file(temp).await;
        }
        return Err(error);
    }
    if let Some(temp) = &temp_path {
        if tokio::fs::rename(temp, &destination).await.is_err() {
            // Windows refuses to rename over an existing file.
            let _ = tokio::fs::remove_file(&destination).await;
            if let Err(error) = tokio::fs::rename(temp, &destination).await {
                let _ = tokio::fs::remove_file(temp).await;
                return Err(format!("Couldn't save that file: {error}"));
            }
        }
    }
    Ok(crate::paths::saved_label(&app, &destination))
}

/// Writes bytes already in the cache to the place the user chose.
fn write_cached_file(
    app: &AppHandle,
    destination: &str,
    bytes: &[u8],
) -> Result<String, String> {
    use std::io::Write as _;
    if crate::paths::is_uri(destination) {
        let mut file = crate::paths::open_write(app, destination)
            .map_err(|error| format!("Couldn't save that file: {error}"))?;
        file.write_all(bytes)
            .map_err(|error| format!("Couldn't save that file: {error}"))?;
        file.flush()
            .map_err(|error| format!("Couldn't finish saving that file: {error}"))?;
        return Ok(crate::paths::saved_label(app, destination));
    }
    let temporary = format!("{destination}.daymap-part");
    std::fs::write(&temporary, bytes)
        .map_err(|error| format!("Couldn't save that file: {error}"))?;
    if std::fs::rename(&temporary, destination).is_err() {
        let _ = std::fs::remove_file(destination);
        if let Err(error) = std::fs::rename(&temporary, destination) {
            let _ = std::fs::remove_file(&temporary);
            return Err(format!("Couldn't save that file: {error}"));
        }
    }
    Ok(crate::paths::saved_label(app, destination))
}
