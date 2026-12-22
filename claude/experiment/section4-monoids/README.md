# A version of MT26 with §4 rewritten (2026-12-21)

The user asked: fold §4.2 into §4.1, work with monoids again there, and show a PDF of the new quotient. They are happy with §5 onwards.

- `MT26-s4.pdf` / `MT26-s4.tex`: MT26.tex (v5, untouched) with only §4 replaced. New §4 is pp. 10–21.
- The user edits `MT26-s4.tex` directly since 2026-12-21, so it is now the source (the script that assembled it is gone).
- Verbatim from v5: strongness, rebasing (Def, Lemma), the opposite-morphism half of old Lemma 14, the final theorem.
- `escape.py`: random test of the "No return" lemma's proof (its h = e_0 e_1 e_2), about 10,000 traps per seed, no failure.
- Status: written and checked by Claude only. Not reviewed by the user.
- Lemma 17 (restated 2026-12-21): if f generically fixes Orbit_A(x) and x f_1...f_n != x for all n, with f_1 = f and fresh copies f_j, then there is a trap.
  Used for Claim 18 (x falls into #_{->Z} X and never leaves) and for "every leak yields a trap" (the lost atom never returns).
  The user agreed to the leak remark and to dropping the open question "trapless & leakless iff trapless?". Traps and leaks both stay in the main line.

## `MT26-s4-simplified.tex` / `.pdf` (2026-12-22, at the user's request)

A separate, shorter version of the whole proof (30 -> 26 pages), built around one notion.

- **Point of no return** (Def 6): f generically fixes Orbit_A(x), and x f_1...f_n != x for all n >= 1, for fresh copies f_j of f. "Returning" = has none.
- **Theorem 9:** orbit-finite <=> returning <=> trapless and leakless <=> trapless.
  - Traps and leaks never return (Lemma 7), and a point of no return makes <Sigma> orbit-infinite (Lemma 8).
  - Returning => orbit-finite is the induction (Theorem 10, sections 3-6), which no longer mentions traps and leaks, except in Lemma 11.
  - Trapless => returning is the old "No return" lemma (Lemma 30), now section 7 and used once.

Other differences from MT26-s4:
1. 4.2: no strong objects, no rebasing. "Semi-canonical" = every X -> Y has some Y -> X, and endomorphisms act semi-canonically. Only dim = r is needed, not the degree.
2. Claims 12 and 18 (the quotient stays returning): one line, by functoriality of f -> f/Z.
3. Lemma 30, Step 1: an idempotent power in the finite monoid of pairs (beta, (kappa_O)_O).
4. Section 5: germs, tags and ways back replace dagger, Factorisation and Nominalising. Lemma 25 (Ways back) holds for any Sigma'.
5. Transfer Lemma: for points of no return, with one commuting square instead of the cube.
6. Section 6: an image Xf is tagged by its codomain Y only.
7. The inductive hypothesis is in the statements of Theorems 20, 26 and 29.

Tests: `escape-idempotent.py` (the blocks of Lemma 30, about 10,300 traps per seed, seeds 1-6) and
`no-return-test.py` (Lemmas 7 and 30 on random f over constants + A + A^(2); `python3 no-return-test.py SEED 2500`,
about 38,000 cases per seed, seeds 1-3). No failures.

Status: checked by Claude only. Three independent Claude reviews of the previous version (commit 4139dd1) found no mathematical errors;
their wording points are in. The restructuring around points of no return came after them and has not been reviewed independently.
MT26-s4.tex has only the corrected figure in its Claim 19, the remark that Lemma 17 holds for any Sigma, and "distinct letters".
