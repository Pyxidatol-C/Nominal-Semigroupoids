# Two examples about recovering hom(X,Y) from End monoids, one orbit of objects X_a (a an atom).
# A point of X_a is (a, p) with p in {('L',x), ('M',x) : x atom} + {'T', 'B'}; we store p only,
# and a morphism X_a -> X_b as (a, b, dict p -> p').  Supports are computed exactly:
# parameters lie in PP = {0..5}, points range over P = PP + {6}, and atom 6 is fresh,
# so  z in supp(m)  iff  conjugating m by the transposition (z 6) changes it.
PP = list(range(6)); FR = 6; P = PP + [FR]

def pts(levels, extra):
    return [(lv, x) for lv in levels for x in P] + extra

def sw(z, x): return FR if x == z else z if x == FR else x
def cpt(z, p): return p if isinstance(p, str) else (p[0], sw(z, p[1]))
def conj(z, m):
    a, b, t = m
    return (sw(z, a), sw(z, b), {cpt(z, p): cpt(z, v) for p, v in t.items()})
def supp(m):
    return [z for z in PP if conj(z, m) != m]
def comp(m1, m2):
    a, b, t1 = m1; b2, c, t2 = m2
    assert b == b2
    return (a, c, {p: t2[v] for p, v in t1.items()})
def perm(pi, m):  # conjugate by an arbitrary finitary permutation pi (dict on PP)
    s = lambda x: pi.get(x, x)
    sp = lambda p: p if isinstance(p, str) else (p[0], s(p[1]))
    a, b, t = m
    return (s(a), s(b), {sp(p): sp(v) for p, v in t.items()})

# ---------- Example 1 (the switch): loop completion forgets f.
PT1 = pts(['L', 'M'], ['B'])   # X_a = {a} x ({1,2} x A + {bottom})
def d(a, b, c):   # level L -> level L, deleting c; level M dies
    return (a, b, {p: ('B' if p in ('T', 'B') or p[0] == 'M' or p[1] == c else ('L', p[1])) for p in PT1})
def s(a, b):      # level L -> level M; level M dies
    return (a, b, {p: ('B' if p in ('T', 'B') or p[0] == 'M' else ('M', p[1])) for p in PT1})
print("Example 1 (switch):")
for H in ([2], [2, 3], [2, 3, 4], [2, 3, 4, 5]):
    k = len(H) if len(H) % 2 == 0 else len(H) + 1  # even number of d-steps, so that f ends at X_1
    Hs = H + [H[-1]] * (k - len(H))
    objs = [0, 1] * k
    f = None
    for i in range(k):
        g = d(objs[i], objs[i + 1], Hs[i])
        f = g if f is None else comp(f, g)
    f = comp(f, s(0, 1))                      # f : X_0 -> X_1
    pi = {0: 1, 1: 0}                         # finitary, X_0^pi = X_1, pi^2 = id
    loop = comp(f, perm(pi, f))               # f f^pi : X_0 -> X_0
    line = f"  |H| = {len(H)}: supp(f) = {supp(f)}, supp(f f^pi) = {supp(loop)} (pi = (0 1))"
    if len(H) <= 2:                           # a generic pi: also moves H to fresh atoms
        free = [x for x in PP if x not in (0, 1) and x not in H][:len(H)]
        pig = {0: 1, 1: 0}; pig.update({h: h2 for h, h2 in zip(H, free)}); pig.update({h2: h for h, h2 in zip(H, free)})
        loopg = comp(f, perm(pig, f))
        line += f"; generic pi = {pig}: supp(f f^pi) = {supp(loopg)}"
    print(line)
    const = all(v == 'B' for v in loop[2].values())
    print(f"     f f^pi is the constant map to bottom: {const}")
dl = comp(comp(d(0, 1, 2), d(1, 0, 3)), comp(d(0, 1, 4), d(1, 0, 5)))
print(f"  but End(X_0) contains d_012 d_103 d_014 d_105 with support {supp(dl)} (a del-type trap)")

# ---------- Example 2: orbit-finite, trapless, leakless; End(X_a) = {id, const_B} sees nothing.
PT2 = pts(['L'], ['T', 'B'])   # X_a = {a} x (A + {top, bottom})
def t(a, b, c):   # the line goes to T except c, which goes to B; T, B go to B
    return (a, b, {p: ('B' if p in ('T', 'B') or p[1] == c else 'T') for p in PT2})
gens = [t(a, b, c) for a in PP for b in PP if b != a for c in PP if c not in (a, b)]
key = lambda m: (m[0], m[1], tuple(sorted(m[2].items(), key=str)))
mor = {}
for a in PP:
    m = (a, a, {p: p for p in PT2}); mor[key(m)] = m
frontier = list(mor.values())
while frontier:
    nxt = []
    for m in frontier:
        for g in gens:
            if g[0] == m[1]:
                h = comp(m, g)
                if key(h) not in mor:
                    mor[key(h)] = h; nxt.append(h)
    frontier = nxt
from collections import defaultdict
hom = defaultdict(list)
for m in mor.values(): hom[(m[0], m[1])].append(m)
ends = hom[(0, 0)]
print("Example 2 (invisible parameter):")
print(f"  |End(X_0)| = {len(ends)}: " + ", ".join(
    'id' if all(p == v for p, v in m[2].items()) else 'const_B' if all(v == 'B' for v in m[2].values()) else '?'
    for m in ends))
H01 = hom[(0, 1)]; H10 = hom[(1, 0)]
print(f"  |hom(X_0, X_1)| = {len(H01)} (in the pool), supports {sorted(set(len(supp(m)) for m in H01))}")
ctx = {(key(comp(f, g)), key(comp(g, f))) for g in H10 for f in H01}
same = all(len({(key(comp(f, g)), key(comp(g, f))) for f in H01}) == 1 for g in H10)
print(f"  for every g in hom(X_1, X_0), the pair (f g, g f) is the same for all f in hom(X_0, X_1): {same}")
print(f"  max support over the whole category: {max(len(supp(m)) for m in mor.values())}; "
      f"composites of length >= 2 are constant: "
      f"{all(all(v == 'B' for v in m[2].values()) for m in mor.values() if m not in ends and key(m) not in {key(g) for g in gens} and any(p != v for p, v in m[2].items()))}")
