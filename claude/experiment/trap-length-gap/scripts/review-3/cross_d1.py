#!/usr/bin/env python3
"""Referee check of section 6 (abstract states, cutting) as implemented in d1.py, against agent 4's
independent solver trapsolver.py, on general d = 1 systems (T0 allowed, atoms may jump to parameters).

For each system: ell and ell' from d1.py (built on Lemma 2.1 and the abstract states of section 6)
and from trapsolver.shortest_trap (configurations (x, A, y0, z0) and R-orbits of runs; its own
literal re-check of the word found). Also checks the per-case bounds ell_Z <= N_Z - 1 of section 6.
Both solvers are imported read-only; bytecode writing is off, so nothing is written to ../3 or ../4.

Usage: python3 cross_d1.py [random_systems] [seed]
"""
import sys, random, math
sys.dont_write_bytecode = True
sys.path.insert(0, '../3')
sys.path.insert(0, '../4')
import d1                                   # noqa: E402
from trapsolver import shortest_trap        # noqa: E402
from lemma21 import rand_system             # noqa: E402


def to_d1(n1, n0, gens):
    conv = lambda c: ('A', c[1]) if c[0] == 'K' else c
    G = [d1.Gen(k, [conv(c) for c in gen], [[conv(c) for c in s] for s in spec], [conv(c) for c in zero],
                name=f'g{i}') for i, (k, gen, spec, zero) in enumerate(gens)]
    return d1.System(n1, n0, G)


def to_ts(n1, n0, gens):
    kinds = {('T', t): 1 for t in range(n1)}
    kinds.update({('O', e): 0 for e in range(n0)})

    def mk(g):
        k, gen, spec, zero = g

        def rule(b, pt):
            K, tup = pt
            if K[0] == 'O':
                code = zero[K[1]]
            else:
                a = tup[0]
                if a in b:
                    code = spec[b.index(a)][K[1]]
                else:
                    code = gen[K[1]]
                    if code[0] == 'K':
                        return (('T', code[1]), (a,))
            if code[0] == 'P':
                return (('T', code[2]), (b[code[1]],))
            return (('O', code[1]), ())
        return (k, rule)
    return kinds, [mk(g) for g in gens]


def NZ(n1, n0):
    return (n1 * n1 * (n0 + 2 * n1),
            n1 * (n0 * n0 + 2 * n0 * n1 + 2 * n1 * n1),
            n1 * ((n0 + 2 * n1) ** 2 + n1 * n1))


def compare(n1, n0, gens, label=''):
    S = to_d1(n1, n0, gens)
    L, case, _ = d1.ell(S)
    Lk, _ = d1.ell_leak(S)
    Lp = L if Lk is None else (Lk if L is None else min(L, Lk))
    kinds, tg = to_ts(n1, n0, gens)
    r = shortest_trap(kinds, tg)
    rp = shortest_trap(kinds, tg, leaks=True)
    tl = None if r.length == math.inf else r.length
    tlp = None if rp.length == math.inf else rp.length
    # per-case bounds of section 6
    caps = NZ(n1, n0)
    perc = []
    for fn, cap in zip((d1.search_Z1, d1.search_Z2, d1.search_Z3), caps):
        if fn is d1.search_Z2 and n0 == 0:
            perc.append(None)
            continue
        lz, _ = fn(S)
        perc.append(lz)
        assert lz is None or lz <= cap - 1, ('section 6 bound violated', label, gens, lz, cap)
    ok = (L == tl) and (Lp == tlp)
    if label:
        print(f'{label}: d1 ell={L} ({case}) ell\'={Lp} | trapsolver ell={tl} ell\'={tlp} | '
              f'per case Z1,Z2,Z3 = {perc}, caps N_Z-1 = {[c - 1 for c in caps]}  {"ok" if ok else "MISMATCH"}')
    return ok, L, Lp


KNOWN = {
    # report section 10.2, extremal systems (codes: ('K', t) keeps the atom)
    'n=2 [0,1] ell=4': (2, 0, [(0, [('K', 1), ('K', 0)], [], []),
                               (1, [('K', 1), ('P', 0, 0)], [[('P', 0, 0), ('P', 0, 0)]], [])]),
    'n=3 [0,1] ell=10': (3, 0, [(0, [('K', 0), ('K', 2), ('K', 1)], [], []),
                                (1, [('K', 1), ('P', 0, 2), ('K', 1)], [[('P', 0, 2), ('P', 0, 0), ('P', 0, 0)]], [])]),
    "n=3 [0,1] ell'=8": (3, 0, [(0, [('K', 0), ('K', 2), ('K', 1)], [], []),
                                (1, [('K', 1), ('K', 1), ('K', 0)], [[('P', 0, 1), ('P', 0, 2), ('P', 0, 2)]], [])]),
    'n=4 pair ell=13': (4, 0, [(0, [('K', 1), ('K', 0), ('K', 3), ('K', 2)], [], []),
                               (1, [('K', 0), ('K', 3), ('K', 1), ('K', 0)], [[('P', 0, 0), ('P', 0, 3), ('P', 0, 1), ('P', 0, 1)]], [])]),
    # q2-q3: A + {c_0..c_{q-1}}, b -> c_0, c_v cycled (here q = 4): ell = q, ell' = 1
    'A+{c0..c3}': (1, 4, [(1, [('K', 0)], [[('O', 0)]], [('O', 1), ('O', 2), ('O', 3), ('O', 0)])]),
}


if __name__ == '__main__':
    trials = int(sys.argv[1]) if len(sys.argv) > 1 else 1000
    seed = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    for name, (n1, n0, gens) in KNOWN.items():
        compare(n1, n0, gens, name)
    rng = random.Random(seed)
    bad = 0
    hist = {}
    for tr in range(trials):
        n1, n0, gens = rand_system(rng)
        ok, L, Lp = compare(n1, n0, gens)
        hist[L] = hist.get(L, 0) + 1
        if not ok:
            bad += 1
            compare(n1, n0, gens, f'MISMATCH #{tr}')
    print(f'{trials} random general d = 1 systems (seed {seed}): {bad} mismatches between d1.py and '
          f'trapsolver.py in (ell, ell\'); section 6 per-case bounds held throughout.')
    print('  histogram of ell:', dict(sorted(hist.items(), key=lambda kv: (kv[0] is None, kv[0] or 0))))
