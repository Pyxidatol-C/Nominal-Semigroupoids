# Review of 2-upper-bounds.md (referee 2)

**Status:** written by Claude (adversarial referee) on 2026-12-15. Not checked by the user.
Scripts and outputs: `scripts/review-2/` (see the end). No other file was modified.

## Summary of verdicts

| claim | verdict |
| --- | --- |
| Class 𝒦′ (§3.1): definition | CONFIRMED precise (two wording slips, §A.1) |
| L3 ∈ 𝒦′, subset clocks ∈ 𝒦′, L1 ∈ categorical 𝒦′; C, N3, S6, D15, P_m ∉ 𝒦′ | CONFIRMED |
| **Theorem 3.2** (𝒦′ monoids: ℓ ≤ n·d·g(2d−2)) | **CONFIRMED** (every step checked; no counterexample in 15,440 random 𝒦′ systems (4,081 orbit-infinite), including positive-dimensional frozen orbits) |
| Corollary 3.4 (one trap with a one-atom kill refinement suffices) | CONFIRMED |
| g(d) ≤ M_𝒦′(2, d) ≤ 2d·g(2d−2), log M_𝒦′ = Θ(√(d log d)) | CONFIRMED for every fixed n ≥ 2 (for n = 1 the class has no orbit-infinite member) |
| **Theorem 3.3** (𝒦′ categories: ℓ ≤ n·d·g(2K+2d−2)); g(K) ≤ M_{K,𝒦′}(2,1) ≤ 2g(2K) | CONFIRMED (the "mirrored" notion has to be read on pairs (Y, ·); the proof uses this implicitly) |
| §1 mirror phase | CONFIRMED |
| Lemma 2.1 (powering), Lemma 2.2 (relaxed shortening), Corollary 2.3 | CONFIRMED |
| §2 remark: Lemmas 2.1–2.2 extend to the one-orbit case for xw ∉ {x^μ} | GAP for Lemma 2.2 (the shortening does not preserve the side condition); repair below |
| §7: ℓ′ ≤ ℓ on 𝒦′; ℓ′(L3) ≥ ord σ, ℓ′(L1) ≥ ord σ; log ℓ′ = Θ(√(d log d)), Θ(√(K log K)) on 𝒦′ | CONFIRMED |
| §4 "the clock" (shortest among traps with visible set exactly C: C(d, k)) | CONFIRMED (as the restricted statement it is) |
| §4 computer checks (subsetclock.py, umodel.py), §3.2 random checks (randkill.py) | CONFIRMED (re-run, identical output) |
| §5.1 *Alive-deviation lemma* (listed as OPEN) | **FALSE**, given report 1's Theorem 1 (P_m). The conditional "Landau-type answer to (D)" is therefore false too |
| §5.1 side claim "one free atom in each of y and z is always possible: take A = (supp(x) ∪ supp(xw)) ∖ {a}" | FALSE as stated (counterexample, §E.2) |
| §6 "structural remark (PROVED, immediate)" | GAP: first sentence trivially true; the inference "the e^{K log K} comes only from how supp(X_t) sits relative to R" is false under its literal reading (§E.3) |

**Consistency with report 1.** Nothing that report 2 labels PROVED is contradicted by report 1. P_m is not in 𝒦′ and has no frozen orbit at all, so neither Theorem 3.2 nor Corollary 3.4 applies to it (`pm_not_in_K.py`). Report 1's clock-and-counter machine (Theorem 2) has a frozen orbit D, but every trap of it has an alive deviation step, so Corollary 3.4 does not apply either (§D). What P_m does refute is report 2's OPEN alive-deviation lemma, and with it the hope, expressed in §5 and the Verdict, that (D) has a Landau-type answer; report 2's Verdict on (D) ("not closed") is superseded by report 1.

---

## A. The class 𝒦′ and its members

### A.1 Precision of the definition — CONFIRMED

The monoid definition (F_0 = union of the orbits fixed pointwise by every generator; cases mirror / u f ∈ F_0 / u′ f ∈ F_0 for every f, u, c ∈ supp(u) ∩ supp(f), c′ ∉ supp(u) ∪ supp(f)) is precise and decidable from a finite presentation (by equivariance one c′ per (f, u, c) suffices). F_0 depends on Σ, which is harmless.

Wording slips (no effect on the mathematics):
- Verdict, step 1 of the proof sketch, and §5.1 ("the first parameter that meets a free atom of x"): t_1 is the first step at which x stops being the mirror image of y (§1). A parameter may meet an atom of X_F earlier, in a step that acts as a mirror (e.g. a 𝒦′ generator in case 1). The proof uses the correct definition.
- Categories: "Σ is in 𝒦′" has to mean "for some sink family". The categorical class is not a generalisation of the monoid class: it only allows sinks e_Z with supp(e_Z) ⊆ supp(Z) (dimension 0), whereas the monoid class allows positive-dimensional frozen orbits. That is fine for both theorems, but "the same holds for categories" in Corollary 3.4 refers to this narrower notion.

### A.2 Members and non-members — CONFIRMED

- **L3** (Q = 𝔸^(d) ⊔ {⊥}, f_b permutes coordinates by σ, kills tuples containing b): the only meeting is c = b ∈ u, and then u f_b = ⊥ ∈ F_0 (case 2). n = 2. In 𝒦′.
- **L1** (objects O_c, c ∈ 𝔸^(K); points (c, a), a ∉ C, and (c, ⊥); g_{c,b} : O_c → O_{c∘σ}): the sink family e_{O_c} = (c, ⊥) has supp(e) = C = supp(O_c) and is preserved. For z = (c, a), (supp(z) ∩ supp(g)) ∖ supp(O_c) ⊆ {a} ∩ {b}; if a = b then z g = ⊥-point = e (case 2). In categorical 𝒦′, with n = 2, d = 1, K = |c|.
- **Subset clocks** (§4): with b ∉ C (parameters form an injective tuple), meeting b kills (case 2); meeting c ∈ C gives u′ ⊉ C, so u′ h = ⊥ (case 3). In 𝒦′.
- **Example C, N3**: no frozen orbit (𝔸 × {ι} is moved by β_b at b), and β_b at b differs from its mirror. Not in 𝒦′.
- **One-orbit Q with no frozen orbit (§9)**: correct, though not labelled. If every generator mirrors everywhere, then (with d ≥ 1) a generic u cannot gain a parameter c (otherwise the point u^{(e c)}, e ∈ supp(u), would by mirroring contain every fresh c′), so f acts on generic points by a fixed equivariant map, and by mirroring on all points: f is equivariant, ⟨Σ⟩ is finite. Hence S6, D15 and the shift family are outside 𝒦′, and for n = 1 the class has no orbit-infinite member (so "Θ(√(d log d)) for fixed n" needs n ≥ 2; trivial).
- **Report 1's P_m**: F_0 = ∅ (I-points are moved to M when addressed, M-points fall to I when mismatched) and the mirror condition fails at u = (b; c), f = f_{p,c} with p ≠ b, meeting c_1: u f = u, but (u′ f)^{(c_1 c′)} = (b; init). Not in 𝒦′. Checked for m = 1..4 by `pm_not_in_K.py` on report 1's own encoding. The category version (report 1, Thm 3) has no sink family (every point contains b ∉ C), so it is outside categorical 𝒦′.

## B. Theorem 3.2 — CONFIRMED

I checked every step, with the following verifications (all correct):

1. **Choice of π_0.** π_0 is the involution pairing X_F with F_y along the bijection induced by some π ∈ Aut_A with x^π = y_0. It agrees with π on supp(x), so x^{π_0} = y_0 and y_0^{π_0} = x. Local symmetries of x only change which pairing is used; any one works.
2. **Mirror phase.** supp(x_t) ⊆ supp(x) ∪ ⋃ supp(f_i) avoids F_y (choice of B), so for t < t_1 the point y_t has no atom of X_F. If supp(f_{t_1}) ∩ X_F = ∅, then f_{t_1}^{π_0} = f_{t_1} (F_y avoids all supports), so mirroring would continue. Ψ ≠ ∅.
3. **Step 1, the facts used silently.** Applying the 𝒦′ condition to u_{i+1} with c = c_{i+1}, c′ = c^*_{i+1} needs c ∈ supp(u_{i+1}) and c′ ∉ supp(u_{i+1}) ∪ supp(f). The first holds because c^* ∈ F_y ⊆ supp(y_t) for every t (the free atoms are never lost, since they never return and y_j = y_0); the second because c ∉ supp(u) (mirror phase) and F_y avoids supp(f). Both facts are available in §1 but are not cited in Step 1.
4. **u_r is not mirrored.** π_0 = π_Ψ · π_rest with π_rest fixing supp(f) pointwise, so x_{t_1} = (u_r f)^{π_rest}, and mirroring of u_r would give x_{t_1} = y_{t_1}^{π_0}. Correct.
5. **Case analysis.** Case 1 contradicts the choice of i (the transpositions commute). Case 3 gives y_{t_1} ∈ F_0, hence y_0 = y_j ∈ F_0, hence x ∈ F_0 and xw = x. Case 2 remains. x′ ∉ F_0 (otherwise u is frozen, same contradiction).
6. **Witness.** (a a′) fixes A′ = supp(x′) ∖ {a} pointwise, so y′_0 ∈ Orbit_{A′}(x′), supp_{A′}(y′_0) = {a′}, and #_B is as in v5 (#_B Orbit_A(x) = {x′ : supp_A(x′) ∩ B = ∅}, lemma "Generic points of a single orbit").
7. **Steps 2–3.** The rotated y-walk stays in points containing a′, with all parameters avoiding a′. The first letter is f itself (not a conjugate); this is exactly where "u_i mirrored" is used: y′_0 f = (u f)^{π_(i)}, and π_(i) fixes a′. Shortcuts with s ≥ 1 keep f in front; pairs (0, t) are handled by truncation. The class count is right: the Aut_{a′}-orbits of points containing a′ correspond to the Aut-orbits of pairs (u, c), c ∈ supp(u), at most Σ_O dim O ≤ n·d. So J ≤ n·d.
8. **Step 4.** |supp(y′_0)| ≤ d (monoid, supp(Q) = ∅), so |D| ≤ 2d − 2; ρ̂ exists (a bijection between two equal-size subsets of D extends to a permutation of D) and fixes a′; W stays in ⟨Σ⟩ (Σ equivariant); y′_0 W = y′_0 by the stated induction.
9. **Step 5.** a′ ∉ supp(W), so Fixing Lemma (a)(iv) applies; x′W = x′f ∈ F_0 (frozen points are fixed by every generator, and conjugates of generators are generators); Orbit_{A′}(x′W) ⊆ F_0 is fixed pointwise.

The deduction "orbit-infinite ⟹ some trap" (v5 Theorem 7 + the leak-to-trap lemma) is as stated.

Small sharpenings (optional): y′ never enters a frozen orbit, so J ≤ Σ_{O ⊄ F_0} dim O ≤ (n − 1)·d when F_0 ≠ ∅ (always the case for an orbit-infinite 𝒦′ system, since x′f ∈ F_0). For d = 1 this gives ℓ ≤ n − 1, which matches the random data below (max 6 with n = 9).

**Computer checks (mine, COMPUTER-CHECKED).** Report 2's random test only uses Q = U(d) [+ V(d−1)] + {⊥}, i.e. n ≤ 3, where the class walk is short. I ran two further generators, both re-checking 𝒦′ by brute force and solving ℓ exactly with agent 4's solver:
- `kprime_random.py` (report 2's generator, many orbits): d = 1 with 4, 6, 8 labelled copies of 𝔸 (8,000 systems; max ℓ = 4, 5, 6 against bounds 5, 7, 9); d = 2 with 2–3 copies of 𝔸^(2), and with 𝔸^(1) copies (700 systems; max ℓ = 6, bounds 12–20).
- `kprime_frozen.py` (my generator): a positive-dimensional frozen orbit Z ≅ 𝔸 besides ⊥, kills landing in Z possibly on a parameter atom. d = 1, 2, 3 (6,740 systems; the optimal trap ends in Z in several hundred of them; no violation). Output in `out/kprime_frozen.txt`.

No violation. (As report 2 says, random systems have short traps; these checks only guard against gross errors.)

## C. Corollary 3.4 and Theorem 3.3 — CONFIRMED

**Corollary 3.4.** Steps 2–5 use only: u_i mirrored, u_{i+1} f ∈ F_0, and x′ ∉ F_0. The last is proved in the corollary as in the theorem. Correct.

**Theorem 3.3.** Checked with the same items as §B, plus:
- During the mirror phase X_t^{π_0} = X_t forces supp(X_t) ∩ X_F = ∅ (F_y avoids object supports, which lie in supp(X) ∪ ⋃ supp(f_i)); so the u_i lie in X_{t_1−1} and the met atoms are outside supp(X_{t_1−1}), as the categorical 𝒦′ condition requires.
- "Mirrored" must mean (Y, u_i f) = (Y, u f)^{π_(i)} (in particular Y^{π_(i)} = Y). If a met atom lies in supp(Y), case 1 is impossible and the argument still goes through. With this reading, case 3 gives u f = e_{Y^{π_(i)^{-1}}} = e_Y, then y_0 = e_X with supp(e_X) ⊆ supp(X) ⊆ A, so supp_A(x) = ∅: contradiction. Correct.
- Classes: Aut_{a′}-orbits of pairs (Z, z) with a′ ∈ supp(z) ∖ supp(Z) number ≤ Σ over orbits of E of |supp(z) ∖ supp(Z)| ≤ n·d. Correct.
- |D| ≤ 2(K + d − 1); ρ̂ agrees with ρ on supp(X′), so the conjugates compose to an endomorphism of X′. A′ = (supp(x′) ∪ supp(X′)) ∖ {a} ⊇ supp(X′), (a a′) fixes X′, Orbit_{A′}(e_{X′}) = {e_{X′}}. Correct.
- n = 2, d = 1 gives 2·g(2K); L1 gives g(K). Correct.

## D. Report 1 versus report 2

- **P_m** (report 1, Thm 1: n = 2, d = m + 1, ℓ = m!): P_m ∉ 𝒦′ and F_0(P_m) = ∅, so no trap of P_m has a one-atom kill refinement. Neither Theorem 3.2 (bound 2(m+1)g(2m) = e^{O(√(m log m))}) nor Corollary 3.4 applies. No conflict.
- **Report 1's Theorem 2 machine** (D absorbing, hence frozen): by report 1's Proposition 6 every trap has x = (b; c) ∈ R, A ⊇ c, and y_0 = (a; c) stays put; the deviation step is the first R3 step, where u_1 = (b; c) goes to Cl, which is not frozen. So all its traps have alive deviations and Corollary 3.4 does not apply. No conflict.
- **§5.1, alive-deviation lemma (OPEN in report 2): FALSE**, given report 1's Theorem 1. P_m is orbit-infinite, no trap of it has a one-atom kill refinement (F_0 = ∅), and ℓ(P_m) = m! = e^{(1−o(1)) d ln d}. That is not poly(n, d)·g(O(d)) = e^{O(√(d log d))} for fixed n = 2. Consequences:
  - the sentence "With Corollary 3.4 it would give ... a Landau-type answer to (D)" describes a conclusion that is false;
  - the Verdict's "Gap (D) in general: not closed ... no super-Landau lower bound" is superseded: report 1 gives log M(2, d) = Θ(d log d);
  - §5.1's diagnosis is *consistent* with P_m and in fact describes it: the deviation of x = (b; init) is alive (it enters M), and the long run is a counter in the relative arrangement of x's register against z's register, which lies in A ("visible"). Likewise the §2 heuristic that the e^{d log d} lives in the visible atoms is borne out.
- **§4 "Lesson" and §5.2 dead end 1** ("making z monitor the extra visible atoms ... opens a cheap trap elsewhere"): an honest record of the author's attempts, but superseded. P_m makes z monitor *every* parameter (an unaddressed M-point survives only if its register equals c) and avoids the cheap trap by sending mismatched points to a non-frozen waiting room I, in which generic copies are inert, rather than to a frozen orbit or back into V. Dead end 1's argument assumed V-points that meet a parameter die; P_m's z must meet the parameters to survive.

## E. Other claims

### E.1 §2 holonomy reduction

- **Lemma 2.1 — CONFIRMED.** Checked: τ_i fixes supp(y_0) ⊆ A ∪ F_y, so y_0 w^{τ_i} = y_0^σ; σ commutes with w^{τ_i}. supp_A(x′) and F_z avoid supp(w^{τ_i}), so x′ = z_0^κ with κ ∈ Aut_{A ∪ supp(w^{τ_i})} (lemma on generic points of a single orbit, (a)), and x′ w^{τ_i} = x′^μ with μ = κ^{-1}σ′κ moving only supp_A(x′). The claim "μ does not depend on i" is true (take θ fixing A ∪ supp(x′) with w^{τ_1 θ} = w^{τ_i}) but not needed: xW ∈ Orbit_A(x′) holds anyway. The trap conditions follow from Fixing Lemma (a).
- **Lemma 2.2 — CONFIRMED.** The shortened word keeps (x, A, y_0, z_0): π^{-1} ∈ H maps F_y and F_z onto themselves, so y_0 w′ and z_0 w′ are again y_0, z_0 with permuted free atoms; Orbit_A(xw′) = Orbit_A(x′) because π ∈ Aut_A, so it differs from Orbit_A(x); disjointness survives. The pair (s, t) = (0, j) cannot occur, since π ∈ Aut_A would give Orbit_A(x) = Orbit_A(x′).
- **Corollary 2.3 — CONFIRMED.** Here H, k_y, k_z are those of the given trap; the shortest permuted trap with the same data gives the bound.
- **One-orbit remark — GAP.** The extension of Lemma 2.1 is fine: with z_0 = y_0 and r = ord σ, xW = x′^{μ^{−1}}, and this differs from x unless x′ = x^μ. But Lemma 2.2 does not extend as claimed. The shortened word has xw′ = x′^{π^{-1}}, and the side condition "xw ∉ {x^μ : μ a permutation of supp_A(x)}" is not preserved, because π ∈ H need not map supp_A(x) to itself. Example: if x′ = x^κ with κ ∈ Aut_A moving X_F to fresh atoms, a coincidence (x_s, y_s)^π = (x_t, y_t) can give xw′ = x, and then w′ is not a trap. *Repair:* in the one-orbit case use H_x = H ∩ Aut_{supp(x)}. If π fixes supp(x) pointwise, x′^{π^{-1}} = x^μ forces x′ = x^μ, so the side condition is preserved. This costs the same refinement as agent 4's mode y (R_c ⊇ supp(x)). Since Corollary 2.3 and the Verdict only use the two-orbit case, nothing else depends on this.
- The "PROVED count" in §2 (H-orbits still record e^{Θ(d log d)} patterns): correct as a count of the state space, upper and lower.

### E.2 §5.1 side claim (HEURISTIC section) — FALSE as stated

"Even with one free atom in each of y and z (always possible: take A = (supp(x) ∪ supp(xw)) ∖ {a}, cf. agent 4's Lemma 1 and the Fixing Lemma (c))." Agent 4's Lemma 1 *shrinks* A to A ∩ (supp(x) ∪ supp(xw)), and Fixing Lemma (c) needs orbits of the same dimension. Neither allows enlarging A to all but one atom. Counterexample (`one_free_atom.py`): Q = 𝔸^(2) ⊔ {⊥}, f_{b,b′} kills tuples meeting {b, b′} and swaps the others. w = f_{1,2} f_{3,4} is a trap witnessed by ((1,2), ∅), but by neither ((1,2), {1}) nor ((1,2), {2}): the generic point (1, u) or (u, 2) is killed by f_{1,2}. One can always *rebuild* a one-free-atom y-witness (Step 1 does this), but for a different point and word, not for the given trap, and nothing comparable is shown for z.

### E.3 §6 "structural remark (PROVED, immediate)" — GAP

The first sentence is true: the orbit of (Z, z) takes n values. The inference "so the e^{K log K} of the count comes only from how supp(X_t) sits relative to R" is false under its literal reading. Take the set-tagged objects X_C of report 1 §4.1 with C ⊆ R: the object X_C is fixed and sits in R in one way, and all pairs (X_C, (b; t)), with t an ordering of C, lie in one orbit of E. Yet they fall into K! distinct Aut_R-orbits, one per ordering t. So the K! comes from how the *point* orders supp(X_t) relative to R, not from the object. Report 1's Theorem 3 runs through all K! of them with X_t constant. Correct version: the K-dependence comes from the Aut_R-orbit of the pair (X_t, x_t), i.e. from supp(X_t) ∪ supp(x_t) relative to R, which for non-strong objects includes a K! factor.

### E.4 §4 subset clock

- **"The clock" — CONFIRMED** as stated, i.e. among traps whose witness has visible set exactly C. supp(y_t) = C ∪ F_y while y is alive (clock moves only permute atoms). Every generator h_{C′,b′} keeping y alive has C′ ⊆ C ∪ F_y and C′ ∩ F_y = ∅, so C′ = C. y_t is determined by N_t because relative orders are preserved, and nxt is one cycle of length C(d, k). The exhibited word is a trap: x is killed by h_{C,b} with b ∈ X_F, and ⊥ is fixed. It is not a lower bound on ℓ, and the report does not claim one.
- "Theorem 3.2 then gives ℓ ≤ 2d·g(2d−2); a direct count gives d·g(d−1)" (unlabelled): correct. Clock moves never pick up atoms, so ρ permutes supp(y′_0) ∖ {a′} (d − 1 atoms).
- **Computer checks — CONFIRMED** (re-run, `out/subsetclock_rerun.txt`, `out/umodel_rerun.txt`): shortest closed walks 15 (d = 6, k = 2) and 20 (k = 3) with the visible set forced, 2 otherwise (colex, revdoor, random:1); umodel kill ℓ = 2, 2 for (3,2), (4,2); id ℓ = 3, 4; two ℓ = 2, 2. Extra: (3,1) kill ℓ = 3 = C(3,1), which is forced since d − 1 = m there; (4,3) kill ℓ = 2.
- §3.2 random checks: `randkill.py 2 200 1` and `randkill.py 2 100 2 V` reproduce the reported histograms exactly; the d = 3 outputs are in `scripts/2/out/` (not re-run).

### E.5 §7 ℓ′ — CONFIRMED

ℓ′ ≤ ℓ is trivial. For L3, a trap or leak needs supp_A(x) ≠ ∅, so x ∈ 𝔸^(d); its generic copy y_0 must survive every step, so it is never met, so y_j = y_0^{σ^j} and ord σ | j. For L1, every composite O_c → O_{c∘σ^j} is an endomorphism only if ord σ | j. With the upper bounds of Theorems 3.2 and 3.3 this gives Θ(√(d log d)) and Θ(√(K log K)) on 𝒦′. The general statement is labelled HEURISTIC and is consistent with report 1 (P_m has ℓ′ = ℓ = m!).

## Scripts (`scripts/review-2/`)

Run from that folder with plain `python3` (standard library only). Report 2's and agent 4's scripts are imported read-only. Agent 4's solver changed on disk during this review (md5 241eaf94… in report 2, 5a76b439… at 20:02 today; the diff against HEAD only adds a parallel driver). My scripts therefore import a frozen copy, `solver_snapshot/trapsolver.py` (md5 5a76b439cce38dd06265166a75329bd8).

| script | what | run |
| --- | --- | --- |
| `pm_not_in_K.py` | P_m (report 1's encoding) has F_0 = ∅ and violates 𝒦′, m = 1..4 | `python3 pm_not_in_K.py` |
| `kprime_random.py` | report 2's 𝒦′ generator on Q with many orbits; exact ℓ vs n·d·g(2d−2) | `python3 kprime_random.py 1 8 2000 13`, `python3 kprime_random.py 2 3 200 15` |
| `kprime_frozen.py` | own 𝒦′ generator with a frozen orbit Z ≅ 𝔸 (kills into Z, also onto parameters) | `python3 kprime_frozen.py 2 2 300 24`, `python3 kprime_frozen.py 3 1 40 25` |
| `one_free_atom.py` | counterexample of §E.2 | `python3 one_free_atom.py` |
| `out/` | outputs of all runs, including the re-runs of report 2's scripts | |
