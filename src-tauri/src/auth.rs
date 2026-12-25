use crate::api::{fetch_dashboard, fetch_diary, ApiClient, ApiError};
use crate::cache;
use crate::messages::{self, MessageError};
use crate::models::{
    Dashboard, DaymapUser, DiaryItem, DiscoverInfo, MessageFolder, MessagePerson, StoredSession,
};
use crate::prefs;
use std::future::Future;
use base64::{engine::general_purpose::URL_SAFE_NO_PAD, Engine as _};
use chrono::{Datelike, NaiveDate, Utc};
use rand::{rngs::OsRng, RngCore};
use reqwest::Client;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use sha2::{Digest, Sha256};
use std::fs;
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;
use std::time::Duration;
#[cfg(desktop)]
use tauri::webview::WebviewWindowBuilder;
use tauri::{AppHandle, Emitter, Manager, State, WebviewUrl};
use url::Url;

const AUTH_WINDOW_LABEL: &str = "daymap-auth";
// Android keeps its session in the app's data folder, not in a keychain.
#[cfg(not(target_os = "android"))]
const KEYRING_SERVICE: &str = "com.daymap.client.tauri";
#[cfg(not(target_os = "android"))]
const KEYRING_ACCOUNT: &str = "session";
const AUTH_SUCCESS_EVENT: &str = "auth-success";
const AUTH_ERROR_EVENT: &str = "auth-error";

pub struct AppState {
    pub http: Client,
    pub(crate) auth: Mutex<AuthState>,
    pub(crate) mailbox_sync_running: AtomicBool,
    /// When this run of the app started. Data saved before it is fetched again
    /// the first time it is needed, which is what opening the app (or the first
    /// load of a new day) should do; data saved during this run is served from
    /// the cache without asking Daymap again.
    pub(crate) started_at: chrono::DateTime<Utc>,
}

pub(crate) struct AuthState {
    pending: Option<PendingAuth>,
    session: Option<StoredSession>,
    /// A guest session is kept in memory only: no keychain entry, no account
    /// record, no offline cache and no configuration sharing.
    pub(crate) guest: bool,
    /// Mobile only: where the main webview was before it showed the Daymap
    /// sign-in page, so the app can be put back on screen afterwards.
    #[cfg(mobile)]
    return_url: Option<Url>,
    /// Mobile only: bumped for each sign-in attempt so an old watcher stops.
    #[cfg(mobile)]
    watch_id: u64,
    /// The last sign-in error, kept until the app screen asks for it. Mobile
    /// sign-in reloads the app when it returns, so an event sent while the
    /// Daymap page is showing would be lost.
    last_auth_error: Option<String>,
}

impl AppState {
    pub fn new() -> Self {
        let http = Client::builder()
            .timeout(Duration::from_secs(25))
            .user_agent(format!("DaymapTauri/{}", env!("CARGO_PKG_VERSION")))
            .build()
            .expect("could not create the HTTP client");
        Self {
            http,
            auth: Mutex::new(AuthState {
                pending: None,
                session: None,
                guest: false,
                #[cfg(mobile)]
                return_url: None,
                #[cfg(mobile)]
                watch_id: 0,
                last_auth_error: None,
            }),
            mailbox_sync_running: AtomicBool::new(false),
            started_at: Utc::now(),
        }
    }
}

#[derive(Clone)]
struct PendingAuth {
    guest: bool,
    school_code: String,
    redirect_uri: String,
    api_base: String,
    id_server: String,
    client_id: String,
    verifier: String,
    state: String,
    auth_url: String,
}

struct TokenBundle {
    access_token: String,
    refresh_token: Option<String>,
    id_token: Option<String>,
    expires_in: i64,
}

#[derive(Default)]
struct Callback {
    code: Option<String>,
    error: Option<String>,
    error_description: Option<String>,
    state: Option<String>,
}

#[tauri::command]
pub async fn begin_sign_in(
    school: String,
    guest: Option<bool>,
    state: State<'_, AppState>,
) -> Result<(), String> {
    let code = normalize_school(&school)?;
    let info = discover(&state.http, &code).await?;
    let api_base = info
        .api
        .as_deref()
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .ok_or_else(|| "That school didn't return a usable Daymap configuration.".to_string())?
        .to_string();
    let client_id = info
        .client_id
        .as_deref()
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .ok_or_else(|| "That school didn't return a usable Daymap configuration.".to_string())?
        .to_string();
    let id_server = info
        .id_server
        .as_deref()
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .ok_or_else(|| "That school didn't return a usable Daymap configuration.".to_string())?
        .trim_end_matches('/')
        .to_string();

    let redirect_uri = format!("https://{code}.daymap.net/daymap/mobile/");
    let verifier = random_value(64);
    let challenge = URL_SAFE_NO_PAD.encode(Sha256::digest(verifier.as_bytes()));
    let state_value = random_value(24);

    let mut auth_url = Url::parse(&format!("{id_server}/connect/authorize"))
        .map_err(|_| "Couldn't start the Daymap sign-in flow.".to_string())?;
    {
        let mut pairs = auth_url.query_pairs_mut();
        pairs
            .append_pair("client_id", &client_id)
            .append_pair("redirect_uri", &redirect_uri)
            .append_pair("response_type", "code")
            .append_pair("scope", "openid offline_access")
            .append_pair("state", &state_value)
            .append_pair("nonce", &random_value(24))
            .append_pair("code_challenge_method", "S256")
            .append_pair("code_challenge", &challenge);
    }

    let mut guard = state
        .auth
        .lock()
        .map_err(|_| "The sign-in state is unavailable.".to_string())?;
    guard.pending = Some(PendingAuth {
        guest: guest.unwrap_or(false),
        school_code: code,
        redirect_uri,
        api_base,
        id_server,
        client_id,
        verifier,
        state: state_value,
        auth_url: auth_url.to_string(),
    });
    guard.last_auth_error = None;
    Ok(())
}

/// Windows deadlocks when a WebView2 window is built from a synchronous
/// command. Tauri runs async commands off the main thread, so this must stay
/// async even though the body has no await points.
#[tauri::command]
pub async fn open_auth_window(app: AppHandle, state: State<'_, AppState>) -> Result<(), String> {
    let auth_url = {
        let guard = state
            .auth
            .lock()
            .map_err(|_| "The sign-in state is unavailable.".to_string())?;
        guard
            .pending
            .as_ref()
            .map(|pending| pending.auth_url.clone())
            .ok_or_else(|| "Start sign-in again.".to_string())?
    };

    let parsed = Url::parse(&auth_url).map_err(|_| "The Daymap sign-in address was invalid.".to_string())?;

    // A phone has one activity and one main window. A second WebviewWindow
    // there aborts the app inside wry (`no available activity`), so on mobile
    // the Daymap sign-in page opens in the main window itself and the app is
    // put back as soon as the code arrives or sign-in fails.
    #[cfg(mobile)]
    {
        return open_auth_in_main_window(app, parsed);
    }

    #[cfg(desktop)]
    {
        if let Some(existing) = app.get_webview_window(AUTH_WINDOW_LABEL) {
            let _ = existing.close();
        }

        let navigation_app = app.clone();
        let window = WebviewWindowBuilder::new(&app, AUTH_WINDOW_LABEL, WebviewUrl::External(parsed))
            .title("Sign in to Daymap")
            .inner_size(820.0, 860.0)
            .min_inner_size(540.0, 620.0)
            .center()
            .on_navigation(move |url| {
                if let Some(callback) = parse_callback(url) {
                    handle_callback(navigation_app.clone(), callback);
                    false
                } else {
                    true
                }
            })
            .build()
            .map_err(|error| format!("Couldn't open the Daymap sign-in window: {error}"))?;

        let _ = window;
        Ok(())
    }
}

/// Mobile: show the Daymap sign-in page in the main webview, the only one
/// wry can create on a phone, and remember where to return to afterwards.
#[cfg(mobile)]
fn open_auth_in_main_window(app: AppHandle, auth_url: Url) -> Result<(), String> {
    let window = app
        .get_webview_window("main")
        .ok_or_else(|| "Couldn't find the Daymap window.".to_string())?;
    let app_url = window
        .url()
        .ok()
        .filter(is_app_url)
        .unwrap_or_else(default_app_url);

    let watch_id = {
        let state = app.state::<AppState>();
        let mut guard = state
            .auth
            .lock()
            .map_err(|_| "The sign-in state is unavailable.".to_string())?;
        guard.watch_id = guard.watch_id.wrapping_add(1);
        guard.return_url = Some(app_url);
        guard.watch_id
    };

    if let Err(error) = window.navigate(auth_url) {
        let state = app.state::<AppState>();
        if let Ok(mut guard) = state.auth.lock() {
            guard.watch_id = guard.watch_id.wrapping_add(1);
            guard.return_url = None;
            guard.pending = None;
        }
        return Err(format!("Couldn't open the Daymap sign-in page: {error}"));
    }

    watch_main_window_for_callback(app, window, watch_id);
    Ok(())
}

#[cfg(mobile)]
fn is_app_url(url: &Url) -> bool {
    match url.scheme() {
        "tauri" => true,
        "http" | "https" => url
            .host_str()
            .is_some_and(|host| host == "tauri.localhost" || host == "localhost"),
        _ => false,
    }
}

#[cfg(mobile)]
fn default_app_url() -> Url {
    #[cfg(target_os = "android")]
    const APP_URL: &str = "http://tauri.localhost/";
    #[cfg(not(target_os = "android"))]
    const APP_URL: &str = "tauri://localhost/";
    Url::parse(APP_URL).expect("the app URL is valid")
}

/// Mobile: put the app back on screen and record why sign-in stopped, if it
/// failed. The reloaded app asks for that error with `take_auth_error`.
#[cfg(mobile)]
fn return_to_app(app: &AppHandle, error: Option<String>) {
    let url = {
        let state = app.state::<AppState>();
        let Ok(mut guard) = state.auth.lock() else {
            return;
        };
        guard.pending = None;
        guard.watch_id = guard.watch_id.wrapping_add(1);
        guard.last_auth_error = error;
        guard.return_url.take()
    };
    if let Some(url) = url {
        eprintln!("Daymap sign-in finished; returning to the app");
        if let Some(window) = app.get_webview_window("main") {
            if let Err(error) = window.navigate(url) {
                eprintln!("Daymap could not return to the app: {error}");
            }
        }
    }
}

#[cfg(not(mobile))]
fn return_to_app(_app: &AppHandle, _error: Option<String>) {}

#[tauri::command]
pub fn take_auth_error(state: State<'_, AppState>) -> Option<String> {
    state
        .auth
        .lock()
        .ok()
        .and_then(|mut guard| guard.last_auth_error.take())
}

#[tauri::command]
pub fn cancel_sign_in(app: AppHandle, state: State<'_, AppState>) {
    if let Ok(mut guard) = state.auth.lock() {
        guard.pending = None;
    }
    close_auth_window(&app);
}

#[tauri::command]
pub async fn restore_session(
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<Option<DaymapUser>, String> {
    let accounts = accounts_file(&app);
    let Some(account) = accounts
        .accounts
        .iter()
        .find(|entry| entry.id == accounts.active)
        .cloned()
    else {
        clear_session_marker(&app);
        cache::set_disabled(false);
        return Ok(None);
    };
    if account.biometric
        && session_marker_path(&app).is_some_and(|path| path.exists())
    {
        let unlock = tokio::task::spawn_blocking(crate::touch_id::unlock_if_available)
            .await
            .unwrap_or(crate::touch_id::Unlock::Locked);
        if unlock == crate::touch_id::Unlock::Locked {
            // Name the biometric the device actually offered, so an iPhone is
            // not told about Touch ID.
            let message = if crate::touch_id::biometry_kind() == "face" {
                "Face ID didn't unlock Daymap. Sign in to continue."
            } else {
                "Touch ID didn't unlock Daymap. Sign in to continue."
            };
            let _ = app.emit(AUTH_ERROR_EVENT, message);
            return Ok(None);
        }
    }

    let Some(mut session) = load_session_for(&account.id) else {
        clear_session_marker(&app);
        return Ok(None);
    };
    mark_session_saved(&app);

    if session.expires_at <= Utc::now().timestamp() + 60 {
        if session.refresh_token.is_some() {
            if let Err(error) = refresh_and_store(&state, &mut session).await {
                // Keep the account available so cached messages and classes can
                // still be read without a connection. API commands fall back to
                // the offline cache and retry the refresh when they can.
                eprintln!("Daymap session refresh will be retried later: {error}");
            }
        }
    }

    {
        let mut guard = state
            .auth
            .lock()
            .map_err(|_| "The session state is unavailable.".to_string())?;
        guard.session = Some(session.clone());
        guard.guest = false;
    }
    cache::set_disabled(false);
    let _ = app.emit("session-restored", &session.user);
    Ok(Some(session.user))
}

#[tauri::command]
pub async fn load_dashboard(
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<Dashboard, String> {
    let mut session = {
        let guard = state
            .auth
            .lock()
            .map_err(|_| "The session state is unavailable.".to_string())?;
        guard
            .session
            .clone()
            .ok_or_else(|| "You are not signed in.".to_string())?
    };

    let token = match valid_token(&state, &mut session).await {
        Ok(token) => token,
        Err(error) => {
            if let Some(cached) = cache::load_dashboard(&app, &session.user) {
                return Ok(cached);
            }
            return Err(error);
        }
    };
    let client = ApiClient::new(
        state.http.clone(),
        session.api_base.clone(),
        session.client_id.clone(),
    )
    .map_err(|error| error.to_string())?;

    let mut result = fetch_dashboard(&client, &session.user, &token).await;
    if matches!(result, Err(ApiError::Unauthorized)) {
        if refresh_and_store(&state, &mut session).await.is_ok() {
            let token = session.access_token.clone();
            result = fetch_dashboard(&client, &session.user, &token).await;
        }
    }

    match result {
        Ok(mut dashboard) => {
            dashboard.offline = false;
            let _ = cache::save_dashboard(&app, &session.user, &dashboard);
            let (from, to) = crate::api::diary_window();
            let _ = cache::save_dashboard_weeks(&app, &session.user, &dashboard.diary, &from, &to);
            // Fill in the surrounding weeks and their class overviews while
            // nothing else is happening, so opening a lesson offline works.
            crate::prefetch::start(app.clone());
            Ok(dashboard)
        }
        Err(error) => {
            if let Some(cached) = cache::load_dashboard(&app, &session.user) {
                return Ok(cached);
            }
            Err(error.to_string())
        }
    }
}

#[tauri::command]
pub fn load_cached_dashboard(
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<Option<Dashboard>, String> {
    let user = current_user(&state).ok_or_else(|| "You are not signed in.".to_string())?;
    Ok(cache::load_dashboard(&app, &user))
}

#[tauri::command]
pub fn cached_timetable_week(
    app: AppHandle,
    from: String,
    state: State<'_, AppState>,
) -> Result<Option<Vec<DiaryItem>>, String> {
    let date = parse_timetable_day(&from)?;
    let week = week_start(date).format("%Y-%m-%d").to_string();
    let user = current_user(&state).ok_or_else(|| "You are not signed in.".to_string())?;
    Ok(cache::diary_week(&app, &user, &week))
}

#[tauri::command]
pub fn reset_cache(app: AppHandle) -> Result<(), String> {
    cache::clear(&app)
}

#[tauri::command]
pub async fn load_timetable(
    app: AppHandle,
    from: String,
    to: String,
    refresh: Option<bool>,
    state: State<'_, AppState>,
) -> Result<Vec<DiaryItem>, String> {
    let from_date = parse_timetable_day(&from)?;
    let to_date = parse_timetable_day(&to)?;
    if to_date < from_date {
        return Err("That timetable date range is invalid.".to_string());
    }
    if (to_date - from_date).num_days() > 31 {
        return Err("That timetable date range is too long.".to_string());
    }

    let week = week_start(from_date).format("%Y-%m-%d").to_string();
    let user = current_user(&state).ok_or_else(|| "You are not signed in.".to_string())?;
    // A week already saved in this run is handed straight back; only a manual
    // refresh, a relaunch or a new day asks Daymap again.
    if !refresh.unwrap_or(false) {
        if let Some(lessons) = cache::diary_week_fresh(&app, &user, &week, state.started_at) {
            return Ok(lessons);
        }
    }
    let from = from_date.format("%Y-%m-%d").to_string();
    let to = to_date.format("%Y-%m-%d").to_string();
    let http = state.http.clone();
    let result = with_authenticated(state.inner(), move |session, token| {
        let http = http.clone();
        let from = from.clone();
        let to = to.clone();
        async move {
            let client =
                ApiClient::new(http, session.api_base.clone(), session.client_id.clone())?;
            fetch_diary(&client, &token, &from, &to)
                .await
                .map_err(MessageError::from)
        }
    })
    .await;

    match result {
        Ok(lessons) => {
            let _ = cache::save_diary_week(&app, &user, &week, &lessons);
            Ok(lessons)
        }
        // A cached week keeps the timetable readable when Daymap is unreachable.
        Err(error) => match cache::diary_week(&app, &user, &week) {
            Some(lessons) => Ok(lessons),
            None => Err(error),
        },
    }
}

fn week_start(date: NaiveDate) -> NaiveDate {
    date - chrono::Duration::days(date.weekday().num_days_from_monday() as i64)
}

fn parse_timetable_day(value: &str) -> Result<NaiveDate, String> {
    NaiveDate::parse_from_str(value.trim(), "%Y-%m-%d")
        .map_err(|_| "That timetable date wasn't valid.".to_string())
}

#[tauri::command]
pub async fn load_message_folders(
    app: AppHandle,
    refresh: Option<bool>,
    state: State<'_, AppState>,
) -> Result<Vec<MessageFolder>, String> {
    let user = current_user(&state).ok_or_else(|| "You are not signed in.".to_string())?;
    if !refresh.unwrap_or(false) {
        if let Some(folders) = cache::folders_fresh(&app, &user, state.started_at) {
            return Ok(folders);
        }
    }
    let http = state.http.clone();
    let result = with_authenticated(state.inner(), move |session, token| {
        let http = http.clone();
        async move { messages::load_folders(&http, &session.api_base, &token).await }
    })
    .await;
    match result {
        Ok(folders) => {
            let _ = cache::save_folders(&app, &user, &folders);
            Ok(folders)
        }
        Err(error) => {
            let folders = cache::folders(&app, &user);
            if folders.is_empty() {
                Err(error)
            } else {
                Ok(folders)
            }
        }
    }
}

#[tauri::command]
pub async fn load_folder_messages(
    app: AppHandle,
    folder_id: String,
    refresh: Option<bool>,
    state: State<'_, AppState>,
) -> Result<Vec<crate::models::DaymapMessage>, String> {
    let user = current_user(&state).ok_or_else(|| "You are not signed in.".to_string())?;
    let folder_id_for_cache = folder_id.clone();
    if !refresh.unwrap_or(false) {
        if let Some(saved) = cache::folder_messages_fresh(
            &app,
            &user,
            &folder_id_for_cache,
            state.started_at,
        ) {
            return Ok(saved);
        }
    }
    let http = state.http.clone();
    let result = with_authenticated(state.inner(), move |session, token| {
        let http = http.clone();
        let folder_id = folder_id.clone();
        async move {
            messages::load_folder_messages(&http, &session.api_base, &token, &folder_id).await
        }
    })
    .await;
    match result {
        Ok(messages) => {
            let _ = cache::save_folder_messages(&app, &user, &folder_id_for_cache, &messages);
            Ok(messages)
        }
        Err(error) => {
            let messages = cache::folder_messages(&app, &user, &folder_id_for_cache);
            if messages.is_empty() {
                Err(error)
            } else {
                Ok(messages)
            }
        }
    }
}

#[tauri::command]
pub async fn load_message_recipients(
    app: AppHandle,
    message_id: i64,
    state: State<'_, AppState>,
) -> Result<Vec<MessagePerson>, String> {
    let user = current_user(&state).ok_or_else(|| "You are not signed in.".to_string())?;
    let http = state.http.clone();
    let result = with_authenticated(state.inner(), move |session, token| {
        let http = http.clone();
        async move {
            messages::load_recipients(&http, &session.api_base, &token, message_id).await
        }
    })
    .await;
    let keep_contacts = prefs::contacts_enabled(&app);
    match result {
        Ok(mut people) => {
            // Thread participants can include parents; they are not shown here.
            cache::retain_visible(&mut people);
            // An empty live result usually means the school's thread payload
            // doesn't carry recipient objects. Show what the last mailbox sync
            // recorded instead of an empty People list.
            if keep_contacts && people.is_empty() {
                people = cache::thread_people(&app, &user, message_id);
                cache::retain_visible(&mut people);
            }
            cache::enrich_roles(&app, &user, &mut people);
            if keep_contacts && !people.is_empty() {
                let _ = cache::record_thread_people(&app, &user, message_id, &people);
            }
            Ok(people)
        }
        Err(error) => {
            let mut people = if keep_contacts {
                cache::thread_people(&app, &user, message_id)
            } else {
                Vec::new()
            };
            cache::retain_visible(&mut people);
            cache::enrich_roles(&app, &user, &mut people);
            if people.is_empty() {
                Err(error)
            } else {
                Ok(people)
            }
        }
    }
}

#[tauri::command]
pub async fn search_contacts(
    app: AppHandle,
    term: String,
    state: State<'_, AppState>,
) -> Result<Vec<MessagePerson>, String> {
    let term = term.trim().to_string();
    if term.chars().count() < 3 {
        return Ok(Vec::new());
    }
    let user = current_user(&state).ok_or_else(|| "You are not signed in.".to_string())?;
    // With contact caching off, match the Daymap website: ask Daymap on every
    // search instead of showing everyone already saved on this computer.
    let cache_contacts = prefs::contacts_enabled(&app);
    let mut local = if cache_contacts {
        cache::search_people(&app, &user, &term)
    } else {
        Vec::new()
    };
    cache::retain_visible(&mut local);
    // Student and parent names only exist in cached message participants.
    // Return those immediately rather than making search depend on a slow
    // directory request that only contains staff.
    if !local.is_empty() {
        return Ok(local);
    }
    let http = state.http.clone();
    let remote = with_authenticated(state.inner(), move |session, token| {
        let http = http.clone();
        let term = term.clone();
        async move { messages::search_contacts(&http, &session, &token, &term).await }
    })
    .await;

    match remote {
        Ok(mut people) => {
            // Parents are never offered as recipients, cached or not.
            cache::retain_visible(&mut people);
            if cache_contacts {
                let _ = cache::merge_people(&app, &user, &people);
            }
            Ok(merge_people_results(local, people))
        }
        Err(error) => {
            if local.is_empty() {
                Err(error)
            } else {
                Ok(local)
            }
        }
    }
}

fn merge_people_results(
    mut local: Vec<MessagePerson>,
    remote: Vec<MessagePerson>,
) -> Vec<MessagePerson> {
    for person in remote {
        if let Some(existing) = local.iter_mut().find(|item| item.id == person.id) {
            if title_quality(&person.title) > title_quality(&existing.title)
                || (existing.type_label == "Contact" && person.type_label != "Contact")
            {
                *existing = person;
            }
        } else {
            local.push(person);
        }
    }
    local.sort_by(|left, right| {
        let rank = |label: &str| match label {
            "Student" | "Parent" => 0,
            "Staff" => 1,
            _ => 2,
        };
        rank(&left.type_label)
            .cmp(&rank(&right.type_label))
            .then_with(|| left.title.to_lowercase().cmp(&right.title.to_lowercase()))
    });
    local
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

#[tauri::command]
pub async fn sync_mailbox(
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<(), String> {
    if state.mailbox_sync_running.swap(true, Ordering::SeqCst) {
        return Ok(());
    }
    let result = sync_mailbox_inner(&app, state.inner()).await;
    state.mailbox_sync_running.store(false, Ordering::SeqCst);
    if result.is_ok() {
        let _ = app.emit("people-updated", true);
    }
    result
}

pub(crate) async fn sync_mailbox_inner(app: &AppHandle, state: &AppState) -> Result<(), String> {
    let user = current_user(state).ok_or_else(|| "You are not signed in.".to_string())?;
    if !cache::mailbox_needs_sync(app, &user) {
        return Ok(());
    }
    let known = cache::thread_ids(app, &user);
    let include_people = prefs::contacts_enabled(app);
    let http = state.http.clone();
    let snapshot = with_authenticated(state, move |session, token| {
        let http = http.clone();
        let known = known.clone();
        async move {
            messages::sync_mailbox(&http, &session, &token, &known, include_people).await
        }
    })
    .await?;

    cache::save_mailbox(
        app,
        &user,
        &snapshot.folders,
        &snapshot.messages,
        &snapshot.people,
        &snapshot.thread_people,
    )?;
    Ok(())
}

#[tauri::command]
pub async fn send_new_message(
    app: AppHandle,
    text: String,
    contact_ids: Vec<i64>,
    attachment_ids: Vec<i64>,
    state: State<'_, AppState>,
) -> Result<(), String> {
    let text = text.trim().to_string();
    if (text.is_empty() && attachment_ids.is_empty()) || contact_ids.is_empty() {
        return Err("Choose a recipient and write a message first.".to_string());
    }
    let http = state.http.clone();
    with_authenticated(state.inner(), move |session, token| {
        let http = http.clone();
        let text = text.clone();
        let contact_ids = contact_ids.clone();
        let attachment_ids = attachment_ids.clone();
        async move {
            messages::send_new(
                &http,
                &session.api_base,
                &token,
                &text,
                &contact_ids,
                &attachment_ids,
            )
            .await
        }
    })
    .await?;

    // The sent folder and the inbox have both changed, so their saved pages
    // are dropped instead of being shown as if nothing had been sent.
    if let Some(user) = current_user(&state) {
        let _ = cache::forget_mailbox(&app, &user);
    }
    Ok(())
}

#[tauri::command]
pub async fn send_reply(
    app: AppHandle,
    text: String,
    message_id: i64,
    attachment_ids: Vec<i64>,
    state: State<'_, AppState>,
) -> Result<(), String> {
    let text = text.trim().to_string();
    if text.is_empty() && attachment_ids.is_empty() {
        return Err("Write a reply first.".to_string());
    }
    let http = state.http.clone();
    with_authenticated(state.inner(), move |session, token| {
        let http = http.clone();
        let text = text.clone();
        let attachment_ids = attachment_ids.clone();
        async move {
            messages::send_reply(
                &http,
                &session,
                &token,
                &text,
                message_id,
                &attachment_ids,
            )
            .await
        }
    })
    .await?;

    // The thread and the inbox changed with the reply.
    if let Some(user) = current_user(&state) {
        let _ = cache::forget_mailbox(&app, &user);
    }
    Ok(())
}

#[tauri::command]
pub async fn upload_message_attachment(
    app: AppHandle,
    path: String,
    mime: Option<String>,
    state: State<'_, AppState>,
) -> Result<i64, String> {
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
        .unwrap_or_else(|| crate::assignments::guess_mime(&file_name));

    let http = state.http.clone();
    with_authenticated(state.inner(), move |session, token| {
        let http = http.clone();
        let file_name = file_name.clone();
        let mime = mime.clone();
        let data = data.clone();
        async move {
            let student_id = session
                .user
                .daymap_id
                .filter(|id| *id > 0)
                .ok_or_else(|| {
                    crate::messages::MessageError::Message(
                        "Daymap didn't return a student ID for this account.".to_string(),
                    )
                })?;
            messages::upload_message_file(
                &http,
                &session.api_base,
                &token,
                student_id,
                &file_name,
                &mime,
                &data,
            )
            .await
        }
    })
    .await
}

/// Sign out of the account on screen. Other saved Daymap accounts stay signed
/// in; when one remains it becomes active and is returned so the interface can
/// show it straight away. A guest session is dropped without touching any
/// saved account.
#[tauri::command]
pub fn sign_out(app: AppHandle, state: State<'_, AppState>) -> Option<DaymapUser> {
    let was_guest = {
        let mut guard = state.auth.lock().ok()?;
        let guest = guard.guest;
        guard.session = None;
        guard.pending = None;
        guard.guest = false;
        guest
    };
    cache::set_disabled(false);
    crate::photo::forget(&app);
    close_auth_window(&app);
    if was_guest {
        return None;
    }
    let mut accounts = accounts_file(&app);
    let removed = accounts.active.clone();
    let existed = accounts.accounts.iter().any(|entry| entry.id == removed);
    if !removed.is_empty() {
        delete_session_for(&removed);
        accounts.accounts.retain(|entry| entry.id != removed);
    }
    fix_active_account(&mut accounts);
    let _ = save_accounts_file(&app, &accounts);
    if existed {
        crate::pair::note_account_removed(&app, "daymap", &removed);
    }
    if accounts.active.is_empty() {
        clear_session_marker(&app);
        return None;
    }
    let session = load_session_for(&accounts.active)?;
    if let Ok(mut guard) = state.auth.lock() {
        guard.session = Some(session.clone());
    }
    Some(session.user)
}

/// Open a web link in the system browser. The opener plugin is used instead of
/// spawning a desktop command, because a phone has no shell to spawn: iOS and
/// Android hand the URL to the system browser through the plugin.
#[tauri::command]
pub fn open_external(app: AppHandle, url: String) -> Result<(), String> {
    use tauri_plugin_opener::OpenerExt;

    let parsed = Url::parse(&url).map_err(|_| "That link is not valid.".to_string())?;
    if parsed.scheme() != "http" && parsed.scheme() != "https" {
        return Err("Only web links can be opened.".to_string());
    }
    app.opener()
        .open_url(parsed.as_str(), None::<&str>)
        .map_err(|error| format!("Couldn't open the link: {error}"))
}

/// Mobile only: prints which page the sign-in window reached, without the query
/// or fragment, so a report from a phone can say where the school's flow stopped
/// while the sign-in code itself never reaches a log.
#[cfg(mobile)]
fn log_auth_page(url: &Url) {
    let mut safe = url.clone();
    safe.set_query(None);
    safe.set_fragment(None);
    eprintln!("Daymap sign-in page: {safe}");
}

/// Mobile only: watch the main webview while it shows the Daymap sign-in
/// pages. A callback URL finishes sign-in; pressing Back to the app cancels
/// it. Only the page address without its query or fragment is ever logged.
#[cfg(mobile)]
fn watch_main_window_for_callback(app: AppHandle, window: tauri::WebviewWindow, watch_id: u64) {
    tauri::async_runtime::spawn(async move {
        let give_up = tokio::time::Instant::now() + std::time::Duration::from_secs(900);
        let mut saw_auth_page = false;
        let mut last_logged: Option<String> = None;
        loop {
            tokio::time::sleep(std::time::Duration::from_millis(120)).await;

            let still_wanted = {
                let state = app.state::<AppState>();
                let Ok(guard) = state.auth.lock() else {
                    return;
                };
                guard.watch_id == watch_id && guard.pending.is_some()
            };
            if !still_wanted || tokio::time::Instant::now() > give_up {
                return;
            }

            let Ok(url) = window.url() else {
                continue;
            };
            if is_app_url(&url) {
                // The user pressed Back to the app before finishing sign-in.
                if saw_auth_page {
                    let state = app.state::<AppState>();
                    if let Ok(mut guard) = state.auth.lock() {
                        if guard.watch_id == watch_id {
                            guard.pending = None;
                            guard.return_url = None;
                        }
                    }
                    return;
                }
                // The navigation to the sign-in page has not started yet.
                continue;
            }
            saw_auth_page = true;

            let mut safe = url.clone();
            safe.set_query(None);
            safe.set_fragment(None);
            let safe_text = safe.to_string();
            if last_logged.as_deref() != Some(safe_text.as_str()) {
                eprintln!("Daymap sign-in page: {safe_text}");
                last_logged = Some(safe_text);
            }

            if let Some(callback) = parse_callback(&url) {
                handle_callback(app.clone(), callback);
                return;
            }
        }
    });
}

fn handle_callback(app: AppHandle, callback: Callback) {
    if callback.code.is_none() && callback.error.is_none() {
        return;
    }

    let outcome: Result<(PendingAuth, String), String> = {
        let state = app.state::<AppState>();
        let mut guard = match state.auth.lock() {
            Ok(guard) => guard,
            Err(_) => {
                return;
            }
        };
        let Some(pending) = guard.pending.take() else {
            return;
        };

        if let Some(error) = callback.error {
            let message = callback
                .error_description
                .filter(|description| !description.is_empty())
                .unwrap_or(error);
            Err(message)
        } else if let Some(expected) = callback.state.as_deref() {
            if expected != pending.state.as_str() {
                Err("The sign-in response didn't match this request. Please try again.".to_string())
            } else if let Some(code) = callback.code {
                Ok((pending, code))
            } else {
                Err("Daymap didn't return a sign-in code.".to_string())
            }
        } else if let Some(code) = callback.code {
            Ok((pending, code))
        } else {
            Err("Daymap didn't return a sign-in code.".to_string())
        }
    };

    close_auth_window(&app);
    match outcome {
        Ok((pending, code)) => {
            let auth_app = app.clone();
            tauri::async_runtime::spawn(async move {
                finish_sign_in(auth_app, pending, code).await;
            });
        }
        Err(message) => {
            return_to_app(&app, Some(message.clone()));
            let _ = app.emit(AUTH_ERROR_EVENT, message);
        }
    }
}

async fn finish_sign_in(app: AppHandle, pending: PendingAuth, code: String) {
    let result = async {
        let http = app.state::<AppState>().http.clone();
        let tokens = exchange(&http, &pending, &code).await?;
        let user = fetch_user(&http, &pending, &tokens.access_token).await?;
        let session = StoredSession {
            school_code: pending.school_code.clone(),
            api_base: pending.api_base.clone(),
            id_server: pending.id_server.clone(),
            client_id: pending.client_id.clone(),
            access_token: tokens.access_token,
            refresh_token: tokens.refresh_token,
            id_token: tokens.id_token,
            expires_at: Utc::now().timestamp() + tokens.expires_in.max(60),
            user: user.clone(),
        };

        if pending.guest {
            // Nothing is written for a guest: no account entry, no keychain
            // session and no offline cache.
            cache::set_disabled(true);
        } else {
            cache::set_disabled(false);
            match save_session(&session) {
                Ok(()) => mark_session_saved(&app),
                Err(error) => {
                    eprintln!("Daymap session was not persisted: {error}")
                }
            }
            register_account(&app, &session.user, true);
        }
        {
            let state = app.state::<AppState>();
            let mut guard = state
                .auth
                .lock()
                .map_err(|_| "The session state is unavailable.".to_string())?;
            guard.session = Some(session);
            guard.guest = pending.guest;
        }
        Ok::<DaymapUser, String>(user)
    }
    .await;

    match result {
        Ok(user) => {
            return_to_app(&app, None);
            let _ = app.emit(AUTH_SUCCESS_EVENT, user);
        }
        Err(message) => {
            return_to_app(&app, Some(message.clone()));
            let _ = app.emit(AUTH_ERROR_EVENT, message);
        }
    }
}

async fn discover(http: &Client, school: &str) -> Result<DiscoverInfo, String> {
    let url = format!("https://{school}.daymap.net/daymap/dws/discover.ashx");
    let response = http
        .get(url)
        .send()
        .await
        .map_err(|error| {
            eprintln!("Daymap discovery request failed for {school}: {error}");
            format!(
                "Couldn't reach {}. Check the school code and your connection.",
                school.to_uppercase()
            )
        })?;
    if !response.status().is_success() {
        return Err(format!(
            "Couldn't reach {}. Check the school code and your connection.",
            school.to_uppercase()
        ));
    }
    response
        .json::<DiscoverInfo>()
        .await
        .map_err(|_| "That school code doesn't look like a Daymap school.".to_string())
}

async fn exchange(http: &Client, pending: &PendingAuth, code: &str) -> Result<TokenBundle, String> {
    let token_url = format!(
        "{}/connect/token",
        pending.id_server.trim_end_matches('/')
    );
    if let Ok(response) = http
        .post(token_url)
        .form(&[
            ("grant_type", "authorization_code"),
            ("client_id", pending.client_id.as_str()),
            ("code", code),
            ("redirect_uri", pending.redirect_uri.as_str()),
            ("code_verifier", pending.verifier.as_str()),
        ])
        .send()
        .await
    {
        if response.status().is_success() {
            if let Ok(text) = response.text().await {
                if let Some(tokens) = parse_tokens(&text) {
                    return Ok(tokens);
                }
            }
        }
    }

    let mut fallback = Url::parse(&format!(
        "{}/authentication/getToken",
        pending.api_base.trim_end_matches('/')
    ))
    .map_err(|_| "Daymap rejected the sign-in. Please try again.".to_string())?;
    {
        let mut pairs = fallback.query_pairs_mut();
        pairs
            .append_pair("code", code)
            .append_pair("redirectUri", &pending.redirect_uri)
            .append_pair("codeVerifier", &pending.verifier);
    }

    let response = http
        .get(fallback)
        .header("DaymapClientId", &pending.client_id)
        .header("Accept", "application/json")
        .send()
        .await
        .map_err(|_| "Couldn't reach Daymap to finish sign-in.".to_string())?;
    if !response.status().is_success() {
        let status = response.status();
        let text = response.text().await.unwrap_or_default();
        let detail = token_error(&text);
        return Err(detail.unwrap_or_else(|| {
            format!("Daymap rejected the sign-in (HTTP {}). Please try again.", status.as_u16())
        }));
    }
    let text = response
        .text()
        .await
        .map_err(|_| "Daymap didn't return an access token.".to_string())?;
    parse_tokens(&text).ok_or_else(|| "Daymap didn't return an access token.".to_string())
}

async fn fetch_user(
    http: &Client,
    pending: &PendingAuth,
    token: &str,
) -> Result<DaymapUser, String> {
    let mut url = Url::parse(&format!(
        "{}/authentication",
        pending.api_base.trim_end_matches('/')
    ))
    .map_err(|_| "Couldn't load your Daymap profile.".to_string())?;
    url.query_pairs_mut().append_pair("api-version", "3.0");

    let response = http
        .get(url)
        .header("Authorization", format!("Bearer {token}"))
        .header("DaymapClientId", &pending.client_id)
        .header("Accept", "application/json")
        .send()
        .await
        .map_err(|_| "Couldn't load your Daymap profile.".to_string())?;
    if !response.status().is_success() {
        return Err("Signed in, but Daymap wouldn't return your profile.".to_string());
    }
    let value = response
        .json::<Value>()
        .await
        .map_err(|_| "Your Daymap profile came back in an unexpected format.".to_string())?;
    serde_json::from_value::<DaymapUser>(value)
        .map_err(|_| "Your Daymap profile came back in an unexpected format.".to_string())
}

pub(crate) fn current_user(state: &AppState) -> Option<DaymapUser> {
    state
        .auth
        .lock()
        .ok()
        .and_then(|guard| guard.session.as_ref().map(|session| session.user.clone()))
}

pub(crate) async fn with_authenticated<T, F, Fut>(state: &AppState, operation: F) -> Result<T, String>
where
    T: Send,
    F: Fn(StoredSession, String) -> Fut + Send,
    Fut: Future<Output = Result<T, MessageError>> + Send,
{
    let mut session = {
        let guard = state
            .auth
            .lock()
            .map_err(|_| "The session state is unavailable.".to_string())?;
        guard
            .session
            .clone()
            .ok_or_else(|| "You are not signed in.".to_string())?
    };
    // Counted for as long as this request runs, so the background prefetch
    // waits instead of adding traffic to something the user is waiting on.
    let _active = crate::prefetch::ActiveRequest::new();
    let token = valid_token(state, &mut session).await?;
    match operation(session.clone(), token).await {
        Ok(value) => Ok(value),
        Err(MessageError::Unauthorized) => {
            refresh_and_store(state, &mut session).await?;
            let token = session.access_token.clone();
            operation(session, token)
                .await
                .map_err(|error| error.to_string())
        }
        Err(error) => Err(error.to_string()),
    }
}

async fn valid_token(state: &AppState, session: &mut StoredSession) -> Result<String, String> {
    if session.expires_at > Utc::now().timestamp() + 60 {
        return Ok(session.access_token.clone());
    }
    if session.refresh_token.is_none() {
        return Err("Your Daymap session has expired. Please sign in again.".to_string());
    }
    refresh_and_store(state, session).await?;
    Ok(session.access_token.clone())
}

async fn refresh_and_store(state: &AppState, session: &mut StoredSession) -> Result<(), String> {
    let refresh_token = session
        .refresh_token
        .clone()
        .ok_or_else(|| "Your Daymap session has expired. Please sign in again.".to_string())?;
    let token_url = format!("{}/connect/token", session.id_server.trim_end_matches('/'));
    let response = state
        .http
        .post(token_url)
        .form(&[
            ("grant_type", "refresh_token"),
            ("client_id", session.client_id.as_str()),
            ("refresh_token", refresh_token.as_str()),
        ])
        .send()
        .await
        .map_err(|_| "Couldn't refresh your Daymap session.".to_string())?;

    if response.status().as_u16() == 400 || response.status().as_u16() == 401 {
        return Err("Your Daymap session has expired. Please sign in again.".to_string());
    }
    if !response.status().is_success() {
        return Err("Couldn't refresh your Daymap session.".to_string());
    }
    let text = response
        .text()
        .await
        .map_err(|_| "Couldn't read the refreshed Daymap session.".to_string())?;
    let tokens = parse_tokens(&text)
        .ok_or_else(|| "Daymap didn't return a refreshed access token.".to_string())?;

    session.access_token = tokens.access_token;
    session.refresh_token = tokens.refresh_token.or_else(|| session.refresh_token.clone());
    session.id_token = tokens.id_token.or_else(|| session.id_token.clone());
    session.expires_at = Utc::now().timestamp() + tokens.expires_in.max(60);

    let guest = state
        .auth
        .lock()
        .map(|guard| guard.guest)
        .unwrap_or(false);
    if !guest {
        if let Err(error) = save_session(session) {
            eprintln!("Daymap session was not persisted: {error}");
        }
    }
    if let Ok(mut guard) = state.auth.lock() {
        guard.session = Some(session.clone());
    }
    Ok(())
}

fn parse_tokens(text: &str) -> Option<TokenBundle> {
    if let Ok(value) = serde_json::from_str::<Value>(text) {
        if let Value::String(raw) = &value {
            if !raw.is_empty() {
                return Some(TokenBundle {
                    access_token: raw.clone(),
                    refresh_token: None,
                    id_token: None,
                    expires_in: 3600,
                });
            }
        }
        if value.is_object() {
            let access = token_string(&value, &["access_token", "accessToken", "Token", "token"])?;
            return Some(TokenBundle {
                access_token: access,
                refresh_token: token_string(&value, &["refresh_token", "refreshToken"]),
                id_token: token_string(&value, &["id_token", "idToken"]),
                expires_in: token_number(&value, &["expires_in", "expiresIn"])
                    .map(|value| value as i64)
                    .filter(|value| *value > 0)
                    .unwrap_or(3600),
            });
        }
    }

    let trimmed = text.trim();
    if trimmed.starts_with("eyJ")
        || (trimmed.len() > 100 && !trimmed.chars().any(char::is_whitespace))
    {
        return Some(TokenBundle {
            access_token: trimmed.to_string(),
            refresh_token: None,
            id_token: None,
            expires_in: 3600,
        });
    }
    None
}

fn token_string(value: &Value, keys: &[&str]) -> Option<String> {
    keys.iter().find_map(|key| {
        value
            .get(*key)
            .and_then(Value::as_str)
            .filter(|value| !value.is_empty())
            .map(ToString::to_string)
    })
}

fn token_number(value: &Value, keys: &[&str]) -> Option<f64> {
    keys.iter().find_map(|key| {
        value.get(*key).and_then(|value| match value {
            Value::Number(number) => number.as_f64(),
            Value::String(text) => text.parse().ok(),
            _ => None,
        })
    })
}

fn token_error(text: &str) -> Option<String> {
    let value: Value = serde_json::from_str(text).ok()?;
    token_string(&value, &["error_description", "error"])
}

fn parse_callback(url: &Url) -> Option<Callback> {
    let mut callback = Callback::default();
    let mut found = false;

    for (key, value) in url.query_pairs() {
        let key = key.to_string();
        let value = value.to_string();
        found = true;
        match key.as_str() {
            "code" => callback.code = Some(value),
            "error" => callback.error = Some(value.replace('+', " ")),
            "error_description" => {
                callback.error_description = Some(value.replace('+', " "))
            }
            "state" => callback.state = Some(value),
            _ => {}
        }
    }

    if let Some(fragment) = url.fragment() {
        for (key, value) in url::form_urlencoded::parse(fragment.as_bytes()) {
            found = true;
            match key.as_ref() {
                "code" => callback.code = Some(value.into_owned()),
                "error" => callback.error = Some(value.replace('+', " ")),
                "error_description" => {
                    callback.error_description = Some(value.replace('+', " "))
                }
                "state" => callback.state = Some(value.into_owned()),
                _ => {}
            }
        }
    }

    if found && (callback.code.is_some() || callback.error.is_some()) {
        Some(callback)
    } else {
        None
    }
}

fn normalize_school(raw: &str) -> Result<String, String> {
    let mut value = raw.trim().to_lowercase();
    if value.contains("://") {
        if let Ok(url) = Url::parse(&value) {
            value = url.host_str().unwrap_or("").to_string();
        }
    }
    if value.ends_with(".daymap.net") {
        value.truncate(value.len() - ".daymap.net".len());
    }
    value = value.replace('/', "");
    if value.is_empty()
        || !value
            .chars()
            .all(|character| character.is_ascii_alphanumeric() || character == '-')
    {
        return Err("Enter your school's Daymap code, for example school.".to_string());
    }
    Ok(value)
}

fn random_value(bytes: usize) -> String {
    let mut buffer = vec![0_u8; bytes];
    OsRng.fill_bytes(&mut buffer);
    URL_SAFE_NO_PAD.encode(buffer)
}

fn close_auth_window(app: &AppHandle) {
    if let Some(window) = app.get_webview_window(AUTH_WINDOW_LABEL) {
        let _ = window.close();
    }
}

fn session_marker_path(app: &AppHandle) -> Option<PathBuf> {
    app.path()
        .app_data_dir()
        .ok()
        .map(|directory| directory.join("session.present"))
}

/// Record that a session exists without storing anything sensitive. The marker
/// only decides whether reopening the app should ask for Touch ID first.
fn mark_session_saved(app: &AppHandle) {
    let Some(path) = session_marker_path(app) else {
        return;
    };
    if let Some(parent) = path.parent() {
        let _ = fs::create_dir_all(parent);
    }
    let _ = fs::write(path, b"1");
}

fn clear_session_marker(app: &AppHandle) {
    if let Some(path) = session_marker_path(app) {
        let _ = fs::remove_file(path);
    }
}

fn touch_id_setting_path(app: &AppHandle) -> Option<PathBuf> {
    app.path()
        .app_data_dir()
        .ok()
        .map(|directory| directory.join("touch-id.enabled"))
}

/// Touch ID is on unless the user explicitly turned it off. A missing or
/// unreadable setting must never make the app skip the OS unlock by accident.
fn touch_id_setting_enabled(app: &AppHandle) -> bool {
    touch_id_setting_path(app)
        .and_then(|path| fs::read_to_string(path).ok())
        .map(|value| value.trim() != "0")
        .unwrap_or(true)
}

#[tauri::command]
pub fn touch_id_enabled(app: AppHandle) -> bool {
    let accounts = accounts_file(&app);
    accounts
        .accounts
        .iter()
        .find(|entry| entry.id == accounts.active)
        .map(|entry| entry.biometric)
        .unwrap_or_else(|| touch_id_setting_enabled(&app))
}

/// Which biometric this device has, so the unlock switch can say "Face ID" on
/// an iPhone and "Touch ID" on a Mac. The handle is unused: a command with no
/// parameters at all was registered but lost its name in the release binary,
/// so `invoke` could never find it. Keep the parameter.
#[tauri::command]
pub fn biometry_kind(_app: AppHandle) -> String {
    crate::touch_id::biometry_kind().to_string()
}

#[tauri::command]
pub fn set_touch_id_enabled(app: AppHandle, enabled: bool) -> Result<(), String> {
    let path = touch_id_setting_path(&app)
        .ok_or_else(|| "Couldn't find Daymap's settings folder.".to_string())?;
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)
            .map_err(|error| format!("Couldn't save the Touch ID setting: {error}"))?;
    }
    fs::write(path, if enabled { b"1" } else { b"0" })
        .map_err(|error| format!("Couldn't save the Touch ID setting: {error}"))?;
    let mut accounts = accounts_file(&app);
    if let Some(account) = accounts
        .accounts
        .iter_mut()
        .find(|entry| entry.id == accounts.active)
    {
        account.biometric = enabled;
        save_accounts_file(&app, &accounts)?;
    }
    Ok(())
}

#[cfg(not(target_os = "android"))]
fn keyring_entry_for(account: &str) -> Result<keyring::Entry, String> {
    keyring::Entry::new(KEYRING_SERVICE, account)
        .map_err(|error| format!("Couldn't access the OS keychain: {error}"))
}

#[cfg(not(target_os = "android"))]
fn save_session_for(id: &str, session: &StoredSession) -> Result<(), String> {
    let data = serde_json::to_string(session)
        .map_err(|_| "Couldn't encode the Daymap session.".to_string())?;
    keyring_entry_for(&format!("{KEYRING_ACCOUNT}:{id}"))?
        .set_password(&data)
        .map_err(|error| format!("Couldn't save the Daymap session: {error}"))
}

#[cfg(not(target_os = "android"))]
fn load_session_for(id: &str) -> Option<StoredSession> {
    let entry = match keyring_entry_for(&format!("{KEYRING_ACCOUNT}:{id}")) {
        Ok(entry) => entry,
        Err(error) => {
            eprintln!("{error}");
            return None;
        }
    };
    let data = match entry.get_password() {
        Ok(data) => data,
        Err(keyring::Error::NoEntry) => return None,
        Err(error) => {
            eprintln!("Couldn't read the Daymap session: {error}");
            return None;
        }
    };
    serde_json::from_str(&data).ok()
}

#[cfg(not(target_os = "android"))]
fn delete_session_for(id: &str) {
    if let Ok(entry) = keyring_entry_for(&format!("{KEYRING_ACCOUNT}:{id}")) {
        let _ = entry.delete_credential();
    }
}

#[cfg(not(target_os = "android"))]
fn load_legacy_session() -> Option<StoredSession> {
    let entry = keyring_entry_for(KEYRING_ACCOUNT).ok()?;
    let data = entry.get_password().ok()?;
    serde_json::from_str(&data).ok()
}

#[cfg(not(target_os = "android"))]
fn delete_legacy_session() {
    if let Ok(entry) = keyring_entry_for(KEYRING_ACCOUNT) {
        let _ = entry.delete_credential();
    }
}

// Android has no OS keychain `keyring` can use: its Android support is an
// in-memory mock, so a session written there disappeared with the process and
// every launch asked for the school code again. The session is kept in the
// app's own data folder instead, which is private to the app on a phone.
#[cfg(target_os = "android")]
static SESSION_PATH: std::sync::OnceLock<PathBuf> = std::sync::OnceLock::new();

/// Record where an Android build keeps its session. Called once, from setup,
/// before anything can sign in or restore.
#[cfg(target_os = "android")]
pub fn init_session_storage(app: &AppHandle) {
    let Ok(directory) = app.path().app_data_dir() else {
        return;
    };
    if fs::create_dir_all(&directory).is_err() {
        return;
    }
    let _ = SESSION_PATH.set(directory.join("session.json"));
}


#[cfg(target_os = "android")]
fn session_file() -> Result<&'static PathBuf, String> {
    SESSION_PATH
        .get()
        .ok_or_else(|| "Couldn't find Daymap's data folder.".to_string())
}

#[cfg(target_os = "android")]
fn android_session_path(id: &str) -> Result<PathBuf, String> {
    let digest = Sha256::digest(id.as_bytes());
    let name: String = digest.iter().take(8).map(|byte| format!("{byte:02x}")).collect();
    Ok(session_file()?
        .parent()
        .ok_or_else(|| "Couldn't find Daymap's data folder.".to_string())?
        .join(format!("session-{name}.json")))
}

#[cfg(target_os = "android")]
fn save_session_for(id: &str, session: &StoredSession) -> Result<(), String> {
    use std::io::Write as _;
    use std::os::unix::fs::OpenOptionsExt as _;

    let data = serde_json::to_string(session)
        .map_err(|_| "Couldn't encode the Daymap session.".to_string())?;
    let mut file = fs::OpenOptions::new()
        .write(true)
        .create(true)
        .truncate(true)
        .mode(0o600)
        .open(android_session_path(id)?)
        .map_err(|error| format!("Couldn't save the Daymap session: {error}"))?;
    file.write_all(data.as_bytes())
        .map_err(|error| format!("Couldn't save the Daymap session: {error}"))
}

#[cfg(target_os = "android")]
fn load_session_for(id: &str) -> Option<StoredSession> {
    let path = match android_session_path(id) {
        Ok(path) => path,
        Err(error) => {
            eprintln!("{error}");
            return None;
        }
    };
    let data = match fs::read_to_string(path) {
        Ok(data) => data,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => return None,
        Err(error) => {
            eprintln!("Couldn't read the Daymap session: {error}");
            return None;
        }
    };
    serde_json::from_str(&data).ok()
}

#[cfg(target_os = "android")]
fn delete_session_for(id: &str) {
    if let Ok(path) = android_session_path(id) {
        let _ = fs::remove_file(path);
    }
}

fn save_session(session: &StoredSession) -> Result<(), String> {
    save_session_for(&account_id(&session.user), session)
}

fn biometric_on() -> bool {
    true
}

/// One saved Daymap account, as the interface lists it. The session itself
/// stays in the keychain (or the Android app folder) under its own entry.
#[derive(Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SavedDaymapAccount {
    pub id: String,
    pub name: String,
    pub detail: String,
    #[serde(default = "biometric_on")]
    pub biometric: bool,
    /// True when the account came from a paired device and this device has
    /// not signed in to it yet. No session is stored here in that case.
    #[serde(default)]
    pub needs_sign_in: bool,
    /// Milliseconds of the last sign-in for this account on any paired device,
    /// so the newest login's name and school details win when lists merge.
    #[serde(default)]
    pub updated_at: u64,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DaymapAccounts {
    pub active: String,
    pub accounts: Vec<SavedDaymapAccount>,
}

#[derive(Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub(crate) struct DaymapAccountsFile {
    #[serde(default)]
    pub(crate) active: String,
    #[serde(default)]
    pub(crate) accounts: Vec<SavedDaymapAccount>,
}

pub(crate) fn account_id(user: &DaymapUser) -> String {
    let school = user
        .school_code
        .as_deref()
        .unwrap_or("")
        .trim()
        .to_lowercase();
    let person = user
        .daymap_id
        .or(user.contact_id)
        .map(|value| value.to_string())
        .or_else(|| user.username.clone())
        .unwrap_or_default()
        .trim()
        .to_lowercase();
    if school.is_empty() && person.is_empty() {
        "default".to_string()
    } else {
        format!("{school}:{person}")
    }
}

fn account_name(user: &DaymapUser) -> String {
    let first = user.firstname.as_deref().unwrap_or("").trim();
    let last = user.surname.as_deref().unwrap_or("").trim();
    let full = format!("{first} {last}").trim().to_string();
    if !full.is_empty() {
        return full;
    }
    if let Some(name) = user.username.as_deref().filter(|value| !value.trim().is_empty()) {
        return name.trim().to_string();
    }
    "Daymap account".to_string()
}

fn account_detail(user: &DaymapUser) -> String {
    if let Some(name) = user
        .school_name
        .as_deref()
        .filter(|value| !value.trim().is_empty())
    {
        return name.trim().to_string();
    }
    user.school_code
        .as_deref()
        .unwrap_or("")
        .trim()
        .to_uppercase()
}

fn accounts_path(app: &AppHandle) -> Option<PathBuf> {
    app.path()
        .app_data_dir()
        .ok()
        .map(|directory| directory.join("daymap-accounts.json"))
}

fn now_ms() -> u64 {
    Utc::now().timestamp_millis().max(0) as u64
}

/// The active account has to be one this device can open. A shared account
/// that still needs a sign-in is never made active just because it is first.
fn fix_active_account(accounts: &mut DaymapAccountsFile) -> bool {
    let valid = accounts
        .accounts
        .iter()
        .any(|entry| entry.id == accounts.active && !entry.needs_sign_in);
    if valid {
        return false;
    }
    let next = accounts
        .accounts
        .iter()
        .find(|entry| !entry.needs_sign_in)
        .map(|entry| entry.id.clone())
        .unwrap_or_default();
    if accounts.active == next {
        return false;
    }
    accounts.active = next;
    true
}

fn load_accounts_file(app: &AppHandle) -> DaymapAccountsFile {
    accounts_path(app)
        .and_then(|path| fs::read_to_string(path).ok())
        .and_then(|data| serde_json::from_str(&data).ok())
        .unwrap_or_default()
}

pub(crate) fn save_accounts_file(app: &AppHandle, accounts: &DaymapAccountsFile) -> Result<(), String> {
    let path = accounts_path(app)
        .ok_or_else(|| "Couldn't find Daymap's settings folder.".to_string())?;
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)
            .map_err(|error| format!("Couldn't save the saved accounts: {error}"))?;
    }
    let data = serde_json::to_vec_pretty(accounts)
        .map_err(|_| "Couldn't encode the saved accounts.".to_string())?;
    fs::write(path, data).map_err(|error| format!("Couldn't save the saved accounts: {error}"))
}

/// The saved account list, moving a session from a single-account build into
/// the first saved account the first time it is read.
pub(crate) fn accounts_file(app: &AppHandle) -> DaymapAccountsFile {
    let mut file = load_accounts_file(app);
    if file.accounts.is_empty() {
        if let Some(session) = load_legacy_session() {
            let id = account_id(&session.user);
            let biometric = touch_id_setting_enabled(app);
            let _ = save_session_for(&id, &session);
            file.accounts.push(SavedDaymapAccount {
                id: id.clone(),
                name: account_name(&session.user),
                detail: account_detail(&session.user),
                biometric,
                needs_sign_in: false,
                updated_at: now_ms(),
            });
            if file.active.is_empty() {
                file.active = id;
            }
            let _ = save_accounts_file(app, &file);
            delete_legacy_session();
        }
    }
    if fix_active_account(&mut file) {
        let _ = save_accounts_file(app, &file);
    }
    file
}

/// Add or refresh an account after a successful sign-in and make it active.
fn register_account(app: &AppHandle, user: &DaymapUser, _biometric: bool) {
    let mut accounts = accounts_file(app);
    let id = account_id(user);
    match accounts.accounts.iter().position(|entry| entry.id == id) {
        Some(index) => {
            accounts.accounts[index].name = account_name(user);
            accounts.accounts[index].detail = account_detail(user);
            accounts.accounts[index].needs_sign_in = false;
            accounts.accounts[index].updated_at = now_ms();
        }
        None => accounts.accounts.push(SavedDaymapAccount {
            id: id.clone(),
            name: account_name(user),
            detail: account_detail(user),
            biometric: true,
            needs_sign_in: false,
            updated_at: now_ms(),
        }),
    }
    accounts.active = id.clone();
    let _ = save_accounts_file(app, &accounts);
    crate::pair::clear_account_removed(app, "daymap", &id);
    crate::pair::accounts_changed(app);
}

async fn prompt_unlock() -> Option<String> {
    let unlock = tokio::task::spawn_blocking(crate::touch_id::unlock_if_available)
        .await
        .unwrap_or(crate::touch_id::Unlock::Locked);
    if unlock == crate::touch_id::Unlock::Locked {
        Some(
            if crate::touch_id::biometry_kind() == "face" {
                "Face ID didn't unlock your saved account."
            } else {
                "Touch ID didn't unlock your saved account."
            }
            .to_string(),
        )
    } else {
        None
    }
}

#[tauri::command]
pub fn daymap_accounts(app: AppHandle) -> DaymapAccounts {
    let accounts = accounts_file(&app);
    DaymapAccounts {
        active: accounts.active,
        accounts: accounts.accounts,
    }
}

#[tauri::command]
pub fn daymap_guest(state: State<'_, AppState>) -> bool {
    state.auth.lock().map(|guard| guard.guest).unwrap_or(false)
}

#[tauri::command]
pub async fn daymap_switch_account(
    app: AppHandle,
    state: State<'_, AppState>,
    id: String,
) -> Result<DaymapUser, String> {
    let mut accounts = accounts_file(&app);
    let account = accounts
        .accounts
        .iter()
        .find(|entry| entry.id == id)
        .cloned()
        .ok_or_else(|| "That Daymap account is no longer saved.".to_string())?;
    if account.needs_sign_in {
        return Err("That account needs to sign in again.".to_string());
    }
    if account.biometric {
        if let Some(message) = prompt_unlock().await {
            return Err(message);
        }
    }
    let mut session = load_session_for(&id)
        .ok_or_else(|| "That account needs to sign in again.".to_string())?;
    if session.expires_at <= Utc::now().timestamp() + 60 && session.refresh_token.is_some() {
        if let Err(error) = refresh_and_store(&state, &mut session).await {
            eprintln!("Daymap session refresh will be retried later: {error}");
        }
    }
    accounts.active = id;
    let _ = save_accounts_file(&app, &accounts);
    mark_session_saved(&app);
    cache::set_disabled(false);
    {
        let mut guard = state
            .auth
            .lock()
            .map_err(|_| "The session state is unavailable.".to_string())?;
        guard.session = Some(session.clone());
        guard.guest = false;
    }
    let _ = app.emit("session-restored", &session.user);
    Ok(session.user)
}

#[tauri::command]
pub fn daymap_remove_account(
    app: AppHandle,
    state: State<'_, AppState>,
    id: String,
) -> Result<Option<DaymapUser>, String> {
    let mut accounts = accounts_file(&app);
    delete_session_for(&id);
    let existed = accounts.accounts.iter().any(|entry| entry.id == id);
    accounts.accounts.retain(|entry| entry.id != id);
    let was_active = accounts.active == id;
    if was_active {
        let _ = fix_active_account(&mut accounts);
    }
    save_accounts_file(&app, &accounts)?;
    if existed {
        crate::pair::note_account_removed(&app, "daymap", &id);
    }
    let guest = state.auth.lock().map(|guard| guard.guest).unwrap_or(false);
    if guest {
        return Ok(current_user(&state));
    }
    if accounts.active.is_empty() {
        if let Ok(mut guard) = state.auth.lock() {
            guard.session = None;
        }
        clear_session_marker(&app);
        return Ok(None);
    }
    if was_active {
        if let Some(session) = load_session_for(&accounts.active) {
            if let Ok(mut guard) = state.auth.lock() {
                guard.session = Some(session.clone());
            }
            return Ok(Some(session.user));
        }
    }
    Ok(current_user(&state))
}

#[tauri::command]
pub fn daymap_set_biometric(app: AppHandle, id: String, enabled: bool) -> Result<(), String> {
    let mut accounts = accounts_file(&app);
    let Some(account) = accounts.accounts.iter_mut().find(|entry| entry.id == id) else {
        return Err("That Daymap account is no longer saved.".to_string());
    };
    if account.needs_sign_in {
        return Err("Sign in to that account before changing its unlock setting.".to_string());
    }
    account.biometric = enabled;
    save_accounts_file(&app, &accounts)
}

#[cfg(target_os = "android")]
fn load_legacy_session() -> Option<StoredSession> {
    let path = session_file().ok()?;
    let data = fs::read_to_string(path).ok()?;
    serde_json::from_str(&data).ok()
}

#[cfg(target_os = "android")]
fn delete_legacy_session() {
    if let Ok(path) = session_file() {
        let _ = fs::remove_file(path);
    }
}
