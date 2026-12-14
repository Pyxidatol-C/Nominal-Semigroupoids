# Side experiment: when <Sigma> has a pump, does it also have (i) a trap pump, (ii) a pump with S = supp(X)?
import sys, random, collections, itertools, time
import symb
from symb import *
from named import *

def pumps_named(kinds, tbl, k):
    res = set(); F0 = 10**6
    for x, y in tbl.items():
        if y == x or x[0] == 'Z': continue
        o = x[1][0]
        U = sorted(set(a for a in x[1] + y[1] if a >= 0))
        for r in range(len(U) + 1):
            for S in itertools.combinations(U, r):
                x1 = (x[0], tuple(a if a in S else F0 + i for i, a in enumerate(x[1])))
                if apply(tbl, k, x1) != x1: continue
                loss = any((a not in S) and (a not in y[1]) for a in x[1])
                y1 = (y[0], tuple(a if a in S else F0 + i for i, a in enumerate(y[1])))
                trap = (apply(tbl, k, y1) == y1)
                if loss or trap: res.add((S == (o,), loss, trap))
    return res

def deep(kinds, gens, T=5, maxreps=1200):
    orig = symb.pumps
    import named
    named.pumps = pumps_named
    try:
        r = analyse_lv(kinds, gens, T=T, maxreps=maxreps, stop_at_pump=False)
    finally:
        named.pumps = orig
    return r

def summarize(label, results):
    c = collections.Counter()
    for r in results:
        ks = r['kinds']
        if not ks: c['no pump found'] += 1; continue
        c['pump'] += 1
        c['  trap pump exists' if any(k[2] for k in ks) else '  NO trap pump found'] += 1
        c['  pump with S = supp(X_c) exists' if any(k[0] for k in ks) else '  NO pump with S = supp(X_c) found'] += 1
        c['  trap pump with S = supp(X_c) exists' if any(k[0] and k[2] for k in ks) else '  NO trap pump with S = supp(X_c) found'] += 1
    print(label); [print("   ", k, v) for k, v in sorted(c.items())]

if __name__ == '__main__':
    t0 = time.time()
    res1 = [deep(K1, [(2, rule1(s))]) for s in specs1()]
    summarize("named rank-1 family (108 systems), closure explored up to support 5:", res1)
    rng = random.Random(77); seen = {}
    while len(seen) < int(sys.argv[1]):
        s = random_spec2(rng, 0.6); seen[tuple(sorted(s.items()))] = s
    res2 = []
    for s in seen.values():
        res2.append(deep(K2, [(2, rule2(s))], T=5, maxreps=250))
    summarize(f"named rank-2 family ({len(seen)} random systems), closure explored up to support 5 / 250 orbits:", res2)
    bad = [(s, r['status'], r['norbits'], sorted(r['kinds'])) for s, r in zip(seen.values(), res2) if r['kinds'] and not any(k[2] for k in r['kinds'])]
    for b in bad[:5]: print("   no-trap example:", b)
    bad = [(s, r['status'], r['norbits'], sorted(r['kinds'])) for s, r in zip(seen.values(), res2) if r['kinds'] and not any(k[0] for k in r['kinds'])]
    for b in bad[:5]: print("   needs-larger-S example:", b)
    print(f"{time.time()-t0:.0f}s")
