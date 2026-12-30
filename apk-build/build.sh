#!/usr/bin/env bash
# APK abloni-to (conteneur WebView). Linux avec : npm, JDK, aapt2, dalvik-exchange,
# zipalign, apksigner, zip et android-sdk-platform-23.
# La clé de signature reste hors du dépôt : sans elle, aucune mise à jour n'est possible.
set -euo pipefail
: "${ABLONI_KEYSTORE:?chemin du fichier de clé}"
: "${ABLONI_KEYPASS:?mot de passe de la clé}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APP="$ROOT/apk-build"
OUT="$APP/out"
ANDROID_JAR="${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}"

(cd "$ROOT" && npx vite build --mode android)
rm -rf "$OUT" && mkdir -p "$OUT/classes"
javac -nowarn -source 8 -target 8 -bootclasspath "$ANDROID_JAR" -d "$OUT/classes" "$APP/src/com/abloni/to/MainActivity.java"
# Tout le dossier est converti, classes internes comprises.
dalvik-exchange --dex --min-sdk-version=24 --output="$OUT/classes.dex" "$OUT/classes"
aapt2 compile --dir "$APP/res" -o "$OUT/res.zip"
aapt2 link -o "$OUT/base.apk" -I "$ANDROID_JAR" --manifest "$APP/AndroidManifest.xml" "$OUT/res.zip"
(cd "$OUT" && zip -q base.apk classes.dex)
cp -r "$ROOT/dist" "$OUT/assets"
(cd "$OUT" && zip -qr base.apk assets)
zipalign -f 4 "$OUT/base.apk" "$OUT/aligned.apk"
apksigner sign --ks "$ABLONI_KEYSTORE" --ks-pass env:ABLONI_KEYPASS --out "$OUT/abloni-to.apk" "$OUT/aligned.apk"
apksigner verify "$OUT/abloni-to.apk"
echo "APK : apk-build/out/abloni-to.apk"
