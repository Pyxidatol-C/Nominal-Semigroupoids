import sys, time
from symb import *
from symfam import rank2_family
kinds, specs, mk = rank2_family()
spec = tuple(sys.argv[1].split(','))
t0 = time.time()
r = analyse(kinds, [(1, mk(spec))], T=int(sys.argv[2]), maxreps=int(sys.argv[3]))
print(spec, r['status'], r['norbits'], r['maxsupp'], sorted(r['kinds']), f"{time.time()-t0:.0f}s", flush=True)
