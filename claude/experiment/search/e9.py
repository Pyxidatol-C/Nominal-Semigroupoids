from symb import *
kinds = {'P': 2, 'D': 1}
def mkpt(u, v): return ('D', (u,)) if u == v else ('P', (u, v))
def rule(params, x):
    c, d = params
    kind, at = x
    a, b = (at[0], at[1]) if kind == 'P' else (at[0], at[0])
    if a == c: return mkpt(c, c) if b == d else mkpt(c, b)
    return mkpt(c, b)
for T in (4, 6):
    r = analyse(kinds, [(2, rule)], T=T, maxreps=20000)
    print('E9', T, r['status'], r['norbits'], r['maxsupp'], sorted(r['kinds']), r.get('minlen'))
# variant: one object, same but generic pairs fixed (for contrast)
