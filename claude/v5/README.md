# MT26, version 5

`MT26.tex` continues the clean rewrite of v4. v4 is kept in `../v4/`, and its README records the earlier decisions, reviews and history; that README uses v4 numbering. v5 makes the changes the user listed on 2026-12-05, a second round of changes from a later list the same day, a third round (2026-12-06), which restructures §4, a fourth round (theorem/lemma/claim classification) and a fifth (renaming, Claim 35, A∖{a} examples), both the same day, a sixth (the user's nine items, the same day), a seventh (terse margin notes, RUNNING examples, set lemma (b), 2026-12-07), an eighth (the user's nine items, the same day: §8 became Appendix A), a ninth (a check of the user's own edits, a margin proof, one sentence per source line, 2026-12-08), a tenth (a review of the whole file, with the user's decisions on each proposal, the same day), an eleventh (the user's seven items, the same day: a new running example for §4, the Transfer Lemma cube, Appendix A removed), a twelfth (the rotation proof of Claim 12 and the user's five items, 2026-12-09: Fixing Lemma (a), (c), (d), Transfer Lemma triangles, one running example from §3 to §7), a thirteenth (the user's five items, the same day: the cube back with its red path, the reverse plan only in the margin with a constant low generator, new sketches for Claims 11 and 12 and Fixing Lemma (d), and (d) restated), a fourteenth (the same day: a cylinder under the (d) zigzag, a π/T Venn diagram on p. 15, and an investigation of other running examples), a fifteenth (2026-12-10: the p. 11 arrow, the p. 14 cuts, c⃗ for t⃗), a sixteenth (the same day: the finite sets of atoms renamed A, B, C) and a seventeenth (the same day: slanted inequalities, a review of the whole file). All are described below, with the outcomes of independent checks. Rounds before the eighth call Appendix A "§8". The ninth round added a numbered Definition 4, so every number from 4 on is one higher than in the rounds before it. The tenth round deleted Claim 15, so every number from 15 on is one lower again. The eleventh round removed Appendix A (Theorem 30 to Claim 35) and changed no other number. The Structure and page tables below use these numbers. Rounds before the sixteenth write S, T for the finite sets of atoms now called A, B.

To build, run this twice from this folder (three times after the numbering changes):

```
pdflatex -interaction=nonstopmode -halt-on-error -output-directory=aux MT26.tex
```

The output is `aux/MT26.pdf`, 27 pages, with no overfull boxes. The class is still tufte-handout. No local style file is needed: the preamble inlines the parts of `yjj-misc26.sty` the file uses (see "Preamble" below). Examples and sketches sit in unnumbered margin notes (`\marginnote`).

## Terminology (new in v5)

- What v4 called a **pump** is now a **trap** (Def 4). Its items are now: f generically fixes Orbit_S(x); and xf ≠ x, but f generically fixes Orbit_S(xf). The second item matches the second item of a leak.
- **Leaks** are unchanged.
- The labels (Trap) and (Loss) are gone (second round). Every use now says what it means, for example "for a trap", "g generically fixes Orbit_{S'}(zg)".
- A category is **trapless** if it contains no traps, and **leakless** if it contains no leaks. The word "sealed" is gone: v4's "⟨Σ⟩ is sealed" is now "⟨Σ⟩ is trapless and leakless".
- The title is now "Which automata are monoids? -- no traps". The date line no longer says "version 5"; it gives the time of the version, to the minute ("Michaelmas Term '26 -- 7 December 2026, 14:42"), and is updated by hand.

## Structure

| § | Content |
|---|---------|
| intro | The category ⟨Σ⟩. |
| 1 Preliminaries | 1.1 Orbits: Orbit_S(x), supp_S(x), the standard facts, the agreement principle, and Lemma 1 (orbit-finite iff bounded supports; moved here from the intro in the sixth round, as its proof uses these facts). A margin sentence notes that Orbit_S(x) need not lie in a set containing x, which is why there is a monster set. 1.2 Dimension and generic points: Def 2, and unnumbered lemmas on the support and dimension of an orbit, on the generic points of an orbit, and on the generic points of a set. 1.3 Morley measure: Def 3, and an unnumbered lemma whose part (b) covers injections (its old part (a), μ(#_T X) = μ(X), went in the tenth round). 1.4 Generic fixing: Definition 4 (generic fixing; it depends only on the set Orbit_S(x), with a one-line sanity check in the margin); one sentence on equivariance (for π ∈ Aut_S(A), f^π generically fixes Orbit_S(x); cited as "by equivariance"); the Fixing Lemma, parts (a)–(d) ((a) five equivalent forms of generic fixing, each implying the next, with (v) ⇒ (i) the real work; (b) composites; (c) same-dimension single-orbit subsets, both directions; (d) Rotation: for S ⊇ supp(g) ∪ supp(Y), gh generically fixes Orbit_S(x) ⇒ hg generically fixes Orbit_S(xg), since the thirteenth round; before, with S′ and a freshness hypothesis on x). Since the twelfth round, the generic-points-of-an-orbit lemma (b) is the same-dimension statement too. |
| 2 Traps and leaks | Def 5 (trap), leaks (unnumbered), Lemma 6 (a trap or a leak implies orbit-infinite; the user moved it before the Transfer Lemma), the Transfer Lemma (along a tagging y ↦ ⌜y⌝ of a subset Y ⊆ X into X′; yf ∈ Y is part of the statement; the margin cube of round 11 is back since the thirteenth round, with the condition's path in red: Y down the tagging to ⌜Y⌝, into X′, along f′, back into ⌜Y⌝; in round 12 it was two triangles). |
| 3 The induction | trapless and leakless; Theorem 7 (trapless and leakless implies orbit-finite), introduced as the converse of Lemma 6; μ(Σ), the base case, and the inductive hypothesis (Theorem 7, standing until the end of §7); the forward plan; the same plan in reverse, §7 → §6 → §5 → §4, is only in the RUNNING two-lines note at the start of §3 (since the thirteenth round; in round 12 also a main-text paragraph). A \newpage ends §3, as its margin is full. |
| 4 Generators acting trivially on generic points | Opens with strong sets (no intro paragraph); Def 8 (renaming x^{X→Y}, one sentence, then one on why it is well defined); Lemma 9 (Renaming: (a) supp_Y(x^{X→Y}) = supp_X(x), so renaming preserves each #_T; (b) x^{X→X} = x and composition; (c) the map #_{supp Y} X → #_{supp X} Y is supported by supp X ∪ supp Y); acting canonically (the display has no tag since the eleventh round); the two-lines blocks N_ab → N_cd (since the twelfth round; before, q_abc restricted to its images L_abc). 4.1 Quotient: standing assumption that every morphism of ⟨Δ⟩ acts canonically; tags ⌜x⌝^X_Z; X/Z, f/Z, Δ′; Claims 10–12; Lemma 13 (⟨Δ⟩ orbit-finite, by the inductive hypothesis). 4.2 Generically trivial generators: the weaker (†) (called (‡) before the eleventh round); Lemma 14 ((†) for all of ⟨Δ⟩ gives canonical action for all, if trapless and leakless); Def 15 (generically trivial: every morphism of ⟨Δ⟩ satisfies (†)); Theorem 16 (generically trivial and trapless and leakless implies orbit-finite). |
| 5 Top generators, strong objects | top and low; Claims 17–21; Lemma 22 (Factorisation); Theorem 23. |
| 6 Top generators | named objects; Lemma 24 (Naming); Theorem 25. |
| 7 All generators | Σ_top, Σ_low, Γ and Γ′ (the tagged chain in Γ′ described once, after the diagram); Claims 26, 27; Theorem 28; Remark 29. |
| (Appendix A) | Removed in the eleventh round. It proved Theorem 30 (orbit-finite iff trapless) through Lemma 31 (a composite of copies of a leak is a trap). The LaTeX is kept verbatim in ../loss-redundancy.md §6, with instructions to restore it. |

The inductive hypothesis is used in Lemma 13 (for Δ′) and Theorem 28 (for Γ′).

## Numbering, v4 to v5

| v4 | v5 |
|----|----|
| Lemma 1, Defs 2–4, Claim 5 | the same numbers (Def 4 now defines traps) |
| Transport Lemma (unnumbered) | removed (item 6 below) |
| Theorem 6 (no pumps implies orbit-finite) | Theorem 30, in Appendix A: orbit-finite iff trapless |
| Theorem 7 (sealed implies orbit-finite) | Theorem 6 (trapless and leakless implies orbit-finite) |
| 8–29 | 7–28 (one less); in the second round v4's Lemma 8 and Def 9 swapped places: Def 7 (renaming and acting canonically), Lemma 8, Lemma 9, Lemma 10, Def 11, Prop 12, Claims 13–15, Prop 16, Claims 17–21, Lemma 22, Prop 23, Lemma 24, Prop 25, Claims 26, 27, Prop 28 |
| Remark 30 | Remark 29 |
| third round, §4 (old v5 → new v5) | Def 7 (renaming; acting canonically is now unnumbered, (†)); Lemma 8 (old Lemma 9, Renaming); old Lemma 8 dropped (one sentence); Claims 9–11 (old 13–15); Lemma 12 (new: the quotient, old Prop 16 under the stronger assumption); Lemma 13 (old Prop 12, Step 1 removed); Lemma 14 (old Lemma 10); Def 15 (old Def 11); Theorem 16 (old Prop 16). Labels prop:canonical → lem:canonical, prop:trivial → thm:trivial, new lem:quotient; lem:renaming-perm removed. §5 on is unchanged. |
| Lemma 31, Claims 32–35 | unchanged |
| ninth round (v5 → v5) | a new Definition 4 (generic fixing), so Def 4 → Def 5 (trap), and every later number goes up by one: Lemma 5 → 6, Theorem 6 → 7, …, Remark 29 → 30, Theorem 30 → 31, Lemma 31 → 32, Claims 32–35 → 33–36. Labels are unchanged; the new definition has none. |
| tenth round (v5 → v5) | Claim 15 (cl:dagger-compose) deleted, so Def 16 → Def 15, Theorem 17 → 16, Claims 18–22 → 17–21, Lemma 23 → 22, Theorem 24 → 23, Lemma 25 → 24, Theorem 26 → 25, Claims 27–28 → 26–27, Theorem 29 → 28, Remark 30 → 29, Theorem 31 → 30, Lemma 32 → 31, Claims 33–36 → 32–35. Fixing Lemma (c), (d) → (b), (c); measure lemma (b), (c) → (a), (b). |

Some labels were renamed with the terms, for example def:trap, cl:trap-then-oinf, cl:quotient-trapless, cl:restriction-cannot-create-traps, thm:trapless-leakless-then-of, thm:no-trap-then-of and sec:traps.

## Changes from v4 (the user's list, 2026-12-05)

1. **Orbit_S(x) may leave X.** "It's not needed in the text", so this is a margin sentence beside the definition of S-orbits (p. 2). It says that Orbit_S(x) need not lie in a set that contains x, unless S supports that set: x ∈ {x}, but Orbit_∅(x) = A^(2). It does lie in the equivariant monster set.
2. **Support and dimension of an orbit.** The lemma now says: for every y ∈ Orbit_S(x), Orbit_S(y) = Orbit_S(x), and thus supp(y) ∖ S ⊆ supp(y) ∖ supp(Orbit_S(x)) ⊆ supp(y) ∖ (supp(y) ∩ S). The two ends are equal, so supp_{Orbit_S(x)}(y) = supp_S(y).
3. **Generic points of an orbit, (a)** is now just "#_T Orbit_S(x) is a single (S ∪ T)-orbit (so it is nonempty)". Nothing later used the dropped part, which said the other (S ∪ T)-orbits have smaller dimension.
4. **Its proof** now has the shape the user asked for, and is shorter. The suggested iff, Orbit_{S∪T}(x^π) = Orbit_{S∪T}(x^τ) iff supp_S(x^π) ∩ T = supp_S(x^τ) ∩ T, is false when these sets are nonempty. Take x = (a, b), S = ∅, T = {a, b}, π = id and τ = (a b): both intersections are {a, b}, but Orbit_T((a, b)) = {(a, b)} ≠ {(b, a)} = Orbit_T((b, a)). The proof therefore states the case it needs: if supp_S(x^π) ∩ T = ∅, then Orbit_{S∪T}(x^π) = Orbit_{S∪T}(x^τ) iff supp_S(x^τ) ∩ T = ∅. Under that hypothesis this is the user's iff. Nonemptiness follows from no algebraicity. (Replaced in the second round; see below.)
5. **Generic points of a set.**
   - The statement writes X = Orbit_{supp X}(x_1) ⊔ ⋯ ⊔ Orbit_{supp X}(x_k) ⊔ Orbit_{supp X}(x_{k+1}) ⊔ ⋯ ⊔ Orbit_{supp X}(x_n), on two lines; the first k orbits are precisely those of dimension dim(X).
   - (a) reads #_T X = #_T Orbit_{supp X}(x_1) ⊔ ⋯ ⊔ #_T Orbit_{supp X}(x_k).
   - In (b), "as long as T ⊇ S" now comes after the dim(X) line.
   - The proof says "(a) is clear".
   - The sentence after Def 3 uses the same names.
6. **The Transport Lemma is removed.** The one fact that was used is now the last sentence of part (c) of the measure lemma: an injective f supported by S has supp_S(xf) = supp_S(x), as its inverse is also supported by S, and so μ(Xf) = μ(X). The former uses argue inline:
   - the Transfer Lemma's proof;
   - μ({a⃗} × X) = μ(X) and the image of a named generator, in §6;
   - μ(Xf × {Y}) = μ(Xf), in §7.
7. **Transfer Lemma: Y′ ⊆ X′.** The subset is now Y′. *Is it ever used with Y′ ≠ X′?* Yes, exactly once. In Claim 15, case xh ≠ ⊥, Y′ = X_0/Z ∖ {⊥}, and the subset cannot be all of X′: h sends to ⊥ the points that f sends to generic points, so ⊥ has no partner in X_0 that keeps the square commuting. The other two uses, Lemma 24(b) and Claim 26, take Y′ = X′, as in the "Typical use" note.
8. **Traps and leaks.** The induction (§§3–7) carries both, as v4 did. §3 no longer says that leaks are redundant; only §8 ("Leaks are redundant") says so, with Theorem 30. *Do the proofs get substantially longer?* No. Text that exists only because of leaks comes to about 10 typeset lines before §8:
   - the (Loss) bullet of the Transfer Lemma, 3 lines;
   - the leak bullet of Claim 5, 5 lines;
   - "and leakless" in §3, 1 line;
   - reflow, 1–2 lines.

   The leak definition and the leak case of Prop 12, Step 2 are needed in any arrangement, because Step 2 really meets leaks. Elsewhere (Claim 15, Lemma 24(b), Claim 26) "trap or leak" costs no extra argument. The only alternative is to prove Lemma 31, about 2.5 pages, before §4, because Prop 12 needs it.

## Second round of changes (the user's later list, 2026-12-05)

1. **S, T, C.** The naming line now reads "S, T, C are finite sets of atoms". The only set named U was the set of transient atoms in §8. It is now C, and its atom u, in the margin figure for Claim 35, is now d. C was not used anywhere else.
2. **p. 3.** "... as supp(x^π) = supp(x)^π for the injective map π, which fixes S pointwise". The sentence now has a single "and".
3. **Generic points of an orbit, (a).**
   - The "no algebraicity" parenthetical is gone. Nonemptiness is now the single clause "some π ∈ Aut_S(A) maps supp_S(x) outside T".
   - *Why the bare iff fails, even with cardinalities.* The set supp_S(·) ∩ T records which atoms of T occur, but not where in the point they occur. Take S = ∅ and T = {a, b}. The points (a, b) and (b, a) meet T in the same set, but each is fixed by Aut_T(A), so they lie in different T-orbits. Cardinalities lose even more: (a, d) and (b, d) both meet T in one atom, but Orbit_T((a, d)) = {(a, e) : e ∉ {a, b}} ≠ Orbit_T((b, d)). The bare iff does hold when x is a finite set of atoms, because then only which atoms occur matters.
   - The user found that counterexample boring and asked to record how supp_S(x) is mapped into T instead. The proof now opens with
     Orbit_{S∪T}(x^π) = {x^τ : τ ∈ Aut_S(A) maps supp_S(x) into T as π does},
     where "as π does" means that τ sends the same atoms of supp_S(x) into T as π, and agrees with π on them. (⊆): (x^π)^σ = x^{πσ}, and πσ maps supp_S(x) into T as π does, because σ fixes T pointwise. (⊇): π^{-1}τ fixes the atoms of x^π in S ∪ T, and maps the others outside S ∪ T, so it agrees on supp(x^π) with some σ ∈ Aut_{S∪T}(A). For (a), take a π that maps supp_S(x) outside T; the right-hand side is then #_T Orbit_S(x), by the previous lemma.
   - This is stated as a set equality, not as an iff in π and τ, because x^τ determines τ on supp(x) only up to the symmetries of x. For example, with x = {a, b} and T = {a, b}, the identity and the transposition (a b) give the same point, but they map x into T differently.
   - The margin note on p. 4 illustrates the formula on its own figure. There supp_S(x) = {b}: the τ that fix b give the red point, and the τ that move b give the rest.
   - Two independent checkers, a refuter and a first-time reader, verified this proof. Each brute-forced the set equality on a finite model, including points with symmetries; there were 27,500 and 4,620 cases, with no failures. Their one shared catch was in the margin note, which wrote bπ and bτ; these are now b^π and b^τ. Both noted that the existence of a π mapping supp_S(x) outside T relies on A being infinite, and that the extension of a finite partial injection to a permutation is used without being stated. At the user's request, both facts now appear in the list of standard facts in §1.1: "every injection from a finite set of atoms into A extends to a permutation of A; so, as A is infinite, for finite S and T, every finite set of atoms outside S is mapped outside T by some π ∈ Aut_S(A) (model-theoretically, no algebraicity)". The proof of (a) says "(one exists, by no algebraicity)" when it chooses π, and its last sentence was tightened. The two extra lines in §1.1 bring the document back to 29 pages.
4. **Generic points of a set, proof of (b).** It now begins "For x ∈ X, as S ⊇ supp(X), ...".
5. **Def 4 and the labels.**
   - The two items are now "f generically fixes Orbit_S(x)" and "and xf ≠ x, but f generically fixes Orbit_S(xf)".
   - The labels (Trap) and (Loss) are removed. Their uses are rephrased in:
     - the "Traps need composites" note;
     - the proof of the Transfer Lemma ("For a trap, ...", "For a leak, ...");
     - Claim 5 and its note;
     - Claim 15 ("g generically fixes Orbit_{S′}(zg)");
     - §8.
6. **The Claim 5 note (p. 8).** The figure now shows f_1, ..., f_4 as a staircase:
   - x_i is fixed by f_1, ..., f_{i−1}, shown by vertical arrows in its column;
   - f_i moves it half a step to the right (red);
   - it is fixed from then on.

   No two arrows cross. The text says n = 4.
7. **§4.1 Canonical action.**
   - A two-line motivation comes first: a morphism between sets in one orbit can act as a permutation π with X^π = Y does.
   - Def 7 (acting canonically, including the renaming) follows directly.
   - The text then explains its way through:
     - all such π agree outside supp X ∪ supp Y;
     - strong sets make them agree on supp X (Lemma 8);
     - they need not agree on supp Y ∖ supp X, which a point of #_{supp Y} X avoids (margin example with a′);
     - so the renaming is well defined.
   - Lemma 9 (Renaming) comes next, then the bijection sentence and the running example.
   - The former Def 8 and the separate canonical-action paragraph are merged into Def 7.
- **Layout.** The document is 29 pages; pp. 23 and 29 have no margin note. The reflows of this round moved these notes:
  - the (†) examples, now in the proof of Lemma 10;
  - "The hypothesis on ⟨Δ⟩ is needed", now before "A morphism that acts canonically satisfies (†)";
  - the renaming example, now at the start of the proof of Lemma 9;
  - X/X for e_a, now after "We identify ...";
  - the case xh = ⊥ of Claim 15, now in its first bullet, on p. 17;
  - the A^(2) → binom(A, 2) example, now at "For functoriality", on p. 20;
  - the block note in Lemma 22, now at "is the identity on X_1^*";
  - the running example of §7, now at "This means that", on p. 24;
  - the Transfer square, now at the sentence defining f′ in the proof of Claim 26 (see the check below);
  - the Prop 28 diagram, now beside Remark 29, which says where the inductive hypothesis enters.

## Third round of changes (the user's list, 2026-12-06)

1. **Orbit lemma, proof of (a) (p. 4).** Everything after "agrees with π on them" is removed, as asked: the (⊆)/(⊇) argument and the closing step (take π mapping supp_S(x) outside T; the right-hand side is then #_T Orbit_S(x)). The example note now sits beside the lemma.
2. **Measure lemma (c) (p. 6).** "If f is injective" starts a new paragraph. It now also says that no orbits are merged: f maps distinct S-orbits of X onto disjoint S-orbits of Xf; so μ(Xf) = μ(X).
3. **Fixing Lemma.** "If f fixes one point of #_T Orbit_S(x), for some finite T ⊇ supp(f), then it fixes all of #_T Orbit_S(x), and even all of #_{T′} Orbit_S(x) for any other finite T′ ⊇ supp(f); in particular, f generically fixes Orbit_S(x)."
4. **Claim 5.** After the first display: "so supp_S(f_i, x_i) ∩ supp_S(f_j, x_j) = ∅ for i ≠ j". The leak bullet and the final intersection use this.
5. **Base case (p. 9).** A margin example replaces the reference to the running example: g_{abc} : {a, b} → {b, c}; objects have measure (0, 2); the chain g_{a_1a_2a_3} ⋯ g_{a_n a_{n+1} a_{n+2}} involves n + 2 atoms but is supported by four. Staircase figure.
6. **Standard facts (§1.1)** are now a bulleted list.
7. **§4 restructured.**
   - No intro paragraph: the section opens with the definition of strong sets, and the strong-set examples are in the margin.
   - Renaming is explained in two sentences and a definition: all π with X^π = Y agree on supp(X), and some fix everything outside supp X ∪ supp Y; Def 7 defines x^{X→Y}, followed by one sentence on why it does not depend on π. The old Lemma 8 is gone (its content is the first of the two sentences).
   - Acting canonically is condition (†): xf = x^{X→Y} on #_{supp Y} X.
   - §4.1 Quotient comes right away, assuming that every morphism of ⟨Δ⟩ acts canonically. It ends with Lemma 12, ⟨Δ⟩ orbit-finite (via the inductive hypothesis for Δ′).
   - Explicit tags: ⌜x⌝^X_Z = ((X, Z), x), written just ⌜x⌝ when X and Z are clear (said at the definition, before any figure uses it). X/Z, f/Z, the exit sets, Claim 11 and the figures use the tags; the Transfer Lemma in Claim 11 applies to the injection underline(⌜y⌝) = y.
   - §4.2 lifts the assumption in two steps: the weaker (‡) (the old (†)); Lemma 13: if all of ⟨Δ⟩ satisfies (‡), then all of ⟨Δ⟩ acts canonically (old Prop 12, Steps 2–3, now Steps 1–2); Lemma 14: (‡) is closed under composition, so (‡) for the generators suffices.
   - Def 15 (generically trivial) and Theorem 16 wrap up: generically trivial, μ(Δ) = (r, d), ⟨Δ⟩ trapless and leakless implies ⟨Δ⟩ orbit-finite.
   - No Propositions in §4. Outside it: Claim 21 and the paragraph before it say (‡); "As X is strong" replaces the citation of the old Lemma 8 in §5; Prop 23 cites Theorem 16; Remark 29 cites Lemma 12; the diagram node says "Thm. 16", and its caption says "Each result".
8. **Layout.** 28 pages, no overflow; pp. 5, 17 and 23 have no note.

## Fourth round (the user's answers, 2026-12-06)

1. **Theorems, lemmas, claims.** The rule is: "the important ones theorems, the useful ones lemmas, and the rest claims". I read it as follows. Theorems are the main results (6, 30) plus the result that closes each stage of the induction (16, 23, 25, 28). Lemmas are results used across sections, or self-contained tools. Claims are one-off steps toward a section's result. Changes:
   - Props 23, 25, 28 became Theorems 23, 25, 28 (labels thm:strong, thm:top, thm:all). The proposition environment is gone from the preamble. The Remark 29 diagram says "Thm." throughout.
   - Claim 5 became Lemma 5 (label lem:trap-then-oinf). It is used in §3, in the §5 running example and in §8.
   - Lemma 14 became Claim 14 (label cl:dagger-compose). It is a routine step, used once, in Theorem 16.
   - Numbers are unchanged, because all of these share one counter.
2. **Orbit lemma (a).** The proof now starts "It is easy to check that, for every π ∈ Aut_S(A), [display]". The closing sentence is back, as a single sentence: taking a π that maps supp_S(x) outside T (one exists, by no algebraicity), the right-hand side becomes the set of x^τ with supp_S(x^τ) = supp_S(x)^τ avoiding T, which is #_T Orbit_S(x) by the previous lemma.
3. **Layout.** The extra line reflowed pp. 4–16, and the document is 29 pages again. Notes moved:
   - the leak examples, to the start of the Transfer Lemma's proof, p. 8;
   - the Claim 5 staircase, to the first line of Lemma 5's proof;
   - the §4 running example, to the end of Lemma 8's proof;
   - the X → X/Z schematic, to "Let ⊥ be ...";
   - the Claim 11 case ⌜x⌝h = ⌜⊥⌝, to its second bullet, p. 15;
   - the (‡) examples, to the sentence that introduces (‡).

   Pages 5, 17, 23 and 29 have no note.

## Fifth round (the user's request after the (A∖S)^(d)/G investigation, 2026-12-06)

The investigation (workflow wf_8985ef65-67a) concluded that identifying Orbit_S(x) with (A∖S)^(d)/G_x does not earn a statement in the preliminaries. It found two side improvements, which the user asked to apply.

1. **Renaming.** Def 7 now reads x^{X→Y} = x^π for any π with X^π = Y that fixes every atom of supp_X(x). The old condition was "fixes every atom outside supp X ∪ supp Y"; both give the same value. The text after the definition says:
   - such π exist, as supp_X(x) avoids supp(X) ∪ supp(Y);
   - x^π does not depend on π, as all such π agree on supp(X) ∪ supp_X(x) ⊇ supp(x);
   - renaming keeps the atoms of x outside supp(X).

   The clause "some of them fix every atom outside supp X ∪ supp Y, as ... have the same size" is gone. Two proofs got shorter:
   - Lemma 8(b) loses its τ step: πσ is directly a valid permutation for renaming from X to Z.
   - Claim 21 ends "it satisfies X^π = Y and fixes supp_X(x), so xf = x^π = x^{X→Y}".
2. **Claim 35** now runs y through all of f_1 ⋯ f_n. z, τ, x_m and the commuting square are gone. The proof checks four things:
   - y avoids T_1, ..., T_m, so the first L ≤ m steps follow θ_{n+1}, ..., θ_{n+L}, and the transient atoms (C) die within them.
   - An atom of T_k can only arrive at step k, so every y f_1 ⋯ f_{k−1} avoids T_k. The types therefore run to θ_{2n} = θ_n.
   - The list of y g_n is s_n^σ: fresh atoms in the persistent positions, and C in the rest.
   - A permutation in Aut_S(A) taking (y g_n, s_n^σ) to (y, s_n^σ) fixes supp(y g_n), so y g_n = y.

   The margin note now shows the three lists x_n, y and y g_n, with d dying and arriving again from T_k. The document is back to 28 pages.
3. **§4 examples on A∖{a}.** The user asked for the flagship example of §4 to use the objects A∖{a}.
   - **Running example (e_a on A ⊔ {⋄}) kept.** It can't move to A∖{a}. Every point of A∖{a} is generic, so a canonical endomorphism of A∖{a} is the identity. A canonical m : A∖{a} → A∖{b}, composed with its conjugate under (a b), must then be the identity, which forces m = t_ab (b ↦ a, other atoms fixed). And t_ab t_bc t_ca is the transposition (b c) on A∖{a}. So under §4's assumptions these objects admit only identities.
   - **Strong sets:** A∖{a} is strong, and A∖{a,b} is not.
   - **Renaming:** X = A∖{a}, Y = A∖{b}. Then c^{X→Y} = c. The renaming of b is not defined, because a π would have to send a to b and also fix b. The figure was redrawn, with "?" at b.
   - **(‡):** t_ab : A∖{a} → A∖{b} sends b to a; it acts canonically.
   - **"Trapless and leakless is needed"** now uses Δ = {t_ab}. Every morphism of ⟨Δ⟩ is a restricted permutation, so it satisfies (‡). But t_ab t_bc t_ca = (b c) on A∖{a}: it does not act canonically, and it is a trap and a leak witnessed by (b, {a}). It has a four-row figure.

4. **Transfer Lemma, reversed (user's suggestion).** The injection now goes from the plain side to the tagged side: y ↦ ⌜y⌝, from a subset Y ⊆ X into X′. The condition stays guarded on the tagged side: ⌜y⌝f′ = ⌜yf⌝ whenever y ∈ Y and ⌜y⌝f′ ∈ ⌜Y⌝. (A guard "whenever yf ∈ Y" would not do. The proof needs to get yf = y from ⌜y⌝f′ = ⌜y⌝, and in Claim 11 a point can reach ⌜⊥⌝ even when yf ∈ Y.) Hypothesis: f′ is a trap or leak witnessed by (⌜x⌝, S), with ⌜x⌝f′ ∈ ⌜Y⌝. Conclusion: f is one too, witnessed by (x, S). Each application now uses the tagging map itself, so no untagging map is needed:
   - Claim 11: y ↦ ⌜y⌝ on Y = X_0 ∖ #_{supp Z} X_0. Its image is X_0/Z ∖ {⌜⊥⌝}, so the condition is the dichotomy just before it.
   - Lemma 24(b): y ↦ (a⃗, y), from X onto {a⃗} × X.
   - Claim 26: y ↦ (y, X_1), from Y_1 onto Y_1 × {X_1}.
   - In the "Typical use" note and in the Claim 26 note, the vertical arrows of the square now add the tag; f is in the top row, f′ in the bottom row.
   - This supersedes the y → y′ renaming from earlier in this round. Layout is unchanged: 28 pages, no overflow, pages 5 and 17 have no note. I checked the new proof and the three applications myself.

## Sixth round (the user's nine items, 2026-12-06)

The user edited the file in VS Code without saving; the edits were recovered from the editor's backup and the round was built on them. The user's own changes: the Fixing Lemma restated ((a) four equivalent forms, then (b) equivariance, (c) composites, (d) larger S); the leak definition now says supp_S(x) ⊄ supp_S(xf); x′ instead of y in the orbit lemmas; the set lemma (b) restated with "≤ dim(X)"; Claim 10's TODOs.

1. **Lemma 1** moved from the introduction to the end of §1.1, after the agreement principle, as its proof uses the standard facts. Still numbered 1. The intro note now argues orbit-infiniteness directly from the sizes of supports.
2. **#_T X only for T ⊇ supp(X)?** Answered in chat: worse. #_∅ X, #_{supp Y} X (renaming), #_{supp Z} X_0 (quotient) and #_{supp f} Orbit_S(x) (generic fixing) all use T ⊉ supp(X). The case T ⊇ supp(X) is the one where # simplifies, which the set lemma (b) now states.
3. **Orbit and set lemmas.** Fixed slips in the user's edits: a stale y; the tautology in orbit-(b) (now supp(x^σ) ∩ (S′∖S) = supp(x) ∩ (S′∖S)); "supp_S(x) = dim(X)" for supp_X; two overfull displays (one rewritten as prose, the x′ display split with align*). Set lemma (b): for S ⊇ supp(X), |supp_S(x)| ≤ dim(X), with equality iff x ∈ #_S X, and then supp_S(x) = supp_X(x); the top-dimensional S-orbits are the #_S Orbit_{supp X}(x_i), whose union is #_S X. New proofs of (a) and (b) state their conclusions. The unused formula for #_T X with T ⊇ S was dropped. Uses of the lemma: μ (§1.3), Claim 14, Claim 19, and the bound |supp_S(x)| ≤ dim(X).
4. **Fixing Lemma proof** rewritten for the new statement, short: (a) #_{supp f} Orbit_S(x) is one (S ∪ supp f)-orbit containing every #_T Orbit_S(x); (b) by equivariance; (c) via T = ⋃ supp(f_j); (d) #_{supp f} Orbit_{S′}(x) ⊆ #_{supp f} Orbit_S(x). Every citation was renumbered (old (a), (b), (c) → (b), (c), (d); new (a) for the equivalences).
5. **Lemma 5** uses (x, f) in this order, and states x_i ∈ #_{supp(f_j)} Orbit_S(x) and x_i f_i ∈ #_{supp(f_j)} Orbit_S(xf).
6. **Transfer Lemma proof:** "y ∈ Y, as x ∈ Y and Y is supported by S"; the leak bullet goes through supp_S(⌜x⌝) ⊄ supp_S(⌜x⌝f′).
7. **Lemma 8(a)** no longer uses (b): it ends with π^{-1} renaming x^π back to x.
8. **Claim 10:** the TODOs became a three-stage argument for the restriction of f_1 ⋯ f_n to Y_{i+1} ∖ Y_i (tag, h_i, untag; f_{i+1}; renaming), with explicit support bounds. The note now has five generators, marks the arrows into the shaded part with ⌜⊥⌝, and lists Y_i, showing Y_1 ⊊ Y_2 and Y_3 ⊊ Y_4.
9. **Claim 11**, second case, rewritten. (f_1/Z) ⋯ (f_n/Z) need not be (f_1 ⋯ f_n)/Z (example given to the user: X_c = {c} × A, f_{c,d}: (c, e) ↦ (d, e), Z = X_z; then (c, c) ↦ (d, c) ∈ #_{z} X_d ↦ (c, c), so h = (f_{c,d}/Z)(f_{d,c}/Z) sends ⌜(c, c)⌝ to ⌜⊥⌝, while f_{c,d} f_{d,c} = id). The proof now: f generically fixes Orbit_S(x), like h; T is defined and shown to contain supp(h), supp(f), supp(y); x^π ∈ #_T Orbit_S(x) for an explicit π; g = (f_{i+1} ⋯ f_n) f^π (f_1 ⋯ f_i) is a trap witnessed by (z, S′), in three bullets. New notes: the dichotomy (f against h), a staircase sketch of g, a Venn diagram for zg ≠ z. The unhelpful note on that page is gone.

Also: `.gitignore` at the repository root ignores `.DS_Store` and `aux/`; the claude/*/aux folders were untracked (files kept on disk).

Layout: notes re-anchored throughout (see the page table below); 29 pages, no overflow; pp. 6 and 18 have no note.

## Independent check of the sixth round (workflow wf_7799dd8d-de8)

Five checkers (§1.1–1.3 with the Lemma 1 move; the Fixing Lemma, its renumbered citations, the Transfer Lemma and Lemma 5; Lemma 8 and Claims 9–10; Claim 11; the figures against the text), each followed by a refuter. Results are in /private/tmp/claude-501/s/270017679149/scratchpad/v5review-round6.json. During the run the user's editor wrote its stale buffer over MT26.tex for about a minute; the checkers had finished reading by then, and the affected refuters noticed and read the assistant's copy, so no verdict rests on the stale file.

No mathematical errors. Every Fixing Lemma citation has the right letter. Claim 11 was checked line by line and found correct, as were the Claim 10 support bounds and every figure. Confirmed issues, all fixed:
- **Unstated conclusions:** set lemma (b) (now names the top S-orbits, says dim(X) is the largest S-orbit dimension, and gives supp_S(x) = supp_X(x)); Fixing Lemma (a) ("the four conditions are equivalent") and (d); the Transfer Lemma; Lemma 8(a) (the bijection, and onto #_T Y); Claim 9 (μ(Δ′) < (r, d)); Claim 11 (h is neither a trap nor a leak).
- **Orbit lemma (a):** uniqueness of the top orbit was not argued; now "and only such π do, as supp_{S∪T}(x^π) = supp_S(x^π) ∖ T". Orbit lemma (b) now says x^σ ∈ #_T Orbit_S(x), as the user wanted.
- **Set lemma (b) proof** had lost "For x ∈ X," (restored).
- **Claim 10:** "the restriction …, which is supported by supp(h_i) ∪ supp(h_{i+1})" read as if the restriction had that support; now the set Y_{i+1} ∖ Y_i does.
- **Lemma 5 note** said f_{i+1}, …, f_n fix x_i f_i, which holds only for traps; it now covers leaks too.

Rejected by the refuters: three citation-style suggestions, and an alleged gap in the Lemma 5 leak bullet.

The fixes added about 13 lines, so the notes were re-anchored again (page table below). One move had left a paragraph break before "Group Σ into" in §7; removed.

## Seventh round (the user's three items, 2026-12-07)

1. **Running examples.** The page-1 example f_a is a genuine running example: it returns in the notes on generic fixing (§1.4), traps, leaks and Lemma 5 (§2), (‡) (§4.2) and top generators (§5). It did not look like one because those notes re-defined f_a. Rule now: a note whose example is used later is headed "RUNNING example." (capitals only in the header); later notes refer to it in lower case, by name ("the running example f_a"), without re-defining it. Headed RUNNING: p. 1 (f_a; the constant maps g_a stay as a contrast), p. 8 (f′_a, "traps need composites", reused for Lemma 31 in §8), p. 11 (e_a, reused in §4.1, §4.2 and §7), p. 20 (s, e_bc, reused for X*). The §7 example (e_a plus l_a) is not used later and is now headed "Example."; it builds on the running example e_a. The (‡) note no longer mentions h_a. In the body, "the running example is generically trivial" now names {e_a : a ∈ A}.
2. **Terse margin notes.** All 39 notes rewritten: fewer words, more symbols, no re-definitions of running examples, no narration of figures; legends kept. Prose (outside formulas and figures) went from about 1700 to about 1140 words. Figure code is unchanged (substituted back from placeholders). Workflow wf_e1d693cc-8f9: four rewriters by section, each followed by an adversarial reviewer that checked every formula against the text; the reviewers fixed 12 notes (e.g. note 11's support claim had attached to (z, y) instead of the injection y ↦ ⌜y⌝; ambiguous "it" in the Lemma 5 note; an undefined "block" in the §5 running example). A further manual pass tightened notes 13, 21, 27, 33.
3. **Set lemma (b)** restated to match its use: for finite S ⊇ supp(X), the S-orbits of X of dimension dim(X) are #_S Orbit_{supp X}(x_1), …, #_S Orbit_{supp X}(x_k), whose union is #_S X; all other S-orbits are smaller. The proof expands each supp(X)-orbit into S-orbits and applies orbit lemma (a) with supp(X), S in place of S, T (orbit lemma (a) now also names the maximal dimension, dim(Orbit_S(x))). The dropped pointwise statement (|supp_S(x)| ≤ dim(X), with equality iff x ∈ #_S X) was used only in Claim 17 (top-generic), which had re-derived it anyway, and as the bound |supp_S(y)| ≤ dim(X) in §8, which follows from the definitions (supp_S(y) ⊆ supp_X(y)); Claim 17's proof now uses (b), and says directly that supp_S(x) = supp_X(x) for x ∈ #_S X. The Morley paragraph now reads "by the previous lemma (b), dim(X) is the largest dimension of an S-orbit of X, and deg(X) is the number of S-orbits of this dimension". An independent check (same workflow) searched every use of the old (b) in the paper, found none that lost its justification, and suggested four wording changes, all taken.

Follow-up (the user's request, same day): the running examples got memorable names, \del_a (was f_a), its variant \del'_a (was f'_a), and \const_a (was g_a); the low map in the §5 note is \const_\bot. Macros \del and \const are \operatorname (with \mathrm, "a \del_a" ran together as "adel_a"). Specific examples may break the letter convention (the user's words). Figure labels updated; layout unchanged.

Layout: the shorter notes left three overflows (pp. 7, 9, 10); fixed by anchoring the base-case example at "We prove Theorem 6 by induction on the" and the renaming example at Definition 7, and by raising the leak example 1.5 lines. One overfull line (orbit lemma (a)) reworded. 29 pages, no overflow, no overfull boxes; pp. 6 and 18 have no note. Backups: scratchpad/r7/MT26-v5-before-round7.tex and README-v5-before-round7.md.

## Eighth round (the user's nine items, 2026-12-07)

Margin notes (items 1–8):
1. p. 1: "Rows: copies … image." removed. const_a now maps X to X, sending every atom to a and fixing ⊥ (the sketch gained a ⊥ column); the const_a generate only id_X and the const_a.
2. p. 2: the first sentence is "x = (a, b) ∈ A^(2)."; the three orbits of x are a list. Lists in notes use a new compact list environment, mitems (enumitem; en-dash labels, no vertical space), as itemize does not fit tufte notes.
3. p. 3: the two #'s are a list; the finite case is introduced by "Beware of the trivial case: for a finite X ≠ ∅, …".
4. p. 4: "as id_A does"; τ's two cases are a list. The note is now anchored after "Let" inside the lemma: placed directly after \begin{plainlemma}, a note containing a list pulled the lemma head into the margin.
5. p. 5: "For S = …" starts a new paragraph.
6. p. 8: the header is "RUNNING example: look for traps in ⟨Σ⟩, not just in Σ."; the explanation of why del′_a is not a trap is now just "del′_a is not a trap."
7. p. 9: the Lemma 5 note is "Proof idea, n = 3." and two sketches, trap and leak (legend: "shaded: without a_i"), and no text. The base-case note keeps only the core idea: for distinct a_1, …, a_{n+2}, the composite of n generators involves n + 2 atoms, yet it is a_1 ↦ a_{n+1}, a_2 ↦ a_{n+2}, supported by just these four. It now sits at the top of p. 10.
8. p. 10: "hollow points: holes" removed.

Appendix (item 9). §8 is now Appendix A, "Leaks are redundant" (\appendix; the labels, sec:loss included, are unchanged, and so are the numbers Theorem 30, Lemma 31, Claims 32–35). The proof was restructured for precision, with notes to illustrate:
- It opens with Theorem 30 (orbit-finite iff trapless) and Lemma 31, then proves Theorem 30. That proof now uses the equivariance of ⟨Σ⟩ explicitly, as the copies f^{π_j} must lie in ⟨Σ⟩.
- Copies of f: T = supp(f) ∖ S, and blocks T_j = T^{π_j}, listed by t⃗^{π_j}. The facts used later are a list, and "x_j avoids every block T_k with k > j ≥ 1" is defined. A sketch shows the blocks against S and supp(x_0).
- After Claim 32, a plan paragraph says what is coming: a point y ∈ #_{supp(g_n)} Orbit_{S∪C}(x_n) with y g_n = y, for the Fixing Lemma (a). To compare runs, the atoms are listed in order, so that a permutation between two points can be read off position by position; up to Aut_S(A), the run x_0, x_1, … is then eventually periodic.
- Lists and types: the atoms of a point are listed in order of arrival, and the type of (y, s⃗) is its S-orbit. There are finitely many types.
- Claim 33 (Shift) replaces the old types claim. For pairs of the same type, one τ ∈ Aut_S(A) maps (y, s⃗) to (y′, s⃗′) and t⃗^{π_{k+i}} to t⃗^{π_{l+i}}; every such τ maps the run of y onto that of y′, list by list. Its two consequences are a list: types are eventually periodic (q, p), and so is the position of each atom. A ladder sketch shows τ.
- Persistent and transient atoms, P: the persistent atoms of s⃗_j stay persistent in s⃗_{j+1}, and there are at most dim(X) of them. A timeline sketch shows them.
- Claim 34: from j ≥ q + L on, the list s⃗_j is P, in a fixed order, followed by transient atoms in T_{j−L+1} ∪ ⋯ ∪ T_j.
- The witness: n is a multiple of p, and m = n − L ≥ q + L. C is the set of transient atoms of x_n. σ ∈ Aut_{S∪C}(A) sends P to fresh atoms, and y = x_n^σ.
- Claim 35 (y g_n = y): two applications of Claim 33, τ (k = n, l = 0, K = m) and τ′ (k = l = m, K = L). τ′ agrees with σ on S ∪ P ∪ C ⊇ supp(x_n). The comparison point is z (it was w, which the letter guideline rules out). A diagram shows both comparisons.
- Margin example "C is needed": on A ⊔ Ā, f : a ↦ b̄, b̄ ↦ ā, c̄ ↦ b̄ (c ≠ b) is a leak witnessed by (a, ∅) but not a trap. Here x_j = b̄_j, P = ∅, L = 1 and C = {b_n}. No composite h of copies of f works with C = ∅, as Āh has at most two points.

Independent check (workflow wf_2ed6d6e7-d1d): five checkers, each followed by an adversarial verifier.
- The checkers covered the appendix proof step by step, the changed notes and examples (brute-forced where finite), compliance with the nine items, the writing guidelines, and a first-time linear reading.
- Results are in /private/tmp/claude-501/s/402655403170/scratchpad/r8/verify.json.
- No mathematical error was found in the argument.
- One false statement was found, in a note. In the first version of the "C is needed" example, b̄ ↦ ⊥, but then f f is already a trap witnessed by (a, ∅). b̄ ↦ ā (above) fixes this; the fix was checked by hand.
- The first-time reader's gaps are now filled:
  - no plan paragraph;
  - the unstated fact that the list of y f_k enumerates supp_S(y f_k);
  - name clashes between Claim 33 and the proof of Claim 35;
  - undefined "arrived", "run" and "avoids";
  - l and n each used for two jobs;
  - forward references in two notes.
- Also fixed: the guideline points (w → z; Claim 35's note written larger set first, with its conclusion above the figure; explicit conclusions for Claims 33 and 34).
- Not taken: an extra Venn sketch for τ in Claim 33, as it would pile up notes.

A^(k) is no longer defined anywhere, since the p. 2 note lost "A^(2): pairs of distinct atoms" (item 2). The user decided to leave it so: A^(k), like binom(A, k), is standard for the intended audience, and the p. 2 picture reminds a reader who forgets.

Layout:
- 31 pages (was 29); the appendix grew by about two pages.
- No overfull boxes, and no margin overflow by both the text and the ink checks.
- Pp. 6, 18 and 31 have no note.
- Re-anchored notes:
  - the base-case note, at "So any morphism";
  - the blocks note, at "Then";
  - the Shift note, at "Take" inside the proof of Claim 33.
- Backups: scratchpad/r8/MT26-v5-before-round8.tex and README-v5-before-round8.md.

Follow-up (the user's request, same day):
- Appendix A starts on a new page (\clearpage), and its heading reads "Appendix A  Leaks are redundant" (a \titleformat after \appendix, matching tufte's section style).
- The date line gives the time of the version, to the minute, instead of "version 5".
- The page break moved the blocks note to the bottom of p. 28, where it ran off the page. It is now raised by 3 lines.
- The document is 32 pages, with no overflow; pp. 6, 18 and 32 have no note.
- Everything was committed, on branch claude/mt26-rewrite.

## Ninth round (the user's edits, checked; 2026-12-08)

The user edited the file themselves (commit 246c1d3, "human returns"). The edits:
- the intro now ends with the question "(when) are there orbit-finitely many morphisms?", and the remark that codomain supports don't matter is gone;
- small changes to the standard facts and the notes on pp. 2–4;
- the set lemma (b) is restated for (T ∪ supp(X))-orbits, for every finite T;
- the measure lemma (c) is shorter;
- generic fixing is now a numbered Definition 4, followed by the intuition and the remark that it depends only on the set Orbit_S(x), not on x or S;
- the h_a note is extended.

Independent check (workflow wf_359b5f12-94f): four checkers (pp. 1–4 with the deleted intro remark; the set lemma and every later use of it; generic fixing and every use of the Fixing Lemma; global: numbering, log, grammar, letters), each finding then judged by two refuters. Results are in /private/tmp/claude-501/s/605541865882/scratchpad/r9/ (workflow output in the session's tasks folder). Nothing relied on the deleted intro remark: Lemma 1's proof derives the bound on object supports itself. Every later use of the set lemma follows from the new (a) and (b) with T := S. Every use of the Fixing Lemma still holds. Confirmed and fixed:
- p. 4 note: "this time containing x" was false (x = (a, b) meets T = {b}); now "again without x".
- p. 4 note: b′ was not introduced, and must avoid a as well as b; now "as (b b′), for b′ ∉ {a, b}, does".
- set lemma, proof of (b): a stale #_S is now #_T; one sentence added for the new equality #_T Orbit_{supp X}(x_i) = #_{T ∪ supp X} Orbit_{supp X}(x_i) (the points' atoms outside the orbit's support are those outside supp(X)).
- nits: "conidition", "--orbits" (an en dash), a doubled "but" on p. 2 ("whereas"), and a comma in the h_a note.
- Not changed: "whilst fixing S" in the standard facts repeats π ∈ Aut_S(A), but it reads as deliberate.

New margin note (p. 6, at "But in fact"), headed "Sanity check:" (the user's renaming of "Proof:"), on why generic fixing depends only on the set: #_T Y needs only the set Y (Definition 2); examples Orbit_∅(a) = A = Orbit_∅(b) and Orbit_{a}(a) = {a} = Orbit_{a,c}(a); and the intuition's "atoms outside S" are supp_S(x′) = supp_{Orbit_S(x)}(x′). A checker noted that the S half only matters for one-point orbits: if supp(x) ⊄ S, then supp(Orbit_S(x)) = S.

Follow-up (the user's request, same day): a margin note at the single-orbit lemma (p. 4) says supp(Orbit_S(x)) = S whenever Orbit_S(x) ≠ {x}, i.e. whenever some a ∈ supp(x) lies outside S, with the example supp(Orbit_{b}(a)) = supp(A ∖ {b}) = {b}. The proof covers two cases: atoms of S ∩ supp(x) are shared by all points; an atom c ∈ S ∖ supp(x) is in no point, and if c were not in the support, the swap (c d) with d fresh would fix the orbit but send x^π with a^π = d to a point containing c. It was first anchored at "and its support contains ..." (p. 3), but there it ran off the page, so it now sits beside the lemma's statement at the top of p. 4.

Layout. The user's edits had made notes run off pp. 7, 8, 9, 26 and 29. Moves:
- the del′_a running example, from "Let" of the Transfer Lemma to "If" (its last paragraph, now on p. 8);
- the Lemma 6 sketch, from "each" to "Given" in its proof;
- the base-case example raised by 7 lines;
- the diagram of how the theorems reduce to each other, from "This completes the inductive step" to "The" of Remark 30 (p. 27, where it had been in the second round);
- the Shift note raised by 1 line.

32 pages, no overflow (text and ink checks), no overfull boxes; pp. 18 and 32 have no note.

Source layout (the user's request): one sentence per line, and long sentences broken at clause boundaries (after ; : , or before a conjunction), so prose lines have at most about 110 characters. Displays are broken only at top-level relations, and TikZ code only between statements. The script is `claude/memory/tools/linebreak.py` (`python3 linebreak.py in.tex out.tex 100`). It changes only whitespace, and it asserts this line by line. The rendered PDF was compared page by page (pdftoppm, 100 dpi) before and after: identical. Backups: scratchpad/r9/MT26-user-246c1d3.tex (the user's commit) and MT26-before-linebreak.tex.

## Tenth round (review of the whole file, the user's decisions; 2026-12-08)

A review (workflow wf_ec844f76-f80: 60 findings, each judged by two verifiers) found no false statements, two small gaps, slips, and optional simplifications. The user decided each one. Drafts were made section by section on separate copies (wf_45a6ac8a-070), merged, and checked by 16 independent checkers (wf_ef53ef38-791: a referee and a first-time reader per section, three skeptics for Appendix A, one cross-reference check). They found no errors; their wording and layout points are applied. Numbers below are the new ones.

Gaps, now closed:
- Lemma 22 (Factorisation): each ⟨Σ⟩_{≤k} is equivariant; this is needed for "therefore orbit-finite" and for Δ_{X*} to be equivariant.
- §7: μ(Γ′) < μ(Σ) bounded only the domains of Γ′; now all objects of ⟨Γ′⟩ are shown to have the form Xf × {Y}.

Slips:
- §4 opens "Recall from Tzevelekos that …": the user meant "recall" from the literature; it becomes a citation once there is a bibliography.
- Claim 11 covers identities. Claim 20 takes representatives with x ∈ #_S X, instead of "x avoiding any given finite set". Lemma 22 defines Δ_{X*} = {h ∈ ⟨Σ⟩_{≤k} Σ : h* = id_{X*}} for every object X, before its first use, and covers Δ_{X*} = ∅. Γ is called equivariant ("the equivariant set Γ … is orbit-finite"). The §7 diagram introduces f_i, X_i and n. The orbit lemma introduces T.
- These proofs now end with their conclusion: Lemma 1, Lemma 6 (leak bullet), Lemma 14, Claims 18, 20 and 26, Lemma 22, Theorem 23, Lemma 24(b).
- Notes: the Lemma 6 legend is "shaded: an atom lost" (a_i was defined a page later; the user: don't overexplain); the top/low note has no legend (the user's choice); the timeline note says "persistent" and has no L; the set-lemma note has d ∉ {a, b, c}.

Simplifications:
- Fixing Lemma: old (b) is now one sentence before the lemma, for π ∈ Aut_S(A) only (the user: the proof is immediate, so state it outside the lemma). Its uses say "by equivariance". Old (c), (d) are (b), (c).
- Measure lemma: μ(#_T X) = μ(X) went; Claim 17 reads μ(Xf) ≥ (r, d) off the S-orbits instead.
- Orbit lemma (b): the redundant last sentence of the proof went; (b) itself stays.
- Theorem 7's base case says dim(X) ≤ 0 directly. Lemma 6's leak bullet cites the avoidance stated a few lines up.
- Lemma 9 (Renaming): (a) is the iff for every finite T; the bijection, inverse and "onto" claims, the equivariance formula in (c), and the remark after (†) went (nothing used them). Claim 11 cites 9(c).
- Claim 12: one tag, fix and dichotomy argument instead of two; T contains supp(h) by definition; the trap witness is (z, T), so S′ is gone.
- Claim 15 ((‡) is closed under composition) is deleted. The user agreed, adding that its proof seemed sketchier in this special case than the general proof of functoriality. Def 15 asks (‡) of every morphism of ⟨Δ⟩; Lemma 22 gets it from Claims 20 and 21; the original paper argued this way too. §3's overview now says "each morphism renames …". This undoes the two-step lifting of the third round (item 7).
- Lemma 14, Step 1: one observation (every top-dimensional supp(X)-orbit is generically fixed), then a trap or a leak.
- Claim 17's last paragraph is one chain; Theorem 23 no longer repeats why objects have measure (r, d).
- §6–§7: the tagged chain in Γ′ is described once, after the diagram; Claim 27 bounds supports with Lemma 1 instead of the map Φ; Z′ went; Lemma 24(c) uses the equivariant map that forgets the tags.
- Notes: sentences that repeated nearby text went (§4 RUNNING note, leak note, "del′_a is a leak" on p. 8, the Appendix blocks note).

Appendix A (done separately, with its own check): the ordered lists are replaced by (S ∪ P)-orbit types. P, the persistent atoms, is defined first: the persistent sets grow with j and have at most dim(X) atoms, so they are constant from some q_0 on. A type is an (S ∪ P)-orbit, so there are finitely many. Shift (Claim 33) takes a permutation π ∈ Aut_S(A) as a hypothesis, and the permutations between runs fix P, so positions, order of arrival, the list half of Shift and the finiteness argument through X × (A^(0) ⊔ … ⊔ A^(dim X)) are gone. Claim 34 now says that from q + L on, supp_S(x_j) is P plus transient atoms from the last L blocks. The naming line lists a⃗, b⃗, t⃗ (s⃗ is no longer used).

Layout: Claim 12's g note now sits at "We claim that the endomorphism" (it had moved a page ahead of the definition of g); Lemma 14's two notes sit at "Now, in ⟨Δ⟩ we can find the morphisms"; the §7 example is raised by 4.25 lines and "C is needed" by 1.5. The user's long lines in the trap note are broken (whitespace only; the PDF is pixel-identical). 30 pages, no overfull boxes, no note runs off a page, and every page has a note.

Not applied: the review's proposals the verifiers split on or that undo the user's deliberate choices (the second form in set lemma (b), the second bullet of Fixing Lemma (a), "∪ supp(X′)" in the Transfer Lemma, trimming Lemma 31's statement, the wording of the e_a and (‡) notes, the block note of Lemma 22); folding orbit lemma (b) into the Fixing Lemma; restating the Transfer Lemma to absorb Claim 12's step. P stays as the letter for persistent atoms (the user's decision).

## Preamble (yjj-misc26.sty inlined, the user's request; 2026-12-08)

The preamble no longer loads `yjj-misc26.sty`. It keeps what the file uses: mathtools (for \xmapsto), amssymb (\varnothing, \subsetneq; it also loads amsfonts, so that line went), amsthm, enumitem with shortlabels (for `[(a)]`) and the bold-dash \labelitemi, tikz-cd, the TikZ libraries positioning and decorations.pathreplacing, the environments theorem, lemma, claim, definition and remark (numbered together; the remark ends with ♮), and the macros \A, \N, \Aut. It drops biblatex (there is no \cite; it also printed the warning "Patching footnotes failed"), stmaryrd, cancel, quiver, booktabs, mathrsfs, `\let\Bbbk\relax`, the other TikZ libraries, the unused environments (corollary, fact, conjecture, example, non-example, innerproof) and the unused macros. Without positioning, three sketches (pp. 13, 15, 17) shift, because it changes how diagonal offsets such as `above right=-3pt` are read. The PDF is pixel-identical to the one before. An old `aux/MT26.aux` still holds biblatex commands and stops the first build with `-halt-on-error`; delete it (it was deleted here). `yjj-misc26.sty` was then deleted from this folder (the build without it is pixel-identical).

## Eleventh round (the user's seven items; 2026-12-08)

1. **Transfer Lemma.** The statement now says yf ∈ Y explicitly; before, it was only implicit in ⌜yf⌝. A margin cube shows the statement:
   - the front face is f over f′, the back face is the dashed restrictions Y ⇢ Y over ⌜Y⌝ ⇢ ⌜Y⌝;
   - the diagonals are ⊇ and the verticals are hooks;
   - "the cube commutes" is the statement.

   The user asked whether the top and bottom faces commuting gives the back face. It does not, because there is no edge X → X′:
   - the bottom face commutes by the definition of the dashed arrows;
   - the top face is yf ∈ Y;
   - the back face, ⌜yf⌝ = ⌜y⌝f′, is the real condition.

   The del′_a note moved to the start of the proof. The typical-use note is now at the last line of the proof, and ends with "the cube is just its back face". The first bullet of the proof says xf ∈ Y.
2. **Def 8.** The paragraph on the permutations with X^π = Y went. Def 8 is one sentence: x^{X→Y} = x^π for any π with X^π = Y that fixes every atom of supp_X(x). One sentence after it says why this is well defined. The renaming example note now sits at Lemma 9.
3. **Lemma 9(c)** names the map: "Renaming #_{supp Y} X → #_{supp X} Y, x ↦ x^{X→Y}, is supported by supp X ∪ supp Y". The proof conjugates π by σ ∈ Aut_{supp X ∪ supp Y}(A).
4. **(†).** The tag on the canonical-action display was never cited, so it went. The old (‡) is now (†), everywhere.
5. **Running example.** The user proposed the endomorphism of binom(A,2) sending {a,b} ↦ {a,c}, {a,x} ↦ {b,x} for x ≠ b, and the rest ↦ {a,b}, then asked to take its restriction category. Workflow wf_d5353252-f80 (three designers, each with a refuter, plus brute force) checked it:
   - the map itself is orbit-finite, but low, and not canonical: binom(A,2) is equivariant and all its points are generic, so a canonical endomorphism of it is the identity;
   - restricted to its images, the binom version fails, because the image is not strong (the transposition of a and c fixes it);
   - so §4 uses the A^(2) version. For distinct a, b, c, q_abc sends (a,b) ↦ (a,c), (a,x) ↦ (b,x) for x ≠ b, and the rest ↦ (b,a);
   - the rest must go to (b,a): sending it to (a,b) gives a trap, q_abc q_bea q_eab, witnessed by ((a,b), {a,e}).

   The image L_abc = {(b,x) : x ≠ b} ⊔ {(a,c)}, a line and a point, is strong. Δ is the set of restrictions L_abc → L_bde of q_bde. Every composite L_abc → L_a′b′c′ is one bijection, fixed by its ends, with support ⊆ {a, b, c, a′, b′, c′}. So ⟨Δ⟩ is orbit-finite, and every morphism acts canonically, with a renaming that is not the identity. Brute force at N = 10: 720 composites out of L_012, each equal to that bijection, each canonical; max μ(X/Z) = (0,7).

   Uses:
   - the RUNNING note after Lemma 9, with a sketch of q_bde, then q_dfe;
   - the sentence on canonical action;
   - the quotient note, q_bde/Z with Z = L_bde, with μ(Δ′) = (0,7) < (1,1) and a two-column sketch;
   - the Claim 11 note: Y_1 = {(b,a), (b,c)} ⊊ Y_2 = Y_1 ∪ {(a,c)};
   - §4.2, where the example is generically trivial;
   - the §7 example: Σ = {q_abc} is all low, and its restrictions to the images L_abc are the running example (a′ = b) plus low maps with at most 2 image points (a′ ≠ b);
   - one line in the Γ′ note.

   Limits: the only endomorphisms are identities, and every X/Z is finite. So Claim 12 and Lemma 14, Step 1, are vacuous on this example.
6. **§4.1.**
   - The #_{supp Z} X oval is shaded, with the new colour sketchshade (MidnightBlue!25).
   - Claim 10 is untouched: the user will clean it up.
   - Claim 11: k is now K. The exit-path note went. A new abstract Venn note shows how f_1 ⋯ f_n maps X_0, part by part: the # part is renamed; the onion of exit sets goes by h_i, f_{i+1}, then renaming; the rest goes by h_n. The running-example exits are added below it.
   - Claim 12: the dichotomy is an itemize. The path note went; in its place is the Transfer Lemma cube for Y = X_0 ∖ #_{supp Z} X_0 and ⌜Y⌝ = X_0/Z ∖ {⌜⊥⌝}.
   - The §7 restriction note is now the back face of the cube, and the text says y f_1 ⋯ f_n = y g ∈ Y_1.
   - "The top one on page 17" was read as the exit-path note, since p. 17 had no notes. That note is replaced by the Venn note.
7. **Appendix A** is removed. It is kept verbatim in ../loss-redundancy.md §6, with instructions to restore it. ../trap-length-bound.md now points there. The title still says "-- no traps", which rested on the appendix; this is raised with the user and not changed.

Layout:
- Lemma 6's proof-idea note is at "By equivariance".
- The §5 RUNNING note is at "Next we record"; the X* note is at "For a morphism".
- Lemma 22's block note is at "In the base case", and its braces note at "for j = 0, …, m−1", on the next page.
- 26 pages, no overfull boxes, no note runs off a page, and every page has a note.
- Prose lines are broken with linebreak.py (whitespace only, pixel-identical), and four more by hand.
- The date line is "8 December 2026, 22:00".

Follow-up (same evening):
- **Your edits, kept.** §3 overview; "Recall (e.g. from Tzevelekos)"; the well-definedness sentences after Def 8; Claim 10's statement; the RUNNING sketch caption removed; the staircase note.
- **Two slips fixed:**
  - Lemma 9(b) had \gen{\supp(X)} X, which renders as ⟨supp(X)⟩ X; it is now \Gen;
  - Def 8's added sentence said "outside supp(X) → supp(Y)"; it now says supp(X) ∪ supp(Y).
- **Claim 12.** The proof lists in an itemize what T contains: supp(X_j); supp(f); supp(y). The last one is used in the zg ≠ z bullet.
- **Layout.**
  - Lemma 22's block note is raised by 3 lines.
  - The Γ′ note is now at "The trick here is".
  - No note runs off a page, and every page has a note.
- **A simpler proof of Claim 12?** Workflow wf_1578b90d-f87 found none: five angles, all correct, all local polish. The rotation-fact version and the findings are in ../claim12-rotation.md. MT26.tex is unchanged apart from the itemize.

Backups, all in /private/tmp/claude-501/s/570068356735/scratchpad/r12/:
- orig.tex (before the round);
- work-before-example.tex (before the new example);
- appendix-A.tex.

## Twenty-third round (whole-file check: correctness, simplifications, notation; 2026-12-14)

The user asked for a check of the whole file, in that order of priority. Numbers below are those of the compiled PDF.
Backups: `aux/backups/r23-before.tex` (the file as found, including the user's uncommitted edit in Lemma 14) and `aux/backups/r23-final.tex`.

- **Verdict.** The argument is sound: no statement was false and no proof needed a new idea. §5–§7 were clean apart from typos.
- **Correctness: twelve local slips fixed**, all in §1.4 and §4.
  - Fixing Lemma (a), proof: $\Orbit_A(f)$ → $\Orbit_A(x)$ (twice).
  - Rebasing is well defined: $\supp(x) = \supp_X(x) \sqcup (\supp(X) \cap \supp(x))$; it is $\pi' \pi^{-1}$ that is the identity on $\supp(X)$ (right action);
    existence of $\pi$: a *bijection* $\supp(X) \to \supp(Y)$, extended to the union and then by the identity to an element of $\Aut_{\supp_X(x)}(\A)$
    (the old text ended in $\Aut_{\supp(X) \cup \supp(Y)}(\A)$, whose elements send $X$ to $X$).
  - Lemma 9 (a), proof: the inclusion ran backwards; now $x \in \#_{\supp(Y)} X \subseteq \#_\varnothing X = \#_{\supp(X)} X$.
  - Claim 11: $(X_0 / Z)$ in the injection and in its margin note; the third listed member of $A_+$ is $\supp(x f_1 \cdots f_i)$ (the old $x_i$ was never defined); $\supp(f_1 \cdots f_i)$ in item 1.
  - Claim 12: $N_\Delta$ bounds $|\supp(X)|$ "as the objects lie in a single orbit" (a generator need not support its codomain);
    the legend of the exit-sets figure matches the picture again (dashed $f_j / X_n$, thick $f_{i+1}$, squiggle rebasing: commit d77a56a had swapped the two style definitions and the legend's style keys, so only the picture flipped);
    "this restriction to $Y_{i+1} \smallsetminus Y_i$".
  - Lemma 14, Step 2: $\ldots = \supp(g_B) \cup \supp(X)$.
- **Simplifications.**
  - Single-orbit lemma (b) and Fixing Lemma (c) assume $A' \supseteq A$ (every use has it); the proof of (b) is then two lines.
  - The grey aside in the Remark beside Lemma 6 said that passing from the witness $(x, A)$ to $(x, A \cap \supp(f))$ "annoyingly doesn't follow"; it does, by the Fixing Lemma (a), and the note now says how.
  - Lemma 9 (a) states $\supp_Y(x^{X \to Y}) = \supp_X(x)$ (it was proved inside (a) and used unsourced in (b) and in Lemma 14); Lemma 14 cites it.
  - Claim 11: $A_\times$ is named where it is first written out, and used in the Fixing Lemma (c) step.
  - Lemma 6, last sentence: disjointness is cited, not derived a second time. Lemma 14, Step 1: the leak bullet is direct. Theorem 15: objects first in the definition of generically canonical.
  - Removed: the commented-out old proof of Claim 10; a doubled "in $\gen{\Delta'}$" in Claim 11; the dead `remark` hooks in the preamble.
- **Notation and typos** (about 70 places): `\colon` for typing; `\notin`; `\leqslant`; `\smallsetminus`; `\_` for placeholders; "the Fixing Lemma (a)" with article and tie; "object of $\gen{\Delta}$";
  "(respectively, a leak)"; "iff"; $\id_\A$; "orbit-finite set" (the word "nominal" is gone); $\Sigma'$ in the inductive hypothesis, as in the call graph;
  the introduction's composite is indexed $X_0, \dots, X_n$ like §4 and §6; $x^\pi$ for the action in Lemma 9 (c); upright (i)–(iv) in the proof of the Fixing Lemma (a); typos.
- **Layout.** As found, the file had margin notes below the text block on pp. 7, 18, 20, 25, 26 (the edits since round 22), 4 overfull boxes and 6 `\textunderscore` warnings.
  Page breaks here are fragile: one display following a shorter line moved every break from p. 3 on.
  - New: `\usepackage{needspace}`, and `\needspace{h}` before four anchors whose margin note is $h$ tall
    (the single-orbit lemma, Lemma 6, "This $x^{X \to Y}$ is well-defined", "A morphism … acts canonically"): the anchor moves to the next page when the note would not fit.
  - Raised notes (`\marginnote[-k\baselineskip]`): the quotient example (3), the cautionary remark (3.5), the §5 example (2) and RUNNING example (2.5), the $X^*$ example (5), the generator of $\Gamma'$ (4), the back face in Claim 25 (1).
  - `\noindent` before three margin pictures (call graph, quotient example, summary).
  - Result: 27 pages, no overfull box, no warning, no margin overflow, no overlap; p. 21 has no margin note (as before the round).
- **Checks.** Before the edits: a full read, then workflow wf_aa6f651b-fe1 (five correctness readers by section, one for simplifications, one for notation; every candidate went to a refuter and a re-deriver): no mathematical error beyond the twelve slips.
  After the edits: workflow wf_9492e648-4fa (three proof re-checkers for §1–2, rebasing, and §4–7; a plan-against-diff auditor; a residue sweep; a page-by-page visual check; flagged items went to a refuter):
  no mathematical error, no broken LaTeX, every plan item applied, all 105 diff hunks accounted for. Four cosmetic follow-ups applied:
  "we see that $B$ is disjoint" in Lemma 14 (a loose line on p. 19); the §5 RUNNING example note raised by 2 lines, not 2.5 (gap to the note above);
  "any $\rho$ with $X^\rho = Y$ restricts to a bijection $\supp(X) \to \supp(Y)$" in the existence of $\pi$ (an arbitrary bijection would not do);
  `\colon` in the first display, $(X^\pi \xrightarrow{f^\pi} Y^\pi \colon x^\pi \mapsto (x f)^\pi)$.
- **Page-break blemishes left as they are** (each fix moves every later break, and the text is still being edited):
  the sentence introducing the lemma "Generic points of a set" is the last line of p. 4; the Transfer Lemma's head and first bullet end p. 8; the last two lines of the proof of Lemma 9 (c) open p. 12.
- **Left alone:** $x$ as the free atom in the §4 example; "Step 1" as `\emph` and "Step 2" as `\paragraph` in Lemma 14; $f_0, \dots, f_n$ in Lemma 21 and §7; "Particularly"; tags on the right in §7 against the left in §4 and §6.
  Offered, not done: one direct proof of Claim 10 that also covers "equivariant and orbit-finite".
- **The user's review, same day: what was undone.** Backup `aux/backups/r23-reviewed.tex`.
  - Restored as the user wrote them: the single-orbit lemma (b) and the Fixing Lemma (c) without $A' \supseteq A$, with the old proof of (b);
    the written-out subscript $A \cup \supp(f_1 \cdots f_i) \cup \supp(X_i)$ in Claim 11, with $A_\times$ defined where it was;
    the leak bullet of Lemma 14, Step 1 ("is impossible -- and $f$ must be a leak"); the commented-out proof of Claim 10;
    $x \pi$ in the proof of Lemma 9 (c) (intentional).
    (Claim 12's "as the objects lie in a single orbit" was removed and then put back: the user agreed once they saw that identities are not generators.)
  - Notation the user settled: ":" for function typing, never `\colon` (all 15 places, 8 of them older ones in margin examples); `i.e.~` (6 places) and `e.g.~` (2) everywhere.
  - Added at the user's request: "(Only $A' \supseteq A$ will ever be used.)" in the single-orbit lemma (b); "Note that $A \subseteq A_\times \subseteq A_+$." after the definition of $A_\times$;
    "Also, $\Delta'$ is defined equivariantly from $\Delta \times \mathrm{ob}(\gen{\Delta})$, which is equivariant and orbit-finite." after Claim 10;
    `}%` after the margin notes that lacked it (all but the user's green note in Claim 11, where a `%` would glue two words);
    "$X, Y$ are in the same orbit, and" before "any $\rho$ with $X^\rho = Y$ restricts to a bijection" in the existence of $\pi$ for rebasing.
  - Kept after their review: the other eleven correctness fixes; the aside and the last sentence of Lemma 6; Lemma 9 (a); the order in Theorem 15;
    `\leqslant`, `\smallsetminus`, `\notin`; the legend (their new picture is the intended one); tags on the right in §7 ("$Xf \times Y$ goes in the same order as $X \xrightarrow{f} Y$").
  - Layout after the restores: the Examples note beside Definition 5 raised by 2 lines, the cautionary remark by 4.5 (was 3.5). 27 pages, no overfull box, no margin overflow, no overlap.
    Two of the three page-break blemishes are gone (the lead-in sentence now opens p. 5, the Transfer Lemma opens p. 9); item (d) of the Fixing Lemma now opens p. 7.
  - Lesson: fix errors, flag everything else. An approved plan is not consent to each optional item.

## Twenty-second round (cube reverted to two squares; "Morley's"; 2026-12-10, 12:21)

- Every Transfer Lemma cube (p. 9, p. 15, any future one) is back to its top and bottom squares: solid $f$ (resp. $f'$, $h$) in front, the dashed restriction $Y \dashrightarrow Y$ (resp. $\ulcorner Y \urcorner \dashrightarrow \ulcorner Y \urcorner$) behind, and inclusion signs $Y \subseteq X$, $\ulcorner Y \urcorner \subseteq X'$ on all four depth edges; hooked verticals $Y \to \ulcorner Y \urcorner$.
  Red path: the left vertical and the dashed bottom restriction, as in the back-face squares. No diagonals, no small $y$ (rounds 20–21 undone).
- Prose: "the cube in the margin commutes wherever its red path is defined, where the dashed arrows are the partial maps $f$ and $f'$ restricted to $Y$ and $\ulcorner Y \urcorner$"; "Then the cube is just its back face"; "The back face of the \TransL{} cube"; "The red path is defined where $h$ avoids $\ulcorner \bot \urcorner$; by the dichotomy, the cube commutes there."
- "Morleys" is now spelled "Morley's" throughout (13 places).
- Checks: 26 pages, no overfull boxes, no margin overflow, no overlapping notes; Definition 3 on p. 5.

## Twenty-first round (the cube, corrected; 2026-12-10, midday)

- The twentieth round misread "the dashed arrow from the LEFT X to Y": it is a diagonal across the face, to the right $Y$. Every Transfer Lemma cube (p. 9, p. 15, and any future one) now has:
  - top-left node a small $y$ (the cube is read for one $y \in Y$ at a time), with $X \ni y$ and a plain red arrow $y \to \ulcorner Y \urcorner$;
  - inclusion signs on all other depth edges: $Y \subseteq X$ on the right, $\ulcorner Y \urcorner \subseteq X'$ on both left and right (rotated `\supseteq`/`\ni` labels on tikz-cd phantom arrows from the $X$ side);
  - dashed diagonals $X \dashrightarrow Y$ (left $X$ to right $Y$) and, red, $X' \dashrightarrow \ulcorner Y \urcorner$: $f$ and $f'$ with values restricted to $Y$ and $\ulcorner Y \urcorner$;
  - no back horizontal edges (each was an inclusion followed by a diagonal, and the arrowheads collided);
  - red path $y \to \ulcorner Y \urcorner \subseteq X' \dashrightarrow \ulcorner Y \urcorner$.
- Prose: "That is, for every $y \in Y$ the cube in the margin commutes if its red path is defined, where the dashed arrows are the partial maps $f$ and $f'$, with values restricted to $Y$ and $\ulcorner Y \urcorner$."
  Typical use: "Then the cube reduces to a square". §7 note: "For $Y = Y_1$ and $\ulcorner Y \urcorner = X'$, the \TransL{} cube reduces to this square". Claim 12 note: "The red path is defined if $\ulcorner y \urcorner h \neq \ulcorner \bot \urcorner$; by the dichotomy, the cube then commutes."
- Checks: 26 pages, no overfull boxes, no margin overflow, no overlapping notes.

## Twentieth round (the user's two items; 2026-12-10, 11:33)

- Cubes, now the convention for every Transfer Lemma cube (the user: "and any future ones"): on the top and bottom faces, the dashed partial identity goes back from the left $X$ to $Y$ (and from the left $X'$ to $\ulcorner Y \urcorner$); the inclusion signs $Y \subseteq X$ and $\ulcorner Y \urcorner \subseteq X'$ sit on the right diagonals.
  The red path is now the left vertical $Y \to \ulcorner Y \urcorner$ followed by the dashed bottom back edge $\ulcorner Y \urcorner \dashrightarrow \ulcorner Y \urcorner$ ($f'$, resp. $h$, restricted), which is defined exactly where $\ulcorner y \urcorner f' \in \ulcorner Y \urcorner$; this matches the red path of the back-face squares (Typical use; §7).
  Applied to the Transfer Lemma cube (p. 9) and the Claim 12 cube (p. 15). (Superseded by the twenty-first round: a misreading.)
- Claim 12 cylinders (p. 16): the route of $z$ under $g$ (over the upper cylinder to $x^\pi$, down to $y^\pi$, under the lower cylinder, up to $zg$) is highlighted in light red and labelled $g$; the note says "$g$ takes $z$ once around each cylinder (highlighted), back to $X_i$".
- Checks: 26 pages, no overfull boxes, no margin overflow, no overlapping notes.

## Nineteenth round (the user's three items; 2026-12-10, 08:57)

- Before Definition 3: "In model-theoretic terms, the dimension of $X$ is its Morley rank, which we can refine by its Morley degree."
  The gloss "the number of its orbits of top dimension" is left to Definition 3 itself, which keeps the sentence to two lines and Definition 3 on p. 5.
- Transfer Lemma cube: the inclusions $Y \subseteq X$ and $\ulcorner Y \urcorner \subseteq X'$ are now rotated inclusion signs (tikz-cd phantom arrows from $X$ with a sloped `\supseteq`, so the open side faces $X$), the lower one red as part of the red path.
  The partial identities back from $X$ to $Y$ and from $X'$ to $\ulcorner Y \urcorner$ stay diagonal dashed arrows.
- §3 roadmap: the two-sentence legend before the figure is gone; only the heading "Roadmap." remains.
- Checks: 26 pages, no overfull boxes, no margin overflow, no overlapping notes.

## Eighteenth round (the user's four items; 2026-12-10, morning)

On branch jingjie/mt26-rewrite only; main untouched. Not committed.

1. **Morleys.** §1.3 is now "Morley rank and degree". Before Definition 3: "the dimension of X is its Morley rank, and the number of its orbits of top dimension is its Morley degree". Definition 3: "the *Morleys* of X are μ(X) = (dim X, deg X), ordered lexicographically". Every other "(Morley) measure" in the prose became "Morleys" (§3 "induction on the Morleys of Σ", "lowers the Morleys", "keep the full Morleys", "have Morleys (r, d)", "no larger Morleys", "whose Morleys are"). The label cl:quotient-measure is unchanged (internal).
2. **Fixing Lemma (a)** proof: "(i) ⇒ (ii) ⇒ (iii) ⇒ (iv) ⇒ (v) is immediate. The work is in (v) ⇒ (i)." The "Rolled up" cylinder is gone from the (d) note (the zigzag stays).
3. **§3 note and examples.**
   - The two-lines RUNNING note and its "proof in reverse" are replaced by a **Roadmap** note at "Call": a ladder like the Remark 29 tree on the last page, read top-down §4 → §7, each stage reducing to the one above. Each stage has a small icon of how generators act on generic points (rows = objects, shaded = generic points, red = generators): §4 straight down ("generic points only renamed"); §5 shuffled onto the shaded part ("top, i.e. generic points onto generic points; strong objects"); §6 the a, b swap of a non-strong object ("top; objects may not be strong"); §7 squashed to a point ("all generators; low ones squash generic points"). Blue arrows up the left edge: "cut composites into blocks", "name the supports", "top generators only"; red IH labels: "quotient out generic points: dim drops, IH" above §4, "restrict the rest to images: μ drops, IH" below §7. Uses section numbers, not theorem numbers.
   - The round-11 per-section flagship examples are back (recovered from VS Code local history, snapshot of 8 Dec 22:31), with letters A/B and ⩽ updated: §4 RUNNING q_abc / L_abc (Renaming note, canonical-action sentence, f/Z note, Claim 11 exits, §4.2 sentence); §5 top/low del_a vs const_⊥ (now at the definition of top, p. 18), RUNNING (s, e_bc) at "Throughout this section", X* example at "For a morphism"; §6 A ∖ {a, b} naming; §7 Σ = {q_abc} and "In the example above" in the Γ′ note. The §7 note lost its 4.25-line raise.
   - New sentence after the canonical-action example: the non-generic point (a, c) goes to (b′, b) for b′ ≠ b, whereas every π with L_abc^π = L_a′b′c′ sends it to (a′, c′).
   - Removed everywhere: X_ab, N_ab, s_ab, m_abc, const_ab, the blocks, the keep/swap notes.
4. **Figures.**
   - p. 14: f_j/X_n is a squiggly line (decorations.pathmorphing, snake, post length 1.5pt so arrow tips stay straight); legend too.
   - p. 16: y labelled above its point (no longer touching the right face); y^π above right (off the X_i^π line).
   - p. 20 (now the (s, e_bc) X* figure): the in order / reversed swap is a straight two-headed arrow labelled s*; the (b, c) → (c, b) arrow is an explicit out/in curve with no shortening; labels (b, c), (c, b) moved inside the square. The §6 naming swap is also a straight two-headed arrow. Lesson: short bent arrows with shorten or bend produce askew heads; use straight arrows, or out/in curves spanning ≥ 0.6cm without shortening.

Layout: the trap examples note moved from item 1 to "Similarly, an endomorphism … is a leak" (item 1 now ends p. 7; anchored in item 2 it overlapped the leak note). New tool ../memory/tools/overlapcheck.py flags margin words drawn over each other (layoutcheck.py misses this). 26 pages, no overfull boxes, no overflow, no overlaps, no bare page; linebreak.py pixel-identical. Date line "10 December 2026, 08:34". Backups aux/backups/r18-before.tex, r18-final.tex.

## Seventeenth round (slanted inequalities; a review of the whole file; 2026-12-10)

**\leqslant, \geqslant.** At the user's request, every \leq (40) and \geq (13) became \leqslant and \geqslant; two source lines past 110 characters were split (PDF unchanged).

**Review.** Five independent reviewers: one each for §1, §2–§4 up to the quotient, §4's quotient and generically trivial generators, §5–§7, and a whole-file consistency pass (naming, cross-references, terminology, the running example, the log). None found a mathematical error in the arguments. Applied:
- §1: orbit lemma (b) states its hypothesis with no quantifier, as Fixing Lemma (c) does ("If Orbit_A′(x′) ⊆ Orbit_A(x) has the same dimension, then #_B Orbit_A′(x′) is a subset of #_B Orbit_A(x)"; the "for some x′" of the sixteenth round bound x′ in the hypothesis only); Fixing Lemma (c) "where A′ ⊇ supp(X)" (finiteness from the guideline, as in (b)); the proof of orbit lemma (a) cites the previous lemma for dim(Orbit_{A∪B}(x^π)) instead of "it is easy to check"; "non-empty" → "nonempty" (twice); supp((x, x′)) → supp(x, x′); support statements larger set first: "same atoms in A ⊇ supp(Y)", "supp(X) ⊇ supp(x) for every x ∈ X" (base case), "as B ⊇ supp(y)" (Claim 12).
- §2: leak condition 2 "is missing from supp(xf)" (was "is lost in"); transposition example "witnessed by (a, ∅) and by (b, ∅)"; a comma in Lemma 6.
- §3: "the inductive hypothesis (IH)", so the abbreviation is introduced in the main text.
- §4: renaming lemma (b) "the identity is a π as in Definition 8; so x^{X→X} = x"; (c) ends with its conclusion ("renaming is supported by supp(X) ∪ supp(Y)"); the sentence after "acts canonically" cites Lemma 9(b) without repeating it; the blocks note "let Δ consist of the blocks" (Δ is introduced only in §4.1). §4.1: "As the objects lie in a single orbit, they all have measure (r, d)" (Claim 10 uses dim(X) = r); ⊥ avoids every object of ⟨Δ⟩ (was "of Δ"). Claim 12: "(where f_{i+1} ⋯ f_n is the identity if i = n)", as the dichotomy allows i = n; a blank line before the display of g removed (it made a spurious paragraph break and an extra line of space). Lemma 14, Step 2: A → B (A also meant supp(X) in Step 1), g_A → g_B; "First we find an opposite morphism" (was "A first step is …", inside Step 2).
- §5: Claim 17 "As A ⊇ supp(f) ∪ supp(Y)" (the step supp_A(x) ⊇ supp_A(xf) needs supp(f)); Claim 18's induction replaced by "So composites of top morphisms are top. The generators are top, and so is the identity …"; X* "has at most d·r! elements, as #_∅ X consists of d supp(X)-orbits and supp_X(x) has r! lists"; the (𝔸 choose 2) example "and μ(Y) = (2, 1) = μ(𝔸^(2)), so top in {f}" (onto alone does not make a map top); the top-generators note "(thick for m_abc)" (s_ab is not drawn).
- §7: "y ↦ (y, Y)" on Xf (was x); "every morphism … ∈ Γ satisfies" (dropped "here").

Rejected: absorbing supp(X_0) ∪ supp(X_n) into supp(h_i) in Claim 11's bounds (the user prefers readable bounds); x as the atom in the two-lines example (the user's choice, replacing u); trimming the π Venn note, the Claim 26 note and the keep/swap note (each explains its own figure); the N_ab reminder in the blocks note (restated deliberately). Flagged to the user, unchanged: measure lemma (c) says supp_A(xf) = supp_A(x) for injective f without the reason (the inverse is A-supported), which the user cut on 2026-12-08; d is both an atom and the degree in some margin notes; Claim 10's aside cites μ(#_B X) = μ(X), which is no longer stated; h_a and t_ab are reused without a RUNNING heading.

Layout: 26 pages, no overfull boxes, no overflow; pp. 12, 16, 20, 26 start a line differently, every note still beside its anchor. Date line "10 December 2026, 02:11". Backups v5/aux/backups/r16c-leqslant.tex, r17-final.tex.

Follow-up (the user): Lemma 14, Step 1 opened by asserting what it proves. It now reads "Let X →f X be in ⟨Δ⟩; we show that f acts canonically. As x^{X→X} = x by Lemma 9(b), this means that xf = x for all x ∈ #_supp(X) X = #_∅ X. So far, (†) gives this only for the x in the smaller set #_supp(f) X.", and ends "…, and f acts canonically." Page starts unchanged. Date line "10 December 2026, 02:14". Backup v5/aux/backups/r17b-step1.tex.

Follow-up (the user): restate μ(#_B X) = μ(X), the fact Claim 10's aside relies on (removed from the measure lemma in round 10). It is a plain sentence before the measure lemma: "So μ(X) can be computed from the A-orbits of X; in particular, μ(#_B X) = μ(X) for every finite B, by the previous lemma. This makes the following facts clear." (As an item (c) of the lemma it pushed pp. 7 and 10 off the page.) To keep the page breaks, measure lemma (b) says "onto Orbit_A(xf)" (was "onto the A-orbit Orbit_A(xf)"). The other flagged items stay as they are (the user: "the rest is fine"). Page starts unchanged. Date line "10 December 2026, 02:19". Backup v5/aux/backups/r17c-morley.tex.

**Repository.** .DS_Store is untracked (the .gitignore already listed it). The compiled PDF is committed as v5/MT26.pdf, a copy of aux/MT26.pdf: refresh it after editing the source (aux/ stays ignored).

## Sixteenth round (A, B, C; 2026-12-10)

At the user's request, the finite sets of atoms are now A, B, C (were S, T, C): S became A and T became B everywhere (492 occurrences, all in math: Orbit_A, supp_A, Aut_A(𝔸), #_B, A′, B′, the p. 15 and p. 16 Venn labels), and the guideline in §1 reads "A, B, C are finite sets of atoms". A clashed with nothing: the other standalone A's are sentence-initial articles; B was unused. Italic A and B are wider than S and T, so three fixes kept every page break where it was:
1. §1.1 display supp_A(x) = … and Orbit_A(x) = …: \qquad around "and" became \quad (it was 6pt too wide).
2. "Now we specialise to a single orbit": "outside A: we have supp(x^π) = supp(x)^π" lost "we have" (the paragraph had grown by a line).
3. Orbit lemma (b): "for some finite A′ and some x′" became "for some x′" (finiteness is in the guideline; the item had grown by a line, and \looseness=-1 did not recover it).

26 pages, no overfull boxes, no overflow; every page starts where it did. Date line "10 December 2026, 00:54". Backup v5/aux/backups/r16-final.tex (before the round: r15-final.tex).

Follow-up: the dashed return of z's ring in the Claim 12 cylinders (p. 16) ended in a hook about 0.3pt long at x^π, which the 2pt shortening turned into a stray arrowhead beside x^π. The arc now stops at u = −152° (about 2pt from x^π), with no shortening, so it comes down the back into x^π. Date line "10 December 2026, 01:14". Backup v5/aux/backups/r16b-final.tex.

## Fifteenth round (the user's three remarks; 2026-12-10)

The user had shortened the cylinder's sentence to "Rolled up:" (kept as the start of the new sentence).
1. **Fixing Lemma (d) cylinder: the order of the argument.** Tried: three numbered steps (1 = g, 2 = h stopping short of x', 3 = g again, beside step 1) with a sentence. Reverted at the user's request: the note is the user's version (the fourteenth-round cylinder, text "Rolled up:" only, raised 2 lines).
2. **p. 11, strong-set sketch:** the swap arrow over a, b was a flat bend with shortened ends (arrowheads askew); now drawn from just above each point with out=65, in=115, no shortening.
3. **p. 14, Claim 11 sketch:** four cuts, labelled as stacked columns hanging from leaders of equal height, aligned on "=" (an aligned environment in the node, \jot = 0): Y_1; Y_2; Y_3 / = Y_4; Y_5 / = ⋯ / = Y_n (the user's suggestion). The cuts bulge gently to the right (parabolic arcs, 0.13cm), so each Y_i visibly contains the slices to its left; the shaded part keeps its straight edge. So no exit after step 5: the step-n slice and the rows X_6, X_{n−1} went (axis X_1, …, X_5, ⋮, X_n). Bottom-aligned stacks read across as "Y_2 = Y_4 = Y_n", hence the top alignment.

26 pages, no overfull boxes, no overflow; only pp. 11 and 14 changed (p. 7 back to the user's version). Date line "10 December 2026, 00:45". Backup v5/aux/backups/r15-final.tex (the user's version before the round: r14-user.tex).

## Fourteenth round (the user's three items; 2026-12-09, night)

Workflow wf_b11b7b0d-ee3: one designer per figure on its own copy, an adversarial checker each (the cylinder also a reviser and a second check), and for the examples five proposers, a brute-force verifier per candidate, and a judge.

1. **Fixing Lemma (d): the cylinder.** Below the zigzag, in the same note: "Rolled up: one ring, gh at X, hg at Y." and one cylinder (radius 0.7, same projection and style as Claim 12's) with rows X and Y on the front; x' (red) goes by g (red) down to x'g (blue), and h (blue) takes it round the back to x'. The note is raised 2 lines (its ink ends at 674pt). First check: the x'g label touched the outline; fixed by a slightly larger radius; second check ok.
2. **p. 15: π and T as a Venn diagram**, at "Let T": T a rounded rectangle containing S and supp_S(x) (blue), and π (red, two-headed: a swap) exchanging supp_S(x) with supp_S(x)^π outside T; text "π swaps the atoms supp_S(x) of x outside S with atoms outside T, fixing all else. So supp_S(x^π) = supp_S(x)^π avoids T: x^π ∈ #_T Orbit_S(x)." The p. 16 Venn uses the same geometry; its first sentence became "Now add y to the picture: under π, …". Checker: ok (nits: the p. 16 figure draws supp(X_i) ∪ supp(Z) where p. 15 draws S; arrowheads differ, both correct).
3. **Other global running examples**: report in claude/running-examples.md. Short answer: a few exist (two lines with a lock; three lines, with (−)^* onto S_3; a marked-pair automaton whose Γ' is two lines), none better overall; every example that exercises §4–§6 at the top level is a variant of two lines, since one equivariant state set is a single strong object with trivial renaming.

Layout: 26 pages, no overfull boxes, no overflow; only pp. 7, 15, 16 changed. Date line "9 December 2026, 23:36". Backup v5/aux/backups/r14-final.tex.

## Thirteenth round (the user's five items; 2026-12-09, evening)

Designed in workflow wf_82355b2a-1ac (one designer per item on its own copy, an adversarial checker each, a reviser where the checker found should-fix issues), merged by hand, then reviewed by workflow wf_3ab3f184-837.

1. **Transfer Lemma cube, back, with the condition in red.** The round-11 cube returns in the statement, the typical-use note ("the cube is just its back face"), Claim 12's note and Claim 26's note ("the back face of the cube"). The ⊇ markings are now visible arrows: on the left, inclusion hooks Y ↪ X and ⌜Y⌝ ↪ X′; on the right, dashed "lands in" partial identities X ⇢ Y and X′ ⇢ ⌜Y⌝. The red path is the user's: from the top-left Y down the tagging to ⌜Y⌝, down-left into X′, right along f′, back into ⌜Y⌝. The sentence: "the cube in the margin commutes wherever its red path is defined, where the dashed arrows are the partial maps f, f′ and identities, restricted to Y and ⌜Y⌝". In Claim 12 the path uses h, defined where h avoids ⌜⊥⌝. In the two squares, the left vertical and the bottom arrow are red. The cube recovered from the transcript of the previous conversation (the scratchpad backups had been wiped).
2. **Reverse plan only in the margin; constant low generator.** The main-text paragraph "In reverse, the proof takes a given Σ apart …" is gone. The RUNNING note at "Call" (raised 2 lines) has a heading "The proof in reverse." and gives each stage in general, then for the example. The low generator q_ab is replaced by const_ab : X_ab → X_ab, the constant (a, b): right absorbing in End(X_ab), i.e. f const_ab = const_ab for every endomorphism f of X_ab (first called z_ab; renamed after the review, as z is a point letter). Every composite maps lines onto lines keeping x, or is constant; graph supports ≤ 4 atoms. §7: Γ is the constants X_ab → X_cd with value (c, d) (closed under composition); Γ′ the maps between tagged points, μ = (0, 1), the base case. §§4–6 unchanged. Checked by brute force with 7, 9 and 11 atoms. A \newpage now ends §3: without the paragraph, §4's first note would land on p. 10, whose margin is full.
3. **Claim 11 sketch (p. 14).** The shaded parts are labelled in the figure (#_{supp X_n} X_0 and #_{supp X_0} X_n). The exit sets are bread slices of X_0, cut by vertical lines labelled Y_1, Y_2, Y_3 = Y_4, Y_5 = Y_6, Y_n ("Y_i: the white slices left of its cut"; first Y_3 = Y_4 = Y_5 and Y_6 = Y_7, changed at the user's request after the round). Below, a time axis X_1, …, X_6, …, X_{n−1}, X_n with one trajectory per part: dotted = through the tags by the f_j/X_n, thick solid = f_{i+1}, dashed = renaming; legend under the figure. The note moved to "Moreover" (p. 14).
4. **Claim 12 staircase → cylinder (p. 16).** x ↦ y and x^π ↦ y^π are exact translates. The rows X_0, X_i, X_0, X_i^π lie on the front of a horizontal cylinder; the return of y^π goes behind it (dashed) and over the top to zg, so g goes once around and z, zg lie on the same line X_i (zg shaded, z not). The flat staircase alternative is in the workflow folder (r15/claim12/alt-flat-staircase.tex). The note is no longer raised (its anchor is now at the top of p. 16).
5. **Fixing Lemma (d) restated, new sketches.** (d): "Let X →g Y →h X be morphisms such that S contains supp(g) and supp(Y). If gh generically fixes Orbit_S(x), then hg generically fixes Orbit_S(xg)." The proof picks a separate generic point x′ ∈ #_T Orbit_S(x), T = supp(gh) ∪ supp(hg), and uses the Morley-measure lemma (b) for Orbit_S(x)g = Orbit_S(xg) and supp_S(x′g) ⊆ supp_S(x′). The old (d) is the new (d) plus (c). Claim 12's first bullet: f f^π generically fixes Orbit_S(x) by (b), and its same-dimension subset Orbit_{S′}(x^π) by (c); then (d). Sketch for (d): rows X, Y, X, Y; points of Orbit_S(x) and g-arrows red, points of Orbit_S(xg) and h-arrows blue; one zigzag x′ → x′g → x′ → x′g read from either start, with a red brace gh and a blue brace hg; the representative x and xg sit outside the shading. The same sketch at Claim 12's first bullet (red brace f f^π, blue brace g).

Layout: notes moved to "Moreover" (Claim 11, p. 14), "which is in ⟨Δ⟩" (the cycle, p. 18), "which has at most d·r!" (the X^* example, p. 20) and "For a morphism" (the keep/swap example, p. 20; the two §5 example notes swapped order). 26 pages, no overfull boxes, no note runs off a page or into the running head, every page has a note. linebreak.py: pixel-identical. Date line "9 December 2026, 21:06" after the review: 26 pages, no overfull boxes, no overflow, every page has a note; pdfsame identical after linebreak.

Backups: v5/aux/backups/r12-final.tex (before the round), v5/aux/backups/r13-merged.tex, v5/aux/backups/r13-pre-review-fixes.tex, v5/aux/backups/r13-final.tex.

Review (workflow wf_3ab3f184-837; three lenses: mathematics, rendering, fidelity to the five items). No errors; all five items met. Applied:
- z_ab renamed const_ab (z is reserved for points; \const exists), in all six places;
- "right absorbing" made precise: "right absorbing in End(X_ab)" (the equation f z = z holds only for endomorphisms of X_ab);
- the §7 stage of the reverse plan: "restrict the others, after top ones, to each other's images"; the next sentence shortened to "Here: maps between points, base case." so that p. 10 still fits (ink at 690pt of 692);
- cylinder note: "so z, unlike y, avoids the shading on X_i" (it said x^π and x, which are drawn on X_0); the note raised 1 line and the cylinder drawn at y = 1cm, so the zigzag note sits nearer its bullet;
- Claim 12's zigzag note: "As in the Fixing Lemma (d), whose hg is our g, with";
- the §7 example note at "Finally, let" no longer raised by 4.25 lines (the shorter Γ made it start above the §7 heading).
Not changed, for the user: the base-case note on p. 10 sits below its anchor, beside the overview (as in round 12); the running example writes points of X_ab as (u, x), with u ∈ {a, b} an atom (the naming guideline keeps u, v, w out).

Follow-ups (2026-12-09, late; the user's three remarks):
- Claim 11 sketch: the cuts are labelled Y_1, Y_2, Y_3 = Y_4, Y_5 = Y_6, Y_n (the user wrote "Y3 = Y4, Y5 = Y5", read as Y_5 = Y_6). The fourth slice exits at step 5; the X_7 row went. Checked by workflow wf_8e315711-d51 (proof fidelity and rendering): no problems.
- The letter u is gone from the two-lines example: s_ab and m_abc are "(a, x) ↦ (b, x) and (b, x) ↦ (a, x), resp. (c, x)" (no φ); §4 says "the points (a, x) and (b, x) with x ∈ {a, b}"; the X/Z note counts "two for each x ∈ supp(X) ∪ supp(Z), and ⊥". p. 10's margin now ends at 692pt, level with the main text's lowest descenders: full.
- Claim 12: two cylinders, as the user suggested, glued along the line X_0: f goes once around the upper one (rows X_0, X_i), f^π once around the lower one (rows X_0, X_i^π), which is drawn as its mirror image, so x ↦ y and x^π ↦ y^π are mirrored rather than parallel. x^π ↦ z ↦ x^π is a closed ring on the upper cylinder (x^π f = x^π), and g is one figure eight from z to zg: the rest of the upper ring, all of the lower one, then f_1 ⋯ f_i up to zg. Radius 0.56cm and length 2.35cm, so the note is only 5pt taller than the single cylinder.
- 26 pages, no overfull boxes, no overflow, every page has a note. Date line "9 December 2026, 22:24".

## Twelfth round (the rotation proof and the user's five items; 2026-12-09)

0. **Rotation proof of Claim 12, in the main text** (the user: "put them in the main text"). The draft in ../claim12-rotation.md went in as written: Fixing Lemma (d) "Rotation" (gh generically fixes Orbit_S(x), x ∈ #_{supp(g) ∪ supp(Y)} Orbit_S(x) ⇒ hg generically fixes Orbit_{S′}(xg), S′ = S ∪ supp(g) ∪ supp(Y)), the Fact A sentence after the canonical-action display, and Claim 12's proof via (d), with i straight from the dichotomy and witness (z, S′).
1. **Fixing Lemma (c), and the generic-points lemma (b).** The user suggested: if f generically fixes a single orbit, it generically fixes every single-orbit subset of the same dimension.
   - Lemma (b) is now: if Orbit_{S′}(x′) ⊆ Orbit_S(x) has the same dimension, then #_T Orbit_{S′}(x′) ⊆ #_T Orbit_S(x). Proof: supp_{Y′}(y) ⊆ supp_Y(y) for y ∈ Y′ (an atom of supp(Y) in y would lie in every point of Y ⊇ Y′, so in supp(Y′)); equal sizes give equality. Example: S′ ⊇ S, same dimension iff S′ ∖ S avoids supp(x). The margin note: Orbit_{{a,b}}(x) = {x} ⊆ Orbit_S(x), but #_T{x} ⊄ #_T Orbit_S(x), as the dimension drops.
   - Fixing Lemma (c) is now an iff: for Orbit_{S′}(x′) ⊆ Orbit_S(x) of the same dimension, f generically fixes one iff it fixes the other. The converse direction holds because #_{supp f} Orbit_{S′}(x′) is a nonempty subset of #_{supp f} Orbit_S(x), and (a)(v) applies. The Examples note (del_a, h_a) ends "so (c) needs the same dimension, in both directions".
   - The model-theory tangent is answered in the reply, not in the notes (see the conversation of 2026-12-09).
2. **Fixing Lemma (d) sketch.** A zigzag (Cantor–Bernstein style) note in the proof of (d): rows X and Y; red arrows go down along g, blue arrows come back along h; the shaded generic points of Orbit_S(x) return, so their images are fixed by hg. The same sketch, with rows X_0 and X_i, red f_1 ⋯ f_i and blue (f_{i+1} ⋯ f_n) f^π, is at Claim 12's first bullet.
3. **Fixing Lemma (a).** Five clauses: (i) all points, all T ⊇ supp f; (ii) all points of #_{supp f}, i.e. generic fixing; (iii) all points, some T ⊇ supp f; (iv) all points, some T; (v) some point, some T ⊇ supp f. Going down is easy: (i) ⇒ (ii) ⇒ (iii) take T = supp f; (iii) ⇒ (iv) is trivial; (iv) ⇒ (v) as #_{T ∪ supp f} is a nonempty subset of #_T. The work is in (v) ⇒ (i), the orbit argument.
4. **Transfer Lemma diagram.** The cube is gone. Two triangles, side by side: Y ↪ X →f X ⇢ Y (dashed: the partial identity defined on Y), and ⌜Y⌝ ↪ X′ →f′ X′ ⇢ ⌜Y⌝, with the tagging Y → ⌜Y⌝ on top. The path down from ⌜Y⌝, along f′, and back (red) is the condition: the diagram commutes wherever the red path is defined. The typical-use note shows the square (the dashed arrows are identities). Claim 12's note uses the triangles for X_0 and X_0/Z, f and h; Claim 26's note keeps the square, since both paths are defined everywhere.
5. **One running example, §3 to §7.** After the forward plan, §3 explains the proof in reverse (§7 sets the top generators aside and restricts the rest to their images; §6 names; §5 cuts composites into blocks; §4 quotients), and a long note at "Call" follows one example down the reductions, an upside-down copy of the Remark 29 reduction tree.
   - The example, "two lines": X_ab = {a, b} × A, μ = (1, 2). Σ: s_ab (swap the lines), m_abc : X_ab → X_bc (shift), both (u, x) ↦ (φ(u), x); and q_ab : (a, x) ↦ (b, x), (b, x) ↦ (b, a). Composites send each line onto a line keeping x, or to a point; supports ≤ 6 atoms; orbit-finite.
   - q_ab is the user's q_abc read on full lines: the special point (a, b) ↦ (a, c) is dropped, as on full lines (a, b) ↦ (b, b) is available. With the special point, q mixed with m is orbit-infinite (supports grow by 2 per round), so it cannot stay.
   - §7: s, m top; q low (image one line, (1, 1)); Γ = the maps X_ab → X_cd sending one line onto line d and the other to (d, c); Γ is not closed under composition (q_ab q_ba fixes line a and sends line b to (a, a)); Γ′ again has top (shifts) and low (crushes) generators. The degree drops here, (1, 2) → (1, 1).
   - §6: X_ab is not strong ((a b) swaps its lines); N_ab = {(a, b)} × X_ab and N_ba are.
   - §5: (−)^* records keep or swap; N_ab^* = {line 1, line 2}; after f_0 = s_ab, the block s_ab m_abc m_bcd s_cd : N_ab → N_cd (the judge's fix: the word s m m s on its own has *-prefixes swap, swap, swap, keep, so its blocks are the single m's).
   - §4: Δ = the blocks N_ab → N_cd, (a, x) ↦ (c, x), (b, x) ↦ (d, x); canonical on generic points, not renaming at (a, a) ↦ (c, a); f/Z for N_ab → N_bc with Z = N_bc; μ(Δ′) = (0, 9) < (1, 2): the dimension drops here; exits Y_1 = column a ⊊ Y_2 = columns a, b.
   - Removed: the q_abc/L_abc example (§4, §7), the (s, e_bc) example of §5, the A ∖ {a, b} naming example, and the del_a/const_⊥ top/low example. Kept: del_a (p. 1), t_ab, h_a, del′_a, the base case, A^(2) → binom(A, 2).
   - Limits: Lemma 14, Step 1, is vacuous on the running example (the endomorphisms among blocks are identities); Claim 12's hypothesis never holds there, though its ⊥-case can be shown (N_ab → N_ef → N_ab composes to the identity, yet h sends columns a and b to ⌜⊥⌝ for Z = N_cd with e, f fresh; offered to the user, not added). The braces figure of Lemma 22 keeps its abstract labels (the example has only keep/swap).

Checks: workflow wf_c6a13498-81f.
- verify:lemmas: the new (b), (a)(i)–(v), (c), (d) and Claim 12 are correct.
- verify:two-lines and check:fresh: the example is correct; precision fixes applied (blocks rename only generic points, (a, a) ↦ (c, a); s m m s instead of s m s, which equals m).
- design:salvage-q: q on full lines ties with the fold k of the first design, and wins on keeping the user's formula and a non-degenerate §7; brute force at N = 9 (2016 morphisms from X_01, all of the stated shape).
- check:salvage-q: no trap or leak, measures and classifications correct; independent BFS (570, 924, 1400 morphisms at N = 6, 7, 8; max support 5, as after a q the image is one line). Its issues were in the designer's write-up only (an incomplete list of named m's; "any line-shifting map" should be "m"); the notes say "every order of names", which is right.
- verify:model-theory: the reply's claims on types (see the conversation).
- judge: q on full lines (decided by §7: with k, Γ is closed under composition and the restriction step does no work). Fixes applied: the §5 block word, the §7 non-closure witness. Not applied (optional): the Claim 12 round trip, "(lines drawn as rows)", the exact count 2|{a, b} ∪ supp Z| + 1, the r = 1 remark.

Layout: notes re-anchored on pp. 7–9 (trap examples at the trap's first item; "look for traps in ⟨Σ⟩" at Lemma 6; typical use at the start of the Transfer Lemma's proof), p. 18 (the cycle and "trapless and leakless is needed" moved from p. 17), and p. 26 (the reduction tree at the proof of Theorem 28). 26 pages, no overfull boxes, no note runs off a page (ink ≤ 692 pt), every page has a note. linebreak.py: pixel-identical. The date line is "9 December 2026, 14:49".

Backups, in /private/tmp/claude-501/s/570068356735/scratchpad/r14/: pre-rot.tex (before the round), start.tex (rotation installed), pts1-4.tex (items 1–4), pre-layout.tex, pre-q.tex (the fold k version).

## Independent check of the fifth round (workflow wf_7294f7c1-39c)

Four checkers (renaming and all its uses; Claim 35, re-derived step by step; the A∖{a} examples; global references), each followed by a refuter. Results are in /private/tmp/claude-501/s/270017679149/scratchpad/v5review-round5.json.

No mathematical errors. The new Claim 35 proof and the new renaming definition were both confirmed, including every use of renaming in §§4–5. Confirmed minor issues, all fixed:
- **Spaces swallowed after margin notes:** "supported by S,we have", "supported by S,and", "(zg):zg is". These came from re-anchoring notes after a comma or colon.
- **Spurious paragraph breaks:** a scan found four more, made the same way, after "is empty.", "the original functions.", "cannot see:" (before the (‡) display) and "is orbit-finite.". All are fixed. The move helper (scratchpad mv.py) no longer creates them.
- **W in §7** (Claim 27) became Y′.
- **Claim 35 figure:** the label f_1 ⋯ f_n was wider than its arrow; it is now g_n.

Layout after the fixes: 28 pages, no overflow; pp. 5 and 17 have no note.

## Independent check of the third round (workflow wf_773e5fb6-2e5)

Four checkers (§4 mathematics; the tags; the user's requests and cross-references; the edits outside §4), each followed by a refuter. Results are in /private/tmp/claude-501/s/270017679149/scratchpad/v5review-round3.json. No mathematical errors in the new §4. Confirmed and fixed:
- the lead-in to Claim 21 said "act on generic points by renaming", which now names (†); it now says "act by renaming on the generic points whose atoms they cannot see", i.e. (‡);
- the shorthand ⌜x⌝ was announced after two figures used it; it is now announced at the definition of X/Z;
- with tags, Y_i mentions X_i, a codomain; the proof now notes ⌜⊥⌝^{X_i}_{X_n} = ⌜⊥⌝^{X_0}_{X_n} h_i, so supp(h_i) still supports Y_i;
- the note "The hypothesis on ⟨Δ⟩ is needed" now inside Lemma 13's proof: it is headed "Trapless and leakless is needed", and says why every morphism of ⟨f, g⟩ satisfies (‡) (without citing the later Lemma 14);
- the base-case note claimed every composite of n generators is {a_1, a_2} → {a_{n+1}, a_{n+2}}; objects are unordered, so this holds only for the chain drawn; it now names that chain.

Confirmed but left as the user asked: the proof of orbit-(a) no longer proves the display, nor picks a π mapping supp_S(x) outside T. The deleted text is in the check's results file, ready to restore.

## Independent check of v5 (workflow wf_4aa24db4-fac)

Five checkers looked at the preliminaries, the rename, the Transfer Lemma, the margin notes and the cross-references, and a refuter tried to knock down every finding above nit level. They found no mathematical errors. The two confirmed findings, and the nits worth taking, are fixed:
- §8 said "it suffices to show that a trapless *category* is also leakless". That is false for an arbitrary category: Lemma 31 needs the conjugates f^π, which only an equivariant Σ supplies. The refuter gave a two-element category {id, f} that is trapless but not leakless. The sentence now says "a trapless ⟨Σ⟩". (Eighth round: that sentence is gone; the proof of Theorem 30 now says "As ⟨Σ⟩ is equivariant, a leak f ∈ ⟨Σ⟩ would give a trap f f^{π_2} ⋯ f^{π_n} ∈ ⟨Σ⟩".)
- §3 said "The rest of the note is devoted to proving the converse", but Theorem 6 is now finished at the end of §7. It now says "We now prove the converse:".
- Nits:
  - the margin example "The hypothesis on ⟨Δ⟩ is needed" (formerly "⟨Δ⟩ must be sealed") now says the atoms b, b′, d are distinct; if d = b, then fg = id;
  - the item 1 sentence names Orbit_S(x);
  - the leftover X_i after Def 3 is now written with the new names;
  - "as these move a point" in Claim 15 now says "as traps and leaks move a point";
  - the proof of orbit-(a) no longer introduces a permutation ρ.
- Layout: the Transfer Lemma's "Typical use" note is back beside the lemma, on p. 7. The reflow moved several notes; see the table below.

## Independent check of the second round (workflow wf_6d312e3c-679)

Four checkers covered the orbit lemma, §4.1, the trap and leak edits, and the whole file; a refuter then tried to knock down each finding. Results are in /private/tmp/claude-501/s/270017679149/scratchpad/v5review-round2.json. No mathematical errors were found, and the new equivalence in the proof of orbit-(a) was checked in both directions. Changes made after the check:
- **Confirmed and fixed:** when the Transfer-square note was re-anchored before Claim 26, it ended up using f′ a page before f′ is defined. It now sits inside the proof, at the sentence that defines f′, on p. 25. That page had been bare.
- **Taken although refuted:**
  - three checkers counted two "and"s in the p. 3 sentence, so it was rephrased again;
  - ρ became σ′, and the proof said why the generic points form a whole (S ∪ T)-orbit. That proof has since been replaced by the "maps into T" version above, which has neither issue.
- **Refuted and left as is:** "c next to C = {d}" in the Claim 35 note; "the composite sketched in the running example" now that n = 4 (the running example states the composite for every n).

## Naming guideline (stated at the start of §1)

| Letters | Used for |
|---------|----------|
| a, b, c | atoms |
| a⃗, b⃗, c⃗ | tuples of atoms (s⃗ went with the lists of Appendix A in the tenth round; t⃗, never used, became c⃗ at the user's request on 2026-12-10; only a⃗ and b⃗ occur) |
| A, B, C | finite sets of atoms (S, T, C until 2026-12-10, when S and T became A and B at the user's request) |
| X, Y, Z | orbit-finite sets (objects, their subsets, single orbits) |
| x, y, z | elements of these sets |
| f, g, h | functions and morphisms |
| Σ, Δ, Γ | sets of morphisms |
| π, σ, τ | permutations of 𝔸 |

Decorated letters (X', X_i, f*, f/Z, A′, ...) follow the same pattern. The user ruled out u, v, w and W, which look like vectors. Letters for numbers (i, j, k, m, n, p, q, r, d, e, t; K, L, M', N, N', N_Δ) and θ (types in the proof of Lemma 31) are not covered by the guideline.

Support statements are written larger set first: A ⊇ supp(x), and supp(x) ∪ supp(f) ⊇ supp(xf). Inclusions between sets of points keep the ⊆ order. Permutations always act as exponents: x^π, B^π.

Renames made to follow the guideline (numbers as in v4; see ../v4/README.md for the mapping):
- running example: Q → X; the constant maps c_a → g_a; k_a → h_a; the Trap example g_a → f'_a;
- §1: F, G → f, g; the orbits O, P in the generic-points-of-a-set lemma → Y, Z (later replaced by X_i and a representative x); the set D in the Transport Lemma → Y;
- Transfer Lemma: D → Y, in the lemma and in all its uses, and Y → Y′ in v5 (a subset of X′); the note's tag c → v;
- renaming example: atoms d, e → a', b', c;
- Lemma 11 and the former orbit-counting proof of Claim 19: the orbit O → W;
- the canonical-action proposition, Step 2 (now the proof of Lemma 31): B, B_j → T, T_j; the atom e → a; the lists ℓ_j → s⃗_j; the types τ_j → θ_j, with 𝒯(τ) → θ^+; ρ, ξ → σ, τ;
- Claim 15: m_i → h_i; the exit sets E_i → Z_i;
- Claim 16: α → v; C → T; ζ → σ; λ → g; π(·) → (·)^π.

v5, second round: U → C throughout (the set of transient atoms in §8), and its atom u → d.

Second round (no u, v, w or W):
- Transport and Transfer lemmas: the injection u ↦ underline(u) → y ↦ underline(y); the tag in the Transfer note → z;
- the canonical-action proposition, Step 2 (now the proof of Lemma 31): u_j → x_j, v → y, w → z;
- §4.3 (the quotient): the tag object W → Z, so X/W → X/Z and f/W → f/Z; the exit sets Z_i → Y_i;
  - Claim 16: the witness point is now x itself;
  - at each use of the Transfer Lemma in Claim 16, Lemma 25(b) and Claim 27, the subset is described rather than named Y;
- Lemma 11: orbit → X' (now X_i, as in the generic-points-of-a-set lemma); former proof of Claim 19: orbit → Y'; Claim 22: object W → Z;
- §7: the codomain W in the Γ' paragraph → Z'; in Claim 27, W_i → Y_i and the points w → y.

## Margin sketches

The user's rules:
- A page with no sidenote may be packing too much into one block, so consider splitting it up or adding notes, preferably with figures. This is a rule of thumb, not a strict requirement: a page without a note is fine when nothing natural fits there.
- A note must not run off the bottom of the page. Anchor it where its stack fits, and move an example to the next page rather than let it overflow.
- Notes should explain more and pile up fewer examples.
- A caption below a figure should not describe the obvious. So the explanation goes in the note's text above the figure, the figure carries labels, and a caption stays only where it is a legend: the timeline colours, the shaded parts, the values under the decomposition, the thick orbits, "the blue arrows compose to g".

Where the notes are (as of the fourteenth round):

| Page | Note |
|------|------|
| 1 | RUNNING example: del_{a_1} ⋯ del_{a_n}; by contrast const_a const_b |
| 2 | the three orbits of x = (a, b) ∈ A^(2) (a list); monster set |
| 3 | dimension and generic points of A ⊔ A^(2); finite X |
| 4 | supp(Orbit_A(x)) = A whenever Orbit_A(x) ≠ {x}; generic points of an orbit (x = (a, b), A = {a}, B = {b}); τ's two cases; same dimension needed: #_B{x} ⊄ #_B Orbit_A(x) |
| 5 | X = {a, b} × (A ∖ {a, b, c}): dim 1 |
| 6 | generic fixing depends only on the set Orbit_A(x): a sanity check |
| 7 | generic fixing: del_a and h_a, so Fixing Lemma (c) needs the same dimension both ways; the zigzag for (d): Orbit_A(x) red, Orbit_A(xg) blue, read from either start, and below it the zigzag rolled up into a ring on a cylinder ("Rolled up:"; raised 2 lines) |
| 8 | traps: del_a, transpositions (at the trap's first item); del_a is a leak; "look for traps in ⟨Σ⟩": del′_a (at Lemma 6); Lemma 6, proof idea for n = 3 |
| 9 | the Transfer Lemma cube, the condition's path in red (at "That is"); typical use: its back face, a square (at the start of the proof) |
| 10 | RUNNING example: two lines (s_ab, m_abc top; const_ab low), then "The proof in reverse": §7 → §6 → §5 → §4 (at "Call", raised 2 lines); base case: g_{abc} |
| 11 | strong sets; renaming from A∖{a} to A∖{b} |
| 12 | Δ = the two-lines blocks N_ab → N_cd (sketch N_ab → N_bc); X → X/Z schematic |
| 13 | f/Z for the block N_ab → N_bc, Z = N_bc; μ(Δ′) = (0, 9) |
| 14 | Claim 11: how f_1 ⋯ f_n maps X_0: bread slices Y_i, a time axis, a legend (at "Moreover"); exits in the two-lines example |
| 15 | Claim 12: the Transfer Lemma cube for X_0 and X_0/Z; π and B as a Venn diagram (at "Let B") |
| 16 | Claim 12: two cylinders glued along X_0, f around the upper, f^π around the lower; g a figure eight (raised 1 line); the zigzag "as in Fixing Lemma (d)" (at the first bullet); Venn diagram for zg ≠ z (the p. 15 one with y added) |
| 17 | (†) examples: del_a, t_ab |
| 18 | the cycle X → X^π → ⋯ → X (at "which is in ⟨Δ⟩"); trapless and leakless is needed: t_ab t_bc t_ca (at "Now take any") |
| 19 | top and low in the two-lines example: s_ab, m_abc top, const_ab low |
| 20 | (−)^* in the two-lines example: N_ab^* = {line 1, line 2} (at "which has at most d·r!"); keep or swap (at "For a morphism") |
| 21 | A^(2) → binom(A, 2) |
| 22 | Lemma 22: f_0* g* = f_0* ⇒ g* = id; *-prefixes and blocks (braces) |
| 23 | named versions N_ab, N_ba of X_ab |
| 24 | §7 example: Σ_top = {s, m}, Σ_low = {const_ab}, Γ = the constants with value (c, d) (at "Finally, let") |
| 25 | generators of Γ′; in the example, maps between tagged points: μ(Γ′) = (0, 1), the base case |
| 26 | Claim 26: the back face of the Transfer Lemma cube; how Theorems 16, 23, 25, 28 reduce to each other (at "We saw above" in the proof of Theorem 28) |

A note placed in vertical mode, directly after `\begin{definition}` or `\begin{lemma}`, adds space to the body and shifts every later page. Anchor such notes after the first word instead ("Let ", "An ", "If "). Where a note must start above its anchor, `\marginnote[-k\baselineskip]{...}` raises it (tufte's optional offset); used on pp. 7, 10, 11, 12, 16, 17 and 22 (as of the fourteenth round). A note that contains a list (mitems) must not sit directly after the start of a theorem environment: it then pulls the theorem head into the margin (round 8, p. 4). A tall note anchored near the bottom of a page runs off it; `\needspace{h}` before the anchor's paragraph, with `h` the height of the note, moves the anchor to the next page whenever fewer than `h` remain (round 23; any edit upstream can shift every page break, so this is preferred to a fixed `\newpage`).

Anchors are fragile: a note between paragraphs, or near a page break, can land on the neighbouring page. After every build, check each page's margin, for example with `pdftotext -f N -l N -x 410 -y 30 -W 200 -H 740` (a bare page shows only the running head). A figure-only note, like the X/Z schematic on p. 12, shows only its labels. The text check misses a figure that runs off the page; so also check the rendered ink (round 8: `pdftoppm -r 72 -gray`, then the lowest dark pixel in the margin column must lie above about 692pt; script scratchpad/r8/inkcheck.py). It found that the round-7 sketch on p. 9 ran 33pt below the bottom.

Maps are drawn as rows, one copy of the set per row, read from top to bottom. Red arrows show the map, filled points are in the image so far, and hollow points are not (in the strong-set, renaming and naming sketches, hollow points are holes in the set; since round 8 the notes no longer say so). A^(2) is drawn as A × A without the dotted diagonal.

\setlength{\marginparpush}{1.6\baselineskip} in the preamble stops stacked notes from overlapping. tufte's \marginnote shifts each note up by one line, so LaTeX underestimates its height. The preamble also loads the TikZ library decorations.pathreplacing, for the braces on p. 21, and positioning, which the sketches' node offsets were drawn with.
