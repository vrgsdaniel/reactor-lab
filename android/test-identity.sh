#!/usr/bin/env bash
set -euo pipefail
install_variant() {
  local output="$1/app/build/outputs/apk" flavor="$2"
  adb install -r -t "$output/$flavor/debug/app-$flavor-debug.apk"
  adb install -r -t "$output/androidTest/$flavor/debug/app-$flavor-debug-androidTest.apk"
}

install_variant . production
install_variant "${1:-.}" dev
for phase in write read; do
  if [[ "$phase" == read && -n "${1:-}" ]]; then
    # Replace the base branch Dev app and its test runner without clearing data.
    install_variant . dev
  fi
  for package in com.vrgsdaniel.reactorlab{,.dev}; do
    adb shell am force-stop "$package"
    adb shell am instrument -w -e phase "$phase" "$package.test/androidx.test.runner.AndroidJUnitRunner" |
      tee identity.log
    if ! grep -F 'OK (1 test)' identity.log; then
      head -n 10 identity.log | sed 's/^/::error::/'
      exit 1
    fi
  done
done
