# Claim 12's exit sets in <Delta> = <e_bc, p_a, p'_a> on X = A^(2) + A + {T}, on an explicit pool of atoms.
# Exit sets live in L = A + {T}; Y_i = { x in L : x f_1 ... f_i is a pair }.
import random, itertools
from ex import e, p, pp

POOL = list(range(8))                    # parameters drawn from 0..5, so atoms 6, 7 stay generic
L = [('A', (c,)) for c in POOL] + [('T', ())]

def run(word):
    """word: list of (rule, params). Returns the list of exit sets Y_0..Y_n and the composite on L."""
    Ys = []
    cur = {x: x for x in L}
    Ys.append(frozenset(x for x in L if cur[x][0] == 'P'))
    for rule, params in word:
        cur = {x: rule(params, y) for x, y in cur.items()}
        Ys.append(frozenset(x for x in L if cur[x][0] == 'P'))
    return Ys, cur

def show(Y):
    return sorted(('T' if x[0] == 'T' else str(x[1][0])) for x in Y)

if __name__ == '__main__':
    a, b, c, a2 = 0, 1, 2, 3
    word = [(p, (a,)), (e, (b, c)), (p, (a2,))]
    Ys, comp = run(word)
    print('word p_a e_bc p_a\' with a=0, b=1, c=2, a\'=3; pool atoms 0..7 plus T')
    for i, Y in enumerate(Ys):
        print('  Y_%d =' % i, show(Y))
    print('  composite on L:', {('T' if x[0] == 'T' else x[1][0]): y for x, y in comp.items()})
    # longest strict chains, exhaustive up to length 4 with parameters in 0..3, random longer words
    letters = [(e, bc) for bc in itertools.permutations(range(4), 2)] + \
              [(p, (x,)) for x in range(4)] + [(pp, (x,)) for x in range(4)]
    best = 0
    for n in range(1, 5):
        for w in itertools.product(letters, repeat=n):
            Ys, _ = run(list(w))
            t = sum(1 for i in range(n) if Ys[i] != Ys[i + 1])
            best = max(best, t)
    print('max number of strict steps Y_i < Y_{i+1}, all words of length <= 4 over params 0..3:', best)
    letters6 = [(e, bc) for bc in itertools.permutations(range(6), 2)] + \
               [(p, (x,)) for x in range(6)] + [(pp, (x,)) for x in range(6)]
    random.seed(1)
    best = 0
    for _ in range(100000):
        n = random.randint(1, 12)
        w = [random.choice(letters6) for _ in range(n)]
        Ys, _ = run(w)
        best = max(best, sum(1 for i in range(n) if Ys[i] != Ys[i + 1]))
    print('same, 100000 random words of length <= 12 over params 0..5:', best)
