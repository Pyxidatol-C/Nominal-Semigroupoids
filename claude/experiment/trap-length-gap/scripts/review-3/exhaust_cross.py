#!/usr/bin/env python3
"""Exhaustive cross-check d1.py vs trapsolver.py over ALL general d = 1 systems of a given shape.

Also recomputes the exhaustive maxima of section 10.2 of the report with the independent solver.

Usage: python3 exhaust_cross.py n1 n0 shape [procs]      e.g.  python3 exhaust_cross.py 3 0 0,1 8
"""
import sys, itertools, math
sys.dont_write_bytecode = True
from multiprocessing import get_context
import cross_d1


def opts(n1, n0, k, generic):
    o = [('K', t) for t in range(n1)] if generic else []
    return o + [('P', i, t) for i in range(k) for t in range(n1)] + [('O', e) for e in range(n0)]


def gens_of(n1, n0, k):
    g, s = opts(n1, n0, k, True), opts(n1, n0, k, False)
    out = []
    for gen in itertools.product(g, repeat=n1):
        for sf in itertools.product(s, repeat=k * n1):
            spec = [list(sf[i * n1:(i + 1) * n1]) for i in range(k)]
            for zero in itertools.product(s, repeat=n0):
                out.append((k, list(gen), spec, list(zero)))
    return out


ARGS = {}


def work(i):
    n1, n0, shape, choices = ARGS['n1'], ARGS['n0'], ARGS['shape'], ARGS['choices']
    first = choices[0][i]
    res = []
    for rest in itertools.product(*choices[1:]):
        gens = [first] + list(rest)
        ok, L, Lp = cross_d1.compare(n1, n0, gens)
        res.append((ok, L, Lp, None if ok else gens))
    return res


if __name__ == '__main__':
    n1, n0 = int(sys.argv[1]), int(sys.argv[2])
    shape = [int(s) for s in sys.argv[3].split(',')]
    procs = int(sys.argv[4]) if len(sys.argv) > 4 else 8
    choices = [gens_of(n1, n0, k) for k in shape]
    ARGS.update(n1=n1, n0=n0, shape=shape, choices=choices)
    total = bad = oinf = leak_no_trap = 0
    maxL = maxLp = 0
    ctx = get_context('fork')
    with ctx.Pool(procs) as pool:
        for res in pool.imap_unordered(work, range(len(choices[0])), chunksize=4):
            for ok, L, Lp, g in res:
                total += 1
                if not ok:
                    bad += 1
                    if bad <= 3:
                        print('MISMATCH', g)
                if L is not None:
                    oinf += 1
                    maxL = max(maxL, L)
                    maxLp = max(maxLp, Lp)
                elif Lp is not None:
                    leak_no_trap += 1
    print(f'n1={n1} n0={n0} shape={shape}: {total} systems, {oinf} orbit-infinite, max ell = {maxL}, '
          f'max ell\' = {maxLp}, leak but no trap: {leak_no_trap}; d1 vs trapsolver mismatches: {bad}')
