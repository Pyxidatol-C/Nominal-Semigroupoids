# E9 on the finite-truncation engine: pumps exist, but none with S = supp(X) = {} (among all composites of length <= 4 over 4 parameter atoms)
from engine import *
M, maxdim = 4, 2
N = M + maxdim + 3
U = Universe(N, lambda key, N: [('2', a, b) for a in range(N) for b in range(N)])
gens = []
for c in range(M):
    for d in range(M):
        if c != d:
            gens.append(U.mk(('X',), ('X',), lambda x, c=c, d=d: ('2', c, c) if (x[1], x[2]) == (c, d) else ('2', c, x[2])))
seen, done = closure(U, gens, [('X',)], maxlen=4)
kinds = set(); nS0 = 0; npump = 0; maxs = 0
for m, L in seen.items():
    maxs = max(maxs, len(U.supp(m)))
    ps = find_pumps(U, m, M, maxdim, first_only=False)
    if ps: npump += 1
    for (x, S, loss, trap) in ps:
        kinds.add((len(S) == 0, loss, trap))
        if len(S) == 0: nS0 += 1
print('composites of length <= 4:', len(seen), 'max support', maxs, 'morphisms that are pumps:', npump, 'witness kinds (S empty, loss, trap):', sorted(kinds), 'witnesses with S empty:', nS0)
