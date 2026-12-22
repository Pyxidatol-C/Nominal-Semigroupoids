# Orbits of <Sigma>, traps/leaks, daggers and M_0-membership for the flagship automaton, its siblings,
# and the variants.  Exact (symbolic): no atom pool, closure stops when supports exceed T.
import sys
from core import *

def run(name, kinds, gens, T=6, maxreps=3000, list_reps=True):
    reps, status = orbit_closure(kinds, gens, T=T, maxreps=maxreps)
    print('==', name, '| status:', status, '| orbits found:', len(reps))
    first_pump = None; allM0 = True; maxs = 0
    for tbl, k, L in reps_sorted(reps):
        ps = pumps(kinds, tbl, k); maxs = max(maxs, k)
        m0 = in_M0(kinds, tbl, k); allM0 &= m0
        if ps and first_pump is None: first_pump = (L, show(tbl, k), sorted(ps))
        if list_reps:
            print('   len %d supp %d dagger %-4s M0 %-5s pumps %-22s %s' % (L, k, dagger(tbl, k), m0, sorted(ps) or '-', show(tbl, k)))
    print('   max support', maxs, '| all reps in M_0:', allM0, '| first trap/leak (len, rep, kinds (S empty?, leak, trap)):', first_pump)
    return reps, status

if __name__ == '__main__':
    run('flagship delta_a on A + A^(2)', K_L, [(1, delta)])
    run('flagship with empty state T', K_TL, [(1, delta)])
    run('variant {s, e_a} on A + A^(2)', K_L, [(0, swap_s), (1, store_e)])
    run('variant {s, e_a} with T', K_TL, [(0, swap_s), (1, store_e)])
    run('R4 sibling: flip iff a stored letter is read', K_L, [(1, delta_sib)], T=5, list_reps=False)
    run('R4 sibling (recency / LRU order)', K_L, [(1, delta_lru)], T=5, list_reps=False)
    run('leak sibling: forget a stored letter when read', K_L, [(1, delta_forget)], T=5, list_reps=False)
