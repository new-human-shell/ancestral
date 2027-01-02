#!/bin/bash
# Standalone device package with the same UI and pinned YTDL runtime as Ancestral.
set -euo pipefail
src=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$src/../.." && pwd)
runtime="$root/ios/scripts/tubes/Runtime"
assets="$root/app/src/main/assets/lutube"
out="${RUNNER_TEMP:-$PWD}"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
app="$work/Payload/LuTube.app"
sdk=$(xcrun --sdk iphoneos --show-sdk-path)
target=arm64-apple-ios17.0
slice="$work/runtime/slice"
mkdir -p "$app/Homestead" "$out"
cp -R "$assets" "$app/Homestead/lutube"
cp "$src/Info.plist" "$app/"
plutil -replace CFBundleVersion -string "${GITHUB_RUN_NUMBER:-1}" "$app/Info.plist"
plutil -lint "$app/Info.plist"
for spec in '120 Icon60@2x' '180 Icon60@3x' '76 Icon76' '152 Icon76@2x' '167 Icon83@2x'; do
    size=${spec% *}
    sips -z "$size" "$size" "$assets/icon.png" --out "$app/${spec#* }.png" >/dev/null
done
python3 - "$assets" <<'PY'
from pathlib import Path
import json, re, sys
folder = Path(sys.argv[1])
for name in ('index.html', 'player.html', 'parent-prompts.js', 'catalog.js', 'catalog.json'):
    assert (folder / name).stat().st_size > 0, name
rows = json.loads((folder / 'catalog.json').read_text())
ids = [row['id'] for row in rows]
assert ids and len(ids) == len(set(ids)) and all(re.fullmatch(r'[A-Za-z0-9_-]{11}', x) for x in ids)
assert '__VIDEO_ID__' in (folder / 'player.html').read_text()
PY
python3 "$runtime/stage.py" "$work/runtime" "$app" iphoneos
xcrun --sdk iphoneos clang -target "$target" -isysroot "$sdk" -fobjc-arc -fblocks -Os \
    -F "$slice" -I "$slice/Python.framework/Headers" -c "$runtime/YTDLBridge.m" -o "$work/engine.o"
xcrun --sdk iphoneos swiftc -parse-as-library -swift-version 5 -Osize -target "$target" -sdk "$sdk" \
    -import-objc-header "$runtime/YTDLBridge.h" -F "$slice" -framework Python -framework JavaScriptCore \
    -Xlinker -rpath -Xlinker @executable_path/Frameworks \
    "$src/App.swift" "$root/ios/Ancestral/LuTube.swift" "$work/engine.o" -o "$app/LuTube"
test "$(lipo -archs "$app/LuTube")" = arm64
test -s "$app/Frameworks/Python.framework/Python"
test -s "$app/app/engine.py"
test -s "$app/app/yt_dlp/__init__.py"
(cd "$work" && zip -q -X -r LuTube-unsigned.ipa Payload)
unzip -tq "$work/LuTube-unsigned.ipa"
(( $(stat -f%z "$work/LuTube-unsigned.ipa") < 95 * 1024 * 1024 ))
mv "$work/LuTube-unsigned.ipa" "$out/"
