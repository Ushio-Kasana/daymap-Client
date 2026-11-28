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
- [ ] **Linux tiling window managers.** Investigate reports that Arch with Hyprland (and
  similar tiling compositors) can break the app's UI and layout. Check window sizing,
  scale factors and WebKitGTK rendering.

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

- [ ] **Updates on an iPhone.** The app never installs an update on a phone. When a
  newer release exists, ask whether to open the download page and, if the answer is yes,
  take the user there. Do not explain how to sideload — anyone running the phone build
  already does that.
- [ ] **Android APK.** Build a test APK so the Android side can be tried before the
  mobile release; iOS is the only mobile target that has been exercised so far.
- [ ] **Face ID instead of Touch ID on an iPhone.** The unlock switch says "Require
  Touch ID" on a phone, where the device offers Face ID. Name the biometric the device
  actually has, prompt with it, and keep the saved session in the iOS keychain.
- [ ] **Share configuration between devices.** From one device, **Send config** scans the
  local network; on the other, **Receive config** picks it up and asks before applying.
  The theme, colours, class and teacher names, display name and picture travel; nothing
  from Daymap itself does. Works between phones and laptops alike.
- [ ] **Export and import configuration as a file.** The same payload as a `.json` file,
  for devices that aren't on the same network.
- [ ] **Landscape phone uses the laptop layout.** A phone on its side has a
  laptop-shaped screen, so it should get the sidebar and two-pane layout rather than the
  phone arrangement.

All six are implemented and build (`npm run build`, `cargo check`, the iOS IPA and the
Android APK), and they are written up under `[Unreleased]` in `CHANGELOG.md`, with the phone
build steps and the new features in `README.md`. A current macOS build was made on
2026-11-28 for trying configuration sharing between the laptop and a phone. None has been
tried on a device yet: Face ID, the local-network prompt, an update prompt, and rotating a
phone are still unverified. Tick them off once the phone build is used for real.

## Features

- [x] **Class notes and class overview.** Make classes clickable to open a class overview,
  including class notes.
- [x] **Assignment results.** Show released results and marks for completed assignments,
  alongside the plagiarism check's similarity percentage and a link to the full report.
- [x] **Download timetable assignment files in the client.** Clicking an assignment file in
  the timetable currently opens an external browser and can require an EdPass login. Download
  it through Daymap instead, with a progress bar. When it finishes, show a popup with options
  to open the downloaded file or its folder, plus a close button.
- [ ] Per-sender colour customisation for messages, so messages from specific people can
  be colour-tagged.
- [ ] Colour customisation for assignments.
- [ ] A custom local display name in Settings that overrides the name Daymap returns.
- [ ] Show the account's Daymap profile image in place of the initials, with a Settings toggle
  to enable or disable it. When disabled, use initials and do not fetch or cache the image.
- [ ] Locally stored custom profiles in the client.
- [x] Overdue-work management: mute overdue notifications for a specific class
  (including classes the user is no longer in) and mark assignments as not
  overdue, so false positives such as written Maths and English work can be
  corrected locally.
