#!/usr/bin/env bash
# Android build fix-ups, run after `tauri android init`.
#
# 1. Launcher icons. `tauri android init` writes Tauri's placeholder logo into
#    the generated project, and nothing in the Tauri build replaces it
#    afterwards, so a fresh Android build shipped with the default icon. The
#    PNGs in src-tauri/icons/android are committed, so this needs no image
#    tooling.
# 2. Permissions. Pairing and the configuration sync listen for Wi-Fi
#    broadcasts, which Android only delivers while the app holds a Wi-Fi
#    multicast lock. That needs CHANGE_WIFI_MULTICAST_STATE in the manifest;
#    without it the lock throws and two devices on the same network look silent.
# 3. Target SDK. Tauri's current template targets Android 17 (API 37), where
#    local-network traffic is blocked by default until ACCESS_LOCAL_NETWORK is
#    granted at runtime. The app does not ask for that permission yet, so the
#    build targets API 36 (the normal INTERNET permission still allows LAN
#    broadcasts) while compiling against the API 37 platform. Move back to 37
#    once a runtime permission request is added.

set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
icons="$root/src-tauri/icons/android"
res="$root/src-tauri/gen/android/app/src/main/res"

if [ ! -d "$res" ]; then
  echo "No generated Android project at $res" >&2
  echo "Run 'npx tauri android init' first." >&2
  exit 1
fi

cp -R "$icons"/. "$res"/

# The template's unused placeholder layers would otherwise stay behind and
# still be listed as the app's adaptive icon on anything that looks for them.
rm -rf "$res/mipmap-anydpi-v26" "$res/values/ic_launcher_background.xml"
rm -f "$res"/drawable/ic_launcher_background.xml "$res"/drawable-v24/ic_launcher_foreground.xml
rm -f "$res"/mipmap-*/ic_launcher_foreground.png

manifest="$root/src-tauri/gen/android/app/src/main/AndroidManifest.xml"
node - "$manifest" <<'NODE'
const fs = require("fs");
const manifestPath = process.argv[2];
let xml = fs.readFileSync(manifestPath, "utf8");
const permissions = ["android.permission.CHANGE_WIFI_MULTICAST_STATE"];
const missing = permissions.filter((name) => !xml.includes(`android:name="${name}"`));
if (missing.length > 0) {
  if (!/<application\b/.test(xml)) {
    console.error("AndroidManifest.xml has no <application> tag");
    process.exit(1);
  }
  const lines = missing
    .map((name) => `    <uses-permission android:name="${name}" />`)
    .join("\n");
  xml = xml.replace(/<application\b/, `${lines}\n\n    <application`);
  fs.writeFileSync(manifestPath, xml);
}
NODE

gradle="$root/src-tauri/gen/android/app/build.gradle.kts"
node - "$gradle" <<'NODE'
const fs = require("fs");
const gradlePath = process.argv[2];
const before = fs.readFileSync(gradlePath, "utf8");
const next = before.replace(/(targetSdk\s*=\s*)\d+/, (_match, prefix) => `${prefix}36`);
if (next === before && !/targetSdk\s*=\s*36\b/.test(next)) {
  console.error("Could not find targetSdk in app/build.gradle.kts");
  process.exit(1);
}
if (next !== before) fs.writeFileSync(gradlePath, next);
NODE

echo "Android launcher icons copied, manifest permission added, targetSdk set to 36"
