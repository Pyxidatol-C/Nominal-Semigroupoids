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

## `MT26-s4-F.tex` / `.pdf` (2026-12-26, at the user's request)

Started as a copy of MT26-s4-simplified (left untouched). Reordered on 2026-12-29 at the user's request; 24 pages. Checked by Claude only.
`MT26-s4-F-before-reorder.tex` / `.pdf` is the version just before the reordering. `MT26-s4-F-offers.md` lists what the reviews suggested but Claude did not apply (25 items, with LaTeX; they keep their first numbers, up to 35).

**Definitions** (all the user's choices, 2026-12-26 to 2026-12-29).

- **Independent copies.** For O = Orbit_A(y): #_x^n O is defined as the set of (y_1,...,y_n) in O^n with y_i \ind_A (x, y_1,...,y_{i-1}) for all i.
  E.g. #_{}^n A = A^(n). The user's notation (2026-12-29); that it equals #_x(O^n), the supp(x)-generic points of O^n, is a fact (a short lemma in Appendix A.4), not the definition.
- **Def 4 (exile).** Independent copies f_1, f_2, ... of f: (f_1,...,f_n) in #_{x,f}^n Orbit_A(f).
  (x, A) is an *exile* of f if x f_1 = x, but x f f_1...f_n != x for all n >= 0. There is no "returns" any more: a category *has no exiles* where it was "returning".
- **Weakly reversible:** if there is some X -> Y, there is also some Y -> X. (Was the other half of "semi-canonical" in earlier versions.)
- **Semi-canonical:** every endomorphism X -> X fixes all points of #_B X for some finite B.
- **Theorem 5 (dichotomy).** Either some endomorphism has an exile, and <Sigma> is orbit-infinite; or <Sigma> is orbit-finite, and Sigma^{<=n} = Sigma^{<=n+1} for some n.
  Here Sigma^{<=n} is the set of identities and composites of at most n generators; Claude's reading of the user's "<Sigma>^n <= <Sigma>^{n+1}". Decidability is in the margin.
- #^{->Z} X instead of #_{->Z} X; x \ind_A y for independence.

**Order.**

1. Notation. 2. Exiles: Theorem 5, Lemma 6 (an exile makes <Sigma> orbit-infinite), Lemma 7 (two quick tests), Claim 8 (k steps are enough), Transfer Lemma. 3. The induction, with a call graph.
4. Warm-up: one object, no dimension drops, every f semi-canonical (Lemma 9, Claims 10, 11, Lemma 12). 5. Dropping the dimension: from monoids to categories (Claims 13, 14, Lemma 15).
6. Top generators: semi-canonical by tags, weakly reversible by leaving out the generators without a way back (Def 16 to Lemma 22). 7. Back to the quotient (Claims 23-26, Lemma 27, proof of Theorem 5).
Appendix A: preliminaries on orbits, generic points, the Morley's, independence.

**Later on 2026-12-29** the user had suggestions 1, 2, 4 and 5 of the offers applied, asked for the notation for independent copies and for a Venn diagram at Claim 8,
and had the reordering's new Claim 12 dropped ("in a top monoid with no exiles, every f acts equivariantly on the generic points": a simple version of the old dagger functor for monoids).
So the warm-up supposes again that every f is semi-canonical, and the two claims on top morphisms (17, 18) are back in section 6, in front of the germs. All numbers from 9 on changed.
Lemma 9 (semi-canonical and no exile => canonical) is stated for one f, and used in sections 4 and 7. Claim 8 and Lemma 21 have diagrams.
Then, also at their word, the shorter **Transfer Lemma** (suggestion 34), without a map and without \bot: if for all pi_1,...,pi_n in Aut_A
x f^{pi_1}...f^{pi_n} = x iff x' f'^{pi_1}...f'^{pi_n} = x', then (x, A) is an exile of f iff (x', A) is one of f'. Its four uses are Claims 10, 13, 25 and Lemma 20(b).
Claim 23(c) (#^{->Z} X and x -> x^{X->Z} are equivariant in X and Z) is now a sentence before the claim. And #_x^n O instead of #_x(O^n), the user's preference.

**Reviews (2026-12-29).** Three rounds, each correctness, then style and simplification, then structure; 3-6 new Claude readers per step, and judges who filtered their findings.
No false statement and no broken proof in any round. Fixed: about ten small points in the first round (a citation, a convention, one wrong margin note), one inaccuracy in each of the other two.
The structure readers of the third round checked the notes against each of the user's wishes and found them all met.
After the third correctness review only wording changed: a citation and a reason added, repetitions removed, labels in one figure.
After the later changes: five more readers (all changes; sections 3-7 without Claim 12; suggestion 34), no mathematical error, a few wording and layout points fixed.
After the Transfer Lemma went in: three more (proofs, computer, first-time reader), no mathematical error; small points fixed. By computer (script not kept): Claim 10 on 110,793 random cases,
restrictions with a tag on 77,738, no failures; and the hypothesis is really needed for composites of length 2 and 3. Claim 25 and Lemma 20(b) were only read.
Not covered: objects of dimension 3 or more by computation; the appendix and the numerical bounds were checked by hand only (except the bound of section 4).

Tests kept here: `runs-test.py SEED N` compares Def 4 with the older definition by a map F on A-orbits of X x X, and checks (**), Lemma 7, its last example, Claim 8,
and that (x, A) can be shrunk to (x, A & supp(f)) (seed 1 with N = 100, seeds 2-3 with N = 300: about 21,600 cases with x f_1 = x but x f != x, no failures).
`pairs-test.py SEED N` compares the definition by F with the one in MT26-s4-simplified.
The reviewers' own scripts (not kept; no failures; run before these later changes, so with the old Claim 12 and the old numbers) covered: Theorem 5 on 1,304 random monoids; Claim 12, the Transfer Lemma, germs and tags, Ways back, Gamma', Claim 24, exit sets, and the examples of section 7.

## `MT26-s4-simplified.tex` / `.pdf` (2026-12-22, at the user's request)

A separate, shorter version of the whole proof (30 -> 24 pages), built around one notion: *exiles*.
Since 2026-12-24 (the user's request) it has the exile terminology of MT26-s4-images, and no traps, leaks or "points of no return".

- **Def 5, Lemmas 6 and 7, Claim 8, Theorem 9** say the same as in MT26-s4-images, with the same numbers.
  But Def 5 is worded differently since 2026-12-24, evening (next item); MT26-s4-images still has the old wording.
- **Fresh pairs (§1.4, Def 4, Fresh Pairs Lemma) and the new Def 5.** The old definition was followed by many small remarks
  ("this only depends on the orbit", "copies of f fix x, too"). They all are one fact, now stated once, before the definition:
  *if x, y are fresh for each other over A, and so are x' in Orbit_A(x) and y' in Orbit_A(y), then (x', y') is in Orbit_A((x, y)).*
  Now f *exiles* x over A if x f != x, but x' f' = x' for all x' in Orbit_A(x) and f' in Orbit_A(f) that are fresh for each other over A.
  This is equivalent to the old definition. "Generically fixes" and the Fixing Lemma are gone; the proofs that used them
  (Lemmas 6, 7 and 10, Claims 8, 11, 17 and 22, the Transfer Lemma, the remark at Theorem 9) are adapted.
- The Transfer Lemma stays in section 2, as sections 5 and 6 both use it.
- **Removed:** the old section 7 ("No return" lemma: an exile that never returns gives a trap), which is redundant now that one can decide whether an exile returns (Claim 8);
  and what only it used, such as part (b) of "Generic points of a single orbit". The old Theorem 10 is merged into Theorem 9.
- **What it no longer says:** trapless => orbit-finite, i.e. Q1.
- **The version before this** is `MT26-s4-simplified-traps.pdf` (26 pages); its source is `MT26-s4-simplified.tex` at commit e54f864.
  There, Theorem 9 is: orbit-finite <=> returning <=> trapless and leakless <=> trapless.

Other differences from MT26-s4:
1. 4.2: no strong objects, no rebasing. "Semi-canonical" = every X -> Y has some Y -> X, and endomorphisms act semi-canonically. Only dim = r is needed, not the degree.
2. Claims 11 and 17 (the quotient stays returning): one line, by functoriality of f -> f/Z.
3. (Only in the old PDF.) Lemma 30, Step 1: an idempotent power in the finite monoid of pairs (beta, (kappa_O)_O).
4. Section 5: germs, tags and ways back replace dagger, Factorisation and Nominalising. Lemma 24 (Ways back) holds for any Sigma'.
5. Transfer Lemma: for exiles that never return, with one commuting square instead of the cube.
6. Section 6: an image Xf is tagged by its codomain Y only.
7. The inductive hypothesis is in the statements of Theorems 19, 25 and 28.

Tests: `exile-steps-test.py` covers Claim 8 (see below). The other two are for the old PDF, with its numbering:
`escape-idempotent.py` (the blocks of Lemma 30, about 10,300 traps per seed, seeds 1-6) and
`no-return-test.py` (Lemmas 7 and 30 on random f over constants + A + A^(2); `python3 no-return-test.py SEED 2500`,
about 38,000 cases per seed, seeds 1-3). No failures.

The small fixes approved for MT26-s4-images on 2026-12-24 are in here too, where they apply (wording, labels of the squares in §1, the nonemptiness in the single-orbit lemma, two sentences of §6).

Status: checked by Claude only, not yet reread by the user.
After the change to exiles: three independent Claude reviews on 2026-12-24 (proofs; computation; a first-time reader). No error in a statement, proof, example or figure.

- Proofs: every statement re-derived; nothing relies on the removed parts.
- Computation (own exact code, not kept here): 512 checks of the examples and figures; Lemmas 6, 7, 10, 23 and 24, the Fixing and Transfer Lemmas, Claims 8, 11, 12, 15-18, 20-22, 26 and 27 on random maps or categories; Theorem 9 on random generator sets.
  Not covered: dimension 3 or more (but for one summand A^(3) at Claim 8), and about 2,100 generator sets that hit the size limits. These are undecided, not counterexamples.
- It found an example where no generator exiles anything, but the category is orbit-infinite.
  It is in section 2 now (just before Lemma 7), in a simpler form: phi_ab on A^(2) fixes the pairs that contain a or b, and sends all other (x, y) to (b, y).
- Changed after them, at the user's request (numbering unchanged): the example rho'_ab in section 2 (whether an exile returns can depend on A);
  the lead-in of the Transfer Lemma; "By the theorem" in the remark at Theorem 9; the plan at the end of section 3's first page; both uses of the IH in section 4 say why the category is returning;
  "the run x, x f_1, x f_1 f_2, ..."; why the restrictions in section 6 compose; small wording.
- Known and left alone, as harmless: in section 5, that every object has a tagged copy, and in section 6, <Sigma> = <Sigma_top> + <Gamma> + <Gamma><Sigma_top>, are stated without a reason; identities in <Delta'> = {f/Z};
  Claim 8 does not say how to test whether (x, A) is an exile (now the text after Def 5 does: one fresh pair is enough).

Then, the same evening, at the user's request (numbering and length unchanged):

- §1.4 and the new Def 5, see above. The sentence that a subcategory of a returning category is returning is gone (unused).
- The example phi_ab, and two conceptual sketches in the margin: the fates of an exile (at Def 5), and the proof of Claim 8.
  The picture for rho_ab has moved to Lemma 6, as the contrast to an exile that never returns.
- Checked by Claude only: two rounds with a proof referee each, who re-derived every changed proof. One gap in the first round (closed), only wording in the second.
  The final wording changes after the second round (in §1.4, section 2 and its examples) were not refereed again.
  Old and new definition agree on 137,500 random cases (code not kept). `phi-example-test.py` checks the example: among the composites of at most 4 factors,
  phi_ab phi_bc phi_cd phi_da is, up to renaming, the only one with an exile that never returns.
- Blind first-time readers (Claude) rated how easy section 2 is to follow: 5 and 6 out of 10 for the old text, 7 and 7 for the new one. Only two readers each.

Before the change to exiles (old numbering): three independent Claude reviews of this structure (commit eca0092:
line by line; logical architecture; counterexamples, with their own code) found no mathematical errors.
Their small gaps and wording points are in since 2026-12-24. By hand only, no code: Claims 18-19, Lemmas 24-25 and section 6.
MT26-s4.tex has only the corrected figure in its Claim 19, the remark that Lemma 17 holds for any Sigma, and "distinct letters".

## `MT26-s4-images.tex` / `.pdf` (2026-12-22, at the user's request)

A copy of MT26-s4-simplified with §4 and §5 rewritten to count images, and (later the same day) without traps and leaks.
It follows a colleague's remark: a category is orbit-infinite because it has orbit-infinitely many images, or orbit-infinitely many morphisms between two images.

**Exiles instead of traps and leaks** (the user's choice of name; "point of no return" is gone too).

- **Def 5:** f *exiles* x over A if f generically fixes Orbit_A(x) but x f != x. The exile *returns* if x f_1...f_n = x for some n >= 1, for fresh copies f_j.
  A category is *returning* if all exiles of its endomorphisms return.
- **Lemma 7:** two quick tests for "never returns": (a) f also generically fixes Orbit_A(x f); (b) an atom of supp_A(x) is missing from x f. These were traps and leaks.
- **Claim 8:** an exile returns iff x f_1...f_k = x, where k is the number of A-orbits of X. So it is decidable, and orbit-infiniteness is semi-decidable without traps.
- **Theorem 9:** orbit-finite <=> returning. The old Theorem 10 is merged into it, and the old section 7 (from points of no return to traps) is deleted.
- **What this version no longer says:** trapless => orbit-finite, i.e. Q1. It is still in MT26-s4-simplified-traps.pdf, section 7.
- The user's two closing questions about traps are reworded for exiles that never return.
  The upper bound of Q2 carries over; the lower bounds of Q3 have not been rechecked for exiles.

**Counting images.**

- **New §4.** Theorem 14: if <Sigma> is returning and has orbit-finitely many images, then it is orbit-finite. No inductive hypothesis.
  - Claim 10: a surjection I -> I has finite order. So morphisms between images are invertible as soon as there is a way back.
  - Lemma 13 (No extra atoms): if f in End(Y) maps I onto I, then f on I is supported by supp(I) and supp(Y).
    Otherwise f f'^{-1}, for a fresh copy f', has an exile that never returns. This is the analogue of "orbit-finite groups are finite".
  - Lemma 11 (Ways back) is Lemma 24 of the simplified version, moved. It is used twice: for the images, and for the top generators.
- **New §5.** For top generators, the induction only counts images.
  - Claim 18: in a returning category, a top endomorphism maps #_0 X onto itself and keeps the atoms.
  - #_{->Z} X is now the set of points that every X -> Z sends to generic points, not necessarily to the same one.
  - Claims 20 and 25: the image Xf is #_0 Y plus the rest of the image of f/Y.
- **§6** counts images too (Claim 29, then Theorem 14), since 2026-12-24.
- **Gone:** exit sets, semi-canonical categories, the values z_x, germs, tags by germs (Tagging lemma).
- **Length:** 25 pages, against 27 with traps and leaks and 26 for the simplified version.
- Not simplified: that orbit-infinitely many images give an exile that never returns is still only shown by the induction, not directly.

Tests: `exile-steps-test.py SEED N` (Claim 8, and shrinking A to A & supp(f), on random maps; seeds 1-3 with N = 1500 and 4-5 with N = 1000, about 199,000 cases),
`two-ways-test.py SEED N` (Lemma 13 and Claim 18 on random maps, still in terms of traps and leaks; seeds 1-3 with N = 4000, about 36,000 cases) and
`images-examples-test.py` (Claims 18, 20, 22, 25 and 29 on the running examples delta_a and rho_ab, over five atoms). No failures.

Status: four independent Claude reviews of this file on 2026-12-24 (two re-derived the proofs, one computed the examples and looked for counterexamples, one read it as a newcomer).
No false statement and no broken proof; one real gap, in the closure of Delta' under composites used by Claim 25, closed the same day.
Changed since, at the user's request (2026-12-24); numbering unchanged:

- Citations and reasons: Claim 18 cites Claim 16; both uses of the IH in §5 say why the category is returning; two steps of Theorem 14.
- Roadmap in §3: says that §5 needs ways back, and how §6 works (it bounds supports, it does not count images).
- §2: whether an exile returns can depend on A (example rho'_ab); "x returns" without A means A = supp(X).
- §5.3: the main text now says why a single object Z is needed.

A second round of three reviews the same day (notation, narrative, examples) found no error in a statement or proof. Changed after it, at the user's request:

- §2 reordered: Lemma 6 is "not returning => orbit-infinite", then Lemma 7 (two quick tests) and Claim 8 (k steps). They were 8, 6 and 7. The Transfer Lemma is now in §6, next to its only use. All other numbers are unchanged.
- Definition 5 says that all exiles (x, A) must return, for every A. The example rho'_ab is replaced by del_ab, which exiles nothing over the empty set.
- Running examples: rho_ab (restricted to its images I_ab) replaces q_abc in §5.3 and §6; delta_a replaces (s, e_bc) in §5. The old ones assumed what the section proves.
- "Generic" (B = empty) and "has ways back" are defined; the proof of Lemma 13 starts with its idea; the roadmap says why the IH applies.
- Removed as unused: Fixing Lemma (c), and part (b) of "Generic points of a single orbit".

A third round (correctness, three reviews) and a fourth (style, three reviews) read the text after these changes, the same day.
Correctness: no error in a statement or proof; all proofs re-derived, all examples recomputed; nothing tested above dimension 2.
Changed after them, at the user's request (numbering unchanged):

- One false lead-in, before Claim 18: a top endomorphism maps generic points to generic points *in a returning category*.
- Examples now stand where they are needed: Lemma 7 (new), Lemma 17 (delta'_a, from §5.2), the definition of #_{->Z} X in §5.3, and the note at the start of §6 (split in two).
- §6: the warning about partial functions comes after mu(Gamma') < mu(Sigma), and the converse on composites says what it is for.
- Pictures: in rho's (§2) a point that is away is not drawn, in §5.3 "back" is blue; labels of the squares in §1.
- Small wording, also in passages that come from MT26-s4.tex; that file itself is unchanged.
- Known and left alone, as harmless: empty objects in §6, identities in §4 and §5.3, I = empty in Claim 10.

The small fixes from the reviews of the simplified version that apply here too are in as well.
