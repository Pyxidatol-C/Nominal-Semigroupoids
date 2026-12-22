# Section 4.1 for the flagship: the Factorisation blocks Delta = {delta_a delta_b}, their quotients f/X,
# the orbits of <Delta'>, and the exit sets of Claim 12 on an explicit composite.
from core import *

G = (1, delta)

def blocks(kinds):
    out = []
    for name, prm, k in (('delta_a delta_a', [(0,), (0,)], 1), ('delta_a delta_b', [(0,), (1,)], 2)):
        t = table_of(kinds, [G, G], prm, k)
        s = least_support(kinds, t, k)
        canon = all(y == x for x, y in t.items() if x[0] == 'P')
        out.append((name, t, k))
        print('  block %-16s supp %s dagger %s canonical(fixes all pairs) %s :: %s' % (name, s, dagger(t, k), canon, show(t, k)))
    return out

def quotient_run(kinds, qkinds):
    print('== kinds', kinds)
    bl = blocks(kinds)
    qgens = []
    for name, t, k in bl:
        q = quotient_table(t, k)
        s = least_support(qkinds, q, k)
        fresh = apply(q, k, ('L', (BIG,)))
        top = fresh == ('L', (BIG,))
        print('  %s / X  supp %s  top in Delta\' %s :: %s' % (name, s, top, show(q, k)))
        qgens.append(gen_from_table(q, k))
    reps, status = orbit_closure(qkinds, qgens, T=6)
    print('  <Delta\'>: status', status, 'orbits', len(reps))
    for tbl, k, L in reps_sorted(reps):
        print('     len %d supp %d pumps %s :: %s' % (L, k, sorted(pumps(qkinds, tbl, k)) or '-', show(tbl, k)))
    return bl, qgens

def exits(kinds, word, pool):
    """word: list of (a,b) blocks over pool atoms.  Y_i = {x in L : x f_1...f_i is a pair} (no rebasing: X equivariant)."""
    L = [('L', (c,)) for c in pool] + ([('T', ())] if 'T' in kinds else [])
    def run_block(x, blk):
        for a in blk: x = delta((a,), x)
        return x
    Ys = [set()]
    cur = {x: x for x in L}
    for i, blk in enumerate(word, 1):
        cur = {x: run_block(y, blk) for x, y in cur.items()}
        Ys.append({x for x, y in cur.items() if is_pair(y)})
    fmt = lambda S: '{' + ', '.join(sorted(('top' if x[0] == 'T' else 'abcdefgh'[x[1][0]]) for x in S)) + '}'
    print('  composite', ' '.join('(%s)' % ''.join('abcdefgh'[a] for a in b) for b in word), 'on pool', ''.join('abcdefgh'[c] for c in pool))
    for i, Y in enumerate(Ys): print('     Y_%d = %s' % (i, fmt(Y)))
    print('     final images:', '; '.join('%s->%s' % ('top' if x[0] == 'T' else 'abcdefgh'[x[1][0]], y) for x, y in sorted(cur.items())))

if __name__ == '__main__':
    quotient_run(K_L, K_Q)
    exits(K_L, [(0, 0), (0, 1)], list(range(7)))
    exits(K_L, [(0, 0), (0, 0), (1, 0)], list(range(7)))
    quotient_run(K_TL, K_TQ)
    exits(K_TL, [(0, 0), (0, 1)], list(range(7)))
    # variant {s, e_a}: the first Factorisation step has Delta = {e_a}
    t = table_of(K_L, [(1, store_e)], [(0,)], 1)
    print('== variant: e_a / X ::', show(quotient_table(t, 1), 1))
