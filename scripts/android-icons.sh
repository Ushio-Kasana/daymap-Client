#!/usr/bin/env bash
# Android launcher icons.
#
# `tauri android init` writes Tauri's placeholder logo into the generated
# project, and nothing in the Tauri build replaces it afterwards, so a fresh
# Android build shipped with the default two-circle icon. Run this after
# `tauri android init` (locally and in CI) to put the app's own artwork in.
#
# The PNGs in src-tauri/icons/android are committed, so this needs no image
# tooling: they are full-bleed squares generated from icons/app-icon.png, which
# is what Android wants for an icon it will mask to its own shape.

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

echo "Android launcher icons copied from src-tauri/icons/android"
