#!/usr/bin/env python3
"""Atom-preserving monoids in dimension 1 ("pair model") and searches for long shortest traps.

Q = A x [n] (T0 empty) and every generator keeps the atom of every point:
  f_{p_1..p_k}(c, t) = (c, G_f(t)) for c outside the parameters, (p_i, t) -> (p_i, S_{f,i}(t)).
For one tracked atom b, a letter is a pair (G, S) of total maps on [n]: (G_f, G_f) when b is not a
parameter, (G_f, S_{f,i}) when b = p_i. By the d = 1 trap criterion (report, section 2):
  ell = least |w| such that there are t != t' with G_w(t) = t, G_w(t') = t', S_w(t) = t'.
There are no leaks (every composite keeps atoms), so ell' = ell.

This file: a fast exact solver (multi-source BFS on (t, t', u, v, s)), cross-checked against d1.py,
and searches (exhaustive for tiny n, random restarts + hill climbing otherwise).

Usage:
  python3 pairs.py check [trials]            cross-check against d1.py on random systems
  python3 pairs.py exhaust n shape            exhaustive search; shape e.g. "0,1" (k per orbit)
  python3 pairs.py climb n shape iters seed   random restarts + hill climbing
  python3 pairs.py seeded NAME iters seed      hill climbing started from N3(p,q) or C(L), e.g. N3:2,5 or C:7
"""
import sys, random, itertools
from collections import deque


def letters_of(n, gens):
    """gens: list of (G, [S_1..S_k]) with maps as tuples. Returns list of (G, S) pairs."""
    out = []
    for G, Ss in gens:
        out.append((tuple(G), tuple(G)))
        for S in Ss:
            out.append((tuple(G), tuple(S)))
    # remove duplicate letters
    seen = []
    for L in out:
        if L not in seen:
            seen.append(L)
    return seen


def ell_pairs(n, letters, cap=None, want_word=False):
    """Shortest trap length in the pair model (None if there is none)."""
    # state index: ((t*n + tp)*n + u)*n*n + v*n + s  -- but consts and u,v,s all in [n]
    n2, n3 = n * n, n * n * n
    dist = {}
    q = deque()
    par = {} if want_word else None
    for t in range(n):
        for tp in range(n):
            if t == tp:
                continue
            st = (t * n + tp) * n3 + t * n2 + tp * n + t
            dist[st] = 0
            q.append(st)
            if want_word:
                par[st] = None
    Gs = [L[0] for L in letters]
    Ss = [L[1] for L in letters]
    nl = len(letters)
    while q:
        st = q.popleft()
        d = dist[st]
        if cap is not None and d >= cap:
            return None
        c, rest = divmod(st, n3)
        u, rest = divmod(rest, n2)
        v, s = divmod(rest, n)
        t, tp = divmod(c, n)
        base = c * n3
        for li in range(nl):
            G = Gs[li]
            nu, nv, ns = G[u], G[v], Ss[li][s]
            if nu == t and nv == tp and ns == tp:
                if want_word:
                    word = [li]
                    cur = st
                    while par[cur] is not None:
                        cur, l2 = par[cur]
                        word.append(l2)
                    word.reverse()
                    return d + 1, (t, tp), word
                return d + 1
            ns_ = base + nu * n2 + nv * n + ns
            if ns_ not in dist:
                dist[ns_] = d + 1
                if want_word:
                    par[ns_] = (st, li)
                q.append(ns_)
    return (None, None, None) if want_word else None


def to_d1(n, gens):
    import d1
    out = []
    for i, (G, Ss) in enumerate(gens):
        k = len(Ss)
        gen = [('A', G[t]) for t in range(n)]
        spec = [[('P', j, S[t]) for t in range(n)] for j, S in enumerate(Ss)]
        out.append(d1.Gen(k, gen, spec, [], name=f'g{i}'))
    return d1.System(n, 0, out)


def random_gens(rng, n, shape):
    return [(tuple(rng.randrange(n) for _ in range(n)),
             [tuple(rng.randrange(n) for _ in range(n)) for _ in range(k)]) for k in shape]


def value(n, gens):
    L = ell_pairs(n, letters_of(n, gens))
    return -1 if L is None else L


def mutate(rng, n, gens):
    gens = [(list(G), [list(S) for S in Ss]) for G, Ss in gens]
    i = rng.randrange(len(gens))
    G, Ss = gens[i]
    which = rng.randrange(1 + len(Ss))
    M = G if which == 0 else Ss[which - 1]
    for _ in range(1 if rng.random() < 0.7 else 2):
        M[rng.randrange(n)] = rng.randrange(n)
    return [(tuple(G), [tuple(S) for S in Ss]) for G, Ss in gens]


def climb(n, shape, iters, seed, restarts=20):
    rng = random.Random(seed)
    best_overall = (-1, None)
    for r in range(restarts):
        cur = random_gens(rng, n, shape)
        cv = value(n, cur)
        for it in range(iters):
            nxt = mutate(rng, n, cur)
            nv = value(n, nxt)
            if nv >= cv:
                cur, cv = nxt, nv
        if cv > best_overall[0]:
            best_overall = (cv, cur)
    return best_overall


def exhaust(n, shape):
    """Exhaustive over all systems of the given shape, up to relabelling the labels (the first map
    is taken in a canonical form under conjugation, approximately: we just enumerate all)."""
    maps = list(itertools.product(range(n), repeat=n))
    best = -1
    arg = []
    hist = {}
    nm = sum(1 + k for k in shape)
    count = 0
    # canonical reduction: the first map up to conjugation by Sym(n)
    perms = list(itertools.permutations(range(n)))

    def conj(M, p):  # p o M o p^-1 as a tuple
        inv = [0] * n
        for i, x in enumerate(p):
            inv[x] = i
        return tuple(p[M[inv[i]]] for i in range(n))
    reps = set()
    for M in maps:
        reps.add(min(conj(M, p) for p in perms))
    reps = sorted(reps)
    for first in reps:
        for rest in itertools.product(maps, repeat=nm - 1):
            allm = [first] + list(rest)
            gens = []
            idx = 0
            for k in shape:
                G = allm[idx]; Ss = allm[idx + 1: idx + 1 + k]; idx += 1 + k
                gens.append((G, list(Ss)))
            v = value(n, gens)
            count += 1
            hist[v] = hist.get(v, 0) + 1
            if v > best:
                best, arg = v, [gens]
            elif v == best and len(arg) < 5:
                arg.append(gens)
    return best, arg, hist, count


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'check'
    if cmd == 'check':
        import d1
        trials = int(sys.argv[2]) if len(sys.argv) > 2 else 300
        rng = random.Random(7)
        bad = 0
        for tr in range(trials):
            n = rng.randint(2, 5)
            shape = rng.choice([[1], [0, 1], [1, 1], [2], [0, 2]])
            gens = random_gens(rng, n, shape)
            a = ell_pairs(n, letters_of(n, gens))
            b, case, _ = d1.ell(to_d1(n, gens))
            lk, _ = d1.ell_leak(to_d1(n, gens))
            if a != b or lk is not None:
                bad += 1
                print('MISMATCH', n, shape, gens, a, b, lk)
        print(f'{trials} random atom-preserving systems: {bad} mismatches between pairs.py and d1.py')
    elif cmd == 'exhaust':
        n = int(sys.argv[2]); shape = [int(x) for x in sys.argv[3].split(',')]
        best, arg, hist, count = exhaust(n, shape)
        print(f'n={n} shape={shape}: {count} systems, max ell = {best}')
        print('histogram', sorted(hist.items(), key=lambda kv: kv[0]))
        for g in arg:
            print('  extremal:', g, ell_pairs(n, letters_of(n, g), want_word=True))
    elif cmd == 'seeded':
        import d1
        name, args = sys.argv[2].split(':')
        args = [int(a) for a in args.split(',')]
        S = d1.example_N3(*args) if name == 'N3' else d1.example_C(*args)
        n = S.n1
        cur = [(tuple(c[1] for c in g.gen), [tuple(c[2] for c in sp) for sp in g.spec]) for g in S.gens]
        iters, seed = int(sys.argv[3]), int(sys.argv[4])
        rng = random.Random(seed)
        cv = value(n, cur)
        start = cv
        for it in range(iters):
            nxt = mutate(rng, n, cur)
            nv = value(n, nxt)
            if nv >= cv:
                cur, cv = nxt, nv
        print(f'seeded from {sys.argv[2]} (n={n}, ell={start}); after {iters} steps: ell = {cv}')
        print('  system:', cur)
    elif cmd == 'climb':
        n = int(sys.argv[2]); shape = [int(x) for x in sys.argv[3].split(',')]
        iters = int(sys.argv[4]); seed = int(sys.argv[5])
        restarts = int(sys.argv[6]) if len(sys.argv) > 6 else 20
        v, g = climb(n, shape, iters, seed, restarts)
        print(f'n={n} shape={shape} iters={iters} seed={seed}: best ell = {v}')
        print('  system:', g)
        print('  witness (length, (t,t\'), letter indices):', ell_pairs(n, letters_of(n, g), want_word=True))
