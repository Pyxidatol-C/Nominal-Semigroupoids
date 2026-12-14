from examples import *

# ---------- E5: rank 2, orbit-finite: a -> (a,c)
def E5_elems(key, N):
    return [('2', a, b) for a in range(N) for b in range(N) if a != b] + [('1', a) for a in range(N)]
def E5_gens(U, M):
    def f(c):
        def fn(x):
            if x[0] == '1' and x[1] != c: return ('2', x[1], c)
            return x
        return U.mk(('X',), ('X',), fn)
    return [f(c) for c in range(M)]

# ---------- E7: rank 2, orbit-infinite: c -> (c,d)
def E7_gens(U, M):
    out = []
    for c in range(M):
        for d in range(M):
            if c == d: continue
            def fn(x, c=c, d=d):
                return ('2', c, d) if x == ('1', c) else x
            out.append(U.mk(('X',), ('X',), fn))
    return out

# ---------- E6: two orbits of objects, rank 2, top and low generators
def E6_elems(key, N):
    if key[0] == 'X': return [('2', a, b) for a in range(N) for b in range(N)]
    return [('y', key[1], a) for a in range(N)]
def E6_objs(M): return [('X',)] + [('Y', c) for c in range(M)]
def E6_gens(with_swap):
    def gens(U, M):
        out = []
        for c in range(M):
            out.append(U.mk(('X',), ('Y', c), lambda x, c=c: ('y', c, x[1])))
            out.append(U.mk(('Y', c), ('X',), lambda x, c=c: ('2', x[2], c)))
        if with_swap:
            out.append(U.mk(('X',), ('X',), lambda x: ('2', x[2], x[1])))
        return out
    return gens

# ---------- E8: generic swap plus (c,d) -> (d,d)
def E8_elems(key, N): return [('2', a, b) for a in range(N) for b in range(N)]
def E8_gens(U, M):
    out = []
    for c in range(M):
        for d in range(M):
            if c == d: continue
            def fn(x, c=c, d=d):
                _, a, b = x
                if a not in (c, d) and b not in (c, d): return ('2', b, a)
                if (a, b) == (c, d): return ('2', d, d)
                return x
            out.append(U.mk(('X',), ('X',), fn))
    return out

if __name__ == '__main__':
    one = lambda M: [('X',)]
    run("E5 a->(a,c) on A^(2)+A (expect orbit-finite, no pump)", 8, 3, 2, E5_elems, one, E5_gens, all_pumps=True)
    run("E5 with M=4", 9, 4, 2, E5_elems, one, E5_gens)
    run("E7 c->(c,d) on A^(2)+A (expect trap pump)", 8, 3, 2, E5_elems, one, E7_gens, all_pumps=True)
    run("E6 X=A^2, Y_c, p_c,q_c only", 8, 3, 2, E6_elems, E6_objs, E6_gens(False), all_pumps=True)
    run("E6 X=A^2, Y_c, p_c,q_c and swap", 8, 3, 2, E6_elems, E6_objs, E6_gens(True), all_pumps=True)
    run("E6 with swap, M=4", 9, 4, 2, E6_elems, E6_objs, E6_gens(True), count_orbits=False)
    run("E8 generic swap + (c,d)->(d,d)", 8, 3, 2, E8_elems, one, E8_gens, maxlen=3, all_pumps=False)
