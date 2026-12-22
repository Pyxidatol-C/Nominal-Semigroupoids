# Reviewer's independent census of the 1000 top letters delta_a (supp in {a}) on {T} + A + A^(2).
import itertools, sys, time
from witness import make, find_witness
from eng import closure, orbit_reps
t0 = time.time()

def mk(o, a, b):
    return {'T': ('T',), 'a': ('L', a), 'b': ('L', b), 'ab': ('P', a, b), 'ba': ('P', b, a)}[o]

def rule_of(spec):
    t, sa, sb, g, pab, pba = spec
    def rule(prm, p):
        a = prm[0]
        if p[0] == 'T': return mk(t, a, None)
        if p[0] == 'L':
            return mk(sa, a, None) if p[1] == a else mk(sb, a, p[1])
        b, c = p[1], p[2]
        if b == a: return mk(pab, a, c)            # (a,c): 'ab' means (a,c), 'ba' means (c,a), 'b' means c
        if c == a: return mk(pba, a, b)            # (b,a): 'ab' means (a,b), ...
        return p if g == 'id' else ('P', c, b)
    return rule

O2 = ['T', 'a']; O5 = ['T', 'a', 'b', 'ab', 'ba']
specs = list(itertools.product(O2, O2, O5, ['id', 'swap'], O5, O5))
assert len(specs) == 1000
N = 7
words = {L: [w for w in itertools.product(range(3), repeat=L) if w[0] == 0] for L in (1, 2, 3, 4)}
unresolved = []; tally = {}
for spec in specs:
    pts, tabs = make(N, True, [(1, rule_of(spec))])
    res = None
    for L in (1, 2, 3, 4):
        for w in words[L]:
            r = find_witness(N, True, tabs, [(0, (a,)) for a in w], set(w))
            if r: res = (L, r[0]); break
        if res: break
    if res: tally[res] = tally.get(res, 0) + 1
    else: unresolved.append(spec)
print('witness found:', sum(tally.values()), 'by (length, kind):', sorted(tally.items()), '%.0fs' % (time.time() - t0))
print('no witness up to length 4:', len(unresolved))
reach = 0; reachG = 0
for spec in unresolved:
    counts = []
    for n in (4, 5, 6):
        w, st = closure(n, True, [(1, rule_of(spec))], cap=60000)
        counts.append(len(orbit_reps(n, True, list(w))) if st == 'done' else 'cap')
    r = rule_of(spec)
    rp = any(r((0,), p)[0] == 'P' for p in [('T',), ('L', 0), ('L', 1)])   # a one-register (or empty) state reaches a pair in one step
    # a letter reaches a pair along some word: check closure on pool 4
    w4, _ = closure(4, True, [(1, r)])
    pts4 = [('T',)] + [('L', a) for a in range(4)] + [('P', a, b) for a in range(4) for b in range(4) if a != b]
    rp2 = any(pts4[f[i]][0] == 'P' for f in w4 for i in range(5))
    G = spec[3] == 'swap'
    reach += rp2; reachG += (rp2 and G)
    print('  ', spec, 'orbits on pools 4,5,6:', counts, '| a state of T+A reaches a pair:', rp2, '| G=Z/2:', G)
print('unresolved reaching pairs:', reach, '; of which G = Z/2:', reachG, '%.0fs' % (time.time() - t0))
