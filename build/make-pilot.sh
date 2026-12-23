#!/bin/bash
# Recreate the articulated seaman from the cached CC0 core, source material
# maps, and wardrobe patterns. Run from the root of the Bay Pilot project.
set -eu
export OPENBLAS_NUM_THREADS=1
python=${PYTHON:-work/v2/py/bin/python}
nice -n 12 "$python" build/anatomy.py
./work/v2/blender.sh build/sculpt.py
nice -n 12 "$python" build/watch-textures.py
nice -n 12 "$python" build/watch.py
nice -n 12 node build/pilot.mjs
nice -n 12 node build/ladder.mjs
