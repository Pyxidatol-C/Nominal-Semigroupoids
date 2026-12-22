# The class M_0 on X = A^(2) + A + {T}:
#   f in M_0  iff  f restricted to A^(2) is id or the swap s,
#                  and f fixes every atom or fixes no atom outside supp(f).
# Checks (exact, symbolic; a table on range(k) describes a map supported by {0..k-1}):
#  (1) every member of M_0 with support in {0,1} has no trap or leak (pumps() empty);
#  (2) closure: composites f g^pi of members, over all relative placements of supports, lie in M_0
#      (exhaustive for supports in {0} x {0}, {0,1} x {0}; random sample for {0,1} x {0,1});
#  (3) converse: a top map f with support in {0} lies in M_0 iff <f^pi : pi> has no trap or leak;
#      for f outside M_0 a trap or leak is found among words of length <= 2.
import itertools, random, sys, time
from symb import *
from ex import K, pairs_part

def elements_over(atoms):
    out = [('T', ())] + [('A', (a,)) for a in atoms]
    out += [('P', (a, b)) for a in atoms for b in atoms if a != b]
    return out

def in_M0(tbl, k):
    pp_ = pairs_part(tbl)
    if pp_ is None: return False
    atoms_fixed = all(y == x for x, y in tbl.items() if x[0] == 'A')
    generic_moved = tbl[('A', (-1,))] != ('A', (-1,))
    return atoms_fixed or generic_moved

def all_tables(k, only_top=False, only_M0=False):
    pats = patterns(K, k)
    choices = []
    for x in pats:
        vars_ = [a for a in x[1]]
        opts = elements_over(list(range(k)) + [a for a in vars_ if a < 0])
        if x[0] == 'P' and only_M0:
            opts = [x, ('P', (x[1][1], x[1][0]))]
        elif x[0] == 'P' and only_top and all(a < 0 for a in x[1]):
            opts = [x, ('P', (x[1][1], x[1][0]))]
        choices.append(opts)
    for combo in itertools.product(*choices):
        tbl = dict(zip(pats, combo))
        if only_M0 and not in_M0(tbl, k): continue
        yield tbl

def table_rule(tbl, k):
    F0 = 10**6
    def rule(params, x):
        fw = {a: i for i, a in enumerate(params)}
        back = {i: a for i, a in enumerate(params)}
        xs = []
        for j, a in enumerate(x[1]):
            if a in fw: xs.append(fw[a])
            else: xs.append(F0 + j); back[F0 + j] = a
        y = apply(tbl, k, (x[0], tuple(xs)))
        return (y[0], tuple(back.get(a, a) for a in y[1]))
    return rule

def compose_placed(t1, k1, t2, k2):
    """all f g^pi for the relative placements of supp(g) = range(k2) against range(k1)"""
    rule2 = table_rule(t2, k2)
    for params, nn in param_instances(k1, k2):
        kk = k1 + nn
        yield compose_gen(K, t1, k1, rule2, params, kk), kk

def closure_until_pump(gens, T=5, maxreps=1500, maxlen=4):
    t0, _ = identity(K); key0 = table_key(t0)
    reps = {key0: (t0, 0, 0)}; frontier = [key0]; L = 0
    while frontier and L < maxlen:
        L += 1; nxt = []
        for key in frontier:
            tbl, k, _ = reps[key]
            for (pn, rule) in gens:
                for params, nn in param_instances(k, pn):
                    k2 = k + nn
                    h = compose_gen(K, tbl, k, rule, params, k2)
                    s = least_support(K, h, k2)
                    if len(s) > T: return ('support>T', L, len(reps))
                    lab = {a: i for i, a in enumerate(s)}
                    h2 = relabel_table(K, h, k2, lab, len(s))
                    hc, hk = canonical(K, h2, len(s))
                    if hk not in reps:
                        if pumps(K, hc, len(s)): return ('pump', L, len(reps))
                        reps[hk] = (hc, len(s), L); nxt.append(hk)
                        if len(reps) > maxreps: return ('cap', L, len(reps))
        frontier = nxt
    return ('finite' if not frontier else 'maxlen', L, len(reps))

if __name__ == '__main__':
    what = sys.argv[1] if len(sys.argv) > 1 else 'all'
    t0 = time.time()
    M1 = list(all_tables(1, only_M0=True)); M2 = list(all_tables(2, only_M0=True))
    print('members of M_0 with support in {0}:', len(M1), '; in {0,1}:', len(M2))
    if what in ('all', 'tlf'):
        bad = [t for t in M2 if pumps(K, t, 2)]
        print('(1) members with support in {0,1} that are traps or leaks:', len(bad))
    if what in ('all', 'closure'):
        n = 0; bad = 0
        for A_, ka in [(M1, 1), (M2, 2)]:
            for t1 in A_:
                for t2 in M1:
                    for h, kk in compose_placed(t1, ka, t2, 1):
                        n += 1
                        if not in_M0(h, kk): bad += 1
        print('(2) exhaustive composites (supp {0} or {0,1}) x (supp {0}):', n, 'checked,', bad, 'outside M_0')
        random.seed(7); n = 0; bad = 0
        for _ in range(4000):
            t1 = random.choice(M2); t2 = random.choice(M2)
            for h, kk in compose_placed(t1, 2, t2, 2):
                n += 1
                if not in_M0(h, kk): bad += 1
        print('    random composites (supp {0,1}) x (supp {0,1}), all placements:', n, 'checked,', bad, 'outside M_0')
    if what in ('all', 'converse'):
        tops = list(all_tables(1, only_top=True))
        stats = {}
        for t in tops:
            m = in_M0(t, 1)
            res = closure_until_pump([(1, table_rule(t, 1))], T=5, maxreps=1500, maxlen=6)
            key = (m, res[0], res[1] if res[0] == 'pump' else None)
            stats[key] = stats.get(key, 0) + 1
        print('(3) top maps with support in {0}:', len(tops))
        for key in sorted(stats, key=str):
            print('    in M_0 = %s, outcome %s, at word length %s: %d maps' % (key[0], key[1], key[2], stats[key]))
    print('time %.1fs' % (time.time() - t0))
