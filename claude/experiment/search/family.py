# Exhaustive test of "pump in <Sigma>  <=>  supports unbounded" on a small family:
# one equivariant object X = A x L + C, one orbit of generators f_c (one atom parameter).
import itertools, sys, collections, random

class Sys1:
    def __init__(self, nl, nc, N):
        self.nl, self.nc, self.N = nl, nc, N
        self.E = [('g', a, l) for a in range(N) for l in range(nl)] + [('k', j) for j in range(nc)]
        self.I = {x: i for i, x in enumerate(self.E)}
        self.n = len(self.E)
        self.atom = [x[1] if x[0] == 'g' else None for x in self.E]
        z = N - 1; r = N - 2
        self.P = []
        for a in range(N):
            p = []
            for x in self.E:
                if x[0] == 'g':
                    b = x[1]; b2 = z if b == a else (a if b == z else b)
                    p.append(self.I[('g', b2, x[2])])
                else: p.append(self.I[x])
            self.P.append(tuple(p))
        self.R = [self.I[('g', r, x[2])] if x[0] == 'g' else i for i, x in enumerate(self.E)]
        self.ident = tuple(range(self.n))
    def gen(self, spec, c):
        grule, srule, crule = spec
        out = []
        for x in self.E:
            if x[0] == 'g':
                a, l = x[1], x[2]
                if a != c:
                    k, v = grule[l]
                    y = ('g', a, v) if k == 'same' else (('g', c, v) if k == 'par' else ('k', v))
                else:
                    k, v = srule[l]
                    y = ('g', c, v) if k == 'par' else ('k', v)
            else:
                k, v = crule[x[1]]
                y = ('k', v) if k == 'const' else ('g', c, v)
            out.append(self.I[y])
        return tuple(out)
    def supp(self, f, M):
        s = []
        for a in range(M):
            P = self.P[a]
            for i in range(self.n):
                if P[f[P[i]]] != f[i]:
                    s.append(a); break
        return s
    def pumps(self, f, M):
        """set of (Stype, loss, trap); Stype = (atom(x) in S, atom(xf) in S)"""
        res = set(); at = self.atom; R = self.R
        for i in range(self.n):
            j = f[i]
            if j == i: continue
            ax = at[i]
            if ax is not None and ax > M: continue
            ay = at[j]
            for inx in ((False, True) if ax is not None else (False,)):
                for iny in ((False, True) if (ay is not None and ay != ax) else (False,)):
                    if ay is not None and ay == ax: iny_eff = inx
                    else: iny_eff = iny
                    x1 = i if (ax is None or inx) else R[i]
                    if f[x1] != x1: continue
                    loss = (ax is not None) and (not inx) and (ay != ax)
                    y1 = j if (ay is None or iny_eff) else R[j]
                    trap = (f[y1] == y1)
                    if loss or trap:
                        res.add(((inx, iny_eff), loss, trap))
        return res

def analyse(nl, nc, spec, Ms=(4, 5), cap=6000):
    out = {}
    for M in Ms:
        N = M + 3
        S = Sys1(nl, nc, N)
        gens = [S.gen(spec, c) for c in range(M)]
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
        for f, Lf in seen.items():
            s = S.supp(f, M); maxs = max(maxs, len(s))
            ps = S.pumps(f, M)
            if ps:
                kinds |= ps
                if minlen is None or Lf < minlen: minlen = Lf
        out[M] = dict(size=len(seen), complete=complete, maxsupp=maxs, kinds=kinds, minlen=minlen)
    return out

def all_specs(nl, nc):
    gopts = [('same', l) for l in range(nl)] + [('par', l) for l in range(nl)] + [('const', j) for j in range(nc)]
    sopts = [('par', l) for l in range(nl)] + [('const', j) for j in range(nc)]
    copts = [('const', j) for j in range(nc)] + [('par', l) for l in range(nl)]
    for g in itertools.product(gopts, repeat=nl):
        for s in itertools.product(sopts, repeat=nl):
            for c in itertools.product(copts, repeat=nc):
                yield (g, s, c)

def classify(res, Ms):
    a, b = Ms
    ra, rb = res[a], res[b]
    grow = (ra['maxsupp'] == a and rb['maxsupp'] == b)
    bounded = (ra['complete'] and rb['complete'] and ra['maxsupp'] == rb['maxsupp'] and rb['maxsupp'] < a)
    return grow, bounded

if __name__ == '__main__':
    nl, nc = int(sys.argv[1]), int(sys.argv[2])
    sample = int(sys.argv[3]) if len(sys.argv) > 3 else None
    Ms = (4, 5)
    specs = list(all_specs(nl, nc))
    if sample: random.seed(1); specs = random.sample(specs, sample)
    stats = collections.Counter(); anomalies = []
    for spec in specs:
        res = analyse(nl, nc, spec, Ms)
        grow, bounded = classify(res, Ms)
        kinds = res[Ms[1]]['kinds'] | res[Ms[0]]['kinds']
        pump = bool(kinds)
        pumpS0 = any(st == (False, False) for st, l, t in kinds)
        trapP = any(t for st, l, t in kinds); lossP = any(l for st, l, t in kinds)
        key = ('grow' if grow else ('bounded' if bounded else 'ambiguous'), 'pump' if pump else 'nopump')
        stats[key] += 1
        if pump: stats[('pump', 'S0' if pumpS0 else 'needsS', 'trap' if trapP else 'notrap', 'loss' if lossP else 'noloss')] += 1
        if (grow and not pump) or (bounded and pump) or (not grow and not bounded):
            anomalies.append((spec, {M: {k: v for k, v in r.items() if k != 'kinds'} for M, r in res.items()}, sorted(kinds)))
        if pump and (not pumpS0 or not trapP):
            anomalies.append(('INTERESTING', spec, sorted(kinds), res[Ms[1]]['minlen']))
    print("family nl=%d nc=%d: %d systems" % (nl, nc, len(specs)))
    for k, v in sorted(stats.items(), key=str): print("  ", k, v)
    print("anomalies/interesting:", len(anomalies))
    for a in anomalies[:40]: print("  ", a)
