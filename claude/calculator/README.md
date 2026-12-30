# The step-by-step calculator

`index.html` is the built page. Open it in a browser. You type or pick a definition of Σ, and the panel `Naive saturation` saturates ⟨Σ⟩ level by level, testing whether each new endomorphism exiles a point (Definition 4 of [Exiles.tex](../experiment/from-scratch/), decided by its Claim 7). It ends at an exile (orbit-infinite, Lemma 6) or when a level adds nothing (orbit-finite, Theorem 5). It has four tabs. *Zoo.tex* shows the 18 languages of [this note](../experiment/good-languages/), each beside its bad twin, with words that are in the language and words that are not, a slider for k, the automata, and sketches that follow a word. *Exiles.tex* has the examples of that note, *Random* draws one, and *Make your own* is for definitions of your own and keeps the examples that you have edited. After an answer, a word of generators typed under the levels is composed and matched with its orbit's record. The page no longer shows the proof's run (spec/round3.md). The main branch has a copy of the page as `index.html`, since 2026-12-30 this version (round 6).

- **Build:** `node build.mjs` assembles `dist/step-by-step.html` from `src/`. Copy it over `index.html`. `node build.mjs --fixtures --out FILE` makes the fixture build: the page without the engine modules, which computes nothing and is used by ui-smoke.
- **Tests** (one at a time):
  - `NODE_OPTIONS=--max-old-space-size=2048 node --test --test-concurrency=1 test/*.test.mjs` runs the unit tests: the engine (the proof's modules stay in the repo, tested), the naive worker, the parser and the zoo (`PART=0`, `1`, `2` splits zoo-answers). The heap limit goes in `NODE_OPTIONS`, because a flag on the command line does not reach the per-file processes.
  - `node test/ui-smoke.mjs --out ABSOLUTE_DIR` checks the fixture build in headless Chrome.
  - `NODE_OPTIONS=--max-old-space-size=512 node test/ui-engine.mjs` checks the engine build in headless Chrome, in about two minutes; `--only zoo,every` picks parts.
  - `node test/ui-screens.mjs --widths 400,1280 --themes none-light,none-dark` takes the screenshot matrix.
  - test/REPORT.md lists the options and the latest results.
- **Specs** are in `spec/`:
  - `design-final.md` is the engine;
  - `design-minimal.md` is the page;
  - `round2.md` adds the conditions, the syntax help, the shifter, the arrow controls and the naive saturation;
  - `round3.md` keeps only the naive saturation on the page;
  - `round4.md` is the new syntax (`generator g_{a} : X_{a} -> X_{a} =`), the typing aids, the warnings on the line numbers and the calculator under the levels;
  - `round5.md` replaces traps and leaks by exiles, and the examples by those of Exiles.tex and Zoo.tex;
  - `round6.md` lays the page out again: the tabs, the zoo with each language beside its twin and the slider for k, and the random settings beside the button.
