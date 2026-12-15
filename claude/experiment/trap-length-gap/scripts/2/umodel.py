#!/usr/bin/env python3
"""Subset-clock monoids ("U-model", 2-upper-bounds.md section 4), solved exactly with agent 4's solver.

Q = A^(d) + {bot}.  One generator orbit h_{c,b}, parameters (c_1..c_m, b), m = d - k, C = {c_i}:
  C not inside u            -> bot
  C inside u, b not in u    -> clock move: the k atoms of u outside C sit at positions N; move them
                               (in relative order) to nxt[N], and the atoms of C (in relative order)
                               to the other positions
  C inside u, b in u        -> variant 'kill': bot          (class K', Theorem 3.2 applies)
                               variant 'id'  : u unchanged (alive deviation, outside K')
                               variant 'two' : two clock moves (alive deviation)
nxt is the colex successor on k-subsets of positions, closed into one cycle of length C(d,k).

usage: python3 umodel.py d k variant [leaks]
Imports ../4/trapsolver.py (agent 4's exact solver; see 4-solver-and-experiments.md).
"""
import sys, os, itertools, math
sys.dont_write_bytecode = True   # do not write caches into ../4/
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '4'))
import trapsolver as T

def colex_next(d, k):
    subs = sorted(itertools.combinations(range(d), k), key=lambda s: tuple(reversed(s)))
    return {subs[i]: subs[(i + 1) % len(subs)] for i in range(len(subs))}

def make(d, k, variant):
    m = d - k
    nxt = colex_next(d, k)
    def clock(t, C):
        N = tuple(i for i in range(d) if t[i] not in C)
        S = tuple(i for i in range(d) if t[i] in C)
        N2 = nxt[N]
        S2 = tuple(i for i in range(d) if i not in N2)
        new = [None] * d
        for a, b2 in zip(N, N2): new[b2] = t[a]
        for a, b2 in zip(S, S2): new[b2] = t[a]
        return tuple(new)
    def rule(params, pt):
        K, t = pt
        if K == 'bot': return pt
        C = set(params[:m]); b = params[m]
        if not C <= set(t): return ('bot', ())
        if b not in t: return ('U', clock(t, C))
        if variant == 'kill': return ('bot', ())
        if variant == 'id': return pt
        if variant == 'two': return ('U', clock(clock(t, C), C))
        raise ValueError(variant)
    return {'U': d, 'bot': 0}, [(m + 1, rule)]

if __name__ == '__main__':
    d, k, variant = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
    leaks = len(sys.argv) > 4
    kinds, gens = make(d, k, variant)
    T.check_rule(kinds, gens[0][0], gens[0][1])
    r = T.shortest_trap(kinds, gens, leaks=leaks)
    g = {0: 1, 1: 1, 2: 2, 3: 3, 4: 4, 5: 6, 6: 6, 7: 12, 8: 15, 9: 20, 10: 30}
    print('d=%d k=%d variant=%s leaks=%s: length=%s kind=%s states=%s  C(d,k)=%d  bound n*d*g(2d-2)=%d'
          % (d, k, variant, leaks, r.length, r.kind, r.states, math.comb(d, k), 2 * d * g[2 * d - 2]))
    print('  word', r.word, ' x', r.x, ' A', r.A, ' xw', r.xw)
