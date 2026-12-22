# Review checks: (1) the S4 running example L_abc on a pool (thin? bijections? connected?);
# (2) the tau family on R_a = A x {a}; (3) the counterexample to the 'crit' equivalence.
import itertools, time
from rv_core import *

def L(a, b, c, P): return [(b, x) for x in P if x != b] + [(a, c)]
def q(a, b, c, p):            # q_abc on A^(2)
    if p == (a, b): return (a, c)
    if p[0] == a: return (b, p[1])
    return (b, a)

def check_L(n):
    t0 = time.time(); P = list(range(n))
    objs = list(itertools.permutations(P, 3))
    out = {Y: [] for Y in objs}
    for (a, b, c) in objs:
        for (a2, b2, c2) in objs:
            if a2 == b:
                out[(a, b, c)].append(((a2, b2, c2), {p: q(a2, b2, c2, p) for p in L(a, b, c, P)}))
    homs = {}
    for Y in objs:          # BFS of morphisms out of Y
        idt = {p: p for p in L(*Y, P)}
        seen = {(Y, tuple(sorted(idt.items())))}; fr = [(Y, idt)]
        while fr:
            nx = []
            for (Z, m) in fr:
                for (Z2, g_) in out[Z]:
                    u = comp(m, g_); kk = (Z2, tuple(sorted(u.items())))
                    if kk not in seen: seen.add(kk); nx.append((Z2, u))
            fr = nx
        for (Z, m) in seen: homs.setdefault((Y, Z), set()).add(m)
    thin = all(len(v) == 1 for v in homs.values())
    nm = sum(len(v) for v in homs.values())
    bij = all(len(set(dict(m).values())) == len(m) for v in homs.values() for m in v)
    print(f'[L n={n}] hom-sets {len(homs)} of {len(objs)**2}; morphisms incl. identities {nm}; thin {thin}; all bijections {bij}  ({time.time()-t0:.1f}s)')

def check_tau(n):
    P = list(range(n)); X = [(x, 0) for x in P]
    def r(a, b): return {(x, a): (x, b) for x in P}
    def tau(a): return {x: ap(x, tr(0, a)) if a else x for x in X}   # (x,0) -> (x^(0 a), a)
    def good(a): return {x: (x[0], a) for x in X}
    for name, bf in [('tau', tau), ('r_0a', good)]:
        Phi = [comp(comp(bf(a), r(a, b)), inv(bf(b))) for a, b in itertools.permutations(P, 2)]
        key = lambda t: tuple(t[x] for x in X)
        e = {x: x for x in X}; seen = {key(e)}; fr = [e]
        while fr:
            nx = []
            for t in fr:
                for g_ in Phi:
                    u = comp(t, g_)
                    if key(u) not in seen: seen.add(key(u)); nx.append(u)
            fr = nx
        p12 = comp(comp(bf(1), r(1, 2)), inv(bf(2)))
        ks = trap_leak_with(p12, (1, 0), {0}, P) if p12[(1, 0)] != (1, 0) else set()
        print(f'[{name} n={n}] |M| = {len(seen)}; Phi(r_12) on first coordinates: '
              f'{ {x[0]: p12[x][0] for x in X if p12[x] != x} }; anchored kinds at ((1,0),{{0}}): {sorted(ks)}')

def check_crit(n):
    # X = A + {bot}, Delta = {g_a : bot -> a, atoms fixed} (equivariant, canonical, <Delta> = {id, g_a}).
    # One object, C = {c} with c = 0, b_X = the swap c <-> bot (a C-supported bijection X -> X).
    P = list(range(n)); X = P + ['bot']; c = 0
    b = {x: x for x in X}; b[c] = 'bot'; b['bot'] = c
    def g(a): t = {x: x for x in X}; t['bot'] = a; return t
    Phi = [comp(comp(b, g(a)), inv(b)) for a in P]
    key = lambda t: tuple(t[x] for x in X)
    e = {x: x for x in X}; seen = {key(e): e}; fr = [e]
    while fr:
        nx = []
        for t in fr:
            for h in Phi:
                u = comp(t, h)
                if key(u) not in seen: seen[key(u)] = u; nx.append(u)
        fr = nx
    desc = sorted(str({x: t[x] for x in X if t[x] != x}) for t in seen.values())
    anch = []
    for t in seen.values():
        sf = least_supp(t, P)
        for x in X:
            if t[x] != x:
                for extra in [set()] + [{a} for a in P if a != c]:
                    A = {c} | extra
                    try: ks = trap_leak_with(t, x, A, P, sf)
                    except RuntimeError: ks = {'undecided'}
                    if ks: anch.append((str({y: t[y] for y in X if t[y] != y}), x, sorted(A), sorted(ks)))
    print(f'[crit n={n}] |M| = {len(seen)}: {desc}')
    print(f'   anchored (A contains C) trap/leak witnesses in M: {anch}')

if __name__ == '__main__':
    check_L(6); check_tau(6); check_tau(7); check_crit(5)
