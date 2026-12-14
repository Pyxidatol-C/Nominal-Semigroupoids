# list all undecided systems of the rank-2 family inside the sub-family pg in {sa,sb}, sg in {ac,ca}
import sys, collections, time
from symb import *
from symfam import rank2_family
kinds, specs, mk = rank2_family()
k, K = int(sys.argv[1]), int(sys.argv[2])
sub = [s for s in specs if not (s[0] in ('sa', 'sb') and s[3] in ('ac', 'ca'))]
st = collections.Counter()
for idx, spec in enumerate(sub):
    if idx % K != k: continue
    r = analyse(kinds, [(1, mk(spec))], T=5, maxreps=1500)
    if r['status'] != 'finite' and not r['kinds']:
        r = analyse(kinds, [(1, mk(spec))], T=8, maxreps=6000)
    cls = 'finite' if r['status'] == 'finite' else ('pump' if r['kinds'] else 'undecided')
    st[cls] += 1
    if cls == 'undecided': print('UND', ','.join(spec), r['status'], r['norbits'], r['maxsupp'], flush=True)
print('SUMMARY', k, K, len(sub), dict(st), flush=True)
