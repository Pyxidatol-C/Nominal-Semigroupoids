# siblings and the flagship: witnesses at short lengths
import itertools, sys
from witness import *
from autos import *
N = 7
for name, rule in ((sys.argv[1], eval(sys.argv[1])),):
    for top in ([False, True] if sys.argv[1] != 'cancel' else [True]):
        pts, tabs = make(N, top, [(1, rule)])
        found = {}
        for L in (1, 2, 3, 4):
            for w in itertools.product(range(3), repeat=L):
                if w[0] != 0: continue
                ww = [(0, (a,)) for a in w]
                r = find_witness(N, top, tabs, ww, set(w))
                if r and L not in found: found[L] = (w, r)
        print(name, 'T' if top else 'noT', {L: found[L] for L in sorted(found)} or 'no witness up to length 4 (letters in {0,1,2})')
