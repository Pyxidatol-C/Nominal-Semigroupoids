# Review of A2 (approach (b): keep only End(X))

## Verdicts

| id | verdict | reason |
| --- | --- | --- |
| R1 | confirmed | Re-derived. (ii) => (iii): the composites f_1 ... f_n in the proof of Lemma 6 have f_i = f^(pi_i) with pi_i in Aut_A and A ⊇ supp(X), so they lie in End(X) and have support of size ≥ n. A supp(X)-supported set with finitely many supp(X)-orbits has bounded supports. |
| R2 | confirmed, with one caveat | The factorisation, the support claim, the inclusion L(X) ⊆ Sigma(X,X) ∪ Sigma(X,-)<Sigma_{-X}>Sigma(-,X), "same mu" and "not anchored" all check. The caveat: "so bounding L(X) is the original problem again" is shown only for that *sufficient* condition. That bounding L(X) *requires* a category argument is shown only in R3's example. |
| R3 | confirmed | The hom, End and L formulas follow from line 2411 (tags determine paths). The R4(a) step is right: every Delta step is a bijection. Recomputed with a different algorithm: 53/106/187 match, plus pools 7 and 8 (below). |
| R4 | confirmed | Both graph identities, the SCC-segment count (distinct SCCs along a path meet pairwise distinct orbits, by loop completion) and the transported return g_0 all check. |
| R5a | confirmed (the facts) | Rechecked through pairwise distinct intermediate objects. It holds only in the order f_H g. For the return g = d_{bac}, g f_H : (b,1,x) ↦ (b,2,x) for x ∉ H ∪ {c} has supp {b,c} ∪ H, so End(X_b) does see H. The category is orbit-infinite, so the example says nothing about (b2) under its hypothesis (the report says so). |
| R5b | confirmed (the facts); the report's inference is overclaimed | End(X_a) = {id, const_⊥}, and (fg, gf) does not depend on f in hom(X_a, X_b). But all supports are ≤ 3, and \|supp f\| ≤ \|supp fg\| + \|supp g\| holds for every pair (computed). So the example refutes only *reconstruction* (f ↦ (fg, gf)_g is not injective) and the R4 inclusion with one fixed g_0. It does not refute a support bound, which the report's "a direct (b2) cannot bound hom from End and the returns alone" suggests. By Theorem 7 no example of this kind can. |
| R6 | confirmed | Recomputed for pools 6+1 and 7+1. Proved by hand too: the margin formula (lines 1016-1021) follows by induction on the length of the composite. First-return loops of every length k+1 ≥ 2 through distinct objects: L_abc -> L_{b c_1 d_1} -> L_{c_1 c_2 d_2} -> ... -> L_{c_{k-1} a d_k} -> L_abc with fresh c_i, d_i. |
| R7 | confirmed | Re-derived line by line. (kk')/X = (k/X)(k'/X), since k' fixes Gen_∅ X. In the remaining case, (1) Fixing Lemma (a)(iv) gives "k generically fixes Orbit_A(x)", (2) xk ≠ x, and (3) Orbit_A(xk) ⊆ Gen_∅ X is fixed, with A ⊇ supp(X) = ∅. The example k_ab: a ↦ (a,b) on A ⊔ A^(2) has k_ab/X = del_a, and k_ab is a trap witnessed by (a, ∅). |
| R8 | **refuted** (the headline); its two facts are confirmed | ∪ L_abc = A^(2), and the tagged union has dim 4. But in this very example a third gluing gives an equivariant monoid on **A**, of mu (1,1) < (2,1), which is orbit-finite, trapless and leakless, and whose orbit-finiteness bounds <Gamma'>. See Correction 1. |
| C1 | unclear | A meta-statement ("no direct proof avoids ..."), not something a proof or counterexample can settle. Nothing found against it. |

## Corrections the report needs

1. **R8 / (b3) row 1 ("Gluing does not help").** Glue along the transport maps τ_abc : L_abc -> A, (b,x) ↦ x for x ≠ b and (a,c) ↦ b.
   - What τ_abc is (proved): an {a,b,c}-supported bijection, and an equivariant family.
   - The glued generators (proved, by hand): the Gamma' generator O_f -> O_g becomes m_{f,g} = τ_f^{-1} q_g τ_g : A -> A. Let g = q_{a'b'c'} and f = q_abc.
     - If a' = b, then m_{f,g} = id_A.
     - Otherwise m_{f,g} = e_{a', b, z}, the map sending every atom to a' except b ↦ z, with z ∈ {a', b', c}.
   - The monoid they generate (proved): G = {id} ∪ {e_{p,q,r}}.
     - It is closed under composition: e_{p1,q1,r1} e_{p2,q2,r2} = e_{P,q1,R}, with P = (r2 if p1 = q2, else p2) and R = (r2 if r1 = q2, else p2).
     - Every e_{p,q,r} is reached: e_{s,q,t} e_{p,t,q} = e_{p,q,q} and e_{s,p,t} e_{p,t,r} = e_{p,p,r}, for fresh s, t.
     - Supports have size ≤ 3, so G is orbit-finite.
   - G is trapless and leakless (proved). Take an endomorphism e of A with witness (x, A_0).
     - If x ∈ A_0, condition 1 forces xe = x.
     - If x ∉ A_0, condition 1 forces e to fix all but finitely many atoms.
     - So a trap or leak exists iff some non-identity element is cofinitely the identity. Every non-identity element of G has image of ≤ 2 points, so none is.
   - Telescoping: the Gamma' composite along f_1, ..., f_n equals τ_{f_1} (m_{f_1 f_2} ... m_{f_{n-1} f_n}) τ_{f_n}^{-1}, so it has support ≤ 9. Hence G orbit-finite implies <Gamma'> orbit-finite.
   - Computed (r8_transport.py, pools 4-7 + 1 fresh; r8_compare.py, pools 4-6 + 1 fresh): G has max support 3, no traps or leaks, and G = {id} ∪ {e_{p,q,r}} = τ_f End(O_f) τ_f^{-1}. So End(O_f) is isomorphic to G.
   - Limits (proved): the gluing needs every object of Gamma' to be supp-isomorphic to one equivariant set.
     - This fails for A \ {a}. An {a}-supported bijection maps {a}-orbits onto {a}-orbits, and A \ {a} is one {a}-orbit. So W would equal Orbit_{a}(w) for w the image of some y.
     - For equivariant W, that forces Orbit_∅(w) = Orbit_{a}(w). This is impossible.
       - If a ∈ supp(w), then w^((a z)) for fresh z has a support without a.
       - If a ∉ supp(w), then supp(w) = {y}, so w^((y a)) has support {a}.
       - In both cases the new element's support differs from that of every element of Orbit_{a}(w) on whether it contains a.
     - In general, "illegal" composites m_{f,g} m_{f',g'} with g ≠ f' may also create traps. This is not checked; it is the user's approach (a), so pass it to the (a) agent.
   - So the table's "gluing does not help" is false for the notes' own §7 example. The (b1)/(b2) verdicts on End are not affected.
2. **R5b's inference.** Replace "a direct (b2) cannot bound hom from End and the returns alone" with "End and the returns do not determine f, and the R4 inclusion with a fixed g_0 fails". Computed: f = t_01c with c ≠ 2 is not contained in supp(fg_0) ∪ supp(g_0f) ∪ supp(g_0) for g_0 = t_102, while the size bound holds.
3. **R5a.** Say that only the order f_H g (and both orders of g_B and of the loop completions) is constant. For general returns, g f_H carries H: computed, max |supp(g f_H)| = 5 (|H| = 1) and 6 (|H| = 2) over 6882 returns of length ≤ 3.
4. **Missing point for (b1) (proved).** If End(X) is orbit-finite, then the first-return loops of length ≤ ℓ generate it, for some ℓ.
   - Proof: pick one word per supp(X)-orbit of End(X), cut it at its visits to X, and conjugate by Aut_supp(X). Conjugation keeps Sigma, the length, and "no intermediate object equals X", since Y^σ = X iff Y = X.
   - So the requested counterexample "End(X) not generated by loops of bounded length" can exist only in orbit-infinite categories. The obstruction to (b1) is producing a bound without Theorem 7, not the existence of one. The report should say this.
5. **Headline.** "(b) cannot be inserted at any stage" is not proved. What is shown is narrower:
   - the natural candidates fail: L(X), loop completion, R4;
   - in the §7 example, L(O_f) contains a same-mu category problem (R3);
   - (b2) has no known direct proof (C1, a conjecture).
   Reword it as "no route found", and drop "Gluing does not help" (Correction 1).
6. **Minor.**
   - "On the non-generic part, returns lose information (Examples 1 and 2)": neither example is a §4 example, since d_abc and t_abc do not act canonically. Adding a top-dimensional component on which every map rebases would make them §4 examples, but this was not checked.
   - (b3) row "§4": Claim 12 uses the canonical action (Lemma 14), not R4 itself.

## Independent checks (pure Python 3, folder review_checks/)

- `r3_restrict.py n`: tracks only maps on L_f, with states (map, last generator). This is a different algorithm from gamma_prime_q.py.
  - |End(O_f)| = |L(O_f)| = 53, 106, 187, 302, 457 for n = 4..8, with L = End and id ∈ L each time.
  - The counts equal 1 + n + n²(n-1).
  - Max support is 4, 5, 6, 6, 6: it **stabilises at 6** for n = 7, 8. This is evidence that End(O_f) is orbit-finite, which the report left untested.
  - Exactness: maps with parameters in the pool send pool points to pool points, and every Aut_pool-orbit of L_f has a representative with ≤ 1 fresh atom.
- `r6_groupoid.py n` (n = 6, 7): every hom-set is nonempty with exactly one morphism, each a bijection, with 0 violations of the margin formula, and End = {id}.
- `r5_check.py` (pool 7 + 1 fresh): checks R5a with pairwise distinct intermediate objects, pi = (0 1) and a 3-cycle. It also checks R5b and the size and inclusion tests of Correction 2.
- `r8_transport.py n` (n = 4..7) and `r8_compare.py n` (n = 4..6): Correction 1.
- Every run took < 25 s and < 60 MB.
