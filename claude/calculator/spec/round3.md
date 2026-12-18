# Round 3: the naive saturation only (round3.md)

Date 2026-12-18. It builds on spec/round2.md (§1–§3 the conditions, the syntax help and the shifter; §5 the naive saturation) and spec/design-minimal.md (the page). Where those describe the proof's run on the page, this file holds.

The user's request (2026-12-18), verbatim:
> For the html let's only keep the naive panel then.

## 1. What the page keeps

- The definition box with the example chips, the dice and Clear; Options (the random-example settings only); the Syntax help.
- One panel, `#satPanel`, titled `Naive saturation`. It is the page's result.

The step-by-step run of the proof is gone from the page: the steps column and tree, the verdict chip, the run bar (◂ ▸ » ■), the step details, the dock, the per-step pause (`o-time`) and the batch. src/engine.js and the other proof modules stay in the repo with their unit tests. The page still bundles them, because the naive worker reads Engine (the context and the memory estimate), Serial, Verify, Conc and DSL, and the dice reads Random. The layout is two columns from 980 px (the definition, then the panel) and one column below that.

## 2. The panel

- **Run.** The chip's » runs the box's text, and so does Ctrl+Enter (or Cmd+Enter) in the box. Nothing runs on open, after a chip, after the dice or after a restore.
- **While it runs.** The chip shows …, and ■ appears after 300 ms. ■ pauses the run and » goes on from that level; during the definition read, ■ ends the run. The status line (`level 5 · 384 orbits · 383 tested · 2.0 s`) changes at least every 500 ms. It is not a live region; `#nvLive` announces the changes of state only.
- **Answers.** The chip shows `N orbits`, `trap`, `leak`, `open` or `!`. The levels table is in `Levels`, and a trap or leak adds the certificate with Copy and its `level N · re-check ✓ · concrete check ✓` line. The 500 MB estimated memory limit of round2.md §5.4 stays.
- **Stale.** A chip, the dice or Clear resets the panel. An edit of the box dims an answer (the status line, the chip and the details). The chip's title then starts `The definition was edited since: a click runs it (Ctrl+Enter).`, and a click runs the edited text. Undoing the edit removes the dimming.
- **Errors.** An error in the definition shows `!` and the message in red. Any other error adds `a bug in the page, not a verdict`.
- **Titles.** The h2's title says what the panel does: ⟨Σ⟩ saturated level by level, each new endomorphism tested for a trap or a leak (Definition 5), and a trap or leak means orbit-infinite (Lemma 6). The idle chip's title is `Run the naive saturation until a verdict, or ■ (Ctrl+Enter in the box)`, followed by the example's `naiveTime` where it has one.

## 3. The comparison

When the run's text is an unedited library example, the chip's title adds the answer recorded in src/examples.js:
- `As expected for this example: 551 orbits.` when the count is the same;
- `As expected for this example: orbit-infinite.` when the panel finds a trap or a leak and the library records a trap or a leak. The search tests for a trap first, so del, delconst and lift1 read `trap` where the library records `leak`; both are orbit-infinite by Lemma 6.
- Otherwise the label gets ` !` and the title says `Expected for this example: X; a bug in the page, not a verdict.`

## 4. Chips and the syntax help

- The chip hovers keep the maths and the expected answer, e.g. `…: orbit-finite, 551 orbits.` None mentions the proof's run.
- A chip is dashed when its naive saturation takes more than about 2 s (`naiveTime` in examples.js). Only the shifter is dashed, at about 10 s.
- The fields `heavy`, `time` and `measured` stay as data: verify-serial, crosscheck and pool read `heavy`, and the record of the proof's runs needs the others.
- The Syntax help drops its max-time bullet and has 7 bullets. The parser still accepts `max-time N`, which the page now ignores. The qabc and shifter texts keep their `max-time 120` line, because test/fixtures/dsl/dsl-tables.json pins the library texts.

## 5. Tests

- test/ui-smoke.mjs (the fixture build) checks that the step UI is gone and that nothing runs on open (no worker is made), as well as the chips, the Syntax help, Clear, the themes and the hot round trip.
- test/ui-engine.mjs checks every example but the shifter against examples.js, the shifter to 551, ■ and resume, Ctrl+Enter, stale, errors (a definition error and a stub worker's failure), a forced disagreement with examples.js, the dice, minus8's ■ in level 1, and the hot round trip.
- test/ui-screens.mjs has the states start, se-verdict, tab-verdict, shifter-naive, naive-running, stopped, stale, error, cleared and syntax.
- test/unit-conditions.test.mjs now expects 7 Syntax bullets and no max-time in the help, and still parses `max-time 60`.
