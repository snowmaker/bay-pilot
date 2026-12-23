#!/usr/bin/env bash
# Serve the built game at http://127.0.0.1:8785/index.html (used by the browser tests).
set -eu
cd "$(dirname "$0")/.."
exec python3 -m http.server 8785 --bind 127.0.0.1 --directory web
