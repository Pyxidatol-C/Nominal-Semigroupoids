# Where E1 and N' come from: trapless orbit-finite monoids on an equivariant set, run through S7.
#   Q1 = A^(3) + {bot};          f_ab : (b,a,x) |-> (a,b,x),  everything else |-> bot
#   Q2 = A^(3) + A^(2) + {bot};  f_ab : (b,a,x) |-> (a,b,x),  (b,a) |-> bot,  bot |-> bot,
#                                        everything else |-> (a,b)
# Checks on a pool of n atoms: the size of <f_ab> against the predicted formula, no traps or leaks
# (one representative per orbit, supports inside {0,1,2,3}, atom n-1 fresh), and the generators of
# Gamma' (restrictions of f_cd to the image of f_ab), split into top (image of dimension 1) and low.
# Usage: python3 monoid_origin.py Q1|Q2 n
import sys, itertools
from pool import *

def points(P, which):
    pts = [('t',) + t for t in itertools.permutations(P, 3)]
    if which == 'Q2':
        pts += [('q',) + t for t in itertools.permutations(P, 2)]
    return pts + [('bot',)]

def f(a, b, P, which):
    t = {}
    for p in points(P, which):
        if p[0] == 't' and p[1] == b and p[2] == a:
            t[p] = ('t', a, b, p[3])
        elif p == ('bot',):
            t[p] = p
        elif which == 'Q1':
            t[p] = ('bot',)
        elif p == ('q', b, a):
            t[p] = ('bot',)
        else:
            t[p] = ('q', a, b)
    return t

def main(which, n):
    P = list(range(n)); Q = points(P, which)
    gens = {(a, b): f(a, b, P, which) for a, b in itertools.permutations(P, 2)}
    key = lambda t: tuple(t[x] for x in Q)
    idt = {x: x for x in Q}
    seen = {key(idt): idt}; frontier = [idt]
    while frontier:
        nxt = []
        for t in frontier:
            for g in gens.values():
                u = compose(t, g); k = key(u)
                if k not in seen:
                    seen[k] = u; nxt.append(u)
        frontier = nxt
    N = n * (n - 1)
    pred = 2 + 2 * N if which == 'Q1' else 2 + 3 * N + 2 * N * N
    print(f"[{which} n={n}] |Q| = {len(Q)}, |<f_ab>| = {len(seen)}, predicted {pred}")
    # traps / leaks: every element whose support (w.r.t. fresh atom n-1) lies in {0,...,n-3}
    nchk = 0; bad = []
    for t in seen.values():
        s = least_support(t, P, fresh=n - 1)
        if not s <= {0, 1, 2, 3}:
            continue
        nchk += 1
        tl = trap_or_leak(t, Q, set(), P, suppf=s)
        if tl:
            bad.append((sorted(s), tl[:2]))
    print(f"   checked {nchk} elements with support inside {{0,1,2,3}}: traps/leaks (or undecided) found: {bad[:3]}")
    # Gamma': restrictions of f_cd to the image I_ab of f_ab
    a, b = 0, 1
    I = sorted(set(gens[(a, b)].values()), key=str)
    top = []; low = 0
    for (c, d), g in gens.items():
        r = {y: g[y] for y in I}
        img = set(r.values())
        if any(p[0] == 't' for p in img):
            top.append(((c, d), r))
        else:
            low += 1
    print(f"   Gamma' generators out of the tagged image of f_01 ({len(I)} points): {len(top)} top, {low} low")
    for (c, d), r in top:
        sw = transp(a, b)
        is_swap = all(r[y] == act(y, sw) for y in I)
        moved = {y: r[y] for y in I if r[y] != act(y, sw)}
        print(f"   top one: restriction of f_{c}{d}; equals the (0 1)-action on points: {is_swap}; "
              f"differs from it at: {moved}")
    print(f"   f_01 != f_10 (so the tagged objects are strong): {gens[(0,1)] != gens[(1,0)]}")

if __name__ == '__main__':
    main(sys.argv[1], int(sys.argv[2]))
