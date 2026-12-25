use crate::auth::{with_authenticated, AppState};
use crate::messages::{MessageError, PortalClient};
use crate::models::DaymapUser;
use base64::Engine;
use reqwest::Client;
use serde_json::Value;
use std::path::PathBuf;
use std::time::Duration;
use tauri::{AppHandle, Manager, State};

/// A school picture is a small portrait; anything larger is not one.
const MAX_PHOTO_BYTES: usize = 4 * 1024 * 1024;

/// An answer that wraps the picture in JSON carries it as base64, which is four
/// thirds the size of the image itself.
const MAX_PHOTO_RESPONSE: usize = MAX_PHOTO_BYTES * 2;

/// The signed-in account's picture. It is asked for once and kept in the app's
/// own data folder, so the app opens with it on the next launch without asking
/// Daymap again. Nothing is requested while the picture is switched off.
#[tauri::command]
pub async fn load_profile_photo(
    app: AppHandle,
    refresh: Option<bool>,
    state: State<'_, AppState>,
) -> Result<String, String> {
    // A guest session never reads or replaces the saved account's picture.
    let guest = state
        .auth
        .lock()
        .map(|guard| guard.guest)
        .unwrap_or(false);
    let cached = if guest { None } else { cached_photo(&app) };
    if !refresh.unwrap_or(false) {
        if let Some(photo) = cached.clone() {
            return Ok(photo);
        }
    }

    let http = state.http.clone();
    let result = with_authenticated(state.inner(), move |session, token| {
        let http = http.clone();
        async move {
            fetch_photo(
                &http,
                &session.api_base,
                &session.client_id,
                &token,
                &session.user,
            )
            .await
        }
    })
    .await;

    match result {
        Ok(bytes) => {
            if !guest {
                save_photo(&app, &bytes);
            }
            Ok(data_url(&bytes))
        }
        // A picture saved earlier still beats initials when Daymap is offline.
        Err(error) => match cached {
            Some(photo) => Ok(photo),
            None => Err(error),
        },
    }
}

/// Daymap Mobile asks its own API for the picture and gets it back at
/// `/student/Photo?studentId=`, so that route goes first. A link carried in the
/// account record, and a contact record that points at the picture, are the
/// fallbacks; the first answer that really is an image wins.
async fn fetch_photo(
    http: &Client,
    api_base: &str,
    client_id: &str,
    token: &str,
    user: &DaymapUser,
) -> Result<Vec<u8>, MessageError> {
    let portal = PortalClient::new(http.clone(), api_base)?;
    let mobile = api_base.trim_end_matches('/');
    let mut candidates: Vec<url::Url> = Vec::new();

    if let Some(id) = user.daymap_id.filter(|id| *id > 0) {
        if let Ok(url) = url::Url::parse(&format!(
            "{mobile}/student/Photo?studentId={id}&api-version=3.0"
        )) {
            candidates.push(url);
        }
    }
    if let Some(link) = user
        .photo_url
        .as_deref()
        .map(str::trim)
        .filter(|value| !value.is_empty())
    {
        if let Ok(url) = absolute_url(&portal, link) {
            candidates.push(url);
        }
    }
    if let Some(id) = user.contact_id.filter(|id| *id > 0) {
        if let Ok(url) = portal.url(&format!("/lms/api/contacts/{id}")) {
            candidates.push(url);
        }
    }

    for url in candidates {
        let Ok(response) = http
            .get(url)
            .bearer_auth(token)
            .header("DaymapClientId", client_id)
            .header("Accept", "image/*,application/json")
            .timeout(Duration::from_secs(15))
            .send()
            .await
        else {
            continue;
        };
        if response.status().as_u16() == 401 {
            return Err(MessageError::Unauthorized);
        }
        if !response.status().is_success() {
            continue;
        }
        let Ok(bytes) = response.bytes().await else {
            continue;
        };
        if let Some(photo) = photo_bytes(&bytes) {
            return Ok(photo);
        }
        // A contact record may point at the picture instead of carrying it.
        if let Ok(value) = serde_json::from_slice::<Value>(&bytes) {
            if let Some(link) = find_photo_link(&value) {
                if let Some(photo) = download_photo(http, client_id, token, &portal, &link).await {
                    return Ok(photo);
                }
            }
        }
    }

    Err(MessageError::Message(
        "Daymap didn't return a profile picture for this account.".to_string(),
    ))
}

/// The picture in an answer: either the image itself, or the same bytes handed
/// over in JSON as base64, which is what the mobile site paints into its avatar.
fn photo_bytes(bytes: &[u8]) -> Option<Vec<u8>> {
    if bytes.is_empty() || bytes.len() > MAX_PHOTO_RESPONSE {
        return None;
    }
    if image_mime(bytes).is_some() {
        return Some(bytes.to_vec());
    }
    let text = std::str::from_utf8(bytes).ok()?.trim();
    if let Some(photo) = decode_image_text(text) {
        return Some(photo);
    }
    let value: Value = serde_json::from_str(text).ok()?;
    let mut named: Vec<&str> = Vec::new();
    let mut others: Vec<&str> = Vec::new();
    collect_strings(&value, None, &mut named, &mut others);
    named
        .into_iter()
        .chain(others)
        .find_map(decode_image_text)
}

fn collect_strings<'a>(
    value: &'a Value,
    key: Option<&str>,
    named: &mut Vec<&'a str>,
    others: &mut Vec<&'a str>,
) {
    match value {
        Value::String(text) => match key {
            Some(name) if looks_like_a_picture(&name.to_lowercase()) => named.push(text),
            _ => others.push(text),
        },
        Value::Object(fields) => {
            for (name, entry) in fields {
                collect_strings(entry, Some(name), named, others);
            }
        }
        Value::Array(items) => {
            for item in items {
                collect_strings(item, key, named, others);
            }
        }
        _ => {}
    }
}

/// A `data:` URL or a bare base64 payload, decoded only when the bytes really
/// are a picture.
fn decode_image_text(text: &str) -> Option<Vec<u8>> {
    let text = text.trim();
    // A `data:` URL says what it carries, so a small one is still a picture; a
    // bare payload has to be long enough to be one at all.
    let (encoded, tagged) = if let Some(rest) = text.strip_prefix("data:image/") {
        (rest.split_once("base64,").map(|(_, data)| data)?, true)
    } else {
        (text, false)
    };
    let encoded: String = encoded.chars().filter(|value| !value.is_whitespace()).collect();
    if encoded.is_empty()
        || (!tagged && encoded.len() < 256)
        || !encoded
            .chars()
            .all(|value| value.is_ascii_alphanumeric() || matches!(value, '+' | '/' | '='))
    {
        return None;
    }
    let decoded = base64::engine::general_purpose::STANDARD
        .decode(encoded)
        .ok()?;
    if decoded.len() > MAX_PHOTO_BYTES || image_mime(&decoded).is_none() {
        return None;
    }
    Some(decoded)
}

async fn download_photo(
    http: &Client,
    client_id: &str,
    token: &str,
    portal: &PortalClient,
    link: &str,
) -> Option<Vec<u8>> {
    let url = absolute_url(portal, link).ok()?;
    let response = http
        .get(url)
        .bearer_auth(token)
        .header("DaymapClientId", client_id)
        .header("Accept", "image/*,application/json")
        .timeout(Duration::from_secs(15))
        .send()
        .await
        .ok()?;
    if !response.status().is_success() {
        return None;
    }
    let bytes = response.bytes().await.ok()?;
    photo_bytes(&bytes)
}

fn absolute_url(portal: &PortalClient, value: &str) -> Result<url::Url, MessageError> {
    if value.starts_with("http://") || value.starts_with("https://") {
        url::Url::parse(value)
            .map_err(|_| MessageError::Message("That picture address is not valid.".to_string()))
    } else {
        portal.url(value)
    }
}

/// A link to a picture, by any of the names Daymap might use for one.
fn looks_like_a_picture(name: &str) -> bool {
    name.contains("photo")
        || name.contains("image")
        || name.contains("avatar")
        || name.contains("picture")
}

fn find_photo_link(value: &Value) -> Option<String> {
    match value {
        Value::Object(fields) => {
            for (key, entry) in fields {
                if !looks_like_a_picture(&key.to_lowercase()) {
                    continue;
                }
                if let Some(text) = entry.as_str() {
                    let text = text.trim();
                    if text.starts_with("http") || text.starts_with('/') {
                        return Some(text.to_string());
                    }
                }
            }
            fields.values().find_map(find_photo_link)
        }
        Value::Array(items) => items.iter().find_map(find_photo_link),
        _ => None,
    }
}

/// Drops the saved picture, so switching it off leaves nothing on the computer
/// and a different account never sees the last one's photo.
pub(crate) fn forget(app: &AppHandle) {
    if let Some(path) = photo_path(app) {
        let _ = std::fs::remove_file(path);
    }
}

/// The switch turned off: the picture goes with it.
#[tauri::command]
pub fn forget_profile_photo(app: AppHandle) {
    forget(&app);
}

/// The image type its own bytes give away, so a picture is never stored as a
/// guessed type.
fn image_mime(bytes: &[u8]) -> Option<&'static str> {
    if bytes.starts_with(&[0x89, b'P', b'N', b'G', 0x0D, 0x0A, 0x1A, 0x0A]) {
        return Some("image/png");
    }
    if bytes.starts_with(&[0xFF, 0xD8, 0xFF]) {
        return Some("image/jpeg");
    }
    if bytes.starts_with(b"GIF87a") || bytes.starts_with(b"GIF89a") {
        return Some("image/gif");
    }
    if bytes.len() >= 12 && &bytes[0..4] == b"RIFF" && &bytes[8..12] == b"WEBP" {
        return Some("image/webp");
    }
    None
}

fn data_url(bytes: &[u8]) -> String {
    let mime = image_mime(bytes).unwrap_or("image/jpeg");
    let encoded = base64::engine::general_purpose::STANDARD.encode(bytes);
    format!("data:{mime};base64,{encoded}")
}

fn photo_path(app: &AppHandle) -> Option<PathBuf> {
    app.path()
        .app_data_dir()
        .ok()
        .map(|folder| folder.join("profile-photo.bin"))
}

fn cached_photo(app: &AppHandle) -> Option<String> {
    let path = photo_path(app)?;
    let bytes = std::fs::read(path).ok()?;
    if bytes.is_empty() || image_mime(&bytes).is_none() {
        return None;
    }
    Some(data_url(&bytes))
}

fn save_photo(app: &AppHandle, bytes: &[u8]) {
    let Some(path) = photo_path(app) else {
        return;
    };
    if let Some(folder) = path.parent() {
        let _ = std::fs::create_dir_all(folder);
    }
    let _ = std::fs::write(path, bytes);
}
