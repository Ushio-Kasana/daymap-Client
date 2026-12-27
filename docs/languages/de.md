# Daymap Client

<p align="center">
  <img src="../../src-tauri/icons/app-icon.png" alt="Daymap-App-Symbol" width="128" />
</p>

**Sprachen:** [English](../../README.md) · [简体中文](zh.md) · [日本語](ja.md) · [हिन्दी](hi.md) · [한국어](ko.md) · [Русский](ru.md) · Deutsch

Ein schneller, inoffizieller Client für **Daymap und Canvas LMS** auf **macOS, Windows und Linux**, mit frühen Builds für **iPhone und Android**, gebaut mit Tauri, React und Rust.

> [!WARNING]
> **Inoffizieller Client — weder mit Daymap, Canvas, Instructure noch mit einer Schule verbunden, von ihnen unterstützt oder empfohlen.**
>
> - Nutzung auf eigenes Risiko. Die Richtlinie deiner Schule zur zulässigen Nutzung kann Drittanbieter-Clients einschränken, und diese App kann jederzeit aufhören zu funktionieren, wenn Daymap oder Canvas seine API ändert.
> - Sie spricht mit demselben Dienst, den die Daymap-Mobilseite deiner Schule nutzt, oder mit der von dir eingegebenen Canvas-Adresse, mit deinem eigenen Konto, und sendet nichts an einen Drittanbieter-Server.
> - Dein Passwort wird nur auf der Anmeldeseite deiner Schule eingegeben, ein Canvas-Zugriffstoken nur auf dem Einrichtungsbildschirm. Gespeicherte Daymap-Sitzungstoken und Canvas-Zugriffstoken bleiben im Rust-Backend (im Schlüsselbund des Betriebssystems oder in einer privaten App-Datei unter Android) und werden nicht an die Webview zurückgegeben.
> - Keinerlei Gewährleistung. Lies den Code, bevor du ihm ein Schulkonto anvertraust.

## Download

[![Für macOS herunterladen](https://img.shields.io/badge/Download-macOS-000000?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/Ushio-Kasana/daymap-Client/releases/latest)
[![Für Windows herunterladen](https://img.shields.io/badge/Download-Windows-0078D4?style=for-the-badge&logo=windows11&logoColor=white)](https://github.com/Ushio-Kasana/daymap-Client/releases/latest)
[![Für Linux herunterladen](https://img.shields.io/badge/Download-Linux-F6C915?style=for-the-badge&logo=linux&logoColor=black)](https://github.com/Ushio-Kasana/daymap-Client/releases/latest)

Jede Schaltfläche öffnet die neueste Version. Wähle die Datei für deine Plattform:

| Plattform | Dateien | Anleitung |
| --- | --- | --- |
| macOS | `.dmg` — Apple Silicon und Intel | [Welche Datei herunterladen?](../which-download.md) |
| Windows | `.exe`-Installer oder `.msi` — x64, ARM64 und 32 Bit | [Welche Datei herunterladen?](../which-download.md) |
| Linux | `.AppImage`, `.deb` oder `.rpm` — x86_64 und ARM64 | [Welche Datei herunterladen?](../which-download.md) |
| Android | `.apk` — Android 7.0 und neuer | [Android-Installation](../android-install.md) |
| iPhone | `.ipa` — iOS 15.0 und neuer, auf deinem eigenen Computer signiert | [iPhone-Installation](../iphone-install.md) |

Die iPhone- und Android-Builds sind früh. Sie werden aus diesem Quellcode gebaut und zum Testen
per Sideload installiert, deshalb stehen sie noch nicht hinter den Download-Schaltflächen oder in
den veröffentlichten Installationsprogrammen; siehe [Smartphone-Builds](#smartphone-builds), wie
sie gebaut werden. **Der Android-Build funktioniert möglicherweise auf manchen Telefonen, aber
nicht auf allen.** Es gibt noch keine bestätigten funktionierenden Android-Geräte: Er installiert
sich, öffnet sich und meldet sich an, aber er ist der am wenigsten getestete Build von Daymap, und
Teile davon verhalten sich noch nicht wie auf einem Desktop oder einem iPhone.

## Canvas LMS

Daymap Client funktioniert auch als inoffizieller **Canvas-LMS**-Client. Der Einrichtungsbildschirm
bietet **Canvas** neben Daymap an. Wähle **Canvas**, gib die Adresse ein, die deine Universität in
einem Browser nutzt, und füge ein Zugriffstoken aus Canvas **Konto → Einstellungen → Neues
Zugriffstoken** ein. Die App prüft das Token bei Canvas, bevor sie es speichert. Der
Token-Bildschirm hat außerdem eine Schaltfläche **Canvas-Seite öffnen, um ein Token zu erstellen**
und kurze Schritte, um das Menü zu finden.

Canvas öffnet sich in derselben Oberfläche wie Daymap: **Übersicht**, **Aufgaben**, **Nachrichten**,
**Mitteilungen**, **Kurse**, **Dateien**, **Darstellung** und **Einstellungen**. Du kannst
Aufgabenbeschreibungen lesen, den Abgabestatus und freigegebene Noten sehen, Arbeiten per
Datei-Upload, eingegebenem Text oder Link abgeben, Kursdateien herunterladen, in deine eigenen
Canvas-Dateien hochladen und gespeicherte Daten weiter nutzen, wenn du offline bist. Canvas hat
keinen eigenen Stundenplan, daher zeigt seine Seite **Stundenplan** die Kalenderereignisse des
Kontos und erscheint nur, wenn das Konto Ereignisse mit Datum hat.

Daymap und Canvas werden getrennt gehalten. Jedes Konto hat seine eigene Anmeldung, gespeicherte
Zugangsdaten, seinen eigenen Cache, eigene Offline-Daten und sein eigenes lokales Profil, und
Seiten des einen Portals vermischen sich nie mit dem anderen. Du kannst mehrere Daymap- und
Canvas-Konten speichern, zwischen ihnen wechseln, die Kontoliste zwischen gekoppelten Geräten
teilen und eine Gast-Sitzung öffnen, die nichts speichert. Eine Option **Canvas mit Beispieldaten
ansehen** lässt dich die Canvas-Seiten ohne Konto ausprobieren. Siehe die Liste
[Funktionen](#funktionen) unten für den vollständigen Canvas-Funktionsumfang und
[Screenshots → Canvas-Vorschau](#canvas-vorschau) für die Seiten.

## Versionshinweise

Siehe [CHANGELOG.md](../../CHANGELOG.md) für die Änderungen in jeder Version und die Arbeit, die
derzeit für die nächste vorgemerkt ist.

## Screenshots

Aufgenommen aus der Browser-Vorschau der App im Beispieldatenmodus mit 1440×900; sie nutzt
erfundene Beispieldaten und kein Schulkonto. Der Einrichtungsbildschirm zeigt den Anmeldehinweis
der Browser-Vorschau; die Desktop- und Smartphone-Builds zeigen ihn nicht.

### Seiten

| Übersicht | Aufgaben |
| --- | --- |
| ![Übersicht](../screenshots/languages/de/01-overview.jpg) | ![Aufgaben](../screenshots/languages/de/02-tasks.jpg) |

| Nachrichten | Mitteilungen |
| --- | --- |
| ![Nachrichten](../screenshots/languages/de/03-messages.jpg) | ![Mitteilungen](../screenshots/languages/de/04-notices.jpg) |

| Stundenplan — Tagesansicht | Stundenplan — Wochenansicht |
| --- | --- |
| ![Stundenplan — Tagesansicht](../screenshots/languages/de/05-timetable.jpg) | ![Stundenplan — Wochenansicht](../screenshots/languages/de/06-timetable-week.jpg) |

| Darstellung — Sprache, Designs und Akzentfarbe | Darstellung — Klassen- und Nachrichtenfarben |
| --- | --- |
| ![Darstellung: Sprache, Designs und Akzentfarbe](../screenshots/languages/de/07-appearance.jpg) | ![Darstellung: Klassen- und Nachrichtenfarben](../screenshots/languages/de/08-appearance-colours.jpg) |

| Darstellung — Hintergründe | Darstellung — Oberflächenoptionen |
| --- | --- |
| ![Darstellung: Hintergründe](../screenshots/languages/de/09-appearance-backgrounds.jpg) | ![Darstellung: Oberflächenoptionen](../screenshots/languages/de/10-appearance-interface.jpg) |

| Einstellungen | Einstellungen — Updates, Offline-Daten und Über |
| --- | --- |
| ![Einstellungen](../screenshots/languages/de/11-settings.jpg) | ![Einstellungen: Updates, Offline-Daten und Über](../screenshots/languages/de/12-settings-more.jpg) |

| Einrichtungsbildschirm und Sprachauswahl | Canvas-Vorschau |
| --- | --- |
| ![Einrichtungsbildschirm und Sprachauswahl](../screenshots/languages/de/13-setup.jpg) | ![Canvas-Vorschau](../screenshots/languages/de/14-canvas-overview.jpg) |

### Canvas-Vorschau

| Canvas-Übersicht |
| --- |
| ![Canvas-Übersicht](../screenshots/languages/de/14-canvas-overview.jpg) |

### Farbdesigns

Jedes Preset-Design in **Darstellung**, gezeigt auf der Seite Übersicht. Der erweiterte Editor malt
seinen eigenen Farbverlauf aus zwei bis fünf Farben, und gespeicherte Farbverläufe erscheinen als
zusätzliche Kacheln.

| System | Hell |
| --- | --- |
| ![System](../screenshots/languages/de/themes/01-system.jpg) | ![Hell](../screenshots/languages/de/themes/02-light.jpg) |

| Dunkel | Blau |
| --- | --- |
| ![Dunkel](../screenshots/languages/de/themes/03-dark.jpg) | ![Blau](../screenshots/languages/de/themes/04-blue.jpg) |

| Türkis | Rosa |
| --- | --- |
| ![Türkis](../screenshots/languages/de/themes/05-cyan.jpg) | ![Rosa](../screenshots/languages/de/themes/06-pink.jpg) |

| Violett | Blaugrün |
| --- | --- |
| ![Violett](../screenshots/languages/de/themes/07-purple.jpg) | ![Blaugrün](../screenshots/languages/de/themes/08-teal.jpg) |

| Grün | Violette Stunde |
| --- | --- |
| ![Grün](../screenshots/languages/de/themes/09-green.jpg) | ![Violette Stunde](../screenshots/languages/de/themes/10-violet-hour.jpg) |

### Andere Sprachen

Die README in jeder übersetzten Sprache, mit denselben Informationen und den Screenshots in dieser
Sprache:

| Sprache | README |
| --- | --- |
| Englisch | [English](../../README.md) |
| Vereinfachtes Chinesisch | [简体中文](zh.md) |
| Japanisch | [日本語](ja.md) |
| Hindi | [हिन्दी](hi.md) |
| Koreanisch | [한국어](ko.md) |
| Russisch | [Русский](ru.md) |
| Deutsch | diese Seite |

## Funktionen

Funktioniert heute:

- ✅ Anmeldung mit dem eigenen Daymap-/EdPass-Konto deiner Schule in einer eingebetteten Webview.
- ✅ Sitzung im Schlüsselbund des Betriebssystems, Token werden der Oberfläche nie offengelegt.
- ✅ Übersicht mit Zahlen zu bald fällig, überfällig, ungelesen und Mitteilungen.
- ✅ Aufgaben mit Suche, Filtern, Sortierung (Fälligkeitsdatum, Klasse oder Name), Gruppierung
  (Datum oder Klasse) und vollständigen Aufgabendetails; die Ansicht kann zwischen Starts
  gespeichert werden.
- ✅ Aufgabenmaterialien mit Downloads, Arbeits-Uploads über Daymaps eigenen Upload-Ablauf und
  freigegebene Bewertungen, Noten und Ähnlichkeitsergebnisse.
- ✅ Stundenplan mit Tages- und Wochenansicht mit Räumen, Lehrkräften und Vertretungen und einer
  Wochenauswahl. Die Tagesansicht ist Standard, und die letzte Ansicht kann gespeichert werden.
- ✅ Update-Prüfung in der App gegen GitHub-Releases, mit Download-Fortschritt und dem passenden
  Installationsprogramm für die Plattform.
- ✅ Nachrichten mit Ordnern, Suche, Verfassen, Antworten und Dateianhängen sowie Vorschauen, die
  den vollständigen Text, nur den Betreff oder kompakte Zeilen zeigen können.
- ✅ Kontaktsuche über Lehrkräfte und Schüler hinweg und eine Empfänger-Liste bei gesendeten
  Nachrichten, die die Empfänger noch zeigt, wenn Daymap nur Namen zurückgibt.
- ✅ Mitteilungen der Schule mit einer Leseansicht.
- ✅ Eine Seite **Darstellung** mit zehn Designs, einem eigenen Farbverlaufs-Editor mit gespeicherten
  Farbverläufen, einer Akzentfarbe, eingebauten Hintergründen und lokalen Hintergrundbildern,
  komfortablem oder kompaktem Abstand, drei Textgrößen, Farbdesigns für Klassen und Nachrichten
  sowie Optionen zum Reduzieren von Bewegung und Transparenz.
- ✅ Lokale Klassen- und Lehrernamen, Klassensymbole und Farbmarkierungen. Sie gelten im
  Stundenplan, in der Übersicht, bei Aufgaben, in der Klassenübersicht und in Nachrichten und
  werden nur auf diesem Computer gespeichert, pro Daymap-Konto.
- ✅ Eine Seitenleiste, die du neu anordnen oder kürzen kannst, jede Seite als Startseite beim
  Öffnen, ein Nur-Symbole-Modus und optionale Abzeichen für überfällig und ungelesen.
- ✅ Ein tokenfreier Offline-Cache für Dashboard, Stundenplanwochen, Klassenübersichten mit
  Anwesenheit, Unterrichtsdateien, Aufgaben, Nachrichten und Kursnotizen — jeweils mit dem Datum
  gespeichert, an dem sie abgerufen wurden, und im Hintergrund vorab gefüllt, wenn sonst nichts zu
  tun ist, sodass eine Woche oder eine Klasse ohne Verbindung öffnet. Was im aktuellen Lauf bereits
  gespeichert ist, wird ohne Anfrage angezeigt; Daymap wird nur für die Schaltfläche zum Neuladen,
  eine nie gespeicherte Seite, einen Neustart oder das erste Öffnen einer Seite an einem neuen Tag
  erneut gefragt.
- ✅ Ein **Canvas-LMS**-Konto auf demselben Einrichtungsbildschirm, neben Daymap. Canvas fragt nach
  der Adresse deiner Universität und einem Zugriffstoken aus Konto → Einstellungen; das Token wird
  bei Canvas geprüft, bevor es gespeichert wird. Canvas öffnet sich dann in derselben Oberfläche
  wie Daymap, gefüllt aus Canvas: Übersicht, Aufgaben, Nachrichten, Mitteilungen, ein
  Wochen-Stundenplan und eine Seite Kurse mit Ergebnissen und Dateien, wobei Arbeiten durch
  Hochladen einer Datei aus einer Aufgabe abgegeben werden. Die beiden Portale bleiben getrennt —
  eigene Anmeldung, eigener Schlüsselbund-Eintrag, eigener Ordner — und ihre Seiten werden nie
  vermischt.
- ✅ Mehrere gespeicherte Konten für Daymap und Canvas, ein Kontowechsel mit
  Face-ID-/Touch-ID-Schaltern pro Konto, gekoppelte Geräte, die die Kontoliste teilen können, und
  Gast-Sitzungen, die nichts auf dem Gerät speichern.
- ✅ Oberflächensprachen: Englisch, Vereinfachtes Chinesisch, Japanisch, Hindi, Koreanisch, Russisch
  und Deutsch. Die App startet in der Systemsprache, wenn sie eine der sieben ist, und folgt ihr,
  bis du eine Sprache wählst. Ein Globus und ein Sprach-Aufklappmenü sitzen oben auf dem
  Anmeldebildschirm, und eine Sprachauswahl ist in Darstellung; die Wahl wird auf dem Gerät
  gespeichert. Datum, Uhrzeit und Zahlen folgen der gewählten Sprache. Oberflächentexte, der
  Einrichtungsbildschirm, Canvas, Update-Hinweise und Fehlermeldungen der Oberfläche sind übersetzt;
  Fehlermeldungen aus dem Rust-Backend sind weiterhin auf Englisch. Übersetzte READMEs für jede
  Sprache stehen unter [Andere Sprachen](#andere-sprachen).
- ✅ Ein Beispieldaten-Vorschaumodus, um sich ohne Konto umzusehen.
- ✅ Frühe iPhone- und Android-Builds derselben Oberfläche: eine schwebende Tab-Leiste, ein Bereich
  nach dem anderen für Aufgaben, Nachrichten und Mitteilungen, eine telefonförmige Anmeldeseite und
  Aktualisieren durch Herunterziehen. Auf iOS wird die Tab-Leiste mit dem Liquid-Glass-Material des
  Systems gezeichnet.
- ✅ Face ID auf einem iPhone und Touch ID auf einem Mac, benannt nach der Biometrie, die das Gerät
  tatsächlich hat, mit der gespeicherten Sitzung im Schlüsselbund der Plattform.
- ✅ **Konfiguration teilen** über das lokale Netzwerk oder als JSON-Datei exportieren und
  importieren: Design, Farben, lokale Namen und Bilder reisen mit; nichts von deinem Daymap-Konto.
- ✅ Ein seitlich gehaltenes Telefon bekommt das Laptop-Layout statt des Telefon-Layouts.
- ✅ Eine Codebasis, die für macOS, Windows, Linux, iPhone und Android baut.

Für spätere Sitzungen geplant:

- ☐ Native Desktop-Benachrichtigungen für neue Aufgaben, Nachrichten und Mitteilungen.
- ☐ Kontakt-Export (CSV).
- ☐ Optionales Verhalten für Menüleiste / Tray.
- ☐ Reichhaltigere Anhänge-Vorschauen in Nachrichten.
- ☐ Eine Web-Version, die ohne Installation im Browser läuft, und eine optionale selbst gehostete
  Version, die eine Schule oder ein Benutzer auf einem eigenen Server betreiben kann.

Siehe [TODO.md](../../TODO.md) für die vollständige Arbeitsliste, einschließlich gemeldeter Fehler
und Plattform-Build-Ziele.

## Entwicklung

Anforderungen:

- Node.js 20 oder neuer.
- Rust 1.77.2 oder neuer.
- Die üblichen Tauri-Plattformvoraussetzungen. Unter Linux installiere WebKitGTK 4.1, libdbus,
  libsecret und die anderen Tauri-Build-Abhängigkeiten für deine Distribution; der CI-Workflow
  listet die Ubuntu-Pakete.
- macOS: Xcode-Kommandozeilenwerkzeuge.
- Windows: WebView2-Runtime (standardmäßig in aktuellem Windows 10/11 installiert) und die
  MSVC-Build-Tools.

Aus diesem Verzeichnis:

```bash
npm install
npm run tauri dev
```

Für eine reine Browser-Vorschau der Oberfläche:

```bash
npm run dev
```

Die Browser-Vorschau startet im Beispieldatenmodus. Die native Anmeldung ist außerhalb der
Desktop-Hülle absichtlich nicht verfügbar, weil sie die eingebettete Webview und die
Rust-Schlüsselbund-Brücke braucht.

### Installationsprogramme erstellen

```bash
npm run tauri build
```

Tauri schreibt Plattform-Pakete unter `src-tauri/target/release/bundle/`:

- Windows: NSIS `.exe` und MSI.
- Linux: `.deb` und `.AppImage` (abhängig von den installierten Bundler-Werkzeugen).
- macOS: `.app` und `.dmg`.

macOS-DMGs nutzen `src-tauri/assets/dmg-background.png`, 128 px große App-Symbole und ein kompaktes
560×320-Fenster zum Ziehen in den Programme-Ordner. Der Release-Workflow hält Tauris Finder-Layout
auf CI ausdrücklich aktiviert, damit diese Einstellungen in den veröffentlichten
Installationsprogrammen enthalten sind.

Windows- und Linux-Installationsprogramme sollten auf den jeweiligen Betriebssystemen oder über
den enthaltenen GitHub-Actions-Workflow erstellt werden. Der Workflow ist nur manuell auslösbar:
Starte **Build desktop and mobile apps** von `main` aus, um jedes Ziel zu bauen — macOS Apple
Silicon und Intel, Windows x64, ARM64 und 32 Bit, Linux x86_64 und ARM64 sowie ein Android-APK und
ein unsigniertes iOS-IPA. Lass `release_tag` leer für Testartefakte, oder setze es auf ein
Versions-Tag, um die Installationsprogramme und die Smartphone-Builds direkt an einer Version zu
veröffentlichen und dabei den passenden Abschnitt aus `CHANGELOG.md` als Text der Version zu
nutzen. Branch- und Tag-Pushes lösen keinen Build aus.

### Linux-Desktops und Kachel-Fensterverwaltungen

Das Fenster lässt sich jetzt bis auf 560×480 kacheln. Das liegt unter dem Desktop-Umbruchpunkt von
840 px, daher bekommt eine schmale Kachel absichtlich das kompakte Layout statt eines
abgeschnittenen Desktop-Layouts. Wenn das Fenster unter einem Wayland-Compositor wie Hyprland oder
Sway leer bleibt oder schwarz gezeichnet wird, liegt die Ursache in WebKitGTKs DMA-BUF-Renderer und
nicht in Daymap; starte es mit

```bash
WEBKIT_DISABLE_DMABUF_RENDERER=1 daymap
```

und füge, falls es sich weiterhin falsch verhält, auch `WEBKIT_DISABLE_COMPOSITING_MODE=1` hinzu.
Beides sind WebKitGTK-Schalter, daher funktionieren sie auch in der Zeile `Exec=` der
`.desktop`-Datei.

### Smartphone-Builds

iPhone und Android stammen aus demselben `src-tauri`-Projekt. `src-tauri/gen/apple` und
`src-tauri/gen/android` werden von Tauri erzeugt und sind nicht eingecheckt; führe daher das
passende `init` einmal pro Klon aus.

iPhone, mit installiertem Xcode:

```bash
npx tauri ios init
cd src-tauri && CI=true npx tauri ios build --ci --no-sign \
  --config '{"bundle":{"iOS":{"developmentTeam":"<TEAM_ID>"}}}'
```

`tauri ios init` füllt das erzeugte Projekt mit Tauris Platzhalter-Logo aus zwei Kreisen, und
nichts im Build ersetzt es; führe daher nach `init` `bash scripts/ios-icons.sh` im Repository-Stamm
aus (der Workflow macht dasselbe), sonst wird das IPA mit dem Standardsymbol installiert.

Das schreibt ein unsigniertes `src-tauri/gen/apple/build/arm64/Daymap.ipa`, ohne ein Apple-Konto zu
brauchen. Das IPA installiert sich erst, wenn es signiert ist; füge daher deine Apple-ID (oder ein
Provisioning-Profil) in Xcode hinzu und baue mit gesetztem `bundle.iOS.developmentTeam` statt
`--no-sign`; ohne eines meldet Xcode `No Account for Team`.

Android, mit JDK 21 und einem Android-SDK (Plattformwerkzeuge, eine Plattform, Build-Tools und das
NDK):

```bash
export JAVA_HOME=/path/to/jdk-21 ANDROID_HOME=$HOME/Library/Android/sdk \
  NDK_HOME=$ANDROID_HOME/ndk/<version>
npx tauri android init
bash scripts/android-icons.sh
npx tauri android build --apk --target aarch64
```

`scripts/android-icons.sh` läuft nach `init` (der Workflow macht dasselbe). Neben dem Kopieren der
Launcher-Symbole fügt es dem erzeugten Manifest `CHANGE_WIFI_MULTICAST_STATE` hinzu, damit Android
die Kopplungs- und Konfigurations-Sync-Broadcasts zustellt, und setzt `targetSdk` auf 36, während
gegen API 37 kompiliert wird: Android 17 blockiert lokalen Netzwerkverkehr für API-37-Apps, bis eine
Laufzeitberechtigung erteilt ist, die Daymap noch nicht anfragt.

Tauris Umgebungsprüfung sucht `cmdline-tools/bin/sdkmanager`, das aktuelle cmdline-tools nur unter
`latest/bin` mitliefern; zeige mit einem kurzen Wrapper-Skript auf die echte Binärdatei.
Release-APKs kommen unsigniert heraus; führe daher `zipalign -f 4` und dann
`apksigner sign --ks <keystore>` aus, bevor du `adb install` nutzt. Ein Debug-Schlüssel ist zum
Testen in Ordnung.

Der Build-Workflow erzeugt auch beide Smartphone-Builds: ein universelles Android-APK (arm64-,
armv7- und x86_64-Code in einer Datei, `minSdkVersion` 24 — Android 7.0 — und `targetSdkVersion` 36
aus dem erzeugten Gradle-Projekt, signiert mit den APK-Signaturschemata v2 und v3, die Android 7.0
bereits liest) und ein unsigniertes iOS-IPA mit Deployment-Ziel 15.0. Sie werden bei jedem Lauf als
Workflow-Artefakte hochgeladen und an die Version angehängt, wenn `release_tag` gesetzt ist. Ohne
die Geheimnisse `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` und
`ANDROID_KEY_PASSWORD` wird das APK mit einem Wegwerf-Schlüssel signiert, was zum Testen in Ordnung
ist, aber nicht zur Verteilung.

Die Smartphone-Oberfläche wurde noch nicht auf Hardware ausgeführt; der **Verifizierungsstatus**
unten hält fest, was geprüft wurde und was nicht.

### Update-Prüfung

Die Desktop-App fragt beim Start und wenn du in den Einstellungen **Nach Aktualisierungen suchen**
wählst die öffentliche GitHub-Releases-API nach der neuesten veröffentlichten Version. Ist das Tag
neuer als die laufende Version, bietet die App das passende Installationsprogramm für die aktuelle
Plattform an. Sie fragt außerdem die Rust-Seite nach der Architektur des Computers, sodass eine
Version mit mehreren Installationsprogrammen das für diese Maschine gebaute anbietet.

Das Update-Banner wird von einem Schalter **Aktualisierungsmeldungen** in Einstellungen →
Aktualisierungen gesteuert, der standardmäßig aus ist. Ist er an, wird eine Version einmal
angekündigt und nichts erscheint erneut, bis eine neuere Version veröffentlicht wird; die
angekündigte Version wird pro Daymap-Konto gemerkt. Ist er aus, wird ein Update nur erwähnt, wenn
du **Nach Aktualisierungen suchen** drückst.

Daymap lädt das Installationsprogramm in deinen Downloads-Ordner herunter und zeigt
Byte-/Prozentfortschritt im Update-Banner und in den Einstellungen. Es prüft die Datei gegen
GitHubs SHA-256-Prüfsumme des Assets, wenn eine angegeben ist. Wenn der Download fertig ist, öffnet
Daymap das Installationsprogramm mit dem Betriebssystem und beendet sich, damit das
Installationsprogramm es ersetzen kann.

Auf macOS öffnet dies das DMG. Wenn macOS fragt, ob Daymap auf deinen Downloads-Ordner zugreifen
darf, wähle Erlauben. Ziehe Daymap in den Programme-Ordner, ersetze die alte Kopie und öffne es
dann erneut. Auf Windows und Linux folge den Eingabeaufforderungen des Installationsprogramms oder
Pakets und öffne Daymap dann erneut. Ist kein passendes Installationsprogramm verfügbar, öffnet
Daymap stattdessen die GitHub-Release-Seite.

Auf einem iPhone oder Android-Telefon gibt es kein Installationsprogramm zum Ausführen, daher
fragt die App nur, ob sie die Release-Seite öffnen soll, und tut das im Browser, wenn du zustimmst.
Ein Smartphone-Build zu aktualisieren bedeutet, den neuen Build selbst zu installieren. Der Link
wird über Tauris Opener-Plugin geöffnet, das die URL an den Systembrowser übergibt; die
`open`-Crate startet einen Desktop-Befehl und scheitert auf einem Telefon.

Dieser Ablauf verlässt sich auf GitHubs HTTPS und die Sicherheit des Release-Kontos. Er prüft keine
app-eigene Update-Signatur, führe daher nur Releases aus, die aus diesem Repository veröffentlicht
wurden. GitHubs nicht authentifizierte API erlaubt 60 Anfragen pro Stunde und IP; normale Nutzung
ist eine Anfrage pro Start oder manueller Prüfung.

Um ein Update zu veröffentlichen, erhöhe die Version in `package.json`, `src-tauri/Cargo.toml` und
`src-tauri/tauri.conf.json`, verschiebe die relevanten Einträge aus `CHANGELOG.md` unter die neue
Version und committe und pushe dann `main`. Starte **Build desktop and mobile apps** von `main` aus
mit `release_tag` auf das passende Versions-Tag gesetzt. Der Workflow veröffentlicht die
Installationsprogramme und erstellt die Version, die die App anbieten wird.

### Anmeldung und Sicherheit

- Das Passwort wird nur auf der Daymap-/EdPass-Seite der Schule in der eingebetteten Webview
  eingegeben.
- Zugriffs- und Refresh-Token bleiben in Rust. Die React-Schicht erhält nur Profil-/Dashboard-Daten.
- Die Sitzung wird als ein JSON-Wert im Schlüsselbund des Betriebssystems gespeichert.
- Unter macOS und iOS fragt das erneute Öffnen einer gespeicherten Sitzung nach der Biometrie des
  Geräts, wenn eine eingerichtet ist — Touch ID auf einem Mac, Face ID auf einem iPhone — mit dem
  Gerätecode oder Anmeldepasswort als System-Fallback. Der Schalter in den Einstellungen ist nach
  dieser Biometrie benannt und schaltet das aus; er ist standardmäßig an. Ohne Biometrie wird die
  normale Schlüsselbund-Abfrage genutzt. Dies ist eine Entsperrung auf App-Ebene; der Schlüsselbund
  schützt weiterhin die gespeicherten Token.
- Unter iOS wird die Sitzung im iOS-Schlüsselbund gespeichert. Android hat keinen Schlüsselbund, den
  `keyring` nutzen kann, daher hält ein Android-Build die Sitzung in einer Datei im privaten
  Datenordner der App (Modus 0600). Sie übersteht einen Neustart und wird beim Abmelden entfernt,
  ist aber nicht so geschützt wie ein Schlüsselbund-Eintrag: Alles, was die privaten Daten der App
  lesen kann, kann sie lesen.
- Ein Canvas-Token wird nur an Anfragen für die während der Einrichtung eingegebene Canvas-Adresse
  angehängt. Eine Kursdatei, die Canvas über einen vorsignierten Speicherlink liefert, wird ohne es
  heruntergeladen, und Downloads sind auf 200 MB begrenzt.
- Ein Canvas-Zugriffstoken wird in einem eigenen Schlüsselbund-Eintrag getrennt von der
  Daymap-Sitzung gespeichert, sodass das Verbinden oder Entfernen des einen das andere nie berührt.
  Es wird nur an die während der Einrichtung eingegebene Canvas-Adresse gesendet, und eine Adresse,
  die kein HTTPS ist, wird abgelehnt. Unter Android, wo es kein Schlüsselbund-Backend gibt, fällt es
  auf eine Datei im privaten Datenordner der App zurück, so wie die Daymap-Sitzung.
- **Konfiguration teilen** spricht nur mit dem anderen Gerät im selben Netzwerk; nichts wird an
  Daymap oder an einen Server gesendet. macOS und iOS fragen beim ersten Mal nach der Berechtigung
  für das lokale Netzwerk, und macOS 15 und später listen die App unter Systemeinstellungen →
  Datenschutz & Sicherheit → Lokales Netzwerk. Der Android-Build zielt auf API 36, sodass lokale
  Netzwerk-Broadcasts die normale Internet-Berechtigung nutzen, und sein Manifest fordert
  `CHANGE_WIFI_MULTICAST_STATE` an, damit der Wi-Fi-Stack sie zustellt. Eine Erhöhung auf API 37
  später braucht zuerst eine `ACCESS_LOCAL_NETWORK`-Laufzeitberechtigungsanfrage.
- Einstellungen → **Schlüsselbund und Cache leeren** meldet dich ab, entfernt die gespeicherte
  Sitzung aus dem Schlüsselbund des Betriebssystems und löscht alle Offline-Daten. Dein
  Daymap-Konto wird nicht geändert.
- Die App protokolliert keine Token. Schlüsselbund-Fehler werden lokal gemeldet, ohne den Inhalt der
  Sitzung auszugeben.
- Die HTTPS-Prüfung nutzt den Zertifikatsspeicher des Betriebssystems, einschließlich privater CAs,
  die von manchen Schulen installiert werden. Ein Windows- oder Linux-Rechner muss dieser CA
  ebenfalls vertrauen. Auf iPhone und Android nutzt die App stattdessen den gebündelten
  Mozilla-Root-Speicher, weil der Systemspeicher von dort nicht gelesen werden kann; eine Schule
  mit privater CA braucht ihr Zertifikat daher im Bundle für einen Smartphone-Build.
- Linux braucht einen funktionierenden Secret-Service-Anbieter (GNOME Keyring, KWallet mit
  Secret-Service-Brücke oder gleichwertig). Ohne einen kann die App für die aktuelle Sitzung noch
  laufen, aber die Anmeldung nicht über Neustarts hinweg speichern.

Der OIDC-Callback wird vom Navigations-Handler der nativen Webview erkannt. Drittanbieter-SSO-Anbieter,
die ein separates Popup-Fenster öffnen, können zusätzliche Behandlung brauchen; das muss gegen den
Identitätsanbieter jeder Schule getestet werden.

### Architektur

```text
src/                 React-Oberfläche
  App.tsx            Sitzungslebenszyklus und Authentifizierungsereignisse
  components/        Anmeldung, Hülle, Übersicht, Aufgaben, Nachrichten, Mitteilungen, Stundenplan, Darstellung
  appearance.ts      Design-Presets, eigene Farbverläufe und Hintergrunddefinitionen
  localProfile.ts    Namen, Symbole, Farben und Oberflächeneinstellungen pro Konto
  profilePhoto.ts    Verkleinern von lokalem Avatar und Hintergrundbild
  messageRecipients.ts  Empfänger, aus Daymaps Gesendet-an-Text gelesen
  dates.ts           Daymap-Datumsparser und Anzeigehelfer
  i18n.ts            Sprachspeicher der Oberfläche, Übersetzungssuche und Gebietsschema-Formatierung
  locales/           Oberflächentext auf Englisch, Chinesisch, Japanisch, Hindi, Koreanisch, Russisch, Deutsch
  demo.ts            Beispiel-Dashboard
  updater.ts         GitHub-Release-Prüfungen, Download-Fortschritt und Übergabe an das Installationsprogramm
  configShare.ts     Konfigurationsdokument, Teilen im lokalen Netzwerk und per Datei
  useNarrowScreen.ts der Smartphone-Umbruchpunkt, geteilt mit dem CSS
  nativeTabBar.ts    versorgt die iOS-Liquid-Glass-Tab-Leiste mit Bereichen, Akzent und Abzeichen

src-tauri/src/
  auth.rs            Discovery, PKCE, Anmeldefenster, Token-Aktualisierung, Schlüsselbund
  api.rs             authentifizierte Daymap-Anfragen und Dashboard-Normalisierung
  assignments.rs     Aufgabendetails, Materialien, Downloads und Arbeits-Uploads
  messages.rs        Nachrichtenordner, Threads, Kontakte, Antworten, Verfassen und Anhänge
  updates.rs         Update-Download, Fortschrittsereignisse, Start des Installationsprogramms und App-Beenden
  cache.rs           kontobezogener Offline-Cache: Dashboard, Wochen, Klassen, Dateien, Nachrichten
  prefetch.rs        Hintergrund-Füllen naher Wochen und Klassenübersichten im Leerlauf
  touch_id.rs        LocalAuthentication-Entsperrung (Touch ID unter macOS, Face ID unter iOS)
  share.rs           Konfigurationsteilen über UDP/TCP im lokalen Netzwerk und in eine Datei
  models.rs          mit dem Frontend geteilte Brückenmodelle
```

Die API-Aufrufe macht Rust statt des Browsers, sodass die Webview nie Bearer-Token verarbeitet und
die Daymap-Endpunkte keine Browser-CORS-Unterstützung brauchen.

### Verifizierungsstatus

Lokal auf macOS verifiziert:

- `npm run build` (TypeScript- und Vite-Produktionsbuild).
- `cargo check` für das Rust-Backend.
- macOS-Keychain-Roundtrip über `keyring` (schreiben, lesen und löschen).
- Discovery gegen einen Daymap-Host einer Schule gelingt mit dem Vertrauensspeicher des
  Betriebssystems.
- `npx tauri build --debug --no-bundle`.
- `npx tauri build --debug` erzeugte ein macOS-App-Bundle und DMG auf dem lokalen Rechner.
- Gestalteter macOS-DMG-Build mit 560×320-Finder-Fenster, 128-px-Symbolen, Pfeil-Hintergrund und
  App-/Programme-Positionen, angewendet unter `CI=true`.
- Browser-Beispielmodus: Übersicht, Aufgaben, Nachrichten, Mitteilungen, Stundenplan, Darstellung und
  Einstellungen wurden ohne Konsolenfehler oder horizontales Überlaufen dargestellt, und alle zehn
  Designs plus der eigene Farbverlaufs-Editor wurden geprüft; Zustände zum Verfassen und für
  Nachrichtendetails wurden ebenfalls geprüft.
- Oberflächensprachen: Das Wechseln zwischen allen sieben Sprachen in der Browser-Vorschau
  aktualisierte Seitenleiste, Seitenüberschriften, Datum, Uhrzeit und Zahlen und behielt die Wahl
  nach einem Neuladen. Alle sieben Sprachen wurden auf jeder Seite, bei den Darstellungs-Karten, der
  Canvas-Vorschau und dem Einrichtungsbildschirm geprüft, der in der Browser-Vorschau über
  **Vorschau beenden** erreichbar ist.
- Die Screenshots der README und der übersetzten READMEs wurden aus der Browser-Vorschau im
  Beispieldatenmodus mit 1440×900 aufgenommen, mit einem festen Zufalls-Seed, sodass jede Sprache und
  jedes Design dieselben erfundenen Namen, Klassen, Aufgaben und Nachrichten zeigt. Sie decken jede
  Seite, den Einrichtungsbildschirm, Canvas, Darstellung und jedes Preset-Design in allen sieben
  Sprachen ab. Der Einrichtungsbildschirm zeigt den Anmeldehinweis der Browser-Vorschau, den die
  Desktop- und Smartphone-Builds nicht zeigen.
- Update-Prüfungen gegen die echte GitHub-Version, einen aktuellen Zustand und eine simulierte
  neuere Version mit dem passenden Plattform-Download-Label und Installer-URL.
- Nativer macOS-Update-Download/Fortschritt, Übergabe nach vollständiger Prüfsumme, DMG-Einbindung
  und Beenden mit einem lokalen Test-Build, der eine ältere Version meldete, sodass v0.1.2 als Update
  erschien.
- Echte Anmeldung: Dashboard, Aufgaben, Stundenplan, Mitteilungen und Nachrichten laden mit einem
  echten Konto.
- Darstellung mit einem echten Konto, einschließlich der Lehrkraft- und Nachrichtenabsender-Listen in
  **Nachrichtennamen und Farben** und des Empfänger-Dialogs der Nachricht mit Empfängern, die Daymap
  nur mit Namen zurückgibt.
- Das unsignierte iOS-IPA und das Android-arm64-APK bauen aus diesem Baumbestand; die Binärdatei
  enthält die Biometrie-, Teilen- und Update-Befehle und die iOS-`Info.plist`-Schlüssel, und die
  gepackte macOS-App enthält die Teilen-Befehle und `NSLocalNetworkUsageDescription`.

Hier nicht verifiziert:

- Das Daymap-Profilbild. Daymap hat keine dokumentierte Bild-Route, daher prüft die App den
  Kontodatensatz auf einen Link und dann eine Handvoll wahrscheinlicher mobiler API-Routen; ob eine
  Schule eine davon beantwortet, ist unbekannt, bis ein echtes Konto es versucht. Der Schalter, die
  Überschreibung durch ein lokales Bild und die zwischengespeicherte Kopie sind unabhängig von dieser
  Route und funktionieren in jedem Fall.
- Nachrichtenanhänge von Anfang bis Ende: Der Upload nutzt Daymaps SAS-Ablauf, aber der genaue
  Zweckname und das Anhangsfeld sind abgeleitet und brauchen ein echtes Senden zur Bestätigung.
- Ein vollständiger Aufgaben-Upload von Anfang bis Ende (die Korrektur der Aufgabendetail-Antwort
  wurde gebaut, aber das Senden von Schülerarbeiten braucht eine Datei, die du bereit bist abzugeben).
- Windows- und Linux-Kompilierung und Installationsprogramme. Baue sie über den enthaltenen Workflow
  oder auf nativen Maschinen.
- Verfügbarkeit des Linux Secret Service zur Laufzeit.
- Irgendetwas auf einem Telefon: Face ID, die Berechtigungsabfrage für das lokale Netzwerk und ein
  Broadcast zwischen zwei Geräten, die Update-Abfrage, die Liquid-Glass-Tab-Leiste und das
  Querformat-Layout.
- Android über *es installiert sich und öffnet sich* hinaus: Ein Samsung-Test verhielt sich
  weiterhin nicht richtig, daher wurden der Sitzungsspeicher und das Wi-Fi-Multicast-Lock, die oben
  beschrieben sind, ohne Gerät zur Bestätigung gebaut. Anmeldung, Merken der Sitzung und Koppeln oder
  Synchronisieren mit einem anderen Gerät bleiben auf Android unverifiziert, ebenso das
  Launcher-Symbol, die Tab-Leiste und das Telefon-Layout.
- Ein Ende-zu-Ende-Upgrade über den In-App-Updater in der aktuellen Versionsreihe. Der native
  Download, Fortschritt, DMG-Einbindung und Beenden wurden mit einem lokalen Test-Build gegen v0.1.2
  geübt; spätere Upgrades wurden hier nicht erneut ausgeführt.

### Datenschutzprüfung

Commits und Pushes werden auf Zugangsdaten, persönliche Angaben und die Namen und Codes gescannt,
die in `scripts/sensitive-terms.local` aufgeführt sind:

```bash
scripts/install-hooks.sh                            # once per clone
python3 scripts/sensitive_gate.py --staged          # what pre-commit runs
python3 scripts/sensitive_gate.py --all-history     # what pre-push and CI run
```

Die Begriffsliste ist gitignoriert, sodass die Identitäten, die sie schützt, nie ins Repository
gelangen. Der Workflow `Sensitive data gate` wiederholt den Scan bei jedem Push auf `main`, auch bei
umgangenen Hooks.
