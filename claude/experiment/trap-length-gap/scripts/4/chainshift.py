#!/usr/bin/env python3
"""Counter chains over the shift rule (attempt to lift the D_m mechanism to d = 3).

m copies K_0..K_{m-1} of A^(d), one generator orbit with one parameter b; shift(t, b) =
(t_1, ..., t_{d-1}, b), tau = swap of the last two coordinates.
    b not in t          : K_i(t) -> K_0(shift(t, b))
    b = t_j, j in ADV   : K_i(t) -> K_{i+1}(t) (i < m-1),   K_{m-1}(t) -> K_0(t o tau)
    b = t_j, j in FRONT : K_0(t) -> K_1(t o tau),           K_i(t) -> K_i(t) (i >= 1)
    other b = t_j       : K_i(t) -> K_i(t o tau)
For d = 2, ADV = {1}, FRONT = {0} this is the chain D_m of the report.
    python3 chainshift.py D M ADV FRONT     e.g.  python3 chainshift.py 3 2 2 0
    (ADV, FRONT: digits, '-' for empty)"""
import sys, time
import trapsolver as ts


def system(d, m, adv, front):
    kinds = {('K', i): d for i in range(m)}
    tau = list(range(d)); tau[-1], tau[-2] = tau[-2], tau[-1]

    def f(b, pt):
        K, t = pt
        i, b = K[1], b[0]
        tt = tuple(t[tau[k]] for k in range(d))
        if b not in t:
            return (('K', 0), t[1:] + (b,))
        j = t.index(b)
        if j in adv:
            return (('K', i + 1), t) if i < m - 1 else (('K', 0), tt)
        if j in front:
            return (('K', 1), tt) if i == 0 and m > 1 else (K, t if m > 1 else tt)
        return (K, tt)
    return kinds, [(1, f)]


if __name__ == '__main__':
    d, m = int(sys.argv[1]), int(sys.argv[2])
    adv = set() if sys.argv[3] == '-' else {int(c) for c in sys.argv[3]}
    front = set() if sys.argv[4] == '-' else {int(c) for c in sys.argv[4]}
    k, g = system(d, m, adv, front)
    ts.check_rule(k, 1, g[0][1])
    t0 = time.time()
    r = ts.shortest_trap_par(k, g, processes=int(sys.argv[5]) if len(sys.argv) > 5 else 4)
    print('d=%d m=%d ADV=%s FRONT=%s: ell = %s (%ds)' % (d, m, sorted(adv), sorted(front), r.length,
                                                      time.time() - t0),
          '' if r.length == float('inf') else 'witness %s A=%s' % (r.x, sorted(r.A)), flush=True)
