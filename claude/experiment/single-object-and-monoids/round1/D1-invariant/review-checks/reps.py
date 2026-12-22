# C2/C4/C6: traps, leaks, supports, dagger and M_0 membership of the orbit representatives,
# re-evaluated in a larger pool so that fresh atoms exist for every witness test.
import time
from collections import Counter
from pool import Pool, closure, word_of, gens_of, trap_leak

t0 = time.time()
small = Pool(7)
G7 = gens_of(small, ['s', 'e', 'p'])
M = closure(small, G7)
orbs = small.orbits(M.keys())

# label generators of the small pool so that words can be replayed in the big pool
n7 = small.n
labels = [('s',)] + [('e', b, c) for b in range(n7) for c in range(n7) if b != c] + [('p', a) for a in range(n7)]
assert len(labels) == len(G7)

big = Pool(9)
def gen_big(lab):
    if lab[0] == 's':
        return big.from_rule(lambda p: ('P', p[2], p[1]) if p[0] == 'P' else p)
    if lab[0] == 'e':
        b, c = lab[1], lab[2]
        return big.from_rule(lambda p: ('P', b, c) if p[0] == 'T' else p)
    a = lab[1]
    return big.from_rule(lambda p: ('P', a, p[1]) if p[0] == 'A' and p[1] != a else p)

def evaluate(word):
    f = big.id
    for k in word:
        f = big.comp(f, gen_big(labels[k]))
    return f

def in_M0(f, Sf):
    pairs = [i for i, p in enumerate(big.pts) if p[0] == 'P']
    ok_id = all(f[i] == i for i in pairs)
    ok_s = all(big.pts[f[i]] == ('P', big.pts[i][2], big.pts[i][1]) for i in pairs)
    if not (ok_id or ok_s):
        return False
    atoms = [i for i, p in enumerate(big.pts) if p[0] == 'A']
    if all(f[i] == i for i in atoms):
        return True
    return all(f[i] != i for i in atoms if big.pts[i][1] not in Sf)

stats = Counter()
maxsupp = 0
for o in orbs:
    rep = min(o, key=lambda f: len(word_of(M, f)))
    w = word_of(M, rep)
    f = evaluate(w)
    Sf = big.supp(f)
    maxsupp = max(maxsupp, len(Sf))
    # supports in the two pools agree?
    pass
    wit = trap_leak(big, f, Sf)
    stats['trap/leak found'] += bool(wit)
    stats['in M_0'] += in_M0(f, Sf)
    # dagger: the action on a pair of atoms outside supp(f)
    fr = [c for c in range(big.n) if c not in Sf][:2]
    x = big.idx[('P', fr[0], fr[1])]
    stats['dagger ' + ('id' if f[x] == x else ('swap' if big.pts[f[x]] == ('P', fr[1], fr[0]) else '??'))] += 1
print('<s,e,p>: %d orbit reps; max support %d;' % (len(orbs), maxsupp), dict(stats), '| %.1fs' % (time.time() - t0))

# siblings: u_bc, s_a, r_ab, each alone, in the big pool
sib = {
    'u_bc': big.from_rule(lambda p: ('T',) if p == ('P', 1, 2) else p),
    's_a': big.from_rule(lambda p: ('P', p[2], p[1]) if p[0] == 'P' and 0 in p[1:] else p),
    'r_ab': big.from_rule(lambda p: ('P', 1, 0) if p == ('A', 0) else p),
}
for name, f in sib.items():
    Sf = big.supp(f)
    wit = trap_leak(big, f, Sf)
    kinds = sorted(set((k, A) for k, p, A in wit))
    ex = [w for w in wit if w[2] == ()][:4]
    print(name, 'supp', sorted(Sf), '| witness kinds (kind, A):', kinds, '| examples with A = {}:', ex)
