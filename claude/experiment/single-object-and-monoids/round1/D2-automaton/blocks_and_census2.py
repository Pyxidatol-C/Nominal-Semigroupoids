# (1) <Delta> for the flagship's Factorisation blocks Delta = {delta_a delta_b}: orbits, all canonical?
# (2) For the 16 census systems in which a one-register state reaches a pair: is every f/X (f a block with
#     trivial dagger: Sigma itself if G = 1, Sigma Sigma if G = Z/2) low in Delta'?
import itertools
from core import *
import census

G = (1, delta)
dg = [gen_from_table(table_of(K_L, [G, G], prm, k), k) for prm, k in (([(0,), (0,)], 1), ([(0,), (1,)], 2))]
reps, st = orbit_closure(K_L, dg, T=6)
print('<Delta> (even words): status', st, 'orbits', len(reps),
      'all fix every pair:', all(all(y == x for x, y in t.items() if x[0] == 'P') for t, k, L in reps.values()))
for t, k, L in reps_sorted(reps): print('    blocks %d supp %d :: %s' % (L, k, show(t, k)))

n16 = 0; anytop = False
for spec in itertools.product(census.TOPT, census.AOPT, census.BOPT, census.GOPT, census.BOPT, census.BOPT):
    rule = census.make_rule(spec)
    st, L, r = census.analyse(K_TL, [(1, rule)], 5, 400)
    if st != 'finite': continue
    if not any(is_pair(apply(t, k, ('L', (BIG,)))) or any(is_pair(y) for x, y in t.items() if x[0] in 'TL') for t, k, _ in r.values()):
        continue
    n16 += 1
    g = (1, rule)
    swapG = 'swap' in set(dagger(t, k) for t, k, _ in r.values())
    words = [([g, g], [(0,), (0,)], 1), ([g, g], [(0,), (1,)], 2)] if swapG else [([g], [(0,)], 1)]
    for gw, prm, k in words:
        t = table_of(K_TL, gw, prm, k)
        assert dagger(t, k) == 'id'
        q = quotient_table(t, k)
        if apply(q, k, ('L', (BIG,))) == ('L', (BIG,)): anytop = True; print('   TOP block found in', spec)
print('census systems reaching pairs:', n16, '| some block f/X top in Delta\':', anytop)
