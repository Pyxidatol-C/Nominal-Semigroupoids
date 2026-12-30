# Test report: integration (design-final.md §9 "Joint", milestone U-4)

Date 2026-12-17. Machine: Apple silicon, Node 24.9.0, headless Chrome 158 (driven by test/cdp.mjs).
All commands are run from `calc/`.

## Round 2: arrow controls and the naive panels (spec/round2.md §4–§6; 2026-12-18)

Originals of the changed files: scratch/ui/src-before, test-before, build.mjs.before and REPORT.md.before.

| command | result |
| --- | --- |
| `node build.mjs` | engine build, 400,183 bytes; 11 worker blocks (naive.js after serial.js); lint ok |
| `node build.mjs --fixtures --out scratch/ui/fixture.html` | fixture build; the naive panels hidden |
| `NODE_OPTIONS=--max-old-space-size=2048 node --test --test-concurrency=1 test/*.test.mjs` | **70 tests, 70 pass** (129 s); log scratch/ui/unit.log |
| `node test/ui-smoke.mjs` (fixture build) | **102 passed, 0 failed** |
| `node --max-old-space-size=512 test/ui-engine.mjs` (no `--sec4-full`) | **116 passed, 0 failed** (about 6 min, sec4 live for 70 s then ■; output in test/out/ui-engine) |
| `node test/ui-screens.mjs --widths 400,1280 --themes none-light,none-dark --states start,shifter-loaded,midrun-both,se-verdict,tab-verdict,shifter-naive --out scratch/ui/screens` | **24 screenshots, 0 failures**, the hot round trip at both widths |

test/naive.test.mjs (new, 5 tests, about 60 s alone):
- Every library example against test/slow.mjs: the same kind, level and levels; the closed counts are examples.js's (shifter 551, qabc 100, sec4 34). The naive side takes 12–17 s on the shifter (slow.mjs 7 s) and 1.1 s on qabc.
- 30 random draws (seeds 1–15, monoid and category, the page's defaults; 4 s a side): 28 compared (16 trap, 11 closed, 1 leak), 2 undecided on both sides, their levels equal as far as both got.
- 23 traps and leaks: Definition 5 at the freshened x, re-check ✓ and concrete check ✓. The ticking `trapSearch` equals `Nom.isTrapSearch` on 2,000 searches.
- The limits (1 MB, 100 records, 300 ms) end the run open with their reasons.
- Progress on the shifter: the largest gap is 278 ms over 68 events. The worker protocol (stop, then silence; resume; done with 551; the certificate inline) passes through a stub `self`.

In the page (ui-engine):
- The shifter's Saturation » runs only the naive searches. Its line changes at least every 308 ms, and it reaches 551 orbits and none in 9.8 s; the proof stays at step 1.
- ■ stops the naive worker in 367 ms, and » goes on to 551. The run bar's » starts the proof and both panels, and ■ stops all three within 1.5 s.
- The 12 light examples give the proof's verdict in both panels, with no " !". For del, delconst and lift1 the panels say trap where the proof says leak; both hold (§7.7).
- sec4 by »: the panels say 34 orbits and none after 105 ms, while the proof's line changes at least every 309 ms.
- The first full run had 1 failure, in `open`: on minus8 the proof ends in 3 ms, and the part read the panel while its worker was still reading the definition (about 0.5 s). The part now waits for that; `--only open` gives 3 passed, and the full rerun above passes.

## Round 2, fixer: the reviewer's findings F1–F7 (2026-12-18)

Each finding was reproduced first (scratch/fixer/repro.mjs, on the build before the fixes). Originals of the changed files: scratch/fixer/src-before, test-before and round2.md. The spec's §2.2, §5.2 and §5.5 now match the page; its changelog lists the changes.

- **F1, a stale naive verdict at full strength (fixed).** The stale rule now dims a verdict chip too (0.45), as §5.2 says. The idle », which has its own disabled look, and a running … are not dimmed.
- **F2, a line of the help's example wider than its box (fixed).** At 400 px the 41-character lines did not fit either (328 px in 317), so the limit is 39 characters. The comments now go above the members, and the "more conditions" lines are indented by one space.
- **F3, the condition bullet was one 129-word paragraph (fixed).** The bullets nest:
  - orbit, object, member, gen and rule each have Needed and Optional sub-bullets;
  - the condition has one sub-bullet per form: =, ≠; ~ mod; and; or; not with parentheses; precedence; names.
  - No sub-bullet runs past 40 words. `( )`, `{ }` and `Q → Q` no longer break across lines.
- **F4, "Load the definition first (▸)" after a definition error (fixed).** After an error the idle chips now read `Fix the definition first`. While the proof's worker reads the definition they read `Reading the definition`. Once the box is edited, the old title comes back.
- **F5, the closed title when level 1 adds nothing (fixed).** It now reads `1 orbit, by the identities alone (level 1 adds nothing).`
- **F6, two status lines announced to screen readers four times a second (fixed).** `#satStat` and `#tlStat` are no longer `aria-live`. One visually hidden live region, `#nvLive`, announces only the changes of state:
  - `Running the naive searches`;
  - `Naive searches stopped at level N`;
  - the two chips' labels, e.g. `Saturation: 551 orbits. Traps and leaks: none.`
- **F7, "Also a leak" listed above the checks line (fixed).** It now comes after the checks, which ran on the first witness only.

Regression tests:
- test/unit-conditions.test.mjs, syntax-help test: nested bullets with Needed and Optional; and, or and not each with an example; sub-bullets of at most 40 words; example lines of at most 39 characters. It fails on the old page.
- test/ui-smoke.mjs: no sideways scroll inside the example at 400, 700 and 1280 px; the bullets nest.
- test/ui-engine.mjs:
  - light: the closed title's first line, with nonstrong's "by the identities alone"; on trap and leak examples the `Also a leak` line comes right after the checks (seen on del, swap, tab, delconst and lift1);
  - shifter: no `aria-live` on the status lines; `#nvLive` holds only `Running the naive searches` while the lines tick, then the verdicts;
  - stale: both verdict chips dimmed, then restored; an idle chip not dimmed;
  - error: `Fix the definition first`, then `Load the definition first (▸)` after an edit.

| command | result |
| --- | --- |
| `node build.mjs` | engine build, 402,486 bytes; 11 worker blocks; lint ok. index.html is a copy |
| `NODE_OPTIONS=--max-old-space-size=2048 node --test --test-concurrency=1 test/*.test.mjs` | **70 tests, 70 pass** (129 s; scratch/fixer/unit.log). unit-conditions was rerun after the last page edit: 6 of 6 |
| `node test/ui-smoke.mjs --out <abs path>` (fixture build) | **103 passed, 0 failed**. `--out` must be absolute: the page is opened as file:// |
| `node --max-old-space-size=512 test/ui-engine.mjs --sec4-full` (alone, at the end) | **122 passed, 0 failed** in 4 min 19 s. sec4 by » closes with 34 orbits in 171 s (91 steps, 13 IH calls); the naive panels read 34 orbits after 104 ms. The shifter's naive run takes 9.7 s, and its line changes at least every 308 ms |
| `node test/ui-screens.mjs --widths 400,1280 --themes none-light,none-dark --states start,syntax,se-verdict,tab-verdict,shifter-naive` | **20 screenshots, 0 failures** (scratch/fixer/screens). Stale shots at 400 and 1280 px, light and dark: scratch/fixer/crops |

No Chrome or node process was left running.

## Round 2, one naive panel (2026-12-18)

The user asked for the two naive panels in one. `#satPanel` is now titled `Naive saturation`, with one chip (`N orbits`, `trap`, `leak`, `open`), one status line (`level 6 · 511 orbits · 510 tested · 5.1 s`) and one details (`Levels`, or `Levels and certificate`). The `#tl…` ids and the h2 subtitle rule are gone; src/naive.js is unchanged. Originals of the changed files: scratch/merge/. The spec's changelog has the entry.

The tests check the same things on the one panel: the verdicts on the light examples (trap for del, swap, tab, delconst, lift1 and lift2), the shifter reaching 551 with 550 tested, the stop and resume timing, stale and dimming, the error titles, and no `aria-live` on the status line. `#nvLive` ends on the chip's aria-label, e.g. `Naive saturation: 551 orbits`.

| command | result |
| --- | --- |
| `node build.mjs` | engine build, 399,484 bytes; 11 worker blocks; lint ok. index.html is a copy |
| `NODE_OPTIONS=--max-old-space-size=2048 node --test --test-concurrency=1 test/*.test.mjs` | **70 tests, 70 pass** (130 s; scratch/merge/unit.log) |
| `node test/ui-smoke.mjs --out <abs path>` (fixture build) | **103 passed, 0 failed**; the panel hidden, and the only `.panel.naive` |
| `node --max-old-space-size=512 test/ui-engine.mjs` (no `--sec4-full`) | **120 passed, 0 failed**. The shifter: 551 orbits in 10.3 s, the line changing at least every 305 ms; ■ answered in 158 ms; sec4's 34 orbits after 104 ms |
| `node test/ui-screens.mjs --widths 400,1280 --themes none-light,none-dark --states start,se-verdict,tab-verdict,shifter-naive` | **16 screenshots, 0 failures** (scratch/merge/screens) |

No Chrome or node process was left running.

## Round 3, naive only (spec/round3.md; 2026-12-18)

The user asked for the page to keep only the naive panel. The proof's run is off the page: steps, tree, verdict chip, run bar, details, dock, per-step pause and batch. The panel `Naive saturation` is the page's result: » or Ctrl+Enter runs it, ■ pauses it and » resumes. For an unedited library example, the chip's title compares the answer with examples.js. src/naive.js and the engine modules are unchanged and still bundled. Originals of the changed files: scratch/naive-only/before/.

| command | result |
| --- | --- |
| `node build.mjs` | engine build, 306,095 bytes; 11 worker blocks; lint ok, including a new check that no step-UI id is in the page. index.html is a copy |
| `NODE_OPTIONS=--max-old-space-size=2048 node --test --test-concurrency=1 test/*.test.mjs` | **70 tests, 70 pass** (131 s) |
| `node test/ui-smoke.mjs --out <abs path>` (fixture build) | **50 passed, 0 failed**. The step UI is gone, no worker is made on open, and the panel is hidden |
| `NODE_OPTIONS=--max-old-space-size=512 node test/ui-engine.mjs` | **59 passed, 0 failed** in 45 s. Every example but the shifter answers as examples.js says, within 1 s (qabc 0.95 s, the rest about 0.16 s as polled). The shifter reaches 551 orbits with 550 tested in 10.4 s, the line changing at least every 309 ms. ■ answers in 158 ms (stopped at level 5), and » resumes to 551 |
| `node test/ui-screens.mjs --widths 400,1280 --themes none-light,none-dark --states start,se-verdict,tab-verdict,shifter-naive` | **16 screenshots, 0 failures**, with the hot round trip at both widths (scratch/naive-only/screens) |

- **Trap where the library says leak.** For del, delconst and lift1 the naive search reports `trap` (then `Also a leak …`), because it tests for a trap first. examples.js records `leak`, the proof's verdict. The comparison is on orbit-infinite, as round 2's comparison with the proof was, so these read `As expected for this example: orbit-infinite.`
- **A restore keeps typed text exactly.** A restore no longer adds a final newline to typed text. ui-smoke's "after Clear and typing" check caught this.
- **Times near 10 s** read `10 s`, not `10.0 s`.

No Chrome or node process was left running.

## Round 3b: the title, the chip, the levels and the grammar (spec/round3.md changelog; 2026-12-18)

The user asked for the page to be called "How many orbits?", for the chip to say "X orbits" with X a number or ∞, for the levels to be always expanded, and for a BNF-like syntax help with the optional parts marked. Originals of the changed files: scratch/round3b/before/. My screenshots of the grammar (400, 700 and 1280 px, light and dark) and of the panel: scratch/round3b/look/ (scratch/round3b/look.mjs).

- **Title.** `How many orbits?` in `<title>` and the heading; build.mjs's lint checks it.
- **Chip.** `N orbits` / `1 orbit` (green), `∞ orbits` (red) for a trap or a leak. The chip's title and the certificate still say which, and the aria-label too, e.g. `Naive saturation: ∞ orbits (trap)`.
- **Levels.** No details: the table shows under the status line once level 0 is in, and fills in on the 250 ms ticks. On the shifter the rows seen were 0 → 4 → 5 → 6 → 7 → 8, then 9 at the end. The certificate and its check line follow. Stale dims them.
- **Grammar.**
  - A legend line, then 7 productions in a `dl`. Literal text is upright mono, placeholders italic mono (Plex Mono italic is now loaded), and optional parts gray with a title and a hidden "(optional)".
  - Alternatives go one per line, under `member:`, `rule:` and `cond:`.
  - Remarks sit below their production in a box under 560 px (400 and 1280 px), behind a thin rule, and to its right from 560 px (700 px).
  - Gray contrast on the panel: 5.8 : 1 (light) and 6.6 : 1 (dark); against the literal text: 2.8 and 2.1.

| command | result |
| --- | --- |
| `node build.mjs` | engine build, 309,054 bytes; 11 worker blocks; lint ok. index.html is a copy |
| `NODE_OPTIONS=--max-old-space-size=2048 node --test --test-concurrency=1 test/*.test.mjs` | **72 tests, 72 pass** (133 s; scratch/round3b/unit.log). The syntax-help test is now three |
| `node test/ui-smoke.mjs --out <abs path>` (fixture build) | **56 passed, 0 failed** |
| `NODE_OPTIONS=--max-old-space-size=512 node test/ui-engine.mjs` | **62 passed, 0 failed**. The shifter reaches 551 orbits in 10.9 s, the line changing at least every 306 ms (log: scratch/round3b/ui-engine.log) |
| `node test/ui-screens.mjs --widths 400,1280 --themes none-light,none-dark --states start,syntax,se-verdict,tab-verdict,shifter-naive` | **20 screenshots, 0 failures**, with the hot round trip at both widths (scratch/round3b/screens) |

No Chrome or node process was left running.

## Round 4: the new syntax, the typing aids and the calculator (spec/round4.md; 2026-12-21)

The syntax is `generator g_{a} : X_{a} -> X_{a} =`, with conditions before `->` and uncovered points fixed. The box adds the typing aids and marks warnings and errors on the line numbers. After an answer, a calculator sits under the levels. Screens and scripts of my own checks: /private/tmp/claude-501/s/759148429776/scratchpad/calc/ (ui.mjs types the user's example with real key events).

| command | result |
| --- | --- |
| `node build.mjs` | engine build, 349,288 bytes; 11 worker blocks; lint ok. index.html is a copy |
| the 9 unit files, one at a time | **78 tests, 78 pass**: unit-core 6, unit-nominal 9, unit-concrete 4, unit-conditions 8, unit-random 2, regress-fixer 10, verify-serial 8, naive 6 (58 s; test 7 is the calculator's), examples 20 |
| `node test/ui-smoke.mjs --out <abs path>` (fixture build) | **57 passed, 0 failed** |
| `node test/ui-engine.mjs --out <abs path>` | **65 passed, 0 failed** (the calculator after every answer; `e s e` on se) |
| `node test/ui-screens.mjs --out <abs path>` (all widths, themes and states) | **108 screenshots, 0 failures**, with the hot round trip |

The converted library gives the same tables as the old parser on the 15 examples, the 7 test inputs, 239 random draws and the 55 fixture cases. `toOldSyntax` (test/slow.mjs) round-trips 215 texts.

No Chrome or node process was left running.

### Round 4, follow-up: `()`, `!=`, the gray completion, messages on hover (2026-12-21)

| command | result |
| --- | --- |
| `node --test test/unit-conditions.test.mjs` (the Syntax help changed; no engine module did) | **8 pass** |
| `node test/ui-smoke.mjs` | **57 passed, 0 failed** |
| `node test/ui-engine.mjs` | **70 passed, 0 failed**, with the new part `aids` (real key and pointer events) |
| `node test/ui-screens.mjs` (one run per width) | **108 screenshots, 0 failures** |

ui-screens keeps its Chrome profile beside `--out`: to run widths side by side, give each `--out` its own parent folder.

### Round 4, follow-up 2: Ctrl+/, the line after =, the orbits on Tab (2026-12-21)

Only the page changed. Each suite ran split into parts, each `--out` in its own parent folder: ui-engine **76 passed, 0 failed** (3 parts, by `--only`; each part counts its own console check), ui-smoke **57 passed**, unit-conditions **8 pass**, ui-screens **108 screenshots, 0 failures**.

### Round 4, follow-up 3: the titles in the page's own box (2026-12-21)

Only the page changed. ui-engine **79 passed, 0 failed** (3 parts), ui-smoke **57 passed**, unit-conditions **8 pass**, ui-screens **108 screenshots, 0 failures**. This build went to main.

## Fixer round: correctness findings C1–C5

Each finding was reproduced before it was fixed. Faithfulness to the text was set aside. The page shows only two new short strings: the open reason "more than 2000 MB of data (estimated)", and "first n of N" under a cut table. Originals of the changed files: scratch/fixer/src-orig, test-orig and fixtures-orig. Regression tests: test/regress-fixer.test.mjs (10 tests) on the inputs in test/inputs/.

- **C1, STRONG exhausts the heap with no progress (fixed).**
  - Reproduced: c4003 ran out of a 3 GB heap in about 9 s, with no event after the round 0 step.
  - Cause: STRONG looped over all of Σ~ for each record and each state. It memoised an empty list for each pair that does not compose, and never called tick.
  - Fix: STRONG now indexes Σ~ by source object orbit and visits only the generators that compose (`gensAfter`), with a tick per pair. Pairs that do not compose share one empty constant and are not stored.
- **C2, no memory guard (fixed).**
  - Reproduced: m6050 reached 4.2 GB at about 138,000 records in Node.
  - New limit `memory: 2000` (MB, estimated) in LIMITS. Each record is charged an estimate from its table rows, its key and its words. The object registry, the key and refine caches, and STRONG's memo and states are charged too. Past the limit the run ends open.
  - When its rounds end, STRONG releases its memo, its states and the records it does not return.
  - Estimate against the live heap (Node, after a forced GC): c4003 1.0, m3011 1.04, m6050 and c5057 about 1.3, sec4 at most 1.26, qabc up to 1.5 in its Γ' phase.
  - Headless Chrome (scratch/fixer/chrome-mem.mjs, worker heap read over CDP): c4003 ends open at 33 s (worker heap peak 1.39 GB), m6050 at 19 s (1.69 GB) and c5057 at 38 s (about 1.7 GB). None crashed.
  - sec4 still closes with 34 orbits (the estimate peaks at 376 MB). qabc still ends open at the Γ' store limit.
- **C3, |Aut|² serialisations for 7 or more interchangeable atoms (fixed).**
  - Reproduced: makeCtx took 25.3 s on minus7, over 200 s on minus8 and 124 s on set8-transp.
  - Fix in canon2.js: when a reference's automorphism group is a full product of symmetric groups on blocks of positions (`symBlocks`), refSerial and objKey sort within the blocks instead of looping over the group. Otherwise the loop's work counts against the canon limit (`refWork > 16 · limit` ends the run open).
  - Now makeCtx takes 90 ms on minus7, 543 ms on minus8 (which then ends open at the nominalisation limit) and 732 ms on set8-transp. On set7-transp, BASE ticks per placement: largest gap 272 ms.
- **C4, loops without tick (fixed).**
  - Reproduced the gaps of 1.4–2.5 s.
  - Ticks were added to ALL's lows loop, the Claim 26 and Theorem 27 add loops, STRONG's Δ_X† grouping (now one pass), expandStore and the dagger step.
  - Largest gaps now: m3011 475 ms, c2050 297 ms, c2079 251 ms, m2070 426 ms. Over 60 long-running draws the largest was 506 ms.
  - Step data, also fixed: the dagger step of c4003 posted 11.4 MB of JSON, and c5057's 123 MB (4.3 s to clone). Serial now cuts lists of more than 400 objects to 400 and records their length (`truncated`). The dagger step builds K terms only for the first 400 pairs. Over the 60 draws the largest step is now about 500 KB, converted in at most 28 ms.
- **C5, open although a generator is itself a trap (won't fix).**
  - Not a wrong verdict. Confirmed: m3011 (g1 alone is a trap and a leak) still ends open, now at the memory estimate after about 30 s, where it was the Γ' store limit after 118 s.
  - A preliminary trap/leak test of the generators would be a feature that is not in the text, so it is not added.

Files changed in this round:
- src/engine.js: the memory limit and estimate, STRONG's index, memo and release, the ticks, and the dagger step's caps;
- src/objects.js and src/core.js: row counts for the estimate; canonArgs by blocks;
- src/canon2.js: symBlocks, sortBlocks and the refWork limit;
- src/serial.js: the cap on lists of objects;
- src/ui.js: "first n of N" under a cut table (`moreOf`);
- test/regress-fixer.test.mjs and test/inputs/ are new;
- test/fixtures/*.json were re-recorded, with only timings changed.

## The build

| command | result |
| --- | --- |
| `node build.mjs` | engine build `dist/step-by-step.html`, 339,143 bytes (fixer round); the worker list in ui.js matches the build list; lint ok |
| `node build.mjs --fixtures --out F` | fixture build (241.5 KiB): the UI replays recorded engine streams; nothing is computed |
| `node test/fixtures/record-fixtures.mjs` | records `test/fixtures/{del,se,tab,binom}.json` from the real engine: 18, 31, 18 and 19 steps |

Page rules, checked on the engine build:
- one HTML file whose only external resource is the Google Fonts stylesheet (with its preconnect);
- `<title>` is followed directly by `<meta name="claude:search">`;
- the worker is `new Worker(URL.createObjectURL(new Blob([...])))`;
- no `alert(`, `confirm(` or `prompt(`, and no download;
- state goes through `window.claude.hot` (see the hot checks below).

## Unit and example tests

`node --test test/*.test.mjs` (fixer round): **59 tests, 59 pass, 0 fail** (52 s; log scratch/fixer/unit-final.log).
The files are unit-core, unit-nominal, unit-concrete, unit-random, verify-serial, examples and regress-fixer (new, 10 tests). The examples file runs every light example to its verdict.

## The page on the engine build (headless Chrome)

`node test/ui-engine.mjs --only boot,next,light,kinds,copy,random,hot`: **37 passed, 0 failed** (output in test/out/ui-engine). Rerun on the fixer round's build: **37 passed, 0 failed** (test/out/fixer/ui-engine).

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

Fixer round, the same command with `--out test/out/fixer/ui-engine-sec4`: **13 passed, 0 failed**. Batch: 10 rows (1 closed, 5 trap, 4 open), no check failure. sec4: largest status gap 485 ms over 345 samples; Stop answered in 164 ms; resumed to closed, 34 orbits, re-checked; 173 s in the browser.

**qabc in the page** (`node scratch/integ/qabc.mjs`, log scratch/integ/qabc.log). The run ends **open** after 170 s at the limit "more than 250000 orbit records in one store (Γ')", with 28 nodes, 13 IH calls and no console errors. The library entry now says so (decision D2).

## The page on the fixture build

`node test/ui-smoke.mjs --out <abs dir>`: **60 passed, 0 failed**, and again in the fixer round (scratch/fixer/smoke). It checks:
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

Fixer round: `--out test/out/fixer/screens` gave **90 screenshots, 0 failures**. I read all 15 contact sheets again and found no fault.

## Crosscheck subset and finite pools

`node test/crosscheck.mjs run --kind monoid --from 1 --to 40 --examples --out test/out/integ/cc-monoid.jsonl` and `node test/crosscheck.mjs run --kind category --from 1 --to 40 --out test/out/integ/cc-category.jsonl`, merged with `node test/crosscheck.mjs merge … > test/out/integ/crosscheck.md`:
- **92 inputs: 86 agree, 6 engine open (20 s budget or a limit), 0 FAIL.**
- Engine against slow: closed/closed 33; trap/trap 26; trap/leak 17 (different witnesses, each confirmed by concrete.js); leak/leak 10.

Fixer round, the full crosscheck on the final sources: 6 shards (monoid and category, seeds 1–50, 51–100 and 101–150, with `--examples` on the first), in test/out/fixer/final/cc-*.jsonl, merged in test/out/fixer/final/crosscheck.md:
- **312 inputs: 280 agree, 31 engine open, 1 no draw, 0 crash, 0 FAIL.**
- Engine against slow: closed/closed 128; trap/trap 53; trap/leak 61; leak/trap 1; leak/leak 37; open 31.
- Each of the 312 rows has the same verdict and status as in the run before the last edits (test/out/fixer/crosscheck.md), and as in the earlier full run (test/out/crosscheck.md), apart from where the 20 s budget stopped.

`node test/pool.mjs --draws 60 --out test/out/integ/pool.md`:
- **66 closed inputs, 66 agree, 0 mismatch.** These are the 6 light closed library examples and 60 random draws.
- The 6 traps and leaks of the library: 5 grow from pool to pool. lift2 has one pool only, because the next one exceeds 200,000 maps.
- Fixer round (test/out/fixer/pool.md): **66 inputs, 0 mismatch, 0 skipped**, the same as before.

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
- The integrator re-ran only seeds 1–40 of the crosscheck. The fixer round re-ran the full crosscheck (seeds 1–150), as above.
- The memory limit is an estimate. Against Node's live heap it reads up to about 1.5× low (qabc, Γ' phase). In Chrome the heap is more compact: the runs that ended at 2000 MB estimated peaked at 1.4–1.7 GB, of a worker heap of about 4 GB. An input whose records are larger than estimated could still exhaust the heap.

**Round 3b, the last level (Claude, after the agent).** The levels table listed only complete levels, so on a trap, a leak or a limit the status line ("found at level 3 · 4 orbits · 1 tested") named a level the table did not show. ui.js `partialRow` now adds that level as a muted italic last row (its title says why it is unfinished); during a run the same row shows the level in progress, rebuilt on the 250 ms ticks. ui-engine checks the row on every orbit-infinite example and its absence on the closed ones: 62 passed, 0 failed; ui-smoke 56 passed, 0 failed.

## Round 5: exiles and the zoo (2026-12-30)

On the final sources (25 examples):
- `naive.test.mjs`: 8 pass, 0 fail (67 s). `examples.test.mjs` (the engine, MT26's examples): 20 pass, 0 fail.
- `unit-concrete`, `unit-nominal`, `unit-random`, `unit-conditions`, `unit-core`, `regress-fixer`, `verify-serial`: 47 pass, 0 fail.
- Random draws: of 30, 27 agree with `slow.mjs`, and 3 are undecided there. Brute force on 678 random generators: 0 mismatches; 14 of the exiles are neither a trap nor a leak.
- ui-smoke: 56 passed, 0 failed. ui-engine, in three parts: 57 + 26 + 8 passed, 0 failed. ui-screens: 12 screenshots, 0 failures.

## Round 6: the page laid out again (2026-12-30)

On the final sources (8 examples of Exiles.tex, 18 languages of Zoo.tex):
- `zoo.test`: 18 pass, 0 fail. `zoo-draw.test`: 11 pass, 0 fail; 96 of 108 automata are drawn whole, no labels overlap, and one is cut by another arrow (Stutters, k = 3).
- `zoo-answers.test`, in three parts: 26 + 26 + 26 pass, 0 fail.
- `naive.test`: 7 pass, 0 fail. `examples.test` (the engine, MT26's examples): 20 pass, 0 fail. The unit tests (`unit-*`, `verify-serial`, `regress-fixer`): 47 pass, 0 fail.
- ui-engine, in three parts: 47 + 36 + 41 passed, 0 failed. ui-smoke: 160 passed, 0 failed. ui-screens, 14 states at 400, 700, 1280 and 1560 px, light and dark: 112 screenshots, 0 failures.
- Three reviews of the page, each finding checked a second time. The last one, of the final changes only, had 16 findings, all real and all fixed. The fixes have tests, but were not reviewed again.

### Plainer sentences and example words in the zoo (2026-12-30, later)

The sentences of the 18 languages and of their twins were reworded, on the page and in Zoo.tex, and got words that are in the language and words that are not.
- All suites of round 6 run again on the final sources, 0 failures: `zoo.test` 18, `zoo-draw.test` 12 (one new: the example words), `zoo-answers.test` 26 + 26 + 26; ui-engine 46 + 4 + 52 + 25 (two new checks: the example words, the names of the tabs), ui-smoke 160, ui-screens 40 screenshots (5 states, 4 widths, light and dark).
- `checks/short.py words` in `experiment/good-languages`: 162 words in Zoo.tex, each against a definition of its language written separately.
- Two rounds of cold readers: each reader had only the text (one the page's, one the PDF) and wrote the 36 languages as programs, which were then compared with the automata on about 270,000 words.
