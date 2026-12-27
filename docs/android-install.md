# Installing Daymap on Android

**Languages:** English · [简体中文](languages/zh.md) · [日本語](languages/ja.md) · [हिन्दी](languages/hi.md) · [한국어](languages/ko.md) · [Русский](languages/ru.md) · [Deutsch](languages/de.md)

> **The Android build may work on some phones but not others.** No Android device is confirmed
> working yet. It installs, opens and signs in, but it is the least tested build Daymap has and
> some things still do not behave the way they do on a desktop or an iPhone. Treat it as
> something to try rather than a supported app, and keep the iPhone or desktop build as your
> everyday one.

The Android build is `Daymap_<version>_android.apk` on the
[latest release](https://github.com/Ushio-Kasana/daymap-Client/releases/latest) page. It is one
universal file (arm64, armv7 and x86_64 code in one APK), needs Android 7.0 or newer, and is
signed with a test key so it installs on a phone without a Play Store listing.

## From the phone's browser

1. Open the release page in Chrome (or any browser) on the phone.
2. Tap `Daymap_<version>_android.apk` under **Assets**.
3. Android asks whether the browser may install unknown apps — allow it for that browser
   (**Settings → Apps → Special access → Install unknown apps**, then the browser).
4. When the download finishes, open it from the notification or **Downloads**, then tap
   **Install**.

If you are replacing a build signed with a different key (for example the APK from an earlier
release, or a local build from your own keystore), Android says **App not installed**. Uninstall
the old Daymap first, then install the new APK. Your Daymap account is not affected; local
appearance settings and the offline cache are cleared with the app.

## From a computer with ADB

Useful when the download keeps failing on the phone, or when you are testing several builds.

1. On the phone: **Settings → About phone**, tap **Build number** seven times to unlock
   **Developer options**.
2. In **Developer options**, turn on **USB debugging**.
3. Connect the phone by cable, choose **File transfer / Android Auto** if asked, and accept the
   **Allow USB debugging?** prompt on the phone.
4. Download the APK on the computer, then, from the folder that holds it:

   ```bash
   adb devices            # the phone should be listed
   adb install -r Daymap_<version>_android.apk
   ```

   `-r` replaces an installed copy signed with the same key. If it fails with
   `INSTALL_FAILED_UPDATE_INCOMPATIBLE`, run `adb uninstall com.daymap.client.tauri` first.

## Notes

- The package is `com.daymap.client.tauri`.
- Builds from GitHub Actions are signed with a throwaway key unless the repository has Android
  signing secrets, so an APK from the release page cannot be installed over one you built
  locally with your own keystore (and the other way around) without uninstalling first.
- The app keeps your Daymap session in its own private data folder, because Android has no
  keychain that Daymap's storage library can use. It is remembered across restarts, and
  signing out removes it, but it is not protected the way a keychain entry is: anything with
  access to that app's private folder could read it.
