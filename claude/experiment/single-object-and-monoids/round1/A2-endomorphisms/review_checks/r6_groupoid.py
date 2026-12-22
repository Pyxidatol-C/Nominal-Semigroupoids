# Independent check of R6 (reviewer): <Delta> of section 4 (restrictions L_abc -> L_a'b'c', a' = b).
# Pool: params PP = {0..n-1}, points over PP + {fresh}. For each source object, BFS over
# (target, map) pairs; count morphisms per hom-set, test bijectivity and the margin formula.
import itertools, sys
n = int(sys.argv[1]); PP = list(range(n)); FR = n; P = PP + [FR]
def L(o):
    a, b, c = o
    return [(b, x) for x in P if x != b] + [(a, c)]
def q(g, p):
    a, b, c = g; u, v = p
    if (u, v) == (a, b): return (a, c)
    if u == a: return (b, v)
    return (b, a)
objs = list(itertools.permutations(PP, 3))
def nxt(o):  # Delta generators out of L_o
    b = o[1]
    return [(b, b2, c2) for b2 in PP if b2 != b for c2 in PP if c2 not in (b, b2)]
def formula(s, d, p):
    a, b, c = s; a2, b2, c2 = d
    if p == (a, c): return (b2, b) if b2 != b else (a2, c2)
    return (a2, c2) if p[1] == b2 else (b2, p[1])
homcount = {}; bad = 0; nonbij = 0
for s in objs:
    dom = L(s); start = tuple(dom)
    seen = {(s, start)}; fr = [(s, start)]
    while fr:
        nx = []
        for (o, m) in fr:
            for g in nxt(o):
                m2 = tuple(q(g, p) for p in m)
                if (g, m2) not in seen: seen.add((g, m2)); nx.append((g, m2))
        fr = nx
    for (d, m) in seen:
        homcount[(s, d)] = homcount.get((s, d), 0) + 1
        if len(set(m)) != len(m) or set(m) != set(L(d)): nonbij += 1
        if (d != s or m != start) and any(m[i] != formula(s, d, p) for i, p in enumerate(dom)): bad += 1
print(f"pool {n}+1: objects {len(objs)}, nonempty hom-sets {len(homcount)} of {len(objs)**2}, "
      f"max |hom| {max(homcount.values())}, non-bijections {nonbij}, formula violations {bad}")
print("End(L) = {id} for all L:", all(homcount[(o, o)] == 1 for o in objs))
