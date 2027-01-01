#!/bin/bash
# Compile only LAME's portable encoder. No decoder, assembly, CLI, or host configure.
set -euo pipefail
mkdir -p "$1/include" "$2/Notices/LAME"
dest=$(cd "$1" && pwd)
notices=$(cd "$2/Notices/LAME" && pwd)
case "$3" in
    iphoneos) target=arm64-apple-ios16.0 ;;
    iphonesimulator) target=$(uname -m)-apple-ios16.0-simulator ;;
    macosx) target=$(uname -m)-apple-macosx14.0 ;;
    *) echo "Unexpected platform" >&2; exit 1 ;;
esac
sdk=$(xcrun --sdk "$3" --show-sdk-path)
cd "$dest"
tarball=lame-3.100.tar.gz
hash=ddfe36cab873794038ae2c1210557ad34857a4b6bdc515785d1da9e175b1da1e
for url in https://downloads.sourceforge.net/project/lame/lame/3.100 https://distfiles.macports.org/lame https://sources.buildroot.net/lame; do
    if curl --fail --silent --show-error --location --retry 2 --max-time 60 --proto '=https' "$url/$tarball" -o "$tarball" &&
       echo "$hash  $tarball" | shasum -a 256 -c -; then break; fi
done
echo "$hash  $tarball" | shasum -a 256 -c -
tar -xzf "$tarball"
cp lame-3.100/{COPYING,LICENSE,README} "$notices"
cp lame-3.100/include/lame.h include/
# LP64 on all supported Apple platforms.
cat > config.h <<'HEADER'
#pragma once
#include <stdint.h>
#define LAME_LIBRARY_BUILD 1
#define HAVE_INTTYPES_H 1
#define HAVE_STDINT_H 1
#define STDC_HEADERS 1
#define HAVE_ERRNO_H 1
#define HAVE_FCNTL_H 1
#define HAVE_LIMITS_H 1
#define SIZEOF_SHORT 2
#define SIZEOF_INT 4
#define SIZEOF_LONG 8
#define SIZEOF_LONG_LONG 8
#define SIZEOF_FLOAT 4
#define SIZEOF_DOUBLE 8
#define VERSION "3.100"
typedef float ieee754_float32_t;
typedef double ieee754_float64_t;
typedef long double ieee854_float80_t;
HEADER

mkdir -p objects
cd objects
xcrun --sdk "$3" clang -target "$target" -isysroot "$sdk" -std=gnu11 -O2 \
    -DHAVE_CONFIG_H -DNDEBUG -fno-strict-aliasing -I.. -I../include \
    -c ../lame-3.100/libmp3lame/{VbrTag,bitstream,encoder,fft,gain_analysis,id3tag,lame,newmdct,presets,psymodel,quantize,quantize_pvt,reservoir,set_get,tables,takehiro,util,vbrquantize,version}.c
xcrun --sdk "$3" libtool -static -o ../libmp3lame.a ./*.o
