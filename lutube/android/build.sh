#!/usr/bin/env bash
# Build from the Ancestral checkout, supplying the LD0 native/ytdl directory.
# Copy only the runtime and native binaries, never YTDL's UI, identity or classes.
set -euo pipefail
output=$(realpath -m "${1:?output.apk}")
backend=$(realpath "${2:?path to native/ytdl}")
code=${3:-10}
version=${4:-1.8.0}
[[ "$code" =~ ^[1-9][0-9]*$ && "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]
cd "$(dirname "$0")/../.."
sdk=${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}
platform=${ANDROID_JAR:-"$sdk/platforms/android-35/android.jar"}
tools=${BUILD_TOOLS:-"$sdk/build-tools/35.0.0"}
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$(dirname "$output")" "$tmp"/{classes,dex,assets,res/mipmap-nodpi,res/mipmap-anydpi-v26}
bash "$backend/build.sh" "$tmp/engine.apk"
test -s app/src/main/assets/lutube/catalog.json
test -s app/src/main/assets/lutube/player.html
test -s app/src/main/assets/lutube/parent-prompts.js
cp -R app/src/main/assets/lutube "$tmp/assets/"
cp "$tmp/assets/lutube/icon.png" "$tmp/res/mipmap-nodpi/lutube.png"
cp lutube/android/lutube_adaptive.xml "$tmp/res/mipmap-anydpi-v26/"
sed -E "s/versionCode=\"[0-9]+\"/versionCode=\"$code\"/;s/versionName=\"[0-9.]+\"/versionName=\"$version\"/" \
    lutube/android/AndroidManifest.xml > "$tmp/AndroidManifest.xml"
"$tools/aapt2" compile --dir "$tmp/res" -o "$tmp/res.zip"
"$tools/aapt2" link --manifest "$tmp/AndroidManifest.xml" -I "$platform" -A "$tmp/assets" \
    -o "$tmp/base.apk" "$tmp/res.zip"
java -m jdk.compiler/com.sun.tools.javac.Main -source 8 -target 8 -encoding UTF-8 -Xlint:-options \
    -bootclasspath "$platform:$tools/core-lambda-stubs.jar" -d "$tmp/classes" \
    app/src/main/java/org/rootenterprise/ancestral/LuTube*.java
"$tools/d8" --min-api 29 --lib "$platform" --output "$tmp/dex" "$tmp"/classes/org/rootenterprise/ancestral/*.class
python3 - "$tmp" <<'PY'
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import sys
tmp = Path(sys.argv[1])
with ZipFile(tmp/'engine.apk') as src, ZipFile(tmp/'base.apk','a',ZIP_DEFLATED) as out:
    out.write(tmp/'dex/classes.dex','classes.dex')
    for name in ['assets/runtime.zip'] + [f'lib/arm64-v8a/lib{n}.so' for n in ('python','qjs','ffmpeg','ffprobe')]:
        out.writestr(src.getinfo(name), src.read(name))
PY
"$tools/zipalign" -f 4 "$tmp/base.apk" "$output"
"$tools/zipalign" -c 4 "$output"
"$tools/aapt" dump badging "$output" | grep -E '^package:|^native-code:|^launchable-activity:'
