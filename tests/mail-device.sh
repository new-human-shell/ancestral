#!/usr/bin/env bash
# Run only on a fresh, disposable Android emulator. The test APK is never published.
set -euo pipefail
cd "$(dirname "$0")/.."
root=$PWD
app=org.rootenterprise.ancestral
export ANDROID_SERIAL="${ANDROID_SERIAL:-$(adb -e get-serialno)}"
[[ $ANDROID_SERIAL =~ ^emulator-[0-9]+$ ]] && [[ "$(adb shell getprop ro.boot.qemu | tr -d '\r')" == 1 || "$(adb shell getprop ro.kernel.qemu | tr -d '\r')" == 1 ]] || {
    echo 'A disposable Android SDK emulator is required.' >&2
    exit 2
}
if adb shell pm path "$app" | grep -q '^package:'; then
    echo 'The disposable emulator already contains Ancestral.' >&2
    exit 2
fi

temp=$(mktemp -d)
cleanup() {
    if [[ -n "${relay_pid:-}" ]]; then
        adb reverse --remove tcp:18881 >/dev/null 2>&1 || true
        kill "$relay_pid" 2>/dev/null || true
    fi
    adb uninstall "$app" >/dev/null 2>&1 || true
    adb uninstall org.rootenterprise.ancestral.uitest >/dev/null 2>&1 || true
    rm -rf -- "$temp"
}
trap cleanup EXIT
node tests/mail-relay.mjs > "$temp/mail-port" &
relay_pid=$!
for _ in {1..100}; do
    if [[ -s "$temp/mail-port" ]]; then break; fi
    sleep .1
done
port=$(cat "$temp/mail-port")
[[ $port =~ ^[0-9]+$ ]]
adb reverse tcp:18881 "tcp:$port"
mkdir -p "$temp/tools"
cp -R app "$temp/app"
cp tests/fixture-household.js "$temp/app/src/main/assets/"
cp tools/build.sh "$temp/tools/"
cd "$temp"
python3 - <<'PY'
from pathlib import Path
# Only the test APK connects over loopback to the seeded fixture.
mailbox = Path("app/src/main/java/org/rootenterprise/ancestral/MailboxClient.java")
code = mailbox.read_text()
assert code.count("https://thedynamiclinker.com/api/ancestral/v1/") == 1
mailbox.write_text(code.replace("https://thedynamiclinker.com/api/ancestral/v1/", "http://127.0.0.1:18881/api/ancestral/v1/")
                  .replace("javax.net.ssl.HttpsURLConnection", "java.net.HttpURLConnection")
                  .replace("HttpsURLConnection", "HttpURLConnection"))
# Keep the synthetic returning household offline just as in auth-device.sh.
# A real trust-me response could sign it out while the inbox test is running.
porch = mailbox.with_name("PorchNative.java")
source = porch.read_text()
anchor = "try{workers.execute(()->post(id,raw));}"
assert source.count(anchor) == 1
porch.write_text(source.replace(anchor, "try{workers.execute(()->reply(id,0,FAILURE));}"))
manifest = Path("app/src/main/AndroidManifest.xml")
manifest.write_text(manifest.read_text().replace('android:usesCleartextTraffic="false"', 'android:usesCleartextTraffic="true"'))
index = Path("app/src/main/assets/index.html")
html = index.read_text()
anchor = '<script src="app.js"></script>'
assert html.count(anchor) == 1
index.write_text(html.replace(anchor, '<script src="fixture-household.js"></script>' + anchor))
activity = Path("app/src/main/java/org/rootenterprise/ancestral/MainActivity.java")
source = activity.read_text()
anchor = "web = new WebView(this);"
assert source.count(anchor) == 1
activity.write_text(source.replace(anchor, "WebView.setWebContentsDebuggingEnabled(true);\n        " + anchor))
PY
unset ANCESTRAL_KEYSTORE ANCESTRAL_KEY_ALIAS
export ANCESTRAL_KEY_PASSWORD="$(python3 -c 'import secrets; print(secrets.token_hex(24))')"
bash tools/build.sh >/dev/null
adb install --no-incremental build/Ancestral.apk >/dev/null
# Separate instrumentation package so inspecting the system chooser never
# restarts Ancestral, changes its permissions or grants the SMS role.
mkdir -p chooser/classes chooser/dex
cat > chooser/AndroidManifest.xml <<'XML'
<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="org.rootenterprise.ancestral.uitest">
    <uses-sdk android:minSdkVersion="29" android:targetSdkVersion="35" />
    <application android:label="Ancestral test tools" android:debuggable="true" />
    <instrumentation android:name=".RoleChooser" android:targetPackage="org.rootenterprise.ancestral.uitest" />
</manifest>
XML
platform=${ANDROID_JAR:-$ANDROID_HOME/platforms/android-35/android.jar}
sdktools=${ANDROID_BUILD_TOOLS:-$ANDROID_HOME/build-tools/35.0.0}
javac -source 8 -target 8 -bootclasspath "$platform" -d chooser/classes "$root/tests/RoleChooser.java"
"$sdktools/d8" --lib "$platform" --min-api 29 --output chooser/dex chooser/classes/org/rootenterprise/ancestral/uitest/*.class
"$sdktools/aapt2" link -I "$platform" --manifest chooser/AndroidManifest.xml -o chooser/base.apk
(cd chooser/dex && zip -q ../base.apk classes.dex)
"$sdktools/zipalign" -f 4 chooser/base.apk chooser/aligned.apk
"$sdktools/apksigner" sign --ks .preview-signing.jks --ks-pass env:ANCESTRAL_KEY_PASSWORD --out chooser/helper.apk chooser/aligned.apk
adb install -t chooser/helper.apk >/dev/null
timeout 14m node "$root/tests/mail-device.mjs"
