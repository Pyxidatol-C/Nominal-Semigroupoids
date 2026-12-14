import sys, collections
from symb import *
from symfam import rank2_family
from am import am
kinds, specs, mk = rank2_family()
good = [s for s in specs if am(s)]
k, K = int(sys.argv[1]), int(sys.argv[2])
st = collections.Counter(); ms = collections.Counter()
for idx, spec in enumerate(good):
    if idx % K != k: continue
    r = analyse(kinds, [(1, mk(spec))], T=5, maxreps=1500)
    if r['status'] != 'finite' and not r['kinds']:
        r = analyse(kinds, [(1, mk(spec))], T=10, maxreps=6000)
    cls = 'finite' if r['status'] == 'finite' else ('PUMP' if r['kinds'] else 'undecided')
    st[cls] += 1; ms[(cls, r['maxsupp'])] += 1
    if cls == 'PUMP': print('PUMP', ','.join(spec), r, flush=True)
print('SUMMARY', k, K, len(good), dict(st), dict(ms), flush=True)
