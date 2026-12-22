# The "cancelling" variant from the census: as the flagship, but reading the stored letter again empties the
# register (a -> T).  Orbits of <Sigma>, the blocks, Delta' and <Delta'>.
from core import *

def delta_cancel(params, y):
    a = params[0]
    if y[0] == 'T': return ('L', (a,))
    if y[0] == 'L':
        b = y[1][0]
        return ('T', ()) if b == a else ('P', (b, a))
    return ('P', (y[1][1], y[1][0]))

G = (1, delta_cancel)
reps, st = orbit_closure(K_TL, [G], T=6)
print('<Sigma>: status', st, 'orbits', len(reps), 'max support', max(k for t, k, L in reps.values()),
      'pumps', any(pumps(K_TL, t, k) for t, k, L in reps.values()), 'all in M0', all(in_M0(K_TL, t, k) for t, k, L in reps.values()))
from collections import Counter
print('  orbits by word length:', sorted(Counter(L for t, k, L in reps.values()).items()))
qg = []
for name, prm, k in (('aa', [(0,), (0,)], 1), ('ab', [(0,), (1,)], 2)):
    t = table_of(K_TL, [G, G], prm, k)
    q = quotient_table(t, k)
    print('  block', name, 'dagger', dagger(t, k), ':: ', show(t, k), '\n     /X ::', show(q, k))
    qg.append(gen_from_table(q, k))
r2, st2 = orbit_closure(K_TQ, qg, T=6)
print('<Delta\'>: status', st2, 'orbits', len(r2))
for t, k, L in reps_sorted(r2): print('    len %d supp %d :: %s' % (L, k, show(t, k)))
