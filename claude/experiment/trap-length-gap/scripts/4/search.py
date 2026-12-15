#!/usr/bin/env python3
"""Search for systems with long shortest traps.

  python3 search.py exhaust ARITIES PS [OBJ]
        every system whose generators are rule tables with the given parameter counts on
        Q = kinds of the given arities (e.g. ARITIES=2,1,0  PS=1); prints the distribution of
        ell and ell' and the extremal systems.
  python3 search.py climb ARITIES PS ITERS SEED [OBJ] [MAXSTATES] [RESTART] [SEEDFILE[:INDEX]]
        random restarts + hill climbing on OBJ (ell or ellp), ITERS evaluations in all; with
        SEEDFILE, every other restart starts from that saved system (lifted to PS).

Kinds are named K0, K1, ... with the given arities.  PS is a comma-separated list of parameter
counts, one per generator orbit (e.g. 1 or 0,1 or 2).  Results (best systems, as JSON lines) are
appended to out/best_<ARITIES>_<PS>_<OBJ>.jsonl and reloadable with load_system()."""
import sys, os, json, math, random, time, collections, itertools
from trapsolver import Q, shortest_trap, TableRule
from randsys import table_slots, random_table, mutate, system_from_tables, all_tables, n_tables

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out')


def make_Q(arities):
    return {'K%d' % i: a for i, a in enumerate(arities)}


def evaluate(Qs, tabs, obj, max_states=None):
    gens = system_from_tables(Qs, tabs)
    r = shortest_trap(Qs, gens, leaks=(obj == 'ellp'), max_states=max_states)
    if r.length is None:
        return None, r          # cut off: unknown (>= r.lower)
    return r.length, r


def tab_to_json(tab):
    return [[K, [None if t is None else t for t in ty], K2, [list(x) for x in refs]]
            for (K, ty), (K2, refs) in sorted(tab.items(), key=str)]


def tab_from_json(js):
    return {(K, tuple(ty)): (K2, tuple(tuple(x) for x in refs)) for K, ty, K2, refs in js}


def save(path, rec):
    os.makedirs(OUT, exist_ok=True)
    with open(path, 'a') as f:
        f.write(json.dumps(rec) + '\n')


def load_system(rec):
    """rec: a JSON record written by this script -> (kinds, gens)"""
    kinds = make_Q(rec['arities'])
    tabs = [(p, tab_from_json(t)) for p, t in zip(rec['ps'], rec['tables'])]
    return kinds, system_from_tables(Q(kinds), tabs)


def describe(kinds, gens):
    lines = []
    for i, (p, g) in enumerate(gens):
        lines.append('generator %d (%d parameter%s):' % (i, p, '' if p == 1 else 's'))
        lines += ['    ' + l for l in g.describe(only_changes=True)]
        lines.append('    (all other types: identity)')
    return lines


def exhaust(arities, ps, obj='ell'):
    kinds = make_Q(arities)
    Qs = Q(kinds)
    assert len(ps) == 1, 'exhaustive mode: one generator orbit'
    p = ps[0]
    N = n_tables(Qs, p)
    print('exhaustive: Q arities %s, p=%d: %d tables' % (arities, p, N), flush=True)
    t0 = time.time()
    dist = collections.Counter()
    best, bestrecs = -1, []
    for i, tab in enumerate(all_tables(Qs, p)):
        L, r = evaluate(Qs, [(p, tab)], obj)
        dist[L] += 1
        if L != math.inf and L is not None:
            if L > best:
                best, bestrecs = L, []
            if L == best and len(bestrecs) < 20:
                bestrecs.append((tab, r))
    print('  %.0fs; distribution of %s: %s' % (time.time() - t0, obj, dict(sorted(dist.items(), key=lambda kv: (kv[0] == math.inf, kv[0])))))
    print('  max finite %s = %d, attained by %d systems (first %d kept)' % (obj, best, sum(1 for _ in [1]) and dist[best], len(bestrecs)))
    path = os.path.join(OUT, 'exhaust_%s_%s_%s.jsonl' % (''.join(map(str, arities)), ''.join(map(str, ps)), obj))
    for tab, r in bestrecs:
        save(path, dict(arities=arities, ps=ps, obj=obj, value=best, tables=[tab_to_json(tab)],
                        word=r.word, x=r.x, A=sorted(r.A), xw=r.xw))
    if bestrecs:
        tab, r = bestrecs[0]
        print('  an extremal system:')
        for l in describe(kinds, system_from_tables(Qs, [(p, tab)])):
            print('    ' + l)
        print('    word %r, witness x=%r A=%r, xw=%r' % (r.word, r.x, sorted(r.A), r.xw))
    return dist, best


def lift_table(Qs, tab, p_to):
    """a table with p parameters -> a table with p_to >= p parameters defining the same maps
    (the extra parameters are ignored, i.e. treated like any other atom)"""
    from randsys import identity_spec
    p = max([max([t for t in ty if t is not None] + [-1]) for (K, ty) in tab] + [-1]) + 1
    out = {}
    for (K, ty2), _ in table_slots(Qs, p_to):
        ty1 = tuple(t if (t is not None and t < p) else None for t in ty2)
        K1, refs = tab.get((K, ty1), identity_spec(K, ty1))
        out[(K, ty2)] = (K1, tuple(('b', ty2[i]) if (w == 'x' and ty2[i] is not None) else (w, i)
                                   for (w, i) in refs))
    return out


def seeded_start(Qs, ps, seedtabs, rng, slots):
    """start from a known system: lift its tables to the parameter counts ps; generators beyond
    the seed's are random"""
    cur = []
    for gi, p in enumerate(ps):
        if gi < len(seedtabs):
            cur.append(lift_table(Qs, seedtabs[gi], p))
        else:
            cur.append(random_table(Qs, p, rng, p_id=0.85, slots=slots[gi]))
    return cur


def climb(arities, ps, iters, seed, obj='ell', max_states=200000, restart=150, verbose=True,
          seedfile=None):
    kinds = make_Q(arities)
    Qs = Q(kinds)
    rng = random.Random(seed)
    slots = [table_slots(Qs, p) for p in ps]
    seedtabs = None
    if seedfile:
        path_, idx = (seedfile.split(':') + ['0'])[:2]
        rec = [json.loads(l) for l in open(path_)][int(idx)]
        assert rec['arities'] == list(arities), 'seed system lives on another Q'
        seedtabs = [tab_from_json(t) for t in rec['tables']]
    nrestart = 0
    path = os.path.join(OUT, 'best_%s_%s_%s.jsonl' % (''.join(map(str, arities)), ''.join(map(str, ps)), obj))
    gbest = -1
    t0 = time.time()
    it = 0
    while it < iters:
        # restart
        pid = rng.choice([0.3, 0.5, 0.7, 0.85])
        if seedtabs is not None and nrestart % 2 == 0:
            cur = seeded_start(Qs, ps, seedtabs, rng, slots)
        else:
            cur = [random_table(Qs, p, rng, p_id=pid, slots=s) for p, s in zip(ps, slots)]
        nrestart += 1
        curL, _ = evaluate(Qs, list(zip(ps, cur)), obj, max_states)
        it += 1
        tries = 0
        while (curL is None or curL == math.inf) and tries < 50 and it < iters:
            cur = [random_table(Qs, p, rng, p_id=pid, slots=s) for p, s in zip(ps, slots)]
            curL, _ = evaluate(Qs, list(zip(ps, cur)), obj, max_states)
            it += 1
            tries += 1
        if curL is None or curL == math.inf:
            continue
        stale = 0
        while stale < restart and it < iters:
            gi = rng.randrange(len(ps))
            cand = list(cur)
            cand[gi] = mutate(cur[gi], slots[gi], rng, k=rng.choice([1, 1, 1, 2]))
            L, r = evaluate(Qs, list(zip(ps, cand)), obj, max_states)
            it += 1
            if L is None:
                if verbose:
                    print('  [cut off at %d states, length >= %d]' % (max_states, r.lower), flush=True)
                save(path + '.cutoff', dict(arities=arities, ps=ps, obj=obj, lower=r.lower,
                                            tables=[tab_to_json(t) for t in cand]))
                stale += 1
                continue
            if L == math.inf:
                stale += 1
                continue
            if L > curL:
                stale = 0
            else:
                stale += 1
            if L >= curL:
                cur, curL = cand, L
            if L > gbest:
                gbest = L
                rec = dict(arities=arities, ps=ps, obj=obj, value=L, seed=seed, it=it,
                           tables=[tab_to_json(t) for t in cand], word=r.word, x=r.x,
                           A=sorted(r.A), xw=r.xw)
                save(path, rec)
                if verbose:
                    print('  it %d (%.0fs): new best %s = %d' % (it, time.time() - t0, obj, L), flush=True)
    print('climb %s %s %s seed %d: best %d after %d evaluations, %.0fs'
          % (arities, ps, obj, seed, gbest, it, time.time() - t0), flush=True)
    return gbest


if __name__ == '__main__':
    a = sys.argv[1:]
    mode = a[0]
    arities = [int(v) for v in a[1].split(',')]
    ps = [int(v) for v in a[2].split(',')]
    if mode == 'exhaust':
        exhaust(arities, ps, a[3] if len(a) > 3 else 'ell')
    else:
        climb(arities, ps, int(a[3]), int(a[4]), a[5] if len(a) > 5 else 'ell',
              int(a[6]) if len(a) > 6 else 200000, int(a[7]) if len(a) > 7 else 150,
              seedfile=a[8] if len(a) > 8 else None)
