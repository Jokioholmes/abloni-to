#!/usr/bin/env bash
# Construction de l'APK ABLONI-To (conteneur WebView) — sans SDK Google :
#   ecj (compilateur Java Eclipse) + d8 + aapt2 (Linux) + apksigner + keytool (JDK)
set -euo pipefail
cd "$(dirname "$0")"

JAVA_HOME="${JAVA_HOME:-/home/user/abloni-to/.venv-apk/lib/python3.11/site-packages/jdk4py/java-runtime}"
PATH="$JAVA_HOME/bin:$PATH"
AAPT2="$PWD/tools/aaptjs3-2.0.2/bin/x64/linux/aapt2"
ECJ_JAR="$PWD/tools/minapk/tools/ecj-3.45.0.jar"
D8_JAR="$PWD/tools/minapk/tools/d8.jar"
APKSIGNER_JAR="$PWD/tools/minapk/tools/apksigner.jar"
ANDROID_JAR="$PWD/platforms/android-34/android.jar"
OUT="$PWD/out"
chmod +x "$AAPT2" 2>/dev/null || true
rm -rf "$OUT"
mkdir -p "$OUT/classes" res/mipmap-xxxhdpi
cp /home/user/abloni-to/icon-192.png res/mipmap-xxxhdpi/ic_launcher.png

echo "== 1/6 compilation Java (ecj) =="
java -jar "$ECJ_JAR" -nowarn -source 1.8 -target 1.8 \
  -bootclasspath "$ANDROID_JAR" \
  -d "$OUT/classes" src/com/abloni/to/MainActivity.java

echo "== 2/6 dex (d8) =="
java -cp "$D8_JAR" com.android.tools.r8.D8 --release \
  --lib "$ANDROID_JAR" --min-api 21 --output "$OUT" \
  "$OUT/classes/com/abloni/to/MainActivity.class"

echo "== 3/6 ressources (aapt2 compile) =="
"$AAPT2" compile --dir res -o "$OUT/res.zip"

echo "== 4/6 manifest (aapt2 link) =="
"$AAPT2" link -o "$OUT/app-unsigned.apk" -I "$ANDROID_JAR" \
  --manifest AndroidManifest.xml -R "$OUT/res.zip" \
  --min-sdk-version 21 --target-sdk-version 33

echo "== 5/6 assemblage =="
python3 - <<'PY'
import zipfile, os
src='out/app-unsigned.apk'; dst='out/app-with-dex.apk'
with zipfile.ZipFile(src) as zin, zipfile.ZipFile(dst,'w',zipfile.ZIP_DEFLATED) as zout:
    for item in zin.infolist():
        zout.writestr(item, zin.read(item.filename))
    zout.write('out/classes.dex','classes.dex')
print('APK assemblé:', dst, os.path.getsize(dst), 'octets')
PY

echo "== 6/6 signature (apksigner, v1+v2+v3) =="
if [ ! -f keystore.jks ]; then
  keytool -genkeypair -keystore keystore.jks -alias abloni -keyalg RSA \
    -keysize 2048 -validity 10000 -storepass abloni -keypass abloni \
    -dname "CN=ABLONI-To, OU=ABLONI, O=ABLONI, L=Tabligbo, C=TG"
fi
java -jar "$APKSIGNER_JAR" sign \
  --ks keystore.jks --ks-pass pass:abloni --key-pass pass:abloni \
  --out "$OUT/abloni-to.apk" "$OUT/app-with-dex.apk"

echo "== vérification =="
java -jar "$APKSIGNER_JAR" verify --verbose --print-certs "$OUT/abloni-to.apk"
ls -la "$OUT/abloni-to.apk"
echo "OK: apk-build/out/abloni-to.apk"
