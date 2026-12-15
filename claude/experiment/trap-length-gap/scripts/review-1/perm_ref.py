#!/usr/bin/env python3
"""Theorems 1 and 3 (report 1, sections 2 and 4) with the referee's solver refsolver.py.
The machine is re-encoded from the table of section 2.1.

    python3 perm_ref.py cat K [N|lex] [SEED] [procsN] [noprune]   # category version, objects X_C, |C| = K
    python3 perm_ref.py mon m [N|lex] [SEED] [procsN]   # monoid version
N: a random list pi of N distinct permutations ending with id (seeded); lex: all m! permutations,
non-identity ones in lexicographic order, then id.  Phi(pi_k) = pi_{k+1}, Phi(id) = id, and
Phi is *random* elsewhere (the report says its values off the list do not matter).
Prints the shortest trap (searched lengths <= N) and the shortest leak (exhaustive).
"""
import sys, time, math, itertools, random
sys.dont_write_bytecode = True
from refsolver import System, shortest, shortest_par, is_trap


def comp(c, r):
    return tuple(c[r[i]] for i in range(len(r)))


def perm_rule(m, path, Phi):
    def f(bp, pt):
        p, c = bp[0], tuple(bp[1:])
        K, t = pt
        b = t[0]
        if K == 'I':
            return ('M', (b,) + comp(c, path[0])) if b == p else pt
        reg = t[1:]
        if b == p and set(reg) == set(c):
            return ('M', (b,) + comp(c, Phi[tuple(c.index(a) for a in reg)]))
        if b != p and reg == c:
            return pt
        return ('I', (b,))
    return f


def make_path(m, spec, seed):
    ident = tuple(range(m))
    perms = list(itertools.permutations(range(m)))
    rng = random.Random(seed)
    if spec == 'lex':
        path = [r for r in perms if r != ident] + [ident]
    else:
        N = int(spec)
        others = [r for r in perms if r != ident]
        rng.shuffle(others)
        path = others[:N - 1] + [ident]
    Phi = {r: rng.choice(perms) for r in perms}          # arbitrary off the list
    for k in range(len(path) - 1):
        Phi[path[k]] = path[k + 1]
    Phi[ident] = ident
    return path, Phi


if __name__ == '__main__':
    ver, m, spec = sys.argv[1], int(sys.argv[2]), sys.argv[3]
    seed = int(sys.argv[4]) if len(sys.argv) > 4 and sys.argv[4].isdigit() else 0
    procs = int(([a[5:] for a in sys.argv[4:] if a.startswith('procs')] or ['1'])[0])
    prune = 'noprune' not in sys.argv[4:]
    path, Phi = make_path(m, spec, seed)
    N = len(path)
    f = perm_rule(m, path, Phi)
    if ver == 'mon':
        S = System([('I', (None,)), ('M', (None,) * (m + 1))], [(m + 1, f)])
        word = [(0, tuple(range(m + 1)))] * N
        x, A = ('I', (0,)), set(range(1, m + 1))
    else:
        C = tuple(900 + i for i in range(m))

        def g(bp, pt):
            if set(bp[1:]) != set(C):
                return None
            return f(bp, pt)
        S = System([('I', (None,))] + [('M', (None,) + o) for o in itertools.permutations(C)],
                   [(m + 1, g)], consts=C)
        word = [(0, (0,) + C)] * N
        x, A = ('I', (0,)), set(C)
    print('%s m=%d N=%d path=%s prune=%s' % (ver, m, N, path, prune), flush=True)
    print('  Lemma 2 word (length %d) is a trap by definition: %s' % (N, is_trap(S, word, x, A)), flush=True)
    t0 = time.time()
    r = shortest(S, upper=N, prune=prune) if procs == 1 else shortest_par(S, upper=N, procs=procs, prune=prune)
    c = r['config']
    s = '  shortest trap (lengths <= %d): %s  [%d configs, %d states, %.0fs]' % (
        N, r['length'], r['nconfigs'], r['states'], time.time() - t0)
    if c is not None:
        s += '  witness mode=%s x0=%r A=%r def-check=%s' % (c.mode, c.x0, sorted(c.A),
                                                          is_trap(S, r['word'], c.x0, c.A))
    print(s, flush=True)
    t0 = time.time()
    r = shortest(S, traps=False, leaks=True, prune=prune)
    print('  shortest leak (exhaustive): %s  [%d states, %.0fs]' % (r['length'], r['states'],
                                                                     time.time() - t0), flush=True)
