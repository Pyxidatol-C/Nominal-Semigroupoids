#!/usr/bin/env python3
"""Checks for the special classes of section 7 of the report, and for the padding lemma.

  python3 classes.py P        family P(p,q) (one generator orbit, permutation generic map): ell = p q
  python3 classes.py bounds   random atom-preserving systems: one generic map => ell <= n^2 + 2n;
                              permutation generic maps => ell <= max(n, max_{p+q<=n} lcm(p,q))
  python3 classes.py pad      random general d = 1 systems: adding an isolated fixed label keeps ell, ell'
"""
import sys, random
from math import gcd
import pairs, d1, gsearch


def family_P(p, q):
    """Labels 0..p-1 = C_p, p..p+q-1 = C_q. One generator orbit beta_b:
    G = +1 on both cycles; S = G except S(0_p) = 0_q."""
    n = p + q
    G = [0] * n
    for i in range(p):
        G[i] = (i + 1) % p
    for i in range(q):
        G[p + i] = p + (i + 1) % q
    S = list(G)
    S[0] = p
    return n, [(tuple(G), [tuple(S)])]


def lcm(a, b):
    return a * b // gcd(a, b)


def perm_bound(n):
    return max([n] + [lcm(a, b) for a in range(1, n) for b in range(1, n - a + 1)])


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'P'
    if cmd == 'P':
        for p in range(1, 9):
            for q in range(1, 12):
                if gcd(p, q) != 1:
                    continue
                n, gens = family_P(p, q)
                L = pairs.ell_pairs(n, pairs.letters_of(n, gens))
                assert L == p * q, (p, q, L)
        print('family P(p,q), p<=8, q<=11 coprime: ell = p q in all cases')
        S = pairs.to_d1(*family_P(3, 4))
        print('  cross-check with d1.py, P(3,4):', d1.ell(S)[0], 'leak:', d1.ell_leak(S)[0])
    elif cmd == 'bounds':
        rng = random.Random(11)
        worst1, worstp = 0.0, 0.0
        for tr in range(4000):
            n = rng.randint(2, 7)
            # one generic map shared by all letters
            G = tuple(rng.randrange(n) for _ in range(n))
            k = rng.randint(1, 3)
            gens = [(G, [tuple(rng.randrange(n) for _ in range(n)) for _ in range(k)])]
            L = pairs.ell_pairs(n, pairs.letters_of(n, gens))
            if L is not None:
                assert L <= n * n + 2 * n, (n, gens, L)
                worst1 = max(worst1, L / (n * n))
            # permutation generic maps, several orbits
            shape = rng.choice([[0, 1], [1], [1, 1], [0, 2], [0, 0, 1]])
            gens = []
            for kk in shape:
                P = list(range(n)); rng.shuffle(P)
                gens.append((tuple(P), [tuple(rng.randrange(n) for _ in range(n)) for _ in range(kk)]))
            L = pairs.ell_pairs(n, pairs.letters_of(n, gens))
            if L is not None:
                assert L <= perm_bound(n), (n, gens, L)
                worstp = max(worstp, L / perm_bound(n))
        print(f'4000 random trials each: bounds hold; max ell/n^2 (one generic map) = {worst1:.3f}, '
              f'max ell/bound (permutations) = {worstp:.3f}')
    elif cmd == 'pad':
        rng = random.Random(5)
        for tr in range(300):
            n1 = rng.randint(1, 3); n0 = rng.randint(0, 2)
            shape = rng.choice([[1], [0, 1], [1, 1], [2]])
            S = d1.System(n1, n0, [gsearch.random_gen(rng, n1, n0, k) for k in shape])
            # add label n1, fixed generically and specially by every generator
            gens2 = []
            for g in S.gens:
                gen = list(g.gen) + [('A', n1)]
                spec = [list(s) + [('P', i, n1)] for i, s in enumerate(g.spec)]
                gens2.append(d1.Gen(g.k, gen, spec, list(g.zero)))
            S2 = d1.System(n1 + 1, n0, gens2)
            a = (d1.ell(S)[0], d1.ell_leak(S)[0])
            b = (d1.ell(S2)[0], d1.ell_leak(S2)[0])
            assert a == b, (S.gens, a, b)
        print('300 random systems: padding with an isolated fixed label never changes (ell, shortest leak)')
