#!/usr/bin/env python3
"""Known examples as (Q, gens) pairs for trapsolver.  Each constructor returns (kinds, gens, info)."""
import math


def perm_order(s):
    n = len(s)
    seen = [False] * n
    o = 1
    for i in range(n):
        if not seen[i]:
            c = 0
            j = i
            while not seen[j]:
                seen[j] = True
                j = s[j]
                c += 1
            o = o * c // math.gcd(o, c)
    return o


def L3(sigma):
    """q2-q3 note, example L3: X = A^(d) + {bot}; f_b sends tuples containing b to bot and permutes
    the coordinates of the others by sigma.  Claimed: shortest trap = ord(sigma); n = 2."""
    d = len(sigma)
    kinds = {'T': d, 'bot': 0}

    def f(b, pt):
        K, t = pt
        if K == 'bot' or b[0] in t:
            return ('bot', ())
        return ('T', tuple(t[sigma[i]] for i in range(d)))
    return kinds, [(1, f)], dict(n=2, d=d, ell=perm_order(sigma))


def L3lcm(rho1, rho2):
    """two copies T1, T2 of A^(d): f_b permutes T1-tuples avoiding b by rho1, moves T1-tuples
    containing b to T2 (same tuple), and permutes all T2-tuples by rho2.  n = 2.
    Expected: shortest trap = lcm(ord rho1, ord rho2) when ... (see report)."""
    d = len(rho1)
    kinds = {'T1': d, 'T2': d}

    def f(b, pt):
        K, t = pt
        if K == 'T1':
            if b[0] in t:
                return ('T2', t)
            return ('T1', tuple(t[rho1[i]] for i in range(d)))
        return ('T2', tuple(t[rho2[i]] for i in range(d)))
    o1, o2 = perm_order(rho1), perm_order(rho2)
    return kinds, [(1, f)], dict(n=2, d=d, ell=o1 * o2 // math.gcd(o1, o2))


def exampleC(L):
    """q2-q3 note, example C: X = A x T, T = Z_L + {iota}; n = L + 1, d = 1.
    alpha rotates Z_L and fixes iota.  beta_b at a != b: 0 -> 1, other u -> iota, iota -> iota;
    at the atom b: 0 -> 1, u -> u+2 (u != 0), iota -> 2.  Claimed: shortest trap = L^2."""
    kinds = {('u', i): 1 for i in range(L)}
    kinds[('iota', 0)] = 1

    def alpha(b, pt):
        K, t = pt
        if K[0] == 'iota':
            return pt
        return (('u', (K[1] + 1) % L), t)

    def beta(b, pt):
        K, t = pt
        a = t[0]
        if a != b[0]:
            if K == ('u', 0 % L):
                return (('u', 1 % L), t)
            return (('iota', 0), t)
        if K[0] == 'iota':
            return (('u', 2 % L), t)
        if K[1] == 0:
            return (('u', 1 % L), t)
        return (('u', (K[1] + 2) % L), t)
    return kinds, [(0, alpha), (1, beta)], dict(n=L + 1, d=1, ell=L * L)


def cycle_constants(q):
    """A + {c_0..c_{q-1}}: f_b sends b to c_0, cycles the c_v, fixes the other atoms.
    n = q + 1, d = 1.  Expected: shortest trap q, shortest trap or leak 1."""
    kinds = {('a', 0): 1}
    kinds.update({('c', v): 0 for v in range(q)})

    def f(b, pt):
        K, t = pt
        if K[0] == 'a':
            return (('c', 0), ()) if t[0] == b[0] else pt
        return (('c', (K[1] + 1) % q), ())
    return kinds, [(1, f)], dict(n=q + 1, d=1, ell=q, ellp=1)


def cycle_copies(p):
    """the cycle of objects X_0 -> X_1 -> ... -> X_{p-1} -> X_0 (copies of A + {bot}), made into a
    monoid on their disjoint union: f_b moves (i, a) to (i+1, a) for a != b, (i, b) and (i, bot)
    to (i+1, bot).  n = 2p, d = 1.  Expected: shortest trap = shortest trap or leak = p."""
    kinds = {('X', i): 1 for i in range(p)}
    kinds.update({('bot', i): 0 for i in range(p)})

    def f(b, pt):
        K, t = pt
        j = (K[1] + 1) % p
        if K[0] == 'X' and t[0] != b[0]:
            return (('X', j), t)
        return (('bot', j), ())
    return kinds, [(1, f)], dict(n=2 * p, d=1, ell=p, ellp=p)


def compose_perms(perms, d):
    """the coordinate permutation of t -> t o p_1 o ... (applied in order)"""
    s = tuple(range(d))
    for p in perms:
        s = tuple(s[p[i]] for i in range(d))
    return s


def two_cycles(perms1, perms2):
    """Two cycles of orbits C1_0..C1_{q1-1} and C2_0..C2_{q2-1}, all copies of A^(d); n = q1 + q2.
    f_b moves a C1_i-tuple t avoiding b to C1_{i+1} as t o perms1[i]; a C1-tuple containing b to
    C2_0 unchanged; a C2_i-tuple t to C2_{i+1} as t o perms2[i] (whatever b is).
    Expected: shortest trap = lcm(q1 * ord(prod perms1), q2 * ord(prod perms2))."""
    q1, q2 = len(perms1), len(perms2)
    d = len(perms1[0])
    kinds = {('C1', i): d for i in range(q1)}
    kinds.update({('C2', i): d for i in range(q2)})

    def f(b, pt):
        K, t = pt
        if K[0] == 'C1':
            if b[0] in t:
                return (('C2', 0), t)
            p = perms1[K[1]]
            return (('C1', (K[1] + 1) % q1), tuple(t[p[i]] for i in range(d)))
        p = perms2[K[1]]
        return (('C2', (K[1] + 1) % q2), tuple(t[p[i]] for i in range(d)))
    p1 = q1 * perm_order(compose_perms(perms1, d))
    p2 = q2 * perm_order(compose_perms(perms2, d))
    return kinds, [(1, f)], dict(n=q1 + q2, d=d, ell=p1 * p2 // math.gcd(p1, p2))


def chain2(m):
    """Example D_m (section 3 of the report): m copies K_0..K_{m-1} of A^(2), n = m, d = 2, one
    generator orbit with one parameter (m = 2 is the system D15 found by exhaustive search):
      K_i(x0, x1) with b not in {x0, x1}:  -> K_0(x1, b)
      K_i(x0, b):  -> K_{i+1}(x0, b) for i < m-1,   K_{m-1}(x0, b) -> K_0(b, x0)
      K_0(b, x1):  -> K_1(x1, b);    K_i(b, x1) for i >= 1: unchanged.
    Computed: ell = ell' = (m+1)(2m+1) for m = 2..7."""
    kinds = {('K', i): 2 for i in range(m)}

    def f(b, pt):
        K, t = pt
        i = K[1]
        b = b[0]
        x0, x1 = t
        if b == x1:
            return (('K', i + 1), t) if i < m - 1 else (('K', 0), (x1, x0))
        if b == x0:
            return (('K', 1 % m), (x1, x0)) if i == 0 else pt
        return (('K', 0), (x1, b))
    return kinds, [(1, f)], dict(n=m, d=2, ell=(m + 1) * (2 * m + 1))
