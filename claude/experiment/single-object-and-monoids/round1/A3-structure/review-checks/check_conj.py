# Independent check of C9 (the user's idea (a)): X_b = {b} x A, m_bc : (b,x) -> (c,x).
# Maps are dicts on points over a pool P = {0..n-1}; composition is "first f, then g".
# Def 5 checked literally: "generically fixes Orbit_A(x)" is tested at one point of
# Gen_{supp f} Orbit_A(x) (Fixing Lemma (a)(iv)), built by renaming supp_A(x) to pool atoms outside
# A u supp(f); supp(f) is computed exactly on the truncation as the atoms a such that some
# transposition (a c) with c outside the moved set fails to fix the graph (valid when the pool
# has a fresh atom beyond supp(f), asserted).
import itertools, math
def comp(f, g): return {x: g[f[x]] for x in f}
def act(p, s):
    if isinstance(p, int): return s[p]
    if isinstance(p, tuple): return tuple(act(q, s) for q in p)
    return p
def atoms(p):
    if isinstance(p, int): return {p}
    if isinstance(p, tuple): return set().union(*[atoms(q) for q in p]) if p else set()
    return set()
def transp(n, a, c):
    s = list(range(n)); s[a], s[c] = s[c], s[a]; return s
def graph_fixed(f, s):
    return all(act(x, s) in f and f[act(x, s)] == act(f[x], s) for x in f)
def supp_of(f, n):
    # least S such that every transposition of two atoms outside S fixes the graph of f
    # (these generate Sym(pool minus S)); the minimal one must be unique, else the pool is too small
    for k in range(n + 1):
        ok = [set(S) for S in itertools.combinations(range(n), k)
              if all(graph_fixed(f, transp(n, a, c)) for a in range(n) for c in range(n)
                     if a < c and a not in S and c not in S)]
        if ok:
            assert len(ok) == 1, ("pool too small to determine the support", ok)
            assert n - k >= 2
            return ok[0]
def gen_point(x, A, B, n):
    free = sorted(atoms(x) - set(A)); avail = [c for c in range(n) if c not in set(A) | set(B) | atoms(x)]
    assert len(avail) >= len(free), "pool too small"
    s = list(range(n))
    for a, c in zip(free, avail): s[a], s[c] = c, a
    return act(x, s)
def gen_fixes(f, x, A, n, Sf):
    y = gen_point(x, A, Sf, n); return f[y] == y
def is_trap(f, x, A, n):
    Sf = supp_of(f, n)
    return gen_fixes(f, x, A, n, Sf) and f[x] != x and gen_fixes(f, f[x], A, n, Sf)
def is_leak(f, x, A, n):
    Sf = supp_of(f, n)
    return gen_fixes(f, x, A, n, Sf) and bool((atoms(x) - set(A)) - atoms(f[x]))
for n in range(5, 8):
    P = range(n)
    X = {b: [(b, x) for x in P] for b in P}
    m = {(b, c): {(b, x): (c, x) for x in P} for b in P for c in P if b != c}
    # the category: closure from all objects
    mor = {(b, b): {frozenset((p, p) for p in X[b])} for b in P}
    frontier = [((b, c), frozenset(m[(b, c)].items())) for (b, c) in m]
    for (bc, g) in frontier: mor.setdefault(bc, set()).add(g)
    while frontier:
        new = []
        for ((b, c), g) in frontier:
            for d in P:
                if d != c:
                    h = frozenset(comp(dict(g), m[(c, d)]).items())
                    if h not in mor.setdefault((b, d), set()): mor[(b, d)].add(h); new.append(((b, d), h))
        frontier = new
    nonid = sum(1 for b in P for h in mor[(b, b)] if any(p != q for p, q in h))
    permor = {k: len(v) for k, v in mor.items()}
    # choice 2: phi_b : X_0 -> X_b, (0,x) -> (b, x^(0 b))
    phi = {b: {(0, x): (b, transp(n, 0, b)[x]) for x in P} for b in P}
    inv = lambda f: {v: k for k, v in f.items()}
    ext_reb = all(phi[b][(0, x)] == (b, x) for b in P for x in P if x not in (0, b))
    psi = {(b, c): comp(comp(phi[b], m[(b, c)]), inv(phi[c])) for (b, c) in m}
    G = {frozenset((p, p) for p in X[0])}; fr = list(G)
    while fr:
        new = []
        for g in fr:
            for s in psi.values():
                h = frozenset(comp(dict(g), s).items())
                if h not in G: G.add(h); new.append(h)
        fr = new
    maxs = max(len({0} | {x for (p, q) in g for x in [p[1]] if p != q}) for g in G)  # supp of a permutation of {0} x A = {0} + moved atoms
    psi12, psi02 = psi[(1, 2)], psi[(0, 2)]
    cyc = [psi12[(0, x)][1] for x in P]
    out = dict(n=n, morphisms_per_pair=sorted(set(permor.values())), nonid_endos=nonid,
               choice2_extends_rebasing=ext_reb, choice2_monoid=len(G), n_fact=math.factorial(n), max_supp=maxs,
               psi12_on_2nd_coord=cyc,
               trap_psi12=is_trap(psi12, (0, 1), {0}, n), leak_psi02=is_leak(psi02, (0, 2), {0}, n))
    # choice 1: phi_b = m_0b
    phi1 = {b: (m[(0, b)] if b else {(0, x): (0, x) for x in P}) for b in P}
    psi1 = {k: comp(comp(phi1[b], m[(b, c)]), inv(phi1[c])) for k, (b, c) in zip(m, m)}
    out['choice1_all_identity'] = all(all(k == v for k, v in s.items()) for s in psi1.values())
    print(out)
