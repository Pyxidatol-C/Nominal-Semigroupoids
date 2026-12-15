#!/usr/bin/env python3
"""Searches over general dimension-1 systems (T0 allowed, atoms may change), with the exact solver d1.py.

Usage:
  python3 gsearch.py exhaust n1 n0 shape [procs]     all systems with these parameters
  python3 gsearch.py climb n1 n0 shape iters seed [restarts]
shape = comma-separated numbers of parameters per generator orbit, e.g. 0,1.

Reports, over the orbit-infinite systems (= those with a trap), the maximum of ell (shortest trap)
and of ell' (shortest trap or leak), with histograms and extremal systems. It also counts systems with
a leak but no trap (there should be none, by the leak-to-trap lemma of q1-leaks-redundant.md).
"""
import sys, itertools, random
from multiprocessing import Pool
import d1


def code_opts(n1, n0, k, generic):
    o = []
    if generic:
        o += [('A', t) for t in range(n1)]
    o += [('P', i, t) for i in range(k) for t in range(n1)]
    o += [('O', e) for e in range(n0)]
    return o


def gen_choices(n1, n0, k):
    """All generator orbits with k parameters (as Gen objects), lazily."""
    g_opts = code_opts(n1, n0, k, True)
    s_opts = code_opts(n1, n0, k, False)
    for gen in itertools.product(g_opts, repeat=n1):
        for spec_flat in itertools.product(s_opts, repeat=k * n1):
            spec = [list(spec_flat[i * n1:(i + 1) * n1]) for i in range(k)]
            for zero in itertools.product(s_opts, repeat=n0):
                yield d1.Gen(k, list(gen), spec, list(zero))


def evaluate(S):
    L, case, _ = d1.ell(S)
    Lk, _ = d1.ell_leak(S)
    if L is None:
        return None, Lk, None
    Lp = L if Lk is None else min(L, Lk)
    return L, Lk, Lp, case


_CACHE = {}


def _choices(n1, n0, k):
    key = (n1, n0, k)
    if key not in _CACHE:
        _CACHE[key] = list(gen_choices(n1, n0, k))
    return _CACHE[key]


def work(args):
    n1, n0, shape, first_idx = args
    f0 = _choices(n1, n0, shape[0])[first_idx]
    others = [_choices(n1, n0, k) for k in shape[1:]]
    res = {'maxL': -1, 'argL': [], 'maxLp': -1, 'argLp': [], 'histL': {}, 'histLp': {}, 'leak_no_trap': 0,
           'count': 0, 'cases': {}}
    for rest in itertools.product(*others):
        S = d1.System(n1, n0, [f0] + list(rest))
        r = evaluate(S)
        res['count'] += 1
        if r[0] is None:
            if r[1] is not None:
                res['leak_no_trap'] += 1
            res['histL'][None] = res['histL'].get(None, 0) + 1
            continue
        L, Lk, Lp, case = r
        res['histL'][L] = res['histL'].get(L, 0) + 1
        res['histLp'][Lp] = res['histLp'].get(Lp, 0) + 1
        res['cases'][case] = res['cases'].get(case, 0) + 1
        if L > res['maxL']:
            res['maxL'], res['argL'] = L, [S]
        elif L == res['maxL'] and len(res['argL']) < 5:
            res['argL'].append(S)
        if Lp > res['maxLp']:
            res['maxLp'], res['argLp'] = Lp, [S]
        elif Lp == res['maxLp'] and len(res['argLp']) < 5:
            res['argLp'].append(S)
    return res


def describe(S):
    L, case, path = d1.ell(S, want_path=True)
    st, w = d1.concretise(S, path, ())
    for i, g in enumerate(S.gens):
        g.name = f'g{i}'
    return f'{S.gens}\n      shortest trap {L} ({case}) from {st}: {d1.fmt_word(S, w)}; leak: {d1.ell_leak(S)[0]}'


def exhaust(n1, n0, shape, procs):
    nf = sum(1 for _ in gen_choices(n1, n0, shape[0]))
    tasks = [(n1, n0, shape, i) for i in range(nf)]
    tot = {'maxL': -1, 'argL': [], 'maxLp': -1, 'argLp': [], 'histL': {}, 'histLp': {}, 'leak_no_trap': 0,
           'count': 0, 'cases': {}}
    with Pool(procs) as pool:
        for r in pool.imap_unordered(work, tasks, chunksize=max(1, len(tasks) // (50 * procs))):
            for key in ('histL', 'histLp', 'cases'):
                for k, v in r[key].items():
                    tot[key][k] = tot[key].get(k, 0) + v
            tot['leak_no_trap'] += r['leak_no_trap']
            tot['count'] += r['count']
            for m, a in (('maxL', 'argL'), ('maxLp', 'argLp')):
                if r[m] > tot[m]:
                    tot[m], tot[a] = r[m], r[a]
                elif r[m] == tot[m]:
                    tot[a] = (tot[a] + r[a])[:5]
    print(f'n1={n1} n0={n0} shape={shape}: {tot["count"]} systems')
    print(f'  max ell = {tot["maxL"]}, max ell\' = {tot["maxLp"]}, leak-but-no-trap systems: {tot["leak_no_trap"]}')
    print('  hist ell :', sorted(tot['histL'].items(), key=lambda kv: (kv[0] is None, kv[0] or 0)))
    print('  hist ell\':', sorted(tot['histLp'].items()))
    print('  witness case of the shortest trap:', tot['cases'])
    for S in tot['argL'][:3]:
        print('  ell-extremal:', describe(S))
    for S in tot['argLp'][:3]:
        print('  ell\'-extremal:', describe(S))


def random_gen(rng, n1, n0, k, bias=0.6):
    g_opts = code_opts(n1, n0, k, True)
    s_opts = code_opts(n1, n0, k, False)
    gen = [('A', rng.randrange(n1)) if rng.random() < bias else rng.choice(g_opts) for _ in range(n1)]
    spec = [[rng.choice(s_opts) for _ in range(n1)] for _ in range(k)]
    zero = [rng.choice(s_opts) for _ in range(n0)]
    return d1.Gen(k, gen, spec, zero)


def mutate(rng, S):
    gens = [d1.Gen(g.k, list(g.gen), [list(s) for s in g.spec], list(g.zero)) for g in S.gens]
    g = rng.choice(gens)
    slots = [('gen', t) for t in range(S.n1)] + [('spec', i, t) for i in range(g.k) for t in range(S.n1)] + \
            [('zero', e) for e in range(S.n0)]
    sl = rng.choice(slots)
    if sl[0] == 'gen':
        g.gen[sl[1]] = rng.choice(code_opts(S.n1, S.n0, g.k, True))
    elif sl[0] == 'spec':
        g.spec[sl[1]][sl[2]] = rng.choice(code_opts(S.n1, S.n0, g.k, False))
    else:
        g.zero[sl[1]] = rng.choice(code_opts(S.n1, S.n0, g.k, False))
    return d1.System(S.n1, S.n0, gens)


def climb(n1, n0, shape, iters, seed, restarts, target='ell'):
    rng = random.Random(seed)
    best = (-1, None)

    def val(S):
        r = evaluate(S)
        if r[0] is None:
            return -1
        return r[0] if target == 'ell' else r[2]
    for _ in range(restarts):
        S = d1.System(n1, n0, [random_gen(rng, n1, n0, k) for k in shape])
        v = val(S)
        for _ in range(iters):
            T = mutate(rng, S)
            tv = val(T)
            if tv >= v:
                S, v = T, tv
        if v > best[0]:
            best = (v, S)
    return best


if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'exhaust':
        n1, n0 = int(sys.argv[2]), int(sys.argv[3])
        shape = [int(x) for x in sys.argv[4].split(',')]
        procs = int(sys.argv[5]) if len(sys.argv) > 5 else 8
        exhaust(n1, n0, shape, procs)
    elif cmd == 'climb':
        n1, n0 = int(sys.argv[2]), int(sys.argv[3])
        shape = [int(x) for x in sys.argv[4].split(',')]
        iters, seed = int(sys.argv[5]), int(sys.argv[6])
        restarts = int(sys.argv[7]) if len(sys.argv) > 7 else 10
        target = sys.argv[8] if len(sys.argv) > 8 else 'ell'
        v, S = climb(n1, n0, shape, iters, seed, restarts, target)
        print(f'n1={n1} n0={n0} shape={shape} target={target} seed={seed}: best = {v}')
        if S is not None and v > 0:
            print('  ', describe(S))
