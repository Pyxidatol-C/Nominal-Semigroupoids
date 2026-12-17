#!/usr/bin/env python3
"""
Case 4 of SATURATE, with <Delta> built from <Delta'> by chains and assembly: a computational test.

Context: ../algorithm-from-the-proof.md, section "Reformulation as one procedure SATURATE".
Numbering is that of the compiled v5 PDF: Lemma 1, Def 5 (trap, leak), Lemma 6, Transfer Lemma,
Def 8 (rebasing), Lemma 9, section 4.1 (X/Z, f/Z, Delta'), Claims 10-12, Lemma 14, Theorem 15.
Composition is diagrammatic: x f g = (x f) g, and comp(f, g) is "f then g".

THE CONSTRUCTION UNDER TEST (case 4; Delta: objects strong, in one orbit, generators semi-canonical).
Fix a target object Z.  For h in <Delta'> with domain X_0/Z its exit set is
    E(h) = { x in X_0 minus #_{supp Z} X_0 : corner(x) h = corner(bot) }.
A chain from X_0 to Z is (k_0, g_1, k_1, ..., g_t, k_t), k_j in <Delta'> (tag Z), g_j in Delta, with
P_0 = k_0, Q_j = P_{j-1} (g_j/Z), P_j = Q_j k_j : X_0/Z -> Z/Z at the end, and
    E(P_0) = {},   E(Q_j) strictly contains E(P_{j-1}),   E(P_j) = E(Q_j).
Its assembly f_c : X_0 -> Z is
    x in #_{supp Z} X_0           |-> x^{X_0 -> Z}
    x in E(Q_j) minus E(P_{j-1})  |-> ( untag(corner(x) P_{j-1}) g_j )^{cod g_j -> Z}
    any other x                   |-> untag(corner(x) P_t)
and S is the set of all assemblies.  Case 4 then reads
    M' := SATURATE(Delta')      [on a trap: raise LIFT(trap)]          (Claim 11)
    S  := assemblies of chains
    if S.Delta is contained in S: return S       (claim C4: then S = <Delta>)
    else: raise SEED(a non-canonical morphism among the C5 candidates)   (Lemma 14)

SIMULATION.  Nominal sets over the equality atoms are truncated to the pool P = {0, ..., N-1}:
an object is the set of its points whose atoms lie in P, and a morphism is an explicit table.
A finitely supported f with supp(f) inside P maps P-points to P-points, so truncation commutes with
composition, with the quotient X/Z, with exit sets and with rebasing (the permutation used can be
taken inside Sym(P)).  Orbits are counted under Sym(P) (or under the pointwise stabiliser of supp Z
in it); an orbit of the nominal world meets the truncation in a single Sym(P)-orbit, or not at all
when its supports need more than N atoms.  So "orbit counts" below are lower bounds that stabilise
as N grows; each example says what N it needs.

Supports: every test that mentions supp(f) starts from a superset B of supp(f) (the atoms of the
parameters of the letters of a word for f).  When an atom z outside B exists, refine_supp cuts B
down to supp(f) = {a in B : (a z) moves f}; otherwise B itself is used, which the Fixing Lemma
(a)(iii) allows, as long as some generic point over B exists in the pool.  When none exists the
script raises PoolTooSmall (the random runner then retries with one or two atoms more).

Chain search: chain_search_genstep spells each k_j letter by letter (a generator f/Z that leaves
the exit set unchanged); chain_search_faithful takes each k_j whole from M' = <Delta'_Z>, the result
of the recursive call.  By monotonicity of exit sets they find the same chains; the script compares
them wherever M' is small enough.

Examples: E1 (section 4 running example), E2 (e_bc on A^(2) + {top}), E3 (t_ab), E4 (del_a),
E5 (d_a : a -> bot on A^(2) + A + {bot}: LIFT, Transfer case), E6 (d_ab : a -> (a,b) on the same
object: LIFT, remaining case of Claim 11), E7 (f_ab on tagged copies {c} x A: an escape at which
only a post-jump suffix fails to act canonically), random (random case-4 systems of dimension 1).

Usage:
    python3 case4_assembly.py                 # all examples and the random family (E1 at N = 8: ~75 s)
    python3 case4_assembly.py E1 E3 --N 7     # chosen examples, pool size override
    python3 case4_assembly.py random --trials 200 --seed 1 --budget 60 [--recheck 0]
"""
import sys
import random
import itertools
import time
import signal
from collections import deque, defaultdict
from functools import lru_cache

QBOT = 'QBOT'   # the equivariant bottom of section 4.1; never a point of an object


# ----------------------------------------------------------------------------------------------
# atoms and the action of permutations
# ----------------------------------------------------------------------------------------------

@lru_cache(maxsize=None)
def atoms(e):
    """least support of a point, object key or morphism component: its atoms (ints)."""
    if isinstance(e, int):
        return frozenset((e,))
    if isinstance(e, str):
        return frozenset()
    s = frozenset()
    for c in e:
        s = s | atoms(c)
    return s


def act(e, p):
    """e^p for a permutation p given as a dict on atoms (missing atoms are fixed)."""
    if isinstance(e, int):
        return p.get(e, e)
    if isinstance(e, str):
        return e
    return tuple(act(c, p) for c in e)


class PoolTooSmall(Exception):
    pass


class CapExceeded(Exception):
    pass


class World:
    """the truncated universe: objects are keys, base_elems lists the P-points of a base object.
    Quotient objects ('Q', X, Z) are built here, following section 4.1."""

    def __init__(self, N, base_elems):
        self.N = N
        self.P = tuple(range(N))
        self.base_elems = base_elems
        self._el, self._ix, self._dim, self._gen, self._reb, self._ex = {}, {}, {}, {}, {}, {}

    def elems(self, key):
        r = self._el.get(key)
        if r is None:
            if key[0] == 'Q':
                X, Z = key[1], key[2]
                G = self.generic_set(X, atoms(Z))
                r = tuple(('c', X, Z, x) for x in self.elems(X) if x not in G) + (('c', X, Z, QBOT),)
            else:
                r = tuple(self.base_elems(key, self.P))
            assert len(set(r)) == len(r), key
            self._el[key] = r
            self._ix[key] = {x: i for i, x in enumerate(r)}
        return r

    def idx(self, key):
        if key not in self._ix:
            self.elems(key)
        return self._ix[key]

    @staticmethod
    def suppX(X, x):
        """supp_X(x) = supp(x) minus supp(X)  (Def 2)."""
        return atoms(x) - atoms(X)

    def dim(self, X):
        d = self._dim.get(X)
        if d is None:
            d = max((len(self.suppX(X, x)) for x in self.elems(X)), default=-1)
            self._dim[X] = d
        return d

    def generic_set(self, X, B):
        """#_B X (Def 2)."""
        B = frozenset(B)
        k = (X, B)
        g = self._gen.get(k)
        if g is None:
            d = self.dim(X)
            g = frozenset(x for x in self.elems(X)
                          if len(self.suppX(X, x)) == d and not (self.suppX(X, x) & B))
            self._gen[k] = g
        return g


# ----------------------------------------------------------------------------------------------
# morphisms: (dom key, cod key, table aligned with elems(dom))
# ----------------------------------------------------------------------------------------------

def ident(W, X):
    return (X, X, W.elems(X))


def mk(W, X, Y, fn):
    ix = W.idx(Y)
    t = tuple(fn(x) for x in W.elems(X))
    for y in t:
        if y not in ix:
            raise ValueError('image %r not in %r' % (y, Y))
    return (X, Y, t)


def ap(W, m, x):
    return m[2][W.idx(m[0])[x]]


def comp(W, m1, m2):
    """m1 then m2."""
    assert m1[1] == m2[0], (m1[1], m2[0])
    ix = W.idx(m2[0])
    t2 = m2[2]
    return (m1[0], m2[1], tuple(t2[ix[y]] for y in m1[2]))


def compose_word(W, gens, word, X0):
    m = ident(W, X0)
    for i in word:
        m = comp(W, m, gens[i])
    return m


def actm(W, m, p):
    """m^p."""
    X, Y, t = m
    X2, Y2 = act(X, p), act(Y, p)
    ix = W.idx(X2)
    out = [None] * len(t)
    for x, y in zip(W.elems(X), t):
        out[ix[act(x, p)]] = act(y, p)
    return (X2, Y2, tuple(out))


def refine_supp(W, m, B):
    """the least support of m, given a superset B of it that misses some atom z of the pool:
    supp(m) = {a in B : (a z) moves m}, since z is not in supp(m).  Returns B if B is the whole pool."""
    out = [z for z in W.P if z not in B]
    if not out:
        return frozenset(B)
    z = out[0]
    return frozenset(a for a in B if actm(W, m, {a: z, z: a}) != m)


def word_supp(gsupp, word):
    s = frozenset()
    for i in word:
        s = s | gsupp[i]
    return s


def perm_word(W, gens, gidx, word, p):
    """the word whose letters are the letters of word moved by p (Delta is equivariant)."""
    return tuple(gidx[actm(W, gens[i], p)] for i in word)


# ----------------------------------------------------------------------------------------------
# rebasing and canonical action (Def 8, section 4)
# ----------------------------------------------------------------------------------------------

def key_map(X, Y, m=None):
    """the bijection supp X -> supp Y of any pi with X^pi = Y, read off the keys
    (unique because the objects are strong and the keys are faithful)."""
    if m is None:
        m = {}
    if isinstance(X, int):
        if not isinstance(Y, int) or m.setdefault(X, Y) != Y:
            raise ValueError((X, Y))
    elif isinstance(X, str):
        if X != Y:
            raise ValueError((X, Y))
    else:
        if isinstance(Y, (int, str)) or len(X) != len(Y):
            raise ValueError((X, Y))
        for a, b in zip(X, Y):
            key_map(a, b, m)
    if len(set(m.values())) != len(m):
        raise ValueError('not injective')
    return m


def extend_perm(W, part):
    """a permutation of the pool extending the injective partial map part, moving only
    the atoms of dom(part) and img(part)."""
    img = set(part.values())
    p = dict(part)
    pending = [a for a in W.P if a not in part and a in img]
    free_img = sorted(a for a in part if a not in img)
    for a in W.P:
        if a not in part and a not in img:
            p[a] = a
    assert len(pending) == len(free_img)
    for a, b in zip(pending, free_img):
        p[a] = b
    return p


def invert(p):
    return {v: k for k, v in p.items()}


def rebase(W, x, X, Y):
    """x^{X -> Y} for x in #_{supp Y} X (Def 8)."""
    k = (x, X, Y)
    r = W._reb.get(k)
    if r is None:
        B = W.suppX(X, x)
        assert len(B) == W.dim(X) and not (B & atoms(Y)), ('rebasing needs x in #_{supp Y} X', x, X, Y)
        p = dict(key_map(X, Y))
        for a in B:
            p[a] = a
        r = act(x, p)
        W._reb[k] = r
    return r


def noncanonical_point(W, m):
    """some x in #_{supp Y} X with x m != x^{X->Y}, or None if m acts canonically."""
    X, Y, t = m
    G = W.generic_set(X, atoms(Y))
    for x, y in zip(W.elems(X), t):
        if x in G and y != rebase(W, x, X, Y):
            return x
    return None


def is_canonical(W, m):
    return noncanonical_point(W, m) is None


def is_semicanonical(W, m, ssup):
    """m acts semi-canonically, tested on #_{B} X for a superset B of supp(m) and supp(Y)."""
    X, Y, t = m
    G = W.generic_set(X, frozenset(ssup) | atoms(Y))
    if not G:
        raise PoolTooSmall('no point of %r is generic over %r' % (X, sorted(ssup)))
    return all(y == rebase(W, x, X, Y) for x, y in zip(W.elems(X), t) if x in G)


# ----------------------------------------------------------------------------------------------
# the quotient of section 4.1, exit sets, assembly
# ----------------------------------------------------------------------------------------------

def qobj(X, Z):
    return ('Q', X, Z)


def corner(X, Z, x):
    return ('c', X, Z, x)


def quot(W, f, Z):
    """f/Z."""
    X, Y, t = f
    G = W.generic_set(Y, atoms(Z))
    bot = corner(Y, Z, QBOT)

    def fn(e):
        x = e[3]
        if x == QBOT:
            return bot
        y = ap(W, f, x)
        return bot if y in G else corner(Y, Z, y)
    return mk(W, qobj(X, Z), qobj(Y, Z), fn)


def exits(W, h):
    """E(h) for h : X_0/Z -> X/Z in <Delta'>."""
    r = W._ex.get(h)
    if r is None:
        bot = corner(h[1][1], h[1][2], QBOT)
        r = frozenset(e[3] for e, y in zip(W.elems(h[0]), h[2]) if e[3] != QBOT and y == bot)
        W._ex[h] = r
    return r


def assemble(W, X0, Z, P, partial):
    """f_c from the final P_t and the map already fixed on the exit set E(P_t)."""
    G = W.generic_set(X0, atoms(Z))
    pd = dict(partial)
    assert set(pd) == set(exits(W, P))

    def fn(x):
        if x in G:
            return rebase(W, x, X0, Z)
        if x in pd:
            return pd[x]
        e = ap(W, P, corner(X0, Z, x))
        assert e[3] != QBOT
        return e[3]
    return mk(W, X0, Z, fn)


def chain_of_word(W, gens, word, X0, T, qc):
    """chain(u) of claim C3: the jumps of the word w.r.t. the target T (Claim 12's proof), and
    the assembly f_chain(u).  Also checks monotonicity of the exit sets along prefixes."""
    h = ident(W, qobj(X0, T))
    E = frozenset()
    pd = {}
    jumps = []
    for pos, i in enumerate(word):
        f = gens[i]
        fq = qc.get((i, T))
        if fq is None:
            fq = qc[(i, T)] = quot(W, f, T)
        h2 = comp(W, h, fq)
        E2 = exits(W, h2)
        assert E <= E2, 'exit sets not monotone'
        if E2 != E:
            for x in E2 - E:
                y0 = ap(W, h, corner(X0, T, x))[3]
                pd[x] = rebase(W, ap(W, f, y0), f[1], T)
            jumps.append(pos)
        h, E = h2, E2
    assert h[1] == qobj(T, T)
    return jumps, assemble(W, X0, T, h, frozenset(pd.items())), h


# ----------------------------------------------------------------------------------------------
# plain saturation, orbit counting
# ----------------------------------------------------------------------------------------------

def closure(W, gens, objs, cap=None):
    """all composites (with a shortest word each), from the identities on objs."""
    by_dom = defaultdict(list)
    for i, g in enumerate(gens):
        by_dom[g[0]].append(i)
    seen = {}
    q = deque()
    for X in objs:
        m = ident(W, X)
        if m not in seen:
            seen[m] = ()
            q.append(m)
    while q:
        m = q.popleft()
        w = seen[m]
        for i in by_dom[m[1]]:
            n = comp(W, m, gens[i])
            if n not in seen:
                seen[n] = w + (i,)
                q.append(n)
                if cap is not None and len(seen) > cap:
                    raise CapExceeded(len(seen))
    return seen


def closure_into(W, gens, Z, cap=None):
    """brute force: all composites with target Z (with a word each)."""
    by_cod = defaultdict(list)
    for i, g in enumerate(gens):
        by_cod[g[1]].append(i)
    m0 = ident(W, Z)
    seen = {m0: ()}
    q = deque([m0])
    while q:
        m = q.popleft()
        w = seen[m]
        for i in by_cod[m[0]]:
            n = comp(W, gens[i], m)
            if n not in seen:
                seen[n] = (i,) + w
                q.append(n)
                if cap is not None and len(seen) > cap:
                    raise CapExceeded(len(seen))
    return seen


def count_orbits(W, morphs, fixed):
    """number of orbits of the pointwise stabiliser of `fixed` in Sym(P) on morphs (which must be
    closed under it), by union-find over adjacent transpositions."""
    ms = set(morphs)
    free = [a for a in W.P if a not in fixed]
    sw = [{free[j]: free[j + 1], free[j + 1]: free[j]} for j in range(len(free) - 1)]
    parent = {m: m for m in ms}

    def find(m):
        while parent[m] != m:
            parent[m] = parent[parent[m]]
            m = parent[m]
        return m
    for m in ms:
        for p in sw:
            n = actm(W, m, p)
            if n not in parent:
                raise AssertionError('set not closed under the stabiliser')
            ra, rb = find(m), find(n)
            if ra != rb:
                parent[ra] = rb
    return len({find(m) for m in ms})


# ----------------------------------------------------------------------------------------------
# traps and leaks (Def 5), checked directly
# ----------------------------------------------------------------------------------------------

def orbit_A(W, x, A):
    free = [a for a in W.P if a not in A]
    sw = [{free[j]: free[j + 1], free[j + 1]: free[j]} for j in range(len(free) - 1)]
    seen = {x}
    st = [x]
    while st:
        y = st.pop()
        for p in sw:
            z = act(y, p)
            if z not in seen:
                seen.add(z)
                st.append(z)
    return seen


def gen_fixes(W, f, x, A, ssup):
    """f generically fixes Orbit_A(x): f fixes #_B Orbit_A(x) for B = ssup, a superset of supp f
    (Fixing Lemma (a)(iii)).  For a single A-orbit O, #_B O = {y in O : (supp y minus A) avoids B}."""
    O = orbit_A(W, x, A)
    G = [y for y in O if not ((atoms(y) - A) & ssup)]
    if not G:
        raise PoolTooSmall('no generic point of Orbit_A(%r) over %r' % (x, sorted(ssup)))
    return all(ap(W, f, y) == y for y in G)


def trap_or_leak(W, f, x, A, ssup):
    X = f[0]
    assert f[1] == X and atoms(X) <= A
    fx = ap(W, f, x)
    c1 = gen_fixes(W, f, x, A, ssup)
    trap = c1 and fx != x and gen_fixes(W, f, fx, A, ssup)
    leak = c1 and not ((atoms(x) - A) <= (atoms(fx) - A))
    return trap, leak


def trap_search_endos(W, T, Z, gsupp):
    """a (complete for each pair (f, x)) search for traps and leaks among the endomorphisms of Z in T:
    WLOG supp Z <= A <= supp Z + supp x + supp xf (Fixing Lemma (c); the leak condition only
    reads supp x minus A)."""
    for f, w in T.items():
        if f[0] != Z:
            continue
        ssup = word_supp(gsupp, w) | atoms(Z)
        for x in W.elems(Z):
            fx = ap(W, f, x)
            if fx == x:
                continue
            cand = sorted((atoms(x) | atoms(fx)) - atoms(Z))
            for r in range(len(cand) + 1):
                for S in itertools.combinations(cand, r):
                    A = atoms(Z) | frozenset(S)
                    tr, lk = trap_or_leak(W, f, x, A, ssup)
                    if tr or lk:
                        return f, x, A, tr, lk
    return None


# ----------------------------------------------------------------------------------------------
# SEED (Lemma 14) and LIFT (Claim 11), read constructively
# ----------------------------------------------------------------------------------------------

class Trap(Exception):
    def __init__(self, f, x, A, word, ssup, path):
        super().__init__('trap')
        self.f, self.x, self.A, self.word, self.ssup, self.path = f, x, A, word, ssup, path


def seed(W, gens, gidx, gsupp, phi, word, path):
    """phi in <gens> acts semi-canonically but not canonically -> a trap or leak (f, x, A)."""
    X, Y = phi[0], phi[1]
    if X == Y:
        G = W.generic_set(X, frozenset())
        for x in W.elems(X):
            if x in G and ap(W, phi, x) != x:
                path = path + ['SEED Step 1: endomorphism of %s moves the generic point %r to %r'
                               % (short(X), x, ap(W, phi, x))]
                return Trap(phi, x, atoms(X), word, refine_supp(W, phi, word_supp(gsupp, word) | atoms(X)), path)
        raise AssertionError('seed called on a canonical endomorphism')
    x = noncanonical_point(W, phi)
    assert x is not None
    pi = extend_perm(W, key_map(X, Y))
    # g = phi^pi phi^{pi^2} ... phi^{pi^{e-1}} : Y -> X
    g_word = ()
    pj = dict(pi)
    e = 1
    while any(pj[a] != a for a in pj):
        g_word = g_word + perm_word(W, gens, gidx, word, pj)
        pj = {a: pi[pj[a]] for a in pj}
        e += 1
    g = compose_word(W, gens, g_word, Y)
    assert g[1] == X
    D = atoms(X) | atoms(Y)
    B = W.suppX(X, x)
    sg = refine_supp(W, g, word_supp(gsupp, g_word) | D)
    bad = sorted((sg - D) & B)
    avoid = sg | B | D
    fresh = [a for a in W.P if a not in avoid]
    if len(fresh) < len(bad):
        raise PoolTooSmall('SEED Step 2 needs %d fresh atoms' % len(bad))
    sigma = {}
    for a, b in zip(bad, fresh):
        sigma[a], sigma[b] = b, a
    gB_word = perm_word(W, gens, gidx, g_word, sigma)
    gB = compose_word(W, gens, gB_word, Y)
    assert gB == actm(W, g, sigma)
    psi = comp(W, gB, phi)
    xr = rebase(W, x, X, Y)
    assert ap(W, psi, xr) != xr, 'g_B phi should move x^{X->Y}'
    path = path + ['SEED Step 2: %s -> %s moves the generic %r to %r instead of %r; pi of order e = %d, '
                   'B = %s; g_B phi : %s -> %s moves %r'
                   % (short(X), short(Y), x, ap(W, phi, x), xr, e, sorted(B), short(Y), short(Y), xr)]
    return seed(W, gens, gidx, gsupp, psi, gB_word + word, path)


def lift(W, gens, gidx, gsupp, Z, h, xq, A, word, path):
    """Claim 11: h = (f_1/Z)...(f_n/Z), word = (f_1, ..., f_n), a trap or leak of <Delta'>
    witnessed by (corner(x), A) -> a trap or leak of <Delta>."""
    X0 = h[0][1]
    x = xq[3]
    assert x != QBOT and h[1] == h[0]
    f = compose_word(W, gens, word, X0)
    if ap(W, h, xq) != corner(X0, Z, QBOT):
        path = path + ['LIFT, Transfer case: corner(x) h != corner(bot), so f_1...f_n is a trap/leak '
                       'witnessed by (x, A)']
        return Trap(f, x, A, word, word_supp(gsupp, word) | atoms(X0), path)
    # the remaining case of Claim 11
    sZ = atoms(Z)
    m = ident(W, X0)
    i = None
    for pos, j in enumerate(word):
        m = comp(W, m, gens[j])
        if ap(W, m, x) in W.generic_set(m[1], sZ):
            i = pos + 1
            break
    assert i is not None
    A_plus = A | atoms(x) | word_supp(gsupp, word) | sZ
    sA = sorted(atoms(x) - A)
    fresh = [a for a in W.P if a not in A_plus]
    if len(fresh) < len(sA):
        raise PoolTooSmall('LIFT needs %d fresh atoms' % len(sA))
    pi = {}
    for a, b in zip(sA, fresh):
        pi[a], pi[b] = b, a
    pre_w, post_w = word[:i], word[i:]
    Xi = gens[word[i - 1]][1]
    pre = compose_word(W, gens, pre_w, X0)
    g_w = post_w + perm_word(W, gens, gidx, word, pi) + pre_w
    g = compose_word(W, gens, g_w, Xi)
    phi1_w = perm_word(W, gens, gidx, post_w, pi) + pre_w
    phi1 = compose_word(W, gens, phi1_w, act(Xi, pi))
    path = path + ['LIFT, remaining case: x f_1..f_i generic over supp Z at i = %d; A_+ = %s; pi swaps %s'
                   % (i, sorted(A_plus), sorted(pi.items()))]
    if not is_canonical(W, phi1):
        return seed(W, gens, gidx, gsupp, phi1, phi1_w, path + ['phi_1 is not canonical'])
    if not is_canonical(W, g):
        return seed(W, gens, gidx, gsupp, g, g_w, path + ['g is not canonical'])
    xg = ap(W, pre, act(x, pi))
    return Trap(g, xg, A_plus, g_w, word_supp(gsupp, g_w) | atoms(Xi),
                path + ['g = (f_{i+1}..f_n) f^pi (f_1..f_i), witnessed by (x^pi f_1..f_i, A_+)'])


# ----------------------------------------------------------------------------------------------
# chains
# ----------------------------------------------------------------------------------------------

def chain_search_genstep(W, gens, Z, objs, qz):
    """all chains into Z, with each k_j spelled letter by letter (generators f/Z whose step leaves
    the exit set unchanged; by monotonicity this is the same as E(Q_j k_j) = E(Q_j)).
    State: (P, map fixed so far on E(P), t).  Returns S (assembly -> marked realising word)."""
    by_dom = defaultdict(list)
    for i, g in enumerate(gens):
        by_dom[g[0]].append(i)
    QZZ = qobj(Z, Z)
    rec = {}
    q = deque()
    for X0 in objs:
        st = (ident(W, qobj(X0, Z)), frozenset(), 0)
        rec[st] = ()
        q.append(st)
    while q:
        st = q.popleft()
        P, partial, t = st
        X0, Wk = P[0][1], P[1][1]
        EP = exits(W, P)
        for i in by_dom[Wk]:
            f = gens[i]
            Q = comp(W, P, qz[i])
            EQ = exits(W, Q)
            if EQ == EP:
                nst = (Q, partial, t)
                letter = ('k', i)
            else:
                assert EP < EQ, 'exit sets not monotone'
                new = []
                for x in EQ - EP:
                    y0 = ap(W, P, corner(X0, Z, x))[3]
                    new.append((x, rebase(W, ap(W, f, y0), f[1], Z)))
                nst = (Q, partial | frozenset(new), t + 1)
                letter = ('g', i)
            if nst not in rec:
                rec[nst] = rec[st] + (letter,)
                q.append(nst)
    S = {}
    maxt = 0
    for (P, partial, t), letters in rec.items():
        maxt = max(maxt, t)
        if P[1] == QZZ:
            f = assemble(W, P[0][1], Z, P, partial)
            if f not in S:
                S[f] = letters
    return S, maxt, len(rec)


def chain_search_faithful(W, gens, Z, objs, Mp, qz):
    """the same chains, but with every k_j taken whole from M' = <Delta'_Z> (the recursive result)."""
    Mby_dom = defaultdict(list)
    for k in Mp:
        Mby_dom[k[0]].append(k)
    by_dom = defaultdict(list)
    for i, g in enumerate(gens):
        by_dom[g[0]].append(i)
    objset = {qobj(X, Z) for X in objs}
    QZZ = qobj(Z, Z)
    rec = {}
    q = deque()
    for P0, w in Mp.items():
        if P0[0] in objset and not exits(W, P0):
            st = (P0, frozenset(), 0)
            if st not in rec:
                rec[st] = tuple(('k', i) for i in w)
                q.append(st)
    succ = {}
    while q:
        st = q.popleft()
        P, partial, t = st
        X0, Wk = P[0][1], P[1][1]
        EP = exits(W, P)
        for i in by_dom[Wk]:
            f = gens[i]
            Q = comp(W, P, qz[i])
            EQ = exits(W, Q)
            if EQ == EP:
                continue            # g_j must be a jump
            new = []
            for x in EQ - EP:
                y0 = ap(W, P, corner(X0, Z, x))[3]
                new.append((x, rebase(W, ap(W, f, y0), f[1], Z)))
            npartial = partial | frozenset(new)
            sq = succ.get(Q)
            if sq is None:
                sq = []
                for k in Mby_dom[Q[1]]:
                    Pk = comp(W, Q, k)
                    if exits(W, Pk) == EQ:
                        sq.append((Pk, k))
                succ[Q] = sq
            for Pk, k in sq:
                nst = (Pk, npartial, t + 1)
                if nst not in rec:
                    rec[nst] = rec[st] + (('g', i),) + tuple(('k', j) for j in Mp[k])
                    q.append(nst)
    S = {}
    maxt = 0
    for (P, partial, t), letters in rec.items():
        maxt = max(maxt, t)
        if P[1] == QZZ:
            f = assemble(W, P[0][1], Z, P, partial)
            if f not in S:
                S[f] = letters
    return S, maxt, len(rec)


def find_escapes(W, gens, S, Z, limit=1):
    """pairs (s, i) with s in S (target Z), gens[i] : Z -> W', and s gens[i] not in S (at most limit).
    S into W' is S into Z moved by a permutation sending Z to W' (S is equivariant)."""
    outs = [i for i, g in enumerate(gens) if g[0] == Z]
    back = {}
    for i in outs:
        Wc = gens[i][1]
        if Wc not in back:
            back[Wc] = invert(extend_perm(W, key_map(Z, Wc)))
    found = []
    for s in S:
        for i in outs:
            sg = comp(W, s, gens[i])
            if actm(W, sg, back[gens[i][1]]) not in S:
                found.append((s, i))
                if len(found) >= limit:
                    return found
    return found


def find_escape(W, gens, S, Z):
    r = find_escapes(W, gens, S, Z, 1)
    return r[0] if r else None


def all_escapes_c5(W, sy, S, Z, qc, limit=400):
    """C5 and SEED on every escaping pair (s, g) (up to limit), not only the first one."""
    st = defaultdict(int)
    for s, gi in find_escapes(W, sy.gens, S, Z, limit):
        u = tuple(i for _, i in S[s])
        cands, fc, fc2 = c5_candidates(W, sy.gens, u, s[0], Z, gi, qc)
        rows = [(name, is_canonical(W, m), m, w) for name, m, w in cands]
        st['escapes'] += 1
        st['phi_u = s'] += rows[0][2] == s
        bad = [r for r in rows if not r[1]]
        if not bad:
            st['C5 VIOLATED (no non-canonical candidate)'] += 1
            continue
        st['first non-canonical: ' + bad[0][0].split(' after')[0]] += 1
        # which kinds of candidate fail: phi_u, a suffix of u, phi_ug, a suffix of ug
        kinds = {r[0].split(' after')[0] for r in bad}
        sig = '/'.join(k for k in ('phi_u', 'suffix of u', 'phi_ug', 'suffix of ug') if k in kinds)
        st['non-canonical kinds = ' + sig] += 1
        try:
            T = seed(W, sy.gens, sy.gidx, sy.gsupp, bad[0][2], bad[0][3], [])
        except PoolTooSmall:
            st['seed: pool too small'] += 1
            continue
        f2 = compose_word(W, sy.gens, T.word, T.f[0])
        tr, lk = trap_or_leak(W, T.f, T.x, T.A, refine_supp(W, T.f, T.ssup | atoms(T.f[0])))
        st['seed verified (in <Delta>, trap or leak)'] += (f2 == T.f) and (tr or lk)
        st['seed went through Step 2'] += any('Step 2' in line for line in T.path)
    return dict(st)


def c5_candidates(W, gens, u, X0, Z, gi, qc):
    """the morphisms of claim C5: phi_u, the post-jump suffixes of u (w.r.t. Z), phi_{ug}, and the
    post-jump suffixes of ug (w.r.t. cod g)."""
    out = []
    jumps, fc, _ = chain_of_word(W, gens, u, X0, Z, qc)
    out.append(('phi_u', compose_word(W, gens, u, X0), u))
    for pos in jumps:
        w = u[pos + 1:]
        out.append(('suffix of u after its jump at letter %d' % pos,
                    compose_word(W, gens, w, gens[u[pos]][1]), w))
    ug = u + (gi,)
    Wc = gens[gi][1]
    jumps2, fc2, _ = chain_of_word(W, gens, ug, X0, Wc, qc)
    out.append(('phi_ug', compose_word(W, gens, ug, X0), ug))
    for pos in jumps2:
        w = ug[pos + 1:]
        out.append(('suffix of ug after its jump at letter %d' % pos,
                    compose_word(W, gens, w, gens[ug[pos]][1]), w))
    return out, fc, fc2


# ----------------------------------------------------------------------------------------------
# SATURATE: case 0 and case 4 only
# ----------------------------------------------------------------------------------------------

class System:
    def __init__(self, name, gens, gsupp, objs):
        self.name, self.gens, self.gsupp, self.objs = name, gens, gsupp, objs
        self.gidx = {}
        for i, g in enumerate(gens):
            self.gidx.setdefault(g, i)


def short(key, n=60):
    s = repr(key)
    return s if len(s) <= n else s[:n - 3] + '...'


def saturate(W, sy, depth, opts, log):
    """returns {morphism: word} for <sy> (case 0: all of it; case 4: everything into the chosen Z),
    or raises Trap."""
    ind = '  ' * depth
    d = max(W.dim(X) for X in sy.objs)
    if d <= 0:
        M = closure(W, sy.gens, sy.objs, cap=opts.get('cap_base'))
        log.append(ind + '[%s] case 0 (dim <= 0): plain saturation, %d morphisms' % (sy.name, len(M)))
        return M
    return case4(W, sy, depth, opts, log)


def case4(W, sy, depth, opts, log):
    ind = '  ' * depth
    gens, gsupp, objs, gidx = sy.gens, sy.gsupp, sy.objs, sy.gidx
    info = opts.setdefault('info', {}).setdefault(depth, {})
    Z = opts.get('Z') if depth == 0 and opts.get('Z') else objs[0]
    # preconditions of case 4 that the generators must satisfy
    for X in objs:
        key_map(Z, X)                       # one orbit of objects (keys related by a permutation)
    for i, g in enumerate(gens):
        assert is_semicanonical(W, g, gsupp[i] | atoms(g[0]) | atoms(g[1])), 'generator not semi-canonical'
    log.append(ind + '[%s] case 4: %d objects, %d generators (truncated), dim %d, target Z = %s'
               % (sy.name, len(objs), len(gens), W.dim(Z), short(Z)))
    # the quotient Delta'_Z
    qz = [quot(W, g, Z) for g in gens]
    qc = {(i, Z): qz[i] for i in range(len(gens))}
    DZ, pre, seenq = [], [], {}
    for i, gq in enumerate(qz):
        if gq not in seenq:
            seenq[gq] = len(DZ)
            DZ.append(gq)
            pre.append(i)
    sysQ = System(sy.name + "'", DZ, [gsupp[pre[j]] | atoms(Z) for j in range(len(DZ))],
                  [qobj(X, Z) for X in objs])
    log.append(ind + "  Delta'_Z: %d distinct generators f/Z, objects of dim %d"
               % (len(DZ), max(W.dim(X) for X in sysQ.objs)))
    t0 = time.time()
    try:
        Mq = saturate(W, sysQ, depth + 1, opts, log)
    except Trap as T:
        word = tuple(pre[j] for j in T.word)
        log.append(ind + "  SATURATE(Delta') raised a trap/leak; LIFT")
        info['lift'] = True
        raise lift(W, gens, gidx, gsupp, Z, T.f, T.x, T.A, word, T.path)
    Mp = {k: tuple(pre[j] for j in w) for k, w in Mq.items()}
    Mprime = count_orbits(W, Mp.keys(), atoms(Z))
    info['M_prime_morphisms'] = len(Mp)
    info['M_prime'] = Mprime
    info['time_Mprime'] = time.time() - t0
    log.append(ind + "  M' = <Delta'_Z>: %d morphisms in %d orbits (stabiliser of supp Z), %.1fs"
               % (len(Mp), Mprime, time.time() - t0))
    # the chains and their assemblies
    t0 = time.time()
    S, maxt, nst = chain_search_genstep(W, gens, Z, objs, qz)
    info.update(S=S, maxt=maxt, nstates=nst, time_chains=time.time() - t0, Z=Z, Mp=Mp, qc=qc)
    info['qpoints'] = max(len(W.elems(qobj(X, Z))) - 1 for X in objs)
    log.append(ind + '  chains: %d states, max number of jumps t = %d (bound M\'-1 = %d; at most %d non-bottom '
               'points in an X_0/Z), |S into Z| = %d, %.1fs'
               % (nst, maxt, Mprime - 1, info['qpoints'], len(S), time.time() - t0))
    if maxt > Mprime - 1:
        log.append(ind + '  !! C1 VIOLATED: t > M\' - 1')
        info['C1_violated'] = True
    if opts.get('faithful') and depth == 0 and len(Mp) <= opts.get('faithful_max', 10 ** 9):
        info['faithful_ran'] = True
        t0 = time.time()
        S2, maxt2, nst2 = chain_search_faithful(W, gens, Z, objs, Mp, qz)
        same = set(S2) == set(S)
        info['faithful_same'] = same and maxt2 == maxt
        log.append(ind + '  faithful chain search (each k_j taken whole from M\'): |S| = %d, max t = %d, '
                   'same S as letter-by-letter: %s, %.1fs' % (len(S2), maxt2, same, time.time() - t0))
    esc = find_escape(W, gens, S, Z)
    if esc is None:
        log.append(ind + '  check S.Delta in S: PASSES; return S')
        info['passed'] = True
        return S
    info['passed'] = False
    s, gi = esc
    u = tuple(i for _, i in S[s])
    X0 = s[0]
    log.append(ind + '  check S.Delta in S: FAILS at s : %s -> %s (a realising word of length %d) and g : %s -> %s'
               % (short(X0), short(Z), len(u), short(Z), short(gens[gi][1])))
    cands, fc, fc2 = c5_candidates(W, gens, u, X0, Z, gi, qc)
    rows = []
    for name, m, w in cands:
        can = is_canonical(W, m)
        rows.append((name, can, m, w))
        log.append(ind + '    C5 candidate %-45s length %2d  canonical: %s' % (name, len(w), can))
    info['c5_rows'] = [(r[0], r[1], len(r[3])) for r in rows]
    info['c5_phi_u_equals_s'] = rows[0][2] == s
    bad = [r for r in rows if not r[1]]
    if not bad:
        log.append(ind + '  !! C5 VIOLATED: no candidate is non-canonical')
        info['C5_violated'] = True
        raise AssertionError('C5 violated')
    name, _, m, w = bad[0]
    T = seed(W, gens, gidx, gsupp, m, w, ['SEED on the C5 candidate "%s"' % name])
    raise T


# ----------------------------------------------------------------------------------------------
# tests around a successful case 4
# ----------------------------------------------------------------------------------------------

def check_records(W, sy, S, Z, qc):
    """C2: every chain found is realised by its word u, chain(u) reads back the same jumps and the
    same assembly; and if phi_u and its post-jump suffixes act canonically, phi_u = f_c."""
    bad_jumps = bad_asm = bad_phi = hyp = 0
    for s, letters in S.items():
        u = tuple(i for _, i in letters)
        gpos = [k for k, (typ, _) in enumerate(letters) if typ == 'g']
        jumps, fc, _ = chain_of_word(W, sy.gens, u, s[0], Z, qc)
        bad_jumps += jumps != gpos
        bad_asm += fc != s
        phi = compose_word(W, sy.gens, u, s[0])
        ok = is_canonical(W, phi) and all(
            is_canonical(W, compose_word(W, sy.gens, u[p + 1:], sy.gens[u[p]][1])) for p in jumps)
        if ok:
            hyp += 1
            bad_phi += phi != s
    return dict(records=len(S), jumps_differ=bad_jumps, assembly_differs=bad_asm,
                hypothesis_holds=hyp, phi_differs_under_hypothesis=bad_phi)


def random_words(W, sy, Z, S, Mprime, rng, count, maxlen, qc):
    """C3 on random words into Z."""
    by_cod = defaultdict(list)
    for i, g in enumerate(sy.gens):
        by_cod[g[1]].append(i)
    st = dict(words=0, hypothesis_holds=0, mismatch_under_hypothesis=0, fc_not_in_S=0,
              t_over_bound=0, maxlen=0, max_t=0, mismatch_without_hypothesis=0, equal_without_hypothesis=0)
    for _ in range(count):
        L = rng.randint(0, maxlen)
        word = []
        cur = Z
        for _ in range(L):
            i = rng.choice(by_cod[cur])
            word.insert(0, i)
            cur = sy.gens[i][0]
        word = tuple(word)
        jumps, fc, _ = chain_of_word(W, sy.gens, word, cur, Z, qc)
        phi = compose_word(W, sy.gens, word, cur)
        hyp = is_canonical(W, phi) and all(
            is_canonical(W, compose_word(W, sy.gens, word[p + 1:], sy.gens[word[p]][1])) for p in jumps)
        st['words'] += 1
        st['maxlen'] = max(st['maxlen'], L)
        st['max_t'] = max(st['max_t'], len(jumps))
        st['t_over_bound'] += len(jumps) > Mprime - 1
        st['fc_not_in_S'] += fc not in S
        if hyp:
            st['hypothesis_holds'] += 1
            st['mismatch_under_hypothesis'] += phi != fc
        else:
            st['mismatch_without_hypothesis'] += phi != fc
            st['equal_without_hypothesis'] += phi == fc
    return st


def verify_trap(W, sy, T, log):
    X0 = T.f[0]
    f2 = compose_word(W, sy.gens, T.word, X0)
    in_closure = f2 == T.f
    tr, lk = trap_or_leak(W, T.f, T.x, T.A, refine_supp(W, T.f, T.ssup | atoms(T.f[0])))
    for line in T.path:
        log.append('    ' + line)
    log.append('  returned: endomorphism of %s, word of length %d over Delta (composes to it: %s)'
               % (short(X0), len(T.word), in_closure))
    log.append('  witness x = %r, A = %s, x f = %r;  trap: %s, leak: %s (checked against Def 5 directly)'
               % (T.x, sorted(T.A), ap(W, T.f, T.x), tr, lk))
    return in_closure and (tr or lk), tr, lk


def run_case4(W, sy, name, opts, rng, brute=True, words=300, maxlen=25, quiet=False):
    """SATURATE at the top level, then the checks.  Returns a summary dict."""
    log = []
    res = dict(name=name)
    t0 = time.time()
    try:
        S = saturate(W, sy, 0, opts, log)
        res['outcome'] = 'closed'
    except Trap as T:
        res['outcome'] = 'trap'
        ok, tr, lk = verify_trap(W, sy, T, log)
        res.update(trap_ok=ok, trap=tr, leak=lk, trap_len=len(T.word), path=T.path)
        S = None
    res['time'] = time.time() - t0
    info = opts.get('info', {}).get(0, {})
    res['info'] = info
    if S is None and opts.get('all_escapes') and 'S' in info:
        res['all_escapes'] = all_escapes_c5(W, sy, info['S'], info['Z'], info['qc'])
        log.append('  C5 + SEED on every escaping pair (s, g): %s' % res['all_escapes'])
    if S is not None:
        Z = info['Z']
        qc = info['qc']
        Mprime = info['M_prime']
        res['S_orbits'] = count_orbits(W, S.keys(), atoms(Z))
        res['records'] = check_records(W, sy, S, Z, qc)
        log.append('  C2 on the chain records: %s' % res['records'])
        res['words'] = random_words(W, sy, Z, S, Mprime, rng, words, maxlen, qc)
        log.append('  C3 on %d random words into Z: %s' % (words, res['words']))
        if brute:
            t1 = time.time()
            T = closure_into(W, sy.gens, Z, cap=opts.get('cap', 400000))
            res['T_size'] = len(T)
            res['S_equals_T'] = set(T) == set(S)
            res['T_orbits'] = count_orbits(W, T.keys(), atoms(Z))
            res['T_all_canonical'] = all(is_canonical(W, m) for m in T)
            res['T_trap'] = trap_search_endos(W, T, Z, sy.gsupp)
            log.append('  brute force: %d morphisms into Z in %d orbits (S: %d in %d orbits); S = brute force: %s; '
                       'all canonical: %s; trap/leak among End(Z): %s  (%.1fs)'
                       % (len(T), res['T_orbits'], len(S), res['S_orbits'], res['S_equals_T'],
                          res['T_all_canonical'], res['T_trap'] is not None, time.time() - t1))
            if not res['S_equals_T']:
                only_S = [m for m in S if m not in T]
                only_T = [m for m in T if m not in S]
                log.append('  !! S minus brute force: %d, brute force minus S: %d' % (len(only_S), len(only_T)))
    if not quiet:
        print('\n'.join(log))
    res['log'] = log
    return res


# ----------------------------------------------------------------------------------------------
# the examples
# ----------------------------------------------------------------------------------------------

def make_E1(N):
    """Section 4 running example: L_abc = {(b,x) : x != b} + {(a,c)}; L_abc -> L_{a'b'c'} with a' = b."""
    def be(key, P):
        _, a, b, c = key
        return [(b, x) for x in P if x != b] + [(a, c)]
    W = World(N, be)
    objs = [('L', a, b, c) for a, b, c in itertools.permutations(W.P, 3)]
    gens, gsupp = [], []
    for a, b, c in itertools.permutations(W.P, 3):
        for b2, c2 in itertools.permutations([x for x in W.P if x != b], 2):
            a2 = b

            def fn(pt, a=a, b=b, c=c, a2=a2, b2=b2, c2=c2):
                if pt == (a, c):
                    return (b2, a2)
                if pt[1] == b2:
                    return (a2, c2)
                return (b2, pt[1])
            gens.append(mk(W, ('L', a, b, c), ('L', a2, b2, c2), fn))
            gsupp.append(frozenset((a, b, c, b2, c2)))
    return W, System('E1', gens, gsupp, objs)


def make_E2(N):
    """X = A^(2) + {top}; e_bc : top -> (b,c), fixing the pairs."""
    def be(key, P):
        return [(x, y) for x in P for y in P if x != y] + ['top']
    W = World(N, be)
    X = ('E2',)
    gens, gsupp = [], []
    for b, c in itertools.permutations(W.P, 2):
        gens.append(mk(W, X, X, lambda pt, b=b, c=c: (b, c) if pt == 'top' else pt))
        gsupp.append(frozenset((b, c)))
    return W, System('E2', gens, gsupp, [X])


def make_E3(N):
    """objects A minus {a}; t_ab : A-{a} -> A-{b} sends b to a and fixes the rest."""
    def be(key, P):
        return [x for x in P if x != key[1]]
    W = World(N, be)
    objs = [('Am', a) for a in W.P]
    gens, gsupp = [], []
    for a, b in itertools.permutations(W.P, 2):
        gens.append(mk(W, ('Am', a), ('Am', b), lambda x, a=a, b=b: a if x == b else x))
        gsupp.append(frozenset((a, b)))
    return W, System('E3', gens, gsupp, objs)


def make_E4(N):
    """X = A + {bot}; del_a sends a to bot."""
    def be(key, P):
        return list(P) + ['botX']
    W = World(N, be)
    X = ('E4',)
    gens = [mk(W, X, X, lambda x, a=a: 'botX' if x == a else x) for a in W.P]
    return W, System('E4', gens, [frozenset((a,)) for a in W.P], [X])


def make_E5(N, variant='E5'):
    """X = A^(2) + A + {bot}.  E5: d_a sends the atom a to bot.  E6: d_ab sends the atom a to the pair (a, b)."""
    def be(key, P):
        return [(x, y) for x in P for y in P if x != y] + list(P) + ['botX']
    W = World(N, be)
    X = ('E5',)
    gens, gsupp = [], []
    if variant == 'E5':
        for a in W.P:
            gens.append(mk(W, X, X, lambda x, a=a: 'botX' if x == a else x))
            gsupp.append(frozenset((a,)))
    else:
        for a, b in itertools.permutations(W.P, 2):
            gens.append(mk(W, X, X, lambda x, a=a, b=b: (a, b) if x == a else x))
            gsupp.append(frozenset((a, b)))
    return W, System(variant, gens, gsupp, [X])


def make_E7(N):
    """X_c = {c} x A (tagged copies of A, supp {c}); f_ab : X_a -> X_b sends the point b to a and
    fixes every other point.  Found by the random family: an escape (s, g) where phi_u and phi_ug both
    act canonically and only a post-jump suffix of ug does not."""
    def be(key, P):
        return [(key[1], u) for u in P]
    W = World(N, be)
    objs = [('T', c) for c in W.P]
    gens, gsupp = [], []
    for a, b in itertools.permutations(W.P, 2):
        gens.append(mk(W, ('T', a), ('T', b), lambda x, a=a, b=b: (b, a) if x[1] == b else (b, x[1])))
        gsupp.append(frozenset((a, b)))
    return W, System('E7', gens, gsupp, objs)


def demo_E7(W, sy, rng):
    opts = {'faithful': True, 'all_escapes': True}
    run_case4(W, sy, 'E7', opts, rng)
    S = opts['info'][0]['S']
    gi = {(g[0][1], g[1][1]): i for i, g in enumerate(sy.gens)}
    u = (gi[(0, 1)], gi[(1, 0)])
    g = gi[(0, 2)]
    Z = ('T', 0)
    qc = {}
    cands, fc, fc2 = c5_candidates(W, sy.gens, u, Z, Z, g, qc)
    print('  the pair s = f_01 f_10 : X_0 -> X_0, g = f_02 : X_0 -> X_2:')
    for name, m, w in cands:
        print('    %-45s canonical: %s' % (name, is_canonical(W, m)))
    phi_ug = cands[[c[0] for c in cands].index('phi_ug')][1]
    back = invert(extend_perm(W, key_map(Z, ('T', 2))))
    print('    phi_u = f_chain(u): %s;  phi_ug = f_chain(ug): %s;  s in S: %s;  s g in S: %s'
          % (cands[0][1] == fc, phi_ug == fc2, cands[0][1] in S, actm(W, phi_ug, back) in S))
    for x in W.elems(Z):
        if ap(W, phi_ug, x) != ap(W, fc2, x):
            print('    at x = %r: phi_ug gives %r, the assembly gives %r' % (x, ap(W, phi_ug, x), ap(W, fc2, x)))


# ----------------------------------------------------------------------------------------------
# random case-4 systems
# ----------------------------------------------------------------------------------------------

def make_random(rng, N, spec=None):
    """one orbit of strong objects of dimension 1, and 1-2 equivariant families of semi-canonical
    generators (generic points are rebased by construction; the other points go anywhere allowed).
      shape 'tag'  : X_c = {c} x (A x copies + consts), c in A^(k), k in {0, 1, 2};
      shape 'minus': X_c = (A - {c}) x copies + consts.
    A family: s parameters p in A^(s); the source tag is p at positions src, the target tag p at tgt;
    the table says where (p_j, copy) and each constant go."""
    if spec is None:
        shape = rng.choice(['tag', 'tag', 'minus'])
        k = 1 if shape == 'minus' else rng.choice([0, 1, 1, 2])
        m = rng.choice([1, 1, 2])
        r = rng.choice([0, 1, 1, 2])
        if m == 2 and r == 2:
            r = 1
        nfam = rng.choice([1, 1, 2])
        qid = rng.choice([0.0, 0.4, 0.7, 0.9])
        fams = []
        for _ in range(nfam):
            s = rng.randint(max(k, 1), max(k, 1) + 2) if k < 2 else rng.choice([2, 2, 3])
            src = tuple(rng.sample(range(s), k))
            tgt = tuple(rng.sample(range(s), k))
            ins = []
            for j in range(s):
                if shape == 'minus' and j == src[0]:
                    continue
                for ci in range(m):
                    ins.append(('pt', j, ci))
            ins += [('k', ck) for ck in range(r)]
            outs = []
            for j in range(s):
                if shape == 'minus' and j == tgt[0]:
                    continue
                for ci in range(m):
                    outs.append(('pt', j, ci))
            outs += [('k', ck) for ck in range(r)]
            table = {}
            for inp in ins:
                if rng.random() < qid and inp in outs:
                    table[inp] = inp
                else:
                    table[inp] = rng.choice(outs)
            fams.append((s, src, tgt, table))
        spec = (shape, k, m, r, tuple((s, src, tgt, tuple(sorted(table.items()))) for s, src, tgt, table in fams))
    shape, k, m, r, fams = spec
    copies = ['i%d' % j for j in range(m)]
    consts = ['k%d' % j for j in range(r)]
    if shape == 'tag':
        def be(key, P):
            c = key[1:]
            return [(c, (u, ci)) for u in P for ci in copies] + [(c, ck) for ck in consts]

        def okey(c):
            return ('R',) + tuple(c)
        objs = [okey(c) for c in itertools.permutations(range(N), k)]
    else:
        def be(key, P):
            c = key[1]
            return [(u, ci) for u in P if u != c for ci in copies] + list(consts)

        def okey(c):
            return ('R', c[0])
        objs = [okey((c,)) for c in range(N)]
    W = World(N, be)
    gens, gsupp = [], []
    for s, src, tgt, table in fams:
        table = dict(table)
        for p in itertools.permutations(W.P, s):
            c = tuple(p[j] for j in src)
            d = tuple(p[j] for j in tgt)

            def out(o, d=d, p=p):
                if o[0] == 'pt':
                    pt = (p[o[1]], copies[o[2]])
                    return (d, pt) if shape == 'tag' else pt
                return (d, consts[o[1]]) if shape == 'tag' else consts[o[1]]

            def fn(x, p=p, d=d, out=out, table=table):
                y = x[1] if shape == 'tag' else x
                if isinstance(y, str):
                    return out(table[('k', consts.index(y))])
                u, ci = y
                if u in p:
                    return out(table[('pt', p.index(u), copies.index(ci))])
                return (d, y) if shape == 'tag' else y
            gens.append(mk(W, okey(c), okey(d), fn))
            gsupp.append(frozenset(p))
    return W, System('R', gens, gsupp, objs), spec


class TrialTimeout(Exception):
    pass


def run_random(trials, seed, N, words=60, verbose=False, budget=60):
    rng = random.Random(seed)
    tally = defaultdict(int)
    problems = []
    passed_specs = []
    t_start = time.time()
    hist_t_closed = defaultdict(int)
    hist_orbits_closed = defaultdict(int)
    hist_t_all = defaultdict(int)
    esc_tot = defaultdict(int)
    def on_alarm(signum, frame):
        raise TrialTimeout()
    signal.signal(signal.SIGALRM, on_alarm)
    for trial in range(trials):
        W, sy, spec = make_random(rng, N)
        opts = {'faithful': True, 'faithful_max': 15000, 'cap': 300000, 'all_escapes': True}
        t_trial = time.time()
        signal.alarm(budget)
        try:
            try:
                res = run_case4(W, sy, 'R%d' % trial, opts, rng, brute=True, words=words, maxlen=20,
                                quiet=not verbose)
            except PoolTooSmall as e:
                # same system, one or two atoms more
                tally['pool too small at N'] += 1
                res = None
                for N2 in (N + 1, N + 2):
                    W2, sy2, _ = make_random(rng, N2, spec)
                    opts = {'cap': 300000, 'cap_base': 600000, 'all_escapes': True}
                    try:
                        res = run_case4(W2, sy2, 'R%d@%d' % (trial, N2), opts, rng, brute=True, words=words,
                                        maxlen=20, quiet=not verbose)
                        tally['pool too small at N, resolved at N+%d' % (N2 - N)] += 1
                        break
                    except PoolTooSmall:
                        continue
                if res is None:
                    tally['pool too small at N, N+1, N+2'] += 1
                    problems.append((trial, spec, 'PoolTooSmall at N, N+1, N+2: %s' % e))
                    continue
        except CapExceeded as e:
            tally['cap exceeded'] += 1
            problems.append((trial, spec, 'CapExceeded %s' % e))
            continue
        except TrialTimeout:
            tally['timeout (%ds)' % budget] += 1
            problems.append((trial, spec, 'timeout'))
            print('  trial %3d: timeout' % trial, flush=True)
            continue
        except AssertionError as e:
            tally['ASSERTION FAILED'] += 1
            problems.append((trial, spec, 'AssertionError: %s' % e))
            continue
        finally:
            signal.alarm(0)
        print('  trial %3d: %-6s %5.1fs' % (trial, res['outcome'], time.time() - t_trial), flush=True)
        info = res['info']
        tally['faithful search ran'] += bool(info.get('faithful_ran'))
        tally['faithful search ran, same S and max t'] += bool(info.get('faithful_same'))
        tally['C1 violated'] += bool(info.get('C1_violated'))
        if 'maxt' in info:
            hist_t_all[info['maxt']] += 1
            tally['t <= points of X_0/Z'] += info['maxt'] <= info['qpoints']
        for k_, v_ in res.get('all_escapes', {}).items():
            esc_tot[k_] += v_
        if res['outcome'] == 'closed':
            hist_t_closed[info['maxt']] += 1
            hist_orbits_closed[res['S_orbits']] += 1
            tally['closed'] += 1
            tally['closed, S = brute force'] += bool(res.get('S_equals_T'))
            tally['closed, brute force all canonical'] += bool(res.get('T_all_canonical'))
            tally['closed, trap/leak in End(Z)'] += res.get('T_trap') is not None
            rc = res['records']
            tally['C2 jump/assembly mismatches'] += rc['jumps_differ'] + rc['assembly_differs']
            tally['C2 phi_u != f_c under hypothesis'] += rc['phi_differs_under_hypothesis']
            passed_specs.append(spec)
            if not res.get('S_equals_T'):
                problems.append((trial, spec, 'closed but S != brute force'))
        else:
            tally['trap'] += 1
            tally['trap verified'] += bool(res['trap_ok'])
            if info.get('lift'):
                tally['trap via LIFT'] += 1
            if not res['trap_ok']:
                problems.append((trial, spec, 'trap not verified'))
            rows = info.get('c5_rows')
            if rows is not None:
                tally['trap via C5'] += 1
                tally['C5: phi_u = s'] += bool(info.get('c5_phi_u_equals_s'))
                first = [r for r in rows if not r[1]][0][0]
                tally['C5 first non-canonical: ' + first.split(' after')[0]] += 1
            tally['trap: SEED went through Step 2'] += any('Step 2' in line for line in res['path'])
        if verbose:
            print(spec)
        tally['steps (trials completed)'] += 1
    extra = dict(max_t_closed=dict(hist_t_closed), S_orbits_closed=dict(hist_orbits_closed),
                 max_t_all=dict(hist_t_all), all_escapes=dict(esc_tot))
    return tally, problems, passed_specs, time.time() - t_start, extra


def c3_on_trap_systems(trials, seed, N, words=80):
    """C3 does not need S.Delta in S: test phi_u = f_chain(u) under its hypothesis in every random system,
    including those where SATURATE raises."""
    rng = random.Random(seed)
    agg = defaultdict(int)
    for trial in range(trials):
        W, sy, spec = make_random(rng, N)
        Z = sy.objs[0]
        qc = {}
        by_cod = defaultdict(list)
        for i, g in enumerate(sy.gens):
            by_cod[g[1]].append(i)
        for _ in range(words):
            L = rng.randint(0, 15)
            word = []
            cur = Z
            for _ in range(L):
                i = rng.choice(by_cod[cur])
                word.insert(0, i)
                cur = sy.gens[i][0]
            word = tuple(word)
            jumps, fc, _ = chain_of_word(W, sy.gens, word, cur, Z, qc)
            phi = compose_word(W, sy.gens, word, cur)
            hyp = is_canonical(W, phi) and all(
                is_canonical(W, compose_word(W, sy.gens, word[p + 1:], sy.gens[word[p]][1])) for p in jumps)
            agg['words'] += 1
            agg['hypothesis holds'] += hyp
            agg['mismatch under hypothesis'] += hyp and phi != fc
            agg['hypothesis fails'] += not hyp
            agg['hypothesis fails, phi != f_c'] += (not hyp) and phi != fc
    return dict(agg)


# ----------------------------------------------------------------------------------------------
# main
# ----------------------------------------------------------------------------------------------

def main(argv):
    args = [a for a in argv if not a.startswith('--')]
    kv = {}
    for a in argv:
        if a.startswith('--'):
            k, _, v = a[2:].partition('=')
            kv[k] = v
    # also accept "--N 7" style
    for j, a in enumerate(argv):
        if a.startswith('--') and '=' not in a and j + 1 < len(argv) and not argv[j + 1].startswith('--'):
            kv[a[2:]] = argv[j + 1]
            if argv[j + 1] in args:
                args.remove(argv[j + 1])
    which = args or ['all']
    if 'all' in which:
        which = ['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'random']
    seed_ = int(kv.get('seed', 1))
    rng = random.Random(seed_)
    Nover = int(kv['N']) if 'N' in kv else None
    for ex in which:
        print('=' * 100)
        if ex == 'E1':
            N = Nover or 8
            print('E1  (section 4 running example), pool N = %d' % N)
            W, sy = make_E1(N)
            opts = {'faithful': N <= 6}
            run_case4(W, sy, 'E1', opts, rng, brute=True, words=400, maxlen=30)
        elif ex == 'E2':
            N = Nover or 6
            print('E2  (A^(2) + {top}, e_bc), pool N = %d' % N)
            W, sy = make_E2(N)
            run_case4(W, sy, 'E2', {'faithful': True}, rng)
        elif ex == 'E3':
            N = Nover or 7
            print('E3  (t_ab : A-{a} -> A-{b}), pool N = %d' % N)
            W, sy = make_E3(N)
            run_case4(W, sy, 'E3', {'faithful': True}, rng)
        elif ex == 'E4':
            N = Nover or 5
            print('E4  (del_a on A + {bot}), pool N = %d' % N)
            W, sy = make_E4(N)
            run_case4(W, sy, 'E4', {'faithful': True}, rng)
        elif ex in ('E5', 'E6'):
            N = Nover or 5
            print('%s  (X = A^(2) + A + {bot}; %s), pool N = %d'
                  % (ex, 'd_a : a -> bot' if ex == 'E5' else 'd_ab : a -> (a, b)', N))
            W, sy = make_E5(N, ex)
            run_case4(W, sy, ex, {'faithful': True}, rng)
        elif ex == 'E7':
            N = Nover or 6
            print('E7  (X_c = {c} x A; f_ab sends b to a), pool N = %d' % N)
            W, sy = make_E7(N)
            demo_E7(W, sy, rng)
        elif ex == 'random':
            N = Nover or 6
            trials = int(kv.get('trials', 150))
            print('random case-4 systems: %d trials, pool N = %d, seed %d' % (trials, N, seed_))
            tally, problems, passed, dt, extra = run_random(trials, seed_, N, budget=int(kv.get('budget', 60)))
            for k in sorted(tally):
                print('  %-45s %d' % (k, tally[k]))
            print('  histogram of max t, closed systems:      %s' % sorted(extra['max_t_closed'].items()))
            print('  histogram of max t, all systems:         %s' % sorted(extra['max_t_all'].items()))
            print('  histogram of orbits of S, closed systems: %s' % sorted(extra['S_orbits_closed'].items()))
            print('  C5 + SEED on every escaping pair, totals: %s' % extra['all_escapes'])
            print('  problems: %d' % len(problems))
            for p in problems[:20]:
                print('   ', p)
            print('  time %.1fs' % dt)
            # recheck the closed ones one atom larger
            if passed and kv.get('recheck', '1') == '1':
                N2 = N + 1
                agree = disagree = other = 0
                for spec in passed:
                    W, sy, _ = make_random(rng, N2, spec)
                    signal.alarm(int(kv.get('budget', 60)))
                    try:
                        res = run_case4(W, sy, 'recheck', {'cap': 400000, 'cap_base': 600000}, rng, brute=True,
                                        words=20, quiet=True)
                    except (PoolTooSmall, CapExceeded, AssertionError, TrialTimeout):
                        other += 1
                        continue
                    finally:
                        signal.alarm(0)
                    if res['outcome'] == 'closed' and res.get('S_equals_T'):
                        agree += 1
                    else:
                        disagree += 1
                print('  recheck of the %d closed systems at N = %d: closed and S = brute force: %d; '
                      'otherwise: %d; errors/caps/timeouts: %d' % (len(passed), N2, agree, disagree, other))
            c3 = c3_on_trap_systems(min(trials, 100), seed_ + 1000, N)
            print('  C3 on random words in random systems (closed or not): %s' % c3)
        else:
            print('unknown example', ex)


if __name__ == '__main__':
    main(sys.argv[1:])
