#!/usr/bin/env bash
# iOS app icon.
#
# `tauri ios init` writes Tauri's placeholder two-circle logo into the generated
# Assets.xcassets, and nothing in the Tauri build replaces it afterwards, so a
# fresh IPA installed with the default icon. Run this after `tauri ios init`
# (locally and in CI) to put the app's own artwork in.
#
# The PNGs in src-tauri/icons/ios are committed and already match the template's
# Contents.json one filename for one, so this needs no image tooling: they are
# full-bleed squares scaled from icons/app-icon.png, which is what iOS wants for
# an icon it masks to its own rounded shape.

set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
icons="$root/src-tauri/icons/ios"
set="$root/src-tauri/gen/apple/Assets.xcassets/AppIcon.appiconset"

if [ ! -d "$set" ]; then
  echo "No generated iOS project at $set" >&2
  echo "Run 'npx tauri ios init' first." >&2
  exit 1
fi

# Contents.json comes from the template and lists every one of these files, so
# it is left alone; only the artwork is replaced.
cp "$icons"/*.png "$set"/

echo "iOS app icons copied from src-tauri/icons/ios"
