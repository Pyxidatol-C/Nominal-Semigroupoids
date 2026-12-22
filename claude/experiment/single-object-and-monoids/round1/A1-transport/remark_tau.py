# Remark: even when a good transport exists, the "canonical" one (tau, closing chains) can fail.
# Objects R_a = A x {a}; Delta = { r_ab : R_a -> R_b, (x,a) |-> (x,b) } (a thin groupoid, all canonical).
# Base X = R_0.  tau-family: b_Y = action of tau_{X,Y} = (0 a);  good family: b_Y = r_{0a}.
import itertools, sys
from pool import *
n = int(sys.argv[1]) if len(sys.argv) > 1 else 6
P = list(range(n)); X = [(x, 0) for x in P]
def r(a, b): return {(x, a): (x, b) for x in P}
def closure(gens):
    key = lambda t: tuple(t[x] for x in X)
    idt = {x: x for x in X}; seen = {key(idt): idt}; fr = [idt]
    while fr:
        nx = []
        for t in fr:
            for g in gens:
                u = compose(t, g); k = key(u)
                if k not in seen: seen[k] = u; nx.append(u)
        fr = nx
    return seen
for name, bfam in [('tau', lambda a: {x: act(x, transp(0, a)) if a else x for x in X}),
                   ('r_0a', lambda a: {x: (x[0], a) for x in X})]:
    Phi = []
    for a, b in itertools.permutations(P, 2):
        ba, bb = bfam(a), bfam(b)
        inv = {v: u for u, v in bb.items()}
        Phi.append(compose(compose(ba, r(a, b)), inv))
    M = closure(Phi)
    g = Phi[[i for i, (a, b) in enumerate(itertools.permutations(P, 2)) if (a, b) == (1, 2)][0]]
    print(f"[{name}, n={n}] Phi(r_12) moves: { {x[0]: g[x][0] for x in X if g[x] != x} };  |M| = {len(M)};"
          f"  Phi(r_12) trap/leak kinds: {sorted({w[0] for w in trap_or_leak(g, X, {0}, P)})}")
