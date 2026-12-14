# Statement-level test of Lemma D(b) on the named rank-2 family:
# Delta: objects X_c = {c} x (A^(2) + A + {k}), generators h_{c,d} (generically trivial).
# Delta': objects O_{c,e} = {(c,e)} x ((X_c minus generic points fresh for e) + {bot}), generators h'_{c,d,e}.
import sys, random, itertools, collections, time
from symb import *
from named import analyse_lv, FREE, CLOSED, FOPT, COPT, CANON, random_spec2
import named

def enc(seq_tag, content):
    """seq_tag: tuple of atoms (the tag); content: ('p',u,v)|('s',u)|('k',)|('bot',).  -> (kind, atoms)"""
    seq = list(seq_tag) + list(content[1:])
    atoms = []; pat = []
    for a in seq:
        if a not in atoms: atoms.append(a)
        pat.append(atoms.index(a))
    return ((len(seq_tag), content[0], tuple(pat)), tuple(atoms))
def dec(x):
    (nt, shape, pat), atoms = x
    seq = [atoms[i] for i in pat]
    return tuple(seq[:nt]), (shape,) + tuple(seq[nt:])

def step_content(spec, c, d, ct):
    """content of h_{c,d} applied to content ct of X_c (generic triviality built in)"""
    t = None
    if ct[0] == 'p':
        u, v = ct[1], ct[2]
        if u not in (c, d) and v not in (c, d): return ct
        if u == c and v == d: typ = 'cd'
        elif u == d and v == c: typ = 'dc'
        elif u == c: typ, t = 'cb', v
        elif v == c: typ, t = 'ac', u
        elif u == d: typ, t = 'db', v
        else: typ, t = 'ad', u
    elif ct[0] == 's':
        u = ct[1]
        if u == c: typ = 'sc'
        elif u == d: typ = 'sd'
        else: typ, t = 'a', u
    else: typ = 'k'
    w = spec[typ]
    return {'tc': ('p', t, c), 'ct': ('p', c, t), 'td': ('p', t, d), 'dt': ('p', d, t), 't': ('s', t),
            'cd': ('p', c, d), 'dc': ('p', d, c), 'c': ('s', c), 'd': ('s', d), 'k': ('k',)}[w]

Zk = ((0, 'Z', ()), ())
def kinds_delta():
    K = {Zk[0]: 0}
    for seq in itertools.product(range(3), repeat=3):
        c, u, v = seq
        if u != v: k, at = enc((c,), ('p', u, v)); K[k] = len(at)
        k, at = enc((c,), ('s', u)); K[k] = len(at)
    k, at = enc((0,), ('k',)); K[k] = len(at)
    return K
def kinds_deltap():
    K = {Zk[0]: 0}
    for c, e, u, v in itertools.product(range(4), repeat=4):
        if u != v and not (u not in (c, e) and v not in (c, e)):
            k, at = enc((c, e), ('p', u, v)); K[k] = len(at)
        k, at = enc((c, e), ('s', u)); K[k] = len(at)
        for sh in ('k', 'bot'):
            k, at = enc((c, e), (sh,)); K[k] = len(at)
    return K
KD, KDP = kinds_delta(), kinds_deltap()

def rule_delta(spec):
    def rule(params, x):
        c, d = params
        if x[0][1] == 'Z': return Zk
        tag, ct = dec(x)
        if tag != (c,): return Zk
        return enc((d,), step_content(spec, c, d, ct))
    return rule
def rule_deltap(spec, mode):
    def rule(params, x):
        if mode == 'e=c': c, d = params; e = c
        elif mode == 'e=d': c, d = params; e = d
        else: c, d, e = params
        if x[0][1] == 'Z': return Zk
        tag, ct = dec(x)
        if tag != (c, e): return Zk
        if ct[0] == 'bot': return enc((d, e), ct)
        y = step_content(spec, c, d, ct)
        if y[0] == 'p' and y[1] not in (d, e) and y[2] not in (d, e): y = ('bot',)
        return enc((d, e), y)
    return rule
def gens_deltap(spec):
    return [(2, rule_deltap(spec, 'e=c')), (2, rule_deltap(spec, 'e=d')), (3, rule_deltap(spec, 'gen'))]

if __name__ == '__main__':
    n, seed, p = int(sys.argv[1]), int(sys.argv[2]), float(sys.argv[3])
    rng = random.Random(seed); specs = {}
    for _ in range(n):
        s = random_spec2(rng, p); specs[tuple(sorted(s.items()))] = s
    st = collections.Counter(); viol = []; t0 = time.time(); examples = []
    for s in specs.values():
        r = analyse_lv(KD, [(2, rule_delta(s))], T=7, maxreps=1500)
        if r['kinds']: st['Delta has a pump'] += 1; continue
        if r['status'] != 'finite': st['Delta undecided'] += 1; continue
        st['Delta orbit-finite and pumpless'] += 1
        rp = analyse_lv(KDP, gens_deltap(s), T=7, maxreps=4000)
        if rp['kinds']:
            st["  Delta' HAS A PUMP (would contradict Lemma D(b))"] += 1; viol.append((s, rp))
        elif rp['status'] == 'finite':
            st["  Delta' orbit-finite and pumpless"] += 1
            examples.append((r['norbits'], r['maxsupp'], rp['norbits'], rp['maxsupp']))
        else:
            st["  Delta' no pump found, closure not complete (%s)" % rp['status']] += 1
    print(f"Lemma D(b) test: {len(specs)} distinct systems (seed {seed}, p={p}), {time.time()-t0:.0f}s")
    for k, v in sorted(st.items()): print("  ", k, v)
    print("   (orbits, max support) of Delta and of Delta' for the pumpless systems:", sorted(collections.Counter(examples).items())[:12])
    for v in viol[:3]: print("   VIOLATION:", v)
