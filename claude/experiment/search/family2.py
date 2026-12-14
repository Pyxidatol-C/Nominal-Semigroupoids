import sys, collections, random
from family import *

def study(nl, nc, sample=None, seed=1, verbose_limit=8):
    specs = list(all_specs(nl, nc))
    if sample and sample < len(specs): random.seed(seed); specs = random.sample(specs, sample)
    stats = collections.Counter(); bad = []; maxsupp_hist = collections.Counter()
    for spec in specs:
        res = analyse(nl, nc, spec, (4, 5), cap=6000)
        grow, bounded = classify(res, (4, 5))
        kinds = res[4]['kinds'] | res[5]['kinds']
        if not grow and not bounded:
            # re-run with more parameters and a larger cap
            res2 = analyse(nl, nc, spec, (6,), cap=400000)
            kinds |= res2[6]['kinds']
            r5, r6 = res[5], res2[6]
            if r6['complete'] and r6['maxsupp'] <= 5 and r6['maxsupp'] == r5['maxsupp']:
                bounded = True
            elif r6['maxsupp'] == 6:
                grow = True
            res[6] = r6
        pump = bool(kinds)
        cls = 'grow' if grow else ('bounded' if bounded else 'ambiguous')
        stats[(cls, 'pump' if pump else 'nopump')] += 1
        if cls == 'bounded': maxsupp_hist[max(r['maxsupp'] for r in res.values())] += 1
        if pump:
            pumpS0 = any(st == (False, False) for st, l, t in kinds)
            trapP = any(t for st, l, t in kinds); lossP = any(l for st, l, t in kinds)
            minlen = min(r['minlen'] for r in res.values() if r['minlen'] is not None)
            stats[('pumpkinds', 'S0' if pumpS0 else 'needsS', 'trap' if trapP else 'notrap', 'loss' if lossP else 'noloss')] += 1
            stats[('min pump word length', minlen)] += 1
        if (cls, pump) not in (('grow', True), ('bounded', False)):
            bad.append((spec, {M: (r['size'], r['complete'], r['maxsupp'], r['minlen']) for M, r in res.items()}))
    print("family nl=%d nc=%d: %d systems" % (nl, nc, len(specs)))
    for k, v in sorted(stats.items(), key=str): print("  ", k, v)
    print("   max support size among bounded systems:", dict(sorted(maxsupp_hist.items())))
    print("   INCONSISTENT or undecided:", len(bad))
    for b in bad[:verbose_limit]: print("     ", b)

if __name__ == '__main__':
    nl, nc = int(sys.argv[1]), int(sys.argv[2])
    sample = int(sys.argv[3]) if len(sys.argv) > 3 else None
    study(nl, nc, sample)
