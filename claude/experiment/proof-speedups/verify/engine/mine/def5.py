"""Literal check of MT26 Definition 5 (def:trap) on concrete atoms, for monoids on an equivariant Q
(supp(X) = emptyset).  Written from the notes' definitions (report 1 sec 2.1 and sec 3.1 with review-1's
repair of C3), not from the calculator's code.  Points are (kind, atoms-tuple)."""
import itertools, json, sys

def lex_path(m):
    P = list(itertools.permutations(range(m)))
    idt = tuple(range(m)); P.remove(idt)
    return P + [idt]

def comp(c, rho):  # c o rho = (c_{rho(1)}, ..., c_{rho(m)})
    return tuple(c[i] for i in rho)

def rel(t, c):  # rho with t = c o rho, or None
    pos = {a: j for j, a in enumerate(c)}
    if len(t) != len(c) or any(a not in pos for a in t): return None
    return tuple(pos[a] for a in t)

def Pm(m):
    path = lex_path(m); idt = tuple(range(m))
    Phi = {path[i]: path[i + 1] for i in range(len(path) - 1)}; Phi[idt] = idt
    tau0 = path[0]
    def f(params, pt):
        p, c = params[0], tuple(params[1:])
        k, at = pt
        if k == 'I':
            b = at[0]
            return ('M', (b,) + comp(c, tau0)) if b == p else pt
        b, t = at[0], at[1:]
        if b == p:
            rho = rel(t, c)
            if rho is not None: return ('M', (b,) + comp(c, Phi[rho]))
            return ('I', (b,))
        if t == c: return pt
        return ('I', (b,))
    gens = {'f': f}
    kinds = {'I': 1, 'M': m + 1}
    return gens, kinds

def clock(m, P):
    idt = tuple(range(m))
    cyc = [s for s in itertools.permutations(range(m)) if s != idt][:P]
    idx = {s: k for k, s in enumerate(cyc)}
    gens = {}
    for li, lam in enumerate(cyc):
        def f(params, pt, lam=lam, li=li):
            p, c = params[0], tuple(params[1:])
            k, at = pt
            b = at[0]
            if k == 'D': return pt                                        # D
            t = at[1:]
            if k == 'R':
                if t != c: return ('D', (b,))                             # R1
                if b != p or li != 0: return pt                           # R2
                return ('Cl', (b,) + comp(c, cyc[2 % P]))                 # R3
            # Cl
            if t == comp(c, lam): return ('Cl', (b,) + comp(c, cyc[(li + 1) % P]))   # C1
            rho = rel(t, c)
            if b == p and rho is not None and rho in idx and rho != lam:             # C2
                e = 2 if li == 0 else 1
                return ('Cl', (b,) + comp(c, cyc[(idx[rho] + e) % P]))
            # C3, with review-1's repair: (b; c) is not a point when b is an atom of c -> (b; *) in D
            if b in c: return ('D', (b,))
            return ('R', (b,) + c)
        gens['f%d' % li] = f
    kinds = {'R': m + 1, 'Cl': m + 1, 'D': 1}
    return gens, kinds

def evalw(gens, word, pt):
    for g, ps in word: pt = gens[g](ps, pt)
    return pt

def act(pi, pt):
    return (pt[0], tuple(pi.get(a, a) for a in pt[1]))

def points_over(kinds, atoms):
    for k, d in kinds.items():
        for t in itertools.permutations(atoms, d):
            yield (k, t)

def support(gens, kinds, word):
    """supp(w) subset of the parameters: s is outside supp(w) iff w commutes with the transposition (s z),
    z fresh.  Checked on every point over params + {z} + (dim) further fresh atoms (one point per orbit
    of Aut_{params u {z}}, and more)."""
    params = sorted({a for _, ps in word for a in ps})
    top = max(params) + 1
    z = top; extra = list(range(top + 1, top + 1 + max(kinds.values())))
    atoms = params + [z] + extra
    S = set()
    for s in params:
        tau = {s: z, z: s}
        for y in points_over(kinds, atoms):
            if act(tau, evalw(gens, word, act(tau, y))) != evalw(gens, word, y):
                S.add(s); break
    return S

def generic_points(x, A, B, pool_extra):
    """#_B Orbit_A(x) = {x^pi : pi in Aut_A, supp_A(x^pi) disjoint from B}, up to Aut_{A u B u pool}:
    the non-A atoms of x go injectively to atoms outside A u B taken from pool_extra or fresh ones."""
    k, at = x
    free = [a for a in at if a not in A]
    top = max(list(A) + list(B) + list(pool_extra) + list(at) + [0]) + 1
    fresh = list(range(top, top + len(free)))
    targets = sorted({a for a in pool_extra if a not in A and a not in B} | set(fresh))
    for img in itertools.permutations(targets, len(free)):
        pi = dict(zip(free, img))
        yield (k, tuple(pi.get(a, a) for a in at))

def check(gens, kinds, cert):
    word = [(l['gen'], tuple(l['atoms'])) for l in cert['word']]
    x = (cert['x']['orbit'], tuple(cert['x']['atoms'])); A = set(cert['A'])
    supp = support(gens, kinds, word)
    params = {a for _, ps in word for a in ps}
    xw = evalw(gens, word, x)
    g1 = all(evalw(gens, word, y) == y for y in generic_points(x, A, supp, params))
    g2 = all(evalw(gens, word, y) == y for y in generic_points(xw, A, supp, params))
    suppA_x = set(x[1]) - A
    leak = g1 and not suppA_x <= set(xw[1])
    return dict(len=len(word), x=x, A=sorted(A), xw=xw, supp=sorted(supp), gen_fix_x=g1, moved=xw != x,
                gen_fix_xw=g2, trap=g1 and xw != x and g2, leak=leak)

if __name__ == '__main__':
    for f in sys.argv[1:]:
        d = json.load(open(f))
        gens, kinds = (Pm(*d['args']) if d['fam'] == 'Pm' else clock(*d['args']))
        print(f, d['fam'], d['args'], d['cert']['label'], check(gens, kinds, d['cert']))
