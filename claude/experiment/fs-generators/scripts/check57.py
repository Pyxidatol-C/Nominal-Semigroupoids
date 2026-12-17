# Brute-force sanity checks on a finite pool of atoms for audit-5-7.md
from itertools import permutations
P = list(range(7)); c, d = 0, 1; C = {c, d}
def perms(fix=()):
    for img in permutations(P):
        pi = dict(zip(P, img))
        if all(pi[a] == a for a in fix): yield pi
def act(pi, t):
    if isinstance(t, int): return pi[t]
    if isinstance(t, str): return t
    return tuple(act(pi, s) for s in t)
# Objects X = {((c,d),e)}, Y = {((d,c),e)}, e outside {c,d}; represent object by its tag
X, Y = ('obj', (c, d)), ('obj', (d, c))
free = [e for e in P if e not in C]
def f_gh(g, h):  # X -> Y, swaps the fibres over g,h, else rebases
    def f(pt):
        e = pt[1]; e2 = h if e == g else g if e == h else e
        return ((d, c), e2)
    return f
def rebase(pt):  # pi swaps c,d and fixes supp_X(x) = {e}
    return ((d, c), pt[1])
g, h = 2, 3; f = f_gh(g, h)
semi = all(f(((c, d), e)) == rebase(((c, d), e)) for e in free if e not in (g, h))
canon = all(f(((c, d), e)) == rebase(((c, d), e)) for e in free)
print("f_gh semi-canonical:", semi, " canonical:", canon)
print("some pi in Aut(A) maps X to Y:", any(act(pi, X) == Y for pi in perms()))
print("some pi in Aut_C maps X to Y:", any(act(pi, X) == Y for pi in perms(fix=C)))
# dagger: orbit of (X, x, (e,)) vs (Y, xf, (e,)) for x in Gen_{supp f u supp Y} X
def same_orbit(s, t, fix=()):
    return any(act(pi, s) == t for pi in perms(fix))
e = 4; x = ((c, d), e)
print("f_gh^dagger = id with Aut(A)-orbits:", same_orbit((X, x, (e,)), (Y, f(x), (e,))))
print("f_gh^dagger = id with C-orbits:", same_orbit((X, x, (e,)), (Y, f(x), (e,)), fix=C))
# Delta = {f_gh}: only endomorphisms are identities (no arrow out of Y), so trapless/leakless trivially.
# Enumerations: (a b) fixes A minus {a,b} and swaps the two enumerations
a, b = 2, 3; t = {**{z: z for z in P}, a: b, b: a}
Xab = frozenset(z for z in P if z not in (a, b))
print("(a b) fixes A\\{a,b}:", frozenset(t[z] for z in Xab) == Xab, " maps (a,b) to", act(t, (a, b)))
# del_a with C = {a}: idempotent, trap witnessed by (a, {}) but by no (x, A) with a in A
BOT = 'bot'; A0 = 2
dl = lambda z: BOT if z == A0 else z
dom = P + [BOT]
print("del_a idempotent:", all(dl(dl(z)) == dl(z) for z in dom))
# witness (a, {}): fixes Gen_{a} Orbit_{}(a) = atoms != a, moves a, fixes Orbit_{}(bot) = {bot}
print("trap witness (a, {}):", all(dl(z) == z for z in P if z != A0) and dl(A0) != A0 and dl(BOT) == BOT)
# with A containing a: Orbit_A(a) = {a}, Gen = {a}, moved -> not generically fixed; all other x are fixed by del_a
print("generically fixes Orbit_{a}(a):", dl(A0) == A0)
