# Suggested siblings whose failure is caught only at word length 2, inside a block (dagger id):
#   t_a  : swap the pairs that avoid a, fix the pairs through a (fails clause (i));
#   q_ab : swap all pairs, a -> (a,b) (fails clause (ii)).
from pool import Pool, trap_leak
P = Pool(9)
def t(a):
    return P.from_rule(lambda p: ('P', p[2], p[1]) if p[0] == 'P' and a not in p[1:] else p)
def q(a, b):
    return P.from_rule(lambda p: ('P', p[2], p[1]) if p[0] == 'P' else (('P', a, b) if p == ('A', a) else p))
def show(name, f):
    w = trap_leak(P, f)
    print('%-14s supp %-10s witnesses: %s' % (name, sorted(P.supp(f)), sorted(set((k, pt, A) for k, pt, A in w))[:3]))
show('t_0', t(0))
show('t_0 t_1', P.comp(t(0), t(1)))
show('t_0 t_0', P.comp(t(0), t(0)))
show('q_01', q(0, 1))
show('q_01 q_01', P.comp(q(0, 1), q(0, 1)))
g = P.comp(q(0, 1), q(0, 1))
print('q_01^2 moves atoms:', {P.pts[i]: P.pts[g[i]] for i, p in enumerate(P.pts) if p[0] == 'A' and g[i] != i},
      '| fixes all pairs:', all(g[i] == i for i, p in enumerate(P.pts) if p[0] == 'P'))
