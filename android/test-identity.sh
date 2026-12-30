#!/usr/bin/env bash
set -euo pipefail
install_variant() {
  local output="$1/app/build/outputs/apk" flavor="$2"
  adb install -r -t "$output/$flavor/debug/app-$flavor-debug.apk"
  adb install -r -t "$output/androidTest/$flavor/debug/app-$flavor-debug-androidTest.apk"
}

run_phase() {
  local package="$1" phase="$2"
  adb shell am force-stop "$package"
  if ! adb shell am instrument -w -e phase "$phase" "$package.test/androidx.test.runner.AndroidJUnitRunner" |
    tee identity.log || ! grep -qF 'OK (1 test)' identity.log; then
    echo "::error::$package failed during $phase"
    head -n 10 identity.log | sed 's/^/::error::/'
    exit 1
  fi
}

install_variant . production
install_variant "${1:-.}" dev
for phase in write read; do
  if [[ "$phase" == read && -n "${1:-}" ]]; then
    # Replace the base branch Dev app and its test runner without clearing data.
    install_variant . dev
  fi
  for package in com.vrgsdaniel.reactorlab{,.dev}; do
    run_phase "$package" "$phase"
  done
done

# The original baseline has no progress store. Exercise an in-place replacement
# with the progress-capable Dev APK as well as the base-to-head upgrade above.
run_phase com.vrgsdaniel.reactorlab.dev progress-write
install_variant . dev
run_phase com.vrgsdaniel.reactorlab.dev progress-read
