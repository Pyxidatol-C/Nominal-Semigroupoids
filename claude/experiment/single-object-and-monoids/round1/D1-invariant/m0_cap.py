# find the members of M_0 (support {0,1}) whose closure hit the orbit cap in m0_supp2.py, and rerun them with a larger cap
import random, time, sys, pickle
from m0 import *
random.seed(3)
pats = patterns(K, 2)
def random_top():
    t = {}
    for x in pats:
        if x[0] == 'P' and all(a < 0 for a in x[1]):
            t[x] = random.choice([x, ('P', (x[1][1], x[1][0]))])
        else:
            t[x] = random.choice(elements_over([0, 1] + [a for a in x[1] if a < 0]))
    return t
for _ in range(1500): random_top()          # replay the random stream of part (a)
M2 = list(all_tables(2, only_M0=True)); t0 = time.time(); caps = []
for t in random.sample(M2, 150):
    res = closure_until_pump([(2, table_rule(t, 2))], T=9, maxreps=4000, maxlen=30)
    if res[0] == 'cap': caps.append(t); print({x: y for x, y in t.items() if x != y})
    if time.time() - t0 > 90: break
pickle.dump(caps, open('caps.pkl', 'wb'))
