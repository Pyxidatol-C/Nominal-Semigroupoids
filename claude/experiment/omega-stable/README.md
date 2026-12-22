# MT26 over other atoms: omega-categorical omega-stable structures (2026-12-21, Claude alone)

Status: proof sketch, read by nobody else. Numbering as in `../section4-monoids/MT26-s4.tex`.
Notation: T = Th(atoms); "orbit-finite" = interpretable; r.c. = rank RM; ⫝ = nonforking independence; types over acl^eq(A) are stationary.

**Claim.** Over any omega-categorical omega-stable atoms: <Sigma> is orbit-finite iff it has no *no-return* certificate:
f in End(X), x in X, A ∋ code of X, f fixes every x' |= stp(x/A) with x' ⫝_A f, and x f_1 f_2...f_n ≠ x for all n ≥ 1,
where f_1 = f and f_j |= stp(f/A) independent from x, f_1, ..., f_{j-1}.

## Dictionary
least support -> size of some support (Lemma 1), RM (counting); atoms outside B -> x ⫝ B; A-orbit -> strong type over A;
dim, degree -> Morley rank, degree; pi with pi^e = id -> no infinite definable chains (NSOP).

## What goes through as it is
- Soundness: independent (x_i, f_i); h = f_1...f_n moves every x_i but fixes generic points, so h forks with each x_i, so RM(h/A) ≥ n.
- Fixing Lemma (stationarity). §4.1. §7. Base case (rank 0 = finite).
- §4.2 for any *coherent* strongly connected category: two morphisms X -> Y always agree on generic points, and X -> Y implies some Y -> X.
  Lemma 14, Claims 15, 16, 18, 19 only use this. Claim 18 is one line with the no-return certificate: if x f_1...f_n = x then the same holds in X/Z.

## What breaks
- Strong objects and rebasing: x^{X->Y} needs supp(x) minus supp(X) to be a canonical part of x.
- X^† finite, hence Factorisation: with V over F_q, the germs x -> x + b already form an infinite group.
- Lemma 17, Step 1 (long blocks keep or overwrite each coordinate): x -> x + c does neither. So use no-return as the definition.
- "Once generic, always generic" (§4.1) without canonicity. Example on (V\0) + {0_1, 0_2}, i = 1, 2, b ≠ 0:
  f_{b,i} : x -> x+b, b -> 0_i, 0_j -> b. Orbit-finite (5 orbits), but points leave the generic part and come back.

## The repair: tag by germs (replaces §§5-6)
1. *Germs are orbit-finite.* The germ g of f : X -> Y on a generic type is in acl^eq(x, y), y = xf, as T is one-based.
   F = acl(g) is algebraically closed in acl^eq(a), a = (x, y, X, Y), and g is determined by a and F (it is the graph of stp(xy/F)).
   F = acl(a) ∩ acl(a') for a' |= stp(a/F) with a' ⫝_F a, so F is given by tp(a, a'): finitely many possibilities up to automorphism.
   Over (N, =) this is trivial: by Claim 21 the germ of a top f : X -> Y is supported by supp(X) ∪ supp(Y).
2. For Sigma top: objects (X_0, g, Y) with g a germ X_0 -> Y, carrying a tagged copy of Y; generators (X_0, g, Y) -> (X_0, g[f], Y') for f : Y -> Y' in Sigma.
   Orbit-finite by 1. Same Morley's. No new certificates (endomorphisms are endomorphisms of Y). Every path lifts, starting at (X_0, id, X_0).
3. Coherent: g is onto on generic points, so g[h] = g' determines [h].
4. "There is a morphism X -> Y" is an equivariant quasi-order; by NSOP two objects in one orbit are never strictly ordered.
   So a path is cut into boundedly many strongly connected parts by boundedly many single generators. Apply §4.2 to each part.
In the example: over the tag b, only the point b and 0_1, 0_2 are not collapsed.
Over (N, =) this would also replace strongness, rebasing, nominalising, † and Factorisation. Optional; the user is happy with §5 on.

See `single-use.md` for single-use automata over such atoms.

## Limits
- Without omega-categoricity it is false: x -> x+1 over (Z, successor) or (C, +, ·) generates an infinite monoid with no certificate.
- Interpretable in (N, =) (equivalence relations with infinite classes, Johnson graphs, ...): nothing to prove,
  an orbit-finite set over such atoms is one over (N, =), and conversely for equivariant sets.
- No algebraicity + weak elimination of imaginaries: only N with finitely many infinite colours.
  (Coordinatisation gives a rank 1 imaginary in acl^eq(a), interalgebraic with a tuple from acl(a) = {a}; so rank 1 with trivial closure.)
- Known: omega-stable and interpretable in (Q, <) iff no vector spaces are interpretable (Lachlan's class); strictly larger than
  "interpretable in (N, =)" (arXiv 2512.21278, Thm 5.2, Remark 5.4). One-basedness: Pillay, Geometric Stability Theory.

## Tests (atoms = V over F_2, X = (V\0) + {p1,p2}, one or two orbits of generators f_b)
- `check.py one`, `check.py 7 400`, `8 400`, `9 400`: 1,335 systems. A certificate on a word of length ≤ 4 was found in 652;
  the other 683 are exactly orbit-finite (`orbits.py` enumerates the orbits). No mismatch. Rank 1 only.

## Literature for germs and tagging (searched 2026-12-22)
- *Germs of top morphisms = dominant rational maps.* Stacks project, Remark 29.50.13 (tag 0BX9): rational maps with f(U^0) = Y^0, U^0 = generic points of the components.
  This is Claim 21, with the d generic orbits as components. Theorem 33.4.1 (tag 0BXN) for varieties.
- *Model theory:* families of germs between stationary types, composed; Hrushovski's group chunk. O'Gorman, arXiv 2607.20824, treats it side by side with Weil's rational version.
- *Rank 1:* maps modulo finite sets. Cornulier, Near actions, arXiv 1901.05065, §3 (near maps; composing needs finite fibres).
- *Tagging = Tilson's derived category* of the morphism f -> [f] (Categories as algebra, JPAA 1987). Seen only through arXiv 2608.13433, Def. 49 and Thm 51:
  objects n in N, arrows n -> n·phi(m) acting on phi^{-1}(n) by m. Ours act on a copy of Y instead of the fibre.
- Nothing found that uses germs for orbit-finite automata or monoids (one search).
