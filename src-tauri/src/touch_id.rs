//! Optional biometric unlock for the saved session: Touch ID on a Mac, Face ID
//! on an iPhone.
//!
//! This is a user-interface gate, not keychain encryption. The session still
//! lives in the operating system keychain (the iOS keychain on a phone), so the
//! keychain's own access rules remain the security boundary.

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Unlock {
    /// Biometrics are not enrolled or not usable here. Continue with the
    /// existing keychain and password flow.
    Unavailable,
    /// The user authenticated successfully.
    Unlocked,
    /// The user cancelled, failed authentication or the prompt timed out.
    /// Do not read the saved session.
    Locked,
}

/// Which biometric this device offers, so Settings can name it instead of
/// always saying Touch ID. Returns `face`, `touch`, `optic` or `none`.
pub fn biometry_kind() -> &'static str {
    #[cfg(any(target_os = "macos", target_os = "ios"))]
    {
        use objc2_local_authentication::{LAContext, LAPolicy, LABiometryType};

        // SAFETY: the context is local and only queried.
        let context = unsafe { LAContext::new() };
        // `biometryType` is only filled in after a policy check, and on iOS it
        // is the only way to tell Face ID from Touch ID.
        if unsafe {
            context.canEvaluatePolicy_error(LAPolicy::DeviceOwnerAuthenticationWithBiometrics)
        }
        .is_err()
        {
            return "none";
        }
        // SAFETY: reading a property on a live context.
        match unsafe { context.biometryType() } {
            LABiometryType::FaceID => "face",
            LABiometryType::TouchID => "touch",
            LABiometryType::OpticID => "optic",
            _ => "none",
        }
    }
    #[cfg(not(any(target_os = "macos", target_os = "ios")))]
    {
        "none"
    }
}

/// Ask for the device's biometric when it is available. `DeviceOwnerAuthentication`
/// is used for the actual evaluation so the system can offer the login password
/// (macOS) or the passcode (iOS) as a fallback, and so a biometric lockout does
/// not strand the user.
#[cfg(any(target_os = "macos", target_os = "ios"))]
pub fn unlock_if_available() -> Unlock {
    use block2::RcBlock;
    use objc2::runtime::Bool;
    use objc2_foundation::{NSError, NSString};
    use objc2_local_authentication::{LAContext, LAPolicy};
    use std::sync::mpsc;
    use std::time::Duration;

    // SAFETY: the context and reply block are kept alive for the duration of
    // the evaluation; dropping the context cancels a pending prompt.
    let context = unsafe { LAContext::new() };
    let biometrics = LAPolicy::DeviceOwnerAuthenticationWithBiometrics;

    // Only prompt when biometrics are actually enrolled. Without them, leave
    // the existing keychain/password flow exactly as it was.
    if unsafe { context.canEvaluatePolicy_error(biometrics) }.is_err() {
        return Unlock::Unavailable;
    }
    if unsafe { context.canEvaluatePolicy_error(LAPolicy::DeviceOwnerAuthentication) }.is_err() {
        return Unlock::Unavailable;
    }

    let (sender, receiver) = mpsc::channel();
    let reply: RcBlock<dyn Fn(Bool, *mut NSError)> =
        RcBlock::new(move |success: Bool, _error: *mut NSError| {
            let _ = sender.send(success.as_bool());
        });
    let reason = NSString::from_str("unlock your saved Daymap session");

    // SAFETY: the method only reads the context and reason during the call and
    // retains the reply block until evaluation finishes. The reply runs on a
    // private LocalAuthentication queue; the channel below synchronises it.
    unsafe {
        context.evaluatePolicy_localizedReason_reply(
            LAPolicy::DeviceOwnerAuthentication,
            &reason,
            &reply,
        );
    }

    match receiver.recv_timeout(Duration::from_secs(120)) {
        Ok(true) => Unlock::Unlocked,
        Ok(false) | Err(_) => Unlock::Locked,
    }
}

#[cfg(not(any(target_os = "macos", target_os = "ios")))]
pub fn unlock_if_available() -> Unlock {
    Unlock::Unavailable
}
