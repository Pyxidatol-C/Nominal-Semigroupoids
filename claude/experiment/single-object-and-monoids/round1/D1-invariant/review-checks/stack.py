# C11: the stack variant X = A^(<=2), T playing the empty word; push_a : T -> a, c -> (a,c) (c != a).
from pool import Pool, closure, gens_of
for n in (6, 7):
    P = Pool(n)
    s = gens_of(P, ['s'])[0]
    push = [P.from_rule(lambda p, a=a: ('A', a) if p[0] == 'T' else (('P', a, p[1]) if p[0] == 'A' and p[1] != a else p))
            for a in range(n)]
    M = closure(P, [s] + push)
    B = closure(P, push + [P.comp(P.comp(s, g), s) for g in push])
    Q = Pool(n, extra=[('B',)])
    def quot(f):
        g = list(Q.id)
        for i, p in enumerate(P.pts):
            if p[0] != 'P':
                y = P.pts[f[i]]; g[Q.idx[p]] = Q.idx[('B',)] if y[0] == 'P' else Q.idx[y]
        return tuple(g)
    qs = set(quot(f) for f in B)
    print('n=%d: <s, push_a> %d orbits; blocks <push_a, s push_a s> %d orbits; quotients %d orbits'
          % (n, len(P.orbits(M.keys())), len(P.orbits(B.keys())), len(Q.orbits(qs))))
