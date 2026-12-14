# Exact symbolic engine: finitely supported endofunctions of an equivariant orbit-finite set X,
# X = disjoint union of "kinds", kind K of arity m = injective m-tuples of atoms tagged K.
# A function with support contained in {0..k-1} is a table: pattern -> image, where a pattern is an
# element whose atoms are support atoms (ints >= 0) or variables (-1, -2, ... in order of first occurrence).
import itertools

def patterns(kinds, k):
    out = []
    for kind, m in kinds.items():
        def rec(pref, nv):
            if len(pref) == m:
                out.append((kind, tuple(pref))); return
            for a in range(k):
                if a not in pref: rec(pref + [a], nv)
            rec(pref + [-(nv + 1)], nv + 1)
        rec([], 0)
    return out

def normalize(y, k):
    fw = {}; back = {}
    for a in y[1]:
        if not (0 <= a < k) and a not in fw:
            v = -(len(fw) + 1); fw[a] = v; back[v] = a
    return (y[0], tuple(fw.get(a, a) for a in y[1])), back

def apply(tbl, k, y):
    pat, back = normalize(y, k)
    img = tbl[pat]
    return (img[0], tuple(back.get(a, a) for a in img[1]))

def identity(kinds):
    return ({p: p for p in patterns(kinds, 0)}, 0)

def least_support(kinds, tbl, k):
    """atoms a<k that really are in the support"""
    supp = []
    FRESH = 10**6
    for a in range(k):
        insupp = False
        for x, y in tbl.items():
            if a in x[1]:
                xv = (x[0], tuple(FRESH if b == a else b for b in x[1]))
                yv = apply(tbl, k, xv)
                if a in yv[1]: insupp = True; break
                yv = (yv[0], tuple(a if b == FRESH else b for b in yv[1]))
                if yv != y: insupp = True; break
            else:
                if a in y[1]: insupp = True; break
        if insupp: supp.append(a)
    return supp

def relabel_table(kinds, tbl, k, lab, k2):
    """lab: dict old support atom -> new atom in range(k2); atoms of range(k) not in lab are outside the support."""
    new = {}
    for x in patterns(kinds, k2):
        inv = {v: a for a, v in lab.items()}
        xo = (x[0], tuple(inv.get(b, b) for b in x[1]))
        yo = apply(tbl, k, xo)
        new[x] = (yo[0], tuple(lab.get(b, b) for b in yo[1]))
    return new

def table_key(tbl):
    return tuple(sorted(tbl.items()))

def canonical(kinds, tbl, k):
    """tbl has exact support range(k). Return (canonical table, key)."""
    if k <= 1: return tbl, table_key(tbl)
    # signatures of support atoms
    def sig(a):
        s = []
        for x, y in tbl.items():
            if all(b == a or b < 0 for b in x[1]):
                xx = (x[0], tuple('a' if b == a else b for b in x[1]))
                yy = (y[0], tuple('a' if b == a else ('*' if b >= 0 else b) for b in y[1]))
                s.append((xx, yy))
        cnt = sum(1 for x, y in tbl.items() for b in y[1] if b == a)
        return repr((sorted(map(repr, s)), cnt))
    sigs = {a: sig(a) for a in range(k)}
    groups = {}
    for a in range(k): groups.setdefault(sigs[a], []).append(a)
    glist = [groups[s] for s in sorted(groups)]
    def is_auto(a, b):
        lab = {c: c for c in range(k)}; lab[a] = b; lab[b] = a
        return relabel_table(kinds, tbl, k, lab, k) == tbl
    orders_per_group = []
    for g in glist:
        if len(g) == 1: orders_per_group.append([tuple(g)]); continue
        if all(is_auto(g[i], g[i + 1]) for i in range(len(g) - 1)):
            orders_per_group.append([tuple(g)])
        else:
            orders_per_group.append(list(itertools.permutations(g)))
    best = None; bestt = None
    for combo in itertools.product(*orders_per_group):
        order = [a for g in combo for a in g]
        lab = {a: i for i, a in enumerate(order)}
        t2 = relabel_table(kinds, tbl, k, lab, k)
        key = table_key(t2)
        if best is None or key < best: best = key; bestt = t2
    return bestt, best

def param_instances(k, p):
    """injective p-tuples over range(k) + new atoms k, k+1, ... (new atoms in increasing order of first use)"""
    out = []
    def rec(pref, nn):
        if len(pref) == p: out.append((tuple(pref), nn)); return
        for a in range(k + nn):
            if a not in pref: rec(pref + [a], nn)
        rec(pref + [k + nn], nn + 1)
    rec([], 0)
    return out

def compose_gen(kinds, tbl, k, rule, params, k2):
    new = {}
    for x in patterns(kinds, k2):
        y = apply(tbl, k, x)
        z = rule(params, y)
        new[x] = z
    return new

def orbit_closure(kinds, gens, T=6, maxreps=5000):
    """gens: list of (nparams, rule).  Returns (reps: key -> (tbl,k,wordlen), status) with status in
    'finite' (closure complete: exact list of orbits of <Sigma>), 'support>T', 'cap'."""
    t0, k0 = identity(kinds)
    key0 = table_key(t0)
    reps = {key0: (t0, 0, 0)}
    frontier = [key0]; L = 0
    while frontier:
        L += 1; nxt = []
        for key in frontier:
            tbl, k, _ = reps[key]
            for (p, rule) in gens:
                for params, nn in param_instances(k, p):
                    k2 = k + nn
                    h = compose_gen(kinds, tbl, k, rule, params, k2)
                    s = least_support(kinds, h, k2)
                    if len(s) > T: return reps, 'support>T'
                    lab = {a: i for i, a in enumerate(s)}
                    h2 = relabel_table(kinds, h, k2, lab, len(s))
                    hc, hk = canonical(kinds, h2, len(s))
                    if hk not in reps:
                        reps[hk] = (hc, len(s), L); nxt.append(hk)
                        if len(reps) > maxreps: return reps, 'cap'
        frontier = nxt
    return reps, 'finite'

def pumps(kinds, tbl, k):
    """all (S_empty, loss, trap) kinds of pump witnesses for the endomorphism tbl with exact support range(k)."""
    res = set(); F0 = 10**6
    for x, y in tbl.items():
        if y == x: continue
        U = sorted(set(a for a in x[1] + y[1] if a >= 0))
        for r in range(len(U) + 1):
            for S in itertools.combinations(U, r):
                x1 = (x[0], tuple(a if a in S else F0 + i for i, a in enumerate(x[1])))
                if apply(tbl, k, x1) != x1: continue
                loss = any((a not in S) and (a not in y[1]) for a in x[1])
                y1 = (y[0], tuple(a if a in S else F0 + i for i, a in enumerate(y[1])))
                trap = (apply(tbl, k, y1) == y1)
                if loss or trap: res.add((len(S) == 0, loss, trap))
    return res

def analyse(kinds, gens, T=6, maxreps=5000):
    reps, status = orbit_closure(kinds, gens, T=T, maxreps=maxreps)
    kindsfound = set(); minlen = None; maxsupp = 0
    for key, (tbl, k, L) in sorted(reps.items(), key=lambda kv: kv[1][2]):
        maxsupp = max(maxsupp, k)
        ps = pumps(kinds, tbl, k)
        if ps:
            kindsfound |= ps
            if minlen is None: minlen = L
    return dict(status=status, norbits=len(reps), maxsupp=maxsupp, kinds=kindsfound, minlen=minlen)
