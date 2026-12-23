#!/bin/bash
# Build-time only. Use a private prefix or system Embree 4.
set -eu
prefix="$PWD/work/v2/embree/usr"
lib="$prefix/lib/x86_64-linux-gnu"
if ! [ -x work/v2/occlude ] || [ build/lib/occlude.cpp -nt work/v2/occlude ];then
 g++ -O3 -fopenmp -march=native -I"$prefix/include" build/lib/occlude.cpp -L"$lib" -Wl,-rpath-link,"$lib" -lembree4 -o work/v2/occlude
fi
LD_LIBRARY_PATH="$lib:${LD_LIBRARY_PATH:-}" exec nice -n 13 work/v2/occlude "$@"
