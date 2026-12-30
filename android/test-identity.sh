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

# The original baseline has no progress store. Exercise an in-place replacement
# with the progress-capable Dev APK as well as the base-to-head upgrade above.
package=com.vrgsdaniel.reactorlab.dev
for phase in progress-write progress-read; do
  adb shell am force-stop "$package"
  if [[ "$phase" == progress-read ]]; then
    install_variant . dev
  fi
  adb shell am instrument -w -e phase "$phase" "$package.test/androidx.test.runner.AndroidJUnitRunner" |
    tee identity.log
  grep -F 'OK (1 test)' identity.log
done
