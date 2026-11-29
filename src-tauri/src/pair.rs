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

static IDENTITY: Mutex<Option<Identity>> = Mutex::new(None);
static DOCUMENT_LOCK: Mutex<()> = Mutex::new(());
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
    account: String,
}

#[derive(Deserialize, Default)]
#[serde(rename_all = "camelCase")]
struct PullReply {
    #[serde(default)]
    updated_at: u64,
    #[serde(default)]
    document: String,
    #[serde(default)]
    account: String,
    #[serde(default)]
    name: String,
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

/// Try to reach the linked device now instead of waiting for the next
/// announcement.
#[tauri::command]
pub fn sync_nudge(app: AppHandle) {
    let _ = app;
    wake().notify_one();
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
            Ok(Ok((mut stream, _peer))) => {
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
                    },
                )?;
                let reply = serde_json::json!({
                    "ok": true,
                    "secret": secret,
                    "id": me.id,
                    "name": me.name,
                });
                write_blob(&mut stream, reply.to_string().as_bytes(), MAX_HANDSHAKE).await?;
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
        };
        store_pair(app, pair.clone())?;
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

/// Say which configuration this device holds and where to reach it.
async fn announce(app: &AppHandle, socket: &UdpSocket, port: u16) -> Result<(), String> {
    let me = identity(app)?;
    let updated_at = load_document(app).map(|held| held.updated_at).unwrap_or(0);
    let text = format!(
        "{MAGIC_SYNC} {PROTOCOL} {port} {} {updated_at} {}\n",
        me.id, me.name
    );
    for target in broadcast_targets() {
        let _ = socket
            .send_to(text.as_bytes(), (target, SYNC_PORT))
            .await;
    }
    Ok(())
}

/// What a device puts on the network: how to reach it and how new its
/// configuration is.
struct Announcement {
    port: u16,
    id: String,
    updated_at: u64,
}

/// `<MAGIC> <protocol> <port> <id> <revision> <name>`. The name is last and may
/// contain spaces, so it is left in the final piece and the revision is read
/// from the fifth — reading four fields and expecting the revision there is
/// what once made every announcement look unreadable and stopped all syncing.
fn parse_sync_announcement(text: &str) -> Option<Announcement> {
    let mut parts = text.trim().splitn(6, ' ');
    if parts.next() != Some(MAGIC_SYNC) || parts.next() != Some(PROTOCOL) {
        return None;
    }
    let port = parts.next()?.parse::<u16>().ok()?;
    let id = parts.next()?.to_string();
    let updated_at = parts.next()?.parse::<u64>().ok()?;
    Some(Announcement {
        port,
        id,
        updated_at,
    })
}

/// A paired device said how new its configuration is. Ask for it when it is
/// newer than the one held here.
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
    let mine = load_document(app).map(|held| held.updated_at).unwrap_or(0);
    if announcement.updated_at <= mine {
        return Ok(());
    }
    pull(app, from, announcement.port, &pair, mine, &me).await
}

async fn pull(
    app: &AppHandle,
    address: std::net::IpAddr,
    port: u16,
    pair: &StoredPair,
    mine: u64,
    me: &Identity,
) -> Result<(), String> {
    let mut stream = tokio::time::timeout(
        Duration::from_secs(4),
        TcpStream::connect((address, port)),
    )
    .await
    .map_err(|_| "The other device didn't answer in time.".to_string())?
    .map_err(|error| format!("Couldn't reach the other device: {error}"))?;

    // A paired device signed into another Daymap account must not replace this
    // one's configuration, so the account travels with the request and is
    // checked on both sides.
    let account = load_document(app)
        .map(|held| held.account)
        .unwrap_or_default();
    let request = serde_json::json!({
        "kind": "pull",
        "id": me.id,
        "secret": pair.secret,
        "updatedAt": mine,
        "account": account,
    });
    write_blob(&mut stream, request.to_string().as_bytes(), MAX_HANDSHAKE).await?;
    let reply = read_blob(&mut stream, MAX_DOCUMENT + MAX_HANDSHAKE).await?;
    let reply: PullReply = serde_json::from_slice(&reply)
        .map_err(|_| "The other device sent something unreadable.".to_string())?;
    if reply.document.is_empty() || reply.updated_at <= mine {
        return Ok(());
    }
    if !account.is_empty() && !reply.account.is_empty() && account != reply.account {
        return Ok(());
    }

    let incoming = StoredDocument {
        account: reply.account,
        document: reply.document.clone(),
        updated_at: reply.updated_at,
    };
    if !store_document(app, &incoming)? {
        return Ok(());
    }
    touch_pair(app, pair);
    let _ = app.emit(
        "pair-config-received",
        ReceivedDocument {
            account: incoming.account,
            document: incoming.document,
            updated_at: incoming.updated_at,
            from: pair.id.clone(),
            name: if reply.name.is_empty() {
                pair.name.clone()
            } else {
                reply.name
            },
        },
    );
    let _ = app.emit("pair-changed", status(app)?);
    Ok(())
}

/// A paired device asked for the configuration. The secret proves the request
/// came from the device that was paired here, and only a newer configuration is
/// handed over, so pulling never replaces something newer with something older.
async fn answer_pull(app: &AppHandle, mut stream: TcpStream) -> Result<(), String> {
    let request = read_blob(&mut stream, MAX_HANDSHAKE).await?;
    let Ok(request) = serde_json::from_slice::<PullRequest>(&request) else {
        return Ok(());
    };
    let pairs = load_pairs(app);
    let Some(pair) = pairs.iter().find(|pair| pair.id == request.id).cloned() else {
        let reply = serde_json::json!({ "updatedAt": 0, "document": "" });
        return write_blob(&mut stream, reply.to_string().as_bytes(), MAX_HANDSHAKE).await;
    };
    if pair.secret != request.secret {
        let reply = serde_json::json!({ "updatedAt": 0, "document": "" });
        return write_blob(&mut stream, reply.to_string().as_bytes(), MAX_HANDSHAKE).await;
    }

    let me = identity(app)?;
    let held = load_document(app);
    // A different Daymap account on the other device is not this account's
    // configuration, so nothing is handed over.
    if let Some(held) = held.as_ref() {
        if !held.account.is_empty()
            && !request.account.is_empty()
            && held.account != request.account
        {
            let reply = serde_json::json!({ "updatedAt": 0, "document": "" });
            return write_blob(&mut stream, reply.to_string().as_bytes(), MAX_HANDSHAKE).await;
        }
    }
    let (updated_at, document, account) = match held {
        Some(held) if !held.document.is_empty() && held.updated_at > request.updated_at => {
            (held.updated_at, held.document, held.account)
        }
        Some(held) => (held.updated_at, String::new(), String::new()),
        None => (0, String::new(), String::new()),
    };
    let reply = serde_json::json!({
        "updatedAt": updated_at,
        "document": document,
        "account": account,
        "name": me.name,
    });
    write_blob(&mut stream, reply.to_string().as_bytes(), MAX_DOCUMENT + MAX_HANDSHAKE).await?;
    touch_pair(app, &pair);
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reads_an_announcement_whose_device_name_has_spaces() {
        let parsed = parse_sync_announcement("DAYMAP-SYNC 1 51234 9f2a1c3d 1732900000000 Mac mini\n")
            .expect("an announcement is readable");
        assert_eq!(parsed.port, 51234);
        assert_eq!(parsed.id, "9f2a1c3d");
        assert_eq!(parsed.updated_at, 1_732_900_000_000);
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
