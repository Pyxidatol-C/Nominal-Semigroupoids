#!/usr/bin/env python3
"""clock_machine.py -- the clock-and-counter monoid of report 1, section 3 (Theorem 2).

Q = R + Cl + D:  R, Cl = A^(m+1) as (b; t_1..t_m),  D = {(b; *)} = A.   n = 3, d = m + 1.
psi = (psi_0, ..., psi_{P-1}): distinct non-identity permutations of {0..m-1} (the clock cycle),
Psi(psi_k) = psi_{k+1 mod P}.  Generator orbits f^(lam)_{p,c}, one for each lam in the cycle,
(p, c) in A^(m+1):
  D : unchanged
  R1: (b; t) in R, t != c                      -> (b; *) in D
  R2: (b; c) in R, b != p or lam != psi_0     -> unchanged
  R3: (b; c) in R, b = p and lam = psi_0      -> (b; c o psi_2) in Cl
  C1: (b; c o lam) in Cl                      -> (b; c o Psi(lam))
  C2: (b; c o s) in Cl, b = p, s in cycle, s != lam -> (b; c o Psi^e(s)), e = 2 if lam = psi_0 else 1
  C3: other (b; t) in Cl                      -> (b; c) in R
Claim (Theorem 2): l = P^2, no leaks (P >= 3).
Category version ('cat'): the register is an ordering of the object's tag set C: K = m, d = 1, n = 3.

Run:  python3 clock_machine.py cat m P [P ...]     (category version, fast)
      python3 clock_machine.py mon m P [P ...]     (monoid version, slow for m = 3)
"""
import itertools, sys
from exact import shortest

def comp(t, s):
    return tuple(t[s[i]] for i in range(len(s)))

def machine(m, cycle):
    P = len(cycle)
    assert P >= 3 and len(set(cycle)) == P and tuple(range(m)) not in cycle
    idx = {s: k for k, s in enumerate(cycle)}
    kinds = {'R': m + 1, 'Cl': m + 1, 'D': 1}
    gens = []
    for lam in cycle:
        def f(b, pt, lam=lam):
            p, c = b[0], b[1:]
            K, t = pt
            if K == 'D':
                return pt
            ident, reg = t[0], t[1:]
            if K == 'R':
                if reg != c:
                    return ('D', (ident,))
                if ident == p and idx[lam] == 0:
                    return ('Cl', (ident,) + comp(c, cycle[2 % P]))
                return pt
            # K == 'Cl'
            if reg == comp(c, lam):
                return ('Cl', (ident,) + comp(c, cycle[(idx[lam] + 1) % P]))
            if ident == p:
                pos = {a: j for j, a in enumerate(c)}
                if all(a in pos for a in reg):
                    s = tuple(pos[a] for a in reg)        # reg = c o s
                    if s in idx and s != lam:
                        e = 2 if idx[lam] == 0 else 1
                        return ('Cl', (ident,) + comp(c, cycle[(idx[s] + e) % P]))
            return ('R', (ident,) + c)
        gens.append((m + 1, f))
    return kinds, gens

def machine_cat(m, cycle):
    C = tuple(900 + i for i in range(m))
    kinds, gens = machine(m, cycle)
    gens2 = []
    for p, f in gens:
        def g(b, pt, f=f):
            if set(b[1:]) != set(C):
                return None
            return f(b, pt)
        gens2.append((p, g))
    orders = list(itertools.permutations(C))
    shapes = [('D', (None,))] + [(K, (None,) + o) for K in ('R', 'Cl') for o in orders]
    def pgen(allowed, nonR, fresh):
        ps = [a for a in allowed if a not in C] + list(nonR) + [fresh[0]]
        return [(q,) + o for q in ps for o in orders]
    gens2 = [(p, g, pgen) for (p, g) in gens2]
    return kinds, gens2, C, shapes

def a_cycle(m, P):
    """the first P non-identity permutations in lexicographic order"""
    return [s for s in itertools.permutations(range(m)) if s != tuple(range(m))][:P]

if __name__ == '__main__':
    mode, m = sys.argv[1], int(sys.argv[2])
    for P in [int(a) for a in sys.argv[3:]]:
        cyc = a_cycle(m, P)
        if mode == 'cat':
            kinds, gens, C, shapes = machine_cat(m, cyc)
            r = shortest(kinds, gens, consts=C, shapes=shapes)
            rl = shortest(kinds, gens, leaks=True, consts=C, shapes=shapes)
        else:
            kinds, gens = machine(m, cyc)
            r = shortest(kinds, gens)
            rl = shortest(kinds, gens, leaks=True)
        print('%s m=%d P=%d (expect %d): trap %s (mode %s, x=%s, A=%s), leak %s'
              % (mode, m, P, P * P, r['length'], r.get('mode'), r.get('x'), r.get('A'), rl['length']), flush=True)
