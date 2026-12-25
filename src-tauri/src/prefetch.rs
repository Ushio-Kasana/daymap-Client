//! Filling in the offline cache, both quietly and on demand.
//!
//! Every request the interface makes is saved as it arrives, so a page that has
//! been opened stays readable offline. This module fills the gaps a visit
//! leaves behind: the timetable weeks around today, then each past lesson's
//! class overview, which carries the attendance, notes and files the class
//! panel shows. It only runs while content caching is on, only while the user
//! is signed in, and only when the interface is not waiting on a request of its
//! own, so a page the user opened is never slowed down by it.
//!
//! The reload button asks for the same work with everything forced: the page on
//! screen first, then every week and class in one pass, reporting progress so
//! the app can show which step is running.

use crate::api::{fetch_diary, ApiClient};
use crate::auth::{current_user, sync_mailbox_inner, with_authenticated, AppState};
use crate::cache;
use crate::classes::{class_key, event_key, fetch_class_overview};
use crate::messages::{self, MessageError, PortalClient};
use crate::models::{DaymapUser, DiaryItem};
use crate::prefs;
use crate::retry;
use chrono::{Datelike, Duration, Local, NaiveDate};
use serde::Serialize;
use std::collections::HashSet;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};
use std::sync::Mutex;
use std::time::Duration as StdDuration;
use tauri::{AppHandle, Emitter, Manager};

/// Requests the interface has started. The background work waits for this to
/// return to zero before each step, so it never competes with the page.
static ACTIVE_REQUESTS: AtomicUsize = AtomicUsize::new(0);
static RUNNING: AtomicBool = AtomicBool::new(false);
/// A reload asked for while another run was busy, kept for when it finishes.
static PENDING_REFRESH: Mutex<Option<Option<String>>> = Mutex::new(None);

/// Weeks either side of this one that are kept ready.
const WEEKS_BACK: i64 = 4;
const WEEKS_FORWARD: i64 = 1;
/// Each class overview costs several requests, so a quiet run saves a batch
/// rather than a whole term's worth.
const MAX_CLASSES: usize = 12;
/// A reload is the user asking for everything, so it covers more classes.
const MAX_REFRESH_CLASSES: usize = 24;
/// Message folders whose pages are fetched during a reload.
const MAX_FOLDERS: usize = 6;
const PAUSE: StdDuration = StdDuration::from_millis(400);
const PROGRESS_EVENT: &str = "cache-refresh-progress";

/// What the reload bar shows: which step is running and how many are left.
#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct Progress {
    label: String,
    done: usize,
    total: usize,
    finished: bool,
    /// A quiet run filling the cache, rather than a reload the user asked for.
    background: bool,
}

fn announce(
    app: &AppHandle,
    label: &str,
    done: usize,
    total: usize,
    finished: bool,
    background: bool,
) {
    let _ = app.emit(
        PROGRESS_EVENT,
        Progress {
            label: label.to_string(),
            done,
            total,
            finished,
            background,
        },
    );
}

/// Announces the quiet caching run and always announces its end, so the phone's
/// banner is not left behind if the run stops early.
struct Activity(AppHandle);

impl Activity {
    fn new(app: AppHandle) -> Self {
        announce(&app, "Caching offline data", 0, 0, false, true);
        Self(app)
    }
}

impl Drop for Activity {
    fn drop(&mut self) {
        announce(&self.0, "", 0, 0, true, true);
    }
}

enum Step {
    Mailbox,
    Week(NaiveDate),
    Class(i64, String),
}

/// Counts one in-flight request for as long as it is held.
pub(crate) struct ActiveRequest;

impl ActiveRequest {
    pub(crate) fn new() -> Self {
        ACTIVE_REQUESTS.fetch_add(1, Ordering::SeqCst);
        Self
    }
}

impl Drop for ActiveRequest {
    fn drop(&mut self) {
        ACTIVE_REQUESTS.fetch_sub(1, Ordering::SeqCst);
    }
}

/// Starts a quiet run. A call while work is already going is ignored, so
/// opening the timetable again does not stack runs up.
pub fn start(app: AppHandle) {
    if RUNNING.swap(true, Ordering::SeqCst) {
        return;
    }
    tauri::async_runtime::spawn(async move {
        if let Err(message) = fill(app.clone()).await {
            eprintln!("Offline prefetch stopped: {message}");
        }
        finish_or_continue(app).await;
    });
}

/// Called by the timetable once it is on screen. The backend decides whether
/// there is anything to do, so the page can ask every time it opens.
#[tauri::command]
pub fn prefetch_timetable(app: AppHandle) {
    start(app);
}

/// The reload button: fetch everything again, starting with the section on
/// screen. Progress arrives as `cache-refresh-progress` events.
pub fn start_refresh(app: AppHandle, section: Option<String>) {
    if RUNNING.swap(true, Ordering::SeqCst) {
        // A quiet caching run is already busy: remember the reload and start it
        // as soon as that run finishes instead of dropping the request.
        if let Ok(mut pending) = PENDING_REFRESH.lock() {
            *pending = Some(section);
        }
        return;
    }
    tauri::async_runtime::spawn(async move {
        if let Err(message) = refresh(app.clone(), section).await {
            eprintln!("Reload stopped: {message}");
        }
        finish_or_continue(app).await;
    });
}

/// Release the run flag, then start any reload that was asked for while busy.
async fn finish_or_continue(app: AppHandle) {
    loop {
        RUNNING.store(false, Ordering::SeqCst);
        // A reload may have arrived between the check and clearing the flag.
        let pending = PENDING_REFRESH
            .lock()
            .ok()
            .and_then(|mut guard| guard.take());
        let Some(section) = pending else {
            return;
        };
        if RUNNING.swap(true, Ordering::SeqCst) {
            if let Ok(mut guard) = PENDING_REFRESH.lock() {
                *guard = Some(section);
            }
            return;
        }
        if let Err(message) = refresh(app.clone(), section).await {
            eprintln!("Reload stopped: {message}");
        }
    }
}

#[tauri::command]
pub fn refresh_all(app: AppHandle, section: Option<String>) {
    start_refresh(app, section);
}

async fn wait_until_idle() {
    while ACTIVE_REQUESTS.load(Ordering::SeqCst) > 0 {
        tokio::time::sleep(StdDuration::from_millis(200)).await;
    }
}

fn lesson_day(lesson: &DiaryItem) -> Option<String> {
    let start = lesson.start.as_deref()?;
    let day = start.get(..10)?;
    (!day.is_empty()).then(|| day.to_string())
}

async fn fill(app: AppHandle) -> Result<(), String> {
    if !prefs::content_enabled(&app) || crate::cache::is_disabled() {
        return Ok(());
    }
    let state = app.state::<AppState>();
    let Some(user) = current_user(state.inner()) else {
        return Ok(());
    };

    // From here on the interface is told that caching is happening.
    let _activity = Activity::new(app.clone());

    let today = Local::now().date_naive();
    let monday = today - Duration::days(today.weekday().num_days_from_monday() as i64);
    let mut lessons: Vec<DiaryItem> = Vec::new();

    for offset in -WEEKS_BACK..=WEEKS_FORWARD {
        let start = monday + Duration::weeks(offset);
        match fetch_week(&app, state.inner(), &user, start, false).await {
            Ok(items) => lessons.extend(items),
            // Signed out or offline: the remaining weeks would fail the same way.
            Err(_) => return Ok(()),
        }
    }

    let today_key = today.format("%Y-%m-%d").to_string();
    let mut pending: Vec<(i64, String)> = Vec::new();
    let mut seen = HashSet::new();
    for lesson in &lessons {
        if lesson.item_type != Some(2) || lesson.id <= 0 {
            continue;
        }
        let Some(day) = lesson_day(lesson) else {
            continue;
        };
        // Notes, files and attendance only exist once a lesson has run.
        if day.as_str() > today_key.as_str() {
            continue;
        }
        if seen.insert(lesson.id) {
            pending.push((lesson.id, lesson.title.clone()));
        }
    }

    for (id, name) in pending.into_iter().take(MAX_CLASSES) {
        if cache::has_class(&app, &user, &event_key(id)) {
            continue;
        }
        wait_until_idle().await;
        if fetch_class(&app, state.inner(), &user, id, name).await.is_err() {
            return Ok(());
        }
        tokio::time::sleep(PAUSE).await;
    }

    Ok(())
}

/// The reload job: the section on screen first, then everything else.
async fn refresh(app: AppHandle, section: Option<String>) -> Result<(), String> {
    if !prefs::content_enabled(&app) || crate::cache::is_disabled() {
        return Ok(());
    }
    let state = app.state::<AppState>();
    let Some(user) = current_user(state.inner()) else {
        return Ok(());
    };
    let focus = section.unwrap_or_default();
    let today = Local::now().date_naive();
    let today_key = today.format("%Y-%m-%d").to_string();
    let monday = today - Duration::days(today.weekday().num_days_from_monday() as i64);

    // This week comes first whichever page is open: it is the week the user is
    // most likely to look at, and it answers faster than an older week.
    let mut week_starts: Vec<NaiveDate> = vec![monday];
    for offset in -WEEKS_BACK..=WEEKS_FORWARD {
        let start = monday + Duration::weeks(offset);
        if !week_starts.contains(&start) {
            week_starts.push(start);
        }
    }

    let mut steps: Vec<Step> = Vec::new();
    let mut mailbox_added = false;
    if focus == "messages" {
        steps.push(Step::Mailbox);
        mailbox_added = true;
    }
    for start in &week_starts {
        steps.push(Step::Week(*start));
    }

    // Classes come from the weeks already saved; a reload covers more of them
    // than a quiet run. Today's lessons are looked at first when the timetable
    // is the page on screen.
    let mut candidates: Vec<(i64, String, String)> = Vec::new();
    for start in &week_starts {
        let key = start.format("%Y-%m-%d").to_string();
        let Some(saved) = cache::diary_week(&app, &user, &key) else {
            continue;
        };
        for lesson in saved {
            if lesson.item_type != Some(2) || lesson.id <= 0 {
                continue;
            }
            if let Some(day) = lesson_day(&lesson) {
                candidates.push((lesson.id, lesson.title.clone(), day));
            }
        }
    }
    if focus == "timetable" {
        candidates.sort_by_key(|(_, _, day)| usize::from(day.as_str() != today_key.as_str()));
    }
    let mut seen = HashSet::new();
    for (id, name, day) in candidates {
        if day.as_str() > today_key.as_str() || !seen.insert(id) {
            continue;
        }
        if seen.len() > MAX_REFRESH_CLASSES {
            break;
        }
        steps.push(Step::Class(id, name));
    }
    if !mailbox_added {
        steps.push(Step::Mailbox);
    }

    let total = steps.len();
    let mut done = 0;
    for step in steps {
        let label = match &step {
            Step::Mailbox => "Messages".to_string(),
            Step::Week(start) => format!("Week of {}", start.format("%-d %b")),
            Step::Class(_, name) => format!("Class: {name}"),
        };
        // Say what is running before waiting for it, so a slow step is named on
        // screen instead of leaving the banner on the previous step.
        announce(&app, &label, done, total, false, false);
        wait_until_idle().await;
        let result = match step {
            Step::Mailbox => refresh_mailbox(&app, state.inner(), &user).await,
            Step::Week(start) => fetch_week(&app, state.inner(), &user, start, true)
                .await
                .map(|_| ()),
            Step::Class(id, name) => fetch_class(&app, state.inner(), &user, id, name).await,
        };
        done += 1;
        // Signed out or offline: stop rather than repeat the failure.
        if result.is_err() {
            break;
        }
        tokio::time::sleep(PAUSE).await;
    }

    announce(&app, "", done, total, true, false);
    Ok(())
}

/// One timetable week. With `force` false a saved copy is returned as it is.
async fn fetch_week(
    app: &AppHandle,
    state: &AppState,
    user: &DaymapUser,
    start: NaiveDate,
    force: bool,
) -> Result<Vec<DiaryItem>, String> {
    let key = start.format("%Y-%m-%d").to_string();
    if !force {
        if let Some(saved) = cache::diary_week(app, user, &key) {
            return Ok(saved);
        }
    }
    let from = key.clone();
    let to = (start + Duration::days(6)).format("%Y-%m-%d").to_string();
    let http = state.http.clone();
    let lessons = with_authenticated(state, move |session, token| {
        let http = http.clone();
        let from = from.clone();
        let to = to.clone();
        async move {
            let client =
                ApiClient::new(http, session.api_base.clone(), session.client_id.clone())?;
            retry::with_retries(retry::BACKGROUND_ATTEMPTS, MessageError::is_transient, || {
                async {
                    fetch_diary(&client, &token, &from, &to)
                        .await
                        .map_err(MessageError::from)
                }
            })
            .await
        }
    })
    .await?;

    let _ = cache::save_diary_week(app, user, &key, &lessons);
    Ok(lessons)
}

/// One class overview, saved under the lesson and the class name so the panel
/// finds it either way.
async fn fetch_class(
    app: &AppHandle,
    state: &AppState,
    user: &DaymapUser,
    id: i64,
    name: String,
) -> Result<(), String> {
    let http = state.http.clone();
    let overview = with_authenticated(state, move |session, token| {
        let http = http.clone();
        let name = name.clone();
        async move {
            let client =
                ApiClient::new(http.clone(), session.api_base.clone(), session.client_id.clone())?;
            let portal = PortalClient::new(http, &session.api_base)?;
            fetch_class_overview(&client, &portal, &token, Some(id), Some(name.as_str()), None).await
        }
    })
    .await?;

    let _ = cache::save_class(app, user, &event_key(id), &overview);
    let name_key = class_key(&overview.name, overview.code.as_deref());
    if name_key != event_key(id) {
        let _ = cache::save_class(app, user, &name_key, &overview);
    }
    Ok(())
}

/// Folders and their first pages, then a mailbox sync for the rest.
async fn refresh_mailbox(
    app: &AppHandle,
    state: &AppState,
    user: &DaymapUser,
) -> Result<(), String> {
    let http = state.http.clone();
    let folders = with_authenticated(state, move |session, token| {
        let http = http.clone();
        async move { messages::load_folders(&http, &session.api_base, &token).await }
    })
    .await?;
    let _ = cache::save_folders(app, user, &folders);

    let ids: Vec<String> = if folders.is_empty() {
        vec!["1".to_string(), "2".to_string()]
    } else {
        folders
            .iter()
            .map(|folder| folder.id.clone())
            .take(MAX_FOLDERS)
            .collect()
    };
    for folder_id in ids {
        wait_until_idle().await;
        let http = state.http.clone();
        let wanted = folder_id.clone();
        let loaded = with_authenticated(state, move |session, token| {
            let http = http.clone();
            let wanted = wanted.clone();
            async move {
                messages::load_folder_messages(&http, &session.api_base, &token, &wanted).await
            }
        })
        .await;
        if let Ok(list) = loaded {
            let _ = cache::save_folder_messages(app, user, &folder_id, &list);
        }
    }

    // Contacts, thread people and the remaining pages arrive with the sync.
    let _ = sync_mailbox_inner(app, state).await;
    Ok(())
}
