#!/usr/bin/env bash
# From a source checkout or a versioned source archive, use npm ci first.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p work shots
if [[ ${BAY_VERIFY_STARTED:-0} != 1 ]]; then
  node build.mjs
  npm test
  node tests/first-try.mjs
  if [[ -z "${BAY_URL:-}" ]]; then
    # A private ephemeral server prevents a stale developer build at
    # port 8785 from accidentally being tested. It exits with the suite.
    export BAY_VERIFY_STARTED=1
    exec python3 scripts/play.py --port 0 --run bash scripts/verify.sh "$@"
  fi
fi
run_browser_test(){
 echo "-- $*"
 bash scripts/one-browser.sh node "tests/$1.mjs" "${@:2}"
}
run_browser_test autopilot
run_browser_test campaign --shots
if [[ ${1:-} == '--full' ]]; then
 for test in boarding helm events coaching lesson cameras passage impact fog fleet basin handoff buoys lift hints cards rewards controls audio audio-lab mix picture; do
  run_browser_test "$test" --inset
 done
 run_browser_test frame-cost high
 run_browser_test frame-cost low
 run_browser_test campaign --low
 run_browser_test campaign --gpu --shots
 run_browser_test live
fi
