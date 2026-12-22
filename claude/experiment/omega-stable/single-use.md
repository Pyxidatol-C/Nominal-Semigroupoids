# Single-use automata vs orbit-finite monoids over other atoms (2026-12-22, Claude alone)

Question: does Theorem 5 of Bojanczyk-Stefanski (arXiv 1907.10504) survive over omega-categorical omega-stable atoms? One-way automata only.
Status: sketch, read by nobody else, not tested. SU = single-use as in Def. 7 of Stefanski's thesis (arXiv 2406.18934):
registers hold atoms of letters; relations are tested by consuming their arguments.

## 1. SU => orbit-finite monoid: every oligomorphic structure
A composite of transition functions is a decision tree. Each non-static test consumes a register, so depth ≤ #registers,
and each node mentions boundedly many parameters. So supports are bounded.

## 2. The converse is false with tests only
- *V over F_2.* L = {v_1...v_n : sum = 0} is recognised by the orbit-finite monoid (V, +). A state is supported by k letters.
  Take n > k independent letters and pi fixing those k letters but not the sum: w and w^pi reach the same state, but the letter that completes w does not complete w^pi.
- *Trivial geometry too.* Atoms (a,b,s), a, b in N, s in Z/2, with only the partial composition (a,b,s)(b,c,t) = (a,c,s+t) visible. Interpretable in (N,=).
  L = closed paths composing to an identity. Automorphisms s -> s + phi(a) - phi(b) flip one unremembered edge, same argument.

## 3. What the monoid => automaton proof needs
- J-height finite: "infix" is an equivariant quasi-order, so NSOP. (Fails over (Q, <): footnote 9 of the paper, max.)
- Eggbox Lemma, locality of smoothness: any oligomorphic atoms, since the powers of m lie in dcl(m), a finite set in the given sort.
- Smooth products: s_i s_{i+1} in J iff L(s_i) ∩ R(s_{i+1}) contains an idempotent e_i; it is unique, so definable from s_i, s_{i+1} (no choice).
  s_2...s_{k-1} is then a composite e_1 -> e_2 -> ... -> e_{k-1} in the orbit-finite groupoid of J (objects: idempotents).
  Over (N,=) orbit-finite groups are finite, so a finite state does this. In general vertex groups are infinite (V), abelian-by-finite.
- Representing elements of M by tuples of atoms, and uniformisation. Fine over (N,=) and V (acl(A c) meets every nonempty A-definable set, c long enough);
  fails e.g. for an equivalence relation with infinite classes.

## 4. The fix, for V: allow r := r + λ r' (consumes r')
- => still holds: every test and output is a linear combination of disjoint sets of registers plus one parameter.
- <=: trivialise the groupoid with constants; the vertex group is a finite group acting on V^m; keep the finite part in the state and add up (translated) vectors.
  Output the product only at the end of a block: outputting all prefix sums is not single-use ("some prefix sums to 0" has a trap).
  Believed, not written out.

## 5. In general
- Composition in orbit-finite groupoids has to be a primitive, but not all of them at once.
  On V × Z/2 let sigma swap the copies except at 0. Addition and its conjugate by sigma give f_b = tau'_b tau_b: identity except (0,i) <-> (0,1-i), (b,i) <-> (b,1-i).
  This is a trap. So a good syntactic list is unclear.
- Semantic version: "recognised by a certificate-free (trapless) automaton iff by an orbit-finite monoid" holds wherever the completeness theorem does:
  => transition monoid; <= M acting on itself by right multiplication.
  The thesis (start of §2.2) lists a semantic definition of single-use functions beyond polynomial orbit-finite sets as open.
