# C4: orbit counts of <s, e_bc, p_a>, <e_bc, p_a, p'_a>, <e_bc, p_a> on pools of n atoms.
import sys, time
from pool import Pool, closure, gens_of

n = int(sys.argv[1])
P = Pool(n)
t0 = time.time()
for name, which in [('<s,e,p>', ['s', 'e', 'p']), ('<e,p,pp>', ['e', 'p', 'pp']), ('<e,p>', ['e', 'p'])]:
    M = closure(P, gens_of(P, which))
    orbs = P.orbits(M.keys())
    # pairs part of each orbit: id / swap / other, read on all pairs
    def pairs_part(f):
        ok_id = all(f[i] == i for i, p in enumerate(P.pts) if p[0] == 'P')
        ok_s = all(P.pts[f[i]] == ('P', p[2], p[1]) for i, p in enumerate(P.pts) if p[0] == 'P')
        return 'id' if ok_id else ('s' if ok_s else 'other')
    from collections import Counter
    pp = Counter(pairs_part(o[0]) for o in orbs)
    sizes = Counter(len(o) for o in orbs)
    print(name, 'n =', n, '| elements', len(M), '| orbits', len(orbs), '| pairs part', dict(pp),
          '| orbit sizes', dict(sorted(sizes.items())), '| %.1fs' % (time.time() - t0))
