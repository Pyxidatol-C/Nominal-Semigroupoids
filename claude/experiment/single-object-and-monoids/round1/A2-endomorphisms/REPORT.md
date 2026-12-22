# A2: approach (b), keep only End(X)

Notation.
- End(X) = hom_<Sigma>(X, X), a supp(X)-supported monoid.
- A *first-return word* at X is a word from X to X with no intermediate object equal to X.
  L(X) is the set of morphisms of the first-return words at X.
- Sigma_{-X} = the generators whose domain and codomain both differ from X.
- In §7, O_f = <Xf>^(X,f,Y), and rho_f(k) = k restricted to Xf.
- Delta = the §4 running example (the restrictions L_abc -> L_a'b'c' of q_a'b'c' with a' = b).

## Verdict

(b) cannot be inserted at any stage without a category-level argument as strong as the one it replaces.
- **(b1) is circular.** L(X) is the natural generating set of End(X), and it has the right Morley's, mu(X).
  But L(X) is bounded only if the paths that avoid X are bounded. That is the category problem again, at the same mu, and no longer anchored.
- **(b2) is true, but only via Theorem 7.** End monoids can be blind to hom-sets (Example 2).
  The one direct argument works where return maps are injective or surjective. In §4 that is the generic part, and this is exactly Lemma 14 Step 2.
  On the non-generic part, returns lose information (Examples 1 and 2), and the notes need Delta' and the IH there.
- **What a single object would buy is real** (R7): in §4, Claim 11's remaining case becomes a 6-line trap, and Def 8, Lemma 9 and Lemma 14 Step 2 go.
  But (b) cannot get there.

## Results

**R1 (proved). (b2) holds, but its only known proof is Theorem 7.** For equivariant orbit-finite Sigma, the following are equivalent:
- (i) <Sigma> is orbit-finite;
- (ii) End(X) is orbit-finite for every object X (equivalently, for one X per orbit, since End(X^pi) = End(X)^pi);
- (iii) <Sigma> is trapless and leakless.

Proof.
- (i) => (ii): End(X) is a supp(X)-supported subset of <Sigma>.
- (ii) => (iii): a trap or leak f lies in End(dom f). The proof of Lemma 6 composes only conjugates f^pi with pi in Aut_A and A ⊇ supp(X), and these stay in End(X).
  So End(X) has unbounded supports, while finitely many supp(X)-orbits would bound them.
- (iii) => (i): Theorem 7.

So "End orbit-finite => category orbit-finite" adds nothing to Theorem 7. A monoid-only induction would need a direct proof of it.

**R2 (proved). (b1): first-return loops.**
- Cutting a word at its visits to X factors it uniquely into first-return words, so L(X) generates End(X).
- L(X) is supp(X)-supported, and mu(L(X)) = mu(X).
- L(X) is orbit-finite iff its supports are bounded (Lemma 1's proof, with supp(X)-orbits in place of orbits).
- Sufficient condition: L(X) ⊆ Sigma(X,X) ∪ Sigma(X,-) <Sigma_{-X}> Sigma(-,X), so L(X) is orbit-finite once <Sigma_{-X}> is.
- But Sigma_{-X} has the same mu as Sigma whenever X is not equivariant, since X's orbit-mates stay. It is only supp(X)-supported, and it is not anchored: for X = X_a, the object X_b has supp = {b}, which does not contain a.
  So bounding L(X) is the original problem, in a harder form.
- The one easy case: X equivariant, and all other objects of lower mu. Then the IH applies to Sigma_{-X}.
  In §7 this fails as soon as f is not equivariant: supp(O_f) ⊇ supp(f), so the orbit of O_f is then infinite.
- Claims 11-12 do not help. They need canonical action, so they live in §4, and there Claim 12 already bounds all of <Delta>, not just L(X).

**R3 (proved; computed). (b1) at §7 on the notes' own example.** Let Sigma be a monoid on one equivariant X, so Gamma' is complete. Then, since tags determine paths (line 2411):

    hom(O_f, O_g) = { rho_f(w g) : w a word over Gamma }   (plus id if g = f),
    End(O_f)      = {id} ∪ { rho_f(w f) : w a word over Gamma },
    L(O_f)        = { rho_f(w f) : w a word over Gamma \ {f} }.

Take Sigma = {q_abc} (§7 margin), so Gamma = Sigma and f = q_abc.
- L(O_f) contains rho_f(p q_abc) for every Delta-word p from L_abc to some L_xay that avoids L_abc in between.
  Its last step L_xay -> L_abc is a bijection.
  So, by R4 (a), bounding L(O_f) bounds the composites of all these Delta-words: §4's problem on the category <Delta>, with one orbit of objects, all of them strong.
- In this example those composites are known because <Delta> is the indiscrete groupoid (R6). In general one needs Claim 12.
- Computed (pools of 4, 5, 6 parameter atoms + 1 fresh): L(O_f) = End(O_f), with 53, 106, 187 elements. Even id_{O_f} is the morphism of a first-return word, a Delta-loop.

**R4 (proved). The direct half of (b2): injective or surjective returns.** Let X -f-> Y and Y -g-> X.
- (a) If g is injective, then supp(f) ⊆ supp(f g) ∪ supp(g), because graph(f) = {(x, y) ∈ X × Y : x(fg) = yg}.
- (b) If g is surjective, then supp(f) ⊆ supp(g f) ∪ supp(g), because graph(f) = {(yg, y(gf)) : y ∈ Y}.

Corollary (proved, no Theorem 7): if every generator is injective (or every generator surjective) and every End(X) is orbit-finite, then <Sigma> is orbit-finite.
- Cut a path into maximal segments whose objects reach each other both ways.
- Within one orbit, hom(X,Y) ≠ ∅ implies hom(Y,X) ≠ ∅, by the loop completion of Lemma 14 Step 2 (which does not need strongness).
  So strictly increasing reachability classes along a path lie in pairwise distinct orbits, and there are at most #(orbits of objects) segments.
  Consecutive segments are joined by single generators.
- For a segment X -f-> Y, use a return g_0 in hom(Y,X): choose one per orbit of pairs and transport it by conjugation, so |supp(g_0)| ≤ K.
  Then (a) gives |supp f| ≤ N_End + K, where N_End bounds supports in all End monoids (finitely many orbits of objects).

Remark (proved): Lemma 14 Step 2 is (b) restricted to the generic part. The return g_B maps the generic part of Y onto that of X by rebasing.
So x f = y (g_B f) for y = x^{X->Y}, and g_B f fixes y by Step 1.

**R5 (proved; computed). Recovering hom from End fails where returns lose information.**
- *Example 1: the loop completion forgets f.*
  - Objects: X_a = {a} × ({1,2} × A ⊔ {⊥}).
  - Generator d_abc moves level 1 of X_a to level 1 of X_b, sending (a,1,c) to ⊥; it sends level 2 to ⊥.
  - Generator s_ab sends (a,1,x) to (b,2,x), and level 2 to ⊥.
  - For f_H = d_{a b_1 h_1} d_{b_1 b_2 h_2} ... d_{b_{k-1} b_k h_k} s_{b_k b} : X_a -> X_b with H = {h_1, ..., h_k}: it sends (a,1,x) to (b,2,x) for x ∉ H and everything else to ⊥, so supp(f_H) = {a,b} ∪ H. Yet for **every** pi with a^pi = b, f_H f_H^pi is constant ⊥.
    Hence so is the whole completion f f^pi ... f^(pi^(e-1)), with support {a}.
    The reason: f_H lands in level 2, which every generator kills. So f_H g is constant ⊥ for every g in hom(X_b, X_a).
    The same holds for g_B in both orders, since g_B also lands in level 2.
  - So the support of the loop does not bound supp(f). (Here <Sigma> is orbit-infinite: the d-loops are del-type traps, consistent with R1.)
  - Computed for |H| = 1..4, with pi = (0 1), and with generic pi for |H| ≤ 2.
- *Example 2: End is blind to hom, in an orbit-finite, trapless, leakless category.*
  - Objects: X_a = {a} × (A ⊔ {⊤, ⊥}).
  - Generators: t_abc : X_a -> X_b, with (a,c) ↦ ⊥, the other line points ↦ ⊤, and ⊤, ⊥ ↦ ⊥ (a, b, c distinct).
  - Every composite of ≥ 2 generators is constant ⊥. So End(X_a) = {id, const_⊥}, which is trapless and leakless, since const_⊥ fixes only ⊥.
  - hom(X_a, X_b) ⊇ {t_abc : c ∉ {a,b}}, an infinite set, and (f g, g f) is the same for all f in it and every return g.
  - So f ↦ (fg, gf)_g is constant on the infinite set hom(X_a, X_b): a direct (b2) cannot bound hom from End and the returns alone.
    Here the bound comes from "length ≥ 2 is constant", which End cannot see.
  - Computed in a pool of 6 + 1 atoms.

**R6 (computed; the formula is the margin's). §4's running example is the indiscrete groupoid.**
- In a pool of 6 parameter atoms + 1 fresh atom, with 120 objects L_abc:
  - all 14400 hom-sets are nonempty, with exactly one morphism each, a bijection;
  - every End(L_abc) = {id};
  - the margin formula (lines 1016-1021) holds everywhere.
- Random self-avoiding walks found first-return words at L_012 for 118 of the 119 lengths 2..120, through pairwise distinct objects; all compose to id.
- So End carries no information here: all content is in non-returning words.
- Words need not revisit any object, so Factorisation cannot cut at "returns to the same object".
  Its K comes from the finitely many †-values, while there are infinitely many objects.

**R7 (proved). What a single object buys in §4.** Let M = <Delta> be a monoid on one X, every element of which fixes Gen_∅ X (canonical = fixes generic points). Then:
- **k ↦ k/X is a monoid homomorphism.** If xk is generic, then x k k' = x k, and both sides send ⌜x⌝ to ⊥; the other case is immediate. So <Delta'> = {k/X : k ∈ M}.
- **Claim 11's remaining case is immediate.** Suppose h = k/X is witnessed by (⌜x⌝, A) and ⌜x⌝h = ⊥, i.e. xk ∈ Gen_∅ X.
  - Pick y ∈ Gen_{supp h ∪ supp k} Orbit_A(x). Then ⌜y⌝ is a generic point of Orbit_A(⌜x⌝) avoiding supp h, so ⌜y⌝h = ⌜y⌝ ≠ ⊥ (condition 1 for h).
    Hence yk = y, and k generically fixes Orbit_A(x) (Fixing Lemma (a)(iv)).
  - xk ≠ x.
  - Orbit_A(xk) ⊆ Gen_∅ X, which k fixes pointwise.
  - So k itself is a trap witnessed by (x, A). No pi, no A_+, no g = (f_{i+1}...f_n) f^pi (f_1...f_i).
  - The other case, ⌜x⌝h ≠ ⊥, is the Transfer Lemma as in the notes.
  - Example: X = A ⊔ A^(2), k_ab : a ↦ (a,b). Then k_ab/X is del_a, and k_ab is the trap.
- **No rebasing.** Def 8, Lemma 9 and Lemma 14 Step 2 are not needed. Claim 12 keeps the exit sets and NSOP, but loses the rebasing stage.
- In the monoid case §6, §5 and §4 never leave the one object: the nominalisation of an equivariant X is one object, Delta_{X†} ⊆ End(X), and Delta' is a monoid on X/X. Only §7 makes a category.

**R8 (proved). Gluing Gamma' into one set does not give a monoid of lower mu.** For Sigma = {q_abc}:
- the untagged union of the images is ∪ L_abc = A^(2), with the full mu;
- the tagged union ⊔_f O_f contains (b, x) tagged by q_abc, with support {a, b, c, x}, so its dim is 4 > 2.

## (b3): where (b) could go

| Stage | What (b) would buy | What blocks it |
| --- | --- | --- |
| After §7, on Gamma' (monoid case: Gamma' complete) | A monoid-only induction: §6 gone, §4 as in R7, and the IH only for supp(X)-supported monoids (End(X) is anchored automatically) | (b1): L(O_f) = rho_f(words over Gamma \ {f}, then f) is the category problem at the same mu (R2); in the §7 example it contains the composites of <Delta> (R3). (b2) at mu(Gamma'): no direct proof. End can be blind to hom (Ex. 2), and Gamma''s generators are restrictions of low maps, so R4 does not apply. Gluing does not help (R8). |
| §5 Factorisation blocks Delta_{X†} | §4 on one object (R7) | In the monoid case the blocks are already endomorphisms of X, so nothing to gain. In the category case the blocks run between different objects of one orbit. K counts †-values, which are finitely many; objects are not, and words need not revisit any object (R6). |
| §4 | R7 | Reaching a monoid needs (b1) and (b2) for <Delta>. Claim 12 is already that argument done correctly: rebasing (R4 on the generic part) plus Delta' and the IH on the rest. |

## Conjectured
- In general, no proof of (b2) avoids handling the non-generic part by a lower-mu quotient, i.e. Claims 11-12 or Theorem 7.
  This is supported only by R4, R5 and R6, not proved.

## Scripts (pure Python 3; this folder)
- `delta_end.py` (4 s) checks R6.
  Parameters lie in a pool of 6 atoms, and points use 1 extra fresh atom. That fresh atom makes the tables exact for morphisms with parameters in the pool.
  Longer words with more atoms are covered by the margin formula, not by the computation.
- `loss_examples.py` (< 1 s) checks R5, with the same pool convention.
  Supports are computed exactly: z ∈ supp(m) iff conjugating m by (z fresh) changes m.
- `gamma_prime_q.py n` checks R3 for pools of n = 4, 5, 6 parameter atoms + 1 fresh (n = 6 takes 15 s).
  The pool sizes say nothing about whether <q_abc> is orbit-finite: supports reached the pool size each time, so this was not tested.
