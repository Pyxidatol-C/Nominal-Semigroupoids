# E1: objects N_xy = {(x,y)} x (A \ {x,y}); s_xy : N_xy -> N_yx, (x,y,z) -> (y,x,z).
# Base X = N_ab. Transport b_Y : X -> Y chosen per OBJECT by extending rebasing with a
# permutation rho_Y sending a->x, b->y (two natural choices), so b_Y(a,b,z) = (x,y,rho_Y(z)).
# The family is {a,b}-supported (rho depends only on (x,y) and a,b). Phi(f) = b_Y f b_Y'^{-1}.
A = list(range(8)); a, b = 0, 1
def perm_swap2(x, y):          # rho = (a x)(b y), as a dict
    p = {z: z for z in A}
    for u, v in ((a, x), (b, y)):
        p[u], p[v] = p[v], p[u]
    return p
def perm_cycle(x, y):          # rho = 4-cycle a->x->b->y->a  (for x,y outside {a,b})
    p = {z: z for z in A}; p[a], p[x], p[b], p[y] = x, b, y, a; return p
def b_Y(choice, x, y):
    if (x, y) == (a, b): return {z: z for z in A}
    if (x, y) == (b, a): return {z: (b if z == a else a if z == b else z) for z in A}
    return choice(x, y)
def transported_swap(choice, c, d):
    r1, r2 = b_Y(choice, c, d), b_Y(choice, d, c)
    inv2 = {v: k for k, v in r2.items()}
    out = {}
    for z in A:
        if z in (a, b): continue
        w = r1[z]                       # (a,b,z) -> (c,d,w)
        assert w not in (c, d)
        # s_cd: (c,d,w) -> (d,c,w); then b_{dc}^{-1}: (d,c,w) -> (a,b,inv2[w])
        out[z] = inv2[w]
    return {z: v for z, v in out.items() if z != v}   # moved points of N_ab
for name, ch in (("(a c)(b d)", perm_swap2), ("4-cycle", perm_cycle)):
    print(name, " Phi(s_ab):", transported_swap(ch, a, b), " Phi(s_23):", transported_swap(ch, 2, 3))
