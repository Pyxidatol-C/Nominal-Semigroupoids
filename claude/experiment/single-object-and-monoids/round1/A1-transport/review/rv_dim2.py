# Counterexample to the "<=" of the criterion, inside the S4 setting, dimension 2:
# objects Y_ab = A^(2) + N_ab (N_ab = {(a,b)} x (A minus {a,b})), s_ab : Y_ab -> Y_ba identity on A^(2),
# (a,b,x) -> (b,a,x).  Base X = Y_01, C = {0,1}; b_{Y_cd} = id on A^(2), (0,1,x) -> (c,d,x^tau) on N,
# tau = (0 c)(1 d) (the tau-choice), and b_{Y_dc} = b_{Y_cd}^{(c d)}.
import itertools
from rv_core import *
n = 7; P = list(range(n)); C = {0, 1}; c, d = 2, 3
pairs = [('p',) + t for t in itertools.permutations(P, 2)]
def Y(a, b_): return pairs + [('n', a, b_, x) for x in P if x not in (a, b_)]
def s(a, b_):
    t = {p: p for p in pairs}
    t.update({('n', a, b_, x): ('n', b_, a, x) for x in P if x not in (a, b_)})
    return t
X = Y(0, 1)
tau = {0: c, c: 0, 1: d, d: 1}
bY = {p: p for p in pairs}
bY.update({('n', 0, 1, x): ('n', c, d, ap(x, tau)) for x in P if x not in (0, 1)})
assert sorted(map(str, bY.values())) == sorted(map(str, Y(c, d)))
bY2 = apmap(bY, tr(c, d))
assert set(bY2) == set(X) and sorted(map(str, bY2.values())) == sorted(map(str, Y(d, c)))
phi = comp(comp(bY, s(c, d)), inv(bY2))
gen0 = [p for p in pairs if not (set(p[1:]) & C)]          # Gen_empty X = pairs avoiding supp X
print('Phi(s_cd) fixes Gen_empty X pointwise:', all(phi[p] == p for p in gen0))
print('Phi(s_cd) moves:', {x: phi[x] for x in X if phi[x] != x})
print('anchored kinds at ((0,1,c), C):', sorted(trap_leak_with(phi, ('n', 0, 1, c), C, P)))
