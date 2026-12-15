#!/usr/bin/env python3
"""Second method: shortest trap / trap-or-leak lengths from the orbit enumeration engine
claude/experiment/search/symb.py (BFS over orbits of <Sigma>, pumps() test on each orbit).

symb.py stops when a support exceeds T or the number of orbits exceeds maxreps.  Levels below
the last (partial) level are complete, so:
  * a length found is exact;
  * if none is found and the closure is complete ('finite'), there is none (length inf);
  * if none is found and the closure was cut at level Lmax, the length is >= Lmax.
Usage as a module: symb_lengths(kinds, gens, T, maxreps) -> dict(ell, ellp, status, lower)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', '..', 'search'))
import symb  # noqa: E402


def symb_lengths(kinds, gens, T=6, maxreps=5000, maxlevel=None):
    """kinds: name -> arity (plain kinds only).  If maxlevel is given, the closure is computed
    level by level up to that word length, with no support threshold (T ignored)."""
    if maxlevel is None:
        reps, status = symb.orbit_closure(kinds, gens, T=T, maxreps=maxreps)
    else:
        reps, status = _closure_levels(kinds, gens, maxlevel, maxreps)
    Lmax = max(L for (_, _, L) in reps.values())
    ell = ellp = None
    for key, (tbl, k, L) in reps.items():
        ps = symb.pumps(kinds, tbl, k)
        if ps:
            if ellp is None or L < ellp:
                ellp = L
            if any(t for (_, _, t) in ps):
                if ell is None or L < ell:
                    ell = L
    inf = float('inf')
    if status == 'finite':
        return dict(ell=ell if ell is not None else inf, ellp=ellp if ellp is not None else inf,
                    status=status, lower=None, norbits=len(reps))
    return dict(ell=ell, ellp=ellp, status=status, lower=Lmax, norbits=len(reps))


def _closure_levels(kinds, gens, maxlevel, maxreps):
    """orbits of <Sigma> by word length, up to word length maxlevel (complete levels)."""
    t0, k0 = symb.identity(kinds)
    key0 = symb.table_key(t0)
    reps = {key0: (t0, 0, 0)}
    frontier = [key0]
    L = 0
    while frontier:
        L += 1
        if L > maxlevel:
            return reps, 'level>%d' % maxlevel
        nxt = []
        for key in frontier:
            tbl, k, _ = reps[key]
            for (p, rule) in gens:
                for params, nn in symb.param_instances(k, p):
                    k2 = k + nn
                    h = symb.compose_gen(kinds, tbl, k, rule, params, k2)
                    s = symb.least_support(kinds, h, k2)
                    lab = {a: i for i, a in enumerate(s)}
                    h2 = symb.relabel_table(kinds, h, k2, lab, len(s))
                    hc, hk = symb.canonical(kinds, h2, len(s))
                    if hk not in reps:
                        reps[hk] = (hc, len(s), L)
                        nxt.append(hk)
                        if len(reps) > maxreps:
                            return reps, 'cap'
        frontier = nxt
    return reps, 'finite'
