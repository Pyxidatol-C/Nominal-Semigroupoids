#!/usr/bin/env python3
"""Checks for the short Zoo.tex; needs only Python 3, takes a few seconds.

  python3 short.py copies   the single-use automata, with exactly as many copies as the text says, against the
                            literal definitions, on all words of length <= 8 up to renaming (<= 7 for k = 3)
  python3 short.py swaps    p.w.q against p.w'.q, where one b_i is replaced by c, for n <= 5 and all i,
                            each word against the literal definition of the twin
  python3 short.py words    the words after `yes' and `no' in ../Zoo.tex, against the literal definitions
"""
import os, re, sys
from itertools import combinations, permutations

def words(n):
    """All words of length <= n over 0, 1, 2, ... up to renaming."""
    layer = [()]
    for i in range(n + 1):
        yield from layer
        layer = [w + (a,) for w in layer for a in range(len(set(w)) + 1)]

# ---- registers that become empty when they are compared ----
class Reg:
    """Copies of one letter. eq(a) uses up one copy; we may not look at the letter in any other way."""
    def __init__(self, letter, copies): self._l, self.n = letter, copies
    def eq(self, a):
        assert self.n > 0, 'no copy left'
        self.n -= 1
        return self._l == a

def tunnel(w, k):
    q = []                                  # the front first
    for a in w:
        if q and q[0].eq(a): q.pop(0); continue
        if len(q) == k: return False
        if any([r.eq(a) for r in q[1:]]): return False
        q.append(Reg(a, k))
    return not q
def tunnel_def(w, k):
    q = []
    for a in w:
        if a in q:
            if q.index(a): return False
            q.pop(0)
        else: q.append(a)
        if len(q) > k: return False
    return not q

def lru(w, k):
    c, miss = [], 0                         # the most recent page first
    for a in w:
        for i, r in enumerate(c):
            if r.eq(a): c.pop(i); break
        else:
            miss += 1
            if len(c) == k: c.pop()
        c.insert(0, Reg(a, k))
        assert all(r.n >= k - i for i, r in enumerate(c))
    return miss % 2 == 0
def lru_def(w, k):                          # a hit: requested before, with fewer than k distinct pages in between
    miss = 0
    for i, a in enumerate(w):
        before = [j for j in range(i) if w[j] == a]
        if not before or len(set(w[before[-1] + 1:i])) >= k: miss += 1
    return miss % 2 == 0

def club(w, k):
    r, wait = None, 0
    for a in w:
        if wait == 0: r, wait = Reg(a, k), 1
        elif r.eq(a): r, wait = Reg(a, k), wait + 1
        else: wait -= 1
        if wait > k: return False
    return wait == 0
def club_def(w, k):
    waiting = []
    for a in w:
        other = [b for b in waiting if b != a]
        if other: waiting.remove(other[0])
        else: waiting.append(a)
        if len(waiting) > k: return False
    return not waiting

def half(w, k):
    if not w: return False
    r, d = Reg(w[0], 2 * k + 1), 1
    for a in w[1:]:
        if r.eq(a): r, d = Reg(a, 2 * k + 1), d + 1
        else: d -= 1
        if abs(d) > k: return False
    return d == 0
def half_def(w, k):
    d = [2 * w[:i].count(w[0]) - i for i in range(1, len(w) + 1)]
    return bool(w) and d[-1] == 0 and all(abs(x) <= k for x in d)

def pieces(w, k):                           # k is not used
    last = other = None; odd = False
    for a in w:
        if last is None: last, odd = Reg(a, 2), True
        elif last.eq(a): last = Reg(a, 2)
        elif other is None or other.eq(a): last, other = Reg(a, 2), last
        else: last, other, odd = Reg(a, 2), None, not odd
        assert other is None or other.n >= 1
    return not odd
def pieces_def(w, k):
    best = [0] + [99] * len(w)
    for j in range(1, len(w) + 1):
        best[j] = min(best[i] + 1 for i in range(j) if len(set(w[i:j])) <= 2)
    return best[-1] % 2 == 0

def lead(w, k):
    rs = []                                 # pairs (register, lead)
    for a in w:
        new, found = [], 0
        for r, l in rs:
            if r.eq(a): found = l
            elif l > 1: new.append((r, l - 1))
        if found + 1 > k: return False
        rs = [(Reg(a, k), found + 1)] + new
        assert 2 ** (len(rs) - 1) <= k
    return True
def lead_def(w, k):
    return all(2 * w[i:j].count(a) - (j - i) <= k
               for i in range(len(w)) for j in range(i + 1, len(w) + 1) for a in set(w[i:j]))

def copies():
    for name, f, g in [('tunnel', tunnel, tunnel_def), ('LRU', lru, lru_def), ('majority', club, club_def),
                       ('half', half, half_def), ('pieces', pieces, pieces_def), ('no one dominates', lead, lead_def)]:
        for k in (1, 2, 3):
            tot = acc = 0
            for w in words(8 if k < 3 else 7):
                x, y = f(w, k), g(w, k)
                assert x == y, (name, k, w)
                tot += 1; acc += x
            print(f'{name:17} k={k}  {tot} words, {acc} accepted: ok')

# ---- the twins, literally ----
def parity_first(w): return w.count(w[0]) % 2 == 0
def again(w): return w[0] in w[1:]
def myhat(w):
    hand, hook = '*', {}
    for a in w: hand, hook[a] = hook.get(a, a), hand
    return hand == '*'
def arcs(w):
    pos = {}
    for i, a in enumerate(w): pos.setdefault(a, []).append(i)
    if any(len(p) % 2 for p in pos.values()): return None
    return [(p[i], p[i + 1]) for p in pos.values() for i in range(0, len(p), 2)]
def openmax(A, n): return max((sum(i <= l < j for i, j in A) for l in range(n)), default=0)
def cul(w, k=3):
    A = arcs(w)
    return A is not None and openmax(A, len(w)) <= k and not any(i < x < j < y for i, j in A for x, y in A)
def nest(w, k=2):
    A = arcs(w)
    return A is not None and openmax(A, len(w)) <= k and sum(i < x and y < j for i, j in A for x, y in A) % 2 == 0
def strangers(w): return len(w) % 2 == 0 and w[0] == w[-1] and all(
    w[i] == w[i + 1] != w[0] for i in range(1, len(w) - 1, 2))
def mru(w, k=2):
    c, miss = [], 0
    for a in w:
        if a in c: c.remove(a)
        else:
            miss += 1
            if len(c) == k: c.pop(0)
        c.insert(0, a)
    return miss % 2 == 0
def rest(w):
    first = list(dict.fromkeys(w))[:2]
    return sum(a not in first for a in w) % 2 == 0
def distinct(w): return len(set(w)) == len(w)
def leadfirst(w, k): return all(2 * w[i:j].count(w[0]) - (j - i) <= k for i in range(len(w)) for j in range(i + 1, len(w) + 1))
def somedouble(w): return any(w[i + 1] == w[i + 2] and w[i] == w[-1] for i in range(len(w) - 3))
def notagain(w): return w[0] not in w[1:]
def shadow(w):                              # tokens ('l', a), ('v', a), '(' and ')'; no parsing of the applications
    st = []
    for t in w:
        if t == '(': st.append(t)
        elif t == ')':
            while st.pop() != '(': pass
        elif t[0] == 'l':
            if t[1] in st: return False
            st.append(t[1])
        elif t[1] not in st: return False
    return '(' not in st

def surface(w, k):
    """Glue triangles; None if not closed or more than k free sides, else (number of components, orientable)."""
    free, glue = {}, []
    for t, tri in enumerate(w):
        for s in combinations(sorted(tri), 2):
            if s in free: glue.append((free.pop(s), t, s))
            else: free[s] = t
        if len(free) > k: return None
    if free: return None
    def sgn(t, s):                          # does the order of the sorted corners run through s forwards?
        a = sorted(w[t]); return 1 if s != (a[0], a[2]) else -1
    adj = {t: [] for t in range(len(w))}
    for t, u, s in glue:
        e = -sgn(t, s) * sgn(u, s)
        adj[t].append((u, e)); adj[u].append((t, e))
    col, comp, ok = {}, 0, True
    for t in adj:
        if t in col: continue
        comp += 1; col[t] = 1; todo = [t]
        while todo:
            x = todo.pop()
            for y, e in adj[x]:
                if y not in col: col[y] = col[x] * e; todo.append(y)
                elif col[y] != col[x] * e: ok = False
    return comp, ok

def network(w, k):
    G = []
    def conn(V, E):
        if not V: return True
        seen, todo = {next(iter(V))}, [next(iter(V))]
        while todo:
            x = todo.pop()
            for e in E:
                if x in e:
                    y = e[0] if e[1] == x else e[1]
                    if y in V and y not in seen: seen.add(y); todo.append(y)
        return seen == V
    for t in w:
        if t == '!':
            V = {a for e in G for a in e}
            if not conn(V, G): return False
            if not all(conn(V - {r}, [e for e in G if r not in e]) for r in V): return False
        else:
            e = tuple(sorted(t[1:], key=str))
            if t[0] == '+': G.append(e)
            elif e in G: G.remove(e)
            else: return False
            if len(G) > k: return False
    return True

def euclid(w, k):
    x = {}
    for s, a in w:
        x[a] = x.get(a, 0) + s
        if sum(v * v for v in x.values()) > k * k: return False
    return not any(x.values())

def taxis(w, k, first=True):
    at, start, n = {}, {}, 0
    for a, b in w:
        if at.get(a): t = at[a].pop(0 if first else -1)
        else:
            n += 1; t = n; start[t] = a
            if n > k: return False
        at.setdefault(b, []).append(t)
    return all(at.get(p) is not None and t in at[p] for t, p in start.items())

def meetfree(w): return not any(set(x) & set(y) for x, y in combinations(w, 2))

def swaps():
    def flat(*xs): return tuple(a for x in xs for a in x)
    def dgh(b): return [(b, 'd', 'f'), (b, 'd', 'g'), (b, 'g', 'f'), ('d', 'g', 'f')]
    pq = [('c', 'd', 'h'), ('d', 'g', 'h')]
    tw = {                                  # name: (twin, p, block of b_i, q)
      'first letter again': (again, 'c', lambda b, i: [b], ''),
      'my hat': (myhat, 'c', lambda b, i: [b], 'c'),
      'even nestings k=2': (nest, 'c', lambda b, i: [b, b], 'c'),
      'cul-de-sac k=3': (cul, 'ca', lambda b, i: [b, b], 'ac'),
      'MRU k=2': (mru, 'ca', lambda b, i: [b, f'd{i}', 'a'], 'c'),
      'dominates, first letter k=1': (lambda w: leadfirst(w, 1), 'c', lambda b, i: [b] * 2, ''),
      'dominates, first letter k=3': (lambda w: leadfirst(w, 3), 'c', lambda b, i: [b] * 4, ''),
      'first letter evenly often': (parity_first, 'c', lambda b, i: [b], ''),
      'not among the first two': (rest, 'ac', lambda b, i: [b], ''),
      'aa = 1, no b_i equals a': (strangers, 'c', lambda b, i: [b, b], 'c'),
      'no letter twice': (distinct, 'c', lambda b, i: [b], ''),
      'some double letter': (somedouble, 'c', lambda b, i: [b, 'd', 'd'], 'c'),
      'first letter not again': (notagain, 'c', lambda b, i: [b], ''),
      'no shadowing': (shadow, [('l', 'c')], lambda b, i: ['(', ('l', b), ('v', b), ')'], [('v', 'c')]),
      'orientable k=7': (lambda w: surface(w, 7) is not None and surface(w, 7)[1], pq, lambda b, i: dgh(b), pq),
      'connected k=4': (lambda w: surface(w, 4) is not None and surface(w, 4)[0] == 1, ['abc'],
                        lambda b, i: [('a', 'b', b)] * 2, ['abc']),
      'any router k=4': (lambda w: network(w, 4), [('+', 'c', 'd'), ('+', 'c', 'e')],
                         lambda b, i: [('+', b, 'd'), ('+', b, 'e'), '!', ('-', b, 'd'), ('-', b, 'e')], []),
      'taxis, first k=2': (lambda w: taxis(w, 2), [("a'", 'a'), ("c'", 'c')], lambda b, i: [('a', b), (b, 'a')],
                           [('a', "a'"), ('c', "c'")]),
      'no two letters meet': (meetfree, [('c', "c'")], lambda b, i: [(b, f"b{i}'")], []),
    }
    for k in (2, 3):
        go = ['c'] + [f'c{j}' for j in range(2, k * k)]
        tw[f'Euclid k={k}'] = (lambda w, k=k: euclid(w, k), [(1, a) for a in go], lambda b, i: [(1, b), (-1, b)],
                               [(-1, a) for a in go])
    for name, (L, p, block, q) in tw.items():
        for n in range(1, 6):
            bs = [f'b{i}' for i in range(1, n + 1)]
            word = lambda xs: flat(p, *[block(b, i) for i, b in enumerate(xs, 1)], q)
            v = L(word(bs))
            for i in range(n):
                assert L(word(bs[:i] + ['c'] + bs[i + 1:])) != v, (name, n, i)
        print(f'{name:28} {"in, then out" if v else "out, then in"}: ok')
    # the good ones do not mind
    w = lambda b: [("a'", 'a'), ("c'", 'c'), ('a', b), (b, 'a'), ('a', "a'"), ('c', "c'")]
    assert taxis(w('b'), 2, False) and taxis(w('c'), 2, False)
    print('taxis, last k=2: stays in: ok')

# ---- the words listed in Zoo.tex ----
def prefixes(w): return [w[:i] for i in range(len(w) + 1)]
def hats(w, k):
    hand, hook = '*', {}
    for a in w:
        hand, hook[a] = hook.get(a, a), hand
        if sum(h != b for b, h in hook.items()) > k: return False
    return hand == '*'
def crossings(w, k):
    A = arcs(w)
    return A is not None and openmax(A, len(w)) <= k and sum(i < x < j < y for i, j in A for x, y in A) % 2 == 0
def cancelled(w):
    w = list(w)
    while True:
        i = next((i for i in range(len(w) - 1) if w[i] == w[i + 1]), None)
        if i is None: return w
        del w[i:i + 2]
def doubles(w, last):                       # some (the last) double letter, with w[-1] before it, and something after it
    D = [i for i in range(len(w) - 1) if w[i] == w[i + 1]]
    return any(0 < i and i + 2 < len(w) and w[i - 1] == w[-1] for i in (D[-1:] if last else D))
def D(w): return [w[i] for i in range(1, len(w)) if w[i] == w[i - 1]]
def term(w, k, again=True):                 # term = \a. term, or a nonempty row of variables and (term); at most k open
    pos = 0
    def go(scope, opened):
        nonlocal pos
        if opened > k: return False
        if pos < len(w) and w[pos][0] == 'l':
            a = w[pos][1]; pos += 1
            return (again or a not in scope) and go(scope + [a], opened + 1)
        n = 0
        while pos < len(w) and w[pos] != ')':
            t = w[pos]; pos += 1
            if t == '(':
                if not go(scope, opened + 1) or pos == len(w): return False
                pos += 1
            elif t[0] != 'v' or t[1] not in scope: return False
            n += 1
        return n > 0
    return go([], 0) and pos == len(w)
def cable(w, k):                            # every cable in a circle, and connected
    E = []
    def conn(V, E):
        seen = set(list(V)[:1])
        while True:
            new = {b for a, b in E if a in seen} | {a for a, b in E if b in seen}
            if new <= seen: return seen == V
            seen |= new
    for t in w:
        if t == '!':
            V = {a for e in E for a in e}
            if not all(conn(V, F) for F in [E] + [E[:i] + E[i + 1:] for i in range(len(E))]): return False
        elif t[0] == '+': E = E + [tuple(sorted(t[1:]))]
        elif tuple(sorted(t[1:])) in E: E.remove(tuple(sorted(t[1:])))
        else: return False
        if len(E) > k: return False
    return True
def manhattan(w, k):
    n = [{a: sum(s for s, b in p if b == a) for _, a in p} for p in prefixes(w)]
    return not any(n[-1].values()) and all(sum(map(abs, m.values())) <= k for m in n)
def cover(w, k):
    V = {a for e in w for a in e}
    return any(all(set(C) & set(e) for e in w) for C in combinations(sorted(V), min(k, len(V))))

ANY = 99
LANGUAGES = {                               # heading: (good, twin), each with the word and k (m for `Meeting')
  'Both ends': (lambda w, k: w[0] == w[-1], lambda w, k: again(w)),
  'Hats': (hats, lambda w, k: hats(w, ANY)),
  'Even crossings': (crossings, nest),
  'Tunnel': (tunnel_def, cul),
  'Cache': (lru_def, mru),
  'No one dominates': (lead_def, leadfirst),
  'Majority': (club_def, lambda w, k: parity_first(w)),
  'Fewest pieces': (lambda w, k: pieces_def(w, 2), lambda w, k: rest(w)),
  'Cancellation': (lambda w, k: not cancelled(w) and all(len(cancelled(p)) <= k for p in prefixes(w)), lambda w, k: strangers(w)),
  'Meeting': (lambda w, m: all(set(w[i:i + m]) & set(w[j:j + m]) for i in range(len(w) - m + 1) for j in range(i)), lambda w, k: distinct(w)),
  "Klin's example": (lambda w, k: doubles(w, True), lambda w, k: doubles(w, False)),
  'Stutters': (lambda w, k: not w if k == 0 else LANGUAGES['Stutters'][0](D(w), k - 1), lambda w, k: notagain(w)),
  'Lambda terms': (term, lambda w, k: term(w, k, False)),
  'Surfaces': (lambda w, k: surface(w, k) is not None, lambda w, k: surface(w, k) is not None and surface(w, k)[1]),
  'Networks': (cable, network),
  'Grid': (manhattan, euclid),
  'Taxis': (lambda w, k: taxis(w, k, False), lambda w, k: taxis(w, k, True)),
  'Covers': (cover, lambda w, k: meetfree(w)),
}
def letters(name, t):
    """A word as it stands in Zoo.tex, as a list of letters."""
    t = re.sub(r'\\[;,]', ' ', t).replace('{', '').replace('}', '')
    if name == 'Lambda terms':
        return [('l', x[1]) if x[0] else ('v', x[2]) if x[2] else x[3] for x in re.findall(r'(\\lambda ([a-z])\.)|([a-z])|([()])', t)]
    if name in ('Surfaces', 'Covers'): return [tuple(x) for x in t.split()]
    if name == 'Networks': return ['!' if x == '!' else tuple(x) for x in t.split()]
    if name == 'Grid': return [(1 if x[0] == '+' else -1, x[1]) for x in t.split()]
    if name == 'Taxis': return re.findall(r'\((\w),(\w)\)', t)
    assert re.fullmatch('[a-z]+', t), t
    return list(t)
def words_in_tex():
    tex = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'Zoo.tex')).read()
    tex = re.sub(r'\\why\{(?:[^{}]|\{[^{}]*\})*\}', '', tex[tex.index(r'\begin{document}'):])
    group = r'\{((?:[^{}]|\{[^{}]*\})*)\}'
    n, seen = 0, []
    for entry in tex.split(r'\begin{lang}[')[1:]:
        name, body = entry.split(']', 1)
        good, bad = body.split('\\Bad\n')
        for part, L in zip((good, bad), LANGUAGES[name]):
            found = re.findall(r'\\[Ww]ords(?:\[([^]]*)\])?' + group + r'\s*' + group, part)
            assert len(found) == 1, (name, found)
            k, *lists = found[0]
            k = int(k.split('=')[-1]) if k else ANY
            for want, l in zip((True, False), lists):
                ws = re.findall(r'\$([^$]*)\$', l)
                assert ws, (name, l)
                for t in ws:
                    n += 1
                    assert bool(L(letters(name, t), k)) == want, (name, t, k, want)
        seen.append(name)
    assert seen == list(LANGUAGES), seen
    print(f'{n} words in Zoo.tex, for {len(seen)} languages and their twins: ok')

if __name__ == '__main__':
    modes = {'copies': copies, 'swaps': swaps, 'words': words_in_tex}
    for m in sys.argv[1:] or list(modes): modes[m]()
