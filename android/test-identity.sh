#!/usr/bin/env bash
set -euo pipefail
for apk in app/build/outputs/apk/{dev,production}/debug/*.apk app/build/outputs/apk/androidTest/{dev,production}/debug/*.apk; do
  adb install -t "$apk"
done
for phase in write read; do
  for package in com.vrgsdaniel.reactorlab{,.dev}; do
    adb shell am force-stop "$package"
    adb shell am instrument -w -e phase "$phase" "$package.test/androidx.test.runner.AndroidJUnitRunner" |
      tee /dev/stderr | grep -F 'OK (1 test)'
  done
done
