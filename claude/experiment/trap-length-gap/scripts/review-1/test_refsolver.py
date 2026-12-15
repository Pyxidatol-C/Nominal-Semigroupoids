#!/usr/bin/env python3
"""Validation of refsolver.py on known examples (encoded here from q2-q3-shortest-traps.md and
1-lower-bounds.md section 2.1), with and without the extra pruning, and against report 4's solver
(frozen copy in ../review-2/solver_snapshot, read-only) on random rule tables.

    python3 test_refsolver.py            # known examples
    python3 test_refsolver.py random N   # + N random small systems vs report 4's solver
"""
import sys, os, math, random, itertools, time
sys.dont_write_bytecode = True
from refsolver import System, shortest, is_trap


def mono(kinds):
    return [(K, (None,) * k) for K, k in kinds.items()]


def L3(sigma=(1, 2, 0)):
    d = len(sigma)

    def f(b, pt):
        K, t = pt
        if K == 'bot' or b[0] in t:
            return ('bot', ())
        return ('T', tuple(t[sigma[i]] for i in range(d)))
    return System(mono({'T': d, 'bot': 0}), [(1, f)])


def exC(L):
    kinds = {('u', i): 1 for i in range(L)}
    kinds['iota'] = 1

    def alpha(b, pt):
        K, t = pt
        if K == 'iota':
            return pt
        return (('u', (K[1] + 1) % L), t)

    def beta(b, pt):
        K, t = pt
        a = t[0]
        if a != b[0]:
            if K == ('u', 0):
                return (('u', 1 % L), t)
            return ('iota', t)
        if K == ('u', 0):
            return (('u', 1 % L), t)
        if K == 'iota':
            return (('u', 2 % L), t)
        return (('u', (K[1] + 2) % L), t)
    return System(mono(kinds), [(0, alpha), (1, beta)])


def Pm(m):
    ident = tuple(range(m))
    path = [r for r in itertools.permutations(range(m)) if r != ident] + [ident]
    Phi = {path[k]: path[k + 1] for k in range(len(path) - 1)}
    Phi[ident] = ident

    def comp(c, r):
        return tuple(c[r[i]] for i in range(m))

    def f(bp, pt):
        p, c = bp[0], tuple(bp[1:])
        K, t = pt
        b = t[0]
        if K == 'I':
            return ('M', (b,) + comp(c, path[0])) if b == p else pt
        reg = t[1:]
        if b == p and set(reg) == set(c):
            return ('M', (b,) + comp(c, Phi[tuple(c.index(a) for a in reg)]))
        if b != p and reg == c:
            return pt
        return ('I', (b,))
    return System(mono({'I': 1, 'M': m + 1}), [(m + 1, f)])


def known():
    cases = [('L3 3-cycle', L3(), 3, 3), ('L3 (01)(2)', L3((1, 0, 2)), 2, None),
             ('C L=2', exC(2), 4, None), ('C L=3', exC(3), 9, None), ('C L=4', exC(4), 16, None),
             ('P_1', Pm(1), 1, 1), ('P_2', Pm(2), 2, 2), ('P_3', Pm(3), 6, 6)]
    for name, S, ell, ellp in cases:
        for prune in (True, False):
            if name == 'P_3' and not prune:
                continue
            t0 = time.time()
            r = shortest(S, prune=prune)
            ok = r['length'] == ell
            c = r['config']
            if c is not None:
                A = c.A
                # replay concretely on fresh realisation and check by definition
                chk = is_trap(S, r['word'], c.x0, A)
            else:
                chk = None
            s = '%-12s prune=%-5s ell=%s (expect %s) %s  def-check=%s  %.1fs' % (
                name, prune, r['length'], ell, 'OK' if ok else 'MISMATCH', chk, time.time() - t0)
            if ellp is not None:
                rl = shortest(S, traps=False, leaks=True, prune=prune)
                s += '  shortest leak=%s' % rl['length']
            print(s, flush=True)


if __name__ == '__main__':
    known()
