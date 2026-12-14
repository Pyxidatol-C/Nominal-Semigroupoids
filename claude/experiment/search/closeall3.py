# Close ALL 'undecided' acyclic 3-level systems of partition k (of K) with a high threshold.
import sys, time, collections
from symb import *
from symfam import rank1_family
kinds, specs, mk = rank1_family(3, 0)
def no_same_cycle(spec):
    g = spec[0]
    for l in range(3):
        m = l
        for _ in range(4):
            kk, v = g[m]
            if kk == 'par': break
            m = v
        else: return False
    return True
k, K = int(sys.argv[1]), int(sys.argv[2])
acyc = [s for s in specs if no_same_cycle(s)]
st = collections.Counter()
for idx, spec in enumerate(acyc):
    if idx % K != k: continue
    r = analyse(kinds, [(1, mk(spec))], T=5, maxreps=1500)
    if r['status'] == 'finite' or r['kinds']: continue
    t0 = time.time()
    r = analyse(kinds, [(1, mk(spec))], T=8, maxreps=600000)
    st[(r['status'], 'PUMP' if r['kinds'] else 'no pump', r['maxsupp'])] += 1
    print(idx, spec, r['status'], r['norbits'], r['maxsupp'], 'PUMP' if r['kinds'] else 'no pump', f"{time.time()-t0:.0f}s", flush=True)
print("SUMMARY", k, K, dict(st), flush=True)
