#!/usr/bin/env bash
set -euo pipefail
umask 077
: "${REP_KEYSTORE_B64:?Missing signing keystore}" "${REP_KEYSTORE_PASSWORD:?Missing signing password}"
tools="$ANDROID_HOME/build-tools/34.0.0"
store=$(mktemp "$RUNNER_TEMP/rep-signing.XXXXXXXX")
trap 'rm -f "$store"' EXIT
printf '%s' "$REP_KEYSTORE_B64" | tr -d '[:space:]' | base64 --decode > "$store"
unset REP_KEYSTORE_B64
apk="release/REP-CULTURE-5.1.0-${GITHUB_RUN_NUMBER}.apk"
mkdir -p release
"$tools/apksigner" sign --ks "$store" --ks-type PKCS12 --ks-key-alias repculture \
  --ks-pass env:REP_KEYSTORE_PASSWORD --key-pass env:REP_KEYSTORE_PASSWORD \
  --v4-signing-enabled false --out "$apk" android/app/build/outputs/apk/release/app-release-unsigned.apk
unset REP_KEYSTORE_PASSWORD
cert=$("$tools/apksigner" verify --verbose --print-certs "$apk")
digest=$(sed -n 's/^Signer #[0-9]* certificate SHA-256 digest: //p' <<< "$cert")
[[ "$digest" == "361175eecca7fb0d93376a0b14ce0cbfa7f31780253753fca38235787000a316" ]]
metadata=$("$tools/aapt" dump badging "$apk")
[[ "$metadata" == "package: name='com.repculture.app' versionCode='$((10000 + GITHUB_RUN_NUMBER))'"* ]]
[[ "$metadata" != *application-debuggable* ]]
echo "Verified release certificate $digest and package metadata"
grep -q '^Verified using v2 scheme .*: true$' <<< "$cert"
grep -q '^Verified using v3 scheme .*: true$' <<< "$cert"
cd release
file=${apk##*/}
sha256sum "$file" > "$file.sha256"
sha256sum -c "$file.sha256"
