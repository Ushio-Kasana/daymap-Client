# Daymap Client

<p align="center">
  <img src="src-tauri/icons/app-icon.png" alt="Daymap app icon" width="128" />
</p>

**Languages:** English · [简体中文](docs/languages/zh.md) · [日本語](docs/languages/ja.md) · [हिन्दी](docs/languages/hi.md) · [한국어](docs/languages/ko.md) · [Русский](docs/languages/ru.md) · [Deutsch](docs/languages/de.md)

A fast, unofficial client for **Daymap and Canvas LMS** on **macOS, Windows and Linux**, with
early builds for **iPhone and Android**, built with Tauri, React and Rust.

> [!WARNING]
> **Unofficial client — not affiliated with, endorsed by, or supported by Daymap, Canvas,
> Instructure or any school.**
>
> - Use it at your own risk. Your school's acceptable-use policy may restrict third-party
>   clients, and this app could stop working whenever Daymap or Canvas changes its API.
> - It talks to the same service your school's Daymap mobile site uses, or to the Canvas
>   address you enter, with your own account, and sends nothing to any third-party server.
> - Your password is only ever typed on your school's own login page, and a Canvas access
>   token only on the setup screen. Saved Daymap session tokens and Canvas access tokens stay
>   in the Rust backend (in the operating system keychain, or a private app file on Android)
>   and are not handed back to the webview.
> - No warranty of any kind. Read the code before trusting it with a school account.

## Download

[![Download for macOS](https://img.shields.io/badge/Download-macOS-000000?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/Ushio-Kasana/daymap-Client/releases/latest)
[![Download for Windows](https://img.shields.io/badge/Download-Windows-0078D4?style=for-the-badge&logo=windows11&logoColor=white)](https://github.com/Ushio-Kasana/daymap-Client/releases/latest)
[![Download for Linux](https://img.shields.io/badge/Download-Linux-F6C915?style=for-the-badge&logo=linux&logoColor=black)](https://github.com/Ushio-Kasana/daymap-Client/releases/latest)

Each button opens the latest release. Pick the file for your platform:

| Platform | Files | Guide |
| --- | --- | --- |
| macOS | `.dmg` — Apple silicon and Intel | [Which download?](docs/which-download.md) |
| Windows | `.exe` installer or `.msi` — x64, ARM64 and 32-bit | [Which download?](docs/which-download.md) |
| Linux | `.AppImage`, `.deb` or `.rpm` — x86_64 and ARM64 | [Which download?](docs/which-download.md) |
| Android | `.apk` — Android 7.0 and newer | [Android install](docs/android-install.md) |
| iPhone | `.ipa` — iOS 15.0 and newer, signed on your own computer | [iPhone install](docs/iphone-install.md) |

The iPhone and Android builds are early. They are built from this source and sideloaded for
testing, so they are not behind the download buttons or in the published installers yet; see
[Phone builds](#phone-builds) for how they are built. **The Android build may work on some
phones but not others.** There are no confirmed working Android devices yet: it installs, opens
and signs in, but it is the least tested build Daymap has and parts of it still do not behave
the way they do on a desktop or an iPhone.

## Canvas LMS

Daymap Client also works as an unofficial **Canvas LMS** client. The setup screen offers
**Canvas** next to Daymap. Choose **Canvas**, enter the address your university uses in a
browser, and paste an access token from Canvas **Account → Settings → New Access Token**. The
app checks the token against Canvas before it saves it. The token screen also has an **Open
your Canvas site to create a token** button and short steps for finding the menu.

Canvas opens in the same interface as Daymap: **Overview**, **Tasks**, **Messages**,
**Notices**, **Courses**, **Files**, **Appearance** and **Settings**. You can read assignment
briefs, see submission state and released marks, hand in work by file upload, typed text or
link, download course files, upload to your own Canvas files, and keep using saved data when
you are offline. Canvas has no timetable of its own, so its **Timetable** page shows the
account's calendar events and appears only when the account has dated events.

Daymap and Canvas are kept apart. Each account has its own sign-in, stored credential, cache,
offline data and local profile, and pages from one portal never mix with the other. You can
save several Daymap and Canvas accounts, switch between them, share the account list between
paired devices, and open a guest session that saves nothing. A **Preview Canvas with sample data** option lets you try the Canvas pages without an account. See the [Features](#features)
list below for the full Canvas set, and [Screenshots → Canvas preview](#canvas-preview) for the pages.

## Release notes

See [CHANGELOG.md](CHANGELOG.md) for the changes in each release and the work
currently queued for the next one.

## Screenshots

Captured from the app's browser preview in its sample-data mode at 1440×900, which uses invented
sample data and no school account. The setup screen shows the browser-preview sign-in notice;
the desktop and phone builds do not show it.

### Pages

| Overview | Tasks |
| --- | --- |
| ![Overview](docs/screenshots/01-overview.png) | ![Tasks](docs/screenshots/02-tasks.png) |

| Messages | Notices |
| --- | --- |
| ![Messages](docs/screenshots/03-messages.png) | ![Notices](docs/screenshots/04-notices.png) |

| Timetable — day view | Timetable — week view |
| --- | --- |
| ![Timetable day view](docs/screenshots/05-timetable.png) | ![Timetable week view](docs/screenshots/06-timetable-week.png) |

| Appearance — language, themes and accent colour | Appearance — class and message colours |
| --- | --- |
| ![Appearance: language, themes and accent colour](docs/screenshots/07-appearance.png) | ![Appearance: class and message colours](docs/screenshots/08-appearance-colours.png) |

| Appearance — backgrounds | Appearance — interface options |
| --- | --- |
| ![Appearance: backgrounds](docs/screenshots/09-appearance-backgrounds.png) | ![Appearance: interface options](docs/screenshots/10-appearance-interface.png) |

| Settings | Settings — updates, offline data and about |
| --- | --- |
| ![Settings](docs/screenshots/11-settings.png) | ![Settings: updates, offline data and about](docs/screenshots/12-settings-more.png) |

| Setup screen and language picker | Canvas preview |
| --- | --- |
| ![Setup screen and language picker](docs/screenshots/13-setup.png) | ![Canvas overview](docs/screenshots/14-canvas-overview.png) |

### Canvas preview

| Tasks | Courses |
| --- | --- |
| ![Canvas tasks](docs/screenshots/15-canvas-tasks.png) | ![Canvas courses](docs/screenshots/16-canvas-courses.png) |

| Files |
| --- |
| ![Canvas files](docs/screenshots/17-canvas-files.png) |

### Colour themes

Every preset in **Appearance**, shown on the Overview page. The Advanced editor paints its own
gradient from two to five colours, and saved gradients appear as extra tiles.

| System | Light |
| --- | --- |
| ![System](docs/screenshots/themes/01-system.jpg) | ![Light](docs/screenshots/themes/02-light.jpg) |

| Dark | Blue |
| --- | --- |
| ![Dark](docs/screenshots/themes/03-dark.jpg) | ![Blue](docs/screenshots/themes/04-blue.jpg) |

| Cyan | Pink |
| --- | --- |
| ![Cyan](docs/screenshots/themes/05-cyan.jpg) | ![Pink](docs/screenshots/themes/06-pink.jpg) |

| Purple | Teal |
| --- | --- |
| ![Purple](docs/screenshots/themes/07-purple.jpg) | ![Teal](docs/screenshots/themes/08-teal.jpg) |

| Green | Violet hour |
| --- | --- |
| ![Green](docs/screenshots/themes/09-green.jpg) | ![Violet hour](docs/screenshots/themes/10-violet-hour.jpg) |

### Other languages

The same sample data in each translated interface, with every page, the Appearance cards, the
setup screen, the Canvas preview and all ten colour themes:

| Language | Screenshot guide |
| --- | --- |
| English | [English](docs/languages/en.md) |
| Simplified Chinese | [简体中文](docs/languages/zh.md) |
| Japanese | [日本語](docs/languages/ja.md) |
| Hindi | [हिन्दी](docs/languages/hi.md) |
| Korean | [한국어](docs/languages/ko.md) |
| Russian | [Русский](docs/languages/ru.md) |
| German | [Deutsch](docs/languages/de.md) |

## Features

Working today:

- ✅ Sign-in with your school's own Daymap / EdPass account in an embedded webview.
- ✅ Session kept in the operating system keychain, with tokens never exposed to the UI.
- ✅ Overview with due-soon, overdue, unread and notice counts.
- ✅ Tasks with search, filters, sort (due date, class or name), grouping (date or class) and
  full task details, with the view optionally remembered between launches.
- ✅ Assignment resources with downloads, work uploads through Daymap's own upload flow, and
  released marks, grades and similarity results.
- ✅ Day and Week timetable views with rooms, teachers and substitutes, and a week picker.
  Day view is the default, and the last view can be remembered.
- ✅ In-app update checks against GitHub releases, with download progress and the matching platform installer.
- ✅ Messages with folders, search, compose, replies and file attachments, plus previews that
  can show the full text, the subject only or compact rows.
- ✅ Contact search across staff and students, and a sent message's People list that still
  shows the recipients when Daymap only returns names.
- ✅ School notices with a reading view.
- ✅ An Appearance page with ten themes, a custom gradient editor with saved gradients, an
  accent colour, built-in backgrounds and local wallpapers, comfortable or compact spacing,
  three text sizes, colour themes for classes and messages, and reduce-motion and
  reduce-transparency options.
- ✅ Local class and teacher names, class icons and colour tags. They apply across the
  timetable, overview, tasks, class overview and messages, and are stored only on this
  computer, per Daymap account.
- ✅ A sidebar you can reorder or trim, any page as the one that opens on launch, an icon-only
  mode, and optional overdue and unread badges.
- ✅ A token-free offline cache covering the dashboard, timetable weeks, class overviews
  with attendance, lesson files, tasks, messages and class notes — each saved with the date
  it was obtained, and filled in ahead of time in the background while nothing else is
  happening, so a week or a class opens without a connection. Anything already saved in the
  current run is shown without a request; Daymap is asked again only for the reload button, a
  page that was never saved, a relaunch, or the first open of a page on a new day.
- ✅ A **Canvas LMS** account on the same setup screen, next to Daymap. Canvas asks for the
  address your university uses and an access token from Account → Settings; the token is
  checked against Canvas before it is saved. Canvas then opens in the same interface as
  Daymap, filled from Canvas: Overview, Tasks, Messages, Notices, a week Timetable and a
  Courses page with scores and files, with work handed in by uploading a file from a task.
  The two portals are kept apart — their own sign-in, their own keychain entry, their own
  folder — and their pages are never mixed together.
- ✅ Multiple saved accounts for both Daymap and Canvas, an account switcher with per-account
  Face ID/Touch ID switches, paired devices that can share the account list, and guest
  sessions that save nothing on the device.
- ✅ Interface languages: English, Simplified Chinese, Japanese, Hindi, Korean, Russian and
  German. The app starts in the system language when it is one of the seven and follows it
  until you pick a language. A globe and language dropdown sit at the top of the sign-in
  screen, and a language picker is in Appearance; the choice is kept on the device. Dates, times and numbers follow the chosen language. Interface text, the
  setup screen, Canvas, update notices and frontend error messages are translated; error
  messages returned by the Rust backend are still in English. Screenshot guides for each
  language are under [Other languages](#other-languages).
- ✅ A sample-data preview mode for looking around without an account.
- ✅ Early iPhone and Android builds of the same interface: a floating tab bar, one pane at a
  time for Tasks, Messages and Notices, a phone-shaped sign-in page, and swipe-down refresh.
  On iOS the tab bar is drawn with the system's Liquid Glass material.
- ✅ Face ID on an iPhone and Touch ID on a Mac, named after the biometric the device actually
  has, with the saved session in the platform keychain.
- ✅ **Share configuration** over the local network, or export and import it as a JSON file:
  theme, colours, local names and pictures travel; nothing from your Daymap account does.
- ✅ A phone held sideways gets the laptop layout instead of the phone one.
- ✅ One codebase that builds for macOS, Windows, Linux, iPhone and Android.

Planned for later sessions:

- ☐ Native desktop notifications for new tasks, messages and notices.
- ☐ Contact export (CSV).
- ☐ Optional menu-bar / tray behaviour.
- ☐ Richer attachment previews inside messages.
- ☐ A web version that runs in a browser without an install, and an optional self-hosted
  version that a school or user can run on their own server.

See [TODO.md](TODO.md) for the full working list, including reported bugs and
platform build targets.

## Development

Requirements:

- Node.js 20 or newer.
- Rust 1.77.2 or newer.
- The usual Tauri platform prerequisites. On Linux, install WebKitGTK 4.1, libdbus, libsecret
  and the other Tauri build dependencies for your distribution; the CI workflow lists the Ubuntu
  packages.
- macOS: Xcode command line tools.
- Windows: WebView2 runtime (installed by default on current Windows 10/11) and the MSVC
  build tools.

From this directory:

```bash
npm install
npm run tauri dev
```

For a browser-only interface preview:

```bash
npm run dev
```

The browser preview starts in sample-data mode. Native sign-in is intentionally unavailable
outside the desktop shell because it needs the embedded webview and the Rust keychain bridge.

### Build installers

```bash
npm run tauri build
```

Tauri writes platform bundles under `src-tauri/target/release/bundle/`:

- Windows: NSIS `.exe` and MSI.
- Linux: `.deb` and `.AppImage` (depending on the installed bundler tools).
- macOS: `.app` and `.dmg`.

macOS DMGs use `src-tauri/assets/dmg-background.png`, 128 px app icons and a compact
560×320 drag-to-Applications window. The release workflow explicitly keeps Tauri's
Finder layout enabled on CI so those settings are included in published installers.

Windows and Linux installers should be produced on their respective operating systems, or
through the included GitHub Actions workflow. The workflow is manual-only: dispatch **Build
desktop and mobile apps** from `main` to build every target — macOS Apple silicon and Intel,
Windows x64, ARM64 and 32-bit, Linux x86_64 and ARM64, plus an Android APK and an unsigned iOS
IPA. Leave `release_tag` empty for test artifacts, or set it to a version tag to publish the
flat installers and the phone builds to a release using the matching `CHANGELOG.md` section as
the release body. Branch and tag pushes do not trigger a build.

### Linux desktops and tiling window managers

The window can now be tiled down to 560×480. That is below the 840 px desktop breakpoint, so a
narrow tile gets the compact layout by design instead of a cut-off desktop one. If the window
comes up blank or paints black under a Wayland compositor such as Hyprland or Sway, the cause
is WebKitGTK's DMA-BUF renderer rather than Daymap; start it with

```bash
WEBKIT_DISABLE_DMABUF_RENDERER=1 daymap
```

and, if it still misbehaves, add `WEBKIT_DISABLE_COMPOSITING_MODE=1` as well. Both are
WebKitGTK switches, so they also work in the `.desktop` file's `Exec=` line.

### Phone builds

iPhone and Android come from the same `src-tauri` project. `src-tauri/gen/apple` and
`src-tauri/gen/android` are generated by Tauri and are not committed, so run the matching
`init` once per clone.

iPhone, with Xcode installed:

```bash
npx tauri ios init
cd src-tauri && CI=true npx tauri ios build --ci --no-sign \
  --config '{"bundle":{"iOS":{"developmentTeam":"<TEAM_ID>"}}}'
```

`tauri ios init` fills the generated project with Tauri's placeholder two-circle logo, and
nothing in the build replaces it, so run `bash scripts/ios-icons.sh` from the repository root
after `init` (the workflow does the same) or the IPA installs with the default icon.

That writes an unsigned `src-tauri/gen/apple/build/arm64/Daymap.ipa` without needing an Apple
account. The IPA only installs once it is signed, so add your Apple ID (or a provisioning
profile) in Xcode and build with `bundle.iOS.developmentTeam` set instead of `--no-sign`;
without one, Xcode reports `No Account for Team`.

Android, with JDK 21 and an Android SDK (platform tools, a platform, build tools and the NDK):

```bash
export JAVA_HOME=/path/to/jdk-21 ANDROID_HOME=$HOME/Library/Android/sdk \
  NDK_HOME=$ANDROID_HOME/ndk/<version>
npx tauri android init
bash scripts/android-icons.sh
npx tauri android build --apk --target aarch64
```

`scripts/android-icons.sh` runs after `init` (the workflow does the same). Besides copying the
launcher icons it adds `CHANGE_WIFI_MULTICAST_STATE` to the generated manifest so Android
delivers the pairing and configuration-sync broadcasts, and sets `targetSdk` to 36 while
compiling against API 37: Android 17 blocks local-network traffic for API 37 apps until a
runtime permission is granted, which Daymap does not ask for yet.

Tauri's environment check looks for `cmdline-tools/bin/sdkmanager`, which current
cmdline-tools only ship under `latest/bin`; point that path at the real binary with a short
wrapper script. Release APKs come out unsigned, so run `zipalign -f 4` and then
`apksigner sign --ks <keystore>` before `adb install`. A debug key is fine for testing.

The build workflow produces both phone builds too: one universal Android APK (arm64, armv7 and
x86_64 code in one file, `minSdkVersion` 24 — Android 7.0 — and `targetSdkVersion` 36 from
the generated Gradle project, signed with the v2 and v3 APK signature schemes, which Android
7.0 already reads) and an
unsigned iOS IPA with a 15.0 deployment target. They are uploaded as workflow artifacts on
every run and attached to the release when `release_tag` is set. Without the
`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` and
`ANDROID_KEY_PASSWORD` secrets the APK is signed with a throwaway key, which is fine for
testing but not for distribution.

The phone interface has not been run on hardware yet; **Verification status** below records
what has and has not been checked.

### Update checks

The desktop app asks the public GitHub Releases API for the latest published release at startup
and when you choose **Check for updates** in Settings. If the tag is newer than the running
version, the app offers the matching installer for the current platform. It also asks the Rust
side for the computer's architecture, so a release carrying several installers offers the one
built for that machine.

The update banner is governed by an **Update alerts** switch in Settings → Updates, which is off
by default. With it on, a release is announced once and nothing appears again until a newer
version is published; the announced version is remembered for each Daymap account. With it off,
an update is only mentioned when you press **Check for updates**.

Daymap downloads the installer into your Downloads folder and shows byte/percentage progress in
the update banner and Settings. It checks the file against GitHub's SHA-256 asset digest when one
is provided. When the download finishes, Daymap opens the installer with the operating system and
quits so the installer can replace it.

On macOS this opens the DMG. If macOS asks whether Daymap can access your Downloads folder,
choose Allow. Drag Daymap into Applications, replace the old copy, then reopen it. On Windows and
Linux, follow the installer or package prompts, then reopen Daymap. If no matching installer is
available, Daymap opens the GitHub release page instead.

On an iPhone or an Android phone there is no installer to run, so the app only asks whether to
open the release page and does so in the browser if you agree. Updating a phone build means
installing the new build yourself. The link is opened through Tauri's opener plugin, which hands
the URL to the system browser; the `open` crate spawns a desktop command and fails on a phone.

This flow relies on GitHub's HTTPS and release account security. It does not verify an app-level
update signature, so only run releases published from this repository. GitHub's unauthenticated
API allows 60 requests per hour per IP; normal use is one request per launch or manual check.

To publish an update, bump the version in `package.json`, `src-tauri/Cargo.toml` and
`src-tauri/tauri.conf.json`, move the relevant `CHANGELOG.md` entries under the new version,
then commit and push `main`. Run **Build desktop and mobile apps** from `main` with `release_tag` set to the
matching version tag.The workflow publishes the installers and creates the release the app will
offer.

### Sign-in and security

- The password is entered only on the school's Daymap/EdPass page in the embedded webview.
- Access and refresh tokens stay in Rust. The React layer only receives profile/dashboard data.
- The session is stored as one JSON value in the operating system keychain.
- On macOS and iOS, reopening a saved session asks for the device's biometric when one is
  enrolled — Touch ID on a Mac, Face ID on an iPhone — with the device passcode or login
  password as the system fallback. The switch in Settings is named after that biometric and
  turns this off; it is on by default. Without biometrics, the normal keychain prompt is used.
  This is an app-level unlock; the keychain still protects the saved tokens.
- On iOS the session is stored in the iOS keychain. Android has no keychain `keyring` can
  use, so an Android build keeps the session in a file inside the app's own private data
  folder (mode 0600). It survives a restart and is removed when you sign out, but it is not
  protected the way a keychain entry is: anything that can read that app's private data can
  read it.
- A Canvas token is only attached to requests for the Canvas address entered during setup. A
  course file that Canvas serves from a pre-signed storage link is downloaded without it, and
  downloads are capped at 200 MB.
- A Canvas access token is stored in its own keychain entry, separate from the Daymap session,
  so connecting or removing one never touches the other. It is only sent to the Canvas address
  entered during setup, and an address that isn't HTTPS is refused. On Android, where there is
  no keychain backend, it falls back to a file in the app's private data folder like the Daymap
  session does.
- **Share configuration** talks only to the other device on the same network; nothing is sent
  to Daymap or to any server. macOS and iOS ask for local-network permission the first time,
  and macOS 15 and later list the app under System Settings → Privacy & Security → Local
  Network. The Android build targets API 36 so local-network broadcasts use the normal
  Internet permission, and its manifest asks for `CHANGE_WIFI_MULTICAST_STATE` so the Wi-Fi
  stack delivers them. Raising it to API 37 later needs an `ACCESS_LOCAL_NETWORK` runtime
  permission request first.
- Settings → **Clear keychain and cache** signs out, removes the saved session from
  the operating system keychain, and deletes all offline data. Your Daymap account is not
  changed.
- The app does not log tokens. Keychain failures are reported locally without printing the
  session contents.
- HTTPS validation uses the operating system's certificate store, including school-installed
  private CAs installed by some schools. A Windows or Linux machine must trust that CA too.
  On iPhone and Android the app uses the bundled Mozilla root store instead, because the
  system store cannot be read from there, so a school with a private CA needs its certificate
  in the bundle for a phone build.
- Linux requires a working Secret Service provider (GNOME Keyring, KWallet with the Secret
  Service bridge, or equivalent). Without one, the app can still run for the current session but
  it cannot persist sign-in across restarts.

The OIDC callback is detected by the native webview's navigation handler. Third-party SSO
providers that open a separate popup window may require additional handling; this needs testing
against each school's identity provider.

### Architecture

```text
src/                 React UI
  App.tsx            session lifecycle and auth events
  components/        login, shell, overview, tasks, messages, notices, timetable, appearance
  appearance.ts      theme presets, custom gradients and background definitions
  localProfile.ts    per-account names, icons, colours and interface preferences
  profilePhoto.ts    local avatar and wallpaper resizing
  messageRecipients.ts  recipients parsed from Daymap's sent-to text
  dates.ts           Daymap date parsing and display helpers
  i18n.ts            interface language store, translation lookup and locale formatting
  locales/           interface text in English, Chinese, Japanese, Hindi, Korean, Russian, German
  demo.ts            sample dashboard
  updater.ts         GitHub release checks, download progress and installer hand-off
  configShare.ts     configuration document, local-network and file sharing
  useNarrowScreen.ts the phone breakpoint, shared with the CSS
  nativeTabBar.ts    feeds the iOS Liquid Glass tab bar its sections, accent and badges

src-tauri/src/
  auth.rs            discovery, PKCE, auth window, token refresh, keychain
  api.rs             authenticated Daymap requests and dashboard normalization
  assignments.rs     task detail, resources, downloads and work uploads
  messages.rs        message folders, threads, contacts, replies, compose and attachments
  updates.rs         update download, progress events, installer launch and app quit
  cache.rs           account-scoped offline cache: dashboard, weeks, classes, files, mail
  prefetch.rs        background filling of nearby weeks and class overviews while idle
  touch_id.rs        LocalAuthentication unlock (Touch ID on macOS, Face ID on iOS)
  share.rs           configuration sharing over UDP/TCP on the local network and to a file
  models.rs          bridge models shared with the frontend
```

The API calls are made by Rust rather than the browser, so the webview never handles bearer
tokens and the Daymap endpoints do not need browser CORS support.

### Verification status

Verified locally on macOS:

- `npm run build` (TypeScript and Vite production build).
- `cargo check` for the Rust backend.
- macOS Keychain round-trip through `keyring` (write, read and delete).
- Discovery against a school's Daymap host succeeds using the operating system trust store.
- `npx tauri build --debug --no-bundle`.
- `npx tauri build --debug` produced a macOS app bundle and DMG on the local machine.
- Styled macOS DMG build with a 560×320 Finder window, 128 px icons, arrow background and
  app/Applications positions applied under `CI=true`.
- Browser sample mode: overview, tasks, messages, notices, timetable, appearance and settings
  rendered without console errors or horizontal overflow, and all ten themes plus the custom
  gradient editor were checked; compose and message-detail states were also checked.
- Interface languages: switching between all seven languages in the browser preview updated the
  sidebar, page headings, dates, times and numbers and kept the choice after a reload. All seven
  languages were checked on every page, the Appearance cards, the Canvas preview and the setup
  screen, which is reachable in the browser preview with **Exit preview**.
- The README and language-page screenshots were captured from the browser preview in its
  sample-data mode at 1440×900, with one fixed random seed so every language and theme shows
  the same invented names, classes, tasks and messages. They cover every page, the setup
  screen, Canvas, Appearance and every preset theme in all seven languages. The setup screen
  shows the browser-preview sign-in notice, which the desktop and phone builds do not show.
- Update checks against the live GitHub release, an up-to-date state, and a mocked newer release
  with the matching platform download label and installer URL.
- Native macOS update download/progress, digest-complete hand-off, DMG mount and quit, using a
  local test build that reported an older version so v0.1.2 appeared as an update.
- Real sign-in: dashboard, tasks, timetable, notices and messages load against a live account.
- Appearance on a live account, including the teacher and message-sender lists in **Message
  names and colours**, and the message People dialog with recipients Daymap returns by name.
- The unsigned iOS IPA and the Android arm64 APK build from this tree; the binary contains the
  biometric, sharing and update commands and the iOS `Info.plist` keys, and the packaged
  macOS app contains the sharing commands and `NSLocalNetworkUsageDescription`.

Not verified here:

- The Daymap profile picture. Daymap has no documented picture route, so the app checks the
  account record for a link and then a handful of likely mobile API routes; whether a school
  answers any of them is unknown until a live account tries it. The switch, the local-picture
  override and the cached copy are independent of that route and work either way.
- Message attachments end to end: the upload uses Daymap's SAS flow, but the exact purpose name
  and attachment field are inferred and need a live send to confirm.
- A complete assignment upload from start to finish (the fix for the task detail response has
  been built, but sending student work needs a file you are happy to submit).
- Windows and Linux compilation and installers. Build those through the included workflow or on
  native machines.
- Linux Secret Service availability at runtime.
- Anything on a phone: Face ID, the local-network permission prompt and a broadcast between
  two devices, the update prompt, the Liquid Glass tab bar and the landscape layout.
- Android beyond *it installs and opens*: a Samsung test still did not behave correctly, so
  the session store and the Wi-Fi multicast lock described above were built without a device
  to confirm them. Sign-in, remembering the session, and pairing or syncing with another
  device remain unverified on Android, as does the launcher icon, the tab bar and the phone
  layout.
- An end-to-end upgrade through the in-app updater on the current release series. The native
  download, progress, DMG mount and quit flow was exercised with a local test build against
  v0.1.2; later upgrades have not been re-run here.

### Privacy gate

Commits and pushes are scanned for credentials, personal details and the names and codes listed in
`scripts/sensitive-terms.local`:

```bash
scripts/install-hooks.sh                            # once per clone
python3 scripts/sensitive_gate.py --staged          # what pre-commit runs
python3 scripts/sensitive_gate.py --all-history     # what pre-push and CI run
```

The term list is gitignored, so the identities it protects never enter the repository.The `Sensitive data gate` workflow repeats the scan on every push to `main`, including bypassed hooks.
