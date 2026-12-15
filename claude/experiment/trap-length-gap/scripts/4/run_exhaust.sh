#!/bin/bash
# usage: bash run_exhaust.sh ARITIES PS   -> out/exhaust_<ARITIES>_<PS>_{ell,ellp}.txt
cd "$(dirname "$0")"
A=$1; P=$2; tag="${A//,/}_${P//,/}"
python3 search.py exhaust "$A" "$P" ell  > "out/exhaust_${tag}_ell.txt" 2>&1
python3 search.py exhaust "$A" "$P" ellp > "out/exhaust_${tag}_ellp.txt" 2>&1
