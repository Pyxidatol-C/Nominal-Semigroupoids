# Question 1, natural-automaton angle: a dimension-2 running example for §§4-6 (one equivariant object)

Notation: 𝔸 is the set of atoms; A is a finite set of atoms (a witness set); the notes compose left to right, x(fg) = (xf)g.
Each claim is marked [proved], [computed] (script and size given) or [conjectured].

## 1. The example

**States.** X = 𝔸 ⊔ 𝔸^(2): one register filled (b), or two registers filled ((b,c), with b ≠ c).

**Letters.** For a ∈ 𝔸, the map δ_a : X → X
- flips every full register: (b,c) ↦ (c,b);
- fixes a;
- stores any other letter as the second register: b ↦ (b,a) for b ≠ a.

Σ = {δ_a : a ∈ 𝔸} is a single orbit. The automaton keeps the first two distinct letters and flips them at every later letter.
Started in the empty state ⊤ (see below), after reading b^k c u (k ≥ 1, c ≠ b) it is in (b,c) if |u| is even, and in (c,b) if |u| is odd.
- An initial state ⊤ with ⊤ ↦ a can be added: still 7 orbits, but X/X gains ⊤ and h_a below gets ⊤ ↦ a.
  I recommend leaving ⊤ out, so that X/X is exactly the object of §1.
- Salvage: δ_a = s e_a [proved, by inspection].
  Here s is the swap of the §5 example, and e_a (b ↦ (b,a) for b ≠ a, everything else fixed) is the e-type "store" map.
  So this is the §5 example with the point ⊤ replaced by a line.
  That replacement is what breaks the cycle: the lower part L = 𝔸 is now infinite.

## 2. Seeing "trapless and leakless" without computing ⟨Σ⟩ (R2) [proved]

Let M_0 be the set of finitely supported f : X → X such that
1. f acts on 𝔸^(2) either as the identity or as the flip, the same on every pair; and
2. either f fixes every letter, or f sends all but finitely many letters into 𝔸^(2).

The reader sees δ_a ∈ M_0 directly from the definition: δ_a flips every pair and stores every letter except a.

- **M_0 is closed under composition.** Clause 1 is clear.
  For clause 2: pairs stay pairs, so once a factor stores cofinitely many letters, the composite does too.
  A composite of letter-fixing maps fixes every letter.
- **No element of M_0 is a trap or a leak.** Both need a witness (x, A) such that xf ≠ x and f generically fixes Orbit_A(x). We check each kind of x.
  - x a pair: f fixes a pair, so by clause 1 it fixes all pairs, and xf = x.
  - x a letter in A: Orbit_A(x) = {x}, so xf = x.
  - x a letter outside A: Gen_{supp f} Orbit_A(x) = 𝔸 \ (A ∪ supp f) is infinite and is fixed pointwise.
    So f is not of the storing kind, and by clause 2 it fixes every letter, including x.
  - x = ⊤ (if present): Orbit_A(⊤) = {⊤}, so xf = x.
- **M_0 is orbit-infinite.** For a finite B ∋ b_0, let f_B fix B and all pairs, and send each c ∉ B to (c, b_0).
  Then f_B ∈ M_0 and supp(f_B) = B.

So by Theorem 7, every orbit-finite equivariant Σ ⊆ M_0 generates an orbit-finite monoid; since M_0 itself is orbit-infinite, this is not automatic.
Read as automata, the two clauses say two things.
- One-register states are either all left alone, or almost all stored: no letter waits for one particular stored letter to recur. (Waiting is the del_a trap: "the first letter appears again".)
- A full register is blind to which letter is read. (Reacting to the letter is what the siblings in §4 below do.)

Honest caveat [proved]: for Σ ⊆ M_0 a direct proof is also short.
After the first letter f_1, only the finitely many letters of supp(f_1) are still unstored.
That is exactly Claim 12's exit-set argument, so the run below is the natural proof rather than a detour.

## 3. The run of the proof (R3, R5) [proved by hand; every item also computed, see §5]

**§7 and §6.** Every δ_a is top: it permutes the generic part 𝔸^(2). X is equivariant, so nominalising changes nothing.

**§5.**
- X^† = {in order, reversed}, as in the notes' margin. The dagger of δ_a is the swap, and that of a word w is swap^|w|. So G = Z/2.
- Factorisation: K = 2, ⟨Σ⟩_{≤1} = {id} ∪ Σ, and at k = 1 the blocks are Δ_{X†} = ΣΣ = {δ_a δ_b}. They form two orbits:
  - δ_a δ_a: c ↦ (a,c) for c ≠ a; fixes a and every pair;
  - δ_a δ_b (a ≠ b): c ↦ (a,c); a, b ↦ (a,b); fixes every pair.
- A word factors as a_1 · (a_2 a_3)(a_4 a_5) ⋯ · (at most one last letter).

**§4.2.** Both blocks fix every pair, so they already act canonically: Lemma 14 has nothing to do here. The siblings in §4 below show what it catches.

**§4.1.**
- X/X = 𝔸 ⊔ {⊥}, the running object of §1.
- (δ_a δ_a)/X = h_a, the notes' own map from the margin of Def 4: it sends 𝔸 \ {a} to ⊥ and fixes a and ⊥.
- (δ_a δ_b)/X = k_⊥, the constant map to ⊥.
- So Δ' = {h_a} ∪ {k_⊥} (two orbits), and ⟨Δ'⟩ = {id, h_a, k_⊥} (three orbits), since h_a h_b = k_⊥ for a ≠ b.
- μ(Δ') = (1,1) < (2,1).
- Claim 11: h_a and k_⊥ move every generic letter, so ⟨Δ'⟩ is visibly trapless and leakless.
- The IH on Δ':
  - Both generators are low, with images {a, ⊥} and {⊥}. So §7 runs with Σ'_top = ∅ and Γ = Δ'.
  - Γ' consists of the restrictions between the tagged images ⌜{a,⊥}⌝^{h_a} and ⌜{⊥}⌝^{k_⊥}.
    These have dimension 0, so the base case applies.
  - (For question 2: even here, the IH call on the monoid Δ' creates a category with one infinite orbit of objects.)

**Claim 12, on the composite (δ_a δ_a)(δ_a δ_b), i.e. the word aaab.**
- h_0 = id, h_1 = h_a, h_2 = k_⊥, and the exit sets form a chain:
  ∅ = Y_0 ⊊ Y_1 = 𝔸 \ {a} ⊊ Y_2 = 𝔸.
- The fresh letters exit at the first block, c ↦ (a,c). The stored letter a exits only at the second block, a ↦ a ↦ (a,b).
- So the composite is "c ↦ (a,c) for c ≠ a, a ↦ (a,b), pairs fixed", with support {a,b}.
- The number of strict increases is t = 2 = M' − 1: the bound of Claim 12 is attained.
- On (aa)(aa)(ba), a stays until the third block: Y_1 = Y_2 ⊊ Y_3.

**What the run produces.** After h_0 = id, the orbits of h_1, …, h_n run through h_a → k_⊥; they may skip h_a or stop at it.
So every element of ⟨Δ⟩ is one of:
- id;
- c ↦ (a,c) with a fixed;
- c ↦ (a,c) with a ↦ (a,b);
- c ↦ (a,c) with a ↦ (b,a).

That is 4 orbits, with maximal support 2.
The Factorisation then gives ⟨Σ⟩ = ⟨Δ⟩ ∪ Σ⟨Δ⟩, that is 4 + 3 = 7 orbits.
The proof's own bound is 29 for Claim 12 as written, against a true maximum support of 2.

## 4. Siblings for §4.2 (R4): natural, semi-canonical, not canonical

Each sibling changes only what δ_a does to full registers.
Each has trivial dagger, so the Factorisation puts Σ itself into Δ_{X†}.
Each violates clause 1 of M_0, which is exactly what Lemma 14 polices.

| sibling: a full register… | Lemma 14 Step 1 (x_0 a pair containing a, A = ∅) | language it tracks |
|---|---|---|
| flips only when one of its letters is read (the suggested sibling) | x_0 δ'_a = (c,a) is generic: **trap** | the monoid must record the parity of every letter's count |
| keeps its letters in recency order: (b,a) ↦ (a,b) | (c,a) ↦ (a,c) is generic: **trap** | which stored letter was read last (an LRU cache that never evicts); the monoid must record the order of last occurrences |
| forgets the letter just read if it holds it, and is otherwise left alone | (a,c) ↦ c drops to L: **leak** | – |

Each sibling is itself the trap or leak, at word length 1 [computed]. So by Lemma 6 its monoid is orbit-infinite [proved].

## 5. Evidence [computed]

Pure Python. The exact engine `symb.py` works on patterns with no atom pool: a status of "finite" means the closure saturated, so the list of orbits is complete. Its trap/leak search is exhaustive over all orbit representatives.

| check | result |
|---|---|
| ⟨Σ⟩, flagship (with or without ⊤) | finite, **7 orbits**, max support 2, no trap or leak, all representatives in M_0 (`run_monoids.py`) |
| same, independent explicit tables on pools of 3–7 atoms | 7 orbits at every pool size (`pool.py`) |
| daggers | swap on odd words, id on even words (`run_monoids.out`) |
| blocks δ_aδ_b; Δ'; ⟨Δ'⟩ | 2 orbits, both fix every pair; Δ' = {h_a, k_⊥}; ⟨Δ'⟩ has 3 orbits, no trap or leak (`quotient.py`) |
| ⟨Δ⟩ (even words) | finite, 4 orbits as listed in §3 (`blocks_and_census2.py`) |
| exit chain | ∅ ⊊ 𝔸\{a} ⊊ 𝔸 for (aa)(ab), and Y_1 = Y_2 ⊊ Y_3 for (aa)(aa)(ba), on a pool of 7 atoms; letters outside {a,b} behave alike by equivariance (`quotient.py`) |
| siblings | trap / trap / leak at length 1, with A = ∅; supports exceed 5 (`run_monoids.py`); orbits on pools of 3–6 atoms: 11, 15, 19, 23 / 13, 25, 44, 72; the leak sibling on pools of 3–5: 27, 129, 753 (`pool.py`) |

For the siblings, the pool counts grow with the pool size, consistent with orbit-infiniteness, which Lemma 6 proves anyway.

## 6. Limits of one-letter-orbit automata on {⊤} ⊔ 𝔸 ⊔ 𝔸^(2) (trapless and leakless)

1. [proved] In a trapless, leakless top monoid on an equivariant X, every f acts on all of Gen_∅ X by the equivariant permutation σ_f read off from its dagger.
   - Proof: choose translates of f with pairwise disjoint supports, also disjoint from supp(x) ∪ supp(f), and let h be the product of ord(σ_f) − 1 of them.
     Then fh has trivial dagger, so by Claim 20 and Lemma 14 Step 1 it fixes Gen_∅ X; in particular x = x f h.
   - As x = (xf)h and supp(x) misses supp(h), we get supp(x) ⊆ supp(xf); so xf is generic.
     As supp(xf) ⊆ supp(x) ∪ supp(f), it misses supp(h), so xf ∈ Gen_{supp h} X, where h acts as σ_f^{−1}; so xf = x σ_f.
   - Consequence: with one orbit of letters, all δ_a have the same dagger, so G is cyclic.
     With generic part 𝔸^(2), G ≠ 1 exactly when every letter flips every pair. So the flip is forced, not designed.
2. [proved] Δ' has no top part unless no pair is ever reached from 𝔸, so that Claim 12 has no exits.
   - Suppose δ_a fixes the letters other than a. Then it fixes a as well: a ↦ ⊤ would be a leak.
     So no pair is ever reached from 𝔸.
   - Otherwise every nonempty word stores or drops fresh letters. Then each f/X has a finite image on 𝔸, so it is low.
3. [computed] Census of all 1000 top letters δ_a with supp(δ_a) ⊆ {a} on {⊤} ⊔ 𝔸 ⊔ 𝔸^(2) (`census.py`; T = 5; every system was decided):
   - 964 have a trap or a leak, and 36 are orbit-finite. Of these, 16 reach a pair from 𝔸; 8 of the 16 have G = Z/2.
   - None of the 16 has a top block in Δ' (`blocks_and_census2.py`).
   - Up to the choice of storing as (a,b) or (b,a), and whether ⊤ stores, the 8 are the flagship and one variant: "reading the stored letter again empties the register" (a ↦ ⊤).

## 7. Merits, weaknesses, alternatives

**Merits.**
- It is a two-line, single-letter-orbit register automaton over 𝔸.
- M_0 shows that it is trapless and leakless; orbit-finiteness then comes out of the run, together with the list of orbits.
- The flip is the only way to get G ≠ 1 with one orbit of letters (§6, item 1).
- The quotient is exactly the §1 object with the notes' own h_a.
- The exit chain attains the bound of Claim 12.
- The three siblings are natural automata, and they cover both bullets of Lemma 14 Step 1 (trap and leak).

**Weaknesses.**
- Δ' is purely low (unavoidable here, by §6), so the IH is settled at once by §7 and the base case.
- §4.2 and the hard case of Claim 11 do nothing for the flagship itself.
- As for any two-line example, a direct proof of orbit-finiteness exists.
- Without ⊤ the automaton has no initial state.

**Alternatives** (all in M_0, all checked):
- Σ = {s} ∪ {e_a}, an automaton over 𝔸 ⊔ {#} in which # flips the registers: 14 orbits.
  It is the most literal salvage of §5: at k = 0 the Factorisation already gives Δ = {e_a} and Δ' = {h_a}.
  Its cost is a second orbit of letters (`run_monoids.py`).
- The cancelling variant a ↦ ⊤ (with ⊤): 35 orbits, maximal support 4, and ⟨Δ'⟩ has 6 orbits, still all low (`cancel.py`).
  It is a better stress test, since ⟨Σ⟩ cannot be seen at a glance, but it is messier.
- To give Δ' a top part, use data with a label bit, i.e. letters (a,0) and (a,1).
  - (a,0) stores a in the empty state ⊤ and leaves everything else alone.
  - (a,1) stores a as the second register if it differs from the first.
  - Results: 17 orbits, no trap or leak, Δ' ∋ e_a : ⊤ ↦ a is top, and ⟨Δ'⟩ has 9 orbits (`twolabel.py`).
  - But G = 1, so it is no substitute for the flagship in §5.

Files: the scripts and their `.out` logs are in this folder. Run them from here.
