#!/usr/bin/env python3
"""The group J of Klin's note `Jingjie's Group' (original/JIngjie's-group.pdf) against the signed products of Zoo.tex,
Language 3 (aa = 1, ab = -ba), on 5 atoms: the same multiplication and the same action. Needs only Python 3."""
from itertools import combinations, permutations, product
A = range(5)
def inv(l): return sum(x > y for i, x in enumerate(l) for y in l[i + 1:]) % 2
J = [(b, S) for k in range(6) for S in combinations(A, k) for b in (0, 1)]
def odot(x, y):                                   # section 5: count the inversions of the concatenated list
    (b, S), (c, T) = x, y
    return ((b + c + inv(S + T)) % 2, tuple(sorted(set(S) ^ set(T))))
def act(x, p):                                    # section 1
    b, S = x; im = [p[a] for a in S]
    return ((b + inv(im)) % 2, tuple(sorted(im)))
def times(x, a):                                  # signed products: move the new a to its place, one sign per letter
    b, S = x
    if a in S: return ((b + len(S) - 1 - S.index(a)) % 2, tuple(c for c in S if c != a))
    return ((b + sum(c > a for c in S)) % 2, tuple(sorted(S + (a,))))
for x in J:
    for y in J:
        z = x
        for a in y[1]: z = times(z, a)
        assert odot(x, y) == ((z[0] + y[0]) % 2, z[1])
    for p in permutations(A): assert act(x, p) == (lambda z: ((z[0] + x[0]) % 2, z[1]))(
        __import__('functools').reduce(times, [p[a] for a in x[1]], (0, ())))
e = lambda a: (0, (a,))
assert all(odot(e(a), e(a)) == (0, ()) for a in A)
assert all(odot(e(a), e(b))[0] != odot(e(b), e(a))[0] for a, b in permutations(A, 2))
print('J = the signed products, with aa = 1 and ab = -ba: ok,', len(J), 'elements on 5 atoms')
