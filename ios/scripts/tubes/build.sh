#!/bin/bash
# Prepare YTDL's pinned runtime before Swift compilation, including for a
# personal build. The phone runs only the engine packaged inside the app.
set -euo pipefail
source_dir="$SRCROOT/scripts/tubes"
dest="$DERIVED_FILE_DIR/Tubes"
arch=${ARCHS%% *}
case "$PLATFORM_NAME" in
    iphoneos) target="arm64-apple-ios16.0" ;;
    iphonesimulator) target="$arch-apple-ios16.0-simulator" ;;
    *) echo "Unsupported platform $PLATFORM_NAME" >&2; exit 1 ;;
esac
mkdir -p "$dest"
rm -rf "$dest/bundle"
python3 "$source_dir/Runtime/stage.py" "$dest/runtime" "$dest/bundle" "$PLATFORM_NAME"
bash "$source_dir/MP3/build.sh" "$dest/mp3" "$dest/bundle" "$PLATFORM_NAME"
slice="$dest/runtime/slice"
xcrun --sdk "$PLATFORM_NAME" clang -target "$target" -isysroot "$SDKROOT" -fobjc-arc -fblocks -Os \
    -F "$slice" -I "$slice/Python.framework/Headers" -c "$source_dir/Runtime/YTDLBridge.m" -o "$dest/YTDLBridge.o"
xcrun --sdk "$PLATFORM_NAME" libtool -static -o "$dest/libTubes.a" "$dest/YTDLBridge.o" "$dest/mp3/libmp3lame.a"
{
    cat "$source_dir/Runtime/YTDLBridge.h"
    printf '\n#include "mp3/include/lame.h"\n'
} > "$dest/Bridge.h"
