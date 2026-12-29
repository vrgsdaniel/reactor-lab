#!/usr/bin/env bash
# Run once from a trusted local machine. Never run this script in CI.
set -euo pipefail
umask 077
repo=vrgsdaniel/reactor-lab
dir="$HOME/.reactor-lab-signing"
names=$(gh secret list --repo "$repo" --json name --jq '.[].name')
if grep -Eq "^ANDROID_DEV_(KEYSTORE|PASSWORD)$" <<<"$names"; then
  echo 'A Dev secret already exists. Check the existing backup and secrets before continuing.' >&2
  exit 1
fi
if [[ ! -d "$dir" ]]; then
  mkdir "$dir"
  openssl rand -hex 32 | tr -d "\n" > "$dir/password"
  keytool -genkeypair -keystore "$dir/dev.p12" -storetype PKCS12 \
    -storepass:file "$dir/password" -alias reactor-dev -keyalg RSA -keysize 3072 \
    -validity 10000 -dname 'CN=Reactor Lab Dev'
fi
keytool -list -keystore "$dir/dev.p12" -storepass:file "$dir/password" -alias reactor-dev
gh secret set ANDROID_DEV_PASSWORD --repo "$repo" < "$dir/password"
base64 < "$dir/dev.p12" | tr -d '\r\n' | gh secret set ANDROID_DEV_KEYSTORE --repo "$repo"
echo "Back up $dir securely. Keep both files private."
