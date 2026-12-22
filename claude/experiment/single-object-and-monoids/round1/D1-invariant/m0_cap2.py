# rerun the first capped M_0 map from m0_cap.py with a larger orbit cap; report max support and pumps
import pickle, time
from m0 import *
t = pickle.load(open('caps.pkl', 'rb'))[int(__import__('sys').argv[1]) if len(__import__('sys').argv) > 1 else 0]
t0 = time.time()
reps = {}; key0 = None
t_id, _ = identity(K); key0 = table_key(t_id); reps = {key0: (t_id, 0, 0)}; frontier = [key0]; L = 0
rule = table_rule(t, 2); maxsupp = 0; status = 'finite'; npump = 0
while frontier:
    L += 1; nxt = []
    for key in frontier:
        tbl, k, _ = reps[key]
        for params, nn in param_instances(k, 2):
            k2 = k + nn
            h = compose_gen(K, tbl, k, rule, params, k2)
            s = least_support(K, h, k2)
            lab = {a: i for i, a in enumerate(s)}
            hc, hk = canonical(K, relabel_table(K, h, k2, lab, len(s)), len(s))
            if hk not in reps:
                reps[hk] = (hc, len(s), L); nxt.append(hk); maxsupp = max(maxsupp, len(s))
                if pumps(K, hc, len(s)): npump += 1
    frontier = nxt
    print('length', L, 'orbits', len(reps), 'max support', maxsupp, 'pumps', npump, '%.0fs' % (time.time() - t0), flush=True)
    if time.time() - t0 > 100: status = 'time'; break
print(status)
