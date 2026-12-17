"""Independent check of L1(K), L3(d) certificates against Definition 5 of MT26.tex.
Built from the note's definitions (q2-q3-shortest-traps.md), on concrete atoms (positive ints).
No code from concrete.js / nominal.js.

Conventions (MT26): composition is left to right, x (f g) = (x f) g.
Definition 5: X --w--> X endomorphism; (x, A) with A finite, A >= supp(X).
  GF(O_A(x)): w is the identity on #_{supp w} O_A(x) = {x' in O_A(x): supp_A(x') disjoint from supp w}.
  By the Fixing Lemma (a)(iv)<=>(ii), with B >= supp(w), it suffices (and is necessary) that w fixes ONE
  x' in O_A(x) with supp_A(x') disjoint from B; we take x' = x with its atoms outside A renamed to
  brand-new atoms (outside A, B, supp x).  (x' in O_A(x): the renaming is injective and fixes A.)
  trap: GF(O_A(x)), x w != x, GF(O_A(x w)).
  leak: GF(O_A(x)), supp_A(x) not subset of supp(x w)   (=> x w != x).
"""
import itertools, json, sys

BOT = 'BOT'

# ---------------- L3(d, sigma): X = A^(d) + {BOT}, supp X = {} ----------------
# point: tuple of d distinct atoms, or BOT.  f_b: tuples containing b -> BOT, else t o sigma.
def l3_apply(sigma, b, p):
    if p == BOT or b in p:
        return BOT
    return tuple(p[s - 1] for s in sigma)          # (t o sigma)_i = t_{sigma(i)}

def l3_atoms(p):
    return set() if p == BOT else set(p)

# ---------------- L1(K, sigma): objects O_c = {c} x ((A \ C) + {BOT}) ----------------
# point: (c, z), c a K-tuple of distinct atoms (the tag), z an atom not in C or BOT.
# g_{c,b}: O_c -> O_{c o sigma}, (c, z) -> (c o sigma, BOT if z in {b, BOT} else z); b not in C.
def tag_after(sigma, c):
    return tuple(c[s - 1] for s in sigma)

def l1_apply(sigma, c, b, p):
    cc, z = p
    assert cc == c, 'point not in the source object'
    assert b not in c, 'b must avoid C (one orbit of generators)'
    c2 = tag_after(sigma, c)
    return (c2, BOT if (z == BOT or z == b) else z)

def l1_atoms(p):
    c, z = p
    return set(c) | (set() if z == BOT else {z})

# ---------------- generic Definition 5 checker ----------------
def rename(p, fam, ren):
    if fam == 'L3':
        return BOT if p == BOT else tuple(ren.get(a, a) for a in p)
    c, z = p
    return (tuple(ren.get(a, a) for a in c), z if z == BOT else ren.get(z, z))

def check_def5(fam, word_eval, B, suppX, x, A, atoms_of):
    """word_eval: point -> point (the endomorphism); B: finite superset of supp(w)."""
    A = set(A)
    res = {}
    res['A >= supp X'] = suppX <= A
    if not res['A >= supp X']:
        return False, False, res, None
    big = max([0] + list(B) + list(A) + list(atoms_of(x))) + 1
    def generic(p):
        nonlocal big
        outside = sorted(atoms_of(p) - A)
        ren = {}
        for a in outside:
            ren[a] = big; big += 1
        return rename(p, fam, ren)
    def GF(p):
        q = generic(p)
        return word_eval(q) == q
    xw = word_eval(x)
    res['GF at x'] = GF(x)
    res['x w != x'] = xw != x
    res['GF at x w'] = GF(xw)
    res['leak atom'] = not ((atoms_of(x) - A) <= atoms_of(xw))
    trap = res['A >= supp X'] and res['GF at x'] and res['x w != x'] and res['GF at x w']
    leak = res['A >= supp X'] and res['GF at x'] and res['leak atom']
    return trap, leak, res, xw

# ---------------- word builders / evaluators ----------------
def l3_word_eval(sigma, bs):
    def ev(p):
        for b in bs:
            p = l3_apply(sigma, b, p)
        return p
    return ev

def l1_word_eval(sigma, letters):
    """letters: list of (c, b); checks composability; returns (ev, source tag, target tag)."""
    for (c1, _), (c2, _) in zip(letters, letters[1:]):
        if tag_after(sigma, c1) != c2:
            raise ValueError('letters do not compose')
    def ev(p):
        for c, b in letters:
            p = l1_apply(sigma, c, b, p)
        return p
    return ev, letters[0][0], tag_after(sigma, letters[-1][0])

def perm_order(sigma):
    from math import gcd
    n = len(sigma); seen = [False] * n; o = 1
    for i in range(n):
        if seen[i]: continue
        L = 0; j = i
        while not seen[j]:
            seen[j] = True; j = sigma[j] - 1; L += 1
        o = o * L // gcd(o, L)
    return o
