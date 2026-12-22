# Component-wise transport in E1 and N': the component of X = N_01 is {N_01, N_10};
# b_{N_01} = id, b_{N_10} = the (0 1)-action.  M = <Phi(generators inside the component)>.
import sys
from pool import *
from transport import obj_points, gen
n = int(sys.argv[1]) if len(sys.argv) > 1 else 7
P = list(range(n))
for variant in ('E1', 'Np'):
    X = obj_points(0, 1, P, variant)
    b = {(0, 1): {x: x for x in X}, (1, 0): {x: act(x, transp(0, 1)) for x in X}}
    inv = {Y: {v: u for u, v in t.items()} for Y, t in b.items()}
    Phi = [compose(compose(b[(c, d)], gen(c, d, P, variant)), inv[(d, c)]) for (c, d) in [(0, 1), (1, 0)]]
    key = lambda t: tuple(t[x] for x in X)
    idt = {x: x for x in X}; seen = {key(idt): idt}; fr = [idt]
    while fr:
        nx = []
        for t in fr:
            for g in Phi:
                u = compose(t, g); k = key(u)
                if k not in seen: seen[k] = u; nx.append(u)
        fr = nx
    desc = [{x: t[x] for x in X if t[x] != x} for t in seen.values()]
    print(f"[{variant} n={n}] component-wise M has {len(seen)} elements; non-fixed points of each: {desc}; "
          f"traps/leaks: {[trap_or_leak(t, X, {0, 1}, P) for t in seen.values()]}")
