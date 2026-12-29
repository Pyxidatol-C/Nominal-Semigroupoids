# Open questions from the end of v5

The open questions are the last margin note of [../v5/MT26.tex](../v5/MT26.tex), in the user's words "modulo unchecked Claude slop". This folder collects Claude's notes on them. Unless a note says otherwise, everything here was checked only by Claude's own workflows, not by the user.

| | question (from v5) | Claude's answer so far | notes |
| --- | --- | --- | --- |
| Q1 | ⟨Σ⟩ trapless and leakless ⇔ ⟨Σ⟩ trapless? | **Yes.** A composite of copies f f^{π_2} ⋯ f^{π_n} of a leak is a trap, so ⟨Σ⟩ is orbit-finite iff trapless. This was v5's Appendix A, removed on 2026-12-08. A second proof (2026-12-15) takes an idempotent power, the one-letter case of Simon's theorem: g_{4N} is the trap. | [q1-leaks-redundant.md](q1-leaks-redundant.md), with the LaTeX in [q1-leaks-redundant-appendix.tex](q1-leaks-redundant-appendix.tex); [q1-leak-to-trap-idempotent.md](q1-leak-to-trap-idempotent.md) |
| Q2 | A computable l : orbit-finite sets → ℕ such that an orbit-infinite ⟨Σ⟩ ⊆ (Q → Q) has a trap (or leak) in Σ^{≤ l(Q)}? | **Yes:** l(Q) = n³ (3d+1)^{5d}, with d = dim Q and n the number of orbits of Q. It holds for traps alone, and is tight up to the constant in the exponent (see Q3). Categories also need K = max \|supp X\|. So, for an effectively given Σ, orbit-finiteness of ⟨Σ⟩ is decidable; an exact solver is in trap-length-gap/scripts/4/. | [q2-q3-shortest-traps.md](q2-q3-shortest-traps.md) |
| Q3 | Orbit-infinite submonoids of (Q_i → Q_i) whose traps or leaks emerge only after very long compositions, as μ(Q_i) → ∞? | **Yes, as long as the Q2 bound allows, up to constants** (2026-12-15).<br>In d: shortest trap (d−1)! with 2 orbits, so log M = Θ(d log d).<br>In n, with d = 1: (4/27 − o(1)) n³, so M = Θ(n³).<br>For categories: K!.<br>None of these examples has a leak.<br>Open: the constants, and n = 1. | [trap-length-gap/SUMMARY.md](trap-length-gap/SUMMARY.md); older notes in [q2-q3-shortest-traps.md](q2-q3-shortest-traps.md) |
| Q4 | Can we decide which {0,1}-output weighted automata are monoids? | Not investigated; there are no notes on it. | |

## Files

- `q1-leaks-redundant.md`: the leak-to-trap lemma, with its status, examples, evidence and history.
- `q1-leaks-redundant-appendix.tex`: the removed Appendix A, verbatim. It compiles when inserted before `\end{document}` of the current v5.
- `q1-leak-to-trap-idempotent.md` (2026-12-15): the same lemma by an idempotent power, answering the user's "is it a Simon's Factorisation thing?". Includes a dictionary with the appendix's thresholds q_0, q, p, L. Its random test is `q1-idempotent-check.py`.
- `lemma21-simon-brown.md` (2026-12-15, not one of Q1–Q4): does Lemma 21 build a factorisation forest? No. Its statement is Brown's theorem (orbit-finite, for categories), and its proof is the group case of Simon's theorem (induction on prefix values), made possible by cancelling surjections. Unfolding the induction gives a Simon tree of height ≤ 4k − 2. Includes literature references and flagged wording for line 2036.
- `q2-q3-shortest-traps.md`: the Shortening Lemma and the upper bound, the lower-bound examples, and data from an exact search, including 26 undecided small systems.
- `search/`: an exact orbit enumeration with a trap and leak search, written for the v2 review.
- `trap-length-gap/`: the 2026-12-15 investigation that closed the Q2–Q3 gaps up to constants. It has four agent reports, three reviews, the scripts and an exact shortest-trap solver. Start at its SUMMARY.md.
- `algorithm-from-the-proof.md` (2026-12-15, not one of Q1–Q4): the induction of v5 read as a recursive decision procedure. Each reduction passes up both certificates (the closure, or a trap/leak), Factorisation included. Traps are built, never searched for, and all of them start as a failure of canonicity (Lemma 14). Case 4 (2026-12-16) builds ⟨Σ⟩ from ⟨Σ'⟩ by the formula in Claim 12's proof, with one closure check. Cases 0 and 4 are simulated on a finite pool of atoms in `algorithm-scripts/`; the cost comparison with the slow algorithm is open.
- `algorithm-from-the-proof.tex` (2026-12-16): the same note in LaTeX (build into `aux/`), with a new section on two questions about case 4.
- `fs-generators/` (2026-12-17, the user's question; not one of Q1–Q4): would finitely supported, rather than equivariant, generating sets simplify the induction (Δ′ for a single Z)? No. The induction would have to carry C (anchored objects, C-orbits in §4 and §5), and Δ′ already is "one Z, made equivariant by its tag". Start at VERDICT.md; it has counterexamples to Lemma 6 and Lemma 14 read verbatim for finitely supported Σ.
- `proof-speedups/` (2026-12-17, the user's question; not one of Q1–Q4): can the proof decide orbit-infiniteness faster than naive saturation? In two places.
  - **At the top.** Lemma 14 with the dagger's period (Claims 18 and 20, Lemma 19) finds traps of length e by repeated squaring. On L1 and L3 this is provably superpolynomially faster.
  - **One level down.** The engine's §7 recursion beats naive on N3, P_3 and the clock machine, with a polynomial gap as measured.
  - Elsewhere it does not help, nor in the orbit-finite case. Start at REPORT.md; VERIFY.md lists the independent checks and the corrections.
  - `exiles/` (2026-12-24): the same question for exiles instead of traps and leaks. Never later, exponentially earlier on one family, no help on N3; the reductions still win there. Start at its README.md.

- `single-object-and-monoids/` (2026-12-21, the user's question; not one of Q1–Q4): a running example of dimension ≥ 2 on one equivariant object, to be run in "find out along the way" mode; and going back from categories to monoids, via (a) transport or (b) End(X). Rounds 1, 3 and 4 have results (End(X) orbit-finite ⇒ category orbit-finite, in general); round 2 was stopped. Start at README.md.
- `section4-monoids/` (2026-12-21/22, the user's question): MT26 with §4 rewritten to start from monoids, with a new quotient and the "No return" lemma (`MT26-s4`, edited by the user),
  a shorter version of the whole proof (`MT26-s4-simplified`: no strong objects or rebasing; germs and tags instead of † and Factorisation; since 2026-12-24 with exiles instead of traps and leaks),
  and a variant of that one where the induction only counts images (`MT26-s4-images`; since 2026-12-22 with exiles too). `MT26-s4` and the old `MT26-s4-simplified-traps.pdf` also give Q1. Start at README.md.
- `from-scratch/` (2026-12-29, at the user's request): a new 14-page write-up of "orbit-finite iff no exile", with a shorter proof by a counterexample of smallest dimension. Checked by Claude only. Start at README.md.
- `good-languages/` (2026-12-29, the user's question): a 16-page zoo of DOFA languages that orbit-finite monoids recognise, each with a similar one that none recognises: arcs, cancellation, caches (competitive iff all trace languages are good), meeting factors, fewest pieces, and more. With automata, pictures, proofs and checks. Checked by Claude only. Start at README.md.
- `omega-stable/` (2026-12-21): MT26 over omega-categorical omega-stable atoms, as a proof sketch with tests over bit-vector atoms.

## Older material

v1–v4, the v2 review, proof-check.md, restructuring.md, claim12-rotation.md, running-examples.md and quotient-alternatives/ are in git at commit 7a1ed03: `git show 7a1ed03:claude/<path>`. Some links in `../v5/README.md` point there.
