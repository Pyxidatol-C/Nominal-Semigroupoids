#!/usr/bin/env python3
"""Validate exact.py on example C of q2-q3-shortest-traps.md: expect l = l' = L^2 (trap), no leak."""
from exact import shortest
def C(L):
    kinds = {('u', i): 1 for i in range(L)}; kinds['iota'] = 1
    def alpha(b, pt):
        K, t = pt
        return pt if K == 'iota' else (('u', (K[1] + 1) % L), t)
    def beta(b, pt):
        K, t = pt; atb = (t[0] == b[0])
        if K == 'iota': return (('u', 2 % L), t) if atb else pt
        u = K[1]
        if u == 0: return (('u', 1 % L), t)
        return (('u', (u + 2) % L), t) if atb else ('iota', t)
    return kinds, [(0, alpha), (1, beta)]
for L in range(1, 6):
    kinds, gens = C(L)
    print(L, 'trap:', shortest(kinds, gens)['length'], ' leak:', shortest(kinds, gens, leaks=True)['length'], flush=True)
