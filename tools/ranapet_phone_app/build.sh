#!/usr/bin/env bash
# Build RanaPetMonitor.apk from source without Gradle or the Android SDK manager.
# Run setup_toolchain.sh once first.
set -euo pipefail

DIR="$(cd "$(dirname "$0")" && pwd)"
TC="${ANDROID_TOOLCHAIN:-${HOME}/.local/android-toolchain}"
if [[ ! -x "${TC}/jdk/bin/javac" || ! -x "${TC}/tools/aapt2" ]]; then
    echo "[build] toolchain not found in ${TC}; run ${DIR}/setup_toolchain.sh first" >&2
    exit 1
fi
JAVA="${TC}/jdk/bin/java"
JAVAC="${TC}/jdk/bin/javac"
KEYTOOL="${TC}/jdk/bin/keytool"
AAPT2="${TC}/tools/aapt2"
ANDROID_JAR="${TC}/tools/android.jar"
R8_JAR="${TC}/tools/r8.jar"
APKSIG_JAR="${TC}/tools/apksig.jar"

BUILD="${DIR}/build"
rm -rf "${BUILD}"
mkdir -p "${BUILD}/classes" "${BUILD}/dex" "${BUILD}/sign"

# 1. Link manifest into base APK
"${AAPT2}" link \
    -I "${ANDROID_JAR}" \
    --manifest "${DIR}/AndroidManifest.xml" \
    -o "${BUILD}/base.apk"

# 2. Compile Java sources
"${JAVAC}" --release 8 -encoding UTF-8 \
    -classpath "${ANDROID_JAR}" \
    -d "${BUILD}/classes" \
    "${DIR}/src/com/ranaos/petmonitor/MainActivity.java"

# 3. Convert .class -> classes.dex using D8
"${JAVA}" -cp "${R8_JAR}" com.android.tools.r8.D8 \
    --min-api 21 \
    --lib "${ANDROID_JAR}" \
    --output "${BUILD}/dex" \
    $(find "${BUILD}/classes" -name '*.class')

# 4. Pack classes.dex into APK
python3 - "${BUILD}/base.apk" "${BUILD}/dex/classes.dex" "${BUILD}/unsigned.apk" <<'PYEOF'
import sys, zipfile
src, dex, dst = sys.argv[1:4]
with zipfile.ZipFile(src, 'r') as zin, zipfile.ZipFile(dst, 'w', compression=zipfile.ZIP_DEFLATED) as zout:
    for item in zin.infolist():
        zout.writestr(item, zin.read(item.filename))
    zout.write(dex, 'classes.dex')
PYEOF

# 5. Self-signed keystore, kept next to the sources: Android only installs an
#    update over an existing install when the signing key is unchanged.
KS="${DIR}/signing.p12"
if [[ ! -f "${KS}" ]]; then
    "${KEYTOOL}" -genkeypair -keystore "${KS}" -storetype PKCS12 \
        -storepass ranaos123 -alias ranapet \
        -keyalg RSA -keysize 2048 -validity 10000 \
        -dname "CN=RanaOS, OU=OSLab, O=RanaOS, C=CN" >/dev/null 2>&1
fi

# 6. Sign APK (v1 + v2 + v3)
"${JAVAC}" -cp "${APKSIG_JAR}" -d "${BUILD}/sign" "${DIR}/SignApk.java"
"${JAVA}" -cp "${APKSIG_JAR}:${BUILD}/sign" SignApk \
    "${KS}" ranaos123 ranapet \
    "${BUILD}/unsigned.apk" "${DIR}/RanaPetMonitor.apk"

rm -rf "${BUILD}"
ls -lh "${DIR}/RanaPetMonitor.apk"
