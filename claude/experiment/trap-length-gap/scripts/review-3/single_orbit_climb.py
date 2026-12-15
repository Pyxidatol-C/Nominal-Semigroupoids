#!/usr/bin/env python3
"""Probe of the unqualified claim in section 9 ("a single generator orbit ... provably at most
n^2 + 2n"): section 7.2 proves this only for ATOM-PRESERVING systems. Hill climbing over GENERAL
d = 1 systems with a single generator orbit (T0 allowed, atoms may jump), objective ell.
Uses d1.py for speed; the best system found is re-solved with trapsolver.py.

Usage: python3 single_orbit_climb.py n1 n0 k iters seed
"""
import sys, random, math
sys.dont_write_bytecode = True
import cross_d1
from lemma21 import rand_code
sys.path.insert(0, '../3')
import d1   # noqa: E402


def score(n1, n0, gens):
    L, _, _ = d1.ell(cross_d1.to_d1(n1, n0, gens))
    return -1 if L is None else L


def mutate(rng, n1, n0, g):
    k, gen, spec, zero = g
    gen, spec, zero = list(gen), [list(s) for s in spec], list(zero)
    r = rng.random()
    if r < 0.4:
        gen[rng.randrange(n1)] = rand_code(rng, n1, n0, k, True, 0.6)
    elif r < 0.8 or n0 == 0:
        i = rng.randrange(k)
        spec[i][rng.randrange(n1)] = rand_code(rng, n1, n0, k, False, 0)
    else:
        zero[rng.randrange(n0)] = rand_code(rng, n1, n0, k, False, 0)
    return (k, gen, spec, zero)


if __name__ == '__main__':
    n1, n0, k, iters, seed = (int(a) for a in sys.argv[1:6])
    rng = random.Random(seed)
    best_overall = (-1, None)
    for restart in range(4):
        g = (k, [rand_code(rng, n1, n0, k, True, 0.7) for _ in range(n1)],
             [[rand_code(rng, n1, n0, k, False, 0) for _ in range(n1)] for _ in range(k)],
             [rand_code(rng, n1, n0, k, False, 0) for _ in range(n0)])
        s = score(n1, n0, [g])
        for it in range(iters):
            g2 = mutate(rng, n1, n0, g)
            s2 = score(n1, n0, [g2])
            if s2 >= s:
                g, s = g2, s2
        if s > best_overall[0]:
            best_overall = (s, g)
    s, g = best_overall
    kinds, tg = cross_d1.to_ts(n1, n0, [g])
    from trapsolver import shortest_trap
    r = shortest_trap(kinds, tg)
    n = n1 + n0
    print(f'single general orbit n1={n1} n0={n0} k={k}: best ell found {s} (trapsolver: {r.length}); '
          f'n^2 + 2n = {n * n + 2 * n}; system {g}')
