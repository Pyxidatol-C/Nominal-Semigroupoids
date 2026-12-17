import json, sys, time
sys.path.insert(0, sys.argv[1])
from defn5 import *

def check_agent(cert):
    fam, n, sigma, e = cert['fam'], cert['n'], cert['sigma'], cert['e']
    assert sorted(sigma) == list(range(1, n + 1)) and perm_order(sigma) == e
    word = cert['word']
    xo, xt = cert['x']['o'], cert['x']['t']
    A = set(cert['A'])
    if fam == 'L3':
        assert cert['gens'][0]['supp'] == ['b']
        bs = [l['atoms'][0] for l in word]
        ev = l3_word_eval(sigma, bs)
        x = tuple(xt) if xo == 'D' else BOT
        assert x == BOT or (len(x) == n and len(set(x)) == n)
        B = set(bs)
        return check_def5('L3', ev, B, set(), x, A, l3_atoms), len(word), 'b-set=%s' % sorted(B)
    else:
        assert cert['gens'][0]['supp'] == ['c%d' % (i + 1) for i in range(n)] + ['b']
        letters = [(tuple(l['atoms'][:n]), l['atoms'][n]) for l in word]
        ev, src, tgt = l1_word_eval(sigma, letters)
        assert src == tgt, 'not an endomorphism'
        assert xo == 'p'
        x = (src, xt[0])
        assert xt[0] not in src
        B = set(a for c, b in letters for a in c) | {b for c, b in letters}
        return check_def5('L1', ev, B, set(src), x, A, l1_atoms), len(word), 'C=%s b-set=%s' % (sorted(set(src)), sorted({b for _, b in letters}))

def check_mine(fam, n, sigma):
    """my own certificate from the note: L3: f_b^e, witness ((b, n+1, ...), {}); L1: g_{c,b} g_{c.s,b} ... , witness ((c, b), C)."""
    e = perm_order(sigma)
    if fam == 'L3':
        b = 1
        ev = l3_word_eval(sigma, [b] * e)
        x = tuple([b] + list(range(2, n + 1)))
        r = check_def5('L3', ev, {b}, set(), x, set(), l3_atoms)
        # and: no shorter power f_b^k (k<e) of the same letter is a trap/leak at this witness
        return r, e
    else:
        c = tuple(range(2, n + 2)); b = 1
        letters = []; cc = c
        for _ in range(e):
            letters.append((cc, b)); cc = tag_after(sigma, cc)
        ev, src, tgt = l1_word_eval(sigma, letters)
        assert src == tgt == c
        r = check_def5('L1', ev, set(c) | {b}, set(c), (c, b), set(c), l1_atoms)
        return r, e

for path in sys.argv[2:]:
    for cert in json.load(open(path)):
        t = time.time()
        (trap, leak, res, xw), L, info = check_agent(cert)
        dt = time.time() - t
        xw_s = 'BOT' if xw == BOT or (isinstance(xw, tuple) and xw[-1] == BOT) else str(xw)[:40]
        print(f"AGENT {cert['fam']}({cert['n']}) e={cert['e']} test={cert['test']} label={cert['label']} len={L} {info[:60]} x={cert['x']['o']}{cert['x']['t'][:8]} A={cert['A'][:3]}.. -> trap={trap} leak={leak} xw={xw_s} {res} [{dt*1000:.0f} ms]")
        (trap2, leak2, res2, xw2), e = check_mine(cert['fam'], cert['n'], cert['sigma'])
        print(f"MINE  {cert['fam']}({cert['n']}) word of length {e}: trap={trap2} leak={leak2} {res2}")
