# Q2 and Q3. How long must a shortest trap be?

> **Q2.** Can we compute a function l : orbit-finite sets → ℕ such that, given any orbit-infinite submonoid ⟨Σ⟩ ⊆ (Q → Q), a trap (or leak) can be found in Σ^{≤ l(Q)}?
>
> **Q3.** Are there orbit-infinite submonoids of (Q_i → Q_i) where traps or leaks only emerge after very long compositions, as μ(Q_i) → ∞?

**Status.** Claude wrote this on 2026-12-08. It is not in MT26.tex, and the user has not checked it. Workflow wf_d4582eca-166 checked the Shortening Lemma (two refuters), the counting (one) and the lower-bound examples L1, the cycle and L3 (one each). It found no errors, only tightenings, which are built in. Items marked *explorer* were not checked independently. The last section adds data from the exact search of the v2 review.

**Update 2026-12-15: the gaps are closed** up to constants; see [trap-length-gap/SUMMARY.md](trap-length-gap/SUMMARY.md). The answers and the gap table below are updated.
- Example C is now proved.
- The conjecture Θ(n²) for d = 1 is false.
- The 26 undecided systems are orbit-finite.

The rest of this note is unchanged from 2026-12-08.

Notation: this note uses v5's notation from before round 16, so S, T are finite sets of atoms (v5 now writes A, B), and Gen_T is #_T.

## Answers

**Q2: yes.**
- For a monoid on an equivariant Q, take l(Q) = n³ (3d+1)^{5d}, where d = dim Q and n is the number of orbits of Q.
- This bound already holds for traps alone, because of the leak-to-trap lemma ([q1-leaks-redundant.md](q1-leaks-redundant.md)).
- It depends only on Q, not on Σ (neither on the supports of the generators nor on how many orbits they form).
- Whether one given morphism is a trap is decidable:
  - by the margin remark at Lemma 6 of v5, the witness set can be taken inside supp(f), and x can be taken up to supp(f)-orbits;
  - by Fixing Lemma (a)(iv), testing one generic point suffices.
- So, given an effective presentation of Σ, orbit-finiteness of ⟨Σ⟩ is decidable: check the finitely many orbits of Σ^{≤ l(Q)}. v5's remark only gives the semi-decision procedure.
- Categories need one more parameter, K = the maximal |supp(X)| over objects X. Their bound is n³ (2K+4d+1)^{3K+5d}, and example L1 shows that K cannot be dropped.

**Q3: yes, in both coordinates of μ(Q) = (dim Q, deg Q), and as fast as the upper bound allows, up to constants** (2026-12-15, [trap-length-gap/](trap-length-gap/SUMMARY.md)).
- *Dimension.* The permutation machine P_m has n = 2, d = m + 1 and ℓ = ℓ′ = m!. So M(2, d) ≥ (d−1)!, and log M(n, d) = Θ(d log d) for every fixed n ≥ 2. A clock variant with n = 3 gives ((d−1)!)².
  - These replace L3's Landau bound g(d) = e^{(1+o(1))√(d ln d)}.
  - Landau-type growth holds exactly on the "kill-or-mirror" class.
- *Degree.* The family N3 has d = 1, n = p + q + 1 and ℓ = ℓ′ = pq². So M(n, 1) ≥ (4/27 − o(1)) n³, and M(n, 1) = Θ(n³), with upper bound 5n³ − 1.
  - Example C, with ℓ = (n−1)², is the case p = 1. It is now proved.
- *Object supports (categories).* M_K(2, 1) ≥ K!, so log M_K = Θ(K log K).
- None of these examples has a leak, so all of this holds for "trap or leak" too.
- Still open: the constants (between 1 or 2 and 5 in the exponent for d; between 4/27 and 5 for n³), and n = 1 in d.

## Setting

Let w = f_1 ⋯ f_j be a trap. Parameters:
- d = the maximal dim(X) over objects X (dimension relative to supp(X), as in the notes);
- K = the maximal |supp(X)| over objects X;
- n = the number of orbits of E = {(Z, z) : Z an object, z ∈ Z}. This bounds both the number of orbits of objects and the number of orbits inside each object. For a monoid, K = 0 and n is the number of orbits of X.

## The bound

N ≤ n³ (K+d+1)^{K+d} (K+2d+1)^{K+d} (K+3d+1)^{K+3d} ≤ n³ (2K+4d+1)^{3K+5d}. For monoids this gives N ≤ n³ (3d+1)^{5d}.

### Shortening Lemma

Let w = f_1 ⋯ f_j be a trap witnessed by (x, S), where f_i ∈ Σ, f_i : X_{i-1} → X_i and X_0 = X_j = X.
- Put x_t = x f_1 ⋯ f_t.
- Let T_0 = S ∪ supp(f_1) ∪ ⋯ ∪ supp(f_j).
- Pick y_0 ∈ Gen_{T_0} Orbit_S(x) and z_0 ∈ Gen_{T_0} Orbit_S(xw), and let y_t, z_t be their images under f_1 ⋯ f_t. Since T_0 ⊇ supp(w), we get y_j = y_0 and z_j = z_0.
- Let R = supp(X) ∪ supp(xw) ∪ supp(y_0) ∪ supp(z_0). It has at most K + 3d atoms, since xw, y_0 and z_0 lie in X.

Suppose that for some s < t there is a π ∈ Aut_R(𝔸) with (X_s, x_s, y_s, z_s)^π = (X_t, x_t, y_t, z_t).
Then w' = f_1 ⋯ f_s (f_{t+1} ⋯ f_j)^{π⁻¹} is a trap witnessed by (x, S), with x w' = x w, and it has j − (t − s) generators.

Proof.
- w' is a morphism of ⟨Σ⟩: Σ is equivariant, X_t^{π⁻¹} = X_s, and X^{π⁻¹} = X because π fixes supp(X).
- x w' = (x_t f_{t+1} ⋯ f_j)^{π⁻¹} = (xw)^{π⁻¹} = xw, because π fixes supp(xw). So x w' ≠ x. In particular (s, t) ≠ (0, j).
- Likewise y_0 w' = y_0^{π⁻¹} = y_0 and z_0 w' = z_0.
- supp(w') lies in the union of the supp(f_i) for i ≤ s and the supp(f_i)^{π⁻¹} for i > t.
  Suppose an atom a of supp_S(y_0) were in some supp(f_i)^{π⁻¹}.
  Then a^π would be in supp(f_i); but a^π = a, as a ∈ R, and a ∉ T_0.
  So y_0 ∈ Gen_{supp(w')} Orbit_S(x), and the Fixing Lemma (a) says that w' generically fixes Orbit_S(x).
- The same argument with z_0 shows that w' generically fixes Orbit_S(xw') = Orbit_S(xw). ∎

Leaks: the same argument works with the triples (X_t, x_t, y_t) and R = supp(X) ∪ supp(y_0) ∪ {a}, where a is the lost atom. Since π fixes a, the atom a is still lost in xw' = (xw)^{π⁻¹}.

### Counting

- The states (X_t, x_t, y_t, z_t) of a shortest trap lie in pairwise distinct R-orbits of Q = {(Z, x', y', z') : Z an object, x', y', z' ∈ Z}.
- So j + 1 ≤ #(R-orbits of Q).
- An equivariant set with p orbits, whose elements have supports of size ≤ m, has at most p (|R|+1)^m R-orbits. This gives the bound above.
- By the leak-to-trap lemma (Q1), an orbit-infinite ⟨Σ⟩ has a trap, so the bound holds for traps alone.
- A sharper count (unverified): n³ (K!)² (k+1)^{K+d} (k+d+1)^d (k+2d+1)^d, with k = |R| ≤ K + 3d. Here K! accounts for objects that are not strong. For monoids this is n³ (5d+1)^{3d}.

## Lower bounds

All these examples are orbit-infinite, and their shortest trap or leak was computed exactly.

- **L1, objects with large supports** (d = 1, n = 2, one orbit of objects, one orbit of generators).
  - Objects: O_c = {c} × ((𝔸 ∖ C) ⊔ {⊥}) for tuples c ∈ 𝔸^(K) with entries C.
  - Generators: for σ ∈ Sym(K), g_{c,b} : O_c → O_{c∘σ} moves the tag from c to c∘σ, and sends b and ⊥ to ⊥.
  - A composite is an endomorphism only if ord(σ) divides its length.
  - So the shortest trap has length ord(σ), which is g(K) = exp((1+o(1)) √(K ln K)) for the best σ.
  - The cycle of objects is forced because the objects are tagged by the ordered tuple c.
- **Cycle of equivariant objects** X_0 → X_1 → ⋯ → X_{p−1} → X_0, copies of 𝔸 ⊔ {⊥}: the shortest trap has length p, so the number of orbits of objects matters too.
- **L3, monoid** X = 𝔸^(d) ⊔ {⊥}, so μ(X) = (d, 1): f_b permutes coordinates by σ, and sends tuples containing b to ⊥. The shortest trap has length ord(σ), which is g(d) for the best σ.
  The *explorer* improves this to max lcm(ord ρ_1, ord ρ_2) over ρ_1, ρ_2 ∈ Sym(d), still with 2 orbits.
- **Example C, monoid with d = 1** (*explorer*: a hand proof plus exhaustive search for L = 2..9; **proved on 2026-12-15**, trap-length-gap/3-dimension-one.md §4). The shortest trap has length exactly (n−1)², and there are no leaks.
  - X = 𝔸 × T with T = ℤ_L ⊔ {ι}, so n = L + 1 and μ(X) = (1, L+1).
  - α is equivariant: it rotates ℤ_L and fixes ι.
  - β_b at an atom a ≠ b: 0 ↦ 1, other u ↦ ι, ι ↦ ι.
  - β_b at the atom b: 0 ↦ 1, u ↦ u+2 for u ≠ 0, ι ↦ 2.
  - A shortest trap is (β_b α^{L−1})^L, witnessed by ((b, ι), ∅).

## Other findings of the explorer (not checked independently)

- **Smaller witness set.** The witness set S can be shrunk to supp(X) ∪ (S ∩ (supp(x) ∪ supp(xw))), by the Fixing Lemma (c) and Lemma (b) on generic points of an orbit. Compare v5's remark at Lemma 6, which shrinks S to S ∩ supp(f).
- **Smaller R.** R can be cut to K + 2d atoms by a case split on whether Orbit_S(xw) = Orbit_S(x).
- **Monoid, one top orbit, d = 1.** Then N = 1 for "trap or leak", since the first generator that moves the witness atom is a leak. For traps alone this fails: on 𝔸 ⊔ {c_0, …, c_{q−1}}, with b ↦ c_0 and the c_v cycled, every trap has length ≥ q.
- **Monoid, d = 1.** (n−1)² ≤ N ≤ n³. Conjecture: N = Θ(n²). **False (2026-12-15):** N = Θ(n³), by the family N3 (trap-length-gap/3-dimension-one.md §5).

## Gaps

As of 2026-12-15 (was: g(K), e^{O(√(d log d))} and n² as the lower bounds). Details in [trap-length-gap/SUMMARY.md](trap-length-gap/SUMMARY.md).

| parameter | lower bound | upper bound |
| --- | --- | --- |
| K | K! (n = 2); (K!)² (n = 3) | e^{(3+o(1)) K ln K} |
| d | (d−1)! (n = 2); ((d−1)!)² (n = 3) | e^{(5+o(1)) d ln d} |
| n (d = 1) | (4/27 − o(1)) n³ | 5n³ − 1 |

## Data from the exact search (v2 review, 2026-12-04)

Referee 8 of the v2 review ran an exact orbit enumeration with a literal search for traps and leaks on 24,385 small systems in eight families. The families have ranks 1 and 2, one or two orbits of objects, and generators with at most two atom parameters. The code is in [search/](search/). The report calls a trap or a leak a "pump", a trap a "Trap pump" and a leak a "Loss pump".

- **Shortest lengths.** In families 1–7 every system with a trap or leak has one of length ≤ 4, usually 1 or 2 (at least 2 when the generators are not endomorphisms). In family 8 the shortest has length ≤ 4, except in 14 systems, where it is 6.
- **Example E4** has one orbit of objects with nonempty support: X_c = {c} × 𝔸, h_{c,d} : X_c → X_d. Its shortest trap or leak has length 3, k = h_{c,d} h_{d,e} h_{e,c}, witnessed by ((c, d), {c}).
- **Example E9** is orbit-infinite, but every trap or leak needs a witness set S ⊋ supp(X) = ∅. So a search cannot fix S = supp(X).
- **26 undecided systems** (family 8: one object 𝔸^(2) ⊔ 𝔸 ⊔ {k}, one generator f_c per atom c). The enumeration reached its cap of 40,000 orbits, with supports of size ≤ 8, and found no trap or leak. Each is orbit-finite with many orbits, or a system whose traps appear only among long composites (a small Q3 candidate). The report examined one informally and believes it orbit-finite. **Resolved (2026-12-15):** all 26 are orbit-finite. Report 4's exact solver finds no trap and no leak, and it decides orbit-finiteness (trap-length-gap/4-solver-and-experiments.md §2.3).
  - Format: the images of (a,b), (c,b), (a,c), (a), (c), k, where a, b ≠ c and `*` means unchanged.
  - The 26 systems: [k, *, (a), (a,c), *, (c)]; [k, *, (a), (a,c), k, (c)]; [k, (b), *, (c,a), *, (c)]; [k, (b), *, (c,a), k, (c)]; [k, (b), (a), (a,c), *, (c)]; [k, (b), (a), (a,c), k, (c)]; [k, (b), (a), (c,a), *, (c)]; [k, (b), (a), (c,a), k, (c)]; [k, (b), (c,a), (a,c), *, (c)]; [k, (b,c), (a), (c,a), *, (c)]; [(a), (b), *, (c,a), *, *]; [(a), (b), *, (c,a), *, (c)]; [(a), (b), *, (c,a), k, (c)]; [(a), (b), k, (c,a), *, (c)]; [(a), (b), k, (c,a), k, (c)]; [(a), (b), (c), (c,a), *, *]; [(a), (b), (c), (c,a), *, (c)]; [(a), (b), (c,a), (c,a), k, (c)]; [(b), *, (a), (a,c), *, *]; [(b), *, (a), (a,c), *, (c)]; [(b), *, (a), (a,c), k, (c)]; [(b), k, (a), (a,c), *, (c)]; [(b), k, (a), (a,c), k, (c)]; [(b), (c), (a), (a,c), *, *]; [(b), (c), (a), (a,c), *, (c)]; [(b), (b,c), (a), (a,c), k, (c)].
  - [search/deep54.py](search/deep54.py) reruns them; see [search/README.md](search/README.md).
- **Not tested:** anything with μ growing, so this data says nothing yet about Q3 asymptotics.

The full report: `git show 7a1ed03:claude/experiment/review/8-assembly.md` (§8 examples E1–E9, §9 tests).
