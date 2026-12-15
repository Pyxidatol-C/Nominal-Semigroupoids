#!/usr/bin/env python3
"""Referee check of Theorem 3.2 (2-upper-bounds.md): random kill-or-mirror monoids with MANY orbits.

randkill.py (report 2) only tests Q = U(d) [+ V(d-1)] + {bot}, i.e. n <= 3.  Here Q has several
labelled copies of A^(d) (and optionally of A^(d-1)) plus bot, so the class walk of Step 2 can be long.
Generation and the K' check are report 2's own (imported read-only from ../2/randkill.py); the
solver is agent 4's (../4/trapsolver.py).  Asserts ell <= n*d*g(2d-2) and prints the histogram.

usage: python3 kprime_random.py d labels nsys seed [lowlabels]
  e.g. python3 kprime_random.py 1 4 300 1      (Q = 4 copies of A + bot, n = 5, bound 5)
       python3 kprime_random.py 2 2 100 2      (Q = 2 copies of A^(2) + bot, n = 3, bound 12)
"""
import sys, os, random, math
sys.dont_write_bytecode = True
here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(here, '..', '2'))
sys.path.insert(0, os.path.join(here, '..', '4'))
sys.path.insert(0, os.path.join(here, 'solver_snapshot'))   # frozen copy of agent 4's solver
import trapsolver as T
import randkill as RK

G = RK.G

if __name__ == '__main__':
    d, labels, nsys, seed = (int(a) for a in sys.argv[1:5])
    low = int(sys.argv[5]) if len(sys.argv) > 5 else 0
    kinds = {('U%d' % i): d for i in range(labels)}
    for i in range(low):
        kinds['V%d' % i] = d - 1
    kinds['bot'] = 0
    n = len(kinds); bound = n * d * G[2 * d - 2]
    rng = random.Random(seed)
    hist = {}; worst = (0, None); inf = 0
    for s in range(nsys):
        gens = []
        for g in range(rng.choice([1, 2, 3])):
            p = rng.choice([1, 1, 2])
            rule, tbl = RK.random_rule(kinds, p, rng, pkill=rng.choice([0.1, 0.3, 0.5]),
                                       palive=rng.choice([0.5, 0.9]))
            assert RK.check_Kprime(kinds, p, tbl)
            T.check_rule(kinds, p, rule)
            gens.append((p, rule))
        r = T.shortest_trap(kinds, gens)
        L = r.length
        if L == math.inf:
            inf += 1; continue
        hist[L] = hist.get(L, 0) + 1
        if L > worst[0]: worst = (L, s)
        if L > bound:
            print('VIOLATION', s, L, bound, r.word, r.x, r.A); sys.exit(1)
    print('d=%d kinds=%s systems=%d seed=%d: orbit-finite %d; ell histogram %s; max %s; bound n*d*g(2d-2)=%d'
          % (d, sorted(kinds.items()), nsys, seed, inf, dict(sorted(hist.items())), worst, bound))
