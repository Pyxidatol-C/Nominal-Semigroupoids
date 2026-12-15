#!/usr/bin/env python3
"""Cross-check trapsolver.shortest_trap against the orbit enumeration of search/symb.py on random
small systems (rule tables on plain kinds).

    python3 crosscheck.py [N] [seed] [T] [maxreps]

For each system: ell and ell' from the solver; from symb.py the shortest word whose orbit contains
a trap (resp. a trap or leak) -- exact whenever symb finds one, or when its closure is complete;
otherwise only a lower bound.  Prints every disagreement (there should be none) and a summary."""
import sys, random, time, math, collections
from trapsolver import Q, shortest_trap, check_rule
from randsys import random_table, table_slots, system_from_tables
from symbcheck import symb_lengths

SHAPES = [  # (kinds, d) -- small Q's, plain kinds only (symb.py does not do symmetry)
    {'S': 1, 'k': 0}, {'S': 1, 'U': 1}, {'S': 1, 'U': 1, 'k': 0}, {'S': 1, 'k': 0, 'm': 0},
    {'P': 2, 'k': 0}, {'P': 2, 'S': 1}, {'P': 2, 'S': 1, 'k': 0}, {'P': 2, 'R': 2},
    {'S': 1, 'U': 1, 'V': 1}, {'T': 3, 'k': 0},
]


def run(N=200, seed=1, T=6, maxreps=3000, verbose=False):
    rng = random.Random(seed)
    stats = collections.Counter()
    bad = []
    t0 = time.time()
    for it in range(N):
        kinds = rng.choice(SHAPES)
        Qs = Q(kinds)
        ng = rng.choice([1, 1, 2])
        tabs = []
        for _ in range(ng):
            p = rng.choice([0, 1, 1, 2]) if Qs.dim <= 2 else rng.choice([0, 1])
            tabs.append((p, random_table(Qs, p, rng, p_id=rng.choice([0.3, 0.6, 0.85]))))
        gens = system_from_tables(Qs, tabs)
        for p, g in gens:
            check_rule(Qs, p, g)
        r = shortest_trap(Qs, gens)
        rp = shortest_trap(Qs, gens, leaks=True)
        s = symb_lengths(kinds, gens, T=T, maxreps=maxreps)
        for name, mine, theirs in (('ell', r.length, s['ell']), ("ell'", rp.length, s['ellp'])):
            if theirs is not None:
                ok = (mine == theirs)
                stats[(name, 'exact comparison', 'agree' if ok else 'DISAGREE')] += 1
            else:
                ok = (mine >= s['lower'])
                stats[(name, 'lower bound only', 'consistent' if ok else 'DISAGREE')] += 1
            if not ok:
                bad.append((it, kinds, tabs, name, mine, s))
                print('DISAGREE', it, kinds, name, mine, s, flush=True)
        stats[('ell', r.length if r.length != math.inf else 'inf')] += 1
        stats[("ell'", rp.length if rp.length != math.inf else 'inf')] += 1
        if verbose:
            print(it, kinds, [p for p, _ in tabs], r.length, rp.length, s, flush=True)
    print('cross-check: %d systems, seed %d, T=%d, maxreps=%d, %.0fs'
          % (N, seed, T, maxreps, time.time() - t0))
    for k, v in sorted(stats.items(), key=str):
        print('   ', k, v)
    print('   disagreements:', len(bad))
    return bad


if __name__ == '__main__':
    a = sys.argv[1:]
    run(int(a[0]) if a else 200, int(a[1]) if len(a) > 1 else 1,
        int(a[2]) if len(a) > 2 else 6, int(a[3]) if len(a) > 3 else 3000)
