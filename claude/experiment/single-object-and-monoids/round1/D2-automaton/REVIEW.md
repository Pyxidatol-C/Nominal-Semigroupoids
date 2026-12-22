# Review of D2-automaton (question 1, the natural-automaton angle)

Verdict: none of the 12 claims is refuted. All 12 are confirmed: by re-deriving the proofs against Def 4, Def 5, the Fixing Lemma, Claims 11-12, Lemma 14, Claim 20 and Lemma 21, and by my own pool engine, which does not reuse their `symb.py` or `core.py`.
Three statements need a wording fix (C7, C9, C12; see "Corrections").
The example meets R1-R7.
It softens the user's cyclicity gripe but does not remove it (see "Gripe").

Notation: 𝔸 is the set of all atoms, L = X \ Gen_∅ X, and composition is left to right.

## Verdicts

| id | verdict | how checked |
|---|---|---|
| C1 | confirmed | By hand, a word a_1...a_n acts as follows. Pairs are flipped n times. A letter c != a_1 goes to (c,a_1), flipped n-1 times. The letter a_1 goes to (a_1,a_i), flipped n-i times, where i is the first index with a_i != a_1; it is fixed if there is no such i. That gives 7 orbits: id, and 3 + 3 by the parity of n. The pool size is 1+2n+4n(n-1), and my engine gets exactly this, with 7 orbits on pools 3-7 (and 4-6 with ⊤). No trap or leak was found by a search straight from Def 5 (words of length <= 4 over 3 letters, pool 7), with or without ⊤. |
| C2 | confirmed | Proof re-derived. A pair witness meets a nonempty Gen of pairs, so f fixes a pair, hence all pairs. A letter in A has a singleton orbit. For a letter outside A, Gen_{supp f} Orbit_A(x) = 𝔸 \ (A ∪ supp f) is infinite and fixed, so f fixes every letter. ⊤ has a singleton orbit. Closure: pairs stay pairs. Orbit-infinite: the fixed letters of f_B form the set B, which is supp(f_B)-supported, so B ⊆ supp(f_B). |
| C3 | confirmed | X^† has 2 elements and every δ_a^† is the swap, so K = 2. The only odd word equal to a single letter is δ_a^(2m+1) = δ_a, so <Σ>_{<=1} = {id} ∪ Σ. At k = 0, Δ_{X†} = ∅. At k = 1 it is ΣΣ: 2 orbits, both fixing every pair (pool 6). |
| C4 | confirmed | (δ_aδ_a)/X = h_a and (δ_aδ_b)/X = k_⊥ hold by hand and on pool 6, which also gives <Δ'> = {id, h_a, k_⊥}. Both generators are low: their images {a,⊥} and {⊥} have μ = (0,·) < (1,1). In §7, Σ'_top = ∅, so Γ = Δ'. The objects of Γ' are finite (dim 0), so the base case applies. |
| C5 | confirmed | On pool 6: Y = [∅, 𝔸\{a}, 𝔸] for (aa)(ab), and [∅, 𝔸\{a}, 𝔸\{a}, 𝔸] for (aa)(aa)(ba). M' = 3 and t = 2. The bound is 2·2 + 2(2·1+4·2) + 1 + 2·2 = 29. |
| C6 | confirmed | The 4 orbits of <Δ> follow by hand from the block sequence: a ↦ (a,b) when a block δ_aδ_b comes first, a ↦ (b,a) when δ_bδ_x comes first (b != a). On pool 6 the size is 67 = 1+n+2n(n-1), with 4 orbits. The "+3" for Σ<Δ> (the odd words) is a separate count, not given by the Factorisation. |
| C7 | confirmed | Lemma 14 Step 1 by hand: x_0 = (a,c) with A = ∅. My Def 5 search finds trap, trap and leak at length 1 with A = ∅. My pool counts are 11, 15, 19, 23 and 13, 25, 44, and for the leak sibling 27, 129 (pool 5 not rerun); all equal theirs. |
| C8 | confirmed | Proof re-derived. (fh)^† = (f^†)^ord = id by Lemma 19 invariance. Claim 20 then gives semi-canonical. Lemma 14 Step 1 needs only that fh itself is semi-canonical and that the monoid is trapless and leakless, so fh fixes Gen_∅ X. The support count goes through. σ_f is well defined: for generic y, the orbit of (y, a⃗) together with a⃗ determines y. |
| C9 | confirmed, scope caveat | Proof re-derived for the alphabet 𝔸, where supp(δ_a) ⊆ {a} by equivariance. The "otherwise" branch silently uses C8: all pairs are generic, so pairs stay pairs and stored letters never come back. |
| C10 | confirmed | Independent census: my own enumeration of the 1000 letters and a Def 5 witness search on pool 7. Witnesses are found for 964 (all at word length <= 2: 532 at length 1 and 432 at length 2). The other 36 have none up to length 4, and all 36 have stable orbit counts on pools 4, 5, 6. Of these, 16 reach a pair and 8 of those have G = Z/2, the same 36/16/8 as theirs. For the cancelling variant: 35 orbits on pools 4-6; maximum support 4 (orbit representatives re-evaluated on pool 9); <Δ'> has 6 orbits on pools 4-6. |
| C11 | confirmed | {s} ∪ {e_a}: 14 orbits on pools 4-6, with and without ⊤. Two-label automaton: 17 orbits, and <Δ'> has 9 orbits on pools 4-6. e_a: ⊤ ↦ a is top in Δ' by hand (its image contains 𝔸), and G = 1 since neither letter flips. |
| C12 | confirmed in substance; the mechanism as stated is wrong in general | See Corrections. |

## R1-R7

- R1: met. dim X = 2, L = 𝔸 has dim 1, and X/X = 𝔸 ⊔ {⊥} is infinite.
- R2: met, but only in form. The three-line M_0 check works, and M_0 is orbit-infinite (f_B).
  But C12 shows that every orbit-finite Σ ⊆ M_0 also has a direct support bound (3s+2).
  So "Σ ⊆ M_0 ⟹ orbit-finite" does not genuinely need Theorem 7.
- R3: met. G = Z/2. The blocks are ΣΣ: 2 orbits, described explicitly, and both are canonical.
- R4: met, but the siblings sit outside the flagship's run. They drop the flip, so G = 1, Σ itself is the k = 0 block, and the trap is already at length 1. Lemma 14 is never seen acting on the flagship's own blocks. A better fit is below.
- R5: met. X/X is the §1 object, Δ' = {h_a, k_⊥} (the notes' h_a), and the exits form the chain ∅ ⊊ 𝔸\{a} ⊊ 𝔸, which attains t = M'-1.
  But Δ' has no top part, and C9 proves this is unavoidable over the alphabet 𝔸.
- R6: met. The automaton fits in two lines, with A^(2) as the generic part.
- R7: met, and reproduced independently (pool sizes are in the Evidence section).

## Corrections (wording; no result changes)

1. C12 / REPORT §2 caveat.
   "After the first letter f_1, only the letters of supp(f_1) are still unstored, so |supp| <= 3|supp f_1|" is literally false whenever f_1 fixes every letter.
   An example is f_1 = s in the report's own {s, e_a} alternative.
   Correct version: let f_i be the first letter that stores; the set of letters it leaves unstored is finite and supp(f_i)-supported, hence ⊆ supp(f_i).
   This gives |supp(w)| <= s + 2s + 2 = 3s + 2, where s bounds the generator supports and the +2 accounts for ⊤'s image.
   For the flagship, f_1 always stores, so the statement holds there as written.
2. C9 / REPORT §6.2. Say "alphabet 𝔸 (supp(δ_a) ⊆ {a})" rather than "one letter orbit".
   With letters in 𝔸^(2), for instance, the case split "δ_a fixes the other letters / stores them" is not exhaustive.
   Also cite C8 for "pairs stay pairs".
3. C7, sibling (2). "Recency order" does not describe the map.
   Storing puts the letter just read second, as (b,a), while re-reading moves it to the front.
   Either call it "the letter just read moves to the front", or store as (a,b).
   The trap is unaffected: (c,a) ↦ (a,c).
4. Two minor points:
   - REPORT §4's language readings ("must record the parity of every letter's count", "the order of last occurrences") are unmarked heuristics.
   - "Every orbit rep of every monoid … lies in M_0" should say "of every orbit-finite monoid", since the siblings are not in M_0.

## Gripe: does it answer "the examples are cyclic"?

It partly does.
- Gains: L is infinite. The generators are a natural automaton that was not designed around relations. Trap- and leak-freeness comes from an invariant class (M_0), not from the computed monoid. The 4 + 3 orbits come out of the run (the sequences of h_i).
- Losses:
  - The M_0 invariant makes a support bound visible in three lines (Correction 1), so a sceptical reader sees orbit-finiteness before the run starts.
  - For the flagship, §4.2, §6 and top-level §7 are idle, as is the top part of the induction hypothesis on Δ'. The report says so honestly.

As a running example for §5 (Factorisation, nontrivial G) and §4.1 (quotient, Claim 12 exits), it is sound and small.
It does not show the theorem doing anything a direct argument cannot.

## Two improvements found while checking [computed]

- A better R4 sibling, which keeps G = Z/2: "flip the full register unless the letter read is one of the stored letters", i.e. sib1_a followed by the flip.
  - Its dagger is the swap, so the Factorisation runs exactly as for the flagship (blocks δ'_aδ'_b).
  - The block δ'_aδ'_b fixes the generic pairs but sends (a,c) ↦ (c,a), so it is semi-canonical and not canonical. Lemma 14 Step 1 then gives a trap at (x_0 = (a,c), A = ∅).
  - My Def 5 search finds no witness at length 1 and a trap at length 2, as predicted. This is Lemma 14 inside the flagship's own run.
- A top part in Δ' together with G = Z/2 is possible with two label orbits: the report's two-label automaton with both labels also flipping the full register.
  - It lies in M_0 (with ⊤), so it is trapless and leakless.
  - No witness up to length 3 (pool 7), and 71 orbits on pools 4-6.
  - Δ' contains e_a: ⊤ ↦ a (top).
  - It is too big for a margin note, but it shows that the report's "G = 1" for the two-label automaton is a feature of that particular automaton, not forced.

## Evidence

Scripts and logs are in `review-checks/`:
- eng.py: pool closure, Sym(pool) orbit count, support.
- witness.py: trap/leak search straight from Def 5. It tests generic fixing at one point of Gen_B, with B = the letters of the word ⊇ supp; this is valid by the Fixing Lemma (a)(iv). A ranges over subsets of the word's letters (margin remark after Lemma 6).
- checkA-F and census_rev, each with its .out file.

All runs are pure Python, use pools of at most 9 atoms, and take under 2 s each.

Caveats:
- Pool counts are evidence, not proof. For the siblings they are non-monotone on small pools; for instance, my R4 sibling gives 11, 9, 19, 13 on pools 3-6. Their orbit-infiniteness rests on the trap, through Lemma 6.
- "No witness up to length 4" is not a proof of traplessness. For the flagship that proof is C2.
