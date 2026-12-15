# 4. An exact shortest-trap solver, and experiments in dimensions 2 and 3

**Status: in progress.** Sections 1 and 2 are written; section 3 is being filled in as runs finish.

## Verdict

(pending — preliminary: the solver is proved exact and agrees with symb.py on 1,478 of 1,500 random systems where symb.py is conclusive, 0 disagreements; a one-orbit monoid on A^(2) with one generator orbit already has ℓ = ℓ′ = 6 > max(g(2), 2!) = 2.)

## 1. Theory of the solver

Throughout: a monoid on an equivariant orbit-finite Q (so supp(Q) = ∅ and every finite A is allowed as a witness set). Σ is given by finitely many generator orbits g, each a family f^g_b (b ∈ 𝔸^(p_g)) with f^g_b supported by b and (f^g_b)^π = f^g_{b^π}. Every equivariant orbit-finite Σ has this form: pick f in an orbit, list supp(f) as b, and put f^g_{b^π} = f^π (well defined, since f^π depends only on π on supp(f)). A word is w = f_1 ⋯ f_j with f_i = f^{g_i}_{b_i}; put B(w) = b_1 ∪ ⋯ ∪ b_j, so supp(w) ⊆ B(w). For a tuple s = (s_1, …, s_m) of points, s f = (s_1 f, …, s_m f).

### 1.1 Normal forms of witnesses

**Lemma 1 (PROVED).** If w is a trap witnessed by (x, A), it is also one witnessed by (x, A′), A′ = A ∩ (supp(x) ∪ supp(xw)). If w is a leak witnessed by (x, A), it is also one witnessed by (x, A ∩ supp(x)).

*Proof.* Orbit_A(x) ⊆ Orbit_{A′}(x) (as Aut_A ⊆ Aut_{A′}), and both have dimension |supp(x) ∖ A| = |supp(x) ∖ A′|, because A ∖ A′ is disjoint from supp(x). By the Fixing Lemma (c), w generically fixes one iff it fixes the other. The same holds for xw. For a leak, A″ = A ∩ supp(x) gives the same argument for x, and supp_{A″}(x) = supp_A(x). ∎

(v5's margin remark at Lemma 6 allows A ∩ supp(w) instead; the two can be combined, A ∩ supp(w) ∩ (supp(x) ∪ supp(xw)), but the solver uses only Lemma 1: supp(w) is not known when the search starts, while supp(x) ∪ supp(xw) is, up to a finite guess, see 1.2.)

**Lemma 2 (generic-point criterion, PROVED).** Let w be a word, B = B(w). Then w is a trap witnessed by (x, A) iff xw ≠ x and w fixes some y ∈ Orbit_A(x) and some z ∈ Orbit_A(xw) with supp_A(y) ∩ B = ∅ = supp_A(z) ∩ B. In that case w fixes *every* such y and z. Similarly w is a leak witnessed by (x, A) iff supp_A(x) ⊄ supp(xw) and w fixes some y ∈ Orbit_A(x) with supp_A(y) ∩ B = ∅.

*Proof.* By the lemma on generic points of a single orbit, #_B Orbit_A(x) = {y ∈ Orbit_A(x) : supp_A(y) ∩ B = ∅}. As B ⊇ supp(w), the Fixing Lemma (a), (iv) ⇔ (i), says: w fixes one point of #_B Orbit_A(x) iff it generically fixes Orbit_A(x) iff it fixes all of #_B Orbit_A(x). Same for xw. ∎

### 1.2 Configurations and runs

A **trap configuration** c is one of
- mode **y**: c = (x, A, y0) with y0 ∈ Orbit_A(x); state space Q², start s_0 = (x, y0), target set T_c = {(x′, y0) : x′ ∈ Orbit_A(x), x′ ≠ x}; free atoms F_c = supp_A(y0); reference set R_c = supp(x) ∪ supp(y0).
- mode **yz**: c = (x, A, y0, z0) with y0 ∈ Orbit_A(x) and z0 ∉ Orbit_A(x); state space Q³, start s_0 = (x, y0, z0), target set T_c = {(x′, y0, z0) : x′ ∈ Orbit_A(z0)}; free atoms F_c = supp_A(y0) ∪ supp_A(z0); reference set R_c = supp(y0) ∪ supp(z0).

A **leak configuration** is c = (x, A, y0) with y0 ∈ Orbit_A(x); state space Q², start (x, y0), T_c = {(x′, y0) : supp_A(x) ⊄ supp(x′)}, F_c = supp_A(y0), R_c = supp(x) ∪ supp(y0).

The **c-run** of a word w = f_1 ⋯ f_j is s_t = s_0 f_1 ⋯ f_t. It is **admissible** if every b_i avoids F_c, and **successful** if j ≥ 1 and s_j ∈ T_c.

**Lemma 3 (soundness, PROVED).** If the c-run of w is admissible and successful, then w is a trap (resp. leak) witnessed by (x, A).

*Proof.* B(w) avoids F_c ⊇ supp_A(y0), and w fixes y0 ∈ Orbit_A(x) (the y-coordinate of s_j is y0). Mode y: xw = x′ ∈ Orbit_A(x) ∖ {x}, so Orbit_A(xw) = Orbit_A(x) ∋ y0 and xw ≠ x; Lemma 2 with z = y0. Mode yz: w fixes z0, supp_A(z0) ⊆ F_c avoids B(w), and z0 ∈ Orbit_A(xw) because xw ∈ Orbit_A(z0); moreover Orbit_A(xw) = Orbit_A(z0) ≠ Orbit_A(x), so xw ≠ x; Lemma 2. Leak: Lemma 2 directly. ∎

Note the role of x ≠ xw: in mode yz it is automatic, which is why supp(x) need not be in R_c there.

**Canonical configurations.** Let 𝒞 be the set of configurations with
1. A ⊆ supp(x) ∪ supp(z0) (mode yz), A ⊆ supp(x) (modes y and leak);
2. supp_A(y0) disjoint from supp(x) ∪ supp(z0), and supp_A(z0) disjoint from supp(x) ∪ supp(y0);
3. supp_A(x) ≠ ∅.

**Lemma 4 (completeness, PROVED).** If w is a trap (resp. leak), then the c-run of w is admissible and successful for some c ∈ 𝒞.

*Proof.* Let (x, A) be a witness; by Lemma 1 assume A ⊆ supp(x) ∪ supp(xw) (leak: A ⊆ supp(x)). If supp_A(x) = ∅ then Orbit_A(x) = {x} and generic fixing means xw = x, impossible for a trap or a leak; so 3 holds. Let D = A ∪ supp(x) ∪ supp(xw) ∪ B(w), and pick y0 ∈ Orbit_A(x) with supp_A(y0) ∩ D = ∅ (rename supp_A(x) to fresh atoms).
- If Orbit_A(xw) = Orbit_A(x) (or w is a leak): take c = (x, A, y0). Points of one A-orbit have the same A-atoms, so A ∩ supp(xw) = A ∩ supp(x) and A ⊆ supp(x). The run is admissible since B(w) ∩ F_c = ∅, and w fixes y0 by Lemma 2 ("every such y"); so s_j = (xw, y0) ∈ T_c.
- Otherwise pick z0 ∈ Orbit_A(xw) with supp_A(z0) ∩ (D ∪ supp(y0)) = ∅ and take c = (x, A, y0, z0), mode yz (z0 ∉ Orbit_A(x)). A ∩ supp(xw) = A ∩ supp(z0) gives 1; 2 holds by the choices; w fixes y0 and z0 by Lemma 2, and xw ∈ Orbit_A(z0). ∎

**Lemma 5 (finitely many configurations, PROVED).** If the c-run of w is admissible and successful, so is the c^π-run of w^π = f_1^π ⋯ f_j^π, for every π ∈ Aut(𝔸); and f_i^π = f^{g_i}_{b_i^π} is again a generator instance. 𝒞 is a finite union of Aut(𝔸)-orbits. For Q a sum of kinds 𝔸^(k) (no symmetry) a set of representatives is: x = (K, (0, …, k−1)); A_x ⊆ {0, …, k−1}, A_x ≠ supp(x); y0 = x with the atoms outside A_x replaced by fresh atoms; and in mode yz, a kind K′ and for each coordinate of z0 a choice "an atom of A_x (injectively) / a new atom of A / a free atom", the new and free atoms being fresh; A = A_x ∪ {new atoms}.

*Proof.* Equivariance of runs, admissibility and T_c is clear (π maps F_c to F_{c^π}). By 1 and 2, a canonical configuration is determined up to Aut(𝔸) by the orbit of x, the set A ∩ supp(x), and for each coordinate of z0 whether it is an atom of A ∩ supp(x) (and which), an atom of A ∖ supp(x) (all of these occur in z0, by 1), or an atom outside A (then, by 2, fresh). ∎
For kinds with symmetry the same list covers 𝒞 with repetitions; the code removes the obvious ones.

### 1.3 The finite graph

Fix c ∈ 𝒞, let H = Aut_{R_c}(𝔸). Note F_c ⊆ R_c and A ⊆ R_c (by 1, A ∩ supp(x) = A ∩ supp(y0)). Let Γ_c be the graph whose vertices are the H-orbits of Q^m (m = 2 or 3), with an edge O → O′ iff s f ∈ O′ for some s ∈ O and some generator instance f whose parameters avoid F_c.

**Lemma 6 (PROVED).**
(a) Γ_c is finite.
(b) If O → O′ is an edge and s ∈ O, then s f ∈ O′ for some generator instance f with parameters avoiding F_c.
(c) T_c is a union of H-orbits.
(d) An admissible successful c-run of length j exists iff Γ_c has a walk of length j from the orbit of s_0 to an orbit inside T_c.

*Proof.* (a) Q^m is orbit-finite, so it has finitely many R_c-orbits. (b) Let s′ ∈ O and f = f^g_b with s′ f ∈ O′ and b ∩ F_c = ∅; write s = s′^σ with σ ∈ H. Then s f^σ = (s′ f)^σ ∈ O′, and f^σ = f^g_{b^σ} with b^σ ∩ F_c = (b ∩ F_c)^σ = ∅, since σ fixes F_c ⊆ R_c pointwise. (c) H fixes y0, z0 and A pointwise, so it preserves "y-coordinate = y0", "z-coordinate = z0" and Orbit_A(z0); in modes y and leak it also fixes x, so it preserves "x′ ≠ x", Orbit_A(x) and "supp_A(x) ⊄ supp(x′)". (d) (⇒) Map the run to its orbits. (⇐) Lift the walk from s_0 itself by (b); the endpoint lies in an orbit inside T_c by (c). ∎

**Theorem (PROVED).** ℓ(Σ) is the minimum, over the finitely many representatives c of 𝒞 in modes y and yz, of the distance in Γ_c from the orbit of s_0 to T_c; ℓ′(Σ) is the same minimum over modes y, yz and leak. Both are ∞ iff there is no trap (resp. no trap or leak); and then ⟨Σ⟩ is orbit-finite (for ℓ′ by v5's main theorem directly; for ℓ with the leak-to-trap lemma of q1-leaks-redundant.md). So the BFS decides orbit-finiteness.

*Proof.* Lemmas 3, 4, 5 and 6(d). ∎

**Pruning (PROVED).** If a ∈ supp_A(y0) is missing from the y-coordinate of some state of an admissible run, the run cannot be successful: parameters avoid a, and supp(u f) ⊆ supp(u) ∪ b, so a never comes back, while y_j = y0 contains a. The same for z0. So the search drops such states. (This is the first half of the brief's observation 2; it is used only as a pruning rule.)

**Comparison with the brief's observation 1.** The brief takes R = supp(xw) ∪ supp(y0) ∪ supp(z0) and a singleton end node, which needs xw to be guessed in advance. The version above guesses only the A-orbit of xw (through z0), uses R_c = supp(y0) ∪ supp(z0) in mode yz, and splits off mode y (Orbit_A(xw) = Orbit_A(x)) where the z-coordinate is redundant. All details asked in the brief are covered: A ⊆ supp(x) ∪ supp(xw) (Lemma 1; v5's A ⊆ supp(w) is also allowed but not needed), a walk yields a trap (Lemma 3: xw ≠ x and the Fixing Lemma (a)), nothing is lost up to R-orbits (Lemma 6), and parameters may be assumed to avoid F rather than just supports (Lemma 4: y0, z0 are chosen fresh for all parameters).

## 2. Implementation and validation

(being written; preliminary results)
- `scripts/4/trapsolver.py`: `shortest_trap(Q, gens, leaks=False)`, a level-synchronous BFS over the disjoint union of the graphs Γ_c, with canonical forms modulo Aut_{R_c} (rename the atoms outside R_c in order of first occurrence). The optimal word is replayed concretely and re-checked by `check_trap`/`check_leak`, which test the definition through the Fixing Lemma (a)(iv), independently of the search.
- Validation, COMPUTER-CHECKED: L3 for σ ∈ Sym(d), d ≤ 5 (ℓ = ℓ′ = ord σ); example C for L = 1..5 (ℓ = ℓ′ = L² = (n−1)²); both cycle examples; random cross-check against symb.py: 1,500 systems (seed 2), 1,478 exact comparisons for each of ℓ and ℓ′ (lengths up to 10) and 22 lower-bound comparisons, **0 disagreements**.

## 3. Experiments

(pending)

## 4. Dead ends

(pending)

## 5. How to run
Scripts are in `scripts/4/`; run them from that folder with plain `python3`. See `scripts/4/README.md`.
