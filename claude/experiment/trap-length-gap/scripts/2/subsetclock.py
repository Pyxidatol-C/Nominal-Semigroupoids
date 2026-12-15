"""Subset-clock dynamics (exploration for 2-upper-bounds.md, section 3).

Model: Q = A^(d) + {bot}.  For each m-set C of atoms (m = d - k) a generator f_C:
  if C is not contained in u: u -> bot;
  else let N = positions of the atoms of u outside C (a k-set of positions);
  move those atoms, in their relative order, to the positions nxt[N], and the
  atoms of C, in their relative order, to the remaining positions.
Plus a killing copy g_{C,b} = f_C on tuples avoiding b, bot on tuples containing b.

A trap = a closed walk of the y-run (y0 = visible atoms P plus k' >= 1 free atoms,
|P| = d - k' >= m), each step using some m-subset C of P.  This script computes,
for each k' in 1..k, the length of the shortest closed walk over all start states.

usage: python3 subsetclock.py d k [order]   order in {colex, revdoor, random:SEED}
"""
import sys, itertools, random
from collections import deque

def colex_cycle(d, k):
    subs = list(itertools.combinations(range(d), k))
    subs.sort(key=lambda s: sorted(s, reverse=True))
    return subs

def revdoor(d, k):
    # revolving door Gray code (Nijenhuis-Wilf), recursive
    def R(n, k):
        if k == 0: return [()]
        if k == n: return [tuple(range(n))]
        return R(n - 1, k) + [s + (n - 1,) for s in reversed(R(n - 1, k - 1))]
    return R(d, k)

def make_next(d, k, order):
    if order == 'colex': cyc = colex_cycle(d, k)
    elif order == 'revdoor': cyc = revdoor(d, k)
    elif order.startswith('random'):
        seed = int(order.split(':')[1]); cyc = list(itertools.combinations(range(d), k))
        random.Random(seed).shuffle(cyc)
    nxt = {}
    for i, s in enumerate(cyc): nxt[tuple(sorted(s))] = tuple(sorted(cyc[(i + 1) % len(cyc)]))
    return nxt

def step(state, C, d, nxt):
    """state: tuple of length d; entries are visible labels 0..p-1 or 'F' markers (F0,F1,..)."""
    N = tuple(i for i in range(d) if state[i] not in C)
    S = tuple(i for i in range(d) if state[i] in C)
    N2 = nxt[N]
    S2 = tuple(i for i in range(d) if i not in N2)
    new = [None] * d
    for a, b in zip(N, N2): new[b] = state[a]
    for a, b in zip(S, S2): new[b] = state[a]
    return tuple(new)

def shortest_cycle(d, k, kp, nxt, maxlen=10**9):
    m = d - k; p = d - kp
    labels = list(range(p)) + ['F%d' % i for i in range(kp)]
    Cs = [frozenset(c) for c in itertools.combinations(range(p), m)]
    # states: arrangements with free atoms in increasing order (relative order of free atoms is invariant)
    best = None
    seen_global = set()
    for perm in itertools.permutations(range(d)):
        st = [None] * d
        for lab, pos in zip(labels, perm): st[pos] = lab
        st = tuple(st)
        fr = [x for x in st if isinstance(x, str)]
        if fr != sorted(fr): continue
        # BFS from st for a return to st
        dist = {st: 0}; q = deque([st]); found = None
        while q:
            u = q.popleft()
            if best is not None and dist[u] + 1 >= best: break
            for C in Cs:
                v = step(u, C, d, nxt)
                if v == st: found = dist[u] + 1; break
                if v not in dist: dist[v] = dist[u] + 1; q.append(v)
            if found: break
        if found and (best is None or found < best): best = found
    return best

if __name__ == '__main__':
    d = int(sys.argv[1]); k = int(sys.argv[2]); order = sys.argv[3] if len(sys.argv) > 3 else 'colex'
    nxt = make_next(d, k, order)
    from math import comb
    print('d=%d k=%d m=%d order=%s  C(d,k)=%d' % (d, k, d - k, order, comb(d, k)))
    for kp in range(1, k + 1):
        print('  free atoms k\'=%d (visible p=%d): shortest closed walk = %s' % (kp, d - kp, shortest_cycle(d, k, kp, nxt)))
