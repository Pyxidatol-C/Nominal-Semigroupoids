# Small exact engine on a finite pool of atoms P = {0, ..., n-1}.
# Points are nested tuples whose integer entries are atoms (strings are tags).
# A morphism is (dom, cod, table): dom, cod are object keys, table a dict point -> point.
# Everything here is "pool-level": supports are taken w.r.t. Sym(P); with enough fresh
# atoms (each script says how many) this agrees with the true least supports.
import itertools

def atoms_of(p):
    if isinstance(p, int):
        return {p}
    if isinstance(p, tuple):
        s = set()
        for q in p:
            s |= atoms_of(q)
        return s
    return set()

def act(p, perm):
    """perm: dict atom -> atom (missing atoms fixed)."""
    if isinstance(p, int):
        return perm.get(p, p)
    if isinstance(p, tuple):
        return tuple(act(q, perm) for q in p)
    return p

def transp(a, b):
    return {a: b, b: a}

def act_map(table, perm):
    """f^pi : x^pi -> (x f)^pi."""
    return {act(x, perm): act(y, perm) for x, y in table.items()}

def compose(t1, t2):
    """diagrammatic: x -> (x t1) t2."""
    return {x: t2[y] for x, y in t1.items()}

def supports(obj, S, P):
    """Does S (a set of atoms) support obj (anything act() understands, incl. dicts)?"""
    rest = [a for a in P if a not in S]
    for a, b in itertools.combinations(rest, 2):
        if act_any(obj, transp(a, b)) != obj:
            return False
    return True

def act_any(obj, perm):
    if isinstance(obj, dict):
        return act_map(obj, perm)
    if isinstance(obj, frozenset):
        return frozenset(act(x, perm) for x in obj)
    return act(obj, perm)

def least_support(obj, P, fresh=None):
    """Least support, computed as {a : (a b0) moves obj} for an atom b0 known to be outside it.
    Default b0 = max(P): callers make sure the largest atom of the pool is fresh.
    (Exact: if a is outside supp, (a b0) fixes obj; if a is inside, (a b0) moves it,
    provided the pool is large enough for the difference to show on pool points.)"""
    b0 = max(P) if fresh is None else fresh
    T = set()
    for a in P:
        if a != b0 and act_any(obj, transp(a, b0)) != obj:
            T.add(a)
    return T

def perm_fixing(fixed, src, dst, P):
    """A permutation of P fixing `fixed` pointwise and sending src[i] -> dst[i]."""
    perm = {}
    for a, b in zip(src, dst):
        perm[a] = b
    for a in fixed:
        if a in perm and perm[a] != a:
            return None
        perm[a] = a
    # complete to a bijection of P
    used_dom = set(perm)
    used_cod = set(perm.values())
    if len(used_cod) != len(used_dom):
        return None
    free_dom = [a for a in P if a not in used_dom]
    free_cod = [a for a in P if a not in used_cod]
    for a, b in zip(free_dom, free_cod):
        perm[a] = b
    return perm

def generically_fixes(f, x, A, suppf, P, X_supp):
    """Fixing Lemma (a)(iv): f fixes some point of Gen_{supp f} Orbit_A(x).
    Built as x^sigma with sigma in Sym_A(P) moving supp_A(x) off supp(f) u A.
    Returns None if the pool is too small to decide."""
    sA = sorted(atoms_of(x) - A)
    avoid = A | suppf | atoms_of(x)
    fresh = [a for a in P if a not in avoid]
    # we may also map supp_A(x) to itself where it already avoids supp f
    targets = []
    for a in sA:
        if a not in suppf:
            targets.append(a)
        else:
            if not fresh:
                return None
            targets.append(fresh.pop(0))
    sigma = perm_fixing(A, sA, targets, P)
    if sigma is None:
        return None
    y = act(x, sigma)
    return f[y] == y

def trap_or_leak(f, X_points, X_supp, P, suppf=None):
    """Search witnesses (x, A) with supp(X) <= A <= supp(f) (enough, by the margin of Lemma 6).
    Returns list of (kind, x, A)."""
    if suppf is None:
        suppf = least_support(f, P)
    found = []
    extra = sorted(suppf - X_supp)
    for x in X_points:
        fx = f[x]
        if fx == x:
            continue
        for k in range(len(extra) + 1):
            for B in itertools.combinations(extra, k):
                A = set(X_supp) | set(B)
                g1 = generically_fixes(f, x, A, suppf, P, X_supp)
                if g1 is None:
                    found.append(('UNDECIDED-pool-too-small', x, tuple(sorted(A))))
                    continue
                if not g1:
                    continue
                sAx = atoms_of(x) - A
                sAfx = atoms_of(fx) - A
                if not sAx <= sAfx:
                    found.append(('leak', x, tuple(sorted(A))))
                g2 = generically_fixes(f, fx, A, suppf, P, X_supp)
                if g2 is None:
                    found.append(('UNDECIDED-pool-too-small', x, tuple(sorted(A))))
                elif g2:
                    found.append(('trap', x, tuple(sorted(A))))
    return found
