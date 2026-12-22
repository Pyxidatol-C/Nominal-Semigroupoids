# support {0,1}: (a) random top maps outside M_0: a trap or leak among words of length <= 2?
#                (b) random members of M_0: closure of the one orbit {f^pi} finite and without traps or leaks?
import random, time, sys
from m0 import *
random.seed(int(sys.argv[1]) if len(sys.argv) > 1 else 3)
pats = patterns(K, 2)
def random_top():
    t = {}
    for x in pats:
        if x[0] == 'P' and all(a < 0 for a in x[1]):
            t[x] = random.choice([x, ('P', (x[1][1], x[1][0]))])
        else:
            t[x] = random.choice(elements_over([0, 1] + [a for a in x[1] if a < 0]))
    return t
t0 = time.time(); out = {}
for _ in range(1500):
    t = random_top()
    if in_M0(t, 2): continue
    res = closure_until_pump([(2, table_rule(t, 2))], T=6, maxreps=3000, maxlen=2)
    k = (res[0], res[1]); out[k] = out.get(k, 0) + 1
print('(a) random top maps outside M_0, support {0,1}:', out, '%.1fs' % (time.time() - t0))
M2 = list(all_tables(2, only_M0=True)); t0 = time.time(); out = {}; worst = 0
for t in random.sample(M2, 150):
    res = closure_until_pump([(2, table_rule(t, 2))], T=9, maxreps=4000, maxlen=30)
    out[res[0]] = out.get(res[0], 0) + 1; worst = max(worst, res[2])
    if time.time() - t0 > 90: break
print('(b) random members of M_0, support {0,1}:', out, 'max orbits', worst, '%.1fs' % (time.time() - t0))
