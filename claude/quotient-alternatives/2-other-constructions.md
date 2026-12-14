# Genuinely different constructions of Δ' (angle 2)

## Verdict

**No.** No construction along these lines makes Claims 11 and 12 shorter together.
- P (item 1): Claim 11 is one line, but **Claim 12 becomes false** as the notes state it (counterexample E3_t, §2).
- G (item 2) is **empty** in the running example, so Claim 10 fails.
- My strictly functorial candidate F keeps Claims 10 and 12. Its Claim 11 ⊥-case is **open**, and §4.4 rules out the O2 shortcut for every strictly functorial collapse.
- Item 3 is cosmetic, except the domain tag, which loses Claim 12. Item 4 gives back the current Δ'.

**Key point.** Split X_0 into three parts. P: the points that never become Z-generic.
On P the current ⊥-quotient is already strictly functorial. F: the images of Z-generic points.
All morphisms to Z agree on F. T: the *transient* points, the rest.
- Dropping T kills Claim 12 (E3).
- Keeping T and collapsing only #_{supp Z} is the current lax construction.
- Keeping T and collapsing a forward-closed set must collapse non-generic points that endomorphisms move (E2).
  Then the O2 argument for Claim 11 is gone, and T still forces exit sets in Claim 12.

Everything marked "verified" was also brute-forced on finite approximations. The scripts are in
/private/tmp/claude-501/s/889780027736/scratchpad/ (running.py, running2.py, star.py, star2.py, escape.py).

---

## 0. The brief's observations

- **O1: verified.** If x f_1⋯f_j ∈ #_{supp Z} X_j and X_n = Z, then f_{j+1}⋯f_n acts canonically.
  So x f = (x f_1⋯f_j)^{X_j→Z}, which lies in #_{supp Z} Z = #_∅ Z by Lemma 9(a) with B = supp Z.
  Conversely, if x f ∈ #_∅ Z, take j = n.
- **O2: verified.** The fact used is that #_{supp Z} X_0 ⊆ #_∅ X_0 is fixed pointwise by every endomorphism of
  ⟨Δ⟩, and so is every A-orbit inside it (A ⊇ supp X_0).
- **O3: verified** (running.py, N = 8): with Z = L_{012}, the point (4,6) ∈ #_{supp Z} L_{345} goes to the special point (4,7) of L_{467}.
- **O4: verified.** If supp_{X_i}(x) ∩ supp X_{i+1} = ∅, then x ∈ #_{supp X_{i+1}} X_i.
  So x f_{i+1} = x^{X_i→X_{i+1}} ∈ #_{supp Z} X_{i+1} by Lemma 9(a).
- **Side remark (not in the brief).** For r = 1, the hard case of the current Claim 11 is vacuous.
  If ⌜x⌝h = ⌜⊥⌝ and h generically fixes Orbit_A(⌜x⌝), then supp_A(x) ≠ ∅,
  since otherwise Orbit_A(⌜x⌝) = {⌜x⌝} would be fixed.
  With |supp_{X_0}(x)| ≤ 1, this forces supp_{X_0}(x) = {u} with u ∉ supp Z, i.e. x ∈ #_{supp Z} X_0, which is a contradiction.
  So the running example (r = 1) cannot illustrate the hard case.

## 1. Three test examples

**E1 (running example).** Give each point of L_{abc} a *label*: ℓ(b, x) = x on the line, and ℓ(a, c) = b.
Every generator preserves labels:
- (b,x) ↦ (b',x);
- (b,b') ↦ (b,c'), the special point of L_{bb'c'}, whose label is b';
- (a,c) ↦ (b',b).

Hence (verified, running2.py, N = 8, Z = L_{012}):
- P_Z(L) = {label ∈ supp Z};
- F_Z(L) (§4) = {label ∉ supp Z};
- T = ∅;
- G_Z(L) (§3) = ∅;
- each Hom(L, L') is a single bijection (as the margin note says; confirmed for paths of length ≤ 3).

**E2 (star example; a parameter r ∈ {1, 2}).** For each atom a:
- letters Λ_a = (A \ {a}) ⊔ {⋆, ◇}, with label ℓ_a(u) = u for atoms and ℓ_a(⋆) = ℓ_a(◇) = a;
- the object X_a = {(u_1,…,u_r) ∈ Λ_a^r : the labels are pairwise distinct}, with supp X_a = {a}.

Generators, for a ≠ b:
- s_{ab} : X_a → X_b applies σ_{ab} in each coordinate:
  σ_{ab}(x) = x for x ∉ {a,b}, σ_{ab}(b) = ⋆, σ_{ab}(⋆) = σ_{ab}(◇) = a;
- k_a : X_a → X_a applies ⋆ ↦ ◇ in each coordinate.

Then ℓ_b(σ_{ab}(u)) = ℓ_a(u), so every composite preserves labels. Facts (verified, star.py and star2.py, N = 5, 6):
- the composites act canonically;
- |Hom(X_a, X_c)| = 2 for a ≠ c and |End(X_a)| = 3 (namely id, k_a, and s_{ab}s_{ba} = "◇ ↦ ⋆");
- all supports are ⊆ {a, c}, so ⟨Δ⟩ is orbit-finite, and trapless and leakless by Lemma 6;
- the objects are strong and in one orbit, and μ = (r, 1).

So E2 meets **every** hypothesis of §4.1.

**E3 (escape construction).** Let Y be equivariant and orbit-finite with dim Y < r, and let Σ_0 be an equivariant orbit-finite set of endomorphisms of Y.
Take the single object X = Y ⊔ A^{(r)}, so #_∅ X = A^{(r)} and μ = (r, 1).
The generators are:
- σ ⊔ id, for σ ∈ Σ_0;
- e_c ⊔ id, for c ∈ A^{(r)}, where e_c sends every point of Y to c.

The generators fix A^{(r)}, so every morphism acts canonically, and one equivariant object is strong.
After the first escape e_c, the Y-part stays at c. So ⟨Δ⟩ = (⟨Σ_0⟩ ⊔ id) ∪ {const_c ⊔ id}.
σ ⊔ id is a trap (or a leak) iff σ is. The constants and the identity are neither:
a constant does not generically fix any orbit in Y, and every point of A^{(r)} is fixed.
So:
- ⟨Δ⟩ is orbit-finite iff ⟨Σ_0⟩ is, and trapless and leakless iff ⟨Σ_0⟩ is;
- P_X(X) = ∅.

**E3_t** is the case Y = A, r = 2, with Σ_0 the transpositions t_{ab}. It satisfies every hypothesis of §4.1 except traplessness,
and ⟨Δ⟩ contains all finitary permutations of the A-part, so it is orbit-infinite (escape.py, N = 5: 5! permutations plus 20 constants).

---

## 2. Item 1: subobjects P_Z(X) (the "never Z-generic" points)

**Construction.**
P_Z(X) = { x ∈ X : x g ∉ #_{supp Z} W for every (X →g W) ∈ ⟨Δ⟩ }.
Tag it as ⌜x⌝ = ((X,Z), x). Optionally add a fixed point ⊥, so that the tag survives when P is empty; nothing below changes.
Then Δ'' = { f|: P_Z(X) → P_Z(Y) : (X →f Y) ∈ Δ, Z an object }.

**Functoriality.** P is forward-closed: if x ∈ P_Z(X), then x f ∈ P_Z(Y), because every g from Y gives f g from X.
So (f_1|)⋯(f_n|) = (f_1⋯f_n)|, strictly.

**Claim 10: holds.** P_Z(X) is defined equivariantly from (X, Z), so it is supported by supp X ∪ supp Z.
Take g = id: then P_Z(X) ⊆ X \ #_{supp Z} X, so every ⌜x⌝ has fewer than r atoms outside supp X ∪ supp Z.
Hence dim < r, and μ(Δ'') < (r, d). Equivariance and orbit-finiteness hold as for Δ'.

**Claim 11: one line.** Suppose h = f| is a trap (respectively, a leak) witnessed by (⌜x⌝, A).
Apply the Transfer Lemma with Y = P_Z(X_0) and the tag injection.
Its side condition holds trivially: ⌜y⌝h = ⌜y f⌝ with y f ∈ Y.
So f is a trap (respectively, a leak) witnessed by (x, A).

**Claim 12: fails.** The exact failure point is the transient points.

**(a) False as the notes state it.** The current Claim 12 never uses traplessness.
The analogous statement for Δ'' is false, by E3_t:
- P_X(X) = ∅ (each atom y escapes to (c,d) ∈ #_∅ X);
- so ⟨Δ''⟩ consists of the empty map (or the identity of {⊥}), and is orbit-finite;
- but ⟨Δ⟩ is orbit-infinite.

**(b) With traplessness.** Claim 12 for Δ'' is then true, but only a posteriori (by Theorem 7),
and the IH applied to Δ'' contributes nothing. Apply it to E3 with an arbitrary trapless and leakless Σ_0 of dimension < r:
- ⟨Δ''⟩ is trivial, and the hypotheses on Δ hold iff they hold for Σ_0;
- so the proof would have to show that ⟨Σ_0⟩ is orbit-finite, i.e. Theorem 7 for every such Σ_0;
- it can only do so by applying the IH to some other construction that sees the transient part Y.

The natural such construction is the current X/X = Y ⊔ {⊥}, with σ/X = σ ⊔ id_⊥ and e_c/X = const_⊥.
For that construction, traplessness is the current Claim 11.

**(c) Combining P with the ⊥-quotient does not repair this.**
- P ⊔ {⊥} with ⊥ ↦ ⊥ is just P.
- The ⊥-quotient restricted to P is already strictly functorial, since no point of P is ever collapsed.
  All its laxness, and the whole hard case of Claim 11, live on X \ P.
- Applying the IH to Δ' ⊔ Δ'' requires Claim 11 for Δ' anyway: the two families have disjoint objects,
  so a trap lies in one family.

So item 1 shortens Claim 11 only by giving up exactly the information Claim 12 needs.

*Aside.* In E1, P_Z(L) = {label ∈ supp Z} is **not** empty, and X = P ⊔ F with T = ∅.
There, P together with φ (§4.1) would give Claim 12 in three lines: f = φ on F and f = f| on P.
E3 shows that this does not generalize: T ≠ ∅, even when ⟨Δ⟩ is trapless.

## 3. Item 2: forward-closed collapse G_Z(X) (points that stay Z-generic forever)

**Construction.** G_Z(X) = { x : x g ∈ #_{supp Z} W for every (X →g W) ∈ ⟨Δ⟩ }.
This is the largest forward-closed subset of #_{supp Z} X.
Collapsing it gives X//Z = (X \ G) ⊔ {⊥}, and f//Z is strictly functorial.

**Claim 10 fails.** In E1, take any line point (b, x) with x ∉ supp Z ∪ {a, b, c}.
The generator L_{abc} → L_{b x c'} sends it to the special point (b, c'), which has dimension 0. So G_Z(L) = ∅
(verified by brute force, N = 8). Hence X//Z = X ⊔ {⊥} still has Morley's (1, 1), and the IH does not apply.

The same happens in E2: s_{ax} sends (x) to (⋆). Every point that is generic now can be made non-generic later.

## 4. My candidate: the forward image F of the generic points (the smallest strictly functorial collapse)

**Construction.**
F_Z(X) = { z g : (W →g X) ∈ ⟨Δ⟩, z ∈ #_{supp Z} W }.
This contains #_{supp Z} X (take g = id) and is forward-closed by definition.
Set X/F = ((X \ F_Z(X)) ⊔ {⊥}), tagged by (X, Z), and let
f/F : ⊥ ↦ ⊥, ⌜x⌝ ↦ ⌜xf⌝ if xf ∉ F_Z(Y), and ⌜x⌝ ↦ ⊥ otherwise.

**4.1 Lemma (φ).** For y ∈ F_Z(X), all morphisms p : X → Z in ⟨Δ⟩ agree at y.
The common value φ(y) lies in #_∅ Z, and φ is supported by supp X ∪ supp Z. Also F_Z(Z) = #_∅ Z.

*Proof.* Write y = z g. Then y p = z (g p) = z^{W→Z}, because g p acts canonically and z ∈ #_{supp Z} W.
This value does not depend on p, and it lies in #_∅ Z by Lemma 9(a).
Let σ fix supp X ∪ supp Z. Then F_Z(X)^σ = F_Z(X), and p^σ : X → Z is in ⟨Δ⟩, so φ(y^σ) = y^σ p^σ = φ(y)^σ.
Finally, take p = id_Z: then φ is the identity on F_Z(Z), which is therefore ⊆ #_∅ Z. ∎

**Strict functoriality: holds.** Let x ∉ F, with x f ∈ F. Then x f g ∈ F by forward closure, so both sides give ⊥.
Otherwise both sides compute (xf)(g/F).
Hence ⟨Δ'_F⟩ = { f/F : f ∈ ⟨Δ⟩ }, an equivariant image of ⟨Δ⟩ × objects.

**Claim 10: holds.** X \ F_Z(X) ⊆ X \ #_{supp Z} X, and the rest is as in §2.

**Claim 12: holds, with the same proof as now.** Read the current proof with the following four changes:
- "rebasing from X_0" is replaced by φ_{X_0,X_n} on F_{X_n}(X_0), which is supported by 2N_Δ atoms;
- the exit sets are Y_i = {x ∉ F : ⌜x⌝h_i = ⊥}, increasing by forward closure;
- the third stage on Y_{i+1} \ Y_i is φ_{X_{i+1},X_n}, which by Lemma 4.1 is supported by supp X_{i+1} ∪ supp X_n;
- the NSOP count is unchanged.

The exit sets are unavoidable. In E3, the value of f on an escaping y is the constant c of the *first* escape,
which only the prefix h_i at that stage records.

**Claim 11: half done, half open.**
- *Easy half (now one line).* By strict functoriality, h = f/F. If ⌜x⌝h ≠ ⊥, the Transfer Lemma applies directly.
  The current "dichotomy" paragraph becomes the definition of f/F.
- *The ⊥-half.* It amounts to:
  (★) If f ∈ End(X_0) in ⟨Δ⟩ generically fixes Orbit_A(x) (with A ⊇ supp X_0 ∪ supp Z), x ∉ F_Z(X_0)
  and x f ∈ F_Z(X_0), then ⟨Δ⟩ has a trap or a leak.

  Here h generically fixes Orbit_A(⌜x⌝) exactly when f generically fixes Orbit_A(x), because Orbit_A(x) ∩ F = ∅.
  And ⌜x⌝h = ⊥ ≠ ⌜x⌝ with {⊥} fixed, so h is then always both a trap and a leak.

**Status of (★).** (★) is *true a posteriori*: by Theorem 7, ⟨Δ⟩ is orbit-finite, hence so is its image ⟨Δ'_F⟩,
which is then trapless by Lemma 6.
This holds for any strictly functorial construction, so Claim 11 for such a construction cannot be refuted by an example.

The configuration in (★) also certifies orbit-infiniteness directly. Take (x_i, f_i) as in Lemma 6.
Then x_i f_1⋯f_n = (x_i f_i) f_{i+1}⋯f_n ∈ F ∌ x_i, so the support of f_1⋯f_n has at least n atoms.
But a trap or a leak is what is needed, and I found no direct proof of that.

**Where the known shortcuts break.**
1. *O2's last step* needs f to generically fix Orbit_A(xf) because xf is collapsed.
   For F this is false even under all of the §4.1 hypotheses. In E2 (r = 2), take Z = X_e,
   distinct atoms b, y ∉ {e}, A ⊇ {b, e} with y ∉ A, and an atom a ∉ {b, y, e}.
   - (⋆, y) = (b, y) s_{ab} lies in F_Z(X_b);
   - but k_b moves **every** point of its 1-dimensional orbit Orbit_A((⋆, y)) = {(⋆, y') : y' ∉ A} to (◇, y').
2. *The current Step 3* needs the point (x^π f_1⋯f_i) g to be generic.
   For F, the rotated endomorphism g = (f_{i+1}⋯f_n) f^π (f_1⋯f_i) only sends x^π f_1⋯f_i into F, by forward closure.
   That is a new instance of (★), not a trap.
3. *Partial reduction.* Suppose x passes through a Z-generic point along a path of f.
   Then the current h_cur = (f_1/Z)⋯(f_n/Z) has ⌜x⌝h_cur = ⊥, and it generically fixes Orbit_A(⌜x⌝).
   (A generic x' ∈ Orbit_A(x) is never collapsed: otherwise x' = x'f ∈ F by forward closure, but Orbit_A(x) ∩ F = ∅.)
   So the current Claim 11, in full, gives a trap or a leak.

   The remaining subcase is open (no proof found, no counterexample possible): x f ∈ F, but x's own path never
   meets #_{supp Z}. So Claim 11 for F is at least as long as now.

**4.4 No-go: strict functoriality is incompatible with the O2 shortcut.**
Let C_Z(X) ⊆ X be any family of collapse sets with the following properties:
- it is supported by supp X ∪ supp Z ∪ B, where B is any extra finite tag data;
- C_Z(X) ⊇ #_{supp Z ∪ B} X (this is forced if the dimension is to drop);
- the collapse to one ⊥ (or to several ⊥'s) is strictly functorial on composable generators.

Then in E2 (r = 2), (⋆, y) ∈ C_Z(X_b) whenever b, y ∉ supp Z ∪ B.

*Proof.* Otherwise pick an atom a ∉ {b, y}. Then (⋆, y) s_{ba} = (b, y) ∈ #_{supp Z ∪ B} X_a is collapsed.
So (s_{ba}/C)(s_{ab}/C) sends ⌜(⋆, y)⌝ to ⊥.
But (⋆, y) s_{ba} s_{ab} = (⋆, y) ∉ C, so (s_{ba} s_{ab})/C sends ⌜(⋆, y)⌝ to itself. ∎

Since k_b moves this orbit, no strictly functorial collapse can collapse only points whose A-orbits all endomorphisms generically fix.
That is what O2 needs.

The same holds for general congruences: (⋆, y) gets identified with generic points.
There, moreover, the Transfer Lemma is unavailable, because it needs an injection. I did not pursue this further.

## 5. Item 3: other targets and tags

- **One ⊥ per top-dimensional orbit.** The collapsed set is the same, so O3 applies verbatim and the functoriality is still lax.
  Claims 11 and 12 go through word for word, with "⌜x⌝h ∈ {⊥'s}". Cosmetic.
- **Tags by atom sets B instead of objects** (X/B collapses #_B X, with B ranging over sets of size at most
  max |supp X|). Claim 12 uses B = supp X_n, and every proof is verbatim with supp Z := B.
  O3 is verbatim, since (b, b') ∈ #_B L_{abc} for b' ∉ B. Cosmetic; Δ' is indexed by Δ × binom(A, ≤ K).
- **Two-sided tags (Z, Z')** (collapse #_{supp Z ∪ supp Z'}). The collapsed set is a subset of #_{supp Z}.
  O3 still applies (take b' ∉ supp Z ∪ supp Z'). With (Z, Z') = (X_0, X_n), Claim 12 is verbatim, and so is Claim 11. Cosmetic.
- **Domain tag** (the same Δ', but in Claim 12 use h with tag X_0). **Claim 12 fails.**
  In E1, take b'' ∉ {a, b, c}. Then (b, b'') ∈ #_∅ L_{abc} is collapsed already at stage 0.
  Its image (a'', c'') under L_{abc} → L_{a''b''c''} is not given by h,
  and not by rebasing either, since (b, b'') ∉ #_{supp X_n} X_0.
  So the codomain tag X_n is needed anyway, and the domain tag adds nothing.

## 6. Item 4: morphisms, f ↦ f° = f restricted to X \ #_{supp Y} X

f° determines f. To apply the IH, however, one needs a *category of functions*. Each f° must then be followed by
the collapse of the generic points of the codomain, giving f/cod(f) = (collapse)∘f° ⊔ (⊥ ↦ ⊥).
These do not compose: the domain X \ #_{supp Y} X depends on Y.

Composable versions need one tag fixed along the whole path, namely the final codomain Z. That is exactly
{ f/Z : f ∈ Δ, Z }, the current Δ', and O1 is the statement that the f°'s compose along paths ending at Z.

The orbit-finite *set* {f° : f ∈ ⟨Δ⟩} is not useful either: it is orbit-finite iff ⟨Δ⟩ is, so using it is circular.

## 7. Comparison with the current proofs

The current proofs: Claim 11 is MT26.tex lines 1141–1432 (≈ 1.5 pp, with figures), using
Transfer, the Fixing Lemma (a)–(d) and the rotation g. Claim 12 is lines 1436–1562 (≈ 1 p), using exit sets and NSOP.

| construction | strict functor? | Claim 10 | Claim 11 | Claim 12 |
|---|---|---|---|---|
| current X/Z | lax (strict on paths ending at Z) | yes | Transfer + dichotomy + rotation | exit sets |
| P (subobject) | yes | yes | 1 line (Transfer) | **false** (E3_t); needs a 2nd IH input (E3) |
| G (stays generic) | yes | **no** (G = ∅ in E1) | n/a | n/a |
| F (forward image) | yes | yes | Transfer half 1 line; ⊥-half (★) **open** | as now, φ for rebasing |
| ⊥ per orbit / atom-set tags / two-sided tags | lax | yes | verbatim | verbatim |
| domain tag | (same Δ') | yes | verbatim | **fails** (E1) |
| f° on morphisms | = current with Z = cod | | | |

**Net effect.**
- P trades the hard half of Claim 11 for a Claim 12 that is false as stated (E3_t) and, with traplessness, needs the IH elsewhere (E3).
- F saves about 10 lines (the dichotomy) but leaves the ⊥-half of Claim 11 without a proof.
- Nothing else changes the length.

The proofs reused throughout are Transfer, the Fixing Lemma, and the NSOP exit-set count.
The facts that may be worth keeping regardless of the construction:
- Lemma 4.1 (φ): all morphisms to Z agree on the forward image of the Z-generic points.
- The r = 1 remark in §0: the hard case of Claim 11 needs r ≥ 2, so the running example never reaches it.
