#!/bin/bash
# With the Playwright Chromium and WebKit runtimes installed, run a clean
# touch-only first watch in every orientation. Extra arguments are passed
# to phone-touch.mjs, e.g. --all to continue through Oakland on each device.
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ -z "${BAY_URL:-}" ]]; then
  node build.mjs
  exec python3 scripts/play.py --port 0 --run bash scripts/phones.sh "$@"
fi
export PHONE_OUT="${PHONE_OUT:-$PWD/work/mobile/checks}"
for device in pixel7-portrait iphone15-portrait pixel7-landscape iphone15-landscape iphonese-portrait;do
 nice -n 13 bash scripts/one-browser.sh node tests/phone-touch.mjs "$device" --safe "$@"
done
nice -n 13 bash scripts/one-browser.sh node tests/phone-mode.mjs
PHONE_OUT="${PHONE_OUT}-lifecycle" nice -n 13 bash scripts/one-browser.sh node tests/phone-life.mjs
PHONE_OUT="${PHONE_OUT}-live" nice -n 13 bash scripts/one-browser.sh node tests/phone-life.mjs --live
