# Morley's (dim, deg) of a few objects and of their one-object encodings
# U = (disjoint union of the objects, each point tagged with its object) + sink.
# Method: enumerate the points over a pool of 7 atoms; the A-orbit of a point is its pattern
# after renaming the atoms outside A by first occurrence (A = fixed atoms, kept as names).
# Truncation: an orbit shows up as soon as the pool has (|A| + #free atoms) atoms; all points
# below have at most 4 atoms besides A, so a pool of 7 >= 3 + 4 shows every orbit.
import itertools
POOL = list(range(7))
def is_atom(v): return isinstance(v, int)
def flat(p):
    if is_atom(p): return [p]
    if isinstance(p, tuple): return [a for q in p for a in flat(q)]
    return []          # strings: equivariant constants (bot, tags)
def pattern(p, A):
    ren = {}
    def go(q):
        if is_atom(q):
            if q in A: return ('c', q)
            if q not in ren: ren[q] = len(ren)
            return ('v', ren[q])
        if isinstance(q, tuple): return tuple(go(r) for r in q)
        return q
    return go(p), len(ren)
def mu(points, A):
    orbs = {}
    for p in points:
        k, d = pattern(p, A); orbs[k] = d
    r = max(orbs.values()); return (r, sum(1 for d in orbs.values() if d == r)), len(orbs)
pairs = [(x, y) for x in POOL for y in POOL if x != y]
def L(a, b, c):      # image of q_abc in A^(2): the line {(b,x): x != b} and the point (a,c)
    return [(b, x) for x in POOL if x != b] + [(a, c)]
triples = list(itertools.permutations(POOL, 3))
print("mu(A^(2))                              =", mu(pairs, set()))
print("mu(L_012) relative to supp = {0,1,2}   =", mu(L(0, 1, 2), {0, 1, 2}))
U1 = [((a, b, c), y) for (a, b, c) in triples for y in L(a, b, c)] + ['bot']
print("mu(encoding of Gamma' for {q_abc})     =", mu(U1, set()))
# untagged: tag by the image set L_abc (determined by (a,b,c), as supp(L_abc) = {a,b,c})
# gives the same orbits, since (a,b,c) and L_abc determine each other.
U2 = [(b, (b, x)) for b in POOL for x in POOL] + ['bot']          # X_b = {b} x A
print("mu(X_0 = {0} x A) relative to {0}      =", mu([(0, x) for x in POOL], {0}))
print("mu(encoding of the m_bc category)      =", mu(U2, set()))
# constants on A + {bot}: images {a, bot}
U3 = [(a, y) for a in POOL for y in [a, 'bot']] + ['bot']
print("mu(A + {bot})                          =", mu(list(POOL) + ['bot'], set()))
print("mu(encoding of the images {a, bot})    =", mu(U3, set()))
# X = A_1 + A_2 (two tagged copies of A), f_i : X -> X maps both copies onto A_i ("same atom").
# Gamma' has the two equivariant objects A_1, A_2 (mu (1,1) each); its one-object encoding:
X = [('one', a) for a in POOL] + [('two', a) for a in POOL]
U4 = [('one', a) for a in POOL] + [('two', a) for a in POOL] + ['bot']
print("mu(X = A_1 + A_2)                      =", mu(X, set()))
print("mu(A_1) = mu(A_2)                      =", mu([('one', a) for a in POOL], set()))
print("mu(encoding A_1 + A_2 + {bot})         =", mu(U4, set()))
