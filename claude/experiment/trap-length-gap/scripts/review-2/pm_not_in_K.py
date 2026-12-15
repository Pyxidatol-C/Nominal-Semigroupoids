#!/usr/bin/env python3
"""Referee check: report 1's permutation machine P_m is NOT in report 2's class K'.

Imports report 1's encoding (../1/perm_machine.py, read-only).  For m = 1..4:
 (1) F_0 is empty: every orbit of Q (kinds I and M) has a point moved by some generator;
 (2) the K' condition fails at u = (b; c) in M, f = f_{p,c} with p != b, met parameter c_1,
     fresh c': neither mirror (u f = u, but (u' f)^(c_1 c') = (b; init)) nor a kill (F_0 empty).
So Theorem 3.2's bound n*d*g(2d-2) = 2(m+1) g(2m) does not apply to P_m, and, since F_0 is empty,
no trap of P_m has a one-atom kill refinement (Corollary 3.4 does not apply either).

usage: python3 pm_not_in_K.py
"""
import sys, os
sys.dont_write_bytecode = True
here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(here, '..', '1'))
import perm_machine as PM

def swap(pt, a, b):
    K, t = pt
    return (K, tuple(b if x == a else a if x == b else x for x in t))

for m in range(1, 5):
    kinds, [(p, f)] = PM.machine(m, PM.lex_path(m))
    b = 0; c = tuple(range(1, m + 1)); fresh = 100
    # (1) no frozen orbit
    xI = ('I', (b,))
    assert f((b,) + c, xI) != xI                        # (b; init) is addressed and moves to M
    xM = ('M', (b,) + c)
    assert f((50,) + tuple(range(51, 51 + m)), xM) == ('I', (b,))   # mismatched M point falls to I
    # (2) K' fails: u = (b; c), f = f_{p, c} with p = 99 != b, met parameter c_1, fresh c'
    u = ('M', (b,) + c); params = (99,) + c
    uf = f(params, u)
    u2 = swap(u, c[0], fresh)                           # u' = u^(c_1 c')
    mirrored = swap(f(params, u2), c[0], fresh)         # (u' f)^(c_1 c')
    assert uf == u and mirrored == ('I', (b,)) and uf != mirrored
    print('m=%d: F_0 empty; K\' fails at u=%s, f=f_%s: u f = %s, (u\' f)^(c1 c\') = %s; '
          'Theorem 3.2 bound 2(m+1)g(2m) vs ell = m! = %d' % (m, u, params, uf, mirrored,
          __import__('math').factorial(m)))
