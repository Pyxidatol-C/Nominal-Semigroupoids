# Round 3 (2026-12-21, Claude alone, no agents)

Status: hand proofs, not reviewed by anyone else. The examples and the quotient's invariance were checked on finite pools.
Notation as in v5: x(fg) = (xf)g, and #_B X is the set of B-generic points.

## 1. Example in find-out mode: the flipping automaton

X = A ⊔ A^(2), one equivariant object of dimension 2. Reading a:
δ_a : (x,y) ↦ (y,x), b ↦ (b,a) for b ≠ a, a ↦ a.

1. All δ_a are top. They swap the two elements of X†, so the blocks are the words δ_a δ_b.
2. Test (Lemma 14, Step 1): does every block fix every pair? Yes, so blocks act canonically.
3. X/X = A ⊔ {⊥}, of dimension 1. δ_aδ_a gives h_a (a ↦ a, the rest ↦ ⊥); δ_aδ_b with a ≠ b gives const_⊥.
   They generate {id, h_a, const_⊥}: no trap.
4. Exit sets: ∅, then A∖{a}, then A. At most two exits, so orbit-finite.
   In fact 7 orbits: id, δ_a, δ_aδ_a, and four of dimension 2 (pool sizes 4n²−2n+1, `autos.py`).

Twins (`twins.py`):
- *Fails at 2.* δ'_a flips only the pairs not containing a. δ'_aδ'_b (a ≠ b) fixes generic pairs, but (a,c) ↦ (c,a) for c ≠ b.
  It is a trap witnessed by ((a,c), ∅).
- *Passes 2, fails at 3.* q_ab : flip every pair, a ↦ (a,b), fix the other atoms. Blocks fix all pairs.
  q_ab q_ab is a ↦ (b,a), so its quotient is del_a on A ⊔ {⊥}: a trap, which lifts to q_ab q_ab, witnessed by (a, ∅).

## 2. (b): the disjoint union

Let X^ = {(X,x) : X an object, x ∈ X} ⊔ {⊥}, and let f : X → Y act by (X,x) ↦ (Y,xf), everything else ↦ ⊥.
This is a monoid on one equivariant object. It is trapless/leakless, and orbit-finite, iff the category is.
But dim X^ counts the atoms of supp(X) too (4 instead of 1 for L_abc), so μ goes up and §7's induction breaks.
So categories are needed only for the measure.

## 3. (b): End(X) orbit-finite ⇒ category orbit-finite, without Theorem 7

*No argument with composition alone.* Objects: atoms. Generators a → b for a ≠ b. A word visiting an object twice is zero.
Every End(a) = {id, 0}, but hom(a,b) is orbit-infinite.

*Two-sided lemma.* Suppose hom(X,Y) and hom(Y,X) are nonempty, and End(X), End(Y) have supports of size ≤ M.
Put S = supp(X) ∪ supp(Y). There is a K, not depending on f, such that for every f : X → Y:
1. f modulo ~ has support ≤ K, where y ~ y' iff yg = y'g for all g : Y → X with supp_S(g) disjoint from supp(y,y');
2. f restricted to R has support ≤ K, where R = {yt : t : Y → X with supp_S(t) disjoint from supp(yt)}.

*Proof of 1.* ~ is supported by S. It is transitive: rename g away from the middle point, fixing the outer two.
- For g : Y → X let D_g be the set of pairs separated by the S-conjugates of g fresh for the pair.
  D_g is S-supported, so there are finitely many. Hence g_1..g_k give all of them (k bounded uniformly).
- Let c ∈ supp(f mod ~) ∖ S, and d fresh. Some x has xf ≁ xf^(c d). Choose such an x_c for each c.
- Take one conjugate of each g_i, fresh for f, all x_c, all d.
  Some g_i has x_c f g_i ≠ x_c f^(c d) g_i = x_c (f g_i)^(c d). So c ∈ supp(f g_i), as d is not in it.
- f g_i ∈ End(X), so |supp(f mod ~)| ≤ kM + |S|.

*Proof of 2.* Dual, with t_i f ∈ End(Y): if x = yt and xf ≠ xf^(c d), then y(tf) ≠ y(tf)^(c d). ∎

*Corollary.* If within a component generic returns separate points (e.g. some injective g : Y → X), the implication holds directly.

**Solved in `../round4/README.md`**: the implication holds in general. The rest of this section is superseded.

*Open.* Points x outside R whose image is told apart from another only in a way that every generic return forgets.
Also open: that End(X) is orbit-finitely generated, which the IH would need.

## 4. Side result: a strictly functorial X/Z

S_Z(Y) = {y : some z ∈ #_∅ Z has yh = z for ALL h : Y → Z in ⟨Δ⟩}. Collapse S_Z(Y) instead of #_{supp Z} Y.
Here Y, Z are in one component.
- yf ∈ S_Z(W) for y ∈ S_Z(Y) and f : Y → W, so (f/Z)(g/Z) = (fg)/Z. `quotient.py`: invariant in three categories, while #_{supp Z} Y is not.
- It contains #_{supp Z} Y, so Claim 10 is unchanged. Claim 12 is unchanged, with "rebasing" read as "the unique map".
- Claim 11: if ⌜x⌝h ≠ ⊥, Transfer. If ⌜x⌝h = ⊥, then f generically fixes Orbit_A(x), x ∉ S and xf ∈ S.
  By the dichotomy in `../q1-leak-to-trap-idempotent.md`, either x g_{4N} = x or g_{4N} = f f^{π_2}⋯f^{π_{4N}} is a trap.
  But x g_{4N} ∈ S, as S is A-supported and invariant. So it is a trap.
- This closes case (★) of `git show 7a1ed03:claude/quotient-alternatives/2-other-constructions.md` §4 (the similar collapse F).
- Later the same day: a shorter proof of the dichotomy (keep/overwrite coordinates, h = e_0 e_1 e_2), written up as the
  "No return" lemma in `../../section4-monoids/`, and tested by `escape.py` there.
