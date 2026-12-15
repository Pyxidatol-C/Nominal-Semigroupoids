#!/bin/bash
# all variants of chainshift.py for d = 3, m = 2, 3 (ADV, FRONT disjoint subsets of {0,1,2})
# usage: bash run_chainshift.sh > out/chainshift_d3.txt
cd "$(dirname "$0")"
for m in 2 3; do
for a in 0 1 2; do for b in 0 1 2; do for c in 0 1 2; do
  adv=""; fr=""
  [ $a = 1 ] && adv="${adv}0"; [ $a = 2 ] && fr="${fr}0"
  [ $b = 1 ] && adv="${adv}1"; [ $b = 2 ] && fr="${fr}1"
  [ $c = 1 ] && adv="${adv}2"; [ $c = 2 ] && fr="${fr}2"
  timeout 600 python3 chainshift.py 3 $m ${adv:--} ${fr:--} 2 || echo "d=3 m=$m ADV=${adv:--} FRONT=${fr:--}: timeout"
done; done; done; done
