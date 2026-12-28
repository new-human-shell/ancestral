#!/usr/bin/env bash
# Rebuild the platform sizes from the cabin and standing sprites.
set -eu
cd "$(dirname "$0")/.."
catalog=ios/Ancestral/Assets.xcassets
mipmap=app/src/main/res/mipmap-xxxhdpi
scale() {
  magick "$src" -alpha off -sample "$1x$1" -depth 8 -strip -define png:exclude-chunks=time,date "PNG24:$2"
}
for i in {0..11}; do
  src=app/src/main/assets/art/icon$i.png
  name=Alt$i
  resource=ic_launch_$i
  if [[ $i == 0 ]]; then
    name=AppIcon
    resource=ic_launcher
    scale 512 desktop/electron/icon.png
    scale 180 ios-web/apple-touch-icon.png
  else
    mkdir -p "$catalog/$name.appiconset"
    cp "$catalog/AppIcon.appiconset/Contents.json" "$catalog/$name.appiconset/"
  fi
  scale 1024 "$catalog/$name.appiconset/Ancestral.png"
  scale 192 "$mipmap/$resource.png"
done
