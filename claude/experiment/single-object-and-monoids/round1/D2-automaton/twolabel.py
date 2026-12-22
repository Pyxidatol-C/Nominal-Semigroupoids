# Two orbits of letters (data with a label bit), to give Delta' a top part:
#   (a,0): store a into the empty state, leave everything else alone;
#   (a,1): store a as the second register if one register holds b != a; leave everything else alone.
# G is trivial here (no flip), so the Factorisation gives Delta = Sigma at k = 0 and Delta' = {f/X : f in Sigma}.
from core import *

def d0(params, y):
    a = params[0]
    return ('L', (a,)) if y[0] == 'T' else y

def d1(params, y):
    a = params[0]
    if y[0] == 'L' and y[1][0] != a: return ('P', (y[1][0], a))
    return y

S = [(1, d0), (1, d1)]
reps, st = orbit_closure(K_TL, S, T=6)
print('<Sigma>: status', st, 'orbits', len(reps), 'max supp', max(k for t, k, L in reps.values()),
      'pumps', any(pumps(K_TL, t, k) for t, k, L in reps.values()), 'daggers', set(dagger(t, k) for t, k, L in reps.values()),
      'all in M0', all(in_M0(K_TL, t, k) for t, k, L in reps.values()))
qg = []
for name, g in (('(a,0)', d0), ('(a,1)', d1)):
    t = table_of(K_TL, [(1, g)], [(0,)], 1)
    q = quotient_table(t, 1)
    top = apply(q, 1, ('L', (BIG,))) == ('L', (BIG,))
    print('  %s / X: top in Delta\' %s :: %s' % (name, top, show(q, 1)))
    qg.append(gen_from_table(q, 1))
r2, st2 = orbit_closure(K_TQ, qg, T=6)
print('<Delta\'>: status', st2, 'orbits', len(r2), 'pumps', any(pumps(K_TQ, t, k) for t, k, L in r2.values()))
for t, k, L in reps_sorted(r2): print('    len %d supp %d :: %s' % (L, k, show(t, k)))
