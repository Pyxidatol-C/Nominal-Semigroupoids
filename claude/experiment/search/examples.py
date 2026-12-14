import itertools, sys, collections
from engine import *

def run(name, N, M, maxdim, elems_fn, objs_fn, gens_fn, maxlen=None, cap=30000, count_orbits=True, all_pumps=False):
    U = Universe(N, elems_fn)
    objs = objs_fn(M); gens = gens_fn(U, M)
    cl, complete = closure(U, gens, objs, maxlen=maxlen, cap=cap)
    hist = collections.Counter()
    supp_cache = {}
    for m in cl:
        s = U.supp(m); supp_cache[m] = s; hist[len(s)] += 1
    print(f"== {name}: N={N} M={M} gens={len(gens)} closure={len(cl)} complete={complete}")
    print("   support-size histogram:", dict(sorted(hist.items())))
    if count_orbits and len(cl) <= 4000:
        orbs = collections.Counter(U.canon(m) for m in cl)
        print("   orbits (among morphisms with parameters < M):", len(orbs))
    pumps = []
    for m, L in sorted(cl.items(), key=lambda kv: kv[1]):
        if m[0] != m[1]: continue
        ps = find_pumps(U, m, M, maxdim, first_only=not all_pumps)
        for p in ps:
            pumps.append((L, m, p))
        if pumps and not all_pumps: break
    if pumps:
        L, m, (x, S, loss, trap) = pumps[0]
        i = U.idx(m[0])[x]
        print(f"   PUMP: word length {L}, object {m[0]}, supp(f)={sorted(supp_cache[m])}, x={x}, S={S}, xf={m[2][i]}, loss={loss}, trap={trap}")
        if all_pumps:
            kinds = collections.Counter((l, t) for _, _, (_, _, l, t) in pumps)
            print("   all pump witnesses by (loss,trap):", dict(kinds))
    else:
        print("   no pump among the", sum(1 for m in cl if m[0] == m[1]), "endomorphisms in the closure")
    return U, cl

# ---------- E1: orbit-finite, rank 1: mark c, reset level 1
def E1_elems(key, N): return [('g', a, l) for a in range(N) for l in ('L0', 'L1')]
def E1_gens(U, M):
    def f(c):
        def fn(x):
            _, a, l = x
            if l == 'L1': return ('g', a, 'L0')
            return ('g', a, 'L1') if a == c else x
        return U.mk(('X',), ('X',), fn)
    return [f(c) for c in range(M)]

# ---------- E2: loss pump: a -> p, p <-> q
def E2_elems(key, N): return [('a', a) for a in range(N)] + [('p',), ('q',)]
def E2_gens(U, M):
    def f(c):
        def fn(x):
            if x == ('a', c): return ('p',)
            if x == ('p',): return ('q',)
            if x == ('q',): return ('p',)
            return x
        return U.mk(('X',), ('X',), fn)
    return [f(c) for c in range(M)]

# ---------- E3: trap pump only: marking
def E3_gens(U, M):
    def f(c):
        def fn(x):
            return ('g', c, 'L1') if x == ('g', c, 'L0') else x
        return U.mk(('X',), ('X',), fn)
    return [f(c) for c in range(M)]

# ---------- E4: one orbit of objects X_c = {c} x A
def E4_elems(key, N): return [('x', key[1], a) for a in range(N)]
def E4_objs(M): return [('X', c) for c in range(M)]
def E4_gens_variant(variant):
    def gens(U, M):
        out = []
        for c in range(M):
            for d in range(M):
                if c == d: continue
                def fn(x, c=c, d=d):
                    a = x[2]
                    if variant == 'shift':      # c -> c, d -> c
                        b = c if a in (c, d) else a
                    elif variant == 'transp':   # c <-> d
                        b = d if a == c else (c if a == d else a)
                    elif variant == 'collapse': # c -> d, d -> d
                        b = d if a in (c, d) else a
                    else:                       # identity on second coordinate
                        b = a
                    return ('x', d, b)
                out.append(U.mk(('X', c), ('X', d), fn))
        return out
    return gens

if __name__ == '__main__':
    one = lambda M: [('X',)]
    run("E1 mark+reset (expect orbit-finite, no pump)", 8, 5, 1, E1_elems, one, E1_gens, all_pumps=True)
    run("E1 mark+reset, more parameters", 9, 6, 1, E1_elems, one, E1_gens)
    run("E2 a->p, p<->q (expect loss pump)", 8, 5, 1, E2_elems, one, E2_gens, all_pumps=True)
    run("E3 marking (expect trap pumps only)", 8, 5, 1, E1_elems, one, E3_gens, all_pumps=True)
    for v in ('ident', 'shift', 'transp', 'collapse'):
        run(f"E4 objects X_c, variant {v}", 7, 4, 1, E4_elems, E4_objs, E4_gens_variant(v), maxlen=4, cap=20000, count_orbits=(v == 'ident'), all_pumps=False)
