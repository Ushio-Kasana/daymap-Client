# Changelog

All notable changes to Daymap Client are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and releases use
[Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed

- The README and the download and install guides now have a language row at the top that links
  to the README in each of the seven languages.
- The six language pages in `docs/languages/` are now full translations of the README, with the
  screenshots in that language, instead of short screenshot guides. The root `README.md` is the
  English page, so `docs/languages/en.md` is removed.

## [0.3.0] - 2026-12-27

### Added

- **Seven interface languages.** The interface can now be shown in English, Simplified Chinese,
  Japanese, Hindi, Korean, Russian or German. The app starts in the system language when it is
  one of the seven and keeps following it until you choose a language yourself. A globe with a
  language dropdown sits at the top of the sign-in screen, and the language picker is in
  Appearance; the choice is kept on the device for both portals. All React
  pages are translated — Daymap, Canvas, the setup screen, Appearance, Settings, the profile
  switcher, error/status messages and update labels — and dates, times and numbers use the
  chosen language's formats. Text that comes from Daymap, Canvas or the Rust backend stays as
  returned.
- **Screenshot guides in every language.** `docs/languages/` has a page for each interface
  language showing the same invented sample data from the browser preview: Overview, Tasks,
  Messages, Notices, Timetable (day and week), Settings, the setup screen, the Canvas preview,
  the Appearance cards and all ten colour themes. The README screenshots and colour-theme
  gallery were recaptured with the same data, and now include the setup screen, Canvas, and the
  Appearance backgrounds, interface and colour settings.

## [0.2.4] - 2026-12-25

### Added

- **Paired devices share their account list.** Linking two devices now exchanges the saved Daymap and
  Canvas accounts, and Settings → Paired devices has a **Sync accounts** button for when you want
  to swap the lists straight away. Signing in on either device offers that account on the other
  device too. When both devices have the same account, the newest login supplies its name and
  school or Canvas address. An account that came from the other device shows as **Sign in needed**
  in Switch profile and Settings → Accounts; choosing **Sign in** opens the normal setup screen
  with the school code or Canvas address already filled in. **Sync accounts** also clears earlier
  removals on both devices, so an account removed on one device comes back as **Sign in needed**
  when the other device still has it. Only the account list moves: sign-in tokens, passwords,
  guest sessions and Daymap data never leave the device.
- **Canvas works offline, and small Canvas files can be kept offline too.** Canvas now saves
  its dashboard, message threads, course file lists and personal file lists on the device, so
  the portal opens with the last saved data when there is no connection and fills in fresh data
  once Canvas answers. Canvas assignment, course and personal files up to 2 MB are downloaded
  in the background and cached, so a Download tap writes the saved copy without asking Canvas
  again. Settings → Caching has a **Cache files under 2 MB** switch, and Settings → Offline
  data shows **Storage used** with the total size and number of cached files. Clearing offline
  data clears the Canvas cache and saved files with Daymap's cache. A guest Canvas session
  never writes this cache.
- **Replace a rejected Canvas token without signing out.** When Canvas rejects the saved
  access token, the error now has an **Update token** button, and the Canvas account box always
  offers **Update Canvas token**. The token screen is pre-filled with the account's Canvas
  address and has an **Open your Canvas site to create a token** button plus short steps for
  Account → Settings → **New Access Token**. The same button and steps appear on the first
  Canvas sign-in screen, so creating a token is easier on an iPhone too.
- **Multiple saved accounts and guest sessions.** Both portals can now keep several accounts
  signed in at once, each with its own keychain entry (a private app file on Android), offline
  cache and local profile, so switching never mixes data between accounts. Settings has an
  **Accounts** card showing the saved Daymap and Canvas accounts with Switch, Sign out/Remove and
  per-account Face ID/Touch ID switches; **Add a Daymap account** and **Add a Canvas account**
  open the setup form without signing out the accounts already saved. Signing out removes only
  the chosen account, and an older single-account install is moved into the first saved account
  on upgrade. The setup screen also offers **Continue as guest** / **Connect as guest**: a guest
  session works for the whole run but writes nothing — no keychain session, account record,
  offline cache, local profile or configuration sharing — and ends when the app closes or the
  guest signs out.
- **Canvas has the full Settings page.** Canvas now shows the same Caching, Updates, Paired
  devices, Send/Receive/Export/Import configuration and Unlock cards as Daymap, sharing the
  device-wide cache switches, update checks and pairing with it. **Preview with sample data**
  and **Open Canvas in browser** were removed from Canvas Settings and the Canvas account box.
- **Face ID for Canvas.** Saved Canvas accounts ask for the device biometric when restored or
  switched, and each saved account on either portal has its own Face ID/Touch ID switch in the
  Unlock card and the Accounts card.
- **Pairing carries both portals.** The synced configuration now also includes Canvas's own
  appearance (and its separate/shared switch), so pairing two devices copies both the Daymap
  and Canvas profiles; sending, exporting and importing a configuration do the same.
- **Appearance settings in Canvas, shared with Daymap by default.** Canvas now has its own
  **Appearance** and **Settings** pages in the sidebar, using the same theme, colour, background,
  font, interface-size, overview-card, course/class, sender and file-type controls as Daymap.
  Theme and colours are shared across both portals by default, so changing one changes the other.
  The **Separate Canvas appearance** switch at the top of Canvas Appearance gives Canvas its own
  copy, starting from the current shared look; turn it off again to share one appearance across
  both portals. The shared look is kept on the device, so Canvas keeps Daymap's appearance even
  when only Canvas is signed in on the phone; Canvas preview uses its own in-memory appearance.
- **A Canvas account beside Daymap.** The setup screen now starts with a choice: connect a
  school's Daymap as before, or a university's Canvas LMS. Canvas asks for the address it uses
  in a browser and an access token from Account → Settings → **New Access Token**, checks the
  token against Canvas before saving anything, and then lists the account's active courses.
  Canvas is documented and public, so no reverse engineering is involved: the app asks
  `/api/v1/users/self` and `/api/v1/courses` with the token in a bearer header, follows the
  `Link` header for further pages, and reports a rejected token, a blocked one and rate
  limiting separately.

  The two portals are deliberately kept apart. Canvas has its own keychain entry and a `canvas`
  folder of its own in the app's data directory, so connecting it, signing out of it or clearing
  a Daymap cache never touches the other; a Daymap sign-out does not remove it.
- **Canvas opens in the same interface as Daymap.** Once a Canvas account is connected, the app
  shows the same sidebar, top bar and pages it uses for Daymap, filled from Canvas: **Overview**
  with due-soon, overdue, unread and notices counts, the next five tasks, today's calendar and
  the newest conversations; **Tasks** with Upcoming/Overdue/Completed/All, due dates, points,
  the assignment brief and a Submitted/Late/Missing/Graded chip, and the released mark when
  there is one;   **Messages** with the Canvas inbox, full threads and a reply box; **Notices**
  with course announcements; a week **Timetable** of Canvas calendar events with the
  assignments due in that week; **Courses** with each course's released score, its assignments
  and its files; and **Files** for the account's own Canvas files. The pages use Daymap's own
  list rows, panels and layout, so the two portals look the same. Canvas has no timetable of
  its own — only a calendar of events and due dates — so the Timetable page is only offered
  when the account has dated events, which an online-only course often does not. The dashboard
  arrives in one load: courses with
  `include[]=total_scores`, assignments with `include[]=submission` so each task already knows
  how it was handed in, announcements, conversations and calendar events for the next eight
  weeks.
- **Handing work in from Canvas.** A task whose assignment accepts a file upload has an
  **Upload work** button: pick a file, and the app follows Canvas's three-step upload (create
  the file, post the bytes to the signed upload address, confirm the redirect) and then submits
  the assignment with the new file id. Assignments that ask for typed text or a link get a box
  for each instead, and the submission is made the same way. Course files download in the app
  through the save dialog. Downloads are capped at 200 MB and the token is only attached to
  the school's own address, never to a pre-signed storage link.
- **Uploading to Canvas itself.** The **Files** page lists the account's own Canvas files and
  uploads a chosen file into them with the same three-step handshake, so a document that is not
  part of an assignment still has somewhere to go from the app.
- **Canvas is read course by course.** A course the school restricts is skipped and the
  sidebar says some courses couldn't be read, instead of the whole page failing; assignments
  are requested for at most fifteen courses per load so a very long enrolment list cannot turn
  a refresh into dozens of calls.
- **A phone way to manage the Canvas account.** On a phone the Canvas tab bar now ends with an
  Account tab that opens Refresh, Preview, Open in browser, Switch to Daymap and Sign out.
  Daymap's Settings page has a **Switch to Canvas** button too, so the portal switch is no longer
  hidden with the desktop sidebar footer. Switching to Canvas on an iPhone hides Daymap's native
  tab bar, so Canvas's own CSS tab bar is the one shown.
- **A preview of the Canvas portal.** The Canvas setup screen now has a **Preview Canvas with
  sample data** button beside the token fields. It opens the whole portal — Overview, Tasks
  with their briefs and hand-in boxes, Messages and full threads, Notices, the calendar
  timetable, Courses and Files — on invented courses, assignments, conversations and files, so
  the pages can be looked at and worked on without an account or a token. Preview mode never
  reads or writes the keychain, never contacts Canvas, and says so in the sidebar and the top
  bar; a reply, a hand-in or an upload only changes the screen. A connected account can also
  step in and out of it from the sparkles button in the top bar, without signing out or losing
  its token; leaving it returns to the account's own data, or to setup when there is none.

### Changed

- **Guest sessions never show the saved account's personal setup.** Continue as guest and
  Connect as guest now start from default names, colours and appearance instead of the saved
  account's custom display name, class names, teacher names, colours, theme, background or
  custom photo. The saved profile, shared appearance, school photo and overdue rules are not
  read or written in a guest session, and a guest never paints the saved account's details
  while the session is still loading.
- **Settings says which platform the app is running on.** The About card now reads **Daymap for
  iPhone**, **Daymap for Android**, **Daymap for macOS**, **Daymap for Windows** or **Daymap for
  Linux** instead of always saying "Daymap for Desktop" on a phone.
- **The app opens in the last mode you used.** Daymap and Canvas both remember which portal
  was on screen when the app closed, so a phone or computer that was in Canvas opens in Canvas
  next time instead of always starting in Daymap. If that portal is no longer signed in, the app
  falls back to the other one.
- **A profile swap button and sheet.** The top bar on a computer and the avatar at the top of
  Overview on a phone now open a **Switch profile** sheet. It lists every saved Daymap and
  Canvas account, marks the open one, switches to another account with one tap, opens the other
  portal when both are connected, and has **Add account** buttons. You no longer need to go to
  Settings to change account.
- **A course filter with completion progress on Canvas Tasks.** The Tasks page now has a
  course dropdown at the top. Each choice shows the share of that course's assignments that
  are submitted or graded, with a progress bar and a "3 of 6 handed in" line under it.
  Choosing a course shows only that course's assignments. An open assignment now has two file
  areas after its description: **Your work** lists the files you uploaded for that
  assignment, and **Assignment files** lists files the teacher attached to the task or linked
  in its brief (including the file links Canvas puts in assignment descriptions), each with a
  Download button. A linked file whose label has no extension, such as "Guide", takes its
  real name and extension from Canvas's file record or from the download response, so it is
  listed and saved correctly.
- **Canvas's due lists read in order, and a preview no longer asks for a file.** Sample
  coursework now arrives in due-date order the way a real Canvas account's does, so the
  preview's Overview, Tasks and Timetable stop reading as a jumbled list. A timetable's *Due
  this week* lists only work still owed — a handed-in or marked assignment is no longer
  listed as if it were outstanding — and an announcement's avatar takes its initials from the
  person who posted it rather than from the course. In preview, **Upload work** answers on the
  screen instead of opening the file picker over the computer's own files.
- **Canvas pages line up with Daymap's.** The Canvas task and course pages had their own
  unpadded detail panes: text ran to the window edge and the buttons stretched the full width.
  They now use Daymap's detail spacing, badge pills, status banner and label/value panel, so a
  task looks the same in either portal. The Canvas timetable is Daymap's day strip and lesson
  rows rather than a seven-column grid, Overview uses the compact task, lesson and message rows
  Daymap uses, and the Files list shows a readable kind ("PDF", "Word document") and size
  instead of the raw MIME type.

### Fixed

- **Themes and colours now sync between paired devices in both directions.** Paired Macs and
iPhones announce directly to each other's known address as well as by broadcast, learn the
other device's address from any announcement they hear, and no longer reject a configuration
that still carries an account tag from an earlier build. A configuration the background service
receives before the screen opens is now read back and applied on start instead of being
overwritten by an older local profile.
- **Send configuration and Receive configuration find the other device on iPhone and Mac.**
The one-off transfer now also announces straight to paired devices, because iOS does not
deliver UDP broadcasts without the multicast entitlement. A sender keeps looking up the paired
address while it waits, so a transfer works even when the address was learned a moment later.
- **Connect as guest says what is missing instead of doing nothing.** The Canvas guest button no
longer sits disabled when the address or token is empty; tapping it names the missing field and
focuses it. Sign-in errors scroll into view on a phone, and the other sign-in buttons report
their missing fields the same way.
- **Adding an account opens straight away over the current page.** The setup form for adding
  a Daymap or Canvas account now opens as a full-screen sheet over the app instead of replacing
  it. It appears at once wherever Settings was scrolled to, starts at the top of the screen, and
  Back returns to the same Settings page instead of the overview. On an iPhone the native tab
  bar hides behind the sheet.
- **Reload starts with the current week and names the slow step.** A reload used to begin with
  the oldest saved week, so the banner could sit on step 1 for about 20 seconds. It now
  refreshes the current week first, says which step is running before it starts, and a reload
  asked for while the quiet cache fill is busy is queued instead of dropped.
- **The phone's caching banner no longer pushes the page down.** The small "Caching offline
  data" / refresh pill now floats under the status bar instead of opening a strip in the page
  column, so the screen no longer jumps down or leaves a wide empty band at the top while the
  cache fills.
- **Canvas Overview is tidier on a phone, and Your Files can be searched.** The extra preview,
  reload and open-in-browser buttons are gone from Canvas's top bar and phone overview, leaving
  only the avatar. Overview sections now have clear space between them, and the Courses box
  lists each course as its own tappable card that wraps or trims instead of spilling past the
  box. The Files page has a search field for file names and kinds, and says that uploading adds
  a file to the Canvas account's own Files area in Canvas storage.
- **Signing in on Android no longer closes the app.** The sign-in page opened in a second
  in-app window, which aborts the app in wry on Android (`no available activity`). On a phone
  the Daymap sign-in page now loads in the app's own window, and the app returns by itself when
  sign-in finishes or fails. A failure is shown on the sign-in screen when the app comes back.
- **Android pairing, config sync and phone file pickers work on current Android.** The generated
  Android manifest now gets `CHANGE_WIFI_MULTICAST_STATE` so Wi-Fi broadcasts reach the app, and
  the APK targets API 36 so local-network traffic is allowed under Android 17's new local-network
  rule (API 37 would require an `ACCESS_LOCAL_NETWORK` runtime prompt the app does not ask for
  yet). Files picked or saved through the phone dialog now go through `tauri-plugin-fs` instead of
  `std::fs`: Android `content://` URIs are read and written through the content resolver (with the
  display name read from it), and iOS `file://` URLs read and written as their file paths. This
  covers Daymap assignments, message attachments and Canvas hand-ins, uploads and downloads.
- **The Canvas portal connects in the desktop app again.** The Canvas backend was missing from the working tree, so connecting a Canvas account stopped at `Command canvas_connect not found`. The account, coursework, message, submission and file commands are restored, with the Canvas token kept in its own keychain entry and downloads capped at 200 MB.

### Security

- **Updated `cookie` to close a security advisory.** Tauri brings in the Rust `cookie` crate
  through `wry`; the locked 0.18.2 version is affected by RUSTSEC-2026-0594 (CVE-2026-140014,
  GHSA-8wcq-xq25-7fhm), where encrypted private-cookie nonces could repeat after a process fork.
  The app does not fork or use private cookies, so it was not exposed, but the lockfile now
  pins `cookie` 0.18.4, which contains the fix.

## [0.2.3] - 2026-12-01

### Added

- **Your school picture, if you want it.** Daymap asks the signed-in account for its photo once,
  keeps it in the app's own data folder and shows it in the sidebar, the phone header and
  Settings in place of the initials. The **Local profile** card in Appearance has the switch:
  off uses the initials and stops the picture being requested at all. **Load picture** and
  **Refresh** sit beside it, and a picture chosen on this computer still wins. The picture is
  the one Daymap Mobile shows: the app asks the same `student/Photo` route with the signed-in
  student's id, and a link from the account record or the contact record is the fallback. A
  school that has no picture set keeps the initials, and the row says so.
- **File badges on message attachments.** The coloured extension badge now sits on the files
  attached to a reply or a new message, not only on task and class files.
- **Every file shows what kind it is.** Files listed under a task, in the timetable and on a
  class page now carry a small rounded badge with their extension in it — PDF, DOCX, XLSX,
  JPG, MP3, MP4, ZIP and so on. Each kind of file has its own colour, so a list reads at a
  glance instead of every row carrying the same book icon. Daymap lists a file by its title
  and sends no usable type with it, so a name without an extension has the file's own opening
  bytes read once — they say DOCX, PDF, JPG, ZIP and so on even when the transfer calls itself
  `application/octet-stream` — and the row keeps that badge for the rest of the session. Only
  a file whose first bytes match nothing still shows a neutral FILE badge.
- **File type colours in Appearance.** A new **File types** card sets the colour of each kind —
  documents, spreadsheets, presentations, PDFs, pictures, audio, video, archives and code and
  data — and can give a single extension such as PSD or AI a colour of its own. The card has a
  live preview of the badges as they appear in a file list, updating with every pick, and
  **Reset colours** restores the defaults. The colours stay on this computer and travel with a
  paired device or an exported configuration.

### Changed

- **Smaller minimum window.** The window can be tiled to 560×480 rather than 860×560, so a
  half- or quarter-screen tile on a Linux desktop or a narrow Mac window gets the compact
  layout instead of being refused. The README has a short Linux note on the WebKitGTK
  compositing switches to try if a tiling compositor paints the window blank.

### Fixed

- **The iPhone build shows the app's own icon again.** `tauri ios init` writes Tauri's
  placeholder two-circle logo into the generated Xcode project, and nothing in the build put
  the app's artwork back, so a freshly built IPA installed with the default icon. The new
  `scripts/ios-icons.sh` copies the committed icon set in `src-tauri/icons/ios` over the
  generated one, and the iOS workflow job runs it right after `init`, so every release build
  carries the real icon.
- **The reply box sits on the tab bar at every text size.** At Small text on a phone the reply
  strip floated well above the floating tab bar, and at Extra large it slipped behind it. The
  text size is a `zoom` on the page, so the message panel's height came out a few percent
  either side of the window and the strip moved with it. The strip is now pinned to the window
  with the same clearance the bar itself uses, so the gap holds at every size.
- **A downloaded file keeps its extension.** Daymap sometimes lists a file without one, so the
  save dialog offered a name like `Game` and the file landed in Downloads with no extension and
  no app willing to open it. The app now saves `Game.zip` instead, using the name Daymap sends
  with the file, its content type, or the type its opening bytes give away — never overwriting
  a file that is already there.
  The saved note and the timetable popup show the name the file was actually given.

## [0.2.2] - 2026-11-29

> **The Android build may work on some phones but not others.** No Android device is confirmed
> working yet. It installs, opens and signs in, and the two fixes below are the latest attempt
> at making it behave, but Android is the least tested build Daymap has and neither fix could
> be checked on a device. Treat it as something to try rather than a supported app.

### Added

- **Two devices can be paired with a code, and the setup then follows them.** Settings has a
  **Paired devices** card: one device shows six digits for two minutes while the other types
  them under **Enter a code**. The code is matched by hash and only links the two devices that
  agree on it; each pair is remembered with its own secret, and **Unlink** forgets one. While
  both apps are open on the same Wi-Fi they keep the newest local configuration on both — the
  display name and picture, themes, colours, class and teacher names, muted classes and tasks
  marked not overdue. Renaming a teacher on a computer shows up on the phone a few seconds
  later; opening an app that has not synced cannot overwrite a change made later on the other
  device, and a device signed into a different Daymap account is ignored. Nothing from Daymap
  itself is sent. The card also has **Sync now**, which asks the other device for its newest
  configuration straight away instead of waiting for the next announcement. **Send
  configuration** and **Receive configuration** stay as a one-off transfer when the two devices
  are not paired.

### Fixed

- **An Android build remembers the Daymap session.** The storage library Daymap uses for the
  saved session has no Android backend, so on a phone it quietly kept the session in memory
  and every launch started over at the school code. Android now writes the session to a file
  in the app's own private data folder with owner-only permissions, reads it back on launch and
  deletes it when you sign out. This was the longest-standing gap in the Android build.
- **Pairs and syncs are heard on Android.** Android's Wi-Fi stack drops broadcast packets an
  app has not asked for, and both pairing and the configuration sync find each other by
  broadcasting, so a phone could announce itself but never hear the other device. The app now
  holds a Wi-Fi multicast lock for as long as it runs, which is what Android requires before
  those packets are delivered. If the lock cannot be taken the app carries on exactly as
  before rather than failing.
- **The window is filled at every text size.** The interface scale in Appearance is a zoom on the
  root element, and WebKit lays viewport units out before that zoom is applied. The app chrome
  was sized with `100vh`, so at Small text it stopped about 6% above the bottom edge and left a
  bare strip under the sidebar and the page. The shell, the sign-in page and the boot screen now
  take their height as a percentage of the root, which follows the zoom, so the window is filled
  at Small, Medium, Large and Extra large.
- **Signing in on a phone now finishes.** A phone has no navigation callback, so the sign-in
  window used to load the school's redirect page and sit there. Daymap now watches the
  window's page loads instead, which a phone does report: the redirect's address is read the
  moment the navigation starts, before that page paints its own "Loading…" screen, and the
  window closes as soon as the code is taken out of it. The document-start script that used
  to stop the redirect page loading is gone — on Android such a script is only attached once
  the navigation has already started, and a page stopped that early can leave the address
  the app polls still pointing at the page before it. The address poll stays as a fallback
  for a redirect that only changes the fragment.
- **The update banner clears the status bar on a phone.** The phone layout has no top bar, so the
  banner is the first thing in the column, and it had no status-bar padding of its own: its
  heading and symbol were drawn underneath the clock, which made a correctly found update look
  like a strip that had been cut off the top of the screen.

## [0.2.1] - 2026-11-29

### Added

- **The Android app has its own icon now.** A fresh Android build was installing with Tauri's
  placeholder logo (the two circles) because `tauri android init` writes that into the generated
  project and nothing replaced it afterwards. The launcher icons in `src-tauri/icons/android`
  are the app's own artwork, generated full-bleed at each density, and
  `scripts/android-icons.sh` copies them into the generated project after `init` — locally and
  in the Android CI job.
- **The offline cache now covers the timetable.** A lesson's file list is saved like the rest
  of a page, every saved entry keeps the date it was obtained, and a background task fills in
  the gaps: the weeks either side of today, then the class overview for each lesson that has
  already run — the same request the class panel makes, carrying attendance, notes and files.
  It runs only while **Cache content** is on, only while signed in, and waits for the app to be
  idle before each step, so it never competes with a page on screen. The timetable page asks for
  it when it opens, and a dashboard refresh starts one too.

- **Update alerts are a setting.** Settings → Updates gained an **Update alerts** switch, off
  by default. With it on, a new release shows the update banner once and then Daymap stays
  quiet until a version newer than the one already announced is published; the announced
  version is remembered per Daymap account. With it off, an update is only mentioned when
  **Check for updates** is pressed, which always shows its result.
- **Download and install guides.** `docs/which-download.md` says which installer to take on
  macOS, Windows and Linux (Apple silicon versus Intel, x64 versus ARM64 versus 32-bit, AppImage
  versus deb versus rpm), `docs/android-install.md` covers installing the APK from the phone or
  with `adb`, and `docs/iphone-install.md` covers signing the unsigned IPA with Sideloadly and a
  free Apple ID. The README download table links all three.
- **A shared configuration says what arrived.** Applying one from another device now reports
  the class names, icons, teacher names, colours, muted classes and not-overdue tasks it
  carried, so a set that did not travel is visible instead of silent.

### Changed

- **A phone says what the app is doing at the very top of the screen.** A slim banner under the
  status bar covers a first load, a reload ("Refreshing 3 of 12 · Week of 24 Nov") and the quiet
  background caching that fills weeks and classes, so it is visible on every tab. It is part of
  the layout rather than laid over it: the strip opens by pushing the page down a little, so no
  line of text is ever hidden underneath it. It takes no taps.
- **More life in the interface.** Sections fade in as they open, a dialog's backdrop settles while
  the sheet rises into place, and rows and buttons press in under a tap. All of it sits behind
  `prefers-reduced-motion`, so a device asking for less movement gets none of it. On an iPhone the
  glass tab bar was refined too: it lifts in the first time it appears, the tinted pill springs
  between tabs instead of jumping, the active symbol thickens, and the bar casts a soft shadow so
  it reads as floating over the page.
- **Choosing a tab is a slide, not a jump.** Settings/Appearance and Upcoming/Overdue/Completed
  are one pill that slides to the chosen side while the tab's text changes colour, so the switch
  reads as movement. On the tasks page the list below arrives with the pill, and it starts from
  the top of the new filter. A tap on the phone's glass bar now presses only the symbol, which
  springs back, instead of scaling the whole tab.
- **Reload fetches everything again, starting with the page on screen.** The reload button now
  starts a full refresh: the timetable week or the mailbox you are looking at first, then every
  week and class in one pass and a mailbox sync, each step saved as it arrives. While it runs a
  bar reports progress — "Refreshing 3 of 12 · Week of 24 Nov" — so what is being cached is
  visible. The Messages folder list and the open folder now refresh with it too.
- **A saved page is not requested again.** A timetable week, class overview, lesson file list,
  task detail, class note or mailbox page that was already saved during this run opens from the
  cache with no request at all. Daymap is asked again only when the reload button (or a page's
  Retry) is pressed, when something has never been saved, or on the next launch — and a page
  saved yesterday is refreshed the first time it is opened on a new day.
- **A phone opens the release page rather than a desktop installer.** The update banner and
  its confirmation dialog point at the GitHub release page on iOS and Android; the phone is no
  longer matched to a DMG, an APK or an IPA to download.
- **The phone refresh notice is a small pill.** While a refresh runs, a compact label sits at
  the top of the page instead of a full-width strip that pushed everything down without saying
  what it was waiting for.

### Fixed

- **Signing in on a phone now finishes.** The sign-in window hands the code back through a
  navigation callback, and Tauri does not implement that callback on Android or iOS. The phone
  therefore sat on the school's redirect page — its own "Loading…" screen — and the app never
  learned the sign-in had happened, so nothing was ever logged in. On a phone the app now keeps
  the redirect page from loading away and watches the window's address for the school's
  redirect, finishing sign-in as soon as it appears. A computer takes the same path it always
  did.
- **Tapping the phone's tab bar no longer zooms it.** Every update of the bar rebuilt its buttons,
  which threw away the views the selection pill is pinned to: the pill lost its starting frame and
  appeared to teleport, and scaling the whole tab made the bar look like it zoomed out and back.
  The bar is now rebuilt only when the tabs themselves change, counts update in place, and only
  the symbol answers a tap.
- **Typing on an iPhone no longer zooms the page.** The interface is a fixed layout, so the
  viewport is scale-locked (`maximum-scale=1, user-scalable=no`) and the Swift tab-bar plugin
  pins the webview's zoom limits to 1.0. Focusing a field no longer magnifies the page, and a
  two-finger pinch can no longer leave the UI at an odd size before it snaps back. Android's
  WebView honours the same viewport lock.
- **An uploaded file or a sent message no longer leaves a stale page behind.** Uploading work
  drops that task's saved detail, and sending a message or reply drops the saved mailbox pages,
  so the next open asks Daymap instead of showing the copy from before.
- **The timetable asked Daymap for everything it showed.** Opening a week, a lesson's files or
  a class panel over a lesson could not fall back to anything, because those responses were
  never kept. They are cached now, alongside the existing dashboard, week, assignment, class and
  note entries, and cached entries are pruned by age so a long install keeps a fixed window.
- **Opening a link failed on a phone.** `open_external` spawned a desktop command, which a
  phone has no shell for, so **Open release page** in the update dialog ended in an error.
  Tauri's opener plugin now hands the URL to the system browser on every platform.
- **A configuration sent from a phone was never found.** A phone announced itself only on
  255.255.255.255, which iOS drops. Every interface's directed broadcast is announced too, so
  a computer receives from a phone exactly as the phone receives from a computer.
- **Muted classes and not-overdue tasks did not travel.** They are kept with the overdue rules
  rather than the profile, so a shared or exported configuration now carries them and applies
  both halves together.

## [0.2.0] - 2026-11-28

### Added

#### iPhone and Android

- **Phone builds.** The same codebase now builds for iPhone and Android alongside macOS,
  Windows and Linux. The phone interface is the app rearranged for a small screen: the
  sidebar becomes a floating tab bar, the top bar steps aside so each page carries its own
  heading, and Tasks, Messages and Notices show one pane at a time, with the list filling the
  screen and a back button returning to it.
- **Liquid Glass tab bar on iOS.** On iOS the bar is drawn by a small Tauri plugin in Swift
  instead of by the webview, using the system's Liquid Glass material on iOS 26 and later and
  the chrome material below that, with SF Symbols for the sections and a tinted pill behind the
  selected one. Every other platform keeps the CSS bar.
- **Appearance inside Settings on a phone.** Settings and Appearance share one tab behind a
  switch, so the tab bar keeps six entries. The desktop sidebar still lists Appearance on its
  own.
- **Face ID.** The unlock setting is named after the biometric the device actually has — Face
  ID on an iPhone, Touch ID on a Mac — and the iPhone keeps its saved session in the iOS
  keychain.
- **Updates on a phone.** Daymap cannot install its own update on a phone, so a newer release
  asks whether to open the download page and opens it in the browser only if the answer is
  yes. The iPhone's user agent claims to be a Mac, which used to make it offer a DMG; the
  mobile platforms are now detected first.
- **Landscape.** A phone held sideways has a laptop-shaped screen, so it gets the laptop
  layout — sidebar, top bar and two panes, with a narrower sidebar and safe-area insets — while
  a phone held upright keeps the phone arrangement.
- **Swipe down to refresh** at the top of any page, replacing the refresh button the phone top
  bar took away.

#### Configuration on another device

- **Share configuration over Wi-Fi.** Settings gained a **Share configuration** card: one
  device announces itself on the local network, the other finds it and asks before applying
  anything. The theme, saved gradients, accent, background, display name and picture, class and
  teacher names, icons and colours, and the interface preferences travel. Nothing from Daymap
  does — no account, no session, no cached school data.
- **Export and import a configuration file.** The same document can be written to Downloads
  (or to the app's own folder on a phone, visible in Files) and opened on a device that is not
  on the same network. Import reads the file through the webview's own file picker, so one code
  path serves every platform.

### Changed

- **Biometric unlock is shared between macOS and iOS.** `touch_id.rs` builds for both, since
  both platforms use LocalAuthentication; Settings reports which biometric the device has
  instead of always saying Touch ID, and a failed unlock names it too.
- **Certificate roots are chosen per target.** iOS and Android cannot read the system root
  store through the macOS-only API `rustls-native-certs` uses, so they use bundled Mozilla
  roots while desktops keep trusting the operating system store, including certificates a
  school installs itself.
- **The phone layout is portrait-only.** The phone breakpoint now requires a portrait-shaped
  screen, so a sideways phone and a foldable fall back to the laptop layout instead of the
  phone one.
- **Phone builds come from the build workflow.** A manual run now also produces one universal
  Android APK — `minSdkVersion` 24 (Android 7.0), `targetSdkVersion` 37, and arm64, armv7 and
  x86_64 code in one file, signed with the v2 and v3 APK signature schemes — and an unsigned
  iOS IPA with a 15.0 deployment target. Both are uploaded as workflow
  artifacts on every run and attached to the release when a tag is given; the APK falls back
  to a throwaway signing key when no keystore secrets are configured.

### Fixed

- **HTTPS failed on iOS.** Every request to a school's Daymap host stopped with
  `invalid peer certificate: UnknownIssuer`, so sign-in reported that the school couldn't be
  reached. The root store above fixes it.
- **A phone was offered a desktop installer.** The iPhone's user agent says "like Mac OS X",
  so the update check matched macOS and pointed at a DMG.
- **A command with no parameters lost its name in release builds.** `biometry_kind` needed an
  unused `AppHandle` parameter, like `host_arch` before it, or `invoke` could never find it.

## [0.1.9] - 2026-11-28

### Added

#### Appearance page

- **Appearance** is a new page between the five main pages and Settings, holding every visual
  preference so Settings stays about the account, caching, updates and privacy. The top of
  the page previews the current name, avatar, theme and background.
- **Theme tiles.** Ten choices, each with a gradient preview and three palette chips: System
  (follows the operating system), Light, Dark, Blue, Cyan, Pink, Purple, Teal, Green and
  Violet hour. The seven colour themes paint the window with a soft gradient behind frosted
  panels; System, Light and Dark keep the plain palette. Colour themes can be combined with a
  wallpaper picture, but not with one of the built-in backgrounds.
- **Advanced gradient editor.** Build a theme from two to five colours, give each one a place
  from 0 to 100 along the gradient, set the direction from 0 to 360 degrees, and soften joins
  with up to 50 px of blur. The editor always works on the gradient the current theme paints,
  so a saved gradient is edited in place rather than forked.
- **Saved gradients.** A gradient can be saved under a name and then appears as an extra theme
  tile beside the presets. Tiles can be selected or deleted, and deleting the tile in use
  returns to the working Advanced gradient.
- **Accent colour.** Choose one of eight accent colours, a custom colour, or no override, so
  the accent can differ from the theme's own.
- **Backgrounds.** Six built-in backgrounds (Aurora, Sunset, Deep water, Canopy, Mesh and
  Violet hour) or a picture from this computer. A picture can fill the window or be shown
  whole, can extend behind the sidebar and top bar instead of staying in the page area, can
  be dimmed from 0 to 90, and can be softened by up to 40 px. Pictures up to 16 MB are
  accepted, resized to 1600 px and stored compressed on this computer; they are never
  uploaded.
- **Local profile.** A display name that replaces the Daymap name (including on messages the
  account sent), an avatar colour, or a profile picture from this computer. Pictures up to
  8 MB are cropped square at 256 px and stored locally.
- **Reset local profile** restores the Daymap name and default avatar and clears the theme,
  wallpaper, accent, saved gradients, density, text size, motion and transparency settings,
  sidebar, page order, hidden pages, start page, view defaults, message preview, class and
  teacher names, class icons and every colour tag. It is only shown when the profile differs
  from the defaults.

#### Sidebar and pages

- Overview, Tasks, Messages, Notices and Timetable can be reordered with up/down controls and
  hidden with a switch; Appearance and Settings stay pinned at the bottom.
- Any page can be chosen as the one Daymap opens on, including Appearance or Settings. If the
  chosen page is hidden, the start page becomes the first visible main page.
- The sidebar can collapse to its icons, with the toggle at its foot, and the overdue and
  unread badges can be switched off.
- A collapsed or reordered sidebar keeps working with a hidden page, so all three settings
  can be used together.

#### Interface

- Comfortable or compact spacing.
- Small, medium or large text, scaling the whole window rather than only the text.
- Reduce motion, which removes transitions and animation across the interface.
- Reduce transparency, which makes panels opaque instead of frosted glass.

#### Task and timetable views

- The timetable now opens in Day view by default, with an optional **Remember timetable view**
  that keeps the last Day or Week choice.
- Tasks open on Upcoming, sorted by Due date and grouped by Date, with an optional **Remember
  task view** that keeps the last filter, sort and grouping.
- Tasks gained **Sort** (Due date, Class, Name) and **Group by** (Date, Class) controls next to
  the filters, and a task's detail can give that one assignment its own colour.

#### Local names, icons and colours

- Any class can be renamed, given an optional emoji or letter icon (up to eight characters)
  and given its colour, all in one row on the Appearance page. The name and icon follow the
  class into the timetable's day and week views, the overview, the task list and task detail,
  the class overview and messages, and the colour is used for its lessons wherever it appears.
- Any teacher can be renamed, and the local name is used in lessons, tasks, the class overview
  and message sender lines, including notices.
- Classes can be tagged with a colour, used for their timetable lessons and the class
  overview. An individual assignment can have its own colour, which wins over the class
  colour, and message senders can be tagged through a contact search.
- Teachers in your subjects and the people who send you messages each have one row with a
  rename field and a colour, in the same card on the Appearance page. A teacher who also sends
  messages is only listed once, matched across the spellings Daymap uses ("K. Tanaka" on a
  task and "Kit TANAKA" on a message are the same person, and a staff code such as
  "Rosa ELLIS (ELLRO)" is ignored), and a rename saved under any spelling applies to all
  of them. A renamed sender also uses that name in the message list, an open
  message and notices.
- Every colour picker offers the same eight fixed colours, a custom colour and no colour.
- All of it is stored per Daymap account on this computer and none of it is sent to Daymap.

#### Message previews

- The message list can show the full preview text, the subject only, or compact rows, chosen
  on the Appearance page.

#### Who a message was sent to

- The People dialog on a sent message shows a broadcast audience ("1753 people from School",
  "Everyone in your class") in its own card at the top instead of silently omitting it, and
  lists individual names even when the school only returns a `SentTo` string.
- Names taken from that text are display-only, because Daymap needs a contact id to address a
  new message, so those rows cannot be used as recipients.

### Changed

#### Messages

- Role labels now prefer `PersonType` (1 Staff, 2 Student, 3 Parent) over `ContactType` (the
  profile kind, such as Contact or Emergency), so staff and students are no longer labelled
  "Contact" when Daymap sends both fields on one entry.
- A thread's recipients are read from the thread object itself and from each message, under
  `Recipients`, `People`, `Contacts`, `To`, `RecipientNames`, `MessageRecipients`,
  `RecipientsDetailed` or `SentTo` keys and their camelCase forms, with recipient objects
  nested under `Person`, `Contact` or `Recipient` also read. Plain name strings are split on
  semicolons and newlines, keeping commas inside a surname-first name, and objects without a
  contact id are kept under a stable negative id.
- Mailbox sync seeds each thread's people from the message's `SentTo` text, then replaces
  them with real contact records when the thread endpoint returns any, so the People dialog
  works for schools whose thread payload carries no recipient arrays.
- Name-only recipients inherit Student, Staff or Parent from the cached directory or from a
  real participant with the same id or name, and stay "Recipient" when the cache doesn't know
  them. Parent contacts remain filtered out everywhere.
- Message sender lines in the list, in a message and in notices use the local teacher name and
  colour tag, and messages the account sent use the local display name.

#### Settings

- Appearance options moved out of Settings to the Appearance page. Settings keeps the account
  card, cache switches, update check, Touch ID, **Clear offline data** and **Clear keychain
  and cache**.

### Fixed

- A sent message no longer shows an empty People list when the school's thread payload has no
  recipient objects; it falls back to the people recorded by the last mailbox sync.
- Preferences are applied before the window paints, so a saved text size, theme, density or
  sidebar state no longer flashes the defaults on launch.
- Reloading the same Daymap account no longer replaces local edits with the profile copy
  loaded at sign-in.
- **Reset local profile** appears and disappears from the profile as a whole, so a preference
  added later is covered without a hand-written field list.
- A saved gradient no longer shares its colour array with the shared defaults, so editing one
  profile's gradient cannot change another profile's.

## [0.1.8] - 2026-11-12

### Added

- Settings has **Cache content** and **Cache contacts** switches. With content caching off,
  the dashboard, timetable, tasks, messages, class notes and assignment details are no longer
  saved on this computer. Contact caching is off by default, so recipient search asks Daymap
  on every search the way the Daymap website does instead of showing everyone already saved;
  turning it on saves staff and student names. Turning a switch off also deletes the data it
  covered from the saved copy.
- Timetable lessons now list the files a teacher attached. Choosing one asks where to save it,
  downloads it through Daymap instead of opening a browser and needing an EdPass login again,
  shows progress on the lesson, and finishes with a popup offering **Open file**, **Show in
  folder** or **Close**. Daymap file links in a lesson's text download the same way.

### Changed

- Desktop builds now cover seven targets: macOS Apple silicon and Intel, Windows x64, ARM64
  and 32-bit, and Linux x86_64 and ARM64. The in-app update check reads the computer's
  architecture and only offers the installer built for it.

## [0.1.7] - 2026-11-11

### Added

- macOS update downloads now show a warning before the installer downloads, explaining
  that macOS may ask for the login keychain password and to choose **Always Allow**.
- Classes are now clickable in the overview and timetable, and the class label on a task
  opens a class overview. It shows the class code, subject, teacher and room, an overall
  attendance percentage instead of a status on every lesson, and the class's assessment
  tasks.
- The newest class note opens expanded, with the files the teacher attached to that lesson
  listed underneath and downloadable from there. Older notes keep their own files and sit
  behind an **Other notes and files** toggle, so lessons without either aren't listed at
  all.
- Class overviews and the notes opened in them are saved in the offline cache, so a class
  opened while online still opens when Daymap can't be reached, marked **Offline** with the
  time it was saved.
- A class's newest notes are now fetched and cached in the background when the class
  overview opens, so they can be read offline without opening each note first.
- A finished task now shows the released result: the mark out of the task's maximum and
  any letter grade, next to the plagiarism check's similarity percentage. When Daymap
  includes the full report, a button opens it in the browser, and files Daymap attaches to
  the submission as results are listed under **Results**.
- A mark Daymap hasn't released yet no longer appears as `-1`, as if it were a real mark;
  the result says **Not released yet** instead.

### Changed

- Background caching of class notes and mail now retries a temporary failure a few times
  before giving up, so a dropped connection no longer leaves notes or messages out of the
  offline cache. Rejected requests and missing data are not retried.

## [0.1.6] - 2026-11-10

### Fixed

- Windows sign-in no longer deadlocks while opening the Daymap/EdPass window.

## [0.1.5] - 2026-11-10

This release includes the 0.1.4 timetable, offline-cache, loading-state and Touch ID
changes.

### Added

- A new open-book app icon with a blue-to-violet gradient. The 1024 px source artwork
  fills the icon canvas and is kept in `src-tauri/icons/app-icon.png`.
- Settings now has **Clear keychain and cache**, with a confirmation step, to
  sign out and remove both the saved keychain session and all offline data.
- Overdue-work controls. Settings can mute overdue work for a class, including a
  class you no longer take, and an assignment can be marked as not overdue from
  its task page. These overrides are account-scoped, stored only on this computer,
  and excluded from the overdue badge, overview and task filters.

### Changed

- All bundled platform icons were regenerated from the new artwork.
- Desktop builds are now manual-only. Branch and tag pushes no longer start a build;
  dispatch **Build desktop apps** from `main` when ready.

### Security

- Pinned the upstream `glib` 0.18 backport for Tauri's Linux GTK3 stack, fixing the
  `VariantStrIter` soundness issue (GHSA-wrw7-89jp-8q8g) while Tauri 2 remains on GTK3.

### Fixed

- HTML entities in message and notice bodies now display as their intended characters.
- Wrapped message and notice text now hyphenates broken words so continuation is visible.
- Message subjects now wrap to two lines in the list, and full available subjects and
  previews are exposed in tooltips.
- Future and not-yet-started lessons no longer show a stale attendance status such as
  **Late**. Attendance is only shown after the lesson has started.

## [0.1.4] - 2026-11-10

### Added

- Timetable history: the day strip shows the whole selected week, with previous
  and next week buttons, so days that have already passed can be viewed again.
- Past and future timetable weeks load on demand, with a full-page loading
  state and an inline loading bar when part of the week is already on screen.
- Timetable weeks are cached on disk. The previous, current and upcoming weeks
  open instantly and stay available without a connection.
- Assignment details, resources and submitted work are cached the first time a
  task is opened, so previously opened tasks work offline.
- Settings now has **Clear offline data**, with a confirmation step.
- An “Obtaining the latest from Daymap…” notice, and section placeholders, while
  fresh data loads in the background.
- On macOS, reopening a saved session asks for Touch ID when biometrics are
  enrolled, with the login password available as the system fallback. This can
  be turned off in Settings; it is on by default.

### Changed

- Signing in or restoring a session now shows the saved dashboard immediately,
  then refreshes in the background instead of waiting on the network first.
- A failed timetable week or assignment request now falls back to the cached
  copy instead of showing an empty view.

### Fixed

- The timetable no longer hides days before today, or reports a past week as
  empty while it is still loading.
- macOS builds now keep a stable code signature across updates, so the
  saved-session keychain item can be allowed once instead of macOS treating each
  build as a new app.

## [0.1.3] - 2026-11-10

### Added

- Day and Week timetable views. Week view hides Saturday and Sunday when they
  have no lessons.
- A week picker with selectable ranges such as `9 Nov – 15 Nov`; choosing a
  range updates the displayed week.
- Room, teacher and substitute teacher details on each timetable lesson.
- In-app update checks against the latest GitHub release, with a download link for the matching installer.
- In-app update downloads with a progress bar, saving the installer to Downloads and verifying GitHub's SHA-256 asset digest when one is provided.
- Platform-specific install hand-off: macOS opens the DMG and quits Daymap so the app can be dragged into Applications; Windows and Linux open their respective installers and quit so the package can replace the app.
- In-app instructions explaining the installer hand-off, including the macOS Downloads-folder permission prompt, and what to do after Daymap quits.

### Changed

- The timetable no longer shows the `Class Lessons` placeholder or empty
  weekend columns.
- Week mode uses range chips instead of individual day chips; Day mode keeps
  the existing day strip.
- After navigating to another week, the Day strip follows that week so the
  selected day stays visible.
- Desktop builds now run automatically on pushes to `main`; tagged builds still publish installers to GitHub releases.
- GitHub releases now use the matching `CHANGELOG.md` section as their release body.
- Release builds now publish installers to GitHub releases; updates are downloaded inside Daymap, then handed to the operating system.
- Downloaded installers are saved to Downloads. Daymap opens the installer and quits instead of restarting automatically, so the user can complete the platform installer flow.
- macOS DMGs now use a compact drag-to-Applications window with a custom arrow background and larger app icons.

### Security

- Added a privacy gate that scans staged files and history for credentials,
  personal details and local school or class identifiers. CI runs the same scan
  on every push.
- Update downloads are restricted to Daymap's GitHub release assets and checked against GitHub's SHA-256 digest when available. There is no separate app-level update signature; only releases published from this repository should be installed.

## [0.1.2] - 2026-11-10

### Added

- Cross-platform installers for macOS, Windows and Linux.
- File attachments in messages.

### Changed

- Refreshed the README for cross-platform builds and bumped the app to 0.1.2.

### Fixed

- Assignment details now read the portal's task payload, so resources and the
  upload control are populated correctly.

[Unreleased]: https://github.com/Ushio-Kasana/daymap-Client/compare/v0.3.0...HEAD
[0.3.0]: https://github.com/Ushio-Kasana/daymap-Client/releases/tag/v0.3.0
[0.2.4]: https://github.com/Ushio-Kasana/daymap-Client/releases/tag/v0.2.4
[0.2.3]: https://github.com/Ushio-Kasana/daymap-Client/releases/tag/v0.2.3
[0.2.2]: https://github.com/Ushio-Kasana/daymap-Client/releases/tag/v0.2.2
[0.2.1]: https://github.com/Ushio-Kasana/daymap-Client/releases/tag/v0.2.1
[0.2.0]: https://github.com/Ushio-Kasana/daymap-Client/releases/tag/v0.2.0
[0.1.9]: https://github.com/Ushio-Kasana/daymap-Client/releases/tag/v0.1.9
[0.1.8]: https://github.com/Ushio-Kasana/daymap-Client/releases/tag/v0.1.8
[0.1.7]: https://github.com/Ushio-Kasana/daymap-Client/releases/tag/v0.1.7
[0.1.6]: https://github.com/Ushio-Kasana/daymap-Client/releases/tag/v0.1.6
[0.1.5]: https://github.com/Ushio-Kasana/daymap-Client/releases/tag/v0.1.5
[0.1.4]: https://github.com/Ushio-Kasana/daymap-Client/releases/tag/v0.1.4
[0.1.3]: https://github.com/Ushio-Kasana/daymap-Client/releases/tag/v0.1.3
[0.1.2]: https://github.com/Ushio-Kasana/daymap-Client/releases/tag/v0.1.2
