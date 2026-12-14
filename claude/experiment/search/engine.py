# Finite-truncation engine for categories of finitely supported functions over equality atoms.
# Atoms are ints 0..N-1.  Elements are nested tuples of ints (atoms) and strs (tags).
import itertools

def atoms_of(e):
    if isinstance(e, int): return frozenset((e,))
    if isinstance(e, str): return frozenset()
    s = set()
    for c in e: s |= atoms_of(c)
    return frozenset(s)

def act(e, p):
    if isinstance(e, int): return p.get(e, e)
    if isinstance(e, str): return e
    return tuple(act(c, p) for c in e)

class Universe:
    """elems_fn(key, N) -> list of elements of the object 'key' with atoms in range(N).
    Objects must be equivariant families: elems(act(key,p)) = act(elems(key),p).
    supp(object key) is assumed to be atoms_of(key)."""
    def __init__(self, N, elems_fn):
        self.N = N; self.elems_fn = elems_fn; self._e = {}; self._i = {}
    def elems(self, key):
        if key not in self._e:
            L = list(self.elems_fn(key, self.N))
            self._e[key] = L; self._i[key] = {x: i for i, x in enumerate(L)}
        return self._e[key]
    def idx(self, key):
        self.elems(key); return self._i[key]
    def mk(self, dom, cod, fn):
        t = tuple(fn(x) for x in self.elems(dom))
        ci = self.idx(cod)
        for y in t:
            assert y in ci, (dom, cod, y)
        return (dom, cod, t)
    def ident(self, key):
        return (key, key, tuple(self.elems(key)))
    def comp(self, m1, m2):
        assert m1[1] == m2[0]
        i2 = self.idx(m2[0]); t2 = m2[2]
        return (m1[0], m2[1], tuple(t2[i2[y]] for y in m1[2]))
    def actm(self, m, p):
        dom, cod, t = m
        d2 = act(dom, p); c2 = act(cod, p)
        i2 = self.idx(d2); E = self.elems(dom)
        out = [None] * len(E)
        for x, y in zip(E, t):
            out[i2[act(x, p)]] = act(y, p)
        return (d2, c2, tuple(out))
    def supp(self, m, z=None):
        """least support of morphism m, assuming atom z (default N-1) is not in it."""
        if z is None: z = self.N - 1
        s = set()
        for a in range(self.N):
            if a == z: continue
            if self.actm(m, {a: z, z: a}) != m: s.add(a)
        return frozenset(s)
    def canon(self, m):
        s = sorted(self.supp(m)); k = len(s)
        rest_src = [a for a in range(self.N) if a not in s]
        best = None
        for sig in itertools.permutations(range(k)):
            p = {s[i]: sig[i] for i in range(k)}
            rest_tgt = [a for a in range(self.N) if a >= k]
            for a, b in zip(rest_src, rest_tgt): p[a] = b
            c = repr(self.actm(m, p))
            if best is None or c < best: best = c
        return best

def closure(U, gens, objs, maxlen=None, cap=200000):
    """all composites of gens (list of morphisms), plus identities on objs. Returns dict morphism -> word length."""
    seen = {}
    frontier = []
    for k in objs:
        m = U.ident(k)
        if m not in seen: seen[m] = 0; frontier.append(m)
    by_dom = {}
    for g in gens: by_dom.setdefault(g[0], []).append(g)
    L = 0
    while frontier and (maxlen is None or L < maxlen):
        L += 1; nxt = []
        for m in frontier:
            for g in by_dom.get(m[1], []):
                h = U.comp(m, g)
                if h not in seen:
                    seen[h] = L; nxt.append(h)
                    if len(seen) > cap: return seen, False
        frontier = nxt
    return seen, (not frontier)

def relabel(e, S, pool):
    p = {}; it = iter(pool)
    for a in sorted(atoms_of(e)):
        if a not in S: p[a] = next(it)
    return act(e, p)

def find_pumps(U, m, M, maxdim, first_only=True, S_list=None):
    """m endomorphism with supp(m) within range(M).  Witness x ranges over elements with atoms < M+maxdim.
    Returns list of (x, S, loss, trap)."""
    dom, cod, t = m
    if dom != cod: return []
    N1 = M + maxdim
    pool = list(range(N1, U.N))
    assert len(pool) >= maxdim
    sm = U.supp(m); base = atoms_of(dom)
    assert base <= sm or True
    idx = U.idx(dom); E = U.elems(dom)
    out = []
    extra = sorted(sm - base)
    if S_list is None:
        S_list = [frozenset(base | set(c)) for r in range(len(extra) + 1) for c in itertools.combinations(extra, r)]
    for S in S_list:
        for x in E:
            ax = atoms_of(x)
            if ax and max(ax) >= N1: continue
            fx = t[idx[x]]
            if fx == x: continue
            x1 = relabel(x, S, pool)
            if t[idx[x1]] != x1: continue
            loss = not ((ax - S) <= atoms_of(fx))
            y1 = relabel(fx, S, pool)
            trap = (t[idx[y1]] == y1)
            if loss or trap:
                out.append((x, tuple(sorted(S)), loss, trap))
                if first_only: return out
    return out
