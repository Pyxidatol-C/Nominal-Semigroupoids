# Independent pool engine (reviewer).  Points: ('T',), ('L',b), ('P',b,c).  Composition left to right: x(fg) = (xf)g.
import itertools

def points(n, top):
    pts = ([('T',)] if top else []) + [('L', a) for a in range(n)] + \
          [('P', a, b) for a in range(n) for b in range(n) if a != b]
    return pts, {p: i for i, p in enumerate(pts)}

def atoms(p): return p[1:]

def rename(p, m): return (p[0],) + tuple(m.get(a, a) for a in p[1:])

def gen_tables(n, top, letters):
    """letters: list of (arity, rule(params, point) -> point).  Returns list of tables (tuples), with word labels."""
    pts, idx = points(n, top)
    out = []
    for li, (ar, rule) in enumerate(letters):
        for prm in itertools.permutations(range(n), ar):
            out.append(((li, prm), tuple(idx[rule(prm, p)] for p in pts)))
    return out

def closure(n, top, letters, cap=10**6):
    pts, idx = points(n, top)
    gens = gen_tables(n, top, letters)
    ident = tuple(range(len(pts)))
    word = {ident: ()}
    frontier = [ident]
    while frontier:
        nxt = []
        for f in frontier:
            for lab, g in gens:
                h = tuple(g[i] for i in f)
                if h not in word:
                    word[h] = word[f] + (lab,)
                    nxt.append(h)
                    if len(word) > cap: return word, 'cap'
        frontier = nxt
    return word, 'done'

def orbit_reps(n, top, elems):
    pts, idx = points(n, top)
    perms = []
    for pi in itertools.permutations(range(n)):
        m = dict(enumerate(pi))
        perms.append([idx[rename(p, m)] for p in pts])
    left = set(elems); reps = []
    while left:
        f = left.pop(); reps.append(f)
        for P in perms:
            h = [0] * len(pts)
            for i in range(len(pts)): h[P[i]] = P[f[i]]
            left.discard(tuple(h))
    return reps

def support_pool(n, top, f):
    """least support of a pool map, assuming it is the restriction of a true map whose support S has 2|S| < n:
    a in S iff more than n/2 transpositions (a b) move f."""
    pts, idx = points(n, top)
    def moved(a, b):
        m = {a: b, b: a}
        P = [idx[rename(p, m)] for p in pts]
        h = [0] * len(pts)
        for i in range(len(pts)): h[P[i]] = P[f[i]]
        return tuple(h) != f
    S = []
    for a in range(n):
        c = sum(1 for b in range(n) if b != a and moved(a, b))
        if 2 * c > n: S.append(a)
    return S
