#!/usr/bin/env bash
# Run only on a fresh, disposable Google APIs emulator.
set -euo pipefail
app=com.vrgsdaniel.reactorlab
[[ "$(adb get-serialno)" == emulator-* ]]
trap 'echo "::error::Installation check failed on line $LINENO"' ERR
adb root
adb wait-for-device
[[ "$(adb shell id -u | tr -d '\r')" == 0 ]]

launch() {
  adb shell am start -W -n "$1/$app.MainActivity" | grep 'Status: ok'
  adb shell pidof "$1"
}

adb install -t dev.apk
launch "$app.dev"
adb shell "echo dev > /data/user/0/$app.dev/upgrade-probe"
adb install -t current.apk
launch "$app"
if [[ -f previous.apk ]]; then
  adb uninstall "$app"
  adb install -t previous.apk
  launch "$app"
  adb shell "echo progress > /data/user/0/$app/upgrade-probe"
  adb install -r -t current.apk
  launch "$app"
  adb shell cat "/data/user/0/$app/upgrade-probe" | grep -w progress
fi
adb shell cat "/data/user/0/$app.dev/upgrade-probe" | grep -w dev
