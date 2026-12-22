# C1, C2, C3: the class M_0, by brute force on finite pools.
#  (a) all 1000 top maps with support in {0}: count those in M_0; for those outside, look for a trap or
#      leak among f, f f, f f^(0 1); for those inside, check f has no trap or leak.
#  (b) random composites f g^pi of {0,1}-supported members of M_0 (pool 8): still in M_0.
import itertools, random, time
from pool import Pool, trap_leak

t0 = time.time()
P = Pool(7)
T = ('T',)

def mk(table):
    """table: function from a point p to its image, built from orbit representatives"""
    return P.from_rule(table)

def in_M0(f, Sf):
    pairs = [i for i, p in enumerate(P.pts) if p[0] == 'P']
    ok_id = all(f[i] == i for i in pairs)
    ok_s = all(P.pts[f[i]] == ('P', P.pts[i][2], P.pts[i][1]) for i in pairs)
    if not (ok_id or ok_s):
        return False
    atoms = [i for i, p in enumerate(P.pts) if p[0] == 'A']
    if all(f[i] == i for i in atoms):
        return True
    return all(f[i] != i for i in atoms if P.pts[i][1] not in Sf)

# images available to the orbit of a point with "free" atom c (c != 0), as templates in c
opts_c = [lambda c: T, lambda c: ('A', 0), lambda c: ('A', c), lambda c: ('P', 0, c), lambda c: ('P', c, 0)]
opts_0 = [T, ('A', 0)]

def build(t, z, gc, g0c, gc0, sw):
    def rule(p):
        if p[0] == 'T': return t
        if p == ('A', 0): return z
        if p[0] == 'A': return gc(p[1])
        a, b = p[1], p[2]
        if a == 0: return g0c(b)
        if b == 0: return gc0(a)
        return ('P', b, a) if sw else p
    return mk(rule)

pi = P.transp(0, 1)
cnt = {'in M0': 0, 'in M0 with trap/leak': 0, 'out': 0, 'out: f trap/leak': 0, 'out: f^2': 0,
       'out: f f^pi': 0, 'out: none found': 0}
inside = []
for t, z, gc, g0c, gc0, sw in itertools.product(opts_0, opts_0, opts_c, opts_c, opts_c, [False, True]):
    f = build(t, z, gc, g0c, gc0, sw)
    Sf = P.supp(f)
    if in_M0(f, Sf):
        cnt['in M0'] += 1
        cnt['in M0 with trap/leak'] += bool(trap_leak(P, f, Sf))
        inside.append(f)
        continue
    cnt['out'] += 1
    if trap_leak(P, f, Sf):
        cnt['out: f trap/leak'] += 1
    elif trap_leak(P, P.comp(f, f)):
        cnt['out: f^2'] += 1
    elif trap_leak(P, P.comp(f, P.conj(f, pi))):
        cnt['out: f f^pi'] += 1
    else:
        cnt['out: none found'] += 1
print('(a) 1000 top maps with support in {0}, pool 7:', cnt, '| %.1fs' % (time.time() - t0))

# (b) random composites in pool 8
P = Pool(9)
pts01 = [T, ('A', 0), ('A', 1), ('P', 0, 1), ('P', 1, 0)]
gen_imgs = [lambda c: T, lambda c: ('A', 0), lambda c: ('A', 1), lambda c: ('P', 0, 1), lambda c: ('P', 1, 0),
            lambda c: ('P', 0, c), lambda c: ('P', c, 0), lambda c: ('P', 1, c), lambda c: ('P', c, 1)]
def rand_M0():
    sw = random.random() < 0.5
    t = random.choice(pts01)
    fixall = random.random() < 0.15
    gc = random.choice(gen_imgs); z0 = random.choice(pts01); z1 = random.choice(pts01)
    def rule(p):
        if p[0] == 'T': return t
        if p[0] == 'P': return ('P', p[2], p[1]) if sw else p
        if fixall: return p
        if p[1] == 0: return z0
        if p[1] == 1: return z1
        return gc(p[1])
    return P.from_rule(rule)
random.seed(7)
bad = 0; tot = 0
for _ in range(1500):
    f = rand_M0(); g = rand_M0()
    perm = list(range(P.n)); random.shuffle(perm)
    h = P.comp(f, P.conj(g, tuple(perm)))
    tot += 1
    if not in_M0(h, P.supp(h)):
        bad += 1
print('(b) random composites f g^pi of {0,1}-supported members of M_0, pool 9: %d tried, %d outside M_0 | %.1fs'
      % (tot, bad, time.time() - t0))
