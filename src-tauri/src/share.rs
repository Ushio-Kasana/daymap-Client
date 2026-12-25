//! Moving the local configuration between devices.
//!
//! The profile (colours, themes, class and teacher names, display name and
//! picture) lives in the webview's local storage, so the frontend owns the JSON
//! and these commands only move it: a small TCP transfer announced by a UDP
//! broadcast on the local network, plus a file in the downloads folder.
//!
//! The sender advertises `<MAGIC> <protocol> <tcp port> <device label>` every
//! 600 ms and waits for one connection. The receiver listens on the discovery
//! port, connects back to the sender's address, reads an 8-byte length followed
//! by the JSON, and hands the payload to the frontend, which asks before
//! applying it.

use serde::Serialize;
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::{Duration, Instant};
use tauri::{AppHandle, Emitter, Manager};
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::{TcpListener, TcpStream, UdpSocket};

const DISCOVERY_PORT: u16 = 53535;
const MAGIC: &str = "DAYMAP-CONFIG";
const PROTOCOL: &str = "1";
const MAX_PAYLOAD: usize = 8 * 1024 * 1024;
const SEND_TIMEOUT: Duration = Duration::from_secs(45);
const RECEIVE_TIMEOUT: Duration = Duration::from_secs(90);
const POLL: Duration = Duration::from_millis(300);

static RECEIVER_RUNNING: AtomicBool = AtomicBool::new(false);
static RECEIVER_STOP: AtomicBool = AtomicBool::new(false);

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct ReceivedConfig {
    payload: String,
    from: String,
}

/// A friendly name for the broadcast, so the receiving device can say where the
/// configuration came from.
fn device_label() -> &'static str {
    match std::env::consts::OS {
        "macos" => "Mac",
        "ios" => "iPhone",
        "android" => "Android device",
        "windows" => "Windows PC",
        "linux" => "Linux computer",
        _ => "another device",
    }
}

/// Announce a configuration and hand it to the first device that connects.
/// Returns the address it was sent to.
#[tauri::command]
pub async fn share_send_config(app: AppHandle, payload: String) -> Result<String, String> {
    let bytes = payload.into_bytes();
    if bytes.len() > MAX_PAYLOAD {
        return Err("That configuration is too large to send.".to_string());
    }

    let listener = TcpListener::bind(("0.0.0.0", 0u16))
        .await
        .map_err(|error| format!("Couldn't start sharing: {error}"))?;
    let port = listener
        .local_addr()
        .map_err(|error| format!("Couldn't start sharing: {error}"))?
        .port();

    let socket = UdpSocket::bind(("0.0.0.0", 0u16))
        .await
        .map_err(|error| format!("Couldn't use the local network: {error}"))?;
    socket
        .set_broadcast(true)
        .map_err(|error| format!("Couldn't broadcast on the local network: {error}"))?;

    let announcement = format!("{MAGIC} {PROTOCOL} {port} {}\n", device_label());
    let targets = broadcast_targets();
    let announcer = tauri::async_runtime::spawn(async move {
        let until = Instant::now() + SEND_TIMEOUT;
        while Instant::now() < until {
            for target in &targets {
                let _ = socket
                    .send_to(announcement.as_bytes(), (*target, DISCOVERY_PORT))
                    .await;
            }
            // iOS does not deliver broadcasts without the multicast entitlement.
            // Announce straight to paired devices too, and read the addresses
            // again each time because background sync may have just learned one.
            for address in crate::pair::peer_addresses(&app) {
                let _ = socket
                    .send_to(announcement.as_bytes(), (address, DISCOVERY_PORT))
                    .await;
            }
            tokio::time::sleep(Duration::from_millis(600)).await;
        }
    });

    let accepted = tokio::time::timeout(SEND_TIMEOUT, listener.accept()).await;
    announcer.abort();

    let (mut stream, peer) = match accepted {
        Ok(Ok(pair)) => pair,
        Ok(Err(error)) => return Err(format!("The other device couldn't connect: {error}")),
        Err(_) => {
            return Err(
                "No device answered. Check that both devices are on the same Wi-Fi and that \
                 the other one is showing Receive."
                    .to_string(),
            )
        }
    };

    stream
        .write_all(&(bytes.len() as u64).to_be_bytes())
        .await
        .map_err(|error| format!("Couldn't send the configuration: {error}"))?;
    stream
        .write_all(&bytes)
        .await
        .map_err(|error| format!("Couldn't send the configuration: {error}"))?;
    stream
        .flush()
        .await
        .map_err(|error| format!("Couldn't send the configuration: {error}"))?;
    let _ = stream.shutdown().await;

    Ok(peer.ip().to_string())
}

/// Listen for a device announcing its configuration. The result arrives as a
/// `config-share-received` event; any failure as `config-share-failed`, and
/// `config-share-finished` closes the wait either way.
#[tauri::command]
pub fn share_receive_config(app: AppHandle) -> Result<(), String> {
    if RECEIVER_RUNNING.swap(true, Ordering::SeqCst) {
        return Err("Daymap is already looking for another device.".to_string());
    }
    RECEIVER_STOP.store(false, Ordering::SeqCst);

    tauri::async_runtime::spawn(async move {
        let result = receive_config().await;
        RECEIVER_RUNNING.store(false, Ordering::SeqCst);
        match result {
            Ok((payload, from)) => {
                let _ = app.emit("config-share-received", ReceivedConfig { payload, from });
            }
            Err(message) => {
                let _ = app.emit("config-share-failed", message);
            }
        }
        let _ = app.emit("config-share-finished", ());
    });

    Ok(())
}

/// Stop waiting for a device. A sender simply stops advertising.
#[tauri::command]
pub fn share_cancel(app: AppHandle) {
    RECEIVER_STOP.store(true, Ordering::SeqCst);
    let _ = app.emit("config-share-finished", ());
}

/// Every address a device on this network accepts a broadcast on. iOS refuses a
/// send to 255.255.255.255, so the subnet's directed broadcast is announced as
/// well; without it a configuration sent from a phone was never found on the
/// other device even though the straight order worked.
#[cfg(unix)]
pub(crate) fn broadcast_targets() -> Vec<std::net::Ipv4Addr> {
    use std::net::Ipv4Addr;

    let mut targets = vec![Ipv4Addr::BROADCAST];
    let mut list: *mut libc::ifaddrs = std::ptr::null_mut();
    // SAFETY: getifaddrs fills a linked list owned by libc. The head is checked
    // before it is walked, each entry is only read after its pointers are
    // checked, and the list is freed once it has been copied out.
    unsafe {
        if libc::getifaddrs(&mut list) != 0 {
            return targets;
        }
        let mut cursor = list;
        while !cursor.is_null() {
            let entry = &*cursor;
            let address = entry.ifa_addr;
            let mask = entry.ifa_netmask;
            if !address.is_null()
                && !mask.is_null()
                && i32::from((*address).sa_family) == libc::AF_INET
            {
                let ip = u32::from_be(
                    (*(address as *const libc::sockaddr_in)).sin_addr.s_addr,
                );
                let netmask = u32::from_be(
                    (*(mask as *const libc::sockaddr_in)).sin_addr.s_addr,
                );
                let directed = Ipv4Addr::from(ip | !netmask);
                if directed != Ipv4Addr::BROADCAST
                    && directed != Ipv4Addr::from(ip)
                    && !targets.contains(&directed)
                {
                    targets.push(directed);
                }
            }
            cursor = (*cursor).ifa_next;
        }
        libc::freeifaddrs(list);
    }
    targets
}

/// Windows accepts the limited broadcast, so there is nothing extra to send.
#[cfg(not(unix))]
pub(crate) fn broadcast_targets() -> Vec<std::net::Ipv4Addr> {
    vec![std::net::Ipv4Addr::BROADCAST]
}

async fn receive_config() -> Result<(String, String), String> {
    let socket = UdpSocket::bind(("0.0.0.0", DISCOVERY_PORT))
        .await
        .map_err(|error| format!("Couldn't listen on the local network: {error}"))?;
    let until = Instant::now() + RECEIVE_TIMEOUT;
    let mut buffer = [0u8; 512];

    loop {
        if RECEIVER_STOP.load(Ordering::SeqCst) {
            return Err("Stopped looking for another device.".to_string());
        }
        if Instant::now() > until {
            return Err(
                "No device sent a configuration. Check that both devices are on the same \
                 Wi-Fi and that the other one is showing Send."
                    .to_string(),
            );
        }
        let received =
            tokio::time::timeout(POLL, socket.recv_from(&mut buffer)).await;
        let Ok(Ok((length, from))) = received else {
            continue;
        };

        let text = String::from_utf8_lossy(&buffer[..length]);
        let mut parts = text.trim().split(' ');
        if parts.next() != Some(MAGIC) || parts.next() != Some(PROTOCOL) {
            // Some other broadcast on the network; keep listening.
            continue;
        }
        let Some(port) = parts.next().and_then(|value| value.parse::<u16>().ok()) else {
            continue;
        };
        let label = parts.next().unwrap_or("another device").to_string();
        let address = std::net::SocketAddr::new(from.ip(), port);
        return read_payload(address).await.map(|payload| (payload, label));
    }
}

async fn read_payload(address: std::net::SocketAddr) -> Result<String, String> {
    let mut stream = tokio::time::timeout(Duration::from_secs(15), TcpStream::connect(address))
        .await
        .map_err(|_| "The other device didn't answer in time.".to_string())?
        .map_err(|error| format!("Couldn't connect to the other device: {error}"))?;

    let mut prefix = [0u8; 8];
    stream
        .read_exact(&mut prefix)
        .await
        .map_err(|_| "The configuration didn't arrive in one piece.".to_string())?;
    let length = u64::from_be_bytes(prefix) as usize;
    if length == 0 || length > MAX_PAYLOAD {
        return Err("The configuration that arrived wasn't readable.".to_string());
    }
    let mut buffer = vec![0u8; length];
    stream
        .read_exact(&mut buffer)
        .await
        .map_err(|_| "The configuration didn't arrive in one piece.".to_string())?;

    String::from_utf8(buffer)
        .map_err(|_| "The configuration that arrived wasn't readable.".to_string())
}

/// Write an exported configuration where the user can find it, and report the
/// path. Downloads is used when the platform has one; a phone writes into the
/// app's own folder, which iOS shows in Files.
#[tauri::command]
pub fn export_config_file(
    app: AppHandle,
    contents: String,
    file_name: Option<String>,
) -> Result<String, String> {
    let name = safe_file_name(file_name.as_deref().unwrap_or("daymap-config.json"));
    let directory = app
        .path()
        .download_dir()
        .or_else(|_| app.path().app_data_dir())
        .map_err(|error| format!("Couldn't find somewhere to save it: {error}"))?;
    std::fs::create_dir_all(&directory)
        .map_err(|error| format!("Couldn't save the configuration: {error}"))?;
    let path: PathBuf = directory.join(name);
    std::fs::write(&path, contents)
        .map_err(|error| format!("Couldn't save the configuration: {error}"))?;
    Ok(path.display().to_string())
}

/// Only the characters a file name needs, so a caller can't write outside the
/// chosen folder.
fn safe_file_name(name: &str) -> String {
    let cleaned: String = name
        .chars()
        .filter(|character| {
            character.is_ascii_alphanumeric() || matches!(character, '-' | '_' | '.')
        })
        .collect();
    let trimmed = cleaned.trim_matches('.').to_string();
    if trimmed.is_empty() || !trimmed.ends_with(".json") {
        "daymap-config.json".to_string()
    } else {
        trimmed
    }
}
