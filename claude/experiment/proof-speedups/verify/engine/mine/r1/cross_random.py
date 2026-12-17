#!/usr/bin/env python3
"""Cross-check refsolver.py (with and without its extra pruning) against report 4's solver
(frozen copy ../review-2/solver_snapshot/trapsolver.py, read-only) on random rule tables.

    python3 cross_random.py N SEED [KINDS] [P]    # KINDS like 2,1,0 (arities), P params (default 1)
Reports every disagreement on ell (shortest trap) and ell' (shortest trap or leak).
"""
import sys, os, random, math, time
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'review-2', 'solver_snapshot'))
import trapsolver as ts
from refsolver import System, shortest


def rand_table(kinds, p, rng):
    Qs = ts.Q(kinds)
    tab = {}
    for K, (ar, G) in Qs.kinds.items():
        for ty in ts.eq_types(ar, p):
            if rng.random() < 0.3:
                continue                      # identity
            opts = ts.ref_options(Qs, K, ty, p)
            tab[(K, ty)] = rng.choice(opts)
    return ts.TableRule(kinds, p, tab)


if __name__ == '__main__':
    N, seed = int(sys.argv[1]), int(sys.argv[2])
    ar = [int(a) for a in (sys.argv[3] if len(sys.argv) > 3 else '2,1,0').split(',')]
    p = int(sys.argv[4]) if len(sys.argv) > 4 else 1
    kinds = {'K%d' % i: a for i, a in enumerate(ar)}
    rng = random.Random(seed)
    bad = 0
    stats = {}
    t0 = time.time()
    for it in range(N):
        g = rand_table(kinds, p, rng)
        gens = [(p, g)]
        S = System([(K, (None,) * a) for K, a in kinds.items()], gens)
        res = []
        for leaks in (False, True):
            r4 = ts.shortest_trap(kinds, gens, leaks=leaks, max_states=300000)
            l4 = r4.length
            if leaks:
                rt = shortest(S, traps=True, leaks=True, prune=True)['length']
                rn = shortest(S, traps=True, leaks=True, prune=False)['length']
            else:
                rt = shortest(S, prune=True)['length']
                rn = shortest(S, prune=False)['length']
            res.append((l4, rt, rn))
            if l4 is not None and not (l4 == rt == rn):
                bad += 1
                print('DISAGREE it=%d leaks=%s solver4=%s ref=%s ref-noprune=%s\n  %s' % (
                    it, leaks, l4, rt, rn, '\n  '.join(g.describe(only_changes=True))), flush=True)
        key = res[0][0]
        stats[key] = stats.get(key, 0) + 1
    print('%d systems, kinds %s, p=%d: %d disagreements; distribution of ell: %s  (%.0fs)' % (
        N, ar, p, bad, sorted(stats.items(), key=lambda kv: (kv[0] is None, str(kv[0]))), time.time() - t0))
