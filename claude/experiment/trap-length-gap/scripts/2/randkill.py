#!/usr/bin/env python3
"""Random monoids in the kill-or-mirror class K' (2-upper-bounds.md, section 3), solved exactly.

Q = U(d) [+ V(d-1)] + {bot}, kinds of injective tuples; bot is fixed by every generator (frozen).
A generator orbit with p parameters is a table on equality types (kind, pattern), where pattern[i] is
the index of the parameter sitting at coordinate i of the point, or None.  Generation enforces K':
for every type tau and every met parameter c (at coordinate i), with tau - c the type where c is
replaced by a fresh atom:   f(tau) = mirror(f(tau - c))  or  f(tau) = bot  or  f(tau - c) = bot.
Types with no meeting (generic) get a random action.  The script checks the rule's equivariance and
K' itself, solves ell exactly with agent 4's solver (../4/trapsolver.py) and compares with the
bound n*d*g(2d-2) of Theorem 3.2.

usage: python3 randkill.py d nsys seed [V]     (V: add the orbit V(d-1))
"""
import sys, os, random, itertools, math
sys.dont_write_bytecode = True   # do not write caches into ../4/
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '4'))
import trapsolver as T

G = {0: 1, 1: 1, 2: 2, 3: 3, 4: 4, 5: 6, 6: 6, 7: 12, 8: 15, 9: 20, 10: 30}

def types(kinds, p):
    out = []
    for K, ar in kinds.items():
        if K == 'bot': continue
        for pat in itertools.product([None] + list(range(p)), repeat=ar):
            used = [j for j in pat if j is not None]
            if len(used) == len(set(used)): out.append((K, pat))
    return out

def outputs(kinds, K, pat, p):
    """all candidate images: ('bot',) or (K2, sources) with sources distinct, from u-coords and params."""
    ar = kinds[K]
    srcs = [('u', i) for i in range(ar)] + [('p', j) for j in range(p) if j not in pat]
    res = [('bot', ())]
    for K2, ar2 in kinds.items():
        if K2 == 'bot': continue
        for s in itertools.permutations(srcs, ar2):
            res.append((K2, s))
    return res

def mirror(out, i, j):
    """image of tau - c (c = param j, at coord i of tau) transported to tau; None if impossible."""
    if out[0] == 'bot': return out
    if ('p', j) in out[1]: return None   # would contain the fresh atom c'
    return out

def random_rule(kinds, p, rng, pkill, palive):
    tbl = {}
    tys = sorted(types(kinds, p), key=lambda kt: sum(1 for x in kt[1] if x is not None))
    for (K, pat) in tys:
        met = [(i, pat[i]) for i in range(len(pat)) if pat[i] is not None]
        cands = outputs(kinds, K, pat, p)
        if not met:
            alive = [o for o in cands if o[0] != 'bot']
            tbl[(K, pat)] = rng.choice(alive) if rng.random() > pkill else ('bot', ())
            continue
        forced = None; ok = True
        for i, j in met:
            sub = list(pat); sub[i] = None; sub = (K, tuple(sub))
            so = tbl[sub]
            if so[0] == 'bot': continue
            mo = mirror(so, i, j)
            if mo is None or (forced is not None and forced != mo): ok = False; break
            forced = mo
        if not ok: tbl[(K, pat)] = ('bot', ()); continue
        if forced is not None:
            tbl[(K, pat)] = forced if rng.random() > pkill else ('bot', ())
        else:   # all sub-types killed: free choice
            alive = [o for o in cands if o[0] != 'bot']
            tbl[(K, pat)] = rng.choice(alive) if rng.random() < palive else ('bot', ())
    def rule(params, pt, tbl=tbl):
        K, t = pt
        if K == 'bot': return pt
        pat = tuple(params.index(a) if a in params else None for a in t)
        o = tbl[(K, pat)]
        if o[0] == 'bot': return ('bot', ())
        return (o[0], tuple(t[s[1]] if s[0] == 'u' else params[s[1]] for s in o[1]))
    return rule, tbl

def check_Kprime(kinds, p, tbl):
    for (K, pat), o in tbl.items():
        for i in range(len(pat)):
            j = pat[i]
            if j is None: continue
            sub = list(pat); sub[i] = None
            so = tbl[(K, tuple(sub))]
            if o[0] == 'bot' or so[0] == 'bot': continue
            if mirror(so, i, j) != o: return False
    return True

if __name__ == '__main__':
    d, nsys, seed = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3])
    kinds = {'U': d, 'bot': 0}
    if len(sys.argv) > 4: kinds['V'] = d - 1
    n = len(kinds); bound = n * d * G[2 * d - 2]
    rng = random.Random(seed)
    hist = {}; worst = 0; inf = 0
    for s in range(nsys):
        gens = []; tbls = []
        for g in range(rng.choice([1, 2])):
            p = rng.choice([1, 2])
            rule, tbl = random_rule(kinds, p, rng, pkill=rng.choice([0.2, 0.5]), palive=0.7)
            assert check_Kprime(kinds, p, tbl)
            T.check_rule(kinds, p, rule)
            gens.append((p, rule))
        r = T.shortest_trap(kinds, gens)
        L = r.length
        if L == math.inf: inf += 1; continue
        hist[L] = hist.get(L, 0) + 1; worst = max(worst, L)
        assert L <= bound, ('VIOLATION', s, L, bound)
    print('d=%d kinds=%s systems=%d seed=%d: orbit-finite %d; histogram of ell %s; max %d; bound %d'
          % (d, kinds, nsys, seed, inf, dict(sorted(hist.items())), worst, bound))
