from symb import *
# sanity: reproduce earlier examples
K1 = {'L0': 1, 'L1': 1}
def E1(params, x):
    c, = params; kind, (a,) = x
    if kind == 'L1': return ('L0', (a,))
    return ('L1', (a,)) if a == c else x
def E3(params, x):
    c, = params
    return ('L1', x[1]) if x == ('L0', (c,)) else x
print("E1", analyse(K1, [(1, E1)]))
print("E3", analyse(K1, [(1, E3)], T=4))
K2 = {'a': 1, 'p': 0, 'q': 0}
def E2(params, x):
    c, = params
    if x == ('a', (c,)): return ('p', ())
    if x[0] == 'p': return ('q', ())
    if x[0] == 'q': return ('p', ())
    return x
print("E2", analyse(K2, [(1, E2)], T=4))
K5 = {'P': 2, 'S': 1}
def E5(params, x):
    c, = params
    if x[0] == 'S' and x[1][0] != c: return ('P', (x[1][0], c))
    return x
print("E5", analyse(K5, [(1, E5)]))
def E7(params, x):
    c, d = params
    return ('P', (c, d)) if x == ('S', (c,)) else x
print("E7", analyse(K5, [(2, E7)], T=4))
# the flagged system: (a,b)->[b]; (c,b)->(c,b); (a,c)->[c]; [a]->(a,c); [c]->[c]; k->[c]
K6 = {'P': 2, 'S': 1, 'K': 0}
def Fl(params, x):
    c, = params; kind, at = x
    if kind == 'P':
        a, b = at
        if a != c and b != c: return ('S', (b,))
        if a == c: return x
        return ('S', (c,))
    if kind == 'S':
        return x if at[0] == c else ('P', (at[0], c))
    return ('S', (c,))
print("flagged", analyse(K6, [(1, Fl)], T=8, maxreps=20000))
