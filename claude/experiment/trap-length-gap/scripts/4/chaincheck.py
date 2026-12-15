#!/usr/bin/env python3
"""ell and ell' of the chain examples D_m (examples.chain2) for m = 1..M.
    python3 chaincheck.py [M]"""
import sys, time
from trapsolver import shortest_trap
from examples import chain2
M = int(sys.argv[1]) if len(sys.argv) > 1 else 7
for m in range(1, M + 1):
    k, g, info = chain2(m)
    t = time.time()
    r = shortest_trap(k, g)
    rp = shortest_trap(k, g, leaks=True)
    print('m=%d n=%d d=2: ell=%s ell\'=%s  (m+1)(2m+1)=%d  states=%d  %.0fs  witness x=%r A=%r'
          % (m, m, r.length, rp.length, (m + 1) * (2 * m + 1), r.states, time.time() - t, r.x,
             sorted(r.A) if r.A is not None else None), flush=True)
