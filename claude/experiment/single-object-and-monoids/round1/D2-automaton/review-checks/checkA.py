import sys, time
from eng import *
from autos import *
t0 = time.time()
which = sys.argv[1]; ns = [int(v) for v in sys.argv[2].split(',')]; top = sys.argv[3] == 'T' if len(sys.argv) > 3 else False
L = dict(flag=[(1, flag)], sib1=[(1, sib1)], sib2=[(1, sib2)], sib3=[(1, sib3)], sibG=[(1, sibG)], cancel=[(1, cancel)],
         se=[(0, s_swap), (1, e_store)], two=[(1, d0), (1, d1)])[which]
for n in ns:
    w, st = closure(n, top, L, cap=200000)
    reps = orbit_reps(n, top, list(w)) if st == 'done' else []
    print(which, 'top' if top else 'noT', 'pool', n, st, 'size', len(w), 'orbits', len(reps), '%.1fs' % (time.time() - t0))
    sys.stdout.flush()
