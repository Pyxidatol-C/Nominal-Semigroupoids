# Review check of E1 and N': every invariant bijection b : X=N_01 -> N_cd (c,d = k,k+1 outside C={0..k-1})
# gives Phi(gen_cd) = b gen_cd (b^{(c d)})^{-1}, checked for an anchored trap/leak with A = C by Def 5 directly.
# Also: closure of <Delta> (endomorphisms, injectivity, canonicity of generators).
import sys, itertools, time
from rv_core import *

def objpts(c, d, P, v):
    pts = [('n', c, d, x) for x in P if x not in (c, d)]
    if v == 'Np': pts += [('star', c, d), 'bot']
    return pts

def g(c, d, P, v):
    t = {('n', c, d, x): ('n', d, c, x) for x in P if x not in (c, d)}
    if v == 'Np': t[('star', c, d)] = 'bot'; t['bot'] = 'bot'
    return t

def run(v, n, k):
    t0 = time.time()
    P = list(range(n)); C = set(range(k)); c, d = k, k + 1; D = C | {c, d}
    X = objpts(0, 1, P, v); Y = objpts(c, d, P, v)
    outside = [a for a in P if a not in D]
    gens = [tr(a, b) for a, b in itertools.combinations(outside, 2)]
    bs = []
    for img in itertools.permutations(Y):
        b = dict(zip(X, img))
        if all(apmap(b, s) == b for s in gens): bs.append(b)
    kinds_all = {}
    for b in bs:
        b2 = apmap(b, tr(c, d))            # b_{N_dc} forced by C-support (X^{(c d)} = X)
        assert set(b2) == set(X)
        phi = comp(comp(b, g(c, d, P, v)), inv(b2))
        sf = least_supp(phi, P)
        ks = set()
        for x in [('n', 0, 1, c), ('n', 0, 1, d)]:
            ks |= trap_leak_with(phi, x, C, P, sf)
        is_tr = all(phi[x] == ap(x, tr(c, d)) for x in X)
        key = (tuple(sorted(ks)), is_tr, tuple(sorted(sf)))
        kinds_all[key] = kinds_all.get(key, 0) + 1
    print(f'[{v} n={n} C={sorted(C)}] invariant bijections X -> N_{c}{d}: {len(bs)}')
    for key, cnt in sorted(kinds_all.items()):
        print(f'   anchored (A=C) kinds {key[0]}, equals (c d)-action: {key[1]}, supp Phi: {key[2]}: {cnt} families')
    # closure of <Delta> on the pool
    G = [((a, b), (b, a), g(a, b, P, v)) for a, b in itertools.permutations(P, 2)]
    seen = {}; fr = []
    for (s_, t_, m) in G:
        kk = (s_, t_, tuple(sorted(m.items(), key=str)))
        if kk not in seen: seen[kk] = (s_, t_, m); fr.append((s_, t_, m))
    while fr:
        nx = []
        for (s_, t_, m) in fr:
            for (s2, t2, m2) in G:
                if s2 != t_: continue
                u = comp(m, m2); kk = (s_, t2, tuple(sorted(u.items(), key=str)))
                if kk not in seen: seen[kk] = (s_, t2, u); nx.append((s_, t2, u))
        fr = nx
    endos = [m for (s_, t_, m) in seen.values() if s_ == t_]
    nonid_endo_moves = {tuple(sorted((x, y) for x, y in m.items() if x != y)) for (s_, t_, m) in seen.values() if s_ == t_ == (0, 1)}
    inj = sum(len(set(m.values())) == len(m) for (_, _, m) in seen.values())
    print(f'   <Delta> non-identity part: {len(seen)} morphisms, {len(endos)} endomorphisms, {inj} injective; '
          f'endomorphisms of X move: {sorted(nonid_endo_moves, key=str)}  ({time.time()-t0:.1f}s)')

if __name__ == '__main__':
    run(sys.argv[1], int(sys.argv[2]), int(sys.argv[3]))
