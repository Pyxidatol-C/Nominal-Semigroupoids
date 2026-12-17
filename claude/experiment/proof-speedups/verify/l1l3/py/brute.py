"""Brute force: no word of length < e is a trap or leak, for L3(5) and L1(5) (e = 6); plus orbit counts per level.
Reductions (all by equivariance, Remark at Lemma 6: if w is a trap/leak witnessed by (x, A), then w^pi is, by (x^pi, A^pi)):
 - words up to Aut(A): the b-sequence up to renaming = restricted growth strings over {1..n}  (L1: tag fixed to c = (n+1..n+K)... see below)
 - x up to Aut_{B}(A), B = atoms of the word >= supp(w): the atoms of x outside B are sent, in position order, to fresh atoms 1001, 1002, ...
 - A: the conditions of Def. 5 only read A through A & supp(x) (orbit O_A(x), supp_A(x)) and A & supp(xw) (orbit O_A(xw)),
   because our generic point renames atoms outside A to brand-new atoms; supp(xw) <= supp(x) | supp(w) <= supp(x) | B.
   So A ranges over subsets of supp(x) | B containing supp(X).
"""
import itertools, sys, time
sys.path.insert(0, sys.argv[1])
from defn5 import *

def rgs(n):
    """restricted growth strings of length n (set partitions), values 1.."""
    def rec(prefix, m):
        if len(prefix) == n:
            yield tuple(prefix); return
        for v in range(1, m + 2):
            yield from rec(prefix + [v], max(m, v))
    yield from rec([], 0)

def subsets(s):
    s = sorted(s)
    for r in range(len(s) + 1):
        yield from itertools.combinations(s, r)

def l3_points(d, B):
    """canonical points: BOT, and d-tuples: partial injection positions -> B, rest fresh in position order"""
    yield BOT
    B = sorted(B)
    for k in range(0, min(d, len(B)) + 1):
        for pos in itertools.combinations(range(d), k):
            for vals in itertools.permutations(B, k):
                t = [None] * d
                for p, v in zip(pos, vals): t[p] = v
                f = 1001
                for i in range(d):
                    if t[i] is None: t[i] = f; f += 1
                yield tuple(t)

def brute_L3(d, sigma, full_A_upto):
    e = perm_order(sigma)
    found = []
    nchecks = 0
    for n in range(1, e):
        for bs in rgs(n):
            ev = l3_word_eval(sigma, bs)
            B = set(bs)
            for x in l3_points(d, B):
                pool = l3_atoms(x) | B if n <= full_A_upto else l3_atoms(x)
                for A in subsets(pool):
                    trap, leak, res, _ = check_def5('L3', ev, B, set(), x, set(A), l3_atoms)
                    nchecks += 1
                    if trap or leak:
                        found.append((n, bs, x, A, trap, leak))
    return e, found, nchecks

def brute_L3_len_e(d, sigma):
    """sanity: at length e, every word is a trap/leak for some canonical witness"""
    e = perm_order(sigma)
    ok = 0; tot = 0
    for bs in rgs(e):
        tot += 1
        ev = l3_word_eval(sigma, bs); B = set(bs)
        if any(check_def5('L3', ev, B, set(), x, set(), l3_atoms)[1] for x in l3_points(d, B) if x != BOT):
            ok += 1
    return ok, tot

def brute_L1(K, sigma):
    """all words of length n < e from O_c, c = (1..K) (objects form one orbit), b_i not in C, up to Aut_C:
    b-sequence = restricted growth string shifted to K+1..; count endomorphisms (none expected)"""
    e = perm_order(sigma)
    c = tuple(range(1, K + 1))
    endos = 0; words = 0
    for n in range(1, e):
        for bs in rgs(n):
            bs = [K + v for v in bs]
            letters = []; cc = c
            for b in bs:
                letters.append((cc, b)); cc = tag_after(sigma, cc)
            words += 1
            if cc == c: endos += 1
    # also with b allowed inside C (a variant reading of the note): still no endomorphism, since the tag alone decides it
    endos_anyb = sum(1 for n in range(1, e) if tag_after_pow(sigma, c, n) == c)
    return e, words, endos, endos_anyb

def tag_after_pow(sigma, c, n):
    for _ in range(n): c = tag_after(sigma, c)
    return c

# ---------- orbit counts per level (independent of the agent's engine) ----------
def l3_signature(sigma, d, bs, B):
    ev = l3_word_eval(sigma, bs)
    return {x: ev(x) for x in l3_points(d, B)}

def l3_orbits_per_level(d, sigma, maxlen):
    """orbit of a composite w (as a function on A^(d)+BOT) under Aut(A): canonical key =
    min over bijections supp(w)->{1..k} of the renamed table on canonical points.  supp(w) computed exactly:
    an atom b of B is in supp(w) iff w is not (b f)-equivariant for a fresh f."""
    seen = {}
    levels = []
    for n in range(0, maxlen + 1):
        new = 0
        for bs in (rgs(n) if n else [()]):
            ev = l3_word_eval(sigma, bs); B = set(bs)
            # exact support
            supp = set()
            for b in B:
                f = 999
                sw = {b: f, f: b}
                for x in l3_points(d, B | {f}):
                    xs = rename(x, 'L3', sw)
                    lhs = rename(ev(x), 'L3', sw)
                    if ev(xs) != lhs: supp.add(b); break
            S = sorted(supp)
            best = None
            for perm in itertools.permutations(range(1, len(S) + 1)):
                ren = dict(zip(S, perm))
                ev2 = lambda p: ev(rename(p, 'L3', {v: k for k, v in ren.items()}))
                # table of w^pi on canonical points over {1..k}
                tab = tuple(sorted((str(x), str(rename(ev2(x), 'L3', ren))) for x in l3_points(d, set(range(1, len(S) + 1)))))
                if best is None or tab < best: best = tab
            key = hash(best)
            if key not in seen:
                seen[key] = (n, bs); new += 1
        levels.append(new)
    return levels

def l1_orbits_per_level(K, sigma, maxlen):
    """morphisms O_c -> O_{c'}; orbit key under Aut(A): (n mod e is NOT used; we use the actual target relation)
    canonical: fix c = (1..K) (one orbit of objects; the stabiliser of c is Aut_C), then the orbit of w under Aut_C is
    given by the target tag (as a function of c) and the table on canonical points (c, z), z in supp_C(w) | fresh, up to renaming supp_C(w)."""
    c = tuple(range(1, K + 1))
    seen = set(); levels = []
    for n in range(0, maxlen + 1):
        new = 0
        for bs in (rgs(n) if n else [()]):
            bs = [K + v for v in bs]
            letters = []; cc = c
            for b in bs:
                letters.append((cc, b)); cc = tag_after(sigma, cc)
            tgt = cc
            if letters:
                ev, _, _ = l1_word_eval(sigma, letters)
            else:
                ev = lambda p: p
            Bset = sorted(set(bs))
            # exact supp outside C: b in supp iff (c, b) and (c, fresh) are treated differently
            supp = [b for b in Bset if ev((c, b))[1] != b]
            best = None
            for perm in itertools.permutations(range(K + 1, K + 1 + len(supp))):
                ren = dict(zip(supp, perm))
                pts = [(c, BOT)] + [(c, z) for z in list(perm) + [5000]]
                inv = {v: k for k, v in ren.items()}
                tab = (tgt, tuple((str(p), str(rename(ev(rename(p, 'L1', inv)), 'L1', ren))) for p in pts))
                if best is None or tab < best: best = tab
            if best not in seen:
                seen.add(best); new += 1
        levels.append(new)
    return levels

if __name__ == '__main__':
    sigma5 = [2, 1, 4, 5, 3]          # (1 2)(3 4 5), order 6 -- built here, = landauPerm(5)
    assert perm_order(sigma5) == 6
    t = time.time()
    e, found, nchecks = brute_L3(5, sigma5, full_A_upto=3)
    print(f"L3(5): e={e}; words of length 1..{e-1} up to renaming; {nchecks} (word, x, A) checks; traps/leaks found: {len(found)} {found[:3]} [{time.time()-t:.1f} s]")
    t = time.time()
    ok, tot = brute_L3_len_e(5, sigma5)
    print(f"L3(5): sanity at length e=6: {ok}/{tot} words (up to renaming) are leaks with A = {{}} [{time.time()-t:.1f} s]")
    e, words, endos, endos_anyb = brute_L1(5, sigma5)
    print(f"L1(5): e={e}; {words} words of length 1..{e-1} from O_(1..5) (up to Aut_C); endomorphisms among them: {endos}; lengths n<e with c o sigma^n = c: {endos_anyb}")
    t = time.time()
    print("L3(5) orbits per level 0..6:", l3_orbits_per_level(5, sigma5, 6), f"[{time.time()-t:.1f} s]")
    t = time.time()
    print("L1(5) orbits per level 0..6:", l1_orbits_per_level(5, sigma5, 6), f"[{time.time()-t:.1f} s]")
    # also L3(3), L3(4) (e = 3, 4)
    for d, s in [(3, [2, 3, 1]), (4, [2, 3, 4, 1])]:
        e, found, nchecks = brute_L3(d, s, full_A_upto=e if False else 99)
        print(f"L3({d}): e={e}; checks {nchecks}; traps/leaks below e: {len(found)}; orbits per level 0..{e}:", l3_orbits_per_level(d, s, e))
