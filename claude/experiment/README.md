# Open questions from the end of v5

The open questions are the last margin note of [../v5/MT26.tex](../v5/MT26.tex), in the user's words "modulo unchecked Claude slop". This folder collects Claude's notes on them. Unless a note says otherwise, everything here was checked only by Claude's own workflows, not by the user.

| | question (from v5) | Claude's answer so far | notes |
| --- | --- | --- | --- |
| Q1 | ⟨Σ⟩ trapless and leakless ⇔ ⟨Σ⟩ trapless? | **Yes.** A composite of copies f f^{π_2} ⋯ f^{π_n} of a leak is a trap, so ⟨Σ⟩ is orbit-finite iff trapless. This was v5's Appendix A, removed on 2026-12-08. | [q1-leaks-redundant.md](q1-leaks-redundant.md), with the LaTeX in [q1-leaks-redundant-appendix.tex](q1-leaks-redundant-appendix.tex) |
| Q2 | A computable l : orbit-finite sets → ℕ such that an orbit-infinite ⟨Σ⟩ ⊆ (Q → Q) has a trap (or leak) in Σ^{≤ l(Q)}? | **Yes:** l(Q) = n³ (3d+1)^{5d}, with d = dim Q and n the number of orbits of Q. It holds for traps alone, and is tight up to the constant in the exponent (see Q3). Categories also need K = max \|supp X\|. So, for an effectively given Σ, orbit-finiteness of ⟨Σ⟩ is decidable; an exact solver is in trap-length-gap/scripts/4/. | [q2-q3-shortest-traps.md](q2-q3-shortest-traps.md) |
| Q3 | Orbit-infinite submonoids of (Q_i → Q_i) whose traps or leaks emerge only after very long compositions, as μ(Q_i) → ∞? | **Yes, as long as the Q2 bound allows, up to constants** (2026-12-15).<br>In d: shortest trap (d−1)! with 2 orbits, so log M = Θ(d log d).<br>In n, with d = 1: (4/27 − o(1)) n³, so M = Θ(n³).<br>For categories: K!.<br>None of these examples has a leak.<br>Open: the constants, and n = 1. | [trap-length-gap/SUMMARY.md](trap-length-gap/SUMMARY.md); older notes in [q2-q3-shortest-traps.md](q2-q3-shortest-traps.md) |
| Q4 | Can we decide which {0,1}-output weighted automata are monoids? | Not investigated; there are no notes on it. | |

## Files

- `q1-leaks-redundant.md`: the leak-to-trap lemma, with its status, examples, evidence and history.
- `q1-leaks-redundant-appendix.tex`: the removed Appendix A, verbatim. It compiles when inserted before `\end{document}` of the current v5.
- `q2-q3-shortest-traps.md`: the Shortening Lemma and the upper bound, the lower-bound examples, and data from an exact search, including 26 undecided small systems.
- `search/`: an exact orbit enumeration with a trap and leak search, written for the v2 review.
- `trap-length-gap/`: the 2026-12-15 investigation that closed the Q2–Q3 gaps up to constants. It has four agent reports, three reviews, the scripts and an exact shortest-trap solver. Start at its SUMMARY.md.

## What was removed on 2026-12-14

The cleanup of `claude/` kept `v5/` as it was, collected the notes on the open questions here, and kept `memory/` (Claude's working state).
- **Merged here:**
  - `loss-redundancy.md` went to Q1.
  - `trap-length-bound.md` went to Q2–Q3.
  - The computational part of the v2 review (report 8 §8–9 and its scripts) went to Q1, Q2–Q3 and `search/`.
- **Deleted, still in git:** v1–v3 and their PDFs (this folder's old contents), v4, the v2 review, `proof-check.md`, `restructuring.md`, `claim12-rotation.md` (applied in v5's twelfth round, later superseded), `running-examples.md` (verdict: keep the example) and the tracked reports of `quotient-alternatives/`.
  - Read them with `git show 7a1ed03:<path>`, e.g. `git show 7a1ed03:claude/v4/README.md`.
  - `v5/README.md` still links to some of them: `../v4/`, `../loss-redundancy.md` §6 (now `q1-leaks-redundant-appendix.tex`), `../trap-length-bound.md`, `../claim12-rotation.md` and `claude/running-examples.md`.
- **Not in git:**
  - The aux/ build folders of v1–v4 can be rebuilt from the sources in git.
  - The summary of `quotient-alternatives/`, with its four pending proposals for §4.1, is merged into `../memory/context.md`.
  - The rest (its first report and a scratch build of the alternative Claim 11 proof) is gone, apart from a temporary backup made during the cleanup.
