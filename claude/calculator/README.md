# The step-by-step calculator

`index.html` is the built page. Open it in a browser. You type or pick a definition of Σ, and the panel `Naive saturation` saturates ⟨Σ⟩ level by level, testing each new endomorphism for a trap or a leak (Definition 5). It ends at a trap or leak (orbit-infinite, Lemma 6) or when a level adds nothing (orbit-finite). After an answer, a word of generators typed under the levels is composed and matched with its orbit's record. The page no longer shows the proof's run (spec/round3.md). When the user is happy with the page, it goes to the main branch as `index.html`.

- **Build:** `node build.mjs` assembles `dist/step-by-step.html` from `src/`. Copy it over `index.html`. `node build.mjs --fixtures --out FILE` makes the fixture build: the page without the engine modules, which computes nothing and is used by ui-smoke.
- **Tests** (one at a time):
  - `NODE_OPTIONS=--max-old-space-size=2048 node --test --test-concurrency=1 test/*.test.mjs` runs the unit tests: the engine (the proof's modules stay in the repo, tested), the naive worker and the parser. The heap limit goes in `NODE_OPTIONS`, because a flag on the command line does not reach the per-file processes.
  - `node test/ui-smoke.mjs --out ABSOLUTE_DIR` checks the fixture build in headless Chrome.
  - `NODE_OPTIONS=--max-old-space-size=512 node test/ui-engine.mjs` checks the engine build in headless Chrome, in about 45 s.
  - `node test/ui-screens.mjs --widths 400,1280 --themes none-light,none-dark` takes the screenshot matrix.
  - test/REPORT.md lists the options and the latest results.
- **Specs** are in `spec/`:
  - `design-final.md` is the engine;
  - `design-minimal.md` is the page;
  - `round2.md` adds the conditions, the syntax help, the shifter, the arrow controls and the naive saturation;
  - `round3.md` keeps only the naive saturation on the page.
  - `round4.md` is the new syntax (`generator g_{a} : X_{a} -> X_{a} =`), the typing aids, the warnings on the line numbers and the calculator under the levels.
