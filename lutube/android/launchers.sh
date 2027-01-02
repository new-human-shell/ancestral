#!/usr/bin/env bash
# Keep Ancestral below its old 96 MiB updater ceiling. Only install the four
# executables through Android's package installer. The separately signed
# runtime is verified and unpacked on the first LuTube download.
set -euo pipefail
apk=$(realpath "$1")
cache=$(realpath -m build/lutube)
mkdir -p "$cache"
cd "$cache"
base=https://repo.maven.apache.org/maven2/io/github/junkfood02/youtubedl-android
fetch() {
    if ! echo "$2  $1.aar" | sha256sum -c --status 2>/dev/null; then
        curl -fsSL --retry 3 --proto '=https' "$base/$1/0.18.1/$1-0.18.1.aar" -o "$1.aar"
        echo "$2  $1.aar" | sha256sum -c -
    fi
}
fetch library 579b5fb480892b1abc2b218c2089699d52759cc8d7ba256bf876453f0365faef
fetch ffmpeg 0a87ffa6cf912b0fe76c1a99b9107f543ee2f247935fae2c71f0822eb7bc5f49
python3 - "$apk" <<'PY'
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import sys
with ZipFile(sys.argv[1],'a') as out, ZipFile('library.aar') as lib, ZipFile('ffmpeg.aar') as ff:
    # Keep the small Python launchers across ABIs so non-ARM64 devices
    # including Android emulators can still install and run Ancestral.
    for abi in ('arm64-v8a','armeabi-v7a','x86','x86_64'):
        for name in (['python','qjs','ffmpeg','ffprobe'] if abi=='arm64-v8a' else ['python']):
            source = ff if name.startswith('ff') else lib
            path = f'{abi}/lib{name}.so'
            data = source.read('jni/'+path)
            assert data.startswith(b'\x7fELF')
            out.writestr(ZipInfo('lib/'+path), data, compress_type=ZIP_DEFLATED, compresslevel=9)
PY
