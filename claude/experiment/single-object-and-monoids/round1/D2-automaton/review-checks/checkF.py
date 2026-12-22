# max support of the cancelling variant's monoid: orbit reps found on pool 6 (as words), re-evaluated on pool 9,
# least support = atoms outside the largest class of the graph "(a b) fixes f" (valid when 2|S| < 9).
from eng import closure, orbit_reps, points, rename
from autos import cancel
w6, st = closure(6, True, [(1, cancel)])
reps = orbit_reps(6, True, list(w6))
n = 9; P, idx = points(n, True)
d = {a: tuple(idx[cancel((a,), p)] for p in P) for a in range(n)}
def ev(word):
    f = tuple(range(len(P)))
    for (_, prm) in word: f = tuple(d[prm[0]][i] for i in f)
    return f
def supp(f):
    adj = {a: set() for a in range(n)}
    for a in range(n):
        for b in range(a + 1, n):
            m = {a: b, b: a}; Pm = [idx[rename(p, m)] for p in P]
            h = [0] * len(P)
            for i in range(len(P)): h[Pm[i]] = Pm[f[i]]
            if tuple(h) == f: adj[a].add(b); adj[b].add(a)
    seen = set(); comps = []
    for a in range(n):
        if a in seen: continue
        st = [a]; c = set()
        while st:
            x = st.pop()
            if x in c: continue
            c.add(x); st.extend(adj[x])
        seen |= c; comps.append(c)
    big = max(comps, key=len)
    return sorted(set(range(n)) - big)
sizes = sorted(len(supp(ev(w6[r]))) for r in reps)
print('orbit reps:', len(reps), 'support sizes:', sizes, 'max', max(sizes))
