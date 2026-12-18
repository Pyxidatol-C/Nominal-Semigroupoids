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

## Changelog: round 3b, the title, the chip, the levels and the grammar (2026-12-18)

The user's request, verbatim:
> Call it "How many orbits?", make the green/red status button say "X orbits" where X is either a number of \infty, and the "levels" should always be expanded.
>
> For the syntax can you do something more BNF-like but less rigorous and with some way of indicating what is optional (like grayed out for example? or maybe there's something more standard but compact?)

Where this entry differs from §1–§5, it holds.
- **Title.** The `<title>` and the heading of `#inPanel` read `How many orbits?` (the heading's `of ⟨Σ⟩` is gone). The claude:search meta does not name the old title and is unchanged. build.mjs's lint checks the new title. The panel keeps its h2 `Naive saturation`; nothing else is renamed.
- **The chip (§2).** A closed answer reads `N orbits` or `1 orbit`, green, as before. A trap or a leak reads `∞ orbits`, red. Which of the two it is stays in the chip's title (`⟨Σ⟩ is orbit-infinite (Lemma 6): a trap, …`, then `Also a leak …` where there is one) and in the certificate's label. The aria-label and `#nvLive` read e.g. `Naive saturation: ∞ orbits (trap)`. Idle », running …, `open`, `!`, the stale dimming and the ` !` of §3 are unchanged; a mismatch reads e.g. `∞ orbits !`. `data-v` and the panel's `data-state` still say trap or leak.
- **The levels (§2).** The details `Levels` / `Levels and certificate` is gone. `#satMore` is a plain block under the status line: hidden until level 0 is in, then the levels table, then (for a trap or leak) the certificate with Copy and its `level N · re-check ✓ · concrete check ✓` line. While a run computes, the table is rebuilt only on the 250 ms ticks, so it fills in as levels end. A new run, a pause or an answer rebuilds it at once. The stale rule dims it as it dimmed the details. A click on an answer's chip no longer opens anything: it brings the levels into view (`data-act="show"`) and runs nothing.
- **The syntax help (§4).** The 7 bullets are replaced by a BNF-like grammar, `dl.bnf`, above the unchanged example block:
  - a legend line, `gray = optional, italic = fill in, … = more of the same`;
  - one production per `dt`, one line per `.ln`. Literal text is upright monospace and placeholders are `<var>`, italic monospace (the page now loads IBM Plex Mono italic 400). Optional parts are `.opt`, in `--muted` (5.8 : 1 on the panel in light, 6.6 : 1 in dark), with `title="optional"` and a visually hidden `(optional)`;
  - no EBNF `[ ]` and no meta `|`: the brackets of `object` and `gen` and the `|` before a condition are literal. The placeholders that stand for a choice (`member`, `rule`, `cond`) get a production of their own, `member:` and so on, with one alternative per indented line, as in the C standard's grammar;
  - one remark per `dd`, at 12.5 px in the text colour. It sits below its production when the help's box is under 560 px wide, hanging off a thin rule, and to its right otherwise. This is a container query, because the box is about 470 px wide at 1280 px (the left column) and about 610 px at 700 px (one column). So the remarks are below at 400 and 1280 px, and beside at 700 px;
  - the productions: `orbit name dim group as style`; `object name [a b …]` with `member` and `…`; `gen [a b …] label : object(a, …) -> object(b, …)` with `rule` and `…`; `member:` with `orbit(t, …) | cond`, `orbit` and `*`; `rule:` with `orbit(t, …) -> orbit(t, …) | cond`; `cond:` with its eight forms; `# comment`. The gray parts are the group, `as style`, `[a b …]`, the label, the type, the two `| cond` and `mod {a, …}`.
  - Each remark was checked against src/dsl.js. Two additions for exactness: the member remark says `{ }` may replace `( )`, and the condition's remark says what *t* is there (a parameter or an atom of the generator, or a variable of the line), because in a member *t* may also be `*`.
- **Tests (§5).**
  - unit-conditions: three tests replace the bullet checks. The first pins the grammar: its lines, its placeholders, every keyword (orbit, object, gen, mod, not, and, or, as, triv, sym, gens) as literal text, and the 8 optional parts, each marked. The second checks that every form of the grammar parses, with and without its optional parts, and that the remarks' claims hold in the parser. The third checks the example block: it builds, means what its comments say, and the naive saturation closes it with 8 orbits.
  - ui-smoke: the title and heading, no details in the panel, and the grammar: the legend, keywords, marks, gray contrast in both themes, no sideways scroll at 400, 700 and 1280 px, and the remarks below at 400 and 1280 px and beside at 700 px.
  - ui-engine: the chip texts (`∞ orbits` on tab and del, `4 orbits` on se, `1 orbit` on nonstrong, `551 orbits` on the shifter, `∞ orbits !` on a mismatch), the aria-labels, the levels shown without a click, and the shifter's table filling in while it runs.
  - ui-screens: the expected chip text and no details per state.
