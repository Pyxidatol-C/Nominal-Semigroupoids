#!/usr/bin/env python3
"""Independent checks of extremal systems with search/symb.py (orbit enumeration of <Sigma> by word
length, then a literal trap/leak test on every orbit), plus check_trap on the solver's word.

    python3 independent.py FILE.jsonl [INDEX] [MAXLEVEL] [MAXREPS]   # a system saved by search.py
    python3 independent.py S6 | S12 | S12b                            # the named systems of the report

symb.py is exact up to the last complete level: it confirms 'no trap (or leak) of length < L' and
finds the first one at length L, provided it is run to word length L (MAXLEVEL >= L) within MAXREPS."""
import sys, json, time, math
from trapsolver import shortest_trap, check_trap, check_leak, Q
from symbcheck import symb_lengths
from search import load_system, describe
from shiftfamily import system as shift_system


def S6():
    from test_solver import S6 as f
    return {'P': 2}, [(1, f)]


NAMED = {
    'S6': S6,
    'S12': lambda: shift_system((1, 2, 0), (0, 2, 1)),
}


def check(kinds, gens, maxlevel, maxreps):
    t0 = time.time()
    r = shortest_trap(kinds, gens)
    rp = shortest_trap(kinds, gens, leaks=True)
    print('solver: ell = %s, ell\' = %s (%.0fs)' % (r.length, rp.length, time.time() - t0), flush=True)
    if r.length != math.inf:
        print('  trap word %r, witness x=%r A=%r, xw=%r' % (r.word, r.x, sorted(r.A), r.xw))
        print('  check_trap:', check_trap(kinds, gens, r.word, r.x, r.A))
    t0 = time.time()
    s = symb_lengths(kinds, gens, maxlevel=maxlevel, maxreps=maxreps, progress=True)
    print('symb.py (word length <= %d, cap %d): %r (%.0fs)' % (maxlevel, maxreps, s, time.time() - t0), flush=True)
    agree = (s['ell'] == r.length or (s['ell'] is None and s['lower'] is not None and r.length >= s['lower']))
    agreep = (s['ellp'] == rp.length or (s['ellp'] is None and s['lower'] is not None and rp.length >= s['lower']))
    print('AGREE' if agree and agreep else 'DISAGREE', flush=True)


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] in NAMED:
        kinds, gens = NAMED[a[0]]()
        ml = int(a[1]) if len(a) > 1 else 12
        mr = int(a[2]) if len(a) > 2 else 200000
    else:
        recs = [json.loads(l) for l in open(a[0])]
        rec = recs[int(a[1]) if len(a) > 1 else 0]
        kinds, gens = load_system(rec)
        print('\n'.join(describe(kinds, gens)))
        ml = int(a[2]) if len(a) > 2 else rec['value']
        mr = int(a[3]) if len(a) > 3 else 200000
    check(kinds, gens, ml, mr)
