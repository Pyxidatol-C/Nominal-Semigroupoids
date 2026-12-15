#!/usr/bin/env python3
"""Referee re-encoding of report 1's clock-and-counter monoid (1-lower-bounds.md, section 3.1),
written from the report's table, nothing imported from scripts/1.

Q = R + Cl + D,  R, Cl = A^(m+1) as (b; t_1..t_m),  D = {(b; *)} = A.
psi = (psi_0..psi_{P-1}) distinct permutations of {0..m-1} (the report asks: non-identity, P >= 3),
Psi(psi_k) = psi_{k+1 mod P}.  One generator orbit f^lam_{p,c} per lam in Lambda, params (p, c).
First applicable row:
  D : (b; *)                                   unchanged
  R1: (b; t) in R, t != c                      -> (b; *)
  R2: (b; c) in R, b != p or lam != psi_0      unchanged
  R3: (b; c) in R, b = p and lam = psi_0       -> (b; c o psi_2) in Cl
  C1: (b; c o lam) in Cl                       -> (b; c o Psi(lam)) in Cl
  C2: (b; c o s) in Cl, b = p, s in Lambda - {lam} -> (b; c o Psi^e(s)), e = 2 if lam = psi_0 else 1
  C3: (b; t) in Cl otherwise                   -> (b; c) in R
Convention t o rho = (t_rho(1), .., t_rho(m)).

C3 is ill-defined when the identity b is one of the atoms of c (then (b; c) has a repeated atom).
c3 = 'literal' returns that ill-formed tuple (so check_rule fails), c3 = 'D' repairs it by sending
such points to (b; *) in D, c3 = 'R?' is not offered.
"""
import itertools


def comp(c, rho):
    return tuple(c[rho[i]] for i in range(len(rho)))


def clock_machine(m, cycle, c3='D'):
    P = len(cycle)
    assert len(set(cycle)) == P and P >= 1
    idx = {s: k for k, s in enumerate(cycle)}
    kinds = {'R': m + 1, 'Cl': m + 1, 'D': 1}

    def make(lam):
        k_lam = idx[lam]

        def f(bp, pt):
            p, c = bp[0], tuple(bp[1:])
            K, t = pt
            if K == 'D':
                return pt
            b, reg = t[0], tuple(t[1:])
            if K == 'R':
                if reg != c:
                    return ('D', (b,))                                   # R1
                if b != p or k_lam != 0:
                    return pt                                            # R2
                return ('Cl', (b,) + comp(c, cycle[2 % P]))              # R3
            # K == 'Cl'
            if reg == comp(c, lam):
                return ('Cl', (b,) + comp(c, cycle[(k_lam + 1) % P]))    # C1
            if b == p and set(reg) == set(c):
                s = tuple(c.index(a) for a in reg)                       # reg = c o s
                if s in idx and s != lam:
                    e = 2 if k_lam == 0 else 1
                    return ('Cl', (b,) + comp(c, cycle[(idx[s] + e) % P]))  # C2
            if b in c and c3 == 'D':
                return ('D', (b,))                                       # repaired C3
            return ('R', (b,) + c)                                       # C3
        return f
    gens = [(m + 1, make(lam)) for lam in cycle]
    return kinds, gens


def lemma4_word(m, cycle):
    """Lemma 4: g_i = f^{lam_i}_{b,c}, lam_i = psi_{i mod P}, i = 1..P^2, b = 0, c = (1..m)."""
    P = len(cycle)
    bp = tuple(range(m + 1))
    word = [(i % P, bp) for i in range(1, P * P + 1)]
    x = ('R', bp)
    A = set(range(1, m + 1))
    return word, x, A


def nonid_cycle(m, P):
    ident = tuple(range(m))
    return [s for s in itertools.permutations(range(m)) if s != ident][:P]


def any_cycle(m, P, start_with_id=False):
    """P distinct permutations, identity allowed (first or last)"""
    ident = tuple(range(m))
    rest = [s for s in itertools.permutations(range(m)) if s != ident]
    lst = ([ident] + rest) if start_with_id else (rest + [ident])
    return lst[:P] if start_with_id else lst[-P:] if P <= len(lst) else None
