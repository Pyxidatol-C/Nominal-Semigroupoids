# Section 4 running example of MT26: objects L_abc = {(b,x) : x != b} + {(a,c)} inside A^(2),
# generators L_abc -> L_a'b'c' with a' = b, the restriction of q_a'b'c'.
# Pool: generator parameters (hence objects) use atoms PP = {0..5}; points use P = PP + {6}.
# Atom 6 is fresh for every morphism with parameters in PP, so a table on P-points
# determines the morphism (its value at (b,6) gives the value at every (b,x), x outside P, by Aut_PP).
# Checks: (1) every hom-set between objects has at most one morphism; End(L) = {id};
#         (2) the closed formula of the margin note (MT26 lines 1016-1021);
#         (3) first-return paths at L_012 through many distinct objects (random self-avoiding walks).
import itertools, random, sys
from collections import defaultdict

PP = list(range(6)); P = PP + [6]
objs = [t for t in itertools.permutations(PP, 3)]
def pts(o):
    a, b, c = o
    return tuple(sorted([(b, x) for x in P if x != b] + [(a, c)]))
PTS = {o: pts(o) for o in objs}
IDX = {o: {p: i for i, p in enumerate(PTS[o])} for o in objs}

def q(g, p):
    ap, bp, cp = g; u, v = p
    if (u, v) == (ap, bp): return (ap, cp)
    if u == ap: return (bp, v)
    return (bp, ap)

def gens_from(o):
    a, b, c = o
    return [(b, bp, cp) for bp in PP if bp != b for cp in PP if cp not in (b, bp)]

GT = {}  # generator tables: (src, dst) -> tuple of indices into PTS[dst]
for o in objs:
    for g in gens_from(o):
        img = tuple(IDX[g][q(g, p)] for p in PTS[o])
        GT[(o, g)] = img

def compose(t1, t2):  # first t1 then t2
    return tuple(t2[i] for i in t1)

# BFS over morphisms (src, dst, table)
homs = defaultdict(set)
frontier = []
for o in objs:
    idt = tuple(range(len(PTS[o])))
    homs[(o, o)].add(idt); frontier.append((o, o, idt))
seen = set(frontier)
while frontier:
    nxt = []
    for (s, d, t) in frontier:
        for g in gens_from(d):
            t2 = compose(t, GT[(d, g)])
            key = (s, g, t2)
            if key not in seen:
                seen.add(key); homs[(s, g)].add(t2); nxt.append(key)
    frontier = nxt

maxhom = max(len(v) for v in homs.values())
nonempty = sum(1 for v in homs.values() if v)
ends_ok = all(homs[(o, o)] == {tuple(range(len(PTS[o])))} for o in objs)
print(f"objects: {len(objs)}; nonempty hom-sets: {nonempty} of {len(objs)**2}; "
      f"max |hom(L, L')| = {maxhom}; every End(L) = {{id}}: {ends_ok}")

# (2) closed formula
def formula(src, dst, p):
    a, b, c = src; a2, b2, c2 = dst
    if p == (a, c):
        return (b2, b) if b2 != b else (a2, c2)
    u, x = p
    assert u == b
    if x == b2: return (a2, c2)
    return (b2, x)
bad = 0
for (s, d), ts in homs.items():
    for t in ts:
        for i, p in enumerate(PTS[s]):
            if PTS[d][t[i]] != formula(s, d, p): bad += 1
bij = all(len(set(t)) == len(t) for ts in homs.values() for t in ts)
print(f"every morphism is a bijection: {bij}")
print(f"margin formula (lines 1016-1021) violated at {bad} (morphism, point) pairs")

# (3) first-return paths at L_012 through distinct objects
random.seed(1)
home = (0, 1, 2)
lengths = defaultdict(int); allid = True
for trial in range(20000):
    cur = home; visited = {home}; path = [home]
    while True:
        nb = [g for g in gens_from(cur) if g not in visited or g == home]
        if home in nb and len(path) > 1 and random.random() < 0.15:
            path.append(home); break
        nb = [g for g in nb if g != home]
        if not nb: break
        cur = random.choice(nb); visited.add(cur); path.append(cur)
    if path[-1] != home or len(path) < 3: continue
    t = tuple(range(len(PTS[home])))
    for i in range(len(path) - 1):
        t = compose(t, GT[(path[i], path[i + 1])])
    if t != tuple(range(len(PTS[home]))): allid = False
    lengths[len(path) - 1] += 1
L = sorted(lengths)
print(f"first-return loops at L_012 found with lengths {L[0]}..{L[-1]} "
      f"({len(L)} distinct lengths), all through pairwise distinct objects; all compose to id: {allid}")
