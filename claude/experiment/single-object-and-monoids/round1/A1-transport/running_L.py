# The notes' S4 running example: L_abc = {(b,x) : x != b} + {(a,c)}, Delta = restrictions of q_{a'b'c'}
# to L_abc with a' = b.  Checks on a pool of n atoms: <Delta> is thin (one morphism per hom-set),
# all morphisms are bijections, and every object is reachable from L_012 (so (a3) applies with u_Y the
# unique morphism L_012 -> Y).
import itertools, sys
from pool import *
n = int(sys.argv[1]) if len(sys.argv) > 1 else 6
P = list(range(n))
def L(a, b, c): return [(b, x) for x in P if x != b] + [(a, c)]
def q(a, b, c, p):
    if p == (a, b): return (a, c)
    if p[0] == a: return (b, p[1])
    return (b, a)
objs = list(itertools.permutations(P, 3))
gens = {}
for (a, b, c) in objs:
    for (a2, b2, c2) in objs:
        if a2 == b:
            gens.setdefault((a, b, c), []).append(((a2, b2, c2), {p: q(a2, b2, c2, p) for p in L(a, b, c)}))
hom = {}
frontier = []
for Y, lst in gens.items():
    for Y2, t in lst:
        k = (Y, Y2, tuple(sorted(t.items())))
        if k not in hom: hom[k] = t; frontier.append((Y, Y2, t))
while frontier:
    nxt = []
    for (Y, Y2, t) in frontier:
        for (Y3, t2) in gens.get(Y2, []):
            u = compose(t, t2); k = (Y, Y3, tuple(sorted(u.items())))
            if k not in hom: hom[k] = u; nxt.append((Y, Y3, u))
    frontier = nxt
per = {}
for (Y, Y2, _), t in hom.items():
    per.setdefault((Y, Y2), []).append(t)
thin = all(len(v) == 1 for v in per.values())
bij = all(len(set(t.values())) == len(t) for t in hom.values())
reach = {Y2 for (Y, Y2) in per if Y == (0, 1, 2)}
endo_id = all(all(t[p] == p for p in t) for (Y, Y2), v in per.items() if Y == Y2 for t in v)
print(f"[L, n={n}] {len(hom)} morphisms; thin: {thin}; all bijections: {bij}; endomorphisms all identities: {endo_id}; "
      f"objects reachable from L_012: {len(reach)} of {len(objs)}")
