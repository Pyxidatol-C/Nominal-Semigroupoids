#!/usr/bin/env python3
"""exact.py -- an exact shortest-trap / shortest-leak solver for monoids (report 1).

Written independently of scripts/4/trapsolver.py (same underlying idea: the brief's
observation 1).  Q is a disjoint union of kinds, kind K = injective k-tuples of atoms tagged K.
Sigma is a list of generator orbits (p, rule): f_b(x) = rule(b, x) for b an injective p-tuple.
A rule must be equivariant: it may compare atoms only by equality and may only output atoms of
x and b.  Atoms are Python ints.

Method.  A trap w witnessed by (x, A) can be assumed to have A <= supp(x) u supp(xw) (Fixing
Lemma (c)).  Choose generic y0 in Orbit_A(x) and z0 in Orbit_A(xw) whose free atoms
F = supp_A(y0) u supp_A(z0) avoid all parameters of w, supp(x) and supp(xw).  By the Fixing Lemma
(a), w is a trap witnessed by (x, A) iff the run (x_t, y_t, z_t) of the triple ends at
(xw, y0, z0) with xw in Orbit_A(z0), xw != x, using only parameters avoiding F.  Runs are taken
up to Aut_R with R = supp(y0) u supp(z0) u (supp(x) in mode 'y'), which makes the search finite.
Modes:
  'y'   : Orbit_A(xw) = Orbit_A(x): state (x, y), target x' in Orbit_A(x), x' != x, y = y0;
  'yz'  : Orbit_A(xw) != Orbit_A(x): state (x, y, z), target x' in Orbit_A(z0), y = y0, z = z0;
  'leak': state (x, y), target: an atom of supp_A(x) missing from x', y = y0.
The configurations (x, A, y0, z0) are enumerated up to Aut(A): x = (K, (0..k-1)), A = A_x u
(new atoms of z0).  Pruning: a free atom of y0 (z0) that leaves y (z) never comes back.
"""
import itertools, sys, math

def _canon(state, R):
    ren = {}
    out = []
    for (K, t) in state:
        tt = []
        for a in t:
            if a in R:
                tt.append(a)
            else:
                if a not in ren:
                    ren[a] = -(len(ren) + 1)
                tt.append(ren[a])
        out.append((K, tuple(tt)))
    return tuple(out)

def _params(allowed, nonR, p):
    """injective p-tuples over allowed + nonR + fresh atoms; fresh atoms used in order."""
    base = list(allowed) + list(nonR)
    lo = min([0] + list(nonR)) - 1
    fresh = [lo - i for i in range(p)]
    out = []
    def rec(pref, nf):
        if len(pref) == p:
            out.append(tuple(pref)); return
        for a in base:
            if a not in pref:
                rec(pref + [a], nf)
        rec(pref + [fresh[nf]], nf + 1)
    rec([], 0)
    return out

def configs(shapes, consts=(), leaks=False):
    """yield (mode, x, A, y0, z0, R, F).  shapes: list of (name, pattern), pattern[i] = None for a
    variable coordinate or a constant atom (an atom of the fixed support C = consts of Q); the
    shapes must list the Aut_C-orbits of Q.  A always contains C."""
    C = set(consts)
    for K, pat in shapes:
        var = [i for i, a in enumerate(pat) if a is None]
        x = (K, tuple(i if a is None else a for i, a in enumerate(pat)))
        for r in range(len(var)):
            for Ax in itertools.combinations(var, r):
                Ax = set(Ax)
                y0 = (K, tuple((i if i in Ax else 1000 + i) if a is None else a for i, a in enumerate(pat)))
                Fy = set(1000 + i for i in var if i not in Ax)
                RA = frozenset(Ax | C)
                if leaks:
                    yield ('leak', x, RA, y0, None, frozenset(set(x[1]) | set(y0[1]) | C), frozenset(Fy))
                    continue
                yield ('y', x, RA, y0, None, frozenset(set(x[1]) | set(y0[1]) | C), frozenset(Fy))
                # mode yz
                for K2, pat2 in shapes:
                    var2 = [j for j, a in enumerate(pat2) if a is None]
                    # each variable coordinate of z0: ('A', i) atom i of Ax, ('N',) new A-atom, ('F',) free
                    opts = [('A', i) for i in sorted(Ax)] + [('N',), ('F',)]
                    for choice in itertools.product(opts, repeat=len(var2)):
                        used = [c[1] for c in choice if c[0] == 'A']
                        if len(used) != len(set(used)):
                            continue
                        z = list(pat2); newA = set(); Fz = set()
                        for j, c in zip(var2, choice):
                            if c[0] == 'A': z[j] = c[1]
                            elif c[0] == 'N': z[j] = 500 + j; newA.add(500 + j)
                            else: z[j] = 2000 + j; Fz.add(2000 + j)
                        z0 = (K2, tuple(z))
                        A = frozenset(Ax | newA | C)
                        # skip if z0 in Orbit_A(x) (that is mode y)
                        if in_orbit(z0, x, A):
                            continue
                        R = frozenset(set(y0[1]) | set(z0[1]) | C)
                        yield ('yz', x, A, y0, z0, R, frozenset(Fy | Fz))

def in_orbit(pt, ref, A):
    """pt in Orbit_A(ref)?"""
    if pt[0] != ref[0]:
        return False
    for a, b in zip(pt[1], ref[1]):
        if (b in A) != (a in A):
            return False
        if b in A and a != b:
            return False
    return True

def shortest(kinds, gens, leaks=False, max_len=10**9, verbose=False, max_states=10**7,
             consts=(), shapes=None):
    """kinds: {name: arity} (equivariant Q), or pass shapes/consts for a C-supported Q.
    A rule may return None: that parameter tuple is not in Sigma (skipped)."""
    if shapes is None:
        shapes = [(K, (None,) * k) for K, k in kinds.items()]
    cfgs = list(configs(shapes, consts, leaks))
    frontier = []
    seen = []
    for ci, (mode, x, A, y0, z0, R, F) in enumerate(cfgs):
        st = (x, y0) if mode != 'yz' else (x, y0, z0)
        s = _canon(st, R)
        seen.append({s})
        frontier.append((ci, s))
    L = 0
    total = 0
    while frontier and L < max_len:
        L += 1
        nxt = []
        for ci, s in frontier:
            mode, x, A, y0, z0, R, F = cfgs[ci]
            allowed = sorted(R - F)
            nonR = sorted(set(a for (K, t) in s for a in t if a < 0), reverse=True)
            for gi, gen in enumerate(gens):
                p, rule = gen[0], gen[1]
                # optional third entry: a function (allowed, nonR, fresh) -> parameter tuples, to
                # skip tuples for which the rule returns None (a pure speed-up; it must list
                # every parameter tuple that is in Sigma, up to renaming the fresh atoms)
                if len(gen) > 2:
                    lo = min([0] + list(nonR)) - 1
                    plist = gen[2](allowed, nonR, [lo - i for i in range(p)])
                else:
                    plist = _params(allowed, nonR, p)
                for b in plist:
                    s2 = tuple(rule(b, pt) for pt in s)
                    if None in s2:
                        continue
                    y = s2[1]
                    if any(a not in y[1] for a in y0[1] if a in F):
                        continue
                    if mode == 'yz' and any(a not in s2[2][1] for a in z0[1] if a in F):
                        continue
                    c2 = _canon(s2, R)
                    if c2 in seen[ci]:
                        continue
                    # target?
                    xx = s2[0]
                    hit = False
                    if s2[1] == y0:
                        if mode == 'y':
                            hit = in_orbit(xx, x, A) and xx != x
                        elif mode == 'yz':
                            hit = s2[2] == z0 and in_orbit(xx, z0, A)
                        else:
                            hit = any(a not in xx[1] for a in x[1] if a not in A)
                    if hit:
                        return dict(length=L, mode=mode, x=x, A=sorted(A), y0=y0, z0=z0, states=total)
                    seen[ci].add(c2)
                    nxt.append((ci, c2))
                    total += 1
                    if total > max_states:
                        return dict(length=None, status='cap', level=L, states=total)
        frontier = nxt
        if verbose:
            print('  level', L, 'frontier', len(frontier), file=sys.stderr, flush=True)
    return dict(length=math.inf if not frontier else None, states=total, level=L)

if __name__ == '__main__':
    # smoke test: L3 with sigma a 3-cycle on A^(3) + bot
    kinds = {'T': 3, 'bot': 0}
    sig = (1, 2, 0)
    def f(b, pt):
        if pt[0] == 'bot': return pt
        t = pt[1]
        if b[0] in t: return ('bot', ())
        return ('T', tuple(t[sig[i]] for i in range(3)))
    print('L3, 3-cycle, expect 3:', shortest(kinds, [(1, f)]))
    print('  leaks:', shortest(kinds, [(1, f)], leaks=True))
