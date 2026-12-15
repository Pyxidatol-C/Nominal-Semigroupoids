#!/usr/bin/env python3
"""Referee check of Lemma 2.1 (d = 1 trap and leak criterion) of 3-dimension-one.md, word by word.

Independent of d1.py / brute.py: own encoding, own evaluation, and the definitions of v5 tested
without the Fixing Lemma:
  * supp(w) is computed literally as the least support of the composite function w
    (an atom u of the parameters is in supp(w) iff w^(u c) != w for a fresh atom c);
  * "w generically fixes Orbit_A(x)" is tested as in the definition: w fixes EVERY point of
    #_{supp(w)} Orbit_A(x); the points are (c, t) for c outside A u supp(w), and all atoms outside
    the parameters, A and x behave alike (w is supported by its parameters), so it suffices to test
    every parameter atom outside A u supp(w), the atom of x, and two fresh atoms;
  * witnesses: x over T0 and (a, t) for a in (parameters + one fresh atom), A over all subsets of
    parameters + that fresh atom (other atoms of A change nothing, see the review).
For every random word and every start point x = (a, t) it compares
  literal:  exists A such that (x, A) witnesses a trap      (resp. a leak)
  Lemma 2.1: G_w(t) = t, y = x w != x, and Z1 or Z2 or Z3   (resp. the leak criterion)
and also checks that no x in T0, or with a in A, is ever a trap/leak witness.

Usage: python3 lemma21.py [systems] [words_per_system] [seed] [mutant]
  mutant 1, 2, 3 = deliberately wrong criteria (power test: these must give mismatches)
"""
import random, itertools, sys

FRESH1, FRESH2, FRESH3 = 10 ** 6, 10 ** 6 + 1, 10 ** 6 + 2
MUT = 0   # power test: 1 = Z3 without b != a, 2 = no Z3, 3 = Z1 without t' in GF(w)


# ---------------------------------------------------------------- systems
# code: ('K', t') keep atom (generic only); ('P', i, t') -> (p_i, t'); ('O', e) -> e in T0
def rand_code(rng, n1, n0, k, generic, keep_bias):
    if generic and rng.random() < keep_bias:
        return ('K', rng.randrange(n1))
    opts = [('P', i, t) for i in range(k) for t in range(n1)] + [('O', e) for e in range(n0)]
    if generic:
        opts += [('K', t) for t in range(n1)]
    return rng.choice(opts)


def rand_system(rng):
    n1 = rng.randint(1, 3)
    n0 = rng.randint(0, 2)
    shape = rng.choice([[1], [0, 1], [2], [1, 1], [0, 2], [1, 2], [0, 0, 1]])
    kb = rng.choice([0.5, 0.75, 0.9])
    gens = []
    for k in shape:
        gen = [rand_code(rng, n1, n0, k, True, kb) for _ in range(n1)]
        spec = [[rand_code(rng, n1, n0, k, False, kb) for _ in range(n1)] for _ in range(k)]
        zero = [rand_code(rng, n1, n0, k, False, kb) for _ in range(n0)]
        gens.append((k, gen, spec, zero))
    return n1, n0, gens


def ap(g, P, pt):
    k, gen, spec, zero = g
    if pt[0] == 'O':
        code = zero[pt[1]]
    else:
        _, a, t = pt
        if a in P:
            code = spec[P.index(a)][t]
        else:
            code = gen[t]
            if code[0] == 'K':
                return ('L', a, code[1])
    if code[0] == 'P':
        return ('L', P[code[1]], code[2])
    return ('O', code[1])


def run(gens, word, pt):
    for gi, P in word:
        pt = ap(gens[gi], P, pt)
    return pt


def swap_pt(pt, u, c):
    if pt[0] == 'O':
        return pt
    a = pt[1]
    a = c if a == u else (u if a == c else a)
    return ('L', a, pt[2])


def least_support(n1, n0, gens, word):
    U = sorted({a for _, P in word for a in P})
    c = FRESH3
    test_atoms = U + [c, FRESH2]
    pts = [('L', a, t) for a in test_atoms for t in range(n1)] + [('O', e) for e in range(n0)]
    S = set()
    for u in U:
        # w^(u c) = w  iff  for all q: (q (u c)) w = (q w) (u c)
        for q in pts:
            if run(gens, word, swap_pt(q, u, c)) != swap_pt(run(gens, word, q), u, c):
                S.add(u)
                break
    return S


def supp_pt(pt):
    return set() if pt[0] == 'O' else {pt[1]}


def gen_fixes(n1, n0, gens, word, x, A, suppw, U):
    """literal: w fixes every point of #_{supp(w)} Orbit_A(x)."""
    if x[0] == 'O' or x[1] in A:            # Orbit_A(x) = {x}, of dimension 0
        return run(gens, word, x) == x
    t = x[2]
    cands = set(U) | {x[1], FRESH1, FRESH2}
    for c in cands:
        if c in A or c in suppw:
            continue
        p = ('L', c, t)
        if run(gens, word, p) != p:
            return False
    return True


def literal(n1, n0, gens, word):
    U = sorted({a for _, P in word for a in P})
    suppw = least_support(n1, n0, gens, word)
    universe = U + [FRESH1]
    xs = [('L', a, t) for a in universe for t in range(n1)] + [('O', e) for e in range(n0)]
    trap_x, leak_x = set(), set()
    for r in range(len(universe) + 1):
        for A in itertools.combinations(universe, r):
            A = set(A)
            for x in xs:
                if not gen_fixes(n1, n0, gens, word, x, A, suppw, U):
                    continue
                y = run(gens, word, x)
                if y != x and gen_fixes(n1, n0, gens, word, y, A, suppw, U):
                    trap_x.add(x)
                    assert x[0] == 'L' and x[1] not in A, ('trap witness with dim-0 orbit', x, A)
                if (supp_pt(x) - A) - supp_pt(y):
                    leak_x.add(x)
    return trap_x, leak_x


def Gw(n1, gens, word, t):
    for gi, _ in word:
        code = gens[gi][1][t]
        if code[0] != 'K':
            return None
        t = code[1]
    return t


def lemma(n1, n0, gens, word):
    U = sorted({a for _, P in word for a in P})
    universe = U + [FRESH1]
    trap_x, leak_x = set(), set()
    for a in universe:
        for t in range(n1):
            if Gw(n1, gens, word, t) != t:
                continue
            x = ('L', a, t)
            y = run(gens, word, x)
            if y != x:
                if y[0] == 'L' and (MUT == 3 or Gw(n1, gens, word, y[2]) == y[2]):
                    trap_x.add(x)                                   # Z1
                elif y[0] == 'O' and run(gens, word, y) == y:
                    trap_x.add(x)                                   # Z2
                elif MUT != 2 and y[0] == 'L' and (MUT == 1 or y[1] != a) and run(gens, word, y) == y:
                    trap_x.add(x)                                   # Z3
            if not (y[0] == 'L' and y[1] == a):
                leak_x.add(x)
    return trap_x, leak_x


def rand_word(rng, gens, L, pool):
    w = []
    for _ in range(L):
        gi = rng.randrange(len(gens))
        k = gens[gi][0]
        w.append((gi, tuple(rng.sample(pool, k))))
    return w


if __name__ == '__main__':
    nsys = int(sys.argv[1]) if len(sys.argv) > 1 else 3000
    nw = int(sys.argv[2]) if len(sys.argv) > 2 else 30
    seed = int(sys.argv[3]) if len(sys.argv) > 3 else 1
    MUT = int(sys.argv[4]) if len(sys.argv) > 4 else 0
    rng = random.Random(seed)
    words = mism = traps = leaks = 0
    cases = {'Z1': 0, 'Z2': 0, 'Z3': 0}
    for s in range(nsys):
        n1, n0, gens = rand_system(rng)
        for _ in range(nw):
            L = rng.randint(1, 6)
            pool = list(range(rng.randint(2, 4)))
            word = rand_word(rng, gens, L, pool)
            lt, ll = literal(n1, n0, gens, word)
            ct, cl = lemma(n1, n0, gens, word)
            words += 1
            traps += bool(lt)
            leaks += bool(ll)
            for x in ct:
                y = run(gens, word, x)
                if y[0] == 'O':
                    cases['Z2'] += 1
                elif Gw(n1, gens, word, y[2]) == y[2]:
                    cases['Z1'] += 1
                else:
                    cases['Z3'] += 1
            if lt != ct or ll != cl:
                mism += 1
                if mism <= 5:
                    print('MISMATCH', n1, n0, gens, word, 'literal', lt, ll, 'lemma', ct, cl)
    print(f'{nsys} random systems, {words} random words (length 1..6): {mism} mismatches between the '
          f'literal definitions and Lemma 2.1 (per start point x).')
    print(f'  words that are traps: {traps}; leaks: {leaks}; trap start points by case '
          f'(Z1 first, then Z2, then Z3 only): {cases}')
