#!/usr/bin/env bash
# Download the minimal toolchain build.sh needs (no root, no Android Studio, ~250 MB):
# OpenJDK 17, android.jar (API 34), aapt2, D8 (r8.jar) and apksig.
# Google artifacts come from the Aliyun mirror of maven.google.com, which also
# works where dl.google.com is unreachable.
#
#   ./tools/ranapet_phone_app/setup_toolchain.sh            # into ~/.local/android-toolchain
#   ANDROID_TOOLCHAIN=/opt/atc ./tools/ranapet_phone_app/setup_toolchain.sh
set -euo pipefail

TC="${ANDROID_TOOLCHAIN:-${HOME}/.local/android-toolchain}"
MAVEN="${GOOGLE_MAVEN:-https://maven.aliyun.com/repository/google}"
JDK_URL="${JDK_URL:-https://api.adoptium.net/v3/binary/latest/17/ga/linux/x64/jdk/hotspot/normal/eclipse}"
ANDROID_JAR_URL="${ANDROID_JAR_URL:-https://github.com/Sable/android-platforms/raw/master/android-34/android.jar}"

mkdir -p "${TC}/tools"
fetch() { echo "[setup] $2"; curl -fL --retry 3 -o "$2" "$1"; }

if [[ ! -x "${TC}/jdk/bin/javac" ]]; then
    fetch "${JDK_URL}" "${TC}/jdk17.tar.gz"
    mkdir -p "${TC}/jdk"
    tar -xzf "${TC}/jdk17.tar.gz" --strip-components=1 -C "${TC}/jdk"
    rm -f "${TC}/jdk17.tar.gz"
fi
[[ -f "${TC}/tools/android.jar" ]] || fetch "${ANDROID_JAR_URL}" "${TC}/tools/android.jar"
if [[ ! -x "${TC}/tools/aapt2" ]]; then
    fetch "${MAVEN}/com/android/tools/build/aapt2/8.2.2-10154469/aapt2-8.2.2-10154469-linux.jar" "${TC}/tools/aapt2.jar"
    python3 -c "import sys, zipfile; zipfile.ZipFile(sys.argv[1]).extract('aapt2', sys.argv[2])" \
        "${TC}/tools/aapt2.jar" "${TC}/tools"
    chmod +x "${TC}/tools/aapt2"
    rm -f "${TC}/tools/aapt2.jar"
fi
[[ -f "${TC}/tools/r8.jar" ]] || fetch "${MAVEN}/com/android/tools/r8/8.2.47/r8-8.2.47.jar" "${TC}/tools/r8.jar"
[[ -f "${TC}/tools/apksig.jar" ]] || fetch "${MAVEN}/com/android/tools/build/apksig/8.2.2/apksig-8.2.2.jar" "${TC}/tools/apksig.jar"

"${TC}/jdk/bin/javac" -version
"${TC}/tools/aapt2" version
echo "[setup] toolchain ready in ${TC}"
