#!/usr/bin/env python3
"""Referee check of the cutting argument of section 6, performed concretely.

For random general d = 1 systems and random words w that are traps (start x = (a, t), case Z of
Lemma 2.1), compute the concrete states of section 6 along the run:
  Z1: (u_i, v_i, x_i), named atoms {a};   Z2: (u_i, x_i, z_i), none;   Z3: (u_i, x_i, z_i), named {b}
(u, v = generic labels; c_y, c_z never occur in x_i, z_i, so they are left out). For EVERY pair of
times s < s' with the same abstract state, build a permutation pi fixing the named atoms with
state_s^pi = state_s', form w' = f_1..f_s (f_{s'+1}..f_j)^{pi^-1}, and test with the LITERAL
definitions (lemma21.literal: least support computed, generic fixing tested on all points) that
w' is a trap from the same x, and that it satisfies the same case Z with the same named atom.
Pairs where x_s or z_s carries an atom that is a parameter are counted separately.

Usage: python3 cut_check.py [systems] [words] [seed] [mutant]   (mutant 1: forget the named atoms)
"""
import sys, random
sys.dont_write_bytecode = True
from lemma21 import rand_system, rand_word, run, literal, Gw, ap, FRESH1
MUT = 0   # power test: 1 = forget the named atom (N = {} in all cases); must give failures


def prefix_runs(gens, word, pt):
    out = [pt]
    for gi, P in word:
        pt = ap(gens[gi], P, pt)
        out.append(pt)
    return out


def glabels(gens, word, t):
    out = [t]
    for gi, _ in word:
        if t is not None:
            code = gens[gi][1][t]
            t = code[1] if code[0] == 'K' else None
        out.append(t)
    return out


def canon(state, named):
    ren, out = {}, []
    for p in state:
        if isinstance(p, tuple) and p[0] == 'L' and p[1] not in named:
            out.append(('L', ('anon', ren.setdefault(p[1], len(ren))), p[2]))
        else:
            out.append(p)
    return tuple(out), ren


def case_of(gens, word, x):
    """the cases of Lemma 2.1 satisfied from start x (with its named atom), or []"""
    a, t = x[1], x[2]
    if Gw(None, gens, word, t) != t:
        return []
    y = run(gens, word, x)
    if y == x:
        return []
    cs = []
    if y[0] == 'L' and Gw(None, gens, word, y[2]) == y[2]:
        cs.append(('Z1', y))
    if y[0] == 'O' and run(gens, word, y) == y:
        cs.append(('Z2', y))
    if y[0] == 'L' and y[1] != a and run(gens, word, y) == y:
        cs.append(('Z3', y))
    return cs


def states(gens, word, x, case, y):
    t = x[2]
    u = glabels(gens, word, t)
    xs = prefix_runs(gens, word, x)
    if case == 'Z1':
        v = glabels(gens, word, y[2])
        return [(u[i], v[i], xs[i]) for i in range(len(word) + 1)], (set() if MUT else {x[1]})
    zs = prefix_runs(gens, word, y)
    named = {y[1]} if (case == 'Z3' and not MUT) else set()
    return [(u[i], xs[i], zs[i]) for i in range(len(word) + 1)], named


def perm_from(ren_s, ren_t):
    """pi with pi(atom of state_s) = matching atom of state_s', as a dict; extended to a permutation"""
    inv_t = {v: k for k, v in ren_t.items()}
    m = {a: inv_t[i] for a, i in ren_s.items()}
    dom, ran = set(m), set(m.values())
    for p, q in zip(sorted(ran - dom), sorted(dom - ran)):
        m[p] = q
    return m


if __name__ == '__main__':
    nsys = int(sys.argv[1]) if len(sys.argv) > 1 else 2000
    nw = int(sys.argv[2]) if len(sys.argv) > 2 else 40
    seed = int(sys.argv[3]) if len(sys.argv) > 3 else 1
    MUT = int(sys.argv[4]) if len(sys.argv) > 4 else 0
    rng = random.Random(seed)
    cuts = bad = param_cuts = 0
    per_case = {'Z1': 0, 'Z2': 0, 'Z3': 0}
    for _ in range(nsys):
        n1, n0, gens = rand_system(rng)
        for _ in range(nw):
            word = rand_word(rng, gens, rng.randint(3, 9), list(range(rng.randint(2, 4))))
            U = {p for _, P in word for p in P}
            for a in sorted(U) + [FRESH1]:
                for t in range(n1):
                    x = ('L', a, t)
                    for case, y in case_of(gens, word, x):
                        st, named = states(gens, word, x, case, y)
                        can = [canon(s, named) for s in st]
                        for s in range(len(word) + 1):
                            for s2 in range(s + 1, len(word) + 1):
                                if can[s][0] != can[s2][0]:
                                    continue
                                pi = perm_from(can[s][1], can[s2][1])
                                pinv = {v: k for k, v in pi.items()}
                                w2 = word[:s] + [(gi, tuple(pinv.get(p, p) for p in P)) for gi, P in word[s2:]]
                                cuts += 1
                                per_case[case] += 1
                                atoms_s = {p[1] for p in st[s] if isinstance(p, tuple) and p[0] == 'L'}
                                if atoms_s & U:
                                    param_cuts += 1
                                ok = False
                                if w2:
                                    trap_x, _ = literal(n1, n0, gens, w2)
                                    cs = dict(case_of(gens, w2, x))
                                    ok = x in trap_x and case in cs and \
                                        (case != 'Z3' or cs['Z3'] == y) and (case != 'Z2' or cs['Z2'] == y)
                                if not ok:
                                    bad += 1
                                    if bad <= 5:
                                        print('CUT FAILS', case, gens, word, x, s, s2, w2)
    print(f'{cuts} cuts performed ({per_case}; {param_cuts} with x_s or z_s on a parameter atom): '
          f'{bad} failures (w\' not a literal trap of the same case from the same x).')
