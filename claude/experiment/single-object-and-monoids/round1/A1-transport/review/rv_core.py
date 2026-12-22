# Independent mini-engine for the review (does not import the reviewed scripts).
# Points: nested tuples; ints are atoms; strings are tags. Maps: dicts point -> point.
import itertools

def at(p):
    if isinstance(p, int): return {p}
    if isinstance(p, tuple):
        s = set()
        for q in p: s |= at(q)
        return s
    return set()

def ap(p, s):  # apply permutation s (dict) to point p
    if isinstance(p, int): return s.get(p, p)
    if isinstance(p, tuple): return tuple(ap(q, s) for q in p)
    return p

def apmap(f, s):  # f^s : x^s -> (x f)^s
    return {ap(x, s): ap(y, s) for x, y in f.items()}

def tr(a, b): return {a: b, b: a}

def comp(f, g):  # diagrammatic
    return {x: g[f[x]] for x in f}

def inv(f): return {y: x for x, y in f.items()}

def supported_by(f, S, P):
    out = [a for a in P if a not in S]
    return all(apmap(f, tr(a, b)) == f for a, b in itertools.combinations(out, 2))

def least_supp(f, P, maxk=6):
    """Smallest S (by brute force over subsets) such that every transposition outside S fixes f.
    Pool-level; agrees with the true least support when >= 2 atoms remain outside the true support."""
    for k in range(0, maxk + 1):
        for S in itertools.combinations(P, k):
            if supported_by(f, set(S), P):
                return set(S)
    return None

def orbit(x, A, P):
    """Orbit_A(x) inside the pool: all x^s, s a permutation of P fixing A pointwise."""
    rest = [a for a in P if a not in A]
    out = set()
    for img in itertools.permutations(rest, len(at(x) - set(A))):
        src = sorted(at(x) - set(A))
        s = dict(zip(src, img))
        # extend to a bijection of P (only the action on supp(x) matters)
        out.add(ap(x, s))
    return out

def gen_fixes(f, x, A, sf, P):
    """f generically fixes Orbit_A(x): identity on Gen_{supp f} Orbit_A(x) = points y of the orbit
    with supp_A(y) of full size |supp_A(x)| and avoiding supp f. Returns (bool, #generic points seen)."""
    O = orbit(x, A, P)
    d = len(at(x) - set(A))
    G = [y for y in O if not ((at(y) - set(A)) & sf) and len(at(y) - set(A)) == d]
    return all(f[y] == y for y in G), len(G)

def trap_leak_with(f, x, A, P, sf=None):
    """Direct check of Def 5 for the single witness (x, A). Returns a set of kinds; raises if the pool
    has no generic point to test (truncation)."""
    if sf is None: sf = least_supp(f, P)
    kinds = set()
    fx = f[x]
    if fx == x: return kinds
    g1, n1 = gen_fixes(f, x, A, sf, P)
    if n1 == 0: raise RuntimeError('pool too small')
    if not g1: return kinds
    if not (at(x) - set(A)) <= (at(fx) - set(A)): kinds.add('leak')
    g2, n2 = gen_fixes(f, fx, A, sf, P)
    if n2 == 0: raise RuntimeError('pool too small')
    if g2: kinds.add('trap')
    return kinds
