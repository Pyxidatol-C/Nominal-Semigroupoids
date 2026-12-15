# 1. Lower bounds: long shortest traps (angle: constructions)

> **Review (2026-12-15):** see [review-1.md](review-1.md). Theorems 2 and 3 are confirmed. Row C3 of §3.1 needs a repair: send (b; t) to (b; ⋆) ∈ D when b is an atom of c. The full clock (P = m!, including id) gives ℓ = (m!)². Summary: [SUMMARY.md](SUMMARY.md).

**Status:** final. Theorems 1–3 PROVED; computer checks exactly as listed in §2.5 and §4.2 (with the dropped runs named there). Written by Claude (report 1 of the trap-length-gap workflow); not checked by the user.

## Verdict

**Gaps (D) and (K) are closed up to the constant in the exponent, for traps and for "trap or leak" alike:**
log M(2, d) = Θ(d log d) and log M_K(2, 1) = Θ(K log K).

- **Theorem 1 (PROVED; COMPUTER-CHECKED for d ≤ 4 by two independent solvers, §2.5).** For every m ≥ 1 there is an orbit-infinite monoid on an equivariant Q with **n = 2** orbits, **d = m + 1**, K = 0, and **one** orbit of generators, whose shortest trap has length exactly m!, and which has **no leaks at all**. So ℓ = ℓ′ = m! and
  M(2, d) ≥ (d − 1)! = e^{(1 − o(1)) d ln d},
  against the upper bound n³ (3d+1)^{5d} = e^{(5 + o(1)) d ln d}. Landau's g(d) = e^{(1+o(1))√(d ln d)} is beaten by far.
- **Theorem 3 (categories, PROVED; COMPUTER-CHECKED for K ≤ 4, §4.2).** The same machine with the register moved into the object support: one orbit of objects X_C (C an m-set of atoms), **K = m, d = 1, n = 2**; ℓ = ℓ′ = K!. So M_K(2, 1) ≥ K!, against L1's g(K) and the upper bound e^{O(K log K)}.
- **Theorem 2 (PROVED; COMPUTER-CHECKED in the category version for K = 3 with all clock lengths P ≤ 5 = 3! − 1, §4.2).** A clock-and-counter variant (example C with ℤ_L replaced by a cycle through all m! − 1 non-identity permutations) has n = 3, d = m + 1 and ℓ = ℓ′ = (m! − 1)²: M(3, d) ≥ ((d−1)! − 1)² = e^{(2 − o(1)) d ln d}, and likewise M_K(3, 1) ≥ (K! − 1)². This narrows the constant in the exponent from 1 to 2 (upper bound: 5, or 3 with the unverified sharper count).
- **The mechanism** is the one the brief guessed, but without any group structure: the generic point z of Orbit_A(xw) pins *every* generator parameter to its register (otherwise z falls into a sink it cannot leave), and then the special point x is driven deterministically by an arbitrary self-map Φ of Sym(m) acting on the relative arrangement of x's register against z's. A self-map, unlike a permutation, can have a transient through all m! states. The relative arrangement is visible to the generators only because x and z *share* atoms (the whole register of z lies in the witness set A); §5 explains (HEURISTIC) why sharing is necessary for super-Landau lengths, which is where observation 2 of the brief stops applying.
- Open: n = 1 in d; the constant in the exponent (between 2 and 5, or 3); see §7.

| parameter | previous lower bound | new lower bound (ℓ and ℓ′) | upper bound |
| --- | --- | --- | --- |
| d (n fixed, K = 0) | g(d) = e^{(1+o(1))√(d ln d)} (L3) | (d−1)! for n = 2; ((d−1)! − 1)² for n = 3 | n³ (3d+1)^{5d} |
| K (d = 1) | g(K) (L1) | K! for n = 2; (K! − 1)² for n = 3 | n³ (2K+5)^{3K+5} |

## 1. Conventions

As in the brief and v5: right actions, f g = first f then g, Σ equivariant, ⟨Σ⟩ the monoid of composites. For a tuple t = (t_1, …, t_m) of atoms and ρ ∈ Sym(m) put t∘ρ = (t_{ρ(1)}, …, t_{ρ(m)}); then (t∘ρ)∘ρ′ = t∘(ρρ′) with (ρρ′)(i) = ρ(ρ′(i)), and if t and c are injective m-tuples with the same set of atoms there is exactly one ρ with t = c∘ρ.

We use two standard facts: supp(q g) ⊆ supp(q) ∪ supp(g), and the Fixing Lemma (a)(i): if g generically fixes Orbit_A(x), then g fixes every y ∈ Orbit_A(x) with supp_A(y) ∩ B = ∅, for every finite B ⊇ supp(g).

## 2. The permutation machine P_m(π)

### 2.1 Definition

Fix m ≥ 1 and a list π = (π_0, π_1, …, π_{N−1}) of N ≥ 1 **distinct** permutations of {1, …, m} with π_{N−1} = id. Let Φ : Sym(m) → Sym(m) be any map with
- Φ(π_k) = π_{k+1} for k < N − 1,
- Φ(id) = id

(its values off the list do not matter). With N = m! the list is a Hamiltonian path of Sym(m) ending at id, e.g. all non-identity permutations in lexicographic order followed by id.

**The set.** Q = I ⊔ M with
- I = {(b; init) : b ∈ 𝔸} ≅ 𝔸,
- M = {(b; t_1, …, t_m) : b, t_1, …, t_m pairwise distinct} ≅ 𝔸^(m+1).

The first atom b is the **identity** of the point, (t_1, …, t_m) its **register**. So Q is equivariant with n = 2 orbits, d = dim Q = m + 1, K = 0.

**The generators.** For (p, c) = (p, c_1, …, c_m) ∈ 𝔸^(m+1), let f_{p,c} : Q → Q be:

| point | condition | image |
| --- | --- | --- |
| (b; init) | b = p | (b; c∘π_0) |
| (b; init) | b ≠ p | (b; init) |
| (b; t) | b = p and t = c∘ρ for some ρ ∈ Sym(m) | (b; c∘Φ(ρ)) |
| (b; t) | b ≠ p and t = c | (b; t) |
| (b; t) | otherwise | (b; init) |

Σ = {f_{p,c} : (p, c) ∈ 𝔸^(m+1)}. Call a point *addressed* by f_{p,c} if its identity is p. The rule uses only equalities between the atoms of the point and of (p, c), and outputs only such atoms; so f_{p,c} is supported by {p} ∪ c and (f_{p,c})^σ = f_{σ(p), σ(c)}. Σ is a single orbit. (Images are well formed: in the third row b = p ∉ c.)

In words: x's register, once it consists of the atoms of c, is the permutation ρ "relative to c"; an addressed step applies Φ to ρ; an unaddressed point survives only if its register *is* c; everything else falls into I.

### 2.2 Basic facts

For every generator g = f_{p,c} and point q with identity b:
- **(B1)** q g has identity b.
- **(B2)** If q is not addressed (b ≠ p): q ∈ I ⇒ q g = q; and q = (b; t) ∈ M ⇒ q g = q if t = c, else q g = (b; init).
- **(B3)** If q = (b; t) ∈ M and q g ∈ M, then the register of q g has the same atoms as c.

**Lemma 1 (unaddressed fixed points, PROVED).** Let w = g_1 ⋯ g_j with g_i = f_{p_i, c^{(i)}}, and let q = (a; t) ∈ M with a ∉ {p_1, …, p_j} and q w = q. Then c^{(i)} = t for every i, and every g_i fixes q.

*Proof.* Let q_i = q g_1 ⋯ g_i. By (B1) and (B2), as long as q_i = q ∈ M the next step either fixes it (if c^{(i+1)} = t) or sends it to (a; init); and an unaddressed point of I is fixed by every later step. Since q_j = q ∈ M, the run never leaves q, so c^{(i)} = t for all i. ∎

### 2.3 The upper bound ℓ ≤ N

**Lemma 2 (PROVED).** Let c ∈ 𝔸^(m), b ∉ c, and A = set of atoms of c. Then w = (f_{b,c})^N is a trap witnessed by (x, A) with x = (b; init).

*Proof.* supp(w) ⊆ {b} ∪ A.
- Orbit_A(x) = {(a; init) : a ∉ A}. Its generic points (a; init) with a ∉ supp(w) are not addressed, so they are fixed (B2). So w generically fixes Orbit_A(x).
- The run of x: x f_{b,c} = (b; c∘π_0) by the first row; then the third row with ρ = π_k gives (b; c∘π_{k+1}). So xw = (b; c∘π_{N−1}) = (b; c) ≠ x.
- Orbit_A(xw) = {(a; c) : a ∉ A}. Its generic points (a; c), a ≠ b, are not addressed and have register c, so they are fixed (fourth row). So w generically fixes Orbit_A(xw). ∎

So ⟨Σ⟩ has a trap and is orbit-infinite (v5, Lemma `lem:trap-then-oinf`).

### 2.4 The lower bound ℓ′ ≥ N, and no leaks

**Proposition 3 (PROVED).** Let w = g_1 ⋯ g_j (g_i = f_{p_i, c^{(i)}}, j ≥ 0) be a trap or a leak witnessed by (x, A). Then w is a trap, not a leak, and j ≥ N.

*Proof.* j ≥ 1, since the identity is neither. Let B = A ∪ supp(x) ∪ ⋃_i ({p_i} ∪ c^{(i)}) ⊇ supp(w). Pick y ∈ Orbit_A(x) with supp_A(y) ∩ B = ∅ (rename the atoms of supp_A(x) to fresh ones). As w generically fixes Orbit_A(x), the Fixing Lemma (a)(i) gives **y w = y**. Write x = (b; ·).

*Case A: b ∈ A.* Then y also has identity b. If x ∈ I, or x ∈ M with register inside A, then Orbit_A(x) = {x}, so y = x and x w = x, and supp_A(x) = ∅: neither a trap nor a leak. Otherwise y = (b; s) with an atom a₀ ∈ s, a₀ ∉ A, hence a₀ ∉ B, so a₀ ∉ c^{(1)}. Then y g_1 = (b; init): if b ≠ p_1 because s ≠ c^{(1)}, and if b = p_1 because s is not a rearrangement of c^{(1)}. So y g_1 has lost a₀, and a₀ ∉ supp(g_i) for all i, so a₀ ∉ supp(y w) = supp(y): contradiction.

*Case B: b ∉ A.* Then y = (a; ·) with a ∉ B, so y is addressed by no g_i.

- *B1: x = (b; X) ∈ M.* Then y = (a; Y) ∈ M, and Lemma 1 gives c^{(i)} = Y for all i. So every atom of Y lies in B; the atoms of Y outside A are outside B; hence Y ⊆ A, and since Y agrees with X on the atoms of A and has non-A atoms exactly where X has them, Y = X. So every c^{(i)} = X. Now each g_i fixes x: if x is addressed, X = c^{(i)}∘id is sent to c^{(i)}∘Φ(id) = X; if not, X = c^{(i)}. So x w = x: neither a trap nor a leak.
- *B2: x = (b; init) ∈ I.* supp_A(x) = {b}, and b is never lost (B1): not a leak. Suppose w is a trap. Then x w ≠ x has identity b, so x w = (b; X) ∈ M. Pick z ∈ Orbit_A(xw) with supp_A(z) ∩ B = ∅; by the trap condition and the Fixing Lemma (a)(i), **z w = z**. z = (a′; Z) with a′ ∉ B. Lemma 1 gives c^{(i)} = Z for all i, and as in B1, Z = X. So **every parameter tuple is c := X**.
  Track x_i = x g_1 ⋯ g_i. While x_i ∈ M, its register is c∘ρ_i for a unique ρ_i (it enters as c∘π_0 and (B3)). By the table:
  - x_i ∈ I, addressed: x_{i+1} = (b; c∘π_0);
  - x_i ∈ I, not addressed: x_{i+1} = x_i;
  - x_i ∈ M, addressed: ρ_{i+1} = Φ(ρ_i);
  - x_i ∈ M, not addressed: x_{i+1} = x_i if ρ_i = id, and x_{i+1} = (b; init) otherwise.
  Let s < j be the last index with x_s ∈ I (x_0 ∈ I, x_j ∈ M). Then ρ_{s+1} = π_0 and x_i ∈ M for s < i ≤ j. If ρ_i ≠ id (s < i < j), the step i → i+1 must be addressed (else x falls into I), so ρ_{i+1} = Φ(ρ_i). As π_0, …, π_{N−2} ≠ id, induction gives ρ_{s+1+k} = π_k for 0 ≤ k ≤ min(N − 1, j − s − 1). Finally ρ_j = id (x_j = (b; c)). If j − s − 1 < N − 1 this would say π_{j−s−1} = id with j − s − 1 < N − 1, impossible. So j ≥ s + N ≥ N. ∎

**Theorem 1 (PROVED).** ⟨Σ⟩ is orbit-infinite, has no leaks, and ℓ(Σ) = ℓ′(Σ) = N. With N = m!: M(2, m + 1) ≥ m!, i.e. M(2, d) ≥ (d − 1)! for d ≥ 2; the same holds for ℓ′.

*Proof.* Lemma 2 and Proposition 3. ∎

Remarks.
- Every shortest trap is witnessed with |A| = m: in case B2, A ⊇ atoms of X = c.
- n = 2 cannot obviously be lowered to 1 here: I is both the waiting room of x (with inert generic copies) and the sink of a mismatched z. (Open: n = 1.)
- Φ can be *any* self-map with Φ(id) = id, so x runs a deterministic automaton on the m! relative arrangements, with its input forced by z; this is the "counter" of the brief, with the full state space of relative arrangements. There is no clock here (z never moves); §3 adds one.

### 2.5 Computer check

COMPUTER-CHECKED: `scripts/1/exact.py` is an exact solver (BFS over R-orbits of runs (x_t, y_t, z_t), configurations up to Aut(𝔸), witness sets A ⊆ supp(x) ∪ supp(xw); method of the brief's observation 1, written independently of `scripts/4/trapsolver.py`). Validation: L3 with a 3-cycle (ℓ = ℓ′ = 3), example C for L = 1..5 (ℓ = L², no leak) — `check_C.py`.
`perm_machine.py` builds P_m with the lexicographic Hamiltonian path (N = m!):

| m | d | n | ℓ (exact.py) | shortest leak (exact.py) | report 4's `trapsolver.py` (ℓ, ℓ′) |
| --- | --- | --- | --- | --- | --- |
| 1 | 2 | 2 | 1 | none | |
| 2 | 3 | 2 | 2 | none | 2, 2 |
| 3 | 4 | 2 | 6 | none | 6, 6 (494 s) |

The optimal witnesses found have x = (b; init) and |A| = m, as in the proof. (m = 4 has generators with 5 parameters; both solvers are too slow for it. The category version, §4, checks the same dynamics for larger m.) `crosscheck4.py` runs report 4's solver (read-only import).

## 3. Clock and counter: (m! − 1)² with n = 3

This is example C with its finite clock ℤ_L replaced by a cycle of permutations. The generic copy y of x is the **reference** (it pins the parameter tuple c), the generic copy z of xw is the **clock** (it pins a label λ = its phase relative to c), and x is the **counter**, which gains one unit of drift per clock period.

### 3.1 Definition

Fix m ≥ 3 and a cycle ψ = (ψ_0, …, ψ_{P−1}) of P ≥ 3 distinct non-identity permutations of {1, …, m} (P = m! − 1 at most); Λ = {ψ_0, …, ψ_{P−1}}, Ψ(ψ_k) = ψ_{k+1 mod P}, ind(ψ_k) = k.

Q = R ⊔ Cl ⊔ D with R = {(b; t)} ≅ 𝔸^(m+1) ("reference" kind), Cl = {(b; t)} ≅ 𝔸^(m+1) ("clock" kind, a second tagged copy), D = {(b; ⋆)} ≅ 𝔸 (dead). So n = 3, d = m + 1, K = 0.

For λ ∈ Λ and (p, c) ∈ 𝔸^(m+1), the generator f^λ_{p,c} acts on a point with identity b by the first applicable row:

| row | point | condition | image |
| --- | --- | --- | --- |
| D | (b; ⋆) | | unchanged |
| R1 | (b; t) ∈ R | t ≠ c | (b; ⋆) |
| R2 | (b; c) ∈ R | b ≠ p or λ ≠ ψ_0 | unchanged |
| R3 | (b; c) ∈ R | b = p and λ = ψ_0 | (b; c∘ψ_2) ∈ Cl |
| C1 | (b; c∘λ) ∈ Cl | | (b; c∘Ψ(λ)) ∈ Cl |
| C2 | (b; c∘σ) ∈ Cl | b = p, σ ∈ Λ ∖ {λ} | (b; c∘Ψ^e(σ)) ∈ Cl, e = 2 if λ = ψ_0, else e = 1 |
| C3 | (b; t) ∈ Cl | otherwise | (b; c) ∈ R |

Σ = ⋃_{λ∈Λ} {f^λ_{p,c}}: P orbits of generators (allowed: n counts orbits of points). Each f^λ_{p,c} is supported by {p} ∪ c and (f^λ_{p,c})^σ = f^λ_{σ(p),σ(c)}.

Facts: identities are preserved; D is absorbing; a point of R or Cl that is not addressed (identity ≠ p) moves by R1, R2, C1 or C3 only; the image of a point of R ∪ Cl lies in D or has as register a rearrangement of the c of that step.

### 3.2 The trap

**Lemma 4 (PROVED).** Let c ∈ 𝔸^(m), b ∉ c, A = atoms of c, x = (b; c) ∈ R. Let w = g_1 ⋯ g_{P²} with g_i = f^{λ_i}_{b,c}, λ_i = ψ_{i mod P}. Then w is a trap witnessed by (x, A), with xw = (b; c∘ψ_1) ∈ Cl.

*Proof.* Generic points of Orbit_A(x) are (a; c) ∈ R with a ∉ A ∪ {b}: unaddressed, register c, so R2 fixes them at every step. The point (a′; c∘ψ_1) ∈ Cl (a′ ∉ A ∪ {b}), a generic point of Orbit_A(xw), meets λ_1 = ψ_1, and by C1 its phase is ψ_{i+1} after step i, which is λ_{i+1}; so C1 applies at every step and after P² ≡ 0 steps it is back. The run of x: for i < P it is not R3 (λ_i ≠ ψ_0), so x stays (R2); at i = P, R3 gives (b; c∘ψ_2) while the clock moves to ψ_1, so the drift δ = ind(phase of x) − ind(λ_{i+1}) is 1. By C2, δ is unchanged at steps with λ_i ≠ ψ_0 and grows by 1 at the steps i = 2P, 3P, …, P² (as long as δ ≢ 0). After step P², δ = 1 + (P − 1) ≡ 0, so x's phase is ψ_{P²+1} = ψ_1: xw = (b; c∘ψ_1) ≠ x, generic copies of xw are fixed as shown. ∎

### 3.3 No shorter trap, no leak

**Lemma 5 (unaddressed returning points, PROVED).** Let w = g_1 ⋯ g_j, g_i = f^{λ_i}_{p_i, c^{(i)}}, and q with identity a ∉ {p_i} and q w = q. If q = (a; t) ∈ R then c^{(i)} = t for all i. If q ∈ Cl, then before step i its register is c^{(i)}∘λ_i (C1 applies at every step).

*Proof.* Unaddressed points of R either stay (R2, needs c^{(i)} = register) or fall into the absorbing D (R1). Unaddressed points of Cl either take C1 or fall into R by C3, and from R an unaddressed point never re-enters Cl (only R3, which needs addressing, leads to Cl). ∎

**Proposition 6 (PROVED).** Every trap or leak of ⟨Σ⟩ is a trap of length ≥ P².

*Proof.* Let w = g_1 ⋯ g_j be a trap or leak witnessed by (x, A), j ≥ 1, B = A ∪ supp(x) ∪ all parameters, y ∈ Orbit_A(x) with supp_A(y) ∩ B = ∅; y w = y. Let x have identity b.

*Case A: b ∈ A.* If supp_A(x) = ∅ then y = x and x w = x, and there is nothing to lose: neither. Otherwise x ∈ R ∪ Cl and y = (b; s) with an atom a₀ ∈ s, a₀ ∉ B. No row keeps a₀: R2 and C1 need the register to be c or c∘λ, C2 needs a rearrangement of c, and R1, R3, C3 output only b and atoms of c. So y g_1 has lost a₀ for good, contradicting y w = y.

*Case B: b ∉ A.* y's identity a is outside B, so y is never addressed.
- *x ∈ D*: D is absorbing and b is never lost: neither.
- *x = (b; X) ∈ R*: y = (a; Y) ∈ R, Lemma 5 gives c^{(i)} = Y for all i; so Y ⊆ B, hence Y ⊆ A, hence Y = X (as in Prop. 3, case B1). So **c^{(i)} = X =: c for all i.** supp_A(x) = {b} is never lost: no leak. Suppose w is a trap. x's register in R is c at all times (it starts as c, and C3 returns it as c), so x never enters D, and xw ≠ x forces xw = (b; c∘μ) ∈ Cl with μ ∈ Λ (R3 enters at ψ_2 ∈ Λ, and C1, C2 stay in Λ). Its generic copy z = (a′; c∘μ) (the register lies in A) is fixed by w, so by Lemma 5 **λ_i = Ψ^{i−1}(μ)** for all i, and P | j (Ψ is a P-cycle). Let s be the last step at which x enters Cl (by R3, so λ_s = ψ_0); after it x stays in Cl. Put δ = ind(x's phase) − ind(z's phase) (mod P) after each step; after step s, δ = 1. A step with δ ≢ 0 cannot be C1 (that needs x's phase = λ) or C3 (x would leave Cl); so it is C2, which keeps δ, except at the steps i with λ_i = ψ_0, i.e. i ≡ s (mod P), where δ grows by 1. A step with δ ≡ 0 is C1 and keeps δ ≡ 0. At the end x's phase is μ = z's phase (P | j), so δ ≡ 0; hence at least P − 1 increments happened, at steps s + P, …, s + (P − 1)P ≤ j. So j ≥ s + (P − 1)P > (P − 1)P, and as P | j, j ≥ P².
- *x = (b; X) ∈ Cl*: y = (a; Y) ∈ Cl; by Lemma 5 C1 applies to y at every step, so every atom of Y is a parameter, Y ⊆ A, Y = X. Then x and y have equal registers before step 1, and C1 (which ignores addressing) moves both identically; by induction x and y have equal registers throughout, so xw = (b; Y_j) = (b; X) = x. No trap; and supp_A(x) = {b} is never lost: no leak. ∎

**Theorem 2 (PROVED).** ⟨Σ⟩ is orbit-infinite, has no leaks, and ℓ = ℓ′ = P². With P = m! − 1: M(3, m + 1) ≥ (m! − 1)², i.e. M(3, d) ≥ ((d − 1)! − 1)² = e^{(2−o(1)) d ln d}, also for ℓ′.

COMPUTER-CHECKED: `clock_machine.py`, see §4.2 (category version K = 3, P = 3, 4, 5: ℓ = 9, 16, 25, no leak).

## 4. Categories: the parameter K

### 4.1 Registers in the object support

The register of Theorems 1 and 2 costs dimension in a monoid. In a category it can live in the support of the object at no cost, **if the object is tagged by a set** rather than a tuple: for an m-set C of atoms, the pairs (X_C, t) with t an ordering of C form a *single* orbit (Aut_{{C}} permutes the orderings transitively), and t has dimension 0 relative to supp(X_C) = C. (With tuple tags, as in L1, the relative arrangement of two orderings would be an orbit invariant and would cost m! orbits.)

**Construction.** Objects X_C for C ∈ 𝔸^{(m)} (m-subsets): one orbit, K = m. Points of X_C: (b; init) and (b; t) with b ∉ C and t an ordering of C. So d = 1 (only b lies outside C) and n = 2 (two orbits of pairs (object, point)). Generators: the endomorphisms f_{p,c} : X_C → X_C, for p ∉ C and c an ordering of C, given by the table of §2.1 verbatim. Σ is one orbit; ⟨Σ⟩ is a category with one orbit of objects and only endomorphisms.

**Theorem 3 (PROVED).** This category is orbit-infinite, has no leaks, and ℓ = ℓ′ = N (N = m! for a Hamiltonian path). So M_K(2, 1) ≥ K!. The same transfer applied to §3 gives M_K(3, 1) ≥ (K! − 1)².

*Proof.* Every composite is an endomorphism of one X_C. Lemma 2 holds verbatim (witness ((b; init), C)). In Proposition 3 the witness set satisfies A ⊇ supp(X_C) = C, so every register is inside A; this only simplifies the proof: in case A all atoms of x lie in A (the identity by assumption, the register in C ⊆ A), so Orbit_A(x) = {x} and there is neither a trap nor a leak; in cases B1 and B2 the conclusions Y = X and Z = X are immediate, since registers are orderings of C ⊆ A. The rest is unchanged. The same remarks apply to Proposition 6. ∎

### 4.2 Computer check

COMPUTER-CHECKED with `exact.py` extended to a fixed support C (constants that are always in A and in R; the Aut_C-orbits of Q listed explicitly; generators exist only for parameter tuples whose register part is an ordering of C, listed by a parameter generator that is complete up to renaming fresh atoms):

| script | system | parameters | expected | found (trap; shortest leak) |
| --- | --- | --- | --- | --- |
| `perm_machine.py cat K` | Theorem 3, Hamiltonian path | K = 1, 2, 3, 4; d = 1, n = 2 | K! | 1, 2, 6, 24; no leak |
| `random_paths.py 3 6 1` | Theorem 3, random lists of length N | K = 3, N ∈ {1, 2, 3, 4} | N | all equal; no leak |
| `random_paths.py 4 6 2` | Theorem 3, random lists of length N | K = 4, N ∈ {2, 3, 24, 13, 17} (5 of the 6 trials finished before the session ended; `out/random_paths_4.txt`) | N | all equal; no leak |
| `clock_machine.py cat 3 P` | Theorem 2, category version | K = 3, P = 3, 4, 5 (P = 5 = 3! − 1 is the full clock) | P² | 9, 16, 25; no leak |

In every case the optimal witness found is the one of the proof (x = (b; init) with A = C for Theorem 3; x = (b; c) ∈ R with A = C for Theorem 2).

**Not completed (dropped).** Each of the following was run with a 20-minute wall-clock cap and was killed by the cap without a result: Theorem 3 with K = 5 (`perm_machine.py cat 5`); Theorem 2, category version, K = 4 with P = 3, 4 and with P = 23 (`clock_machine.py cat 4 …`); Theorem 2, **monoid** version, m = 3, P = 3 (`clock_machine.py mon 3 3`). So Theorem 2 is computer-checked only in its category version (K = 3); the extra witness freedom of the monoid version (witness sets A not containing the register atoms) is handled in the proof (cases A and B of Proposition 6, via Y ⊆ A), and the same freedom was exercised by the monoid check of Theorem 1 at m = 3 (§2.5). All other runs listed in this report completed.

## 5. Why sharing is necessary (structural remark, HEURISTIC)

The brief's observation 2 is correct: the free atoms of y_0 and z_0 are carried injectively, so their contribution is a holonomy in Sym(d) × Sym(d). Call the Aut(𝔸)-orbit of the triple (x_t, y_t, z_t) its *visible state*: the generators see only this (they see a point only through equalities with their parameters, and the adversary chooses the parameters).
- If y_t and z_t share no atom with x_t or with each other and contain no atom that a parameter can hit (A ∩ supp(y_0) = ∅, and no parameter is ever picked up by y or z), then the visible state is just the triple of Q-orbits, at most n³ values, and the run is a walk in a graph with ≤ n³ vertices whose edges carry permutation labels. A shortest path with trivial label can then be obtained by correcting a shortest path with closed walks inside strongly connected components; by Babai–Seress (every Cayley graph of a permutation group of degree k has diameter ≤ e^{(1+o(1))√(k ln k)}), this gives lengths poly(n) · e^{O(√(d log d))}, i.e. Landau-type. (Not written out in full; the directed-versus-undirected diameter and the side condition xw ≠ x need care.)
- In Theorems 1–3 the generic point z shares its whole register with x (it lies in A), so the visible state includes the relative arrangement ρ ∈ Sym(m), with m! values, and the generators can act on it as an arbitrary self-map. Correspondingly every shortest trap there has |A| = m.

So the dividing line is not "x versus the generic points" but "how many atoms the generic points expose to the parameters".

## 6. Dead ends and first attempts

- **One pinned atom per step.** First version of §2: the generic branch accepted the parameter c only at register position 1 and rotated the register (clock γ), and x's register was permuted by σ_k, k = position of c in x. Then Φ(ρ) = γ⁻¹ ρ σ_{ρ⁻¹(1)} is only a piecewise translation of Sym(m). Random search (m ≤ 5) found transients into id of length 17 (m = 4) and 47 (m = 5), already beyond g(m), but without a provable family. Pinning the *whole* register (generic branch: "register = c, else sink") makes Φ an arbitrary self-map and the proof trivial.
- **Sinks that are traps.** If a mismatched x goes to an absorbing ⊥ (or to any state whose generic copies are inert and which differs from x_0), then "enter, then fall" is a trap of length 2. The sink for x must be x_0 itself: in §2 the waiting room I, in §3 the reset C3 back to (b; c) = x_0 (c is pinned to x_0's register by y). Mismatched generic points must fall somewhere they can never leave (I for z in §2, D and R in §3).
- **Re-entry from I with a free label** (a §3 draft with the counter entering from I): then y is inert, nothing pins the label λ, and the adversary chooses the clock phase at will: trap of length 2. Hence §3 starts x in the reference kind R, with y as the reference.
- **Two registers in one point** (reference and clock both in z): costs dimension 2m + 1 for (m!)² states, no better than one register of size 2m. The gain in §3 comes from putting reference, clock and counter in the three *different* points y, z, x.
- **Arrangement in the closing condition only** (x's register permuted by permutations, generic points by others): group-like, Landau-type (L3 and its lcm variant).
- **C with positions instead of finite phases** (phase = position of one A-atom in a d-tuple): only d phases, length O(d²).

## 7. Open questions

- **n = 1 in the d-direction.** The designs use a second orbit as waiting room for x and as a sink for mismatched generic points. In one orbit, a generic point whose register is disjoint from the parameters must survive if it is y (inert copy of x's waiting state) but must die if it is z (else z does not pin the parameters), and the two cases look the same to the generators. Is M(1, d) also e^{Ω(d log d)}?
- **The constant in the exponent.** Now (2 − o(1)) d ln d ≤ log M(3, d) ≤ (5 + o(1)) d ln d (3 with the sharper count of q2-q3, unverified). CONJECTURE (HEURISTIC): log M(n, d) = (2 + o(1)) d ln d for fixed n ≥ 3. Reason: the generators only see the *visible state*, the Aut(𝔸)-orbit of the triple (x_t, y_t, z_t); there are n³ · e^{(2+o(1)) d ln d} of these (two partial matchings between d-sets), and Theorem 2 forces a walk through (m!)² of them. The remaining part of the R-orbit (the position of the triple relative to R) is invisible to the generators and enters only through the closing conditions, where it behaves like a holonomy; if one could show it costs at most a factor e^{o(d log d)}, the conjecture would follow. With a common register set, three points carry only two independent relative arrangements, so (m!)² is the limit of the present designs.
- **Same for K:** (2 − o(1)) K ln K ≤ log M_K(3, 1) ≤ (3 + o(1)) K ln K (upper bound n³ (2K+4d+1)^{3K+5d} at d = 1).
- **(N)** is not touched here: registers need dimension (or object support), so these designs say nothing about d = 1, K = 0.

## 8. How to run

From `scripts/1/`, with plain python3 (no packages):
- `python3 exact.py` — solver smoke test (L3 with a 3-cycle: ℓ = ℓ′ = 3).
- `python3 check_C.py` — example C, L = 1..5: ℓ = L², no leak (agrees with report 4).
- `python3 perm_machine.py 1 2 3` — Theorem 1 (m = 3 takes about 3 minutes).
- `python3 perm_machine.py cat 1 2 3 4` — Theorem 3 (K = 4 takes a few minutes; K = 5 did not finish in 20 minutes).
- `python3 random_paths.py K trials seed` — Theorems 1/3 with random lists π (category version; K = 3 instant, K = 4 a few minutes per trial).
- `python3 clock_machine.py cat 3 3 4 5` — Theorem 2, category version, clock lengths P = 3, 4, 5 (expect P²; about 2 minutes); `mon` instead of `cat` for the monoid version (did not finish in 20 minutes for m = 3, P = 3).
- `python3 crosscheck4.py 3` — Theorem 1 with report 4's solver, imported read-only from `../4` (about 8 minutes).
- `python3 dead_end_phi.py m trials seed` — the abandoned one-atom machine of §6.
- `out/` — saved outputs of the longer runs.

**Exactness of `exact.py`.** It implements the reduction proved in report 4, §1 (Lemmas 1–6 there, written for the brief's observation 1): witness sets A ⊆ supp(x) ∪ supp(xw), generic points y0, z0 with free atoms avoiding all parameters, BFS over Aut_R-orbits of the runs (modes y, yz, leak), pruning of lost free atoms. For a C-supported Q (the category versions) the same proof works with Aut_C in place of Aut(𝔸), C ⊆ A and C ⊆ R. The code itself was written independently of report 4's.
