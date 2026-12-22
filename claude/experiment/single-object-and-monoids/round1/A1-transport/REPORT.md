# Question 2(a): transport one orbit of strong objects onto a single object

**Setting.** Δ is equivariant, every object of ⟨Δ⟩ is strong, all objects lie in one orbit, and they have dimension ≥ 1. X is a fixed object.

**Transport.** A transport is a family b = (b_Y : X → Y) of bijections, one for each object Y, supported (as a family) by a finite set C.

**Notation.**
- Phi(f) = b_Y f b_{Y'}^{-1} : X → X for f : Y → Y'. Composition is diagrammatic, as in the notes: x ↦ ((x b_Y) f) b_{Y'}^{-1}.
- M = ⟨Phi(Δ)⟩.
- For a finitary permutation π, the *permutation action* [π]_Y : Y → Y^π is y ↦ y^π.
- C_b = {b_Y^{-1} b_{Y'} : Y → Y'} is the thin groupoid of *connecting maps*.

**Status tags.**
- [P]: proved here.
- [C]: computed. The scripts are in this folder; pool sizes are given with each result.
- [O]: open.

## Verdict

1. **(a1) fails, for every finitely supported choice of bijections.**
   - It fails already in the §4 setting, with every morphism of ⟨Δ⟩ canonical, ⟨Δ⟩ trapless, leakless and orbit-finite, and μ = (1, 1).
   - In example E1 (§3), every transported generator Phi(s_cd) with c, d ∉ C is the transposition [(c d)]_X. That is a trap and a leak, and M contains the finitary symmetric group of A \ C.
   - Example N' (§4) has no isomorphisms between distinct objects, and it also kills (a3).
   - Both come out of trapless, orbit-finite monoids on equivariant sets: they are Γ'_top one level down §7 (§5 below). Both are Factorisation blocks, since all their daggers are trivial.
   - The failure is not caused by the new composites of morphisms that were not composable: a single transported generator is already a trap.
2. **The precise obstruction** (Lemma T, §2) [P].
   - A finitely supported transport commutes with Aut_C: Phi([π]_Y) = [π]_X for π ∈ Aut_C.
   - When π only moves atoms of supp(Y) ∪ supp(Y^π), [π]_Y *is* the rebasing Y → Y^π, so it can be a canonical morphism of the category. Nominalisation and the tags of §7 produce such morphisms.
   - On X the same atoms are free. So [π]_X fixes Gen_{supp} X but moves generic points: it is semi-canonical but not canonical, hence a trap by the argument of Lemma 14 Step 1 (which uses one endomorphism only).
   - In other words, rebasing identifies only the generic parts, and only partially. A finitely supported total extension must treat the support atoms of the far objects uniformly, and the swaps s_cd detect exactly that.
3. **(a2) (rebasing) transports nothing** [P]. A canonical morphism becomes a partial identity. Composing these as partial maps gives domains of unbounded support, the phenomenon the notes warn about at l. 2367.
4. **What survives.**
   - (a3) works when the component of X carries a finitely supported family of isomorphisms of ⟨Δ⟩. Then M = End_{⟨Δ⟩}(X) exactly [P]. This holds in the §4 running example L_abc [C], but not in N'.
   - Transport *inside one component* avoids the obstruction in E1 and N' [P, C], and works for all finite components of dimension 1 [P].
   - In general it is open [O]. The obstruction above lives entirely between different components.

## 1. What Phi is [P]

(a) **The shape of a family.**
- C ⊇ supp(X): for σ ∈ Aut_C we have b_{Y^σ} = (b_Y)^σ, whose domain X^σ must be X.
- supp(b_Y) ⊆ C ∪ supp(Y), as Aut_{C ∪ supp Y} fixes Y and hence b_Y.
- Without strongness no family exists at all. Take the orbit of A \ {a, b} and Y = A \ {c, d} with c, d ∉ C.
  - The transposition (c d) ∈ Aut_C fixes Y, hence b_Y.
  - b_Y(c) and b_Y(d) are atoms of Y supported by C ∪ {c, d}, so they lie in C.
  - Hence b_Y(c) = (b_Y(d))^{(c d)} = b_Y(d), and b_Y is not injective.

(b) **Bijections are the right reading.**
- If Phi(f) = u_Y f v_{Y'} with v_Y u_Y = id_Y, then v_Y : Y → X is an injection between two sets of one orbit, hence a bijection.
- Proof: a C-supported injection maps C-orbits onto distinct C-orbits, and Y, X have equally many C-orbits, via a π' with X^{π'} = Y and C^{π'} = C.

(c) **Phi is a functor ⟨Δ⟩ → End(X), injective on each hom-set.**
- Its image is not closed under composition.
- M = Phi(⟨Δ ∪ C_b⟩), because Phi(f) Phi(g) = Phi(f c g) with c the connecting map from cod f to dom g.
- C_b is only C-supported, not equivariant.

(d) **If M has finitely many C-orbits, then ⟨Δ⟩ is orbit-finite.**
- f = b_Y^{-1} Phi(f) b_{Y'}, so |supp f| ≤ |supp Phi(f)| + 2|C| + 2|supp X|.
- So (a1) is a valid reduction exactly when M is trapless and leakless, with anchored witnesses A ⊇ C (VERDICT.md item 1).

(e) **Criterion.**
- Assume each b_Y acts by rebasing on Gen_{C ∪ supp Y} X. This can always be arranged by composing with a C ∪ supp Y-supported permutation of Gen_{C ∪ supp Y} Y.
- Then every element of M is semi-canonical, since semi-canonical morphisms compose: one generic point per orbit suffices, as in Fixing Lemma (a).
- Hence, by the Lemma 14 Step 1 argument: **M trapless ⇔ M leakless ⇔ every element of M fixes Gen_∅ X pointwise.**
- This makes the user's guess exact: transported canonical morphisms are semi-canonical, and each non-canonical one is a trap or a leak.

## 2. Lemma T (the transport identity) [P]

Let b be C-supported, π ∈ Aut_C(A), and f : Y → Y^π. Then

    Phi(f) = b_Y · (f [π^{-1}]_{Y^π}) · b_Y^{-1} · [π]_X ,   in particular   Phi([π]_Y) = [π]_X .

*Proof.*
- C-support gives b_{Y^π} = (b_Y)^π, and (b_Y)^π = [π^{-1}]_X b_Y [π]_Y as functions (X^π = X since C ⊇ supp X).
- So b_{Y^π}^{-1} = [π^{-1}]_{Y^π} b_Y^{-1} [π]_X. Substitute this into b_Y f b_{Y^π}^{-1}. □

So Phi(f) is the permutation [π]_X corrected by a conjugate of the *defect* k = f [π^{-1}] ∈ Set(Y, Y). For a canonical f and a π that moves only support atoms, k fixes Gen_{supp Y^π} Y, so the defect is small.

## 3. Example E1: nominalised A \ {a, b} with its swaps

**Definition.**
- Objects: N_ab = {(a, b)} × (A \ {a, b}) for a ≠ b.
- Δ = {s_ab : N_ab → N_ba, (a, b, x) ↦ (b, a, x)}, so s_ab = [(a b)]_{N_ab}.
- This is the margin example of §6. Indeed E1 = ⟨Σ̃⟩ for Σ = {id_{A \ {a,b}}}: the nominalisation of the identities.

**Properties of ⟨Δ⟩** [P, C].
- ⟨Δ⟩ = Δ ∪ identities, since s_ab s_ba = id. The objects are strong and form one orbit, μ = (1, 1).
- Every morphism is canonical, and there is no non-identity endomorphism, so ⟨Δ⟩ is trapless, leakless and orbit-finite.
- The components are the pairs {N_ab, N_ba}.

**Theorem E1** [P]. Fix any C-supported family of bijections with base X = N_{a0 b0}. For all distinct c, d ∉ C:
- Phi(s_cd) = [(c d)]_X, by Lemma T.
- It maps (a0, b0, c) to (a0, b0, d), fixes every other (a0, b0, y), and is a trap and a leak, witnessed by ((a0, b0, c), C). The witness set contains C, so it is anchored.
- M ⊇ {[σ]_X : σ a finitary permutation of A \ C}, whose supports supp(X) ∪ {atoms moved by σ} are unbounded. So M has infinitely many C-orbits.

**Computation** [C] (`transport.py`).
- Pool 7, C = {0, 1}: there are exactly 2 Sym_{C ∪ {2,3}}-invariant bijections X → N_23. Both give Phi(s_23) = [(2 3)]_X, a trap and a leak with the anchored witness A = C.
- Pool 8, C = {0, 1, 2}: 6 invariant bijections (= 3!). Same result.
- ⟨Δ⟩ on pools 7 and 8: all 84 (resp. 112) non-identity morphisms are canonical, and no endomorphism is a trap or a leak.
- The C-orbit of N_cd fixes b_{N_dc} = (b_{N_cd})^{(c d)}, so the enumeration covers every finitely supported family on that orbit.
- On pool 6 the invariant bijections number 4, a truncation effect with only 2 fresh atoms; all 4 still give the transposition.

## 4. Example N': no isomorphisms, so (a3) fails too

**Definition.**
- Objects: N'_ab = N_ab ⊔ {⋆_ab, ⊥}, with ⋆_ab = (a, b, ⋆).
- Δ = {h_ab : N'_ab → N'_ba}, with (a, b, x) ↦ (b, a, x), ⋆_ab ↦ ⊥ and ⊥ ↦ ⊥.

**Properties of ⟨Δ⟩.**
- ⟨Δ⟩ = {id, h_ab, ε_ab = h_ab h_ba}, where ε_ab collapses ⋆_ab to ⊥ only.
- Everything is canonical, trapless, leakless and orbit-finite. No non-identity morphism is injective, so there are no isomorphisms between distinct objects [P; C on pools 7 and 8].

**Theorem N'** [P]. Fix any C-supported family and distinct c, d ∉ C.
- By Lemma T, Phi(h_cd) = b k b^{-1} [(c d)]_X, where k = h_cd [(c d)]_{N'_dc} is the identity of N'_cd except ⋆_cd ↦ ⊥.
- So b k b^{-1} moves at most one point p = b^{-1}(⋆_cd). That point is C ∪ {c, d}-supported, hence not of the form (a0, b0, y) with y ∉ C ∪ {c, d}.
- [(c d)]_X swaps z1 = (a0, b0, c) and z2 = (a0, b0, d).
- One of z1, z2 is not p, and Phi(h_cd) maps it onto the other.
- Phi(h_cd) fixes every (a0, b0, y) with y ∉ C ∪ {c, d}. So it is a **trap** witnessed by (z_i, C): the anchored version of Lemma 6 applies, and M has infinitely many C-orbits.

**Computation** [C].
- Pool 7, C = {0, 1}: all 24 = 4! invariant bijections X → N'_23 give a trap and a leak, with anchored witnesses.
- Pool 8, C = {0, 1, 2}: likewise all 120 = 5!.

## 5. Both examples occur inside the proof, starting from monoids [C, P]

**Q1 = A^(3) ⊔ {⊥}**, with f_ab : (b, a, x) ↦ (a, b, x) and everything else ↦ ⊥.
- ⟨f_ab⟩ = {id, f_ab, f_ab f_ba, const_⊥}, which has 4 orbits.
- It is trapless and leakless. μ(Q1) = (3, 1), and every f_ab is low.
- In §7, Γ' has objects ⌜Q f_ab⌝ (strong: f_ab ≠ f_ba, so the stabiliser is Aut_{a,b}).
- Out of each object there is exactly one top generator of Γ': the restriction of f_ba. It is the (a b)-action, so Γ'_top ≅ E1 + {⊥}.
- Pool 7: |⟨f_ab⟩| = 86 = 2 + 2·42 as predicted. No traps or leaks among elements supported in {0, 1, 2, 3} (every orbit has one). There is 1 top generator and 41 low ones.

**Q2 = A^(3) ⊔ A^(2) ⊔ {⊥}**, with f_ab : (b, a, x) ↦ (a, b, x), (b, a) ↦ ⊥, ⊥ ↦ ⊥ and everything else ↦ (a, b).
- ⟨f_ab⟩ has 19 orbits, and its supports are at most 4.
- By hand, its elements are:
  - id, f_ab, e_ba = f_ab f_ba and l_ab = e_ba f_ab;
  - two families k_{p,q} and m_{p,q} of collapses onto {(q), ⊥}, indexed by pairs (p, q) of ordered pairs, with 7 orbits each;
  - const_⊥.
- Pool 5/6/7: sizes 862/1892/3656 = 2 + 3N + 2N² with N = n(n−1), as predicted.
- Pool 7: no traps or leaks among the 326 elements supported in {0, 1, 2, 3}, which cover every orbit.
- The single top generator of Γ' out of ⌜Q f_01⌝ is the restriction of f_10: it is the (0 1)-action except (0, 1) ↦ ⊥. So Γ'_top ≅ N', with ⋆_ab = (a, b).
- In the recursive call at μ = (1, 1), Γ'_top goes through §6 (harmless enumeration tags), §5 (h† = id, since h is canonical) and Factorisation (k = 0). It arrives in §4 as N'.

## 6. General form of the obstruction [P]

**Statement.** If ⟨Δ⟩ (as in the Setting) contains a non-identity permutation action [π]_Y, then every finitely supported transport produces a trap and a leak in M.

**Proof.**
- Conjugate by a σ that moves the atoms moved by π outside C. Equivariance gives [π^σ]_{Y^σ} ∈ ⟨Δ⟩ with π^σ ∈ Aut_C.
- By Lemma T, M ∋ [π^σ]_X. Pick an atom c it moves and a generic x ∈ X with supp(x) ∩ supp(π^σ) = {c}; such x exists since dim ≥ 1.
- Then x moves to a generic point, and (x, C) witnesses a trap and a leak. □

**When is a permutation action canonical?** [π]_Y is canonical whenever π moves only atoms of supp(Y) ∪ supp(Y^π), since π is then a legal choice in Def. 8.

**Consequence for (a3).** In a trapless ⟨Δ⟩, a component that carries a supp(X)-supported family of isomorphisms contains no such [π]_Y with π ∈ Aut_{supp X} \ {id}. (Apply Lemma T with b = u.)

## 7. Reading (a2): rebasing [P, C]

Phi_reb(f) = x ↦ ((x^{X→Y}) f)^{Y'→X}, a partial map.

- **For canonical f** it is the identity on Gen_{supp Y ∪ supp Y'} X, by Lemma 9(a, b).
- **In E1 and N'** it is exactly the partial identity on {(a0, b0, y) : y ∉ supp Y ∪ supp Y'}. This was checked for all 84 morphisms, pool 7.
- **Composing as partial maps:** the products are partial identities on cofinite sets with unbounded supports, so the result is orbit-infinite.
- **Extending by the identity:** you get id and forget f.
- Either way the information in a canonical morphism sits on X \ Gen_{supp Y'} X, where rebasing is undefined. That is exactly the part that §4's X/Z keeps.

## 8. What does work [P unless marked]

**(a3), isomorphisms in a component.**
- *Hypotheses.*
  - K is the set of objects reachable from X. Reachability is symmetric by the finitary-π trick of Lemma 14 Step 2, so K is a component.
  - All components are translates of K.
  - There are isomorphisms u_Y ∈ ⟨Δ⟩(X, Y), with inverses in ⟨Δ⟩, for Y ∈ K, the family supp(X)-supported and u_X = id.
- *Conclusions,* with Phi(f) = u_Y f u_{Y'}^{-1}:
  - Phi(Δ ∩ K) is supp(X)-supported and orbit-finite.
  - ⟨Phi(Δ ∩ K)⟩ = End_{⟨Δ⟩}(X), so it is trapless and leakless.
  - If it is orbit-finite, so is ⟨Δ⟩, because supp(u_Y) ⊆ supp X ∪ supp Y.
- *Proof.* For an endomorphism h = f_1 ⋯ f_n of X, Phi(h) = h = Phi(f_1) ⋯ Phi(f_n), as u_Y^{-1} u_Y = id. The rest is as in §1(d).
- *Where it holds.* In the §4 running example ⟨Δ⟩ is a thin connected groupoid of bijections [C, pool 6: 14400 morphisms, thin, all 120 objects reachable], so u_Y = the unique morphism X → Y works and M = {id}.
- *Where it fails.* In N' there are no isomorphisms.
- *Idempotent variant.* The "Green" variant with u v = e idempotent computes f_1 e f_2 e ⋯ instead of f_1 f_2 ⋯, so it is not a reduction.

**Component-wise transport.**
- ⟨Δ⟩ is orbit-finite iff the full subcategory on K is, and that subcategory is anchored at supp(X). So one may transport inside K only.
- **Finite components.** K is finite iff every object of K has support exactly S = supp(X).
  - Take b_Y = [π_Y]_X with π_Y ∈ Sym(S), so π_Y fixes the atoms outside S.
  - Canonical morphisms between objects with the same support compose to canonical ones (Lemma 9(b)), and [π]_Y is canonical. So every element of M is canonical.
  - **In dimension 1 a canonical endomorphism is never a trap or a leak**: it fixes every point not supported by supp(X), and the remaining points form singleton orbits.
  - So in finite components of dimension 1, (a1) inside the component works.
  - E1 and N' are of this kind: with b_{N_10} = [(0 1)], M = {id} resp. {id, ε} [C, pool 7].
- **Dimension ≥ 2 finite components** [O]. Canonical endomorphisms can then be traps on lower-dimensional orbits, for example a transposition on the A-part of A ⊔ A^(2).
- **Infinite components without an isomorphism family** [O]. Here Lemma T still bites whenever the component contains a permutation action by some π ∈ Aut_C. I have no example of a trapless one.

**An honest monoid encoding exists but raises μ** [P].
- E = {(Y, y)} ⊔ {⊥}, with f extended by "everything else ↦ ⊥", as in `named.py`.
- It is equivariant and preserves traps, leaks and orbit-finiteness both ways. But μ(E) = (dim X + |supp X|, ·), so it cannot be used inside the induction.

## 9. Side remark: the canonical choice τ can fail where a good choice exists [C]

**Setting.**
- τ_{X,Y} is the permutation that sends supp(X) → supp(Y) via any π with X^π = Y, and closes the chains up into cycles. The family τ is supp(X)-supported.
- R_a = A × {a}, Δ = {r_ab : (x, a) ↦ (x, b)}. This is a thin groupoid, coherent and canonical.

**Results.**
- With b = τ, Phi(r_12) is the 3-cycle (0 1 2) on the first coordinate: a trap and a leak. M = Sym(P) on the pool (5040 elements, pool 7).
- With b_Y = r_{0a}, M = {id}.
- So the transport has to come from the category; there is no canonical one.

## Scripts

All are pure Python 3, with one run at a time, under 15 s and 70 MB each. Outputs are saved as `out_*.txt`.

| file | what it does |
| --- | --- |
| `pool.py` | Exact engine on a pool of n atoms: permutation action, least support (via a fresh atom), Fixing Lemma (a)(iv), and a trap/leak search with witnesses supp X ⊆ A ⊆ supp f. It prints "UNDECIDED" when the pool is too small. |
| `sanity.py` | Checks `pool.py` on the margin examples: del_a and (a b) are traps and leaks, h_a and const_a are neither. |
| `transport.py E1\|Np n k` | Part A: ⟨Δ⟩ is canonical and trapless. Part B: all invariant bijections for the C-orbit of N_cd (C = {0..k-1}), with Phi(s_cd) and its trap or leak witnesses, including A = C. Part C: the τ-family's M and its orbit counts. Part D: reading (a2). |
| `monoid_origin.py Q1\|Q2 n` | Closure of ⟨f_ab⟩ against the formula, the trap/leak search, and the top and low generators of Γ'. |
| `running_L.py n` | The §4 running example is a thin connected groupoid of bijections. |
| `componentwise.py n` | Transport inside the component of X, for E1 and N'. |
| `remark_tau.py n` | The R_a groupoid under τ versus r_{0a}. |

**Truncation.**
- Generic copies need fresh atoms. Every trap check states the pool, and a check that cannot be decided is reported, not assumed.
- E1 and N' results are given at pools with ≥ 3 atoms outside C ∪ {c, d}. The pool-6 run of E1 shows one artefact (4 instead of 2 invariant bijections), which does not affect the conclusion.
- Proofs, not pools, carry all the "for every C" statements.
