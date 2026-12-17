# Q1. Is "⟨Σ⟩ trapless and leakless" the same as "⟨Σ⟩ trapless"?

**Claude's answer: yes.** Some composite of copies of a leak is a trap (the lemma below). So a trapless ⟨Σ⟩ is also leakless, and with Lemma 6 and Theorem 7 of v5 this gives:

> ⟨Σ⟩ is orbit-finite iff it is trapless.

For a single morphism the two notions differ (examples below). They agree only for categories closed under composition and conjugation, such as ⟨Σ⟩.

**Status.** The proof is Claude's. It was v5's Appendix A until 2026-12-08, when the user had it removed. The LaTeX is in [q1-leaks-redundant-appendix.tex](q1-leaks-redundant-appendix.tex), verbatim. Claude's verification workflows checked it twice and found no mathematical error (history below). The user has not checked this version. The user called the first version (2026-12-04, v2 vocabulary) "sound".

## The lemma

**Lemma (leak to trap).** Let X →f X be a leak witnessed by (x_0, S). Then there are
- n ≥ 1,
- π_2, …, π_n ∈ Aut_S(𝔸), and
- a finite set C of atoms disjoint from supp(x_0),

such that f f^{π_2} ⋯ f^{π_n} is a trap witnessed by (x_0, S ∪ C).

This composite lies in ⟨Σ⟩ whenever f does, because ⟨Σ⟩ is equivariant and closed under composition.

**Idea of the proof** (letters as in the appendix: S, T, C, where v5 now writes A, B, C).
1. *Copies.* The copies f_j = f^{π_j} have pairwise disjoint blocks T_j = supp_S(f_j). Put g_n = f_1 ⋯ f_n and x_n = x_0 g_n.
   Then g_n generically fixes Orbit_{S ∪ C}(x_0), and x_n ≠ x_0, because the lost atom never comes back (Claim "loss-moves").
2. *Persistent and transient atoms.* An atom that leaves the run x_0, x_1, … never comes back.
   - The atoms that stay forever stabilise to a set P, of size at most dim(X).
   - The types θ_j = Orbit_{S ∪ P}(x_j) are eventually periodic, since there are finitely many types.
   - Claim (Shift): one τ maps one run onto another, and each block onto the corresponding block.
3. *Transient atoms die within L steps.* So supp_S(x_n) = P ∪ C, where C lies in the last L blocks.
4. *Witness.* Let y be x_n with P moved to fresh atoms. Comparing runs twice with the Shift claim gives y g_n = y.
   Then Fixing Lemma (a) says that g_n generically fixes Orbit_{S ∪ C}(x_n), so g_n is a trap.

The appendix needs C: its margin example on 𝔸 ⊔ 𝔸̄ is a leak for which no composite of copies of f is a trap with C = ∅.

**Second proof (2026-12-15).** Steps 2–3 are an idempotent power unpacked by hand. [q1-leak-to-trap-idempotent.md](q1-leak-to-trap-idempotent.md) redoes them with one N such that the generic behaviour of N copies is idempotent; the trap is then g_{4N}.

## Using the LaTeX file

- To restore the appendix, put `\input{../experiment/q1-leaks-redundant-appendix}` just before `\end{document}` in v5/MT26.tex.
- A test build on 2026-12-14, in a scratch copy of v5, compiled cleanly: 32 pages, no errors and no undefined references. The appendix is then numbered Theorem 28, Lemma 29 and Claims 30–33.
- Its Fixing Lemma citations, (a), (b) and (c), still match v5's statement.
- Out of date against v5 (left unchanged):
  - finite sets of atoms are S, T, C, where v5 now writes A, B, C;
  - the first margin note uses del′_a, which v5 no longer defines (it is the first example below).

## Where v5 needs leaks

- A leak is produced from scratch in one place only: Lemma 14 (`lem:canonical`), Step 1. There a generic point is sent into lower dimension, so the morphism "must be a leak witnessed by (x_0, supp(X))".
- Everywhere else, leaks only travel alongside traps: Lemma 6, the Transfer Lemma, Claim 11 (via ⟨Δ′⟩) and Claim 25.
- v5's title already reads "no traps (or leaks)".

## Examples

- **Leaks matter for a single morphism.** On 𝔸 ⊔ {⊥, ⊤}, let del′_a send a ↦ ⊥ ↦ ⊤ and fix everything else. Then supp(del′_a) = {a}.
  - del′_a is a leak witnessed by (a, ∅).
  - It is a trap for no witness:
    - only a and ⊥ move;
    - at ⊥, and at a with a ∈ S, the orbit is a single point, so generic fixing fails;
    - at a with a ∉ S, del′_a would have to fix ⊥.
  - del′_a del′_a and del′_a del′_b are traps witnessed by (a, ∅): a ↦ ⊤, and ⊤ is fixed.
- **Traps are not redundant.** On 𝔸^(2), let f_a swap the two entries of the pairs that contain a.
  - Every morphism of ⟨Σ⟩ keeps the set supp(y) of every point y, so there are no leaks.
  - Yet ⟨Σ⟩ is orbit-infinite.
- **"C is needed"**: in the appendix, margin note at "The witness".

## Evidence

- **Randomised check (2026-12-04).** The construction of the first proof, which has the same idea in v2 vocabulary, was run on 4,900 random maps on sums of orbits 𝔸^(k) with k ≤ 4. It gave a trap every time. In about 36% of the cases, f itself had no trap witness at all.
- **v2 review, report 8.** Some of the small systems in the exact search had a leak, and their witness kinds were recorded (7,078 systems). Every one of them also had a trap. Script: [search/lossS.py](search/lossS.py).
  - That report also proved two partial facts: every finitely supported endofunction of an orbit-finite set has an idempotent power, and in one sub-case a leak's idempotent power is a trap.
  - The lemma above makes both facts unnecessary.

## History

- **2026-12-04.** A Claude session wrote the first proof, in v2 vocabulary ("a Loss pump yields a Trap pump f f^{π_2} ⋯ f^{π_n}"), and Claude checked it. The user replied "Remove the loss clause – this is sound", and v3 dropped Loss.
- **2026-12-05.** In v4, leaks were carried through the induction, and the lemma moved to the end (§8). In v5 it became "Leaks are redundant".
- **2026-12-07, round 8.** Became Appendix A and was restructured. Workflow wf_2ed6d6e7-d1d found no mathematical error, but a false "C is needed" example, which was replaced.
- **2026-12-08, round 10.** Restructured again: (S ∪ P)-orbit types, no lists. Workflow wf_ef53ef38-791 (16 checkers) found no errors.
- **2026-12-08, round 11.** Removed from v5 at the user's request and kept verbatim.

The older write-up has the first proof (§2) and a list of where v2 used Loss (§4). It is in git: `git show 7a1ed03:claude/loss-redundancy.md`.
