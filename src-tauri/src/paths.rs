//! Files picked or saved through the system dialog are plain paths on a
//! desktop, but phones hand back URIs: `file://` on iOS and `content://` on
//! Android. Rust's `std::fs` cannot open a URI, and on Android the real bytes
//! sit behind the system's content resolver. These helpers read, write and name
//! those files through `tauri-plugin-fs`, which uses the resolver on Android and
//! starts security-scoped access on iOS.

use std::io;
use std::path::PathBuf;
use tauri::AppHandle;
use tauri_plugin_fs::{FilePath, FsExt, OpenOptions};
use url::Url;

/// True when the dialog gave us a URI rather than a plain file path.
pub fn is_uri(value: &str) -> bool {
    let value = value.trim();
    value.starts_with("file://") || value.starts_with("content://")
}

/// The plain path behind a path or a `file://` URL. `content://` returns None
/// because its bytes are not a file on this process's filesystem.
pub fn local_path(value: &str) -> Option<PathBuf> {
    let value = value.trim();
    if value.starts_with("content://") {
        return None;
    }
    if let Some(rest) = value.strip_prefix("file://") {
        if let Ok(url) = Url::parse(value) {
            if let Ok(path) = url.to_file_path() {
                return Some(path);
            }
        }
        return Some(PathBuf::from(percent_decode(rest)));
    }
    Some(PathBuf::from(value))
}

fn parse_uri(value: &str) -> io::Result<Url> {
    Url::parse(value.trim()).map_err(|_| {
        io::Error::new(
            io::ErrorKind::InvalidInput,
            "That file address could not be read.",
        )
    })
}

/// Reads a picked file from a plain path or a phone URI.
pub fn read_bytes(app: &AppHandle, value: &str) -> io::Result<Vec<u8>> {
    if let Some(path) = local_path(value) {
        return std::fs::read(path);
    }
    app.fs().read(FilePath::Url(parse_uri(value)?))
}

/// Opens the destination chosen in the save dialog for writing, whether it is
/// a plain path or a phone URI. The caller streams the bytes and flushes.
pub fn open_write(app: &AppHandle, value: &str) -> io::Result<std::fs::File> {
    if let Some(path) = local_path(value) {
        return std::fs::File::create(path);
    }
    let mut options = OpenOptions::new();
    options
        .read(false)
        .write(true)
        .truncate(true)
        .create(true);
    app.fs()
        .open(FilePath::Url(parse_uri(value)?), options)
}

/// The name to show when a picker only gave a URI. On Android the content
/// resolver knows the display name; other URIs fall back to decoding the last
/// path segment. Local paths keep their normal file name.
pub fn file_name(value: &str) -> Option<String> {
    if let Some(path) = local_path(value) {
        return path
            .file_name()
            .map(|name| name.to_string_lossy().to_string())
            .filter(|name| !name.is_empty());
    }
    #[cfg(target_os = "android")]
    if value.trim().starts_with("content://") {
        if let Some(name) = content_display_name(value.trim()) {
            if !name.trim().is_empty() {
                return Some(name.trim().to_string());
            }
        }
    }
    let decoded = percent_decode(value.trim());
    let without_query = decoded.split(['?', '#']).next().unwrap_or(&decoded);
    let segment = without_query.rsplit('/').next().unwrap_or("");
    let name = segment.rsplit(':').next().unwrap_or(segment).trim();
    if name.is_empty() || name == "document" || name == "raw" {
        None
    } else {
        Some(name.to_string())
    }
}

/// A readable label for a saved file. Phone URIs show their display name or
/// decoded path instead of the raw `content://` address.
pub fn saved_label(app: &AppHandle, destination: &str) -> String {
    if let Some(path) = local_path(destination) {
        return path.to_string_lossy().to_string();
    }
    let _ = app;
    #[cfg(target_os = "android")]
    if destination.trim().starts_with("content://") {
        if let Some(name) = content_display_name(destination.trim()) {
            if !name.trim().is_empty() {
                return name;
            }
        }
    }
    file_name(destination).unwrap_or_else(|| destination.to_string())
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

#[cfg(target_os = "android")]
fn content_display_name(uri: &str) -> Option<String> {
    std::panic::catch_unwind(|| content_display_name_inner(uri))
        .ok()
        .flatten()
}

#[cfg(target_os = "android")]
fn content_display_name_inner(uri: &str) -> Option<String> {
    use jni::objects::{JObject, JString, JValue};
    use jni::JavaVM;

    let context = ndk_context::android_context();
    let vm = unsafe { JavaVM::from_raw(context.vm().cast()) }.ok()?;
    let mut env = vm.attach_current_thread().ok()?;
    let app_context = unsafe { JObject::from_raw(context.context().cast()) };
    let resolver = env
        .call_method(
            &app_context,
            "getContentResolver",
            "()Landroid/content/ContentResolver;",
            &[],
        )
        .ok()?
        .l()
        .ok()?;
    let uri_class = env.find_class("android/net/Uri").ok()?;
    let uri_text = env.new_string(uri).ok()?;
    let parsed = env
        .call_static_method(
            uri_class,
            "parse",
            "(Ljava/lang/String;)Landroid/net/Uri;",
            &[JValue::Object(&JObject::from(uri_text))],
        )
        .ok()?
        .l()
        .ok()?;
    let column = env.new_string("_display_name").ok()?;
    let projection = env
        .new_object_array(1, "java/lang/String", JObject::from(column))
        .ok()?;
    let projection: JObject = projection.into();
    let null = JObject::null();
    let cursor = env
        .call_method(
            &resolver,
            "query",
            "(Landroid/net/Uri;[Ljava/lang/String;Ljava/lang/String;[Ljava/lang/String;Ljava/lang/String;)Landroid/database/Cursor;",
            &[
                JValue::Object(&parsed),
                JValue::Object(&projection),
                JValue::Object(&null),
                JValue::Object(&null),
                JValue::Object(&null),
            ],
        )
        .ok()?
        .l()
        .ok()?;
    if cursor.is_null() {
        return None;
    }
    let moved = env
        .call_method(&cursor, "moveToFirst", "()Z", &[])
        .ok()
        .and_then(|value| value.z().ok())
        .unwrap_or(false);
    let name = if moved {
        env.call_method(
            &cursor,
            "getString",
            "(I)Ljava/lang/String;",
            &[JValue::Int(0)],
        )
        .ok()
        .and_then(|value| value.l().ok())
        .filter(|value| !value.is_null())
        .and_then(|value| {
            env.get_string(&JString::from(value))
                .ok()
                .map(|text| text.into())
        })
    } else {
        None
    };
    let _ = env.call_method(&cursor, "close", "()V", &[]);
    name
}
