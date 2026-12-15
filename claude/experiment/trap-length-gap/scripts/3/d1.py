#!/usr/bin/env python3
"""Exact shortest trap / shortest trap-or-leak for monoids on a dimension-1 equivariant set.

Q = (A x T1) + T0, with T1 = {0..n1-1}, T0 = {0..n0-1}; n = n1 + n0 orbits.

A generator orbit with k parameters (p_0..p_{k-1}, distinct atoms) is given by codes:
  gen[t]     image of (c, t) for an atom c outside the parameters:
               ('A', t')     -> (c, t')          (keeps its atom)
               ('P', i, t')  -> (p_i, t')
               ('O', e)      -> e in T0
  spec[i][t] image of (p_i, t):  ('P', i', t') or ('O', e)
  zero[e]    image of e in T0:   ('P', i, t') or ('O', e')
Every finitely supported Q -> Q in dimension 1 has this form, and Sigma = the union of the
orbits of such generators is equivariant and orbit-finite.

Trap criterion in d = 1 (proved in the report, section 2): w is a trap iff there are t in T1 and an
atom a such that, with x = (a, t) and y = x w != x:
  G_w(t) = t   (G_w = generic label map of w: the composite of the gen[] maps, all of type 'A'),
  and one of
  Z1: y = (b, t') with G_w(t') = t';
  Z2: y in T0 and y w = y;
  Z3: y = (b, t') with b != a and y w = y.
Leak criterion: G_w(t) = t and x w not in {a} x T1.

The solver runs a multi-source BFS over abstract states (generic labels, concrete points up to
renaming of the anonymous atoms; named atoms 'A' (= a) and 'B' (= b) are kept).
"""
from collections import deque
import itertools, sys

NAMED = ('A', 'B')


class Gen:
    __slots__ = ('k', 'gen', 'spec', 'zero', 'name')

    def __init__(self, k, gen, spec, zero, name='f'):
        self.k, self.gen, self.spec, self.zero, self.name = k, list(gen), [list(s) for s in spec], list(zero), name
        assert len(self.spec) == k

    def __repr__(self):
        return f"Gen({self.name}, k={self.k}, gen={self.gen}, spec={self.spec}, zero={self.zero})"


class System:
    def __init__(self, n1, n0, gens, name=''):
        self.n1, self.n0, self.gens, self.name = n1, n0, list(gens), name
        for g in self.gens:
            assert len(g.gen) == n1 and len(g.zero) == n0
            for s in g.spec:
                assert len(s) == n1
            for c in list(g.gen) + [c for s in g.spec for c in s] + list(g.zero):
                self._check(c, g.k)

    def _check(self, c, k):
        if c[0] == 'A':
            assert 0 <= c[1] < self.n1
        elif c[0] == 'P':
            assert 0 <= c[1] < k and 0 <= c[2] < self.n1, c
        elif c[0] == 'O':
            assert 0 <= c[1] < self.n0
        else:
            raise ValueError(c)

    @property
    def n(self):
        return self.n1 + self.n0


def apply(g, P, x):
    """Apply the instance of generator orbit g with parameter tuple P to the point x."""
    if x[0] == 'O':
        code = g.zero[x[1]]
    else:
        a, t = x
        if a in P:
            code = g.spec[P.index(a)][t]
        else:
            code = g.gen[t]
            if code[0] == 'A':
                return (a, code[1])
    if code[0] == 'P':
        return (P[code[1]], code[2])
    return ('O', code[1])


def patterns(k, visible):
    """All injective assignments of k parameters to visible atoms or fresh atoms (up to renaming
    of the fresh ones)."""
    out = []

    def rec(i, cur, used, nfresh):
        if i == k:
            out.append(tuple(cur))
            return
        for a in visible:
            if a not in used:
                cur.append(a); used.add(a)
                rec(i + 1, cur, used, nfresh)
                cur.pop(); used.discard(a)
        cur.append(('f', nfresh))
        rec(i + 1, cur, used, nfresh + 1)
        cur.pop()

    rec(0, [], set(), 0)
    return out


def canon(points):
    ren = {}
    out = []
    for p in points:
        a = p[0]
        if a == 'O' or a in NAMED:
            out.append(p)
        else:
            if a not in ren:
                ren[a] = len(ren)
            out.append((ren[a], p[1]))
    return tuple(out), ren


def step_states(sys_, labels, points, named):
    """Yield (move, newlabels, newpoints_canonical, renaming) for all generator instances whose
    parameters avoid the generic atoms (generic labels must stay alive)."""
    vis = []
    for p in points:
        if p[0] != 'O' and p[0] not in vis:
            vis.append(p[0])
    for a in named:
        if a not in vis:
            vis.append(a)
    for gi, g in enumerate(sys_.gens):
        nl = []
        ok = True
        for l in labels:
            c = g.gen[l]
            if c[0] != 'A':
                ok = False
                break
            nl.append(c[1])
        if not ok:
            continue
        nl = tuple(nl)
        for P in patterns(g.k, vis):
            npts = tuple(apply(g, P, x) for x in points)
            cp, ren = canon(npts)
            yield (gi, P), nl, cp, ren


def bfs(sys_, starts, goal, named, maxdepth=None, want_path=False):
    """starts: list of (consts, labels, points). goal(consts, labels, points) -> bool.
    Returns (length, path) of a shortest path from some start to some goal (length >= 1), or
    (None, None)."""
    dist = {}
    parent = {}
    q = deque()
    for c, l, p in starts:
        cp, _ = canon(p)
        s = (c, l, cp)
        if s not in dist:
            dist[s] = 0
            parent[s] = None
            q.append(s)
    while q:
        s = q.popleft()
        d = dist[s]
        if maxdepth is not None and d >= maxdepth:
            continue
        c, l, p = s
        for move, nl, np_, ren in step_states(sys_, l, p, named):
            ns = (c, nl, np_)
            if goal(c, nl, np_):
                if want_path:
                    path = [(move, ns)]
                    cur = s
                    while parent[cur] is not None:
                        prev, mv = parent[cur]
                        path.append((mv, cur))
                        cur = prev
                    path.append((None, cur))
                    path.reverse()
                    return d + 1, path
                return d + 1, None
            if ns not in dist:
                dist[ns] = d + 1
                parent[ns] = (s, move)
                q.append(ns)
    return None, None


# ---------------------------------------------------------------- the four searches

def search_Z1(S, **kw):
    starts = [((t, tp), (t, tp), (('A', t),)) for t in range(S.n1) for tp in range(S.n1)]

    def goal(c, l, p):
        t, tp = c
        x = p[0]
        return l == (t, tp) and x[0] != 'O' and x[1] == tp and not (x[0] == 'A' and tp == t)
    return bfs(S, starts, goal, ('A',), **kw)


def search_Z2(S, **kw):
    starts = [((t, e), (t,), ((0, t), ('O', e))) for t in range(S.n1) for e in range(S.n0)]

    def goal(c, l, p):
        t, e = c
        return l == (t,) and p[0] == ('O', e) and p[1] == ('O', e)
    return bfs(S, starts, goal, (), **kw)


def search_Z3(S, **kw):
    starts = [((t, tp), (t,), ((0, t), ('B', tp))) for t in range(S.n1) for tp in range(S.n1)]

    def goal(c, l, p):
        t, tp = c
        return l == (t,) and p[0] == ('B', tp) and p[1] == ('B', tp)
    return bfs(S, starts, goal, ('B',), **kw)


def search_leak(S, **kw):
    starts = [((t,), (t,), (('A', t),)) for t in range(S.n1)]

    def goal(c, l, p):
        (t,) = c
        x = p[0]
        return l == (t,) and (x[0] == 'O' or x[0] != 'A')
    return bfs(S, starts, goal, ('A',), **kw)


def ell(S, want_path=False, maxdepth=None):
    """Shortest trap length (None if trapless) and, optionally, a witness path."""
    best = (None, None, None)
    for name, fn in (('Z1', search_Z1), ('Z2', search_Z2), ('Z3', search_Z3)):
        if name == 'Z2' and S.n0 == 0:
            continue
        md = maxdepth if best[0] is None else (best[0] - 1 if maxdepth is None else min(maxdepth, best[0] - 1))
        if md is not None and md <= 0:
            continue
        L, path = fn(S, want_path=want_path, maxdepth=md)
        if L is not None and (best[0] is None or L < best[0]):
            best = (L, name, path)
    return best


def ell_leak(S, want_path=False, maxdepth=None):
    return search_leak(S, want_path=want_path, maxdepth=maxdepth)


def ellprime(S):
    L, _, _ = ell(S)
    Lk, _ = ell_leak(S, maxdepth=None if L is None else L)
    if L is None:
        return Lk
    if Lk is None:
        return L
    return min(L, Lk)


# ---------------------------------------------------------------- concrete words from paths

def concretise(S, path, named):
    """Turn an abstract path into a concrete word [(gen index, param tuple of ints)], plus the
    concrete start point. Named atoms stay 'A', 'B'; anonymous/fresh atoms get ints 10, 11, ..."""
    nxt = [10]

    def new():
        nxt[0] += 1
        return nxt[0] - 1
    named_map = {'A': 'A', 'B': 'B'}
    _, (c, l, p) = path[0]
    # concrete points for the start state
    cmap = dict(named_map)
    conc = []
    for x in p:
        if x[0] == 'O':
            conc.append(x)
        else:
            a = x[0]
            if a not in cmap:
                cmap[a] = new()
            conc.append((cmap[a], x[1]))
    start = tuple(conc)
    word = []
    cur = tuple(conc)
    for mv, (c2, l2, p2) in path[1:]:
        gi, P = mv
        # P refers to canonical atoms of the previous abstract state, or fresh ('f', i)
        fmap = {}
        CP = []
        for a in P:
            if isinstance(a, tuple) and a[0] == 'f':
                if a not in fmap:
                    fmap[a] = new()
                CP.append(fmap[a])
            else:
                CP.append(cmap[a])
        CP = tuple(CP)
        word.append((gi, CP))
        g = S.gens[gi]
        cur = tuple(apply(g, CP, x) for x in cur)
        # rebuild cmap for the new canonical state
        cp, ren = canon(cur)
        assert cp == p2, (cp, p2)
        cmap = dict(named_map)
        for conc_atom, k in ren.items():
            cmap[k] = conc_atom
    return start, word


# ---------------------------------------------------------------- examples

def example_C(L):
    """Example C of q2-q3-shortest-traps.md: T1 = Z_L + {iota}, iota = label L."""
    iota = L
    n1 = L + 1
    alpha = Gen(0, [('A', (u + 1) % L) for u in range(L)] + [('A', iota)], [], [], name='alpha')
    gen = [('A', 1 % L)] + [('A', iota)] * (L - 1) + [('A', iota)]
    spec = [('P', 0, 1 % L)] + [('P', 0, (u + 2) % L) for u in range(1, L)] + [('P', 0, 2 % L)]
    beta = Gen(1, gen, [spec], [], name='beta')
    return System(n1, 0, [alpha, beta], name=f'C(L={L})')


def example_N3(p, q):
    """Family N3: T1 = Z_p + Z_q + {iota}; labels 0..p-1 = C_p, p..p+q-1 = C_q, p+q = iota.
    alpha: +1 on both cycles, fixes iota.
    beta_b generic: 0_p -> 1_p, other C_p -> iota, 0_q -> 1_q, other C_q -> 1_p, iota -> iota.
    beta_b at b:    0_p -> 2_q, k_q -> (k+2)_q for k != 0, everything else as generic."""
    P = lambda i: i % p
    Qq = lambda i: p + (i % q)
    iota = p + q
    n1 = p + q + 1
    a = [None] * n1
    for i in range(p):
        a[P(i)] = ('A', P(i + 1))
    for i in range(q):
        a[Qq(i)] = ('A', Qq(i + 1))
    a[iota] = ('A', iota)
    alpha = Gen(0, a, [], [], name='alpha')
    g = [None] * n1
    for i in range(p):
        g[P(i)] = ('A', P(1)) if i == 0 else ('A', iota)
    for i in range(q):
        g[Qq(i)] = ('A', Qq(1)) if i == 0 else ('A', P(1))
    g[iota] = ('A', iota)
    s = [None] * n1
    for lab in range(n1):
        s[lab] = ('P', 0, g[lab][1])
    s[P(0)] = ('P', 0, Qq(2))
    for i in range(1, q):
        s[Qq(i)] = ('P', 0, Qq(i + 2))
    beta = Gen(1, g, [s], [], name='beta')
    return System(n1, 0, [alpha, beta], name=f'N3(p={p},q={q})')


def example_N3D(p, q, m):
    """First version of N3 with a separate counter D = d_1..d_m:
    T1 = C_p + C_q + D + {iota}. alpha: +1 on cycles, fixes D, iota.
    beta generic: 0_p->1_p, C_p\\0 -> iota, 0_q -> 1_q, C_q\\0 -> 1_p, D -> 1_p, iota -> iota.
    beta at b: 0_p -> d_1, d_i -> d_{i+1}, d_m -> 1_q, else generic. Shortest trap (m+1) p q."""
    P = lambda i: i % p
    Qq = lambda i: p + (i % q)
    D = lambda i: p + q + i  # i = 0..m-1
    iota = p + q + m
    n1 = p + q + m + 1
    a = [None] * n1
    for i in range(p):
        a[P(i)] = ('A', P(i + 1))
    for i in range(q):
        a[Qq(i)] = ('A', Qq(i + 1))
    for i in range(m):
        a[D(i)] = ('A', D(i))
    a[iota] = ('A', iota)
    alpha = Gen(0, a, [], [], name='alpha')
    g = [None] * n1
    for i in range(p):
        g[P(i)] = ('A', P(1)) if i == 0 else ('A', iota)
    for i in range(q):
        g[Qq(i)] = ('A', Qq(1)) if i == 0 else ('A', P(1))
    for i in range(m):
        g[D(i)] = ('A', P(1))
    g[iota] = ('A', iota)
    s = [('P', 0, g[lab][1]) for lab in range(n1)]
    if m > 0:
        s[P(0)] = ('P', 0, D(0))
        for i in range(m - 1):
            s[D(i)] = ('P', 0, D(i + 1))
        s[D(m - 1)] = ('P', 0, Qq(1))
    else:
        s[P(0)] = ('P', 0, Qq(1))
    beta = Gen(1, g, [s], [], name='beta')
    return System(n1, 0, [alpha, beta], name=f'N3D(p={p},q={q},m={m})')


def fmt_word(S, word):
    out = []
    for gi, P in word:
        nm = S.gens[gi].name
        out.append(nm + ('_' + ','.join(map(str, P)) if P else ''))
    # run-length compress
    res = []
    for w in out:
        if res and res[-1][0] == w:
            res[-1][1] += 1
        else:
            res.append([w, 1])
    return ' '.join(w if k == 1 else f'{w}^{k}' for w, k in res)


if __name__ == '__main__':
    import time
    which = sys.argv[1] if len(sys.argv) > 1 else 'demo'
    if which == 'C':
        for L in range(1, int(sys.argv[2]) + 1 if len(sys.argv) > 2 else 8):
            S = example_C(L)
            t0 = time.time()
            Lt, case, path = ell(S, want_path=True)
            Lk, _ = ell_leak(S)
            st, w = concretise(S, path, ())
            print(f'C L={L} n={S.n}: ell={Lt} ({case}) (n-1)^2={(S.n-1)**2} leak={Lk}  '
                  f'start={st} word={fmt_word(S, w)}  [{time.time()-t0:.1f}s]')
    elif which == 'N3':
        pairs = [(1, 2), (2, 3), (3, 2), (2, 5), (3, 4), (4, 3), (3, 5), (5, 3), (2, 7), (4, 5), (5, 4), (3, 7)]
        for p, q in pairs:
            S = example_N3(p, q)
            t0 = time.time()
            Lt, case, path = ell(S, want_path=True)
            Lk, _ = ell_leak(S)
            st, w = concretise(S, path, ())
            print(f'N3 p={p} q={q} n={S.n}: ell={Lt} ({case}) pq^2={p*q*q} leak={Lk} '
                  f'start={st} word={fmt_word(S, w)}  [{time.time()-t0:.1f}s]')
    elif which == 'N3D':
        for p, q, m in [(2, 3, 1), (2, 3, 2), (3, 2, 2), (3, 4, 2), (2, 5, 3), (3, 5, 3)]:
            S = example_N3D(p, q, m)
            t0 = time.time()
            Lt, case, path = ell(S, want_path=True)
            Lk, _ = ell_leak(S)
            st, w = concretise(S, path, ())
            print(f'N3D p={p} q={q} m={m} n={S.n}: ell={Lt} ({case}) (m+1)pq={(m+1)*p*q} leak={Lk} '
                  f'start={st} word={fmt_word(S, w)}  [{time.time()-t0:.1f}s]')
    else:
        print(__doc__)
