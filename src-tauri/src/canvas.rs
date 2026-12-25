use crate::api::field_string;
use crate::auth::AppState;
use chrono::Utc;
use reqwest::header::HeaderMap;
use reqwest::{Client, Method, StatusCode};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use sha2::{Digest, Sha256};
use std::fs;
use std::path::PathBuf;
use std::sync::Mutex;
use tauri::{AppHandle, Manager, State};
use url::Url;

// Canvas storage is deliberately separate from Daymap's: its own keychain
// entry and its own folder under the app's data directory, so the two portals
// never touch each other's session.
const KEYRING_SERVICE: &str = "com.daymap.client.canvas";
const KEYRING_ACCOUNT: &str = "token";

/// A guest Canvas session, kept in memory only for as long as the app runs.
static GUEST: Mutex<Option<(CanvasAccount, String)>> = Mutex::new(None);

fn biometric_on() -> bool {
    true
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CanvasAccount {
    pub instance: String,
    pub base_url: String,
    pub user_id: String,
    pub name: String,
    pub saved_at: String,
    /// Whether opening this saved account asks for the device biometric first.
    #[serde(default = "biometric_on")]
    pub biometric: bool,
    /// True when the account came from a paired device and has no token here
    /// yet. The account shows as sign-in needed until this device connects it.
    #[serde(default)]
    pub needs_sign_in: bool,
    /// Milliseconds of the last sign-in for this account on any paired device.
    #[serde(default)]
    pub updated_at: u64,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CanvasAccounts {
    pub active: String,
    pub accounts: Vec<CanvasAccount>,
}

#[derive(Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub(crate) struct CanvasAccountsFile {
    #[serde(default)]
    pub(crate) active: String,
    #[serde(default)]
    pub(crate) accounts: Vec<CanvasAccount>,
}

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CanvasCourse {
    pub id: String,
    pub name: String,
    pub code: String,
}

/// The connected Canvas account and its token. Canvas commands call this at
/// the start; a missing account is reported as a setup problem, not a failure.
pub(crate) fn session(app: &AppHandle) -> Result<(CanvasAccount, String), String> {
    if let Ok(guard) = GUEST.lock() {
        if let Some((account, token)) = guard.as_ref() {
            return Ok((account.clone(), token.clone()));
        }
    }
    let account = load_account(app)?.ok_or_else(|| "Connect a Canvas account first.".to_string())?;
    let token = load_token(app, &account)?;
    Ok((account, token))
}

fn canvas_dir(app: &AppHandle) -> Result<PathBuf, String> {
    app.path()
        .app_data_dir()
        .map(|directory| directory.join("canvas"))
        .map_err(|_| "Couldn't find Canvas's data folder.".to_string())
}

fn normalize_instance(raw: &str) -> Result<(String, String), String> {
    let trimmed = raw.trim();
    if trimmed.is_empty() {
        return Err("Enter your university's Canvas address, for example aibt.instructure.com.".to_string());
    }
    let lower = trimmed.to_ascii_lowercase();
    if lower.starts_with("http://") {
        return Err("Canvas must be reached over HTTPS. Use https:// or just the address.".to_string());
    }
    let without_scheme = lower.strip_prefix("https://").unwrap_or(&lower);
    let authority = without_scheme
        .split(['/', '?', '#'])
        .next()
        .unwrap_or("")
        .trim();
    let (hostname, port) = match authority.split_once(':') {
        Some((host, port)) => (host, Some(port)),
        None => (authority, None),
    };
    let valid_host = !hostname.is_empty()
        && hostname
            .chars()
            .all(|character| character.is_ascii_alphanumeric() || character == '-' || character == '.')
        && !hostname.starts_with('.')
        && !hostname.starts_with('-')
        && !hostname.ends_with('.')
        && !hostname.ends_with('-')
        && !hostname.contains("..")
        && (hostname.contains('.') || hostname == "localhost");
    if !valid_host {
        return Err("Enter a Canvas address like aibt.instructure.com.".to_string());
    }
    let mut host = hostname.to_string();
    if let Some(port) = port {
        if port.is_empty() || !port.chars().all(|character| character.is_ascii_digit()) {
            return Err("Enter a Canvas address like aibt.instructure.com.".to_string());
        }
        host.push(':');
        host.push_str(port);
    }
    let base = format!("https://{host}");
    Ok((host, base))
}

fn token_key(account: &CanvasAccount) -> String {
    let digest = Sha256::digest(format!("{}|{}", account.base_url, account.user_id).as_bytes());
    digest
        .iter()
        .take(8)
        .map(|byte| format!("{byte:02x}"))
        .collect()
}

#[cfg(not(target_os = "android"))]
fn keyring_entry(account: &str) -> Result<keyring::Entry, String> {
    keyring::Entry::new(KEYRING_SERVICE, account)
        .map_err(|error| format!("Couldn't access the OS keychain: {error}"))
}

#[cfg(not(target_os = "android"))]
fn save_token(_app: &AppHandle, account: &CanvasAccount, token: &str) -> Result<(), String> {
    keyring_entry(&format!("{KEYRING_ACCOUNT}:{}", token_key(account)))?
        .set_password(token)
        .map_err(|error| format!("Couldn't save the Canvas token: {error}"))
}

#[cfg(not(target_os = "android"))]
fn load_token(_app: &AppHandle, account: &CanvasAccount) -> Result<String, String> {
    let entry = keyring_entry(&format!("{KEYRING_ACCOUNT}:{}", token_key(account)))?;
    match entry.get_password() {
        Ok(token) if !token.trim().is_empty() => Ok(token),
        Ok(_) | Err(keyring::Error::NoEntry) => {
            Err("Connect a Canvas account first.".to_string())
        }
        Err(error) => Err(format!("Couldn't read the Canvas token from the keychain: {error}")),
    }
}

#[cfg(not(target_os = "android"))]
fn delete_token(_app: &AppHandle, account: &CanvasAccount) {
    if let Ok(entry) = keyring_entry(&format!("{KEYRING_ACCOUNT}:{}", token_key(account))) {
        let _ = entry.delete_credential();
    }
}

#[cfg(not(target_os = "android"))]
fn load_legacy_token(_app: &AppHandle) -> Option<String> {
    let entry = keyring_entry(KEYRING_ACCOUNT).ok()?;
    entry.get_password().ok().filter(|token| !token.trim().is_empty())
}

#[cfg(not(target_os = "android"))]
fn delete_legacy_token(_app: &AppHandle) {
    if let Ok(entry) = keyring_entry(KEYRING_ACCOUNT) {
        let _ = entry.delete_credential();
    }
}

// Android has no usable keychain backend, so the token lives in the app's own
// private canvas folder, matching the Daymap session's Android fallback.
#[cfg(target_os = "android")]
fn token_path(app: &AppHandle, account: &CanvasAccount) -> Result<PathBuf, String> {
    Ok(canvas_dir(app)?.join(format!("token-{}", token_key(account))))
}

#[cfg(target_os = "android")]
fn save_token(app: &AppHandle, account: &CanvasAccount, token: &str) -> Result<(), String> {
    use std::io::Write as _;
    use std::os::unix::fs::OpenOptionsExt as _;

    let directory = canvas_dir(app)?;
    fs::create_dir_all(&directory)
        .map_err(|error| format!("Couldn't save the Canvas token: {error}"))?;
    let mut file = fs::OpenOptions::new()
        .write(true)
        .create(true)
        .truncate(true)
        .mode(0o600)
        .open(token_path(app, account)?)
        .map_err(|error| format!("Couldn't save the Canvas token: {error}"))?;
    file.write_all(token.as_bytes())
        .map_err(|error| format!("Couldn't save the Canvas token: {error}"))
}

#[cfg(target_os = "android")]
fn load_token(app: &AppHandle, account: &CanvasAccount) -> Result<String, String> {
    match fs::read_to_string(token_path(app, account)?) {
        Ok(token) if !token.trim().is_empty() => Ok(token),
        Ok(_) => Err("Connect a Canvas account first.".to_string()),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => {
            Err("Connect a Canvas account first.".to_string())
        }
        Err(error) => Err(format!("Couldn't read the Canvas token: {error}")),
    }
}

#[cfg(target_os = "android")]
fn delete_token(app: &AppHandle, account: &CanvasAccount) {
    if let Ok(path) = token_path(app, account) {
        let _ = fs::remove_file(path);
    }
}

#[cfg(target_os = "android")]
fn load_legacy_token(app: &AppHandle) -> Option<String> {
    let path = canvas_dir(app).ok()?.join("token");
    fs::read_to_string(path)
        .ok()
        .filter(|token| !token.trim().is_empty())
}

#[cfg(target_os = "android")]
fn delete_legacy_token(app: &AppHandle) {
    if let Ok(directory) = canvas_dir(app) {
        let _ = fs::remove_file(directory.join("token"));
    }
}

fn accounts_path(app: &AppHandle) -> Result<PathBuf, String> {
    Ok(canvas_dir(app)?.join("accounts.json"))
}

fn read_accounts(app: &AppHandle) -> Result<CanvasAccountsFile, String> {
    let path = accounts_path(app)?;
    match fs::read_to_string(&path) {
        Ok(data) => serde_json::from_str(&data)
            .map_err(|_| "The saved Canvas accounts couldn't be read. Connect one again.".to_string()),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(CanvasAccountsFile::default()),
        Err(error) => Err(format!("Couldn't read the saved Canvas accounts: {error}")),
    }
}

pub(crate) fn write_accounts(app: &AppHandle, accounts: &CanvasAccountsFile) -> Result<(), String> {
    let path = accounts_path(app)?;
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)
            .map_err(|error| format!("Couldn't save the Canvas accounts: {error}"))?;
    }
    let data = serde_json::to_string(accounts)
        .map_err(|_| "Couldn't encode the Canvas accounts.".to_string())?;
    fs::write(&path, data).map_err(|error| format!("Couldn't save the Canvas accounts: {error}"))
}

pub(crate) fn account_key(account: &CanvasAccount) -> String {
    format!("{}|{}", account.base_url, account.user_id)
}

/// The saved list, moving a single account from an older build into it.
pub(crate) fn accounts_file(app: &AppHandle) -> Result<CanvasAccountsFile, String> {
    let mut file = read_accounts(app)?;
    if file.accounts.is_empty() {
        let legacy_path = canvas_dir(app)?.join("account.json");
        if let Ok(data) = fs::read_to_string(&legacy_path) {
            if let Ok(legacy) = serde_json::from_str::<CanvasAccount>(&data) {
                if let Some(token) = load_legacy_token(app) {
                    let _ = save_token(app, &legacy, &token);
                    file.active = account_key(&legacy);
                    file.accounts.push(legacy);
                    let _ = write_accounts(app, &file);
                    let _ = delete_legacy_token(app);
                    let _ = fs::remove_file(legacy_path);
                }
            }
        }
    }
    let active_ok = file
        .accounts
        .iter()
        .any(|account| account_key(account) == file.active && !account.needs_sign_in);
    if !active_ok {
        file.active = file
            .accounts
            .iter()
            .find(|account| !account.needs_sign_in)
            .map(account_key)
            .unwrap_or_default();
    }
    Ok(file)
}

fn active_account(app: &AppHandle) -> Result<Option<CanvasAccount>, String> {
    let file = accounts_file(app)?;
    Ok(file
        .accounts
        .into_iter()
        .find(|account| account_key(account) == file.active))
}

pub(crate) fn load_account(app: &AppHandle) -> Result<Option<CanvasAccount>, String> {
    active_account(app)
}

async fn prompt_canvas_unlock() -> Option<String> {
    let unlock = tokio::task::spawn_blocking(crate::touch_id::unlock_if_available)
        .await
        .unwrap_or(crate::touch_id::Unlock::Locked);
    if unlock == crate::touch_id::Unlock::Locked {
        Some(
            if crate::touch_id::biometry_kind() == "face" {
                "Face ID didn't unlock Canvas. Sign in to continue."
            } else {
                "Touch ID didn't unlock Canvas. Sign in to continue."
            }
            .to_string(),
        )
    } else {
        None
    }
}

#[tauri::command]
pub async fn canvas_connect(
    app: AppHandle,
    state: State<'_, AppState>,
    instance: String,
    token: String,
    guest: Option<bool>,
) -> Result<CanvasAccount, String> {
    let (instance, base_url) = normalize_instance(&instance)?;
    let token = token.trim().to_string();
    if token.is_empty() {
        return Err("Enter your Canvas access token.".to_string());
    }
    let url = api_url_base(&base_url, "api/v1/users/self", &[])?;
    let (value, _) = canvas_json(&state.http, &token, Method::GET, url, None).await?;
    let user_id = id_string(&value)
        .ok_or_else(|| "Canvas didn't return your account details.".to_string())?;
    let name = field_string(&value, &["name"])
        .or_else(|| field_string(&value, &["short_name"]))
        .unwrap_or_else(|| "Canvas user".to_string());
    let account = CanvasAccount {
        instance,
        base_url,
        user_id,
        name,
        saved_at: Utc::now().to_rfc3339(),
        biometric: true,
        needs_sign_in: false,
        updated_at: Utc::now().timestamp_millis().max(0) as u64,
    };
    if guest.unwrap_or(false) {
        // A guest is held in memory only: no token and no account record.
        if let Ok(mut guard) = GUEST.lock() {
            *guard = Some((account.clone(), token));
        }
        return Ok(account);
    }
    // Only after the token has been checked does anything get saved.
    save_token(&app, &account, &token)?;
    let mut file = accounts_file(&app)?;
    let key = account_key(&account);
    match file
        .accounts
        .iter()
        .position(|entry| account_key(entry) == key)
    {
        Some(index) => file.accounts[index] = account.clone(),
        None => file.accounts.push(account.clone()),
    }
    file.active = key.clone();
    if let Err(error) = write_accounts(&app, &file) {
        delete_token(&app, &account);
        return Err(error);
    }
    crate::pair::clear_account_removed(&app, "canvas", &key);
    crate::pair::accounts_changed(&app);
    if let Ok(mut guard) = GUEST.lock() {
        *guard = None;
    }
    Ok(account)
}

#[tauri::command]
pub async fn canvas_restore(app: AppHandle) -> Result<Option<CanvasAccount>, String> {
    if let Ok(guard) = GUEST.lock() {
        if let Some((account, _)) = guard.as_ref() {
            return Ok(Some(account.clone()));
        }
    }
    let Some(account) = active_account(&app)? else {
        return Ok(None);
    };
    // A saved account without its token is treated as signed out.
    if load_token(&app, &account).is_err() {
        return Ok(None);
    }
    if account.biometric {
        if let Some(message) = prompt_canvas_unlock().await {
            return Err(message);
        }
    }
    Ok(Some(account))
}

/// Sign out of the account on screen. Other saved Canvas accounts stay; when
/// one remains it becomes active and is returned.
#[tauri::command]
pub fn canvas_sign_out(
    app: AppHandle,
    account_id: Option<String>,
) -> Result<Option<CanvasAccount>, String> {
    if let Ok(mut guard) = GUEST.lock() {
        if guard.take().is_some() && account_id.is_none() {
            let file = accounts_file(&app)?;
            return Ok(file
                .accounts
                .into_iter()
                .find(|account| account_key(account) == file.active));
        }
    }
    let mut file = accounts_file(&app)?;
    let target = account_id.unwrap_or_else(|| file.active.clone());
    let removed: Vec<CanvasAccount> = file
        .accounts
        .iter()
        .filter(|account| account_key(account) == target)
        .cloned()
        .collect();
    let removed_keys: Vec<String> = removed.iter().map(account_key).collect();
    for account in &removed {
        delete_token(&app, account);
        crate::canvas_cache::forget_account(&app, account);
    }
    file.accounts
        .retain(|account| account_key(account) != target);
    let active_ok = file
        .accounts
        .iter()
        .any(|account| account_key(account) == file.active && !account.needs_sign_in);
    if !active_ok {
        file.active = file
            .accounts
            .iter()
            .find(|account| !account.needs_sign_in)
            .map(account_key)
            .unwrap_or_default();
    }
    write_accounts(&app, &file)?;
    for key in removed_keys {
        crate::pair::note_account_removed(&app, "canvas", &key);
    }
    Ok(file
        .accounts
        .into_iter()
        .find(|account| account_key(account) == file.active))
}

#[tauri::command]
pub fn canvas_accounts(app: AppHandle) -> Result<CanvasAccounts, String> {
    let file = accounts_file(&app)?;
    Ok(CanvasAccounts {
        active: file.active,
        accounts: file.accounts,
    })
}

/// Whether the Canvas session in memory is a guest that saves nothing.
pub(crate) fn is_guest() -> bool {
    GUEST.lock().map(|guard| guard.is_some()).unwrap_or(false)
}

#[tauri::command]
pub fn canvas_guest(app: AppHandle) -> bool {
    let _ = app;
    is_guest()
}

/// Whether an error says the saved Canvas token is no longer accepted.
pub(crate) fn is_token_error(message: &str) -> bool {
    message.starts_with("Canvas rejected the access token")
}

#[tauri::command]
pub async fn canvas_switch_account(
    app: AppHandle,
    id: String,
) -> Result<CanvasAccount, String> {
    let mut file = accounts_file(&app)?;
    let account = file
        .accounts
        .iter()
        .find(|entry| account_key(entry) == id)
        .cloned()
        .ok_or_else(|| "That Canvas account is no longer saved.".to_string())?;
    if account.needs_sign_in {
        return Err("That Canvas account needs to connect again.".to_string());
    }
    if load_token(&app, &account).is_err() {
        return Err("That Canvas account needs to connect again.".to_string());
    }
    if account.biometric {
        if let Some(message) = prompt_canvas_unlock().await {
            return Err(message);
        }
    }
    if let Ok(mut guard) = GUEST.lock() {
        *guard = None;
    }
    file.active = id;
    write_accounts(&app, &file)?;
    Ok(account)
}

#[tauri::command]
pub fn canvas_remove_account(
    app: AppHandle,
    id: String,
) -> Result<Option<CanvasAccount>, String> {
    let mut file = accounts_file(&app)?;
    let existing = file
        .accounts
        .iter()
        .find(|entry| account_key(entry) == id)
        .cloned();
    if let Some(account) = &existing {
        delete_token(&app, account);
        crate::canvas_cache::forget_account(&app, account);
    }
    file.accounts
        .retain(|account| account_key(account) != id);
    let active_ok = file
        .accounts
        .iter()
        .any(|account| account_key(account) == file.active && !account.needs_sign_in);
    if !active_ok {
        file.active = file
            .accounts
            .iter()
            .find(|account| !account.needs_sign_in)
            .map(account_key)
            .unwrap_or_default();
    }
    write_accounts(&app, &file)?;
    if existing.is_some() {
        crate::pair::note_account_removed(&app, "canvas", &id);
    }
    Ok(file
        .accounts
        .into_iter()
        .find(|account| account_key(account) == file.active))
}

#[tauri::command]
pub fn canvas_set_biometric(app: AppHandle, id: String, enabled: bool) -> Result<(), String> {
    let mut file = accounts_file(&app)?;
    let Some(account) = file
        .accounts
        .iter_mut()
        .find(|entry| account_key(entry) == id)
    else {
        return Err("That Canvas account is no longer saved.".to_string());
    };
    if account.needs_sign_in {
        return Err("Sign in to that account before changing its unlock setting.".to_string());
    }
    account.biometric = enabled;
    write_accounts(&app, &file)
}

#[tauri::command]
pub async fn canvas_courses(
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<Vec<CanvasCourse>, String> {
    let (account, token) = session(&app)?;
    let url = api_url(
        &account,
        "api/v1/courses",
        &[
            ("enrollment_state", "active".to_string()),
            ("per_page", "100".to_string()),
        ],
    )?;
    let items = canvas_get_all(&state.http, &token, url, 5).await?;
    Ok(items
        .iter()
        .filter(|item| !crate::api::field_bool(item, &["access_restricted_by_date"]).unwrap_or(false))
        .filter_map(|item| {
            let id = id_string(item)?;
            Some(CanvasCourse {
                id,
                name: field_string(item, &["name"]).unwrap_or_else(|| "Canvas course".to_string()),
                code: field_string(item, &["course_code", "code"]).unwrap_or_default(),
            })
        })
        .collect())
}

pub(crate) fn id_string(value: &Value) -> Option<String> {
    field_string(value, &["id", "ID", "Id"])
}

pub(crate) fn api_url(
    account: &CanvasAccount,
    path: &str,
    query: &[(&str, String)],
) -> Result<Url, String> {
    api_url_base(&account.base_url, path, query)
}

pub(crate) fn api_url_base(
    base_url: &str,
    path: &str,
    query: &[(&str, String)],
) -> Result<Url, String> {
    let base = base_url.trim_end_matches('/');
    let mut url = Url::parse(&format!("{}/{}", base, path.trim_start_matches('/')))
        .map_err(|_| "Couldn't build a Canvas request.".to_string())?;
    if !query.is_empty() {
        let mut pairs = url.query_pairs_mut();
        for (key, value) in query {
            pairs.append_pair(key, value);
        }
    }
    Ok(url)
}

pub(crate) fn same_canvas_host(account: &CanvasAccount, url: &Url) -> bool {
    let Ok(base) = Url::parse(&account.base_url) else {
        return false;
    };
    url.scheme() == "https"
        && url.host_str().map(str::to_ascii_lowercase)
            == base.host_str().map(str::to_ascii_lowercase)
        && url.port_or_known_default() == base.port_or_known_default()
}

fn next_link(headers: &HeaderMap, current: &Url) -> Option<Url> {
    let header = headers.get("link")?.to_str().ok()?;
    for part in header.split(',') {
        let part = part.trim();
        if part.contains("rel=\"next\"") || part.contains("rel=next") {
            let start = part.find('<')? + 1;
            let end = part[start..].find('>')? + start;
            let link = Url::parse(&part[start..end]).ok()?;
            if link.scheme() == "https" && link.host_str() == current.host_str() {
                return Some(link);
            }
        }
    }
    None
}

fn error_detail(text: &str) -> String {
    if let Ok(value) = serde_json::from_str::<Value>(text) {
        if let Some(errors) = value.get("errors").and_then(Value::as_array) {
            let messages: Vec<String> = errors
                .iter()
                .filter_map(|error| {
                    error
                        .get("message")
                        .and_then(Value::as_str)
                        .map(str::to_string)
                })
                .collect();
            if !messages.is_empty() {
                return messages.join(" ");
            }
        }
        if let Some(message) = value.get("message").and_then(Value::as_str) {
            return message.to_string();
        }
        if let Some(message) = value.get("error").and_then(Value::as_str) {
            return message.to_string();
        }
    }
    text.trim().chars().take(180).collect()
}

pub(crate) fn check_status(status: StatusCode, text: &str) -> Result<(), String> {
    if status.is_success() {
        return Ok(());
    }
    if status == StatusCode::UNAUTHORIZED {
        return Err("Canvas rejected the access token. Check it is still valid, or create a new token.".to_string());
    }
    if status == StatusCode::FORBIDDEN {
        return Err("Canvas refused this request. Your university may have turned off access tokens for students.".to_string());
    }
    if status == StatusCode::TOO_MANY_REQUESTS {
        return Err("Canvas is rate limiting requests. Wait a moment and try again.".to_string());
    }
    if status == StatusCode::NOT_FOUND {
        return Err("Canvas couldn't find that (HTTP 404). Check the Canvas address or whether the item still exists.".to_string());
    }
    let detail = error_detail(text);
    if detail.is_empty() {
        Err(format!("Canvas returned HTTP {}.", status.as_u16()))
    } else {
        Err(format!("Canvas returned HTTP {}: {}", status.as_u16(), detail))
    }
}

pub(crate) async fn canvas_json(
    http: &Client,
    token: &str,
    method: Method,
    url: Url,
    body: Option<&Value>,
) -> Result<(Value, Option<Url>), String> {
    let mut request = http
        .request(method, url.clone())
        .header("Authorization", format!("Bearer {token}"))
        .header("Accept", "application/json");
    if let Some(body) = body {
        request = request.json(body);
    }
    let response = request
        .send()
        .await
        .map_err(|_| "Can't reach Canvas. Check your connection and the Canvas address.".to_string())?;
    let status = response.status();
    let headers = response.headers().clone();
    let next = if status.is_success() {
        next_link(&headers, &url)
    } else {
        None
    };
    let text = response
        .text()
        .await
        .map_err(|_| "Canvas didn't respond properly.".to_string())?;
    check_status(status, &text)?;
    if text.trim().is_empty() {
        return Ok((Value::Null, next));
    }
    let value = serde_json::from_str(&text)
        .map_err(|_| "Canvas returned data this app couldn't read.".to_string())?;
    Ok((value, next))
}

pub(crate) async fn canvas_form(
    http: &Client,
    token: &str,
    method: Method,
    url: Url,
    fields: &[(&str, &str)],
) -> Result<Value, String> {
    let response = http
        .request(method, url)
        .header("Authorization", format!("Bearer {token}"))
        .header("Accept", "application/json")
        .form(fields)
        .send()
        .await
        .map_err(|_| "Can't reach Canvas. Check your connection and the Canvas address.".to_string())?;
    let status = response.status();
    let text = response
        .text()
        .await
        .map_err(|_| "Canvas didn't respond properly.".to_string())?;
    check_status(status, &text)?;
    if text.trim().is_empty() {
        return Ok(Value::Null);
    }
    Ok(serde_json::from_str(&text).unwrap_or(Value::Null))
}

pub(crate) async fn canvas_get_all(
    http: &Client,
    token: &str,
    mut url: Url,
    max_pages: usize,
) -> Result<Vec<Value>, String> {
    let mut items = Vec::new();
    for _ in 0..max_pages.max(1) {
        let (value, next) = canvas_json(http, token, Method::GET, url, None).await?;
        match value {
            Value::Array(mut page) => items.append(&mut page),
            Value::Null => {}
            _ => return Err("Canvas returned data this app couldn't read.".to_string()),
        }
        match next {
            Some(link) => url = link,
            None => break,
        }
    }
    Ok(items)
}
