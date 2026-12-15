#!/usr/bin/env python3
"""The 'shift-register' family on one orbit Q = A^(d), one generator orbit with one parameter:

    f_b(t) = t o tau                       if b occurs in t,
    f_b(t) = (b, t_1, ..., t_{d-1}) o rho  if b does not occur in t   (t_0 is dropped, b put in),

where (t o pi)_i = t_{pi(i)}.  n = 1, dim = d.  Up to conjugation by a coordinate permutation every
rule that replaces one coordinate by b on generic tuples and permutes on the others is of this form
when the permutation on tuples containing b does not depend on where b is.

    python3 shiftfamily.py RHO TAU [MAXSTATES]     e.g.  python3 shiftfamily.py 1,2,0 0,2,1
    python3 shiftfamily.py all D [MAXSTATES]       all (rho, tau) in Sym(D)^2
    python3 shiftfamily.py par RHO TAU [PROCS]     exact ell, ell' with the parallel solver
    python3 shiftfamily.py yupper D                upper bounds (mode-y witnesses) for d = 2..D"""
import sys, time, itertools, math, collections
from trapsolver import shortest_trap


def shift_rule(rho, tau):
    d = len(rho)

    def f(b, pt):
        K, t = pt
        b = b[0]
        if b in t:
            return (K, tuple(t[tau[i]] for i in range(d)))
        t2 = (b,) + t[1:]
        return (K, tuple(t2[rho[i]] for i in range(d)))
    return f


def system(rho, tau):
    return {'P': len(rho)}, [(1, shift_rule(rho, tau))]


def main():
    a = sys.argv[1:]
    if a[0] == 'all':
        d = int(a[1])
        cap = int(a[2]) if len(a) > 2 else None
        perms = list(itertools.permutations(range(d)))
        dist = collections.Counter()
        t0 = time.time()
        for rho in perms:
            for tau in perms:
                k, g = system(rho, tau)
                r = shortest_trap(k, g, max_states=cap)
                v = r.length if r.length is not None else '>=%d' % r.lower
                dist[v] += 1
                print(rho, tau, v, r.states, flush=True)
        print('d=%d: %s, %.0fs' % (d, dict(dist), time.time() - t0))
        return
    rho = tuple(int(v) for v in a[0].split(','))
    tau = tuple(int(v) for v in a[1].split(','))
    cap = int(a[2]) if len(a) > 2 else None
    k, g = system(rho, tau)
    t0 = time.time()
    for leaks in (False, True):
        r = shortest_trap(k, g, leaks=leaks, max_states=cap, verbose=True)
        print('rho=%s tau=%s %s: %r  (%.0fs)' % (rho, tau, "ell'" if leaks else 'ell', r, time.time() - t0),
              flush=True)





def exact_par(rho, tau, processes=10, cap=3000000):
    """ell and ell' of one member, by the parallel per-configuration solver"""
    from trapsolver import shortest_trap_par
    k, g = system(rho, tau)
    out = {}
    for leaks in (False, True):
        t0 = time.time()
        r = shortest_trap_par(k, g, leaks=leaks, processes=processes, cap=cap)
        out["ell'" if leaks else 'ell'] = r
        print('rho=%s tau=%s %s = %s  word=%r x=%r A=%r xw=%r  states=%d inconclusive=%r (%.0fs)'
              % (rho, tau, "ell'" if leaks else 'ell', r.length, r.word, r.x,
                 sorted(r.A) if r.A else r.A, r.xw, r.states, r.inconclusive, time.time() - t0),
              flush=True)
    return out


def ymode_upper(d, maxstates=5000000):
    """upper bounds for the member rho = rotate (t_1..t_{d-1}, b), tau = swap of the last two
    coordinates: the shortest trap among mode-y configurations with A = supp(x) minus one atom"""
    import trapsolver as ts
    rho = tuple(list(range(1, d)) + [0])
    tau = tuple(list(range(d - 2)) + [d - 1, d - 2])
    k, g = system(rho, tau)
    Qs = ts.Q(k)
    best = math.inf
    for c in ts.trap_configs(Qs):
        if c.mode == 'y' and len(c.A) == d - 1:
            t0 = time.time()
            r = ts.shortest_trap(Qs, g, configs=[c], max_states=maxstates)
            print('d=%d A=%s: %s (states %d, %.0fs)' % (d, sorted(c.A), r.length if r.length is not None
                  else '>=%d' % r.lower, r.states, time.time() - t0), flush=True)
            if r.length is not None:
                best = min(best, r.length)
    print('d=%d: upper bound on ell from mode-y configurations: %s' % (d, best), flush=True)
    return best


if __name__ == '__main__':
    if sys.argv[1] == 'yupper':
        for d in range(2, int(sys.argv[2]) + 1):
            ymode_upper(d)
    elif sys.argv[1] == 'par':
        exact_par(tuple(int(v) for v in sys.argv[2].split(',')), tuple(int(v) for v in sys.argv[3].split(',')),
                  int(sys.argv[4]) if len(sys.argv) > 4 else 10)
    else:
        main()

