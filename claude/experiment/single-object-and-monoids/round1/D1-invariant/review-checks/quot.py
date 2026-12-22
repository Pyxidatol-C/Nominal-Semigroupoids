# C5, C7: the quotient f/X of the block monoid <e_bc, p_a, p'_a>, <Delta'> = <e, h_a>, and exit chains.
import time
from collections import Counter
from pool import Pool, closure, gens_of

t0 = time.time()
n = 7
P = Pool(n)
M = closure(P, gens_of(P, ['e', 'p', 'pp']))
pairs = [i for i, p in enumerate(P.pts) if p[0] == 'P']
assert all(all(f[i] == i for i in pairs) for f in M), 'a block map moves a pair'

# X/X as a second pool: same atoms, T, and a fresh point BOT
Q = Pool(n, extra=[('B',)])
Q_L = [i for i, p in enumerate(Q.pts) if p[0] in ('T', 'A', 'B')]
def quotient(f):
    """f/X, as a map on L + {BOT} (pairs of Q are left fixed and play no role)"""
    g = list(Q.id)
    for i, p in enumerate(P.pts):
        if p[0] == 'P':
            continue
        y = P.pts[f[i]]
        g[Q.idx[p]] = Q.idx[('B',)] if y[0] == 'P' else Q.idx[y]
    return tuple(g)

quots = set(quotient(f) for f in M)
qorbs = Q.orbits(quots)
print('quotients of the %d elements of <Delta> (pool %d): %d maps, %d orbits' % (len(M), n, len(quots), len(qorbs)))

# Delta' computed directly: e : T -> BOT, h_a : c -> BOT for c != a
e_q = Q.from_rule(lambda p: ('B',) if p[0] == 'T' else p)
h_q = [Q.from_rule(lambda p, a=a: ('B',) if p[0] == 'A' and p[1] != a else p) for a in range(n)]
Md = closure(Q, [e_q] + h_q)
print("<e, h_a> directly: %d maps, %d orbits; equal to the set of quotients: %s"
      % (len(Md), len(Q.orbits(Md.keys())), set(Md.keys()) == quots))
for o in sorted(Q.orbits(Md.keys()), key=len):
    f = o[0]
    moved = {Q.pts[i]: Q.pts[f[i]] for i in Q_L if f[i] != i}
    print('   orbit of size %3d, e.g. moves' % len(o), dict(list(moved.items())[:4]), '...' if len(moved) > 4 else '')

# generators' quotients
gp = gens_of(P, ['p'])[0]; ge = gens_of(P, ['e'])[0]; gpp = gens_of(P, ['pp'])[0]
r = P.from_rule(lambda p: ('P', 1, 0) if p == ('A', 0) else p)
for name, f in [('p_0', gp), ("p'_0", gpp), ('e_01', ge), ('r_01 (0 -> (1,0))', r)]:
    q = quotient(f)
    print(name, '/X moves:', {Q.pts[i]: Q.pts[q[i]] for i in Q_L if q[i] != i})

# exit sets of p_a e_bc p_a' with a, b, c, a' = 0, 1, 2, 3
L = [i for i, p in enumerate(P.pts) if p[0] in ('T', 'A')]
def exits(f):
    return frozenset(P.pts[i] for i in L if P.pts[f[i]][0] == 'P')
e12 = P.from_rule(lambda p: ('P', 1, 2) if p[0] == 'T' else p)
p0 = P.from_rule(lambda p: ('P', 0, p[1]) if p[0] == 'A' and p[1] != 0 else p)
p3 = P.from_rule(lambda p: ('P', 3, p[1]) if p[0] == 'A' and p[1] != 3 else p)
f = P.id
print('Y_0 = {}')
for i, g in enumerate([p0, e12, p3], 1):
    f = P.comp(f, g)
    print('Y_%d =' % i, sorted(exits(f)))
print('composite on L:', {P.pts[i]: P.pts[f[i]] for i in L if f[i] != i})

# longest strict exit chain over all words in the generators e, p, p' (pool 7): Bellman-Ford on the Cayley graph
gens = gens_of(P, ['e', 'p', 'pp'])
elems = list(M.keys())
Y = {f: exits(f) for f in elems}
edges = [(f, P.comp(f, g)) for f in elems for g in gens]
best = {f: -1 for f in elems}; best[P.id] = 0
changed = True; rounds = 0
while changed:
    changed = False; rounds += 1
    for f, h in edges:
        if best[f] < 0:
            continue
        v = best[f] + (1 if Y[h] != Y[f] else 0)
        if v > best[h]:
            best[h] = v; changed = True
print('max number of strict exit steps over all words (pool %d): %d  [%d rounds, %.1fs]'
      % (n, max(best.values()), rounds, time.time() - t0))
