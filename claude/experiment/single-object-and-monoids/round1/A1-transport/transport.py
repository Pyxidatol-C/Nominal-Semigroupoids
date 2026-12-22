# Transport of a one-orbit category to a monoid along a finitely supported family of bijections.
# Examples:
#   E1  : N_cd = {(c,d)} x (A \ {c,d}),            s_cd : N_cd -> N_dc, (c,d,x) |-> (d,c,x)
#   N'  : N'_cd = N_cd + {star_cd, bot},           h_cd : N'_cd -> N'_dc, (c,d,x) |-> (d,c,x),
#                                                         star_cd |-> bot, bot |-> bot
# Base object X = N_{01} (resp. N'_{01}); the family is C-supported, C = {0, ..., k-1}.
# Usage: python3 transport.py E1|Np n k
import sys, itertools
from pool import *

def obj_points(c, d, P, variant):
    pts = [('p', c, d, x) for x in P if x not in (c, d)]
    if variant == 'Np':
        pts += [('s', c, d), ('bot',)]
    return pts

def gen(c, d, P, variant):
    t = {}
    for x in P:
        if x not in (c, d):
            t[('p', c, d, x)] = ('p', d, c, x)
    if variant == 'Np':
        t[('s', c, d)] = ('bot',)
        t[('bot',)] = ('bot',)
    return t

def rebase(y, Y, Y2, P):
    """y^{Y -> Y2} for objects Y=(c,d), Y2=(c2,d2); None if y not in Gen_{supp Y2} Y."""
    sY = atoms_of(y) - set(Y)
    if sY & set(Y2) or len(sY) != 1:      # dim = 1, generic points have one free atom
        return None
    pi = perm_fixing(sY, list(Y), list(Y2), P)
    if pi is None:
        return None
    return act(y, pi)

def closure(gens):
    """gens: list of (dom, cod, table). Returns all composites (plus identities)."""
    objs = set()
    for d, c, t in gens:
        objs.add(d); objs.add(c)
    seen = {}
    def key(m):
        return (m[0], m[1], tuple(sorted(m[2].items())))
    frontier = []
    for (d, c, t) in gens:
        k = key((d, c, t))
        if k not in seen:
            seen[k] = (d, c, t); frontier.append((d, c, t))
    while frontier:
        nxt = []
        for (d, c, t) in frontier:
            for (d2, c2, t2) in gens:
                if d2 != c:
                    continue
                m = (d, c2, compose(t, t2))
                k = key(m)
                if k not in seen:
                    seen[k] = m; nxt.append(m)
        frontier = nxt
    return list(seen.values()), objs

def part_A(variant, n):
    P = list(range(n))
    gens = []
    for c, d in itertools.permutations(P, 2):
        gens.append(((c, d), (d, c), gen(c, d, P, variant)))
    mors, objs = closure(gens)
    ncanon = 0; nendo = 0; bad = []
    for (Y, Y2, t) in mors:
        ok = True
        for y in t:
            r = rebase(y, Y, Y2, P)
            if r is not None and t[y] != r:
                ok = False
        ncanon += ok
        if Y == Y2:
            nendo += 1
            if Y != (0, 1):          # by equivariance, the endomorphisms at N_01 suffice
                continue
            Xp = obj_points(Y[0], Y[1], P, variant)
            tl = trap_or_leak(t, Xp, set(Y), P)
            if tl:
                bad.append((Y, tl[:2]))
    inj = sum(1 for (Y, Y2, t) in mors if len(set(t.values())) == len(t))
    print(f"[{variant} n={n}] <Delta> (without identities): {len(mors)} morphisms, "
          f"{ncanon} canonical, {nendo} endomorphisms, {inj} injective; traps/leaks among endos: {bad}")

def invariant_bijections(src, dst, fixed_atoms, P):
    """All bijections src -> dst commuting with Sym_{fixed_atoms}(P)."""
    rest = [a for a in P if a not in fixed_atoms]
    gensym = [transp(a, b) for a, b in itertools.combinations(rest, 2)]
    out = []
    for img in itertools.permutations(dst):
        t = dict(zip(src, img))
        if all(act_map(t, g) == t for g in gensym):
            out.append(t)
    return out

def part_B(variant, n, k):
    """Every C-supported family restricted to the C-orbit of Y = N_{cd}, c, d not in C:
    b_Y is any Sym_{C u {c,d}}-invariant bijection X -> Y, and b_{N_dc} = b_Y^{(c d)} is forced."""
    P = list(range(n)); C = set(range(k))
    assert k >= 2
    c, d = k, k + 1
    X = obj_points(0, 1, P, variant)
    Y = obj_points(c, d, P, variant)
    bs = invariant_bijections(X, Y, C | {c, d}, P)
    s = gen(c, d, P, variant)
    results = {}
    for b in bs:
        b2 = act_map(b, transp(c, d))           # b_{N_dc}, forced by C-support
        b2inv = {v: u for u, v in b2.items()}
        phi = compose(compose(b, s), b2inv)     # endomorphism of X
        is_transp = all(phi[x] == act(x, transp(c, d)) for x in X)
        tl = trap_or_leak(phi, X, {0, 1}, P)
        # anchored witness: A = C exactly, x0 = (0,1,c) or (0,1,d)
        sp = least_support(phi, P)
        anch = []
        for x0 in [('p', 0, 1, c), ('p', 0, 1, d)]:
            if phi[x0] != x0 and generically_fixes(phi, x0, C, sp, P, {0, 1}):
                fx = phi[x0]
                if generically_fixes(phi, fx, C, sp, P, {0, 1}):
                    anch.append('trap')
                if not (atoms_of(x0) - C) <= (atoms_of(fx) - C):
                    anch.append('leak')
        tl = tl + [('anchored-' + w, None, tuple(sorted(C))) for w in set(anch)]
        kinds = sorted({w[0] for w in tl})
        witA = sorted({w[2] for w in tl})
        results.setdefault((is_transp, tuple(kinds)), []).append(witA)
    print(f"[{variant} n={n} C={sorted(C)}] invariant bijections X -> N_({c},{d}): {len(bs)}")
    for key, v in results.items():
        print(f"   Phi(s_cd) equals the (c d)-action: {key[0]};  trap/leak kinds: {key[1]};"
              f"  #families: {len(v)};  witness sets A used (first family): {v[0]}")

def tau(src, dst, P):
    """Canonical finitary permutation: src[i] -> dst[i], chains closed up."""
    beta = dict(zip(src, dst))
    perm = dict(beta)
    for a2 in dst:
        if a2 in src:
            continue
        # a2 in supp(Y) \ supp(X): send it to the start of its chain
        a = a2
        inv = {v: u for u, v in beta.items()}
        while a in inv:
            a = inv[a]
        perm[a2] = a
    return perm

def part_C(variant, n, k):
    """The tau-family (C = supp X = {0,1}) and the monoid M = <Phi(Delta)> on the pool."""
    P = list(range(n))
    X = obj_points(0, 1, P, variant)
    def b(Y):
        pi = tau([0, 1], list(Y), P)
        return {x: act(x, pi) for x in X}
    Phi = []
    for c, dd in itertools.permutations(P, 2):
        bY = b((c, dd)); bY2 = b((dd, c))
        inv = {v: u for u, v in bY2.items()}
        Phi.append(compose(compose(bY, gen(c, dd, P, variant)), inv))
    # monoid closure
    idt = {x: x for x in X}
    key = lambda t: tuple(t[x] for x in X)
    seen = {key(idt): idt}; frontier = [idt]
    while frontier:
        nxt = []
        for t in frontier:
            for g in Phi:
                u = compose(t, g); kk = key(u)
                if kk not in seen:
                    seen[kk] = u; nxt.append(u)
        frontier = nxt
    # orbits under Sym_{{0,1}}(P)
    rest = [a for a in P if a >= 2]
    orbs = set()
    for kk, t in seen.items():
        best = None
        for pr in itertools.permutations(rest):
            pi = dict(zip(rest, pr))
            img = act_map(t, pi)
            kv = key(img)
            if best is None or kv < best:
                best = kv
        orbs.add(best)
    # trap/leak check only for elements that fix the largest atom's points (so that it is fresh)
    ntrap = nchk = 0
    for kk, t in seen.items():
        if all(t[x] == x for x in X if n - 1 in atoms_of(x)):
            nchk += 1
            if trap_or_leak(t, X, {0, 1}, P):
                ntrap += 1
    print(f"[{variant} n={n}] tau-family: |M| = {len(seen)}, Sym_(0,1)(P)-orbits of M: {len(orbs)}; "
          f"of the {nchk} elements fixing every point that involves atom {n-1}, {ntrap} are traps or leaks "
          f"(the others are not checked: no fresh atom)")

def part_D(variant, n):
    """Reading (a2): Phi_reb(f) = x |-> ((x^{X->Y}) f)^{Y'->X}, a partial map on X = N_01."""
    P = list(range(n)); X = obj_points(0, 1, P, variant)
    gens = []
    for c, d in itertools.permutations(P, 2):
        gens.append(((c, d), (d, c), gen(c, d, P, variant)))
    mors, _ = closure(gens)
    kinds = set()
    for (Y, Y2, t) in mors:
        part = {}
        for x in X:
            y = rebase(x, (0, 1), Y, P)
            if y is None:
                continue
            z = rebase(t[y], Y2, (0, 1), P)
            if z is not None:
                part[x] = z
        is_id = all(part[x] == x for x in part)
        dom_atoms = {x[3] for x in part}
        expected = {a for a in P if a not in (0, 1) and a not in Y and a not in Y2}
        kinds.add((is_id, dom_atoms == expected))
    print(f"[{variant} n={n}] (a2) over all {len(mors)} morphisms of <Delta>: (partial identity?, domain = "
          f"{{(0,1,y) : y not in supp Y u supp Y'}}?) takes the values {sorted(kinds)}")

if __name__ == '__main__':
    variant = sys.argv[1]; n = int(sys.argv[2]); k = int(sys.argv[3]) if len(sys.argv) > 3 else 2
    part_A(variant, n)
    part_B(variant, n, k)
    if k == 2:
        part_C(variant, n, k)
        part_D(variant, n)
