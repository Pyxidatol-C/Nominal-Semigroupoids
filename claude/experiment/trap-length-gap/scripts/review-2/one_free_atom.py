#!/usr/bin/env python3
"""Referee check of a side claim in 2-upper-bounds.md, section 5.1: "one free atom in each of y and z
is always possible: take A = (supp(x) u supp(xw)) minus {a}".  False for a given trap w:

Q = A^(2) + {bot}; one generator orbit f_{b,b'} ((b,b') in A^(2)): u -> bot if u meets {b,b'},
else u -> (u_2, u_1).  w = f_{1,2} f_{3,4} is a trap witnessed by ((1,2), {}), but by neither
((1,2), {1}) nor ((1,2), {2}): the generic point (1,u) resp. (u,2) meets a parameter of f_{1,2}.
(The system does have one-free-atom traps, e.g. by Theorem 3.2 -- but not this w.)

Uses agent 4's check_trap (frozen copy in solver_snapshot/).  usage: python3 one_free_atom.py
"""
import sys, os
sys.dont_write_bytecode = True
here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(here, 'solver_snapshot'))
import trapsolver as T

def f(b, pt):
    K, t = pt
    if K == 'bot' or b[0] in t or b[1] in t:
        return ('bot', ())
    return ('U', (t[1], t[0]))

Qs = {'U': 2, 'bot': 0}
gens = [(2, f)]
T.check_rule(Qs, 2, f)
w = [(0, (1, 2)), (0, (3, 4))]
x = ('U', (1, 2))
for A in [set(), {1}, {2}]:
    print('A =', A, '->', T.check_trap(Qs, gens, w, x, A))
