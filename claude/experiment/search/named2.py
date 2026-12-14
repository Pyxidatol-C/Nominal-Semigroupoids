import sys, random, collections, time
from named import *

def two_stage(n, seed, p, T2=9, R2=6000):
    rng = random.Random(seed)
    specs = {}
    for _ in range(n):
        s = random_spec2(rng, p); specs[tuple(sorted(s.items()))] = s
    stats = collections.Counter(); und = []; bad = []; fin = collections.Counter(); t0 = time.time()
    for s in specs.values():
        r = analyse_lv(K2, [(2, rule2(s))], T=5, maxreps=400)
        if r['status'] in ('support>T', 'cap') and not r['kinds']:
            r = analyse_lv(K2, [(2, rule2(s))], T=T2, maxreps=R2)
            stats['second stage needed'] += 1
        pump = bool(r['kinds'])
        if r['status'] == 'finite':
            if pump: bad.append(s)
            else: stats['orbit-finite, no pump (closure complete)'] += 1; fin[(r['maxsupp'])] += 1
        elif pump:
            stats['pump found (min word length %d)' % r['minlen']] += 1
        else:
            stats['UNDECIDED ' + r['status']] += 1; und.append((s, r['norbits'], r['maxsupp']))
    print(f"named rank-2 family: {len(specs)} distinct systems (n={n}, seed={seed}, p={p}), {time.time()-t0:.0f}s")
    for k, v in sorted(stats.items()): print("  ", k, v)
    print("   max support among orbit-finite systems:", dict(sorted(fin.items())))
    print("   contradictions with Claim 4:", len(bad)); print("   undecided:", len(und))
    for u in und[:10]: print("     ", u)

if __name__ == '__main__':
    two_stage(int(sys.argv[1]), int(sys.argv[2]), float(sys.argv[3]))
