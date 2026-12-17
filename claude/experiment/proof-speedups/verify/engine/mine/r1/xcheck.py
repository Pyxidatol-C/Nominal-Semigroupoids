# third check of the engine's certificates with review-1's refsolver.is_trap (fresh-copy form of Def. 5)
import sys, json, itertools
sys.dont_write_bytecode = True
from refsolver import System, is_trap, is_leak
from clockdef import clock_machine, nonid_cycle
import perm_ref
def pm_sys(m):
    idt = tuple(range(m)); path = [s for s in itertools.permutations(range(m)) if s != idt] + [idt]
    Phi = {path[i]: path[i + 1] for i in range(len(path) - 1)}; Phi[idt] = idt
    f = perm_ref.perm_rule(m, path, Phi)
    return System([('I', (None,)), ('M', (None,) * (m + 1))], [(m + 1, f)]), {'f': 0}
def clock_sys(m, P):
    kinds, gens = clock_machine(m, nonid_cycle(m, P), c3='D')
    return System([(K, (None,) * k) for K, k in kinds.items()], gens), {'f%d' % i: i for i in range(P)}
for fn in sys.argv[1:]:
    d = json.load(open(fn)); c = d['cert']
    S, gi = pm_sys(*d['args']) if d['fam'] == 'Pm' else clock_sys(*d['args'])
    word = [(gi[l['gen']], tuple(l['atoms'])) for l in c['word']]
    x = (c['x']['orbit'], tuple(c['x']['atoms'])); A = set(c['A'])
    print(fn, 'is_trap', is_trap(S, word, x, A), 'is_leak', is_leak(S, word, x, A))
