from symb import *
from named import analyse_lv
# ---- E6 via sink encoding: X = A^2 (kinds XD,XP), Y_c = {c} x A (kinds YD,YP), sink Z
K = {'XD': 1, 'XP': 2, 'YD': 1, 'YP': 2, 'Z': 0}
def Xel(a, b): return ('XD', (a,)) if a == b else ('XP', (a, b))
def Yel(c, a): return ('YD', (c,)) if a == c else ('YP', (c, a))
def p(params, x):
    c, = params
    if x[0] == 'XD': return Yel(c, x[1][0])
    if x[0] == 'XP': return Yel(c, x[1][0])
    return ('Z', ())
def q(params, x):
    c, = params
    if x[0] == 'YD' and x[1][0] == c: return Xel(c, c)
    if x[0] == 'YP' and x[1][0] == c: return Xel(x[1][1], c)
    return ('Z', ())
def w(params, x):
    if x[0] == 'XD': return x
    if x[0] == 'XP': return ('XP', (x[1][1], x[1][0]))
    return ('Z', ())
print("E6 without swap:", analyse_lv(K, [(1, p), (1, q)], T=6, maxreps=5000, stop_at_pump=False))
print("E6 with swap:   ", analyse_lv(K, [(1, p), (1, q), (0, w)], T=6, maxreps=5000, stop_at_pump=False))

# ---- E8: X = A^2, f_{c,d}: generic swap, (c,d)->(d,d), rest fixed
K8 = {'D': 1, 'P': 2}
def f8(params, x):
    c, d = params
    if x[0] == 'D':
        return x
    a, b = x[1]
    if a not in (c, d) and b not in (c, d): return ('P', (b, a))
    if (a, b) == (c, d): return ('D', (d,))
    return x
t0, k0 = identity(K8)
g1 = compose_gen(K8, t0, 0, f8, (0, 1), 2)
print("E8 f_{c,d}: pump kinds (S empty?, loss, trap):", pumps(K8, g1, 2))
g2 = compose_gen(K8, g1, 2, f8, (0, 1), 2)
print("E8 f_{c,d}^2: support", least_support(K8, g2, 2), "pump kinds:", pumps(K8, g2, 2))
print("E8 closure:", analyse_lv(K8, [(2, f8)], T=4, maxreps=3000, stop_at_pump=False))
