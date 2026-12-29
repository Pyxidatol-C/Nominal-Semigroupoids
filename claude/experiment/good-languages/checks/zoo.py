"""The languages of ../Zoo.tex: definitions, automata, and the word families that show badness.

A definition is a function word -> bool on tuples of ints, written as literally as possible.
An automaton is (kinds, rule, start, accept): kinds as in trapsolver.py (name -> arity, or (arity, symmetries)),
rule(b, state) = the state after reading the letter b[0], a state being (kind, tuple of atoms).
"""
import itertools, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../trap-length-gap/scripts/4'))

DEAD = ('dead', ())

# ---------------------------------------------------------------- definitions
def arcs(w):
    """the 1st and 2nd occurrence of each letter, the 3rd and 4th, ...; None if some letter occurs oddly often"""
    pos = {}
    for i, a in enumerate(w): pos.setdefault(a, []).append(i)
    if any(len(p) % 2 for p in pos.values()): return None
    return [(p[i], p[i+1]) for p in pos.values() for i in range(0, len(p), 2)]
def max_open(w):
    A = arcs(w)
    return max([sum(i <= t < j for i, j in A) for t in range(len(w))], default=0)
def crossings(w): return sum(i < k < j < l for i, j in arcs(w) for k, l in arcs(w))
def nestings(w): return sum(i < k and l < j for i, j in arcs(w) for k, l in arcs(w))
def arc_language(k, test): return lambda w: arcs(w) is not None and max_open(w) <= k and test(w)

def red(w):
    """delete factors aa until there are none (any order gives the same result)"""
    w = list(w); i = 0
    while i + 1 < len(w):
        if w[i] == w[i+1]: del w[i:i+2]; i = 0
        else: i += 1
    return tuple(w)
def cancel(k): return lambda w: red(w) == () and all(len(red(w[:i])) <= k for i in range(len(w)+1))

def half(N):
    def L(w):
        if not w: return False
        bal = [sum(1 if a == w[0] else -1 for a in w[:i]) for i in range(len(w)+1)]
        return bal[-1] == 0 and all(abs(b) <= N for b in bal)
    return L

def factors(w, m): return [w[i:i+m] for i in range(len(w)-m+1)]
def meet(m): return lambda w: all(set(u) & set(v) for u, v in itertools.combinations(factors(w, m), 2))

def fewest(inP):
    def c(w):
        best = [0] + [None]*len(w)
        for j in range(1, len(w)+1):
            best[j] = min(best[i]+1 for i in range(j) if inP(w[i:j]))
        return best[-1]
    return c
def pieces(k, m):
    c = fewest(lambda u: len(set(u)) <= k)
    return lambda w: c(w) % m == 0

def klin(w):
    d = [i for i in range(len(w)-1) if w[i] == w[i+1]]
    return bool(d) and d[-1] >= 1 and d[-1]+2 < len(w) and w[-1] == w[d[-1]-1]
def all_factors(w): return [w[i:j] for i in range(len(w)) for j in range(i+1, len(w)+1)]
def lead(u, a): return sum(1 if b == a else -1 for b in u)
def modest(k): return lambda w: all(lead(u, a) <= k for u in all_factors(w) for a in set(u))
def first_k(w, k): return tuple(dict.fromkeys(w))[:k]
def ends(k): return lambda w: first_k(w, k) == first_k(w[::-1], k)
def D(w): return tuple(w[i] for i in range(1, len(w)) if w[i] == w[i-1])
def stutter(k):
    def L(w):
        for _ in range(k): w = D(w)
        return w == ()
    return L
def club(k):
    """a newcomer who finds somebody of another team leaves with one of them; empty at the end, never more than k"""
    def L(w):
        room = []
        for a in w:
            other = [b for b in room if b != a]
            if other: room.remove(other[0])
            else: room.append(a)
            if len(room) > k: return False
        return not room
    return L

# ---------------------------------------------------------------- caches (policy: content + everything it remembers)
def policy(name, k):
    """step(state, a) -> (state, fault?); a state is (labels, tuple of cached letters)"""
    def LRU(l, t, a):
        if a in t: t.remove(a); t.insert(0, a); return l, t, False
        if len(t) == k: t.pop()
        t.insert(0, a); return l, t, True
    def FIFO(l, t, a):
        if a in t: return l, t, False
        if len(t) == k: t.pop()
        t.insert(0, a); return l, t, True
    def MRU(l, t, a):                          # t: most recent first; evicts the most recent
        if a in t: t.remove(a); t.insert(0, a); return l, t, False
        if len(t) == k: t.pop(0)
        t.insert(0, a); return l, t, True
    def CLOCK(l, t, a):                        # list read from the hand, l = bits
        l = list(l)
        if a in t: l[t.index(a)] = '1'; return ''.join(l), t, False
        if len(t) == k:
            while l[0] == '1': t.append(t.pop(0)); l.pop(0); l.append('0')
            t.pop(0); l.pop(0)
        t.append(a); l.append('0'); return ''.join(l), t, True
    def SIEVE(l, t, a):                        # l = bits + hand position; oldest first
        bits, h = list(l[:-1]), int(l[-1]) if l else 0
        if a in t: bits[t.index(a)] = '1'; return ''.join(bits)+str(h), t, False
        if len(t) == k:
            while bits[h] == '1': bits[h] = '0'; h = (h+1) % k
            t.pop(h); bits.pop(h)              # the hand now points to the next newer letter, or starts again
            if h == k-1: h = 0
        t.append(a); bits.append('0'); return ''.join(bits)+str(h), t, True
    return {'LRU': LRU, 'FIFO': FIFO, 'MRU': MRU, 'CLOCK': CLOCK, 'SIEVE': SIEVE}[name]
def faults(name, k, w):
    f = policy(name, k); l, t = ('0' if name == 'SIEVE' else ''), []; tr = ''
    for a in w: l, t, miss = f(l, t, a); tr += 'M' if miss else 'H'
    return tr
def lru_faults_literally(k, w):
    """position i is a hit iff its letter occurred before, with fewer than k distinct letters strictly in between"""
    out = ''
    for i, a in enumerate(w):
        before = [j for j in range(i) if w[j] == a]
        out += 'H' if before and len(set(w[before[-1]+1:i])) < k else 'M'
    return out
def even_faults(name, k): return lambda w: faults(name, k, w).count('M') % 2 == 0

# ---------------------------------------------------------------- automata
def reach(k, start, step, accept, arity=None):
    """turn a step function on (label, tuple of distinct letters) into (kinds, rule, start, accept)"""
    kinds = {'dead': 0}; todo = [start]; seen = set()
    canon = lambda s: (s[0], tuple({a: i for i, a in enumerate(s[1])}[a] for a in s[1]))
    while todo:
        s = todo.pop()
        if canon(s) in seen or s == DEAD: continue
        seen.add(canon(s)); kinds[s[0]] = len(s[1])
        for a in list(s[1]) + [max(s[1], default=-1)+1]: todo.append(step(s, a))
    return kinds, (lambda b, s: s if s == DEAD else step(s, b[0])), start, accept

def A_queue(k, mod=None):
    def step(s, a):
        t = s[1]
        if t and a == t[0]: t = t[1:]
        elif a in t: return DEAD
        else: t = t + (a,)
        return ('q%d' % len(t), t) if len(t) <= k else DEAD
    return reach(k, ('q0', ()), step, lambda s: s[0] == 'q0')
def A_stack(k):
    def step(s, a):
        t = s[1]
        if t and a == t[-1]: t = t[:-1]
        elif a in t: return DEAD
        else: t = t + (a,)
        return ('s%d' % len(t), t) if len(t) <= k else DEAD
    return reach(k, ('s0', ()), step, lambda s: s[0] == 's0')
def A_count(k, what, m):
    """open letters in the order of opening, and the number of crossings or nestings mod m"""
    def step(s, a):
        r, t = int(s[0].split('_')[1]), s[1]
        if a in t:
            i = t.index(a); r += (len(t)-1-i) if what == 'cross' else i; t = t[:i] + t[i+1:]
        else: t = t + (a,)
        return ('n%d_%d' % (len(t), r % m), t) if len(t) <= k else DEAD
    return reach(k, ('n0_0', ()), step, lambda s: s[0] == 'n0_0')
def A_evencross(k):
    """the same for crossings mod 2, but (a, b, ...) with sign - is stored as (b, a, ...) with sign +"""
    def norm(r, t):
        if len(t) < 2: return ('e%d%s' % (len(t), '+-'[r]), t)
        t = list(t)
        if r: t[0], t[1] = t[1], t[0]
        i = 1
        srt = sorted(t); perm = [srt.index(x) for x in t]    # keep only the parity of the order
        odd = sum(perm[i] > perm[j] for i in range(len(t)) for j in range(i+1, len(t))) % 2
        if odd: srt[0], srt[1] = srt[1], srt[0]
        return ('e%d' % len(t), tuple(srt))
    kinds = {'dead': 0, 'e0+': 0, 'e0-': 0, 'e1+': 1, 'e1-': 1}
    for j in range(2, k+1): kinds['e%d' % j] = 2 if j == 2 else (j, [tuple([1, 2, 0] + list(range(3, j)))] + ([tuple([0, 2, 3, 1])] if j == 4 else []))
    def rule(b, s):
        if s == DEAD: return s
        a, t = b[0], s[1]; r = 1 if s[0].endswith('-') else 0
        if a in t: i = t.index(a); r = (r + len(t)-1-i) % 2; t = t[:i] + t[i+1:]
        else: t = t + (a,)
        return norm(r, t) if len(t) <= k else DEAD
    return kinds, rule, ('e0+', ()), lambda s: s[0] == 'e0+'
def A_cancel(k):
    """stacks may repeat letters: the kind records which entries are equal"""
    def enc(s):
        names = tuple(dict.fromkeys(s))
        return ('c' + ''.join(str(names.index(x)) for x in s), names)
    def step(s, a):
        st = [s[1][int(i)] for i in s[0][1:]]
        if st and st[-1] == a: st.pop()
        else: st.append(a)
        return enc(st) if len(st) <= k else DEAD
    return reach(k, ('c', ()), step, lambda s: s[0] == 'c')
def A_policy(name, k, m=2):
    f = policy(name, k)
    def step(s, a):
        l, r = s[0][1:].split('_'); l, t, miss = f(l, list(s[1]), a)
        return ('P%s_%d' % (l, (int(r)+miss) % m) if name in ('CLOCK', 'SIEVE') else 'P%s_%d' % (len(t)*'x', (int(r)+miss) % m), tuple(t))
    if name in ('LRU', 'FIFO', 'MRU'):
        def step(s, a, f=f):
            r = int(s[0].split('_')[1]); _, t, miss = f('', list(s[1]), a)
            return ('P%d_%d' % (len(t), (r+miss) % m), tuple(t))
        return reach(k, ('P0_0', ()), step, lambda s: s[0].endswith('_0'))
    return reach(k, ('P%s_0' % ('0' if name == 'SIEVE' else ''), ()), step, lambda s: s[0].endswith('_0'))
def A_half(N):
    def step(s, a):
        if s[0] == 'start': return ('h1', (a,))
        d = int(s[0][1:]) + (1 if a == s[1][0] else -1)
        return ('h%d' % d, s[1]) if abs(d) <= N else DEAD
    return reach(1, ('start', ()), step, lambda s: s[0] == 'h0')
def A_meet2():
    """states of the figure: walk on a graph all of whose edges meet; the first atom is where we stand"""
    def step(s, a):
        K, t = s
        if K == 'start': return ('dot', (a,))
        if K == 'dot': return ('starC', (a,)) if a == t[0] else ('edge', (a, t[0]))
        if K == 'edge':                                   # at y, edge xy
            y, x = t
            return ('edge', (x, y)) if a == x else ('starC', (y,)) if a == y else ('pathE', (a, y, x))
        if K == 'pathE':                                  # at z, path z - y - x
            z, y, x = t
            return ('pathM', (y, z, x)) if a == y else ('tri', (x, y, z)) if a == x else DEAD
        if K == 'pathM':                                  # at y, path z - y - x
            y, z, x = t
            return ('pathE', (z, y, x)) if a == z else ('pathE', (x, y, z)) if a == x else ('starC', (y,)) if a == y else ('starL', (y,))
        if K == 'starC': return s if a == t[0] else ('starL', t)
        if K == 'starL': return ('starC', t) if a == t[0] else DEAD
        if K == 'tri': return ('tri', (a,) + tuple(x for x in t if x != a)) if a in t[1:] else DEAD
    k, r, s0, _ = reach(3, ('start', ()), step, None)
    k['pathM'] = (3, [(0, 2, 1)]); k['tri'] = (3, [(0, 2, 1)])
    return k, r, s0, lambda s: s != DEAD
def A_pieces(k, m):
    def step(s, a):
        if s[0] == 'start': return ('p1_%d' % (1 % m), (a,))
        r, t = int(s[0].split('_')[1]), s[1]
        if a in t: return s
        return ('p%d_%d' % (len(t)+1, r), t + (a,)) if len(t) < k else ('p1_%d' % ((r+1) % m), (a,))
    kinds, rule, s0, _ = reach(k, ('start', ()), step, None)
    for x in kinds:
        if kinds[x] == 2: kinds[x] = (2, [(1, 0)])
        elif kinds[x] == 3: kinds[x] = (3, [(1, 0, 2), (1, 2, 0)])
    return kinds, rule, s0, lambda s: s[0] == 'start' or s[0].endswith('_0')
def pattern_states(step, start, accept):
    """for states that hold possibly equal letters: state = (tag, tuple of letters or None)"""
    def enc(s):
        names = tuple(dict.fromkeys(x for x in s[1] if x is not None))
        return (s[0] + '.' + ''.join('-' if x is None else str(names.index(x)) for x in s[1]), names)
    def dec(s):
        tag, p = s[0].split('.')
        return (tag, tuple(None if c == '-' else s[1][int(c)] for c in p))
    def st(s, a):
        r = step(dec(s), a); return DEAD if r == DEAD else enc(r)
    return reach(9, enc(start), st, lambda s: s != DEAD and accept(dec(s)))
def A_klin():
    """(letter before the last double, previous letter, last letter); tag 1 iff something follows the last double"""
    def step(s, a):
        tag, (e, p, l) = s
        if l is not None and a == l: return ('0', (p, l, a))
        return ('1' if tag != 'n' else 'n', (e, l, a))
    return pattern_states(step, ('n', (None, None, None)), lambda s: s[0] == '1' and s[1][0] is not None and s[1][0] == s[1][2])
def A_modest(k):
    """the positive levels max(lead over a suffix), as a string sorted by letter order of insertion"""
    def step(s, a):
        lev = dict(zip(s[1], map(int, s[0][1:])))
        new = {b: v-1 for b, v in lev.items() if b != a and v > 1}; new[a] = lev.get(a, 0)+1
        if new[a] > k: return DEAD
        t = tuple(sorted(new, key=lambda b: (-new[b], s[1].index(b) if b in s[1] else 99)))
        return ('m' + ''.join(str(new[b]) for b in t), t)
    return reach(k, ('m', ()), step, lambda s: s != DEAD)
def A_ends(k):
    def step(s, a):
        F, B = s[1][:k], s[1][k:]
        f = [x for x in F if x is not None]; b = [x for x in B if x is not None]
        if a not in f and len(f) < k: f.append(a)
        b = ([a] + [x for x in b if x != a])[:k]
        pad = lambda l: tuple(l) + (None,)*(k-len(l))
        return ('E', pad(f) + pad(b))
    return pattern_states(step, ('E', (None,)*(2*k)), lambda s: s[1][:k] == s[1][k:])
def A_firstlast():
    """the automaton in the margin of section 1"""
    def step(s, a):
        if s[0] == 'start': return ('yes', (a,))
        return ('yes' if a == s[1][0] else 'no', s[1])
    return reach(1, ('start', ()), step, lambda s: s[0] == 'yes')
def A_stutter(k):
    def step(s, a):
        r = list(s[1])
        for i in range(k):
            same = r[i] == a; r[i] = a
            if not same: return ('S', tuple(r))
        return DEAD
    return pattern_states(step, ('S', (None,)*k), lambda s: True)
def A_club(k):
    def step(s, a):
        if s[0] == 'c0': return ('c1', (a,))
        d = int(s[0][1:]) + (1 if a == s[1][0] else -1)
        return DEAD if d > k else ('c0', ()) if d == 0 else ('c%d' % d, s[1])
    return reach(1, ('c0', ()), step, lambda s: s[0] == 'c0')

GOOD = {
 'First = last': (lambda w: bool(w) and w[0] == w[-1], A_firstlast()),
 'NoNest 2': (arc_language(2, lambda w: nestings(w) == 0), A_queue(2)),
 'NoNest 3': (arc_language(3, lambda w: nestings(w) == 0), A_queue(3)),
 'EvenCross 2': (arc_language(2, lambda w: crossings(w) % 2 == 0), A_evencross(2)),
 'EvenCross 3': (arc_language(3, lambda w: crossings(w) % 2 == 0), A_evencross(3)),
 'Cancel 1': (cancel(1), A_cancel(1)), 'Cancel 2': (cancel(2), A_cancel(2)), 'Cancel 3': (cancel(3), A_cancel(3)),
 'LRU 2': (even_faults('LRU', 2), A_policy('LRU', 2)), 'LRU 3': (even_faults('LRU', 3), A_policy('LRU', 3)),
 'FIFO 2': (even_faults('FIFO', 2), A_policy('FIFO', 2)), 'FIFO 3': (even_faults('FIFO', 3), A_policy('FIFO', 3)),
 'CLOCK 2': (even_faults('CLOCK', 2), A_policy('CLOCK', 2)),
 'Half 1': (half(1), A_half(1)), 'Half 2': (half(2), A_half(2)), 'Half 3': (half(3), A_half(3)),
 'Meet 2': (meet(2), A_meet2()),
 'Pieces 1': (pieces(1, 2), A_pieces(1, 2)), 'Pieces 2': (pieces(2, 2), A_pieces(2, 2)), 'Pieces 3': (pieces(3, 2), A_pieces(3, 2)),
 'Klin': (klin, A_klin()),
 'Modest 2': (modest(2), A_modest(2)), 'Modest 3': (modest(3), A_modest(3)),
 'Ends 1': (ends(1), A_ends(1)), 'Ends 2': (ends(2), A_ends(2)),
 'Stutter 1': (stutter(1), A_stutter(1)), 'Stutter 2': (stutter(2), A_stutter(2)), 'Stutter 3': (stutter(3), A_stutter(3)),
 'Club 1': (club(1), A_club(1)), 'Club 2': (club(2), A_club(2)), 'Club 3': (club(3), A_club(3)),
}

# ---------------------------------------------------------------- bad languages: p w(b_1..b_n) q, and what replaces b_i
dd = lambda bs: tuple(x for b in bs for x in (b, b))
P, A0, C, E0 = 100, 101, 102, 103
def firstcount(w): return bool(w) and w.count(w[0]) % 2 == 0
def back(w):       # a b1b1 ... bnbn a with all bi != a
    return len(w) >= 2 and len(w) % 2 == 0 and w[0] == w[-1] and all(w[i] == w[i+1] != w[0] for i in range(1, len(w)-1, 2))
def newset(w):     # the number of positions whose letter is not among the first two distinct letters is even
    f = first_k(w, 2); return sum(a not in f for a in w) % 2 == 0
def twice(w): return len(w) >= 3 and w[0] == w[-1] and w[0] in w[1:-1]
def modest1(k): return lambda w: all(lead(u, w[0]) <= k for u in all_factors(w))
def firstlast(w):  # of the first two distinct letters, the first is the last to leave
    f = first_k(w, 2); return len(f) == 2 and max(i for i, a in enumerate(w) if a == f[0]) > max(i for i, a in enumerate(w) if a == f[1])
def stutter1(w): return bool(w) and w[0] not in w[1:]
def klin_some(w):  # w = v abb u, where u is nonempty and ends with a
    return any(w[i+1] == w[i+2] and w[-1] == w[i] for i in range(len(w)-3))
BAD = {   # name: (definition, p, b's -> w, q, the replacement c)
 'first = last, and elsewhere': (twice, (C,), lambda b: b, (C,), C),
 'EvenNest 2': (arc_language(2, lambda w: nestings(w) % 2 == 0), (P,), dd, (P,), P),
 'EvenNest 3': (arc_language(3, lambda w: nestings(w) % 2 == 0), (P,), dd, (P,), P),
 'NoCross 3': (arc_language(3, lambda w: crossings(w) == 0), (P, A0), dd, (A0, P), P),
 'Cross mod 3, 3': (arc_language(3, lambda w: crossings(w) % 3 == 0), (P, A0), dd, (A0, P), P),
 'a (bb)* a, b != a': (back, (P,), dd, (P,), P),
 'MRU 2, even faults': (even_faults('MRU', 2), (C, A0), lambda b: tuple(x for y in b for x in (y, y+50, A0)), (C,), C),
 'MRU 3, even faults': (even_faults('MRU', 3), (C, E0, A0), lambda b: tuple(x for y in b for x in (y, y+50, A0)), (C,), C),
 'first letter evenly often': (firstcount, (C,), lambda b: b, (), C),
 'letters outside the first two, evenly often': (newset, (A0, C), lambda b: b, (), C),
 'all letters distinct': (lambda w: len(set(w)) == len(w), (C,), lambda b: b, (), C),
 'Modest 2 for the first letter': (modest1(2), (C,), lambda b: tuple(x for y in b for x in (y,)*3), (), C),
 'first in is last out': (firstlast, (A0, C), lambda b: b, (), A0),
 'Klin, for some double letter': (klin_some, (C,), lambda b: tuple(x for y in b for x in (y, A0, A0)), (C,), C),
 'no letter equals the first': (stutter1, (C,), lambda b: b, (), C),
}
