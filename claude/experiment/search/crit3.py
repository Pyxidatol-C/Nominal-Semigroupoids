# 3-level family: cross-tabulate the machine classification with the hand criterion
# "from every level the generic chain of 'same' transitions reaches a 'par' transition" (=> supports <= 15 => orbit-finite).
import collections, time
from symb import *
from symfam import rank1_family
kinds, specs, mk = rank1_family(3, 0)
def no_same_cycle(spec):
    g = spec[0]
    for l in range(3):
        m = l
        for _ in range(4):
            k, v = g[m]
            if k == 'par': break
            m = v
        else: return False
    return True
tab = collections.Counter(); t0 = time.time()
for spec in specs:
    r = analyse(kinds, [(1, mk(spec))], T=5, maxreps=1500)
    cls = 'finite' if r['status'] == 'finite' else ('pump' if r['kinds'] else 'undecided')
    tab[(cls, 'criterion holds' if no_same_cycle(spec) else 'criterion fails')] += 1
for k, v in sorted(tab.items()): print(k, v)
print(f"{time.time()-t0:.0f}s")
