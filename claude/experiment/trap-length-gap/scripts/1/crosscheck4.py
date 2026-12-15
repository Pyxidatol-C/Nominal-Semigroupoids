#!/usr/bin/env python3
"""Cross-check Theorem 1 with the independent solver of report 4 (scripts/4/trapsolver.py, read-only).
Usage: python3 crosscheck4.py m [N] [seed]   -- N = path length (default m!), random path if seed given."""
import sys, os, random, itertools, time
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '4'))
import trapsolver as ts
from perm_machine import machine, lex_path
m = int(sys.argv[1])
N = int(sys.argv[2]) if len(sys.argv) > 2 else None
if len(sys.argv) > 3:
    random.seed(int(sys.argv[3]))
    others = [p for p in itertools.permutations(range(m)) if p != tuple(range(m))]
    path = random.sample(others, N - 1) + [tuple(range(m))]
else:
    path = lex_path(m) if N is None else lex_path(m)[-N:]
kinds, gens = machine(m, path)
t = time.time()
r = ts.shortest_trap(ts.Q(kinds), gens)
rl = ts.shortest_trap(ts.Q(kinds), gens, leaks=True)
print('m=%d N=%d: trap %s, trap-or-leak %s (%s), %.1fs' % (m, len(path), r.length, rl.length, rl.kind, time.time() - t), flush=True)
