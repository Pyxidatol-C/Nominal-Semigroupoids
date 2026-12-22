# The running example X = A^(2) + A + {T}, exact symbolic computation (symb.py, no atom pool).
# Kinds: 'P' = A^(2) (arity 2), 'A' = A (arity 1), 'T' = the point T (arity 0).
from symb import *

K = {'P': 2, 'A': 1, 'T': 0}

def s(params, x):                      # swap pairs, fix the rest
    return ('P', (x[1][1], x[1][0])) if x[0] == 'P' else x
def e(params, x):                      # e_bc : T -> (b,c)
    b, c = params
    return ('P', (b, c)) if x[0] == 'T' else x
def p(params, x):                      # p_a : c -> (a,c) for atoms c != a
    a, = params
    return ('P', (a, x[1][0])) if x[0] == 'A' and x[1][0] != a else x
def pp(params, x):                     # p'_a = s p_a s : c -> (c,a)
    a, = params
    return ('P', (x[1][0], a)) if x[0] == 'A' and x[1][0] != a else x
# siblings outside M_0
def s_a(params, x):                    # swap only the pairs through a
    a, = params
    return ('P', (x[1][1], x[1][0])) if x[0] == 'P' and a in x[1] else x
def u(params, x):                      # u_bc : (b,c) -> T (undo e_bc)
    b, c = params
    return ('T', ()) if x == ('P', (b, c)) else x
def r(params, x):                      # r_ab : a -> (b,a) only
    a, b = params
    return ('P', (b, a)) if x == ('A', (a,)) else x

SIGMA = [(0, s), (2, e), (1, p)]
DELTA = [(2, e), (1, p), (1, pp)]

def pairs_part(tbl):
    """'id' or 's' if tbl is exactly id / swap on every pair pattern, else None"""
    ok_id = all(y == x for x, y in tbl.items() if x[0] == 'P')
    ok_s = all(y == ('P', (x[1][1], x[1][0])) for x, y in tbl.items() if x[0] == 'P')
    return 'id' if ok_id else ('s' if ok_s else None)

if __name__ == '__main__':
    for name, gens, T in [('Sigma = {s, e_bc, p_a}', SIGMA, 7),
                          ('Delta = {e_bc, p_a, pp_a}', DELTA, 7),
                          ('{e_bc, p_a}', [(2, e), (1, p)], 7)]:
        reps, status = orbit_closure(K, gens, T=T, maxreps=5000)
        res = analyse(K, gens, T=T, maxreps=5000)
        from collections import Counter
        hist = Counter(k for (_, k, _) in reps.values())
        pp_ = Counter(pairs_part(t) for (t, k, _) in reps.values())
        lens = Counter(L for (_, _, L) in reps.values())
        print(name, '| status', status, '| orbits', len(reps), '| support hist', dict(sorted(hist.items())),
              '| pairs part', dict(pp_), '| pumps', res['kinds'], '| word-length hist', dict(sorted(lens.items())))
    for name, gens in [('Sigma + s_a', SIGMA + [(1, s_a)]), ('Sigma + u_bc', SIGMA + [(2, u)]),
                       ('Sigma + r_ab', SIGMA + [(2, r)]), ('{s_a}', [(1, s_a)]), ('{u_bc}', [(2, u)]),
                       ('{r_ab}', [(2, r)]), ('Delta + r_ab', DELTA + [(2, r)])]:
        res = analyse(K, gens, T=6, maxreps=3000)
        print(name, res)
    # the sibling generators themselves (one orbit rep each, support = params 0,1)
    for name, rule, k in [('s_a', s_a, 1), ('u_bc', u, 2), ('r_ab', r, 2)]:
        t0, _ = identity(K)
        tbl = compose_gen(K, t0, 0, rule, tuple(range(k)), k)
        print('pumps of', name, 'alone:', pumps(K, tbl, k), ' (S_empty, leak, trap)')
