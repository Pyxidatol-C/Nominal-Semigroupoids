# Trap/leak witness search straight from Def 5 (reviewer).  Pool of N atoms; a word w over letters W = set(w)
# has supp(w) <= W, so by Fixing Lemma (a)(iv) "w generically fixes Orbit_A(x)" iff w fixes ONE point y of
# Orbit_A(x) whose atoms outside A avoid W (B = W u A >= supp(w)).  A ranges over subsets of W (margin remark
# after Lemma 6: A may be shrunk to A n supp(f)).  x ranges over points with atoms in W u {two fresh atoms}.
import itertools
from eng import points, rename

def make(N, top, letters):
    pts, idx = points(N, top)
    tabs = {}
    for li, (ar, rule) in enumerate(letters):
        for prm in itertools.permutations(range(N), ar):
            tabs[(li, prm)] = {p: rule(prm, p) for p in pts}
    return pts, tabs

def run_word(tabs, w, p):
    for l in w: p = tabs[l][p]
    return p

def generic_rep(p, A, avoid, N):
    """rename the atoms of p outside A to atoms outside avoid u atoms(p)."""
    free = [a for a in range(N) if a not in avoid and a not in p[1:]]
    m = {}
    for a in p[1:]:
        if a not in A:
            m[a] = free.pop(0)
    return rename(p, m)

def find_witness(N, top, tabs, w, W):
    W = set(W)
    fresh = [a for a in range(N) if a not in W][:2]
    pool_x = sorted(W) + fresh
    xs = ([('T',)] if top else []) + [('L', a) for a in pool_x] + \
         [('P', a, b) for a in pool_x for b in pool_x if a != b]
    for r in range(len(W) + 1):
        for A in itertools.combinations(sorted(W), r):
            A = set(A)
            for x in xs:
                y = generic_rep(x, A, W, N)
                if run_word(tabs, w, y) != y: continue          # not generically fixing Orbit_A(x)
                fx = run_word(tabs, w, x)
                if fx == x: continue
                sA = set(x[1:]) - A
                if not sA <= set(fx[1:]):
                    return ('leak', x, sorted(A), fx)
                z = generic_rep(fx, A, W, N)
                if run_word(tabs, w, z) == z:
                    return ('trap', x, sorted(A), fx)
    return None
