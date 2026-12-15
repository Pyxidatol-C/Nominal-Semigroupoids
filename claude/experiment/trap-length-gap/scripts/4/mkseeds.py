#!/usr/bin/env python3
"""Write the hand-made systems as rule tables (JSON lines in out/seeds_*.jsonl), with kinds renamed
K0, K1, ... so that search.py can start hill climbing from them."""
import json, os
from trapsolver import Q, shortest_trap
from randsys import rule_to_table, system_from_tables
from search import tab_to_json, make_Q
from examples import chain2, two_cycles, L3
from shiftfamily import system as shift_system


def save_seed(name, kinds, gens):
    names = list(kinds)
    ren = {K: 'K%d' % i for i, K in enumerate(names)}
    arities = [kinds[K] for K in names]
    Qs = Q(make_Q(arities))

    def wrap(rule):
        inv = {v: k for k, v in ren.items()}
        return lambda b, pt: (lambda y: (ren[y[0]], y[1]))(rule(b, (inv[pt[0]], pt[1])))
    tabs = [(p, rule_to_table(Qs, p, wrap(g))) for p, g in gens]
    r = shortest_trap(Qs, system_from_tables(Qs, tabs))
    rec = dict(name=name, arities=arities, ps=[p for p, _ in tabs], obj='ell', value=r.length,
               tables=[tab_to_json(t) for _, t in tabs])
    path = os.path.join('out', 'seeds_%s.jsonl' % name)
    with open(path, 'w') as f:
        f.write(json.dumps(rec) + '\n')
    print(name, arities, 'ell =', r.length, '->', path)


if __name__ == '__main__':
    for m in (2, 3, 4):
        k, g, _ = chain2(m)
        save_seed('chain%d' % m, k, g)
    k, g = shift_system((1, 2, 0), (0, 2, 1))
    save_seed('S12', k, g)
    # S12 on a first copy of A^(3), a second copy fixed by every generator (start for Q = 3,3)
    f12 = g[0][1]
    save_seed('S12x2', dict(k, R=3), [(1, lambda b, pt, f12=f12: pt if pt[0] == 'R' else f12(b, pt))])
    for p1, p2, nm in [([(1, 0, 2)], [(1, 2, 0)], 'twocyc32'), ([(1, 2, 0)], [(1, 0, 2), (0, 1, 2)], 'twocyc33'),
                       ([(1, 0, 2)], [(1, 2, 0), (0, 1, 2), (0, 1, 2)], 'twocyc34')]:
        k, g, _ = two_cycles(p1, p2)
        save_seed(nm, k, g)
