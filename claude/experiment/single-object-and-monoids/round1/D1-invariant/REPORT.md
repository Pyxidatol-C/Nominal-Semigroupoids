# D1 (invariant angle): a running example for §4–6 on one equivariant object

Notation as in the notes: 𝔸 is the set of atoms, ⊤ is the extra point of the §5 example, and ⊥ is the fresh point of §4.1.
Status tags: [P] proved here (proof given), [C] computed (script named), [?] conjectured.

## 1. The example (it extends the notes' own §5 example by one generator)

    X = 𝔸^(2) ⊔ 𝔸 ⊔ {⊤}.   s swaps pairs;  e_bc : ⊤ ↦ (b,c);  p_a : c ↦ (a,c) for atoms c ≠ a.
    Each map fixes every other point.  Σ = {s} ∪ {e_bc} ∪ {p_a}: three orbits, all top.

- μ(X) = (2,1). Gen_∅ X = 𝔸^(2), and L = 𝔸 ⊔ {⊤} has dimension 1 (R1).
- The only change to the notes' current example is that 𝔸 is added to X and p_a is added to Σ.
  With L = {⊤} finite, every map that acts on pairs by id or s has support ≤ 2. That set is orbit-finite, which is why the current example is cyclic by nature [P].

**The invariant (R2).** Let M_0 be the set of endomorphisms f of X with
- (i) f restricted to 𝔸^(2) equal to id or s, and
- (ii) f fixes every atom, or f fixes no atom outside supp(f).

The reader checks each generator against (i) and (ii) at a glance: s is (s, fixes atoms); e_bc is (id, fixes atoms); p_a is (id, moves every generic atom).

- **M_0 is closed under composition** [P].
  - For (i): {id, s} is a group.
  - For (ii): if f and g both fix all atoms, so does fg. If f fixes all atoms and g moves the generic atoms, then fg moves them too.
  - If f moves a generic atom c (c ∉ supp f ∪ supp g), then cf is ⊤, a pair, or a point supported by supp(f). From there g never returns c: g maps pairs to pairs, and it maps any point supported by supp(f) to a point supported by supp(f) ∪ supp(g), which does not contain c.
  - So fg moves an atom outside supp(fg), and by Fixing Lemma (a) it then fixes no atom outside supp(fg).
- **No member of M_0 is a trap or a leak** [P].
  - Both kinds of witness (x, A) need a point x that f moves although f generically fixes Orbit_A(x).
  - But every A-orbit that f ∈ M_0 generically fixes is fixed pointwise. On 𝔸^(2), id fixes everything and s fixes no pair. An orbit of atoms with a fixed generic point forces f to fix all atoms, by (ii). Singletons are generically fixed iff they are fixed.
- **M_0 is orbit-infinite** [P]. For any finite B and any a, the map c ↦ (a,c) for c ∉ B ∪ {a}, fixing everything else, is in M_0 with support B ∪ {a}.
- Hence Theorem 7 says: every equivariant orbit-finite Σ ⊆ M_0 generates an orbit-finite monoid.
  Nothing about ⟨Σ⟩ is computed first. Its orbit-finiteness and its structure come out of the run below; the count of 84 orbits is computed separately.

**The converse: M_0 is exactly the answer for this X** [P].
Let Σ be equivariant, orbit-finite and top. Then ⟨Σ⟩ is orbit-finite iff Σ ⊆ M_0. If Σ ⊄ M_0, one of f, f², f f^π (f ∈ Σ, π fresh) is a trap or a leak.

Proof of ⇒. Let ⟨Σ⟩ be trapless and leakless, and let f ∈ ⟨Σ⟩.
- (i) Being top, f maps the pairs that avoid supp(f) to pairs with the same atoms (Claim 16), uniformly. So it acts on them as id or as s.
  - If it acts as id, f is semi-canonical, so Lemma 14 Step 1 makes it fix every pair.
  - If it acts as s, take any pair x and pick π that moves supp(f) off supp(f) ∪ supp(x). Then g = f f^π ∈ ⟨Σ⟩ is semi-canonical, so g fixes x by Lemma 14 Step 1.
  - If xf is a pair, then x = x g = (xf) s, since xf avoids supp(f^π).
  - If xf is an atom b or ⊤, then x g is supported by {b} ∪ supp(f^π) or by supp(f^π). Neither can carry both atoms of x. So xf = xs.
- (ii) Suppose f fixes the generic atoms but moves a.
  - f² fixes the generic atoms and every pair. Any atom a that f² moves gives a witness (a, ∅): a trap if a f² is an atom, a pair, or ⊤ fixed by f²; a leak if a f² = ⊤ and f² moves ⊤.
  - So f² fixes all atoms, and af = y forces yf = a with y ∈ 𝔸 ⊔ {⊤}. Then (a, ∅) witnesses a trap (y an atom) or a leak (y = ⊤) of f itself.

Lemma 6 finishes the proof.
- Side remark for the open question in the closing margin note: for top Σ on this X, a trap or leak, if there is one, appears at word length ≤ 2.

## 2. The run of the proof on Σ

**§6** is vacuous, since X is equivariant and hence strong.

**§5 (R3).**
- X† = {in order, reversed}. s† is the swap, and e_bc† = p_a† = id, so G = Z/2 and K = 2.
- The blocks are the kernel of the dagger:
  - Round k = 0: Δ_{X†} = {e_bc, p_a}, which generates 14 orbits.
  - Round k = 1: Δ_{X†} adds s e_bc s = e_cb and s p_a s = p'_a : c ↦ (c,a).
  - So the block monoid is ⟨Δ⟩ = ⟨e_bc, p_a, p'_a⟩ = {words with an even number of s}, with 42 orbits [C].
- Because s is an involution that normalises ⟨Δ⟩, ⟨Σ⟩ = ⟨Δ⟩ ⊔ s⟨Δ⟩, giving 84 = 2·42 orbits [C].

**§4.2 (R4).** Every map in ⟨Δ⟩ fixes all pairs. Two siblings, each failing clause (i), are semi-canonical but not canonical:
- u_bc : (b,c) ↦ ⊤ (it undoes e_bc). Lemma 14 Step 1 takes x_0 = (b,c). Since x_0 u_bc = ⊤ ∉ Gen_∅ X, it is a leak witnessed by ((b,c), ∅). It is also a trap, since ⊤ is fixed.
- s_a: swap only the pairs through a. Here x_0 = (a,c) and x_0 s_a = (c,a) ∈ Gen_∅ X, so it is a trap witnessed by ((a,c), ∅).
- Both have dagger id, so they would land in a block. Adding either one to Σ makes ⟨Σ⟩ orbit-infinite [C].

**§4.1 (R5).**
- X/X = 𝔸 ⊔ {⊤} ⊔ {⊥}, up to tags, with ⊥ standing for all of 𝔸^(2). This is the dimension-1 running object 𝔸 ⊔ {⊥} plus a point ⊤, and μ(X/X) = (1,1) < (2,1).
- p_a/X = p'_a/X = h_a, the notes' h_a (it also fixes ⊤).
- e_bc/X = e : ⊤ ↦ ⊥, an equivariant map.
- So Δ' = {e} ∪ {h_a}. Since / is a homomorphism on canonical maps, ⟨Δ'⟩ = ⟨Δ⟩/X = {id, e, h_a, κ, e h_a, e κ}, where κ = h_a h_b (a ≠ b) sends every atom to ⊥. That is 6 orbits [C].
- These 6 orbits record which lower points have exited: none of the atoms, all but one, or all, times whether ⊤ has exited.
- Δ' lies in M_0^(1), the set of maps on X/X that fix every atom or no generic atom. M_0^(1) is exactly the set of trap- and leak-free maps there [P, C], so the class steps down one dimension.

**The IH on Δ'** (μ = (1,1)), via §7:
- e is top, and h_a is low (its image {a, ⊤, ⊥} has μ = (0,3)).
- ⟨e⟩ = {id, e}: (X/X)† is a singleton, e acts canonically, and (X/X)/(X/X) = {⊤, ⊥, ⊥'} is finite, so the base case applies.
- Γ = {h_a, e h_a}. Γ' lives on the tagged finite images, so the base case applies again.

**Claim 11 (and the dimension-1 example).**
- The sibling r_ab : a ↦ (b,a), fixing everything else, fails clause (ii). It is "p_b on a alone".
- Its quotient r_ab/X is exactly del_a, a trap with ⌜a⌝ del_a = ⌜⊥⌝. This is the "remaining case" of Claim 11.
- With one object that case is immediate: r_ab is itself a trap witnessed by (a, ∅), because a r_ab = (b,a) ∈ Gen_∅ X is fixed by every canonical map [P, C].
- So the pair h_a / del_a (fine / trap) lifts to p_b / r_ab.

**Claim 12 (exit chain).** Take the composite p_a e_bc p_a' with a, b, c, a' distinct.
- Y_1 = 𝔸∖{a}, Y_2 = Y_1 ⊔ {⊤}, Y_3 = 𝔸 ⊔ {⊤}, a strict chain of length 3 [C].
- The prefix images h_i in ⟨Δ'⟩ are id, h_a, h_a e and e κ, which lie in four distinct orbits (the NSOP step).
- On Y_1 the composite is c ↦ (a,c). On {⊤}: h_1 fixes ⊤, then e_bc sends it to (b,c). On {a}: h_2 fixes a, then p_a' sends it to (a',a). There is no rebasing stage.
- The longest chain over all composites in ⟨Δ⟩ has length 3, against the bound M'−1 = 5. This is computed [C], and also clear by hand: only three kinds of lower point can exit (the generic atoms, the one atom a that p_a fixes, and ⊤).
- The single-object version of Claim 12's bound is (M'−1)(2N'+N_Δ)+N' = 21. The actual maximum support is 4.

## 3. Brute-force evidence (R7)

All closures used `symb.py`: exact symbolic tables, no atom pool, closure run to completion. Scripts are in this folder.

| check | result | script |
| --- | --- | --- |
| ⟨Σ⟩ | complete, 84 orbits, supports ≤ 4, no trap or leak; dagger (= pairs part) id on 42 orbits, swap on 42 | ex.py |
| ⟨Δ⟩ = ⟨e_bc, p_a, p'_a⟩; ⟨e_bc, p_a⟩ | 42 orbits (all fix every pair); 14 orbits; no traps | ex.py |
| Σ + u_bc, Σ + s_a, Σ + r_ab, and each alone | traps or leaks at word length 1; supports exceed the bound T = 6 | ex.py |
| ⟨Δ'⟩ | 6 orbits, equal to the set of quotients of the 42 orbits of ⟨Δ⟩; no trap; r_ab/X = del_a (trap and leak) | quot.py |
| exit chain | Y_1 ⊊ Y_2 ⊊ Y_3 as stated. Max chain 3: exhaustive over words of length ≤ 4 (parameters 0..3); 10^5 random words of length ≤ 12 (parameters 0..5). Explicit pool 0..7, so at least 2 atoms are always generic | exits.py |
| M_0 has no traps or leaks | all 2260 members with support ⊆ {0,1}: none | m0.py |
| M_0 closed | 246,672 composites (supp ≤ 2)·(supp ≤ 1), over all placements, exhaustive; 28,000 random (supp 2)·(supp 2): all in M_0 | m0.py |
| converse | all 1000 top maps with support ⊆ {0}: the 36 in M_0 generate finite closures with no trap; the 964 outside give a trap or leak at length 1 (532) or 2 (432) | m0.py, m0_rest.py |
| converse, support {0,1} | 1500 random top maps outside M_0: trap or leak at length ≤ 2, all of them. 111 random members of M_0: closures finite with no trap (two of them have 6061 and 6279 orbits, supports ≤ 7) | m0_supp2.py, m0_cap*.py |
| dimension 1 | the maps on 𝔸 ⊔ {⊤,⊥} with support ⊆ {0,1}: trap- and leak-free iff in M_0^(1) (1040 / 240) | extra.py |

Caveats.
- "Closed" and "trap-free" for M_0 are proved; the computations only check them at supports ≤ 2.
- The (supp 2)·(supp 2) closure check is a sample, not exhaustive.

## 4. Honest assessment: what Theorem 7 adds here

Almost nothing beyond organisation. There is a direct proof that ⟨Σ⟩ is orbit-finite for every Σ ⊆ M_0 [P].
- Let N bound supp on Σ, let w = f_1⋯f_n, and let f_k be the first letter that moves generic atoms. If there is none, |supp w| ≤ 2.
- Before f_k, every atom is fixed. At f_k, a generic atom goes to ⊤, to a constant, or to (a,c) or (c,a) with a ∈ supp f_k. After f_k, only finitely many points matter: ⊤, the atoms of supp f_k, and that one constant. Each has an image with ≤ 2 atoms.
- So |supp w| ≤ 3N + 4, and Lemma 1 applies.

This is Claim 12 in disguise: generic atoms exit once and freeze. It needs no induction, because one generic-moving letter collapses the lower part to finitely many points.

What the example does give:
- (a) Trap-freeness is checkable per generator, so the narrative is no longer cyclic.
- (b) The two clauses of M_0 match the two places where the proof catches failures. Clause (i) is caught by Lemma 14 (§4.2), and clause (ii) by Claim 11 through the dimension-1 example (§4.1).
- (c) The full criterion "orbit-finite iff Σ ⊆ M_0" is a statement the reader could not easily guess.

[?] I expect every M_0 whose closure can be checked in a margin note to admit a similar direct bound. A visible closure argument is a monotonicity ("leaving is permanent"), and that also bounds supports. An example where the theorem is indispensable probably needs several lower orbits that circulate equivariantly, for instance two registers each possibly empty, with a "move" map. That breaks R6.

## 5. Alternatives considered

- **Stack variant**: X = 𝔸^(≤2) with ε = ⊤, and Σ = {s, push_a}, where push_a : ε ↦ a, c ↦ (a,c) [C].
  - It has two generator orbits; ⟨Σ⟩ has 14 orbits and the blocks 7.
  - Δ' has 3 orbits (id, an h-like map, κ), all low. The exit chain has length 2 = M'−1, which is tight.
  - It is smaller, but there is no e in Δ' and the IH only goes through §7.
- **X = 𝔸^2 with the diagonal as L** [P, by inspection].
  - X/X = 𝔸 ⊔ {⊥} is exactly the dimension-1 object.
  - But a block map that fixes all atoms is the identity, so Δ' contains collapsing maps only (all low). Too thin.
- **The task's starting point (X = 𝔸^(2) ⊔ 𝔸 ⊔ {⊥}, same M_0)** is the example above, with ⊥ renamed ⊤ to match §5. The Δ' it gives is not all low, since e is top.
