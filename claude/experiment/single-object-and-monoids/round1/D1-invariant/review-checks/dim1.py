# C8 and checker sanity: maps on A + {T, BOT} (pairs present in the pool but fixed by every map).
import itertools, time
from pool import Pool, trap_leak

t0 = time.time()
Q = Pool(7, extra=[('B',)])
T, B = ('T',), ('B',)

# sanity: the notes' examples del_a (trap and leak) and h_a (neither)
dela = Q.from_rule(lambda p: B if p == ('A', 0) else p)
ha = Q.from_rule(lambda p: B if p[0] == 'A' and p[1] != 0 else p)
print('del_a witnesses:', sorted(set((k, A) for k, _, A in trap_leak(Q, dela))), '| h_a witnesses:', trap_leak(Q, ha))

pts01 = [T, B, ('A', 0), ('A', 1)]
cnt = {}
for t, b, z0, z1, gc in itertools.product(pts01, pts01, pts01, pts01, pts01 + ['c']):
    def rule(p):
        if p == T: return t
        if p == B: return b
        if p == ('A', 0): return z0
        if p == ('A', 1): return z1
        if p[0] == 'A': return p if gc == 'c' else gc
        return p
    f = Q.from_rule(rule)
    in_M0 = (gc == 'c' and z0 == ('A', 0) and z1 == ('A', 1)) or gc != 'c'
    free = not trap_leak(Q, f)
    cnt[(in_M0, free)] = cnt.get((in_M0, free), 0) + 1
print('(in M_0^(1), trap/leak-free) counts over the 1280 {0,1}-supported maps:', cnt, '| %.1fs' % (time.time() - t0))
