import sys, random, collections, time
from symb import *
from symfam import rank1_family, rank2_family

def two_stage(kinds, specs, mk, label, T1=5, R1=1500, T2=8, R2=40000):
    stats = collections.Counter(); bad = []; und = []; hist = collections.Counter(); t0 = time.time()
    for spec in specs:
        r = analyse(kinds, [(1, mk(spec))], T=T1, maxreps=R1)
        if r['status'] != 'finite' and not r['kinds']:
            r = analyse(kinds, [(1, mk(spec))], T=T2, maxreps=R2)
        pump = bool(r['kinds'])
        if r['status'] == 'finite':
            stats[('orbit-finite (closure complete)', 'pump' if pump else 'no pump')] += 1
            hist[r['maxsupp']] += 1
            if pump: bad.append((spec, r))
        elif pump: stats[('closure not complete', 'pump')] += 1
        else:
            stats[('closure not complete', 'no pump found: UNDECIDED')] += 1
            und.append((spec, r['status'], r['norbits'], r['maxsupp']))
        if pump:
            ks = r['kinds']
            stats[('pump kinds', 'S=supp(X) works' if any(k[0] for k in ks) else 'needs larger S', 'trap exists' if any(k[2] for k in ks) else 'no trap', 'loss exists' if any(k[1] for k in ks) else 'no loss')] += 1
            stats[('min pump word length', r['minlen'])] += 1
    print(f"{label}: {len(specs)} systems, {time.time()-t0:.0f}s")
    for k, v in sorted(stats.items(), key=str): print("  ", k, v)
    print("   max support among orbit-finite systems:", dict(sorted(hist.items())))
    print("   CONTRADICTIONS with Claim 4 (finite but pump):", len(bad))
    for b in bad[:5]: print("     ", b)
    print("   undecided:", len(und))
    for u in und[:25]: print("     ", u)
    sys.stdout.flush()

if __name__ == '__main__':
    which = sys.argv[1]
    if which == 'r1':
        nl, nc = int(sys.argv[2]), int(sys.argv[3])
        kinds, specs, mk = rank1_family(nl, nc)
        if len(sys.argv) > 4: random.seed(5); specs = random.sample(specs, int(sys.argv[4]))
        two_stage(kinds, specs, mk, f"rank-1 family nl={nl} nc={nc}")
    else:
        kinds, specs, mk = rank2_family()
        if which == 'r2gt': specs = [s for s in specs if s[0] == 'id']
        elif which != 'r2all': random.seed(int(sys.argv[2])); specs = random.sample(specs, int(which))
        two_stage(kinds, specs, mk, "rank-2 family " + which, R2=6000)
