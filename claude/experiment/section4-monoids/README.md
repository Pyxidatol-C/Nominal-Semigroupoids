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

A separate copy of MT26-s4 with five simplifications (30 -> 26 pages). §1, the rest of §2, §4.1, Claims 19-20 (old 21-22) and §6 (old §7, bar one margin note) are verbatim.

1. §4.2: no strong objects, no rebasing. "Semi-canonical" = every X -> Y has some Y -> X, and endomorphisms act semi-canonically.
   Claim 13(a): x h = x (h g) h' = x h', by Lemma 8 for h g and g h'.
2. Claim 16 (old 18): one case, by "traps and leaks never return" and Lemma 15.
3. Lemma 15 (old 17), Step 1: an idempotent power in the finite monoid of pairs (beta, (q_O)_O); no L_0, cycle lengths or dim(X)!.
4. §5: germs, tags and ways back replace dagger, Factorisation and Nominalising (old Claims 23-25, Lemma 26, Theorem 27, §6).
5. §2, Transfer Lemma: only for injections Y -> X' with y f in Y and the square commuting on all of Y; one square instead of the cube.
   Both uses (Lemma 22(b), Claim 25) are bijections Y -> X'.

`escape-idempotent.py`: escape.py with these shorter blocks, about 10,300 traps per seed (seeds 1-6), no failure.
Status: checked by Claude only, including a separate Claude referee for §4.2 and §5 (no mathematical errors; its wording points and the Claim 17 figure are fixed here).
The figure (Claim 19 there), the remark that Lemma 17 holds for any Sigma, and "distinct letters" in the running example are also in MT26-s4.tex, at the user's request.
