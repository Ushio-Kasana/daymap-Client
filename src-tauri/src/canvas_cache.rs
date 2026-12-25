//! Offline cache for Canvas: dashboards, threads, file lists and small files.
//!
//! Everything lives under the app's data folder in `canvas/offline`, one
//! folder per saved Canvas account, so two accounts never share a cache. A
//! guest Canvas session keeps everything in memory only and never touches this
//! folder.

use crate::canvas::{self, CanvasAccount};
use crate::canvas_api::{CanvasDashboard, CanvasFile, CanvasThread};
use crate::prefs;
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::collections::HashMap;
use std::fs;
use std::path::PathBuf;
use std::sync::Mutex;
use tauri::{AppHandle, Manager};

const CACHE_VERSION: u32 = 1;
/// Keep each account's cache bounded so a long-lived install cannot grow
/// forever as courses change from term to term.
const MAX_THREADS: usize = 80;
const MAX_COURSES: usize = 30;
const MAX_FILES: usize = 600;
static CACHE_LOCK: Mutex<()> = Mutex::new(());

#[derive(Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct CachedThread {
    saved_at: String,
    thread: CanvasThread,
}

#[derive(Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct CachedFile {
    name: String,
    #[allow(dead_code)]
    size: u64,
    saved_at: String,
}

#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct CacheData {
    version: u32,
    account_key: String,
    saved_at: String,
    #[serde(default)]
    dashboard: Option<CanvasDashboard>,
    #[serde(default)]
    threads: HashMap<String, CachedThread>,
    #[serde(default)]
    course_files: HashMap<String, Vec<CanvasFile>>,
    #[serde(default)]
    course_files_saved_at: HashMap<String, String>,
    #[serde(default)]
    my_files: Option<Vec<CanvasFile>>,
    #[serde(default)]
    files: HashMap<String, CachedFile>,
}

impl CacheData {
    fn new(account_key: String) -> Self {
        Self {
            version: CACHE_VERSION,
            account_key,
            saved_at: chrono::Utc::now().to_rfc3339(),
            dashboard: None,
            threads: HashMap::new(),
            course_files: HashMap::new(),
            course_files_saved_at: HashMap::new(),
            my_files: None,
            files: HashMap::new(),
        }
    }
}

fn account_key(account: &CanvasAccount) -> String {
    let digest = Sha256::digest(format!("{}|{}", account.base_url, account.user_id).as_bytes());
    digest
        .iter()
        .take(16)
        .map(|byte| format!("{byte:02x}"))
        .collect()
}

fn file_key(file_id: &str) -> String {
    let digest = Sha256::digest(file_id.as_bytes());
    digest
        .iter()
        .take(16)
        .map(|byte| format!("{byte:02x}"))
        .collect()
}

fn root(app: &AppHandle) -> Option<PathBuf> {
    app.path()
        .app_data_dir()
        .ok()
        .map(|directory| directory.join("canvas").join("offline"))
}

fn account_dir(app: &AppHandle, account: &CanvasAccount) -> Option<PathBuf> {
    Some(root(app)?.join(account_key(account)))
}

fn data_path(app: &AppHandle, account: &CanvasAccount) -> Option<PathBuf> {
    Some(account_dir(app, account)?.join("data.json"))
}

fn files_dir(app: &AppHandle, account: &CanvasAccount) -> Option<PathBuf> {
    Some(account_dir(app, account)?.join("files"))
}

fn file_path(app: &AppHandle, account: &CanvasAccount, file_id: &str) -> Option<PathBuf> {
    Some(files_dir(app, account)?.join(format!("{}.bin", file_key(file_id))))
}

/// Cached content needs content caching on and a real (not guest) session.
fn usable(app: &AppHandle) -> bool {
    !canvas::is_guest() && prefs::content_enabled(app)
}

fn files_allowed(app: &AppHandle) -> bool {
    usable(app) && prefs::files_enabled(app)
}

fn read_data(app: &AppHandle, account: &CanvasAccount) -> CacheData {
    let key = account_key(account);
    if !usable(app) {
        return CacheData::new(key);
    }
    let Some(path) = data_path(app, account) else {
        return CacheData::new(key);
    };
    let Ok(bytes) = fs::read(&path) else {
        return CacheData::new(key);
    };
    match serde_json::from_slice::<CacheData>(&bytes) {
        Ok(data) if data.version == CACHE_VERSION && data.account_key == key => data,
        _ => CacheData::new(key),
    }
}

fn write_data(
    app: &AppHandle,
    account: &CanvasAccount,
    data: &CacheData,
) -> Result<(), String> {
    let path = data_path(app, account)
        .ok_or_else(|| "Couldn't find the app data folder.".to_string())?;
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)
            .map_err(|error| format!("Couldn't save Canvas offline data: {error}"))?;
    }
    let bytes = serde_json::to_vec_pretty(data)
        .map_err(|_| "Couldn't encode Canvas offline data.".to_string())?;
    let temporary = path.with_extension("json.tmp");
    fs::write(&temporary, bytes)
        .map_err(|error| format!("Couldn't save Canvas offline data: {error}"))?;
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        let _ = fs::set_permissions(&temporary, fs::Permissions::from_mode(0o600));
    }
    if path.exists() {
        let _ = fs::remove_file(&path);
    }
    fs::rename(&temporary, &path)
        .map_err(|error| format!("Couldn't finish saving Canvas offline data: {error}"))
}

fn update<F>(app: &AppHandle, account: &CanvasAccount, mutate: F) -> Result<(), String>
where
    F: FnOnce(&mut CacheData),
{
    if !usable(app) {
        return Ok(());
    }
    let _guard = CACHE_LOCK.lock().unwrap_or_else(|error| error.into_inner());
    let mut data = read_data(app, account);
    mutate(&mut data);
    data.saved_at = chrono::Utc::now().to_rfc3339();
    write_data(app, account, &data)
}

pub fn save_dashboard(
    app: &AppHandle,
    account: &CanvasAccount,
    dashboard: &CanvasDashboard,
) -> Result<(), String> {
    let mut dashboard = dashboard.clone();
    dashboard.offline = false;
    update(app, account, |data| {
        data.dashboard = Some(dashboard);
    })
}

/// The saved dashboard, marked offline so the interface can say where the
/// data came from.
pub fn dashboard(app: &AppHandle, account: &CanvasAccount) -> Option<CanvasDashboard> {
    if !usable(app) {
        return None;
    }
    let mut dashboard = read_data(app, account).dashboard?;
    dashboard.offline = true;
    Some(dashboard)
}

pub fn save_thread(
    app: &AppHandle,
    account: &CanvasAccount,
    thread: &CanvasThread,
) -> Result<(), String> {
    let entry = CachedThread {
        saved_at: chrono::Utc::now().to_rfc3339(),
        thread: thread.clone(),
    };
    update(app, account, |data| {
        data.threads.insert(thread.id.clone(), entry);
        prune_map(&mut data.threads, MAX_THREADS, |item| {
            item.saved_at.clone()
        });
    })
}

pub fn thread(
    app: &AppHandle,
    account: &CanvasAccount,
    id: &str,
) -> Option<CanvasThread> {
    if !usable(app) {
        return None;
    }
    read_data(app, account)
        .threads
        .get(id)
        .map(|entry| entry.thread.clone())
}

pub fn save_course_files(
    app: &AppHandle,
    account: &CanvasAccount,
    course_id: &str,
    files: &[CanvasFile],
) -> Result<(), String> {
    let course_id = course_id.to_string();
    let files = files.to_vec();
    let saved_at = chrono::Utc::now().to_rfc3339();
    update(app, account, |data| {
        data.course_files.insert(course_id.clone(), files);
        data.course_files_saved_at
            .insert(course_id.clone(), saved_at.clone());
        if data.course_files.len() > MAX_COURSES {
            let mut ages: Vec<(String, String)> = data
                .course_files_saved_at
                .iter()
                .map(|(key, value)| (key.clone(), value.clone()))
                .collect();
            ages.sort_by(|left, right| right.1.cmp(&left.1));
            for (key, _) in ages.into_iter().skip(MAX_COURSES) {
                data.course_files.remove(&key);
                data.course_files_saved_at.remove(&key);
            }
        }
    })
}

pub fn course_files(
    app: &AppHandle,
    account: &CanvasAccount,
    course_id: &str,
) -> Option<Vec<CanvasFile>> {
    if !usable(app) {
        return None;
    }
    read_data(app, account).course_files.get(course_id).cloned()
}

pub fn save_my_files(
    app: &AppHandle,
    account: &CanvasAccount,
    files: &[CanvasFile],
) -> Result<(), String> {
    let files = files.to_vec();
    update(app, account, |data| {
        data.my_files = Some(files);
    })
}

pub fn my_files(app: &AppHandle, account: &CanvasAccount) -> Option<Vec<CanvasFile>> {
    if !usable(app) {
        return None;
    }
    read_data(app, account).my_files
}

pub fn has_file(app: &AppHandle, account: &CanvasAccount, file_id: &str) -> bool {
    if !files_allowed(app) {
        return false;
    }
    let data = read_data(app, account);
    if !data.files.contains_key(file_id) {
        return false;
    }
    file_path(app, account, file_id)
        .map(|path| path.is_file())
        .unwrap_or(false)
}

/// A saved file's bytes, ready to write to the place the user chose without
/// asking Canvas again.
pub fn file_bytes(
    app: &AppHandle,
    account: &CanvasAccount,
    file_id: &str,
) -> Option<Vec<u8>> {
    if !has_file(app, account, file_id) {
        return None;
    }
    fs::read(file_path(app, account, file_id)?).ok()
}

pub fn file_name(
    app: &AppHandle,
    account: &CanvasAccount,
    file_id: &str,
) -> Option<String> {
    if !usable(app) {
        return None;
    }
    read_data(app, account)
        .files
        .get(file_id)
        .map(|entry| entry.name.clone())
}

/// Saves one small file and its details. A file already saved is replaced.
pub fn save_file(
    app: &AppHandle,
    account: &CanvasAccount,
    file: &CanvasFile,
    bytes: &[u8],
) -> Result<bool, String> {
    if !files_allowed(app) || bytes.is_empty() {
        return Ok(false);
    }
    let Some(path) = file_path(app, account, &file.id) else {
        return Ok(false);
    };
    let entry = CachedFile {
        name: file.name.clone(),
        size: bytes.len() as u64,
        saved_at: chrono::Utc::now().to_rfc3339(),
    };
    let _guard = CACHE_LOCK.lock().unwrap_or_else(|error| error.into_inner());
    let mut data = read_data(app, account);
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)
            .map_err(|error| format!("Couldn't save a Canvas file: {error}"))?;
    }
    let temporary = path.with_extension("bin.tmp");
    fs::write(&temporary, bytes)
        .map_err(|error| format!("Couldn't save a Canvas file: {error}"))?;
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        let _ = fs::set_permissions(&temporary, fs::Permissions::from_mode(0o600));
    }
    if path.exists() {
        let _ = fs::remove_file(&path);
    }
    fs::rename(&temporary, &path)
        .map_err(|error| format!("Couldn't finish saving a Canvas file: {error}"))?;
    data.files.insert(file.id.clone(), entry);
    if data.files.len() > MAX_FILES {
        let mut ages: Vec<(String, String)> = data
            .files
            .iter()
            .map(|(key, value)| (key.clone(), value.saved_at.clone()))
            .collect();
        ages.sort_by(|left, right| right.1.cmp(&left.1));
        for (key, _) in ages.into_iter().skip(MAX_FILES) {
            data.files.remove(&key);
            if let Some(old) = file_path(app, account, &key) {
                let _ = fs::remove_file(old);
            }
        }
    }
    data.saved_at = chrono::Utc::now().to_rfc3339();
    write_data(app, account, &data)?;
    Ok(true)
}

/// Applies the Settings switches: turning content caching off removes every
/// Canvas cache, and turning file caching off removes only the saved files.
pub fn apply_settings(app: &AppHandle) {
    let _guard = CACHE_LOCK.lock().unwrap_or_else(|error| error.into_inner());
    let Some(root) = root(app) else {
        return;
    };
    if !root.exists() {
        return;
    }
    if !prefs::content_enabled(app) {
        let _ = fs::remove_dir_all(&root);
        return;
    }
    if prefs::files_enabled(app) {
        return;
    }
    let Ok(accounts) = fs::read_dir(&root) else {
        return;
    };
    for account in accounts.flatten() {
        let directory = account.path();
        if !directory.is_dir() {
            continue;
        }
        let _ = fs::remove_dir_all(directory.join("files"));
        let data_file = directory.join("data.json");
        let Ok(bytes) = fs::read(&data_file) else {
            continue;
        };
        let Ok(mut data) = serde_json::from_slice::<CacheData>(&bytes) else {
            continue;
        };
        if data.files.is_empty() {
            continue;
        }
        data.files.clear();
        if let Ok(encoded) = serde_json::to_vec_pretty(&data) {
            let _ = fs::write(&data_file, encoded);
        }
    }
}

pub fn forget_account(app: &AppHandle, account: &CanvasAccount) {
    let _guard = CACHE_LOCK.lock().unwrap_or_else(|error| error.into_inner());
    if let Some(directory) = account_dir(app, account) {
        let _ = fs::remove_dir_all(directory);
    }
}

pub fn clear(app: &AppHandle) -> Result<(), String> {
    let _guard = CACHE_LOCK.lock().unwrap_or_else(|error| error.into_inner());
    let Some(root) = root(app) else {
        return Ok(());
    };
    match fs::remove_dir_all(&root) {
        Ok(()) => Ok(()),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(()),
        Err(error) => Err(format!("Couldn't clear Canvas offline data: {error}")),
    }
}

/// Bytes used by saved Canvas data, bytes used by saved files, and how many
/// files are cached.
pub fn usage(app: &AppHandle) -> (u64, u64, usize) {
    let Some(root) = root(app) else {
        return (0, 0, 0);
    };
    let mut data_bytes = 0u64;
    let mut file_bytes = 0u64;
    let mut file_count = 0usize;
    let Ok(accounts) = fs::read_dir(&root) else {
        return (0, 0, 0);
    };
    for account in accounts.flatten() {
        let directory = account.path();
        if !directory.is_dir() {
            continue;
        }
        if let Ok(metadata) = fs::metadata(directory.join("data.json")) {
            data_bytes += metadata.len();
        }
        if let Ok(files) = fs::read_dir(directory.join("files")) {
            for file in files.flatten() {
                let name = file.file_name();
                if !name.to_string_lossy().ends_with(".bin") {
                    continue;
                }
                if let Ok(metadata) = file.metadata() {
                    if metadata.is_file() {
                        file_bytes += metadata.len();
                        file_count += 1;
                    }
                }
            }
        }
    }
    (data_bytes, file_bytes, file_count)
}

fn prune_map<T>(
    map: &mut HashMap<String, T>,
    limit: usize,
    saved_at: impl Fn(&T) -> String,
) {
    if map.len() <= limit {
        return;
    }
    let mut ages: Vec<(String, String)> = map
        .iter()
        .map(|(key, value)| (key.clone(), saved_at(value)))
        .collect();
    ages.sort_by(|left, right| right.1.cmp(&left.1));
    for (key, _) in ages.into_iter().skip(limit) {
        map.remove(&key);
    }
}
