#!/usr/bin/env python3
"""perm_machine.py -- the permutation-machine monoid P_m(Phi) of report 1, section 2.

Q = I + M,  I = {(b; init)} (kind 'I', arity 1),  M = A^(m+1) (kind 'M': (b; t_1..t_m)).
One generator orbit f_{p, c}, (p, c_1..c_m) in A^(m+1):
  (b; init)  -> (b; c o tau0)                  if b = p,   else unchanged;
  (b; t)     -> (b; c o Phi(rho))  if b = p and t = c o rho for a permutation rho;
             -> (b; t)             if b != p and t = c;
             -> (b; init)          otherwise.
Here (c o rho)_i = c_{rho(i)}, tau0 = path[0], Phi(path[i]) = path[i+1], Phi(id) = id, where
path is an enumeration of a subset of Sym(m) ending at id (a Hamiltonian path when it lists all
of Sym(m)); permutations not on the path are sent to tau0 (any choice != id works).

Claim (report, Theorem 1): l = (length of path) = |path|, and there is no leak.
Run:  python3 perm_machine.py [m ...]     (default: m = 1 2 3)
"""
import itertools, sys
from exact import shortest

def lex_path(m):
    """all of Sym(m), lexicographic order, rotated so that it ends at the identity."""
    P = list(itertools.permutations(range(m)))
    idt = tuple(range(m))
    P.remove(idt)
    return P + [idt]

def machine(m, path):
    idt = tuple(range(m))
    assert path[-1] == idt and len(set(path)) == len(path)
    nxt = {path[i]: path[i + 1] for i in range(len(path) - 1)}
    nxt[idt] = idt
    tau0 = path[0]
    def Phi(rho):
        return nxt.get(rho, tau0)
    kinds = {'I': 1, 'M': m + 1}
    def f(b, pt):
        p, c = b[0], b[1:]
        K, t = pt
        if K == 'I':
            return ('M', (t[0],) + tuple(c[tau0[i]] for i in range(m))) if t[0] == p else pt
        ident, reg = t[0], t[1:]
        if ident == p:
            pos = {a: j for j, a in enumerate(c)}
            if all(a in pos for a in reg):
                rho = tuple(pos[a] for a in reg)          # reg = c o rho
                r2 = Phi(rho)
                return ('M', (ident,) + tuple(c[r2[i]] for i in range(m)))
            return ('I', (ident,))
        if reg == c:
            return pt
        return ('I', (ident,))
    return kinds, [(m + 1, f)]

def machine_cat(m, path):
    """The category version (report 1, section 4): the object X_C for one m-set C of atoms
    (here C = {900, ..., 900+m-1}, kept fixed: the category is the disjoint union over C of these
    monoids, one orbit of objects).  Points (b; init) and (b; t) with t an ordering of C, b not in C:
    K = m, d = 1, n = 2.  Generators f_{p,c} for p not in C and c an ordering of C (other parameter
    tuples are not generators: the rule returns None)."""
    C = tuple(900 + i for i in range(m))
    kinds, gens = machine(m, path)
    (p, f), = gens
    def g(b, pt):
        if set(b[1:]) != set(C):
            return None
        return f(b, pt)
    shapes = [('I', (None,))] + [('M', (None,) + o) for o in itertools.permutations(C)]
    orders = list(itertools.permutations(C))
    def pgen(allowed, nonR, fresh):
        # p: any atom outside C (an allowed one, a non-R one of the state, or one fresh atom)
        ps = [a for a in allowed if a not in C] + list(nonR) + [fresh[0]]
        return [(q,) + o for q in ps for o in orders]
    return kinds, [(p, g, pgen)], C, shapes

if __name__ == '__main__':
    if sys.argv[1:2] == ['cat']:
        for m in [int(a) for a in sys.argv[2:]] or [1, 2, 3]:
            path = lex_path(m)
            kinds, gens, C, shapes = machine_cat(m, path)
            r = shortest(kinds, gens, consts=C, shapes=shapes)
            rl = shortest(kinds, gens, leaks=True, consts=C, shapes=shapes)
            print('category version: K=%d  d=1  n=2  |path|=%d  ->  trap length %s (mode %s, x=%s, A=%s), leak length %s'
                  % (m, len(path), r['length'], r.get('mode'), r.get('x'), r.get('A'), rl['length']), flush=True)
        sys.exit()
    ms = [int(a) for a in sys.argv[1:]] or [1, 2, 3]
    for m in ms:
        path = lex_path(m)
        kinds, gens = machine(m, path)
        r = shortest(kinds, gens)
        rl = shortest(kinds, gens, leaks=True)
        print('m=%d  d=%d  n=2  |path|=%d  ->  trap length %s (mode %s, x=%s, A=%s), leak length %s'
              % (m, m + 1, len(path), r['length'], r.get('mode'), r.get('x'), r.get('A'), rl['length']), flush=True)
