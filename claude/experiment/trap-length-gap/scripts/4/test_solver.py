#!/usr/bin/env python3
"""Validation suite for trapsolver (a few minutes).

    python3 test_solver.py          # known examples + a small random cross-check with symb.py
    python3 test_solver.py quick    # known examples only

Checks:
  * L3 (q2-q3 note) for several sigma: ell = ell' = ord(sigma);
  * the lcm variant L3lcm: ell = ell' = lcm(ord rho1, ord rho2);
  * example C for L = 1..7: ell = ell' = L^2 = (n-1)^2;
  * the two cycle examples (constants: ell = q, ell' = 1; copies: ell = ell' = p);
  * two_cycles: ell = lcm(q1 ord(prod perms1), q2 ord(prod perms2));
  * the one-orbit system S6 on A^(2) (section 3 of the report): ell = ell' = 6;
  * every returned word passes check_trap / check_leak (done inside shortest_trap);
  * 150 random systems against symb.py (crosscheck.run)."""
import sys, math
from trapsolver import shortest_trap, check_rule, Q
from examples import L3, L3lcm, exampleC, cycle_constants, cycle_copies, two_cycles


def S6(b, pt):
    K, t = pt
    x0, x1 = t
    if b[0] == x1:
        return (K, (x1, x0))
    if b[0] == x0:
        return pt
    return (K, (x1, b[0]))


def expect(name, kinds, gens, ell, ellp):
    for p, g in gens:
        check_rule(kinds, p, g)
    r = shortest_trap(kinds, gens)
    rp = shortest_trap(kinds, gens, leaks=True)
    ok = (r.length == ell and rp.length == ellp)
    print('%-40s ell=%s (expected %s)  ell\'=%s (expected %s)  %s'
          % (name, r.length, ell, rp.length, ellp, 'ok' if ok else 'FAIL'), flush=True)
    assert ok
    return r


def main(quick=False):
    for sig in [(0,), (1, 0), (1, 2, 0), (1, 0, 2), (1, 2, 3, 0), (1, 0, 3, 2), (2, 3, 1, 0)]:
        k, g, info = L3(sig)
        expect('L3 sigma=%s' % (sig,), k, g, info['ell'], info['ell'])
    for r1, r2 in [((1, 2, 0), (1, 0, 2)), ((1, 0), (0, 1)), ((1, 0), (1, 0))]:
        k, g, info = L3lcm(r1, r2)
        expect('L3lcm %s %s' % (r1, r2), k, g, info['ell'], info['ell'])
    for L in range(1, 8):
        k, g, info = exampleC(L)
        expect('example C, L=%d' % L, k, g, L * L, L * L)
    for q in range(1, 6):
        k, g, info = cycle_constants(q)
        expect('cycle of constants q=%d' % q, k, g, q, 1)
    for p in range(1, 5):
        k, g, info = cycle_copies(p)
        expect('cycle of copies p=%d' % p, k, g, p, p)
    I2, T2, C3, T3 = (0, 1), (1, 0), (1, 2, 0), (1, 0, 2)
    for p1, p2 in [([I2], [T2, I2]), ([T2], [I2, I2, I2]), ([T3], [C3])]:
        k, g, info = two_cycles(p1, p2)
        expect('two_cycles %s %s' % (p1, p2), k, g, info['ell'], info['ell'])
    expect('S6 on A^(2)', {'P': 2}, [(1, S6)], 6, 6)
    if not quick:
        from crosscheck import run
        bad = run(150, 7, 6, 2000)
        assert not bad
    print('all tests passed')


if __name__ == '__main__':
    main(len(sys.argv) > 1 and sys.argv[1] == 'quick')
