#!/usr/bin/env python3
"""Independent check of report 1's permutation machine P_m(pi) (1-lower-bounds.md, section 2.1),
re-encoded here from that definition (nothing imported from scripts/1).

Q = I + M, I = {(b; init)} = A (kind 'I', arity 1), M = {(b; t_1..t_m)} = A^(m+1) (kind 'M').
One generator orbit f_{p,c}, (p, c_1..c_m) in A^(m+1) (m+1 parameters):
    (b; init), b = p                     -> (b; c o pi_0)
    (b; init), b != p                    -> (b; init)
    (b; t),    b = p, t = c o rho        -> (b; c o Phi(rho))
    (b; t),    b != p, t = c             -> (b; t)
    (b; t),    otherwise                 -> (b; init)
with t o rho = (t_rho(1), ..., t_rho(m)), pi = all non-identity permutations in lexicographic
order followed by id, Phi(pi_k) = pi_{k+1}, Phi(id) = id.  Report 1 claims ell = ell' = m!.

    python3 permmachine.py M [PROCESSES] [ell|ellp|both|leaks]
('leaks': search leak configurations only, i.e. decide whether there is any leak.
 'bound': check the trap (f_{0,c})^N, c = (1..m), x = (0; init), A = {1..m} of report 1's Lemma 2 with
 check_trap, then search all configurations for a shorter trap or leak, with CAP states per
 configuration:  python3 permmachine.py M PROCESSES bound [CAP].)"""
import sys, time, itertools, math
import trapsolver as ts


def machine(m):
    ident = tuple(range(m))
    path = [r for r in itertools.permutations(range(m)) if r != ident] + [ident]
    Phi = {path[k]: path[k + 1] for k in range(len(path) - 1)}
    Phi[ident] = ident
    kinds = {'I': 1, 'M': m + 1}

    def comp(c, rho):                       # c o rho
        return tuple(c[rho[i]] for i in range(m))

    def f(bp, pt):
        p, c = bp[0], tuple(bp[1:])
        K, t = pt
        b = t[0]
        if K == 'I':
            return ('M', (b,) + comp(c, path[0])) if b == p else pt
        reg = t[1:]
        if b == p and set(reg) == set(c):
            rho = tuple(c.index(a) for a in reg)          # reg = c o rho
            return ('M', (b,) + comp(c, Phi[rho]))
        if b != p and reg == c:
            return pt
        return ('I', (b,))
    return kinds, [(m + 1, f)], path


if __name__ == '__main__':
    m = int(sys.argv[1])
    procs = int(sys.argv[2]) if len(sys.argv) > 2 else 8
    what = sys.argv[3] if len(sys.argv) > 3 else 'both'
    kinds, gens, path = machine(m)
    ts.check_rule(kinds, m + 1, gens[0][1])
    print('P_%d: n = 2, d = %d, N = %d = m!; path %s' % (m, m + 1, len(path), path), flush=True)
    if what == 'bound':
        N = len(path)
        word = [(0, tuple(range(m + 1)))] * N
        print('explicit trap of length N:', ts.check_trap(kinds, gens, word, ('I', (0,)), set(range(1, m + 1))),
              flush=True)
        cap = int(sys.argv[4]) if len(sys.argv) > 4 else 2000000
        t0 = time.time()
        r = ts.shortest_trap_par(kinds, gens, leaks=True, processes=procs, cap=cap, upper=N)
        print('trap or leak shorter than %d: %s  (%.0fs, %d states, %d configurations undecided: %r)'
              % (N, 'none' if r.length == math.inf else r.length, time.time() - t0, r.states,
                 len(r.inconclusive), r.inconclusive[:20]), flush=True)
        sys.exit()
    if what == 'leaks':
        t0 = time.time()
        r = ts.shortest_trap(kinds, gens, leaks=True, configs=ts.leak_configs(ts.Q(kinds)))
        print('shortest leak = %s  (%.0fs, %d states)' % (r.length, time.time() - t0, r.states))
        sys.exit()
    for leaks in ((False,) if what == 'ell' else (True,) if what == 'ellp' else (False, True)):
        t0 = time.time()
        r = ts.shortest_trap_par(kinds, gens, leaks=leaks, processes=procs)
        print("%s = %s  (%.0fs, %d states, inconclusive %r)" % ("ell'" if leaks else 'ell', r.length,
              time.time() - t0, r.states, r.inconclusive), flush=True)
        if r.length != math.inf:
            print('  word %r\n  witness x=%r A=%r xw=%r kind=%s' % (r.word, r.x, sorted(r.A), r.xw, r.kind))
            ok = (ts.check_leak if r.kind == 'leak' else ts.check_trap)(kinds, gens, r.word, r.x, r.A)
            print('  independent re-check:', ok, flush=True)
