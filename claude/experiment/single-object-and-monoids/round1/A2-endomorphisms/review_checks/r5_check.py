# Independent check of R5a and R5b (reviewer).  Morphism X_a -> X_b stored as (a, b, table),
# table: tuple of images of the points of X_a in a fixed order; points over P = PP + {FR}.
# Exact least support: z in supp iff conjugating by the transposition (z FR) changes the morphism.
import itertools
PP = list(range(7)); FR = 7; P = PP + [FR]
def sw(z, x): return FR if x == z else z if x == FR else x

# ---------- R5a: X_a = {a} x ({1,2} x A + {bot}); points (lvl, x) or 'bot'
PTA = [(l, x) for l in (1, 2) for x in P] + ['bot']
def mk(a, b, fn): return (a, b, tuple(fn(p) for p in PTA))
def d(a, b, c): return mk(a, b, lambda p: 'bot' if p == 'bot' or p[0] == 2 or p[1] == c else (1, p[1]))
def s(a, b):    return mk(a, b, lambda p: 'bot' if p == 'bot' or p[0] == 2 else (2, p[1]))
IDX = {p: i for i, p in enumerate(PTA)}
def comp(m1, m2):
    assert m1[1] == m2[0]
    return (m1[0], m2[1], tuple(m2[2][IDX[v]] if v != 'bot' else m2[2][IDX['bot']] for v in m1[2]))
def cp(z, p): return p if p == 'bot' else (p[0], sw(z, p[1]))
def conj(z, m):
    a, b, t = m
    return (sw(z, a), sw(z, b), tuple(cp(z, t[IDX[cp(z, p)]]) for p in PTA))
def supp(m): return {z for z in PP if conj(z, m) != m}
def perm(pi, m):
    s_ = lambda x: pi.get(x, x)
    sp = lambda p: p if p == 'bot' else (p[0], s_(p[1]))
    inv = {v: k for k, v in pi.items()}
    a, b, t = m
    return (s_(a), s_(b), tuple(sp(t[IDX[(lambda p: p if p == 'bot' else (p[0], inv.get(p[1], p[1])))(p)]]) for p in PTA))
def const_bot(m): return all(v == 'bot' for v in m[2])
a, b = 0, 1
for H in ([4], [4, 5]):
    # the d-chain runs through pairwise distinct objects X_a -> X_{b_1} -> ... -> X_{b_k}, then s to X_b
    free = [x for x in PP if x not in (a, b) and x not in H]
    seq = [a] + free[:len(H)]
    f = None
    for i, h in enumerate(H):
        g = d(seq[i], seq[i + 1], h); f = g if f is None else comp(f, g)
    f = comp(f, s(seq[-1], b))
    ok_supp = supp(f) == {a, b} | set(H)
    # returns g in hom(X_b, X_a): all words of length 1..3 over d's and s's with params in PP
    gens = [d(x, y, z) for x in PP for y in PP if y != x for z in PP if z not in (x, y)] + \
           [s(x, y) for x in PP for y in PP if y != x]
    rets = []; fr = [g for g in gens if g[0] == b]
    for L in range(3):
        rets += [g for g in fr if g[1] == a]
        fr = [comp(g, h) for g in fr for h in gens if h[0] == g[1]] if L < 2 else []
    fg_const = all(const_bot(comp(f, g)) for g in rets)
    gf_nonconst = [g for g in rets if not const_bot(comp(g, f))]
    # loop completions f f^pi ... for some finitary pi with a^pi = b
    pis = [{a: b, b: a}, {a: b, b: 2, 2: a} if 2 not in H else {a: b, b: 3, 3: a}]
    comps = []
    for pi in pis:
        # compose f^{pi^j} until back at X_a
        pij = dict(pi); loop = f
        while loop[1] != a:
            loop = comp(loop, perm(pij, f))
            pij = {x: pi.get(pij.get(x, x), pij.get(x, x)) for x in set(pi) | set(pij)}
        comps.append((len(supp(loop)), const_bot(loop)))
    print(f"R5a |H|={len(H)}: supp(f_H) = {sorted(supp(f))} (= {{a,b}} u H: {ok_supp}); "
          f"f_H g const for all {len(rets)} returns of length<=3: {fg_const}; "
          f"g f_H non-constant for {len(gf_nonconst)} returns, max |supp(g f_H)| = "
          f"{max((len(supp(comp(g, f))) for g in gf_nonconst), default=0)}; loop completions (|supp|, const): {comps}")

# ---------- R5b: X_a = {a} x (A + {top, bot})
PTB = [('l', x) for x in P] + ['top', 'bot']
IB = {p: i for i, p in enumerate(PTB)}
def t(a, b, c): return (a, b, tuple('bot' if p in ('top', 'bot') or p[1] == c else 'top' for p in PTB))
def compB(m1, m2): return (m1[0], m2[1], tuple(m2[2][IB[v]] for v in m1[2]))
def cpB(z, p): return p if isinstance(p, str) else (p[0], sw(z, p[1]))
def suppB(m):
    a, b, tb = m
    return {z for z in PP if (sw(z, a), sw(z, b), tuple(cpB(z, tb[IB[cpB(z, p)]]) for p in PTB)) != m}
gens = [t(x, y, z) for x in PP for y in PP if y != x for z in PP if z not in (x, y)]
mor = {(x, x, tuple(PTB)) for x in PP}; fr = list(mor)
while fr:
    nx = []
    for m in fr:
        for g in gens:
            if g[0] == m[1]:
                h = compB(m, g)
                if h not in mor: mor.add(h); nx.append(h)
    fr = nx
End0 = [m for m in mor if m[0] == 0 and m[1] == 0]
H01 = [m for m in mor if (m[0], m[1]) == (0, 1)]; H10 = [m for m in mor if (m[0], m[1]) == (1, 0)]
print(f"R5b: |End(X_0)| = {len(End0)}; |hom(X_0,X_1)| = {len(H01)}; max supp over category = "
      f"{max(len(suppB(m)) for m in mor)}")
pairs = {(tuple(compB(f, g)[2]), tuple(compB(g, f)[2])) for f in H01 for g in H10}
print("  (fg, gf) per g independent of f:", all(len({(compB(f, g), compB(g, f)) for f in H01}) == 1 for g in H10))
print("  |supp f| <= |supp fg| + |supp g| for all f in hom(X_0,X_1), g in hom(X_1,X_0):",
      all(len(suppB(f)) <= len(suppB(compB(f, g))) + len(suppB(g)) for f in H01 for g in H10))
g0 = t(1, 0, 2)
print("  supp f within supp(f g0) u supp(g0 f) u supp(g0) for fixed g0 = t_102:",
      [sorted(suppB(f)) for f in H01 if not suppB(f) <= suppB(compB(f, g0)) | suppB(compB(g0, f)) | suppB(g0)])
