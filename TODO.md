# Daymap Client — TODO

Working list of reported bugs, platform work and planned features. When an item is
finished, add it to `CHANGELOG.md` under `[Unreleased]` and tick it off here.

## Reported bugs

- [x] **Wrapped message and notice text doesn't show where it continues.** When a long
  message or notice wraps onto a new line, add the `-` continuation marker in the same way
  normal text wrapping does, so the text visibly continues instead of looking cut off.
- [x] **Future lessons show "Late".** Every lesson that hasn't happened yet shows the
  "Late" attendance pill. Future lessons should show no attendance status; only display a
  status that Daymap actually reports.
- [x] **HTML entities appear literally in messages.** Bodies render entities such as
  `&#39;` instead of the character they represent. Decode entities when showing message
  and notice text.
- [x] **Message subjects and previews are cut off mid-word.** Long subjects end part-way
  through a word, hiding the rest of the subject. Show the full subject, or truncate
  cleanly while keeping the full text available (for example in a tooltip).
- [ ] **Typing zooms the interface on an iPhone.** Focusing a field zoomed the page in and
  left the UI at the wrong scale; a two-finger pinch briefly zoomed out before snapping back.
  The viewport is scale-locked (`maximum-scale=1, user-scalable=no`) and the Swift tab-bar
  plugin pins the webview's zoom limits to 1.0. Tick this off once an iPhone build has been
  typed into.
- [ ] **Linux tiling window managers.** Investigate reports that Arch with Hyprland (and
  similar tiling compositors) can break the app's UI and layout. Check window sizing,
  scale factors and WebKitGTK rendering. Safeguards added 2026-11-30: the minimum window is
  560×480 so a tile can be narrow, and the README lists the WebKitGTK switches to try for a
  blank or black window. Still untested on a tiling compositor.

## Builds and platform support

- [x] Add **Intel macOS** (`x86_64-apple-darwin`) to the release matrix alongside Apple
  silicon.
- [x] Add **ARM64 Windows** (`aarch64-pc-windows-msvc`).
- [x] Add **32-bit Windows** (`i686-pc-windows-msvc`).
- [x] Add **ARM64 Linux** (`aarch64-unknown-linux-gnu`) alongside the existing x86_64
  Linux builds.
- [x] Update the build workflow, installer naming, README download table and update
  download labels for the expanded matrix.

## Phone and mobile (2026-11-28)

- [x] **Updates on an iPhone.** The app never installs an update on a phone. When a
  newer release exists, ask whether to open the download page and, if the answer is yes,
  take the user there. Do not explain how to sideload — anyone running the phone build
  already does that. Confirmed working on an iPhone, 2026-11-30.
- [ ] **Android APK.** Build a test APK so the Android side can be tried before the
  mobile release; iOS is the only mobile target that has been exercised so far.
- [x] **Face ID instead of Touch ID on an iPhone.** The unlock switch says "Require
  Touch ID" on a phone, where the device offers Face ID. Name the biometric the device
  actually has, prompt with it, and keep the saved session in the iOS keychain. Confirmed
  working, 2026-11-30.
- [x] **Share configuration between devices.** From one device, **Send config** scans the
  local network; on the other, **Receive config** picks it up and asks before applying.
  The theme, colours, class and teacher names, display name and picture travel; nothing
  from Daymap itself does. Works between phones and laptops alike. Confirmed between a Mac
  and an iPhone, 2026-11-30.
- [ ] **Export and import configuration as a file.** The same payload as a `.json` file,
  for devices that aren't on the same network.
- [ ] **Landscape phone uses the laptop layout.** A phone on its side has a
  laptop-shaped screen, so it should get the sidebar and two-pane layout rather than the
  phone arrangement.

All six are implemented and build (`npm run build`, `cargo check`, the iOS IPA and the
Android APK), and they are written up under `[Unreleased]` in `CHANGELOG.md`, with the phone
build steps and the new features in `README.md`. Confirmed on an iPhone by the user on
2026-11-30: the update prompt, Face ID and configuration sharing (so the local-network
prompt is answered). Still untested: export/import as a file, the landscape layout, and
Android on a device.

## Pairing and syncing

- [x] **A password on pairing.** The shipped pairing uses six digits shown on one device and
  typed on the other, matched by hash so only the two that agree are linked. Confirmed
  working between a Mac and an iPhone, 2026-11-30.
- [x] **Keep paired devices in sync automatically.** Shipped in 0.2.2: a paired device
  announces its newest configuration and the other applies it, with the older revision losing
  when both changed the same setting. Confirmed by the user, 2026-11-30 — colours, names,
  profiles and configuration all arrive. The transport still needs both devices on the same
  network; that part is unsolved by design.

## Accounts and guest access

- [x] **Switch between saved accounts.** Add an account switcher so more than one Daymap
  account and more than one Canvas account can stay signed in at the same time, with one
  active account per portal. Canvas and Daymap already have separate storage, so both can be
  connected together; the switcher should let the user change which one is on screen without
  signing out. Each saved account needs its own keychain entry, offline cache, local profile
  and pairing/configuration identity so switching never mixes data between accounts, and
  signing out should remove only the chosen account.
- [x] **Multiple accounts of each portal.** Allow a second school's Daymap account or a
  second university's Canvas account to be added from Settings, with clear names and
  pictures in the switcher. Keep Canvas tokens and Daymap sessions in separate keychain
  entries per account (not one shared entry), keep caches and cosmetics account-scoped, and
  show which account a page, update check or cache belongs to. Existing single-account data
  needs a migration into the first saved   account on upgrade.
- [x] **Guest mode.** For a friend signing in on someone else's laptop: the account works
  for the whole session but nothing is written to the keychain, offline cache, local profile
  or configuration sharing. A guest is signed out when the app closes or when they choose
  **Sign out**, and any in-memory data is cleared at that point. Remembered accounts must be
  untouched, and the guest session must never replace or merge with them. Offer it as a
  clearly marked option on the setup screen, with a visible guest marker while active.

## Ideas for later releases

- [x] **More interface languages.** Translate the interface into Chinese, Japanese, Hindi,
  Korean, Russian and German. Add a language picker in Appearance and on the setup screen,
  remember the choice per device, and format dates and numbers for each language. Start with
  the React pages, then include update notices and error messages so each language feels
  complete. Built 2026-12-26: all React pages, the setup screen, Settings/Appearance, Canvas,
  date and time labels, number formatting, update notices and frontend error/status messages
  are translated, and the language is remembered on the device. Added 2026-12-27: the app
  starts in the system language until a language is picked, and the sign-in screen shows a
  globe with a language dropdown at the top. Still in English: error
  messages returned by the Rust backend.
- [ ] **A browser (web) version, hosted or self-hosted (idea).** Run the same interface in a
  browser so a school laptop or Chromebook needs no install. There are two possible forms: a
  public hosted site, and an optional self-hosted copy that a school or user runs on their own
  server, computer or small container. A self-hosted copy could reuse the Rust backend as a
  small HTTP server, which keeps tokens out of the browser, avoids CORS and leaves account
  data under that host's control. The hosted site has more limits: the Rust side goes away,
  so requests from the browser depend on Daymap's and Canvas's CORS headers, and the session
  needs a browser store (in memory, or an opt-in encrypted IndexedDB store). The `daymap://`
  sign-in deep link becomes a callback page, the offline cache moves to IndexedDB, downloads
  use the browser's own flow, and configuration sharing over UDP and the native Liquid Glass
  tab bar have no direct equivalent. A read-only dashboard and timetable is the realistic
  first step; messages and uploads need a small server proxy or the self-hosted backend.
  Check CORS and Canvas token access before building anything, since those findings decide
  whether a version without a backend is possible.
- [ ] **An Apple Watch companion (later release).** Tauri cannot build for watchOS — there is no
  WKWebView on the watch and the Rust core does not run there — so this would be a separate
  native SwiftUI target added to the Xcode project `tauri ios init` generates. Keep it to two
  screens: the next class (subject, room, time) and counts of overdue work and unread messages,
  plus an optional complication for the watch face. The watch never holds Daymap credentials:
  the phone builds a small JSON snapshot (a new Rust command reading the offline cache that
  already exists) and hands it over with WatchConnectivity, and the watch only renders it.
  Complications and background refresh add real work on top. Because the target lives in the
  gitignored `src-tauri/gen/apple` project, its source has to be committed and re-added by a
  build step, and installing a watch extension through Sideloadly is not a documented path —
  expect Xcode with your own team, under the same seven-day free-account signing as the phone
  app.

## Features

- [x] **Class notes and class overview.** Make classes clickable to open a class overview,
  including class notes.
- [x] **Assignment results.** Show released results and marks for completed assignments,
  alongside the plagiarism check's similarity percentage and a link to the full report.
- [x] **Download timetable assignment files in the client.** Clicking an assignment file in
  the timetable currently opens an external browser and can require an EdPass login. Download
  it through Daymap instead, with a progress bar. When it finishes, show a popup with options
  to open the downloaded file or its folder, plus a close button.
- [x] **File type badges.** Every file row in Tasks, the timetable, a class page and the
  attachment chips in Messages shows a coloured badge with its extension, with per-type colours
  and a live preview in Appearance. A name with no extension has the file's own opening bytes
  read once to find one.
- [x] Per-sender colour customisation for messages, so messages from specific people can
  be colour-tagged.
- [x] Colour customisation for assignments.
- [x] A custom local display name in Settings that overrides the name Daymap returns.
- [x] Show the account's Daymap profile image in place of the initials, with a Settings toggle
  to enable or disable it. When disabled, use initials and do not fetch or cache the image.
  Built 2026-11-30; the route was then confirmed from a signed-in Daymap Mobile session and is
  what the app asks (`student/Photo?studentId=`, bearer token plus DaymapClientId header).
  Confirmed working in the macOS build, 2026-11-30.
- [x] Locally stored custom profiles in the client.
- [x] Overdue-work management: mute overdue notifications for a specific class
  (including classes the user is no longer in) and mark assignments as not
  overdue, so false positives such as written Maths and English work can be
  corrected locally.

## Canvas (2026-12-01)

- [x] **A Canvas account on the setup screen.** First setup offers Daymap or Canvas; Canvas
  takes the university's Canvas address plus an access token, verifies the token, and lists the
  account's courses. The token lives in its own keychain entry and the account in its own
  `canvas` folder, so Daymap's session, cache and settings are untouched.
- [x] **Canvas coursework.** Canvas opens in the Daymap interface with Overview, Tasks,
  Messages, Notices, Courses and Files, assignment briefs, submission state and released
  marks, course files, hand-ins by file upload, typed text or a link, and uploading into the
  account's own Canvas files. Nothing from Canvas is merged into the Daymap pages, by choice.
- [x] **A Timetable only when there is one.** Canvas has no timetable, only a calendar, so the
  page and its nav row are hidden until the account has dated events.
- [ ] **A combined view.** Show Daymap and Canvas tasks on one page, for anyone who has both.
  Deliberately not started: the portals stay separate until the Canvas screens have been used
  against a real account. That has now happened (2026-12-05: Overview, Tasks and a brief,
  Messages, Courses and Files read from a live account), so this is unblocked when it is wanted.
- [ ] **Canvas sign-in without a token.** Some universities disable student access tokens
  (Account → Settings hides **New Access Token**). For those, sign in through Canvas in the
  app's own window and keep that session, the way the Daymap sign-in already works.
- [ ] **A guided Canvas sign-in and token setup (desktop first).** Keep manual token entry,
  but offer a guided flow for users who do not know where the token is. Open the university's
  Canvas site in an in-app browser window, built like the Daymap sign-in window, so the user
  can sign in there. After login, automatically send them to
  `https://<canvas-address>/profile/settings`, the page where **New Access Token** lives.
  Overlay a short step-by-step guide that dims the page, highlights the right control
  (Account → Settings → New Access Token → Generate Token), and explains each click, only on
  the university's own Canvas host and never on a login or SSO page. If the page can be read,
  offer a **Use this token** button that fills the token field (otherwise the user copies it
  back by hand). Fall back to manual paste when the overlay cannot run, when a university
  hides the token buttons (point to the "sign-in without a token" item), or when Google or
  Microsoft SSO blocks embedded sign-in (open the system browser and guide the user back).
  Phones cannot open a second app window, so the guide and token capture would need a
  follow-up on mobile.
- [ ] **A name for both portals.** The app, repository and docs are named after Daymap while it
  can now hold a Canvas account too. Renaming is deliberately separate work: the display name
  and repository are easy, but the bundle identifier decides the keychain entry, the data
  folder, pairing and the update history, so changing it needs a migration rather than a rename.
