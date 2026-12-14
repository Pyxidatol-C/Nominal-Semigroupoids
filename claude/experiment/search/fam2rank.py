# Rank-2 family: X = A^(2) + A + {k};  generators f_c given by a rule table.
import itertools, sys, collections, random

class SysG:
    def __init__(self, N, maxdim, E):
        self.N = N; self.maxdim = maxdim; self.E = E
        self.I = {x: i for i, x in enumerate(E)}; self.n = len(E)
        self.at = [frozenset(x[1]) for x in E]
        z = N - 1
        self.P = []
        for a in range(N):
            p = []
            for x in E:
                y = (x[0], tuple(z if b == a else (a if b == z else b) for b in x[1]))
                p.append(self.I[y])
            self.P.append(tuple(p))
        self.ident = tuple(range(self.n))
    def supp(self, f, M):
        s = []
        for a in range(M):
            P = self.P[a]
            for i in range(self.n):
                if P[f[P[i]]] != f[i]:
                    s.append(a); break
        return s
    def relab(self, i, S, pool):
        x = self.E[i]; p = {}; k = 0
        for b in x[1]:
            if b not in S and b not in p:
                p[b] = pool[k]; k += 1
        if not p: return i
        return self.I[(x[0], tuple(p.get(b, b) for b in x[1]))]
    def pumps(self, f, M, want_all=True):
        res = set(); N1 = M + self.maxdim; pool = list(range(N1, self.N))
        for i in range(self.n):
            j = f[i]
            if j == i: continue
            ax = self.at[i]
            if ax and max(ax) >= N1: continue
            ay = self.at[j]
            U = sorted(ax | ay)
            for r in range(len(U) + 1):
                for S in itertools.combinations(U, r):
                    S = frozenset(S)
                    x1 = self.relab(i, S, pool)
                    if f[x1] != x1: continue
                    loss = not ((ax - S) <= ay)
                    y1 = self.relab(j, S, pool)
                    trap = (f[y1] == y1)
                    if loss or trap:
                        res.add((len(S) == 0, loss, trap))
        return res

def elems(N):
    return [('P', (a, b)) for a in range(N) for b in range(N) if a != b] + [('S', (a,)) for a in range(N)] + [('K', ())]

OPT = dict(
    pg=['id', 'swap', 'ac', 'cb', 'sa', 'sb', 'sc', 'k'],
    pc=['id', 'swap', 'sb', 'sc', 'k'],      # (c,b)
    pd=['id', 'swap', 'sa', 'sc', 'k'],      # (a,c)
    sg=['id', 'c', 'ac', 'ca', 'k'],
    sc=['id', 'k'],
    kk=['id', 'sc'])

def gen(S, spec, c):
    pg, pc, pd, sg, sc, kk = spec
    out = []
    for x in S.E:
        kind, at = x
        if kind == 'P':
            a, b = at
            if a != c and b != c:
                y = {'id': x, 'swap': ('P', (b, a)), 'ac': ('P', (a, c)), 'cb': ('P', (c, b)), 'sa': ('S', (a,)), 'sb': ('S', (b,)), 'sc': ('S', (c,)), 'k': ('K', ())}[pg]
            elif a == c:
                y = {'id': x, 'swap': ('P', (b, c)), 'sb': ('S', (b,)), 'sc': ('S', (c,)), 'k': ('K', ())}[pc]
            else:
                y = {'id': x, 'swap': ('P', (c, a)), 'sa': ('S', (a,)), 'sc': ('S', (c,)), 'k': ('K', ())}[pd]
        elif kind == 'S':
            a = at[0]
            if a != c:
                y = {'id': x, 'c': ('S', (c,)), 'ac': ('P', (a, c)), 'ca': ('P', (c, a)), 'k': ('K', ())}[sg]
            else:
                y = {'id': x, 'k': ('K', ())}[sc]
        else:
            y = {'id': x, 'sc': ('S', (c,))}[kk]
        out.append(S.I[y])
    return tuple(out)

def analyse(spec, M, cap=3000, genfn=gen, elemfn=elems, maxdim=2):
    N = M + 2 * maxdim + 1
    S = SysG(N, maxdim, elemfn(N))
    gens = [genfn(S, spec, c) for c in range(M)]
    seen = {S.ident: 0}; frontier = [S.ident]; L = 0; complete = True
    while frontier:
        L += 1; nxt = []
        for f in frontier:
            for g in gens:
                h = tuple(g[y] for y in f)
                if h not in seen:
                    seen[h] = L; nxt.append(h)
        frontier = nxt
        if len(seen) > cap: complete = False; break
    maxs = 0; kinds = set(); minlen = None
    for f, Lf in sorted(seen.items(), key=lambda kv: kv[1]):
        maxs = max(maxs, len(S.supp(f, M)))
        if (True, False, True) in kinds or (True, True, True) in kinds:
            continue   # already have an S=empty trap pump; skip further pump searches
        ps = S.pumps(f, M)
        if ps:
            kinds |= ps
            if minlen is None: minlen = Lf
    return dict(size=len(seen), complete=complete, maxsupp=maxs, kinds=kinds, minlen=minlen)

def study(specs, Ms=(3, 4), Mextra=5, verbose_limit=10, **kw):
    stats = collections.Counter(); bad = []; hist = collections.Counter()
    for spec in specs:
        res = {M: analyse(spec, M, **kw) for M in Ms}
        a, b = Ms
        kinds = res[a]['kinds'] | res[b]['kinds']
        grow = res[a]['maxsupp'] == a and res[b]['maxsupp'] == b
        bounded = res[a]['complete'] and res[b]['complete'] and res[a]['maxsupp'] == res[b]['maxsupp'] < a
        if not grow and not bounded and Mextra:
            r = analyse(spec, Mextra, cap=60000, **kw); res[Mextra] = r; kinds |= r['kinds']
            if r['maxsupp'] == Mextra: grow = True
            elif r['complete'] and r['maxsupp'] == res[b]['maxsupp'] < Mextra: bounded = True
        pump = bool(kinds)
        cls = 'grow' if grow else ('bounded' if bounded else 'ambiguous')
        stats[(cls, 'pump' if pump else 'nopump')] += 1
        if cls == 'bounded': hist[max(r['maxsupp'] for r in res.values())] += 1
        if pump:
            s0 = any(k[0] for k in kinds); tr = any(k[2] for k in kinds); lo = any(k[1] for k in kinds)
            stats[('pumpkinds', 'S0' if s0 else 'needsS', 'trap' if tr else 'notrap', 'loss' if lo else 'noloss')] += 1
            stats[('min pump word length', min(r['minlen'] for r in res.values() if r['minlen'] is not None))] += 1
        if (cls, pump) not in (('grow', True), ('bounded', False)):
            bad.append((spec, {M: (r['size'], r['complete'], r['maxsupp'], r['minlen']) for M, r in res.items()}))
    print("systems:", len(specs))
    for k, v in sorted(stats.items(), key=str): print("  ", k, v)
    print("   max support among bounded systems:", dict(sorted(hist.items())))
    print("   INCONSISTENT or undecided:", len(bad))
    for x in bad[:verbose_limit]: print("     ", x)
    return bad

if __name__ == '__main__':
    mode = sys.argv[1]
    allspecs = list(itertools.product(OPT['pg'], OPT['pc'], OPT['pd'], OPT['sg'], OPT['sc'], OPT['kk']))
    if mode == 'gt':      # generically trivial: generic pairs fixed
        specs = [s for s in allspecs if s[0] == 'id']
    elif mode == 'all':
        specs = allspecs
    else:
        random.seed(int(sys.argv[2])); specs = random.sample(allspecs, int(mode))
    study(specs)
