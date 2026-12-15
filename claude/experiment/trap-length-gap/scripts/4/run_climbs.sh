#!/bin/bash
# Hill-climbing runs of section 3 (each line: ARITIES PS ITERS SEED OBJ MAXSTATES RESTART [SEEDFILE:IDX]).
# usage: bash run_climbs.sh JOBFILE NPROC    -> out/climb_<ARITIES>_<PS>_<OBJ>_<SEED>[_<seedfile>].txt
# Runs only the jobs whose output lacks the final summary line (so it can simply be rerun).
cd "$(dirname "$0")"
JOBS=${1:-climbs.txt}; NP=${2:-6}
python3 pending_jobs.py "$JOBS" > "out/.pending_$(basename "$JOBS")"
i=0
while read -r line; do
  set -- $line
  sfx=""; [ -n "$8" ] && sfx="_$(basename "${8%%:*}" .jsonl)"
  out="out/climb_${1//,/}_${2//,/}_${5}_${4}${sfx}.txt"
  python3 search.py climb $line > "$out" 2>&1 &
  i=$((i+1))
  if [ $((i % NP)) -eq 0 ]; then wait; fi
done < "out/.pending_$(basename "$JOBS")"
wait
