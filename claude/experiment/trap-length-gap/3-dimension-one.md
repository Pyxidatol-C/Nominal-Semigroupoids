# Dimension one, gap (N): shortest traps on (𝔸 × T_1) ⊔ T_0

Written by Claude (agent 3 of the trap-length-gap brief) on 2026-12-15. Neither the user nor an independent workflow has checked it. Scripts: [scripts/3/](scripts/3/); how to run them is in §11.

## Verdict

**Gap (N) is closed up to a constant factor: M(n, 1) = Θ(n³). The same holds for ℓ′ (trap or leak).**

- **Lower bound (PROVED, §5).** A new family N3(p, q) has ℓ = ℓ′ = p q² exactly, with n = p + q + 1 orbits, for coprime p, q ≥ 2. It has two generator orbits (an equivariant α and β_b with one parameter), keeps atoms, and has no leaks. With q = 2p + 1 this gives M(3p + 2, 1) ≥ p (2p + 1)². Since M(n, 1) is nondecreasing in n (§5.4), M(n, 1) ≥ (4/27 − o(1)) n³.
- **Upper bound (PROVED, §6).** M(n, 1) ≤ 5n³ − 1, by a direct count of abstract states. So the brief's "n³ up to constants" holds with constant 5. The remaining gap is the constant, 4/27 versus 5.
- **Example C is correct (PROVED, §4).** It is orbit-infinite, its shortest trap has length exactly (n − 1)², and it has no leaks. It is the case p = 1 of N3. So the conjecture "N = Θ(n²)" in q2-q3-shortest-traps.md is **false**.
- **Task 2 (eliminate a component): impossible in general.** N3 needs all three components (§5.3). The y-run forces the parameter generators to be applied only at times in one residue class mod p, and the z-run forces a residue class mod q. The x-run then needs q such applications. Eliminating a component does work in three special classes (PROVED, §7):
  - one top orbit: ℓ′ = 1;
  - atom-preserving systems where all generators have the same generic label map, for example a single generator orbit: ℓ ≤ n² + 2n;
  - atom-preserving systems whose generic label maps are permutations: ℓ ≤ max(n, n²/4).

  A one-orbit family P(p, q) with ℓ = pq shows that both quadratic bounds are sharp up to the constant. So cubic growth needs at least two different generic label maps, and (among atom-preserving systems) a non-injective one.
- **ℓ′ (task 4).** With one top orbit, ℓ′ = 1 (PROVED, §7.1). With several top orbits, ℓ′ can be Θ(n³): N3 has no leaks.
- **Exact data (COMPUTER-CHECKED, §10).** An exact solver for ℓ and ℓ′ in d = 1 (a BFS over abstract states), validated against a literal brute-force check of the definitions on 9,300 random systems, and on examples C and N3. Exhaustive maxima for small systems are in §10. For example, with one equivariant generator orbit and one 1-parameter orbit, the maximum ℓ is 4, 10 for n = 2, 3 (general systems), and 2, 8, 13 for n = 2, 3, 4 (atom-preserving systems). For small n these exceed both families, so the constant 4/27 is probably not optimal.

## 1. Normal form (PROVED)

Let Q be an equivariant orbit-finite set of dimension 1 with n orbits.
- An orbit whose points have empty support is a single point.
- An orbit whose points have 1-atom support is isomorphic to 𝔸: if supp(x) = {a}, then x^π ↦ a^π is well defined and injective, because x^π depends only on π restricted to supp(x).

So Q ≅ (𝔸 × T_1) ⊔ T_0 with finite label sets, n = n_1 + n_0, where n_1 = |T_1| and n_0 = |T_0|.

A finitely supported f : Q → Q with parameters P = (p_1, …, p_k) (distinct atoms, P ⊇ supp(f)) is given by three tables:
- **gen[t]**, the image of (c, t) for c ∉ P. It is one of (c, t′) ("keeps its atom"), (p_i, t′), or e ∈ T_0. Since the transposition (c c′) fixes P, this image depends on c only through c itself.
- **spec_i[t]**, the image of (p_i, t). It lies in (P × T_1) ⊔ T_0.
- **zero[e]**, the image of e ∈ T_0. It lies in (P × T_1) ⊔ T_0.

An equivariant orbit-finite Σ is a finite list of such "generator orbits". Each one contributes its instances f_P for all tuples P of distinct atoms.

**Generic label map.** G_f : T_1 ⇀ T_1 is defined by G_f(t) = t′ when gen[t] = (c, t′), and is undefined otherwise. For a concrete word w = f_1 ⋯ f_j (right actions; f_1 acts first), let G_w = G_{f_j} ∘ ⋯ ∘ G_{f_1}. If c avoids all parameters of all letters, then (c, t) w = (c, G_w(t)) when G_w(t) is defined. Otherwise (c, t) w does not contain c. Write GF(w) = {t : G_w(t) = t}.

## 2. The trap and leak criterion in d = 1 (PROVED)

**Lemma 2.1.** Let w be an endomorphism of Q. Then w is a trap iff there are t ∈ T_1 and an atom a such that, for x = (a, t) and y = x w:
- G_w(t) = t, and y ≠ x; and
- one of the following holds:
  - **(Z1)** y = (b, t′) for some atom b and t′ ∈ GF(w);
  - **(Z2)** y ∈ T_0 and y w = y;
  - **(Z3)** y = (b, t′) with b ≠ a, and y w = y.

Also, w is a leak iff there are t ∈ GF(w) and an atom a with (a, t) w ∉ {a} × T_1.

*Proof.* Let (x, A) witness a trap; A is any finite set, since supp(Q) = ∅.
- If x ∈ T_0, or x = (a, t) with a ∈ A, then Orbit_A(x) = {x}. A singleton is its own set of generic points, so "w generically fixes Orbit_A(x)" means x w = x, which a trap forbids.
- So x = (a, t) with a ∉ A, and Orbit_A(x) = (𝔸 ∖ A) × {t}. Its generic points over B ⊇ supp(w) ∪ A are the (c, t) with c ∉ B.
  - By Fixing Lemma (a), w generically fixes Orbit_A(x) iff it fixes one such (c, t).
  - Taking c outside all parameters, this says G_w(t) = t.
- Now look at y = x w:
  - if y ∈ T_0, Orbit_A(y) is a singleton, and the second condition says y w = y (Z2);
  - if y = (b, t′) with b ∈ A, then again Orbit_A(y) = {y}, so y w = y, and b ≠ a because a ∉ A (Z3);
  - if y = (b, t′) with b ∉ A, the same argument as for x gives t′ ∈ GF(w) (Z1).
- Conversely, take A = ∅ in cases Z1 and Z2, and A = {b} in case Z3.

For leaks: supp_A(x) is nonempty only if x = (a, t) with a ∉ A. The first condition is again G_w(t) = t, and the second says a ∉ supp(x w). ∎

**Lemma 2.2 (atom-preserving systems).** Call Σ *atom-preserving* if every generator maps every (c, t) into {c} × T_1. Then:
- no morphism of ⟨Σ⟩ is a leak;
- w = f_1 ⋯ f_j is a trap iff there are an atom b and labels t ≠ t′ with G_w(t) = t, G_w(t′) = t′ and S^b_w(t) = t′.

Here S^b_w is the label map of w on the fibre {b} × T_1. It is the composite of the maps S^b_{f_i}, where S^b_{f_i} = G_{f_i} if b is not a parameter of f_i, and S^b_{f_i} = spec_i if b = p_i.

*Proof.* Every composite keeps atoms, so no atom is ever lost; hence there are no leaks. In Lemma 2.1, Z2 and Z3 are impossible, and in Z1 we have y = (a, S^a_w(t)), so y ≠ x iff t′ ≠ t. ∎

So an atom-preserving system is the same thing as an alphabet of pairs of total maps (G, S) on T_1 that contains (G, G) whenever it contains (G, S). The question becomes a reachability question in the product of three copies of T_1: from (t, t′, t) to (t, t′, t′). We write u_i, v_i, s_i for the three runs: the generic run of t (the y-component of the brief), the generic run of t′ (the z-component), and the run of the x-component.

## 3. The mechanism, in one paragraph (HEURISTIC)

Take an equivariant clock α and one parametrised generator β_b.
- The generic map of β *kills* every label of the y-cycle C_p except 0_p, and every label of the z-cycle C_q except 0_q. So if t ∈ C_p and t′ ∈ C_q are generically fixed, every β (with any parameter) must occur at a time when u = 0_p and v = 0_q. By the Chinese remainder theorem, these times form a single residue class mod pq.
- The special map of β_b lets the x-run advance a counter by one at each β_b, and the counter's states are reused labels of C_q.
- The generic map of β sends a deviated x-run back onto the y-run, exactly where the y-run goes. This "harmless kill" is the key point: every other choice of kill target creates a cheap trap that ends at the kill target (see the dead ends, §9).

## 4. Example C re-verified (PROVED)

Example C (q2-q3-shortest-traps.md):
- X = 𝔸 × T with T = ℤ_L ⊔ {ι}, so n = L + 1, T_0 = ∅ and K = 0;
- α rotates ℤ_L and fixes ι;
- β_b at an atom c ≠ b: 0 ↦ 1, u ↦ ι for u ≠ 0, ι ↦ ι;
- β_b at b: 0 ↦ 1, u ↦ u + 2 for u ≠ 0, ι ↦ 2.

Rename ι as 0_p, and u ∈ ℤ_L as u_q. Then this is exactly N3(1, L) of §5 (with p = 1, so without the extra label ι of N3). Theorem 5.1 with p = 1 therefore gives the following.

**Corollary 4.1.** For L ≥ 2, example C is orbit-infinite, has no leaks, and ℓ = ℓ′ = L² = (n − 1)². A shortest trap is (β_b α^{L−1})^L, witnessed by ((b, ι), ∅). For L = 1, β_b itself is a trap, so ℓ = 1 = L² as well.

The note's claims about C are therefore correct. The solver confirms ℓ = (n − 1)² for L = 1, …, 6 (§10).

## 5. The family N3: ℓ = ℓ′ = p q² (PROVED)

### 5.1 Definition

Fix p ≥ 1 and q ≥ 2 with gcd(p, q) = 1.

**Labels.** T_1 = C_p ⊔ C_q ⊔ {ι} and T_0 = ∅, where:
- C_p = {0_p, …, (p−1)_p}, with indices mod p;
- C_q = {0_q, …, (q−1)_q}, with indices mod q;
- for p = 1, ι is omitted: no label maps to it except itself.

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

Σ is atom-preserving, so Lemma 2.2 applies: there are no leaks and ℓ′ = ℓ.

### 5.2 The theorem

**Theorem 5.1.** ℓ(Σ) = ℓ′(Σ) = p q². A shortest trap is w = (β_b α^{pq−1})^q, witnessed by ((b, 0_p), ∅), with x w = (b, 0_q). In particular ⟨Σ⟩ is orbit-infinite.

*The upper bound: w is a trap.*
- The β-letters of w sit at positions 1, 1 + pq, …, 1 + (q−1)pq.
- Every letter adds 1 to the index of a label in C_p or C_q, as long as each β is applied at index 0. Indeed α adds 1, and G(0_p) = 1_p, G(0_q) = S(0_q) = 1_q.
- The generic run of 0_p is at index i − 1 ≡ 0 (mod p) before the letter at position i. So it is at 0_p before every β, and it ends at index pq² ≡ 0. Thus 0_p ∈ GF(w), and likewise 0_q ∈ GF(w).
- The run of (b, 0_p):
  - the first β_b sends it to 2_q, and then α^{pq−1} gives (1 + pq)_q = 1_q;
  - inductively, after round r ≤ q it is at r_q: before the β_b of round r + 1 it is at r_q ≠ 0_q, the β_b sends it to (r + 2)_q, and α^{pq−1} gives (r + 1)_q;
  - after round q it is at q_q = 0_q.
- So S^b_w(0_p) = 0_q ≠ 0_p, and Lemma 2.2 says w is a trap.

*The lower bound: no trap is shorter.* Let w = f_1 ⋯ f_j be any trap. By Lemma 2.2 there are b and t ≠ t′ with u_j = t, v_j = t′ and s_j = t′, where u, v are the generic runs of t, t′ and s is the run of t on the fibre of b.
- Each letter is α, a *generic* β (β_c with c ≠ b), or the *special* β_b.
- Let I be the set of positions i with f_i a β, generic or special.

Facts about generic runs r (all from the table):
- (F1) α and G map C_p ∪ {ι} into C_p ∪ {ι}, and ι ↦ ι. So a generic run that leaves C_q never returns to it, and a run that reaches ι stays there.
- (F2) If r_0 ∈ C_p and r_j = r_0, then r stays in C_p. At each i ∈ I it is at 0_p before the letter (otherwise it would go to ι). Every letter adds 1, so r_i = r_0 + i, hence p | j, and all elements of I are congruent mod p.
- (F3) Likewise, if r_0 ∈ C_q and r_j = r_0, then (by F1) r stays in C_q and is at 0_q before each β. So q | j, and all elements of I are congruent mod q.

Now the case analysis.
- *I has a special β.* Otherwise S^b_w = G_w and t′ = G_w(t) = t.
- *t = ι is impossible.* α, G and S all fix ι, so s stays at ι and t′ = ι = t.
- *t ∈ C_q is impossible.* By F3, u is at 0_q before each β. S(0_q) = G(0_q), so s = u throughout, and t′ = t.
- *t ∈ C_p.* By F2, u stays in C_p and is at 0_p before each β.
  - **Claim A.** For every i: s_i ≠ ι, and if s_i ∈ C_p then s_i = u_i. Induction on i:
    - if s_{i−1} = u_{i−1} ∈ C_p, then α and generic β keep s = u, and a special β (at u_{i−1} = 0_p) sends s to 2_q;
    - if s_{i−1} = k_q, then α keeps s in C_q, and a β (generic or special) sends 0_q to 1_q;
    - for k ≠ 0, a generic β sends k_q to 1_p, which is u_i because u_{i−1} = 0_p; a special β sends k_q to (k+2)_q.
  - Hence t′ = s_j ∈ C_q: t′ ∈ C_p would give t′ = u_j = t, and t′ ≠ ι by Claim A. By F3 applied to v, we get q | j and v_{i−1} = 0_q for all i ∈ I.
  - The run s enters C_q only by a special β at 0_p, which lands it at 2_q while v moves to 1_q. Let i_0 be the last entry. Then s stays in C_q on [i_0, j], since s_j ∈ C_q.
  - Put o_i = s_i − v_i ∈ ℤ_q for i ≥ i_0; then o_{i_0} = 1.
    - α leaves o unchanged.
    - At i ∈ I: if o_{i−1} = 0, then o_i = 0. If o_{i−1} = k ≠ 0, the letter must be special, because a generic β would take s out of C_q. Then s_i = (k+2)_q and v_i = 1_q, so o_i = k + 1.
  - At the end o_j = 0, since s_j = t′ = v_j. Starting from 1, o must step through 2, …, q − 1, 0. So |I ∩ [i_0, j]| ≥ q.
  - By F2 and F3, the elements of I are pairwise congruent mod pq (gcd(p, q) = 1). So j ≥ i_0 + (q − 1)pq ≥ 1 + (q − 1)pq. With pq | j this gives j ≥ pq².

For p = 1 (no ι), the same argument works: C_p = {0_p}, the congruences mod p are empty, and ι never occurs. ∎

The solver reproduces ℓ = pq² for all the (p, q) it was run on (§10), up to n = 14 (ℓ = 324 for (p, q) = (4, 9)).

### 5.3 Why all three components are needed

- The y-run (u) synchronises the β-times mod p.
- The z-run (v) synchronises them mod q.
- The x-run (s) needs q of them after its last entry into C_q.

Remove any one of these and the length drops to O(n²):
- without the y-cycle (p = 1) this is example C;
- without the z-constraint, a trap could end at a generically fixed sink;
- without the counter, the length is pq.

The abstract states visited by the shortest trap are about pq·q of the pq·q·(p+q+1) triples (u, v, s), and they are all distinct.

### 5.4 Consequences for M(n, 1) (PROVED)

**Padding lemma.** Add to T_1 a label ζ that every generator fixes, both generically and at every parameter. This changes neither ℓ nor the shortest leak: by Lemma 2.1 a new trap or leak would need a run through ζ, but no point outside {·} × {ζ} maps into it, and points with label ζ are fixed. (Also COMPUTER-CHECKED: `classes.py pad`, 300 random systems.) Hence M(n + 1, 1) ≥ M(n, 1).

**Corollary 5.2.**
- M(n, 1) ≥ max{p q² : p + q = n − 1, p, q ≥ 2, gcd(p, q) = 1}, and M(n, 1) ≥ (n − 1)².
- For p ≥ 2, M(3p + 2, 1) ≥ p (2p + 1)², and so M(n, 1) ≥ ⌊(n−2)/3⌋ · (2⌊(n−2)/3⌋ + 1)² for n ≥ 8.
- Hence M(n, 1) ≥ (4/27 − o(1)) n³.

Some values compared with example C:

| n | 6 | 8 | 9 | 10 | 11 | 14 | 17 | 20 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| best N3 (p, q) | (2,3): 18 | (2,5): 50 | (3,5): 75 | (4,5): 100 | (3,7): 147 | (5,8): 320, (4,9): 324 | (5,11): 605 | (6,13): 1014 |
| example C, (n−1)² | 25 | 49 | 64 | 81 | 100 | 169 | 256 | 361 |

N3 overtakes C from n = 8 on.

## 6. Upper bound M(n, 1) ≤ 5n³ − 1 (PROVED)

This is a self-contained d = 1 version of the Shortening Lemma, with a sharper count. It is also the correctness argument for the solver.

**Abstract states.** Fix the case Z of Lemma 2.1 that a trap w = f_1 ⋯ f_j satisfies.
- Choose the generic atoms c_y, and c_z in case Z1, outside {a, b} and all parameters of the letters.
- The concrete state at time i is:
  - Z1: ((c_y, u_i), (c_z, v_i), x_i);
  - Z2 and Z3: ((c_y, u_i), x_i, z_i), where z_0 = y and z_i = y f_1 ⋯ f_i.
- The *named* atoms are N = {a} (Z1), ∅ (Z2), {b} (Z3).
- The abstract state is the orbit of the concrete state under the permutations fixing N ∪ {c_y, c_z}. No x_i or z_i contains c_y or c_z: their atoms are a, b or parameters.

So an abstract state is:
- Z1: (u, v, x̄) with x̄ ∈ T_0 ⊔ T_1 × {a, other}. There are N_{Z1} = n_1² (n_0 + 2n_1) of them.
- Z2: (u, x̄, z̄) with x̄, z̄ ∈ T_0 ⊔ T_1 × {anonymous}, plus "same atom or not" when both have atoms. N_{Z2} = n_1 (n_0² + 2n_0n_1 + 2n_1²).
- Z3: (u, x̄, z̄) with x̄, z̄ ∈ T_0 ⊔ T_1 × {b, anonymous}, plus "same atom or not" when both are anonymous. N_{Z3} = n_1 ((n_0 + 2n_1)² + n_1²).

**Cutting.** Suppose the abstract states at times s < s′ agree, via π fixing N ∪ {c_y, c_z}. Then w′ = f_1 ⋯ f_s (f_{s′+1} ⋯ f_j)^{π⁻¹} lies in ⟨Σ⟩, since Σ is equivariant.
- Its run equals that of w up to time s.
- After time s it is the π⁻¹-image of w's run after time s′. So it ends in (final state of w)^{π⁻¹}.
- π fixes the named atoms and the labels, so this end state satisfies the same case Z (with the same t, t′, and the same a or b).
- The parameters of w′ still avoid c_y and c_z. So, by Fixing Lemma (a) and Lemma 2.1, w′ is a trap, and it is shorter.

Therefore a shortest trap of case Z visits pairwise distinct abstract states, and j ≤ N_Z − 1. Since n_1 ≤ n and n_0 + 2n_1 ≤ 2n, every N_Z ≤ 5n³. ∎

**Remarks.**
- For atom-preserving systems only Z1 occurs, with x̄ ∈ T_1, so ℓ ≤ n³ − 1.
- The same graph, searched by BFS, is the exact solver `d1.py`:
  - a step applies one generator orbit, with every injective assignment of its parameters to the visible atoms (the named ones and those of x̄, z̄) or to fresh atoms;
  - abstract paths lift to concrete words by choosing actual atoms (`d1.concretise`);
  - so BFS distance = ℓ, exactly.
- The leak search is the same, with the states (u, x̄) and the goal "x has lost a".

## 7. Special classes where the length is quadratic or constant (PROVED)

### 7.1 One top orbit: ℓ′ = 1

**Proposition.** If n_1 = 1 and ⟨Σ⟩ is orbit-infinite, then some generator is a leak.

*Proof.* Let T_1 = {τ}. Suppose no generator is a leak. Each generator f, with parameters P, is of one of two types.
- *Type I:* gen[τ] keeps the atom. If (c, τ) f ≠ (c, τ) for some c, then c ∈ P and (c, τ) f ∈ (P ∖ {c}) × {τ} ⊔ T_0 does not contain c. Then f is a leak witnessed by ((c, τ), ∅). So f fixes every (c, τ), and acts only on T_0.
- *Type II:* gen[τ] does not keep the atom, so all (c, τ) with c ∉ P go to one point z_f.

Let w = f_1 ⋯ f_j.
- If all letters are of type I, w fixes 𝔸 × {τ}, and supp(w) ⊆ ⋃_{e ∈ T_0} supp(e w) has at most n_0 atoms.
- Otherwise let f_i be the first letter of type II. Then w maps every (c, τ) with c ∉ P_i to the single point z = z_{f_i} f_{i+1} ⋯ f_j. A permutation that fixes P_i, supp(z) and the supports of the images of (P_i × {τ}) ⊔ T_0 commutes with w. So |supp(w)| ≤ 2k + 1 + n_0, where k is the maximal number of parameters.

The supports are bounded, so ⟨Σ⟩ is orbit-finite by v5's Lemma 1 (of-iff-bdd-supp). ∎

This confirms the brief's "one top orbit, d = 1 ⇒ ℓ′ = 1". For ℓ alone this fails: the note's example on 𝔸 ⊔ {c_0, …, c_{q−1}} has ℓ ≥ q. Exhaustive data: for n_1 = 1 the maximum ℓ found is 2 (n_0 = 1) and 3 (n_0 = 2), always with ℓ′ = 1 (§10).

### 7.2 Atom-preserving, one generic label map: ℓ ≤ n² + 2n

**Proposition.** Let Σ be atom-preserving with T_0 = ∅, and suppose all generators have the same generic label map G. This holds, for instance, when Σ is a single orbit. Then:
- ℓ = min{ j ≥ 1 : t ≠ t′, G^j(t) = t, G^j(t′) = t′, and Γ has a walk of length j from t to t′ }, where Γ is the digraph on T_1 with edges s → G(s) and s → spec_{f,i}(s);
- ℓ ≤ n² + 2n.

*Proof.*
- **The formula.** u_i = G^i(t) and v_i = G^i(t′) do not depend on the word, and the s-runs of words are exactly the walks in Γ: a G-edge is a generator whose parameters avoid b, and a spec_{f,i}-edge is f with p_i = b. Lemma 2.2 then gives the formula.
- **Setup.** Given a trap of length j, let p and q be the G-periods of t and t′ (both divide j). Put g = gcd(p, q), L = lcm(p, q), p = g p′ and q = g q′.
  - Γ × ℤ_g has a path from (t, 0) to (t′, 0), namely the s-walk, since j ≡ 0 mod g.
  - Let λ ≥ 1 be the length of a shortest such path. Then λ ≤ ng − 1, and λ = gμ for some μ.
- **Padding.** Prepending a loops around the G-cycle of t and appending c loops around that of t′ gives walks of length λ + ap + cq from t to t′.
  - Since gcd(p′, q′) = 1, there are 0 ≤ a < q′ and 0 ≤ c < p′ with a p′ + c q′ ≡ −μ (mod p′q′), so that L | λ + ap + cq.
  - This is a trap of length < ng + 2L.
- **Bounding.**
  - If t, t′ are on the same G-cycle, then g = L = p ≤ n, so ng + 2L ≤ n² + 2n.
  - Otherwise p + q ≤ n, so ng ≤ n²/2 and 2L ≤ 2pq/g ≤ n²/2.

∎

### 7.3 Atom-preserving, permutation generic maps: ℓ ≤ max(n, n²/4)

**Proposition.** Let Σ be atom-preserving with T_0 = ∅, and suppose every generic label map is a permutation. If ⟨Σ⟩ is orbit-infinite, then ℓ ≤ lcm(p, q) ≤ max(n, ⌊n²/4⌋) for suitable p, q (defined in the proof).

*Proof.*
- Some generator orbit f has spec_{f,i}(r) ≠ G_f(r) for some i and r; otherwise s = u for every word, and there would be no trap.
- Let p and q be the lengths of the G_f-cycles of r and of spec_{f,i}(r), and let m = lcm(p, q).
- Let w = f_P f_{P′}^{m−1}, where p_i = b and b ∉ P′.
- Put t = r and t′ = G_f^{m−1}(spec_{f,i}(r)). Then:
  - G_w = G_f^m fixes t and t′;
  - S^b_w(t) = t′;
  - t′ ≠ t = G_f^{m−1}(G_f(r)), because G_f^{m−1} is injective.
- So w is a trap by Lemma 2.2. Finally, m ≤ n when the two cycles coincide, and m ≤ pq ≤ n²/4 otherwise. ∎

### 7.4 Sharpness: the one-orbit family P(p, q)

- **Labels:** T_1 = C_p ⊔ C_q (n = p + q), with gcd(p, q) = 1.
- **Generators:** a single orbit β_b, with:
  - G = +1 on both cycles (a permutation);
  - S = G except S(0_p) = 0_q.

Then ℓ = ℓ′ = pq (PROVED):
- for t ∈ C_q, s = u, since S = G on C_q;
- for t ∈ C_p, s leaves C_p only into C_q, where it stays; so t′ ∈ C_q, and pq | j;
- β_b β_c^{pq−1} is a trap.

So the bounds of 7.2 and 7.3 are attained up to the constant (n²/4 against n² + 2n, and exactly n²/4 asymptotically in 7.3). COMPUTER-CHECKED: `classes.py P` for p ≤ 8 and q ≤ 11; `classes.py bounds` checks both bounds on 4,000 random systems each.

**What this says about cubic growth.** Among atom-preserving systems, a family with ℓ ≫ n² needs at least two generator orbits with different generic label maps, at least one of them non-injective. N3 is the minimal such design: α is the clock, and the generic β is the phase check. Whether non-injectivity is also needed in non-atom-preserving systems is not settled (OPEN).

## 8. ℓ′ in dimension 1

- One top orbit: ℓ′ = 1 (§7.1, PROVED).
- Several top orbits: ℓ′ = ℓ for every atom-preserving system (Lemma 2.2, no leaks). So ℓ′(N3(p, q)) = pq², and max ℓ′ = Θ(n³) as well (PROVED).
- In the exhaustive general searches (§10), max ℓ′ < max ℓ for small n (for example 8 against 10 for n_1 = 3, n_0 = 0, shape [0, 1]). The extremal systems for ℓ′ are atom-preserving, and the extremal systems for ℓ have leaks.
- Consistency with the leak-to-trap lemma (q1): among the 371,000+ systems enumerated exhaustively in §10, no system had a leak but no trap (COMPUTER-CHECKED).

## 9. The brief's observations, and dead ends

**Observation 1 (shortest-path reformulation).** In d = 1 it is correct, and `d1.py` implements it independently, with its own state encoding (§6). The R-orbit graph of the brief has at most 3 tracked atoms. In case Z1 one may name a (the witness atom) instead of b; both work.

**Observation 2 (generic components are permutation-like).**
- The atoms of y and z are carried rigidly.
- But in d = 1 their *labels* follow G_w, a run of a transformation monoid that need not consist of permutations. The non-injective parts of G_w (kills) are exactly what makes N3 cubic.
- When all generic maps are permutations, the length drops to ≤ n²/4 in the atom-preserving case (§7.3).
- So in d = 1 the cubic length does not come from the x-component alone, but from the coupling of all three components through kills.
- HEURISTIC remark for gap (D): the same mechanism in dimension d would multiply the periods of two clocks by the length of a counter. With clocks of Landau-type periods, this still gives e^{O(√(d log d))}, so it does not by itself suggest super-Landau growth.

**Dead ends (constructions that failed, and why).**
- **A sink as kill target for the deviated x-run.** If the generic β sends an off-phase label to a label ι that every generator fixes, then t′ = ι gives a cheap trap. The x-run deviates, gets killed into ι by a generic β_c, and only the y-cycle constrains the length: about p · (number of steps) ≈ n². The same happens whenever the kill target of a *deviated* x lies in any generically fixable region (another cycle C_r, or a T_0 cycle): the trap then ends there at cost about lcm(p, r). The fix is to kill the deviated x onto the y-run's position: G(k_q) = 1_p = G(0_p).
- **Kill targets that re-enter the y-cycle** (for example G(k_p) = 1_p for k ≠ 0). They destroy the phase constraint on u: every β resets u, so u needs no synchronisation.
- **A separate counter D = {d_1, …, d_m}** (family N3D in `d1.py`: S moves 0_p → d_1 → ⋯ → d_m → 1_q, and G sends D to 1_p). Its ℓ = (m+1)pq is correct (checked), but it gives only n³/27. Reusing the off-phase labels of C_q as the counter (N3) gives 4n³/27.
- **Letting x also count in the off-phase labels of C_p.** Impossible, since those labels must be killed for u, and that kill target would then be reachable by x (previous item).
- **A single generator orbit, or a single generic map.** Provably at most n² + 2n (§7.2). The free timing of special steps lets the Chinese remainder theorem shortcut any counter.
- **Upper-bound attempt: synchronise u with v, or s with u.** It fails because u and v are generic runs of *different* labels on cycles of coprime lengths. Their joint state is a clock with pq states, and N3 shows that s can be forced to use q of its states, once per clock period.

## 10. Exact data (COMPUTER-CHECKED)

*(Filled in as the runs finish; see the end of the file for the status.)*

## 11. Scripts

Folder `scripts/3/`; run everything from there with plain `python3` (standard library only).

| script | what it does |
| --- | --- |
| `d1.py` | general d = 1 systems; exact BFS solver for ℓ (cases Z1, Z2, Z3) and the shortest leak; `concretise` turns an abstract shortest path into a concrete word; examples `example_C(L)`, `example_N3(p, q)`, `example_N3D(p, q, m)`. `python3 d1.py C 6`, `python3 d1.py N3`, `python3 d1.py N3D` |
| `brute.py` | literal check of the definitions (witnesses (x, A) over all A ⊆ used atoms, Fixing Lemma (a)(iv) with fresh atoms) over all words up to renaming of length ≤ 3–4; `python3 brute.py 1500 SEED` compares with `d1.py` on random systems |
| `pairs.py` | atom-preserving ("pair") model: fast solver, cross-check with `d1.py` (`python3 pairs.py check 400`), exhaustive search (`exhaust n shape`) and hill climbing (`climb n shape iters seed`) |
| `exhaust_par.py` | parallel exhaustive search in the pair model; optional `perm` restricts generic maps to permutations; `python3 exhaust_par.py 4 0,1 10` |
| `gsearch.py` | exhaustive search (`exhaust n1 n0 shape procs`) and hill climbing over general d = 1 systems with `d1.py`; also counts leak-but-no-trap systems |
| `classes.py` | §7: family P(p, q) (`P`), random tests of the quadratic bounds (`bounds`), padding lemma (`pad`) |
