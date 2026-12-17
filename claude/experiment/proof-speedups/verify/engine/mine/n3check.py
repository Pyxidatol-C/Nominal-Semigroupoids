"""Independent N3(p,q) evaluator, written from report 3 sec 5.1 (table G / S), not from the DSL or concrete.js.
Checks Definition 5 of MT26.tex literally on the engine's certificate word over Sigma.
Points: (atom, label); labels ('P',k), ('Q',k), ('I',0). Q is equivariant, supp(X) = emptyset."""
import json, sys
from collections import deque

def mk(p, q):
    labels = [('P', k) for k in range(p)] + [('Q', k) for k in range(q)] + ([('I', 0)] if p >= 2 else [])
    def alpha(l):
        t, k = l
        if t == 'P': return ('P', (k + 1) % p)
        if t == 'Q': return ('Q', (k + 1) % q)
        return l
    def G(l):
        t, k = l
        if t == 'P': return ('P', 1 % p) if k == 0 else ('I', 0)
        if t == 'Q': return ('Q', 1) if k == 0 else ('P', 1 % p)
        return l
    def S(l):
        t, k = l
        if t == 'P': return ('Q', 2 % q) if k == 0 else ('I', 0)
        if t == 'Q': return ('Q', 1) if k == 0 else ('Q', (k + 2) % q)
        return l
    return labels, alpha, G, S

def run(word, pt, p, q):
    _, alpha, G, S = mk(p, q)
    a, l = pt
    for g, params in word:
        if g == 'alpha': l = alpha(l)
        elif g == 'beta': l = S(l) if params[0] == a else G(l)
        else: raise ValueError(g)
    return (a, l)

def support(word, labels, p, q):
    """supp(w) exactly: atom b is in supp iff the label map on fibre b differs from the generic one
    (the system keeps atoms, so w = (label map per atom); w commutes with pi fixing S iff all b outside S
    have the generic label map).  Generic map = map on a fresh atom."""
    params = sorted({a for _, ps in word for a in ps})
    fresh = max(params + [0]) + 1000
    gen = {l: run(word, (fresh, l), p, q)[1] for l in labels}
    return {b for b in params if any(run(word, (b, l), p, q)[1] != gen[l] for l in labels)}

def orbit_generic_points(x, A, Bset, extra_atoms):
    """#_B Orbit_A(x) for dimension-<=1 points (a, l): if a in A the orbit is {x} and #_B = {x}
    (dim 0); else the orbit is (Atoms \\ A) x {l}, generic points are (c, l) with c not in A, c not in B.
    Return representatives: every relevant atom outside A u B (the word's parameters and x's atom), plus a fresh one."""
    a, l = x
    if a in A: return [x]
    cands = {c for c in extra_atoms if c not in A and c not in Bset} | {max(extra_atoms | A | Bset | {0}) + 777}
    return [(c, l) for c in sorted(cands)]

def check(cert, p, q):
    labels, *_ = mk(p, q)
    word = [(l['gen'], l['atoms']) for l in cert['word']]
    xo = cert['x']['orbit']; xa = cert['x']['atoms'][0]
    lab = ('I', 0) if xo == 'I' else (xo[0], int(xo[1:]))
    x = (xa, lab); A = set(cert['A'])
    supp = support(word, labels, p, q)
    params = {a for _, ps in word for a in ps}
    rel = params | {xa}
    xw = run(word, x, p, q)
    gf1 = all(run(word, y, p, q) == y for y in orbit_generic_points(x, A, supp, rel))
    moved = xw != x
    gf2 = all(run(word, y, p, q) == y for y in orbit_generic_points(xw, A, supp, rel | {xw[0]}))
    # leak: some atom of supp_A(x) missing from supp(xw)
    leak = gf1 and any(a not in {xw[0]} for a in ({xa} - A))
    return dict(len=len(word), x=x, A=sorted(A), xw=xw, supp=sorted(supp), gen_fix_x=gf1, moved=moved, gen_fix_xw=gf2,
                trap=gf1 and moved and gf2, leak=leak)

def shortest_trap(p, q):
    """BFS via report 3 Lemma 2.2 (atom-preserving): shortest w with G_w(t)=t, G_w(t')=t', S^b_w(t)=t', t != t'.
    Letters as label-map pairs (generic, at b): alpha=(alpha,alpha), generic beta=(G,G), special beta=(G,S)."""
    labels, alpha, G, S = mk(p, q)
    letters = [(alpha, alpha), (G, G), (G, S)]
    best = None
    for t in labels:
        for t2 in labels:
            if t2 == t: continue
            start = (t, t2, t); goal = (t, t2, t2)
            seen = {start: 0}; dq = deque([start])
            while dq:
                st = dq.popleft(); d = seen[st]
                if best is not None and d >= best: break
                u, v, s = st
                for g, sp in letters:
                    nx = (g(u), g(v), sp(s))
                    if nx not in seen:
                        seen[nx] = d + 1
                        if nx == goal:
                            best = d + 1 if best is None else min(best, d + 1)
                        dq.append(nx)
    return best

if __name__ == '__main__':
    for f in sys.argv[1:]:
        d = json.load(open(f)); p, q = d['args']
        r = check(d['cert'], p, q)
        print(f, 'p,q=', p, q, 'pq^2=', p * q * q, 'pq(q+1)=', p * q * (q + 1), 'BFS shortest trap=', shortest_trap(p, q))
        print('   ', r)
