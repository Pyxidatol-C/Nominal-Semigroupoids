#!/usr/bin/env python3
"""Decide the whole 'family 8' of the v2 review (X = A^(2) + A + {k}, one generator f_c per atom c,
4000 rule tables) with the exact solver, including the 26 systems that the orbit enumeration left
undecided (listed in ../../../q2-q3-shortest-traps.md).

    python3 family8.py            # the 26 undecided systems only
    python3 family8.py all        # all 4000 systems, with consistency checks

Consistency checks for 'all': every system that the 'age-monotone' criterion (search/am.py, a
hand argument that supports stay <= 10) declares orbit-finite must have no trap; and the solver's
answer is compared with symb.py at T=6, maxreps=3000 where that is conclusive."""
import os, sys, math, time, collections
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.append(os.path.join(HERE, '..', '..', '..', 'search'))  # after ours: search/ has its own examples.py
from symfam import rank2_family  # noqa: E402
from am import am  # noqa: E402
from trapsolver import shortest_trap, Q  # noqa: E402
from symbcheck import symb_lengths  # noqa: E402

UNDECIDED_26 = """[k, *, (a), (a,c), *, (c)]; [k, *, (a), (a,c), k, (c)]; [k, (b), *, (c,a), *, (c)]; [k, (b), *, (c,a), k, (c)]; [k, (b), (a), (a,c), *, (c)]; [k, (b), (a), (a,c), k, (c)]; [k, (b), (a), (c,a), *, (c)]; [k, (b), (a), (c,a), k, (c)]; [k, (b), (c,a), (a,c), *, (c)]; [k, (b,c), (a), (c,a), *, (c)]; [(a), (b), *, (c,a), *, *]; [(a), (b), *, (c,a), *, (c)]; [(a), (b), *, (c,a), k, (c)]; [(a), (b), k, (c,a), *, (c)]; [(a), (b), k, (c,a), k, (c)]; [(a), (b), (c), (c,a), *, *]; [(a), (b), (c), (c,a), *, (c)]; [(a), (b), (c,a), (c,a), k, (c)]; [(b), *, (a), (a,c), *, *]; [(b), *, (a), (a,c), *, (c)]; [(b), *, (a), (a,c), k, (c)]; [(b), k, (a), (a,c), *, (c)]; [(b), k, (a), (a,c), k, (c)]; [(b), (c), (a), (a,c), *, *]; [(b), (c), (a), (a,c), *, (c)]; [(b), (b,c), (a), (a,c), k, (c)]"""

# the note's format: images of (a,b), (c,b), (a,c), (a), (c), k  ->  spec (pg, pc, pd, sg, sc, kk)
MAPS = [
    {'*': 'id', '(b,a)': 'swap', '(a,c)': 'ac', '(c,b)': 'cb', '(a)': 'sa', '(b)': 'sb', '(c)': 'sc', 'k': 'k'},
    {'*': 'id', '(b,c)': 'swap', '(b)': 'sb', '(c)': 'sc', 'k': 'k'},
    {'*': 'id', '(c,a)': 'swap', '(a)': 'sa', '(c)': 'sc', 'k': 'k'},
    {'*': 'id', '(c)': 'c', '(a,c)': 'ac', '(c,a)': 'ca', 'k': 'k'},
    {'*': 'id', 'k': 'k'},
    {'*': 'id', '(c)': 'sc'},
]


def parse26():
    out = []
    for item in UNDECIDED_26.split(';'):
        fields = [f.strip() for f in item.strip().strip('[]').replace(', (', '; (').replace(', k', '; k')
                  .replace(', *', '; *').replace('k, ', 'k; ').replace('*, ', '*; ').split(';')]
        assert len(fields) == 6, (item, fields)
        out.append(tuple(MAPS[i][f] for i, f in enumerate(fields)))
    return out


def main(which):
    kinds, specs, mk = rank2_family()
    Qs = Q(kinds)
    if which == '26':
        specs = parse26()
        assert len(set(specs)) == 26
    t0 = time.time()
    stats = collections.Counter()
    for spec in specs:
        gens = [(1, mk(spec))]
        r = shortest_trap(Qs, gens)
        rp = shortest_trap(Qs, gens, leaks=True)
        stats[('ell', r.length)] += 1
        stats[("ell'", rp.length)] += 1
        if which == '26':
            print(','.join(spec), 'ell =', r.length, " ell' =", rp.length,
                  '' if r.length == math.inf else 'word %r witness x=%r A=%r' % (r.word, r.x, sorted(r.A)),
                  flush=True)
        else:
            if am(spec):
                stats[('age-monotone', 'orbit-finite by am', 'solver: ' + ('no trap' if r.length == math.inf else 'TRAP'))] += 1
            if (r.length == math.inf) != (rp.length == math.inf):
                stats['INCONSISTENT trap vs trap-or-leak'] += 1
            s = symb_lengths(kinds, gens, T=6, maxreps=3000)
            for name, mine, theirs in (('ell', r.length, s['ell']), ("ell'", rp.length, s['ellp'])):
                if theirs is not None:
                    stats[('symb.py', name, 'exact', 'agree' if mine == theirs else 'DISAGREE')] += 1
                    if mine != theirs:
                        print('DISAGREE', spec, name, mine, s, flush=True)
                else:
                    stats[('symb.py', name, 'lower bound', 'consistent' if mine >= s['lower'] else 'DISAGREE')] += 1
    print('family 8 (%s): %d systems, %.0fs' % (which, len(specs), time.time() - t0))
    for k, v in sorted(stats.items(), key=str):
        print('   ', k, v)


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else '26')
