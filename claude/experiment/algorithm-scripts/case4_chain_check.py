# Finite-atom sanity check of the chain assembly (C2, C3) on the Sec. 4 running example
# Objects L(a,b,c) = {(b,x): x != b} u {(a,c)}; generators: restrictions of q_{a'b'c'} with a' = b.
import random, itertools
M = 11
ATOMS = list(range(M))
BOT = 'BOT'

def points(X):
    a,b,c = X
    return [(b,x) for x in ATOMS if x != b] + [(a,c)]

def supp_pt(p):
    return set(p)

def suppX(X): return set(X)

def is_generic(X, p, B):           # p in #_B X ; dim = 1
    s = supp_pt(p) - suppX(X)
    return len(s) == 1 and not (s & set(B))

def gen(X, Y):                     # generator X=L(a0,b0,c0) -> Y=L(a',b',c') with a' = b0
    a0,b0,c0 = X; a1,b1,c1 = Y
    assert a1 == b0
    f = {}
    for p in points(X):
        if p == (a0,c0): f[p] = (b1,a1)
        else:
            x = p[1]
            f[p] = (a1,c1) if x == b1 else (b1,x)
    return f

def rebase(X, Y, p):               # p in #_{supp Y} X; pi maps X's params to Y's, fixes supp_X(p)
    assert is_generic(X, p, suppX(Y))
    pi = dict(zip(X, Y))
    return tuple(pi.get(t, t) for t in p)

def quot(f, X, Y, Z):              # f/Z on X/Z -> Y/Z, as dict on non-generic points + BOT
    g = {BOT: BOT}
    for p in points(X):
        if is_generic(X, p, suppX(Z)): continue
        q = f[p]
        g[p] = BOT if is_generic(Y, q, suppX(Z)) else q
    return g

def rand_word(X0, n):
    objs = [X0]; gens = []
    X = X0
    for _ in range(n):
        a,b,c = X
        b1 = random.choice([t for t in ATOMS if t != b])
        c1 = random.choice([t for t in ATOMS if t not in (b,b1)])
        Y = (b,b1,c1)
        gens.append(gen(X,Y)); objs.append(Y); X = Y
    return objs, gens

def check(objs, gens):
    X0, Z = objs[0], objs[-1]
    nong = [p for p in points(X0) if not is_generic(X0, p, suppX(Z))]
    # h_i on nongeneric points: current image (BOT or point of X_i)
    cur = {p: p for p in nong}
    exits = [set()]
    hist = [dict(cur)]
    for i,(f,X,Y) in enumerate(zip(gens, objs, objs[1:])):
        fq = quot(f, X, Y, Z)
        cur = {p: fq[q] for p,q in cur.items()}
        exits.append({p for p,q in cur.items() if q == BOT})
        hist.append(dict(cur))
    for i in range(len(exits)-1): assert exits[i] <= exits[i+1]
    jumps = [i for i in range(len(gens)) if exits[i] < exits[i+1]]   # letter f_{i+1} is a jump
    # assembly
    fc = {}
    for p in points(X0):
        if is_generic(X0, p, suppX(Z)): fc[p] = rebase(X0, Z, p)
    for i in jumps:
        for p in exits[i+1] - exits[i]:
            y = hist[i][p]                 # untag(corner(p) P_{j-1})
            q = gens[i][y]                 # then g_j
            assert is_generic(objs[i+1], q, suppX(Z)), "exit piece not Z-generic"
            fc[p] = rebase(objs[i+1], Z, q)
    for p in nong:
        if p not in exits[-1]: fc[p] = hist[-1][p]
    assert set(fc) == set(points(X0))
    # composite
    phi = {}
    for p in points(X0):
        q = p
        for f in gens: q = f[q]
        phi[p] = q
    # canonicity of phi and of post-jump suffixes (only where rebasing is defined in the truncation)
    return fc == phi, len(jumps)

random.seed(1)
stats = {}
bad = 0
for trial in range(20000):
    a,b,c = random.sample(ATOMS, 3)
    n = random.randint(0, 9)
    objs, gens = rand_word((a,b,c), n)
    ok, t = check(objs, gens)
    stats[t] = stats.get(t, 0) + 1
    if not ok: bad += 1
print("mismatches:", bad, " jump-count histogram:", dict(sorted(stats.items())))
