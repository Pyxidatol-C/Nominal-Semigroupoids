# Check the "idempotent power" version of leak => trap on random finitely supported maps.
# X = finite union of kinds: ('Z', name) constants, ('T', k) = A^(k) ordered, ('S', k) = k-subsets.
# Elements: (kind, atoms) with atoms a tuple (sorted for 'S').
import random, itertools, sys
from collections import Counter

FRESH = [10_000]
def fresh():
    FRESH[0] += 1
    return FRESH[0]

def norm(kind, atoms):
    return (kind, tuple(sorted(atoms)) if kind[0] == 'S' else tuple(atoms))

def act(x, pi):  # pi: dict, identity elsewhere
    return norm(x[0], [pi.get(a, a) for a in x[1]])

def supp(x):
    return set(x[1])

def pattern(x, T):
    """T-orbit representative of x, with placeholders -1,-2,..; returns (rep, back) where back maps placeholder->atom."""
    back, fwd = {}, {}
    atoms = x[1]
    order = sorted(a for a in atoms if a not in T) if x[0][0] == 'S' else [a for a in atoms if a not in T]
    for a in order:
        if a not in fwd:
            p = -(len(fwd) + 1); fwd[a] = p; back[p] = a
    return norm(x[0], [fwd.get(a, a) for a in atoms]), back

def all_patterns(kinds, T):
    T = sorted(T)
    for kind in kinds:
        k = kind[1] if kind[0] != 'Z' else 0
        if kind[0] == 'Z':
            yield (kind, ())
        elif kind[0] != 'S':
            for r in range(min(k, len(T)) + 1):
                for pos in itertools.combinations(range(k), r):
                    for ts in itertools.permutations(T, r):
                        atoms, c = [], 0
                        for i in range(k):
                            if i in pos: atoms.append(ts[pos.index(i)])
                            else: c += 1; atoms.append(-c)
                        yield norm(kind, atoms)
        else:
            for r in range(min(k, len(T)) + 1):
                for ts in itertools.combinations(T, r):
                    yield norm(kind, list(ts) + [-(i + 1) for i in range(k - r)])

def invariant(img, rep):
    if rep[0][0] != 'S': return True
    F = [a for a in rep[1] if a < 0]
    for a, b in itertools.combinations(F, 2):
        if act(img, {a: b, b: a}) != img: return False
    return True

def random_map(rng, kinds, T, p_id):
    tbl = {}
    for rep in all_patterns(kinds, T):
        F = [a for a in rep[1] if a < 0]
        generic = not any(a >= 0 for a in rep[1])
        if rng.random() < (0.75 if generic else p_id):
            tbl[rep] = rep; continue
        for _ in range(200):
            kind = rng.choice(kinds)
            k = kind[1] if kind[0] != 'Z' else 0
            pool = sorted(T) + F
            if k > len(pool): continue
            atoms = rng.sample(pool, k)
            img = norm(kind, atoms)
            if invariant(img, rep): tbl[rep] = img; break
        else:
            tbl[rep] = rep
    return tbl

class Map:
    def __init__(self, tbl, T):
        self.tbl, self.T = tbl, set(T)
    def __call__(self, x):
        rep, back = pattern(x, self.T)
        img = self.tbl[rep]
        return norm(img[0], [back.get(a, a) for a in img[1]])

def copy_perm(blockT, blockB):
    pi = {}
    for t, b in zip(blockT, blockB): pi[t] = b; pi[b] = t
    return pi

class Copies:
    """f_1 = f, f_j = f^{pi_j} with pi_j swapping the block Tb = supp(f) minus A with a fresh block B_j."""
    def __init__(self, f, A):
        self.f, self.A = f, set(A)
        self.Tb = sorted(f.T - self.A)
        self.blocks = [list(self.Tb)]
        self.perms = [{}]
    def ensure(self, n):
        while len(self.blocks) < n:
            B = [fresh() for _ in self.Tb]
            self.blocks.append(B); self.perms.append(copy_perm(self.Tb, B))
    def apply(self, x, j):  # x f_j, j >= 1
        self.ensure(j); pi = self.perms[j - 1]
        return act(self.f(act(x, pi)), pi)
    def run(self, x, lo, hi):  # x f_lo ... f_hi
        for j in range(lo, hi + 1): x = self.apply(x, j)
        return x
    def blockatoms(self, lo, hi):
        self.ensure(hi); s = set()
        for j in range(lo, hi + 1): s |= set(self.blocks[j - 1])
        return s

def generic_point(x, Aset):
    pi = {a: fresh() for a in supp(x) if a not in Aset}
    return act(x, pi)

def gen_fixes(h, x, Aset):  # h a callable; Fixing Lemma (a)(iv) with brand-new atoms
    y = generic_point(x, Aset)
    return h(y) == y

def is_trap(h, x, Aset):
    hx = h(x)
    return hx != x and gen_fixes(h, x, Aset) and gen_fixes(h, hx, Aset)

def is_leak(h, x, Aset):
    hx = h(x)
    return gen_fixes(h, x, Aset) and bool((supp(x) - Aset) - supp(hx))

def leak_witnesses(f, kinds):
    T = sorted(f.T)
    out = []
    for r in range(len(T) + 1):
        for A in itertools.combinations(T, r):
            for rep in all_patterns(kinds, T):
                x0 = norm(rep[0], [a if a >= 0 else 5000 - a for a in rep[1]])
                if is_leak(f, x0, set(A)): out.append((x0, set(A)))
    return out

def canon_rel(z, fixed):
    """Canonical form of z up to permutations fixing `fixed` pointwise."""
    rep, _ = pattern(z, fixed)
    return rep

def named_beta(cp, kinds, m, Aset):
    """beta_m on A-orbit representatives y (named: atoms of y kept literally): canonical y f'_1..f'_m over A u supp(y)."""
    res = []
    for rep in all_patterns(kinds, sorted(Aset)):
        y = norm(rep[0], [a if a >= 0 else 7000 - a for a in rep[1]])
        sub = Copies(cp.f, cp.A)  # fresh blocks, avoiding y
        sub.ensure(m + 1)
        z = y
        for j in range(2, m + 2): z = sub.apply(z, j)  # blocks 2.. are fresh
        res.append(canon_rel(z, Aset | supp(y)))
    return tuple(res)

def idempotent_N(cp, kinds, Aset, M=40):
    betas = {m: named_beta(cp, kinds, m, Aset) for m in range(1, M + 1)}
    for N in range(1, M // 4 + 1):
        if all(betas[k * N] == betas[N] for k in range(2, M // N + 1)):
            return N
    return None

def check(rng, kinds, tsize, p_id, stats, examples):
    T = list(range(1, tsize + 1))
    f = Map(random_map(rng, kinds, T, p_id), T)
    ws = leak_witnesses(f, kinds)
    if not ws: stats['no leak'] += 1; return
    stats['leak'] += 1
    x0, Aset = rng.choice(ws)
    if any(is_trap(f, x, set(A)) for x, A in leak_witnesses_or_points(f, kinds)):
        stats['f itself is a trap (skipped)'] += 1; return
    cp = Copies(f, Aset)
    N = idempotent_N(cp, kinds, Aset)
    if N is None: stats['no idempotent found'] += 1; return
    stats[f'N={N}'] += 1
    for k in (1, 2, 3, 4):
        n = k * N
        h = lambda y, n=n: cp.run(y, 1, n)
        xn = h(x0)
        last = cp.blockatoms((k - 1) * N + 1, n)
        C = supp(xn) & last
        ok = is_trap(h, x0, Aset | C) and not (C & supp(x0))
        stats[f'g_{k}N trap with C = atoms of x0 g in last e-block'] += ok
        if k == 4 and not ok: examples.append((f.tbl, x0, Aset, N))
    # structure claims (1)-(3) of the idempotent run, u_j = x0 e_1 ... e_{j+1}
    u = [cp.run(x0, 1, N)]
    for j in range(1, 7): u.append(cp.run(u[-1], j * N + 1, (j + 1) * N))
    P = supp(u[1]) & supp(u[2]) - Aset
    claim2 = all((supp(u[i]) & supp(u[i + 1])) - Aset == P for i in range(1, 6))
    claim3 = all(canon_rel(u[j], Aset | P) == canon_rel(u[2], Aset | P) for j in range(2, 7))
    claim3b = all(canon_rel(u[j], Aset | P) == canon_rel(u[1], Aset | P) for j in range(1, 7))
    stats['(2) kept set constant from u_1'] += claim2
    stats['   P nonempty'] += bool(P)
    stats['   P has atoms born in the blocks (not in u_0)'] += bool(P - supp(u[0]))
    stats['   u_1 is a set with >= 2 atoms of P'] += (u[1][0][0] == 'S' and len(P & supp(u[1])) >= 2)
    stats['   u_1 has a nontrivial stabiliser'] += (u[1][0][0] == 'S' and len(supp(u[1])) >= 2)
    stats['(3) A+P type constant from u_2'] += claim3
    stats['(3b) A+P type constant from u_1'] += claim3b

def leak_witnesses_or_points(f, kinds):
    T = sorted(f.T)
    for r in range(len(T) + 1):
        for A in itertools.combinations(T, r):
            for rep in all_patterns(kinds, T):
                yield norm(rep[0], [a if a >= 0 else 5000 - a for a in rep[1]]), A

if __name__ == '__main__':
    seed, trials = int(sys.argv[1]), int(sys.argv[2])
    rng = random.Random(seed)
    KINDS = [('Z', 'bot'), ('Z', 'top'), ('T', 1), ('B', 1), ('T', 2), ('S', 2), ('B', 2), ('T', 3), ('S', 3)]
    stats, examples = Counter(), []
    for t in range(trials):
        kinds = [k for k in KINDS if rng.random() < 0.6] or [('T', 1)]
        if not any(k[0] != 'Z' for k in kinds): kinds.append(('T', 1))
        check(rng, kinds, rng.choice([1, 2, 2, 3]), rng.choice([0.3, 0.5, 0.7]), stats, examples)
    for k, v in sorted(stats.items()): print(f'{k:55s} {v}')
    for e in examples[:3]: print('FAIL', e)
