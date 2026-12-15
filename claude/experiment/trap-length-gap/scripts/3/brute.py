#!/usr/bin/env python3
"""Literal brute-force check of the d = 1 solver in d1.py.

For a system S and a length bound Lmax, enumerate every composite f_1 ... f_j (j <= Lmax) up to
renaming of atoms (new parameter atoms are introduced in increasing order), and test the
definitions of v5 literally:
  * witnesses (x, A): x ranges over (used atoms x T1) + T0 and over one fresh atom x T1, and A over
    all subsets of the used atoms (by v5's margin remark at Lemma 6, A can be shrunk into supp(w),
    which is inside the used atoms);
  * "w generically fixes Orbit_A(x)" is tested by Fixing Lemma (a)(iv): w fixes the point of
    #_B Orbit_A(x), B = used atoms, obtained by replacing the atoms of x outside A by fresh atoms;
  * trap: generically fixes Orbit_A(x), x w != x, generically fixes Orbit_A(x w);
  * leak: generically fixes Orbit_A(x), and some atom of supp_A(x) is not in supp(x w).
This uses neither the trap criterion of the report nor the abstract states of d1.py.

Usage: python3 brute.py [trials] [seed]   -- random systems, compares with d1.ell / d1.ell_leak.
"""
import random, sys, itertools
import d1

FRESH = 10 ** 6


def words(S, Lmax):
    """Yield (word, used) for all canonical words of length 1..Lmax, by increasing length."""
    def rec(word, used, L):
        if len(word) == L:
            yield list(word), used
            return
        for gi, g in enumerate(S.gens):
            for P in param_choices(g.k, used):
                nu = max([used] + [a + 1 for a in P])
                word.append((gi, P))
                yield from rec(word, nu, L)
                word.pop()
    for L in range(1, Lmax + 1):
        yield from rec([], 0, L)


def param_choices(k, used):
    out = []

    def rec(i, cur, nnew):
        if i == k:
            out.append(tuple(cur))
            return
        for a in range(used + nnew + 1):
            if a in cur:
                continue
            if a == used + nnew:
                cur.append(a); rec(i + 1, cur, nnew + 1); cur.pop()
            else:
                cur.append(a); rec(i + 1, cur, nnew); cur.pop()
    rec(0, [], 0)
    return out


def run(S, word, x):
    for gi, P in word:
        x = d1.apply(S.gens[gi], P, x)
    return x


def supp(x):
    return set() if x[0] == 'O' else {x[0]}


def generic_copy(x, A):
    if x[0] == 'O' or x[0] in A:
        return x
    return (FRESH, x[1])


def is_trap_or_leak(S, word, used):
    trap = leak = False
    atoms = list(range(used))
    pts = [(a, t) for a in atoms + [FRESH + 1] for t in range(S.n1)] + [('O', e) for e in range(S.n0)]
    for r in range(len(atoms) + 1):
        for A in itertools.combinations(atoms, r):
            A = set(A)
            for x in pts:
                y = generic_copy(x, A)
                if run(S, word, y) != y:
                    continue
                xw = run(S, word, x)
                if xw == x:
                    continue
                z = generic_copy(xw, A)
                if run(S, word, z) == z:
                    trap = True
                if (supp(x) - A) - supp(xw):
                    leak = True
                if trap and leak:
                    return True, True
    return trap, leak


def brute(S, Lmax):
    """(shortest trap length or None, shortest leak length or None) among words of length <= Lmax."""
    bt = bl = None
    for w, used in words(S, Lmax):
        j = len(w)
        if bt is not None and bl is not None:
            break
        if (bt is None or j < bt) or (bl is None or j < bl):
            t, l = is_trap_or_leak(S, w, used)
            if t and (bt is None or j < bt):
                bt = j
            if l and (bl is None or j < bl):
                bl = j
    return bt, bl


def random_code(rng, n1, n0, k, generic):
    opts = []
    if generic:
        opts += [('A', t) for t in range(n1)]
    opts += [('P', i, t) for i in range(k) for t in range(n1)]
    opts += [('O', e) for e in range(n0)]
    return rng.choice(opts)


def random_system(rng, n1, n0, ks, bias=0.7):
    gens = []
    for idx, k in enumerate(ks):
        # bias towards keeping atoms (otherwise almost everything dies immediately)
        gen = []
        for t in range(n1):
            if rng.random() < bias:
                gen.append(('A', rng.randrange(n1)))
            else:
                gen.append(random_code(rng, n1, n0, k, True))
        spec = [[random_code(rng, n1, n0, k, False) for t in range(n1)] for i in range(k)]
        zero = [random_code(rng, n1, n0, k, False) for e in range(n0)]
        gens.append(d1.Gen(k, gen, spec, zero, name=f'g{idx}'))
    return d1.System(n1, n0, gens)


if __name__ == '__main__':
    trials = int(sys.argv[1]) if len(sys.argv) > 1 else 200
    seed = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    rng = random.Random(seed)
    stats = {}
    bad = 0
    for tr in range(trials):
        n1 = rng.randint(1, 3)
        n0 = rng.randint(0, 2)
        ks = rng.choice([[1], [0, 1], [2], [1, 1], [0, 2], [1, 2]])
        S = random_system(rng, n1, n0, ks)
        Lmax = 4 if max(ks) <= 1 and len(ks) <= 2 else 3
        bt, bl = brute(S, Lmax)
        st, _, _ = d1.ell(S)
        sl, _ = d1.ell_leak(S)
        ct = st if (st is not None and st <= Lmax) else None
        cl = sl if (sl is not None and sl <= Lmax) else None
        ok = (ct == bt) and (cl == bl)
        key = (bt, bl)
        stats[key] = stats.get(key, 0) + 1
        if not ok:
            bad += 1
            print('MISMATCH', S.n1, S.n0, ks, 'brute', bt, bl, 'solver', st, sl)
            print(S.gens)
    print(f'{trials} random systems, {bad} mismatches; (shortest trap, shortest leak) <= Lmax:')
    for k in sorted(stats, key=lambda k: (str(k[0]), str(k[1]))):
        print('  ', k, stats[k])
