# Working notes for the MT26 rewrite (for future Claude sessions)

State, conventions and open items only. No history: git log has it, and `../v5/README.md` keeps the round-by-round record of v5 (rounds 1–23).

## Where things are

- **Branch `jingjie/mt26-rewrite`** (the user's; the local checkout): `original/` (the source, never edited), `claude/v5/MT26.tex` and `MT26.pdf` (the notes), `claude/README.md` (a short pointer to this branch), `claude/memory/PLAN.md` (the user's own list), and the step-by-step calculator HTML. Nothing else of Claude's goes there.
- **Branch `claude/mt26-rewrite`** (this one): everything Claude wrote. `experiment/` (start at its README.md), `memory/` (this file and `tools/`), `v5/README.md`. To work on it from the user's checkout, use `git worktree add <scratch path> claude/mt26-rewrite`, or `git show claude/mt26-rewrite:<path>`.
- **Branch `main`**: MT26.tex, MT26.pdf and .gitignore at the root, copied from claude/v5/, and the calculator as index.html. Since 2026-12-29 also claude-rewrite.tex/pdf (= Exiles.tex/pdf from experiment/from-scratch/). The zoo (experiment/good-languages/) stays off main, at the user's word. Never check it out locally, as that would delete claude/ and original/. Add plain commits on top with git mktree / commit-tree.
- **Older material** (v1–v4, the v2 review, proof-check.md, restructuring.md, quotient-alternatives/, …): `git show 7a1ed03:claude/<path>`.
- Remote origin is public (github.com/Pyxidatol-C/Nominal-Semigroupoids). Commit or push only when the user asks.

## The notes (claude/v5/MT26.tex)

- The theorem: ⟨Σ⟩ is orbit-finite iff it has no trap or leak (equality atoms). The induction on μ(Σ) proves that trapless and leakless implies orbit-finite. §4 covers morphisms acting canonically on one orbit of strong objects: the quotient X/Z in §4.1, the semi-canonical case and Lemma 14 in §4.2. §5 covers top generators on strong objects (†, Factorisation), §6 top generators (Nominalising), §7 all generators (Σ_top, Σ_low, Γ, Γ′).
- It is a clean rewrite: no change tracking against the original. Refer to results by compiled-PDF numbering, which shifts when the user edits.
- The user edits the file directly, often with uncommitted changes. Read the working copy, not HEAD.

**Terminology and notation (the user's choices).**
- traps and leaks; trapless, leakless; "the Morley's" μ(X) = (dim X, deg X).
- A, B, C are finite sets of atoms; Orbit_A(x); #_B X; rebasing x^{X→Y}; tags ⌜x⌝^X_Z; the functor (−)^†.
- supp(f) is the support of the graph. It contains supp(X) but not supp(Y); add supp(Y) explicitly where needed. Codomain and object supports never matter for boundedness, since there are orbit-finitely many objects.
- Empty objects are allowed: μ(∅) = (−∞, 0).
- \leqslant / \geqslant; ":" rather than \colon; i.e.~ and e.g.~; "x π" in Lemma 9(c) is intentional; A^(k) is left undefined on purpose.
- Examples and sketches go in unnumbered margin notes, never footnotes. There is one flagship example per section ("RUNNING example." for one that returns).
- Source: one sentence per line, prose lines ≤ about 110 characters (`tools/linebreak.py`, whitespace-only; check with `tools/pdfsame.sh`).
- The date line is \currenttime on \today.

**Building.**
- `pdflatex -interaction=nonstopmode -halt-on-error -output-directory=aux MT26.tex`, two or three times.
- After edits, copy aux/MT26.pdf to v5/MT26.pdf.
- LaTeX Workshop rebuilds into v5/aux/ on every save, so build in the scratchpad.
- v5/aux/backups/ (ignored) holds the round snapshots r12–r23.

**Layout.**
- Page breaks are fragile: one shorter line can move every later break.
- Check with `tools/layoutcheck.py` (margin text and ink below the text block) and `tools/overlapcheck.py`.
- Fix forward, from the front, with \needspace{…} or \marginnote[-k\baselineskip].
- A bare page is a hint that a block is overpacked, not a rule.

**Working rules.**
- Fix only errors. List every optional change (an added reason, normalised notation, a shortened proof, a narrowed statement, deleted comments) and leave the text alone. Restore reverts from the saved copy.
- If VS Code reports a save conflict, never let "Overwrite" write a stale buffer. Missing edits are in VS Code's hot-exit backup or local history.

## Open items (the user's call)

- `PLAN.md` (the user's): a README comparing with Bojańczyk's of-generated-monoids repository (their view: only §4, really Claim 11 and to a lesser extent Claim 12, is new); a v6 with tracked changes against the last commit not co-authored by Claude; on main, rename the files to something like "Monoids-2627". Not started.
- Four optional changes to §4.1, none applied. Source: `git show 7a1ed03:claude/quotient-alternatives/3-streamline.md` and report 1 §2. Verdict of that study: keep X/Z.
  1. The hard case of Claim 11 by e = f^π f, a trap on X_0 witnessed by the generic copy x^π. FL (d) then becomes unused.
  2. Claim 12's body as one three-case formula.
  3. A margin remark that the hard case needs r ≥ 2, illustrated by example H.
  4. The dichotomy as a lemma right after Δ′.
- Also flagged and pending:
  - the A10 alternative (the swapped tag/ren style definitions);
  - a direct proof of Claim 10;
  - the wording of Lemma 21 (Brown's theorem, proved as Simon's is for groups; see `experiment/lemma21-simon-brown.md`).
- Open questions Q1–Q4 from the last margin note: status in `experiment/README.md`. Q1, Q2 and Q3 have answers (unchecked by the user); Q4 has none.
- §4 for monoids first: `experiment/section4-monoids/`. MT26-s4.tex is the user's to edit; MT26-s4-simplified.tex is a separate shorter version, and MT26-s4-images.tex a variant of it with §4-5 based on images. Both have exiles (Def 5: exile, returns, returning) instead of traps and leaks; MT26-s4-simplified-traps.pdf is the simplified version before that. MT26-s4-F.tex (2026-12-29) is the newest: an exile is now one that never comes back, "weakly reversible" is the property that every X → Y has some Y → X, and the narrative goes from one object without dimension drops to categories and back to the quotient, with the preliminaries in an appendix. Open suggestions for it, with LaTeX: MT26-s4-F-offers.md. Whether any of them replaces v5 is open; carry nothing over until they say so.
- A write-up from scratch (2026-12-29): `experiment/from-scratch/Exiles.tex`, 14 pages, a new and shorter proof with exiles. The user likes it; their first round of suggestions is applied.
- Which languages are recognised by orbit-finite monoids (2026-12-29): `experiment/good-languages/Zoo.tex`, examples with automata and pictures. Checked by Claude only.
- The proof as an algorithm: `experiment/algorithm-from-the-proof.{md,tex}`. The user values a slow algorithm that is loyal to the proof over efficiency. Their plan is to re-narrate the paper's examples as runs of it.
