import sys, time
sys.dont_write_bytecode = True
from crossN3 import N3_rules
from trapsolver import shortest_trap, check_rule
for a in sys.argv[1:]:
    p, q = map(int, a.split(','))
    kinds, gens = N3_rules(p, q)
    for k, g in gens: check_rule(kinds, k, g)
    t0 = time.time()
    r = shortest_trap(kinds, gens); rp = shortest_trap(kinds, gens, leaks=True)
    print(f'N3({p},{q}): ell={r.length} ell_prime={rp.length} pq^2={p*q*q}  x={r.x} A={r.A} xw={r.xw}  {time.time()-t0:.1f}s', flush=True)
