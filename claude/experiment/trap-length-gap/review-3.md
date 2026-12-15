# Referee report on 3-dimension-one.md

Written by Claude (adversarial referee, review 3) on 2026-12-15. Scope: every claim labelled PROVED in [3-dimension-one.md](3-dimension-one.md) except Lemma 2.2 and Theorem 5.1, which the main session checked by hand. Definitions as in `claude/v5/MT26.tex` §1–§2 (read only). Scripts: [scripts/review-3/](scripts/review-3/), listed in §9 below.

## Verdict

I found no false claim. Every PROVED claim I was asked to check holds, and the proofs are complete up to small wording points:
- the normal form (§1);
- Lemma 2.1 (§2);
- Corollary 4.1 (§4, given Theorem 5.1);
- the padding lemma and Corollary 5.2 (§5.4);
- the upper bound M(n, 1) ≤ 5n³ − 1 (§6);
- the special classes of §7 (§7.1–§7.4);
- the ℓ′ statements of §8.

So M(n, 1) = Θ(n³) stands, with constants 4/27 − o(1) and 5, and so does the same statement for ℓ′.

There is one GAP, outside the PROVED labels. A dead-end bullet of §9 states the n² + 2n bound for "a single generator orbit" without the hypothesis "atom-preserving", and §7.2 proves it only under that hypothesis.

The computer checks are independent of the report's solver d1.py. They found no counterexample:
- a literal word-by-word test of Lemma 2.1;
- the cutting operation of §6 performed concretely, and re-checked literally, 433,604 times;
- d1.py against agent 4's trapsolver.py on 20,000 random systems and on every system of 9 exhaustive classes, 313,982 systems in all;
- the abstract-state counts, by enumeration.

| claim | verdict |
| --- | --- |
| §1 normal form, G_w | CONFIRMED (two wording points) |
| Lemma 2.1 (Z1–Z3, leak criterion) | CONFIRMED |
| §4 Corollary 4.1 (example C = N3(1, L)) | CONFIRMED, given Theorem 5.1 |
| §5.4 padding lemma, monotonicity | CONFIRMED |
| §5.4 Corollary 5.2 and its table | CONFIRMED |
| §6 abstract states and cutting | CONFIRMED |
| §6 counts N_Z1, N_Z2, N_Z3 and ℓ ≤ 5n³ − 1 | CONFIRMED |
| §6 remarks (atom-preserving: ℓ ≤ n_1³ − 1; leak search) | CONFIRMED |
| §7.1 one top orbit: ℓ′ = 1 | CONFIRMED |
| §7.2 one generic map: formula and ℓ ≤ n² + 2n | CONFIRMED (in fact ℓ ≤ n_1² − 1; optional) |
| §7.3 permutation generic maps: ℓ ≤ max(n, ⌊n²/4⌋) | CONFIRMED |
| §7.4 P(p, q): ℓ = ℓ′ = pq | CONFIRMED (for all coprime p, q ≥ 1) |
| §8 ℓ′ in d = 1 | CONFIRMED (optional addition: shortest leak ≤ 2n² − 1) |
| §9, "a single generator orbit … provably at most n² + 2n" | GAP: proved only for atom-preserving systems |
| verdict bullet "Task 2 … impossible in general" | true as a consequence of Theorem 5.1; the stated reason (§5.3) is HEURISTIC |

## 1. Normal form (§1): CONFIRMED

- **Orbits.** A point with empty support is a one-point orbit. If supp(x) = {a}, the map x^π ↦ a^π is a bijection from Orbit(x) onto 𝔸.
  - It is well defined because supp(x^π) = {a^π}.
  - It is injective because x^π depends only on π(a).
  - The report justifies both with the second fact. Its well-definedness needs the first; this is a wording point only.
- **Tables.** For c ∉ P, supp((c, t) f) ⊆ {c} ∪ P, so gen[t] has one of the three stated forms. The transposition (c c′) fixes P pointwise and sends (c, t) to (c′, t), so gen[t] is uniform in c. spec_i and zero have supports inside P. This is correct.
- **G_w.** The first bullet is correct, by induction on the word. The second ("G_w(t) undefined ⇒ c ∉ supp((c, t) w)") needs the hypothesis of the first bullet, that c avoids all parameters of all letters. The text leaves it implicit; wording point.
- **Instances.** If the tuple P is longer than supp(f), several tuples give the same instance. This is harmless.

## 2. Lemma 2.1: CONFIRMED

I checked the proof line by line against the definitions of v5.
- A trap witness with x ∈ T_0, or with x = (a, t) and a ∈ A, has the one-point orbit {x} of dimension 0, so x w = x, which a trap forbids.
- For a ∉ A, the generic points over B = A ∪ (all parameters) ⊇ supp(w) are the (c, t) with c ∉ B. By Fixing Lemma (a)(iv) ⇒ (ii), generic fixing is equivalent to G_w(t) = t. This holds even when supp(w) is strictly smaller than the parameter set.
- The three cases for y = x w are exhaustive. In the converse, A = ∅ works for Z1 and Z2, and A = {b} for Z3, since a ≠ b keeps a ∉ A.
- The criterion allows a to be a parameter, as in the N3 witness (b, 0_p). This is right: Orbit_∅((b, t)) = 𝔸 × {t}.
- The leak criterion is correct: supp_A(x) = {a} forces A ∌ a, and A = ∅ works conversely.

**COMPUTER-CHECKED** (`lemma21.py`, independent of d1.py and brute.py).
- Method:
  - supp(w) is computed literally, as the least support of the composite;
  - generic fixing is tested on every point of #_{supp(w)} Orbit_A(x), up to atoms that behave alike, without the Fixing Lemma;
  - all witnesses (x, A) are tried, with A ranging over the subsets of the parameters plus one fresh atom.
- Range: 5,000 random systems (n_1 ≤ 3, n_0 ≤ 2, 1–3 generator orbits with ≤ 2 parameters), 200,000 random words of length 1–6.
- The comparison is per start point x, between "some A makes (x, A) a trap (leak)" and the criterion: 0 mismatches. The criterion fired 91,514 times in case Z1, 28,854 in Z2 and 6,175 in Z3 only.
- Power test: three deliberately wrong criteria (Z3 without b ≠ a; no Z3; Z1 without t′ ∈ GF(w)) give 441, 170 and 937 mismatches on 6,000 words.

## 3. Corollary 4.1 (example C): CONFIRMED, given Theorem 5.1

- The tables of example C in §4 match q2-q3-shortest-traps.md (lines 84–88).
- Under ι ↦ 0_p and u ↦ u_q they are exactly N3(1, L), including L = 2, where 2_q = 0_q. I checked each entry of α, G and S.
- The case L = 1 is right: G = id, S(ι) = 0, and β_b is a trap from t = ι to t′ = 0.

## 4. Upper bound M(n, 1) ≤ 5n³ − 1 (§6): CONFIRMED

Answers to the specific questions.

**Does the cut word remain a trap in the same case, with the same witness atoms?** Yes. Write state_{s′} = state_s^π, with π fixing N ∪ {c_y, c_z}; this is the convention the text uses implicitly.
- The runs of w′ are those of w up to time s, and π⁻¹-images afterwards. Equivariance, (z f)^σ = z^σ f^σ, is all this uses.
- G_{w′}(t) = G_{tail}(u_s) = G_{tail}(u_{s′}) = t. Likewise G_{w′}(t′) = t′ in Z1.
- **Z1.** y′ = (π⁻¹(b), t′). Here b can change, but Z1 constrains b only through y′ ≠ x. That survives: if t′ = t then b ≠ a, hence π⁻¹(b) ≠ a, because π fixes a.
- **Z2.** y ∈ T_0 has empty support, so y′ = x w′ = y. Hence the z-run of w′ starts at the same point and its prefix is unchanged; this is exactly what the case needs. N = ∅ is enough.
- **Z3.** π fixes b, so y′ = y = (b, t′) and z′_j = y. Also b ≠ a still.

**Are the parameters of the conjugated tail still fresh for c_y and c_z?** Yes, because π fixes c_y and c_z. In fact the point is not needed: Lemma 2.1 reads G_{w′} off the generator orbits, and label agreement already gives the two equations above. The atoms c_y and c_z are bookkeeping only.

**Is anything lost when x_i or z_i carry parameter atoms?** No. The prefix is kept verbatim. The tail is conjugated, so its parameters are renamed consistently with x_s and z_s, and the tail sees only the current points. That the abstract state forgets which earlier letter an atom came from is irrelevant.

**An implicit point.** w′ is never empty: state_0 and state_j are never equivalent. In Z1, x̄_0 = (t, a) and x̄_j = (t′, ·) with (t′, ·) ≠ (t, a); in Z2, x_0 ∈ 𝔸 × T_1 while x_j ∈ T_0; in Z3, x̄_0 is anonymous while x̄_j carries b. The text does not say this, but its own argument implies it: otherwise the identity would satisfy the trap criterion.

**Counts.** N_Z1 = n_1²(n_0 + 2n_1), N_Z2 = n_1(n_0² + 2n_0n_1 + 2n_1²) and N_Z3 = n_1((n_0 + 2n_1)² + n_1²) are correct. So are N_Z1, N_Z2 ≤ 2n³ and N_Z3 ≤ 5n³. A shortest trap of case Z has j + 1 ≤ N_Z, so ℓ ≤ 5n³ − 1.

**Remarks of §6.**
- Atom-preserving systems: only Z1 occurs, with x̄ ∈ T_1 × {a}, so ℓ ≤ n_1³ − 1. Correct.
- The leak search uses states (u, x̄), and π fixes a, so cutting keeps "x has lost a". Correct.

**COMPUTER-CHECKED.**
- `cut_check.py` performs the cut concretely, for every pair s < s′ with equal abstract state, in random traps of length 3–9 over 2,000 random general systems (seed 2).
  - It builds π explicitly, forms w′ = f_1 ⋯ f_s (f_{s′+1} ⋯ f_j)^{π⁻¹}, and tests with the literal definitions of `lemma21.py` that w′ is a trap from the same x, in the same case with the same y (Z2, Z3).
  - 433,604 cuts (Z1: 240,679, Z2: 121,193, Z3: 71,732; 338,509 with x_s or z_s on a parameter atom): 0 failures.
  - Power test: forgetting the named atoms gives 17,833 failures out of 71,318 cuts.
- `count_states.py` recomputes N_Z1, N_Z2, N_Z3 by enumerating orbits of concrete states, for n_1 ≤ 4 and n_0 ≤ 3: all agree with the formulas.
- `cross_d1.py` compares ℓ and ℓ′ from d1.py (built on Lemma 2.1 and §6) with agent 4's trapsolver.py (different encoding: configurations and R-orbits of runs). It also asserts the per-case bounds ℓ_Z ≤ N_Z − 1.
  - 20,000 random general systems, plus the four extremal systems of §10.2 and the q2-q3 system on 𝔸 ⊔ {c_0, …, c_3} (ℓ = 4, ℓ′ = 1): 0 mismatches.
- `exhaust_cross.py` makes the same comparison over all systems of 9 exhaustive classes (n_1, n_0, shape):
  - (3,0,[0,1]): 157,464 systems; (1,3,[0,1]): 138,240; (2,1,[0,1]): 6,075; (2,0,[1,1]): 4,096; (2,0,[0,1]): 256; (1,2,[0,1]): 1,296; (1,1,[0,0,1]): 48; (3,0,[1]): 5,832; (2,1,[1]): 675;
  - 0 mismatches;
  - it reproduces every corresponding row of the table in §10.2, e.g. (3,0,[0,1]): 70,338 orbit-infinite, max ℓ = 10, max ℓ′ = 8, no system with a leak but no trap.

## 5. Padding lemma, monotonicity, Corollary 5.2 (§5.4): CONFIRMED

- **Padding.** t = ζ gives x w = x, and no old point is mapped onto 𝔸 × {ζ}. So x, y, the z-run, and in Z1 the label t′, all avoid ζ, and the criteria of Lemma 2.1 coincide for the old and the padded system; the same holds for leaks. Hence M(n + 1, 1) ≥ M(n, 1), and the same for the ℓ′ version.
- **Corollary 5.2.**
  - gcd(p, 2p + 1) = 1, and n = 3p + 2.
  - For n ≥ 8, m = ⌊(n − 2)/3⌋ ≥ 2 and 3m + 2 ≤ n.
  - m ≥ (n − 4)/3, so m(2m + 1)² > 4m³ ≥ 4(n − 4)³/27.
  - Checked numerically for 8 ≤ n < 100,000.
- **Table.** Every entry recomputed: 18, 50, 75, 100, 147, 324, 605, 1014. n = 7 has no admissible pair. Best N3 exceeds (n − 1)² for every n from 8 to 2,999. There are exactly 46 coprime pairs with n ≤ 14.
- COMPUTER-CHECKED with trapsolver only (`classes_ts.py pad`): 600 random general systems, (ℓ, ℓ′) unchanged by padding.

## 6. Special classes (§7)

### 6.1 One top orbit, ℓ′ = 1 (§7.1): CONFIRMED

- The type I / type II split is exhaustive.
- A type I generator moving some (c, τ) is a leak, witnessed by ((c, τ), ∅).
- In the type II case, a permutation π fixing P_i, supp(z) and the supports of the images of (P_i × {τ}) ⊔ T_0 commutes with w, on both kinds of points. So |supp(w)| ≤ 2k + 1 + n_0, and Lemma 1 (of-iff-bdd-supp) applies.
- The q2-q3 example on 𝔸 ⊔ {c_0, …, c_{q−1}} has ℓ = q exactly, by Lemma 2.1: only Z2 is possible, and it needs q | j. Both solvers give ℓ = 4 and ℓ′ = 1 for q = 4.
- COMPUTER-CHECKED with trapsolver (`classes_ts.py top1`): 507 random orbit-infinite systems with n_1 = 1 all have ℓ′ = 1. The exhaustive class (1,3,[0,1]) above has max ℓ′ = 1.

### 6.2 One generic map (§7.2): CONFIRMED, with an optional sharpening

- **Formula.** The u- and v-runs are G^i(t) and G^i(t′), independent of the word. The s-runs are exactly the walks in Γ, since a G-edge is any letter whose parameters avoid b.
- **Bound.** The CRT step is right: (a mod q′, c mod p′) ↦ ap′ + cq′ is a bijection onto ℤ_{p′q′}.
- **Wording point.** The proof's n is n_1 (Γ has n_1 nodes); this is fine since n_1 ≤ n.
- **Sharpening (optional).** The proof gives more: ℓ ≤ n_1² − 1.
  - If t and t′ lie on the same G-cycle, then p′ = q′ = 1, so a = c = 0 and J = λ ≤ n_1 p − 1 ≤ n_1² − 1.
  - Otherwise J ≤ n_1 g − 1 + (q′ − 1)p + (p′ − 1)q < n_1²/2 + n_1²/2.
- COMPUTER-CHECKED with trapsolver (`classes_ts.py one`): 1,500 random systems, 791 of them with traps. trapsolver's ℓ equals the formula of §7.2, computed by BFS in Γ × ℤ_L, in all of them. ℓ ≤ n² − 1 throughout, and max ℓ/n² = 0.5.

### 6.3 Permutation generic maps (§7.3): CONFIRMED

- t′ ≠ t holds because G_f^{m−1} is injective.
- G_w = G_f^m fixes both labels.
- The bound m ≤ max(n, ⌊n²/4⌋) is right.
- COMPUTER-CHECKED (`classes_ts.py perm`): 1,500 random systems with 1–3 generator orbits. The bound holds, and it is attained, with ratio 1.000.

### 6.4 The family P(p, q) (§7.4): CONFIRMED

- The lower-bound argument is complete: in C_p, s = u until the special step at 0_p; C_q is closed under G and S. The upper-bound word is right: 0_p → 0_q, then G^{pq−1} gives (q − 1)_q.
- The proof also works for p = 1 or q = 1.
- Sharpness: for odd n ≥ 5, P((n−1)/2, (n+1)/2) has ℓ = (n² − 1)/4 = ⌊n²/4⌋, so it attains the bound of §7.3 exactly. Against the n² + 2n of §7.2 it is sharp up to a factor of about 4.
- COMPUTER-CHECKED with trapsolver (`classes_ts.py P`): ℓ = ℓ′ = pq for all coprime p, q ≥ 1 with p + q ≤ 10.

## 7. ℓ′ in dimension one (§8): CONFIRMED

- ℓ′ ≤ ℓ is immediate.
- Atom-preserving systems have no leaks, so ℓ′(N3(p, q)) = pq².
- With padding, the maximal ℓ′ is Θ(n³), between (4/27 − o(1)) n³ and 5n³ − 1.
- The small-system claims (max ℓ′ = 8 against max ℓ = 10 for (3,0,[0,1]); no system with a leak but no trap) are reproduced by `exhaust_cross.py` with trapsolver.

**Optional addition (PROVED here, by §6's own leak remark).** Cutting works for leaks with states (u, x̄), u ∈ T_1, x̄ ∈ T_0 ⊔ T_1 × {a, other}. So a shortest leak has length ≤ n_1(n_0 + 2n_1) − 1 ≤ 2n² − 1. Hence in d = 1 every system with ℓ′ ≥ 2n² is leakless, so ℓ′ = ℓ there. In other words, the cubic regime of ℓ′ consists of leakless systems only. This sharpens the answer to "does the answer change for ℓ′".

## 8. Statements outside the PROVED labels

- **§9, dead-end bullet "A single generator orbit, or a single generic map. Provably at most n² + 2n (§7.2)": GAP.**
  - §7.2 assumes the system is atom-preserving, and this bullet drops the hypothesis. The verdict states it correctly ("atom-preserving systems where all generators share one generic label map").
  - For general d = 1 systems with one generator orbit, the bound is not proved. Case Z1 adapts: the x-run is a walk in a fixed graph on T_0 ⊔ T_1 × {a, other}, with idle loops at both ends, so it is O(n²). In Z2 and Z3, however, the x-run and z-run are coupled through shared parameters, and the CRT padding of §7.2 does not obviously apply.
  - Repair: add "atom-preserving" to the bullet, or prove the general case.
  - Hill climbing found no counterexample (`single_orbit_climb.py`; 3,000 steps × 4 restarts for each (n_1, n_0, k) in {(4,0,1), (6,0,1), (3,2,1), (4,2,1), (5,1,1), (3,3,1), (4,1,2), (3,2,2)}). The best ℓ was 11, at n = 6, against n² + 2n = 48.
- **Verdict bullet "Task 2 (eliminate a component): impossible in general".**
  - As a statement that no state space on two components, of size O(n²), can bound ℓ, it follows rigorously from Theorem 5.1.
  - The reason given, "N3 needs all three components (§5.3)", is labelled HEURISTIC in §5.3. It would be clearer to say which of the two is meant.
- **§5.3, "the shortest trap visits pq² + 1 distinct triples".** This follows from §6, since a shortest trap visits pairwise distinct abstract states. Correct.

## 9. Scripts

Folder [scripts/review-3/](scripts/review-3/). Run from that folder with plain python3 (standard library only). d1.py and trapsolver.py are imported read-only with bytecode writing switched off, so nothing is written to `../3` or `../4`.

| script | what it checks | command used (time) |
| --- | --- | --- |
| `lemma21.py` | Lemma 2.1 per word and start point, against literal definitions; optional 4th argument 1–3 = wrong criteria (power test) | `python3 lemma21.py 5000 40 2` (≈ 1 min) |
| `cut_check.py` | §6 cutting performed concretely, w′ re-checked literally; optional 4th argument 1 = forget named atoms (power test) | `python3 cut_check.py 2000 30 2` (≈ 3 min) |
| `count_states.py` | N_Z1, N_Z2, N_Z3 by orbit enumeration | `python3 count_states.py 4 3` |
| `cross_d1.py` | d1.py vs trapsolver.py on ℓ and ℓ′, plus the per-case bounds ℓ_Z ≤ N_Z − 1 | `python3 cross_d1.py 20000 7` (≈ 1 min) |
| `exhaust_cross.py` | the same over all systems of a class | `python3 exhaust_cross.py 3 0 0,1 10` (≈ 3 min on 10 processes) |
| `classes_ts.py` | §7.4 `P`, §7.2 `one`, §7.3 `perm`, §7.1 `top1`, §5.4 `pad`, with trapsolver only | `python3 classes_ts.py one` etc. |
| `single_orbit_climb.py` | probe of the §9 bullet: general single-orbit systems | `python3 single_orbit_climb.py 6 0 1 3000 3` |
