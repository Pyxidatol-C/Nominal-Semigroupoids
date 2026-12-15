#!/usr/bin/env python3
"""Referee checks of sections 5.4 and 7 of 3-dimension-one.md with agent 4's trapsolver.py only
(no code of agent 3 is used; trapsolver is imported read-only, bytecode writing off).

  python3 classes_ts.py P        family P(p, q): ell = ell' = p q             (7.4)
  python3 classes_ts.py one      one shared generic map: ell = the formula of 7.2, ell <= n^2 + 2n
                                 (and the sharper ell <= n^2 - 1 noted in the review)
  python3 classes_ts.py perm     permutation generic maps: ell <= max(n, floor(n^2/4))   (7.3)
  python3 classes_ts.py top1     n1 = 1: orbit-infinite => ell' = 1                      (7.1)
  python3 classes_ts.py pad      padding with an isolated fixed label keeps ell and ell' (5.4)
"""
import sys, random, math
from math import gcd
from collections import deque
sys.dont_write_bytecode = True
sys.path.insert(0, '../4')
from trapsolver import shortest_trap      # noqa: E402
from cross_d1 import to_ts                 # noqa: E402  (own converter, no agent-3 code)
from lemma21 import rand_system            # noqa: E402


def ap_system(n, letters):
    """atom-preserving system on A x {0..n-1}: letters = list of (k, G, [S_1..S_k])."""
    gens = []
    for k, G, Ss in letters:
        gens.append((k, [('K', G[t]) for t in range(n)], [[('P', i, S[t]) for t in range(n)] for i, S in enumerate(Ss)], []))
    return n, 0, gens


def ell(n1, n0, gens, leaks=False):
    kinds, tg = to_ts(n1, n0, gens)
    r = shortest_trap(kinds, tg, leaks=leaks)
    return None if r.length == math.inf else r.length


def formula72(n, G, specs):
    """section 7.2: min j >= 1 with t != t', G^j t = t, G^j t' = t', and a walk of length j in Gamma."""
    def period(t):
        s, j = G[t], 1
        while j <= n and s != t:
            s, j = G[s], j + 1
        return j if s == t else None
    edges = {s: {G[s]} | {S[s] for S in specs} for s in range(n)}
    best = None
    for t in range(n):
        p = period(t)
        if p is None:
            continue
        for tp in range(n):
            q = period(tp)
            if tp == t or q is None:
                continue
            L = p * q // gcd(p, q)
            dist = {(t, 0): 0}
            dq = deque([(t, 0)])
            while dq:
                s, r = dq.popleft()
                for s2 in edges[s]:
                    nd = (s2, (r + 1) % L)
                    if nd not in dist:
                        dist[nd] = dist[(s, r)] + 1
                        dq.append(nd)
            d = dist.get((tp, 0))
            if d is not None and d > 0 and (best is None or d < best):
                best = d
    return best


def family_P(p, q):
    n = p + q
    G = [(i + 1) % p for i in range(p)] + [p + (i + 1) % q for i in range(q)]
    S = list(G)
    S[0] = p
    return ap_system(n, [(1, G, [S])])


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'P'
    rng = random.Random(2026)
    if cmd == 'P':
        for p in range(1, 8):
            for q in range(1, 9):
                if gcd(p, q) == 1 and p + q <= 10:
                    S = family_P(p, q)
                    a, b = ell(*S), ell(*S, leaks=True)
                    assert a == b == p * q, (p, q, a, b)
        print("P(p,q), all coprime p, q >= 1 with p + q <= 10: trapsolver ell = ell' = p q")
    elif cmd == 'one':
        worst, worst_sq, cnt = 0, 0, 0
        for tr in range(1500):
            n = rng.randint(2, 6)
            G = [rng.randrange(n) for _ in range(n)]
            letters = [(0, G, [])] if rng.random() < 0.5 else []
            specs = []
            for _ in range(rng.randint(1, 2)):
                k = rng.randint(1, 2)
                Ss = [[rng.randrange(n) if rng.random() < 0.4 else G[t] for t in range(n)] for _ in range(k)]
                specs += Ss
                letters.append((k, G, Ss))
            S = ap_system(n, letters)
            L = ell(*S)
            F = formula72(n, G, specs)
            assert L == F, ('formula of 7.2 fails', n, letters, L, F)
            if L is not None:
                cnt += 1
                assert L <= n * n + 2 * n and L <= n * n - 1, (n, letters, L)
                worst = max(worst, L / (n * n))
        print(f'one shared generic map: 1500 random systems ({cnt} with traps), trapsolver ell = formula of 7.2 '
              f'in all; ell <= n^2 - 1 throughout; max ell/n^2 = {worst:.3f}')
    elif cmd == 'perm':
        worst, cnt = 0, 0
        for tr in range(1500):
            n = rng.randint(2, 7)
            letters = []
            for k in rng.choice([[0, 1], [1], [1, 1], [0, 2], [0, 0, 1]]):
                G = list(range(n)); rng.shuffle(G)
                Ss = [[rng.randrange(n) if rng.random() < 0.3 else G[t] for t in range(n)] for _ in range(k)]
                letters.append((k, G, Ss))
            S = ap_system(n, letters)
            L = ell(*S)
            if L is not None:
                cnt += 1
                bound = max(n, n * n // 4)
                assert L <= bound, (n, letters, L)
                worst = max(worst, L / bound)
        print(f'permutation generic maps: 1500 random systems ({cnt} with traps): ell <= max(n, n^2/4) '
              f'throughout; max ell/bound = {worst:.3f}')
    elif cmd == 'top1':
        cnt = 0
        for tr in range(3000):
            n1, n0, gens = rand_system(rng)
            if n1 != 1:
                continue
            L, Lp = ell(n1, n0, gens), ell(n1, n0, gens, leaks=True)
            assert (L is None) == (Lp is None), (gens, L, Lp)
            if L is not None:
                cnt += 1
                assert Lp == 1, (gens, L, Lp)
        print(f'n1 = 1: {cnt} random orbit-infinite systems, ell\' = 1 in all')
    elif cmd == 'pad':
        for tr in range(600):
            n1, n0, gens = rand_system(rng)
            gens2 = [(k, gen + [('K', n1)], [s + [('P', i, n1)] for i, s in enumerate(spec)], zero)
                     for (k, gen, spec, zero) in gens]
            a = (ell(n1, n0, gens), ell(n1, n0, gens, leaks=True))
            b = (ell(n1 + 1, n0, gens2), ell(n1 + 1, n0, gens2, leaks=True))
            assert a == b, (gens, a, b)
        print("padding: 600 random general d = 1 systems, (ell, ell') unchanged in all (trapsolver)")
