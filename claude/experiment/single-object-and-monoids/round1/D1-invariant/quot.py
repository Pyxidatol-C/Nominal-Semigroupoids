# Section 4.1 for the block monoid <Delta> = <e_bc, p_a, p'_a> on X = A^(2) + A + {T}:
# X/X = A + {T} + {B}  (B = the collapsed generic part A^(2), the notes' bottom of section 4.1).
from symb import *
from ex import K, DELTA, e, p, pp, r

KQ = {'A': 1, 'T': 0, 'B': 0}

def quotient_table(tbl, k):
    """f/X as a table over KQ with support in range(k); f must fix every pair (acts canonically)."""
    out = {}
    for x in patterns(KQ, k):
        if x[0] == 'B':
            out[x] = x; continue
        y = tbl[x]
        out[x] = ('B', ()) if y[0] == 'P' else y
    return out

def canon_key(kinds, tbl, k):
    s = least_support(kinds, tbl, k)
    lab = {a: i for i, a in enumerate(s)}
    t2 = relabel_table(kinds, tbl, k, lab, len(s))
    return canonical(kinds, t2, len(s)), len(s)

# generators of Delta' as rules on KQ
def eq(params, x):                       # e = e_bc/X : T -> B
    return ('B', ()) if x[0] == 'T' else x
def h(params, x):                        # h_a = p_a/X = p'_a/X : c -> B for c != a
    a, = params
    return ('B', ()) if x[0] == 'A' and x[1][0] != a else x
def dele(params, x):                     # del_a = r_ab/X : a -> B
    a, = params
    return ('B', ()) if x == ('A', (a,)) else x

def describe(tbl, k):
    return {x: y for x, y in sorted(tbl.items())}

if __name__ == '__main__':
    reps, status = orbit_closure(K, DELTA, T=7, maxreps=5000)
    print('<Delta>:', status, len(reps), 'orbits')
    qkeys = {}
    for key, (tbl, k, L) in reps.items():
        qt = quotient_table(tbl, k)
        (qc, qk), ks = canon_key(KQ, qt, k)
        qkeys.setdefault(qk, (qc, ks))
    print('images h/X of the 42 orbits of <Delta>:', len(qkeys), 'orbits in X/X')
    qreps, qstatus = orbit_closure(KQ, [(0, eq), (1, h)], T=6)
    print("<Delta'> = <e, h_a> computed directly:", qstatus, len(qreps), 'orbits;',
          'same set as the images:', set(qreps) == set(qkeys))
    print("pumps in <Delta'>:", analyse(KQ, [(0, eq), (1, h)], T=6)['kinds'])
    for key, (tbl, k, L) in sorted(qreps.items(), key=lambda kv: (kv[1][2], kv[1][1])):
        print('   supp', k, 'len', L, {x: y for x, y in tbl.items()})
    # the generators' quotients
    t0, _ = identity(K)
    for name, rule, k in [('e_bc', e, 2), ('p_a', p, 1), ("p'_a", pp, 1), ('r_ab', r, 2)]:
        tbl = compose_gen(K, t0, 0, rule, tuple(range(k)), k)
        qt = quotient_table(tbl, k)
        s_ = least_support(KQ, qt, k)
        print(name, '/X has support', s_, ':', {x: y for x, y in qt.items() if x != y})
    t1, _ = identity(KQ)
    dt = compose_gen(KQ, t1, 0, dele, (0,), 1)
    print("del_a on X/X: pumps", pumps(KQ, dt, 1), " (S_empty, leak, trap)")
    # Morley's of the images in X/X of e and h_a
    print("<Delta'> with del_a added:", analyse(KQ, [(0, eq), (1, h), (1, dele)], T=6)['status'])
