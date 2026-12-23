#!/usr/bin/env bash
# Run from the root of the checkout. Each step is CPU-only and sequential.
set -euo pipefail
PY="${BAY_PYTHON:-work/v2/py/bin/python}"
export OMP_NUM_THREADS=2
export OPENBLAS_NUM_THREADS=1
node build/offsets.mjs
nice -n 12 "$PY" build/shell.py
nice -n 12 node build/hull.mjs
nice -n 12 node build/tackle.mjs
nice -n 12 node build/wear.mjs
nice -n 12 "$PY" build/deck.py
nice -n 12 "$PY" build/boxes.py
nice -n 12 node build/freight.mjs
nice -n 12 node build/accommodation.mjs
nice -n 12 "$PY" build/accommodation.py
nice -n 12 "$PY" build/joinery.py
nice -n 12 node build/helm.mjs
nice -n 12 node build/scope.mjs
