# Independent check of the Morley's in C6, by brute force over Sym(pool) (not by canonical renaming).
# A-orbits of a finite truncation = classes under permutations of the pool fixing A pointwise.
# Truncation: every point below has at most 4 atoms, |A| <= 3, so a pool of 7 realises every orbit
# (each A-orbit needs |A| + (#atoms outside A) <= 7 atoms), and two points of the truncation lie in
# one true A-orbit iff some permutation of the pool fixing A maps one to the other.
import itertools
def atoms(p):
    if isinstance(p, int): return {p}
    if isinstance(p, frozenset): return set().union(*[atoms(q) for q in p]) if p else set()
    if isinstance(p, tuple): return set().union(*[atoms(q) for q in p]) if p else set()
    return set()
def act(p, s):
    if isinstance(p, int): return s[p]
    if isinstance(p, frozenset): return frozenset(act(q, s) for q in p)
    if isinstance(p, tuple): return tuple(act(q, s) for q in p)
    return p
def mu(points, A, n):
    pts = set(points); A = set(A)
    perms = [s for s in itertools.permutations(range(n)) if all(s[a] == a for a in A)]
    seen = set(); orbs = []
    for p in sorted(pts, key=repr):
        if p in seen: continue
        orb = {act(p, s) for s in perms}
        assert orb <= pts, ("set not closed", p)
        seen |= orb; orbs.append(len(atoms(p) - A))
    r = max(orbs); return (r, orbs.count(r)), len(orbs)
n = 7; P = range(n)
pairs = [(x, y) for x in P for y in P if x != y]
print("A^(2)                         ", mu(pairs, [], n))
def L(a, b, c): return [(b, x) for x in P if x != b] + [(a, c)]
print("L_012 rel {0,1,2}              ", mu(L(0, 1, 2), [0, 1, 2], n))
# Gamma' for {q_abc}: the tag (A^(2), q_abc, A^(2)) is determined by, and determines, (a,b,c)
U1 = [((a, b, c), y) for (a, b, c) in itertools.permutations(P, 3) for y in L(a, b, c)] + ['bot']
print("encoding of Gamma'(q)          ", mu(U1, [], n))
print("{0} x A rel {0}                ", mu([(0, x) for x in P], [0], n))
print("encoding of the m_bc category  ", mu([(b, (b, x)) for b in P for x in P] + ['bot'], [], n))
print("A + bot                        ", mu(list(P) + ['bot'], [], n))
print("{a, bot} rel {a}               ", mu([0, 'bot'], [0], n))
print("encoding of images {a,bot}     ", mu([(a, y) for a in P for y in (a, 'bot')] + ['bot'], [], n))
X = [('one', a) for a in P] + [('two', a) for a in P]
print("A_1 + A_2                      ", mu(X, [], n))
print("A_1                            ", mu([('one', a) for a in P], [], n))
print("encoding A_1 + A_2 + bot       ", mu(X + ['bot'], [], n))
# non-strong object X = {a,b} x (A minus {a,b,c}), supp {a,b,c}: deg X = 2, but its encoding merges the two lines
Xn = [(u, x) for u in (0, 1) for x in P if x not in (0, 1, 2)]
print("X = {0,1} x (A-{0,1,2}) rel {0,1,2}", mu(Xn, [0, 1, 2], n))
Un = [(((s[0], s[1]), s[2]), (u, x)) for s in itertools.permutations(P, 3) for u in (s[0], s[1]) for x in P if x not in s]
# tag = the object, determined by the set {s0,s1} and s2; use a canonical tag (frozen as sorted pair)
Un = [((frozenset((s0, s1)), s2), pt) for ((s0, s1), s2), pt in Un]
print("encoding of the orbit of that X", mu(Un, [], n))
