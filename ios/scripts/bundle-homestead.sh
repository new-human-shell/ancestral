#!/bin/sh
set -eu
# The exported Xcode project includes its own copy of the shared app.
assets="$SRCROOT/Ancestral/Homestead"
if [ ! -d "$assets" ]; then
    assets="$SRCROOT/../app/src/main/assets"
fi
bundle="$TARGET_BUILD_DIR/$UNLOCALIZED_RESOURCES_FOLDER_PATH/Homestead"
test -f "$assets/index.html"
mkdir -p "$bundle"
rsync -a --delete "$assets/" "$bundle/"
python3 - "$bundle/app.js" "$MARKETING_VERSION" <<'PY'
import re, sys
from pathlib import Path
path = Path(sys.argv[1])
version = sys.argv[2]
assert re.fullmatch(r"\d+\.\d+\.\d+", version), version
path.write_text(path.read_text().replace("0.7.0", version))
PY
# The web and Xcode exports retain their individual modules. Ship a single
# copy in the native app to leave room for the offline recordings.
python3 "$SRCROOT/scripts/combine.py" "$bundle" --compact

# Keep compiler inputs outside the bundle. The family signer seals the nested
# frameworks later. Personal builds and the simulator sign them here.
app="$TARGET_BUILD_DIR/$UNLOCALIZED_RESOURCES_FOLDER_PATH"
tubes="$DERIVED_FILE_DIR/Tubes/bundle"
rsync -a "$tubes/" "$app/"
if [ "${CODE_SIGNING_ALLOWED:-YES}" != NO ]; then
    for framework in "$tubes"/Frameworks/*.framework; do
        /usr/bin/codesign --force --sign "${EXPANDED_CODE_SIGN_IDENTITY:--}" --timestamp=none "$app/Frameworks/${framework##*/}"
    done
fi
