# Review 1 of `1-lower-bounds.md`: Theorems 2 and 3, and the asymptotics

**Status:** referee report (Claude, adversarial review 1 of the trap-length-gap workflow), 2026-12-15. Not checked by the user. Theorem 1 (§2) was checked by the main session and is not re-reviewed here, except that its category version is Theorem 3.

## Verdicts

| # | claim of the report | verdict |
| --- | --- | --- |
| 1a | §3.1: the clock-and-counter generators f^λ_{p,c} are well-defined maps Q → Q | **GAP** (definition error, easy repair): row C3 is undefined in the monoid version (§1.1) |
| 1b | §3.1: n = 3, d = m + 1, K = 0; Σ equivariant with P orbits; supports {p} ∪ c | CONFIRMED |
| 1c | Lemma 4: (f^{λ_i}_{b,c})_{i ≤ P²} is a trap witnessed by ((b; c), atoms of c) | CONFIRMED |
| 1d | Lemma 5 (unaddressed returning points) | CONFIRMED (after the repair one more destination, D, joins "fall into R by C3") |
| 1e | Proposition 6: every trap or leak is a trap of length ≥ P², over all x and A | CONFIRMED (after the repair) |
| 1f | Theorem 2, monoid version: ℓ = ℓ′ = P², no leaks; M(3, d) ≥ ((d−1)! − 1)² | CONFIRMED, with the repair of 1a. COMPUTER-CHECKED here for m = 3, P = 1..5 (including the full clock P = m! − 1 = 5: ℓ = 25) and m = 4, P = 2, with no leak in any case. These are the first monoid checks of Theorem 2 |
| 1g | the hypotheses "P ≥ 3" and "ψ_k ≠ id" | not needed by the proof; dropping them gives ℓ = (m!)² (optional strengthening, §1.6) |
| 2a | §4.1: Σ equivariant and orbit-finite; one orbit of objects; n = 2 (orbits of E), d = 1, K = m | CONFIRMED (one notational slip, §2.1) |
| 2b | Theorem 3: ℓ = ℓ′ = N, so M_K(2, 1) ≥ K! | CONFIRMED |
| 2c | Theorem 3, n = 3 variant: M_K(3, 1) ≥ (K! − 1)² | CONFIRMED (the C3 defect cannot occur there) |
| 3a | M(2, d) ≥ (d−1)! = e^{(1−o(1)) d ln d}; M(3, d) ≥ ((d−1)!−1)² = e^{(2−o(1)) d ln d} | CONFIRMED (the second for d ≥ 4) |
| 3b | log M(2, d) = Θ(d log d), log M_K(2, 1) = Θ(K log K), for ℓ and ℓ′ | CONFIRMED, given the q2-q3 upper bounds (not re-verified here). "For fixed n" needs a one-line padding remark (§3) |
| 4 | the report's computer-check claims for Theorems 2 and 3 (§4.2) | CONFIRMED: every completed run reproduced with an independent solver (the same values on the same parameters; the random lists π differ) |

No claim is FALSE. The one real defect is 1a: the table of §3.1 does not define f^λ_{p,c} on points of Cl whose identity is an atom of c. It is repaired by sending such points to D, and then every proof in §3 goes through unchanged.

## 0. Method

**Tools.** I re-encoded every machine from the report's tables (`scripts/review-1/clockdef.py`, `perm_ref.py`); nothing is imported from `scripts/1`.
- `scripts/review-1/refsolver.py`: my own exact solver for ℓ and ℓ′. It uses the same reduction as the brief's observation 1, but I wrote it without reading `scripts/1/exact.py`, and it shares no code with report 4's solver. It handles categories with one orbit of objects (constants C) as well as monoids.
- Report 4's solver: the frozen copy `scripts/review-2/solver_snapshot/trapsolver.py` (identical to `scripts/4/trapsolver.py` today), imported read-only. It handles monoids only.
- `scripts/review-1/brute.py`: a definition-level brute force with no BFS reduction. It enumerates all words up to renaming and all witnesses (x, A).

**The reduction behind `refsolver.py` (PROVED).** Let w = g_1 ⋯ g_j, j ≥ 1, act on one object X, and let Π be the set of all parameter atoms, so Π ⊇ supp(w).
- (Sound.) Take x_0 ∈ X, a finite A ⊇ supp(X), y_0 ∈ Orbit_A(x_0), and any point z_0, with supp_A(y_0) and supp_A(z_0) disjoint from Π. Suppose y_0 w = y_0, z_0 w = z_0, x_0 w ∈ Orbit_A(z_0) and x_0 w ≠ x_0. Then y_0 ∈ #_Π Orbit_A(x_0) and z_0 ∈ #_Π Orbit_A(x_0 w), so w is a trap witnessed by (x_0, A), by the Fixing Lemma (a)(iv).
- (Complete.) Let w be a trap witnessed by (x, A).
  - By v5's margin remark at Lemma trap-then-oinf, and then the Fixing Lemma (c) (drop atoms of A outside supp(x) ∪ supp(xw)), we may take supp(X) ⊆ A ⊆ supp(X) ∪ supp(x) ∪ supp(xw).
  - Take y_0 = x^π and z_0 = (xw)^σ, with π, σ ∈ Aut_A sending the non-A atoms to fresh atoms. The Fixing Lemma (a)(i) gives y_0 w = y_0 and z_0 w = z_0.
  - Up to renaming, (x, A, y_0, z_0) is one of the enumerated configurations. Its coordinates are as follows: each coordinate of z_0 is an atom of A ∩ supp(x), a "new" A-atom of supp(xw) ∖ supp(x), or a free atom.
  - If Orbit_A(xw) = Orbit_A(x), then y_0 also serves as z_0 (mode y).
- (Leaks.) The same, with A ⊆ supp(X) ∪ supp(x) and the condition "an atom of supp_A(x_0) is missing from x_0 w".
- (Search.) The run (x_t, y_t, z_t) is explored up to Aut_R, with R = supp(X) ∪ supp(y_0) ∪ supp(z_0) (mode yz; x_0 w ≠ x_0 is then automatic) or R = supp(X) ∪ supp(x_0) ∪ supp(y_0) (mode y). The step parameters range over R minus the free atoms, the current non-R atoms, and fresh atoms; every other choice is equivalent to one of these under Aut_{R ∪ current atoms}. BFS over these states gives the exact minimum.
- (Pruning, sound.)
  - The free atoms of y_0 (resp. z_0) never come back once lost, since supp(q g) ⊆ supp(q) ∪ supp(g).
  - y_t must lie in the set of Aut_{supp(y_0)}-orbits from which y_0 is reachable in the y-only system, where the parameters are only required to avoid the free atoms of y_0. The same holds for z_t. This is sound because a successful joint run projects to a successful one-component run.
  - This pruning makes the monoid version of Theorem 2 feasible: report 4's solver needs 567 s for m = 3, P = 2, while `refsolver.py` needs 11 s.

**Validation of `refsolver.py`.**
- (a) Known values: L3 with a 3-cycle (ℓ = ℓ′ = 3), L3 with a transposition (ℓ = 2), example C for L = 2, 3, 4 (ℓ = L²), and P_1, P_2, P_3 (ℓ = 1, 2, 6, no leak). Each was computed with and without the pruning, and every word found was re-checked against the definition (`test_refsolver.py`; output in `out/test_refsolver.txt`).
- (b) 1,800 random rule tables (`cross_random.py`; kinds (2,1,0) with p = 1, (2,1) with p = 2, (3,1,0) with p = 1, and (2,2,1) with p = 1; ℓ up to 10). For each I computed ℓ and ℓ′ with the pruned solver, the unpruned solver and report 4's solver: **0 disagreements** (`out/cross_random.txt`).
- An early version of my reach cache was keyed by `id()` of the system object. That is unsound across systems, because Python reuses ids, and the random cross-check caught it. It is fixed. Every run reported below was made after the fix, or uses a single system per process, where the bug cannot act.

## 1. Theorem 2 (§3, clock and counter), monoid version

### 1.1 The definition: row C3 is undefined when b ∈ c (GAP)

Row C3 sends a point (b; t) ∈ Cl that matches no earlier row to (b; c) ∈ R. If the identity b is one of the atoms c_1, …, c_m, then (b; c) has a repeated atom and is not a point of R. Such inputs exist, e.g. (c_1; t) ∈ Cl with c_1 ∉ t. Rows R1, R2, C1 and C2 never meet this problem: R2 and C1 need b ∉ c, C2 needs b = p ∉ c, and R1 outputs (b; ⋆).
- Demonstration: `python3 clock_ts.py check 2` (and `check 3`). Report 4's `check_rule` rejects the literal table with "invalid image ('R', (151, 151, 152))" and accepts the repaired one.
- `scripts/1/clock_machine.py` encodes C3 literally as `('R', (ident,) + c)`. So its `mon` mode, the run that timed out, would have produced ill-formed points. Its `cat` mode is unaffected, since there b ∉ C.
- **Repair:** C3′: (b; t) ∈ Cl otherwise ↦ (b; c) ∈ R if b ∉ c, and ↦ (b; ⋆) ∈ D if b ∈ c. This is equivariant, and f^λ_{p,c} stays supported by {p} ∪ c.
- **Effect on the proofs: none.**
  - Lemma 4: every point in the run has identity b ∉ c, or a ∉ A ∪ {b}.
  - Proposition 6, case A: y loses its atom a_0 ∉ B whatever C3 outputs.
  - Proposition 6, case B: the identities of y and z lie outside B, hence outside every c^{(i)}. When x ∈ R, every c^{(i)} equals x's register X, and b ∉ X.
  - Lemma 5: an unaddressed Cl-point that leaves Cl now goes to R or to the absorbing D. Neither leads back to Cl unaddressed, so the statement and proof stand with that extra word.

### 1.2 The count (CONFIRMED)

R ≅ Cl ≅ 𝔸^(m+1) and D ≅ 𝔸, so n = 3, d = m + 1 and K = 0. Each row depends only on equalities between the point's atoms and (p, c), and outputs only such atoms. So (f^λ_{p,c})^σ = f^λ_{σp,σc}, and Σ has P orbits; n counts orbits of points, so this is allowed. Report 4's `check_rule` confirms the equivariance of the repaired rule for m = 2, 3.

### 1.3 Lemma 4, the trap (CONFIRMED)

I checked each step.
- Generic points (a; c) ∈ R with a ∉ A ∪ {b} take R2 at every step.
- The clock z = (a′; c∘ψ_1) meets λ_i = ψ_{i mod P} with phase ψ_i, so it takes C1 at every step and has phase ψ_{P²+1} = ψ_1 at the end.
- x stays put by R2 for i < P, and enters at step P by R3 at phase ψ_2, while z has phase ψ_1. So δ = 1.
- When δ ≢ 0, x's phase is Ψ^δ(λ_i) ≠ λ_i, so C1 cannot apply. C2 applies, since x is addressed and its phase lies in Λ. It keeps δ, except at the steps i ≡ 0 (mod P), where e = 2 adds 1.
- After step P², δ = 1 + (P − 1) ≡ 0, so xw = (b; c∘ψ_1) ∈ Cl ≠ x.
- Machine check: `refsolver.is_trap`, a check by the definition, confirms this word for every (m, cycle) listed in §1.5.

### 1.4 Lemma 5 and Proposition 6 (CONFIRMED, given the repair)

I checked every case, over all x (in R, Cl or D) and all A.
- *Case A* (b ∈ A). Either supp_A(x) = ∅, so y = x and xw = x, which is neither a trap nor a leak. Or y has a register atom a_0 ∉ B. Then R1, C3 or C3′ removes a_0 at step 1, because R2, C1 and C2 need the register to lie in c^{(1)}. Since a_0 ∉ supp(g_i) for every i, a_0 never returns, which contradicts y w = y.
- *Case B, x ∈ R.*
  - Lemma 5 gives c^{(i)} = Y for every i, so Y ⊆ B. The atoms of Y outside A lie outside B, so Y ⊆ A, and Y = X because π ∈ Aut_A. So supp_A(x) = {b}, which is never lost: no leak.
  - For a trap: x never reaches D, since its R-register is always c. So xw = (b; c∘μ) ∈ Cl with μ ∈ Λ.
  - The generic copy z = (a′; c∘μ) forces λ_i = Ψ^{i−1}(μ) and P | j.
  - After the last entry s by R3 (so λ_s = ψ_0), δ = 1. A step with δ ≢ 0 must be C2: C1 needs phase λ_i, and C3 would take x out of Cl after its last entry. Such a step adds 1 to δ exactly when λ_i = ψ_0, i.e. at i ≡ s (mod P). A step with δ ≡ 0 is C1 and keeps δ ≡ 0.
  - At the end δ ≡ 0, so P − 1 increments occurred, the last at step s + (P−1)P ≤ j. Since P | j, j ≥ P².
- *Case B, x ∈ Cl.* C1 at every step forces Y = c^{(1)}∘λ_1, so Y ⊆ A and Y = X. x has the same register as y, so x also takes C1 (C1 precedes C2), and xw = x. No leak: supp_A(x) = {b}.
- *Case B, x ∈ D.* D is absorbing and the identity is kept.

Nothing in these steps uses P ≥ 3 or ψ_k ≠ id: for P = 1 the clock is constant and ℓ = 1, and for P = 2 the entry phase is ψ_0 with δ = 1. See §1.6.

### 1.5 Computations, monoid version (COMPUTER-CHECKED)

All runs use the repaired C3′. The column "trap" gives the shortest trap over all configurations, searching lengths ≤ P², so a value of P² means ℓ = P² exactly. The column "leak" is an exhaustive search, and "none" means ⟨Σ⟩ has no leak at all.

| m (d = m+1) | cycle ψ (as tuples) | P | trap | leak | solver, time | output |
| --- | --- | --- | --- | --- | --- | --- |
| 3 | first 3 non-identity perms (lex) | 3 | **9** | none | refsolver, 24 s | `out/clock_ref_mon_m3.txt` |
| 3 | first 4 non-identity | 4 | **16** | none | refsolver, 36 s | same |
| 3 | all 5 non-identity (P = m! − 1) | 5 | **25** | none | refsolver, 48 s | same |
| 3 | first 1, 2 non-identity | 1, 2 | 1, 4 | none | refsolver, 5 s / 11 s | same |
| 3 | first 2 non-identity | 2 | no trap or leak of length < 4 | none | report 4's solver, 567 s | `out/clock_ts_m3_P12.txt` |
| 3 | all 6, identity last / first | 6 | **36** | none | refsolver, 64 s each | `out/clock_ref_mon_m3.txt` |
| 2 | (10), (01) [P = 1, each] | 1 | 1 | none | refsolver (with and without pruning), report 4's solver | `out/clock_ref_mon_m2.txt`, `out/clock_ts_m2.txt` |
| 2 | [(10),(01)] and [(01),(10)] | 2 | 4 | none | refsolver (with and without pruning), report 4's solver | same |
| 2 | [(10),(01)] and [(01),(10)] | 2 | no trap or leak of length ≤ 3 | | `brute.py` (definitions; all 23,768 words of length 3) | `out/brute_m2_P2.txt` |
| 4 | first 2 non-identity | 2 | 4 | none | refsolver, 1060 s (106,708 configurations) | `out/clock_ref_mon_m4_P2.txt` |

In every solver run the optimal witness found is the one of Lemma 4: x = (b; c) ∈ R, A = atoms of c, z_0 ∈ Cl.

The task asked for shorter lists. Theorem 2 has no list π; its free parameter is the clock length P, and the proof's formula is P². The construction as stated requires m ≥ 3 and P ≥ 3, but the proof works verbatim for any P ≥ 1 and any P distinct permutations (§1.4). The small cases m = 2 (P = 1, 2), m = 3 (P = 1, 2) and m = 4 (P = 2) above all agree with P².

### 1.6 Optional strengthening (not an error)

The identity may be put on the clock, so P = m! is allowed. Then ℓ = ℓ′ = (m!)². This gives M(3, d) ≥ ((d−1)!)² for every d ≥ 2, and M_K(3, 1) ≥ (K!)². It is computer-checked for m = 2 (P = 2: 4), m = 3 (P = 6: 36, with the identity first or last), K = 3 (P = 6: 36) and K = 4 (P = 6 with the identity: 36, §2.3); the full clock P = 24 for K = 4 was not run to completion. The constant 2 in the exponent does not change.

## 2. Theorem 3 (§4, categories)

### 2.1 The definition and the parameters (CONFIRMED)

- **Objects.** X_C = {(b; init) : b ∉ C} ∪ {(b; t) : b ∉ C, t an ordering of C}, for m-sets C. There is one orbit of objects, supp(X_C) = C, so K = m. Also supp_{X_C}(x) = {b}, so d = 1.
- **n = 2.** E has exactly two orbits. The pairs (X_C, (b; init)) form one orbit, since Aut(𝔸) is transitive on pairs (m-set C, atom b ∉ C). The pairs (X_C, (b; t)) form another, since (b, t) ranges over all injective (m+1)-tuples and determines C.
  - Note: X_C has 1 + m! orbits under Aut_C, one for each ordering. The construction lives on the difference between Stab(X_C)-orbits, which n counts, and Aut_{supp(X_C)}-orbits. This is legitimate: the brief and q2-q3 define n as the number of orbits of E. The upper bound of q2-q3 is stated with the same n. As far as I can see, its count of R-orbits goes through partial injections of supports into R, which does not see this distinction, but I did not re-verify that count. (q2-q3's sentence that n bounds "the number of orbits inside each object" is true only for Stab(X)-orbits: X_C has m! + 1 orbits under Aut_C, but n = 2.)
- **Σ.** Σ = {f_{p,c} : X_C → X_C : C an m-set, c an ordering of C, p ∉ C}. It is one orbit, since (p, c) ranges over all injective (m+1)-tuples. It is equivariant: (f_{p,c})^σ = f_{σp,σc} : X_{σC} → X_{σC}. The table of §2.1 is well defined on X_C: every output has identity b ∉ C and register an ordering of C.
- **Composites.** All generators are endomorphisms, so the composites are exactly the words of generators on a common X_C. By equivariance, one C suffices.
- **Notational slip.** "C ∈ 𝔸^{(m)} (m-subsets)": in v5 and the brief, 𝔸^(k) denotes injective k-tuples. The m-subsets should be written differently, e.g. binom(𝔸, m).

### 2.2 The proof (CONFIRMED)

- **Lemma 2** holds with witness ((b; init), C). Orbit_C((b; init)) = {(a; init) : a ∉ C}; its generic points a ≠ b are fixed. xw = (b; c), and Orbit_C(xw) = {(a; c) : a ∉ C}; its generic points are fixed by the fourth row.
- **Proposition 3.** Every witness has A ⊇ C.
  - Case A (b ∈ A): supp(x) ⊆ A, so Orbit_A(x) = {x}, which gives neither a trap nor a leak.
  - Case B: y = x^π with π ∈ Aut_A ⊆ Aut_C, so registers are unchanged (Y = X, Z = X). The run analysis of B2 is literally that of Theorem 1.
- **The n = 3 variant.** Objects X_C with an R-, a Cl- and a D-part; points have identity b ∉ C. So E has 3 orbits, d = 1 and K = m.
  - Here the C3 defect of §1.1 cannot occur, since b ∉ C = atoms of c.
  - Proposition 6 simplifies the same way: case A is empty, and Y = X automatically.

### 2.3 Computations (COMPUTER-CHECKED, refsolver)

| system | parameters | expected | trap | leak | time | output |
| --- | --- | --- | --- | --- | --- | --- |
| Theorem 3, lex Hamiltonian path | K = 1, 2, 3, 4 | K! | 1, 2, 6, 24 | none | ≤ 10 s each | `out/perm_ref_cat_small.txt`, `out/perm_ref_cat_45.txt` |
| Theorem 3, random lists π, random Φ off the list | K = 3, N = 4 (3 seeds); K = 4, N = 9 | N | 4, 4, 4; 9 | none | ≤ 10 s | same |
| same, at the report's lengths | K = 3, N = 1, 2, 3; K = 4, N = 2, 3, 13, 17 | N | 1, 2, 3; 2, 3, 13, 17 | none | ≤ 12 s | `out/perm_ref_cat_random.txt` |
| Theorem 3 without the extra pruning | K = 2, 3 (lex); K = 3, N = 4 | | 2, 6; 4 | none | < 1 s | `out/perm_ref_cat_noprune.txt` |
| Theorem 3, lex | K = 5 | 120 | killed by the 20-minute cap | | | `out/perm_ref_cat_45.txt` |
| n = 3 variant (§3 in category form) | K = 3, P = 3, 4, 5 | P² | 9, 16, 25 | none | 1 s each | `out/clock_ref_cat_3.txt` |
| n = 3 variant, identity on the clock | K = 3, P = 6 (identity first or last) | 36 | 36 | none | 1 s | same |
| n = 3 variant without the extra pruning | K = 3, P = 3 | 9 | 9 | none | 6 s | same |
| n = 3 variant | K = 4, P = 3, 5 | P² | 9, 25 | none | 73 s, 183 s | `out/clock_ref_cat_4.txt` |
| n = 3 variant, identity on the clock | K = 4, P = 6 (identity first) | 36 | 36 | none | 260 s | same |
| n = 3 variant, full clock | K = 4, P = 23 | 529 | killed by the 20-minute cap (P = 24 not run) | | | same |

These reproduce every completed run of the report's §4.2, with a solver written independently, and extend them to K = 4 for the n = 3 variant (P = 3, 5, 6), which the report had dropped; the full clock P = 23 at K = 4 did not finish here either.

## 3. The asymptotic claims (task 3)

- **(d−1)! = e^{(1−o(1)) d ln d}.** By Stirling, ln (d−1)! = (d−1) ln(d−1) − (d−1) + O(ln d) = d ln d − O(d), and d/(d ln d) → 0. CONFIRMED.
- **((d−1)! − 1)² = e^{(2−o(1)) d ln d}** for d ≥ 4. Theorem 2 needs m = d − 1 ≥ 3 in the report's form. For d ≤ 3 the stated inequality is trivial, and with §1.6 it holds as ((d−1)!)² for all d ≥ 2. CONFIRMED.
- **Upper bounds**, read off from q2-q3 as given, not re-verified:
  - n³ (3d+1)^{5d} = exp(3 ln n + 5d ln(3d+1)) = e^{(5+o(1)) d ln d} for fixed n;
  - n³ (2K+4d+1)^{3K+5d} at d = 1 is n³ (2K+5)^{3K+5} = e^{(3+o(1)) K ln K};
  - the sharper count n³ (5d+1)^{3d} would give 3.
  - None of them contradicts the new lower bounds: for n = 3, (K!)² ≤ 27 (2K+5)^{3K+5}, and ((d−1)!)² ≤ 27 (3d+1)^{5d}.
- **So log M(2, d) = Θ(d log d) and log M_K(2, 1) = Θ(K log K)**, for ℓ and for ℓ′, since ℓ′ ≤ ℓ always and ℓ′ = ℓ in the examples. CONFIRMED.
- **"For fixed n" (GAP, trivial repair).** The verdict says gap (D), which the brief states for fixed n, is closed. The report only proves n = 2 and n = 3, and n = 1 is open, as §7 says. For n ≥ 2 one needs M(n, d) ≥ M(2, d), which follows by padding: add an extra orbit, a tagged copy of 𝔸 that every generator fixes. This keeps d, adds no trap or leak (points there are fixed by every word), and changes no run in the old orbits. The same works for categories. One sentence in the report would close this.

## 4. Optional changes (flagged, not errors)

- §1.6: allow the identity and any P ≥ 1 on the clock. This gives (m!)², and Theorem 2 holds for all d ≥ 2. If the author keeps P = m! − 1, the restriction m ≥ 3 (d ≥ 4) should appear in the statement of Theorem 2.
- §3.1: replace C3 by C3′ (§1.1). Lemma 5 then reads "fall into R or D by C3′". The `mon` mode of `scripts/1/clock_machine.py` should use the same repair.
- §4.1: replace the notation 𝔸^{(m)} for m-subsets.
- §4.2, "Not completed": the monoid version of Theorem 2 is now checked for m = 3, P = 3, 4, 5 and m = 4, P = 2 (this review, §1.5), and the n = 3 category variant for K = 4, P = 3, 5 (§2.3).
- The verdict's "Gaps (D) and (K) are closed" should mention the padding remark of §3, or say "for n = 2 and n = 3".

## 5. How to run

From `scripts/review-1/`, with plain python3 (standard library only). Report 4's solver is imported read-only from `../review-2/solver_snapshot` with bytecode writing disabled.

- `python3 test_refsolver.py`: validation on L3, C and P_m (about 10 s).
- `python3 cross_random.py 1000 2 2,1,0 1` (likewise `300 3 2,1 2`, `200 4 3,1,0 1`, `300 5 2,2,1 1`): refsolver against report 4's solver on random tables.
- `python3 clock_ts.py check 2`: the C3 defect, via report 4's `check_rule`.
- `python3 clock_ts.py run 3 nonid:2 10`: Theorem 2 with report 4's solver (about 10 min).
- `python3 clock_ref.py mon 3 nonid:5 procs4`: Theorem 2, monoid, m = 3 with the full clock P = 5 (about 1 min). CYCLE is `nonid:P`, `idlast:P` or `idfirst:P`; add `noprune` to disable the extra pruning, and use `cat` for the category version.
- `python3 perm_ref.py cat 4 lex procs4`: Theorem 3, K = 4. Use `cat 3 4 SEED` for a random list of length 4.
- `python3 brute.py 2 idlast:2 3 4`: definition-level brute force over all words of length ≤ 3.
- `out/`: saved outputs of all runs above.
