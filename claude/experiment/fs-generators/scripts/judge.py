# Independent re-check of CE2' (audit-4) and of the dagger counterexample (audit-5-7 CE1),
# computing rebasing from Def 8 (line 893) instead of hard-coding it. Pool of 6 atoms.
from itertools import permutations
N = 6; P = list(range(N))
def act(t, pi):
    if isinstance(t, int): return pi[t]
    if isinstance(t, (tuple, frozenset)): return type(t)(act(s, pi) for s in t)
    return t
def supp(t):
    if isinstance(t, int): return {t}
    if isinstance(t, (tuple, frozenset)):
        s = set()
        for u in t: s |= supp(u)
        return s
    return set()
PERMS = [dict(zip(P, img)) for img in permutations(P)]
def fixes(pi, S): return all(pi[a] == a for a in S)
def setsupp(X):  # least support of a finite-pool set: atoms a with some transposition (a u) moving X
    res = set()
    for a in P:
        for u in P:
            if u != a:
                t = {**{z: z for z in P}, a: u, u: a}
                if act(X, t) != X and all(act(X, {**{z: z for z in P}, a2: u2, u2: a2}) == X
                                          for a2, u2 in [] ): pass
    # brute force: least S with Aut_S fixing X
    from itertools import combinations
    for k in range(N + 1):
        for S in combinations(P, k):
            if all(act(X, pi) == X for pi in PERMS if fixes(pi, S)): return set(S)
def strong(X, sX): return all(fixes(pi, sX) for pi in PERMS if act(X, pi) == X)
def rebase(x, X, Y, sX):  # Def 8: x^pi, pi fixes supp_X(x), X^pi = Y; check well-definedness
    sx = supp(x) - sX
    imgs = {act(x, pi) for pi in PERMS if fixes(pi, sx) and act(X, pi) == Y}
    assert len(imgs) == 1, imgs
    return imgs.pop()

print("== CE2' : C = {a}, W_uv = {u} x (A minus v), m : W_ab -> W_ba ==")
a, b, c = 0, 1, 2
W = lambda u, v: frozenset((u, x) for x in P if x != v)
X, Y = W(a, b), W(b, a)
sX, sY = setsupp(X), setsupp(Y)
print("supp X, supp Y:", sX, sY, " Inv (a in both):", a in sX and a in sY, " strong:", strong(X, sX), strong(Y, sY))
print("same Aut(A)-orbit:", any(act(X, pi) == Y for pi in PERMS),
      " same C-orbit:", any(act(X, pi) == Y for pi in PERMS if fixes(pi, {a})))
def m(p):
    x = p[1]
    return (b, c) if x == a else (b, b) if x == c else (b, x)
assert sorted(m(p) for p in X) == sorted(Y)
graph = frozenset((p, m(p)) for p in X); sm = setsupp(graph)
gen = lambda Xs, sXs, B: [p for p in Xs if len(supp(p) - sXs) == 1 and not ((supp(p) - sXs) & B)]
semi = all(m(p) == rebase(p, X, Y, sX) for p in gen(X, sX, sm | sY))
canon = all(m(p) == rebase(p, X, Y, sX) for p in gen(X, sX, sY))
print("supp m:", sm, " semi-canonical:", semi, " canonical:", canon)
# Delta = {m_bc^pi : pi fixing a}: domains have first coordinate a, codomains first coordinate != a
doms = {act(X, pi) for pi in PERMS if fixes(pi, {a})}; cods = {act(Y, pi) for pi in PERMS if fixes(pi, {a})}
print("some codomain is a domain:", bool(doms & cods), "-> <Delta> = ids + Delta (trapless, leakless, orbit-finite)")

print("\n== audit-5-7 CE1 : C = {c,d}, X = {(c,d)} x (A minus C), Y = {(d,c)} x (A minus C) ==")
c, d = 0, 1; C = {c, d}
X = frozenset(((c, d), e) for e in P if e not in C); Y = frozenset(((d, c), e) for e in P if e not in C)
sX, sY = setsupp(X), setsupp(Y)
print("supp:", sX, sY, " strong:", strong(X, sX), strong(Y, sY))
g, h = 2, 3
f = lambda p: ((d, c), h if p[1] == g else g if p[1] == h else p[1])
semi = all(f(p) == rebase(p, X, Y, sX) for p in X if p[1] not in (g, h))
canon = all(f(p) == rebase(p, X, Y, sX) for p in X)
print("semi-canonical:", semi, " canonical:", canon)
e = 4; x = ((c, d), e)
same = lambda s, t, F: any(act(s, pi) == t for pi in PERMS if fixes(pi, F))
print("f^dagger = id with Orbit_emptyset (line 1901):", same((X, x, (e,)), (Y, f(x), (e,)), set()),
      "; with Orbit_C:", same((X, x, (e,)), (Y, f(x), (e,)), C))
