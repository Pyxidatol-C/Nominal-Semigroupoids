# New example: C = {a}, objects X_b = A minus {b} (b != a): strong, ONE C-orbit, NOT anchored (a not in supp X_b).
# f_{b b'} : X_b -> X_{b'}, a -> b, b' -> a, rest fixed (the 3-cycle (b' a b) restricted). Delta = {f_{bb'}}, {a}-supported.
# Check on a pool: <Delta> has only identity endomorphisms (so verbatim trapless/leakless), generators semi-canonical,
# not canonical. So Lemma 14 fails for a C-supported Delta with a single C-orbit unless objects are anchored.
N = 6; P = list(range(N)); a = 0
objs = [b for b in P if b != a]
def dom(b): return tuple(x for x in P if x != b)
def f(b, b2):
    return {x: (b if x == a else a if x == b2 else x) for x in dom(b)}
gens = [(b, b2, f(b, b2)) for b in objs for b2 in objs if b != b2]
mors = {(b, b, tuple(sorted({x: x for x in dom(b)}.items()))) for b in objs}
frontier = [(b, b2, g) for b, b2, g in gens]
seen = set(mors)
for b, b2, g in gens:
    seen.add((b, b2, tuple(sorted(g.items()))))
frontier = [(b, b2, dict(t)) for (b, b2, t) in seen]
while frontier:
    new = []
    for (b0, b1, h) in frontier:
        for (c0, c1, g) in gens:
            if c0 == b1:
                hg = {x: g[h[x]] for x in h}
                key = (b0, c1, tuple(sorted(hg.items())))
                if key not in seen:
                    seen.add(key); new.append((b0, c1, hg))
    frontier = new
endo_nonid = [m for m in seen if m[0] == m[1] and any(x != y for x, y in m[2])]
per_pair = {}
for m in seen: per_pair.setdefault((m[0], m[1]), set()).add(m[2])
print("morphisms:", len(seen), " non-identity endomorphisms:", len(endo_nonid),
      " max morphisms per (dom, cod):", max(len(v) for v in per_pair.values()))
b, b2 = 1, 2; g = f(b, b2)
# rebasing X_b -> X_b2 (Def 8): x^pi with pi fixing x, pi(b) = b2: = x for x not in {b, b2}
semi = all(g[x] == x for x in dom(b) if x not in (a, b, b2))   # Gen_{supp f u supp Y} X = A minus {a,b,b2}
canon = all(g[x] == x for x in dom(b) if x not in (b, b2))     # Gen_{supp Y} X = A minus {b,b2}, contains a
print("semi-canonical:", semi, " canonical:", canon, " (a ->", g[a], ")")
