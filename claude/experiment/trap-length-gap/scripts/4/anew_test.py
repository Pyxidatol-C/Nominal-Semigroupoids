#!/usr/bin/env python3
"""Is the 'new atom of A' (A meeting supp(xw) outside supp(x)) ever needed?
Compares ell computed with all canonical configurations and with those where A is inside supp(x).
    python3 anew_test.py [N] [seed]"""
import sys, random, math, collections
import trapsolver as ts
from randsys import random_table, system_from_tables


def no_anew(configs):
    return [c for c in configs if c.mode != 'yz' or set(c.A) <= set(c.x[1])]


def example():
    """Q = A + A^(2); f_{b,c}: b -> (b, c), other atoms fixed, pairs (u, c) fixed, other pairs swapped."""
    def f(b, pt):
        K, t = pt
        if K == 'S':
            return ('P', (b[0], b[1])) if t[0] == b[0] else pt
        if t[1] == b[1]:
            return pt
        return ('P', (t[1], t[0]))
    return {'S': 1, 'P': 2}, [(2, f)]


if __name__ == '__main__':
    k, g = example()
    ts.check_rule(k, 2, g[0][1])
    Qs = ts.Q(k)
    full = ts.shortest_trap(Qs, g)
    part = ts.shortest_trap(Qs, g, configs=no_anew(ts.trap_configs(Qs)))
    print('example: ell =', full.length, 'witness', full.x, sorted(full.A), 'xw', full.xw,
          '| without new A-atoms:', part.length)
    N = int(sys.argv[1]) if len(sys.argv) > 1 else 300
    rng = random.Random(int(sys.argv[2]) if len(sys.argv) > 2 else 3)
    cnt = collections.Counter()
    for it in range(N):
        kinds = rng.choice([{'P': 2, 'S': 1}, {'P': 2, 'S': 1, 'k': 0}, {'S': 1, 'U': 1, 'k': 0}, {'P': 2, 'R': 2}])
        Qs = ts.Q(kinds)
        tabs = [(p, random_table(Qs, p, rng, p_id=0.5)) for p in rng.choice([[1], [2], [1, 1]])]
        gens = system_from_tables(Qs, tabs)
        a = ts.shortest_trap(Qs, gens).length
        b = ts.shortest_trap(Qs, gens, configs=no_anew(ts.trap_configs(Qs))).length
        cnt['same' if a == b else 'new A-atoms needed for the shortest trap'] += 1
        if a != b:
            cnt[('lengths', a, b)] += 1
    print('random systems:', dict(cnt))
