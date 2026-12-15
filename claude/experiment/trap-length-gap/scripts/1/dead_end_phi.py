#!/usr/bin/env python3
"""dead_end_phi.py -- the first (abandoned) version of the permutation machine (report 1, section 6).

There the generic branch accepted one parameter atom c, only at register position 1, and rotated the
register; x's register was permuted by sigma_k, k = position of c in x's register.  In z's frame the
relative arrangement evolves by the piecewise translation Phi(rho) = gamma^-1 rho sigma_{rho^-1(1)}.
In 0-indexed "queue" form: pop the front value k, push it to the back, relabel all values by lam_k
(lam_0 = v -> v-1, so the identity is a fixed point).  This script searches random lam's for the
longest transient into the identity.  Usage: python3 dead_end_phi.py m trials [seed]
"""
import itertools, random, sys
def step(w, lam):
    k = w[0]; L = lam[k]
    return tuple(L[v] for v in w[1:]) + (L[w[0]],)
def basin_depth(m, lam):
    perms = list(itertools.permutations(range(m)))
    nxt = {w: step(w, lam) for w in perms}
    ident = tuple(range(m))
    # reverse BFS from identity
    pre = {}
    for w, v in nxt.items(): pre.setdefault(v, []).append(w)
    dist = {ident: 0}; fr = [ident]
    while fr:
        nf = []
        for v in fr:
            for u in pre.get(v, []):
                if u not in dist: dist[u] = dist[v] + 1; nf.append(u)
        fr = nf
    far = max(dist, key=dist.get)
    return dist[far], far, len(dist)
m = int(sys.argv[1]); trials = int(sys.argv[2]); seed = int(sys.argv[3]) if len(sys.argv) > 3 else 0
random.seed(seed)
lam0 = tuple((v - 1) % m for v in range(m))
best = (-1,)
for t in range(trials):
    lam = [lam0] + [tuple(random.sample(range(m), m)) for _ in range(m - 1)]
    d, far, bs = basin_depth(m, lam)
    if d > best[0]:
        best = (d, far, bs, lam); print(m, d, bs, far, lam, flush=True)
