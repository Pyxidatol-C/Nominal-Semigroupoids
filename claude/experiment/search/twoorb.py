# Two orbits of objects: X = A + {k} (equivariant) and Y_c = {c} x (A + {k}); generators p_c: X->Y_c, q_c: Y_c->X, e_c: X->X.
import itertools, collections, time, sys
from symb import *
from named import analyse_lv
K = {'XS': 1, 'XK': 0, 'YP': 2, 'YD': 1, 'YK': 1, 'Z': 0}
Z = ('Z', ())
def Y(c, v):
    if v == 'k': return ('YK', (c,))
    return ('YD', (c,)) if v == c else ('YP', (c, v))
def Xe(v): return ('XK', ()) if v == 'k' else ('XS', (v,))
def mk_p(sp):
    ga, gc, gk = sp
    def rule(params, x):
        c, = params
        if x[0] == 'XS':
            a = x[1][0]
            if a != c: return Y(c, {'a': a, 'c': c, 'k': 'k'}[ga])
            return Y(c, {'c': c, 'k': 'k'}[gc])
        if x[0] == 'XK': return Y(c, {'c': c, 'k': 'k'}[gk])
        return Z
    return rule
def mk_q(sp):
    ga, gc, gk = sp
    def rule(params, x):
        c, = params
        if x[0] in ('YP', 'YD', 'YK') and x[1][0] == c:
            if x[0] == 'YP': return Xe({'a': x[1][1], 'c': c, 'k': 'k'}[ga])
            if x[0] == 'YD': return Xe({'c': c, 'k': 'k'}[gc])
            return Xe({'c': c, 'k': 'k'}[gk])
        return Z
    return rule
def mk_e(sp):
    ga, gc, gk = sp
    def rule(params, x):
        c, = params
        if x[0] == 'XS':
            a = x[1][0]
            if a != c: return Xe({'a': a, 'c': c, 'k': 'k'}[ga])
            return Xe({'c': c, 'k': 'k'}[gc])
        if x[0] == 'XK': return Xe({'c': c, 'k': 'k'}[gk])
        return Z
    return rule
opts = list(itertools.product(['a', 'c', 'k'], ['c', 'k'], ['k', 'c']))
stats = collections.Counter(); und = []; t0 = time.time(); hist = collections.Counter()
for sp, sq, se in itertools.product(opts, opts, opts):
    r = analyse_lv(K, [(1, mk_p(sp)), (1, mk_q(sq)), (1, mk_e(se))], T=5, maxreps=1500)
    if r['status'] != 'finite' and not r['kinds']:
        r = analyse_lv(K, [(1, mk_p(sp)), (1, mk_q(sq)), (1, mk_e(se))], T=8, maxreps=20000)
    pump = bool(r['kinds'])
    if r['status'] == 'finite':
        stats['orbit-finite (closure complete), ' + ('PUMP: contradiction' if pump else 'no pump')] += 1; hist[r['maxsupp']] += 1
    elif pump: stats['pump found (min word length %d)' % r['minlen']] += 1
    else: stats['UNDECIDED'] += 1; und.append((sp, sq, se, r['status'], r['norbits'], r['maxsupp']))
print(f"two-orbit family: {len(opts)**3} systems, {time.time()-t0:.0f}s")
for k, v in sorted(stats.items()): print("  ", k, v)
print("   max support among orbit-finite:", dict(sorted(hist.items())))
for u in und[:10]: print("   undecided:", u)
