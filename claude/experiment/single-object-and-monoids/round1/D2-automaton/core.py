# Shared definitions for the D2-automaton checks.  Pure Python 3, uses the exact symbolic engine symb.py
# (copied from claude/experiment/search).  Points of X are (kind, tuple of atoms):
#   ('T', ())       the empty state (optional),
#   ('L', (b,))     one register filled with b,
#   ('P', (b, c))   two registers filled, b != c.
# A generator family is (nparams, rule) with rule(params, y) = image of y; params are distinct atoms.
from symb import *

BIG = 10**7

def gen_from_table(tbl, k):
    """the family {tbl with its support atoms 0..k-1 renamed to params}, as (k, rule)"""
    def rule(params, y):
        fw = {p: i for i, p in enumerate(params)}
        moved = {}
        ys = []
        for b in y[1]:
            if b in fw: ys.append(fw[b])
            else:
                if b not in moved: moved[b] = BIG + len(moved)
                ys.append(moved[b])
        img = apply(tbl, k, (y[0], tuple(ys)))
        back = {i: p for i, p in enumerate(params)}
        inv = {v: b for b, v in moved.items()}
        return (img[0], tuple(back[b] if 0 <= b < k else inv.get(b, b) for b in img[1]))
    return (k, rule)

def table_of(kinds, gens_word, params_word, k):
    """table (support within range(k)) of the composite rule_1(params_1) ... rule_n(params_n), left to right"""
    tbl = {}
    for x in patterns(kinds, k):
        y = x
        for (p, rule), prm in zip(gens_word, params_word):
            y = rule(prm, y)
        tbl[x] = y
    return tbl

def is_pair(y): return y[0] == 'P'

def dagger(tbl, k):
    """action on a generic pair (fresh atoms): 'id' or 'swap' (None if the pair leaves the generic part)"""
    y = apply(tbl, k, ('P', (BIG, BIG + 1)))
    if y == ('P', (BIG, BIG + 1)): return 'id'
    if y == ('P', (BIG + 1, BIG)): return 'swap'
    return None

def in_M0(kinds, tbl, k):
    """M_0: on ALL pairs, f is id or swap (globally); and on letters f is either the identity on every letter,
    or sends a fresh letter (hence all letters outside supp f) into a pair.  The empty state T is unconstrained."""
    acts = set()
    for x, y in tbl.items():
        if x[0] == 'P':
            if y == x: acts.add('id')
            elif y == ('P', (x[1][1], x[1][0])): acts.add('swap')
            else: return False
    if len(acts) != 1: return False
    letters = [(x, y) for x, y in tbl.items() if x[0] == 'L']
    if all(y == x for x, y in letters): return True
    return is_pair(apply(tbl, k, ('L', (BIG,))))

def quotient_table(tbl, k):
    """f/X on X/X = (X minus pairs) + {bot}: pairs collapse to ('B', ()).  Generic part of X is the pairs."""
    q = {}
    for x, y in tbl.items():
        if x[0] == 'P': continue
        q[x] = ('B', ()) if is_pair(y) else y
    q[('B', ())] = ('B', ())
    return q

def reps_sorted(reps):
    return sorted(reps.values(), key=lambda v: (v[2], v[1], repr(sorted(v[0].items()))))

def show(tbl, k, kinds_order=('T', 'L', 'P', 'B')):
    def fmt(y):
        nm = {0: 'a', 1: 'b', 2: 'c', 3: 'd'}
        f = lambda t: nm.get(t, '?') if t >= 0 else 'x%d' % (-t)
        if y[0] == 'T': return 'top'
        if y[0] == 'B': return 'bot'
        if y[0] == 'L': return f(y[1][0])
        return '(%s,%s)' % (f(y[1][0]), f(y[1][1]))
    items = sorted(tbl.items(), key=lambda xy: (kinds_order.index(xy[0][0]), xy[0][1]))
    return '; '.join('%s->%s' % (fmt(x), fmt(y)) for x, y in items if x != y) or 'identity'

# ---------------- the automata ----------------
def delta(params, y):
    """flagship: flip every full register, store a fresh letter as the second one"""
    a = params[0]
    if y[0] == 'T': return ('L', (a,))
    if y[0] == 'L':
        b = y[1][0]
        return y if b == a else ('P', (b, a))
    b, c = y[1]
    return ('P', (c, b))

def delta_sib(params, y):
    """R4 sibling: flip the full register only when one of its letters is read"""
    a = params[0]
    if y[0] == 'P':
        b, c = y[1]
        return ('P', (c, b)) if a in (b, c) else y
    return delta(params, y)

def delta_lru(params, y):
    """R4 sibling, recency order: the letter just read moves to the front of a full register"""
    a = params[0]
    if y[0] == 'P':
        b, c = y[1]
        return ('P', (a, b)) if c == a else y
    return delta(params, y)

def delta_forget(params, y):
    """leak-branch sibling: a full register forgets the letter just read if stored, and is otherwise left alone"""
    a = params[0]
    if y[0] == 'P':
        b, c = y[1]
        if a == b: return ('L', (c,))
        if a == c: return ('L', (b,))
        return y
    return delta(params, y)

def swap_s(params, y):
    """the notes' s: swap full registers, fix the rest"""
    if y[0] == 'P': return ('P', (y[1][1], y[1][0]))
    return y

def store_e(params, y):
    """e_a: store a fresh letter as the second register, fix everything else"""
    a = params[0]
    if y[0] == 'T': return ('L', (a,))
    if y[0] == 'L':
        b = y[1][0]
        return y if b == a else ('P', (b, a))
    return y

K_L = {'L': 1, 'P': 2}
K_TL = {'T': 0, 'L': 1, 'P': 2}
K_Q = {'L': 1, 'B': 0}
K_TQ = {'T': 0, 'L': 1, 'B': 0}
