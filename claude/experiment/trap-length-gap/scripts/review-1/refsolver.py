#!/usr/bin/env python3
"""refsolver: the referee's own exact shortest-trap / shortest-leak solver (pure Python, stdlib).

Written independently of scripts/1/exact.py and scripts/4/trapsolver.py (same reduction, the
brief's observation 1, re-derived in review-1.md, plus extra *sound* pruning by one-component
reachability, see below).

Setting: one object X (a monoid on X, or the endomorphisms of one object X_C of a category; by
equivariance one object per orbit suffices when all generators are endomorphisms).  X is
supported by a finite tuple CONSTS of atoms (empty for a monoid); its Aut_CONSTS-orbits are given
by SHAPES: a list of (kind, pattern), pattern entries = a constant atom or None (a variable
atom; variables are distinct and not constants).  A generator orbit is (p, rule):
rule(params, point) -> image point, or None when the injective p-tuple `params` does not give a
generator of this object (category case).  Rules must be equivariant w.r.t. Aut_CONSTS and may
compare atoms only by equality.

Reduction (proved in review-1.md, section 0).  w = g_1..g_j is a trap witnessed by some (x, A)
iff for some configuration (x0, A, y0, z0) -- x0 a point, CONSTS <= A <= CONSTS u supp(x0) u
supp(x0 w), y0 = x0 with its non-A atoms renamed fresh (Fy), z0 = a point of the A-orbit of x0 w
with fresh non-A atoms (Fz) -- the run of (x0, y0, z0) under parameters that avoid Fy u Fz ends
with y_j = y0, z_j = z0, x_j in Orbit_A(z0), x_j != x0.  Modes: 'y' if Orbit_A(z0) = Orbit_A(x0)
(then z0 := y0 and x0's atoms are kept as reference), 'yz' otherwise.  Leak: (x0, A), A <= supp(x0)
u CONSTS, y_j = y0 and some atom of supp_A(x0) missing from x_j.  BFS over R-orbits of the run.

Sound pruning, beyond "free atoms of y0, z0 never come back":
  (Py) y_t must lie in the set S_y of Aut_{supp(y0)}-orbits from which y0 can be reached in the
       y-only system (parameters only required to avoid Fy).  Same for z_t (Pz).
  (Px) (only with prune='x') x_t's Aut_A-orbit must be able to reach the target A-orbit in the
       x-only system (parameters unrestricted).
A successful joint run projects to successful one-component runs, so nothing is lost.
"""
import itertools, math, collections

# --------------------------------------------------------------------------------------------
class System:
    def __init__(self, shapes, gens, consts=()):
        self.shapes = list(shapes)
        self.gens = list(gens)
        self.consts = tuple(consts)
        self.cset = frozenset(consts)


def _canon(state, keep):
    """rename atoms not in `keep` to -1, -2, .. by first occurrence"""
    m = {}
    out = []
    for pt in state:
        K, t = pt
        nt = []
        for a in t:
            if a in keep:
                nt.append(a)
            else:
                v = m.get(a)
                if v is None:
                    v = -1 - len(m)
                    m[a] = v
                nt.append(v)
        out.append((K, tuple(nt)))
    return tuple(out)


def _params(base, nanon, p):
    """injective p-tuples over base (kept atoms) + anonymous atoms -1..-nanon + fresh atoms
    -(nanon+1), -(nanon+2), ... used in increasing order"""
    pool = list(base) + [-1 - i for i in range(nanon)]
    out = []

    def rec(pref, used, nf):
        if len(pref) == p:
            out.append(tuple(pref))
            return
        for a in pool:
            if a not in used:
                rec(pref + [a], used | {a}, nf)
        f = -1 - nanon - nf
        rec(pref + [f], used | {f}, nf + 1)
    rec([], frozenset(), 0)
    return out


def _nanon(state):
    m = 0
    for K, t in state:
        for a in t:
            if a < 0 and -a > m:
                m = -a
    return m


class _Reach:
    """one-component system: points up to Aut_keep, parameters from (keep - forbid) u point atoms
    u fresh; S = orbits (reachable from start) from which some target orbit is reachable."""

    def __init__(self, sysm, start, keep, forbid, is_target, cap=200000):
        keep = frozenset(keep) | sysm.cset
        base = sorted(a for a in keep if a not in forbid)
        start = _canon((start,), keep)[0]
        seen = {start}
        order = [start]
        succ = collections.defaultdict(set)
        pc = {}
        i = 0
        while i < len(order):
            u = order[i]
            i += 1
            na = _nanon((u,))
            key = (na,)
            for (p, rule) in sysm.gens:
                kk = (p, na)
                if kk not in pc:
                    pc[kk] = _params(base, na, p)
                for b in pc[kk]:
                    v = rule(b, u)
                    if v is None:
                        continue
                    v = _canon((v,), keep)[0]
                    succ[u].add(v)
                    if v not in seen:
                        seen.add(v)
                        order.append(v)
                        if len(order) > cap:
                            raise RuntimeError('reach cap')
        pred = collections.defaultdict(set)
        for u, vs in succ.items():
            for v in vs:
                pred[v].add(u)
        good = set(u for u in seen if is_target(u))
        todo = list(good)
        while todo:
            v = todo.pop()
            for u in pred[v]:
                if u not in good:
                    good.add(u)
                    todo.append(u)
        self.keep = keep
        self.good = good
        self.size = len(seen)

    def ok(self, pt):
        return _canon((pt,), self.keep)[0] in self.good


def _akey(pt, A):
    return (pt[0], tuple(a if a in A else None for a in pt[1]))


# --------------------------------------------------------------------------------------------
class Config:
    pass


def configs(sysm, traps=True, leaks=False):
    """all initial configurations, up to renaming"""
    out = []
    C = sysm.cset
    for (K, pat) in sysm.shapes:
        var = [i for i, a in enumerate(pat) if a is None]
        k = len(var)
        x0t = list(pat)
        for j, i in enumerate(var):
            x0t[i] = j                       # variables of x0: atoms 0..k-1
        x0 = (K, tuple(x0t))
        for na in range(k + 1):
            for Axv in itertools.combinations(range(k), na):
                Ax = frozenset(Axv)
                if na == k:
                    continue                 # Orbit_A(x0) = {x0}: neither trap nor leak
                nxt = [k]

                def new():
                    nxt[0] += 1
                    return nxt[0] - 1
                ren = {a: (a if (a in Ax or a in C) else new()) for a in x0[1]}
                y0 = (K, tuple(ren[a] for a in x0[1]))
                Fy = frozenset(a for a in y0[1] if a not in Ax and a not in C)
                A = Ax | C
                if leaks:
                    c = Config()
                    c.mode, c.x0, c.A, c.y0, c.z0, c.Fy, c.Fz = 'leak', x0, A, y0, None, Fy, frozenset()
                    c.R = frozenset(x0[1]) | frozenset(y0[1]) | C
                    c.lose = frozenset(a for a in x0[1] if a not in A)
                    out.append(c)
                if not traps:
                    continue
                c = Config()
                c.mode, c.x0, c.A, c.y0, c.z0, c.Fy, c.Fz = 'y', x0, A, y0, None, Fy, frozenset()
                c.R = frozenset(x0[1]) | frozenset(y0[1]) | C
                out.append(c)
                base = nxt[0]
                ox = _akey(x0, A)
                seen = set()
                for (Kz, patz) in sysm.shapes:
                    zvar = [i for i, a in enumerate(patz) if a is None]
                    choices = sorted(Ax) + ['N', 'F']

                    def rec(i, cur, used):
                        if i == len(zvar):
                            yield list(cur)
                            return
                        for ch in choices:
                            if ch in Ax and ch in used:
                                continue
                            yield from rec(i + 1, cur + [ch], used | ({ch} if ch in Ax else set()))
                    for sh in rec(0, [], frozenset()):
                        zt = list(patz)
                        nn = base
                        Anew, Fz = [], []
                        for i, ch in zip(zvar, sh):
                            if ch == 'N':
                                zt[i] = nn; Anew.append(nn); nn += 1
                            elif ch == 'F':
                                zt[i] = nn; Fz.append(nn); nn += 1
                            else:
                                zt[i] = ch
                        z0 = (Kz, tuple(zt))
                        A2 = A | frozenset(Anew)
                        if _akey(z0, A2) == _akey(x0, A2):
                            continue                  # mode 'y'
                        key = (_akey(z0, A2), tuple(sorted(Ax)))
                        # canonical up to renaming of the new A atoms among themselves
                        kk = (Kz, tuple('N' if a in Anew else ('F' if a in Fz else a) for a in zt))
                        if kk in seen:
                            continue
                        seen.add(kk)
                        c = Config()
                        c.mode, c.x0, c.A, c.y0, c.z0 = 'yz', x0, A2, y0, z0
                        c.Fy, c.Fz = Fy, frozenset(Fz)
                        c.R = frozenset(y0[1]) | frozenset(z0[1]) | C
                        out.append(c)
    return out


def _target(c, st):
    if c.mode == 'leak':
        x, y = st
        return y == c.y0 and any(a not in x[1] for a in c.lose)
    if c.mode == 'y':
        x, y = st
        return y == c.y0 and x != c.x0 and _akey(x, c.A) == _akey(c.x0, c.A)
    x, y, z = st
    return y == c.y0 and z == c.z0 and _akey(x, c.A) == _akey(c.z0, c.A)




def _reach(sysm, pt, keep, forbid, tgt_pred, tag):
    # the cache lives on the System object (a global cache keyed by id(sysm) would be unsound:
    # ids of garbage-collected systems are reused)
    cache = sysm.__dict__.setdefault('_reach_cache', {})
    key = (tag, pt, frozenset(keep), frozenset(forbid))
    r = cache.get(key)
    if r is None:
        r = _Reach(sysm, pt, keep, forbid, tgt_pred)
        cache[key] = r
    return r


class _Renamed:
    """a _Reach computed for a renamed copy (atoms of `ren` renamed), applied through `ren`"""

    def __init__(self, r, ren):
        self.r, self.ren = r, ren

    def ok(self, pt):
        return self.r.ok((pt[0], tuple(self.ren.get(a, a) for a in pt[1])))


def _reach_point(sysm, pt, forbid, tag):
    """one-component reachability back to pt itself (keep = supp(pt)), computed once per
    renaming class: pt's non-constant atoms are renamed 0, 1, .. in order (no clash with consts)"""
    C = sysm.cset
    ren = {}
    for a in pt[1]:
        if a not in C and a not in ren:
            ren[a] = 10 ** 7 + len(ren)          # large, cannot clash with search atoms
    q = (pt[0], tuple(ren.get(a, a) for a in pt[1]))
    fb = frozenset(ren.get(a, a) for a in forbid)
    r = _reach(sysm, q, frozenset(q[1]), fb, (lambda u, q=q: u == q), tag)
    return _Renamed(r, ren)


def solve_config(sysm, c, max_len=None, cap=None, prune=True):
    """BFS for one configuration.  Returns (length or inf or None (cut), word, states)."""
    C = sysm.cset
    R = c.R
    F = c.Fy | c.Fz
    if c.mode == 'yz':
        # x0's atoms outside R are anonymous
        start = _canon((c.x0, c.y0, c.z0), R)
    else:
        start = (c.x0, c.y0)
    base = sorted(a for a in R if a not in F)
    checks = []
    if prune:
        ry = _reach_point(sysm, c.y0, c.Fy, 'y')
        if not ry.ok(c.y0):
            raise AssertionError('reach')
        checks.append((1, ry))
        if c.mode == 'yz':
            rz = _reach_point(sysm, c.z0, c.Fz, 'z')
            checks.append((2, rz))
            tk = _akey(c.z0, c.A)
        else:
            tk = _akey(c.x0, c.A)
        if c.mode != 'leak' and prune == 'x':
            rx = _reach(sysm, start[0], c.A, frozenset(),
                        (lambda u, A=c.A, tk=tk: _akey(u, A) == tk), ('x', tk))
            checks.append((0, rx))
    # free atoms that must persist
    keepy, keepz = c.Fy, c.Fz
    parent = {start: None}
    frontier = [start]
    L = 0
    pcache = {}
    while frontier:
        L += 1
        if max_len is not None and L > max_len:
            return None, None, len(parent)
        nxt = []
        for st in frontier:
            na = _nanon(st)
            for gi, (p, rule) in enumerate(sysm.gens):
                kk = (p, na)
                if kk not in pcache:
                    pcache[kk] = _params(base, na, p)
                for b in pcache[kk]:
                    new = []
                    bad = False
                    for pt in st:
                        v = rule(b, pt)
                        if v is None:
                            bad = True
                            break
                        new.append(v)
                    if bad:
                        continue
                    if any(a not in new[1][1] for a in keepy):
                        continue
                    if c.mode == 'yz' and any(a not in new[2][1] for a in keepz):
                        continue
                    if any(not r.ok(new[i]) for i, r in checks):
                        continue
                    nk = _canon(tuple(new), R)
                    if nk in parent:
                        continue
                    parent[nk] = (st, gi, b)
                    if _target(c, nk):
                        word = []
                        k = nk
                        while parent[k] is not None:
                            s0, g0, b0 = parent[k]
                            word.append((s0, g0, b0))
                            k = s0
                        return L, replay(sysm, c, word[::-1]), len(parent)
                    nxt.append(nk)
            if cap is not None and len(parent) > cap:
                return None, None, len(parent)
        frontier = nxt
    return math.inf, None, len(parent)


def shortest(sysm, traps=True, leaks=False, upper=None, cap=None, prune=True, verbose=False):
    """min over configurations; upper: only lengths <= upper are searched (None: unbounded).
    Returns dict(length, config, word, states, cut=list of configs cut by the cap)."""
    cfgs = configs(sysm, traps=traps, leaks=leaks)
    # cheap configurations first
    cfgs.sort(key=lambda c: (c.mode == 'yz', -len(c.A)))
    best = (math.inf, None, None)
    states = 0
    cut = []
    for i, c in enumerate(cfgs):
        ml = upper if best[0] == math.inf else best[0] - 1
        if ml is not None and ml < 1:
            break
        L, word, st = solve_config(sysm, c, max_len=ml, cap=cap, prune=prune)
        states += st
        if L is None and cap is not None and st > cap:
            cut.append(c)
        if L is not None and L != math.inf and L < best[0]:
            best = (L, c, word)
            if verbose:
                print('   config %d/%d (%s): %d' % (i, len(cfgs), c.mode, L), flush=True)
    return dict(length=best[0], config=best[1], word=best[2], states=states, cut=cut,
                nconfigs=len(cfgs))


# --------------------------------------------------------------------------------------------
# definitional checker (no reduction): is `word` a trap / leak witnessed by (x, A)?
def _fresh_copy(pt, A, avoid):
    m = max([abs(a) for a in avoid] + [0]) + 10 ** 6
    return (pt[0], tuple(a if a in A else m + i for i, a in enumerate(pt[1])))


def run(sysm, word, pt):
    for gi, b in word:
        pt = sysm.gens[gi][1](b, pt)
        if pt is None:
            raise ValueError('not a composable word')
    return pt


def is_trap(sysm, word, x, A):
    B = set(a for _, b in word for a in b)
    xw = run(sysm, word, x)
    if xw == x:
        return False
    av = B | set(A) | set(x[1]) | set(xw[1])
    y = _fresh_copy(x, A, av)
    z = _fresh_copy(xw, A, av | set(y[1]))
    return run(sysm, word, y) == y and run(sysm, word, z) == z


def is_leak(sysm, word, x, A):
    B = set(a for _, b in word for a in b)
    xw = run(sysm, word, x)
    if not (set(x[1]) - set(A)) - set(xw[1]):
        return False
    y = _fresh_copy(x, A, B | set(A) | set(x[1]) | set(xw[1]))
    return run(sysm, word, y) == y


def _canon_map(state, keep):
    m = {}
    for K, t in state:
        for a in t:
            if a not in keep and a not in m:
                m[a] = -1 - len(m)
    return m


def replay(sysm, c, path):
    """turn a canonical path [(canonical state, gi, b)] into a concrete word on the concrete
    start (x0, y0[, z0]); returns the concrete word (list of (gi, params))."""
    R = c.R
    conc = (c.x0, c.y0, c.z0) if c.mode == 'yz' else (c.x0, c.y0)
    used = set(a for pt in conc for a in pt[1]) | set(R)
    nxt = [max(used) + 1000]
    word = []
    for (sc, gi, b) in path:
        assert _canon(conc, R) == sc, 'replay mismatch'
        inv = {v: a for a, v in _canon_map(conc, R).items()}
        bc = []
        for a in b:
            if a in R or a >= 0:
                bc.append(a)
            elif a in inv:
                bc.append(inv[a])
            else:
                bc.append(nxt[0]); nxt[0] += 1
        bc = tuple(bc)
        conc = tuple(sysm.gens[gi][1](bc, pt) for pt in conc)
        word.append((gi, bc))
    return word


# --------------------------------------------------------------------------------------------
# parallel driver: one BFS per configuration in forked workers, shared upper bound
_PAR = {}


def _pw(i):
    sysm, cfgs, U, cap, prune = _PAR['s'], _PAR['c'], _PAR['U'], _PAR['cap'], _PAR['prune']
    ml = U.value
    if ml < 1:
        return i, None, 0, False
    L, word, st = solve_config(sysm, cfgs[i], max_len=ml, cap=cap, prune=prune)
    if L is not None and L != math.inf:
        with U.get_lock():
            if L - 1 < U.value:
                U.value = L - 1
        return i, (L, word), st, False
    return i, None, st, (L is None and cap is not None and st > cap)


def shortest_par(sysm, traps=True, leaks=False, upper=10 ** 9, cap=None, prune=True, procs=8):
    """as shortest(), searching lengths <= upper, configurations in parallel"""
    from multiprocessing import get_context
    cfgs = configs(sysm, traps=traps, leaks=leaks)
    ctx = get_context('fork')
    U = ctx.Value('i', upper)
    _PAR.update(s=sysm, c=cfgs, U=U, cap=cap, prune=prune)
    best = (math.inf, None, None)
    states = 0
    cut = []
    order = sorted(range(len(cfgs)), key=lambda i: (cfgs[i].mode == 'yz', -len(cfgs[i].A)))
    with ctx.Pool(procs) as pool:
        for i, res, st, wascut in pool.imap_unordered(_pw, order, chunksize=4):
            states += st
            if wascut:
                cut.append(i)
            if res is not None and res[0] < best[0]:
                best = (res[0], cfgs[i], res[1])
    return dict(length=best[0], config=best[1], word=best[2], states=states,
                cut=[cfgs[i] for i in cut], nconfigs=len(cfgs))
