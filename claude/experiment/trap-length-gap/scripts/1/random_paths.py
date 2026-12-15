#!/usr/bin/env python3
"""Theorem 1 / Theorem 3 with random lists pi (not Hamiltonian): expect l = N = len(pi), no leak.
Category version (fast).  Usage: python3 random_paths.py K trials [seed]"""
import sys, random, itertools
from exact import shortest
from perm_machine import machine_cat
K, trials = int(sys.argv[1]), int(sys.argv[2])
random.seed(int(sys.argv[3]) if len(sys.argv) > 3 else 0)
others = [p for p in itertools.permutations(range(K)) if p != tuple(range(K))]
for t in range(trials):
    N = random.randint(1, len(others) + 1)
    path = random.sample(others, N - 1) + [tuple(range(K))]
    kinds, gens, C, shapes = machine_cat(K, path)
    r = shortest(kinds, gens, consts=C, shapes=shapes)['length']
    rl = shortest(kinds, gens, leaks=True, consts=C, shapes=shapes)['length']
    print('K=%d N=%d: trap %s, leak %s  %s' % (K, N, r, rl, 'ok' if r == N and rl == float('inf') else 'MISMATCH'), flush=True)
