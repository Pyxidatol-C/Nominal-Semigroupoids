# Dimension one, gap (N): shortest traps on (𝔸 × T_1) ⊔ T_0

> **Review (2026-12-15):** see [review-3.md](review-3.md). Every PROVED claim is confirmed. The §9 bullet on a single generator orbit needs the hypothesis "atom-preserving". Summary: [SUMMARY.md](SUMMARY.md).

Written by Claude (agent 3 of the trap-length-gap brief) on 2026-12-15. Neither the user nor an independent workflow has checked it. One computation was cross-checked with agent 4's independently written solver (§5.2, §10.1). Scripts: [scripts/3/](scripts/3/); how to run them is in §11.

## Verdict

**Gap (N) is closed up to a constant factor: M(n, 1) = Θ(n³). The same holds for ℓ′ (trap or leak).**

- **Lower bound (PROVED, §5).** A new family N3(p, q) has ℓ = ℓ′ = p q² exactly, with n = p + q + 1 orbits, for coprime p, q ≥ 2.
  - It has two generator orbits: an equivariant α, and β_b with one parameter. It keeps atoms and has no leaks.
  - With q = 2p + 1 it gives M(3p + 2, 1) ≥ p (2p + 1)². Since M(n, 1) is nondecreasing in n (§5.4), M(n, 1) ≥ (4/27 − o(1)) n³.
  - COMPUTER-CHECKED twice: by my solver, and by agent 4's independent solver for all 46 coprime pairs with n ≤ 14.
- **Upper bound (PROVED, §6).** M(n, 1) ≤ 5n³ − 1, by a direct count of abstract states. So the brief's "n³ up to constants" holds with constant 5. What remains open is the constant, between 4/27 and 5.
- **Example C is correct (PROVED, §4).** It is orbit-infinite, its shortest trap has length exactly (n − 1)², and it has no leaks. It is the case p = 1 of N3. So the conjecture "N = Θ(n²)" in q2-q3-shortest-traps.md is **false**.
- **Task 2 (eliminate a component): impossible in general.** N3 needs all three components (§5.3). The y-run forces the parameter generators to be applied only at times in one residue class mod p, and the z-run forces a residue class mod q; the x-run then needs q such applications. Eliminating a component does work in three special classes (PROVED, §7):
  - one top orbit: ℓ′ = 1;
  - atom-preserving systems where all generators share one generic label map (for example a single generator orbit): ℓ ≤ n² + 2n;
  - atom-preserving systems whose generic label maps are permutations: ℓ ≤ max(n, n²/4).

  A one-orbit family P(p, q) with ℓ = pq shows that the last two bounds are sharp up to a constant. So, among atom-preserving systems, ℓ ≫ n² needs two different generic label maps, one of them non-injective.
- **ℓ′ (task 4).** With one top orbit, ℓ′ = 1 (PROVED, §7.1). With several top orbits ℓ′ can be Θ(n³), since N3 has no leaks (PROVED).
- **Exact data (COMPUTER-CHECKED, §10).**
  - An exact solver for ℓ and ℓ′ in d = 1 (BFS over abstract states). It is validated against a literal brute-force check of the definitions on 9,300 random systems and on examples C and N3, and against agent 4's solver on N3.
  - Exhaustive maxima for small systems:
    - general d = 1 systems with one equivariant and one 1-parameter generator orbit: max ℓ = 4 (n = 2) and 10 (n = 3);
    - atom-preserving systems of the same shape: max ℓ = 2, 8, 13 for n = 2, 3, 4.
  - These small values exceed both families. So the constant 4/27 is probably not optimal (HEURISTIC).

## 1. Normal form (PROVED)

Let Q be an equivariant orbit-finite set of dimension 1 with n orbits.
- An orbit whose points have empty support is a single point.
- An orbit whose points have 1-atom support is isomorphic to 𝔸: if supp(x) = {a}, then x^π ↦ a^π is well defined and injective, because x^π depends only on π restricted to supp(x).

So Q ≅ (𝔸 × T_1) ⊔ T_0 with finite label sets, n = n_1 + n_0, where n_1 = |T_1| and n_0 = |T_0|.

A finitely supported f : Q → Q with parameters P = (p_1, …, p_k) (distinct atoms, P ⊇ supp(f)) is given by three tables:
- **gen[t]**, the image of (c, t) for c ∉ P. It is (c, t′) ("keeps its atom"), (p_i, t′), or e ∈ T_0. It cannot contain another atom, since supp((c, t) f) ⊆ {c} ∪ P. It depends on c only through c itself, since the transposition (c c′) fixes P.
- **spec_i[t]**, the image of (p_i, t). It lies in (P × T_1) ⊔ T_0.
- **zero[e]**, the image of e ∈ T_0. It lies in (P × T_1) ⊔ T_0.

An equivariant orbit-finite Σ is a finite list of such *generator orbits*. Each one contributes its instances f_P = f^π for all tuples P = (p_1, …, p_k)^π of distinct atoms.

**Generic label maps.** G_f : T_1 ⇀ T_1 is defined by G_f(t) = t′ when gen[t] = (c, t′), and is undefined otherwise. For a concrete word w = f_1 ⋯ f_j, let G_w = G_{f_j} ∘ ⋯ ∘ G_{f_1} (right actions; f_1 acts first).
- If c avoids all parameters of all letters, then (c, t) w = (c, G_w(t)) when G_w(t) is defined.
- If G_w(t) is undefined, then c ∉ supp((c, t) w): an atom outside all parameters, once lost, never returns.

Write GF(w) = {t : G_w(t) = t}.

## 2. The trap and leak criterion in d = 1 (PROVED)

**Lemma 2.1.** Let w be a word. Then w is a trap iff there are t ∈ T_1 and an atom a such that, for x = (a, t) and y = x w:
- G_w(t) = t and y ≠ x; and
- one of the following holds:
  - **(Z1)** y = (b, t′) for some atom b and t′ ∈ GF(w);
  - **(Z2)** y ∈ T_0 and y w = y;
  - **(Z3)** y = (b, t′) with b ≠ a, and y w = y.

Also, w is a leak iff there are t ∈ GF(w) and an atom a with (a, t) w ∉ {a} × T_1.

*Proof.* Let (x, A) witness a trap; A is any finite set, since supp(Q) = ∅.
- If x ∈ T_0, or x = (a, t) with a ∈ A, then Orbit_A(x) = {x}. A singleton is its own set of generic points, so "w generically fixes Orbit_A(x)" means x w = x, which a trap forbids.
- So x = (a, t) with a ∉ A, and Orbit_A(x) = (𝔸 ∖ A) × {t}.
  - Let B be the union of A and all parameters of the word; then B ⊇ supp(w). The generic points over B are the (c, t) with c ∉ B.
  - By Fixing Lemma (a), w generically fixes Orbit_A(x) iff it fixes one such (c, t), that is, iff G_w(t) = t (§1).
- Now look at y = x w:
  - if y ∈ T_0, Orbit_A(y) = {y}, and the second condition says y w = y (Z2);
  - if y = (b, t′) with b ∈ A, then again Orbit_A(y) = {y}, so y w = y, and b ≠ a because a ∉ A (Z3);
  - if y = (b, t′) with b ∉ A, the argument used for x gives t′ ∈ GF(w) (Z1).
- Conversely, take A = ∅ in cases Z1 and Z2, and A = {b} in case Z3; then a ∉ A.

For leaks: supp_A(x) is nonempty only if x = (a, t) with a ∉ A. The first condition is again G_w(t) = t, and the second says a ∉ supp(x w). Conversely, take A = ∅. ∎

COMPUTER-CHECKED as well: `brute.py` tests the definitions literally (§10.1) and agrees with the solver built on this lemma.

**Lemma 2.2 (atom-preserving systems).** Call Σ *atom-preserving* if every generator maps every (c, t) into {c} × T_1. Then:
- no morphism of ⟨Σ⟩ is a leak;
- w = f_1 ⋯ f_j is a trap iff there are an atom b and labels t ≠ t′ with G_w(t) = t, G_w(t′) = t′ and S^b_w(t) = t′.

Here S^b_w is the label map of w on the fibre {b} × T_1. It is the composite of the maps S^b_{f_i}, where S^b_{f_i} = G_{f_i} if b is not a parameter of f_i, and S^b_{f_i} = spec_i if b = p_i.

*Proof.* Every composite keeps atoms, so no atom is ever lost, and there are no leaks. In Lemma 2.1, cases Z2 and Z3 are impossible. In Z1 we have y = (a, S^a_w(t)), so y ≠ x iff t′ ≠ t. ∎

So an atom-preserving system is the same thing as an alphabet of pairs (G, S) of total maps on T_1, which contains (G, G) whenever it contains (G, S). Traps become a reachability question in the product of three copies of T_1: from (t, t′, t) to (t, t′, t′).

We write u_i, v_i, s_i for the three runs:
- u: the generic run of t (the brief's y-component);
- v: the generic run of t′ (the brief's z-component);
- s: the run of t on the fibre of b (the brief's x-component).

## 3. The mechanism of N3 (HEURISTIC summary)

Use an equivariant "clock" α and one parametrised generator β_b.
- **Phase checks.** The generic map of β *kills* every label of the y-cycle C_p except 0_p, and every label of the z-cycle C_q except 0_q. So if t ∈ C_p and t′ ∈ C_q are generically fixed, every β (with any parameter) must occur when u = 0_p and v = 0_q. By the Chinese remainder theorem these times form one residue class mod pq.
- **Counter.** The special map of β_b lets the x-run advance a counter by one at each such time. The counter states are the off-phase labels of C_q, read relative to v.
- **Harmless kill.** A generic β sends a deviated x-run back onto the y-run, exactly where the y-run is going. The obvious alternatives create cheap traps that end at the kill target (§9, dead ends).

## 4. Example C re-verified (PROVED)

Example C of q2-q3-shortest-traps.md:
- Q = 𝔸 × T with T = ℤ_L ⊔ {ι}; so n = L + 1, T_0 = ∅, d = 1 and K = 0.
- α rotates ℤ_L and fixes ι.
- β_b at an atom c ≠ b: 0 ↦ 1, u ↦ ι for u ≠ 0, ι ↦ ι.
- β_b at b: 0 ↦ 1, u ↦ u + 2 for u ≠ 0, ι ↦ 2.

Rename ι as 0_p and u ∈ ℤ_L as u_q. The tables become exactly those of N3(1, L) in §5.1, where p = 1 and the extra label ι of N3 is omitted:
- α fixes 0_p;
- G: 0_p ↦ 0_p, 0_q ↦ 1_q, k_q ↦ 0_p for k ≠ 0;
- S: 0_p ↦ 2_q, k_q ↦ (k+2)_q for k ≠ 0, 0_q ↦ 1_q.

**Corollary 4.1.** For L ≥ 2, example C is orbit-infinite, has no leaks, and ℓ = ℓ′ = L² = (n − 1)². A shortest trap is (β_b α^{L−1})^L, witnessed by ((b, ι), ∅).

*Proof.*
- Theorem 5.1 with p = 1 gives ℓ = L² and the trap.
- A trap makes ⟨Σ⟩ orbit-infinite (v5, Lemma 6).
- There are no leaks by Lemma 2.2, so ℓ′ = ℓ.

For L = 1, β_b is a trap: t = ι and t′ = 0 are fixed by G, and S(ι) = 0. So ℓ = ℓ′ = 1 = L² as well. ∎

The claims of the q2-q3 note about C are therefore correct. COMPUTER-CHECKED for L = 1, …, 13:
- `d1.py C 6` and `brute.py` (L ≤ 2) for L ≤ 6;
- `crossN3.py 14`, as N3(1, L), for L ≤ 13.

## 5. The family N3: ℓ = ℓ′ = p q² (PROVED)

### 5.1 Definition

Fix p ≥ 1 and q ≥ 2 with gcd(p, q) = 1.

**Labels.** T_1 = C_p ⊔ C_q ⊔ {ι} and T_0 = ∅, where:
- C_p = {0_p, …, (p−1)_p}, with indices mod p;
- C_q = {0_q, …, (q−1)_q}, with indices mod q;
- for p = 1, ι is omitted: no other label maps to it.

So n = p + q + 1 for p ≥ 2, and n = q + 1 for p = 1. Also d = 1 and K = 0.

**Generators.** Σ = {α} ∪ {β_b : b ∈ 𝔸}. This is equivariant, with two orbits, and supp(β_b) = {b}.
- α (equivariant): (c, k_p) ↦ (c, (k+1)_p), (c, k_q) ↦ (c, (k+1)_q), (c, ι) ↦ (c, ι).
- β_b: (c, ℓ) ↦ (c, G(ℓ)) for c ≠ b, and (b, ℓ) ↦ (b, S(ℓ)), where:

| label | G (generic) | S (at the parameter b) |
| --- | --- | --- |
| 0_p | 1_p | 2_q |
| k_p, k ≠ 0 | ι | ι |
| 0_q | 1_q | 1_q |
| k_q, k ≠ 0 | 1_p | (k+2)_q |
| ι | ι | ι |

Σ is atom-preserving, so Lemma 2.2 applies: there are no leaks, and ℓ′ = ℓ.

### 5.2 The theorem

**Theorem 5.1.** ℓ(Σ) = ℓ′(Σ) = p q². A shortest trap is w = (β_b α^{pq−1})^q, witnessed by ((b, 0_p), ∅), with x w = (b, 0_q). In particular ⟨Σ⟩ is orbit-infinite.

**Proof that w is a trap.**
- The β-letters of w sit at positions 1, 1 + pq, …, 1 + (q−1)pq.
- Each letter adds 1 to the index of a label of C_p or C_q, provided each β is applied at index 0: α adds 1, G(0_p) = 1_p, and G(0_q) = S(0_q) = 1_q.
- *0_p ∈ GF(w).* Before the letter at position i, the generic run of 0_p is at index i − 1. At every β-position i − 1 is a multiple of pq, so the run is at 0_p before every β and stays in C_p. It ends at index pq² ≡ 0.
- *0_q ∈ GF(w)*, by the same argument mod q.
- *The run of (b, 0_p).*
  - The first β_b sends it to 2_q, and α^{pq−1} then gives (1 + pq)_q = 1_q.
  - Inductively, after round r < q it is at r_q ≠ 0_q. The next β_b sends it to (r + 2)_q, and α^{pq−1} gives (r + 1)_q.
  - After round q it is at q_q = 0_q.
- So S^b_w(0_p) = 0_q ≠ 0_p, and w is a trap by Lemma 2.2.

**Proof that no trap is shorter.** Let w = f_1 ⋯ f_j be any trap. By Lemma 2.2 there are b and t ≠ t′ with u_j = t, v_j = t′ and s_j = t′.
- Each letter is α, a *generic β* (β_c with c ≠ b), or the *special β_b*.
- Let I be the set of positions i at which f_i is a β, generic or special.

Three facts about generic runs r, read off from the table:
- **(F1)** α and G map C_p ∪ {ι} into C_p ∪ {ι}, and both fix ι. So a generic run that leaves C_q never returns to it, and a run that reaches ι stays there.
- **(F2)** Suppose r_0 ∈ C_p and r_j = r_0. Then r stays in C_p. Before each i ∈ I it is at 0_p, since otherwise it would go to ι. Every letter adds 1, so r_i = r_0 + i. Hence p | j, and all elements of I are congruent mod p.
- **(F3)** Suppose r_0 ∈ C_q and r_j = r_0. By F1, r stays in C_q, and it is at 0_q before each β. Hence q | j, and all elements of I are congruent mod q.

Now the cases.
- **w contains a special β.** Otherwise S^b_w = G_w and t′ = G_w(t) = t.
- **t = ι is impossible.** α, G and S all fix ι, so s stays at ι and t′ = t.
- **t ∈ C_q is impossible.** By F3, u is at 0_q before each β. Since S(0_q) = G(0_q), we get s = u throughout, so t′ = t.
- **t ∈ C_p.** By F2, u stays in C_p and is at 0_p before each β.
  - **Claim A.** For every i, s_i ≠ ι, and if s_i ∈ C_p then s_i = u_i. By induction on i:
    - if s_{i−1} = u_{i−1} ∈ C_p, then α and a generic β keep s = u, and a special β (applied at u_{i−1} = 0_p) sends s to 2_q;
    - if s_{i−1} = k_q, then α keeps s in C_q, and any β sends 0_q to 1_q;
    - for k ≠ 0, a generic β sends k_q to 1_p, which is u_i because u_{i−1} = 0_p; a special β sends k_q to (k+2)_q.
  - **Where t′ is.** t′ ∈ C_p would give t′ = u_j = t, and t′ = ι is excluded by Claim A. So t′ ∈ C_q, and F3 applied to v gives q | j and v_{i−1} = 0_q for all i ∈ I.
  - **Entering C_q.** The run s can only enter C_q through a special β at 0_p. That lands it at 2_q while v moves from 0_q to 1_q. Let i_0 be the last entry. Since s_j ∈ C_q, the run s stays in C_q on [i_0, j].
  - **The offset.** Put o_i = s_i − v_i ∈ ℤ_q for i ≥ i_0. Then o_{i_0} = 1.
    - α leaves o unchanged.
    - At i ∈ I with o_{i−1} = 0, we get o_i = 0.
    - At i ∈ I with o_{i−1} = k ≠ 0, the letter must be special, because a generic β would take s out of C_q. Then s_i = (k+2)_q and v_i = 1_q, so o_i = k + 1.
  - At the end o_j = 0, because s_j = t′ = v_j. Starting from 1, o must step through 2, …, q − 1, 0, so |I ∩ [i_0, j]| ≥ q.
  - By F2 and F3, the elements of I are pairwise congruent mod pq, as gcd(p, q) = 1. Hence j ≥ i_0 + (q − 1)pq ≥ 1 + (q − 1)pq, and with pq | j, j ≥ pq².

For p = 1 (no ι) the same argument works: C_p = {0_p}, the congruences mod p are empty, and ι never occurs. ∎

COMPUTER-CHECKED by two independent exact solvers:
- `d1.py` and `pairs.py` (mine), for 12 and 7 pairs (p, q) respectively, up to n = 14 (ℓ = 324 at (p, q) = (4, 9));
- agent 4's `trapsolver.py`, through `crossN3.py 14`, for all 46 coprime pairs with p ≥ 1, q ≥ 2 and n ≤ 14. It shares no code with my solvers, and N3 is re-encoded there from the table. Every case gives ℓ = ℓ′ = pq² and the witness ((b, 0_p), ∅) with x w = (b, 0_q). The case p = 1 is example C.

### 5.3 Why all three components are needed (HEURISTIC)

- The y-run u synchronises the β-times mod p.
- The z-run v synchronises them mod q.
- The x-run s needs q of these times after its last entry into C_q.

The shortest trap visits pq² + 1 distinct triples (u, v, s) out of (p + q + 1)³. Weakening any one ingredient drops the length to O(n²):
- without the y-cycle (p = 1) the family is example C;
- with a kill target that the deviated x-run can keep, the trap can end there (§9);
- if β_b enters C_q at offset 0 (S(0_p) = 1_q), the counter disappears and ℓ = pq.

### 5.4 Consequences for M(n, 1) (PROVED)

**Padding lemma.** Add to T_1 a label ζ that every generator fixes, both generically and at every parameter. This changes neither ℓ nor the shortest leak.

*Proof.*
- Points with label ζ are fixed by all generators, and no point of another form is mapped to one. So a run that starts outside 𝔸 × {ζ} never meets it.
- In Lemma 2.1, t = ζ would give x w = x. So t ≠ ζ, and then the x-run, the point y, and the z-run (which starts at y) all avoid ζ.
- On points avoiding ζ the padded generators act as the old ones, and generic runs of old labels never reach ζ.
- So the padded system has exactly the same traps, with the same witnesses, and likewise for leaks. ∎

COMPUTER-CHECKED as well: `classes.py pad`, 300 random systems. Hence M(n + 1, 1) ≥ M(n, 1).

**Corollary 5.2.**
- M(n, 1) ≥ max{p q² : p + q = n − 1, p, q ≥ 2, gcd(p, q) = 1}, and M(n, 1) ≥ (n − 1)² (example C).
- For p ≥ 2, M(3p + 2, 1) ≥ p (2p + 1)², by N3(p, 2p+1).
- So, for n ≥ 8, M(n, 1) ≥ m (2m + 1)² with m = ⌊(n−2)/3⌋, which is at least 4(n−4)³/27.
- Hence M(n, 1) ≥ (4/27 − o(1)) n³. ∎

Values compared with example C:

| n | 6 | 8 | 9 | 10 | 11 | 14 | 17 | 20 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| best N3 (p, q) and ℓ | (2,3): 18 | (2,5): 50 | (3,5): 75 | (4,5): 100 | (3,7): 147 | (4,9): 324 | (5,11): 605 | (6,13): 1014 |
| example C, (n−1)² | 25 | 49 | 64 | 81 | 100 | 169 | 256 | 361 |

N3 overtakes C from n = 8 on. For n = 7 no admissible pair exists, since p + q = 6 has no coprime split with p, q ≥ 2.

## 6. Upper bound M(n, 1) ≤ 5n³ − 1 (PROVED)

This is a self-contained d = 1 version of the Shortening Lemma, with a sharper count. It is also the correctness argument for the solver.

**Abstract states.** Fix the case Z of Lemma 2.1 that a trap w = f_1 ⋯ f_j satisfies.
- Choose generic atoms c_y, and also c_z in case Z1, outside {a, b} and all parameters of the letters.
- The concrete state at time i is:
  - Z1: ((c_y, u_i), (c_z, v_i), x_i);
  - Z2 and Z3: ((c_y, u_i), x_i, z_i), where z_0 = y and z_i = y f_1 ⋯ f_i.
- The *named* atoms are N = {a} in Z1, ∅ in Z2, and {b} in Z3.
- The *abstract state* is the orbit of the concrete state under the permutations fixing N ∪ {c_y, c_z}. No x_i or z_i contains c_y or c_z, since their atoms are a, b or parameters.

So an abstract state is:
- Z1: (u, v, x̄) with x̄ ∈ T_0 ⊔ T_1 × {a, other}. There are N_{Z1} = n_1² (n_0 + 2n_1) of them.
- Z2: (u, x̄, z̄) with x̄, z̄ ∈ T_0 ⊔ T_1 × {anonymous}, plus "same atom or not" when both have atoms. N_{Z2} = n_1 (n_0² + 2n_0n_1 + 2n_1²).
- Z3: (u, x̄, z̄) with x̄, z̄ ∈ T_0 ⊔ T_1 × {b, anonymous}, plus "same atom or not" when both are anonymous. N_{Z3} = n_1 ((n_0 + 2n_1)² + n_1²).

**Cutting.** Suppose the abstract states at times s < s′ agree, via a permutation π fixing N ∪ {c_y, c_z}. Then w′ = f_1 ⋯ f_s (f_{s′+1} ⋯ f_j)^{π⁻¹} lies in ⟨Σ⟩, since Σ is equivariant.
- Its runs agree with those of w up to time s.
- After time s they are the π⁻¹-images of the runs of w after time s′.
- So they end in the π⁻¹-image of the final state of w. Since π fixes the named atoms and does not touch labels, this end state satisfies the same case Z, with the same t, t′ and the same a or b. For example, in Z1 with t′ = t, x's final atom is still ≠ a.
- The parameters of w′ still avoid c_y and c_z.

By Fixing Lemma (a) and Lemma 2.1, w′ is a trap, and it is shorter than w. So a shortest trap of case Z visits pairwise distinct abstract states, and j ≤ N_Z − 1.

Finally, N_{Z1} ≤ 2n³, N_{Z2} ≤ 2n³ and N_{Z3} ≤ n(4n² + n²) = 5n³. ∎

**Remarks.**
- For atom-preserving systems only Z1 occurs, with x̄ ∈ T_1 × {a}. So there ℓ ≤ n_1³ − 1.
- The same graph, searched by breadth-first search, is the exact solver `d1.py`:
  - a step applies one generator orbit, with every injective assignment of its parameters to the visible atoms (the named ones and those of x̄ and z̄) or to fresh atoms;
  - abstract paths lift to concrete words by choosing actual atoms (`d1.concretise`), and concrete words project to abstract paths;
  - so the BFS distance is exactly ℓ.
- The leak search is the same, with states (u, x̄) and the goal "x has lost the atom a".

## 7. Special classes where the length is quadratic or constant (PROVED)

### 7.1 One top orbit: ℓ′ = 1

**Proposition.** If n_1 = 1 and ⟨Σ⟩ is orbit-infinite, then some generator is a leak. So ℓ′ = 1.

*Proof.* Let T_1 = {τ}, and suppose no generator is a leak. Each generator f, with parameters P, is of one of two types.
- **Type I:** gen[τ] keeps the atom.
  - Suppose (c, τ) f ≠ (c, τ) for some c. Then c ∈ P, and (c, τ) f ∈ ((P ∖ {c}) × {τ}) ⊔ T_0 does not contain c. So f is a leak witnessed by ((c, τ), ∅), a contradiction.
  - Hence f fixes every (c, τ), and acts only on T_0.
- **Type II:** gen[τ] does not keep the atom. Then all (c, τ) with c ∉ P go to one point z_f.

Let w = f_1 ⋯ f_j.
- If all letters are of type I, w fixes 𝔸 × {τ}. So supp(w) ⊆ ⋃_{e ∈ T_0} supp(e w), which has at most n_0 atoms.
- Otherwise, let f_i be the first letter of type II. The letters before it fix 𝔸 × {τ}, so w maps every (c, τ) with c ∉ P_i to the point z = z_{f_i} f_{i+1} ⋯ f_j.
  - Take a permutation π that fixes P_i, supp(z) and the supports of the images of (P_i × {τ}) ⊔ T_0.
  - π commutes with w: on (c, τ) with c ∉ P_i, both sides give z = z^π; on the other points, π fixes the point and its image.
  - So |supp(w)| ≤ k + 1 + k + n_0, where k is the maximal number of parameters.

The supports are bounded, so ⟨Σ⟩ is orbit-finite by v5's Lemma 1 (of-iff-bdd-supp). ∎

This confirms the brief's "one top orbit, d = 1 ⇒ ℓ′ = 1". For ℓ alone this fails: the q2-q3 example on 𝔸 ⊔ {c_0, …, c_{q−1}} has ℓ ≥ q. COMPUTER-CHECKED: in the exhaustive runs with n_1 = 1 (§10.2), every orbit-infinite system has ℓ′ = 1, while max ℓ is 2, 3 and 4 for n_0 = 1, 2, 3.

### 7.2 Atom-preserving, one generic label map: ℓ ≤ n² + 2n

**Proposition.** Let Σ be atom-preserving, and suppose all generators have the same generic label map G. This holds, for instance, when Σ is a single orbit. Let Γ be the digraph on T_1 with edges s → G(s) and s → spec_{f,i}(s). Then:
- ℓ = min{ j ≥ 1 : t ≠ t′, G^j(t) = t, G^j(t′) = t′, and Γ has a walk of length j from t to t′ };
- ℓ ≤ n² + 2n.

*Proof.*
- **The formula.** The runs u_i = G^i(t) and v_i = G^i(t′) do not depend on the word. The s-runs of words are exactly the walks in Γ: a G-edge is a generator whose parameters avoid b, and a spec_{f,i}-edge is f with p_i = b. Lemma 2.2 then gives the formula.
- **Setup.** Take a trap of length j. Let p and q be the G-periods of t and t′; both divide j. Put g = gcd(p, q), L = lcm(p, q), p = g p′ and q = g q′.
- **A short core walk.** In Γ × ℤ_g there is a path from (t, 0) to (t′, 0), namely the s-walk, because g | j. Let λ be the length of a shortest such path. Then 1 ≤ λ ≤ ng − 1, and λ = gμ for some μ.
- **Padding.** Prepending a loops around the G-cycle of t (p steps each), and appending c loops around that of t′ (q steps each), gives walks of length λ + ap + cq from t to t′.
  - Since gcd(p′, q′) = 1, there are 0 ≤ a < q′ and 0 ≤ c < p′ with a p′ + c q′ ≡ −μ (mod p′q′).
  - Then L divides λ + ap + cq, so this is a trap of length < ng + 2L.
- **Bounding.**
  - If t and t′ lie on the same G-cycle, then g = L = p ≤ n, so ng + 2L ≤ n² + 2n.
  - Otherwise p + q ≤ n. Then g ≤ n/2 gives ng ≤ n²/2, and 2L ≤ 2pq ≤ n²/2.

∎

### 7.3 Atom-preserving, permutation generic maps: ℓ ≤ max(n, n²/4)

**Proposition.** Let Σ be atom-preserving with every generic label map a permutation. If ⟨Σ⟩ is orbit-infinite, then ℓ ≤ max(n, ⌊n²/4⌋).

*Proof.*
- Some generator orbit f has spec_{f,i}(r) ≠ G_f(r) for some i and r. Otherwise s = u for every word, and there are no traps.
- Let p and q be the lengths of the G_f-cycles through r and through spec_{f,i}(r), and let m = lcm(p, q).
- Let w = f_P f_{P′}^{m−1}, where p_i = b and b ∉ P′. Put t = r and t′ = G_f^{m−1}(spec_{f,i}(r)). Then:
  - G_w = G_f^m fixes both t and t′;
  - S^b_w(t) = t′;
  - t′ ≠ t, because t = G_f^{m−1}(G_f(r)) and G_f^{m−1} is injective.
- So w is a trap by Lemma 2.2. Finally, m ≤ n if the two cycles coincide, and m ≤ pq ≤ n²/4 otherwise. ∎

### 7.4 Sharpness: the one-orbit family P(p, q)

**Definition.**
- Labels: T_1 = C_p ⊔ C_q, so n = p + q, with gcd(p, q) = 1.
- Generators: a single orbit β_b, with G = +1 on both cycles (a permutation), and S = G except S(0_p) = 0_q.

**Claim.** ℓ = ℓ′ = pq (PROVED).
- **No leaks:** the system is atom-preserving, so ℓ′ = ℓ.
- **Lower bound.**
  - If t ∈ C_q, then s = u, since S = G on C_q.
  - If t ∈ C_p, then while s ∈ C_p it equals u, and it leaves only into C_q, where it stays. So t′ ∈ C_q.
  - Then p | j and q | j, so j ≥ pq.
- **Upper bound:** β_b β_c^{pq−1} is a trap, with t = 0_p and t′ = (q−1)_q.

So P(p, q) lies in both classes 7.2 and 7.3, and has ℓ ≈ n²/4. COMPUTER-CHECKED:
- `classes.py P`: ℓ = pq for all coprime p ≤ 8, q ≤ 11;
- `classes.py bounds`: both bounds hold on 4,000 random systems each.

**What this says about cubic growth.** Among atom-preserving systems, a family with ℓ ≫ n² needs at least two generator orbits with different generic label maps, at least one of them non-injective. N3 is a minimal design of this kind: α is the clock, and the generic β is the phase check. Whether a non-injective generic map is also needed for systems that are not atom-preserving is OPEN.

## 8. ℓ′ in dimension 1

- **One top orbit:** ℓ′ = 1 (§7.1, PROVED).
- **Several top orbits:** ℓ′ = ℓ for every atom-preserving system (Lemma 2.2). So ℓ′(N3(p, q)) = pq², and the maximal ℓ′ is Θ(n³), by §5 and ℓ′ ≤ ℓ ≤ 5n³ (PROVED).
- **Small systems** (§10.2, COMPUTER-CHECKED): max ℓ′ < max ℓ for small n; for example 8 against 10 when n_1 = 3, n_0 = 0, shape [0, 1]. In that run the extremal systems for ℓ′ are atom-preserving, and those for ℓ have leaks.
- **Consistency with the leak-to-trap lemma (Q1)** (COMPUTER-CHECKED): among all systems enumerated exhaustively in §10.2, none has a leak but no trap.

## 9. The brief's observations, and dead ends

**Observation 1 (shortest-path reformulation).** In d = 1 it is correct, and `d1.py` implements it with its own state encoding (§6).
- The R-orbit graph has at most 3 tracked atoms.
- In case Z1 one may name a (the witness atom) instead of b.

**Observation 2 (generic components are permutation-like).**
- The atoms of y and z are carried rigidly.
- In d = 1 their *labels*, however, follow G_w, a run in a transformation monoid that need not consist of permutations.
- The non-injective parts of G_w (kills) are exactly what makes N3 cubic. When all generic maps are permutations, the length drops to n²/4 in the atom-preserving case (§7.3).
- So in d = 1 the cubic length does not come from the x-component alone, but from the coupling of all three components through kills.
- HEURISTIC remark for gap (D): in dimension d, the same mechanism multiplies two clock periods by a counter length. With clocks of Landau-type period this is still e^{O(√(d log d))}, so it does not by itself suggest super-Landau growth.

**Dead ends (constructions that failed, and why).**
- **A sink as kill target for the deviated x-run.** If the generic β sends off-phase labels to a label ι that every generator fixes, then t′ = ι gives a cheap trap: the x-run deviates, a generic β_c kills it into ι, and only the y-cycle constrains the length, giving about p · (counter length) ≈ n².
  - The same happens whenever the kill target of a *deviated* x lies in a region that can be generically fixed, such as another cycle C_r or a cycle in T_0: the trap then ends there, at cost about lcm(p, r).
  - The fix is to kill the deviated x onto the y-run's position: G(k_q) = 1_p = G(0_p).
- **Kill targets that re-enter the y-cycle**, for example G(k_p) = 1_p for k ≠ 0. They destroy the phase constraint on u: every β resets u, so u needs no synchronisation.
- **A separate counter D = {d_1, …, d_m}** (family N3D in `d1.py`: S moves 0_p → d_1 → ⋯ → d_m → 1_q, and G sends D to 1_p).
  - Its ℓ = (m+1)pq is correct (computer-checked for 6 cases), but it gives only n³/27.
  - Reusing the off-phase labels of C_q as the counter, as N3 does, gives 4n³/27.
- **Letting x also count in the off-phase labels of C_p.** This is impossible: those labels must be killed for u, and the kill target would then be reachable by x (first dead end).
- **A single generator orbit, or a single generic map.** Provably at most n² + 2n (§7.2): the free timing of special steps lets the Chinese remainder theorem shortcut any counter.
- **Local search does not improve N3 or C.** Hill climbing in the pair model, started from N3(2,3), N3(2,5), N3(3,4), C(5) and C(7) (1,500 single-entry mutations each, 2 seeds), never increased ℓ.
- **Upper-bound attempt: synchronise u with v, or s with u.** This fails because u and v are generic runs of *different* labels on cycles of coprime lengths. Their joint state is a clock with pq states, and N3 forces s to use q of its states, once per clock period.

## 10. Exact data (COMPUTER-CHECKED)

All runs are in `scripts/3/` (commands in §11), done on 2026-12-15.

### 10.1 Validation of the solvers

| check | method | range | result |
| --- | --- | --- | --- |
| `d1.py` against the definitions | `brute.py`: every word up to renaming of atoms, of length ≤ 4 (≤ 3 if a generator has 2 parameters or there are 3 orbits); all witnesses (x, A) with A ⊆ used atoms; generic fixing tested literally by Fixing Lemma (a)(iv) with fresh atoms; compared with `d1.ell` / `d1.ell_leak` truncated at the same length | 9,300 random systems (seeds 1–7), n_1 ≤ 3, n_0 ≤ 2, shapes [1], [0,1], [2], [1,1], [0,2], [1,2] | 0 mismatches |
| `d1.py` on known examples | `brute.py` | C(1), C(2), N3(1,2) | ℓ = 1, 4, 4 as predicted |
| `pairs.py` against `d1.py` | `pairs.py check 400` | 400 random atom-preserving systems, n ≤ 5 | 0 mismatches |
| N3 and C against an independent solver | `crossN3.py 14` runs agent 4's `trapsolver.py` (configurations and R-orbits of runs, its own literal check of the returned word) on N3 re-encoded from the table of §5.1 | all 46 coprime (p, q) with p ≥ 1, q ≥ 2, n ≤ 14 (p = 1: example C, L ≤ 13) | ℓ = ℓ′ = pq² in every case |
| N3 with my solvers | `d1.py N3`, and `pairs.py` (inline call) | (p, q) ∈ {(1,2), (2,3), (3,2), (2,5), (3,4), (4,3), (3,5), (5,3), (2,7), (4,5), (5,4), (3,7)}; pairs.py also (5,7), (4,9), (5,8) | ℓ = pq², no leaks |
| N3D | `d1.py N3D` | (p, q, m) ∈ {(2,3,1), (2,3,2), (3,2,2), (3,4,2), (2,5,3), (3,5,3)} | ℓ = (m+1)pq, no leaks |

### 10.2 Exhaustive searches: maximum ℓ and ℓ′ over all orbit-infinite systems of a given shape

Shape = the list of parameter numbers of the generator orbits; for example [0, 1] means one equivariant orbit and one 1-parameter orbit.

**General d = 1 systems** (`gsearch.py exhaust n1 n0 shape`, all tables enumerated).

| n | n_1, n_0 | shape | systems | orbit-infinite | max ℓ | max ℓ′ | leak but no trap |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | 2, 0 | [0, 1] | 256 | 64 | 4 | 4 | 0 |
| 2 | 2, 0 | [2] | 9,216 | 2,886 | 3 | 2 | 0 |
| 2 | 2, 0 | [1, 1] | 4,096 | 1,836 | 4 | 4 | 0 |
| 2 | 2, 0 | [0, 2] | 36,864 | 15,048 | 4 | 4 | 0 |
| 2 | 1, 1 | [0, 1] | 24 | 4 | 2 | 1 | 0 |
| 2 | 1, 1 | [0, 0, 1] | 48 | 8 | 2 | 1 | 0 |
| 3 | 3, 0 | [0, 1] | 157,464 | 70,338 | **10** | 8 | 0 |
| 3 | 3, 0 | [1] | 5,832 | 1,884 | 5 | 4 | 0 |
| 3 | 2, 1 | [0, 1] | 6,075 | 1,938 | 6 | 4 | 0 |
| 3 | 2, 1 | [1] | 675 | 180 | 3 | 2 | 0 |
| 3 | 2, 1 | [2] | 153,125 | 42,120 | 4 | 2 | 0 |
| 3 | 1, 2 | [0, 1] | 1,296 | 216 | 3 | 1 | 0 |
| 3 | 1, 2 | [1] | 108 | 18 | 3 | 1 | 0 |
| 4 | 2, 2 | [0, 1] | 589,824 | 174,336 | 8 | 4 | 0 |
| 4 | 1, 3 | [0, 1] | 138,240 | 20,736 | 4 | 1 | 0 |

In total 1,103,143 systems, none with a leak but no trap.

Extremal systems, as printed by the script (codes as in §1):
- **n = 2, shape [0, 1], ℓ = 4 = n².** α swaps the two labels. β_p: gen = [(c, 1), (p, 0)], spec = [(p, 0), (p, 0)]. Shortest trap β_c α β_b α of case Z3, from (c, 0) with z_0 = (b, 1). Here the x-run jumps onto a parameter.
- **n = 3, shape [0, 1], ℓ = 10.** α swaps labels 1 and 2. β_p: gen = [(c, 1), (p, 2), (c, 1)], spec = [(p, 2), (p, 0), (p, 0)]. Shortest trap α β_a α β_a α β_c α β_c α β_a, of case Z1, from (a, 1) to (c, 1): same label, new atom. It has a leak of length 6.
- **n = 3, shape [0, 1], ℓ′ = 8.** For example α swaps 1 and 2, β is atom-preserving with G = [1, 1, 0] and S = [1, 2, 2], and the trap is α β_c α β_b α β_b α β_c. There are no leaks.

**Atom-preserving systems** (pair model; `exhaust_par.py n shape`, the first map up to relabelling).

| n | shape | generic maps | systems | max ℓ |
| --- | --- | --- | --- | --- |
| 2 | [0, 1] | all | 48 | 2 |
| 3 | [0, 1] | all | 5,103 | 8 |
| 3 | [1] | all | 189 | 4 |
| 3 | [1, 1] | all | 137,781 | 8 |
| 4 | [0, 1] | all | 1,245,184 | **13** |
| 4 | [1] | all | 4,864 | 6 |
| 5 | [1] | all | 146,875 | 8 |
| 3 | [0, 1] | permutations | 486 | 3 |
| 4 | [0, 1] | permutations | 30,720 | 4 |
| 5 | [0, 1] | permutations | 2,625,000 | 6 |

Here ℓ′ = ℓ (Lemma 2.2). The n = 4 extremum is:
- α = (0 1)(2 3);
- β with G = [0, 3, 1, 0] and S = [0, 3, 1, 1], differing only at label 3;
- trap β α β β_b α β α β β α β α β from t = 0 to t′ = 1, with a single special letter.

Its length comes from the dynamics of the generic runs on triples, not from a counter. The one-orbit maxima 4, 6, 8 (n = 3, 4, 5) respect §7.2's bound n² + 2n. The permutation maxima 3, 4, 6 equal max(n, max lcm) of §7.3 (6 = P(2, 3)).

**Hill climbing** (lower bounds only, not exact maxima; `pairs.py climb`, `gsearch.py climb`, 3 seeds).

| model | n | shape | best ℓ found | compare |
| --- | --- | --- | --- | --- |
| pair | 5 | [0, 1] | 20 | C: 16 |
| pair | 6 | [0, 1] | 24 | C: 25, N3(2,3): 18 |
| pair | 7 | [0, 1] | 32 | C: 36 |
| general | 4 (n_1 = 4) | [0, 1] | 18 | pair exhaustive: 13 |
| general | 4 (n_1 = 3, n_0 = 1) | [0, 1] | 12 | |

**Summary of the exact small values.** Over the classes enumerated:
- max ℓ is 4 at n = 2 and 10 at n = 3;
- at n = 4 it is 13 over the classes enumerated (atom-preserving with n_1 = 4; 8 for n_1 = n_0 = 2; 4 for n_1 = 1), with hill climbing reaching 18 for general systems with n_1 = 4;
- for atom-preserving systems it is 2, 8, 13 at n = 2, 3, 4.

These exceed the constructions (C: 1, 4, 9; N3 needs n ≥ 6). So the true constant in M(n, 1) ~ c n³ is probably larger than 4/27 (HEURISTIC). The general (non-atom-preserving) systems are longer at small n, and they use witness cases Z3 and Z1 with a change of atom.

## 11. Scripts

Folder `scripts/3/`. Run everything from that folder with plain `python3` (standard library only).

| script | what it does |
| --- | --- |
| `d1.py` | General d = 1 systems; exact BFS solver for ℓ (cases Z1, Z2, Z3) and for the shortest leak. `concretise` turns an abstract shortest path into a concrete word. Examples `example_C(L)`, `example_N3(p, q)`, `example_N3D(p, q, m)`. Run `python3 d1.py C 6`, `python3 d1.py N3`, `python3 d1.py N3D`. |
| `brute.py` | Literal check of the definitions over all words (up to renaming) of length ≤ 3–4. `python3 brute.py 1500 SEED` compares with `d1.py` on random systems. |
| `crossN3.py` | Independent cross-check of N3 and C with agent 4's `../4/trapsolver.py` (bytecode writing off, so nothing is written to `../4`). Run `python3 crossN3.py 14` (about 50 s). |
| `pairs.py` | Atom-preserving ("pair") model: fast solver; `check` (cross-check with `d1.py`); `exhaust n shape`; `climb n shape iters seed`; `seeded N3:p,q|C:L iters seed`. |
| `exhaust_par.py` | Parallel exhaustive search in the pair model; the optional `perm` restricts generic maps to permutations. Example: `python3 exhaust_par.py 4 0,1 10` (about 1 minute on 10 cores). |
| `gsearch.py` | Exhaustive search (`exhaust n1 n0 shape procs`) and hill climbing (`climb n1 n0 shape iters seed`) over general d = 1 systems, with `d1.py`; also counts leak-but-no-trap systems. |
| `classes.py` | §7 and §5.4: family P(p, q) (`P`), random tests of the quadratic bounds (`bounds`), padding lemma (`pad`). |
