#!/bin/bash
# On macOS with Xcode. Argument 1 is the output directory; 2 is the temporary build directory.
set -eu -o pipefail
cd "$(dirname "$0")/.."
output="$1"
work="$2"
mkdir -p "$output" "$work/Payload" "$work/project/Ancestral"
xcrun swiftc Ancestral/SignedUpdate.swift scripts/check-update.swift -o "$work/check-update"
"$work/check-update"
for item in Ancestral AncestralUITests Ancestral.xcodeproj Build.xcconfig README.md scripts; do
    ditto --norsrc "$item" "$work/project/Ancestral/$item"
done
# The source export is independent of the native compile. Keep both archive
# checks and compare their generated music manifests before producing hashes.
(
    assets=../app/src/main/assets
    if [ -d Ancestral/Homestead ]; then assets=Ancestral/Homestead; fi
    ditto --norsrc "$assets" "$work/project/Ancestral/Ancestral/Homestead"
    python3 scripts/combine.py "$work/project/Ancestral/Ancestral/Homestead" --music-only
    (cd "$work/project" && /usr/bin/zip -qr "$output/Ancestral-Xcode.zip" Ancestral -x '*/xcuserdata/*' '*/__pycache__/*')
) &
project_pid=$!
trap 'wait "$project_pid" || true' EXIT
xcodebuild -project Ancestral.xcodeproj -scheme Ancestral -configuration Release \
    -destination 'generic/platform=iOS' -derivedDataPath "$work/device" CODE_SIGNING_ALLOWED=NO build
app="$work/device/Build/Products/Release-iphoneos/Ancestral.app"
test "$(lipo -archs "$app/Ancestral")" = "arm64"
test "$(/usr/libexec/PlistBuddy -c 'Print :DTPlatformName' "$app/Info.plist")" = iphoneos
# Verify what the asset catalog compiler emitted into the actual device bundle.
for index in {1..11}; do
    /usr/libexec/PlistBuddy -c "Print :CFBundleIcons:CFBundleAlternateIcons:Alt$index" "$app/Info.plist" >/dev/null
done
test -f "$app/Bridge.js"
test -s "$app/Frameworks/Python.framework/Python"
test -s "$app/app/engine.py"
test -s "$app/app/yt_dlp/__init__.py"
test -s "$app/Notices/LAME/COPYING"
test -f "$app/Homestead/farm-voice.js"
test -f "$app/Homestead/farm-game.js"
for index in {0..11}; do test -s "$app/Homestead/art/icon$index.png"; done
ditto --norsrc "$app" "$work/Payload/Ancestral.app"
(cd "$work" && /usr/bin/zip -qr "$output/Ancestral-unsigned.ipa" Payload)
wait "$project_pid"
trap - EXIT
cmp "$app/Homestead/six-music/remote.json" "$work/project/Ancestral/Ancestral/Homestead/six-music/remote.json"
# Both archives are tested independently before the publishing job downloads them.
unzip -tq "$output/Ancestral-unsigned.ipa"
unzip -tq "$output/Ancestral-Xcode.zip"
(cd "$output" && shasum -a 256 Ancestral-unsigned.ipa Ancestral-Xcode.zip > SHA256SUMS)
