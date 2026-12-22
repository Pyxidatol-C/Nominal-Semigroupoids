# Reviewer's test of R8's headline ("gluing Gamma' into one set does not lower mu"), on its own
# example Sigma = {q_abc}.  Glue the objects O_f = L_f (f = q_abc) along the {a,b,c}-supported
# bijections tau_abc : L_abc -> A, (b,x) |-> x, (a,c) |-> b, so that the Gamma'-generator
# O_f -> O_g becomes m_{f,g} = tau_f^{-1} q_g tau_g : A -> A.  This is an equivariant set of
# endomorphisms of the single equivariant set A, of Morley's (1,1) < (2,1).
# Telescoping: the Gamma'-composite along f_1,...,f_n is tau_{f_1} (m_{f_1 f_2} ... m_{f_{n-1} f_n}) tau_{f_n}^{-1}.
# Pool: params PP = {0..n-1}, atoms over P = PP + {FR}; exact for maps with params in PP.
# Trap/leak test for endomorphisms of A: one exists iff some non-identity element fixes FR
# (= is the identity outside a finite set); see REVIEW.md.
import itertools, sys
n = int(sys.argv[1]); PP = list(range(n)); FR = n; P = PP + [FR]
def q(g, p):
    a, b, c = g; u, v = p
    if (u, v) == (a, b): return (a, c)
    if u == a: return (b, v)
    return (b, a)
def tau(f, p):
    a, b, c = f
    if p == (a, c): return b
    assert p[0] == b and p[1] != b
    return p[1]
def tau_inv(f, y):
    a, b, c = f
    return (a, c) if y == b else (b, y)
F = list(itertools.permutations(PP, 3))
gens = {tuple(tau(g, q(g, tau_inv(f, y))) for y in P) for f in F for g in F}
idA = tuple(P)
M = {idA}; fr = [idA]
while fr:
    nx = []
    for m in fr:
        for g in gens:
            m2 = tuple(g[P.index(v)] for v in m)
            if m2 not in M: M.add(m2); nx.append(m2)
    fr = nx
def sw(z, x): return FR if x == z else z if x == FR else x
def supp(m): return [z for z in PP if tuple(sw(z, m[P.index(sw(z, y))]) for y in P) != m]
cofin = [m for m in M if m != idA and m[P.index(FR)] == FR]
print(f"pool {n}+1: {len(gens)} distinct generators, |monoid| = {len(M)}, max |supp| = "
      f"{max(len(supp(m)) for m in M)}, non-identity cofinitely-identity elements (traps/leaks): {len(cofin)}, "
      f"max image size of a non-identity element: {max(len(set(m)) for m in M if m != idA)}")
