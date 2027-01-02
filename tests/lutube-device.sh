#!/usr/bin/env bash
# Two isolated apps with distinct, disposable signers. Never install on a real device.
set -euo pipefail
cd "$(dirname "$0")/.."
sdk=${ANDROID_HOME:?}
tools="$sdk/build-tools/35.0.0"
jar="$sdk/platforms/android-35/android.jar"
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
mkdir -p "$out"/{src,classes,dex,assets/lutube}
cp app/src/main/java/org/rootenterprise/ancestral/LuTube*.java tests/LuTubeLibraryTest.java "$out/src/"
cp app/src/main/assets/lutube/catalog.json "$out/assets/lutube/"
ffmpeg -loglevel error -f lavfi -i color=c=green:size=160x120:rate=12 -f lavfi -i sine=frequency=350 \
    -t 1 -c:v libx264 -pix_fmt yuv420p -c:a aac "$out/assets/clip.mp4"
# The same tone and codec at two levels, generated offline for both packages.
for level in quiet loud; do
    gain=-18dB
    if [[ $level == loud ]]; then gain=14dB; fi
    ffmpeg -loglevel error -f lavfi -i color=c=green:size=160x120:rate=12 -f lavfi -i sine=frequency=350 \
        -t 3 -c:v libx264 -pix_fmt yuv420p -af "volume=$gain" -c:a aac "$out/assets/$level.mp4"
done
for name in standalone game other; do
    keytool -genkeypair -storepass temporary -keypass temporary -keystore "$out/$name.p12" \
        -dname "CN=test-$name" -keyalg RSA -alias fixture -validity 2 >/dev/null
    keytool -exportcert -alias fixture -keystore "$out/$name.p12" -storepass temporary | sha256sum | cut -d' ' -f1 > "$out/$name.sha"
done
python3 - "$out" <<'PY'
from pathlib import Path
import sys, xml.etree.ElementTree as ET
tmp = Path(sys.argv[1])
ns='http://schemas.android.com/apk/res/android'
ET.register_namespace('android',ns)
a='{'+ns+'}'
provider=tmp/'src/LuTubeProvider.java'
text=provider.read_text()
for name, old in [('standalone','9cf4b78127c2a090e44c71df50461c918c58f05ebf3772a6400550630833243a'),
                  ('game','e48dd44809dbb89185f923e283a41052b1b0f845094620c1c003a215538ba511')]:
    assert old in text
    text=text.replace(old,(tmp/(name+'.sha')).read_text().strip())
provider.write_text(text)
# Keep Java identifiers intact, but use only disposable package names and authorities.
for file in (tmp/'src').glob('*.java'):
    text=file.read_text().replace('"org.rootenterprise.ancestral','"org.rootenterprise.ancestralfixture').replace('"org.ld0.lutube','"org.ld0.lutubefixture')
    file.write_text(text)
for name,path,peer in [('standalone','lutube/android','org.rootenterprise.ancestral'),('game','app/src/main','org.ld0.lutube')]:
    src=ET.parse(path+'/AndroidManifest.xml').getroot()
    package=src.get('package')
    manifest=ET.Element('manifest',{'package':package+'fixture'})
    ET.SubElement(manifest,'uses-sdk',{a+'minSdkVersion':'29',a+'targetSdkVersion':'35'})
    assert any(x.get(a+'name')==peer for x in src.findall('queries/package'))
    ET.SubElement(ET.SubElement(manifest,'queries'),'package',{a+'name':peer+'fixture'})
    p=next(x for x in src.findall('application/provider') if x.get(a+'name').endswith('.LuTubeProvider'))
    assert p.get(a+'authorities')==package+'.lutube.library'
    p.set(a+'name','org.rootenterprise.ancestral.LuTubeProvider')
    p.set(a+'authorities',package+'fixture.lutube.library')
    ET.SubElement(manifest,'application').append(p)
    ET.SubElement(manifest,'instrumentation',{a+'name':'org.rootenterprise.ancestral.LuTubeLibraryTest',a+'targetPackage':package+'fixture'})
    (tmp/name).mkdir()
    ET.ElementTree(manifest).write(tmp/name/'AndroidManifest.xml')
PY
java -m jdk.compiler/com.sun.tools.javac.Main -source 8 -target 8 -Xlint:-options -encoding UTF-8 \
    -bootclasspath "$jar:$tools/core-lambda-stubs.jar" -d "$out/classes" "$out"/src/*.java
"$tools/d8" --min-api 29 --lib "$jar" --output "$out/dex" "$out"/classes/org/rootenterprise/ancestral/*.class
for name in standalone game other; do
    manifest=$name
    if [[ $name == other ]]; then manifest=standalone; fi
    "$tools/aapt2" link --manifest "$out/$manifest/AndroidManifest.xml" -I "$jar" -A "$out/assets" -o "$out/base.apk"
    (cd "$out/dex" && zip -q "$out/base.apk" classes.dex)
    "$tools/zipalign" -f 4 "$out/base.apk" "$out/$name.apk"
    "$tools/apksigner" sign --ks "$out/$name.p12" --ks-pass pass:temporary "$out/$name.apk"
done
if [[ ${BUILD_ONLY:-0} == 1 ]]; then exit 0; fi
export ANDROID_SERIAL="${ANDROID_SERIAL:-$(adb -e get-serialno)}"
[[ $ANDROID_SERIAL =~ ^emulator-[0-9]+$ ]]
adb shell getprop | grep -E '^\[ro\.(kernel|boot)\.qemu\]: \[1\]' >/dev/null
a=org.ld0.lutubefixture
b=org.rootenterprise.ancestralfixture
for app in "$a" "$b"; do
    if adb shell pm path "$app" | grep '^package:'; then echo 'Use a clean emulator'; exit 2; fi
done
probe() {
    echo "$1 $2 $3"
    adb shell am instrument -w -e step "$2" -e video "$3" "$1/org.rootenterprise.ancestral.LuTubeLibraryTest" | tee "$out/result"
    grep -Fq 'lutube=passed' "$out/result"
}
adb install "$out/standalone.apk"
probe "$a" volume k2wIVJf-21g
probe "$a" restoreVolume k2wIVJf-21g
probe "$a" ten k2wIVJf-21g
adb install "$out/game.apk"
probe "$b" volume VU9mRmveEMA
probe "$b" restoreVolume VU9mRmveEMA
probe "$b" read k2wIVJf-21g
probe "$b" ten VU9mRmveEMA
probe "$a" cleanup dciLg3Zm1hI
probe "$a" verify k2wIVJf-21g
probe "$b" verify VU9mRmveEMA
probe "$b" read k2wIVJf-21g
probe "$a" read VU9mRmveEMA
probe "$a" saveExtra extraPeer01
probe "$b" readExtra extraPeer01
probe "$b" saveExtra extraPeer02
probe "$a" readExtra extraPeer02
probe "$b" remove extraPeer02
probe "$a" noExtra extraPeer02
probe "$b" remove VU9mRmveEMA
probe "$a" absent VU9mRmveEMA
adb uninstall "$a"
probe "$b" absent k2wIVJf-21g
probe "$b" noExtra extraPeer01
adb install "$out/other.apk"
probe "$a" saveExtra extraPeer01
probe "$b" noExtra extraPeer01
probe "$a" save k2wIVJf-21g
probe "$b" absent k2wIVJf-21g
probe "$b" save VU9mRmveEMA
probe "$a" absent VU9mRmveEMA
adb uninstall "$a"
adb uninstall "$b"
echo 'PASS volume gain and persistence, offline normalization, mute and cap, 20 legacy renames, repeat cleanup, duplicate title, unchanged bytes, bidirectional bundled and parent-approved playback, removal and signer checks'
