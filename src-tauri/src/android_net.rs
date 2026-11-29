//! Android's Wi-Fi stack drops broadcast and multicast packets that were not
//! addressed to the device unless an app holds a Wi-Fi multicast lock. Pairing
//! and the configuration sync both rely on hearing those packets (the other
//! device announces itself, this device answers), so without the lock the
//! phone can send an announcement but never hears one, and two devices on the
//! same network look silent to each other. This holds the lock for the life of
//! the process; every failure is reported and harmless, because the sockets
//! still work and simply stay as quiet as they were before.

#[cfg(target_os = "android")]
static HELD: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);

#[cfg(target_os = "android")]
pub fn hold_multicast_lock() {
    use std::sync::atomic::Ordering;
    if HELD.swap(true, Ordering::SeqCst) {
        return;
    }
    // `ndk_context` panics when it was never initialised, and a phone must not
    // crash because a nicety was unavailable.
    match std::panic::catch_unwind(acquire) {
        Ok(Ok(())) => {}
        Ok(Err(error)) => {
            HELD.store(false, Ordering::SeqCst);
            eprintln!("Daymap could not listen for nearby devices: {error}");
        }
        Err(_) => {
            HELD.store(false, Ordering::SeqCst);
            eprintln!("Daymap could not listen for nearby devices.");
        }
    }
}

#[cfg(not(target_os = "android"))]
pub fn hold_multicast_lock() {}

#[cfg(target_os = "android")]
fn acquire() -> Result<(), String> {
    use jni::objects::{JObject, JValue};
    use jni::JavaVM;

    let context = ndk_context::android_context();
    let vm = unsafe { JavaVM::from_raw(context.vm().cast()) }
        .map_err(|error| format!("no Java runtime: {error}"))?;
    let mut env = vm
        .attach_current_thread()
        .map_err(|error| format!("no Java runtime: {error}"))?;
    // tao hands ndk-context the application context, and `getSystemService`
    // answers on it exactly as it does on the activity.
    let app_context = unsafe { JObject::from_raw(context.context().cast()) };
    let service = env.new_string("wifi").map_err(|error| error.to_string())?;
    let manager = env
        .call_method(
            &app_context,
            "getSystemService",
            "(Ljava/lang/String;)Ljava/lang/Object;",
            &[JValue::Object(&JObject::from(service))],
        )
        .and_then(|value| value.l())
        .map_err(|error| error.to_string())?;
    if manager.is_null() {
        return Err("Wi-Fi is not available".to_string());
    }
    let tag = env
        .new_string("daymap-pairing")
        .map_err(|error| error.to_string())?;
    let lock = env
        .call_method(
            &manager,
            "createMulticastLock",
            "(Ljava/lang/String;)Landroid/net/wifi/WifiManager$MulticastLock;",
            &[JValue::Object(&JObject::from(tag))],
        )
        .and_then(|value| value.l())
        .map_err(|error| error.to_string())?;
    env.call_method(&lock, "setReferenceCounted", "(Z)V", &[JValue::Bool(0)])
        .map_err(|error| error.to_string())?;
    env.call_method(&lock, "acquire", "()V", &[])
        .map_err(|error| error.to_string())?;
    // The lock has to stay held while the app runs, so the global reference is
    // kept rather than released when this call returns.
    std::mem::forget(
        env.new_global_ref(&lock)
            .map_err(|error| error.to_string())?,
    );
    Ok(())
}
