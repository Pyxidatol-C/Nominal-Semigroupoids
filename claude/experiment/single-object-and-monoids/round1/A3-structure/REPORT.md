# A3: where categories are forced, and can monoids come back?

Line numbers refer to claude/v5/MT26.tex (as of commit 6d9b841).
Tags: [proved] (the proof is given here), [computed] (the script and pool are named), [conjectured].

## Answer

1. **The theorem can be stated for monoids.** [proved, (ii)]
   - Encode a category as one monoid: the objects' points, each tagged with its object, plus a sink.
   - This preserves traps, leaks and orbit-finiteness, both ways.
   - So Theorem 7 for monoids on one equivariant object is equivalent to Theorem 7 for categories.
2. **The proof cannot return to monoids at any stage by the routes examined.** [proved, route by route; that no route exists at all is conjectured]
   - §4.1, §4.2, §5 and §6 all keep "monoid on one object", whether equivariant or C-supported. §7 is the only reduction that leaves it.
   - The reason is intrinsic. In §7 the Morley's drops only because each image Xg is measured against its own support.
   - One object cannot hold all the images of an orbit of low elements. Either it stores their supports in its points, and mu goes up (from (2,1) to (4,1) in the notes' own q_abc example), or it forgets them (their union), and nothing drops.
3. **What one object buys.** [proved, (i)]
   - §4 loses Definition 8, Lemma 9 and the remaining case of Claim 11 (1188-1434, the "astuce"). It also loses Step 2 of Lemma 14, and Claim 12 loses its third stage.
   - §6 disappears.
   - The categorical proofs are still needed, though. A §7 call hands §4 one-orbit categories that have non-endomorphisms: §7 applied to the monoid {q_abc} on A^(2) produces the L_abc category of §4 (margin 2287-2291, 985-1023).
   - So the monoid case can serve as a warm-up ("special case first"), not as a replacement.

## (i) Which reductions keep a monoid

"C-supported monoid" means: Σ ⊆ End(X), with X and Σ both C-supported, and C = supp(X) (anchored).
- [proved] This is the same thing as an equivariant *discrete* one-orbit category, that is, one with endomorphisms only.
  - Tag X with an enumeration c of C. Then {c} x X is strong.
  - Close under Aut(A): the objects ({c} x X)^π form one orbit, and End(({c} x X)^π) is a copy of ⟨Σ⟩^π.
  - This is the Σ^C construction of fs-generators/VERDICT.md.

| reduction | one equivariant object | C-supported (anchored) | why |
|---|---|---|---|
| §4.1 X/Z | kept | kept | Only Z = X is needed (Claim 12 uses Z = X_n = X_0). Δ' = {f/X} is a monoid on X/X, with supp(X/X) = supp X = C (1109). |
| §4.2 Lemma 14 | kept | kept | No new morphisms. |
| §5 dagger + Factorisation | kept | kept | Δ_{X†} ⊆ End(X) (2120). |
| §6 nominalising | kept (vacuous) | kept, **if** one fixes one enumeration | The notes' Σ~ (2212-2220) takes all pairs (a, b) of enumerations. For a non-strong X this adds {a} x X -> {b} x X with a ≠ b, which is no longer discrete. With a = b only, Lemma 23 (a)-(c) keep their proofs [proved: endomorphisms of {a} x X are {a -> a} x f, and every composite of ⟨Σ⟩ lifts with one fixed a]. |
| §7 restriction | **lost** | **lost** | The objects of Γ' are the tagged images of an orbit-finite Γ of endomorphisms, in several orbits, with morphisms between distinct objects. |

The base case (809-826) and the IH call of §4.1 keep monoids. The first §7 with Σ_low ≠ ∅ creates a category, and every IH call below it receives one.

### What gets shorter for one object [proved]

Write G = Gen_{supp X} X. Every endomorphism that acts canonically fixes G pointwise (1028-1029).

- **875-971: strong sets, Definition 8, the well-definedness bullets, Lemma 9.**
  - These are not needed: x^{X->X} = x.
  - "Acts canonically" (1024-1026) becomes "fixes G pointwise".
- **1040-1109: X/Z.**
  - Use X/X = (X \ G) + {⊥}. For an equivariant X it needs no tag.
  - **Key fact: f -> f/X is a monoid homomorphism.**
    - Take x ∉ G. If xf ∈ G, then xfg = xf ∈ G, so both sides give ⊥. Otherwise both sides give ⌜xfg⌝ or ⊥, by the same test.
    - So ⟨Δ'⟩ = {h/X : h ∈ ⟨Δ⟩}.
    - The warning at 1196 is exactly what fails when there are several objects.
- **Claim 11 (1140-1437) becomes about eight lines.**
  - Let h/X be a trap or a leak, witnessed by (⌜x⌝, A). Then x ∉ G, because ⊥ is fixed.
  - Let B = supp(h) ∪ supp(h/X). For y ∈ Gen_B Orbit_A(x) we have ⌜y⌝ h/X = ⌜y⌝ ≠ ⊥, so yh = y. By Fixing Lemma (a), h generically fixes Orbit_A(x).
  - If xh ∉ G, the Transfer Lemma applies as at 1181-1186.
  - If xh ∈ G, then xh ≠ x, and h fixes Orbit_A(xh) ⊆ G pointwise (G is supp(X)-supported, and A ⊇ supp X). So h is a trap witnessed by (x, A).
  - The remaining case at 1188-1434, its two margin figures and the "astuce" all go.
- **Claim 12 (1441-1567).**
  - Z = X_n = X throughout, with no tags and h_i = (f_1...f_i)/X.
  - Generic part: the identity, where the original has rebasing (1507-1509).
  - The third stage (1548-1551) becomes the identity, so on Y_{i+1} \ Y_i the morphism is x -> (x h_i) f_{i+1}.
  - The NSOP chain (1520-1528) is still needed.
  - The bound becomes (M'-1)(2N' + N_Δ) + N'. The margin figure 1458-1506 simplifies.
- **Lemma 14 (1612-1720).**
  - Step 1 (1619-1639) is the whole lemma.
  - Step 2 (1641-1719) goes, and with it the t_ab cautionary note.
  - In Theorem 15 (1724-1725), condition 1) becomes vacuous.
- **§5.**
  - Claims 16-17 are unchanged.
  - Each f† is a surjection of the finite set X† onto itself, hence a permutation. So (-)† is a homomorphism into the finite group Sym(X†), with |X†| ≤ d·r! (1866).
  - Claim 20 (2028-2034): its first half is trivial. In its second half, π fixes supp(x), so xf = x.
  - Lemma 21: there is one Δ_{X†}, and "f_1† is surjective, so the block is id" (2099, margin 2103-2115) becomes cancellation in a group. The induction on distinct †-prefixes stays: a finite group does not remove it.
- **§6 (2170-2266): vacuous.** The only enumeration of supp X = ∅ is the empty tuple.

## (ii) Encoding a category as one monoid

Let O be the objects of ⟨Σ⟩. Put U = {(Y, y) : Y ∈ O, y ∈ Y} + {⊥}, which is equivariant and orbit-finite.
For f : Y -> Y', define f^ : U -> U by (Y, y) -> (Y', yf), and send everything else to ⊥. Put Σ^ = {f^ : f ∈ Σ}. This is the encoding used in search/named.py.

- **[proved] E1.**
  - f^ g^ = (fg)^ when cod f = dom g. Otherwise f^ g^ = 0, the constant ⊥.
  - So ⟨Σ^⟩ = {id_U} ∪ {h^ : h a nonempty composite} ∪ (possibly) {0}, and h -> h^ is injective when dom h ≠ ∅.
  - Hence ⟨Σ^⟩ is orbit-finite iff ⟨Σ⟩ is. Morphisms with an empty domain are determined by (dom, cod), and those pairs form an orbit-finite set.
- **[proved] E2: h^ is a trap (leak) witnessed by (u, A) iff u = (X, x), h ∈ End(X), A ⊇ supp X, and h is a trap (leak) witnessed by (x, A).**
  - ⊥ is fixed by everything, and id_U and 0 are never traps or leaks.
  - Suppose h^ generically fixes Orbit_A((X, x)), where h : X -> Y. Then {X} x X is supp(h^)-supported, so supp X ⊆ supp(h^).
  - Suppose an atom of supp X lies outside A. Every generic point (X^π, x^π) then has supp(X)^π ≠ supp(X), so X^π ≠ X, and h^ sends it to ⊥. That contradicts generic fixing. So A ⊇ supp X.
  - Then generic points (X, x') are sent to (Y, x'h) = (X, x'), so Y = X.
  - Both directions follow from the Transfer Lemma with x -> (X, x), using Y = {X} x X (supported by A).
- **[proved] E3: mu.**
  - supp((Y, y)) = supp(Y) + supp_Y(y), so dim U = max over Y of (|supp Y| + dim Y).
  - deg U counts equivariant orbits, so it sums over the objects. mu(Σ), by contrast, is the maximum over objects (802).
  - Hence mu(Σ^) ≥ mu(Σ), typically strictly.
- **[computed] Examples** (mu_encoding.py, pool of 7 atoms; every orbit has at most 4 atoms outside the fixed ones):

  | | mu of the category | mu of the encoding |
  |---|---|---|
  | Γ' for {q_abc} on A^(2) (objects L_abc) | (1,1) | (4,1) |
  | Γ' for {const_a} on A + {⊥} (objects {a, ⊥}) | (0,2) | (1,2) |
  | m_bc on X_b = {b} x A | (1,1) | (2,1) |
  | Γ' for f_1, f_2 on A_1 + A_2 (f_i maps both copies onto A_i; objects A_1, A_2, both equivariant) | (1,1) | (1,2) |

  - In the first row the encoding has mu(Σ^) = (4,1) > (2,1) = mu(Σ), so the IH does not apply to it.
  - In the last row the objects are finitely many and equivariant. The encoding of Γ' still has mu (1,2) = mu(Σ), so the induction would loop on the same problem.
- **Consequence.** The theorem and Lemma 6 can be stated for monoids, with the category version derived from them. The induction cannot be transported, because mu is not invariant under the encoding.

## (iii) Monoid replacements for §7

1. **A measure on monoids: nu(Σ) = max over f ∈ Σ of mu(Xf).** [proved]
   - What works:
     - Every element of ⟨Γ⟩ \ {1} has its image inside some Xg with g ∈ Γ, so nu(Γ) < mu(Σ).
     - So the §7 call could be made on a monoid on the same X.
   - Obstruction:
     - The next step must then treat monoids with nu < mu(X), and there Claims 16 and 17 fail.
     - For Σ = {q_abc}, nu = (1,1) < (2,1). Each q_abc sends all of Gen X to one point (b, a). The composite q_abc q_a'b'c' with a' ≠ b has at most 2 points in its image, so it is nu-low (margin 2293-2295).
     - All the action happens on the images L_abc, whose supports vary.
     - A §4-5 on images is the category Γ'. So nu-induction on monoids is mu-induction on image categories, in other notation.
2. **Idempotent powers and local monoids.**
   - What works:
     - [proved] Every finitely supported f on X has an idempotent power f^ω: all powers are supp(f)-supported, and there are finitely many such maps. So M = ⟨Γ⟩ is periodic.
     - [proved] For an idempotent e, eMe acts faithfully on Xe, because eme is determined by me restricted to Xe. Also mu(Xe) ≤ mu(Xg) when e = g^ω.
     - [proved] eme is a trap on Xe witnessed by (y, A), with A ⊇ supp(Xe), only if eme is a trap on X. This is the Transfer Lemma with the inclusion Xe ⊆ X.
     - [proved] The same holds for the local divisor M_c = cM ∩ Mc, with product xc ∘ cy = xcy.
       - It acts faithfully on Xc by z -> zy, where u = cy. This is well-defined: zy = wu for z = wc.
       - Traps transfer to y ∈ M.
   - Obstruction: generation.
     - eMe = {e w e : w ∈ M}, and products of the e w_i e only reach the words that have an e at the cut points.
     - An orbit-finite generating set is known only once M is known to be orbit-finite.
     - Diekert-Kufleitner close this by induction on the alphabet, removing the letter c. Here Σ \ {c} still contains Orbit(c) \ {c}, so that is no progress.
     - Removing the whole orbit O of c instead leaves words c_1 w_1 c_2 w_2 ... with different c_i ∈ O. Their pieces are maps Xc_i -> Xc_{i+1}, which is the category of images again.
3. **Green's relations and Rees matrices.** [conjectured / heuristic, not used anywhere]
   - In a regular D-class, the Rees coordinates are images (L-classes) and kernels (R-classes), and the sandwich entries are maps between images.
   - So M^0[G; I, Λ; P] is the sink encoding of (ii) for a category of images. It inherits (ii)'s mu problem.
   - Normalising P means choosing transports between images, which is item 5's choice problem.
   - Also, M is not yet known to be orbit-finite, so its D-classes may be orbit-infinite.
4. **One image per orbit, with finitely supported generators.** [proved]
   - Take representatives g_1..g_k of the orbits of Γ, and C = ∪ supp g_i. The objects Xg_i are finitely many and C-supported.
   - Two obstructions:
     - The generators must be first-return paths between representatives, id_{Xg_i} w g_j with w arbitrary, because paths pass through translates Xg^π. These are orbit-finite only a posteriori.
     - Even granted the generators, one C-supported object adds up the degrees. In the last row of (ii)'s table, the finitely many equivariant images A_1, A_2 give (1,2) = mu(Σ).
5. **The user's (a): conjugate by chosen phi_Y : X -> Y.**
   - [proved, computed]
     - The resulting monoid also composes phi_Y h phi_{Y'}^{-1} phi_{Y''} h' with Y' ≠ Y'', that is, morphisms that are not composable in the category.
     - Whether that is harmless depends on the choice of the phi_Y. There is no unique map X^π -> X: only the rebasing on generic points is canonical.
   - Example: X_b = {b} x A and m_bc : (b, x) -> (c, x).
     - The category is orbit-finite: 2 orbits, and no non-identity endomorphisms, hence no traps.
     - Choice phi_b = m_0b: the conjugated monoid is {id}.
     - Choice phi_b : (0, x) -> (b, x^{(0 b)}), transport along the transposition. This is coherent ({0}-supported) and also extends the rebasing.
       - Then psi_0c = (0 c) and psi_bc = (0 b c), acting on the second coordinate.
       - They generate every finitary permutation, so the conjugated monoid is orbit-infinite.
       - (0 1 2) is a trap witnessed by ((0,1), {0}), and (0 2) is a leak witnessed by ((0,2), {0}).
       - conj.py, pools of 4-7 atoms: the closure has n! elements and maximum support n. The traps and leaks are checked as in Def 5, with a fresh atom in the pool.
6. **The user's (b): look only at End(X).** [proved]
   - (b1) End(X) is generated by the first-return loops, which run through other objects X^π. They are orbit-finite only a posteriori.
   - (b2) The IH output is used on non-endomorphisms: Claim 12 needs X_0 -> X_n, and Claim 26 needs ⌜X_0 f_1⌝ -> ⌜X_{n-1} f_n⌝.
     - In the q_abc example, the paths L_a1b1c1 -> L_a2b2c2 -> ... with fresh atoms never return to an object, and they carry all of ⟨Σ⟩.
     - "End(X) orbit-finite implies the category is orbit-finite" does hold. Lemma 6 for the supp(X)-supported monoid End(X), then Theorem 7 itself, give it. I have no direct proof, so it cannot be used inside the induction.

## Can we go back to monoids?

- **For the statement: yes.** Theorem 7 for one equivariant object is equivalent to the category version (ii).
- **For the proof: no stage of the current induction allows it.**
  - §7 must apply the IH to the category of images. Its objects are the images Xg, each measured against its own support.
  - Every way of folding them into one object either raises mu (tagging, Rees), loses the drop (union, summed degrees), needs generators that are orbit-finite only a posteriori (local monoids, End(X), representative images), or composes non-composable morphisms (conjugation).
  - A different proof of §7 that avoids images altogether is not excluded. [conjectured that none is close at hand]
- **Usable now:** present §4-6 first for one equivariant object, where f -> f/X is a homomorphism and Claim 11 is eight lines. Then say why §7 forces the general version, and point to the L_abc example.

## Scripts (pure Python 3; each runs in under 5 s)
- `conj.py`: the counterexample to (a).
- `mu_encoding.py`: the mu values in (ii).
