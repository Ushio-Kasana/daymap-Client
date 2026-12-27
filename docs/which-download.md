# Which file do I download?

**Languages:** English · [简体中文](languages/zh.md) · [日本語](languages/ja.md) · [हिन्दी](languages/hi.md) · [한국어](languages/ko.md) · [Русский](languages/ru.md) · [Deutsch](languages/de.md)

Every build is published on the [latest release](https://github.com/Ushio-Kasana/daymap-Client/releases/latest)
page. The asset names carry the version and the architecture, for example
`Daymap_0.2.0_aarch64.dmg`; pick the row below that matches your computer.

## macOS

| Your Mac | File |
| --- | --- |
| Apple silicon (M1, M2, M3, M4…) | `Daymap_<version>_aarch64.dmg` |
| Intel | `Daymap_<version>_x64.dmg` |

Open **Apple menu → About This Mac** to see which chip you have. Open the DMG, drag Daymap into
Applications, and replace the old copy if you are updating.

The `.app.tar.gz` files are only used by the in-app updater — do not install those by hand.

The DMG is signed with a self-signed certificate, not an Apple Developer ID, so macOS shows a
Gatekeeper warning the first time. Right-click the app and choose **Open**, then confirm.

## Windows

| Your PC | File |
| --- | --- |
| 64-bit Windows (almost every PC) | `Daymap_<version>_x64-setup.exe` |
| 64-bit Windows, managed install | `Daymap_<version>_x64_en-US.msi` |
| Windows on ARM (Snapdragon X, Surface Pro X…) | `Daymap_<version>_arm64-setup.exe` |
| 32-bit Windows | `Daymap_<version>_x86-setup.exe` |

**Settings → System → About → System type** says whether your PC is 64-bit or ARM64.

The `.exe` is the simplest choice; the `.msi` is there for machines that install through group
policy or an administrator. The installer is not code-signed, so SmartScreen may say it is from
an unknown publisher — choose **More info → Run anyway** if you trust this repository.

## Linux

| Your system | File |
| --- | --- |
| x86_64 AppImage | `Daymap_<version>_amd64.AppImage` |
| x86_64 Debian/Ubuntu | `Daymap_<version>_amd64.deb` |
| x86_64 Fedora/RHEL | `Daymap-<version>-1.x86_64.rpm` |
| ARM64 AppImage | `Daymap_<version>_aarch64.AppImage` |
| ARM64 Debian/Ubuntu | `Daymap_<version>_arm64.deb` |
| ARM64 Fedora/RHEL | `Daymap-<version>-1.aarch64.rpm` |

`uname -m` prints `x86_64` or `aarch64`.

- **AppImage**: `chmod +x Daymap_<version>_amd64.AppImage` then run it. Nothing is installed.
- **.deb**: `sudo apt install ./Daymap_<version>_amd64.deb` (or `sudo dpkg -i` then
  `sudo apt -f install`).
- **.rpm**: `sudo dnf install ./Daymap-<version>-1.x86_64.rpm`.

The AppImage needs FUSE; on distributions that do not ship it, use the `.deb`/`.rpm` instead.

## Phones

The phone builds are separate:

- Android: [android-install.md](android-install.md) — `Daymap_<version>_android.apk`.
- iPhone: [iphone-install.md](iphone-install.md) — `Daymap.ipa`, which has to be signed before
  iOS will install it.

## Which version am I on?

**Settings → Updates** shows the running version, and **Check for updates** compares it with the
latest release. With **Update alerts** on, a new release is announced once in the banner.
