//! Linking two Daymap installs with a short code, then keeping the local
//! configuration in step between them.
//!
//! Pairing is a one-off handshake on the local network: the device showing the
//! code announces itself, the other device sends the code it was given, and
//! both store a shared secret for that device. Nothing is paired until the code
//! matches, so a stray Daymap on the same Wi-Fi cannot link itself.
//!
//! After that a small service runs while the app is open. Every few seconds it
//! announces which configuration revision it holds and how to reach it; a
//! paired device holding an older revision asks for the newer one, and one
//! holding an older revision is handed the newer one when it asks. Revisions
//! are milliseconds from the device that made the change, so the most recent
//! edit wins and an unchanged device never overwrites a newer one.

use std::collections::BTreeMap;
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Mutex, OnceLock};
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};

use base64::Engine as _;
use rand::RngCore;
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use tauri::{AppHandle, Emitter, Manager};
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::{TcpListener, TcpStream, UdpSocket};
use tokio::sync::Notify;

use crate::auth::{self, SavedDaymapAccount};
use crate::canvas::{self, CanvasAccount};
use crate::share::broadcast_targets;

/// Pairing announces on its own port so it never competes with a one-off
/// "Send configuration" or with the sync service.
const PAIR_PORT: u16 = 53537;
const SYNC_PORT: u16 = 53536;
const MAGIC_PAIR: &str = "DAYMAP-PAIR";
const MAGIC_SYNC: &str = "DAYMAP-SYNC";
const PROTOCOL: &str = "1";
/// How long a shown code stays usable, and how long the other device waits to
/// find it before saying the code was not on the network.
const PAIR_TIMEOUT: Duration = Duration::from_secs(120);
const JOIN_TIMEOUT: Duration = Duration::from_secs(60);
/// One announcement every few seconds keeps a change arriving within a few
/// seconds of the other app being open, without keeping the radio busy.
const ANNOUNCE_EVERY: Duration = Duration::from_secs(6);
const MAX_HANDSHAKE: usize = 16 * 1024;
const MAX_DOCUMENT: usize = 8 * 1024 * 1024;
const MAX_ACCOUNTS: usize = 256 * 1024;
/// The account list only needs names and portal addresses, never a large
/// catalogue, so a few hundred entries are enough for any one device.
const MAX_SHARED_ACCOUNTS: usize = 200;

static IDENTITY: Mutex<Option<Identity>> = Mutex::new(None);
static DOCUMENT_LOCK: Mutex<()> = Mutex::new(());
static ACCOUNT_SYNC_LOCK: Mutex<()> = Mutex::new(());
static PAIR_ACTIVE: AtomicBool = AtomicBool::new(false);
static PAIR_STOP: AtomicBool = AtomicBool::new(false);
static SERVICE_STARTED: AtomicBool = AtomicBool::new(false);
static WAKE: OnceLock<Notify> = OnceLock::new();

fn wake() -> &'static Notify {
    WAKE.get_or_init(Notify::new)
}

fn now_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|elapsed| elapsed.as_millis() as u64)
        .unwrap_or(0)
}

/// This install's id and the name shown on the other device.
#[derive(Clone, Serialize, Deserialize)]
struct Identity {
    id: String,
    name: String,
}

/// A device this install is linked to. The secret is created once during
/// pairing and proves to the other side that a request came from the device it
/// paired with.
#[derive(Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct StoredPair {
    id: String,
    name: String,
    secret: String,
    paired_at: u64,
    #[serde(default)]
    last_sync: Option<u64>,
    /// The last address this device reached the other one at. Kept so sync and
    /// the one-off send/receive can talk to a paired device directly: iOS does
    /// not deliver broadcasts without the multicast entitlement, so relying on
    /// announcements alone is not reliable on a phone.
    #[serde(default)]
    addr: String,
    /// The port the other device's sync listener last announced on, kept so
    /// the **Sync accounts** button can ask it directly without waiting.
    #[serde(default)]
    sync_port: u16,
}

/// The pair as the interface shows it: no secret leaves the backend.
#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PairView {
    id: String,
    name: String,
    paired_at: u64,
    last_sync: Option<u64>,
}

impl From<&StoredPair> for PairView {
    fn from(pair: &StoredPair) -> Self {
        Self {
            id: pair.id.clone(),
            name: pair.name.clone(),
            paired_at: pair.paired_at,
            last_sync: pair.last_sync,
        }
    }
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PairStatus {
    device_id: String,
    device_name: String,
    pairs: Vec<PairView>,
    updated_at: u64,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PairSession {
    code: String,
    expires_at: u64,
}

/// One account on a paired device. It carries only what the account list
/// shows and what the other device needs to pre-fill sign-in; passwords and
/// tokens never go into this structure.
#[derive(Clone, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
struct SharedAccounts {
    #[serde(default)]
    daymap: Vec<SharedDaymapAccount>,
    #[serde(default)]
    canvas: Vec<SharedCanvasAccount>,
    /// Accounts removed on either device. The other device keeps its own
    /// sign-in, but stops offering that account until a newer login brings it
    /// back. Sharing these keeps both account lists equal after a removal.
    #[serde(default)]
    daymap_removed: BTreeMap<String, u64>,
    #[serde(default)]
    canvas_removed: BTreeMap<String, u64>,
}

#[derive(Clone, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
struct SharedDaymapAccount {
    #[serde(default)]
    id: String,
    #[serde(default)]
    name: String,
    #[serde(default)]
    detail: String,
    #[serde(default)]
    updated_at: u64,
}

#[derive(Clone, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
struct SharedCanvasAccount {
    #[serde(default)]
    instance: String,
    #[serde(default)]
    base_url: String,
    #[serde(default)]
    user_id: String,
    #[serde(default)]
    name: String,
    #[serde(default)]
    saved_at: String,
    #[serde(default)]
    updated_at: u64,
}

/// Local record of the account list revision plus the accounts removed on
/// this device. Removals stay local: they only stop an older list from putting
/// the same account back on this device.
#[derive(Clone, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
struct AccountSyncState {
    #[serde(default)]
    revision: u64,
    #[serde(default)]
    daymap_removed: BTreeMap<String, u64>,
    #[serde(default)]
    canvas_removed: BTreeMap<String, u64>,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct ReceivedAccounts {
    added: usize,
    updated: usize,
    from: String,
    name: String,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AccountSyncReport {
    devices: usize,
    reached: usize,
    added: usize,
    updated: usize,
}

#[derive(Default)]
struct MergeOutcome {
    changed: bool,
    added: usize,
    updated: usize,
}

/// The configuration currently held for a sync, with the account it belongs to
/// so a device signed into another account can ignore it.
#[derive(Clone, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
struct StoredDocument {
    #[serde(default)]
    account: String,
    #[serde(default)]
    document: String,
    #[serde(default)]
    updated_at: u64,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct ReceivedDocument {
    account: String,
    document: String,
    updated_at: u64,
    from: String,
    name: String,
}

#[derive(Deserialize)]
struct JoinHello {
    code: String,
    id: String,
    name: String,
}

#[derive(Deserialize)]
struct JoinReply {
    ok: bool,
    #[serde(default)]
    secret: String,
    #[serde(default)]
    id: String,
    #[serde(default)]
    name: String,
    #[serde(default)]
    error: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct PullRequest {
    #[serde(default)]
    id: String,
    #[serde(default)]
    secret: String,
    #[serde(default)]
    updated_at: u64,
    #[serde(default)]
    accounts_updated_at: u64,
    /// Set by the **Sync accounts** button. It lets accounts saved on the
    /// other device come back even after this one removed them earlier.
    #[serde(default)]
    accounts_reset: bool,
}

#[derive(Deserialize, Default)]
#[serde(rename_all = "camelCase")]
struct PullReply {
    #[serde(default)]
    updated_at: u64,
    #[serde(default)]
    document: String,
    #[serde(default)]
    name: String,
    #[serde(default)]
    accounts_updated_at: u64,
    #[serde(default)]
    accounts: String,
}

/// Where the app keeps its own small files. Everything here is local: the
/// pairing secrets never leave the two devices and never reach Daymap.
fn app_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let directory = app
        .path()
        .app_data_dir()
        .map_err(|error| format!("Couldn't find the app's folder: {error}"))?;
    std::fs::create_dir_all(&directory)
        .map_err(|error| format!("Couldn't use the app's folder: {error}"))?;
    Ok(directory)
}

fn read_json<T: for<'de> Deserialize<'de>>(path: &PathBuf) -> Option<T> {
    let text = std::fs::read_to_string(path).ok()?;
    serde_json::from_str(&text).ok()
}

fn write_json<T: Serialize>(path: &PathBuf, value: &T) -> Result<(), String> {
    let text = serde_json::to_string(value)
        .map_err(|error| format!("Couldn't save the pairing: {error}"))?;
    std::fs::write(path, text).map_err(|error| format!("Couldn't save the pairing: {error}"))
}

fn random_bytes(length: usize) -> Vec<u8> {
    let mut buffer = vec![0u8; length];
    rand::thread_rng().fill_bytes(&mut buffer);
    buffer
}

fn random_hex(length: usize) -> String {
    random_bytes(length)
        .iter()
        .map(|byte| format!("{byte:02x}"))
        .collect()
}

/// A code is only meaningful for the two devices during its two minutes, but
/// announcing its hash lets the joining device pick the right Daymap out of
/// several without either side putting the code on the network in the clear.
fn code_hash(code: &str) -> String {
    let mut hasher = Sha256::new();
    hasher.update(b"daymap-pair|");
    hasher.update(code.as_bytes());
    hasher
        .finalize()
        .iter()
        .map(|byte| format!("{byte:02x}"))
        .collect::<String>()[..16]
        .to_string()
}

fn default_name() -> &'static str {
    match std::env::consts::OS {
        "macos" => "Mac",
        "ios" => "iPhone",
        "android" => "Android device",
        "windows" => "Windows PC",
        "linux" => "Linux computer",
        _ => "another device",
    }
}

fn identity(app: &AppHandle) -> Result<Identity, String> {
    let mut cached = IDENTITY
        .lock()
        .map_err(|_| "Couldn't read this device's pairing details.".to_string())?;
    if let Some(identity) = cached.as_ref() {
        return Ok(identity.clone());
    }
    let path = app_dir(app)?.join("device.json");
    let identity = match read_json::<Identity>(&path) {
        Some(identity) if !identity.id.is_empty() => identity,
        _ => {
            let identity = Identity {
                id: random_hex(8),
                name: default_name().to_string(),
            };
            let _ = write_json(&path, &identity);
            identity
        }
    };
    *cached = Some(identity.clone());
    Ok(identity)
}

fn pairs_path(app: &AppHandle) -> Result<PathBuf, String> {
    Ok(app_dir(app)?.join("paired-devices.json"))
}

fn load_pairs(app: &AppHandle) -> Vec<StoredPair> {
    pairs_path(app)
        .ok()
        .and_then(|path| read_json::<Vec<StoredPair>>(&path))
        .unwrap_or_default()
}

fn save_pairs(app: &AppHandle, pairs: &[StoredPair]) -> Result<(), String> {
    write_json(&pairs_path(app)?, &pairs.to_vec())
}

/// Remember where a paired device was last heard from. Returns true when the
/// address is new, so the caller can announce straight back over it.
fn remember_address(app: &AppHandle, id: &str, ip: std::net::IpAddr) -> bool {
    let addr = ip.to_string();
    let mut pairs = load_pairs(app);
    let Some(pair) = pairs.iter_mut().find(|pair| pair.id == id) else {
        return false;
    };
    if pair.addr == addr {
        return false;
    }
    pair.addr = addr;
    let _ = save_pairs(app, &pairs);
    true
}

/// Remember both where the paired device was last heard from and the port its
/// sync listener used, so a manual sync can reach it before the next announce.
fn remember_endpoint(app: &AppHandle, id: &str, ip: std::net::IpAddr, port: u16) -> bool {
    let addr = ip.to_string();
    let mut pairs = load_pairs(app);
    let Some(pair) = pairs.iter_mut().find(|pair| pair.id == id) else {
        return false;
    };
    if pair.addr == addr && pair.sync_port == port {
        return false;
    }
    pair.addr = addr;
    pair.sync_port = port;
    let _ = save_pairs(app, &pairs);
    true
}

/// Addresses of paired devices, for announcing directly to them.
pub(crate) fn peer_addresses(app: &AppHandle) -> Vec<std::net::IpAddr> {
    load_pairs(app)
        .iter()
        .filter_map(|pair| pair.addr.parse().ok())
        .collect()
}

/// Add a link, replacing any earlier one for the same device so pairing again
/// repairs a link rather than leaving two secrets in place.
fn store_pair(app: &AppHandle, pair: StoredPair) -> Result<(), String> {
    let mut pairs = load_pairs(app);
    match pairs.iter().position(|existing| existing.id == pair.id) {
        Some(index) => pairs[index] = pair,
        None => pairs.push(pair),
    }
    save_pairs(app, &pairs)
}

fn document_path(app: &AppHandle) -> Result<PathBuf, String> {
    Ok(app_dir(app)?.join("sync-document.json"))
}

fn load_document(app: &AppHandle) -> Option<StoredDocument> {
    document_path(app)
        .ok()
        .and_then(|path| read_json::<StoredDocument>(&path))
}

/// Write a configuration if it is at least as new as the one held. Two devices
/// can pull at the same time, so the write is serialised and re-reads the
/// current revision instead of trusting the caller's copy.
fn store_document(app: &AppHandle, incoming: &StoredDocument) -> Result<bool, String> {
    let _guard = DOCUMENT_LOCK
        .lock()
        .map_err(|_| "Couldn't save the configuration.".to_string())?;
    if let Some(current) = load_document(app) {
        // An older revision never replaces a newer one, and an identical copy is
        // not rewritten every time it is offered again.
        if current.updated_at > incoming.updated_at {
            return Ok(false);
        }
        if current.updated_at == incoming.updated_at && current.document == incoming.document {
            return Ok(false);
        }
    }
    write_json(&document_path(app)?, incoming)?;
    Ok(true)
}

fn account_sync_path(app: &AppHandle) -> Result<PathBuf, String> {
    Ok(app_dir(app)?.join("account-sync.json"))
}

fn save_account_sync_state(app: &AppHandle, state: &AccountSyncState) -> Result<(), String> {
    write_json(&account_sync_path(app)?, state)
}

fn has_any_saved_account(app: &AppHandle) -> bool {
    let daymap = auth::accounts_file(app);
    let canvas = canvas::accounts_file(app).unwrap_or_default();
    !daymap.accounts.is_empty() || !canvas.accounts.is_empty()
}

/// The revision starts above zero when accounts already exist, so two devices
/// updated from an older build still swap their lists once after pairing.
fn load_account_sync_state(app: &AppHandle) -> AccountSyncState {
    let Ok(path) = account_sync_path(app) else {
        return AccountSyncState::default();
    };
    if let Some(state) = read_json::<AccountSyncState>(&path) {
        return state;
    }
    let state = AccountSyncState {
        revision: if has_any_saved_account(app) {
            now_ms().max(1)
        } else {
            0
        },
        ..AccountSyncState::default()
    };
    let _ = save_account_sync_state(app, &state);
    state
}

fn clean_account_text(value: &str, max: usize) -> String {
    value
        .trim()
        .chars()
        .filter(|character| !character.is_control())
        .take(max)
        .collect()
}

fn prune_tombstones(removed: &mut BTreeMap<String, u64>) {
    if removed.len() <= MAX_SHARED_ACCOUNTS {
        return;
    }
    let mut entries: Vec<(String, u64)> = removed.iter().map(|(key, at)| (key.clone(), *at)).collect();
    entries.sort_by(|left, right| right.1.cmp(&left.1));
    *removed = entries.into_iter().take(MAX_SHARED_ACCOUNTS).collect();
}

/// The account list this device offers to its pair: no tokens, no biometric
/// flags and no school data beyond the name and portal address already shown
/// in the account switcher. Removals on this device are applied before the
/// list is built so a removed account is not sent back out.
fn account_snapshot(app: &AppHandle) -> (u64, SharedAccounts) {
    let Ok(_guard) = ACCOUNT_SYNC_LOCK.lock() else {
        return (0, SharedAccounts::default());
    };
    let state = load_account_sync_state(app);
    let mut list = SharedAccounts::default();
    for entry in auth::accounts_file(app).accounts {
        if state
            .daymap_removed
            .get(&entry.id)
            .is_some_and(|removed_at| entry.updated_at <= *removed_at)
        {
            continue;
        }
        list.daymap.push(SharedDaymapAccount {
            id: clean_account_text(&entry.id, 200),
            name: clean_account_text(&entry.name, 120),
            detail: clean_account_text(&entry.detail, 160),
            updated_at: entry.updated_at,
        });
    }
    if let Ok(file) = canvas::accounts_file(app) {
        for entry in file.accounts {
            let key = canvas::account_key(&entry);
            if state
                .canvas_removed
                .get(&key)
                .is_some_and(|removed_at| entry.updated_at <= *removed_at)
            {
                continue;
            }
            list.canvas.push(SharedCanvasAccount {
                instance: clean_account_text(&entry.instance, 160),
                base_url: clean_account_text(&entry.base_url, 300),
                user_id: clean_account_text(&entry.user_id, 80),
                name: clean_account_text(&entry.name, 120),
                saved_at: clean_account_text(&entry.saved_at, 64),
                updated_at: entry.updated_at,
            });
        }
    }
    list.daymap.sort_by(|left, right| left.id.cmp(&right.id));
    list.canvas
        .sort_by(|left, right| (&left.base_url, &left.user_id).cmp(&(&right.base_url, &right.user_id)));
    list.daymap.truncate(MAX_SHARED_ACCOUNTS);
    list.canvas.truncate(MAX_SHARED_ACCOUNTS);
    list.daymap_removed = state.daymap_removed;
    list.canvas_removed = state.canvas_removed;
    (state.revision, list)
}

fn account_sync_revision(app: &AppHandle) -> u64 {
    match ACCOUNT_SYNC_LOCK.lock() {
        Ok(_guard) => load_account_sync_state(app).revision,
        Err(_) => 0,
    }
}

/// Called after this device signs in to an account. Bumping the list revision
/// makes the next announcement offer the new list to the paired device.
pub(crate) fn accounts_changed(app: &AppHandle) {
    let Ok(_guard) = ACCOUNT_SYNC_LOCK.lock() else {
        return;
    };
    let mut state = load_account_sync_state(app);
    state.revision = now_ms().max(state.revision.saturating_add(1));
    let _ = save_account_sync_state(app, &state);
    drop(_guard);
    wake().notify_one();
}

/// A fresh sign-in on this device replaces an older local removal, so the
/// account can join the shared list again.
pub(crate) fn clear_account_removed(app: &AppHandle, portal: &str, key: &str) {
    if key.is_empty() {
        return;
    }
    let Ok(_guard) = ACCOUNT_SYNC_LOCK.lock() else {
        return;
    };
    let mut state = load_account_sync_state(app);
    let removed = if portal == "canvas" {
        state.canvas_removed.remove(key).is_some()
    } else {
        state.daymap_removed.remove(key).is_some()
    };
    if removed {
        let _ = save_account_sync_state(app, &state);
    }
}

/// Remember an account removed on this device so an older list from the pair
/// does not add it back. The removal stays on this device.
pub(crate) fn note_account_removed(app: &AppHandle, portal: &str, key: &str) {
    let key = clean_account_text(key, 300);
    if key.is_empty() {
        return;
    }
    let Ok(_guard) = ACCOUNT_SYNC_LOCK.lock() else {
        return;
    };
    let mut state = load_account_sync_state(app);
    let at = now_ms().max(1);
    if portal == "canvas" {
        state.canvas_removed.insert(key, at);
        prune_tombstones(&mut state.canvas_removed);
    } else {
        state.daymap_removed.insert(key, at);
        prune_tombstones(&mut state.daymap_removed);
    }
    state.revision = at.max(state.revision.saturating_add(1));
    let _ = save_account_sync_state(app, &state);
    drop(_guard);
    wake().notify_one();
}

/// Forget which accounts this device removed, so the next merge can bring them
/// back from the paired device that still has them. The **Sync accounts**
/// button calls this on both sides of the link.
fn reset_account_removals(app: &AppHandle) -> bool {
    let Ok(_guard) = ACCOUNT_SYNC_LOCK.lock() else {
        return false;
    };
    let mut state = load_account_sync_state(app);
    if state.daymap_removed.is_empty() && state.canvas_removed.is_empty() {
        return false;
    }
    state.daymap_removed.clear();
    state.canvas_removed.clear();
    state.revision = now_ms().max(state.revision.saturating_add(1));
    let _ = save_account_sync_state(app, &state);
    drop(_guard);
    wake().notify_one();
    true
}

/// Merge an account list from a paired device. Accounts already signed in on
/// this device keep their own session; new accounts are added as needing a
/// sign-in here. When both devices have the same account, the newest login's
/// name and school details win.
fn merge_shared_accounts(
    app: &AppHandle,
    incoming: &SharedAccounts,
    incoming_revision: u64,
) -> Result<MergeOutcome, String> {
    let _guard = ACCOUNT_SYNC_LOCK
        .lock()
        .map_err(|_| "Couldn't update the shared accounts.".to_string())?;
    let mut state = load_account_sync_state(app);
    let mut outcome = MergeOutcome::default();
    let mut state_changed = false;

    // Removals travel too. Store them first so an account the other device
    // removed is not added back, while a newer login can still bring it back.
    for (key, at) in incoming.daymap_removed.iter().take(MAX_SHARED_ACCOUNTS) {
        let key = clean_account_text(key, 200);
        if key.is_empty() || *at == 0 {
            continue;
        }
        let replace = state
            .daymap_removed
            .get(&key)
            .map_or(true, |existing| *at > *existing);
        if replace {
            state.daymap_removed.insert(key, *at);
            state_changed = true;
            outcome.changed = true;
        }
    }
    for (raw_key, at) in incoming.canvas_removed.iter().take(MAX_SHARED_ACCOUNTS) {
        let parts: Vec<&str> = raw_key.splitn(2, '|').collect();
        if parts.len() != 2 || *at == 0 {
            continue;
        }
        let base_url = clean_account_text(parts[0], 300);
        let user_id = clean_account_text(parts[1], 80);
        if !base_url.starts_with("https://") || base_url.len() <= 8 || user_id.is_empty() {
            continue;
        }
        let key = format!("{base_url}|{user_id}");
        let replace = state
            .canvas_removed
            .get(&key)
            .map_or(true, |existing| *at > *existing);
        if replace {
            state.canvas_removed.insert(key, *at);
            state_changed = true;
            outcome.changed = true;
        }
    }
    prune_tombstones(&mut state.daymap_removed);
    prune_tombstones(&mut state.canvas_removed);

    let mut daymap_file = auth::accounts_file(app);
    let mut daymap_changed = false;
    for entry in incoming.daymap.iter().take(MAX_SHARED_ACCOUNTS) {
        let id = clean_account_text(&entry.id, 200);
        if id.is_empty() {
            continue;
        }
        let name = clean_account_text(&entry.name, 120);
        let name = if name.is_empty() {
            "Daymap account".to_string()
        } else {
            name
        };
        let detail = clean_account_text(&entry.detail, 160);
        let updated_at = entry.updated_at;
        if let Some(removed_at) = state.daymap_removed.get(&id).copied() {
            if updated_at <= removed_at {
                continue;
            }
            state.daymap_removed.remove(&id);
            state_changed = true;
        }
        if let Some(local) = daymap_file.accounts.iter_mut().find(|item| item.id == id) {
            let newer = updated_at > local.updated_at
                || (updated_at == local.updated_at
                    && (local.name != name || local.detail != detail));
            if newer
                && (local.name != name
                    || local.detail != detail
                    || local.updated_at != updated_at)
            {
                local.name = name;
                local.detail = detail;
                local.updated_at = updated_at;
                outcome.updated += 1;
                outcome.changed = true;
                daymap_changed = true;
            }
        } else {
            daymap_file.accounts.push(SavedDaymapAccount {
                id,
                name,
                detail,
                biometric: true,
                needs_sign_in: true,
                updated_at,
            });
            outcome.added += 1;
            outcome.changed = true;
            daymap_changed = true;
        }
    }
    // A shared placeholder removed by the other device goes away here too;
    // an account signed in on this device keeps its session and simply stops
    // being offered to the pair until this device signs in to it again.
    let daymap_rows = daymap_file.accounts.len();
    daymap_file.accounts.retain(|local| {
        if !local.needs_sign_in {
            return true;
        }
        !state
            .daymap_removed
            .get(&local.id)
            .is_some_and(|removed_at| local.updated_at <= *removed_at)
    });
    if daymap_file.accounts.len() != daymap_rows {
        outcome.changed = true;
        daymap_changed = true;
    }
    // A tombstone older than an account this device still has was superseded
    // by a newer login and no longer removes anything.
    let daymap_tombstones = state.daymap_removed.len();
    state.daymap_removed.retain(|id, removed_at| {
        !daymap_file
            .accounts
            .iter()
            .any(|local| &local.id == id && local.updated_at > *removed_at)
    });
    if state.daymap_removed.len() != daymap_tombstones {
        state_changed = true;
    }
    let incoming_daymap: Vec<(String, u64)> = incoming
        .daymap
        .iter()
        .take(MAX_SHARED_ACCOUNTS)
        .filter_map(|entry| {
            let id = clean_account_text(&entry.id, 200);
            (!id.is_empty()).then_some((id, entry.updated_at))
        })
        .collect();
    for local in &daymap_file.accounts {
        if state
            .daymap_removed
            .get(&local.id)
            .is_some_and(|removed_at| local.updated_at <= *removed_at)
        {
            continue;
        }
        match incoming_daymap.iter().find(|(id, _)| id == &local.id) {
            None => outcome.changed = true,
            Some((_, remote_at)) if local.updated_at > *remote_at => outcome.changed = true,
            _ => {}
        }
    }
    if daymap_changed {
        auth::save_accounts_file(app, &daymap_file)?;
    }

    let mut canvas_file = canvas::accounts_file(app)?;
    let mut canvas_changed = false;
    for entry in incoming.canvas.iter().take(MAX_SHARED_ACCOUNTS) {
        let base_url = clean_account_text(&entry.base_url, 300);
        let user_id = clean_account_text(&entry.user_id, 80);
        if !base_url.starts_with("https://") || base_url.len() <= 8 || user_id.is_empty() {
            continue;
        }
        let mut instance = clean_account_text(&entry.instance, 160);
        if instance.is_empty() {
            instance = base_url
                .trim_start_matches("https://")
                .trim_end_matches('/')
                .to_string();
        }
        let name = clean_account_text(&entry.name, 120);
        let name = if name.is_empty() {
            "Canvas user".to_string()
        } else {
            name
        };
        let saved_at = clean_account_text(&entry.saved_at, 64);
        let updated_at = entry.updated_at;
        let key = format!("{base_url}|{user_id}");
        if let Some(removed_at) = state.canvas_removed.get(&key).copied() {
            if updated_at <= removed_at {
                continue;
            }
            state.canvas_removed.remove(&key);
            state_changed = true;
        }
        if let Some(local) = canvas_file
            .accounts
            .iter_mut()
            .find(|item| canvas::account_key(item) == key)
        {
            let newer = updated_at > local.updated_at
                || (updated_at == local.updated_at
                    && (local.name != name || local.instance != instance));
            if newer
                && (local.name != name
                    || local.instance != instance
                    || local.updated_at != updated_at)
            {
                local.name = name;
                local.instance = instance;
                local.updated_at = updated_at;
                outcome.updated += 1;
                outcome.changed = true;
                canvas_changed = true;
            }
        } else {
            canvas_file.accounts.push(CanvasAccount {
                instance,
                base_url,
                user_id,
                name,
                saved_at: if saved_at.is_empty() {
                    chrono::Utc::now().to_rfc3339()
                } else {
                    saved_at
                },
                biometric: true,
                needs_sign_in: true,
                updated_at,
            });
            outcome.added += 1;
            outcome.changed = true;
            canvas_changed = true;
        }
    }
    let canvas_rows = canvas_file.accounts.len();
    canvas_file.accounts.retain(|local| {
        if !local.needs_sign_in {
            return true;
        }
        let key = canvas::account_key(local);
        !state
            .canvas_removed
            .get(&key)
            .is_some_and(|removed_at| local.updated_at <= *removed_at)
    });
    if canvas_file.accounts.len() != canvas_rows {
        outcome.changed = true;
        canvas_changed = true;
    }
    let canvas_tombstones = state.canvas_removed.len();
    state.canvas_removed.retain(|key, removed_at| {
        !canvas_file
            .accounts
            .iter()
            .any(|local| &canvas::account_key(local) == key && local.updated_at > *removed_at)
    });
    if state.canvas_removed.len() != canvas_tombstones {
        state_changed = true;
    }
    let incoming_canvas: Vec<(String, u64)> = incoming
        .canvas
        .iter()
        .take(MAX_SHARED_ACCOUNTS)
        .filter_map(|entry| {
            let base_url = clean_account_text(&entry.base_url, 300);
            let user_id = clean_account_text(&entry.user_id, 80);
            if !base_url.starts_with("https://") || base_url.len() <= 8 || user_id.is_empty() {
                return None;
            }
            Some((format!("{base_url}|{user_id}"), entry.updated_at))
        })
        .collect();
    for local in &canvas_file.accounts {
        let key = canvas::account_key(local);
        if state
            .canvas_removed
            .get(&key)
            .is_some_and(|removed_at| local.updated_at <= *removed_at)
        {
            continue;
        }
        match incoming_canvas.iter().find(|(item, _)| item == &key) {
            None => outcome.changed = true,
            Some((_, remote_at)) if local.updated_at > *remote_at => outcome.changed = true,
            _ => {}
        }
    }
    if canvas_changed {
        canvas::write_accounts(app, &canvas_file)?;
    }

    // If this device remembers a removal newer than the copy the other side
    // sent, offer the merged list again so the other side learns about it.
    let tombstones_ahead = state.daymap_removed.iter().any(|(key, at)| {
        incoming
            .daymap_removed
            .get(key)
            .map_or(true, |remote_at| *at > *remote_at)
    }) || state.canvas_removed.iter().any(|(key, at)| {
        incoming
            .canvas_removed
            .get(key)
            .map_or(true, |remote_at| *at > *remote_at)
    });
    if tombstones_ahead {
        outcome.changed = true;
    }

    let before = state.revision;
    if outcome.changed {
        state.revision = now_ms()
            .max(state.revision.saturating_add(1))
            .max(incoming_revision.saturating_add(1));
    } else {
        state.revision = state.revision.max(incoming_revision);
    }
    if state.revision != before || state_changed {
        save_account_sync_state(app, &state)?;
    }
    Ok(outcome)
}

fn status(app: &AppHandle) -> Result<PairStatus, String> {
    let me = identity(app)?;
    Ok(PairStatus {
        device_id: me.id,
        device_name: me.name,
        pairs: load_pairs(app).iter().map(PairView::from).collect(),
        updated_at: load_document(app).map(|held| held.updated_at).unwrap_or(0),
    })
}

async fn write_blob(stream: &mut TcpStream, bytes: &[u8], limit: usize) -> Result<(), String> {
    if bytes.is_empty() || bytes.len() > limit {
        return Err("That configuration is too large to send.".to_string());
    }
    stream
        .write_all(&(bytes.len() as u64).to_be_bytes())
        .await
        .map_err(|error| format!("Couldn't send the configuration: {error}"))?;
    stream
        .write_all(bytes)
        .await
        .map_err(|error| format!("Couldn't send the configuration: {error}"))?;
    stream
        .flush()
        .await
        .map_err(|error| format!("Couldn't send the configuration: {error}"))
}

async fn read_blob(stream: &mut TcpStream, limit: usize) -> Result<Vec<u8>, String> {
    let mut prefix = [0u8; 8];
    tokio::time::timeout(Duration::from_secs(10), stream.read_exact(&mut prefix))
        .await
        .map_err(|_| "The other device didn't answer in time.".to_string())?
        .map_err(|error| format!("Couldn't read from the other device: {error}"))?;
    let length = u64::from_be_bytes(prefix) as usize;
    if length == 0 || length > limit {
        return Err("The other device sent something unreadable.".to_string());
    }
    let mut buffer = vec![0u8; length];
    tokio::time::timeout(Duration::from_secs(10), stream.read_exact(&mut buffer))
        .await
        .map_err(|_| "The other device didn't answer in time.".to_string())?
        .map_err(|error| format!("Couldn't read from the other device: {error}"))?;
    Ok(buffer)
}

/// What the interface needs to show which device this is and what it is linked
/// to.
#[tauri::command]
pub fn pair_status(app: AppHandle) -> Result<PairStatus, String> {
    status(&app)
}

/// Show a code and wait for another device to use it.
#[tauri::command]
pub fn pair_begin(app: AppHandle) -> Result<PairSession, String> {
    if PAIR_ACTIVE.swap(true, Ordering::SeqCst) {
        return Err(
            "Daymap is already pairing. Finish that one, or cancel it first.".to_string(),
        );
    }
    PAIR_STOP.store(false, Ordering::SeqCst);
    let me = identity(&app)?;
    let code = format!("{:06}", rand::thread_rng().next_u32() % 1_000_000);
    let expires_at = now_ms() + PAIR_TIMEOUT.as_millis() as u64;
    let session_code = code.clone();

    let handle = app.clone();
    tauri::async_runtime::spawn(async move {
        let result = host_pairing(&handle, &me, session_code).await;
        PAIR_ACTIVE.store(false, Ordering::SeqCst);
        if let Err(message) = result {
            let _ = handle.emit("pair-failed", message);
        }
        let _ = handle.emit("pair-session-ended", ());
    });

    Ok(PairSession { code, expires_at })
}

/// Stop either half of pairing: the code stops being announced, or the join
/// stops looking for it.
#[tauri::command]
pub fn pair_cancel(app: AppHandle) {
    PAIR_STOP.store(true, Ordering::SeqCst);
    let _ = app.emit("pair-session-ended", ());
}

/// Use a code shown on another device. Resolves with the new link.
#[tauri::command]
pub async fn pair_join(app: AppHandle, code: String) -> Result<PairView, String> {
    let code: String = code.chars().filter(|character| character.is_ascii_digit()).collect();
    if code.len() != 6 {
        return Err("A pairing code is six digits.".to_string());
    }
    if PAIR_ACTIVE.swap(true, Ordering::SeqCst) {
        return Err(
            "Daymap is already pairing. Finish that one, or cancel it first.".to_string(),
        );
    }
    PAIR_STOP.store(false, Ordering::SeqCst);
    let result = join_pairing(&app, &code).await;
    PAIR_ACTIVE.store(false, Ordering::SeqCst);
    result
}

/// Forget a device: its secret is deleted, so nothing on the network can push
/// a configuration to this device until it is paired again.
#[tauri::command]
pub fn pair_forget(app: AppHandle, id: String) -> Result<PairStatus, String> {
    let mut pairs = load_pairs(&app);
    pairs.retain(|pair| pair.id != id);
    save_pairs(&app, &pairs)?;
    let status = status(&app)?;
    let _ = app.emit("pair-changed", status.clone());
    Ok(status)
}

/// Hand the configuration this device holds to the sync service. The caller
/// owns the revision, so an unchanged device keeps its old one and cannot
/// overwrite a device that changed later.
#[tauri::command]
pub fn sync_set_document(
    app: AppHandle,
    account: String,
    document: String,
    updated_at: u64,
) -> Result<(), String> {
    if document.len() > MAX_DOCUMENT {
        return Err("That configuration is too large to sync.".to_string());
    }
    store_document(
        &app,
        &StoredDocument {
            account,
            document,
            updated_at,
        },
    )?;
    wake().notify_one();
    Ok(())
}

/// The configuration the background service already holds. It can receive a
/// newer document before the interface has mounted its listener, so the
/// interface reads it back on start instead of relying on the event alone.
#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct HeldDocument {
    account: String,
    document: String,
    updated_at: u64,
}

#[tauri::command]
pub fn sync_held_document(app: AppHandle) -> Result<Option<HeldDocument>, String> {
    Ok(load_document(&app).and_then(|held| {
        if held.document.is_empty() {
            None
        } else {
            Some(HeldDocument {
                account: held.account,
                document: held.document,
                updated_at: held.updated_at,
            })
        }
    }))
}

/// Try to reach the linked device now instead of waiting for the next
/// announcement.
#[tauri::command]
pub fn sync_nudge(app: AppHandle) {
    let _ = app;
    wake().notify_one();
}

/// Ask every paired device for its account list now, merge what it has, and
/// then announce this device's list so a newer login reaches the other side
/// straight away. `reached` says how many devices answered; when none could be
/// reached the background sync still finishes the swap once they meet.
#[tauri::command]
pub async fn sync_accounts_now(app: AppHandle) -> Result<AccountSyncReport, String> {
    let me = identity(&app)?;
    let pairs = load_pairs(&app);
    if pairs.is_empty() {
        return Err("Pair a device first.".to_string());
    }
    // This is an explicit request to match the other device's list, so an
    // account removed here earlier comes back if the other device still has it.
    reset_account_removals(&app);
    let mut report = AccountSyncReport {
        devices: pairs.len(),
        reached: 0,
        added: 0,
        updated: 0,
    };
    for pair in pairs {
        if pair.sync_port == 0 {
            continue;
        }
        let Ok(address) = pair.addr.parse::<std::net::IpAddr>() else {
            continue;
        };
        // Ask for the full list (revision 0) and skip the configuration
        // document, so this button only moves accounts. The merge keeps the
        // newest login's details either way.
        if let Ok(result) = pull(
            &app,
            address,
            pair.sync_port,
            &pair,
            u64::MAX,
            0,
            true,
            &me,
        )
        .await
        {
            report.reached += 1;
            report.added += result.added;
            report.updated += result.updated;
        }
    }
    wake().notify_one();
    Ok(report)
}

/// Start the background service once per run. It is harmless when nothing is
/// paired: it only listens and announces, and does nothing else.
pub fn start(app: AppHandle) {
    if SERVICE_STARTED.swap(true, Ordering::SeqCst) {
        return;
    }
    // A phone drops the broadcasts this service listens for unless the app
    // holds a Wi-Fi multicast lock; elsewhere this does nothing.
    crate::android_net::hold_multicast_lock();
    tauri::async_runtime::spawn(async move {
        service(app).await;
    });
}

async fn host_pairing(app: &AppHandle, me: &Identity, code: String) -> Result<(), String> {
    let listener = TcpListener::bind(("0.0.0.0", 0u16))
        .await
        .map_err(|error| format!("Couldn't start pairing: {error}"))?;
    let port = listener
        .local_addr()
        .map_err(|error| format!("Couldn't start pairing: {error}"))?
        .port();
    let socket = UdpSocket::bind(("0.0.0.0", 0u16))
        .await
        .map_err(|error| format!("Couldn't use the local network: {error}"))?;
    socket
        .set_broadcast(true)
        .map_err(|error| format!("Couldn't broadcast on the local network: {error}"))?;

    let announcement = format!(
        "{MAGIC_PAIR} {PROTOCOL} {port} {} {} {}\n",
        me.id,
        code_hash(&code),
        me.name
    );
    let targets = broadcast_targets();
    let until = Instant::now() + PAIR_TIMEOUT;

    loop {
        if PAIR_STOP.load(Ordering::SeqCst) || Instant::now() >= until {
            return Err(
                "The code expired before another device used it. Show a new one when the \
                 other device is ready."
                    .to_string(),
            );
        }
        for target in &targets {
            let _ = socket
                .send_to(announcement.as_bytes(), (*target, PAIR_PORT))
                .await;
        }

        match tokio::time::timeout(Duration::from_millis(500), listener.accept()).await {
            Ok(Ok((mut stream, peer))) => {
                let hello = tokio::time::timeout(
                    Duration::from_secs(5),
                    read_blob(&mut stream, MAX_HANDSHAKE),
                )
                .await
                .map_err(|_| "The other device didn't answer in time.".to_string())??;
                let Ok(hello) = serde_json::from_slice::<JoinHello>(&hello) else {
                    continue;
                };
                if hello.code != code || hello.id == me.id {
                    let reply = serde_json::json!({
                        "ok": false,
                        "error": "That code didn't match the one shown here."
                    });
                    let _ = write_blob(&mut stream, reply.to_string().as_bytes(), MAX_HANDSHAKE)
                        .await;
                    continue;
                }
                let secret = base64::engine::general_purpose::STANDARD
                    .encode(random_bytes(24));
                store_pair(
                    app,
                    StoredPair {
                        id: hello.id.clone(),
                        name: hello.name.clone(),
                        secret: secret.clone(),
                        paired_at: now_ms(),
                        last_sync: None,
                        addr: peer.ip().to_string(),
                        sync_port: 0,
                    },
                )?;
                let reply = serde_json::json!({
                    "ok": true,
                    "secret": secret,
                    "id": me.id,
                    "name": me.name,
                });
                write_blob(&mut stream, reply.to_string().as_bytes(), MAX_HANDSHAKE).await?;
                accounts_changed(app);
                let _ = app.emit(
                    "pair-completed",
                    PairView {
                        id: hello.id,
                        name: hello.name,
                        paired_at: now_ms(),
                        last_sync: None,
                    },
                );
                let _ = app.emit("pair-changed", status(app)?);
                return Ok(());
            }
            // Nothing connected in this half second: announce again.
            Ok(Err(error)) => return Err(format!("Couldn't pair: {error}")),
            Err(_) => continue,
        }
    }
}

async fn join_pairing(app: &AppHandle, code: &str) -> Result<PairView, String> {
    let me = identity(app)?;
    let wanted = code_hash(code);
    let socket = UdpSocket::bind(("0.0.0.0", PAIR_PORT))
        .await
        .map_err(|error| format!("Couldn't listen on the local network: {error}"))?;
    let until = Instant::now() + JOIN_TIMEOUT;
    let mut buffer = [0u8; 512];

    loop {
        if PAIR_STOP.load(Ordering::SeqCst) {
            return Err("Stopped looking for that code.".to_string());
        }
        if Instant::now() >= until {
            return Err(
                "No device is showing that code. Check the code, that both devices are on \
                 the same Wi-Fi, and that the other device still has the code on screen."
                    .to_string(),
            );
        }
        let Ok(Ok((length, from))) =
            tokio::time::timeout(Duration::from_millis(500), socket.recv_from(&mut buffer)).await
        else {
            continue;
        };
        let text = String::from_utf8_lossy(&buffer[..length]);
        let mut parts = text.trim().splitn(6, ' ');
        if parts.next() != Some(MAGIC_PAIR) || parts.next() != Some(PROTOCOL) {
            continue;
        }
        let Some(port) = parts.next().and_then(|value| value.parse::<u16>().ok()) else {
            continue;
        };
        let Some(id) = parts.next() else { continue };
        if id == me.id {
            continue;
        }
        if parts.next() != Some(wanted.as_str()) {
            continue;
        }

        let mut stream = tokio::time::timeout(
            Duration::from_secs(5),
            TcpStream::connect((from.ip(), port)),
        )
        .await
        .map_err(|_| "The other device didn't answer in time.".to_string())?
        .map_err(|error| format!("Couldn't reach the other device: {error}"))?;

        let hello = serde_json::json!({ "code": code, "id": me.id, "name": me.name });
        write_blob(&mut stream, hello.to_string().as_bytes(), MAX_HANDSHAKE).await?;
        let reply = read_blob(&mut stream, MAX_HANDSHAKE).await?;
        let reply: JoinReply = serde_json::from_slice(&reply)
            .map_err(|_| "The other device sent something unreadable.".to_string())?;
        if !reply.ok {
            return Err(if reply.error.is_empty() {
                "That code didn't match the one shown on the other device.".to_string()
            } else {
                reply.error
            });
        }
        if reply.secret.is_empty() || reply.id.is_empty() {
            return Err("The other device didn't finish pairing.".to_string());
        }
        let pair = StoredPair {
            id: reply.id.clone(),
            name: if reply.name.is_empty() {
                "another device".to_string()
            } else {
                reply.name
            },
            secret: reply.secret,
            paired_at: now_ms(),
            last_sync: None,
            addr: from.ip().to_string(),
            sync_port: 0,
        };
        store_pair(app, pair.clone())?;
        accounts_changed(app);
        let view = PairView::from(&pair);
        let _ = app.emit("pair-completed", view.clone());
        let _ = app.emit("pair-changed", status(app)?);
        return Ok(view);
    }
}

/// Listen for paired devices and move the newest configuration between them.
async fn service(app: AppHandle) {
    loop {
        let socket = match UdpSocket::bind(("0.0.0.0", SYNC_PORT)).await {
            Ok(socket) => socket,
            Err(error) => {
                eprintln!("Daymap sync: couldn't listen on the local network: {error}");
                tokio::time::sleep(Duration::from_secs(10)).await;
                continue;
            }
        };
        if socket.set_broadcast(true).is_err() {
            tokio::time::sleep(Duration::from_secs(10)).await;
            continue;
        }
        let listener = match TcpListener::bind(("0.0.0.0", 0u16)).await {
            Ok(listener) => listener,
            Err(error) => {
                eprintln!("Daymap sync: couldn't start: {error}");
                tokio::time::sleep(Duration::from_secs(10)).await;
                continue;
            }
        };
        let Ok(port) = listener.local_addr().map(|address| address.port()) else {
            continue;
        };

        let _ = announce(&app, &socket, port).await;
        // An absolute deadline rather than a fresh sleep each pass: a packet
        // arriving from the other device must not push the next announcement
        // back for ever, which would leave both sides silent.
        let mut next_announce = tokio::time::Instant::now() + ANNOUNCE_EVERY;
        let mut buffer = [0u8; 512];
        loop {
            tokio::select! {
                _ = tokio::time::sleep_until(next_announce) => {
                    let _ = announce(&app, &socket, port).await;
                    next_announce = tokio::time::Instant::now() + ANNOUNCE_EVERY;
                }
                _ = wake().notified() => {
                    let _ = announce(&app, &socket, port).await;
                    next_announce = tokio::time::Instant::now() + ANNOUNCE_EVERY;
                }
                received = socket.recv_from(&mut buffer) => {
                    let Ok((length, from)) = received else { break };
                    let text = String::from_utf8_lossy(&buffer[..length]).to_string();
                    let handle = app.clone();
                    tauri::async_runtime::spawn(async move {
                        if let Err(message) =
                            consider_announcement(&handle, &text, from.ip()).await
                        {
                            // A phone has nowhere to print this, so the card in
                            // Settings shows it instead of failing silently.
                            eprintln!("Daymap sync: {message}");
                            let _ = handle.emit("pair-sync-failed", message);
                        }
                    });
                }
                accepted = listener.accept() => {
                    let Ok((stream, _peer)) = accepted else { break };
                    let handle = app.clone();
                    tauri::async_runtime::spawn(async move {
                        if let Err(message) = answer_pull(&handle, stream).await {
                            eprintln!("Daymap sync: {message}");
                            let _ = handle.emit("pair-sync-failed", message);
                        }
                    });
                }
            }
        }

        // The socket went away (a phone suspending, for instance). Start again
        // shortly rather than stopping for the rest of the run.
        tokio::time::sleep(Duration::from_secs(5)).await;
    }
}

/// Say which configuration and account list this device holds and where to
/// reach it.
async fn announce(app: &AppHandle, socket: &UdpSocket, port: u16) -> Result<(), String> {
    let me = identity(app)?;
    let updated_at = load_document(app).map(|held| held.updated_at).unwrap_or(0);
    let accounts_updated_at = account_sync_revision(app);
    let text = format!(
        "{MAGIC_SYNC} {PROTOCOL} {port} {} {updated_at} {accounts_updated_at} {}\n",
        me.id, me.name
    );
    let bytes = text.as_bytes();
    for target in broadcast_targets() {
        let _ = socket.send_to(bytes, (target, SYNC_PORT)).await;
    }
    // A paired phone may not hear broadcasts, so announce straight to the
    // addresses paired devices were last reached at as well.
    for address in peer_addresses(app) {
        let _ = socket.send_to(bytes, (address, SYNC_PORT)).await;
    }
    Ok(())
}

/// What a device puts on the network: how to reach it, how new its
/// configuration is and how new its shared account list is.
struct Announcement {
    port: u16,
    id: String,
    updated_at: u64,
    accounts_updated_at: u64,
}

/// `<MAGIC> <protocol> <port> <id> <revision> <accounts-revision> <name>`.
/// The name is last and may contain spaces. Older builds send only one
/// revision before the name; their announcements are still read with the
/// account revision left at zero.
fn parse_sync_announcement(text: &str) -> Option<Announcement> {
    let mut parts = text.trim().splitn(7, ' ');
    if parts.next() != Some(MAGIC_SYNC) || parts.next() != Some(PROTOCOL) {
        return None;
    }
    let port = parts.next()?.parse::<u16>().ok()?;
    let id = parts.next()?.to_string();
    let updated_at = parts.next()?.parse::<u64>().ok()?;
    let sixth = parts.next()?;
    let rest = parts.next();
    let accounts_updated_at = match (sixth.parse::<u64>(), rest) {
        (Ok(revision), Some(_)) => revision,
        _ => 0,
    };
    Some(Announcement {
        port,
        id,
        updated_at,
        accounts_updated_at,
    })
}

/// A paired device said how new its configuration and account list are. Ask
/// for whichever is newer than the copy held here.
async fn consider_announcement(
    app: &AppHandle,
    text: &str,
    from: std::net::IpAddr,
) -> Result<(), String> {
    let Some(announcement) = parse_sync_announcement(text) else {
        return Ok(());
    };
    let me = identity(app)?;
    if announcement.id == me.id {
        return Ok(());
    }
    let pairs = load_pairs(app);
    let Some(pair) = pairs
        .iter()
        .find(|pair| pair.id == announcement.id)
        .cloned()
    else {
        return Ok(());
    };
    // Learn the address and port even when nothing is newer: the next
    // announcement and the Sync accounts button can then go straight there.
    if remember_endpoint(app, &pair.id, from, announcement.port) {
        wake().notify_one();
    }
    let mine = load_document(app).map(|held| held.updated_at).unwrap_or(0);
    let mine_accounts = account_sync_revision(app);
    if announcement.updated_at <= mine && announcement.accounts_updated_at <= mine_accounts {
        return Ok(());
    }
    pull(
        app,
        from,
        announcement.port,
        &pair,
        mine,
        mine_accounts,
        false,
        &me,
    )
    .await?;
    Ok(())
}

async fn pull(
    app: &AppHandle,
    address: std::net::IpAddr,
    port: u16,
    pair: &StoredPair,
    mine_config: u64,
    mine_accounts: u64,
    reset_removals: bool,
    me: &Identity,
) -> Result<AccountSyncReport, String> {
    let mut stream = tokio::time::timeout(
        Duration::from_secs(4),
        TcpStream::connect((address, port)),
    )
    .await
    .map_err(|_| "The other device didn't answer in time.".to_string())?
    .map_err(|error| format!("Couldn't reach the other device: {error}"))?;

    // The configuration is device-wide, so the account tag only stays in the
    // request for builds that still expect the field.
    let request = serde_json::json!({
        "kind": "pull",
        "id": me.id,
        "secret": pair.secret,
        "updatedAt": mine_config,
        "accountsUpdatedAt": mine_accounts,
        "accountsReset": reset_removals,
        "account": "shared",
    });
    write_blob(&mut stream, request.to_string().as_bytes(), MAX_HANDSHAKE).await?;
    let reply = read_blob(
        &mut stream,
        MAX_DOCUMENT + MAX_ACCOUNTS + MAX_HANDSHAKE,
    )
    .await?;
    let reply: PullReply = serde_json::from_slice(&reply)
        .map_err(|_| "The other device sent something unreadable.".to_string())?;
    let from_name = if reply.name.is_empty() {
        pair.name.clone()
    } else {
        reply.name.clone()
    };
    let mut report = AccountSyncReport {
        devices: 1,
        reached: 1,
        added: 0,
        updated: 0,
    };
    let mut changed = false;

    if !reply.document.is_empty() && reply.updated_at > mine_config {
        let incoming = StoredDocument {
            account: "shared".to_string(),
            document: reply.document.clone(),
            updated_at: reply.updated_at,
        };
        if store_document(app, &incoming)? {
            changed = true;
            let _ = app.emit(
                "pair-config-received",
                ReceivedDocument {
                    account: incoming.account,
                    document: incoming.document,
                    updated_at: incoming.updated_at,
                    from: pair.id.clone(),
                    name: from_name.clone(),
                },
            );
        }
    }

    if !reply.accounts.is_empty() {
        if let Ok(incoming) = serde_json::from_str::<SharedAccounts>(&reply.accounts) {
            let outcome = merge_shared_accounts(app, &incoming, reply.accounts_updated_at)?;
            report.added = outcome.added;
            report.updated = outcome.updated;
            if outcome.changed {
                changed = true;
                let _ = app.emit(
                    "pair-accounts-received",
                    ReceivedAccounts {
                        added: outcome.added,
                        updated: outcome.updated,
                        from: pair.id.clone(),
                        name: from_name,
                    },
                );
                // Offer the merged list straight away so the other device
                // gets any accounts only this one had.
                wake().notify_one();
            }
        }
    }

    if changed {
        touch_pair(app, pair);
        let _ = app.emit("pair-changed", status(app)?);
    }
    Ok(report)
}

/// A paired device asked for the configuration and account list. The secret
/// proves the request came from the device that was paired here, and only a
/// newer copy is handed over, so pulling never replaces something newer with
/// something older.
async fn answer_pull(app: &AppHandle, mut stream: TcpStream) -> Result<(), String> {
    let request = read_blob(&mut stream, MAX_HANDSHAKE).await?;
    let Ok(request) = serde_json::from_slice::<PullRequest>(&request) else {
        return Ok(());
    };
    let pairs = load_pairs(app);
    let Some(pair) = pairs.iter().find(|pair| pair.id == request.id).cloned() else {
        let reply = serde_json::json!({
            "updatedAt": 0,
            "document": "",
            "accountsUpdatedAt": 0,
            "accounts": "",
        });
        return write_blob(&mut stream, reply.to_string().as_bytes(), MAX_HANDSHAKE).await;
    };
    if pair.secret != request.secret {
        let reply = serde_json::json!({
            "updatedAt": 0,
            "document": "",
            "accountsUpdatedAt": 0,
            "accounts": "",
        });
        return write_blob(&mut stream, reply.to_string().as_bytes(), MAX_HANDSHAKE).await;
    }
    if let Ok(peer) = stream.peer_addr() {
        remember_address(app, &pair.id, peer.ip());
    }
    if request.accounts_reset {
        reset_account_removals(app);
    }

    let me = identity(app)?;
    let held = load_document(app);
    let (updated_at, document) = match held {
        Some(held) if !held.document.is_empty() && held.updated_at > request.updated_at => {
            (held.updated_at, held.document)
        }
        Some(held) => (held.updated_at, String::new()),
        None => (0, String::new()),
    };
    let (accounts_updated_at, accounts) = {
        let (revision, shared) = account_snapshot(app);
        // Send the list even when it is empty: an empty list plus removal
        // records still has to reach the other device, and the revision it
        // carries stops both sides asking for it again.
        if revision > request.accounts_updated_at {
            match serde_json::to_string(&shared) {
                Ok(text) if text.len() <= MAX_ACCOUNTS => (revision, text),
                _ => (revision, String::new()),
            }
        } else {
            (revision, String::new())
        }
    };
    let reply = serde_json::json!({
        "updatedAt": updated_at,
        "document": document,
        "accountsUpdatedAt": accounts_updated_at,
        "accounts": accounts,
        "account": "shared",
        "name": me.name,
    });
    write_blob(
        &mut stream,
        reply.to_string().as_bytes(),
        MAX_DOCUMENT + MAX_ACCOUNTS + MAX_HANDSHAKE,
    )
    .await?;
    touch_pair(app, &pair);
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reads_an_announcement_whose_device_name_has_spaces() {
        let parsed = parse_sync_announcement(
            "DAYMAP-SYNC 1 51234 9f2a1c3d 1732900000000 1732900000123 Mac mini\n",
        )
        .expect("an announcement is readable");
        assert_eq!(parsed.port, 51234);
        assert_eq!(parsed.id, "9f2a1c3d");
        assert_eq!(parsed.updated_at, 1_732_900_000_000);
        assert_eq!(parsed.accounts_updated_at, 1_732_900_000_123);
    }

    #[test]
    fn reads_an_older_announcement_without_an_account_revision() {
        let parsed = parse_sync_announcement("DAYMAP-SYNC 1 51234 9f2a1c3d 1732900000000 Mac mini\n")
            .expect("an older announcement is readable");
        assert_eq!(parsed.updated_at, 1_732_900_000_000);
        assert_eq!(parsed.accounts_updated_at, 0);
    }

    #[test]
    fn ignores_announcements_from_another_protocol_or_format() {
        assert!(parse_sync_announcement("DAYMAP-SYNC 2 51234 9f2a1c3d 1 Mac").is_none());
        assert!(parse_sync_announcement("DAYMAP-PAIR 1 51234 9f2a1c3d 1 Mac").is_none());
        assert!(parse_sync_announcement("DAYMAP-SYNC 1 51234 9f2a1c3d Mac").is_none());
    }
}

/// Remember when this device last swapped configurations with that one, so the
/// interface can say when it last happened.
fn touch_pair(app: &AppHandle, pair: &StoredPair) {
    let mut pairs = load_pairs(app);
    if let Some(existing) = pairs.iter_mut().find(|existing| existing.id == pair.id) {
        existing.last_sync = Some(now_ms());
        let _ = save_pairs(app, &pairs);
    }
}
