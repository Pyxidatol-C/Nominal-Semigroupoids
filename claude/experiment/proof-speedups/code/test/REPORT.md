# Test report: integration (design-final.md §9 "Joint", milestone U-4)

Date 2026-12-17. Machine: Apple silicon, Node 24.9.0, headless Chrome 158 (driven by test/cdp.mjs).
All commands are run from `calc/`.

## The build

| command | result |
| --- | --- |
| `node build.mjs` | engine build `dist/step-by-step.html`, 331,677 bytes; the worker list in ui.js matches the build list; lint ok |
| `node build.mjs --fixtures --out F` | fixture build (241.5 KiB): the UI replays recorded engine streams; nothing is computed |
| `node test/fixtures/record-fixtures.mjs` | records `test/fixtures/{del,se,tab,binom}.json` from the real engine: 18, 31, 18 and 19 steps |

Page rules, checked on the engine build:
- one HTML file whose only external resource is the Google Fonts stylesheet (with its preconnect);
- `<title>` is followed directly by `<meta name="claude:search">`;
- the worker is `new Worker(URL.createObjectURL(new Blob([...])))`;
- no `alert(`, `confirm(` or `prompt(`, and no download;
- state goes through `window.claude.hot` (see the hot checks below).

## Unit and example tests

`node --test test/*.test.mjs`: **49 tests, 49 pass, 0 fail** (11 s).
The files are unit-core, unit-nominal, unit-concrete, unit-random, verify-serial and examples.

## The page on the engine build (headless Chrome)

`node test/ui-engine.mjs --only boot,next,light,kinds,copy,random,hot`: **37 passed, 0 failed** (output in test/out/ui-engine).

- **Boot.** The default example se is loaded with exactly one step ("step 1 of 1 so far · Input"). 2 s later still "1 step computed".
- **Next.** One step per click through se, up to "finished: 31 steps".
- **Run to the end on the 12 light examples.** Each verdict is as in design §5:
  - del, delconst, lift1: leak;
  - swap, tab, lift2: trap;
  - const: closed, 2 orbits;
  - h: closed, 3;
  - gabc: closed, 5;
  - se: closed, 4;
  - binom: closed, 3;
  - nonstrong: closed, 1.

  Each shows both checks: Re-check ✓, and Concrete check ✓ on traps and leaks. On a closed verdict the concrete check says that it runs for traps and leaks. The detail panel of every step renders without error.
- **Kinds.** 27 of the 28 step kinds of §4.3 were seen and rendered. Claim 25 and "same input as an earlier round" come from random monoid seed 43. The `error` kind is never reached (an internal check that never fails).
- **Copy.** The 3 Copy buttons of the tab Lemma 14 view did not throw ("select and copy", "Copied", "Copied").
- **Random.** Draw and load of monoid seed 43 runs to a trap, re-checked. All 46 step details render.
- **Hot.** A stubbed `window.claude.hot` snapshot taken at step 3 of se comes back at step 3 with the same DSL, fields, example and selection, and nothing more runs ("3 steps computed"). A finished del comes back finished, with its verdict and checks. No console errors.

`node test/ui-engine.mjs --only sec4,batch --sec4-full --out test/out/ui-engine-sec4`: **13 passed, 0 failed**.

- **Batch.** 10 draws at 8 s each gave 10 rows: 1 closed, 5 trap, 0 leak, 4 open, 0 error; check failures 0; 33 s. Clicking a row loads that draw with its first step only.
- **sec4, Run to the end, sampled for 70 s.**
  - The status changed at least every 407 ms (largest gap over 345 samples).
  - Compositions grew from 6,930 to 2,796,807 and tracker nodes from 1 to 21.
  - Stop was visible throughout, and the live block names the node path and the procedure.
- **Stop.** Answered in 161 ms ("stopped during step 60"). No step arrived during the 2.5 s after it.
- **Run to the end again.** Resumed to "finished: 91 steps": closed, 34 orbits, Re-check ✓. Engine time in the browser was 169 s. Node takes 217–248 s (test/heavy-timings.txt).

**qabc in the page** (`node scratch/integ/qabc.mjs`, log scratch/integ/qabc.log). The run ends **open** after 170 s at the limit "more than 250000 orbit records in one store (Γ')", with 28 nodes, 13 IH calls and no console errors. The library entry now says so (decision D2).

## The page on the fixture build

`node test/ui-smoke.mjs --out <abs dir>`: **60 passed, 0 failed**. It checks:
- boot, Next, ←/→, Run to the end with live progress, Stop and resume, and the per-step budget pause with Continue;
- a DSL error, the batch table, Copy and the collapse toggle;
- no sideways scroll at 400/700/1280 px in four theme settings;
- the hot round trip and no console errors.

The fixtures are now recorded engine streams, replayed at 400 ms a step. The pause test lowers the budget to 1 s after the first step.

## Screenshot matrix

`node test/ui-screens.mjs --contact --out test/out/screens`: **90 screenshots, 0 failures**, and the hot round trip passes at each width. The matrix is:
- 5 states: start, midrun (sec4 running, then Stop), tab-verdict, se-verdict, gc-detail (se, the first "⟨Δ⟩ within N" step);
- 3 widths: 400, 700, 1280;
- 6 theme settings: data-theme none/light/dark, each under prefers-color-scheme light and dark.

Each shot is checked for no sideways scroll, no exception or console error, the theme's background, the expected status and the tracker labels. I read all 15 contact sheets (contact-{state}-{width}.png). The first pass showed five faults, all fixed, and the final pass shows none:
- a wrong μ "(−∞, 0)" on running nodes;
- the raw `_bc` in the example title;
- the GC saturation table too wide at 400 px;
- the selected dot's ring over its label;
- the DSL docs box clipped at 1280 px.

## Crosscheck subset and finite pools

`node test/crosscheck.mjs run --kind monoid --from 1 --to 40 --examples --out test/out/integ/cc-monoid.jsonl` and `node test/crosscheck.mjs run --kind category --from 1 --to 40 --out test/out/integ/cc-category.jsonl`, merged with `node test/crosscheck.mjs merge … > test/out/integ/crosscheck.md`:
- **92 inputs: 86 agree, 6 engine open (20 s budget or a limit), 0 FAIL.**
- Engine against slow: closed/closed 33; trap/trap 26; trap/leak 17 (different witnesses, each confirmed by concrete.js); leak/leak 10.

`node test/pool.mjs --draws 60 --out test/out/integ/pool.md`:
- **66 closed inputs, 66 agree, 0 mismatch.** These are the 6 light closed library examples and 60 random draws.
- The 6 traps and leaks of the library: 5 grow from pool to pool. lift2 has one pool only, because the next one exceeds 200,000 maps.

## Changes made by the integrator

- **src/ui.js**
  - Hot restore replays the snapshot's n steps one Next at a time and never runs to the end.
  - The subscript pattern includes ∅.
  - Morphism names in summaries and certificates go through fmt.
  - Morphism lists show `rows || rules`.
  - Claim 11's view shows the tag of dom h, x, ⌜x⌝h, supp_A(x), f^π, z and z g.
  - Lemma 14's view shows xφ against x^{X→Y} and the line on Definition 5's two clauses.
  - The example title and the expected verdict go through fmt.
  - μ shows nothing until it is computed (it had shown "(−∞, 0)" on running nodes).
  - The saturation table has 4 columns; its "largest |supp|" column is compared with N.
  - On an open or error verdict, the panel says "No checks: there is no answer to check." instead of "Checks: not run yet".
- **src/style.css**: slot and dot spacing; below 480 px, th wraps and cells are tighter.
- **src/page.html**: the fixture banner text; the DSL docs box is wide.
- **src/examples.js**: sec4 and qabc carry the time measured in the page.
- **src/verify.js**: "∅" for an empty A, and "1 letter" in the singular.
- **src/engine.js**: `showAtoms([])` returns ∅.
- **build.mjs**: the texts about the fixtures.
- **test/fixtures/**
  - record-fixtures.mjs is new. The four JSON files are regenerated from it.
  - fixture-worker.js posts the recorded `loaded`.
  - make-fixtures.mjs is marked superseded and writes to handwritten/, which the build does not read.
- **test/cdp.mjs**: clip screenshots; the favicon 404 is ignored.
- **test/ui-smoke.mjs**: the timing of the pause test.
- **test/ui-screens.mjs**: the integrator's states, six theme settings, and `--contact`.
- **test/ui-engine.mjs**: new.

## Not covered

- The `error` step kind is never reached in the page.
- Claim 11's branch "φ_1 canonical, g not" is never reached by any example or draw.
- The vm-based `ui-smoke.test.mjs` of design §6.9 is not written. The Chrome tests above cover the same paths.
- The full crosscheck (seeds 1–150) was not re-run here. Only seeds 1–40 were, as above.
