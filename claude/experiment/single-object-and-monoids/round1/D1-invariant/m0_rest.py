# the M_0 maps of support {0} whose closure did not finish by word length 6 in m0.py: rerun them longer
from m0 import *
tops = list(all_tables(1, only_top=True))
for t in tops:
    if not in_M0(t, 1): continue
    res = closure_until_pump([(1, table_rule(t, 1))], T=5, maxreps=1500, maxlen=6)
    if res[0] != 'finite':
        res2 = closure_until_pump([(1, table_rule(t, 1))], T=7, maxreps=5000, maxlen=40)
        print({x: y for x, y in t.items() if x != y}, res, '->', res2)
