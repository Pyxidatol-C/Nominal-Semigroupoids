# Blocks, Delta' = {f/X}, <Delta'>, <Delta> (even words), exit sets (reviewer).  Pool n = 6, no T.
import itertools
from eng import points, orbit_reps, rename
from autos import flag
n = 6; pts, idx = points(n, False)
d = {a: tuple(idx[flag((a,), p)] for p in pts) for a in range(n)}
comp = lambda f, g: tuple(g[i] for i in f)           # x(fg) = (xf)g
def word(*ls):
    f = tuple(range(len(pts)))
    for a in ls: f = comp(f, d[a])
    return f
show = lambda f: {pts[i]: pts[f[i]] for i in range(len(pts)) if pts[i][0] == 'L'}
# blocks
B = [comp(d[a], d[b]) for a in range(n) for b in range(n)]
print('blocks fix every pair:', all(all(f[i] == i for i in range(len(pts)) if pts[i][0] == 'P') for f in B))
print('block orbits:', len(orbit_reps(n, False, set(B))))
# quotient on L + {bot}
Q = [('L', a) for a in range(n)] + [('B',)]
qi = {p: i for i, p in enumerate(Q)}
def quot(f):
    return tuple(qi[('B',)] if (q[0] == 'B' or pts[f[idx[q]]][0] == 'P') else qi[pts[f[idx[q]]]] for q in Q)
Dp = set(quot(f) for f in B)
def h(a): return tuple(qi[('L', a)] if q == ('L', a) else qi[('B',)] for q in Q)
kbot = tuple(qi[('B',)] for q in Q)
print("Delta' == {h_a} u {k_bot}:", Dp == set([h(a) for a in range(n)] + [kbot]))
# closure of Delta'
M = {tuple(range(len(Q)))}; fr = list(M)
while fr:
    nx = []
    for f in fr:
        for g in Dp:
            hh = tuple(g[i] for i in f)
            if hh not in M: M.add(hh); nx.append(hh)
    fr = nx
print("<Delta'> == {id, h_a, k_bot}:", M == set([tuple(range(len(Q)))] + [h(a) for a in range(n)] + [kbot]))
# <Delta> = even words: orbits
E = {tuple(range(len(pts)))}; fr = list(E)
while fr:
    nx = []
    for f in fr:
        for g in B:
            hh = comp(f, g)
            if hh not in E: E.add(hh); nx.append(hh)
    fr = nx
print('<Delta> size', len(E), 'orbits', len(orbit_reps(n, False, E)), 'expected size 1 + n + 2n(n-1) =', 1 + n + 2 * n * (n - 1))
# exit sets
def exits(blocks):
    f = tuple(range(len(pts))); Ys = [set()]
    for (a, b) in blocks:
        f = comp(f, comp(d[a], d[b]))
        Ys.append({q[1] for q in Q if q[0] == 'L' and pts[f[idx[q]]][0] == 'P'})
    return Ys, f
Ys, f = exits([(0, 0), (0, 1)])
print('(aa)(ab), a=0,b=1: Y_0..Y_2 =', Ys, '; composite on letters:', show(f))
Ys, f = exits([(0, 0), (0, 0), (1, 0)])
print('(aa)(aa)(ba): Y_0..Y_3 =', Ys)
