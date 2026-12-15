#!/usr/bin/env python3
"""Parallel exhaustive search in the pair model (see pairs.py).

Usage: python3 exhaust_par.py n shape [procs] [perm]     e.g.  python3 exhaust_par.py 4 0,1 10
Enumerates all systems of the given shape (k per generator orbit) on [n] labels; the first map is
taken up to conjugation by Sym(n). Prints max ell, a histogram, and up to 10 extremal systems.
With the extra argument "perm", every generic map G_f is required to be a permutation.
"""
import sys, itertools
from multiprocessing import Pool
import pairs


def conj(M, p, n):
    inv = [0] * n
    for i, x in enumerate(p):
        inv[x] = i
    return tuple(p[M[inv[i]]] for i in range(n))


def work(args):
    n, shape, first, second, perm = args
    maps = list(itertools.product(range(n), repeat=n))
    pmaps = list(itertools.permutations(range(n)))
    nm = sum(1 + k for k in shape)
    # positions (in the flat list of maps) that are generic maps
    gpos, idx = set(), 0
    for k in shape:
        gpos.add(idx)
        idx += 1 + k
    pools = [pmaps if (perm and i in gpos) else maps for i in range(2, nm)]
    best, arg, hist = -1, [], {}
    for rest in itertools.product(*pools):
        allm = [first, second] + list(rest)
        gens, idx = [], 0
        for k in shape:
            gens.append((allm[idx], list(allm[idx + 1: idx + 1 + k])))
            idx += 1 + k
        v = pairs.value(n, gens)
        hist[v] = hist.get(v, 0) + 1
        if v > best:
            best, arg = v, [gens]
        elif v == best and len(arg) < 10:
            arg.append(gens)
    return best, arg, hist


if __name__ == '__main__':
    n = int(sys.argv[1]); shape = [int(x) for x in sys.argv[2].split(',')]
    procs = int(sys.argv[3]) if len(sys.argv) > 3 else 8
    perm = len(sys.argv) > 4 and sys.argv[4] == 'perm'
    maps = list(itertools.product(range(n), repeat=n))
    perms = list(itertools.permutations(range(n)))
    firsts = perms if perm else maps
    reps = sorted({min(conj(M, p, n) for p in perms) for M in firsts})
    seconds = perms if (perm and shape[0] == 0) else maps
    tasks = [(n, shape, f, s, perm) for f in reps for s in seconds]
    best, arg, hist = -1, [], {}
    with Pool(procs) as pool:
        for b, a, h in pool.imap_unordered(work, tasks, chunksize=4):
            for k, v in h.items():
                hist[k] = hist.get(k, 0) + v
            if b > best:
                best, arg = b, list(a)
            elif b == best:
                arg = (arg + a)[:10]
    print(f'n={n} shape={shape} perm={perm}: {sum(hist.values())} systems (first map up to conjugacy), max ell = {best}')
    print('histogram', sorted(hist.items()))
    for g in arg:
        print('  extremal:', g, pairs.ell_pairs(n, pairs.letters_of(n, g), want_word=True))
