# Independent check of R3 (reviewer): Sigma = {q_abc} on A^(2), f = q_012.
# Different algorithm from gamma_prime_q.py: track only maps on L_f (never full tables on A^(2)),
# and states are (map on L_f, last generator), so End(O_f) and L(O_f) are read off the
# Gamma'-paths directly.  Parameters in PP = {0..n-1}; points use one extra fresh atom FR = n.
# Exactness: maps with params in PP send P-points to P-points; L_f's Aut_PP-orbits all have
# a representative among P-points ((1,FR) represents the line's generic orbit).
import itertools, sys
n = int(sys.argv[1]); PP = range(n); FR = n
def q(g, p):
    a, b, c = g; u, v = p
    if (u, v) == (a, b): return (a, c)
    if u == a: return (b, v)
    return (b, a)
G = list(itertools.permutations(PP, 3))
f = (0, 1, 2)
Lf = sorted({q(f, (u, v)) for u in list(PP) + [FR] for v in list(PP) + [FR] if u != v})
# sanity: L_f = {(1,x): x != 1} + {(0,2)}
assert set(Lf) == {(1, x) for x in list(PP) + [FR] if x != 1} | {(0, 2)}
idL = tuple(Lf)
def step(m, g): return tuple(q(g, p) for p in m)
def closure(gens):          # all rho_f(w) for words w over gens (w may be empty)
    seen = {idL}; fr = [idL]
    while fr:
        nx = []
        for m in fr:
            for g in gens:
                m2 = step(m, g)
                if m2 not in seen: seen.add(m2); nx.append(m2)
        fr = nx
    return seen
T = closure(G)
S = closure([g for g in G if g != f])
End = {step(m, f) for m in T} | {idL}
Lret = {step(m, f) for m in S}
print(f"n={n}: |End(O_f)| = {len(End)}, |L(O_f)| = {len(Lret)}, L = End: {Lret == End}, "
      f"id in L: {idL in Lret}")
# support sizes of End elements (exact least support: z in supp iff swapping z with FR changes the graph)
def sw(z, x): return FR if x == z else z if x == FR else x
def graph(m): return frozenset(zip(Lf, m))
def supp(m):
    gr = graph(m)
    return [z for z in PP if frozenset(((sw(z,p[0]),sw(z,p[1])),(sw(z,r[0]),sw(z,r[1]))) for p, r in gr) != gr]
print("  max |supp| over End(O_f):", max(len(supp(m)) for m in End))
