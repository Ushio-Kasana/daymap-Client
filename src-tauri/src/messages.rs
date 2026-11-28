use crate::api::{
    array_items, field_i64, field_string, normalize_messages, ApiClient, ApiError,
};
use crate::models::{DaymapMessage, MessageFolder, MessagePerson, StoredSession};
use crate::retry;
use reqwest::{Client, StatusCode};
use serde_json::{json, Value};
use std::collections::{HashMap, HashSet};
use std::fmt;
use tokio::task::JoinSet;
use url::Url;

#[derive(Debug)]
pub enum MessageError {
    Unauthorized,
    /// Daymap couldn't be reached, or answered with a temporary failure, so the
    /// request is worth trying again.
    Transient(String),
    Message(String),
}

impl MessageError {
    pub fn is_transient(&self) -> bool {
        matches!(self, Self::Transient(_))
    }
}

impl fmt::Display for MessageError {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Unauthorized => {
                formatter.write_str("Daymap rejected the request. Please sign in again.")
            }
            Self::Transient(text) | Self::Message(text) => formatter.write_str(text),
        }
    }
}

impl From<ApiError> for MessageError {
    fn from(error: ApiError) -> Self {
        match error {
            ApiError::Unauthorized => Self::Unauthorized,
            ApiError::Transient(text) => Self::Transient(text),
            ApiError::Message(text) => Self::Message(text),
        }
    }
}

#[derive(Debug, Clone)]
pub struct MailboxSnapshot {
    pub folders: Vec<MessageFolder>,
    pub messages: HashMap<String, Vec<DaymapMessage>>,
    pub people: Vec<MessagePerson>,
    pub thread_people: HashMap<String, Vec<MessagePerson>>,
}

#[derive(Clone)]
pub(crate) struct PortalClient {
    pub(crate) http: Client,
    base_url: String,
}

impl PortalClient {
    pub(crate) fn new(http: Client, api_base: &str) -> Result<Self, MessageError> {
        let url = Url::parse(api_base)
            .map_err(|_| MessageError::Message("Daymap returned an invalid API address.".to_string()))?;
        let host = url
            .host_str()
            .ok_or_else(|| MessageError::Message("Daymap returned an invalid API address.".to_string()))?;
        let mut base_url = format!("{}://{}", url.scheme(), host);
        if let Some(port) = url.port() {
            base_url.push(':');
            base_url.push_str(&port.to_string());
        }
        Ok(Self { http, base_url })
    }

    pub(crate) fn url(&self, path: &str) -> Result<Url, MessageError> {
        Url::parse(&format!(
            "{}/{}",
            self.base_url,
            path.trim_start_matches('/')
        ))
        .map_err(|_| MessageError::Message("Couldn't build a Daymap request.".to_string()))
    }

    pub(crate) async fn get(
        &self,
        path: &str,
        token: &str,
        query: &[(&str, String)],
    ) -> Result<Value, MessageError> {
        let mut url = self.url(path)?;
        if !query.is_empty() {
            let mut pairs = url.query_pairs_mut();
            for (key, value) in query {
                pairs.append_pair(key, value);
            }
        }

        let response = self
            .http
            .get(url)
            .bearer_auth(token)
            .header("Accept", "application/json")
            .send()
            .await
            .map_err(|_| {
                MessageError::Transient(
                    "Can't reach Daymap. Check your connection and try again.".to_string(),
                )
            })?;

        if response.status() == StatusCode::UNAUTHORIZED {
            return Err(MessageError::Unauthorized);
        }

        let status = response.status();
        let text = response
            .text()
            .await
            .map_err(|_| MessageError::Transient("Daymap didn't respond properly.".to_string()))?;
        if !status.is_success() {
            let message = response_error(&text, status);
            return if crate::api::retryable_status(status) {
                Err(MessageError::Transient(message))
            } else {
                Err(MessageError::Message(message))
            };
        }
        parse_value(&text)
    }

    pub(crate) async fn post(
        &self,
        path: &str,
        token: &str,
        body: &Value,
    ) -> Result<Value, MessageError> {
        let url = self.url(path)?;
        let response = self
            .http
            .post(url)
            .bearer_auth(token)
            .header("Accept", "application/json")
            .json(body)
            .send()
            .await
            .map_err(|_| {
                MessageError::Transient(
                    "Can't reach Daymap. Check your connection and try again.".to_string(),
                )
            })?;

        if response.status() == StatusCode::UNAUTHORIZED {
            return Err(MessageError::Unauthorized);
        }

        let status = response.status();
        let text = response
            .text()
            .await
            .map_err(|_| MessageError::Transient("Daymap didn't respond properly.".to_string()))?;
        if !status.is_success() {
            let message = response_error(&text, status);
            return if crate::api::retryable_status(status) {
                Err(MessageError::Transient(message))
            } else {
                Err(MessageError::Message(message))
            };
        }
        parse_value(&text)
    }
}

fn parse_value(text: &str) -> Result<Value, MessageError> {
    if text.trim().is_empty() {
        return Ok(Value::Null);
    }
    serde_json::from_str(text)
        .map_err(|_| MessageError::Message("Daymap returned data this app couldn't read.".to_string()))
}

fn response_error(text: &str, status: StatusCode) -> String {
    if let Ok(value) = serde_json::from_str::<Value>(text) {
        for key in ["detail", "message", "Message", "title"] {
            if let Some(message) = value.get(key).and_then(Value::as_str) {
                if !message.trim().is_empty() {
                    return message.to_string();
                }
            }
        }
        if let Some(message) = value
            .get("Error")
            .and_then(|error| error.get("Message"))
            .and_then(Value::as_str)
        {
            if !message.trim().is_empty() {
                return message.to_string();
            }
        }
    }
    let trimmed = text.trim();
    if trimmed.is_empty() {
        format!("Daymap returned HTTP {}.", status.as_u16())
    } else {
        trimmed.chars().take(180).collect()
    }
}

fn normalize_folder(item: &Value) -> Option<MessageFolder> {
    Some(MessageFolder {
        id: field_string(item, &["ID", "Id", "id"])?,
        title: field_string(item, &["Title", "title"])
            .unwrap_or_else(|| "Folder".to_string()),
        folder_type: field_i64(item, &["FolderType", "folderType"]),
        item_count: field_i64(item, &["ItemCount", "itemCount"]).unwrap_or(0),
    })
}

fn person_type_label(code: Option<i64>) -> String {
    match code {
        Some(1) => "Staff".to_string(),
        Some(2) => "Student".to_string(),
        Some(3) => "Parent".to_string(),
        _ => "Contact".to_string(),
    }
}

fn person_type_label_from(item: &Value) -> String {
    // Daymap can send ContactType (a profile kind: Contact/Emergency) and
    // PersonType (the role: 1 Staff, 2 Student, 3 Parent) on the same entry.
    // PersonType is the role the People list should show, so it wins.
    for key in ["PersonType", "PersonTypeID", "PersonTypeId", "ContactType"] {
        if let Some(code) = field_i64(item, &[key]) {
            let label = person_type_label(Some(code));
            if label != "Contact" {
                return label;
            }
        }
    }
    let label = field_string(
        item,
        &[
            "PersonTypeName",
            "PersonType",
            "ContactTypeName",
            "ContactType",
        ],
    )
    .unwrap_or_default()
    .to_lowercase();
    if label.contains("student") {
        "Student".to_string()
    } else if label.contains("parent") {
        "Parent".to_string()
    } else if label.contains("staff") || label.contains("teacher") {
        "Staff".to_string()
    } else {
        "Contact".to_string()
    }
}

fn normalize_person(item: &Value) -> Option<MessagePerson> {
    let id = field_i64(
        item,
        &[
            "ContactID",
            "ContactId",
            "contactID",
            "contactId",
            "PersonID",
            "PersonId",
            "personID",
            "personId",
            "ID",
            "Id",
            "id",
        ],
    )?;
    let first = field_string(item, &["Firstname", "FirstName", "firstName"]).unwrap_or_default();
    let surname = field_string(item, &["Surname", "surname"]).unwrap_or_default();
    let full_name = format!("{first} {surname}").trim().to_string();
    let title = field_string(item, &["DisplaynameSurname", "DisplayNameSurname"])
        .or_else(|| (!full_name.is_empty()).then_some(full_name))
        .or_else(|| {
            field_string(
                item,
                &["Displayname", "DisplayName", "Name"],
            )
        })
        .unwrap_or_else(|| "Contact".to_string());
    Some(MessagePerson {
        id,
        title,
        type_label: person_type_label_from(item),
    })
}

pub async fn load_folders(
    http: &Client,
    api_base: &str,
    token: &str,
) -> Result<Vec<MessageFolder>, MessageError> {
    let portal = PortalClient::new(http.clone(), api_base)?;
    let value = portal.get("/lms/api/coms/folders", token, &[]).await?;
    Ok(array_items(value, &["Folders"])
        .iter()
        .filter_map(normalize_folder)
        .collect())
}

pub async fn load_folder_messages(
    http: &Client,
    api_base: &str,
    token: &str,
    folder_id: &str,
) -> Result<Vec<DaymapMessage>, MessageError> {
    if folder_id.is_empty() || !folder_id.chars().all(|character| character.is_ascii_alphanumeric())
    {
        return Err(MessageError::Message(
            "That message folder is not valid.".to_string(),
        ));
    }
    let portal = PortalClient::new(http.clone(), api_base)?;
    let path = format!("/lms/api/coms/folder/{folder_id}");
    let value = portal
        .get(
            &path,
            token,
            &[
                ("page", "1".to_string()),
                ("msgsPerPage", "100".to_string()),
            ],
        )
        .await?;
    Ok(normalize_messages(array_items(
        value,
        &["Messages", "Items"],
    )))
}

pub async fn load_folder_pages(
    http: &Client,
    api_base: &str,
    token: &str,
    folder_id: &str,
) -> Result<Vec<DaymapMessage>, MessageError> {
    if folder_id.is_empty() || !folder_id.chars().all(|character| character.is_ascii_alphanumeric())
    {
        return Err(MessageError::Message(
            "That message folder is not valid.".to_string(),
        ));
    }
    let portal = PortalClient::new(http.clone(), api_base)?;
    let path = format!("/lms/api/coms/folder/{folder_id}");
    let mut all = Vec::new();
    let mut seen = HashSet::new();
    for page in 1..=20 {
        let value = portal
            .get(
                &path,
                token,
                &[
                    ("page", page.to_string()),
                    ("msgsPerPage", "100".to_string()),
                ],
            )
            .await?;
        let items = normalize_messages(array_items(value, &["Messages", "Items"]));
        if items.is_empty() {
            break;
        }
        let new_items: Vec<DaymapMessage> = items
            .iter()
            .filter(|message| seen.insert(message.id))
            .cloned()
            .collect();
        all.extend(new_items.iter().cloned());
        if items.len() < 100 || new_items.is_empty() {
            break;
        }
    }
    Ok(all)
}

/// Thread responses are not consistent: some schools return recipient objects
/// with contact ids, some only return the names, and the recipient list can sit
/// on the thread itself rather than on each message. These are the keys the
/// client looks in for that list.
const RECIPIENT_KEYS: &[&str] = &[
    "Recipients",
    "recipients",
    "People",
    "people",
    "Contacts",
    "contacts",
    "To",
    "to",
    "RecipientNames",
    "recipientNames",
    "MessageRecipients",
    "messageRecipients",
    "RecipientsDetailed",
    "recipientsDetailed",
    "SentTo",
    "sentTo",
];

pub async fn load_recipients(
    http: &Client,
    api_base: &str,
    token: &str,
    message_id: i64,
) -> Result<Vec<MessagePerson>, MessageError> {
    let portal = PortalClient::new(http.clone(), api_base)?;
    let path = format!("/lms/api/coms/message/{message_id}/thread");
    let value = portal.get(&path, token, &[]).await?;
    let mut seen = HashSet::new();
    let mut people = Vec::new();
    // A recipient list on the thread object itself, then one per message.
    collect_recipient_fields(&value, &mut seen, &mut people);
    for message in array_items(value, &["Messages", "messages", "Items", "items"]) {
        collect_recipient_fields(&message, &mut seen, &mut people);
    }
    Ok(people)
}

fn collect_recipient_fields(
    value: &Value,
    seen: &mut HashSet<i64>,
    people: &mut Vec<MessagePerson>,
) {
    let Some(map) = value.as_object() else {
        return;
    };
    for key in RECIPIENT_KEYS {
        if let Some(recipients) = map.get(*key) {
            collect_recipients(recipients, seen, people);
        }
    }
}

fn collect_recipients(
    value: &Value,
    seen: &mut HashSet<i64>,
    people: &mut Vec<MessagePerson>,
) {
    match value {
        Value::Array(items) => {
            for item in items {
                collect_recipients(item, seen, people);
            }
        }
        Value::String(text) => {
            // Daymap separates names with semicolons ("Rivas, Ari; Tanaka,
            // Marlow"), so commas must stay inside a surname-first name.
            for name in text
                .split(|character| character == ';' || character == '\n')
                .map(str::trim)
                .filter(|name| !name.is_empty() && !is_audience_label(name))
            {
                push_name_person(name, None, seen, people);
            }
        }
        Value::Object(map) => {
            if let Some(person) = normalize_person(value).or_else(|| person_from_name(value)) {
                if seen.insert(person.id) {
                    people.push(person);
                }
                return;
            }
            for key in ["Person", "person", "Contact", "contact", "Recipient", "recipient"] {
                if let Some(inner) = map.get(key) {
                    collect_recipients(inner, seen, people);
                }
            }
        }
        _ => {}
    }
}

/// A recipient object without a contact id still identifies who the message
/// went to, so it is kept under a stable negative id. The People list can show
/// it but cannot start a new message from it.
fn person_from_name(value: &Value) -> Option<MessagePerson> {
    let name = field_string(
        value,
        &[
            "DisplaynameSurname",
            "DisplayNameSurname",
            "Displayname",
            "DisplayName",
            "FullName",
            "fullName",
            "Name",
            "name",
        ],
    )?;
    let name = name.trim().to_string();
    if name.is_empty() {
        return None;
    }
    Some(MessagePerson {
        id: synthetic_person_id(&name),
        title: name,
        type_label: person_type_label_from(value),
    })
}

fn push_name_person(
    name: &str,
    type_label: Option<String>,
    seen: &mut HashSet<i64>,
    people: &mut Vec<MessagePerson>,
) {
    let id = synthetic_person_id(name);
    if seen.insert(id) {
        people.push(MessagePerson {
            id,
            title: name.trim().to_string(),
            // A name lifted from SentTo has no role yet. "Recipient" is
            // honest; the cache fills in Student/Staff when it knows one.
            type_label: type_label.unwrap_or_else(|| "Recipient".to_string()),
        });
    }
}

fn people_from_sent_to(text: &str) -> Vec<MessagePerson> {
    let mut seen = HashSet::new();
    let mut people = Vec::new();
    for name in text
        .split(|character| character == ';' || character == '\n')
        .map(str::trim)
        .filter(|name| !name.is_empty() && !is_audience_label(name))
    {
        push_name_person(name, None, &mut seen, &mut people);
    }
    people
}

/// Daymap records broadcast audiences as text such as "1753 people from
/// School" or "Everyone in your class". They are not contact names and must
/// not become selectable cache entries.
fn is_audience_label(name: &str) -> bool {
    let lower = name.trim().to_lowercase();
    let has_people_count = lower.contains(" people")
        && lower.chars().any(|character| character.is_ascii_digit());
    has_people_count
        || lower.starts_with("everyone")
        || lower == "all"
        || lower.starts_with("all ")
        || lower.starts_with("whole school")
        || lower.starts_with("entire school")
}

fn synthetic_person_id(name: &str) -> i64 {
    let mut hash: u64 = 14_695_981_039_346_656_037;
    for byte in name.trim().to_lowercase().bytes() {
        hash ^= byte as u64;
        hash = hash.wrapping_mul(1_099_511_628_211);
    }
    -(((hash % 1_000_000_000) as i64) + 1)
}

pub async fn search_contacts(
    http: &Client,
    session: &StoredSession,
    token: &str,
    term: &str,
) -> Result<Vec<MessagePerson>, MessageError> {
    let client = ApiClient::new(
        http.clone(),
        session.api_base.clone(),
        session.client_id.clone(),
    )?;
    let value = client
        .get("contacts/find", token, &[("filter", term.to_string())])
        .await?;
    Ok(normalize_people(array_items(
        value,
        &["Contacts", "contacts", "Results", "results", "Items", "items"],
    )))
}

pub async fn directory_people(
    http: &Client,
    session: &StoredSession,
    token: &str,
) -> Result<Vec<MessagePerson>, MessageError> {
    let client = ApiClient::new(
        http.clone(),
        session.api_base.clone(),
        session.client_id.clone(),
    )?;
    let value = client
        .get("contacts/find", token, &[("filter", String::new())])
        .await?;
    Ok(normalize_people(array_items(
        value,
        &["Contacts", "contacts", "Results", "results", "Items", "items"],
    )))
}

pub async fn sync_mailbox(
    http: &Client,
    session: &StoredSession,
    token: &str,
    known_threads: &HashSet<i64>,
    include_people: bool,
) -> Result<MailboxSnapshot, MessageError> {
    // The mailbox sync runs in the background, so a single failed request is
    // retried before the folder or thread is left out of the offline cache.
    let folders = retry::with_retries(
        retry::BACKGROUND_ATTEMPTS,
        MessageError::is_transient,
        || load_folders(http, &session.api_base, token),
    )
    .await?;
    let mut messages = HashMap::new();
    let mut message_ids = HashSet::new();
    // Seeded from each message's SentTo text, then replaced by real contact
    // records when the thread endpoint returns them.
    let mut thread_people: HashMap<String, Vec<MessagePerson>> = HashMap::new();

    for folder in &folders {
        let folder_messages = retry::with_retries(
            retry::BACKGROUND_ATTEMPTS,
            MessageError::is_transient,
            || load_folder_pages(http, &session.api_base, token, &folder.id),
        )
        .await?;
        if include_people {
            for message in &folder_messages {
                if let Some(sent_to) = message.sent_to.as_deref() {
                    let members = people_from_sent_to(sent_to);
                    if !members.is_empty() {
                        thread_people.insert(message.id.to_string(), members);
                    }
                }
            }
        }
        message_ids.extend(folder_messages.iter().map(|message| message.id));
        messages.insert(folder.id.clone(), folder_messages);
    }

    // Contact caching off: skip the directory and the per-thread name lookups
    // and only keep the mailbox content.
    let mut people = if include_people {
        retry::with_retries(
            retry::BACKGROUND_ATTEMPTS,
            MessageError::is_transient,
            || directory_people(http, session, token),
        )
        .await
        .unwrap_or_default()
    } else {
        Vec::new()
    };
    let pending: Vec<i64> = message_ids
        .into_iter()
        .filter(|message_id| !known_threads.contains(message_id))
        .collect();

    if include_people && !pending.is_empty() {
        let http = http.clone();
        let api_base = session.api_base.clone();
        let token = token.to_string();
        let mut queue = pending.into_iter();
        let mut set = JoinSet::new();
        for _ in 0..6 {
            if let Some(message_id) = queue.next() {
                let http = http.clone();
                let api_base = api_base.clone();
                let token = token.clone();
                set.spawn(async move {
                    let members = retry::with_retries(
                        retry::BACKGROUND_ATTEMPTS,
                        MessageError::is_transient,
                        || load_recipients(&http, &api_base, &token, message_id),
                    )
                    .await
                    .unwrap_or_default();
                    (message_id, members)
                });
            }
        }

        while let Some(result) = set.join_next().await {
            if let Ok((message_id, members)) = result {
                if !members.is_empty() {
                    thread_people.insert(message_id.to_string(), members.clone());
                    people.extend(members);
                }
            }
            if let Some(message_id) = queue.next() {
                let http = http.clone();
                let api_base = api_base.clone();
                let token = token.clone();
                set.spawn(async move {
                    let members = retry::with_retries(
                        retry::BACKGROUND_ATTEMPTS,
                        MessageError::is_transient,
                        || load_recipients(&http, &api_base, &token, message_id),
                    )
                    .await
                    .unwrap_or_default();
                    (message_id, members)
                });
            }
        }
    }

    merge_people(&mut people);
    Ok(MailboxSnapshot {
        folders,
        messages,
        people,
        thread_people,
    })
}

fn normalize_people(items: Vec<Value>) -> Vec<MessagePerson> {
    let mut people: Vec<MessagePerson> = items.iter().filter_map(normalize_person).collect();
    merge_people(&mut people);
    people
}

fn title_quality(title: &str) -> u8 {
    if title == "Contact" {
        0
    } else if title.contains(' ') {
        2
    } else {
        1
    }
}

fn merge_people(people: &mut Vec<MessagePerson>) {
    let mut by_id: HashMap<i64, MessagePerson> = HashMap::new();
    for person in people.drain(..) {
        let replace = match by_id.get(&person.id) {
            Some(existing) => title_quality(&person.title) > title_quality(&existing.title),
            None => true,
        };
        if replace {
            by_id.insert(person.id, person);
        }
    }
    let mut merged: Vec<MessagePerson> = by_id.into_values().collect();
    merged.sort_by(|left, right| {
        let left_rank = match left.type_label.as_str() {
            "Student" | "Parent" => 0,
            "Staff" => 1,
            _ => 2,
        };
        let right_rank = match right.type_label.as_str() {
            "Student" | "Parent" => 0,
            "Staff" => 1,
            _ => 2,
        };
        left_rank
            .cmp(&right_rank)
            .then_with(|| left.title.to_lowercase().cmp(&right.title.to_lowercase()))
    });
    *people = merged;
}

/// Uploads a message attachment through the portal's SAS flow. Daymap names
/// this purpose differently across portal versions, so try the plain message
/// purpose and fall back to the older name before giving up.
pub async fn upload_message_file(
    http: &Client,
    api_base: &str,
    token: &str,
    student_id: i64,
    file_name: &str,
    mime: &str,
    data: &[u8],
) -> Result<i64, MessageError> {
    let portal = PortalClient::new(http.clone(), api_base)?;
    let query = [
        ("studentId", student_id.to_string()),
        ("fileName", file_name.to_string()),
        ("size", data.len().to_string()),
    ];
    let mut sas = portal
        .get("/lms/api/files/upload/sas/message", token, &query)
        .await;
    if let Err(MessageError::Message(text)) = &sas {
        if text.contains("404") {
            sas = portal
                .get("/lms/api/files/upload/sas/messageattachment", token, &query)
                .await;
        }
    }
    let sas = sas?;

    let failure = |text: &str| MessageError::Message(text.to_string());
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
    // The SAS token is already URL-encoded, so append it verbatim.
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
        .timeout(std::time::Duration::from_secs(300))
        .send()
        .await
        .map_err(|_| failure("Couldn't send the file. Check your connection and try again."))?;

    if !response.status().is_success() {
        return Err(MessageError::Message(format!(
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
    Ok(file_id)
}

pub async fn send_new(
    http: &Client,
    api_base: &str,
    token: &str,
    text: &str,
    contact_ids: &[i64],
    attachment_ids: &[i64],
) -> Result<(), MessageError> {
    let portal = PortalClient::new(http.clone(), api_base)?;
    let mut payload = json!({
        "body": text,
        "threadID": Value::Null,
        "replyAll": false,
        "properties": {},
        "messageType": 10,
        "contactIds": contact_ids,
        "subject": ""
    });
    if !attachment_ids.is_empty() {
        payload["attachmentIds"] = json!(attachment_ids);
    }
    let draft = portal
        .post("/lms/api/coms/message/create", token, &payload)
        .await?;
    let message_id = field_i64(&draft, &["MessageID", "ID"]).ok_or_else(|| {
        MessageError::Message("Daymap didn't return the created message.".to_string())
    })?;
    let thread_id = field_i64(&draft, &["ThreadID"]).unwrap_or(message_id);
    let message_type = field_i64(&draft, &["MessageType"]).unwrap_or(10);
    portal
        .post(
            "/lms/api/coms/draft/send",
            token,
            &json!({
                "ThreadID": thread_id,
                "MessageID": message_id,
                "MessageType": message_type
            }),
        )
        .await?;
    Ok(())
}

pub async fn send_reply(
    http: &Client,
    session: &StoredSession,
    token: &str,
    text: &str,
    message_id: i64,
    attachment_ids: &[i64],
) -> Result<(), MessageError> {
    let client = ApiClient::new(
        http.clone(),
        session.api_base.clone(),
        session.client_id.clone(),
    )?;
    let mut payload = json!({
        "threadId": message_id,
        "text": text,
        "messageType": 10,
        "replyAll": false
    });
    if !attachment_ids.is_empty() {
        payload["attachmentIds"] = json!(attachment_ids);
    }
    let value = client.post("messages", token, &payload).await?;
    let sent_id = field_i64(&value, &["MessageID", "ID"])
        .ok_or_else(|| MessageError::Message("Daymap didn't return a message ID.".to_string()))?;
    client
        .get_ignoring_response(&format!("messages/send/{sent_id}"), token)
        .await?;
    Ok(())
}
