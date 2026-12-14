import sys, time, random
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
seed, want = int(sys.argv[1]), int(sys.argv[2])
rng = random.Random(seed)
acyc = [s for s in specs if no_same_cycle(s)]
rng.shuffle(acyc); done = 0
for spec in acyc:
    r = analyse(kinds, [(1, mk(spec))], T=5, maxreps=1500)
    if r['status'] == 'finite' or r['kinds']: continue
    t0 = time.time()
    r = analyse(kinds, [(1, mk(spec))], T=8, maxreps=600000)
    print(seed, spec, r['status'], r['norbits'], r['maxsupp'], 'PUMP' if r['kinds'] else 'no pump', f"{time.time()-t0:.0f}s", flush=True)
    done += 1
    if done >= want: break
