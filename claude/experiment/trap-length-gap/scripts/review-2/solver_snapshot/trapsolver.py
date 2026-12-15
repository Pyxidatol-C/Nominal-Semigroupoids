#!/usr/bin/env python3
"""trapsolver: exact shortest traps (and leaks) of orbit-finite monoids over the equality atoms.

Setting (v5 notation).  Q is an equivariant orbit-finite set, given as a disjoint union of
*kinds*: a kind K of arity k is a tagged copy of A^(k) (injective k-tuples of atoms), optionally
quotiented by a group G of permutations of the k coordinates (e.g. G = Sym(2) gives 2-sets).
A point is (K, t) with t a tuple of atoms; for a kind with symmetry G the point is the G-class
of t, stored as its lexicographically least representative.

Sigma is given by finitely many *generator orbits* (p, rule): for each injective p-tuple of
atoms b = (b_1..b_p), f_b : Q -> Q is the map  x |-> rule(b, x).  The rule must be equivariant
(its value depends only on the equality type of (x, b), and it uses no atoms outside x and b);
check_rule() tests this.  Atoms are Python ints; the solver passes negative ints for atoms
outside its reference set R, so a rule must compare atoms only by equality.

Main entry point:

    shortest_trap(Q, gens, leaks=False)

returns a Result with
    .length   the least j such that some f_1...f_j (f_i in Sigma) is a trap   (leaks=False)
              or a trap or a leak (leaks=True);  math.inf if there is none, in which case
              <Sigma> is orbit-finite (v5 main theorem, with the leak-to-trap lemma of Q1
              when leaks=False);
    .kind     'trap' or 'leak';
    .word     an optimal word: list of (generator index, params tuple);
    .x, .A    a witness (x, A);
    .xw       the image x w;
    .y0, .z0  the generic points used by the search (y0 in #_B Orbit_A(x), z0 in #_B Orbit_A(xw),
              B = all parameters of the word), both fixed by w;
    .states   the number of states the search visited.
The word and witness are re-checked by check_trap / check_leak (independent of the search).

Method (proved in ../../4-solver-and-experiments.md, section 1): a level-synchronous BFS over the
union, over finitely many initial configurations c = (x, A, y0, z0), of the finite graphs whose
vertices are the R_c-orbits of runs (x_t, y_t, z_t), R_c = supp(x) u supp(y0) u supp(z0), and
whose edges apply generators whose parameters avoid the free atoms F_c = supp_A(y0) u supp_A(z0).
"""
import itertools, math, collections

__all__ = ['Q', 'shortest_trap', 'shortest_trap_par', 'check_trap', 'check_leak', 'check_rule', 'apply_word',
           'TableRule', 'eq_types', 'Result']


# ----------------------------------------------------------------------------------------------
# the equivariant set Q
# ----------------------------------------------------------------------------------------------
class Q:
    """Q({'P': 2, 'S': 1, 'bot': 0})  or with symmetry  Q({'E': (2, [(1, 0)])}).

    A kind is name -> arity, or name -> (arity, generators of a group of coordinate
    permutations); a permutation g acts on tuples by t |-> (t[g[0]], ..., t[g[k-1]])."""

    def __init__(self, kinds):
        if isinstance(kinds, Q):
            kinds = kinds.spec
        self.spec = dict(kinds)
        self.kinds = {}
        for K, v in kinds.items():
            if isinstance(v, int):
                ar, gens = v, []
            else:
                ar, gens = v
            G = _close_group(ar, [tuple(g) for g in gens])
            self.kinds[K] = (ar, G)
        self.sym = any(len(G) > 1 for ar, G in self.kinds.values())
        self.dim = max(ar for ar, G in self.kinds.values())
        self.n = len(self.kinds)          # number of orbits of Q

    def arity(self, K):
        return self.kinds[K][0]

    def canon_point(self, pt):
        K, t = pt
        G = self.kinds[K][1]
        if len(G) == 1:
            return pt
        return (K, min(tuple(t[i] for i in g) for g in G))

    def reps(self, pt):
        """all representatives of the G-class of pt"""
        K, t = pt
        return [(K, tuple(t[i] for i in g)) for g in self.kinds[K][1]]

    def valid(self, pt):
        if not (isinstance(pt, tuple) and len(pt) == 2 and pt[0] in self.kinds):
            return False
        K, t = pt
        return isinstance(t, tuple) and len(t) == self.kinds[K][0] and len(set(t)) == len(t)


def _close_group(ar, gens):
    e = tuple(range(ar))
    G = {e}
    todo = [e]
    while todo:
        g = todo.pop()
        for h in gens:
            gh = tuple(g[h[i]] for i in range(ar))
            if gh not in G:
                G.add(gh)
                todo.append(gh)
    return tuple(sorted(G))


# ----------------------------------------------------------------------------------------------
# rules given by tables on equality types
# ----------------------------------------------------------------------------------------------
def eq_types(k, p):
    """equality types of (x, b) with x in A^(k), b in A^(p): tuples t of length k, t[i] = j if
    x_i = b_j and None if x_i is none of the b's (then x_i is 'free')."""
    out = []

    def rec(pref, used):
        if len(pref) == k:
            out.append(tuple(pref))
            return
        rec(pref + [None], used)
        for j in range(p):
            if j not in used:
                rec(pref + [j], used | {j})
    rec([], frozenset())
    return out


def ref_options(Qs, K, ty, p):
    """the possible images of a point of kind K and type ty under a rule with p parameters:
    (K', refs) with refs an injective tuple over the atoms of x and b.  A ref is ('x', i) for a free
    coordinate i, or ('b', j) for a parameter (a coordinate equal to b_j is referred to as ('b', j))."""
    atoms = [('x', i) for i, t in enumerate(ty) if t is None] + [('b', j) for j in range(p)]
    out = []
    for K2, (ar2, G2) in Qs.kinds.items():
        seen = set()
        for refs in itertools.permutations(atoms, ar2):
            if len(G2) > 1:              # identify images that are the same G2-class
                key = min(tuple(refs[i] for i in g) for g in G2)
                if key in seen:
                    continue
                seen.add(key)
            out.append((K2, tuple(refs)))
    return out


class TableRule:
    """A rule given by a table  {(K, type): (K', refs)}  (see eq_types, ref_options).
    Missing entries mean 'identity' (allowed only if the type has no parameter coordinate, or the
    identity image is expressible, which it always is: coordinate i = b_j is ('b', j))."""

    def __init__(self, Qs, p, table, name='f'):
        self.Q = Q(Qs)
        self.p = p
        self.table = dict(table)
        self.name = name

    def image_spec(self, K, ty):
        s = self.table.get((K, ty))
        if s is None:   # identity
            s = (K, tuple(('x', i) if t is None else ('b', t) for i, t in enumerate(ty)))
        return s

    def __call__(self, b, pt):
        K, t = pt
        pos = {a: j for j, a in enumerate(b)}
        ty = tuple(pos.get(a) for a in t)
        K2, refs = self.image_spec(K, ty)
        return self.Q.canon_point((K2, tuple(t[i] if w == 'x' else b[i] for (w, i) in refs)))

    def __repr__(self):
        return 'TableRule(%r, p=%d)' % (self.name, self.p)

    def describe(self, only_changes=False):
        """human-readable rule table: x0, x1, .. are the coordinates, b0, b1, .. the parameters"""
        lines = []
        for K, (ar, G) in self.Q.kinds.items():
            for ty in eq_types(ar, self.p):
                if len(G) > 1 and min(tuple(ty[i] if ty[i] is not None else -1 for i in g)
                                      for g in G) != tuple(-1 if v is None else v for v in ty):
                    continue
                K2, refs = self.image_spec(K, ty)
                lhs = '%s(%s)' % (K, ','.join('x%d' % i if t is None else 'b%d' % t
                                              for i, t in enumerate(ty)))
                rhs = '%s(%s)' % (K2, ','.join(('x%d' if w == 'x' else 'b%d') % i for w, i in refs))
                if only_changes and lhs == rhs:
                    continue
                lines.append('%s -> %s' % (lhs, rhs))
        return lines


def check_rule(Qs, p, rule, trials=None):
    """Check that `rule` is a well-defined equivariant rule on Q with p parameters: on every
    equality type of (x, b) its value is a valid point, uses only atoms of x and b, and commutes
    with renamings (tested on two disjoint realisations of each type and, for kinds with
    symmetry, on every representative of the class).  Raises AssertionError on failure."""
    Qs = Q(Qs)
    for K, (ar, G) in Qs.kinds.items():
        for ty in eq_types(ar, p):
            for base in (100, 200):
                b = tuple(base + 50 + j for j in range(p))
                t = tuple(b[ty[i]] if ty[i] is not None else base + i for i in range(ar))
                outs = set()
                for rep in Qs.reps((K, t)):
                    y = rule(b, rep)
                    assert Qs.valid(y), ('invalid image', K, ty, y)
                    assert set(y[1]) <= set(t) | set(b), ('image uses foreign atoms', K, ty, y)
                    outs.add(Qs.canon_point(y))
                assert len(outs) == 1, ('rule not invariant under the symmetry of', K, ty, outs)
                y = outs.pop()
                if base == 100:
                    y100 = (y[0], tuple(a + 100 for a in y[1]))
                else:
                    assert Qs.canon_point(y100) == y, ('rule not equivariant at', K, ty)
    return True


def apply_word(Qs, gens, word, pt):
    Qs = Q(Qs) if not isinstance(Qs, Q) else Qs
    for gi, b in word:
        pt = Qs.canon_point(gens[gi][1](tuple(b), pt))
    return pt


# ----------------------------------------------------------------------------------------------
# definitional checkers (independent of the search)
# ----------------------------------------------------------------------------------------------
def _generic_copy(pt, A, avoid):
    """a point of Orbit_A(pt) whose atoms outside A avoid `avoid` (fresh large ints)"""
    K, t = pt
    m = (max([abs(a) for a in avoid] + [abs(a) for a in t] + [0]) + 1) * 7 + 10**6
    out = []
    for i, a in enumerate(t):
        out.append(a if a in A else m + i)
    return (K, tuple(out))


def check_trap(Qs, gens, word, x, A):
    """Is w = word a trap witnessed by (x, A)?  By the Fixing Lemma (a)(iv) it suffices that w fixes
    one point of #_B Orbit_A(x) and one of #_B Orbit_A(xw), for B = all parameters of w
    (B contains supp(w)), and xw != x.  Returns (bool, reason)."""
    Qs = Q(Qs) if not isinstance(Qs, Q) else Qs
    x = Qs.canon_point(x)
    A = set(A)
    B = set(a for _, b in word for a in b)
    if not word:
        return False, 'empty word'
    xw = apply_word(Qs, gens, word, x)
    if xw == x:
        return False, 'x w = x'
    y = Qs.canon_point(_generic_copy(x, A, B | A | set(x[1]) | set(xw[1])))
    if apply_word(Qs, gens, word, y) != y:
        return False, 'w does not generically fix Orbit_A(x)'
    z = Qs.canon_point(_generic_copy(xw, A, B | A | set(x[1]) | set(xw[1]) | set(y[1])))
    if apply_word(Qs, gens, word, z) != z:
        return False, 'w does not generically fix Orbit_A(xw)'
    return True, 'trap, x w = %r' % (xw,)


def check_leak(Qs, gens, word, x, A):
    """Is w a leak witnessed by (x, A)?  (w generically fixes Orbit_A(x), and an atom of
    supp_A(x) is missing from supp(xw).)  Returns (bool, reason)."""
    Qs = Q(Qs) if not isinstance(Qs, Q) else Qs
    x = Qs.canon_point(x)
    A = set(A)
    B = set(a for _, b in word for a in b)
    if not word:
        return False, 'empty word'
    xw = apply_word(Qs, gens, word, x)
    lost = (set(x[1]) - A) - set(xw[1])
    if not lost:
        return False, 'no atom of supp_A(x) is lost'
    y = Qs.canon_point(_generic_copy(x, A, B | A | set(x[1]) | set(xw[1])))
    if apply_word(Qs, gens, word, y) != y:
        return False, 'w does not generically fix Orbit_A(x)'
    return True, 'leak, x w = %r loses %r' % (xw, sorted(lost))


# ----------------------------------------------------------------------------------------------
# canonical forms modulo Aut_R(A), R = {0, ..., r-1}
# ----------------------------------------------------------------------------------------------
def _canon_plain(state, r):
    """state: tuple of points.  Atoms 0..r-1 are in R and kept; all other atoms are renamed
    -1, -2, ... in order of first occurrence.  Returns (key, map old->new)."""
    m = {}
    out = []
    for K, t in state:
        nt = []
        for a in t:
            if 0 <= a < r:
                nt.append(a)
            else:
                v = m.get(a)
                if v is None:
                    v = -1 - len(m)
                    m[a] = v
                nt.append(v)
        out.append((K, tuple(nt)))
    return tuple(out), m


def _canon_sym(Qs, state, r):
    best = None
    for choice in itertools.product(*[Qs.reps(pt) for pt in state]):
        key, m = _canon_plain(choice, r)
        if best is None or key < best[0]:
            best = (key, m)
    key, m = best
    return tuple(Qs.canon_point(pt) for pt in key), m


# ----------------------------------------------------------------------------------------------
# configurations
# ----------------------------------------------------------------------------------------------
class _Config:
    """One initial configuration.  mode 'yz' (trap, Orbit_A(xw) != Orbit_A(x)): state (x_t, y_t, z_t);
    mode 'y' (trap, Orbit_A(xw) = Orbit_A(x)): state (x_t, y_t); mode 'leak': state (x_t, y_t).
    Atoms of R are 0..r-1."""
    __slots__ = ('mode', 'x', 'A', 'y0', 'z0', 'r', 'F', 'Fy', 'Fz', 'allowed', 'start', 'xkey',
                 'tgtkey', 'lose')

    def __repr__(self):
        return 'Config(%s, x=%r, A=%r, y0=%r, z0=%r)' % (self.mode, self.x, sorted(self.A),
                                                       self.y0, self.z0)


def _orbit_key(Qs, pt, A):
    """canonical form of Orbit_A(pt): A-atoms kept, others renamed"""
    best = None
    for rep in Qs.reps(pt):
        m = {}
        t = tuple(a if a in A else m.setdefault(a, -1 - len(m)) for a in rep[1])
        if best is None or t < best:
            best = t
    return (pt[0], best)


def _mk(mode, Qs, x, A, y0, z0, Fy, Fz, r):
    if mode == 'yz':
        # In mode 'yz' the reference set is R = supp(y0) u supp(z0) (it contains A and F):
        # supp(x) is not needed, since x_j in Orbit_A(z0) != Orbit_A(x) already forces x_j != x.
        # Renumber: R -> 0..r-1, the other atoms of x -> -1, -2, ... (anonymous).
        Rset = sorted(set(y0[1]) | set(z0[1]))
        mp = {a: i for i, a in enumerate(Rset)}
        for a in x[1]:
            if a not in mp:
                mp[a] = -1 - sum(1 for v in mp.values() if v < 0)
        ren = lambda pt: (pt[0], tuple(mp[a] for a in pt[1]))
        x, y0, z0 = ren(x), ren(y0), ren(z0)
        A = [mp[a] for a in A]
        Fy = [mp[a] for a in Fy]
        Fz = [mp[a] for a in Fz]
        r = len(Rset)
    c = _Config()
    c.mode, c.x, c.A, c.y0, c.z0, c.r = mode, Qs.canon_point(x), frozenset(A), Qs.canon_point(y0), \
        (Qs.canon_point(z0) if z0 is not None else None), r
    c.Fy, c.Fz = frozenset(Fy), frozenset(Fz)
    c.F = c.Fy | c.Fz
    c.allowed = tuple(a for a in range(r) if a not in c.F)
    c.start = (c.x, c.y0, c.z0) if mode == 'yz' else (c.x, c.y0)
    c.xkey = _orbit_key(Qs, c.z0 if mode == 'yz' else c.x, c.A)   # target orbit Orbit_A(xw)
    c.lose = frozenset(set(c.x[1]) - c.A)
    return c


def trap_configs(Qs):
    """the canonical initial configurations for traps (finitely many, up to Aut(A))."""
    out = []
    for Kx, (k, Gx) in Qs.kinds.items():
        x = (Kx, tuple(range(k)))
        for na in range(k + 1):
            for Ax in itertools.combinations(range(k), na):
                Ax = frozenset(Ax)
                nxt = k
                yt, Fy = [], []
                for a in range(k):
                    if a in Ax:
                        yt.append(a)
                    else:
                        yt.append(nxt); Fy.append(nxt); nxt += 1
                y0 = (Kx, tuple(yt))
                if not Fy:
                    # supp(x) inside A: Orbit_A(x) = {x} is generically fixed only if xw = x
                    continue
                # mode 'y': Orbit_A(xw) = Orbit_A(x)
                out.append(_mk('y', Qs, x, Ax, y0, None, Fy, (), nxt))
                base = nxt
                orbx = _orbit_key(Qs, x, Ax)
                # mode 'yz': z0 in another A-orbit; each coordinate of z0 is an atom of Ax,
                # a new atom of A (A_new), or a free atom
                for Kz, (kz, Gz) in Qs.kinds.items():
                    seen = set()
                    for shape in _z_shapes(kz, sorted(Ax)):
                        nxt2 = base
                        zt, Fz, Anew = [], [], []
                        for s in shape:
                            if s == 'N':
                                zt.append(nxt2); Anew.append(nxt2); nxt2 += 1
                            elif s == 'F':
                                zt.append(nxt2); Fz.append(nxt2); nxt2 += 1
                            else:
                                zt.append(s)
                        z0 = (Kz, tuple(zt))
                        A = Ax | frozenset(Anew)
                        if _orbit_key(Qs, z0, A) == orbx:
                            continue      # covered by mode 'y'
                        if Qs.sym:
                            # shapes giving the same z0 up to renaming its free atoms are equivalent
                            ck = (_orbit_key(Qs, z0, Ax | set(Anew)), tuple(sorted(Ax)))
                            if ck in seen:
                                continue
                            seen.add(ck)
                        # renumber so that R = range(r): x atoms 0..k-1, y free, A_new, z free
                        out.append(_mk('yz', Qs, x, A, y0, z0, Fy, Fz, nxt2))
    return out


def _z_shapes(kz, Ax):
    """each coordinate: an element of Ax (injectively), 'N' (new atom of A) or 'F' (free)"""
    out = []

    def rec(pref, used):
        if len(pref) == kz:
            out.append(tuple(pref))
            return
        rec(pref + ['F'], used)
        rec(pref + ['N'], used)
        for a in Ax:
            if a not in used:
                rec(pref + [a], used | {a})
    rec([], frozenset())
    return out


def leak_configs(Qs):
    out = []
    for Kx, (k, Gx) in Qs.kinds.items():
        x = (Kx, tuple(range(k)))
        for na in range(k):          # A a proper subset of supp(x)
            for Ax in itertools.combinations(range(k), na):
                Ax = frozenset(Ax)
                nxt = k
                yt, Fy = [], []
                for a in range(k):
                    if a in Ax:
                        yt.append(a)
                    else:
                        yt.append(nxt); Fy.append(nxt); nxt += 1
                out.append(_mk('leak', Qs, x, Ax, (Kx, tuple(yt)), None, Fy, (), nxt))
    return out


# ----------------------------------------------------------------------------------------------
# the search
# ----------------------------------------------------------------------------------------------
class Result:
    def __init__(self, **kw):
        self.__dict__.update(kw)

    def __repr__(self):
        if self.length == math.inf:
            return 'Result(length=inf: no %s; states=%d)' % (
                'trap or leak' if self.leaks else 'trap', self.states)
        return ('Result(length=%d, kind=%s, word=%r, x=%r, A=%r, xw=%r, states=%d)'
                % (self.length, self.kind, self.word, self.x, sorted(self.A), self.xw, self.states))


def _param_tuples(allowed, m, p, cache):
    """injective p-tuples over allowed + [-1..-m] + fresh atoms -(m+1), -(m+2), .. (used in order)"""
    key = (allowed, m, p)
    v = cache.get(key)
    if v is not None:
        return v
    base = list(allowed) + [-1 - i for i in range(m)]
    out = []

    def rec(pref, nfresh):
        if len(pref) == p:
            out.append(tuple(pref))
            return
        for a in base:
            if a not in pref:
                rec(pref + [a], nfresh)
        rec(pref + [-1 - m - nfresh], nfresh + 1)
    rec([], 0)
    out = tuple(out)
    cache[key] = out
    return out


def shortest_trap(Qs, gens, leaks=False, max_states=None, max_len=None, verbose=False,
                  configs=None, check=True):
    """Exact ell(Sigma) (leaks=False) or ell'(Sigma) = shortest trap or leak (leaks=True).

    Qs    : a Q or a dict of kinds (see Q).
    gens  : list of (p, rule); generator f_b = rule(b, -) for injective p-tuples b.
    max_states, max_len : optional limits; if hit, the result has .length = None and
            .lower = a proven lower bound (all words shorter than .lower were excluded).
    Returns a Result (see the module docstring)."""
    Qs = Q(Qs) if not isinstance(Qs, Q) else Qs
    if configs is None:
        configs = trap_configs(Qs) + (leak_configs(Qs) if leaks else [])
    sym = Qs.sym
    pcache = {}
    rcache = {}

    def app(gi, b, pt):
        key = (gi, b, pt)
        v = rcache.get(key)
        if v is None:
            v = gens[gi][1](b, pt)
            if sym:
                v = Qs.canon_point(v)
            rcache[key] = v
        return v

    parent = {}
    frontier = []
    for ci, c in enumerate(configs):
        k0 = (ci, c.start)
        parent[k0] = None
        frontier.append(k0)
    L = 0
    found = None
    while frontier and found is None:
        L += 1
        if max_len is not None and L > max_len:
            return Result(length=None, lower=L, leaks=leaks, states=len(parent))
        nxt = []
        for key in frontier:
            ci, st = key
            c = configs[ci]
            r = c.r
            m = 0
            for pt in st:
                for a in pt[1]:
                    if a < 0 and -a > m:
                        m = -a
            mode = c.mode
            for gi, (p, rule) in enumerate(gens):
                for b in _param_tuples(c.allowed, m, p, pcache):
                    new = tuple(app(gi, b, pt) for pt in st)
                    # prune: the free atoms of y0 (and z0) can never come back once lost
                    vt = new[1][1]
                    if any(a not in vt for a in c.Fy):
                        continue
                    if mode == 'yz':
                        zt = new[2][1]
                        if any(a not in zt for a in c.Fz):
                            continue
                    if sym:
                        nk, _ = _canon_sym(Qs, new, r)
                    else:
                        nk, _ = _canon_plain(new, r)
                    k2 = (ci, nk)
                    if k2 in parent:
                        continue
                    parent[k2] = (key, gi, b)
                    if _is_target(Qs, c, nk):
                        found = k2
                        break
                    nxt.append(k2)
                if found:
                    break
            if found:
                break
            if max_states is not None and len(parent) > max_states:
                return Result(length=None, lower=L, leaks=leaks, states=len(parent))
        if verbose:
            print('  level', L, 'frontier', len(nxt), 'states', len(parent), flush=True)
        frontier = nxt
    if found is None:
        return Result(length=math.inf, leaks=leaks, states=len(parent), kind=None, word=None,
                      x=None, A=None, xw=None, y0=None, z0=None)
    # reconstruct the canonical path and replay it concretely
    path = []
    k = found
    while parent[k] is not None:
        pk, gi, b = parent[k]
        path.append((pk, gi, b, k))
        k = pk
    path.reverse()
    ci = found[0]
    c = configs[ci]
    conc = c.start
    word = []
    nfresh = [0]

    def newatom():
        nfresh[0] += 1
        return 1000 + nfresh[0]
    for (pk, gi, b, k2) in path:
        if sym:
            ck, mp = _canon_sym(Qs, conc, c.r)
        else:
            ck, mp = _canon_plain(conc, c.r)
        assert ck == pk[1], 'replay mismatch'
        inv = {v: a for a, v in mp.items()}
        bc = tuple(a if a >= 0 else inv[a] if a in inv else newatom() for a in b)
        conc = tuple(Qs.canon_point(gens[gi][1](bc, pt)) for pt in conc)
        if sym:
            nk, _ = _canon_sym(Qs, conc, c.r)
        else:
            nk, _ = _canon_plain(conc, c.r)
        assert nk == k2[1], 'replay mismatch after step'
        word.append((gi, bc))
    kind = 'leak' if c.mode == 'leak' else 'trap'
    z0 = c.z0 if c.mode == 'yz' else (c.y0 if c.mode == 'y' else None)
    # rename all atoms to 0, 1, 2, ... (x first): a bijection, so nothing changes up to Aut(A)
    nm = {}
    for a in list(c.x[1]) + sorted(c.A) + list(c.y0[1]) + (list(z0[1]) if z0 else []) + \
            [a for _, b in word for a in b] + list(conc[0][1]):
        if a not in nm:
            nm[a] = len(nm)
    rp = lambda pt: Qs.canon_point((pt[0], tuple(nm[a] for a in pt[1]))) if pt is not None else None
    word = [(gi, tuple(nm[a] for a in b)) for gi, b in word]
    x, A, xw, y0 = rp(c.x), set(nm[a] for a in c.A), rp(conc[0]), rp(c.y0)
    z0 = rp(z0)
    res = Result(length=L, kind=kind, word=word, x=x, A=A, xw=xw, y0=y0, z0=z0,
                 leaks=leaks, states=len(parent), config=c)
    if check:
        ok, why = (check_leak if kind == 'leak' else check_trap)(Qs, gens, word, x, A)
        assert ok, ('internal error: the word found is not a %s: %s' % (kind, why))
        res.check = why
    return res


def _is_target(Qs, c, st):
    if st[1] != c.y0:
        return False
    u = st[0]
    if c.mode == 'leak':
        return any(a not in u[1] for a in c.lose)
    if c.mode == 'yz':
        # x_j in Orbit_A(z0), which is not Orbit_A(x), so x_j != x automatically
        return st[2] == c.z0 and _orbit_key(Qs, u, c.A) == c.xkey
    return u != c.x and _orbit_key(Qs, u, c.A) == c.xkey


# ----------------------------------------------------------------------------------------------
if __name__ == '__main__':
    # tiny demo: L3 with d = 3, sigma = 3-cycle;  X = A^(3) + {bot}
    sigma = (1, 2, 0)

    def f(b, pt):
        K, t = pt
        if K == 'bot' or b[0] in t:
            return ('bot', ())
        return ('T', tuple(t[sigma[i]] for i in range(3)))
    QL3 = Q({'T': 3, 'bot': 0})
    check_rule(QL3, 1, f)
    print(shortest_trap(QL3, [(1, f)]))
    print(shortest_trap(QL3, [(1, f)], leaks=True))


# ----------------------------------------------------------------------------------------------
# parallel variant: one BFS per configuration, with a shared upper bound
# ----------------------------------------------------------------------------------------------
_PAR = {}


def _par_worker(ci):
    Qs, gens, configs, U = _PAR['Qs'], _PAR['gens'], _PAR['configs'], _PAR['U']
    bound = U.value
    ml = None if bound >= 10 ** 8 else bound - 1
    if ml is not None and ml < 1:
        return ci, None, 0
    r = shortest_trap(Qs, gens, configs=[configs[ci]], max_len=ml,
                      max_states=_PAR['cap'], check=True)
    if r.length is not None and r.length != math.inf:
        with U.get_lock():
            if r.length < U.value:
                U.value = r.length
        return ci, (r.length, r.word, r.x, sorted(r.A), r.xw, r.kind), r.states
    if r.length is None and r.lower is not None and ml is not None and r.lower <= ml:
        return ci, ('cut', r.lower), r.states      # state cap hit before the bound: inconclusive
    return ci, None, r.states


def shortest_trap_par(Qs, gens, leaks=False, processes=8, cap=None, order='cheap-first', upper=None):
    """Same answer as shortest_trap (length, word, witness), computed by one BFS per
    configuration in `processes` forked workers.  Mode-y and leak configurations (cheap) are run
    first; their best length U bounds the depth of all later searches (U - 1).  If a per-
    configuration state cap `cap` is hit before depth U - 1, the result is flagged inconclusive.
    upper: a known upper bound (e.g. the length of a trap checked by check_trap); then only words
    of length < upper are searched, and .length = inf means "no trap shorter than upper".
    Returns a Result with .length, .word, .x, .A, .xw, .kind, .states, .inconclusive."""
    import multiprocessing as mp
    Qs = Q(Qs) if not isinstance(Qs, Q) else Qs
    configs = trap_configs(Qs) + (leak_configs(Qs) if leaks else [])
    idx = sorted(range(len(configs)), key=lambda i: (configs[i].mode == 'yz', len(configs[i].A)))
    ctx = mp.get_context('fork')
    U = ctx.Value('i', 10 ** 9 if upper is None else upper)
    _PAR.update(Qs=Qs, gens=gens, configs=configs, U=U, cap=cap)
    best = None
    states = 0
    inconclusive = []
    with ctx.Pool(processes) as pool:
        for ci, res, st in pool.imap_unordered(_par_worker, idx, chunksize=1):
            states += st
            if res is None:
                continue
            if res[0] == 'cut':
                inconclusive.append((ci, res[1]))
                continue
            if best is None or res[0] < best[0]:
                best = res
    L = best[0] if best else math.inf
    inconclusive = [(ci, lo) for ci, lo in inconclusive if lo < L]
    if best is None:
        return Result(length=math.inf, leaks=leaks, states=states, kind=None, word=None, x=None,
                      A=None, xw=None, inconclusive=inconclusive)
    L, word, x, A, xw, kind = best
    return Result(length=L, leaks=leaks, states=states, kind=kind, word=word, x=x, A=set(A), xw=xw,
                  inconclusive=inconclusive)
