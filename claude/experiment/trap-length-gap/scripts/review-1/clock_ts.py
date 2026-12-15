#!/usr/bin/env python3
"""Theorem 2 (report 1, section 3), MONOID version, checked with report 4's solver
(frozen copy scripts/review-2/solver_snapshot/trapsolver.py, imported read-only).

    python3 clock_ts.py check m                 # check_rule: literal C3 vs repaired C3
    python3 clock_ts.py run m CYCLE [PROCS] [CAP] # CYCLE = 'nonid:P', 'idlast:P', 'idfirst:P'
        - checks the Lemma 4 word (length P^2) with check_trap,
        - then searches every configuration for a trap or leak of length < P^2
          (shortest_trap_par with upper = P^2), and separately for any leak at all.
"""
import sys, os, time, math
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'review-2', 'solver_snapshot'))
import trapsolver as ts
from clockdef import clock_machine, lemma4_word, nonid_cycle, any_cycle


def parse_cycle(m, s):
    kind, P = s.split(':')
    P = int(P)
    if kind == 'nonid':
        return nonid_cycle(m, P)
    if kind == 'idlast':
        return any_cycle(m, P, start_with_id=False)
    if kind == 'idfirst':
        return any_cycle(m, P, start_with_id=True)
    raise ValueError(s)


if __name__ == '__main__':
    what = sys.argv[1]
    m = int(sys.argv[2])
    if what == 'check':
        cyc = nonid_cycle(m, max(1, min(3, 2 ** m)))
        for c3 in ('literal', 'D'):
            kinds, gens = clock_machine(m, cyc, c3=c3)
            try:
                for p, f in gens:
                    ts.check_rule(kinds, p, f)
                print('C3 %-8s: check_rule OK' % c3)
            except AssertionError as e:
                print('C3 %-8s: check_rule FAILS: %r' % (c3, e.args))
        sys.exit()
    cyc = parse_cycle(m, sys.argv[3])
    procs = int(sys.argv[4]) if len(sys.argv) > 4 else 8
    cap = int(sys.argv[5]) if len(sys.argv) > 5 else None
    P = len(cyc)
    kinds, gens = clock_machine(m, cyc, c3='D')
    for p, f in gens:
        ts.check_rule(kinds, p, f)
    print('m=%d P=%d cycle=%s  (n=3, d=%d)' % (m, P, cyc, m + 1), flush=True)
    word, x, A = lemma4_word(m, cyc)
    print('  Lemma 4 word, length %d:' % len(word), ts.check_trap(kinds, gens, word, x, A), flush=True)
    t0 = time.time()
    r = ts.shortest_trap_par(kinds, gens, leaks=True, processes=procs, cap=cap, upper=P * P)
    print('  trap or leak of length < %d: %s  (%.0fs, %d states, inconclusive %r)'
          % (P * P, 'none' if r.length == math.inf else r.length, time.time() - t0, r.states,
             r.inconclusive[:10]), flush=True)
    if r.length != math.inf:
        print('   word', r.word, 'x', r.x, 'A', sorted(r.A), 'xw', r.xw, r.kind)
    t0 = time.time()
    r = ts.shortest_trap(kinds, gens, leaks=True, configs=ts.leak_configs(ts.Q(kinds)))
    print('  any leak: %s  (%.0fs, %d states)' % ('none' if r.length == math.inf else r.length,
                                                   time.time() - t0, r.states), flush=True)
