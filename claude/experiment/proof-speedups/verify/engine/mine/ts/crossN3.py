#!/usr/bin/env python3
"""Independent cross-check of Theorem 5.1 (N3) and Corollary 4.1 (example C) with agent 4's solver.

Uses ../4/trapsolver.py (written independently by another agent of the same brief: its own
encoding by configurations (x, A, y0, z0) and R-orbits of runs, its own witness checker
check_trap). Nothing from d1.py / pairs.py is used here: N3 is re-encoded below directly from the
table in section 5.1 of the report, as rules on Q = sum of kinds of arity 1.
Bytecode writing is switched off so that nothing is written into ../4.

Usage: python3 crossN3.py [maxn]       (default maxn = 9; n = p + q + 1)
"""
import sys, time, math
sys.dont_write_bytecode = True
sys.path.insert(0, '../4')
from trapsolver import shortest_trap, check_rule  # noqa: E402


def N3_rules(p, q):
    """Labels ('P', k) for k in Z_p, ('Q', k) for k in Z_q, ('I', 0) = iota (omitted if p = 1)."""
    kinds = {('P', k): 1 for k in range(p)}
    kinds.update({('Q', k): 1 for k in range(q)})
    if p > 1:
        kinds[('I', 0)] = 1

    def G(K):
        if K[0] == 'P':
            return ('P', 1 % p) if K[1] == 0 else ('I', 0)
        if K[0] == 'Q':
            return ('Q', 1 % q) if K[1] == 0 else ('P', 1 % p)
        return K

    def S(K):
        if K == ('P', 0):
            return ('Q', 2 % q)
        if K[0] == 'Q' and K[1] != 0:
            return ('Q', (K[1] + 2) % q)
        return G(K)

    def alpha(b, pt):
        K, t = pt
        if K[0] == 'P':
            return (('P', (K[1] + 1) % p), t)
        if K[0] == 'Q':
            return (('Q', (K[1] + 1) % q), t)
        return pt

    def beta(b, pt):
        K, t = pt
        return ((S(K) if t[0] == b[0] else G(K)), t)
    return kinds, [(0, alpha), (1, beta)]


if __name__ == '__main__':
    maxn = int(sys.argv[1]) if len(sys.argv) > 1 else 9
    cases = []
    for p in range(1, maxn):
        for q in range(2, maxn):
            n = p + q + (1 if p > 1 else 0)
            if math.gcd(p, q) == 1 and n <= maxn:
                cases.append((n, p, q))
    cases.sort()
    allok = True
    for n, p, q in cases:
        kinds, gens = N3_rules(p, q)
        for k, g in gens:
            check_rule(kinds, k, g)
        t0 = time.time()
        r = shortest_trap(kinds, gens)
        rp = shortest_trap(kinds, gens, leaks=True)
        ok = (r.length == p * q * q and rp.length == p * q * q)
        allok &= ok
        print(f'N3(p={p}, q={q}) n={n}: trapsolver ell={r.length} ell\'={rp.length} '
              f'expected pq^2={p*q*q}  {"ok" if ok else "FAIL"}  '
              f'(witness x={r.x}, A={r.A}, xw={r.xw}; {r.states} states, {time.time()-t0:.1f}s)', flush=True)
    print('all ok' if allok else 'SOME FAILED')
