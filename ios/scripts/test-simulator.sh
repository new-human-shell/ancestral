#!/bin/bash
set -eu -o pipefail
cd "$(dirname "$0")/.."
derived="$1"
if ! device="$(python3 scripts/choose-simulator.py)"; then
    xcodebuild -downloadPlatform iOS
    device="$(python3 scripts/choose-simulator.py)"
fi
if ! xcrun simctl boot "$device"; then
    xcrun simctl list devices booted | grep -F "$device"
fi
xcrun simctl bootstatus "$device" -b
args=(-project Ancestral.xcodeproj -scheme Ancestral -configuration Debug
      -destination "platform=iOS Simulator,id=$device" -derivedDataPath "$derived"
      -parallel-testing-enabled NO)
xcodebuild "${args[@]}" build-for-testing
xcrun simctl install "$device" "$derived/Build/Products/Debug-iphonesimulator/Ancestral.app"
data="$(xcrun simctl get_app_container "$device" org.rootenterprise.ancestral data)"
python3 - "$data" <<'PY'
import json, sys
from pathlib import Path
voice = {"version": 1, "guidance": "Calls me Finch and notices the trees.", "lines": [
    "Finch, the " + tree + " has new leaves." for tree in ("elm","oak","lime","birch","ash","beech","pear","pine")
]}
family = {"version": 1, "profile": {"id": "self", "name": "Avery"},
          "members": [{"id":"rowan","name":"Rowan","relation":"Wife","voice": voice}],
          "projects": [], "settings": {}, "drafts": {}}
directory = Path(sys.argv[1]) / "Library/Application Support/Ancestral"
directory.mkdir(parents=True, exist_ok=True)
(directory / "family-store.json").write_text(json.dumps({"family":json.dumps(family)}))
PY
xcodebuild "${args[@]}" -resultBundlePath "$derived/AncestralUITests.xcresult" test-without-building
