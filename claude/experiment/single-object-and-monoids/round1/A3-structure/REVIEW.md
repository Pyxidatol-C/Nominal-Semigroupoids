# Review of A3 (where categories are forced; can monoids come back?)

Line numbers refer to claude/v5/MT26.tex (as of commit 6d9b841).
My scripts are in `review-checks/`. They are pure Python, each runs in under 1 s, and none reuses A3's code.

## Verdicts

| claim | verdict | in one line |
|---|---|---|
| C1 f -> f/X is a homomorphism | confirmed | Re-derived. Also tested on random maps fixing G (2000 pairs), and it fails as soon as g moves G (the note at 1196). |
| C2 Claim 11 in eight lines | confirmed | Re-derived step by step against Def 4, Def 5, Fixing Lemma (a) and the Transfer Lemma. |
| C3 which reductions keep a monoid | confirmed | One wrong qualifier in the §6 row (see below). |
| C4 what becomes trivial for one object | confirmed | Every line range checked. Two small points below. |
| C5 sink encoding preserves traps, leaks, orbit-finiteness | confirmed | One case of E2 is left implicit, and it is easy to fill. Tested on the t_ab category. |
| C6 the encoding raises mu | confirmed | Every number reproduced by brute force over Sym(7). "Degrees add up" is not exact, and the last sentence overreaches. |
| C7 nu = max mu(Xf) | confirmed (precise part) | Claims 16-17 fail under nu (checked). "Has to work on the images" is a judgement. |
| C8 idempotent powers, local monoids | confirmed (positive facts) | The obstruction is argued, not shown to be unavoidable. |
| C9 the user's (a) fails | confirmed | Reproduced independently, pools 5-7, and by hand. |
| C10 the user's (b) fails | confirmed | (b2) checked against Claim 12 (1453-1454) and Claim 26 (2404-2406). |
| C11 Green / Rees | unclear | A heuristic, and labelled as one. Not checkable as stated. |
| C12 no stage returns to monoids | unclear | A conjecture, and labelled as one. Its route-by-route support is mostly sound (see Headline). |

## Corrections and caveats

1. **C3, §6 row.**
   - The report says that for a non-strong X the notes' Σ~ adds {a} x X -> {b} x X with a ≠ b.
   - That happens for **every** X with |supp X| ≥ 2, strong or not: Σ~ (2212-2220) takes all pairs of enumerations.
   - For a strong X, {a} x X and {b} x X lie in different orbits, so Σ~ even leaves "one orbit of objects".
   - The fix stands as stated: keep only the diagonal a = b. Lemma 23 (a)-(c) keep their proofs for a discrete category.
2. **C5, E2 (⇒).** The text writes "where h : X -> Y", which quietly assumes dom h = X. The case dom h = X' ≠ X needs one more line:
   - supp X' ⊆ supp(h^), because {X'} x X' = {u : u h^ ≠ ⊥} is supp(h^)-supported.
   - If supp X ⊆ A, every point of Orbit_A((X, x)) lies in the X-component, so h^ sends it to ⊥.
   - Otherwise a generic (X^π, x^π) has an atom of supp(X)^π outside supp(h^) ⊇ supp X', so X^π ≠ X' and again h^ sends it to ⊥.
   - So A ⊇ supp X and dom h = cod h = X, as claimed.
   - Checked on the t_ab category (margin 1679-1699): h^ for h = t_ab t_bc t_ca is a trap and a leak witnessed by ((a,b), {a}) and by ((a,b), {a,5}), and by none of ((a,b), ∅), ((a,b), {b}), ((a,b), {5}).
3. **C6 / E3.**
   - "deg U sums over the objects" should read: deg U is a sum over the **orbits** of objects Y with |supp Y| + dim Y = dim U, and each such orbit contributes the number of Stab(Y)-orbits of its top-dimensional points.
   - For a strong Y that number is deg Y. For a non-strong Y it can be smaller.
     - Computed: X = {a,b} x (A \ {a,b,c}) has mu = (1,2) relative to {a,b,c}, but its encoding has mu = (4,1), because (a b) merges the two lines.
   - "mu(Σ^) ≥ mu(Σ)" still holds. If dim U = max dim Y, then every object of that dimension has |supp Y| = 0, so it is equivariant (hence strong), and the degrees of those objects add exactly.
   - "So the induction cannot be run inside monoids" is shown only for this encoding. Say "via this encoding".
4. **C7.**
   - Proved: q_abc is nu-top for every abc. q_abc q_a'b'c' is nu-low when a' ≠ b (image of at most 2 points) and nu-top when a' = b (image L_a'b'c'). So the analogue of Claim 17 fails.
   - q_abc sends Gen_{abc} A^(2) to the single point (b,a), so Claim 16's criterion has no analogue.
   - "Has to work on the images, which is Γ' again" is a judgement, not a proof.
5. **C8.**
   - Re-derived: periodicity (finitely many supp(f)-supported maps X -> X); eMe acting faithfully on Xe; the local divisor acting faithfully on Xc by z -> zy (well defined); trap transfer through the inclusions.
   - The "generation" obstruction says that the natural approach does not close. It does not show that no approach closes.
6. **C4, small points.**
   - The remaining case of Claim 11 carries **four** margin figures (1202-1214, 1228-1305, 1335-1357, 1378-1405), not two.
   - The t_ab cautionary note (1679-1699) is the notes' only illustration that Lemma 14 needs traplessness. For one object, the note does not vanish: del_a takes its place, being semi-canonical, not canonical, and a trap (margin 1585-1588).
   - "Simon's induction on distinct †-prefixes remains, even for a finite group" is a judgement, not a proof. I agree with it: without inverses in the monoid, first-return blocks are unbounded.
7. **Answer, item 2.** The label "[proved, route by route]" is too strong. More accurate:
   - proved for (a) (C9), (b) (C10), the sink encoding (C6) and nu (C7, Claims 16-17);
   - argued for local monoids (C8) and for one image per orbit;
   - heuristic for Rees (C11).

## Is the headline supported?

Yes, with the label fix in item 7.
- "The theorem can be stated for monoids on one equivariant object, and the category version follows from it": this follows from C5 (E1 and E2, both directions, with the case in item 2 added).
- "§7 is the only reduction that leaves 'monoid on one object'": this follows from C3. §4.1 needs only Z = X, §5's blocks Δ_{X†} are endomorphisms, and §6 is vacuous.
- "Once §7 has made a category, no later stage of the present proof returns to a monoid": this is supported.
  - §4.1, §5 and §6 preserve one-orbit categories but never collapse them.
  - The sink encoding raises mu. Computed: (2,1) to (4,1) for {q_abc}, and (1,2) = mu(Σ) for A_1 + A_2.
- "No route at all exists" is rightly left as a conjecture.
- The practical advice is sound: present §4-6 for one equivariant object first, where f -> f/X is a homomorphism and Claim 11 is short. Then explain that §7 hands §4 one-orbit categories with non-endomorphisms: {q_abc} gives the L_abc category (margin 2287-2291).

## Independent checks (all reproduce A3's numbers)

- **check_mu.py.** A-orbits by brute force over all permutations of a 7-atom pool that fix A. No point has more than 4 atoms and |A| ≤ 3, so every orbit is realised.

  | set | mu |
  |---|---|
  | A^(2) | (2,1) |
  | L_012 relative to {0,1,2} | (1,1) |
  | encoding of Γ' for {q_abc} | (4,1) |
  | {0} x A relative to {0} | (1,1) |
  | encoding of the m_bc category | (2,1) |
  | {a, ⊥} relative to {a} | (0,2) |
  | encoding of the images {a, ⊥} | (1,2) |
  | A + ⊥ | (1,1) |
  | A_1 + A_2 | (1,2) |
  | A_1 | (1,1) |
  | encoding of A_1 + A_2 + ⊥ | (1,2) |
  | the non-strong example in item 3 | deg 2, encoding (4,1) |

- **check_conj.py**, pools 5, 6, 7. This is the m_bc category.
  - The category has exactly one morphism per ordered pair of objects (2 orbits) and no non-identity endomorphisms.
  - Choice 2 (transport along (0 b)) extends rebasing. Its conjugated monoid has n! elements with maximum support n, and ψ_12 = (0 1 2).
  - (0 1 2) is a trap witnessed by ((0,1), {0}), and ψ_02 = (0 2) is a leak witnessed by ((0,2), {0}). Both are checked as in Def 5, at a generic point over the computed support.
  - Choice 1 (φ_b = m_0b) makes every conjugate the identity.
- **check_encoding.py.**
  - Item 2 above (E2 on the t_ab category).
  - The homomorphism test of C1.
  - On a 7-atom pool: q_abc has image L_abc; q_a'b'c' sends L_abc to at most 2 points when a' ≠ b, and onto L_a'b'c' when a' = b; and q_012 sends Gen_{012} A^(2) to {(1,0)}.
