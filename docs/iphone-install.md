# Installing Daymap on iPhone

**Languages:** English · [简体中文](languages/zh.md) · [日本語](languages/ja.md) · [हिन्दी](languages/hi.md) · [한국어](languages/ko.md) · [Русский](languages/ru.md) · [Deutsch](languages/de.md)

The iPhone build is `Daymap.ipa` on the
[latest release](https://github.com/Ushio-Kasana/daymap-Client/releases/latest) page. It is
**unsigned**: iOS will not install it as downloaded, and there is no TestFlight or App Store
listing. It has to be signed with an Apple ID first, which is what Sideloadly does.

## What you need

- An iPhone on iOS 15.0 or newer.
- A computer: Windows 10/11 or macOS.
- A Lightning or USB-C cable.
- A free Apple ID. A paid Apple Developer account works too and is not required.

## With Sideloadly

1. Download and install Sideloadly from [sideloadly.io](https://sideloadly.io) on the computer.
   On macOS, drag it into Applications.
2. Download `Daymap.ipa` from the release page onto the computer.
3. Connect the iPhone by cable. Unlock it and choose **Trust** when it asks whether to trust this
   computer.
4. Open Sideloadly. The iPhone appears in the **iDevice** box.
5. Drag `Daymap.ipa` into Sideloadly, or use the IPA file picker.
6. Enter your Apple ID in **Apple account**. If the account has two-factor authentication on,
   Sideloadly asks for the password and then a code — some setups want an
   [app-specific password](https://account.apple.com) instead of the normal password.
7. Press **Start**. Sideloadly signs the app, installs it, and asks for the Apple ID password once
   more while it does.
8. On the iPhone: **Settings → General → VPN & Device Management → Developer App**, tap your Apple
   ID, then **Trust**.
9. Open Daymap from the Home Screen.

## What a free Apple ID means

- The app stops opening after **7 days** and says the developer is no longer trusted. Re-run
  Sideloadly with the same IPA and Apple ID to sign it again for another 7 days; your app data is
  kept as long as you do not delete the app.
- A paid Apple Developer account signs for a year instead.
- Free accounts can have three sideloaded apps at a time.

## Alternatives

- **AltStore / SideStore** manage the free-account signing and refresh for you; add the IPA as a
  source and let it re-sign weekly.
- **Xcode (macOS only)**: build from source with your own team —
  `cd src-tauri && npx tauri ios build`, with your team set in Xcode. This produces a signed
  build straight onto a connected device.

## Notes

- Builds from GitHub Actions are unsigned by design, so nothing about them is tied to a
  particular Apple ID; each person signs their own copy.
- The IPA has a 15.0 deployment target.
- Install over an older copy with the same Apple ID replaces it and keeps its data. Installing
  with a different Apple ID is treated as a different app; uninstall the old copy first.
