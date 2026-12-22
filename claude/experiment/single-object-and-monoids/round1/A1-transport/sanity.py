# Sanity checks of pool.trap_or_leak on the notes' margin examples (pool of 6 atoms, atom 5 fresh).
from pool import *
P = list(range(6)); X = P + [('bot',)]
dela = {x: (('bot',) if x == 0 else x) for x in X}                      # del_0: a trap and a leak
swap = {x: ({0: 1, 1: 0}.get(x, x) if isinstance(x, int) else x) for x in X}   # (0 1): trap and leak
h = {x: (x if x in (0, ('bot',)) else ('bot',)) for x in X}              # h_0: neither
const = {x: (0 if isinstance(x, int) else x) for x in X}                 # const_0: neither
for name, t in [('del_0', dela), ('(0 1)', swap), ('h_0', h), ('const_0', const)]:
    print(name, sorted({w[0] for w in trap_or_leak(t, X, set(), P)}))
