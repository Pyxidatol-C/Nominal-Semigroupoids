# Good and bad languages over other alphabets (2026-12-30)

Follow-up to [../Zoo.tex](../Zoo.tex), on the alphabets 𝔸+𝔸, 𝔸^(2), (𝔸 choose k) and the like: do they give anything that does not happen over 𝔸 already?
Proofs by Claude, each checked by a second agent; not checked by the user. Full proofs and corrections: [reports.md](reports.md).
"Good" = recognised by an orbit-finite monoid. Fresh copies and exiles are as on the first page of Zoo.tex. Zoo.tex has the hats and six of these alphabets as entries 2 and 13–18.

## Three general statements

**Coding.** For every orbit-finite Σ there are m ≥ 1, an equivariant D ⊆ 𝔸^m and an equivariant surjection d : D → Σ.
For L ⊆ Σ*, let L♭ ⊆ 𝔸* consist of all t₁⋯tₙ with tᵢ ∈ D and d(t₁)⋯d(tₙ) ∈ L. Then L is good iff L♭ is, and L has a DOFA iff L♭ has one.
- ⇐: d⁻¹(L) is an inverse image of L♭ under D* → 𝔸*; and as d is onto, L and d⁻¹(L) have the same syntactic monoid.
- ⇒: for each offset i < m, store the first i letters, the value of the complete blocks after them (or an error), and the last < m letters; store short words themselves.

**Groups.** Let G be any group on which the permutations of 𝔸 act by automorphisms, with finite supports, and let s ↦ [s] from Σ to G be equivariant.
If only finitely many orbits of elements [w] have a support of size ≤ k, then { w : [w] = 1, and |supp [p]| ≤ k for every prefix p } is good.
- Key: |supp(xg)| ≤ |supp(xg₁)|, if g₁ is the value of a prefix of u₁ and g that of the same prefix of u.
- Let F = supp(x), I = F ∩ supp(g₁) ⊆ S, and let π fix S and take g₁ to g. Then supp(xg₁) = (F ∪ supp g₁) ∖ Drop with Drop ⊆ I.
- Every s ∈ Drop is missing from supp(xg), too: let t be new and τ = (s t). As τ fixes xg₁, (x^τ)⁻¹x = g₁^τ g₁⁻¹. This is supported by F ∪ {t} and by supp(g₁) ∪ {t}, so by I ∪ {t}, which π fixes. So g^τ g⁻¹ = (x^τ)⁻¹x, i.e. τ fixes xg.
- If x u₁ = x, then [u₁] = 1, so [u] = 1; by the key inequality we do not die, so x u = x.
- Example: EvenCross_k, for G = J_0 ∪ J_1 ∪ ⋯ with J_k = 𝔸^(k)/Alt(k) (k ≥ 2), aa = 1 and ab = −ba. The only other equivariant group structure on this set has aa = −1.

**Merging.** Suppose that all functions σ : 𝔸 → 𝔸 act on the live states (at most one state is dead), with x^σ = x if σ is the identity on supp(x);
and that if x s is alive and σ is injective on supp(s), then x^σ s^σ is alive and equal to (x s)^σ. Then the language is good.
- Let σ take the new atoms of u₁ back: x u = x^σ u₁^σ = (x u₁)^σ = x.

## Languages

| alphabet | good | bad twin |
| --- | --- | --- |
| 𝔸 | swap the hat in your hand with the hat on hook a; at the end you hold your own hat; ≤ k hooks ever have a wrong hat | without the bound |
| 𝔸 + (𝔸 choose 2) | the same with a pea under one of the cups, and swaps of two cups | without the bound |
| 𝔸 + 𝔸 + brackets | closed λ-terms, ≤ k binders and brackets open; also linear ones | no variable is shadowed (k ≥ 3) |
| (𝔸 choose 3) | triangles glue up to a closed surface, ≤ k free sides | orientable (k ≥ 7); connected (k ≥ 4) |
| 𝔸^(3)/C₃ | oriented triangles glue up to a closed oriented surface | |
| 2·(𝔸 choose 2) + 1 | the network survives the failure of any one cable, ≤ k cables | of any one router (k ≥ 4) |
| 𝔸^(2) | ≤ k taxis serve all rides and end where they started; the last to arrive leaves first | the first to arrive leaves first (k ≥ 2) |
| 𝔸^(2) | an interleaving of ≤ k walks | such that no two walkers ever share a place (k ≥ 2) |
| 𝔸 + 𝔸 | closed walks in ℤ^(𝔸) within Manhattan distance k | within Euclidean distance k (k ≥ 2) |
| 𝔸 + buttons | lamps, all off at the end, ≤ k on: any lamp that is a finite group, e.g. a toggle | any other lamp, e.g. on/off (k ≥ 2) |
| (𝔸 choose r) | some k atoms meet every letter (r = 1: ≤ k distinct letters; r = 2: vertex cover) | |
| (𝔸 choose 2) | commits that are their own inverses, and commute if they share no file: all reverted, ≤ k outstanding | no two outstanding commits share a file (k ≥ 2) |
| 𝔸^(2) | CNOT circuits that compute the identity, ≤ k wires involved | ≤ k wires have a wrong value (no DOFA) |
| 𝔸^(3) | NAND programs whose last value is 1 on all inputs, ≤ k registers busy | on the input 1, 1, 1, …, ≤ k zeros (k ≥ 2) |

## Checks

`cd checks`; needs only Python 3 and the solver of `../../trap-length-gap/scripts/4/`; each takes under a minute.
- `python3 inst.py NAME`, `python3 t_new.py NAME`: decide small cases exactly (names at the end of each file). Undecided within the budget: CNOT k = 3, Euler k = 4, Manhattan k = 3, taxis and Euclid k = 2, cables k = 3, routers k = 4.
- `python3 t_swaps.py`: the swap words for taxis, Euclid, routers, orientable surfaces. `t_hats.py`, `t_cover.py`, `t_lambda.py`, `t_maj.py`: automata against definitions. `t_group.py`: EvenCross_k and the signed group. `t_cnot.py`: the key inequality on random gates.
