# Census of ALL one-letter-orbit automata on X = {T} + A + A^(2) whose letter delta_a (supp in {a}) is top,
# i.e. permutes the generic pairs.  2*2*5*2*5*5 = 1000 systems.  For each: exact orbit closure (symbolic),
# stopping at the first trap/leak.  Usage: python3 census.py [T] [maxreps]
import sys, itertools, collections
from core import *

TOPT = ['T', 'a']                     # image of T
AOPT = ['T', 'a']                     # image of a
BOPT = ['T', 'a', 'b', 'ab', 'ba']    # image of b != a ; also of (a,b) and (b,a), with b the other atom
GOPT = ['id', 'swap']                 # generic pairs

def mk(o, a, b):
    return {'T': ('T', ()), 'a': ('L', (a,)), 'b': ('L', (b,)), 'ab': ('P', (a, b)), 'ba': ('P', (b, a))}[o]

def make_rule(spec):
    t, sa, sb, g, pab, pba = spec
    def rule(params, y):
        a = params[0]
        if y[0] == 'T': return mk(t, a, None)
        if y[0] == 'L':
            b = y[1][0]
            return mk(sa, a, None) if b == a else mk(sb, a, b)
        b, c = y[1]
        if b == a: return mk(pab, a, c)
        if c == a: return mk(pba, a, b)
        return y if g == 'id' else ('P', (c, b))
    return rule

def analyse(kinds, gens, T, maxreps):
    t0, k0 = identity(kinds); key0 = table_key(t0)
    reps = {key0: (t0, 0, 0)}; frontier = [key0]; L = 0
    while frontier:
        L += 1; nxt = []
        for key in frontier:
            tbl, k, _ = reps[key]
            for (p, rule) in gens:
                for params, nn in param_instances(k, p):
                    k2 = k + nn
                    h = compose_gen(kinds, tbl, k, rule, params, k2)
                    s = least_support(kinds, h, k2)
                    if len(s) > T: return 'support>T', L, reps
                    lab = {a: i for i, a in enumerate(s)}
                    h2 = relabel_table(kinds, h, k2, lab, len(s))
                    hc, hk = canonical(kinds, h2, len(s))
                    if hk not in reps:
                        reps[hk] = (hc, len(s), L); nxt.append(hk)
                        if pumps(kinds, hc, len(s)): return 'pump', L, reps
                        if len(reps) > maxreps: return 'cap', L, reps
        frontier = nxt
    return 'finite', L, reps

if __name__ == '__main__':
    T = int(sys.argv[1]) if len(sys.argv) > 1 else 5
    maxreps = int(sys.argv[2]) if len(sys.argv) > 2 else 400
    tally = collections.Counter(); good = []
    for spec in itertools.product(TOPT, AOPT, BOPT, GOPT, BOPT, BOPT):
        st, L, reps = analyse(K_TL, [(1, make_rule(spec))], T, maxreps)
        tally[st] += 1
        if st == 'finite':
            reach = any(is_pair(apply(tbl, k, ('L', (BIG,)))) or any(is_pair(y) for x, y in tbl.items() if x[0] in 'TL')
                        for tbl, k, _ in reps.values())
            G = sorted(set(dagger(tbl, k) for tbl, k, _ in reps.values()))
            good.append((spec, len(reps), reach, G))
    print('tally:', dict(tally))
    print('trapless, leakless, orbit-finite systems: %d' % len(good))
    print('  of which some one-register state reaches a pair: %d' % sum(1 for g in good if g[2]))
    print('  of which G nontrivial (some dagger = swap) and pairs reached from L: %d' % sum(1 for g in good if g[2] and 'swap' in g[3]))
    print('  (T-image, a-image, b-image, generic pairs, (a,b)-image, (b,a)-image) : orbits, pairs reached from L, daggers')
    for g in good:
        if g[2]: print('   ', g)
