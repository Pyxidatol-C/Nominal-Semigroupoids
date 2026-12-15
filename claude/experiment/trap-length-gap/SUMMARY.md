# Summary: the gap between the shortest-trap bounds (2026-12-15)

**The task** (the user, 2026-12-15): bridge the gap between the upper bound of Q2 and the lower bounds of Q3, in [../q2-q3-shortest-traps.md](../q2-q3-shortest-traps.md).

**How it was done.**
- Four agents worked from [BRIEF.md](BRIEF.md), each from its own angle:
  1. lower-bound constructions;
  2. structural upper bounds;
  3. dimension one;
  4. an exact solver, with experiments.
- Three adversarial reviewers then checked reports 1–3.
- I checked the two key lower-bound proofs by hand.
- The user has not checked any of it.

**Notation.**
- ℓ(Σ) is the length of a shortest trap in an orbit-infinite ⟨Σ⟩, and ℓ′(Σ) the same for "trap or leak".
- M(n, d) is the largest ℓ over monoids on an equivariant Q with n orbits and dimension d.
- M_K is the same for categories whose objects have supports of size ≤ K.

## Results

| gap | before | now | status |
| --- | --- | --- | --- |
| **d** (n fixed) | g(d) = e^{(1+o(1))√(d ln d)} ≤ M(2, d) ≤ n³(3d+1)^{5d} | **log M(n, d) = Θ(d log d)** for each fixed n ≥ 2.<br>M(2, d) ≥ (d−1)! (report 1, Thm 1).<br>M(3, d) ≥ ((d−1)!)² (report 1, Thm 2, with review-1's repair and strengthening).<br>M(n, d) ≥ M(2, d) for every n ≥ 2, by adding an orbit that every generator fixes. | Thm 1: checked by hand by me, and by computer for m ≤ 3 with two independent solvers.<br>Thm 2: review-1 CONFIRMED after a one-line repair of row C3; by computer, ℓ = P² for m = 3, P ≤ 5, and ℓ = 36 = (3!)² with the full clock P = 6. |
| **n** (d = 1) | (n−1)² ≤ M(n, 1) ≤ O(n³); conjecture Θ(n²) | **M(n, 1) = Θ(n³)**: (4/27 − o(1)) n³ ≤ M(n, 1) ≤ 5n³ − 1 (report 3). The Θ(n²) conjecture is **false** | lower bound (family N3): checked by hand by me, and by computer for all 46 coprime pairs with n ≤ 14 with an independent solver; upper bound: review-3 CONFIRMED |
| **K** (categories, d = 1) | g(K) ≤ M_K(2, 1) ≤ e^{O(K log K)} | **log M_K(n, 1) = Θ(K log K)**: M_K(2, 1) ≥ K!, and M_K(3, 1) ≥ (K!)² (report 1, Thm 3, with review-1's strengthening) | review-1 CONFIRMED; by computer, K! for K ≤ 4 with two independent solvers, and 36 for K = 3 with the full clock |
| Landau-type class | — | On the **kill-or-mirror** class: ℓ ≤ n·d·g(2d−2) (sharpens to (n−1)·d·g(2d−2)), so log M = Θ(√(d log d)) there; categories: n·d·g(2K+2d−2) (report 2, Thms 3.2, 3.3) | review-2 CONFIRMED |

**Traps or leaks (ℓ′).** None of the lower-bound examples (P_m, the clock machine, N3, the category versions) has any leak, so every lower bound above holds for ℓ′ too. Upper bounds for ℓ bound ℓ′ as well. In d = 1 a shortest leak has length ≤ 2n² − 1 (review-3, from report 3 §6), so the cubic regime is leakless.

**Corrections to the older notes.**
- **Example C** is correct: orbit-infinite, ℓ = ℓ′ = (n−1)², no leaks (report 3 §4). It is the case p = 1 of N3.
- **"N = Θ(n²)" for d = 1** is false.
- **The 26 undecided systems of family 8** (v2 review) are all orbit-finite (report 4 §2.3: the exact solver finds no trap and no leak, and it decides orbit-finiteness).

## The mechanisms

- **Permutation machine P_m (report 1 §2)**
  - Points are (b; init) or (b; t_1, …, t_m): an identity atom b and a register of m distinct atoms, so n = 2 and d = m + 1.
  - The generators form one orbit, f_{p,c}:
    - an *addressed* point (identity p) whose register is a rearrangement c∘ρ of c goes to c∘Φ(ρ), for a fixed self-map Φ of Sym(m) that walks through all m! permutations and ends at id;
    - an unaddressed point survives only if its register is exactly c;
    - everything else falls back to init.
  - The trap is (f_{b,c})^{m!}, witnessed by ((b; init), atoms of c).
  - Minimality: the generic copy z of xw must keep its register, which pins *every* parameter tuple to c. Then the register of x is driven deterministically through the whole transient of Φ.
- **Clock and counter (report 1 §3)**
  - This is example C with ℤ_L replaced by a cycle of P permutations. It has n = 3 and ℓ = P²; with all m! permutations on the clock, ℓ = (m!)² (review-1's strengthening).
  - Read row C3 with review-1's repair.
  - It squares the length, which raises the lower constant in the exponent from 1 to 2.
- **Categories (report 1 §4)**
  - The objects are X_C for m-*sets* C, with the register an ordering of C.
  - The orderings of C form a single orbit relative to the object, so the register costs no dimension: d = 1, K = m, n = 2, ℓ = K!.
- **N3 (report 3 §5)**
  - Labels lie on two coprime cycles of lengths p and q, plus an absorbing label, so n = p + q + 1. The generators are a rotation α and a one-parameter β_b.
  - The generic run of y forces the β-steps into one residue class mod p. The run of z forces them into one class mod q.
  - The run of x needs q such steps after it last enters the q-cycle. So ℓ = pq², and q ≈ 2p gives about (4/27) n³.
- **Kill-or-mirror (report 2 §3)**
  - A parameter that meets a point either makes no difference, or kills the point into a frozen orbit, or meets a point that would have been killed without that atom.
  - Then the first deviation of x from y can be refined to a one-atom kill. The trap can be rebuilt with one free atom, and only a permutation holonomy remains, at Landau cost.
  - L3 and L1 are in this class; P_m, the clock machine, N3 and example C are not.

**Why the brief's guess was wrong.** The brief expected Landau-type growth in d, because the free atoms of the generic points y and z are carried by permutations. That part is right, but in P_m the generic point z shares its whole register with the witness set A. The generators see the arrangement of x's register *relative to* z's, and an arbitrary self-map (not a permutation) acts on these arrangements. A self-map can have a transient through all m! states, which no power of a permutation can shortcut.

## Open

- **The constant in the exponent for d:** (2 − o(1)) d ln d ≤ log M(n, d) ≤ (5 + o(1)) d ln d for n ≥ 3, and the lower constant is 1 for n = 2. The upper constant is 3 with the sharper count of the q2-q3 note, which is unverified. Report 1 §7 conjectures (2 + o(1)) d ln d (HEURISTIC).
- **The same for K:** between 2 and 3.
- **n = 1 in the d-direction:** is M(1, d) also e^{Ω(d log d)}? Report 1's designs use the second orbit both as a waiting room and as a sink.
- **The constant in n³ for d = 1:** between 4/27 and 5. Small exhaustive values beat N3 (report 3 §10), so 4/27 is probably not optimal.
- **n and d jointly**, e.g. whether n³ · e^{Θ(d log d)} is the right shape.
- **Q4** (weighted automata) was not part of this task.

## Files

| file | content |
| --- | --- |
| [BRIEF.md](BRIEF.md) | the shared brief |
| [1-lower-bounds.md](1-lower-bounds.md) | P_m, the clock machine, the category versions; dead ends, open questions |
| [2-upper-bounds.md](2-upper-bounds.md) | the kill-or-mirror class, the holonomy reduction, subset clocks; the alive-deviation lemma, now refuted |
| [3-dimension-one.md](3-dimension-one.md) | the trap criterion for d = 1, N3, the upper bound 5n³ − 1, special classes, exhaustive data |
| [4-solver-and-experiments.md](4-solver-and-experiments.md) | the exact solver (proof and implementation), validation, experiments in d = 2, 3, family 8 |
| [review-1.md](review-1.md), [review-2.md](review-2.md), [review-3.md](review-3.md) | the adversarial reviews of reports 1, 2, 3 |
| scripts/ | 1–4 by the agents, review-1 to review-3 by the reviewers. The exact solver is scripts/4/trapsolver.py, with usage in scripts/4/README.md |

## Verification log

- **By hand (main session):**
  - report 1, Theorem 1 (P_m: the trap, cases A, B1, B2, no leaks);
  - report 3, Lemma 2.2 and Theorem 5.1 (N3: the trap, facts F1–F3, Claim A, the offset counter).
- **Review-1 (report 1, Theorems 2, 3 and the asymptotics):** nothing FALSE.
  - **GAP in Theorem 2's definition.** Row C3 sends (b; t) ∈ Cl to (b; c) ∈ R, which is not a point when b is an atom of c.
    - The repair: send such points to (b; ⋆) ∈ D. No proof uses C3 in that case, so every proof goes through unchanged.
    - The monoid version is now computer-checked for the first time, with review-1's own solver (soundness and completeness proved in review-1 §0; it agrees with report 4's on 1,800 random systems).
  - **Strengthening.** The hypotheses "P ≥ 3" and "ψ_k ≠ id" are never used, so the full clock of all m! permutations gives ℓ = (m!)².
  - **Theorem 3** is CONFIRMED.
  - The step to "for fixed n" needed the padding sentence; it is added in the table above.
- **Review-2 (report 2):** every PROVED claim CONFIRMED.
  - One gap in an unused remark (one-orbit holonomy).
  - Two side claims FALSE: the OPEN alive-deviation lemma, refuted by P_m, and "one free atom per component is always possible".
  - Its own random tests found no violation of Theorem 3.2 in 15,440 systems in the class (4,081 of them orbit-infinite).
- **Review-3 (report 3):** every PROVED claim CONFIRMED.
  - One gap: a §9 remark drops the hypothesis "atom-preserving".
  - Its tests:
    - Lemma 2.1 against the literal definitions: 200,000 words, no mismatch;
    - the cutting step of the upper bound, done concretely 433,604 times, each result re-checked: no failure;
    - report 3's solver against report 4's on more than 330,000 systems: they agree.
- **Independent computations:**
  - report 4's solver on P_m: ℓ = ℓ′ = 1, 2, 6 for m = 1, 2, 3, and no leaks for m ≤ 4;
  - report 4's solver on N3, re-encoded by report 3: all 46 coprime pairs with n ≤ 14.
