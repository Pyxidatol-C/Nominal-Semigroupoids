#!/usr/bin/env python3
"""Theorem 2 (report 1, section 3) with the referee's solver refsolver.py.

    python3 clock_ref.py mon m CYCLE [noprune]   # monoid version, CYCLE = nonid:P | idlast:P | idfirst:P
    python3 clock_ref.py cat m CYCLE [noprune]   # category version (objects X_C, K = m, d = 1)
    extra option procsN: N worker processes for the trap search

Prints: the Lemma 4 word checked by definition, the shortest trap (searching lengths <= P^2),
and the shortest leak (exhaustive search, inf = no leak at all).
"""
import sys, time, math, itertools
sys.dont_write_bytecode = True
from refsolver import System, shortest, shortest_par, is_trap, is_leak
from clockdef import clock_machine, lemma4_word, nonid_cycle, any_cycle


def parse_cycle(m, s):
    kind, P = s.split(':')
    P = int(P)
    return {'nonid': lambda: nonid_cycle(m, P), 'idlast': lambda: any_cycle(m, P, False),
            'idfirst': lambda: any_cycle(m, P, True)}[kind]()


def mon_system(m, cyc):
    kinds, gens = clock_machine(m, cyc, c3='D')
    shapes = [(K, (None,) * k) for K, k in kinds.items()]
    return System(shapes, gens), None


def cat_system(m, cyc):
    """objects X_C, C = {900..900+m-1}: points (b; *), (b; t) in R, Cl with t an ordering of C,
    b not in C.  Generators f^lam_{p,c}: X_C -> X_C exist only for c an ordering of C, p not in C."""
    C = tuple(900 + i for i in range(m))
    kinds, gens = clock_machine(m, cyc, c3='literal')    # C3 never ill-defined here: b not in C
    gens2 = []
    for p, f in gens:
        def g(bp, pt, f=f):
            if set(bp[1:]) != set(C):
                return None
            return f(bp, pt)
        gens2.append((p, g))
    shapes = [('D', (None,))] + [(K, (None,) + o) for K in ('R', 'Cl')
                                 for o in itertools.permutations(C)]
    return System(shapes, gens2, consts=C), C


if __name__ == '__main__':
    ver, m, cs = sys.argv[1], int(sys.argv[2]), sys.argv[3]
    prune = 'noprune' not in sys.argv[4:]
    procs = int(([a[5:] for a in sys.argv[4:] if a.startswith('procs')] or ['1'])[0])
    cyc = parse_cycle(m, cs)
    P = len(cyc)
    S, C = (mon_system if ver == 'mon' else cat_system)(m, cyc)
    print('%s m=%d P=%d cycle=%s prune=%s' % (ver, m, P, cyc, prune), flush=True)
    word, x, A = lemma4_word(m, cyc)
    if C is not None:      # rename c = (1..m) to C
        ren = {i + 1: C[i] for i in range(m)}
        word = [(gi, tuple(ren.get(a, a) for a in b)) for gi, b in word]
        x = (x[0], tuple(ren.get(a, a) for a in x[1]))
        A = set(C)
    print('  Lemma 4 word (length %d) is a trap by definition: %s' % (len(word), is_trap(S, word, x, A)),
          flush=True)
    t0 = time.time()
    r = (shortest(S, upper=P * P, prune=prune) if procs == 1 else
         shortest_par(S, upper=P * P, prune=prune, procs=procs))
    c = r['config']
    s = '  shortest trap (searched lengths <= %d): %s  [%d configs, %d states, %.0fs]' % (
        P * P, r['length'], r['nconfigs'], r['states'], time.time() - t0)
    if c is not None:
        s += '\n    witness mode=%s x0=%r A=%r y0=%r z0=%r def-check=%s' % (
            c.mode, c.x0, sorted(c.A), c.y0, c.z0, is_trap(S, r['word'], c.x0, c.A))
        s += '\n    word: ' + ' '.join('%d%r' % (gi, b) for gi, b in r['word'])
    print(s, flush=True)
    t0 = time.time()
    r = shortest(S, traps=False, leaks=True, prune=prune)
    print('  shortest leak (exhaustive): %s  [%d configs, %d states, %.0fs]' % (
        r['length'], r['nconfigs'], r['states'], time.time() - t0), flush=True)
