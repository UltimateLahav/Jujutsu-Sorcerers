#!/usr/bin/env bash
# Builds dist/JujutsuSorcerers.apk when the Android SDK is NOT there (see apk_tool.py): the last APK with the new index.html and version, signed again with debug.keystore.
# Usage: bash android/repack.sh <old version name> <old version code>      e.g. bash android/repack.sh 1.315 390   (the new ones are read from build.sh)
# Needs: python3 with the 'cryptography' package, and a JDK (keytool, jarsigner). Use it only when no Java file changed; otherwise run build.sh.
set -euo pipefail
cd "$(dirname "$0")"; export JAVA_TOOL_OPTIONS= _JAVA_OPTIONS=
OLDN="$1"; OLDC="$2"
NEWC=$(grep -o -- '--version-code [0-9]*' build.sh | cut -d' ' -f2); NEWN=$(grep -o -- '--version-name [0-9.]*' build.sh | cut -d' ' -f2)
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
python3 apk_tool.py patch ../dist/JujutsuSorcerers.apk ../index.html "$T/unsigned.apk" "$OLDN" "$OLDC" "$NEWN" "$NEWC"
keytool -importkeystore -srckeystore debug.keystore -srcstorepass android -destkeystore "$T/ks.p12" -deststoretype PKCS12 -deststorepass android -destkeypass android -noprompt >/dev/null 2>&1
jarsigner -keystore debug.keystore -storepass android -keypass android -sigalg SHA256withRSA -digestalg SHA-256 -signedjar "$T/v1.apk" "$T/unsigned.apk" androiddebugkey >/dev/null 2>&1
python3 apk_tool.py realign "$T/v1.apk" "$T/v1a.apk"
python3 apk_tool.py sign "$T/v1a.apk" "$T/final.apk" "$T/ks.p12"
python3 apk_tool.py verify "$T/final.apk" ../index.html "$NEWN" "$NEWC"
mkdir -p ../dist && cp "$T/final.apk" ../dist/JujutsuSorcerers.apk && cp "$T/final.apk" "../dist/JujutsuSorcerers_V$NEWN.apk"
echo "APK ready: dist/JujutsuSorcerers.apk (V$NEWN, code $NEWC, $(du -h ../dist/JujutsuSorcerers.apk | cut -f1))"
