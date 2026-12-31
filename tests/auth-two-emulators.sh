#!/usr/bin/env bash
# The runner has already booted the inviter. Use a separate writable data
# image for the invitee so even Android's system settings are independent.
set -euo pipefail
cd "$(dirname "$0")/.."
export ANDROID_SERIAL=emulator-5554 GUEST_SERIAL=emulator-5556
sdk="${ANDROID_HOME:?Android SDK required}"
avdmanager="$sdk/cmdline-tools/latest/bin/avdmanager"
name="ancestral-guest-$$"
log="$(mktemp)"
echo no | "$avdmanager" create avd --name "$name" --package 'system-images;android-35;default;x86_64' --device pixel_6
"$sdk/emulator/emulator" -avd "$name" -port 5556 -cores 2 -no-window -no-snapshot \
    -noaudio -no-boot-anim -gpu swiftshader_indirect >"$log" 2>&1 &
guest_pid=$!
cleanup() {
    if [[ $? != 0 ]]; then tail -n 40 "$log"; fi
    kill "$guest_pid" 2>/dev/null || true
    wait "$guest_pid" || true
    "$avdmanager" delete avd --name "$name" || true
    rm -f "$log"
}
trap cleanup EXIT
for ((i=0;i<160;i++)); do
    kill -0 "$guest_pid"
    if [[ $(adb -s "$GUEST_SERIAL" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r') == 1 ]]; then
        adb -s "$GUEST_SERIAL" shell input keyevent 82
        adb devices
        bash tests/auth-pair-device.sh
        exit 0
    fi
    sleep 2
done
echo 'Second Android emulator did not boot.' >&2
exit 1
