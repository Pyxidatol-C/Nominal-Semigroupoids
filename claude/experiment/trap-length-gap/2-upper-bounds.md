# 2. Upper bounds (structure): gaps (D) and (K)

> **Review (2026-12-15):** see [review-2.md](review-2.md). Every PROVED claim is confirmed. The OPEN alive-deviation lemma (§5.1) is **false**: report 1's P_m is a counterexample. So the "Landau-type answer to (D)" does not hold in general. Summary: [SUMMARY.md](SUMMARY.md).

**Status: done (2026-12-15).** Written by Claude (agent 2 of the trap-length-gap brief). Neither the user nor an independent workflow has checked it.

## Verdict

**Gap (D) in general: not closed.** I found no general improvement of e^{O(d log d)}, and no super-Landau lower bound. **On a natural class the gaps (D) and (K) are closed, at Landau type, also for ℓ′.** The general case is reduced to one precisely identified obstacle.

- **Theorem 3.2 (PROVED). Kill-or-mirror monoids.** Call Σ *kill-or-mirror* (class 𝒦′, §3.1) if a parameter meeting a point either makes no difference, or kills the point into a frozen orbit, or the point without that atom would have been killed.
  - Every orbit-infinite ⟨Σ⟩ in 𝒦′ has a trap of length ≤ n·d·g(2d−2).
  - 𝒦′ contains L3, L1 and the subset clocks of §4. So g(d) ≤ M_𝒦′(2, d) ≤ 2d·g(2d−2), i.e. log M_𝒦′ = Θ(√(d log d)) for fixed n.
  - The proof:
    1. Take the first step where a parameter meets a free atom of x.
    2. Refine it to a one-atom kill.
    3. Rebuild the trap with only that atom free, so the generic component has at most n·d classes.
    4. Put the visible atoms back by a power, at Landau cost.
  - Random checks (exact solver, d ≤ 3, 251 orbit-infinite systems) found no violation.
  - **Corollary 3.4 (PROVED)**, for arbitrary Σ: the bound n·d·g(2d−2) holds as soon as *one* trap has a one-atom kill refinement at its deviation step. So the e^{d log d} question concerns only systems where every deviation is "alive".
- **Theorem 3.3 (PROVED). Categories.** The same holds with bound n·d·g(2K+2d−2). L1 is in 𝒦′, so on 𝒦′ the gap (K) is closed: log M = Θ(√(K log K)). Strong and non-strong objects behave alike there.
- **ℓ′ (PROVED on 𝒦′, §7):** same answer as ℓ. In general it is HEURISTIC that nothing changes.
- **Holonomy reduction (PROVED, §2).** In the two-orbit case Orbit_A(xw) ≠ Orbit_A(x), ℓ ≤ g(k_y + k_z)·ℓ_perm, where in a *permuted trap* y and z only return up to a permutation of their free atoms. The shortest permuted trap visits pairwise distinct orbits of a group that ignores the labels of the free atoms. This makes the brief's observation 2 precise: the holonomy of the free atoms costs a Landau factor. It does not change the exponent in general.
- **Observation 2 is incomplete (PROVED, §4).** The y-component alone can carry a clock of length C(d, k) ≈ 2^d: the positions of its free atoms among its visible ones (the "subset clock"). The seeker breaks such clocks by making more atoms visible ("mixing"); all checked variants have ℓ ≤ 4. Any super-Landau lower bound must defeat mixing; §5.2 lists five attempts and where each leaks.
- **Where the general case is stuck (§5.1): alive deviations.** If the first parameter that meets a free atom of x does not kill x, then:
  - x drifts away from y and the trap needs z;
  - the joint arrangement of the visible atoms in (x_t, y_t, z_t) has e^{Θ(d log d)} classes, even with one free atom per component;
  - unlike the free atoms, these arrangements cannot be closed by a power, because x must not return.

  The open lemma is stated in §5.1. For d = 1 this is exactly what separates ℓ ≤ n on 𝒦′ from agent 3's Θ(n³), so alive deviations are the only candidate mechanism for super-Landau growth in d.

## Notation

As in BRIEF.md and v5: right actions; Q has n orbits and dimension d; g(m) is Landau's function (max order of an element of Sym(m)), g(m) = e^{(1+o(1))√(m ln m)}. For a trap w = f_1 ⋯ f_j witnessed by (x, A): x_t = x f_1 ⋯ f_t; y_0 ∈ #_B Orbit_A(x) and z_0 ∈ #_B Orbit_A(xw) with B = A ∪ supp(x) ∪ supp(xw) ∪ ⋃ supp(f_i) (so their free atoms are also fresh for x and xw); F_y = supp_A(y_0), F_z = supp_A(z_0), k_y = |F_y| = dim Orbit_A(x), k_z = |F_z|. By the Fixing Lemma (a), w fixes y_0 and z_0. "Visible" atoms of a point of the y-run are its atoms outside F_y; the seeker may use them as parameters, never the free ones.

A **position** of an atom c in a point u: the orbit of the pair (u, c) under Aut(𝔸). A point u of an orbit O ≅ 𝔸^(r)/G has at most r positions. So the classes of pairs (u, c) with c ∈ supp(u), i.e. the Aut_c(𝔸)-orbits of points containing c, number at most Σ_O dim(O) ≤ n·d.

## 1. What the closing conditions constrain

Fix a trap w = f_1 ⋯ f_j witnessed by (x, A), with y_0, z_0 as in the notation. Let X_F = supp_A(x) and let π_0 be the involution that exchanges X_F with F_y and fixes every other atom, so x^{π_0} = y_0 (it exists because y_0 = x^π for some π ∈ Aut_A(𝔸)).

- **Mirror phase (PROVED).** Let t_1 be the least t with x_t ≠ y_t^{π_0}; it exists, since x_j = xw ≠ x = y_0^{π_0} = y_j^{π_0}. For t < t_1, y_t contains no atom of X_F: otherwise x_t = y_t^{π_0} would contain an atom of F_y, but supp(x_t) ⊆ supp(x) ∪ ⋃ supp(f_i), which avoids F_y. The step f_{t_1} has a parameter in X_F: otherwise π_0 fixes supp(f_{t_1}) pointwise, so f_{t_1}^{π_0} = f_{t_1} and x_{t_1} = (y_{t_1−1} f_{t_1})^{π_0} = y_{t_1}^{π_0}.
- So the run splits into: a mirror phase, where x is y with renamed free atoms; a **deviation step** t_1, where a parameter meets a free atom of x; and the rest, where x drifts away from y. The closing conditions are y_j = y_0 and z_j = z_0; x only has to end at a point whose A-orbit contains z_0.
- **Visible atoms.** The free atoms F_y are carried injectively (brief, observation 2, correct). But y_t has other atoms: the atoms of A ∩ supp(x) and picked-up parameters. The seeker can use them as parameters, so the generators can see where they sit relative to the free atoms. §4 shows that this relative position alone can carry a clock of length ≈ 2^d. So "y is permutation-like" holds only for the labels of the free atoms; §2 makes that precise.

## 2. Holonomy reduction: free atoms cost a Landau factor (PROVED)

Throughout this section, Orbit_A(xw) ≠ Orbit_A(x) (the "two-orbit case"; the one-orbit case is in the remark at the end).

**Definition.** A *permuted trap* is a word w with (x, A, y_0, z_0) such that y_0 ∈ Orbit_A(x), z_0 ∈ Orbit_A(xw), Orbit_A(xw) ≠ Orbit_A(x); F_y = supp_A(y_0) and F_z = supp_A(z_0) are disjoint from each other and from supp(x) ∪ supp(xw) ∪ ⋃ supp(f_i); and y_0 w = y_0^σ, z_0 w = z_0^{σ′} for some permutations σ of F_y and σ′ of F_z. A trap (two-orbit case) is a permuted trap with σ = σ′ = id. Write ℓ_perm for the least length of a permuted trap.

**Lemma 2.1 (powering).** If w is a permuted trap, then ⟨Σ⟩ has a trap of length r·|w|, where r = ord(σ ⊔ σ′) ≤ g(k_y + k_z) ≤ g(2d).

*Proof.* Put x′ = xw. Choose τ_1, …, τ_{r−1} ∈ Aut(𝔸) fixing A ∪ F_y ∪ F_z pointwise, such that the sets supp(w)^{τ_i} ∖ A are pairwise disjoint and disjoint from supp(x) ∪ supp(x′) ∪ supp(w). Each w^{τ_i} is a composite of generators (Σ is equivariant). Let W = w w^{τ_1} ⋯ w^{τ_{r−1}}.
- *y.* τ_i fixes supp(y_0) ⊆ A ∪ F_y, so y_0 w^{τ_i} = (y_0 w)^{τ_i} = y_0^σ. σ moves only atoms of F_y, which avoid supp(w^{τ_i}); so σ commutes with w^{τ_i}, and y_0^{σ^m} w^{τ_i} = y_0^{σ^{m+1}}. Hence y_0 W = y_0^{σ^r} = y_0. Likewise z_0 W = z_0.
- *x.* supp_A(x′) avoids supp(w^{τ_i}) ⊆ A ∪ (fresh atoms), and so does F_z. So x′ and z_0 both lie in #_{supp(w^{τ_i})} Orbit_A(x′), which is a single (A ∪ supp(w^{τ_i}))-orbit (v5, generic points of a single orbit, (a)): x′ = z_0^κ with κ ∈ Aut_{A ∪ supp(w^{τ_i})}(𝔸). Hence x′ w^{τ_i} = (z_0 w^{τ_i})^κ = x′^μ with μ = κ^{-1}σ′κ, a permutation of supp_A(x′). It does not depend on i: a permutation fixing A ∪ supp(x′) carries w^{τ_1} to w^{τ_i}. As μ commutes with every w^{τ_i}, x W = x′^{μ^{r−1}} ∈ Orbit_A(x′).
- *Trap.* F_y avoids supp(W), so y_0 ∈ #_{supp W} Orbit_A(x) is fixed and W generically fixes Orbit_A(x) (Fixing Lemma (a)). Similarly z_0 ∈ #_{supp W} Orbit_A(xW), since Orbit_A(xW) = Orbit_A(x′), so W generically fixes Orbit_A(xW). Finally xW ∈ Orbit_A(x′) ≠ Orbit_A(x), so xW ≠ x. The bound on r holds because σ ⊔ σ′ is a permutation of the k_y + k_z atoms F_y ⊔ F_z. ∎

**Lemma 2.2 (relaxed shortening).** Let H = {π ∈ Aut_A(𝔸) : F_y^π = F_y, F_z^π = F_z}. In a shortest permuted trap, the states (x_t, y_t, z_t), 0 ≤ t ≤ j, lie in pairwise distinct H-orbits.

*Proof.* Suppose (x_s, y_s, z_s)^π = (x_t, y_t, z_t) with π ∈ H and s < t. Put w′ = f_1 ⋯ f_s (f_{t+1} ⋯ f_j)^{π^{-1}}.
- Its parameters avoid F_y ∪ F_z, which π^{-1} maps onto itself.
- y_0 w′ = (y_0^σ)^{π^{-1}}. As π fixes A and maps F_y onto itself, this is y_0^{σ″} for a permutation σ″ of F_y. The same holds for z_0.
- x w′ = x′^{π^{-1}}, and z_0^{π^{-1}} (which is z_0 with F_z permuted) lies in Orbit_A(x′^{π^{-1}}) = Orbit_A(x′)^{π^{-1}}. This orbit differs from Orbit_A(x)^{π^{-1}} = Orbit_A(x).
- The disjointness conditions survive, since all new parameters avoid F_y ∪ F_z.

So w′ is a shorter permuted trap. ∎

**Corollary 2.3.** For traps in the two-orbit case, ℓ ≤ g(k_y + k_z) · #(H-orbits of state triples).

**What this buys, and what it does not (HEURISTIC, with a PROVED count).**
- Compared with the Shortening Lemma, the free atoms are now unlabelled: only the set of positions of F_y in y_t matters, not which free atom sits where. This saves a factor of up to k_y! k_z! in the count, i.e. the whole "holonomy".
- It does not change the exponent. An H-orbit still records the A-pattern of x_t (which coordinates carry which of the ≤ 2d atoms of A) and the equality pattern between the non-A, non-free atoms of x_t, y_t and z_t. Both can take e^{Θ(d log d)} values.
- So the brief's observation 2 is right that the holonomy is Landau-cheap. The remaining e^{d log d} lives in the visible (A- and parameter-) atoms, as the brief guessed, but in **all three** components, not only in x (§4).

*Remark (one-orbit case).* If Orbit_A(xw) = Orbit_A(x), take z_0 = y_0. The proof of Lemma 2.1 gives xW = x′^{μ^{−1}} with r = ord σ, and this is ≠ x unless x′ = x^μ, i.e. unless w acts on x like a generic copy does. So Lemmas 2.1–2.2 hold in the one-orbit case for words with xw ∉ {x^μ : μ a permutation of supp_A(x)}. Traps with xw = x^μ ≠ x need a separate argument, which I have not done.

## 3. A Landau-type bound for kill-or-mirror systems (PROVED)

### 3.1 The class

Let F_0 ⊆ Q be the union of the orbits O of Q (Aut(𝔸)-orbits) all of whose points are fixed by every generator; call them *frozen*. For example, a sink ⊥ with ⊥ f = ⊥ for all f is frozen. F_0 is equivariant, and every morphism of ⟨Σ⟩ fixes F_0 pointwise.

**Definition (class 𝒦′, "kill-or-mirror").** Σ is in 𝒦′ if for every f ∈ Σ, every u ∈ Q, every atom c ∈ supp(u) ∩ supp(f) and every atom c′ ∉ supp(u) ∪ supp(f), with u′ = u^{(c c′)}, at least one of the following holds:
1. (mirror) u f = (u′ f)^{(c c′)}, i.e. f acts on u as if its parameter c were a fresh atom;
2. (kill) u f ∈ F_0;
3. (the renamed point is killed) u′ f ∈ F_0.

In words: a parameter meeting a point either makes no difference, or kills the point into a frozen orbit; a point may react to a parameter in some third way only if, without that atom, it would have been killed.

Examples:
- **L3** is in 𝒦′: f_b sends tuples containing b to ⊥ (case 2), and ⊥ is frozen.
- The **subset clocks** of §4 are in 𝒦′: meeting b kills (case 2); a point that meets an atom c of C would, without c, not contain C and be killed (case 3).
- **Example C** and agent 3's N3 are not in 𝒦′: β_b reacts to its parameter by changing the label, without killing anything (C has no frozen orbits).

### 3.2 The theorem

**Theorem 3.2.** Let Σ ⊆ (Q → Q) be in 𝒦′, with Q of dimension d ≥ 1 with n orbits. If ⟨Σ⟩ is orbit-infinite, it has a trap of length at most n·d·g(2d−2). So M_𝒦′(n, d) ≤ n·d·g(2d−2) = n·e^{(1+o(1))√(2d ln d)}, and with L3: g(d) ≤ M_𝒦′(2, d) ≤ 2d·g(2d−2).

*Proof.* By v5's Theorem 7 and the leak-to-trap lemma (q1), ⟨Σ⟩ has a trap w = f_1 ⋯ f_j, witnessed by some (x, A). Use the notation of §1, with t_1 the deviation step, f = f_{t_1}, u = y_{t_1−1}, so x_{t_1−1} = u^{π_0}.

*Step 1: a one-atom kill.* Let Ψ = supp(f) ∩ X_F = {c_1, …, c_r} (nonempty by §1), and c_i^* = c_i^{π_0} ∈ F_y. Put u_i = u^{(c_1 c_1^*) ⋯ (c_i c_i^*)} and π_{(i)} = (c_1 c_1^*) ⋯ (c_i c_i^*). Say u_i is *mirrored* if u_i f = (u f)^{π_{(i)}}.
- u_0 = u is mirrored.
- u_r is not: u_r and x_{t_1−1} = u^{π_0} differ only by exchanging atoms of X_F ∖ Ψ with atoms of F_y, none of which is in supp(f). So if u_r were mirrored, x_{t_1} = x_{t_1−1} f would be y_{t_1}^{π_0}, which contradicts the choice of t_1.

Let i be such that u_i is mirrored and u_{i+1} is not. Apply the definition of 𝒦′ to u_{i+1}, with c = c_{i+1} ∈ supp(u_{i+1}) ∩ supp(f) and c′ = c_{i+1}^* ∉ supp(u_{i+1}) ∪ supp(f), so u′ = u_i.
- Case 1 fails: (u_i f)^{(c c′)} = (u f)^{π_{(i+1)}}, which would make u_{i+1} mirrored.
- Case 3 fails: u_i f = y_{t_1}^{π_{(i)}} ∈ F_0 would give y_{t_1} ∈ F_0. Then y_t = y_{t_1} for all t ≥ t_1, hence y_0 = y_j ∈ F_0, so x ∈ Orbit_∅(y_0) is frozen and xw = x, a contradiction.
- So u_{i+1} f ∈ F_0.

Put x′ = u_{i+1}, a = c_{i+1}, a′ = c_{i+1}^*, y′_0 = u_i = x′^{(a a′)}, and A′ = supp(x′) ∖ {a}. Then y′_0 ∈ Orbit_{A′}(x′), and supp_{A′}(y′_0) = {a′}.
- x′ ∉ F_0: otherwise u_i, u_{i+1}, which lie in one orbit, would both be fixed by f, and u_{i+1} would be mirrored.
- x′ f ∈ F_0, so x′ g = x′ f for every word g that starts with f (frozen points are fixed by all generators).

*Step 2: one free atom, n·d classes.* Call two points containing a′ *equivalent* if some π ∈ Aut_{a′}(𝔸) maps one to the other. There are at most Σ_O dim(O) ≤ n·d classes (Notation: positions).
- The y-run of w, rotated to start at t_1−1, is a closed walk y_{t_1−1} → y_{t_1} → ⋯ → y_j = y_0 → ⋯ → y_{t_1−1} through points containing a′ ∈ F_y, by generators whose parameters avoid a′.
- Start at y′_0, apply f first: y′_0 f = u_i f = y_{t_1}^{π_{(i)}} is equivalent to y_{t_1} (π_{(i)} fixes a′).
- Inductively, if v = y_s^π with π ∈ Aut_{a′}, then v f_{s+1}^π = y_{s+1}^π. Here f_{s+1}^π ∈ Σ, and its parameters avoid a′.
- Following the rotated walk class by class gives a word v_1 = f g_2 ⋯ g_J with y′_0 v_1 = y′_0^ρ for some ρ ∈ Aut_{a′}(𝔸), all parameters avoiding a′.

*Step 3: shortening.* Let v_s denote the states of y′_0 under v_1. Suppose v_t = v_s^π with π ∈ Aut_{a′}(𝔸) and 1 ≤ s < t. Replace v_1 by g_1 ⋯ g_s (g_{t+1} ⋯ g_J)^{π^{-1}}.
- The run still ends at a point y′_0^{ρ′} with ρ′ ∈ Aut_{a′}(𝔸).
- The parameters still avoid a′.
- The first letter is still f.
- If some v_s with s ≥ 1 is equivalent to y′_0, truncate the word after g_s.

Repeat until no such pair remains. Then the classes of v_1, …, v_{J−1} are pairwise distinct and distinct from the class of y′_0, so J ≤ n·d.

*Step 4: closing the visible atoms.* Let D = (supp(y′_0) ∪ supp(y′_0^ρ)) ∖ {a′}; |D| ≤ 2d−2. Extend the bijection supp(y′_0) ∖ {a′} → supp(y′_0^ρ) ∖ {a′} induced by ρ to a permutation ρ̂ of D (fixing every atom outside D, in particular a′). Then y′_0^{ρ̂} = y′_0^ρ, and r := ord ρ̂ ≤ g(2d−2). Let W = v_1 v_1^{ρ̂} v_1^{ρ̂²} ⋯ v_1^{ρ̂^{r−1}}.
- By induction, y′_0^{ρ̂^m} v_1^{ρ̂^m} = (y′_0 v_1)^{ρ̂^m} = y′_0^{ρ̂^{m+1}}. So y′_0 W = y′_0^{ρ̂^r} = y′_0.
- All parameters of W avoid a′, because ρ̂ fixes a′.
- x′ W = x′ f ∈ F_0.

*Step 5: W is a trap witnessed by (x′, A′).*
- y′_0 ∈ #_{supp W} Orbit_{A′}(x′) is fixed by W, so W generically fixes Orbit_{A′}(x′) (Fixing Lemma (a)).
- x′W ∈ F_0 ∌ x′, so x′W ≠ x′.
- Orbit_{A′}(x′W) ⊆ F_0 is fixed pointwise by W.
- |W| = J·r ≤ n·d·g(2d−2). ∎

**Remarks.**
- The proof never uses the z-component: after a kill, x sits in a frozen orbit, so the closing condition on xw is free. This is exactly what fails for alive deviations (§5).
- For d = 1 the bound is n (g(0) = 1). This is consistent with agent 3's quadratic and cubic families, which are not in 𝒦′.
- What the proof uses is only the conclusion of Step 1. This gives a statement for arbitrary Σ:

  **Corollary 3.4 (PROVED).** Let Σ be arbitrary (monoid case). Suppose some trap w of ⟨Σ⟩, with the notation of Step 1, has an index i such that u_i is mirrored and u_{i+1} f_{t_1} ∈ F_0 ("a one-atom kill refinement of its deviation step"). Then ℓ(Σ) ≤ n·d·g(2d−2). The same holds for categories, with a sink family and the bound n·d·g(2K+2d−2).

  *Proof.* Steps 2–5 above use nothing else, apart from x′ ∉ F_0. That holds here too: x′ lies in the orbit of u = y_{t_1−1}, so if x′ were frozen, y would stay at u from time t_1−1 on; hence y_0 = y_j would be frozen, and so would x ∈ Orbit_∅(y_0), giving xw = x. ∎

  So the e^{d log d} question concerns only systems in which **no** trap has a one-atom kill refinement at its deviation step. The class 𝒦′ is a syntactic condition that guarantees such a refinement for every trap.
- In the subset clocks, Steps 2–4 amount to this: the seeker makes all atoms but one visible. It can then feed any visible atoms to the generators, so the moves available depend only on the position of the single free atom (d values), and the visible atoms are put back by a power.

**Computer check (COMPUTER-CHECKED).** `scripts/2/randkill.py` generates random monoids in 𝒦′ on Q = 𝔸^(d) ⊔ {⊥} (optionally ⊔ 𝔸^(d−1)), with 1–2 generator orbits of 1–2 parameters each. It verifies the 𝒦′ condition and equivariance, solves ℓ exactly with agent 4's solver (`scripts/4/trapsolver.py`), and asserts ℓ ≤ n·d·g(2d−2).
- d = 2, 200 systems (seed 1): 123 orbit-infinite, ℓ ∈ {1: 37, 2: 82, 4: 4}, bound 8.
- d = 2 with 𝔸^(1), 100 systems (seed 2): 46 orbit-infinite, ℓ ∈ {1, 2}, bound 12.
- d = 3, 60 systems (seed 3): 49 orbit-infinite, ℓ ∈ {1: 4, 2: 26, 3: 16, 4: 3}, bound 24.
- d = 3 with 𝔸^(2), 40 systems (seed 4): 33 orbit-infinite, ℓ ∈ {1: 6, 2: 20, 3: 4, 4: 1, 6: 2}, bound 36.
- No violation. (This only guards against gross errors: random systems have very short traps.)

### 3.3 Categories: the same bound with K (PROVED)

Setting as in the brief: objects X with |supp(X)| ≤ K, n = number of orbits of E = {(Z, z)}, d = max dim. A **sink family** is an equivariant choice of points e_Z ∈ Z with supp(e_Z) ⊆ supp(Z), such that every generator f : Z → Y maps e_Z to e_Y (in L1: e_{O_c} = (c, ⊥)). Class 𝒦′ for categories: for every generator f : Z → Y, z ∈ Z, c ∈ (supp(z) ∩ supp(f)) ∖ supp(Z), and c′ ∉ supp(z) ∪ supp(f), with z′ = z^{(c c′)} ∈ Z, one of the following holds:
1. (Y, z f) = (Y, z′ f)^{(c c′)} (this needs c ∉ supp(Y));
2. z f = e_Y;
3. z′ f = e_Y.

**Theorem 3.3.** For an orbit-infinite category ⟨Σ⟩ in 𝒦′: ℓ ≤ n·d·g(2K + 2d − 2). L1 is in 𝒦′ (meeting b kills; the tuple c lies in supp(Z) and is exempt), so for 𝒦′ categories g(K) ≤ M_{K,𝒦′}(2, 1) ≤ 2·g(2K), and in general log M_{K,𝒦′} = O(√((K+d) log(K+d))) + log(nd).

*Proof: the proof of Theorem 3.2, with these changes.*
- *Mirror phase:* mirroring means (X_t, x_t) = (X_t, y_t)^{π_0}. So during it supp(X_t) avoids X_F: otherwise X_t^{π_0} would contain an atom of F_y, which avoids all object supports (they lie in supp(X) ∪ ⋃ supp(f_i)). Hence the points u_i lie in X_{t_1−1}.
- *Case 3 fails:* y_{t_1} = e would keep y in the sink family, so y_0 = e_X, which has no free atoms.
- *x′ ≠ e:* it contains a ∉ supp(X_{t_1−1}).
- *Classes:* Aut_{a′}-orbits of pairs (Z, z) ∈ E with a′ ∈ supp(z) ∖ supp(Z). There are at most n·d of them.
- *Step 4:* D = (supp(X′) ∪ supp(y′_0) ∪ supp(X′^ρ) ∪ supp(y′_0^ρ)) ∖ {a′} has at most 2K + 2d − 2 atoms. ρ̂ extends the bijection induced by ρ, so W = v_1 v_1^{ρ̂} ⋯ goes X′ → X′^{ρ̂} → ⋯ → X′^{ρ̂^r} = X′ and is an endomorphism.
- *Witness:* (x′, A′) with A′ = (supp(x′) ∪ supp(X′)) ∖ {a} ⊇ supp(X′). x′W = e_{X′}, whose A′-orbit is a single point, fixed by W. ∎

So in 𝒦′, K enters only through the Landau factor, and the gap (K) is closed for this class: log M = Θ(√(K log K)) for fixed n, d.

## 4. The subset clock: a long forced cycle in y, and how the seeker breaks it

This section shows that observation 2 of the brief is incomplete: the y-component alone can carry a super-Landau clock. It then shows why that does not give a lower bound.

**Construction.** Q = 𝔸^(d) ⊔ {⊥}, k + m = d. One generator orbit h_{C,b}, where C is an m-set of atoms and b an atom:
- C ⊄ u: u ↦ ⊥;
- C ⊆ u and b ∉ u: the *clock move*. Let N be the set of positions of the k atoms of u outside C. Move these atoms, in their relative order, to the positions nxt(N), and the atoms of C, in their relative order, to the other positions. Here nxt is a cyclic permutation of the k-subsets of positions, of length C(d, k), e.g. colex order;
- C ⊆ u and b ∈ u: u ↦ ⊥.

This is in 𝒦′ (§3.1).

**The clock (PROVED).** Take x with exactly C visible (A ∩ supp(x) = C) and k free atoms. Then y_0 must keep C at every step (else it is killed), so every step uses the same C, and y's state is N, which runs through the cycle of nxt. So y returns only after a multiple of C(d, k) steps. Hence the trap h_{C,b} h_{C,b_2} ⋯ h_{C,b_L}, with b ∈ X_F, is shortest **among traps with this visible set**: L = C(d, k) ≈ 2^d/√d for k = d/2. This exceeds g(d) = e^{O(√(d log d))}.

**Mixing breaks it.**
- The seeker may choose A with more visible atoms, |A ∩ supp(x)| = p > m. Then it may feed any m-subset of them as C, and the generator cannot tell a visible atom outside C from a free one.
- With p = d − 1 (one free atom), the moves available at a state depend only on the position of the free atom. Theorem 3.2 then gives ℓ ≤ 2d·g(2d−2); a direct count gives d·g(d−1).
- COMPUTER-CHECKED (`scripts/2/subsetclock.py`, exact BFS over arrangements, d = 6, nxt = colex, revolving door, or random):
  - with the visible set forced (p = m), the shortest closed walk is C(d, k): 15 for k = 2, 20 for k = 3;
  - with one or more extra visible atoms, it is 2.
- COMPUTER-CHECKED (`scripts/2/umodel.py`, agent 4's exact solver): the subset-clock monoid itself has ℓ = 2 for (d, k) = (3, 2) and (4, 2). The optimal witness has |A| = d − 1, and the word mixes two different sets C.
- Variants with an *alive* deviation instead of the kill (b ∈ u ↦ u, or ↦ two clock moves; outside 𝒦′) have ℓ = 3, 4 ('id') and 2, 2 ('two') for d = 3, 4. Still short.

**Lesson.** A lower bound beyond Landau has to defeat mixing: the seeker can always make more atoms visible, and visible atoms can be fed to any generator. In 𝒦′ mixing always wins (Theorem 3.2). Outside 𝒦′ the only mechanism I found that defeats mixing is to make z monitor the extra visible atoms (§5, dead end 1), and it opens a cheap trap elsewhere.

## 5. Where the general case is stuck; dead ends

### 5.1 The obstacle: alive deviations (HEURISTIC, with the reason made precise)

Theorem 3.2 needs one fact: *some trap has a deviation step with a one-atom refinement that kills x into a frozen orbit.* Then the trap can be rebuilt with one free atom, the z-component disappears, and the y-component has only n·d classes. Without it:
- After an alive deviation, x keeps moving and the trap needs z. Even with one free atom in each of y and z (always possible: take A = (supp(x) ∪ supp(xw)) ∖ {a}, cf. agent 4's Lemma 1 and the Fixing Lemma (c)), the joint state of (x_t, y_t, z_t) records how the same visible atoms are arranged in three points. That has e^{Θ(d log d)} classes, and the visible atoms cannot be closed by a power, because x must not return.
- **This is the mechanism behind growth in n.** For d = 1, Theorem 3.2 gives ℓ ≤ n on 𝒦′. Example C and agent 3's N3 (ℓ = Θ(n³)) both use alive deviations (β_b changes the label of the point (b, u) instead of killing it). So alive deviations are what turns linear into cubic in n. By analogy, they are the only candidate for super-Landau growth in d.
- **What a proof would need (open lemma).**

  *Alive-deviation lemma (OPEN).* There is L(n, d) = poly(n, d)·g(O(d)) such that every orbit-infinite ⟨Σ⟩ in which no trap has a one-atom kill refinement at its deviation step has a trap of length ≤ L(n, d).

  With Corollary 3.4 it would give M(n, d) ≤ max(n·d·g(2d−2), L(n, d)), i.e. a Landau-type answer to (D).
  - The natural attempt: refine the deviation to one atom as in Step 1, which still works and gives a one-free-atom witness (x′, A′) whose first step moves x′ alive. Then close y′ as in Steps 2–4.
  - It fails at z′. The closing power ρ̂ permutes the visible atoms, and x′ is not carried along by it. So x′W, and with it z′_0, are uncontrolled, unless the pair (y′_t, x′_t) returns up to a common ρ̂.
  - The classes of such pairs are the relative arrangements of the same visible atoms in two points: e^{Θ(d log d)} of them.
- **What a lower bound would need.** A counter in the relative arrangement of x against y and z after an alive deviation, robust to mixing and to the seeker's free choice of A. Every attempt below leaked.

### 5.2 Dead ends (constructions that fail, and why)

1. **z as a mixing monitor.** Let the hit send x into a second orbit V ≅ 𝔸^(k), keeping only the atoms outside C. Then z_0 ∈ V carries the extra visible atoms, and if V-points meeting a parameter die, z survives only if every step uses the same C: no mixing, so the clock length C(d, k) is forced *for traps through V*. But z can survive only if V's generic action keeps generic points alive; call it τ.
   - If τ = id, a point x ∈ V with A = ∅, hit at a free atom, is a trap of length 1, as soon as the hit lands in a frozen orbit or in V.
   - If τ is a permutation, the cost is ord τ ≤ g(k).
   - If the hit sends V-points back into the clock orbit U, the new z lives in U, where mixing is available again.

   Iterating the construction one dimension down only moves the problem to dimension 1–2.
2. **Forcing many free atoms.** Make the kill need a whole set B ⊆ u with |B| = k. Then a partial meeting (B ∩ u ≠ ∅, B ⊄ u) must behave somehow.
   - If it kills, one free atom suffices.
   - If it mirrors, the other atoms of B can be made visible.
   - Any third behaviour is an alive deviation, and then x lives on while y and z mix.
3. **Global potentials.** Every move adds 1 to a potential in ℤ_L, through a homomorphism from the group generated by the positional permutations. Then L divides the order of a preimage of a generator, so L ≤ g(d). So long clocks must be state-dependent (groupoid-valued). The positions of the visible atoms provide exactly that, and mixing destroys it.
4. **Choice of the cycle nxt.** Colex, revolving-door Gray code and random cycles all give 2-cycles as soon as one extra visible atom exists (`subsetclock.py`). A design without short mixed cycles would need, for every free set Φ, all legal N ⊇ Φ to advance one common potential. I found no such design, and dead end 3 suggests it does not exist inside a group.
5. **Ordered parameters.** If C is an ordered tuple, the seeker picks the order, which only adds moves.

## 6. The parameter K beyond 𝒦′

- On 𝒦′ the gap (K) is closed (Theorem 3.3): K enters only through the Landau factor g(2K + 2d − 2). Strong and non-strong objects are treated alike, since the object's support is closed by the same power ρ̂ as the visible atoms of y. So the K! factor of the sharper count in q2-q3 (non-strong objects) disappears on 𝒦′.
- In general, the object supports are visible atoms shared by all three components, and they join the joint pattern of §5.1. I have no general improvement of e^{O(K log K)}.
- One structural remark (PROVED, immediate): the pattern of a point relative to its own object takes only n values, by the definition of n. So the e^{K log K} of the count comes only from how supp(X_t) sits relative to the reference set R (or to A): the same visible-pattern phenomenon as in d.

## 7. ℓ′ (trap or leak)

- **On 𝒦′ (PROVED):** ℓ′ ≤ ℓ ≤ n·d·g(2d−2) (categories: n·d·g(2K+2d−2)).
- **Landau lower bound for ℓ′ on 𝒦′ (PROVED).** In L3, a leak or trap w witnessed by (x, A) fixes y_0 ∈ 𝔸^(d), which has a free atom (x = ⊥ has none). y_0 survives only if no parameter lies in supp(y_t), so y_t = y_0^{σ^t}, and ord σ divides j. Likewise in L1, a composite is an endomorphism only if ord σ divides its length.
- So on 𝒦′ the answer does not change for ℓ′: log ℓ′ = Θ(√(d log d)) in d, and Θ(√(K log K)) in K.
- **In general (HEURISTIC):** a leak needs no z, but its x-run must still drift from the deviation step to the moment the lost atom disappears. That drift phase has the same e^{Θ(d log d)} joint patterns of (x_t, y_t). I see no reason why ℓ′ should behave differently from ℓ. Agent 3's N3 (ℓ = ℓ′ = Θ(n³), no leaks) and agent 4's data (ℓ′ = ℓ in most small examples) are consistent with this.

## 8. Scripts (`scripts/2/`)

All run from that folder with plain `python3` (standard library only). `umodel.py` and `randkill.py` import agent 4's exact solver `../4/trapsolver.py` (version used: md5 241eaf94f1b79e0a400b2c49b64d06ae); its correctness is argued in 4-solver-and-experiments.md.

| script | what it does | run |
| --- | --- | --- |
| `subsetclock.py` | §4: the y-dynamics of the subset clock alone. Exact BFS over arrangements of p visible and k′ free atoms; prints the shortest closed walk for each k′ | `python3 subsetclock.py 6 2 colex` (also `revdoor`, `random:1`; d = 6 takes a few seconds) |
| `umodel.py` | §4: exact ℓ of the subset-clock monoid and two alive variants, via trapsolver | `python3 umodel.py 4 2 kill` (variants `kill`, `id`, `two`; d = 4 takes up to a minute) |
| `randkill.py` | §3: random monoids in 𝒦′; checks the 𝒦′ condition, equivariance, and ℓ ≤ n·d·g(2d−2) | `python3 randkill.py 2 200 1`; `python3 randkill.py 3 60 3`; append `V` to add 𝔸^(d−1) |

Outputs of the d = 3 runs are in `scripts/2/out/`.

## 9. Data points that sit outside 𝒦′ (for orientation)

- For one-orbit Q with no frozen orbit, 𝒦′ forces every generator to mirror everywhere, i.e. to ignore its parameters, and then ⟨Σ⟩ is orbit-finite. So agent 4's S6 (Q = 𝔸^(2), ℓ = 6) is necessarily outside 𝒦′.
- More telling: agent 4's 𝔸^(2) ⊔ 𝔸^(2) example has ℓ = 15 > 8 = n·d·g(2d−2). So systems with alive deviations already beat the 𝒦′ bound at d = 2. Whether they beat Landau asymptotically is exactly the open question (D).
