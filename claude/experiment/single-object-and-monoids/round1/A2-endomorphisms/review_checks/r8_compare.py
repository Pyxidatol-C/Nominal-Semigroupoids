# Reviewer: compare tau_f End(O_f) tau_f^{-1} (f = q_012) with the transport-glued monoid G on A.
import itertools, sys
n = int(sys.argv[1]); PP = list(range(n)); FR = n; P = PP + [FR]
def q(g, p):
    a, b, c = g; u, v = p
    if (u, v) == (a, b): return (a, c)
    if u == a: return (b, v)
    return (b, a)
def tau(f, p):
    a, b, c = f
    return b if p == (a, c) else p[1]
def tau_inv(f, y):
    a, b, c = f
    return (a, c) if y == b else (b, y)
F = list(itertools.permutations(PP, 3)); f = (0, 1, 2)
# End(O_f): maps on L_f, as rho_f(w f), plus id
Lf = [tau_inv(f, y) for y in P]
def closure(start, gens, act):
    seen = {start}; fr = [start]
    while fr:
        nx = []
        for m in fr:
            for g in gens:
                m2 = act(m, g)
                if m2 not in seen: seen.add(m2); nx.append(m2)
        fr = nx
    return seen
T = closure(tuple(Lf), F, lambda m, g: tuple(q(g, p) for p in m))
End = {tuple(q(f, p) for p in m) for m in T} | {tuple(Lf)}
EndA = {tuple(tau(f, p) for p in m) for m in End}       # y |-> tau_f(rho(tau_f^{-1}(y)))
gens = {tuple(tau(g, q(g, tau_inv(h, y))) for y in P) for h in F for g in F}
G = closure(tuple(P), gens, lambda m, g: tuple(g[P.index(v)] for v in m))
form = {tuple(P)} | {tuple(r if y == qq else p for y in P) for p in PP for qq in PP for r in PP}
print(f"n={n}: tau End(O_f) tau^-1 == G: {EndA == G}; G == {{id}} u {{all->p except q->r}}: {G == form}; |G| = {len(G)}")
