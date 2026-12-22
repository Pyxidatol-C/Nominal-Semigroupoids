# (1) E2 of C5 on the t_ab category of the notes (margin 1679-1699): objects X_a = A \ {a},
#     t_ab : X_a -> X_b sends b to a and fixes the rest. Encoding U = {(a, x) : x != a} + {bot}.
#     h = t_ab t_bc t_ca swaps b, c on X_a: a trap witnessed by (b, {a}).
#     Check: h^ is a trap witnessed by ((a,b), {a}) but not by ((a,b), A) for A not containing a.
# (2) C1: f -> f/X is a monoid homomorphism when all maps fix G pointwise (random test).
# (3) C7: on L_abc, q_a'b'c' with a' != b has at most 2 image points.
import itertools, random
n = 7; P = range(n)
def act(p, s):
    if isinstance(p, int): return s[p]
    if isinstance(p, tuple): return tuple(act(q, s) for q in p)
    return p
def atoms(p):
    if isinstance(p, int): return {p}
    if isinstance(p, tuple): return set().union(*[atoms(q) for q in p]) if p else set()
    return set()
def comp(f, g): return {x: g[f[x]] for x in f}
U = [(a, x) for a in P for x in P if x != a] + ['bot']
def t(a, b):
    def m(x): return a if x == b else x
    return {u: ((b, m(u[1])) if u != 'bot' and u[0] == a else 'bot') for u in U}
a, b, c = 0, 1, 2
h = comp(comp(t(a, b), t(b, c)), t(c, a))
supp_h = {0, 1, 2}  # by construction: h^ is built from t_01, t_12, t_20 only
def gen_point(x, A, B):
    free = sorted(atoms(x) - set(A)); avail = [d for d in P if d not in set(A) | set(B) | atoms(x)]
    assert len(avail) >= len(free); s = list(P)
    for p, q in zip(free, avail): s[p], s[q] = q, p
    return act(x, s)
def gfix(f, x, A, B): y = gen_point(x, A, B); return f[y] == y
def trap(f, x, A, B): return gfix(f, x, A, B) and f[x] != x and gfix(f, f[x], A, B)
def leak(f, x, A, B): return gfix(f, x, A, B) and bool((atoms(x) - set(A)) - atoms(f[x]))
x = (0, 1)
print("(1) h^ swaps (0,1),(0,2):", h[(0, 1)], h[(0, 2)], " other components to bot:", h[(3, 4)])
for A in [{0}, {0, 5}, set(), {1}, {5}]:
    print("    witness ((0,1),", A, "): trap", trap(h, x, A, supp_h), " leak", leak(h, x, A, supp_h))
# (2) X = A + A^(2) (equivariant), G = Gen_empty X = A^(2); random maps fixing G pointwise
X = list(P) + [(p, q) for p in P for q in P if p != q]
G = set(x for x in X if isinstance(x, tuple))
BOT = 'bot'
def quo(f): return {**{x: (f[x] if f[x] not in G else BOT) for x in X if x not in G}, BOT: BOT}
random.seed(1); ok = True
for _ in range(2000):
    f = {x: (x if x in G else random.choice(X)) for x in X}
    g = {x: (x if x in G else random.choice(X)) for x in X}
    if quo(comp(f, g)) != comp(quo(f), quo(g)): ok = False; break
print("(2) (fg)/X == (f/X)(g/X) on 2000 random pairs fixing G:", ok)
# and it fails when g does not fix G (the situation of the note at 1196)
f = {x: (x if x in G else (x, (x + 1) % n)) for x in X}         # a -> (a, a+1) in G
g = {x: (x[0] if x in G else x) for x in X}                       # moves G back down to A
print("    counterexample when g moves G: equal?", quo(comp(f, g)) == comp(quo(f), quo(g)))
# (3) q_abc on A^(2)
pairs = [(p, q) for p in P for q in P if p != q]
def q(a, b, c, x):
    if x == (a, b): return (a, c)
    if x[0] == a: return (b, x[1])
    return (b, a)
def L(a, b, c): return {(b, y) for y in P if y != b} | {(a, c)}
assert all({q(a, b, c, x) for x in pairs} == L(a, b, c) for a, b, c in itertools.permutations(P, 3))
mx = max(len({q(a2, b2, c2, y) for y in L(a, b, c)})
         for a, b, c in itertools.permutations(P, 3) for a2, b2, c2 in itertools.permutations(P, 3) if a2 != b)
top = all({q(b, b2, c2, y) for y in L(a, b, c)} == L(b, b2, c2)
          for a, b, c in itertools.permutations(P, 3) for b2, c2 in itertools.permutations(P, 2) if b not in (b2, c2))
gen = {q(0, 1, 2, x) for x in pairs if not (set(x) & {0, 1, 2})}
print("(3) image of q_abc = L_abc: True;  max |image of L_abc under q_a'b'c'|, a' != b:", mx,
      "; a' = b gives all of L_a'b'c':", top, "; q_012 on Gen_{012}:", gen)
