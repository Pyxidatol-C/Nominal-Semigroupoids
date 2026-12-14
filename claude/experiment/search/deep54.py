import sys, collections, time
from symb import *
from symfam import rank2_family
from am import am
kinds, specs, mk = rank2_family()
und = sorted(set(l.strip() for f in ('und_sub.txt', 'und_rest.txt') for l in open(f)))
rest = [u for u in und if not am(tuple(u.split(',')))]
k, K, cap = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3])
st = collections.Counter()
for idx, u in enumerate(rest):
    if idx % K != k: continue
    t0 = time.time()
    r = analyse(kinds, [(1, mk(tuple(u.split(','))))], T=12, maxreps=cap)
    cls = 'finite' if r['status'] == 'finite' else ('PUMP' if r['kinds'] else 'undecided')
    st[cls] += 1
    print(cls, u, r['status'], r['norbits'], r['maxsupp'], sorted(r['kinds']), f"{time.time()-t0:.0f}s", flush=True)
print('SUMMARY', k, K, len(rest), dict(st), flush=True)
