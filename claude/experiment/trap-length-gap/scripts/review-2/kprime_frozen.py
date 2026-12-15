#!/usr/bin/env python3
"""Referee check of Theorem 3.2 (2-upper-bounds.md) with POSITIVE-DIMENSIONAL frozen orbits.

report 2's randkill.py only uses F_0 = {bot}.  Here F_0 = {bot} + Z (a copy of A, fixed by every
generator), and kills may land in Z, possibly on a parameter atom.  Q = U_0..U_{L-1} (copies of
A^(d)) + Z + bot, so n = L + 2.  Rules are tables on equality types, generated inside K':
  generic type: random image (any kind);
  type meeting parameters: for each met parameter c, with tau - c the type where c is replaced by
  a fresh atom: image(tau) = mirror(image(tau - c)) or image(tau) frozen or image(tau - c) frozen.
K' is re-checked by brute force (check_kprime), equivariance by trapsolver.check_rule, and ell is
solved exactly by agent 4's trapsolver (read-only import).  Asserts ell <= n*d*g(2d-2).

usage: python3 kprime_frozen.py d L nsys seed
"""
import sys, os, random, itertools, math
sys.dont_write_bytecode = True
here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(here, '..', '4'))
sys.path.insert(0, os.path.join(here, 'solver_snapshot'))   # frozen copy of agent 4's solver
import trapsolver as T

G = {0: 1, 1: 1, 2: 2, 3: 3, 4: 4, 5: 6, 6: 6, 7: 12, 8: 15, 9: 20, 10: 30}
FROZEN = ('Z', 'bot')

def types(kinds, p):
    out = []
    for K, ar in kinds.items():
        if K in FROZEN: continue
        for pat in itertools.product([None] + list(range(p)), repeat=ar):
            used = [j for j in pat if j is not None]
            if len(used) == len(set(used)): out.append((K, pat))
    return out

def outputs(kinds, ar, pat, p):
    srcs = [('u', i) for i in range(ar)] + [('p', j) for j in range(p) if j not in pat]
    res = []
    for K2, ar2 in kinds.items():
        for s in itertools.permutations(srcs, ar2):
            res.append((K2, s))
    return res

def frozen(o): return o[0] in FROZEN

def mirror(o, j):
    if ('p', j) in o[1]: return None
    return o

def random_rule(kinds, p, rng, pkill):
    tbl = {}
    tys = sorted(types(kinds, p), key=lambda kt: sum(1 for x in kt[1] if x is not None))
    for (K, pat) in tys:
        cands = outputs(kinds, kinds[K], pat, p)
        kills = [o for o in cands if frozen(o)]
        alive = [o for o in cands if not frozen(o)]
        met = [(i, pat[i]) for i in range(len(pat)) if pat[i] is not None]
        if not met:
            tbl[(K, pat)] = rng.choice(kills) if rng.random() < pkill else rng.choice(alive)
            continue
        forced, ok = None, True
        for i, j in met:
            sub = list(pat); sub[i] = None
            so = tbl[(K, tuple(sub))]
            if frozen(so): continue
            mo = mirror(so, j)
            if mo is None or (forced is not None and forced != mo): ok = False; break
            forced = mo
        if not ok:
            tbl[(K, pat)] = rng.choice(kills)
        elif forced is not None:
            tbl[(K, pat)] = rng.choice(kills) if rng.random() < pkill else forced
        else:
            tbl[(K, pat)] = rng.choice(kills) if rng.random() < pkill else rng.choice(alive)
    def rule(params, pt, tbl=tbl):
        K, t = pt
        if K in FROZEN: return pt
        pat = tuple(params.index(a) if a in params else None for a in t)
        o = tbl[(K, pat)]
        return (o[0], tuple(t[s[1]] if s[0] == 'u' else params[s[1]] for s in o[1]))
    return rule, tbl

def check_kprime(tbl):
    for (K, pat), o in tbl.items():
        for i, j in enumerate(pat):
            if j is None: continue
            sub = list(pat); sub[i] = None
            so = tbl[(K, tuple(sub))]
            if frozen(o) or frozen(so): continue
            if mirror(so, j) != o: return False
    return True

if __name__ == '__main__':
    d, L, nsys, seed = (int(a) for a in sys.argv[1:5])
    kinds = {('U%d' % i): d for i in range(L)}
    kinds['Z'] = 1; kinds['bot'] = 0
    n = len(kinds); bound = n * d * G[2 * d - 2]
    rng = random.Random(seed)
    hist = {}; worst = (0, None); inf = 0; zkill = 0
    for s in range(nsys):
        gens = []
        for g in range(rng.choice([1, 2])):
            p = rng.choice([1, 1, 2])
            rule, tbl = random_rule(kinds, p, rng, pkill=rng.choice([0.15, 0.3, 0.5]))
            assert check_kprime(tbl)
            T.check_rule(kinds, p, rule)
            gens.append((p, rule))
        r = T.shortest_trap(kinds, gens)
        if r.length == math.inf:
            inf += 1; continue
        if r.xw[0] == 'Z': zkill += 1
        hist[r.length] = hist.get(r.length, 0) + 1
        if r.length > worst[0]: worst = (r.length, s)
        if r.length > bound:
            print('VIOLATION', s, r.length, bound, r.word, r.x, r.A); sys.exit(1)
    print('d=%d L=%d (n=%d) systems=%d seed=%d: orbit-finite %d; ell histogram %s; max %s; '
          'optimal trap ends in Z: %d; bound n*d*g(2d-2)=%d'
          % (d, L, n, nsys, seed, inf, dict(sorted(hist.items())), worst, zkill, bound))
