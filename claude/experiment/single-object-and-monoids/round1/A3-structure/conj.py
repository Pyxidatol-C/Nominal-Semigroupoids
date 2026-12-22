# User's idea (a): turn a one-orbit category into a monoid on one object X_0 by
# conjugating with chosen bijections phi_b : X_0 -> X_b.
# Category: X_b = {b} x A (b an atom), generators m_bc : (b,x) |-> (c,x)  (b != c).
# Truncated to a pool P = {0..n-1} of atoms. A morphism X_b -> X_c is stored as
# (b, c, s) with s a tuple: second coordinate x |-> s[x]  (first coordinate is just the tag).
import itertools, sys

def compose(s, t):            # first s then t (right action, as in the notes)
    return tuple(t[s[x]] for x in range(len(s)))

def transp(n, a, b):
    s = list(range(n)); s[a], s[b] = s[b], s[a]; return tuple(s)

def inv(s):
    r = [0]*len(s)
    for x, y in enumerate(s): r[y] = x
    return tuple(r)

def supp(s):
    return {x for x in range(len(s)) if s[x] != x}

def closure_cat(n):
    I = tuple(range(n))
    gens = [(b, c, I) for b in range(n) for c in range(n) if b != c]
    mor = set((b, b, I) for b in range(n)) | set(gens)
    frontier = list(gens)
    while frontier:
        new = []
        for (b, c, s) in frontier:
            for (c2, d, t) in gens:
                if c2 == c:
                    m = (b, d, compose(s, t))
                    if m not in mor: mor.add(m); new.append(m)
        frontier = new
    return mor

def orbit_key(m, n):
    # canonical form under Sym(P): relabel atoms by first occurrence in (b, c, s as graph)
    b, c, s = m
    order = []
    for a in [b, c] + [z for x in range(n) for z in (x, s[x])]:
        if a not in order: order.append(a)
    lab = {a: i for i, a in enumerate(order)}
    return (lab[b], lab[c], tuple(sorted((lab[x], lab[s[x]]) for x in range(n))))

def closure_group(gens):
    I = tuple(range(len(gens[0])))
    seen = {I}; frontier = [I]
    while frontier:
        new = []
        for s in frontier:
            for g in gens:
                t = compose(s, g)
                if t not in seen: seen.add(t); new.append(t)
        frontier = new
    return seen

def is_trap_on_X0(sig, x, A, n):
    # Def 5 for the endomorphism (0,y) |-> (0, sig[y]) of X_0 = {0} x A, witness ((0,x), A), A >= {0}.
    # Orbit_A((0,x)) = {(0,y) : y not in A} if x not in A, else {(0,x)}.
    # Generic points over supp(sig): (0,y) with y outside A u supp(sig); need one in the pool.
    def gen_fixed(z):
        if z in A: return sig[z] == z
        fresh = [y for y in range(n) if y not in A and y not in supp(sig)]
        assert fresh, "pool too small"
        return all(sig[y] == y for y in fresh)
    if not gen_fixed(x) or sig[x] == x: return False
    return gen_fixed(sig[x])

def is_leak_on_X0(sig, x, A, n):
    def gen_fixed(z):
        if z in A: return sig[z] == z
        fresh = [y for y in range(n) if y not in A and y not in supp(sig)]
        assert fresh
        return all(sig[y] == y for y in fresh)
    if not gen_fixed(x): return False
    # supp_A((0,x)) = {x} - A ; supp((0, sig[x])) = {0, sig[x]}
    return bool(({x} - A) - {0, sig[x]})

for n in range(4, 8):
    mor = closure_cat(n)
    endo = [m for m in mor if m[0] == m[1]]
    norb = len({orbit_key(m, n) for m in mor})
    nonid_endo = [m for m in endo if m[2] != tuple(range(n))]
    # choice 1: phi_b = m_0b (rename the tag): psi_bc = phi_b m_bc phi_c^{-1} = id
    # choice 2: phi_b : (0,x) |-> (b, x^(0 b))  (transport along the transposition (0 b))
    phi = {b: transp(n, 0, b) for b in range(n)}
    psi = [compose(compose(phi[b], tuple(range(n))), inv(phi[c]))
           for b in range(n) for c in range(n) if b != c]
    G = closure_group(psi)
    maxsupp = max(len(supp(s)) for s in G)
    # a 3-cycle psi_bc (b, c, 0 distinct) and a transposition psi_0c
    s3 = compose(phi[1], inv(phi[2]))
    s2 = compose(phi[0], inv(phi[2]))
    print(f"n={n}: category: {len(mor)} morphisms in {norb} Sym(P)-orbits, "
          f"non-identity endomorphisms: {len(nonid_endo)}; "
          f"choice 2 monoid on X_0: {len(G)} elements (n! = {__import__('math').factorial(n)}), max |supp| = {maxsupp}; "
          f"psi_12 = {s3} trap at ((0,1),{{0}}): {is_trap_on_X0(s3, 1, {0}, n)}; "
          f"psi_02 = {s2} leak at ((0,2),{{0}}): {is_leak_on_X0(s2, 2, {0}, n)}")
