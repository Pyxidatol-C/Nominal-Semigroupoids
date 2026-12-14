# Multi-object categories with one orbit of objects X_c (c an atom), encoded as a monoid on the disjoint
# union of all X_c plus a sink Z:  a morphism X_c -> X_d is extended by "everything else -> Z".
# Pumps of the category (S containing supp(X_c)={c}) correspond exactly to pumps of the monoid.
import sys, random, collections, time, itertools
from symb import *

def analyse_lv(kinds, gens, T=6, maxreps=3000, stop_at_pump=True):
    t0, k0 = identity(kinds); key0 = table_key(t0)
    reps = {key0: (t0, 0, 0)}; frontier = [key0]; L = 0
    found = set(); minlen = None; maxsupp = 0
    while frontier:
        L += 1; nxt = []
        for key in frontier:
            tbl, k, _ = reps[key]
            for (p, rule) in gens:
                for params, nn in param_instances(k, p):
                    k2 = k + nn
                    h = compose_gen(kinds, tbl, k, rule, params, k2)
                    s = least_support(kinds, h, k2)
                    if len(s) > T:
                        return dict(status='support>T', norbits=len(reps), maxsupp=len(s), kinds=found, minlen=minlen)
                    lab = {a: i for i, a in enumerate(s)}
                    h2 = relabel_table(kinds, h, k2, lab, len(s))
                    hc, hk = canonical(kinds, h2, len(s))
                    if hk not in reps:
                        reps[hk] = (hc, len(s), L); nxt.append(hk); maxsupp = max(maxsupp, len(s))
                        ps = pumps(kinds, hc, len(s))
                        if ps:
                            found |= ps
                            if minlen is None: minlen = L
                        if len(reps) > maxreps:
                            return dict(status='cap', norbits=len(reps), maxsupp=maxsupp, kinds=found, minlen=minlen)
        if found and stop_at_pump:
            return dict(status='stopped at pump', norbits=len(reps), maxsupp=maxsupp, kinds=found, minlen=minlen)
        frontier = nxt
    return dict(status='finite', norbits=len(reps), maxsupp=maxsupp, kinds=found, minlen=minlen)

# ---------- rank 1: X_c = {c} x (A + {k})
K1 = {'D': 1, 'P': 2, 'K': 1, 'Z': 0}
def rule1(spec):
    def rule(params, x):
        c, d = params; kind, at = x
        if kind == 'Z' or at[0] != c: return ('Z', ())
        if kind == 'D': t = 'c'; v = c
        elif kind == 'K': t = 'k'; v = None
        else:
            v = at[1]; t = 'd' if v == d else 'x'
        w = spec[t]
        if w == 'x': return ('P', (d, v))
        if w == 'c': return ('P', (d, c))
        if w == 'd': return ('D', (d,))
        return ('K', (d,))
    return rule
def specs1():
    out = []
    for gx in ('x', 'c', 'd', 'k'):
        for gc in ('c', 'd', 'k'):
            for gd in ('c', 'd', 'k'):
                for gk in ('k', 'c', 'd'):
                    out.append({'x': gx, 'c': gc, 'd': gd, 'k': gk})
    return out

# ---------- rank 2: X_c = {c} x (A^(2) + A + {k})
K2 = {'T': 3, 'Pc1': 2, 'Pc2': 2, 'S': 2, 'Sc': 1, 'K': 1, 'Z': 0}
def dec(x):
    kind, at = x
    if kind == 'T': return at[0], ('p', at[1], at[2])
    if kind == 'Pc1': return at[0], ('p', at[0], at[1])
    if kind == 'Pc2': return at[0], ('p', at[1], at[0])
    if kind == 'S': return at[0], ('s', at[1])
    if kind == 'Sc': return at[0], ('s', at[0])
    return at[0], ('k',)
def enc(o, content):
    if content[0] == 'k': return ('K', (o,))
    if content[0] == 's':
        return ('Sc', (o,)) if content[1] == o else ('S', (o, content[1]))
    _, u, v = content
    assert u != v
    if u == o: return ('Pc1', (o, v))
    if v == o: return ('Pc2', (o, u))
    return ('T', (o, u, v))
FREE = ['cb', 'ac', 'db', 'ad', 'a']; CLOSED = ['cd', 'dc', 'sc', 'sd', 'k']
FOPT = ['tc', 'ct', 'td', 'dt', 't', 'cd', 'dc', 'c', 'd', 'k']; COPT = ['cd', 'dc', 'c', 'd', 'k']
CANON = {'cb': 'ct', 'ac': 'tc', 'db': 'dt', 'ad': 'td', 'a': 't', 'cd': 'cd', 'dc': 'dc', 'sc': 'c', 'sd': 'd', 'k': 'k'}
def rule2(spec):
    def rule(params, x):
        c, d = params
        if x[0] == 'Z': return x
        o, ct = dec(x)
        if o != c: return ('Z', ())
        t = None; typ = None
        if ct[0] == 'p':
            u, v = ct[1], ct[2]
            if u not in (c, d) and v not in (c, d): return enc(d, ct)      # generic triviality
            if u == c and v == d: typ = 'cd'
            elif u == d and v == c: typ = 'dc'
            elif u == c: typ, t = 'cb', v
            elif v == c: typ, t = 'ac', u
            elif u == d: typ, t = 'db', v
            else: typ, t = 'ad', u
        elif ct[0] == 's':
            u = ct[1]
            if u == c: typ = 'sc'
            elif u == d: typ = 'sd'
            else: typ, t = 'a', u
        else: typ = 'k'
        w = spec[typ]
        out = {'tc': ('p', t, c), 'ct': ('p', c, t), 'td': ('p', t, d), 'dt': ('p', d, t), 't': ('s', t),
               'cd': ('p', c, d), 'dc': ('p', d, c), 'c': ('s', c), 'd': ('s', d), 'k': ('k',)}[w]
        return enc(d, out)
    return rule
def random_spec2(rng, p):
    s = {}
    for t in FREE: s[t] = CANON[t] if rng.random() < p else rng.choice(FOPT)
    for t in CLOSED: s[t] = CANON[t] if rng.random() < p else rng.choice(COPT)
    return s

def study(kinds, specs, mkrule, label, T=5, maxreps=1500, show=12):
    stats = collections.Counter(); bad = []; und = []; fin = []; t0 = time.time()
    for spec in specs:
        r = analyse_lv(kinds, [(2, mkrule(spec))], T=T, maxreps=maxreps)
        pump = bool(r['kinds'])
        if r['status'] == 'finite':
            stats[('orbit-finite (closure complete)', 'pump' if pump else 'no pump')] += 1
            if pump: bad.append((spec, r))
            else: fin.append((spec, r['norbits'], r['maxsupp']))
        elif pump:
            stats[('pump found', 'min word length %d' % r['minlen'])] += 1
            ks = r['kinds']
            stats[('pump kinds at that length', 'S=supp(X) works' if any(k[0] for k in ks) else 'needs larger S', 'trap exists' if any(k[2] for k in ks) else 'no trap', 'loss exists' if any(k[1] for k in ks) else 'no loss')] += 1
        else:
            stats[('UNDECIDED', r['status'])] += 1; und.append((spec, r['status'], r['norbits'], r['maxsupp']))
    print(f"{label}: {len(specs)} systems, {time.time()-t0:.0f}s")
    for k, v in sorted(stats.items(), key=str): print("  ", k, v)
    print("   CONTRADICTIONS with Claim 4:", len(bad))
    print("   undecided:", len(und))
    for u in und[:show]: print("     ", u)
    print("   orbit-finite pumpless systems (spec, #orbits incl. zero and id, max support):", len(fin))
    for f in fin[:show]: print("     ", f)
    sys.stdout.flush()
    return fin, und

if __name__ == '__main__':
    if sys.argv[1] == '1':
        study(K1, specs1(), rule1, "named rank-1 family", show=40)
    else:
        n, seed, p = int(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4])
        rng = random.Random(seed)
        specs = [random_spec2(rng, p) for _ in range(n)]
        study(K2, specs, rule2, f"named rank-2 family (n={n}, seed={seed}, p={p})", T=5, maxreps=400, show=30)
