"""python3 run.py defs|solve|bad|caches|count [names]    (each part takes well under a minute)"""
import math, sys, time
from zoo import *
from trapsolver import shortest_trap, check_rule, Q as Kinds
def words(n):
    """all words of length <= n up to renaming (restricted growth strings)"""
    lv = [()]
    for _ in range(n+1):
        yield from lv
        lv = [w+(a,) for w in lv for a in range(max(w, default=-1)+2)]
mode, names = sys.argv[1], sys.argv[2:] or None
if mode == 'defs':
    W = list(words(8))
    for name in names or GOOD:
        L, (kinds, rule, s0, acc) = GOOD[name]; bad = None; yes = 0
        for w in W:
            s = s0
            for a in w: s = rule((a,), s)
            yes += L(w)
            if bool(acc(s)) != bool(L(w)): bad = w; break
        print(f'{name:14s}', 'MISMATCH at %s' % (bad,) if bad is not None else f'automaton = definition on all {len(W)} words of length <= 8 ({yes} in the language)', flush=True)
if mode == 'solve':
    for name in names or GOOD:
        _, (kinds, rule, s0, acc) = GOOD[name]; t = time.time()
        check_rule(kinds, 1, rule)
        r = shortest_trap(kinds, [(1, rule)], leaks=True, max_states=700000)
        print(f'{name:14s}', 'orbit-finite' if r.length == math.inf else f'undecided (nothing shorter than {r.lower})' if r.length is None else f'NOT orbit-finite: {r.word} at {r.x}', f'[{time.time()-t:.1f}s]', flush=True)
if mode == 'bad':
    for name, d in BAD.items():
        L, p, w, q, c = d; ok = True
        for n in range(1, 6):
            b = tuple(range(n)); x = L(p + w(b) + q)
            for i in b:
                sw = tuple(c if a == i else a for a in w(b))
                assert c not in w(b)
                if bool(L(p + sw + q)) == bool(x): ok = False
        print(f'{name:45s}', 'replacing any b_i flips membership (n <= 5)' if ok else 'FAILS')
if mode == 'caches':
    W = list(words(8))
    for k in (1, 2, 3):
        assert all(faults('LRU', k, w) == lru_faults_literally(k, w) for w in W)
        assert all(faults('LRU', k, w).count('M') == faults('LRU', k, w[::-1]).count('M') for w in W)
    print('LRU: hit iff fewer than k distinct letters since the last occurrence; as many faults on w as on its reverse')
    w = (0, 1, 0, 2, 1); print('FIFO 2 on', w, 'and its reverse:', faults('FIFO', 2, w), faults('FIFO', 2, w[::-1]))
    # careless loops: x v = x, v names a stranger but misses some cached e.  All loops of length <= 6, from all reachable states
    for name, k in (('LRU', 2), ('LRU', 3), ('FIFO', 2), ('FIFO', 3), ('CLOCK', 2), ('CLOCK', 3), ('MRU', 2), ('MRU', 3), ('SIEVE', 2), ('SIEVE', 3)):
        f = policy(name, k); start = ('0' if name == 'SIEVE' else '', ())
        canon = lambda s: (s[0], tuple(range(len(s[1])))); seen = {canon(start)}; todo = [canon(start)]
        while todo:
            l, t = todo.pop()
            for a in range(len(t)+1):
                l2, t2, _ = f(l, list(t), a)
                if canon((l2, t2)) not in seen: seen.add(canon((l2, t2))); todo.append(canon((l2, t2)))
        best = None
        for l, t in seen:
            layer = {(l, t, len(t), False): ()}          # the letter t[0..] missed: try each e
            for e in t:
                layer = {(l, t, False): ()}
                for n in range(6):
                    new = {}
                    for (l1, t1, st), v in layer.items():
                        for a in range(len(t)+3):
                            if a == e or a > max((len(t)-1,)+v)+1: continue
                            l2, t2, _ = f(l1, list(t1), a); key = (l2, tuple(t2), st or a not in t)
                            new.setdefault(key, v+(a,))
                    layer = new
                    if (l, t, True) in layer and (best is None or n+1 < len(best[2])): best = ((l, t), e, layer[(l, t, True)])
        print(f'{name} {k}: {len(seen)} orbits of states;', 'no careless loop of length <= 6 (with <= 3 strangers)' if best is None else 'careless loop at %s missing %s: %s' % best, flush=True)
if mode == 'count':
    from count import count
    for name in names or ('Cancel 1', 'Cancel 2', 'NoNest 2', 'EvenCross 2', 'Half 1', 'Klin', 'Pieces 2', 'Modest 2', 'Meet 2', 'Stutter 2', 'LRU 2'):
        kinds, rule, s0, acc = GOOD[name][1]; print(f"{name:14s}", count(kinds, rule), flush=True)
    if not names:                                # the triples (red(w), centre, diameter) of section 3, by diameter
        red = lambda u: u if len(u) < 2 else (lambda t: t[:-1] if t and t[-1] == u[-1] else t + (u[-1],))(red(u[:-1]))
        dist = lambda x, y: len(red(x[::-1] + y))
        canon = lambda *t: (lambda n: tuple(tuple(n[a] for a in u) for u in t))({a: i for i, a in enumerate(dict.fromkeys(sum(t, ())))})
        def ball(z, r, new):                     # all reduced words at distance <= r from z, up to renaming fresh letters
            B = {z}; L = {z}
            for _ in range(r):
                L = {red(x + (a,)) for x in L for a in list(new) + [max(new + x, default=-1) + 1]}; B |= L
            return B
        for k in (1, 2):
            row = []
            for d in range(2*k + 1):
                T = set()
                if d % 2 == 0:                   # the centre is a vertex z
                    for z in {canon(z)[0] for z in ball((), d//2, ())}:
                        T |= {canon(z, y) for y in ball(z, d//2, z)}
                else:                            # the centre is the middle of an edge z - z1
                    for z in {canon(z)[0] for z in ball((), (d-1)//2, ())}:
                        for a in range(max(z, default=-1) + 2):
                            z1 = red(z + (a,)); h = (d-1)//2
                            for y in ball(z, h, z + (a,)) | ball(z1, h, z + (a,)):
                                T.add(min(canon(z, z1, y), canon(z1, z, y)))
                row.append(len(T))
            print(f'Cancel {k}: triples by diameter {row}, with zero {sum(row) + 1}')
