# Finitely supported generators: verdict

Line numbers refer to /private/tmp/claude-501/s/760123997835/scratchpad/calc/build/MT26.tex.
The brute-force checks (5-7 atoms) are in /private/tmp/claude-501/s/760123997835/scratchpad/fs-generators/scratch/ (judge.py, judge2.py, check4.py, check57.py, traps13.py).

## Answer

No. The current Δ' (1104-1109) is already "one Z, made equivariant by tagging with Z".
Because X/Z carries the tag (X, Z), <Δ'> is the disjoint union of the <Δ'_Z>.
Because Δ is equivariant and the objects form one orbit, Δ' = ∪_π (Δ'_{Z0})^π.
Switching to Δ'_Z saves half a line (the clause at 1109).
The price is a support C carried through the whole induction: anchored objects, a single C-orbit in §4, C-orbits in §5's X†, and a uniformity sentence in Claim 12.
That comes to about 50 lines touched, almost all one-word edits.

## Minimal correct formulation

Statement carried by the induction (Theorem 7 is the case C = ∅):
> Let C be finite, and let Σ be orbit-finite and supported by C, with C ⊆ supp(X) for every nonempty object X of <Σ> ("anchored").
> If <Σ> is trapless and leakless (Def 5 verbatim), then <Σ> is orbit-finite.

- Orbit-finite means finitely many C-orbits (233-234).
  μ ignores C, so the induction is still on μ alone; the IH (855-856) ranges over all anchored pairs (Σ', C').
- Anchoring is what makes it work: every Def 5 witness (x, A) has A ⊇ supp(X) ⊇ C, so Aut_A(A) preserves <Σ>.
  This is exactly what 658, 1318, 1417 and 1676 need.
- §4 hypotheses (1033-1036, 1613-1614, 1724-1725): Δ is C-supported and anchored, and its objects are strong and lie in a single **C**-orbit.
- §5: build X† and f† from Orbit_C((X, x, a)) instead of Orbit_∅ (1863-2032, 2127).
  Under anchoring, the Aut_C-stabiliser of a strong X is Aut_supp(X), so the bound |X†| ≤ d·r! does not change.
- §4.1: Δ'_Z = {f/Z : f ∈ Δ} is supported by C' = C ∪ supp(Z).
  It is anchored for C', because supp(X/Z) = supp(X) ∪ supp(Z) (1109). So the tag must keep Z.
- Every reduction preserves anchoring:
  - Σ_top, Γ and Δ_{X†} have objects of <Σ>.
  - For Σ~, supp({a} × X) = supp(X) (2178).
  - Nonempty objects of Γ' carry the tag (X, f, Y), so their support contains supp(X) (2361, 2411).
  - X/Z: as above.
  - Empty objects carry no traps, so leaving them out is harmless.
- If you keep the union Δ' (now C-supported), C never leaves ∅.
  Every reduction is equivariant when its input is (1112, 2124, 2223, 2317, 2325, 2359), and that is the current proof.
  C becomes nonempty only by choosing Δ'_Z.

## What gets simpler (only via Δ'_Z)

- 1109: drop "and composable generators of Δ' agree on Z"; 1145 then holds by definition.
- 1104-1105: the quantifier "Z an object of <Δ>" becomes "fix Z". No saving.
- 1118-1119: "the image of Δ under the supp(Z)-supported map f ↦ f/Z" replaces "defined equivariantly from Δ × objects". Same length.
- Nothing else changes:
  - Claim 11 (1140-1437) stays as it is.
  - The tag (X, Z) stays (1153, 1185, 1408, and the anchoring of Δ'_Z).
  - ⌜x⌝^X_Z keeps its Z in Claim 12, where Z = X_n varies (1453-1559).

## What must be added or changed

- 146/797 and 855-856: state the anchored-pair version; Theorem 7 is the case C = ∅.
- 658: "⊆ <Σ>" needs A ⊇ C, which follows from A ⊇ supp(X) and anchoring.
  Margin 639-642: C-orbits, and π ∈ Aut_C.
- 863, 1035, 1614, 1725, 2127: "single orbit" becomes "single C-orbit".
- 1033, 1112, 1118-1119, 1576, 1613, 1724, 2060, 2124, 2223, 2230, 2317, 2325, 2359, 2481: "equivariant" becomes "supported by C (anchored)".
- 1318, also used at 1417: "By equivariance" becomes "as π fixes A ⊇ supp(X_0) ⊇ C".
- 1664-1666: take the finitary π in Aut_C.
  Take σ ∈ Aut_C with X^σ = Y, and extend σ restricted to supp(X) to a permutation of supp(X) ∪ supp(Y).
- 1676: Orbit_{supp X ∪ supp Y}(g) ⊆ <Δ> because supp(X) ⊇ C.
- 1863-2032: Orbit_∅ becomes Orbit_C (20 lines).
  - Lemma 19's invariance holds only for π ∈ Aut_C (1977).
  - τ at 1948 fixes C, since A ⊇ supp(f) ⊇ supp(X) ⊇ C (86).
- 2054-2056: K counts C-orbits of objects.
- 1445-1453 and 1576-1578, only with Δ'_Z: apply the IH to every Δ'_Z, and add one sentence:
  for σ ∈ Aut_C, Δ'_{Z^σ} = (Δ'_Z)^σ, so M' and N' depend only on the C-orbit of Z = X_n, and there is one such orbit.
- Unchanged under anchoring:
  - §1-3: Lemma 1, Def 5, the Transfer Lemma, margin 645 (A ∩ supp(f) ⊇ supp(X) ⊇ C by 86), the base case.
  - §4: Def 8, Lemma 9, "acts canonically", X/Z, Lemma 14 Step 1, the NSOP step (1520-1528).
  - Claims 16-17 and 25-26.

## What fails verbatim

1. **Lemma 6 (638) and line 794**, for a C-supported Σ with Def 5 as written.
   Take Σ = {del_a}, C = {a}, X = A ⊔ {⊥}.
   <Σ> = {id, del_a} is finite, yet del_a is a trap and a leak witnessed by (a, ∅) (margin 600). No witness has a ∈ A.
   Lemma 6 is used only at 794, so this breaks the "converse" framing, not the induction.
2. **Lemma 14 without anchoring**, even with Def 5 as written and a single C-orbit (new, judge2.py).
   Take C = {a}, X_b = A \ {b} for b ≠ a, and f_{bb'} : X_b → X_{b'} with a ↦ b, b' ↦ a, everything else fixed.
   - The objects are strong and form one C-orbit.
   - <Δ> has one morphism per pair of objects and no non-identity endomorphism, so it is trapless, leakless and orbit-finite.
   - f_{bb'} is semi-canonical but not canonical: a is generic in X_b, and a ↦ b ≠ a = a^{X_b → X_{b'}}.
3. **Lemma 14 with anchoring, but "single orbit" read as an Aut(A)-orbit.**
   Take C = {a} and W_uv = {u} × (A \ {v}), with m : W_ab → W_ba sending (a,a) ↦ (b,c), (a,c) ↦ (b,b), (a,x) ↦ (b,x).
   - The objects are anchored and strong, and form one Aut(A)-orbit (via (a b)) but two C-orbits.
   - No codomain is a domain, so <Δ> = ids ∪ Δ.
   - m is semi-canonical but not canonical at (a,c).
4. **§5 with Orbit_∅ daggers.**
   Take C = {c,d}, X = {(c,d)} × (A \ C), Y = {(d,c)} × (A \ C), and f_gh : X → Y the rebasing with the fibres over g and h swapped.
   - f_gh† = id, so f_gh lies in Δ_{X†} for k = 0 (2120).
   - X and Y lie in two C-orbits, and f_gh is semi-canonical but not canonical, so Theorem 15's proof (via Lemma 14) fails.
   - With Orbit_C daggers, f_gh† ≠ id.
5. **Line 1318 without anchoring.** f^π ∈ <Δ> for π ∈ Aut_A needs A ⊇ C, and a witness cannot be enlarged to A ∪ C.
   For del_a, (a, ∅) is a witness but (a, {a}) is not.
   So the remaining case of Claim 11 has a gap there (no counterexample found).

## Also worth knowing

- **The finitely supported theorem is already a corollary of the current one.**
  - Tag objects by an enumeration c of C and close under Aut(A): Σ^C = {id_{c^π} × f^π : f ∈ Σ, π ∈ Aut(A)}.
  - Σ^C is equivariant, and μ(Σ^C) = μ(Σ) by Lemma (c).
  - <Σ^C> is a disjoint union of copies of <Σ>.
  - The traps of <Σ^C> are exactly the traps of <Σ> witnessed with A ⊇ C (Transfer Lemma both ways, margin 756).
  - The current Δ' is this same construction with tag Z, so the variant proves nothing new.
- **Def 5 for a non-equivariant Σ.** If the notes ever mention one (say a single del_a), Def 5 must require A ⊇ C; otherwise a trap certifies nothing (item 1).
  With C-relative witnesses, whether one morphism is a trap depends on C.
  For Σ = {del_c : c ≠ b}, del_0 is a trap for C = {b} but not for C = {0, b}.
- **audit-1-3's fix is the cheapest only for §1-3.** Its recommendation is to relativise Def 5 (A ⊇ C).
  Without anchoring, §4 then also needs a C-relative "canonical" (item 2), X/Z collapsing Gen_{C ∪ supp Z} X, and the witness (x_0, C ∪ supp X) in Lemma 14 Step 1.
  Anchoring keeps all of these verbatim and is preserved for free.
- **Calculator.** The variant turns every orbit computation into a C-orbit computation, with C growing by supp(Z) at each §4.1 call.
  At present C = ∅ at every level.
- **A real shrink of §4 would need a single object (a monoid)**, not a single Z; that would remove Def 8, Lemma 9 and Lemma 14 Step 2.
  Finite support does not give this: Lemma 21's blocks run between different objects of one orbit (2094-2122; running example 985-1023).
