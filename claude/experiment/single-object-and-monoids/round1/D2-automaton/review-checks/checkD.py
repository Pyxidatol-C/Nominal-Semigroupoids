import itertools
from eng import closure, orbit_reps, points
from witness import make, find_witness
from autos import f0, f1
L = [(1, f0), (1, f1)]
for n in (4, 5, 6):
    w, st = closure(n, True, L)
    print('two-label with flips: pool', n, st, 'size', len(w), 'orbits', len(orbit_reps(n, True, list(w))))
N = 7
pts, tabs = make(N, True, L)
bad = []
for Lw in (1, 2, 3):
    for w in itertools.product([(0, (a,)) for a in range(3)] + [(1, (a,)) for a in range(3)], repeat=Lw):
        r = find_witness(N, True, tabs, list(w), {l[1][0] for l in w})
        if r: bad.append((w, r))
print('witnesses up to length 3:', bad[:3] or 'none')
# blocks (all two-letter words have trivial dagger) and their quotients on {T} + A + {bot}
n = 5; P, idx = points(n, True)
tab = {(li, a): tuple(idx[r((a,), p)] for p in P) for li, r in ((0, f0), (1, f1)) for a in range(n)}
comp = lambda f, g: tuple(g[i] for i in f)
Q = [('T',)] + [('L', a) for a in range(n)] + [('B',)]; qi = {q: i for i, q in enumerate(Q)}
def quot(f): return tuple(qi[('B',)] if q[0] == 'B' or P[f[idx[q]]][0] == 'P' else qi[P[f[idx[q]]]] for q in Q)
blocks = [comp(tab[x], tab[y]) for x in tab for y in tab]
print('blocks fix every pair:', all(all(f[i] == i for i in range(len(P)) if P[i][0] == 'P') for f in blocks))
Dp = set(quot(f) for f in blocks)
fix_generic = [g for g in Dp if all(g[qi[('L', a)]] == qi[('L', a)] for a in range(n))]
print("Delta' orbits:", len(orbit_reps_q := []) or '', "blocks/X fixing every letter (top in Delta'):", len(fix_generic),
      [{Q[i]: Q[g[i]] for i in range(len(Q)) if g[i] != i} for g in fix_generic][:3])
M = {tuple(range(len(Q)))}; fr = list(M)
while fr:
    nx = []
    for f in fr:
        for g in Dp:
            h = tuple(g[i] for i in f)
            if h not in M: M.add(h); nx.append(h)
    fr = nx
print("<Delta'> size on pool", n, ':', len(M))
