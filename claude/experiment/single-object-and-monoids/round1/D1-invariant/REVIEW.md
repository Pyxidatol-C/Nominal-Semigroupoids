# Review of D1-invariant (REPORT.md)

Verdict: the example and all its mathematical claims hold up. I re-derived every proof against Def 4, Def 5, the Fixing Lemma, Claims 11-12, Lemma 14 and Lemma 21, and rechecked every number with my own engine, which shares no code with theirs.
- C1-C9: confirmed. C11: confirmed, up to one wording slip.
- C10: unclear. It is a heuristic and is labelled as one.
- The weak point is how much the example shows, not whether it is correct:
  - The report's own C9 gives a 3-line direct support bound.
  - All three siblings it offers are traps at word length 1, so Lemma 6 kills them before any of the proof's machinery runs.
  - Below I suggest two siblings that fail only at word length 2, inside a §5 block. These make Lemma 14 Step 1 and Claim 11's remaining case do real work.

My scripts are in `review-checks/`.
- They use explicit atom pools: n = 6, 7 or 9.
- Supports are read off as the atoms moved by at least n/2 transpositions, with an assertion that n > 2|supp|.
- Trap/leak witnesses (x, A) are tested straight from Def 5:
  - A ranges over the subsets of supp(f). This is enough by the margin remark to Lemma 6.
  - "Generically fixes" is tested on one fresh copy, as in Fixing Lemma (a)(iv). The run aborts if no fresh atoms are left.
- Sanity check: the checker finds that del_a is a trap and a leak, and that h_a is neither.

## Claims

| id | verdict | how checked |
| --- | --- | --- |
| C1 M_0 closed | confirmed | Proof re-derived line by line. The case "f fixes all atoms, g moves generic atoms" is right too: c f g = c g ≠ c with c ∉ supp(fg). conv.py: 1500 random composites f g^π of {0,1}-supported members (pool 9, π random), all in M_0. |
| C2 trap/leak-free, orbit-infinite | confirmed | Proof re-derived: every A-orbit that f generically fixes is fixed pointwise. reps.py: no witness on any of the 84 orbit reps of ⟨Σ⟩ (pool 9). conv.py: none on the 36 members with support ⊆ {0}. |
| C3 converse | confirmed | Re-derived, including the f f^π step: if xf is an atom b, then x g has support ⊆ {b} ∪ supp(f^π) and cannot contain the second atom of x. conv.py, all 1000 top {0}-supported maps (pool 7): 36 in M_0; the other 964 have a witness at f (532), at f² (408) or at f f^(0 1) (24). That is 532 + 432, as reported. |
| C4 84 / 42 / 14 orbits | confirmed | By hand: for even parity, 2 + 2·(4 + 8 + 8) = 42, and 84 = 2·42. count.py: pools 6 and 7 both give 84 / 42 / 14 (stable). Pairs part id 42, swap 42; largest orbit has size n(n-1)(n-2)(n-3), so supp ≤ 4. |
| C5 Δ' and ⟨Δ'⟩ | confirmed | f ↦ f/X is a homomorphism on maps that fix all pairs (one line). quot.py (pool 7): the quotients of all 7869 block elements are 18 maps in 6 orbits, the same set as ⟨e, h_a⟩ computed directly. p_a/X = p'_a/X = h_a, e_bc/X = e, r_ab/X = del_a. |
| C6 siblings | confirmed | reps.py: u_bc is a trap and a leak at ((b,c), ∅); s_a is a trap at ((a,c), ∅); r_ab is a trap at (a, ∅). |
| C7 exit chain | confirmed | quot.py: Y_1 = A∖{a}, Y_2 = Y_1 ∪ {⊤}, Y_3 = A ∪ {⊤}; the composite sends a to (a', a). Longest strict chain over all words in e, p, p' (Bellman-Ford on the pool-7 Cayley graph): 3. Proof of ≤ 3: every Y_i lies in {∅, A∖{a}, A} × {with or without ⊤}, a poset of rank 3. |
| C8 dimension 1 | confirmed | Two-line proof re-derived. dim1.py: of the 1280 {0,1}-supported maps, 1040 are in M_0^(1) and trap/leak-free, and 240 are outside and have a witness. |
| C9 direct bound 3N+4 | confirmed | Re-derived: the prefix before f_k fixes all atoms, and after f_k a generic atom goes either to one constant point or to (d,c) or (c,d) with d ∈ supp f_k. Hence supp ⊆ supp f_k ∪ images of supp f_k ∪ supp(⊤w) ∪ supp(z S). |
| C10 heuristic | unclear | A conjecture, and labelled as one. Plausible: on this X, every trap-free map either fixes the dimension-1 orbit A or empties it. |
| C11 stack variant | confirmed (nit) | stack.py: 14 / 7 / 3 at pools 6 and 7. Nit: "⟨Δ'⟩ 3 orbits, all low" is wrong for id, which is top. Only push_a/X and κ are low. |

## Imprecisions (no errors in results)

1. §2, round k = 1. The text says Δ_{X†} "adds s e_bc s and s p_a s". In fact Δ_{X†} = ⟨e,p⟩^+ ∪ s⟨e,p⟩s: every dagger-id element of ⟨Σ⟩_{≤1}Σ.
   - The §4 run then uses Δ = {e_bc, p_a, p'_a}. This is harmless for ⟨Δ'⟩, since / is a homomorphism, and for the maximum exit chain.
   - But N_Δ, and with it the bound "21", belong to the 3-generator Δ and not to the block the Factorisation actually hands over.
2. C3 cites "Lemma 14 Step 1" for a single semi-canonical endomorphism, but Lemma 14 assumes every morphism of ⟨Δ⟩ is semi-canonical. The Step 1 argument only uses f itself, so the use is valid. It should say "the argument of Step 1".
3. §4(b) says clause (ii) is caught "by Claim 11 through the dimension-1 example". Only failures with a f a pair go through the remaining case (del_a). The cases a ↦ atom and a ↦ ⊤ are caught by the Transfer-Lemma half of Claim 11.

## Requirements R1-R7

- **R1: met.** dim X = 2, and L = A ⊔ {⊤} has dim 1. X/X = A ⊔ {⊤, ⊥} has μ = (1,1).
- **R2: met in letter.** M_0 is checked generator by generator. It is proved closed, trap- and leak-free, and orbit-infinite.
  - In spirit only partly: closure is a "leaving is permanent" argument, and the same argument bounds supports directly (C9).
  - Both directions of C3 also follow without Theorem 7: Lemma 6 plus local analysis for ⇒, and C9 for ⇐.
- **R3: met.** G = Z/2, and the blocks are described (see imprecision 1).
- **R4: met, but thin.**
  - With one equivariant object, a semi-canonical but non-canonical endomorphism is itself a trap or a leak.
  - So u_bc and s_a are caught by Def 5 at word length 1, and Lemma 14 plays no visible role.
  - Better: **t_a = swap the pairs that avoid a, fix the pairs through a.** t_a has dagger swap and no witness (checked, pool 9).
  - Its block element t_a t_b (dagger id) is semi-canonical but not canonical, and Lemma 14 Step 1 catches it: a trap at ((a,c), ∅) (siblings2.py).
  - t_a is the f f^π case of C3 made concrete.
- **R5: met.** X/X, Δ' = {e, h_a}, ⟨Δ'⟩ = {id, e} × {id, h_a, κ} and the exit chain are all explicit. The IH on Δ' is trivial: §7 splits Δ' into {e} and {h_a, e h_a}, and both reach the base case at once.
  - Suggested clause-(ii) analogue of t_a: **q_ab = s followed by a ↦ (a,b)**. q_ab has dagger swap and no witness (checked).
  - Its square q_ab² is r_ab: a ↦ (b,a), in the block. Its quotient r_ab/X = del_a sends ⌜a⌝ to ⌜⊥⌝, which is exactly Claim 11's remaining case.
  - Adding t_a or q_ab as a fourth generator orbit gives a variant that looks innocent generator by generator. The proof's §4 is what pins down the failure.
- **R6: met.** Two lines, and the generic part is A^(2).
- **R7: met.** I reproduced every count independently, on finite pools with fresh atoms: 84 and 42 orbits stable between n = 6 and 7.

## Does it answer the cyclicity gripe?

Partly.
- **Gained:** the reader no longer has to be told the relations of ⟨Σ⟩ up front, since trap-freeness comes from three per-generator checks plus a closure lemma. C3, an exact criterion for top Σ on this X with failures at word length ≤ 2, is a genuinely new statement.
- **Still open:**
  - The closure proof for M_0 already shows that orbit-finiteness is easy (C9). A sharp reader will see the conclusion before the run, so the run organises rather than discovers.
  - The report says this itself (§4), which is to its credit.
- **Cheapest improvement:** present t_a and q_ab as the "innocent-looking siblings". Their failures are invisible on the generators and appear only where §4.2 and §4.1 look.
