# Working notes for the MT26 rewrite (for future Claude sessions)

**Layout of claude/ since the 2026-12-14 cleanup.**
- `v5/`: the notes (MT26.tex, MT26.pdf), with README.md holding the round-by-round history. This is the current version.
- `experiment/`: Claude's notes on the open questions at the end of v5. Start at experiment/README.md.
- `memory/`: this file, the user's PLAN.md, and the layout tools in tools/.

Everything else was merged into these or deleted. The tracked files are in git at commit 7a1ed03, e.g. `git show 7a1ed03:claude/v4/README.md`. The log below, and v5/README.md, still name some of them (v1–v4, the v2 review, proof-check.md, restructuring.md, loss-redundancy.md, trap-length-bound.md, claim12-rotation.md, running-examples.md, quotient-alternatives/); read those there.


**Goal.** Rewrite `original/MT26.tex` (theorem: ⟨Σ⟩ is orbit-finite iff it contains no pump; equality atoms) with better notation and structure. `original/` is the source and is not edited. All output goes in `claude/`.

**Status as of 2026-12-03 (step 1 + step 2 analysis done, no rewrite yet):**
- `claude/proof-check.md`: correctness check. Verdict: correct. Two fixes:
  - F1: in Claim 22, ζ must move all of π(supp x ∖ S), not only the atoms of z.
  - F2: the objects of Δ′ must be tagged by (a⃗, c⃗), otherwise the object {⊥} forgets a⃗.
  - Also F3 (empty-set edge cases) and many gaps, each tagged with a preliminary P1–P7.
- `claude/restructuring.md`: (A) the IH is used only twice (Γ′ in §2, Δ′ in §5); (B) proposed structure: IH-free Lemmas A–D plus a one-paragraph induction, no separate base case; (C) preliminaries P0–P8; (D) Pitts abstraction: strongest in PDF §4–5 (objects = A^(n), x^{a↦b} = concretion, generic-type space Ĝ), И-quantifier everywhere; (E) notation.

**2026-12-03, later:** the user asked to apply the restructuring (restructuring.md §B) and fixes F1 and F2 in `claude/experiment/`, with changes marked in colour.
- Done: `claude/experiment/MT26.tex`, plus a marked PDF (aux/MT26.pdf) and a clean PDF (aux/MT26-clean.pdf). The README there has the old→new numbering map.
- Marking convention: `\chg{}`, `chgblock` and `\chgnote{}` in ForestGreen. The clean build uses `\def\noshowchanges{}`.
- Also applied: F3, and the renaming Σ₁, Σ₀ → Σ_top, Σ_low.
- Not applied: preliminaries, the И notation, abstraction, the other gaps.
- The new numbering differs from the original's from Claim 12 on.

**2026-12-04: the user's review of v1, and v2.**
- The user liked keeping their notes intact, with the differences clearly marked. Keep doing this.
- Their comments, all applied in v2 (`experiment/MT26.tex`; v1 is kept in `experiment/v1/`):
  - μ(∅) = (−∞, 0), not (0, 0).
  - Drop the remark "max is attained". They meant max deliberately; such remarks annoy them.
  - No forward references ("time travelling"). In v1, Lemma A referred to Γ′ "defined in §3".
  - Σ^nm was a bad name (it looks like n·m); it is now Σ̃.
  - §2 of v1 was confusing for a first-time reader; make the narrative organic. v2 states each lemma in its own section, after its definitions. §2 is an informal outline, §7 assembles the induction, and the defined terms "top", "named" and "generically trivial" replace the classes 𝒯, 𝒩, 𝒪.
  - They liked the term "named" and asked whether it is in the literature. Answer: I coined it here. "Named sets" (Montanari–Pistore) is an existing term for something different. "Strong" matches "strong nominal sets" in the literature.
- The user agreed with "the rest" of proof-check.md without reading it in detail.

**2026-12-04: independent review of v2** (the user asked for it; the user has not yet responded to it).
- Nine referee agents read only `experiment/review/MT26-review-copy.tex`. The consolidated result, which I checked against the source, is in `experiment/review/SUMMARY.md`; the reports are `review/1-…md` to `review/9-…md`, the test scripts are in `review/scripts/`.
- Verdict: **no mathematical error**; 35 gaps, all repaired in the reports. The most substantive gap: Claim 19 does not show that the bound is uniform (repair: count the orbits of ⟨Δ′⟩).
- Weak points that v2 introduced, not the original:
  - moving the rank-0 base case into Lemma D(a) made the measure-drop sentence false for μ = (0,1);
  - Definition 14 via (†) needs the unproved converse of Claim 13 (better: define it via (−)*, as the original did);
  - §7 quotes facts that are only in running text.
- Top simplifications, each proposed independently by several referees: a "generic fixing" lemma (footnote remark 3 promoted); a "transfer of pumps" lemma; settling rank 0 first; Claims 15–18 as one proposition; dropping the names after Lemma B (renaming as a Pitts concretion). A sketched alternative architecture (one factorisation-forest induction over a partial germ functor) is in review/9 §4.3.
- Was open: is (Loss) redundant in Definition 2? Answered yes, see below. 26 small test systems remain undecided by computation (no evidence against Theorem 5).
- Nothing has been changed in `experiment/MT26.tex` on the basis of the review: ask the user first.

**2026-12-04, later: Loss removed, v3.**
- Another Claude session wrote `claude/loss-redundancy.md`. Its result: Loss is redundant for categories, because a Loss pump yields a Trap pump g = f f^{π₂} ⋯ f^{πₙ}. Trap is not redundant. I checked the proof; it is sound. The user then said "Remove the loss clause – this is sound. The proof to the first claim of section 4 needs to be longer", and "carry out your previous recommendations for a v3".
- Done: v3 in `experiment/MT26.tex` (both PDFs in `experiment/aux/`). v2 is archived in `experiment/v2/`. Purple (`\nw`, `nwblock`, `\nwnote`) marks the changes from v2; green still marks the changes from the original. The list of changes is in `experiment/README.md`.
- "First claim of section 4" is ambiguous. In the original it is Claim 18, now Claim 16, the one essential use of Loss. In v2/v3 it is Claim 9, whose proof was a hint. I did both: Claim 16 gained the lower-rank case (the argument of loss-redundancy.md §2), and Claim 9's proof is written out.
- The user then asked for the two new lemmas too, "still v3". Done: the Fixing Lemma and the Transfer Lemma, unnumbered in §1 so that the v2 numbering is kept. They replace the hand checks in Claim 7 and are cited in Claim 4, Remark 3, Lemma B, and Claims 16 and 20.
- Then also, still v3: Claims 15–18 merged into Proposition 15 (canonical action). Its statement is Claim 18's; its proof is Steps 1–3, which are the old claims with the user's text kept. Report 5's shortcut that avoids g_S was not applied. Numbering after it is three lower than v2 (Claims 19, 20 → 16, 17; Remark 21 → 18).
- Not done: the other simplifications in review/SUMMARY.md (the generic-points lemma for §4, dropping the names after Lemma B, and so on).

**Conventions used in my files:** compiled PDF numbering (§1 Pumps … §5 Quotient; Claims 21, 22 = the unlabelled claims of §5). Proposed notation: [x]_S^{#T} for generic relatives (currently underline{[x]_S}_T), X^{#T} and X^gen for generic points of an object, И for "for generic relatives".

**Open decisions for the user** (ask before the rewrite):
1. Adopt the Lemma A–D + short-induction structure?
2. Adopt the И / #T notation?
3. Use abstraction (Ĝ, concretion) in §4–5? In §3, keep X* or switch to f^♮?
4. Rewrite format. **Answered on 2026-12-03:** it does not need to be tufte-handout.
   - The user floated presenting some material in two or more colours or columns, one for each audience: model theorists, the Warsaw nominal-sets people (Bojańczyk-style), and group theorists (oligomorphic groups). They called this "at one point", so it is an idea, not a requirement.

**2026-12-03:** the user is reviewing `experiment/aux/MT26-clean.pdf`. Expect feedback on the restructured version.

**2026-12-04, later: v4 in `claude/v4/` (clean rewrite, no change tracking).**
- The user's instruction: from now on there is no change tracking against the original, and v3 is the knowledge baseline. v3 is archived in `experiment/v3/`. `experiment/MT26.tex` is still v3 and has not been changed.
- Notation (the user's choices): Orbit_S(x) replaces [x]_S. #_T X replaces \underline{X}_T, and is defined for a general X first, then for an orbit. The Transfer Lemma uses an injection u ↦ \underline{u} instead of φ. The user knows that x f and #_T X are written in different orders, and accepts it.
- Structure (the user's request): most special case first. §4: generically trivial generators. §5: top generators on strong objects. §6: top generators. §7: all generators. A preliminaries section §1 covers Orbit_S, #_T, μ, Transport and the Fixing Lemma (a)–(d). §3 states the induction and the standing IH.
- Style (the user's request): no footnotes. Examples and tikz sketches go in unnumbered `\marginnote`s, placed at their anchor without offsets. A note that sits between paragraphs can land on the previous page; anchor it inside a paragraph.
- My decisions: Def 17 (generically trivial) uses strong objects and (†) with renaming x^{X→Y}, and Claim 26 is an iff. Δ′ uses X/W, tagged by (X, W). The Lemma A–D letters are dropped.
- `claude/v4/README.md` has the structure and the v3→v4 notation and numbering maps.
- The user has not reviewed v4 yet.

**2026-12-04, later: naming guideline in v4.**
- The user asked for a consistent naming guideline. It is now stated at the start of §1 of `claude/v4/MT26.tex`, and `claude/v4/README.md` has the guideline and the full rename list.
- Support statements go in the ⊇ order (S ⊇ supp(x)). §1.1 now says that supp(x) is the least support: S supports x iff S ⊇ supp(x).
- supp(f) is the support of the triple (X, f, Y). The user said the old distinction between supp(X →f Y) and supp(f) was overblown. I kept the triple meaning because (†), Lemma 16, Claim 24 and Prop 18 need supp(f) ⊇ supp(Y).
- Later the same day: the user ruled out u, v, w and W, because they look like vectors. Points are now x, y, z and sets X, Y, Z, all with decorations. The page-1 running-example note has two tikz sketches of composites, f_{a_1} f_{a_2} f_{a_3} and g_a g_b.
- 2026-12-04, later: every margin note now has a sketch where one helps; the README lists the conventions.

**2026-12-05: loss-pump lemma and a sidenote on every page (v4).**
- At the user's request, the loss case of the canonical action is now Lemma 12 in §2 (`lem:loss`), proved for any S ⊇ supp(X). Before it: an unnumbered definition of loss pumps; a paragraph showing that Claim 11's proof also works for them (a lost atom of x_i is outside S and outside supp(f_j) for j ≠ i); and the reason they stay out of Def 9 (a category contains a loss pump only if it contains a pump, so one kind of pump suffices). Prop 19, Step 2 now cites the lemma. Every number from 12 on went up by one; README has the new tables.
- The user's rule of thumb (also saved in auto-memory): a page with no sidenote packs too much into one block, so split it or add notes, preferably with figures. Twelve pages (§§4–7) had none; each now has an illustrated note (listed in the README). New running examples: e_a on A ⊔ {⋄} (generically trivial, pumpless; X/X has two points), A^(2) → binom(A, 2) (f* onto, not injective).
- Check after each build: count margin text per page with `pdftotext -x 410 -y 30 -W 200 -H 740` (a bare page shows about 22 characters, the running head).

**2026-12-05, later: the user's second review round on v4.**
- supp(f) now means the support of the graph, as the user prefers. It contains supp(X) but not supp(Y). Wherever the codomain matters, supp(Y) is added explicitly; the README lists the places. The user's earlier remark only meant that adding supp(Y) does not break boundedness.
- Lemma 3 is now in parts (a) and (b), and the proof of (a) starts from the idea "every point of the orbit (there is one) has these atoms". Lemma 4(c) states Orbit_{S'}(x) ⊆ Orbit_S(x) first, with "or when". Its note says explicitly that #_T need not preserve the containment, nor contain x.
- Notes: the page-2 note was rewritten to have fewer examples and more explanation. Captions that described the obvious were cut, and explanation now sits above the figures. The last-page arrows point to the proposition being reduced to.
- New notes: Claim 22, case xh ≠ ⊥ (p. 18); e_a top and l_a low in §7 (p. 25). Several anchors moved to keep a note on every page; the README has the page-by-page table.
- Follow-up: when bounding the supports of morphisms, the codomain doesn't matter, because there are only orbit-finitely many objects, so their supports are bounded. The intro says this once, right after ⟨Σ⟩ is defined. Proofs then just bound the graph: Claim 21 throws in the supports of X_{i+1} and X_n, for a bound of 2N' + N_Δ + 2k per step, and Claim 33 no longer tracks supp(X_{n+1}). New illustrated note on p. 11, for the claim y g_n = y in Lemma 12: the lists of x_m, z, x_n and y, and the square formed by τ and σ.
- The user relaxed the sidenote rule: it is a rule of thumb, and a page without a note is fine. The p2 dimension note was anchored at Def 2, low on the page, and ran off the bottom. It now sits beside the paragraph after Def 2 (top of p3), so p2 has no note. To make room, the #_T Orbit_S(x) example moved into the proof of Lemma 4(a) on p4. To keep the other notes inside the text block, the pump examples moved to Def 9 and the reduction diagram to the proof of Prop 34. After each build, check that no margin text sits below y = 690 pt.
- Small fixes requested by the user:
  - Lemma 1 now says why the object supports are bounded (orbit-finitely many objects).
  - The standard facts say "finite set (or tuple)".
  - Lemma 3's proof now justifies the size equality by π fixing S pointwise and being injective, and the atom in the transposition argument is now a "fresh" atom b.
  - Lemma 3(b) uses the chain supp(y) \ S ⊆ supp(y) \ supp(Orbit_S(x)) ⊆ supp(y) \ S.

**2026-12-05, evening: restructuring round (v4, now 28 pages).**
- Lemma 4: the old (b) was dropped. The remark after Def 2 now reads #_{T ∪ supp X} X = #_T X = #_{T ∖ supp X} X, and the Fixing Lemma proof cites T, T' ⊇ supp(f). The old (c) and (d) are now (b) and (c). The proof of (a) starts with existence ("no algebraicity"), names y = x^π, and shows that every z lies in Orbit_{S∪T}(y).
- Lemma 5 names the top-dimensional supp(X)-orbits X_1, …, X_k.
- Empty sets are now allowed: dim(∅) = −∞, so μ(∅) = (−∞, 0). The nonemptiness hypotheses are gone from the intro, Defs 2 and 6, and Lemmas 5, 7 and 8. The base case of §3 is simpler.
- New §1.3 "Morley measure", before Def 6. "Morley rank" is mentioned only there.
- New §2.1 "From loss pumps to pumps", starting with Lemma 12. Its proof became black setup paragraphs plus Claims 13–16, so every number from 13 on went up by four (Theorem 17, …, Prop 38, Remark 39). The README tables use the new numbers.
- Notes re-anchored to keep every stack inside the text block:
  - Transfer square, into the Transfer Lemma's proof;
  - loss-pump examples, after their definition;
  - (†) examples, later in Lemma 21's proof;
  - X/X for e_a, after Δ' is defined;
  - binom, at item 3 of Claim 29;
  - decomposition figure, at the base case of Lemma 32.

  Pages 2 and 23 have no note, which is fine under the relaxed rule.

**2026-12-05, night: §1 made light; renaming uses # (v4, still 28 pages).**
- The user's request: the basic lemmas of §1 are unnumbered, routine proofs are omitted, and later sections use them implicitly. The old Lemmas 3, 4, 5 and 7 are now unnumbered `plainlemma`s, and Lemma 8 is the named Transport Lemma (`\TrpL`). The old Lemma 3 has its reason in the text before it, using a new standard fact: the support of a nonempty set contains the atoms all its elements share. Equivariance of #_T is a sentence after Def 2, and the measure lemma has no proof. All numbered citations of these lemmas in §§2–7 became plain wording.
- New numbering: Def 3 (μ), Def 4 (pump), Remark 5, Claim 6, Lemma 7 (loss), Claims 8–11, Theorem 12, Lemma 13, Def 14, Lemma 15 (Renaming), Lemma 16, Def 17, Prop 18, Claims 19–21, Prop 22, Claims 23–26, Lemma 27, Prop 28, Lemma 29, Prop 30, Claims 31–32, Prop 33, Remark 34. The README tables use these.
- Generic points of an orbit (a): the proof starts from the decomposition of Orbit_S(x) into (S ∪ T)-orbits. Generic points of a set (b): "supp_X can be replaced by supp_S in Def 2 (for #_T as long as T ⊇ S)", and the proof uses an orbit representative.
- The p5 example is now the user's X = {a, b} × (A ∖ {a, b, c}). The Transport and Transfer hypotheses only ask that S support the injection. The Fixing Lemma (c) and (d) say "the larger" and "the smaller orbit".
- The user's "Definition 15, Lemma 16" used the numbering from two builds ago, i.e. renaming. Renaming is now defined on #_{supp(Y)} X; Lemma 15(a) is a bijection #_{supp Y} X → #_{supp X} Y.
- Notes moved:
  - the A^(2) orbit example, to §1.1 (p2), without dimensions;
  - e_a, beside Prop 18;
  - the exit sets, up one paragraph, without the Y_2 \ Y_1 forward reference;
  - the xh ≠ ⊥ note, into its own paragraph;
  - the block note, to p24.
- Pages 18 and 25 have no note.
- Overflow check: with `pdftotext -bbox`, flag any page whose margin text (xMin ≥ 400) goes below y ≈ 690 pt. That is where the text block ends on a full page (body text ends at 688–691 pt). (An earlier version of this entry said that the y > 690 test misses overflows of about 20 pt, using 671 pt as the body bottom. That was wrong: 671 was a short page.)

**2026-12-05, late night: §4 canonical first; running examples (v4, 28 pages).**
- The user asked two questions. (1) Do the Transfer Lemma etc. handle loss pumps easily? Yes:
  - the Transfer Lemma needs one more bullet, since transport preserves supp_S, so a lost atom stays lost;
  - its uses (Claim 19, Lemma 31(b), Claim 33) have x′ and x′f′ in the transported set;
  - the xh = ⊥ case of Claim 19 does not use Trap;
  - Remark 5 extends;
  - the loss case of Prop 23, Step 2, becomes immediate.

  So "pumpless" could mean no pumps and no loss pumps, with §2.1 moved to the end as the upgrade. I proposed this; the user accepted it (see the next entry).

  (2) Are canonical generators closed under composition? No. On X_b = {b} × (A ∖ {b}), with π the swap of b and b′, let f send (b, b′) to (b′, d) and every other x to x^π, and let g send y to y^π. Then fg is a pump. So §4 now goes straight from "all of ⟨Δ⟩ acts canonically" (Def 16; §4.2 the quotient, then Prop 20) to (†) on the generators (§4.3: Lemma 21, Def 22, Prop 23, Prop 24).
- New numbering: Lemma 13, Def 14, Lemma 15, Def 16, Claims 17–19, Prop 20, Lemma 21, Def 22, Prop 23, Prop 24, Claim 25, Claims 26–28, Lemma 29, Prop 30, Lemma 31, Prop 32, Claims 33–34, Prop 35, Remark 36.
- New notes:
  - a running example per big step: §4 e_a (moved to the start of §4.1, p13, as it overflowed p12); §5 s and e_bc on A^(2) ⊔ {⋄} (p21, with the X* note on p22 adapted); §7 e_a and l_a (p26);
  - "Pumplessness is needed" (p19);
  - the Claim 6 sketch (p8): fixed, moved, then trapped, with f_a as the instance.
- Moves to fix overflows: the X/Z schematic, up into the §4.2 opening paragraph; the exit-sets figure, to p16 after the definition of Y_i, where its caption now says Y_2 ∖ Y_1. Pages 18 and 23 have no note.

**2026-12-05, after midnight: loss pumps carried through; "sealed" (v4, 29 pages).**
- The user said yes: carry loss pumps through and move §2.1 to the end, "but maybe call it something else". I first read "it" as the combined hypothesis and called it *sealed*; the user then said they meant loss pumps (see below). Σ is *sealed* if ⟨Σ⟩ contains neither pumps nor loss pumps.
- §2: loss pumps are defined after Remark 5; the Transfer Lemma also covers them (a (Loss) bullet); Claim 6 covers both kinds.
- §3: Theorem 7 (no pumps), then "sealed" and Theorem 8 (sealed implies orbit-finite). The inductive hypothesis is Theorem 8, and it stands until the end of §7.
- §§4–7: "pumpless" became "sealed" throughout. Claim 15, Lemma 27(b) and Claim 30 transfer either kind. Prop 19, Step 2 ends at "f is a loss pump" without Lemma 33.
- §8 (formerly §2.1): it derives Theorem 7 from Theorem 8 and Lemma 33, followed by Claims 34–37.
- New numbering: Def 4, Remark 5, Claim 6, Theorems 7, 8, Lemma 9, Def 10, Lemma 11, Def 12, Claims 13–15, Prop 16, Lemma 17, Def 18, Props 19, 20, Claims 21–24, Lemma 25, Prop 26, Lemma 27, Prop 28, Claims 29, 30, Prop 31, Remark 32, Lemma 33, Claims 34–37.
- Notes moved to stay on the page:
  - the Transfer square, to its second proof bullet (p8);
  - "Being sealed is needed", to Step 2 of Prop 19 (p17);
  - the §5 running example, to "Next we record…" (p19);
  - the block note, to the *-prefix definition (p21);
  - the named-copies note, to the Naming Lemma (p23).
- Correction from the user: "call it something else" meant **loss pumps**. They are now **leaks**. The condition keeps the label (Loss), next to a pump's (Trap). "Sealed" stays (no pumps and no leaks), and §8 is "From leaks to pumps". Labels such as lem:loss and cl:loss-* are unchanged.
- Reflow after the rename: 29 pages. Five notes were re-anchored:
  - binom, to the start of item 3's proof (p20);
  - the block note, to "and the last block lies in" (p22);
  - named copies, to "We make them strong…" (p22);
  - the §7 running example, to "Then Σ_top is equivariant" (p24);
  - the reduction diagram, beside Remark 32 (p26).

  Pages 23 and 29 have no note.

**2026-12-05, evening (2): independent review; ⟨Σ⟩ sealed (v4, 29 pages).**
- At the user's request, "sealed" is now a property of the category: "a category is sealed if it contains neither pumps nor leaks". Theorem 8 reads "If ⟨Σ⟩ is sealed, then it is orbit-finite", and the text says "with ⟨Δ⟩ sealed" throughout. The note on p17 is titled "⟨Δ⟩ must be sealed".
- The independent review workflow (run wf_689b2c99-b30) used 5 reviewers, each followed by a verifier. Full results: /private/tmp/claude-501/s/270017679149/scratchpad/review.json. They found no mathematical errors or gaps. 26 minor findings: the confirmed clarity points are fixed (see the README "Independent review" section), and the simplifications are listed there for the user to decide.
- An editor auto-build (latexmk, LaTeX Workshop) writes to the same aux/ folder. A concurrent build can leave stale or undefined references; rebuild if that happens.


**2026-12-05, evening (3): unused material dropped; §4 reordered with (†) first (v4, 28 pages).**
- The user asked: "drop the unused material you listed, and do the small restructurings. Leave leaks as is for now."
- Dropped:
  - Remark 5, and Fixing Lemma (c) (larger orbit); old (d) is now (c), which Lemma 31 cites;
  - the first bullet of the base case;
  - the converse of Claim 22;
  - the surjective/idempotent sentence before the Factorisation Lemma;
  - "a generically trivial Δ is top".
- Restructured:
  - the new Claim 18 (top iff (#_S X)f = #_S Y for S ⊇ supp f ∪ supp Y, and then supp_Y(xf) = supp_X(x)), cited by Claims 19–21;
  - Claim 16's "f generically fixes Orbit_S(x)" paragraph, moved into the case xh = ⊥;
  - Claim 28 (formerly 30), now proved as the equivariant image Φ on Γ × ⟨Γ′⟩;
  - §4 reordered: 4.1 ends with the single-morphism definition of acting canonically; 4.2 has (†), Lemma 11, Def 12 (generically trivial) and Prop 13 (Canonical action); 4.3, the quotient, assumes generically trivial with ⟨Δ⟩ sealed and ends with Prop 17. The old Def 12 is gone. This reverses the canonical-first order.
- New numbering: Def 4, Claim 5, Theorems 6–7, Lemma 8, Def 9, Lemma 10, Lemma 11, Def 12, Prop 13, Claims 14–16, Prop 17, Claims 18–22, Lemma 23, Prop 24, Lemma 25, Prop 26, Claims 27–28, Prop 29, Remark 30, Lemma 31, Claims 32–35. The README has the full map.
- Notes re-anchored after the reflow:
  - the pump examples, to the end of Def 4;
  - "⟨Δ⟩ must be sealed", to the lead-in to Prop 13;
  - the Γ′ note;
  - the Claim 27 square;
  - the reduction diagram, beside Prop 29 (p25);
  - the (†) examples, to the statement of Lemma 11 (top of p12): beside (†), at the foot of p11, it ran off the page.

  Pages 11 and 20 have no note.
- Independent check (workflow wf_71ab206e-066: five checkers, plus refuters). Three findings were confirmed and fixed:
  - the lead-in to Claim 18 now says "whose atoms it cannot see" (as written it was false for #_∅: f_a sends a to ⊥);
  - the §4 roadmap now says "whose atoms its codomain cannot see", not "all generic points";
  - Claim 28: Φ was ill defined when the codomain of h is empty (∅ × {Z} = ∅), so morphisms with empty domain are now set aside.

  The refuters rejected two other findings ("Conversely, if ⟨Δ⟩ is sealed"; "Now we ask less").
- Backups in /private/tmp/claude-501/s/270017679149/scratchpad/:
  - MT26-before-simplify.tex and README-before-simplify.md (before this round);
  - MT26-pre-verifyfix.tex and README-pre-verifyfix.md (before the verification fixes).
- Still open: leaks are used only in Prop 13 Step 2. The user said to leave them as is for now.

**2026-12-05, night: v5 (claude/v5, 28 pages).** The user copied v4 to v5 and listed eight changes. The details are in v5/README.md, under "Changes from v4".
- §1:
  - margin sentence: Orbit_S(x) need not lie in X (the monster set);
  - the orbit lemma states the chain supp(y)∖S ⊆ supp(y)∖supp(Orbit_S(x)) ⊆ supp(y)∖(supp(y)∩S);
  - "Generic points of an orbit" (a) is now "#_T Orbit_S(x) is a single (S∪T)-orbit", with a shorter proof via an iff. The user's iff (equal intersections with T) is false; counterexample x=(a,b), S=∅, T={a,b}, τ=(a b). The proof uses the version with supp_S(x^π)∩T = ∅;
  - "Generic points of a set" writes the explicit decomposition X = Orbit(x_1) ⊔ … ⊔ Orbit(x_k) ⊔ …, with "(a) is clear";
  - the Transport Lemma is removed. Its fact (an injective f supported by S preserves supp_S and μ) is now the last sentence of measure lemma (c).
- The Transfer Lemma subset is now Y′ ⊆ X′. It is used with Y′ ≠ X′ only in Claim 15 (Y′ = X_0/Z∖{⊥}).
- Rename:
  - pump → trap, sealed → trapless and leakless; title "no traps";
  - §3: Theorem 6 is "trapless and leakless ⇒ orbit-finite";
  - §8 is "Leaks are redundant": Theorem 30 says orbit-finite iff trapless.
  - The leak cost before §8 is about 10 typeset lines.
- Numbering: v4's Theorem 7 → 6; v4's 8–29 → 7–28; Remark 30 → 29; new Theorem 30; Lemma 31 and Claims 32–35 unchanged.
- Verification workflow wf_4aa24db4-fac (5 checkers plus refuters; results at /private/tmp/claude-501/s/270017679149/scratchpad/v5review.json): no math errors.
  - Fixed: "a trapless category is also leakless" → "a trapless ⟨Σ⟩" (false for arbitrary categories); "The rest of the note is devoted…" → "We now prove the converse:"; the atoms b, b′, d are distinct in the margin example (now headed "The hypothesis on ⟨Δ⟩ is needed"); other small nits.
- Layout: many notes were re-anchored (see the README page table). Pages 11, 17 and 20 are bare.
- I deleted v5/aux/monoids-MT26.pdf at the user's request: an old v4 snapshot that the user had saved with Preview. v4/aux still has a copy.
- Backups in the scratchpad:
  - MT26-v5-start.tex (= v4);
  - MT26-v5-pre-verifyfix.tex;
  - README-v5-copied-from-v4.md.

**2026-12-05, late night: v5 second round (claude/v5, 29 pages).** The user sent seven more comments. The details are in v5/README.md, under "Second round of changes".
- S, T, C for finite sets of atoms. §8's U became C, and its atom u became d.
- p3 sentence rephrased so it has a single "and".
- Orbit-(a) proof:
  - The no-algebraicity parenthetical is gone.
  - The user asked again why their iff fails, and whether it holds for cardinalities. Answer: (a,b) and (b,a) with T = {a,b}; for cardinalities, (a,d) and (b,d). It does hold for sets of atoms.
  - The proof now uses the true general version: equal intersections with T, plus the same (S∪T′)-orbit for the common intersection T′. When T′ = ∅ the second condition holds automatically.
- Proof of (b) of the generic-points-of-a-set lemma now starts "For x ∈ X, as S ⊇ supp(X), …".
- Def 4: item 2 is "and xf ≠ x, but f generically fixes Orbit_S(xf)". The labels (Trap) and (Loss) are removed everywhere.
- The Claim 5 figure is now a staircase f_1..f_4 with no crossing arrows.
- §4.1 is now "Canonical action". Def 7 (acting canonically, with the renaming) comes first, followed by the explanation: strong sets, Lemma 8, why #_{supp Y}, then Lemma 9. Old Lemma 7 and Def 8 swapped numbers.
- Verification workflow wf_6d312e3c-679 found no math errors. Its one confirmed finding was the Transfer-square note: re-anchoring had put it ahead of where f′ is defined, so it went back into the proof of Claim 26, on p25. Results in scratchpad v5review-round2.json.
- Layout: many notes re-anchored; bare pages are 23 and 29.
- Backups in the scratchpad: MT26-v5-before-round2.tex, README-v5-before-round2.md, MT26-v5-round2-preverify.tex.
- Follow-up the same night: the user called the (a,b)/(b,a) counterexample "boring" and said to "check how supp_S(x^π) maps into T".
  - The proof of orbit-(a) now opens with Orbit_{S∪T}(x^π) = {x^τ : τ ∈ Aut_S(A) maps supp_S(x) into T as π does}.
  - It is a set equality, not an iff in π and τ, because x^τ fixes τ on supp(x) only up to the symmetries of x.
  - The margin note illustrates the formula on its own figure; the counterexample sentence is gone.
  - The document is back to 28 pages; notes were re-anchored, and every page now has a note.
  - Backup: scratchpad MT26-v5-before-mapsinto.tex.
- The new orbit-(a) proof was checked independently by two agents, a refuter and a first-time reader, each brute-forcing it on a finite model. Both found it correct. The margin note's bπ and bτ were fixed to b^π and b^τ. The unstated existence of π (needs A infinite) was left as the user wanted.
- The user then asked for a short remark: the proof now says "(one exists, as A is infinite)" for the choice of π. The last sentence was tightened, so the document is still 28 pages with a clean layout.
- The standard-facts list (§1.1) now includes the extension of finite injections to permutations and no algebraicity (A is infinite, so finitely many atoms outside S can be moved outside any finite T by some π ∈ Aut_S(A)). The orbit-(a) proof says "(one exists, by no algebraicity)". The document is 29 pages; the §7 running example sits on p24, and pp23 and 29 have no note.

**2026-12-06: v5 third round (claude/v5, 28 pages).** The details are in v5/README.md, under "Third round of changes".
- Small edits:
  - Orbit-(a) proof is cut after "agrees with π on them", as the user asked. The checkers flagged that the proof no longer concludes (a). It was left as is and raised with the user.
  - Measure lemma (c): new paragraph for injective f, plus "no orbits are merged".
  - Fixing Lemma restated with T and T′.
  - Claim 5: added the disjointness of supp_S(f_i, x_i).
  - Base-case margin example g_{abc}.
  - Standard facts are now bullets.
- §4 restructured:
  - Strong sets first; renaming defined in two sentences plus Def 7; (†) is acting canonically.
  - §4.1 Quotient assumes all of ⟨Δ⟩ acts canonically, ending in Lemma 12.
  - §4.2: (‡) (the old †), Lemma 13 ((‡) for all ⇒ (†) for all), Lemma 14 (closure under composition), Def 15, Theorem 16.
  - Explicit tags ⌜x⌝^X_Z.
  - No Propositions in §4; numbering 7–16 unchanged, so §5 on keeps its numbers.
- Pitts question answered in chat, from a research agent:
  - Orbit_S = hull_S.
  - The Fixing Lemma is the some/any property of И.
  - Strong = Tzevelekos' strong support.
  - Renaming = concretion of a generalised abstraction (⟨X⟩x)@Y.
  - No counterpart for canonical action, quotient, measure or traps.
  - Verdict: useful as remarks, not as machinery.
- Verification workflow wf_773e5fb6-2e5 found no math errors in §4. Five confirmed fixes were made: the Claim 21 lead-in, the tag shorthand order, supp of Y_i, the hypothesis note, and the base-case chain.
- Backups in the scratchpad: MT26-v5-before-round3.tex, MT26-v5-round3-preverify.tex, sec4-old.tex, README-v5-before-round3-final.md.
- Fourth round (2026-12-06):
  - Props 23, 25, 28 are now Theorems. Claim 5 is now Lemma 5; Lemma 14 is now Claim 14. Rule: important = theorems, useful = lemmas, rest = claims.
  - Orbit-(a) proof: "It is easy to check that ..." plus the one-sentence conclusion. Document is 29 pages.
  - Investigation wf_8985ef65-67a: should Orbit_S(x) be identified with (A∖S)^(d)/G_x? Verdict: no, not as a preliminary; at most margin notes.
  - Side wins found, not applied, offered to the user:
    - renaming via a π that fixes supp_X(x), which drops the τ step in Lemma 8(b);
    - Claim 35 proof running y through f_1..f_n, about −8 lines; test copy in scratchpad c35test/.
- Fifth round (2026-12-06), all verified by workflow wf_7294f7c1-39c (no math errors):
  - Renaming is now defined via a π that fixes supp_X(x); the τ step in Lemma 8(b) is gone.
  - Claim 35 proof runs y through f_1..f_n.
  - §4 side examples now use A∖{a} and t_ab. The e_a running example stays, because objects A∖{a} admit only identities under §4's assumptions (explained to the user).
  - Fixed glued spaces and spurious paragraph breaks left by note re-anchoring; mv.py hardened.
  - W → Y′ in Claim 27.
  - 28 pages.
- Transfer Lemma: y → y′ (user request, 2026-12-06), then superseded: at the user's suggestion the injection was reversed to y ∈ Y ⊆ X ↦ ⌜y⌝ ∈ X′, guarded by ⌜y⌝f′ ∈ ⌜Y⌝. All three uses (Claim 11, Lemma 24(b), Claim 26) are now tagging maps. Build: 28 pages, clean. Backup: scratchpad/MT26-v5-before-reverse.tex.
- Sixth round (2026-12-06/07), details in v5/README.md under "Sixth round":
  - The user's nine items. Lemma 1 moved to the end of §1.1. Set lemma (b) restated for S ⊇ supp(X). Fixing Lemma proof rewritten for the user's new (a)–(d), and all citations relettered. Transfer Lemma and Lemma 8(a) proofs tidied. Claim 10's TODOs became a three-stage support bound. Claim 11's second case rewritten.
  - New figures: Claim 10 with five generators; the Claim 11 dichotomy; the g staircase; a Venn diagram.
  - Answered in chat: #_T only for T ⊇ supp(X) would be worse. The set lemma (b) does specialise to T = S. And (f_1/Z)(f_2/Z) ≠ (f_1 f_2)/Z in general.
  - Verified by workflow wf_7799dd8d-de8: no math errors, about ten unstated conclusions fixed. 29 pages, no overflow; pp. 6 and 18 are bare. Notes on pp. 16 and 24 use \marginnote[-k\baselineskip].
  - `.gitignore` added (.DS_Store, aux/), and the claude/*/aux folders untracked. original/aux and the root .DS_Store are still tracked (offered to the user). Nothing committed.
  - Editor hazard: the user's VS Code buffer was unsaved, and "Overwrite" on the save conflict wrote it over the file. It was restored from scratchpad/r6/work.tex. Also, LaTeX Workshop rebuilds into aux/ on every change, so build in the scratchpad (r6/b6.sh) and only rebuild aux/ afterwards.
- Seventh round (2026-12-07), details in v5/README.md under "Seventh round":
  - RUNNING examples: header "\emph{RUNNING example.}" for examples used later (p1 f_a, p8 f'_a, p11 e_a, p20 s/e_bc); later notes say "the running example f_a" (lower case, no re-definition). §7 example demoted to "Example.".
  - All 39 notes rewritten tersely (workflow wf_e1d693cc-8f9: 4 rewriters + 4 adversarial reviewers; prose about 1700 → 1140 words). Figure code untouched (placeholder substitution, scratchpad r7/merge.py).
  - Set lemma (b) restated to its use (top S-orbits = #_S of the top supp(X)-orbits; proof via orbit lemma (a)); Claim 17 and the Morley paragraph adapted; independently checked, correct.
  - 29 pages, no overflow; pp. 6, 18 bare; offsets on pp. 7, 16, 24. Nothing committed.
  - Follow-up: running-example maps renamed f_a → \del_a, f'_a → \del'_a, g_a → \const_a, and the §5 low map → \const_\bot (macros via \operatorname so "a \del_a" is spaced). User: specific examples may break the letter convention.
- Eighth round (2026-12-07), details in v5/README.md under "Eighth round":
  - The user's nine items. Notes on pp. 1–10 trimmed:
    - lists in notes via a new `mitems` environment (enumitem);
    - const_a : X → X fixing ⊥;
    - the p8 header "look for traps in ⟨Σ⟩, not just in Σ";
    - the Lemma 5 note is now two sketches (trap and leak), no text;
    - the base-case note cut to its core idea.
  - §8 became Appendix A (\appendix; labels and numbers unchanged).
    - The proof was restructured: a plan paragraph; lists in order of arrival; types; Claim 33 (Shift: one τ maps runs and lists); persistent and transient atoms; the witness via τ and τ′.
    - New or redone notes: blocks, Shift ladder, timeline, the "C is needed" example on A ⊔ Ā, and the two-comparison diagram.
  - Verified by workflow wf_2ed6d6e7-d1d (5 checkers plus verifiers; scratchpad/r8/verify.json).
    - No math errors in the argument.
    - The first "C is needed" example was false (f f was already a trap) and was replaced (b̄ ↦ ā).
    - The first-reader gaps were filled.
  - A^(k) is now undefined (the p2 note lost its definition). The user decided to keep it that way: it is standard for the audience, like binom(A, k), and the p2 picture is a reminder.
  - Layout: 31 pages, no overflow, pp. 6, 18 and 31 bare. A new ink-based overflow check (scratchpad/r8/inkcheck.py) found that round 7's p9 figure overflowed; it is now fixed.
  - Follow-up: Appendix A on a new page, headed "Appendix A"; the date line is now a timestamp to the minute ("7 December 2026, 14:42"), not "version 5". Update it by hand at each version. 32 pages; blocks note raised 3 lines. Committed on branch claude/mt26-rewrite at the user's request, including the aux untracking and .gitignore.
- Ninth round (2026-12-08), details in v5/README.md under "Ninth round":
  - The user edited v5 themselves and committed (246c1d3 "human returns"): generic fixing is now a numbered Definition 4 (every number from 4 on went up by one; labels unchanged), set lemma (b) restated for (T ∪ supp X)-orbits, notes on pp. 2–4 and the h_a note changed, intro remark on codomain supports dropped.
  - Checked by workflow wf_359b5f12-94f (4 checkers, 2 refuters per finding): no math errors; fixed the user's slips (false "this time containing x", undefined b′, stale #_S, missing reason for #_T = #_{T ∪ supp X}, typos). "whilst fixing S" left as deliberate.
  - New margin sanity check (p. 6; first headed "Proof:"): generic fixing depends only on the set Orbit_S(x).
  - Layout: notes moved on pp. 8, 9, 27, 29; 32 pages, no overflow; pp. 18 and 32 bare.
  - Source layout, at the user's request: one sentence per line, prose lines ≤ about 110 chars. Tools kept in claude/memory/tools/: linebreak.py (whitespace-only; asserts it), layoutcheck.py (margin text and ink overflow per page), pdfsame.sh (page-by-page render comparison). Run linebreak.py after every edit round, and check pdfsame.sh against the build before it.
  - Date line updated to "8 December 2026, 00:40". Nothing committed.
- Tenth round (2026-12-08), details in v5/README.md under "Tenth round":
  - Review wf_ec844f76-f80 (60 findings, two verifier votes each): no false statements, 2 gaps (Lemma 22: ⟨Σ⟩_{≤k} equivariant; §7: μ(Γ′) over all objects), slips, simplifications. The user decided each one.
  - User decisions: §4 says "Recall from Tzevelekos" (citation later); Lemma 6 legend short ("don't overexplain"); top/low legend dropped; Claim 15 ((‡) closed under composition) dropped, Def 15 asks (‡) of every morphism; Fixing Lemma (b) moved out of the lemma as a sentence (π ∈ Aut_S(A), "by equivariance"); P for persistent atoms is fine.
  - Also applied: Lemma 9 trimmed to what is used; Claim 12 merged; measure lemma (a) gone; §6–§7 chain once, Claim 27 via Lemma 1; Appendix A restructured: (S ∪ P)-orbit types, no lists; naming line a⃗, b⃗, t⃗.
  - Drafted per section on copies (wf_45a6ac8a-070; scratchpad/r11/drafts, merge.py), checked by wf_ef53ef38-791 (16 checkers; no errors).
  - Numbering: every number from 15 on is one lower than in round 9 (Thm 16 generically trivial, Lemma 22 Factorisation, Thm 23, Lemma 24 Naming, Thm 25, Thm 28 all generators, Remark 29, Thm 30, Lemma 31, Claims 32–35).
  - Layout: 30 pages, no overflow, no bare page.
  - Date line updated to "8 December 2026, 05:30". Nothing committed.
- Preamble (user's request, 2026-12-08): yjj-misc26.sty inlined, only what MT26 uses (README "Preamble" section). PDF pixel-identical; positioning library is needed (3 sketches shift without it). Stale aux/MT26.aux (biblatex) deleted. Then v5/yjj-misc26.sty deleted (build without it pixel-identical) and rounds 9–10 + preamble committed at the user's request.
- Shortest-trap bound (user's question, 2026-12-08): write-up in claude/trap-length-bound.md, verified by wf_d4582eca-166. No bound in dim and number of orbits alone: L1 (objects O_c tagged by K-tuples, generators rotating the tag) forces length g(K) with d = 1, 2 orbits. With K = max |supp(X)| added, the Shortening Lemma (pigeonhole on R-orbits of the states (X_t, x_t, y_t, z_t), conjugate the tail) gives N <= n^3 (2K+4d+1)^{3K+5d}, for traps alone, independent of Σ; for monoids d and n suffice. Lower bounds: g(K), g(d), (n-1)^2 (example C, d = 1). Not in MT26.tex. Nothing committed after f7da13c.
- Eleventh round (2026-12-08), details in v5/README.md under "Eleventh round":
  - The user's seven items:
    - Transfer Lemma: yf ∈ Y stated explicitly, plus a margin cube (front face f/f′, back face the dashed restrictions; top and bottom do NOT imply back, as there is no edge X → X′);
    - Def 8: one sentence; the strong-permutation paragraph went;
    - Lemma 9(c): the map is named, #_{supp Y} X → #_{supp X} Y, with a new proof;
    - the old (†) was uncited, so it went; old (‡) is now (†);
    - §4.1: oval shaded (sketchshade), k → K, an abstract Venn note for Claim 11, Claim 12's dichotomy as itemize with the cube note;
    - Appendix A removed (verbatim in loss-redundancy.md §6).
  - New §4 running example: the user's map moved to A^(2), q_abc ((a,b) ↦ (a,c), (a,x) ↦ (b,x), rest ↦ (b,a)), restricted to its images L_abc. Δ = the restrictions L_abc → L_bde; composites depend only on their ends; canonical with nontrivial renaming; μ(Δ′) = (0,7) < (1,1); exits Y_1 ⊊ Y_2. §7 closes the loop: Σ = {q_abc} is all low, and its restrictions are Δ plus low maps. Checked by wf_d5353252-f80 (the user's binom(A,2) map is not canonical, and its image is not strong).
  - Raised with the user, unchanged: the title "-- no traps" now rests on the removed appendix; Claim 10 is left for the user.
  - Layout: 26 pages, no overflow, no bare page. Date line "8 December 2026, 22:00". Nothing committed.
  - Follow-up (evening):
    - Claim 12's T paragraph is now an itemize. Layout fixed: Lemma 22's block note raised by 3 lines; the Γ′ note at "The trick here".
    - Fixed two slips in the user's new edits: \gen → \Gen in Lemma 9(b); "supp(X) → supp(Y)" → ∪ in Def 8's added sentence.
    - Simpler proof of Claim 12: workflow wf_1578b90d-f87 (5 angles; refuters plus simplicity referees; judge; 2 final refuters) found none. g on X_i is forced, and there is no uniform transfer, since ⌜⊥⌝ has empty supp_S.
    - The rotation-fact version (Fact A, plus Fixing Lemma (d) "Rotation") is written up in claude/claim12-rotation.md, with a scratch build in r13/rot.tex. It is not applied; the user decides.
    - Correction: in the case ⌜x⌝h = ⌜⊥⌝, xf ≠ x always.
- Twelfth round (2026-12-09), details in v5/README.md under "Twelfth round":
  - Rotation proof of Claim 12 now in MT26.tex (Fixing Lemma (d), Fact A sentence); claim12-rotation.md marked applied.
  - The user's five items:
    - generic-points lemma (b) and Fixing Lemma (c) are same-dimension statements, (c) an iff;
    - zigzag (Cantor–Bernstein) sketch at (d) and at Claim 12's first bullet;
    - Fixing Lemma (a) has five clauses (i)–(v), easy downwards, (v) ⇒ (i) the work;
    - Transfer Lemma: two triangles joined by the tagging, red path = condition;
    - one running example §3–§7, "two lines" X_ab = {a,b} × A with s, m (top) and q_ab (the user's q on full lines, low), a reverse plan paragraph in §3 and a long note at "Call".
  - Old examples removed: q_abc/L_abc, (s, e_bc), A∖{a,b} naming, del_a/const_⊥ top/low.
  - Checked by wf_c6a13498-81f (lemmas ok; two-lines ok after precision fixes; q variant ok; model-theory claims for the reply).
  - Model-theory tangent answered in the reply only (types over finite real S = S-orbits; #_T = non-forking extension; global types = single orbits up to same-dimension overlap; generic fixing = Fix(f) ∈ p_O).
  - Layout: 26 pages, no overflow, no bare page; linebreak.py pixel-identical. Date line "9 December 2026, 14:49". Nothing committed.
- Thirteenth round (2026-12-09, evening), details in v5/README.md under "Thirteenth round":
  - The user's five items, designed by workflow wf_82355b2a-1ac (one designer + adversarial checker per item), merged by hand:
    - Transfer Lemma: the round-11 cube is back, the condition's path in red (diagonals are now arrows: hooks on the left, dashed partial identities on the right); the squares are "its back face";
    - the §3 paragraph "In reverse, …" is gone; the reverse plan lives in the RUNNING note at "Call"; low generator const_ab, the constant (a, b), right absorbing in End(X_ab) (replaces q_ab); a \newpage ends §3;
    - Claim 11 sketch: # labels in the figure, bread slices Y_1, Y_2, Y_3 = Y_4, Y_5 = Y_6, Y_n (the user's follow-up; was Y_3 = Y_4 = Y_5, Y_6 = Y_7), a time axis with dotted f_j/X_n, thick f_{i+1}, dashed renaming;
    - Claim 12: g drawn once around a cylinder, x ↦ y and x^π ↦ y^π parallel (flat alternative in the scratchpad, r15/claim12/alt-flat-staircase.tex);
    - Fixing Lemma (d) restated for S ⊇ supp(g) ∪ supp(Y), no fresh x: gh gen. fixes Orbit_S(x) ⇒ hg gen. fixes Orbit_S(xg); proof via a separate generic x′ and the Morley-measure lemma (b); zigzag colour-coded (Orbit_S(x) red, Orbit_S(xg) blue); Claim 12's first bullet now uses (b), (c), (d).
  - Reviewed by wf_3ab3f184-837 (math, rendering, fidelity): no errors; nits applied (z_ab → const_ab, "each other's images", cylinder note says z and y, raises adjusted).
  - Left for the user: base-case note on p. 10 sits below its anchor; points of X_ab written (u, x).
  - Layout: 26 pages, no overflow, no bare page; p. 10 is full (ink 690pt of 692). linebreak.py pixel-identical. Date line "9 December 2026, 21:06". Nothing committed.
  - Follow-ups (late): Claim 11 cuts Y_3 = Y_4, Y_5 = Y_6 (the user's "Y5 = Y5" read as Y_5 = Y_6; checked by wf_8e315711-d51); u dropped from the two-lines example (maps written on the lines, no φ); Claim 12 drawn as two cylinders glued along X_0 (f upper, f^π lower, mirrored; g a figure eight). Date line "9 December 2026, 22:24". Nothing committed.
- Fourteenth round (2026-12-09, night), details in v5/README.md: cylinder under the Fixing Lemma (d) zigzag (one ring, gh at X, hg at Y); π/T Venn diagram on p. 15 (p. 16's Venn now "add y"); running-example investigation in claude/running-examples.md (wf_b11b7b0d-ee3; no switch recommended). Date line "9 December 2026, 23:36". Nothing committed.
- Fifteenth round (2026-12-10): (d) cylinder steps 1-2-3 tried and reverted (user's version, "Rolled up:" only); p. 11 swap arrow fixed; p. 14 cuts Y_1, Y_2, Y_3 = Y_4, Y_5 = ⋯ = Y_n as top-aligned labels aligned on =, cuts bulging right (the step-n slice went); the unused tuple letter t⃗ in §1's guideline became c⃗. Date line "10 December 2026, 00:45". Nothing committed.
- Sixteenth round (2026-12-10): finite sets of atoms renamed S, T, C → A, B, C at the user's request (S → A, T → B, 492 math occurrences; guideline in §1 updated). Layout kept by three tweaks: §1.1 display \qquad → \quad; "we have" dropped before supp(x^π) = supp(x)^π; orbit lemma (b) "for some finite A′ and some x′" → "for some x′". Every page starts where it did. Date line "10 December 2026, 00:54". Backup v5/aux/backups/r16-final.tex. Nothing committed.
  - Follow-up: p. 16 cylinder, the dashed back arc to x^π now stops at u = −152° without shortening (its arrowhead had floated beside x^π). Date line "10 December 2026, 01:14". Backup v5/aux/backups/r16b-final.tex.
- Seventeenth round (2026-12-10): \leq/\geq → \leqslant/\geqslant (user's request); whole-file review by five reviewers (no mathematical errors; ~30 small fixes applied, list in v5/README.md); .DS_Store untracked; compiled PDF committed as v5/MT26.pdf (copy of aux/MT26.pdf; refresh after edits). Date line "10 December 2026, 02:11". Backup v5/aux/backups/r17-final.tex. Then committed, history kept on branch jingjie/mt26-rewrite, main squashed to one commit on top of "last human", pushed to github.com/Pyxidatol-C/Orbit-finite_Automata_Monoids_and_Categories (public).
  - Follow-up (after the push): Lemma 14 Step 1 now states its goal first ("we show that f acts canonically … So far, (†) gives this only for … #_supp(f) X") and ends "and f acts canonically". Date line 02:14.
  - Follow-up: μ(#_B X) = μ(X) restated as a plain sentence before the measure lemma (the user; the other flagged items stay). Committed on main and on jingjie/mt26-rewrite and pushed.
- Repository (2026-12-10, the user): main force-pushed to a single commit with only MT26.tex, MT26.pdf (copies of claude/v5/) and .gitignore at the root; all history and files are on jingjie/mt26-rewrite, which is the local checkout. Do not check out main locally (it would delete claude/ and original/); to update main, build its tree with git mktree/commit-tree.
- Eighteenth round (2026-12-10, morning; branch jingjie/mt26-rewrite only, main untouched, not committed), details in v5/README.md: "Morleys" replaces "Morley measure" (Def 3, §1.3 "Morley rank and degree", all prose); Fixing Lemma (a) "(i) ⇒ … ⇒ (v) is immediate", rolled-up cylinder gone; §3 note is now a Roadmap ladder (§4 → §7 with icons of generic behaviour, reductions, IH), and the round-11 per-section flagship examples are back (q_abc/L_abc in §4 and §7, del_a/const_⊥ and (s, e_bc) in §5, A ∖ {a,b} in §6; source: VS Code local history snapshot y4Hs.tex of 8 Dec 22:31, ~/Library/Application Support/Code/User/History/1d547e38/); p. 14 squiggly f_j/X_n, p. 16 labels, p. 20 straight swap arrow. New memory/tools/overlapcheck.py. Date line "10 December 2026, 08:34". Backups v5/aux/backups/r18-*.tex.
- Nineteenth round (2026-12-10, 08:57; branch jingjie/mt26-rewrite only, not committed), details in v5/README.md: "which we can refine by its Morley degree" before Def 3; Transfer Lemma cube uses rotated inclusion signs for Y ⊆ X and ⌜Y⌝ ⊆ X' (partial identities stay diagonal dashed arrows back); roadmap legend dropped.
- Twentieth round (2026-12-10, 11:33; branch jingjie/mt26-rewrite only, not committed), details in v5/README.md: cube convention (dashed partial identities back from the LEFT X to Y and X′ to ⌜Y⌝, ⊆ signs on the right diagonals, red path = left vertical + bottom back edge) on p. 9 and p. 15 cubes; Claim 12 cylinders highlight the route of z under g, labelled g.
- Twenty-first round (2026-12-10, midday; not committed): the round-20 cube was a misreading. Cube convention now: top-left node a small y (X ∋ y, plain red arrow y → ⌜Y⌝), ⊆ signs on all other depth edges (⌜Y⌝ ⊆ X′ left and right, Y ⊆ X right), dashed diagonals from the left X to the right Y and (red) from the left X′ to the right ⌜Y⌝, no back horizontal edges; red path y → ⌜Y⌝ ⊆ X′ ⇢ ⌜Y⌝. Details in v5/README.md.
- Twenty-second round (2026-12-10, 12:21; not committed): cubes reverted to top and bottom squares (solid f, dashed restriction behind, ⊆ on all four depth edges, hooked verticals; red = left vertical + bottom restriction); rounds 20–21 cube variants undone. "Morley's" with apostrophe throughout.
- Between rounds 22 and 23 the user edited v5/MT26.tex directly (commits "JY in sec 4", "JY on page 12", "Yeah JY sortof in sec 5", plus an uncommitted change in Lemma 14 Step 2). Numbering in the compiled PDF as of round 23: Lemma 1, Defs 2, 3, 5, Lemma 6, Theorem 7, Def 8 (rebasing), Lemma 9 (Rebasing), Claims 10–12, Lemmas 13, 14, Theorem 15, Claims 16–20, Lemma 21 (Factorisation), Theorem 22, Lemma 23 (Naming), Theorem 24, Claims 25–26, Theorem 27; 27 pages. "Renaming" is now "rebasing" x^{X→Y}; §4 running example is q_abc / L_abc again.
- Twenty-third round (2026-12-14; branch jingjie/mt26-rewrite, not committed), details in v5/README.md under "Twenty-third round":
  - Request: "check the file for correctness, simplifications, and notational consistency in that order of priority". Done in plan mode first (findings listed, the user approved the whole list without striking anything), then applied.
  - Verdict: argument sound. 12 local slips fixed (Fixing Lemma (a) proof; rebasing well-definedness and existence of π; Lemma 9(a) proof; Claim 11 A_+, (X_0/Z); Claim 12 N_Δ, legend of the exit-sets figure, Y_{i+1} ∖ Y_i; Lemma 14 Step 2). 10 simplifications (single-orbit lemma (b) and Fixing Lemma (c) now assume A′ ⊇ A; the grey aside beside Lemma 6 is now proved; Lemma 9(a) states supp_Y(x^{X→Y}) = supp_X(x); A_× named early). About 70 notation and typo fixes.
  - Layout lesson: page breaks are fragile. As found, the file already had notes below the text block on five pages; a single shorter line before a display moved every break from p. 3 on. Fixed with \needspace{h} (new package needspace) before four anchors with tall notes, and \marginnote[-k\baselineskip] on seven notes. Do not promise "same page starts" for any edit; re-run layoutcheck.py and overlapcheck.py and fix forward, page by page from the front.
  - Useful for that: per-page margin note extents from `pdftotext -bbox-layout` (blocks with xMin ≥ 400), to size \needspace and offsets; a text-roman label inside running text changes line breaks (use \text{(i)} inside the math formula to keep them).
  - Result: 27 pages, no overfull box, no warning, no overflow, no overlap; p. 21 has no margin note (as before). Backups v5/aux/backups/r23-before.tex and r23-final.tex. v5/MT26.pdf refreshed from aux/.
  - Checks: workflow wf_aa6f651b-fe1 before the edits (13 agents), wf_9492e648-4fa after (7 agents: no error, all plan items applied, no unintended hunk; four cosmetic follow-ups applied, three page-break blemishes left: lead-in sentence at the foot of p. 4, Transfer Lemma head at the foot of p. 8, two proof lines of Lemma 9(c) at the top of p. 12).
  - Open, the user's call: the A10 alternative (undo the swap of the tag/ren style definitions if the old look was meant); a direct proof of Claim 10; tags on the left in §7; the user's notes in claude/memory/PLAN.md (README against Mikołaj's repository, a v6 with change tracking, rename on main) are untouched.
  - The user's review of round 23 (same day): they had a good part undone. Restored to their text: single-orbit lemma (b) and Fixing Lemma (c) at full generality (with a one-line "(Only A' ⊇ A will ever be used.)"), the written-out A ∪ supp(f_1⋯f_i) ∪ supp(X_i) display in Claim 11 ("I want to show how wtf the whole thing is"), the leak bullet of Lemma 14 Step 1, the commented-out proof of Claim 10, x π in Lemma 9(c) (intentional), Claim 12 without the added reason. Notation settled: ":" not \colon for function typing, i.e.~ everywhere, tags on the right in §7 are fine. Added on request: one line after Claim 10 (Δ′ defined equivariantly from Δ × ob(⟨Δ⟩)), "Note that A ⊆ A_× ⊆ A_+" after the definition of A_×, }% after two margin notes. Their words: "PLEASE STOP MAKING UNSOLICITED CHANGES", "Just flag to me next time". Rule from now on: fix errors, flag everything else (memory: flag-dont-change). Backup v5/aux/backups/r23-reviewed.tex.
  - Later the same day: the Claim 12 reason clause went back in (the user agreed: identities are in ⟨Δ⟩, not in Δ); e.g.~ everywhere; "X, Y are in the same orbit, and any ρ with X^ρ = Y restricts to a bijection" in the rebasing paragraph. The user then sent points from a ChatGPT review (a table of minor items, a domain restriction in Claim 12, and a "generic-section lemma" reformulation of the hard part of Claim 11) with the instruction: explain and address, make no changes yet. Assessed read-only with workflow wf_aa06cb1d-5c1.
  - Later still (2026-12-14, evening): A_× removed by the user (A_+ is used throughout the proof of Claim 11; checked). At the user's request: the §5 example note uses const_a (image {a, ⊥}, Morley's (0, 2), figure redrawn) instead of const_⊥; the Factorisation proof and §7 index composites as X_0 -f_1-> X_1 ... -f_n-> X_n like §1–§4 (empty decomposition is n = 0; §7 composites have n ≥ 2, g = restriction of f_2⋯f_n to X_0 f_1; the quiver link in the comment re-encoded).

**2026-12-14, night: is there a more natural quotient for §4.1?** (the user's question; MT26.tex not touched)
- Four agents investigated. The folder `claude/quotient-alternatives/` was removed in the 2026-12-14 cleanup.
  - The brief and reports 2–4 are in git: `git show 7a1ed03:claude/quotient-alternatives/<file>`, namely BRIEF.md, 2-other-constructions.md, 3-streamline.md and 4-conceptual.md.
  - Report 1 (functoriality) and my checked SUMMARY.md were never committed. Their content is merged below.
- Verdict: keep X/Z.
  - No strictly functorial quotient collapses only generic points (report 2 §4.4, E2; report 4 §2, Prop A). Once a morphism sends a generic point to a non-generic one, a functorial collapse must collapse non-generic points too.
  - The natural functorial quotients are no better.
    - The forward image of the Z-generic points, which is also a Rees quotient, keeps Claims 10 and 12, but Claim 11 gets harder (an open "absorbing half-trap" case).
    - Collapsing only the points that stay generic forever: this set is empty in the running example, so μ does not drop.
  - The subobject of the points that are never Z-generic makes Claim 11 one line, but Claim 12 becomes false.
    - Counterexample E3: X = Y ⊔ 𝔸^(r), with the generators σ ⊔ id and the constants e_c ⊔ id.
  - The exit sets of Claim 12 are intrinsic.
    - Example E3_2: X = Y_1 ⊔ Y_2 ⊔ 𝔸^(2), with e¹_c : Y_1 ↦ c and e²_d : Y_2 ↦ d. Then ⟨Δ⟩ = {id, e¹_c, e²_d, e¹_c e²_d}, every §4.1 hypothesis holds, and Δ′ is strictly functorial.
    - Yet h_2 sends both Y_i to ⊥, so c and d can be read only at their exit steps. With k components there are k layers.
  - Cosmetic variants change nothing: one ⊥ per orbit, atom-set tags, two-sided tags.
    - A domain tag breaks Claim 12.
    - Tags that change along the path, with bounded lookahead, are still not strictly functorial.
- Found, and checked by me: a cleaner proof of Claim 11's hard case (report 3 §3).
  - Setting: ⌜x⌝h = ⌜⊥⌝; f = p s with p = f_1⋯f_i, such that z = x p ∈ #_{supp Z} X_i.
  - Let π ∈ Aut_A(𝔸) move supp_A(x) to fresh atoms outside B = A ∪ supp x ∪ supp h ∪ supp p ∪ supp s ∪ supp X_i.
  - Claim: e = f^π f, an endomorphism of X_0, is a trap witnessed by (x^π, A ∪ supp s ∪ supp X_i). In four steps:
    1. e generically fixes the orbit of x^π. The generic copies of x are fixed by h, hence by f; so f and f^π generically fix Orbit_A(x) by FL (a); then so does e, by FL (b). The A′-orbit of x^π has the same free atoms.
    2. u = x^π f^π p = z^π (s^π p) = (z^π)^{X_i^π→X_i} lies in #_{supp Z} X_i, because s^π p acts canonically.
    3. x^π e = u s ≠ x^π. Otherwise u = u s p = x^π p, and x^π p is not Z-generic.
    4. e fixes the whole orbit of u s, because s f^π p is a canonical endomorphism of X_i.
  - e is the old g rotated back to X_0. Gone: the rotation, FL (d) (then unused) and the zigzag note. A_+ and FL (c) stay. Added: a short τ-computation in step 3.
  - Spliced into the user's text it was about as long as before (report 3's "117 → 56 lines" was mostly compressed wording). The gain is conceptual: the trap lives on X_0, and the witness is the generic copy x^π.
  - The scratch build (only p14–15 changed; against v5 before the dagger rename) was not kept.
  - f alone does not suffice: report 3 §4, example H (dim 2; f and f f are neither traps nor leaks, f^π f is a trap).
- Side facts:
  - The hard case needs r ≥ 2 (for r = 1, Δ′ is in the base case), so the running example q_abc cannot show it. Example H (report 3 §4) and example E (report 4 §3.5) are r = 2 test cases.
  - All morphisms into Z agree on the forward image of the Z-generic points (report 2, Lemma 4.1).
  - The chart picture (report 4 §1, presentation only): abstract the base tuple (Pitts). Objects become windows on one nominal set, and rebasing becomes the identity on overlaps.
- **Four optional changes, none applied, awaiting the user's decision:**
  1. Replace the hard case of Claim 11 by the e = f^π f proof above; FL (d) then becomes unused.
  2. Replace the body of Claim 12 by one three-case formula for f_1⋯f_n, with a slightly tighter bound (report 3 §5: 71 → 38 lines; its LaTeX is there).
  3. Add a margin remark: the hard case needs r ≥ 2, so the running example cannot show it. Example H could illustrate it.
  4. State the dichotomy as a lemma right after the definition of Δ′ (report 1 §2, "Lemma D"):
     - Statement: let X_0 →f_1 ⋯ →f_n X_n be in Δ, h_j = (f_1/Z)⋯(f_j/Z) and x_j = x f_1⋯f_j. Then for x ∈ X_0 ∖ D_0, ⌜x⌝h_j = ⌜x_j⌝ if x_k ∉ D_k for all k ≤ j, and ⌜x⌝h_j = ⌜⊥⌝ otherwise. The proof is by induction on j.
     - It is used in the Transfer case and the hard case of Claim 11 (both directions) and in Claim 12's exit sets (all prefixes). O1 (h = (f_1⋯f_n)/Z when X_n = Z) is used nowhere.
     - It saves only 2–4 lines. The gain: one statement cited three times, and Claim 12 no longer reaches inside the proof of Claim 11.
- Same night: at the user's request, the functor (-)^* became (-)^\dagger in claude/v5/MT26.tex: 99 `^*` and 8 `$*$-prefixes`, including the §1 naming example f^* and two TikZ comments. The labels were then renamed too (cl:dagger-well-defined, lem:dagger-functor, cl:dagger-trivial). Pre-rename copy: scratchpad MT26-before-dagger.tex. Rebuilt: 28 pages, no overfull boxes, overflows only on p19 and p25 as before (the user's own edits). v5/MT26.pdf refreshed.

**2026-12-14, night: cleanup of claude/** (the user: "keep claude/v5 intact, but clean up/merge/delete everything else in claude/: look at the open questions at the end, and organise the relevant notes in claude/experiment").
- v5/ was not touched.
- experiment/ now covers the four open questions in v5's last margin note:
  - README.md: an index with Claude's answers so far;
  - q1-leaks-redundant.md and q1-leaks-redundant-appendix.tex: the removed Appendix A, verbatim; it still compiles against today's v5 (32 pages; numbered Theorem 28, Lemma 29, Claims 30–33);
  - q2-q3-shortest-traps.md: trap-length-bound.md plus the report 8 data;
  - search/: report 8's scripts.
  - Q4 (weighted automata) has no notes.
- Deleted (tracked, so still in git at 7a1ed03): v4/, experiment v1–v3 + review/, proof-check.md, restructuring.md, claim12-rotation.md, running-examples.md, and the tracked part of quotient-alternatives/.
- Merged: loss-redundancy.md and trap-length-bound.md into experiment/; quotient-alternatives SUMMARY.md and report 1 into the 2026-12-14 night entry above.
- Untracked, now gone: the aux/ build folders of v1–v4, and the quotient scratch build. A tarball of everything removed was left in the session scratchpad, which is temporary.
- Not fixed, since v5 was to stay intact: v5/README.md links to ../v4/, ../loss-redundancy.md, ../trap-length-bound.md, ../claim12-rotation.md and claude/running-examples.md, which are now dead.

**2026-12-15: closing the gap between the shortest-trap bounds** (the user: "try to bridge the gap between the upper bound in 2 and the lower bound in 3; spawn agents").
- Folder: experiment/trap-length-gap/. Start at SUMMARY.md. The rest:
  - BRIEF.md;
  - the reports 1-lower-bounds, 2-upper-bounds, 3-dimension-one and 4-solver-and-experiments;
  - review-1 to review-3, and the scripts.
- How it was done: four agents (two hit the usage limit twice and were resumed with SendMessage) and three adversarial reviewers. I checked by hand report 1's Theorem 1 (P_m) and report 3's Theorem 5.1 (N3) with its Lemma 2.2.
- Results (the user has not checked them):
  - **d:** log M(n, d) = Θ(d log d). The permutation machine P_m has n = 2, d = m + 1 and ℓ = ℓ′ = m!. With n = 3 the clock variant gives (m!)².
  - **n, with d = 1:** M(n, 1) = Θ(n³), between (4/27 − o(1)) n³ (family N3, ℓ = pq²) and 5n³ − 1. Example C is proved; the old Θ(n²) conjecture was false.
  - **K:** log M_K = Θ(K log K), via K! (registers as orderings of a set-tagged object support).
  - Landau-type growth holds exactly on the "kill-or-mirror" class (report 2): n·d·g(2d−2).
  - No example has a leak, so everything holds for ℓ′ as well.
  - The 26 undecided systems of family 8 are orbit-finite.
- Corrections found by the reviews:
  - Theorem 2's row C3 needed a repair (send to D when b ∈ c);
  - report 2's OPEN alive-deviation lemma is false;
  - report 3's §9 bullet needs "atom-preserving".
- Updated: q2-q3-shortest-traps.md (status line, Q3 answer, example C, conjecture, gap table, the 26 systems) and experiment/README.md. Errata pointers were added at the top of reports 1–4.
- Open: the constants in the exponent (d: between 2 and 5; K: between 2 and 3), the constant in n³ (between 4/27 and 5), n = 1 in d, and n and d jointly.
- Nothing committed.
