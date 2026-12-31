#!/usr/bin/env bash
# Regenerate the nine offline atlas sheets from the December 26 LuaLaTeX edition.
# To use a new edition, check the folios in farm-history-dog.js before changing the pin.
set -euo pipefail
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
if [ "$#" -gt 0 ]; then
  cp "$1" "$tmp/dynasty.pdf"
else
  curl -fsSL https://history.dog/history-dog.pdf -o "$tmp/dynasty.pdf"
fi
(
  cd "$tmp"
  echo '68b8e4126266d3b100a89de3bdc12c63c0651a3fb6222429184076c6f0043338  dynasty.pdf' | sha256sum -c -
  pdftocairo -png -r 96 -f 2 -l 82 dynasty.pdf p
  for n in {0..8}; do
    files=()
    for ((page=n*9+2; page<=n*9+10; page++)); do
      files+=("$(printf 'p-%02d.png' "$page")")
    done
    magick montage "${files[@]}" -tile 3x3 -geometry +0+0 -quality 81 "dynasty-$n.webp"
  done
)
cp "$tmp"/dynasty-*.webp app/src/main/assets/art/
