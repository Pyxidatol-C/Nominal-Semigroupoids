# classification of the 72 'age-monotone forgetting' systems of the rank-2 family (hand argument: supports <= 10)
import sys, collections, time
from symb import *
from symfam import rank2_family
kinds, specs, mk = rank2_family()
def agemono(s):
    pg, pc, pd, sg, sc, kk = s
    if (pg, sg) == ('sa', 'ca'): return pc in ('id', 'sc', 'k') and pd in ('id', 'sa', 'k')
    if (pg, sg) == ('sb', 'ac'): return pc in ('id', 'sb', 'k') and pd in ('id', 'sc', 'k')
    return False
sub = [s for s in specs if agemono(s)]
k, K = int(sys.argv[1]), int(sys.argv[2])
st = collections.Counter()
for idx, spec in enumerate(sub):
    if idx % K != k: continue
    r = analyse(kinds, [(1, mk(spec))], T=5, maxreps=1500)
    if r['status'] != 'finite' and not r['kinds']:
        r = analyse(kinds, [(1, mk(spec))], T=10, maxreps=6000)
    cls = 'finite' if r['status'] == 'finite' else ('PUMP' if r['kinds'] else 'undecided')
    st[cls] += 1
    print(cls, ','.join(spec), r['status'], r['norbits'], r['maxsupp'], flush=True)
print('SUMMARY', k, K, len(sub), dict(st), flush=True)
