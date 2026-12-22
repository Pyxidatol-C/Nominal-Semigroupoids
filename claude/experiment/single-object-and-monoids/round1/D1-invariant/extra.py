# (a) dimension 1: on X/X = A + {T} + {B}, a map has no trap or leak iff it fixes every atom or no atom
#     outside its support (exhaustive over all maps with support in {0,1}).
# (b) the stack variant: X = A^(<=2) with T = the empty word, push_a and s.
import itertools
from symb import *
from ex import K, s
from quot import KQ, quotient_table, canon_key

def elems(atoms):
    return [('T', ()), ('B', ())] + [('A', (a,)) for a in atoms]
pats = patterns(KQ, 2)
cnt = {}
for combo in itertools.product(*[elems([0, 1] + [a for a in x[1] if a < 0]) for x in pats]):
    t = dict(zip(pats, combo))
    m0 = all(y == x for x, y in t.items() if x[0] == 'A') or t[('A', (-1,))] != ('A', (-1,))
    tlf = not pumps(KQ, t, 2)
    cnt[(m0, tlf)] = cnt.get((m0, tlf), 0) + 1
print('(a) maps on A+{T,B} with support in {0,1}, (in M0^(1), trap/leak-free):', cnt)

def push(params, x):                     # push_a : T -> a, c -> (a,c) for c != a; a and pairs fixed
    a, = params
    if x[0] == 'T': return ('A', (a,))
    if x[0] == 'A' and x[1][0] != a: return ('P', (a, x[1][0]))
    return x
res = analyse(K, [(0, s), (1, push)], T=7)
print('(b) <s, push_a>:', res)
reps, st = orbit_closure(K, [(1, push), (1, lambda pr, x: s((), push(pr, s((), x))))], T=7)
q = set()
for key, (tbl, k, L) in reps.items():
    (qc, qk), ks = canon_key(KQ, quotient_table(tbl, k), k); q.add(qk)
print('    blocks <push_a, s push_a s>:', st, len(reps), "orbits; their quotient <Delta'>:", len(q), 'orbits')
