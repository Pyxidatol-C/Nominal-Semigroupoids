# claude/

- `v5/MT26.tex`, `v5/MT26.pdf`: the notes.
- `memory/PLAN.md`: your list for Claude.

Claude's reports are not on this branch. They are on branch `claude/mt26-rewrite`, and you have checked none of them.

| on `claude/mt26-rewrite` | what |
| --- | --- |
| `claude/experiment/README.md` | index of Claude's answers to the open questions Q1–Q4 of the last margin note |
| `claude/experiment/q1-leaks-redundant.md`, `q1-leak-to-trap-idempotent.md` | Q1: leaks are redundant (the removed Appendix A; a second proof by an idempotent power) |
| `claude/experiment/q2-q3-shortest-traps.md`, `trap-length-gap/SUMMARY.md` | Q2, Q3: how long the shortest trap can be |
| `claude/experiment/algorithm-from-the-proof.tex` (and `.md`) | the induction read as an algorithm |
| `claude/experiment/lemma21-simon-brown.md` | Lemma 21 against Simon's and Brown's theorems |
| `claude/v5/README.md` | the round-by-round history of v5 |
| `claude/memory/context.md`, `claude/memory/tools/` | Claude's working notes and layout checks |

Older material (v1–v4, the reviews) is at commit `7a1ed03`.

To read a file: `git show claude/mt26-rewrite:claude/experiment/README.md`.
To get the whole branch as a folder beside this one: `git worktree add ../claude-monoids-reports claude/mt26-rewrite`.
