import sys, time
from symb import *
from symfam import rank1_family
kinds, specs, mk = rank1_family(3, 0)
tests = [((('same', 1), ('same', 2), ('par', 0)), (('par', 0), ('par', 0), ('par', 1)), ()),
         ((('same', 1), ('same', 2), ('par', 0)), (('par', 0), ('par', 1), ('par', 0)), ())]
for spec in tests[:int(sys.argv[1])]:
    t0 = time.time()
    r = analyse(kinds, [(1, mk(spec))], T=8, maxreps=int(sys.argv[2]))
    print(spec, r['status'], r['norbits'], r['maxsupp'], bool(r['kinds']), f"{time.time()-t0:.0f}s", flush=True)
