"""Brute-force checks for audit-4 (section 4 of MT26) on a finite pool of atoms.

Elements: atoms are ints; 'bot' is the equivariant extra point; tuples are applied componentwise.
Objects are given symbolically (tuples), with an explicit membership test on the pool.
"""
import itertools

N = 7
POOL = list(range(N))


def act(x, p):
    if isinstance(x, int):
        return p[x]
    if isinstance(x, tuple):
        return tuple(act(y, p) for y in x)
    return x


def supp(x):
    if isinstance(x, int):
        return {x}
    if isinstance(x, tuple):
        s = set()
        for y in x:
            s |= supp(y)
        return s
    return set()


def perms_fixing(A):
    free = [a for a in POOL if a not in A]
    for img in itertools.permutations(free):
        p = list(range(N))
        for a, b in zip(free, img):
            p[a] = b
        yield p


def orbit(x, A):
    return {act(x, p) for p in perms_fixing(A)}


def gen(Ox, A, B):
    """Gen_B of the A-orbit Ox (all of Ox has the same |supp_A|)."""
    return {y for y in Ox if not ((supp(y) - set(A)) & set(B))}


def gen_fixes(f, sf, x, A):
    Ox = orbit(x, A)
    return all(f(y) == y for y in gen(Ox, A, sf))


def is_trap(f, sf, X, x, A):
    return gen_fixes(f, sf, x, A) and f(x) != x and gen_fixes(f, sf, f(x), A)


def is_leak(f, sf, X, x, A):
    return gen_fixes(f, sf, x, A) and not ((supp(x) - set(A)) <= supp(f(x)))


def subsets(base, maxsize):
    for k in range(maxsize + 1):
        for s in itertools.combinations(base, k):
            yield set(s)


a, b, c = 0, 1, 2

print("== E1: Delta = {del_a}, C = {a}, X = A + {bot} (equivariant, strong) ==")
X = [*POOL, 'bot']
dela = lambda x: 'bot' if x == a else x
s_dela = {a}
# <Delta>: close under composition (graphs as tuples over X)
g0 = tuple(dela(x) for x in X)
closure = {g0}
while True:
    new = {tuple(dela(dict(zip(X, g))[x]) for x in X) for g in closure}
    if new <= closure:
        break
    closure |= new
print("non-identity morphisms of <del_a> on the pool:", len(closure), "(del_a idempotent:", all(dela(dela(x)) == dela(x) for x in X), ")")
# semi-canonical: x f = x for x in Gen_{supp f ∪ supp X} X = A \ {a} (rebasing X->X is the identity)
print("semi-canonical (fixes Gen_{a} X = A minus a):", all(dela(x) == x for x in POOL if x != a))
print("canonical (fixes Gen_emptyset X = A):", all(dela(x) == x for x in POOL))
tw = [(x, sorted(A)) for x in X for A in subsets(POOL, 3) if is_trap(dela, s_dela, X, x, A)]
lw = [(x, sorted(A)) for x in X for A in subsets(POOL, 3) if is_leak(dela, s_dela, X, x, A)]
print("trap witnesses, A unrestricted (first 3):", tw[:3], "count", len(tw))
print("trap witnesses with A ⊇ C:", [w for w in tw if a in w[1]])
print("leak witnesses with A ⊇ C:", [w for w in lw if a in w[1]])

print("\n== E1': anchored: X_a = {a} x (A + {bot}), del_a on the 2nd coordinate; supp(X_a) = {a} ==")
Xa = [(a, y) for y in X]
dela2 = lambda p: (p[0], dela(p[1]))
# Gen_emptyset X_a = points with supp_{X_a} of size 1, i.e. (a, y) with y an atom != a
gen_emptyset = [p for p in Xa if len(supp(p) - {a}) == 1]
print("Gen_emptyset X_a =", gen_emptyset)
print("canonical (fixes Gen_emptyset X_a):", all(dela2(p) == p for p in gen_emptyset))
tw2 = [(p, sorted(A)) for p in Xa for A in subsets(POOL, 3) if a in A and is_trap(dela2, s_dela, Xa, p, A)]
lw2 = [(p, sorted(A)) for p in Xa for A in subsets(POOL, 3) if a in A and is_leak(dela2, s_dela, Xa, p, A)]
print("trap / leak witnesses with A ⊇ supp(X_a):", tw2, lw2)

print("\n== E3: non-anchored, C-relative option: collapse Gen_{C ∪ supp Z}, not Gen_{supp Z} ==")
# Z = X: Gen_{supp Z} X = Gen_emptyset X = A contains a, where del_a is not rebasing
print("a in Gen_{supp Z} X:", True, "; a del_a =", dela(a), "but a^{X->X} =", a)
kept = [x for x in X if not (x in POOL and x != a)]  # X minus Gen_{C ∪ supp Z} X = X minus (A \ {a})
print("X minus Gen_{C ∪ supp Z} X =", kept, "; its support =", set().union(*[supp(x) for x in kept]),
      "(contains C, so dim(X/Z) = 0 < 1 without a C-tag)")

print("\n== E2: Delta = {k_bc : A minus b -> A minus a}, C = {a}: a->c, c->b, rest fixed ==")
def k(bb, cc):
    def f(x):
        if x == a:
            return cc
        if x == cc:
            return bb
        return x
    return f
# take b, c = 1, 2
f = k(b, c)
dom = [x for x in POOL if x != b]
cod = [x for x in POOL if x != a]
print("k_bc is a bijection dom->cod:", sorted(f(x) for x in dom) == sorted(cod))
# objects: ('minus', t) = A \ {t}; strong; Aut-orbit: all t; C-orbits: t != a and t == a
print("objects A minus b (b != a) and A minus a: one Aut(A)-orbit, two C-orbits ({a}-fixing pi cannot send b to a)")
print("composable pairs: codomain A minus a is never a domain (b != a) -> <Delta> = ids + Delta, no endomorphisms but ids")
# rebasing from A\{b} to A\{a}: x^pi with pi fixing x, pi(b) = a -> pi = (a b), x^pi = x for x not in {a, b}
reb = lambda x: x  # on Gen_{supp Y} X = A \ {a, b}
semi = all(f(x) == reb(x) for x in POOL if x not in (a, b, c))
canon = all(f(x) == reb(x) for x in POOL if x not in (a, b))
print("semi-canonical (on Gen_{a,b,c}):", semi, "; canonical (on Gen_{a}(A minus b) = A minus {a,b}):", canon,
      "; witness c ->", f(c))
# anchored: ({a} x (A\{b}))^pi = {a} x (A\{a}) needs pi(a) = a and pi(b) = a: impossible
ok = any(p[a] == a and p[b] == a for p in perms_fixing([]))
print("anchored objects {a}x(A minus b), {a}x(A minus a) in one Aut-orbit:", ok)

print("\n== E5: supp(Gen_B X) ⊇ B minus supp(X) when dim X >= 1 (so the collapsed set carries B) ==")
def setsupp(S, bound, cand):
    """atoms t such that the transposition (t u), u fresh (outside bound and t), does not preserve S."""
    res = set()
    for t in cand:
        for u in POOL:
            if u == t or u in bound:
                continue
            p = list(range(N)); p[t], p[u] = u, t
            if {act(y, p) for y in S} != set(S):
                res.add(t)
                break
    return res
# X = A^(2) (pairs), B = {3, 4}
X2 = [(i, j) for i in POOL for j in POOL if i != j]
G = [y for y in X2 if not (supp(y) & {3, 4})]
print("X = A^(2), B = {3,4}: atoms in supp(Gen_B X):", sorted(setsupp(G, {3, 4}, POOL)) )
X3 = [x for x in POOL if x != 1]  # A \ {1}
G3 = [y for y in X3 if y not in (3, 4)]
print("X = A minus 1, B = {3,4}: atoms in supp(Gen_B X):", sorted(setsupp(G3, {1, 3, 4}, POOL)))

print("\n== E2'': Inv holds (a in every support) but objects in one Aut-orbit, two C-orbits ==")
# W_uv = {u} x (A \ {v}); C = {a}; m: W_ab -> W_ba, (a,x)->(b,x) for x not in {a,b,c}, (a,a)->(b,c), (a,c)->(b,b)
def m(p):
    x = p[1]
    if x == a:
        return (b, c)
    if x == c:
        return (b, b)
    return (b, x)
domW = [(a, x) for x in POOL if x != b]
codW = [(b, x) for x in POOL if x != a]
print("m bijection W_ab -> W_ba:", sorted(m(p) for p in domW) == sorted(codW))
# rebasing W_ab -> W_ba: pi = (a b) fixes generic x; (a, x)^pi = (b, x)
reb2 = lambda p: (b, p[1])
print("semi-canonical on Gen_{a,b,c}:", all(m(p) == reb2(p) for p in domW if p[1] not in (a, b, c)),
      "; canonical on Gen_{a,b} W_ab:", all(m(p) == reb2(p) for p in domW if p[1] not in (a, b)))
print("W_ab, W_ba same Aut-orbit via (a b):", True, "; same C-orbit needs pi(a)=b with pi(a)=a: impossible")
print("composable: cod W_ba = W_ab' needs b = a: never -> <Delta> = ids + Delta, trapless, orbit-finite")
