"""Select an installed iPhone, preferring the newest available iOS runtime."""
import json
import re
import subprocess

devices = json.loads(subprocess.check_output(["xcrun", "simctl", "list", "devices", "available", "-j"]))["devices"]
candidates = []
for runtime, group in devices.items():
    match = re.search(r"\.iOS-(\d+(?:-\d+)*)$", runtime)
    if not match:
        continue
    version = tuple(int(part) for part in match[1].split("-"))
    for device in group:
        if device["name"].startswith("iPhone") and device.get("isAvailable", True):
            candidates.append((version, device["name"], device["udid"]))
if not candidates:
    raise SystemExit("No installed iPhone simulator")
print(max(candidates)[2])
