#!/usr/bin/env python3
"""Referee check of the counts N_Z1, N_Z2, N_Z3 of section 6 by brute-force orbit enumeration.

A concrete state is (u, v, x) in case Z1, (u, x, z) in cases Z2 and Z3 (u, v generic labels).
Points of Q = (A x T1) + T0 are ('O', e) or (atom, t). Atoms of x, z are never c_y, c_z, so they range
over the named atoms N (a in Z1, none in Z2, b in Z3) and anonymous atoms; orbits under the
permutations fixing N u {c_y, c_z} = canonical renaming of the anonymous atoms.

Usage: python3 count_states.py [max_n1] [max_n0]
"""
import sys, itertools


def points(n1, n0, atoms):
    return [('O', e) for e in range(n0)] + [(a, t) for a in atoms for t in range(n1)]


def canon(pts, named):
    ren, out = {}, []
    for p in pts:
        if p[0] == 'O' or p[0] in named:
            out.append(p)
        else:
            out.append((ren.setdefault(p[0], 'anon%d' % len(ren)), p[1]))
    return tuple(out)


def count(n1, n0, k_pts, named):
    atoms = list(named) + ['d%d' % i for i in range(k_pts)]
    S = set(canon(c, named) for c in itertools.product(points(n1, n0, atoms), repeat=k_pts))
    return len(S)


if __name__ == '__main__':
    m1 = int(sys.argv[1]) if len(sys.argv) > 1 else 4
    m0 = int(sys.argv[2]) if len(sys.argv) > 2 else 3
    allok = True
    for n1 in range(1, m1 + 1):
        for n0 in range(0, m0 + 1):
            z1 = n1 * n1 * count(n1, n0, 1, ('a',))
            z2 = n1 * count(n1, n0, 2, ())
            z3 = n1 * count(n1, n0, 2, ('b',))
            f1 = n1 * n1 * (n0 + 2 * n1)
            f2 = n1 * (n0 * n0 + 2 * n0 * n1 + 2 * n1 * n1)
            f3 = n1 * ((n0 + 2 * n1) ** 2 + n1 * n1)
            n = n1 + n0
            ok = (z1, z2, z3) == (f1, f2, f3) and max(f1, f2) <= 2 * n ** 3 and f3 <= 5 * n ** 3
            allok &= ok
            print(f'n1={n1} n0={n0}: enumerated {z1, z2, z3}, formulas {f1, f2, f3}, 5n^3={5 * n ** 3}  '
                  f'{"ok" if ok else "FAIL"}')
    print('all ok' if allok else 'SOME FAILED')
