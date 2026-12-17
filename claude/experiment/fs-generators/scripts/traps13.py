# Brute-force check of Def 5 / Lemma 6 / base case for C-supported Sigma, on a finite pool of atoms.
# Elements: atoms are ints, 'bot' is equivariant, tuples are tagged elements.
import itertools
BOT = 'bot'

def act(x, pi):  # pi: dict atom->atom
    if isinstance(x, int): return pi[x]
    if isinstance(x, tuple): return tuple(act(y, pi) for y in x)
    return x

def supp(x):
    if isinstance(x, int): return frozenset([x])
    if isinstance(x, tuple): return frozenset().union(*[supp(y) for y in x]) if x else frozenset()
    return frozenset()

def perms_fixing(P, A):
    rest = [p for p in P if p not in A]
    for img in itertools.permutations(rest):
        pi = {p: p for p in P}; pi.update(dict(zip(rest, img))); yield pi

def fsupp(f, P):
    # least set S such that f^pi = f for all pi fixing S (f: dict element->element)
    for k in range(len(P) + 1):
        for S in itertools.combinations(P, k):
            if all({act(x, pi): act(y, pi) for x, y in f.items()} == f for pi in perms_fixing(P, S)):
                return frozenset(S)

def orbit(x, A, P):
    return {act(x, pi) for pi in perms_fixing(P, A)}

def gen(x, A, B, P):  # Gen_B Orbit_A(x)  (line 352)
    return {y for y in orbit(x, A, P) if not ((supp(y) - A) & B)}

def gfix(f, x, A, P, sf):  # f generically fixes Orbit_A(x)
    G = gen(x, A, sf, P)
    assert G, "pool too small"
    return all(f[y] == y for y in G)

def witnesses(f, X, suppX, P, Cmin=frozenset()):
    sf = fsupp(f, P)
    rest = [p for p in P if p not in suppX]
    out = []
    for k in range(min(len(rest), len(P) - 3) + 1):
        for extra in itertools.combinations(rest, k):
            A = frozenset(suppX) | frozenset(extra)
            if not Cmin <= A: continue
            for x in X:
                if not gfix(f, x, A, P, sf): continue
                xf = f[x]
                if xf != x and gfix(f, xf, A, P, sf): out.append(('trap', x, tuple(sorted(A))))
                if not (supp(x) - A) <= (supp(xf) - A): out.append(('leak', x, tuple(sorted(A))))
    return out

def closure(gens):
    keys = list(gens[0].keys())
    ident = {x: x for x in keys}
    seen = {tuple(sorted(ident.items(), key=str))}; frontier = [ident]; mors = [ident]
    while frontier:
        new = []
        for h in frontier:
            for g in gens:
                hg = {x: g[h[x]] for x in keys}
                t = tuple(sorted(hg.items(), key=str))
                if t not in seen: seen.add(t); new.append(hg); mors.append(hg)
        frontier = new
    return mors

def dele(a, X): return {x: (BOT if x == a else x) for x in X}

for N in (5, 6):
    P = list(range(N)); X = P + [BOT]
    a = 0
    # Example 1: Sigma = {del_a}, C = {a}
    cat = closure([dele(a, X)])
    w_any = witnesses(dele(a, X), X, frozenset(), P)
    w_rel = witnesses(dele(a, X), X, frozenset(), P, Cmin=frozenset([a]))
    print(f"N={N} Ex1 |<del_a>|={len(cat)} max|supp|={max(len(fsupp(m,P)) for m in cat)};"
          f" Def5 witnesses (A>=supp X): {sorted(set(w_any))[:4]}...; with A>=C: {w_rel}")
    # Example 1': tagged copy {a} x X, f' = id x del_a, verbatim Def 5 (supp X' = {a})
    Xt = [(a, x) for x in X]
    ft = {(a, x): (a, (BOT if x == a else x)) for x in X}
    print(f"   tagged {{a}}xX: supp(f')={set(fsupp(ft,P))}, Def5 verbatim witnesses: {witnesses(ft, Xt, frozenset([a]), P)}")
    # Example 2: Sigma = {del_c : c != b}, C = {b}
    b = N - 1
    gens = [dele(c, X) for c in P if c != b]
    cat2 = closure(gens)
    print(f"   Ex2 C={{b}}: |<Sigma>|={len(cat2)} max|supp|={max(len(fsupp(m,P)) for m in cat2)} (pool N={N})")
    w2 = witnesses(dele(0, X), X, frozenset(), P, Cmin=frozenset([b]))
    print(f"   del_0 witnesses with A>=C (first few): {[w for w in w2 if len(w[2])<=1]}")

P = list(range(5)); X = P + [BOT]
w = witnesses(dele(0, X), X, frozenset(), P)
print("Ex1 traps (A>=supp X only):", [t for t in w if t[0] == 'trap'][:5])
# gray margin remark (line 645): witness (x, A cap supp f) vs (x, A cap (supp f u C))
b = 4; f = dele(0, X)
print("Ex2: del_0 witnessed by (0,{b}); A cap supp(f) =", set([b]) & set(fsupp(f, P)), "-- not >= C={b}")
C2 = frozenset([0, 4])
print("Ex2 with C2={0,b}: del_0 witnesses:", witnesses(dele(0, X), X, frozenset(), P, Cmin=C2),
      "; del_1 witnesses (|A|=2):", [w for w in witnesses(dele(1, X), X, frozenset(), P, Cmin=C2) if len(w[2]) == 2])
b = 4
Xt = [(b, x) for x in X]
ft = {(b, x): (b, (BOT if x == 0 else x)) for x in X}
print("Ex2 tagged {b}xX, f'=id x del_0: verbatim Def5 witnesses (|A|<=1):",
      [w for w in witnesses(ft, Xt, frozenset([b]), P) if len(w[2]) <= 1])
