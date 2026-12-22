# Review check of Q1, Q2: closure size, number of Aut-orbits (canonical relabelling of supports),
# max support, and the Gamma' generators out of the tagged image of f_01 (which are top).
import sys, itertools, time
from rv_core import *

def pts(P, w):
    Q = [('T',) + t for t in itertools.permutations(P, 3)]
    if w == 'Q2': Q += [('P',) + t for t in itertools.permutations(P, 2)]
    return Q + ['bot']

def f(a, b, P, w):
    out = {}
    for p in pts(P, w):
        if p == 'bot': out[p] = p
        elif p[0] == 'T' and p[1:3] == (b, a): out[p] = ('T', a, b, p[3])
        elif w == 'Q1': out[p] = 'bot'
        elif p == ('P', b, a): out[p] = 'bot'
        else: out[p] = ('P', a, b)
    return out

def run(w, n):
    t0 = time.time()
    P = list(range(n)); Q = pts(P, w); idx = {p: i for i, p in enumerate(Q)}
    G = [tuple(idx[f(a, b, P, w)[p]] for p in Q) for a, b in itertools.permutations(P, 2)]
    e = tuple(range(len(Q)))
    seen = {e}; fr = [e]
    while fr:
        nx = []
        for t in fr:
            for g_ in G:
                u = tuple(g_[i] for i in t)   # diagrammatic: first t then g_
                if u not in seen: seen.add(u); nx.append(u)
        fr = nx
    N = n * (n - 1)
    pred = 2 + 2 * N if w == 'Q1' else 2 + 3 * N + 2 * N * N
    # orbits: relabel each element's support onto {0..k-1} in all orders, take the minimum
    canon = set(); maxs = 0
    for t in seen:
        m = {Q[i]: Q[j] for i, j in enumerate(t)}
        s = least_supp(m, P, maxk=5)
        maxs = max(maxs, len(s))
        best = None
        for perm in itertools.permutations(sorted(s)):
            sig = dict(zip(perm, range(len(s))))
            rest_src = [a for a in P if a not in s]; rest_dst = [a for a in P if a not in sig.values()]
            sig.update(zip(rest_src, rest_dst))
            img = apmap(m, sig)
            kk = tuple(sorted((str(x), str(y)) for x, y in img.items() if x != y))
            if best is None or kk < best: best = kk
        canon.add((len(s), best))
    print(f'[{w} n={n}] |<f_ab>| = {len(seen)} (formula {pred}); orbits: {len(canon)}; max support {maxs}  ({time.time()-t0:.1f}s)')
    # Gamma' out of the image of f_01
    f01 = f(0, 1, P, w); I = sorted(set(f01.values()), key=str)
    tops = []
    for a, b in itertools.permutations(P, 2):
        r = {y: f(a, b, P, w)[y] for y in I}
        if any(isinstance(z, tuple) and z[0] == 'T' for z in r.values()): tops.append(((a, b), r))
    for (a, b), r in tops:
        diff = {y: r[y] for y in I if r[y] != ap(y, tr(0, 1))}
        print(f'   top restriction out of image(f_01): f_{a}{b}; differs from the (0 1)-action at {diff}')
    print(f'   number of top restrictions: {len(tops)}; low: {n*(n-1) - len(tops)}')

if __name__ == '__main__':
    run(sys.argv[1], int(sys.argv[2]))
