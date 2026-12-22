# <Delta'> orbit counts for the cancelling variant (blocks = Sigma Sigma) and the two-label automaton (blocks = Sigma)
import itertools
from eng import points
from autos import cancel, d0, d1
def run(n, rules, two_letter_blocks):
    P, idx = points(n, True)
    tab = [tuple(idx[r((a,), p)] for p in P) for r in rules for a in range(n)]
    comp = lambda f, g: tuple(g[i] for i in f)
    blocks = [comp(f, g) for f in tab for g in tab] if two_letter_blocks else tab
    Q = [('T',)] + [('L', a) for a in range(n)] + [('B',)]; qi = {q: i for i, q in enumerate(Q)}
    quot = lambda f: tuple(qi[('B',)] if q[0] == 'B' or P[f[idx[q]]][0] == 'P' else qi[P[f[idx[q]]]] for q in Q)
    D = set(quot(f) for f in blocks)
    M = {tuple(range(len(Q)))}; fr = list(M)
    while fr:
        nx = []
        for f in fr:
            for g in D:
                h = tuple(g[i] for i in f)
                if h not in M: M.add(h); nx.append(h)
        fr = nx
    perms = []
    for pi in itertools.permutations(range(n)):
        perms.append([qi[q if q[0] != 'L' else ('L', pi[q[1]])] for q in Q])
    left = set(M); k = 0
    while left:
        f = left.pop(); k += 1
        for Pm in perms:
            h = [0] * len(Q)
            for i in range(len(Q)): h[Pm[i]] = Pm[f[i]]
            left.discard(tuple(h))
    return len(M), k
for n in (4, 5, 6):
    print('pool', n, "cancel <Delta'> (size, orbits):", run(n, [cancel], True), "| two-label <Delta'>:", run(n, [d0, d1], False))
