import sys, itertools, collections, random, time
from symb import *

# ----- rank-1 family: X = A x L + C, generator f_c
def rank1_family(nl, nc):
    kinds = {('L', l): 1 for l in range(nl)}
    kinds.update({('C', j): 0 for j in range(nc)})
    gopts = [('same', l) for l in range(nl)] + [('par', l) for l in range(nl)] + [('const', j) for j in range(nc)]
    sopts = [('par', l) for l in range(nl)] + [('const', j) for j in range(nc)]
    copts = [('const', j) for j in range(nc)] + [('par', l) for l in range(nl)]
    def mk(spec):
        g, s, cst = spec
        def rule(params, x):
            c, = params; kind, at = x
            if kind[0] == 'L':
                a = at[0]
                if a != c:
                    k, v = g[kind[1]]
                    return (('L', v), (a,)) if k == 'same' else ((('L', v), (c,)) if k == 'par' else (('C', v), ()))
                k, v = s[kind[1]]
                return (('L', v), (c,)) if k == 'par' else (('C', v), ())
            k, v = cst[kind[1]]
            return (('C', v), ()) if k == 'const' else (('L', v), (c,))
        return rule
    specs = [(g, s, c) for g in itertools.product(gopts, repeat=nl) for s in itertools.product(sopts, repeat=nl) for c in itertools.product(copts, repeat=nc)]
    return kinds, specs, mk

# ----- rank-2 family: X = A^(2) + A + {k}
OPT = dict(pg=['id', 'swap', 'ac', 'cb', 'sa', 'sb', 'sc', 'k'], pc=['id', 'swap', 'sb', 'sc', 'k'],
           pd=['id', 'swap', 'sa', 'sc', 'k'], sg=['id', 'c', 'ac', 'ca', 'k'], sc=['id', 'k'], kk=['id', 'sc'])
def rank2_family():
    kinds = {'P': 2, 'S': 1, 'K': 0}
    def mk(spec):
        pg, pc, pd, sg, sc, kk = spec
        def rule(params, x):
            c, = params; kind, at = x
            if kind == 'P':
                a, b = at
                if a != c and b != c:
                    return {'id': x, 'swap': ('P', (b, a)), 'ac': ('P', (a, c)), 'cb': ('P', (c, b)), 'sa': ('S', (a,)), 'sb': ('S', (b,)), 'sc': ('S', (c,)), 'k': ('K', ())}[pg]
                if a == c:
                    return {'id': x, 'swap': ('P', (b, c)), 'sb': ('S', (b,)), 'sc': ('S', (c,)), 'k': ('K', ())}[pc]
                return {'id': x, 'swap': ('P', (c, a)), 'sa': ('S', (a,)), 'sc': ('S', (c,)), 'k': ('K', ())}[pd]
            if kind == 'S':
                a = at[0]
                if a != c:
                    return {'id': x, 'c': ('S', (c,)), 'ac': ('P', (a, c)), 'ca': ('P', (c, a)), 'k': ('K', ())}[sg]
                return {'id': x, 'k': ('K', ())}[sc]
            return {'id': x, 'sc': ('S', (c,))}[kk]
        return rule
    specs = list(itertools.product(OPT['pg'], OPT['pc'], OPT['pd'], OPT['sg'], OPT['sc'], OPT['kk']))
    return kinds, specs, mk

def study(kinds, specs, mk, T=5, maxreps=1500, label=''):
    stats = collections.Counter(); undecided = []; bad = []; orbhist = collections.Counter()
    t0 = time.time()
    for spec in specs:
        r = analyse(kinds, [(1, mk(spec))], T=T, maxreps=maxreps)
        pump = bool(r['kinds'])
        if r['status'] == 'finite':
            stats[('orbit-finite (closure complete)', 'pump' if pump else 'no pump')] += 1
            orbhist[r['maxsupp']] += 1
            if pump: bad.append((spec, r))
        elif pump:
            stats[('closure not complete', 'pump')] += 1
        else:
            stats[('closure not complete', 'no pump found: UNDECIDED')] += 1
            undecided.append((spec, r['status'], r['norbits'], r['maxsupp']))
        if pump:
            ks = r['kinds']
            stats[('pump kinds', 'S=supp(X) works' if any(k[0] for k in ks) else 'needs larger S', 'trap exists' if any(k[2] for k in ks) else 'no trap', 'loss exists' if any(k[1] for k in ks) else 'no loss')] += 1
            stats[('min pump word length', r['minlen'])] += 1
    print(f"{label}: {len(specs)} systems, T={T}, maxreps={maxreps}, {time.time()-t0:.0f}s")
    for k, v in sorted(stats.items(), key=str): print("  ", k, v)
    print("   max support among orbit-finite systems:", dict(sorted(orbhist.items())))
    print("   CONTRADICTIONS with Claim 4 (finite but pump):", len(bad))
    for b in bad[:5]: print("     ", b)
    print("   undecided:", len(undecided))
    for u in undecided[:60]: print("     ", u)
    return undecided

if __name__ == '__main__':
    which = sys.argv[1]
    if which == 'r1':
        nl, nc = int(sys.argv[2]), int(sys.argv[3])
        kinds, specs, mk = rank1_family(nl, nc)
        if len(sys.argv) > 4: random.seed(5); specs = random.sample(specs, int(sys.argv[4]))
        study(kinds, specs, mk, label=f"rank-1 family nl={nl} nc={nc}")
    else:
        kinds, specs, mk = rank2_family()
        if which == 'r2gt': specs = [s for s in specs if s[0] == 'id']
        elif which != 'r2all': random.seed(int(sys.argv[2])); specs = random.sample(specs, int(which))
        study(kinds, specs, mk, label="rank-2 family " + which)
