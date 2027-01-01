#!/usr/bin/env bash
set -euo pipefail
pkg=com.repculture.app
old=/tmp/REP-CULTURE-5.1.2-311.apk
new="$(find release -name '*.apk' -type f -print -quit)"
test -n "$new"
mkdir -p launch-evidence
collect(){ adb logcat -d -v threadtime > launch-evidence/logcat.txt || true; adb logcat -d -b crash > launch-evidence/crash.txt || true; adb shell dumpsys activity activities > launch-evidence/activities.txt || true; adb exec-out screencap -p > launch-evidence/final.png || true; }
trap collect EXIT
adb wait-for-device
adb logcat -c
adb install "$old"
launch(){
  local name="$1"
  adb shell am force-stop "$pkg"
  adb shell am start -W -n "$pkg/.MainActivity" | tee "launch-evidence/$name-start.txt"
  grep -q 'Status: ok' "launch-evidence/$name-start.txt"
  sleep 20
  adb shell pidof "$pkg" | grep -E '[0-9]+'
  adb shell dumpsys activity activities > "launch-evidence/$name-activities.txt"
  grep -E 'mResumedActivity|topResumedActivity' "launch-evidence/$name-activities.txt" | grep -F "$pkg"
  adb exec-out screencap -p > "launch-evidence/$name.png"
  adb logcat -d -b crash > "launch-evidence/$name-crash.txt"
  if grep -F "Process: $pkg," "launch-evidence/$name-crash.txt"; then echo 'REP CULTURE crash detected'; exit 1; fi
}
launch baseline311
adb logcat -c
adb install -r "$new" | tee launch-evidence/upgrade.txt
grep -q Success launch-evidence/upgrade.txt
launch upgrade
launch repeat
adb shell svc wifi disable
adb shell svc data disable || true
launch radios-disabled
adb shell svc wifi enable
echo 'Signed in-place installation and unauthenticated Android launch smoke passed. Does not validate signed-in athlete data or notification delivery.' | tee launch-evidence/result.txt
