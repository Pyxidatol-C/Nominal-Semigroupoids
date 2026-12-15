#!/usr/bin/env python3
"""Definition-level brute force (no configuration/BFS reduction): enumerate every word of length
<= L up to renaming of atoms, and every witness (x, A), and test the trap / leak definitions
directly (generic fixing tested on one generic point, Fixing Lemma (a)(iv)).

Only two facts from v5 are used to make the witness space finite:
  - A can be shrunk to A n supp(w) (v5, margin remark at Lemma trap-then-oinf), so A <= params;
  - then A can be shrunk further to A n (supp(x) u supp(xw)) (Fixing Lemma (c)).
Points x are enumerated up to Aut_params: each coordinate is a parameter atom or a fresh atom.

    python3 brute.py m CYCLE L [PROCS]      # monoid clock machine of report 1 section 3
"""
import sys, itertools, time, math
sys.dont_write_bytecode = True
from multiprocessing import get_context
from clockdef import clock_machine, nonid_cycle, any_cycle

FRESH = 10 ** 6


def words_params(p, L):
    """all L-tuples of injective p-tuples of atoms, atoms numbered by first occurrence"""
    out = []

    def rec(pref, n):
        if len(pref) == L:
            out.append(tuple(pref))
            return

        def tup(cur, used, nn):
            if len(cur) == p:
                yield tuple(cur), nn
                return
            for a in range(nn):
                if a not in used:
                    yield from tup(cur + [a], used | {a}, nn)
            yield from tup(cur + [nn], used | {nn}, nn + 1)
        for t, nn in tup([], frozenset(), n):
            rec(pref + [t], nn)
    rec([], 0)
    return out


def patterns(kinds, params):
    """points whose atoms are parameters or fresh atoms (fresh atoms distinct, FRESH + i)"""
    out = []
    for K, k in kinds.items():
        def rec(i, cur, used):
            if i == k:
                out.append((K, tuple(cur)))
                return
            for a in params:
                if a not in used:
                    rec(i + 1, cur + [a], used | {a})
            rec(i + 1, cur + [FRESH + i], used)
        rec(0, [], frozenset())
    return out


G = {}


def check_word(job):
    labels, ps = job
    kinds, gens = G['kinds'], G['gens']
    word = list(zip(labels, ps))
    params = sorted(set(a for t in ps for a in t))
    pset = set(params)

    def run(pt):
        for gi, b in word:
            pt = gens[gi][1](b, pt)
        return pt
    found = []
    pats = patterns(kinds, params)
    for y in pats:
        Ay = frozenset(a for a in y[1] if a < FRESH)
        frpos = [i for i, a in enumerate(y[1]) if a >= FRESH]
        if not frpos:
            continue            # Orbit_A(x) = {x}: generically fixed only if x w = x
        if run(y) != y:
            continue
        # x: replace the fresh coordinates of y by parameters outside Ay, or fresh atoms
        opts = [a for a in params if a not in Ay]

        def xs(i, cur, used):
            if i == len(frpos):
                yield tuple(cur)
                return
            for a in opts:
                if a not in used:
                    c2 = list(cur); c2[frpos[i]] = a
                    yield from xs(i + 1, c2, used | {a})
            c2 = list(cur); c2[frpos[i]] = 2 * FRESH + i
            yield from xs(i + 1, c2, used)
        for xt in xs(0, list(y[1]), frozenset()):
            x = (y[0], xt)
            xw = run(x)
            # leak, A = Ay
            lost = [a for a in x[1] if a not in Ay and a not in xw[1]]
            if lost:
                found.append(('leak', word, x, sorted(Ay)))
            if xw == x:
                continue
            extra = [a for a in xw[1] if a in pset and a not in Ay and a not in x[1]]
            for r in range(len(extra) + 1):
                for E in itertools.combinations(extra, r):
                    A = Ay | frozenset(E)
                    z = (xw[0], tuple(a if a in A else 3 * FRESH + i for i, a in enumerate(xw[1])))
                    if run(z) == z:
                        found.append(('trap', word, x, sorted(A)))
    return found


def init(m, cs):
    kind, P = cs.split(':')
    P = int(P)
    cyc = {'nonid': nonid_cycle(m, P), 'idlast': any_cycle(m, P, False),
           'idfirst': any_cycle(m, P, True)}[kind]
    kinds, gens = clock_machine(m, cyc, c3='D')
    G['kinds'], G['gens'], G['cyc'] = kinds, gens, cyc


if __name__ == '__main__':
    m, cs, Lmax = int(sys.argv[1]), sys.argv[2], int(sys.argv[3])
    procs = int(sys.argv[4]) if len(sys.argv) > 4 else 8
    init(m, cs)
    ng = len(G['gens'])
    p = m + 1
    print('clock machine m=%d cycle=%s; all words of length <= %d' % (m, G['cyc'], Lmax), flush=True)
    ctx = get_context('fork')
    for L in range(1, Lmax + 1):
        t0 = time.time()
        jobs = [(labels, ps) for ps in words_params(p, L)
                for labels in itertools.product(range(ng), repeat=L)]
        nt = {'trap': 0, 'leak': 0}
        ex = {}
        with ctx.Pool(procs) as pool:
            for res in pool.imap_unordered(check_word, jobs, chunksize=200):
                for f in res:
                    nt[f[0]] += 1
                    ex.setdefault(f[0], f)
        print('  L=%d: %d words, traps found %d, leaks found %d  (%.0fs)%s' % (
            L, len(jobs), nt['trap'], nt['leak'], time.time() - t0,
            ('  e.g. %r' % (ex,)) if ex else ''), flush=True)
