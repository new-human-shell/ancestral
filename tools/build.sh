#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
sdk=${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}
platform=${ANDROID_JAR:-$sdk/platforms/android-35/android.jar}
tools=${ANDROID_BUILD_TOOLS:-$sdk/build-tools/35.0.0}
key=${ANCESTRAL_KEYSTORE:-$PWD/.preview-signing.jks}
alias=${ANCESTRAL_KEY_ALIAS:-ancestral-preview}
if [[ ! -f $platform || ! -x $tools/aapt2 ]]; then echo 'Install Android SDK platform 35 and build-tools 35.0.0, or set ANDROID_JAR and ANDROID_BUILD_TOOLS.' >&2; exit 1; fi
rm -rf build/classes build/dex
mkdir -p build/classes build/dex build/mail
# The Android variants omit AWT and are pinned for the direct javac/D8 build.
mail_jar() {
  local lib="android-$1" hash=$2 file="build/mail/$1.jar"
  if ! echo "$hash  $file" | sha256sum --status -c - 2>/dev/null; then
    curl --retry 3 -fsSL "https://repo.maven.apache.org/maven2/com/sun/mail/$lib/1.6.7/$lib-1.6.7.jar" -o "$file"
    echo "$hash  $file" | sha256sum -c -
  fi
}
mail_jar mail 12c4240aa3a4ccda37c49b4e6b880a797a21e03a4f8c7421a1b51e0db552b79c
mail_jar activation 285713b2b549f382f26a57919ecddc4c83d9755737969fb7c006c905322bb253
# Render the version in About from the manifest without maintaining a second copy.
version=$(sed -n 's/.*android:versionName="\([^"]*\)".*/\1/p' app/src/main/AndroidManifest.xml)
[[ $version =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]
assets=$(mktemp -d "$PWD/build/assets.XXXXXXXX")
# Drain the compiler even if resource packaging fails before the explicit wait.
trap 'wait; rm -rf "$assets"' EXIT
(
  if command -v javac >/dev/null; then compiler=(javac); else compiler=(java -m jdk.compiler/com.sun.tools.javac.Main); fi
  "${compiler[@]}" -source 8 -target 8 -bootclasspath "$platform" -classpath "$platform:$tools/core-lambda-stubs.jar:build/mail/mail.jar:build/mail/activation.jar" -d build/classes $(find app/src/main/java -name '*.java')
  exec "$tools/d8" --lib "$platform" --min-api 23 --output build/dex build/mail/{mail,activation}.jar $(find build/classes -name '*.class')
) &
dex_pid=$!
"$tools/aapt2" compile --dir app/src/main/res -o build/resources.zip
cp -R app/src/main/assets/. "$assets"
for library in mail activation; do
  unzip -p "build/mail/$library.jar" META-INF/LICENSE.md META-INF/NOTICE.md > "$assets/android-$library-notices.txt"
done
if [[ -n ${ANDROID_SCORE:-} ]]; then
  for track in "$assets"/six-music/*.opus; do
    packed="$ANDROID_SCORE/${track##*/}"
    [[ -s "$packed" ]] || { echo "Missing Android track $packed" >&2; exit 1; }
    cp "$packed" "$track"
  done
fi
sed -i -E "s/0\.7\.0/$version/g" "$assets/app.js"
"$tools/aapt2" link -o build/base.apk -I "$platform" --manifest app/src/main/AndroidManifest.xml -A "$assets" build/resources.zip
wait "$dex_pid"
( cd build/dex; zip -q -u ../base.apk classes.dex )
bash lutube/android/launchers.sh build/base.apk
"$tools/zipalign" -f -p 4 build/base.apk build/ancestral-unsigned.apk
if [[ ${UNSIGNED_ONLY:-0} = 1 ]]; then exit 0; fi
if [[ -z ${ANCESTRAL_KEY_PASSWORD:-} ]]; then echo 'Set ANCESTRAL_KEY_PASSWORD to the project signing password.' >&2; exit 1; fi
if [[ ! -f $key ]]; then
 keytool -genkeypair -alias "$alias" -keystore "$key" -storepass "$ANCESTRAL_KEY_PASSWORD" -keypass "$ANCESTRAL_KEY_PASSWORD" -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Ancestral Preview,O=Ancestral" -storetype PKCS12
fi
"$tools/apksigner" sign --ks "$key" --ks-key-alias "$alias" --ks-pass env:ANCESTRAL_KEY_PASSWORD --key-pass env:ANCESTRAL_KEY_PASSWORD --out build/Ancestral.apk build/ancestral-unsigned.apk
"$tools/apksigner" verify --verbose build/Ancestral.apk
