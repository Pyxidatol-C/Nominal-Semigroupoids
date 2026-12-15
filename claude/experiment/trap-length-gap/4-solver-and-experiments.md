# 4. An exact shortest-trap solver, and experiments in dimensions 2 and 3

> **Summary of the whole investigation:** [SUMMARY.md](SUMMARY.md).

**Status: complete.** Written by Claude (report 4 of the trap-length-gap workflow), not checked by the user. Every run reported here finished, unless it is marked "not completed" (stopped by the 20-minute limit; partial results stated) or "not run".

## Verdict

1. **An exact algorithm (PROVED) and a tested implementation.** The brief's observation 1 holds after small repairs (§1). ℓ(Σ) and ℓ′(Σ) are minima, over finitely many canonical configurations c, of a distance to a target set in a finite graph Γ_c of Aut_{R_c}-orbits. A configuration fixes the orbit of x, a witness set A ⊆ supp(x) ∪ supp(xw), a generic point y0 of Orbit_A(x), and, when Orbit_A(xw) ≠ Orbit_A(x), a generic point z0 of Orbit_A(xw). No path at all means ⟨Σ⟩ is orbit-finite, so the search decides orbit-finiteness. Witness sets must be allowed to meet supp(xw) ∖ supp(x) (Remark in §1.1). `scripts/4/trapsolver.py` implements this as `shortest_trap(Q, gens, leaks=False)` (and a parallel `shortest_trap_par`); it returns the length, an optimal word and a witness, re-checked against the definition. COMPUTER-CHECKED against every known example (L3, L3lcm, example C for L ≤ 7, which re-verifies the (n−1)² that the brief flagged, the cycle examples, two_cycles) and against symb.py on 1,500 random systems and the 4,000 systems of family 8, with 0 disagreements. Side result: the 26 undecided systems of family 8 are orbit-finite.
2. **Exact small values in d = 2, 3 (COMPUTER-CHECKED; one generator orbit with one parameter; exhaustive).** max ℓ = 6 on 𝔸^(2), 15 on 𝔸^(2) ⊔ 𝔸^(2), 12 on 𝔸^(2) ⊔ 𝔸 ⊔ 𝔸, 12 on 𝔸^(3) and on 𝔸^(3) ⊔ 1. max ℓ′ is the same, except 9 on 𝔸^(2) ⊔ 𝔸 ⊔ 𝔸. The extremal one-orbit system S6 (ℓ = ℓ′ = 6 on 𝔸^(2)) has a complete hand proof (PROVED, §3.1); the other extremal systems rest on the solver and, where stated, on symb.py (§3.6). Hill climbing over more parameters, generator orbits and orbits (HEURISTIC) finds nothing above 12 in d = 3; in d = 2 it finds 8 on 2,1 and 16 on 2,2,1, besides the chains below. A hand-made counter chain over S12 reaches 16 at (n, d) = (3, 3), but grows only linearly in n (§3.5).
3. **In n at d = 2.** The chains D_m (n = m, d = 2, one generator orbit, one parameter) have ℓ = ℓ′ = (m+1)(2m+1) for 2 ≤ m ≤ 7 (COMPUTER-CHECKED; CONJECTURE for all m), so M(n, 2) ≥ (n+1)(2n+1) for 2 ≤ n ≤ 7. This is quadratic, like example C in d = 1; my searches (n ≤ 4) found nothing faster.
4. **On question (D), my data cannot separate Landau-like from factorial growth.** At d ≤ 3, (d−1)! ≤ 2 and g(d) ≤ 3, while the small extremal systems reach 6 to 28. They are *window machines*: x shares atoms with the generic point y and drifts against it. They are not permutation holonomy, and their natural families grow polynomially: the d-dimensional shift member has ℓ ≤ 4d for d ≤ 5 (COMPUTER-CHECKED upper bounds; 15 ≤ ℓ ≤ 16 at d = 4), and I expect linear growth (HEURISTIC). Question (D) is settled instead by report 1's permutation machine P_m (n = 2, d = m + 1, ℓ = ℓ′ = m!). My independent check, on my own encoding of its definition, is COMPUTER-CHECKED: ℓ = ℓ′ = 1, 2, 6 for m = 1, 2, 3, and no leaks for m ≤ 4; for m = 4 only the upper bound ℓ ≤ 24 (the search for shorter traps did not complete in 20 minutes).
5. **ℓ against ℓ′.** max ℓ′ = max ℓ in every exhaustive class except 2,1,1 (12 against 9). Single systems with ℓ′ < ℓ: T12 (12, 9), U16 (16, 12), V8 (8, 4).

## 1. Theory of the solver

Throughout: a monoid on an equivariant orbit-finite Q (so supp(Q) = ∅ and every finite A is allowed as a witness set). Σ is given by finitely many generator orbits g, each a family f^g_b (b ∈ 𝔸^(p_g)) with f^g_b supported by b and (f^g_b)^π = f^g_{b^π}. Every equivariant orbit-finite Σ has this form: pick f in an orbit, list supp(f) as b, and put f^g_{b^π} = f^π (well defined, since f^π depends only on π on supp(f)). A word is w = f_1 ⋯ f_j with f_i = f^{g_i}_{b_i}; put B(w) = b_1 ∪ ⋯ ∪ b_j, so supp(w) ⊆ B(w). For a tuple s = (s_1, …, s_m) of points, s f = (s_1 f, …, s_m f).

### 1.1 Normal forms of witnesses

**Lemma 1 (PROVED).** If w is a trap witnessed by (x, A), it is also one witnessed by (x, A′), A′ = A ∩ (supp(x) ∪ supp(xw)). If w is a leak witnessed by (x, A), it is also one witnessed by (x, A ∩ supp(x)).

*Proof.* Orbit_A(x) ⊆ Orbit_{A′}(x) (as Aut_A ⊆ Aut_{A′}), and both have dimension |supp(x) ∖ A| = |supp(x) ∖ A′|, because A ∖ A′ is disjoint from supp(x). By the Fixing Lemma (c), w generically fixes one iff it fixes the other. The same holds for xw. For a leak, A″ = A ∩ supp(x) gives the same argument for x, and supp_{A″}(x) = supp_A(x). ∎

(v5's margin remark at Lemma 6 allows A ∩ supp(w) instead; the two can be combined, A ∩ supp(w) ∩ (supp(x) ∪ supp(xw)), but the solver uses only Lemma 1: supp(w) is not known when the search starts, while supp(x) ∪ supp(xw) is, up to a finite guess, see 1.2.)

**Remark (PROVED).** For traps, Lemma 1 cannot be sharpened to A ⊆ supp(x): A may need atoms of supp(xw) ∖ supp(x). Example: Q = 𝔸 ⊔ 𝔸^(2), points S(t) and P(t0, t1); one generator orbit f_{b,c}, (b, c) ∈ 𝔸^(2), with S(t) ↦ P(b, c) if t = b and S(t) ↦ S(t) otherwise, P(t0, t1) ↦ P(t0, t1) if t1 = c and P(t0, t1) ↦ P(t1, t0) otherwise. Then f_{0,1} is a trap witnessed by (S(0), {1}): xw = P(0, 1) ≠ x, the generic point S(u) (u ∉ {0, 1}) of Orbit_{{1}}(S(0)) is fixed, and so is the generic point P(v, 1) of Orbit_{{1}}(P(0, 1)). No trap of length 1 has a witness with A ⊆ supp(x): supp_A(x) ≠ ∅ forces A = ∅; then a moving x = S(b) goes to P(b, c), and the generic points P(v, v′) (v′ ≠ c) of Orbit_∅(P(b, c)) are moved; and x ∈ P is no better, since Orbit_∅(x) = P is not generically fixed. COMPUTER-CHECKED (`anew_test.py 300 3`): restricted to A ⊆ supp(x), the solver gives 2 for this example, and on 300 random systems (d = 2, one or two generator orbits, p ≤ 2) the restriction changes ℓ in 10 cases, 5 of them from finite to "no trap". So the "new atoms of A" in Lemma 5 below are needed.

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

### 2.1 The solver (`scripts/4/trapsolver.py`)

- **Input.** Q is a dict of kinds: name → arity (a tagged copy of 𝔸^(k)), or name → (arity, generators of a group G of coordinate permutations), for 𝔸^(k)/G (e.g. 2-sets). Σ is a list of generator orbits (p, rule), rule(b, point) being the image under f_b; `check_rule` verifies equivariance on every equality type (and G-invariance). `TableRule` builds a rule from a table on equality types; this is the format of all searches.
- **Search.** `shortest_trap(Q, gens, leaks=False)` enumerates the representatives of 𝒞 (Lemma 5) and runs one level-synchronous BFS over the disjoint union of the graphs Γ_c. A vertex is stored as its canonical form modulo Aut_{R_c}: R_c is numbered 0..r−1 and the other atoms are renamed −1, −2, … in order of first occurrence (for kinds with symmetry, minimised over representatives). Parameters range over (R_c ∖ F_c) ∪ (atoms of the state) ∪ p fresh atoms (fresh ones in canonical order), which covers every H-orbit of (state, parameters). States losing a free atom of y0 or z0 are pruned (§1.3). The first target found is at the minimal depth.
- **Output.** The optimal path is replayed on concrete atoms (Lemma 6(b)), renamed to small integers, and re-checked by `check_trap` / `check_leak`, which test the definition through Lemma 2 (one generic point of each orbit, B = all parameters), independently of the search. `.length = inf` means no trap (no trap or leak), i.e. ⟨Σ⟩ is orbit-finite.
- **Parallel variant.** `shortest_trap_par` runs one BFS per configuration in forked workers, the cheap configurations (modes y, leak) first; their best length U caps all later searches at depth U − 1. Same answer, much faster when there are thousands of configurations (dimension 4).
- **Cost.** The number of configurations grows quickly with d (200 for 𝔸^(3), 2,192 for 𝔸^(4)), and so does each Γ_c: extremal d = 2 systems take well under a second, d = 3 ones seconds to a minute. A d = 4 one (the shift member of §3.5) took 1,790 s on 8 cores (under heavy machine load), visiting 315 million states with a cap of 3 million per configuration, and still left 54 of its 2,192 configurations undecided at depth 15. Exhaustive or hill-climbing searches are therefore limited to d ≤ 3; d = 4 is reachable only for single systems with a short mode-y trap (which caps the depth of all other searches).

### 2.2 Validation (all COMPUTER-CHECKED)

| test | script | range | result |
| --- | --- | --- | --- |
| L3 (q2-q3 note) | `test_solver.py` | σ ∈ Sym(d), d ≤ 5 (7 permutations) | ℓ = ℓ′ = ord σ |
| L3lcm (two copies of 𝔸^(d), ρ₁ on the first, ρ₂ on the second) | `test_solver.py` | d ≤ 3 | ℓ = ℓ′ = lcm(ord ρ₁, ord ρ₂) |
| example C | `test_solver.py` | L = 1..7 | ℓ = ℓ′ = L² = (n−1)²; this **re-verifies** the explorer's claim the brief flagged, for L ≤ 7 |
| cycle of constants 𝔸 + {c_0..c_{q−1}} | `test_solver.py` | q ≤ 5 | ℓ = q, ℓ′ = 1 |
| cycle of objects, as a monoid on the sum | `test_solver.py` | p ≤ 4 | ℓ = ℓ′ = p |
| `two_cycles` (two cycles of orbits of 𝔸^(d)) | `test_solver.py`, `examples.py` | (n, d) ≤ (4, 3) | ℓ = lcm(q₁ ord ρ₁, q₂ ord ρ₂), e.g. 18 for (4, 3) |
| random systems vs symb.py | `crosscheck.py 1500 2 6 3000` | 1,500 systems, d ≤ 3, n ≤ 3, 1–2 generator orbits, p ≤ 2 | 1,478 exact comparisons for each of ℓ and ℓ′ (lengths up to 10), 22 lower-bound comparisons, **0 disagreements** |
| family 8 of the v2 review vs symb.py and am.py | `family8.py all` | all 4,000 systems | 3,872 exact comparisons for each of ℓ and ℓ′, 128 lower-bound comparisons, 0 disagreements; all 1,096 systems that am.py proves orbit-finite have no trap |

symb.py is an independent implementation (orbits of whole morphisms of ⟨Σ⟩, then a literal trap/leak test); it is exact up to the last complete word length (`symbcheck.py`).

### 2.3 Side result: the 26 undecided systems of family 8 are orbit-finite

**Claim (COMPUTER-CHECKED, `family8.py`).** None of the 26 systems listed as undecided in q2-q3-shortest-traps.md (one object 𝔸^(2) ⊔ 𝔸 ⊔ {k}, one generator f_c per atom) has a trap or a leak. So all 26 are orbit-finite (v5's main theorem; the solver's "no trap or leak" is a complete search by the Theorem of §1.3). They are not small Q3 candidates.
The same run decides the whole family: 1,630 of the 4,000 systems are orbit-finite; the others have ℓ′ ≤ 6 and ℓ ≤ 6.

### 2.4 Independent check of report 1's permutation machine P_m(π)

`permmachine.py` re-encodes P_m(π) from the definition in §2.1 of 1-lower-bounds.md (nothing imported from `scripts/1/`): Q = I ⊔ M with I ≅ 𝔸, M ≅ 𝔸^(m+1) (n = 2, d = m + 1), one generator orbit f_{p,c} with m + 1 parameters, π = the non-identity permutations in lexicographic order followed by id (N = m!). `check_rule` confirms that the encoding is an equivariant rule.

COMPUTER-CHECKED:
- m = 1, 2, 3: ℓ = ℓ′ = 1, 2, 6 = m! (`python3 permmachine.py M 6 both`; full search over all configurations by `shortest_trap_par`, no state cap; m = 3 takes about 100 s per value on 6 cores). The optimal witnesses are x = (b; init), |A| = m, xw = (b; c), as report 1 says.
- m = 2, 3, 4: **no leak at all** (`permmachine.py M 1 leaks`: complete search over all leak configurations).
- m = 4 (d = 5, five parameters): the trap (f_{0,c})^24, c = (1, 2, 3, 4), witnessed by ((0; init), {1, 2, 3, 4}) of report 1's Lemma 2 passes `check_trap`, so ℓ ≤ 24; the search for a shorter trap or leak (`permmachine.py 4 6 bound 1000000`, all configurations to depth 23) did **not complete** within 20 minutes, so ℓ = 24 is not independently confirmed here.

This agrees with report 1's Theorem 1 for m ≤ 3 (and with its own check by an independent solver, `scripts/1/exact.py`). Report 1 also ran my solver on its own encoding for m = 3 (494 s); the run here is from a separate encoding.

## 3. Experiments

Systems are rule tables on equality types (`TableRule`); Q is written by the arities of its orbits, e.g. 2,2,1 = 𝔸^(2) ⊔ 𝔸^(2) ⊔ 𝔸 (n = 3, d = 2) and 0 = a one-point orbit. "One generator orbit, p = 1" means Σ = {f_b : b ∈ 𝔸}. Unless stated otherwise, all values below are exact values of ℓ (or ℓ′) of the systems concerned, computed by the solver (Theorem, §1.3), with the optimal trap re-checked by `check_trap`.

**Monotonicity (PROVED).** M(n+1, d) ≥ M(n, d): add a one-point orbit {⊥} fixed by every generator. No run enters ⊥, and x = ⊥ gives no trap or leak (supp_A(⊥) = ∅). The same holds within each class below (the new orbit is unused).

### 3.1 The flagship small example: one orbit, d = 2, ℓ = ℓ′ = 6

**Example S6.** Q = 𝔸^(2) (so n = 1, d = 2, K = 0), one generator orbit with one parameter:

    f_b(p, q) = (p, q)  if b = p,
                (q, p)  if b = q,
                (q, b)  if b ∉ {p, q}.

**Proposition S6 (PROVED; also COMPUTER-CHECKED by the solver and by symb.py).** ⟨Σ⟩ is orbit-infinite, and its shortest trap and its shortest trap-or-leak both have length 6: ℓ = ℓ′ = 6.

*Upper bound.* w = f_1 f_1 f_3 f_3 f_0 f_0 is a trap witnessed by ((0, 1), {0}). Run of x = (0, 1): (1, 0), (1, 0), (0, 3), (3, 0), (0, 3), (0, 3), so xw = (0, 3) ≠ x. Run of a generic y = (0, u) of Orbit_{{0}}(x), u ∉ {0, 1, 3}: (u, 1), (1, u), (u, 3), (3, u), (u, 0), (0, u) = y. As Orbit_{{0}}(xw) = Orbit_{{0}}(x), Lemma 2 gives a trap. So ⟨Σ⟩ is orbit-infinite (v5, Lemma 6).

*Lower bound.* Let w = f_{b_1} ⋯ f_{b_j} be a trap or a leak. By Lemma 4 there are a witness (x, A) and y ∈ Orbit_A(x), fixed by w, whose atoms outside A are never parameters and lie outside supp(x). Call such an atom *free*. A free atom u in a state (u, q) survives the next letter only if that letter is q (then the state becomes (q, u)); in a state (p, u) the letter p fixes the state, and a letter b ∉ {p, u} gives (u, b). So:
- (i) If both atoms of x are free (A ∩ supp(x) = ∅), the first letter drops an atom of y forever, contradicting yw = y.
- Otherwise exactly one atom a of x is in A (supp_A(x) ≠ ∅, Lemma 4), and the other, c, is not; y has u where x has c.

Call a *block* a maximal run of equal letters. A block p^m (m ≥ 2) maps a state (s, r) with p ≠ s to (p, r) if p ≠ r and to (r, s) if p = r; and the letter s fixes (s, r).
- (ii) x = (a, c), y = (a, u). By the survival rule, w = a^{e} p_1^{m_1} ⋯ p_k^{m_k} with m_i ≥ 2, p_i ≠ p_{i−1} (p_0 = a), and y_t runs through (p_i, u), so p_k = a. Then x runs through (p_i, r_i) where r_0 = c and r_i = r_{i−1} unless p_i = r_{i−1}, in which case r_i = p_{i−1}. A trap or a leak needs xw ≠ x, i.e. r_k ≠ c. k = 0: x is fixed. k = 1 is impossible (p_1 ≠ a = p_k). k = 2: (p_1, p_2) = (d, a); if d ≠ c, r never changes; if d = c, r goes c → a → c. So k ≥ 3 and j ≥ 2k ≥ 6.
- (iii) x = (c, a), y = (u, a). The first letter must be a; afterwards y = (a, u), and y can return to (u, a) only by a last letter a from a state (p_k, u) with p_k ≠ a. So w = a^{m_0} p_1^{m_1} ⋯ p_k^{m_k} a with m_0 ≥ 1, m_i ≥ 2, k ≥ 1, and j ≥ m_0 + 2k + 1. If k = 1: x goes to (a, c), then to (p_1, c) if p_1 ≠ c, and then a gives (c, a) = x; if p_1 = c, x goes to (c, a) and then to xw = (a, c). Then no atom of supp_A(x) = {c} is lost (no leak), and c ∉ A (A ⊆ supp(x) ∪ supp(xw) = {a, c}), so Orbit_A(xw) contains z = (a, v) with v free; z runs to (a, v), (c, v), (v, a) ≠ z (no trap). So k ≥ 2 and j ≥ 1 + 4 + 1 = 6. ∎

So already the one-orbit monoid on 𝔸^(2) needs 6 letters, more than g(2) = 2! = 2 and d^d = 4. The mechanism is not a permutation of coordinates: the y-run is a *sliding window* over the parameter sequence (a block p replaces the front by p), and x differs from y only in that its atom c may occur as a parameter, which shifts the window of x against that of y. The closing condition (y back to y0 while x is not back to x) then needs three blocks after the start.


### 3.2 Exhaustive search: one generator orbit with one parameter

COMPUTER-CHECKED (`search.py exhaust`, i.e. `run_exhaust.sh`): every rule table, solver for each.

| Q (arities) | n | d | tables | max ℓ | max ℓ′ | orbit-finite | systems with max ℓ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | 1 | 2 | 24 | **6** | 6 | 10 | 2 (S6 and its mirror) |
| 2,0 | 2 | 2 | 63 | 6 | 6 | 27 | 2 |
| 2,1 | 2 | 2 | 576 | 6 | 6 | 276 | 18 |
| 2,2 | 2 | 2 | 36,864 | **15** | 15 | 6,280 | 16 (D15 and relatives) |
| 2,0,0 | 3 | 2 | 512 | 6 | 6 | 248 | 8 |
| 2,1,0 | 3 | 2 | 5,000 | 6 | 6 | 2,338 | 82 |
| 2,1,1 | 3 | 2 | 62,208 | **12** | 9 | 28,712 | 24 (T12 and relatives) |
| 3 | 1 | 3 | 5,184 | **12** | 12 * | 78 | 12 (S12 and relatives) |
| 3,0 | 2 | 3 | 8,575 | 12 | 12 * | 559 | 12 |

Each row's "orbit-finite" count is the number of tables with no trap; the tables with no trap or leak are the same ones (COMPUTER-CHECKED in the rows with an ℓ′ run; PROVED in general by Q1 and v5's main theorem). The full distributions are in `scripts/4/out/exhaust_*.txt`, the extremal tables in `out/exhaust_*.jsonl`.

\* The exhaustive ℓ′ runs on 3 and 3,0 did not finish within the 20-minute limit (stopped; not completed). The value 12 needs no such run: ℓ′ ≤ ℓ ≤ 12 for every orbit-infinite table, and S12 (resp. S12 plus a fixed point) has ℓ′ = 12. The number of tables attaining ℓ′ = 12 is not known.

### 3.3 Hill climbing (more parameters, more generator orbits, more orbits)

HEURISTIC lower bounds (`search.py climb`, jobs in `climbs_d2.txt`, `climbs_d3.txt`, `climbs_seeded.txt`): random restarts plus single-entry mutations, keeping the best orbit-infinite system; "seeded" runs start every other restart from an extremal system above, lifted to more parameters/generators (`lift_table`). Each best value is the exact ℓ of the system found.

| Q | generator orbits (parameters) | best ℓ found | from |
| --- | --- | --- | --- |
| 2 | (2); (1,1); (0,1) | 6; 6; 6 | random and seeded from S6: no improvement |
| 2,0 | (2) | 6 | random |
| 2,1 | (2); (1,1) | **8**; **8** | random: more parameters or a second generator help here (p = 1 gives 6) |
| 2,2 | (2); (1,1) | 15; 15 | seeded from D15 (random restarts only reach 8) |
| 2,1,1 | (2); (1,1); (0,1) | 12; 12; 12 | seeded from T12 / random |
| 2,2,1 | (1) | **16** | random |
| 2,2,2 | (1); (1,1) | 28; 28 | seeded from D_3 (random restarts: 18) |
| 2,1,1,1 | (1); (0,1); (1,1) | 15; 14; 9 | random |
| 2,2,1,0 / 2,2,1,1 | (1) | 16 / 16 | random |
| 2,2,2,2 | (1) | 45; 28 | seeded from D_4 (no improvement); random |
| 3 | (1,1); (0,1); (2) | 12; 12; 12 | random and seeded from S12: no improvement over p = 1 |
| 3,1 | (1) | 12 | random |
| 3,3 | (1) | ≥ 9 (incomplete, see below) | seeded from `two_cycles` (6) |

Runs not completed or not run (dropped for time): 3,3 seeded from two_cycles (stopped at iteration 169 of 600, best 9); 3,3,3 seeded (stopped at iteration 2); the random d = 3 classes 3,2; 3,3; 3,1,1; 3,2,1; 3,3,1; 3,2,2; 3,1,1,1; 3,2,1,1; 3,3,3, the ℓ′ climbs on 3,1,1 and 3,2,1,1, and the seeded 3,3,3,3 and 3 (ℓ′) runs: **not run**. A 3,3 climb seeded from S12 plus a fixed copy of 𝔸^(3) (`out/seeds_S12x2.jsonl`) was stopped by the 15-minute limit: best 12 (the seed); 102 of its evaluations were cut off at 300,000 states (their ℓ is unknown).

Random restarts are weak: in every class where a structured system is known (D15, D_3, D_4) they stay far below it. So the table bounds M from below only. More parameters or a second generator orbit never beat the one-generator, one-parameter maximum, except on 2,1 (8 against 6).

### 3.4 A quadratic family in n for d = 2: the chains D_m

The extremal 2,2 system D15 generalises to m copies of 𝔸^(2) (`examples.chain2`):

    K_i(x0, x1), b ∉ {x0, x1}  ↦  K_0(x1, b)
    K_i(x0, b)                  ↦  K_{i+1}(x0, b)  (i < m−1),     K_{m−1}(x0, b) ↦ K_0(b, x0)
    K_0(b, x1)                  ↦  K_1(x1, b);      K_i(b, x1) ↦ K_i(b, x1)  (i ≥ 1)

n = m, d = 2, one generator orbit with one parameter.

**Claim (COMPUTER-CHECKED, `chaincheck.py`, m = 1..7).** ℓ(D_m) = ℓ′(D_m) = (m+1)(2m+1) for 2 ≤ m ≤ 7 (15, 28, 45, 66, 91, 120); D_1 is orbit-finite. symb.py confirms m = 2 (D15, all words of length ≤ 15) and, for m = 3, that there is no trap or leak of length ≤ 24 (run stopped by the time limit; `independent.py out/seeds_chain3.jsonl 0 28`).
**CONJECTURE.** ℓ(D_m) = (m+1)(2m+1) for all m ≥ 2, so M(n, 2) ≥ (n+1)(2n+1) ≈ 2n².

Mechanism (as for S6, §3.1): for the witness x = K_0(a, c), A = {a}, the generic y = K_0(a, u) moves only in *blocks*: a block of m+1 equal letters p ≠ (front) takes K_0(s, u) to K_0(p, u), through K_0(u, p), K_1(u, p), …, K_{m−1}(u, p); a block of m letters equal to the front is the identity. So y slides a window of length one over the parameter sequence. x sees the same letters, but its atom c may be a parameter, which shifts the window of x against that of y; the optimal word has 2m+1 blocks of length m+1 (e.g. D15: 333 111 333 111 000).

### 3.5 The one-orbit shift family in dimension d, and counter chains over it

COMPUTER-CHECKED (comparison on all equality types, under all 6 renamings of coordinates): the 12 extremal systems on 𝔸^(3) (one generator, p = 1, `out/exhaust_3_1_ell.jsonl`) are, up to renaming coordinates, members of the following family (`shiftfamily.py`), with (ρ, τ) = ((1,2,0), (0,2,1)) or ((1,2,0), (1,0,2)):

    f_b(t) = t ∘ τ                          if b occurs in t,
    f_b(t) = (b, t_1, …, t_{d−1}) ∘ ρ       if b does not occur in t,

e.g. **S12**: ρ = rotation, τ = swap of the last two coordinates, i.e. f_b(t0,t1,t2) = (t1,t2,b) if b ∉ t and (t0,t2,t1) if b ∈ t. COMPUTER-CHECKED: ℓ(S12) = ℓ′(S12) = 12 (solver; symb.py confirms that there is no trap or leak of length ≤ 10, and then stopped at the time limit). Over all 36 pairs (ρ, τ) ∈ Sym(3)² the values are {inf: 4, 3: 5, 4: 7, 5: 6, 6: 2, 8: 4, 9: 2, 11: 2, 12: 4}.
Mechanism: y = (a1, a2, u) with u free. A letter not in y followed by a letter in y slides the window (a1, a2) → (a2, b); a letter in y followed by a letter in y is the identity; u can never reach coordinate 0 (τ fixes it and a shift would drop it). The optimal word slides 6 times.

The same member in dimension d (ρ = rotation, τ = swap of the last two coordinates):
- COMPUTER-CHECKED (`shiftfamily.py yupper 6`): the shortest trap among the mode-y configurations with |A| = d − 1 has length 12, 16, 20 for d = 3, 4, 5. These are upper bounds on ℓ. For d = 6 this run is undecided (the two relevant configurations exceed 5 million states; no trap of length ≤ 16, resp. ≤ 17, in them).
- COMPUTER-CHECKED (`shiftfamily.py par 1,2,3,0 0,1,3,2`, all 2,192 configurations, cap 3 million states each): for d = 4, **15 ≤ ℓ ≤ 16**. A trap of length 16 is found (x = (0,1,2,3), A = {0,1,3}, xw = (0,1,5,3)); 2,138 configurations have no shorter trap, and the other 54 hit the cap after excluding all lengths ≤ 14. ℓ′ for d = 4: not run.
- HEURISTIC: this member grows linearly in d (ℓ ≤ 4d for d ≤ 5). So the natural extension of the extremal d = 3 system has nothing to do with g(d) or (d−1)! for large d: the window has only O(d) phases.

**Counter chains over S12 (n copies of 𝔸^(3)).** `chainshift.py` puts a counter on S12, in the spirit of D_m: m copies K_0, …, K_{m−1} of 𝔸^(3), one generator orbit with one parameter, and for each coordinate j a choice: b = t_j advances the counter (K_i(t) ↦ K_{i+1}(t), and K_{m−1}(t) ↦ K_0(t ∘ τ)), or acts as a "front" (as in D_m), or applies τ; b ∉ t gives K_0(t_1, t_2, b). For d = 2 and the D_m choice this is exactly D_m (`chainshift.py 2 m 1 0`: 15, 28 for m = 2, 3). COMPUTER-CHECKED (`run_chainshift.sh`, all 27 choices for each m):
- m = 2 (n = 2): ℓ ∈ {8, 9, 10, 12}, maximum 12 (5 choices);
- m = 3 (n = 3): maximum **16** (3 choices), e.g. C_3 below, with ℓ = ℓ′ = 16;
- the choice "every coordinate advances", C_m: K_i(t) ↦ K_{i+1}(t) if b ∈ t (i < m−1), K_{m−1}(t) ↦ K_0(t_0, t_2, t_1) if b ∈ t, K_i(t) ↦ K_0(t_1, t_2, b) if b ∉ t. C_1 = S12. ℓ(C_m) = 12, 12, 16, 20, 24 for m = 1, …, 5 (`chainshift.py 3 m 012 -`; m = 5 takes 11 minutes).

C_3 is the best (3, 3) system I know: ℓ = ℓ′ = 16 (optimal trap 000 4 222 1111 0000 2, witness x = K_0(0, 1, 2), A = {0, 2}, xw = K_0(0, 4, 2); re-checked by `check_trap`). But the growth in n is linear (HEURISTIC: 4(m+1) for m ≥ 2), not quadratic as for D_m.

### 3.6 The extremal systems, with their checks

Rule tables as printed by `search.describe`: x0, x1, … are the coordinates of the point, b0, b1 the parameters; a type lists which coordinates equal which parameters; unlisted types are the identity. "symb.py" means `independent.py`: orbit enumeration of ⟨Σ⟩ by word length with a literal trap/leak test (an implementation independent of the solver), exact up to the last complete word length. Words are lists of parameters (one generator orbit).

| name | Q (n, d) | rule | ℓ, ℓ′ | optimal trap and witness | checks |
| --- | --- | --- | --- | --- | --- |
| S6 | 2 (1, 2) | §3.1 | 6, 6 | 1 1 3 3 0 0; x = (0,1), A = {0} | hand proof (§3.1); symb.py AGREE (words ≤ 10) |
| D15 = D_2 | 2,2 (2, 2) | §3.4 | 15, 15 | 333 111 333 111 000; x = K0(0,1), A = {0}, xw = K0(0,3) | symb.py AGREE (words ≤ 15, 12,446 orbits) |
| D_3 | 2,2,2 (3, 2) | §3.4 | 28, 28 | 3333 1111 3333 1111 3333 1111 0000; x = K0(0,1), A = {0} | symb.py: no trap or leak of length ≤ 24 (not completed: levels ≤ 24 done, 150,102 orbits, then the 15-minute limit) |
| T12 | 2,1,1 (3, 2) | (a) | 12, 9 | 0 111 000 222 00; x = K0(0,1), A = {0,2}, xw = K1(2) | symb.py AGREE (words ≤ 12, 83,935 orbits) |
| U16 | 2,2,1 (3, 2) | (b) | 16, 12 | 1111 3333 4444 0000; x = K0(0,1), A = {0}, xw = K0(0,4) | symb.py: ℓ′ = 12 exactly, and no trap of length ≤ 15 (levels ≤ 15 done, 222,167 orbits, then the time limit); with `check_trap` on the trap of length 16 this confirms ℓ = 16 |
| V8 | 2,1 (2, 2), p = 2 | (c) | 8, 4 | (2,0) (1,0) (0,1) (4,1) (0,4) (2,4) (0,2) (0,2); x = K0(0,1), A = {0,2}, xw = K0(2,0) | symb.py: ℓ′ = 4 exactly, no trap of length ≤ 6 (not completed: levels ≤ 6 done, 68,982 orbits) |
| S12 | 3 (1, 3) | §3.5 | 12, 12 | 4 1 2 2 5 2 4 4 0 4 1 0; x = (0,1,2), A = {0,1}, xw = (0,1,4) | symb.py: no trap or leak of length ≤ 10 (not completed: levels ≤ 10 done, 61,226 orbits) |

(a) T12, K0 = 𝔸^(2), K1 = K2 = 𝔸:

    K0(x0,x1) -> K1(b0)      K0(x0,b0) -> K0(b0,x0)      K0(b0,x1) -> K1(x1)
    K1(x0)    -> K0(x0,b0)   K1(b0)    -> K2(b0)
    K2(x0)    -> K0(b0,x0)

(b) U16, K0 = K1 = 𝔸^(2), K2 = 𝔸:

    K0(x0,x1) -> K1(x1,b0)   K0(x0,b0) -> K1(b0,x0)      K0(b0,x1) -> K0(x1,b0)
    K1(x0,x1) -> K2(b0)      K1(x0,b0) -> K0(x0,b0)      K1(b0,x1) -> K0(b0,x1)
    K2(x0)    -> K0(x0,b0)

(c) V8, K0 = 𝔸^(2), K1 = 𝔸, two parameters:

    K0(x0,x1) -> K1(x0)      K0(x0,b0) -> K1(b0)         K0(x0,b1) -> K0(b0,x0)
    K0(b0,x1) -> K1(b0)      K0(b0,b1) -> K1(b0)         K0(b1,x1) -> K0(x1,b1)
    K0(b1,b0) -> K0(b0,b1)
    K1(x0)    -> K1(b1)      K1(b0)    -> K1(b1)         K1(b1)    -> K0(b1,b0)

Each is orbit-infinite (the listed trap, re-checked from the definition by `check_trap`). For all except S6 the claim "no shorter trap" rests on the solver (an exact algorithm by the Theorem of §1.3, run on the concrete system) and, where stated, on symb.py; there is no hand proof. The parameters are n = number of orbits of Q (listed), d = max arity, K = 0.

### 3.7 Summary by (n, d), and comparison

**Adding an orbit (PROVED).** M(n+1, d′) ≥ M(n, d) for d′ ≥ d: add an orbit 𝔸^(d′) fixed pointwise by every generator. Runs from the old orbits never enter it, and a point x of it is fixed by every word, so it witnesses no trap (xw = x) and no leak (supp(xw) = supp(x)). (For d′ = d this is the monotonicity above; a one-point orbit works too.)

Best values of ℓ (and ℓ′) known to me per (n, d), all with K = 0 and one generator orbit. "exact in class" = the maximum over all one-generator, one-parameter systems on the listed Q (COMPUTER-CHECKED, §3.2); otherwise a lower bound on M(n, d) from the named system (ℓ COMPUTER-CHECKED by the solver; S6 PROVED by hand).

| (n, d) | best ℓ, ℓ′ | from | g(d) | d! | d^d | report 1: P_{d−1} (n = 2) | other known |
| --- | --- | --- | --- | --- | --- | --- | --- |
| (1, 2) | 6, 6 | S6; exact in class on 2 | 2 | 2 | 4 | – | – |
| (2, 2) | 15, 15 | D15; exact in class on 2,2 | 2 | 2 | 4 | 1 | L3: 2 |
| (3, 2) | 28, 28 | D_3 (2,1,1 exact in class: 12) | 2 | 2 | 4 | – | – |
| (n, 2), 2 ≤ n ≤ 7 | (n+1)(2n+1), same | D_n | 2 | 2 | 4 | – | – |
| (1, 3) | 12, 12 | S12; exact in class on 3 | 3 | 6 | 27 | – | – |
| (2, 3) | 12, 12 | S12 + a point (3,0 exact in class: 12) | 3 | 6 | 27 | 2 | L3: 3; two_cycles: 6 |
| (3, 3) | 16, 16 | C_3 (§3.5); D15 + a fixed 𝔸^(3) gives 15 | 3 | 6 | 27 | – | two_cycles: 12 |
| (4, 3) | 28, 28 | D_3 + a fixed 𝔸^(3) | 3 | 6 | 27 | – | two_cycles: 18 |
| (1, 4) | 15 ≤ ℓ ≤ 16 | shift member (§3.5) | 4 | 24 | 256 | – | – |
| (2, 4) | ≥ 15 | the same + a point | 4 | 24 | 256 | 6 | L3: 4 |

At d ≤ 3 the window machines (S6, D_m, S12) beat g(d), d! and even d^d (6 > 4 at d = 2), but they grow only polynomially in their families: ≈ 2n² in n at d = 2 (D_n), and at most linearly in d at n = 1 for the shift member (§3.5). Report 1's machine overtakes them from d = 5 on: at (2, 5) its P_4 gives 24, more than any window example known to me there (≥ 15, from the d = 4 shift member plus an orbit), and its factorial growth dominates afterwards. So, on the headline question (D), the data in d ≤ 3 cannot distinguish Landau-like from factorial growth; they say only that long traps at small d come from the x-component (atoms that x shares with the generic point y and that drift against y's), not from permutation holonomy.

## 4. Dead ends

- **Random hill climbing** (§3.3, HEURISTIC) is weak: wherever a structured system is known, random restarts stay far below it (2,2: 8 against 15; 2,2,2: 18 against 28; 2,2,2,2: 28 against 45). Its values bound M from below only.
- **More parameters or more generator orbits.** Seeded climbs from S6, D15, T12, D_3, D_4 and S12 with two parameters, or with a second generator orbit, never improved on the seed; only on 2,1 do they help (8 against 6). HEURISTIC: in these small classes one generator orbit with one parameter is close to extremal. This does not extend to large d: report 1's permutation machine uses m + 1 parameters.
- **Lifting the chain D_m to d = 3** (§3.5, `chainshift.py`): counter chains over the S12 rule grow only linearly in n (12, 12, 16, 20, 24 for n = 1..5), so the quadratic mechanism of D_m does not combine with the d = 3 window in this naive way.
- **The shift family in higher d** (§3.5): the natural extension of S12 has ℓ ≤ 4d for d ≤ 5 (COMPUTER-CHECKED upper bounds), so it grows at most linearly there (HEURISTIC: linear for all d).
- **One BFS over all configurations** was infeasible at d = 4 (thousands of configurations, each with its own graph). The per-configuration parallel solver with a shared depth cap helps, but d = 4 remains limited to single systems; exhaustive classes are out of reach (one generator orbit with one parameter on 𝔸^(4) alone has 5! · (4!)^4 ≈ 4 · 10^7 rule tables).
- **A smaller set of configurations.** Restricting witnesses to A ⊆ supp(x) loses traps (Remark in §1.1), so the new A-atoms of Lemma 5 cannot be dropped.
- **Permutation holonomy at small d.** None of the extremal small systems (S6, D15, T12, S12, the 2,2,1 system with 16) is of the L3 type (a coordinate permutation accumulated around a cycle of orbits); all are window machines in which x shares atoms with the generic y and drifts against it. At d ≤ 3, (d−1)! ≤ 2, so report 1's machine cannot show up there; experiments in d ≤ 3 cannot distinguish Landau from factorial growth.

## 5. How to run
Scripts are in `scripts/4/`; run them from that folder with plain `python3`. See `scripts/4/README.md`.
