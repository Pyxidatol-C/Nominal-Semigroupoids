# The step-by-step calculator, minimal (design-minimal.md)

Date 2026-12-17. Designer's spec for the implementer.
- Backup of the sources before this change: `scratch/pre-minimal/src` (do not edit).
- Screenshots of the page before the change: `scratch/minimal-shots/` (start, t_ab after 5 steps, and t_ab at its verdict, at 1280 and 400 px; `texts.json` holds the visible text).
- The model is the user's artifact "Equivariant Membership over (Q,<)" (slug 301019e9-…). Its CSS is quoted in §9.

The user's instruction (2026-12-17): "stop adding every note to the website, it makes the text very bloated … use the equivariant subspace membership artefact as an example: use the minimalism and the example chips in particular."

Rules this spec follows:
- **Visible text is limited to** labels, maths and one-line status. Explanations go in `title` (hover) attributes. Only the syntax help may keep a paragraph, inside a collapsed `<details>`.
- **The user's earlier decisions stay:**
  - nothing runs on open beyond reading the definition (step 1, "Input");
  - Next is the default: one step per click and per →;
  - "run to the end" is an option, and Stop is always at hand while computing;
  - progress is on screen at least every ~500 ms while computing;
  - every step the text does not have is tagged "not in the text";
  - the heavy examples sec4 and qabc stay;
  - the notation stays: "the Morley's", "orbit" (never "type"), # for generic points.
- **Scope:**
  - Files changed: src/page.html, src/style.css, src/ui.js, src/examples.js (the new `label` and `hover` fields), the three UI tests, and build.mjs (one lint).
  - src/serial.js is not changed: the recorded fixtures carry its strings, so a change there would split the fixture build from the engine build (§5.4).
  - No engine file changes, and nothing changes in what is computed.
  - Every worker message, the hot snapshot format and the `FIELDS` ids stay as they are.

---

## 1. The page skeleton

`<head>`, in this order:
1. `<title>Orbit-Finiteness, Step by Step</title>`. It now comes first: the current page has `<meta charset>` and the viewport before it.
2. `<meta name="claude:search" content="…">`, with the content unchanged.
3. `<meta charset="utf-8">`. It is still within the first 1024 bytes, and the title and the search text are ASCII.
4. `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`.
5. The fonts, as in the model:
   - two preconnects (fonts.googleapis.com, and fonts.gstatic.com with `crossorigin`);
   - `https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap`.
   - Source Serif 4 and the italic Plex go.
6. `<!-- @style -->`.

`<body>`:

```
<main>                                   grid: two columns ≥ 980 px, one column below
  <section class="panel" id="inPanel">   the definition
    <div class="head">
      <h2>Orbit-finiteness <span class="amb">of ⟨Σ⟩</span></h2>
      <div class="acts"><button class="act" id="r-draw">DICE</button><button class="act" id="b-clear">CLEAR</button></div>
    </div>
    <p class="refs" id="refs">…</p>                                       §2.2
    <div class="examples" id="examples" role="group" aria-label="Examples"></div>   §2.3
    <div class="lined"><div class="gutter" id="gutter" aria-hidden="true"></div>
      <textarea id="dsl" spellcheck="false" wrap="off" placeholder="orbit, object and gen lines"
                aria-label="Definition of Q, the objects and the generators"></textarea></div>
    <details id="opts">…</details>                                        §6.1
    <details id="syntax">…</details>                                      §6.3
  </section>
  <section class="panel" id="runPanel" data-state="idle">                 the run
    <div class="runbar" id="runbar">                                      sticky, §3
      <div class="head">
        <h2>Steps <span class="amb" id="ladder" title="the Morley's μ along the IH calls"></span></h2>
        <span class="where" id="where" data-sel="0" data-n="0"></span>
      </div>
      <div class="ctl">
        <button class="act" id="b-prev" title="Previous step (←)" aria-label="Previous step">CHEVRON-LEFT</button>
        <button class="next" id="b-next">Next</button>
        <button class="stop" id="b-halt" hidden>Stop</button>
        <span class="grow"></span>
        <button class="vchip" id="verdict" data-v="?">?</button>
      </div>
      <div class="progress" id="progress" aria-live="polite"></div>
    </div>
    <div class="tree" id="tree" role="tree" aria-label="Steps"></div>      §4
    <div class="detail" id="detail" aria-live="polite"></div>              §5
  </section>
</main>
<div class="dock" id="dock" hidden><span class="t" id="dock-text"></span>
  <button class="next" id="dock-next" hidden>Continue</button><button class="stop" id="dock-stop">Stop</button></div>
<!-- @scripts -->
```

Layout:
- `main` grid: `grid-template-columns: minmax(320px, 5fr) minmax(0, 7fr)`, gap 16 px, padding 20 px 20 px 40 px, max-width 1560 px, centred, `align-items: start`.
- Below 980 px: one column, `#inPanel` first.
- Keep the safe-area insets of the current body padding (`env(safe-area-inset-*)`).
- At 1280 px the columns are about 510 and 714 px wide.

What leaves the page entirely:
- `header`, with its eyebrow, h1, lead and fixture banner;
- the `aside` with the library, random and batch panels;
- `#controls-panel`, `#exnote-panel`, `#vpanel`, the `.docs` section and the old `#runbar`.

The fixture build adds `<span class="tag" title="Fixture build: recorded engine streams replayed with stretched times, for testing the page; nothing is computed here.">fixture build</span>` at the end of `#refs`. It is the same sentence as before, now only in the title. It is a plain `.tag`, not `.nit`: the amber `.nit` mark means "not in the text" only.

Ids: the run's Stop keeps its current id `#b-halt`, and `#b-stop` stays the batch's Stop (§6.1). The two must not swap: `#b-stop` is wired to the batch worker now.

---

## 2. The input panel (`#inPanel`)

### 2.1 Head

- **h2:** `Orbit-finiteness` with the muted subtitle `of ⟨Σ⟩` (`.amb`, as in the model).
- **Top right, `.acts`** (the model's 32 px transparent icon buttons, accent on hover; the model's DICE and CLEAR SVGs, verbatim):
  - DICE: `<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="1.5" width="13" height="13" rx="3" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="5" cy="5" r="1.25" fill="currentColor"/><circle cx="11" cy="5" r="1.25" fill="currentColor"/><circle cx="8" cy="8" r="1.25" fill="currentColor"/><circle cx="5" cy="11" r="1.25" fill="currentColor"/><circle cx="11" cy="11" r="1.25" fill="currentColor"/></svg>`
  - CLEAR: `<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5.5 5.5l5 5M10.5 5.5l-5 5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`
  - CHEVRON-LEFT (for `#b-prev`, §3; the model has none, so this one is drawn in its idiom): `<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5L5.5 8l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  - **dice `#r-draw`.**
    - title: `Random example (seed N, monoid)`, where N is the seed of the next draw and the kind comes from Options. It is updated whenever r-seed, r-kind or a draw changes them.
    - Click: draw with the settings in Options. The current loop over up to 400 seeds stays, and the seed field advances as now.
    - Then load the draw exactly like a chip: fill `#dsl`, load, and compute step 1 only. The definition's first line already reads `# random monoid, seed 43` (random.js), so the page needs no other note of the seed.
    - If no draw is usable: the progress line shows `no usable draw in 400 seeds` in amber (`.late`), and nothing loads.
    - Without Random (the fixture build): the button is disabled, with the title `Random draws need the engine build` (or `not available in this build`).
  - **clear `#b-clear`.**
    - title and aria-label `Clear`.
    - Click: empty `#dsl` and the gutter, end the worker (`S.w.terminate()`, `S.w = null`, `S.gen++` so that late messages are dropped), and reset the run (`resetRun()`, `S.loadedDsl = null`, `S.exampleId = null`). Unselect every chip. A batch in progress is not touched (it has its own worker).
    - Afterwards the tree, the detail and the progress line are empty, the verdict chip shows `?`, and Next reads `Load` and is disabled while `#dsl` is empty.

### 2.2 Refs line (`#refs`, the model's `.refs`)

Visible: `MT26: Theorem 7, Definition 5, Lemma 6`.
- Each name is a `<span class="ref" tabindex="0" title="…">`: dotted underline in `--line`, `cursor: help`, `--accent` on hover.
- These are not links: the build lint forbids external URLs.

| visible | title (hover) |
| --- | --- |
| `MT26` | `Which automata are monoids? — no traps (or leaks)` |
| `Theorem 7` | `If ⟨Σ⟩ is trapless and leakless, then it is orbit-finite. The page runs its proof as a recursion on the Morley's μ(Σ): the base case (§3) when μ(Σ) < (1, 1); otherwise top and low generators (§7), nominalisation (§6), factorisation (§5) and Theorem 15 (§4). The induction is called on Δ′ (Claim 10) and on Γ′ (§7), each of smaller μ.` |
| `Definition 5` | `With A ⊇ supp X and x ∈ X, an endomorphism f of X is a trap if it generically fixes Orbit_A(x) and Orbit_A(xf), and xf ≠ x; a leak if it generically fixes Orbit_A(x) and xf misses an atom of supp_A(x).` |
| `Lemma 6` | `A trap or a leak in ⟨Σ⟩ makes it orbit-infinite.` |

The Theorem 7 title replaces the docs' "The procedure" paragraph. The Definition 5 and Lemma 6 titles replace the docs' "Traps and leaks (Definition 5)" box.

### 2.3 The example chips (`#examples`)

Markup and behaviour:
- One `<button class="chip" type="button" data-id="ID" title="HOVER">LABEL</button>` per library example.
- LABEL is rendered with `fmt()`, so `_a` becomes a subscript. HOVER is plain text with `_` subscripts, as in the notes' plain style.
- Chips sit in seven `<span class="cgroup">` groups, in the order of the notes. A group carries no heading and no title.
- Heavy chips get the class `heavy` (a dashed border). The hover title says how long they take.

Click on a chip (the model's `fillExamples`, minus "and runs to the end"):
1. `S.exampleId = id`.
2. `#dsl` ← `ex.dsl`; sync the gutter.
3. `load(ex.dsl)`, which computes step 1 (Input) only, as `openExample` does now.
4. `syncChips()`.

`syncChips()` (the model's):
- `norm(s)` is the model's: `s.split('\n').map(l => l.trim()).filter(Boolean).join('\n')`. The definition language trims every line, so `norm` loses nothing it reads.
- A chip is `.sel` (and `aria-pressed="true"`) when `norm(#dsl.value) === norm(ex.dsl)`.
- It runs on every `input` event of `#dsl`, after a chip or the dice, after Clear, and at boot.
- So an edit unselects the chip, and an undo back to the text selects it again.

New fields in examples.js: `label` and `hover`.
- The fields `title`, `expect`, `where`, `note`, `path`, `time`, `measured`, `verdict`, `count`, `strong`, `needs` and `gc0` stay, for the tests and the record.
- The page no longer shows `title`, `expect`, `where`, `note`, `path` or `measured`.
- `ui.js` reads `ex.label` and `ex.hover`, and `ex.heavy` for the dashed border.

| group | id | label (`fmt`) | hover title (one sentence: where in the notes, the expected answer) |
| --- | --- | --- | --- |
| 1 | del | `del_a` | `§1 running example, del_a on 𝔸 ⊔ {⊥}: a leak, del_a at (a, ∅).` |
| 1 | const | `const_a` | `§1, const_a on 𝔸 ⊔ {⊥}: orbit-finite, 2 orbits.` |
| 1 | h | `h_a` | `Margin of Definition 4, h_a on 𝔸 ⊔ {⊥}: orbit-finite, 3 orbits.` |
| 1 | swap | `(a b)` | `Margin of Definition 5, the transpositions of 𝔸: a trap, (a b) at (a, ∅).` |
| 2 | gabc | `g_abc` | `§3 margin, g_abc : {a, b} → {b, c}: orbit-finite, 5 orbits (base case only).` |
| 3 | tab | `t_ab` | `§4.2 margin, t_ab : 𝔸 ∖ {a} → 𝔸 ∖ {b}: a trap at (b, {a}).` |
| 3 | sec4 *(heavy)* | `§4` | `The §4 running example, the restrictions L_abc → L_a'b'c' of q_a'b'c': orbit-finite, 34 orbits, in about 3–4 min.` |
| 4 | delconst | `{del_a, const_a}` | `§5 margin, del_a top and const_a low: a leak, del_a at (a, ∅).` |
| 4 | se | `s, e_bc` | `§5 running example, s and e_bc on 𝔸^(2) ⊔ {⊤}: orbit-finite, 4 orbits.` |
| 4 | binom | `(b,c) ↦ {b,c}` | `Margin of Lemma 19, 𝔸^(2) → (𝔸 choose 2): orbit-finite, 3 orbits.` |
| 5 | nonstrong | `𝔸 ∖ {a,b}` | `§6 margin, the identities of 𝔸 ∖ {a, b}, which is not strong: orbit-finite, 1 orbit.` |
| 6 | qabc *(heavy)* | `q_abc` | `§7 margin, q_abc on 𝔸^(2): 100 orbits by brute force; the page stops open at a limit after about 3 min.` |
| 7 | lift1 | `d_a` | `Not in the notes, Claim 11's Transfer case: a leak, d_a at (a, ∅).` |
| 7 | lift2 | `d_ab` | `Not in the notes, Claim 11's remaining case: a trap at (a', {a, b}).` |

Fourteen chips, each with a title. On open, the default `se` is loaded with step 1, as now, so `s, e_bc` starts selected.

### 2.4 The definition box (the model's lined textarea)

- `.lined` holds the `.gutter` and the `textarea#dsl`, exactly as in the model's `syncGutter`.
  - The gutter numbers the lines, and adds `…` on a spare line.
  - `rows = n + 1`; the page appends a trailing newline only when it fills the box itself (a chip, the dice, a restore), so undo keeps working.
- **Change from the model:** the box grows up to 24 lines (`max-height: calc(24 * 22px + 18px)`). Past that, `.lined` itself scrolls (`overflow-y: auto`), so gutter and text scroll together. sec4, the longest example, has 34 non-empty lines.
- The fake caret of the model is not needed, nor its lower-casing of typed text (the definition language has upper-case names such as `D` and `L`), nor its `scroll` handler on the textarea (here `.lined` scrolls, not the textarea).
- `Ctrl/Cmd+Enter` in `#dsl` presses Next. The button then reads `Load`; see §3.2.
- **An edit does not stop a running computation.**
  - It marks the run stale: `#runPanel.stale` dims the tree and the detail to opacity .45, as the model's `.stale` does.
  - The verdict chip resets to `?`, and Next relabels to `Load`.
  - Restoring the loaded text (undo) clears all three.

---

## 3. The run bar, the controls and the verdict chip

`#runbar` is sticky at the top of `#runPanel` (`position: sticky; top: 0`), so the controls and the progress line stay on screen while the tree and the detail scroll. It has three rows:

1. **`.head`**:
   - h2 `Steps`;
   - the muted `#ladder`: the μ chain of the IH calls to the selected step (or to the running node). Format `Σ (2, 1) › Γ' (1, 1) › Δ' (0, 2)`, with at most the last 4 entries, preceded by `… ›` when cut. The title is `the Morley's μ along the IH calls`.
   - on the right, `#where`: `5 / 18`, muted, tabular. Its title is `step 5 of 18` (adding ` so far` while unfinished). `data-sel` and `data-n` are for the tests.
2. **`.ctl`**: `◂` (icon act), `Next`, `Stop` (only when relevant), a flexible gap, and the verdict chip.
3. **`#progress`**: the model's progress line, right-aligned, muted, 13 px, tabular numbers; §3.4.

### 3.1 The fewest controls

- **Next (`#b-next`)** is the default action.
  - It is the only filled button on the page (accent fill, white text, a 34 px pill), so it reads as the default.
  - → presses it. Its label is `Next`, `Continue` or `Load`, by state; see §3.2.
- **◂ (`#b-prev`)**: the previous step. ← presses it. It is disabled at step 1.
- **The verdict chip (`#verdict`)** is the run-to-the-end control, with the model's semantics: the verdict chip decides.
  - While it shows `?`, a click runs to the end; its title says so.
  - Once a verdict is there, it shows the verdict, and a click selects the verdict step.
- **Stop (`#b-halt`)**: a red-outlined pill.
  - While computing, it appears once the computation has run 300 ms. This avoids a flash on the many steps that take milliseconds.
  - While paused, it shows at once.
- **The per-step pause** stays as now:
  - Next gives a step `o-time` seconds (default 20; `max-time N` in the definition sets it on load).
  - Past that, the step pauses, and Next relabels to `Continue`. Continue doubles the budget, as `cont()` does; the title says `Continue for 40 s (→)`.
  - Running to the end never pauses (`NO_BUDGET`); Stop ends it.
  - The field "seconds per step before pausing" lives in Options (§6.1).
- **Keys**, ignored while focus is in a field, as now:
  - → is exactly a click on Next, whatever it is labelled;
  - ← selects the previous step.

### 3.2 Behaviour by state

`#runPanel[data-state]` is one of `empty`, `load`, `idle`, `busy`, `run`, `stopping`, `paused`, `stopped`, `halted`, `done` and `error`. "Stale" means `norm(#dsl.value) !== norm(S.loadedDsl)` (the `norm` of §2.3), or there is no worker. Comparing through `norm` matters: the gutter's trailing newline (§2.4) and a restored snapshot would otherwise make a freshly loaded text stale at once.

| state | Next: label / enabled / click | Stop | verdict chip |
| --- | --- | --- | --- |
| empty (`#dsl` empty) | `Load` / no | hidden | `?`, disabled |
| stale (text edited, or the worker ended) | `Load` / yes, also while busy (loading ends the old run) / load `#dsl` and compute step 1 | as the run's state | `?`: a click loads and runs to the end (plan `{steps: 1, end: true}`) |
| load (reading the definition) | `Load` / no | after 300 ms | `?`, disabled |
| idle, selected step < last | `Next` / yes / select the next step | hidden | `?` |
| idle, last step selected, unfinished | `Next` / yes / compute one step | hidden | `?`: a click runs to the end |
| busy (Next computing) | `Next` / no | after 300 ms | `?`, disabled |
| run (to the end) | `Next` / no | after 300 ms | `…`, disabled (`cursor: progress`) |
| stopping | `Next` / no | shown, disabled | as before |
| paused | `Continue` / yes / `cont()` | yes | `?`: a click calls `compute('run')`, which resumes the paused step without a budget and goes on to the end (the worker's `run` resumes its generator where it paused) |
| stopped (the worker answered Stop) | `Next` / yes / resume that step | hidden | `?`: a click calls `compute('run')` |
| halted (the worker was ended) | `Load` / yes / start again | hidden | `?`: load and run to the end |
| done, selected step < last | `Next` / yes / select the next step | hidden | the verdict |
| done, last step selected | `Next` / no | hidden | the verdict |
| error (definition or worker) | `Load` / yes while `#dsl` is not empty / load `#dsl` again (a definition error comes back at once; a crashed worker starts afresh) | hidden | `!` |

The verdict chip column applies until a `verdict` step exists. From then on the chip shows the verdict (§3.3) in every state except stale (an edit resets it to `?`, §2.4): after the verdict step of a manual run, Next computes the checks step and the chip already reads, say, `4 orbits`.

Two rules make Load and Next consistent:
- Next decides at click time: if stale, load; otherwise step. It compares the textarea with `S.loadedDsl` through `norm` and does not rely on `input` events.
- There is no separate Load button.

### 3.3 The verdict chip (`#verdict`, the model's `.vchip`)

Shape and size are the model's: 19 px, weight 600, pill, 34 px high, min-width 50 px, accent outline. `data-v` is for the tests.

| `data-v` | label | class | title (hover) | click |
| --- | --- | --- | --- | --- |
| `?` | `?` | — | `Run to the end: until the verdict, or Stop`; for a heavy example, append ` (about 3–4 min)` from `ex.time` | run to the end (§3.2) |
| `run` | `…` | — | `Running to the end; Stop stops it` | disabled |
| `closed` | `N orbit(s)`, e.g. `4 orbits` | `.yes` | `⟨Σ⟩ is orbit-finite: 4 orbits, largest |supp f| = 2 (bound 4, <source>).` plus line 2 `re-check ✓` (or `checks: next step`) and, if Lemma 21 used the early stop, line 3 `Lemma 21 stopped at round k: not in the text.` | select the verdict step |
| `trap` / `leak` | `trap` / `leak` | `.no` | `⟨Σ⟩ is orbit-infinite (Lemma 6): a trap, f = <word head> at x = p(a), A = {b}.` plus line 2 the checks (`re-check ✓ · concrete check ✓`) and line 3 the Definition 5 sentence of §2.2 | select the verdict step |
| `open` | `open` | `.unk` | `Not finished: <reason>.` | select the verdict step |
| `error` | `!` | `.err` | the error message (a definition error, the worker's, or `internal check failed: …`) | none |

If a check fails:
- the label gains ` !` (e.g. `trap !`);
- the title's line 2 reads `check failed: <which>; a bug in the page, not a verdict`.

The verdict comes from the verdict step's data (`st.kind === 'verdict'`) or from `S.verdict` on `done`. The checks come from the `verify` step.

### 3.4 The progress line (`#progress`)

- One line, wrapping to a second only at narrow widths.
- `title` gives the node path and the procedure, e.g. `Σ › Σ_top › Σ~ · §5, Lemma 21 · 21 nodes, 3 IH calls`. On `done` it gives the verdict's stats instead: `5 nodes · 1 IH call · depth 4 · 16 steps · 0.6 s` (moved from the verdict step, §5.3).
- It is refreshed by the existing 250 ms interval while busy, and on every progress message.
- Numbers use `toLocaleString('en-US')`. `t` is the elapsed time since the click.
  - While computing (load, busy, run), `t` always has one decimal: `0.4 s`, `41.3 s`, `212.7 s`. So the line changes at every 250 ms refresh even when the worker reports nothing new. `secs()` switches to whole seconds at 10 s, which would let a quiet stretch past 10 s change the line only once a second, against the ~500 ms rule.
  - Afterwards (idle, done), `t` is `N ms` below 1 s and `secs()` from 1 s.

| state | text |
| --- | --- |
| load | `reading the definition… t` |
| busy or run, first 300 ms | unchanged: the previous text stays |
| busy or run, no report yet | `step 6 · t` |
| busy or run | `step 6 · {what} · {counts} · t` |
| busy or run, no report for over 2 s | append ` · no report for 3.2 s`, in amber (`.late`) |
| stopping | `stopping…` |
| paused | `paused: step 6 ran past 20 s · {counts}` |
| stopped | `stopped in step 6 · {counts}` |
| halted | `stopped in step 6 · worker ended` |
| idle after a computation | `step 5 · 12 ms`: the last step's number and how long it took (the model shows "N ms") |
| done | `18 steps · 0.6 s`, with the engine's total time from the verdict's stats |
| error | the message in red (`.err`), e.g. `line 4: unknown orbit "q"` |
| stale while a computation goes on (an edit during a run) | as the computing state: the run's progress stays on screen until it ends |
| stale and not computing, or empty | empty (`:empty { display: none }`) |
| no usable random draw (§2.1), not computing | `no usable draw in 400 seeds`, in amber (`.late`). The dice sets `S.drawMsg`; any load, chip, dice, Clear or edit of `#dsl` clears it. While computing, the computing line wins. |

The parts of the busy line:
- `{what}` is the engine's `info.what` as it comes, through `fmt`, e.g. `Lemma 21, round 1: saturating states (h, S), |S| ≤ 2`.
- `{counts}` are the counts the worker sends (serial.js `progressData`: `round`, `level`, `states`, `orbits`, `compositions`, `tests`, `cuts`; no others arrive), in `COUNT_ORDER`, each written `value label`, joined with ` · `:
  - `round 1` (left out when `{what}` already names the round), `level 3`, `31 states`, `1,224 orbits`, `2,796,807 compositions`, `40 canonicity tests`, `12 cuts`;
  - a count of 0 is left out: `compositions`, `tests` and `cuts` are run totals, present (often 0) in every report.

An example: `step 46 · Lemma 21, round 1: saturating states (h, S), |S| ≤ 2 · 31 states · 1,224 orbits · 2,796,807 compositions · 41.3 s`.

### 3.5 The dock (progress when the run bar is off screen)

A sticky bar is visible only while `#runPanel` is. At 400 px, after scrolling up to the chips, the steps panel may sit below the viewport. So `#dock` is fixed at the bottom of the viewport, under two conditions: the run bar is out of view (IntersectionObserver on `#runbar`, as the current `#runbar` uses on `#controls-panel`), and the state is load, busy, run, stopping or paused.

It holds:
- the same text as `#progress` (`#dock-text`, one line, ellipsis);
- `Continue` when paused;
- `Stop`.

`body.has-dock` adds 52 px of bottom padding. This is the old fixed runbar, restyled; the old text "Continue is beside the definition" goes.

---

## 4. The step tree (`#tree`)

- Max height `min(50vh, 480px)`, with its own vertical scroll and `overscroll-behavior: contain`.
- It keeps the selected (or pending) step in view without moving the page, as now.
- Roles `tree` and `treeitem`, and the `aria-expanded` attributes, stay.

### 4.1 Rows

Each row is one wrapped line: the node's summary, then its step pills on the same line.

```
▾ §7 Σ (1, 1)  trap                         [2 μ] [3 top/low] [16 ⊆ Σ]
  ▾ §6 Σ_top (1, 1)  trap                   [4 Σ~] [15 L23(b)]
    ▸ §4 Δ_X† (k = 0, X = …) (1, 1)  trap · 6 calls
```

The parts of a row:
- **`.tog`**: `▾` or `▸`, muted; hidden (but taking its space) when the node has no children. It toggles collapse, as now, and the auto-collapse rule (`AUTO_COLLAPSE_DEPTH`) stays.
- **`.sec`**: the node's section, e.g. `§7`, muted, 12.5 px. The `.chip` badge style goes. A solve node has `sec: null` until its μ step sets `§3` or `§7`; then `.sec` is left out (the current placeholder `§` goes).
- **`.lab`**: the node label, weight 600, with `n.sub` muted.
  - A `sub` longer than 28 characters is cut with `…`; the full text goes in the label's title.
  - The label's title is `{thm} · {origin} · {bot} · depth d`, e.g. `Theorem 22 · from Theorem 24 · ⊥₁`. This replaces the visible `.thm` text, the `depth N` badge, and the `⊥` text.
- **`.mu`**: `(1, 1)`, muted mono.
- **`.meta`**: the status as one short coloured word, plus the count, replacing the bordered status pills:
  - `running` (accent);
  - `paused` (amber);
  - `closed · 4 orbits` (green): `status · brief` when the brief differs from the status;
  - `cached · 4 orbits` (green);
  - `trap` / `leak` (red);
  - `open` (amber);
  - `error` (red).
  - A collapsed node appends ` · 12 calls` (its `descCount`). This replaces "12 calls inside".
- **`reused`**: when `reusedFrom` is set, a small `.steplink`, `reused`, with the title `same input as <that node's path>`. Clicking it selects that node's first step. This replaces the visible "same input as …".
- The current node's row has a `--bg` background (`.cur`). A row that holds the selected step keeps no extra border; the pill shows the selection.
- Indentation: 14 px per depth level, capped at 8 levels.

Special rows:
- First, `Input` (weight 600, no other text) with the input step pills. "the definition as read" goes.
- Last, `Verdict`, with the verdict and checks pills. It is shown only once a node exists; "pending" goes.
- An empty tree shows nothing. "Load an example, or press Load." and "No steps." go.

### 4.2 Step pills (they replace the 26 px dots)

Each pill is `<button class="sp …" data-p="p">` with the content `<span class="n">5</span>X†`: the number, muted, then the kind's short label from `KIND[kind][0]` (`input`, `μ`, `base`, `top/low`, `⊆ Σ`, `Γ`, `Γ'`, `C25`, `C26`, `T27`, `Σ~`, `L23(b)`, `L23(c)`, `X†`, `round k`, `reuse`, `cut k`, `T22`, `subst`, `Δ'`, `C11`, `C12`, `⟨Δ⟩`, `L14`, `verdict`, `checks`, `error`).

- **title**: `Step 5 · §5 X† and f† · |X†| = 1; K = 1`, that is, the number, the section, the kind's title and the brief. The section is written only when `st.sec` starts with `§` (the engine's `sec` is `—` for input, `Verdict`, `Checks` and `Internal check` for the last kinds, which would repeat the kind's title). For a flagged step, append ` · not in the text`.
- The brief no longer shows under the dot.
- **aria-label**: as now, `Step 5, X†, |X†| = 1; K = 1` (adding `, not in the text` for a flagged step).
- **Classes**:
  - `closed`: green border and text;
  - `raise`: red;
  - `err`: red on `--no-soft`;
  - `nit`: not in the text (§4.3);
  - `sel`: the model's `.chip.sel` (accent border, accent-soft background, accent text, weight 600).
- **The pending pill** (the next step), disabled, dashed:
  - number and `next`; `…` while computing (accent border, with the pulse animation when motion is allowed);
  - `paused` (amber), or `stopped`.
  - "computing…" and "stopping…" become `…`.
- The pointerdown and keyboard handlers stay as they are, retargeted from `.slot` to `.sp`.

### 4.3 How a step that is not in the text is marked

A step is not in the text when:
- `st.notInText` is set (the engine sets it on the `cut` step of decision D1, Lemma 21's early stop); or
- its kind is `reuse` or `verify`. This is new and display-only; it is decided in ui.js from the kind.

The marks:
- **In the tree**: the pill gets `.nit`: an amber dashed border, `--unk` text on `--unk-soft`. Its title ends with ` · not in the text`.
- **In the detail head**: a tag `<span class="tag nit" tabindex="0" title="EXPLANATION">not in the text</span>`. The explanation is:
  - for D1: `st.notInText`, as the engine words it (unchanged);
  - for `reuse`: `Not in the text: Δ_X† equals the input of an earlier call of Theorem 15, whose result is reused rather than computed again.`
  - for `verify`: `Not in the text: the page's own checks of its answer, a re-check and, for traps and leaks, a concrete check.`
- **On the verdict chip**: the title's line `Lemma 21 stopped at round k: not in the text.` when D1 fired (§3.3).

The `input` step is the input, not a step of the argument, so it is not tagged.

---

## 5. The step detail (`#detail`)

The detail sits below the tree, inside `#runPanel`, after a 1 px top rule. It shows the selected step.

### 5.1 Head

```
<div class="dh">
  <h3 title="Σ › Σ_top › Σ~">5 · X† and f†</h3>
  <span class="meta">|X†| = 1; K = 1</span>
  [<span class="tag nit" title="…">not in the text</span>]
</div>
<p class="refs">§5 (X† and f†) · Claim 18 · Lemma 19</p>
<p class="refs">§4 · Theorem 15 · §4 (canonical action) · §4.2 (semi-canonical action) · Claim 20 · R8 · R2</p>
```

- **h3**: the number and `KIND[kind][1](st, n)`, written `5 · X† and f†`. Its title is the node path, which leaves the visible eyebrow "Step 5 · §5 · Σ › Σtop › Σ~".
- **`.meta`**: `st.brief`, muted.
- **The tag**: only for a flagged step (§4.3).
- **The refs line** (the model's `.refs`, here 12.5 px), omitted when it would be empty (the input step):
  - `st.sec`, but only when it starts with `§` and no `READS` name of the step starts with it (so the dagger step reads `§5 (X† and f†) · …`, not `§5 · §5 (X† and f†) · …`);
  - then the names `READS[k][0]` of the step's `reads`, each a `span.ref` with the title `READS[k][1]` (the statement);
  - then the step's readings, each a `span.ref` labelled by its number (`R4`), with the title `Reading R4. <READINGS[r][0]> — the page reads it as: <READINGS[r][1]>`. The readings of a step are `st.reading` (engine) followed by the display-only extras `EXTRA_READINGS = { claim11: ['R1'], lemma14: ['R1'], verify: ['R1'], 'gc-input': ['R2'], saturate: ['R2'] }`, without repeats. R1 and R2 are on no engine step: without these extras they would vanish with the docs' Readings table. R1 is the one-point test of generic fixing (claim11's fact (iii), Definition 5's clauses in lemma14 and in the re-check); R2 is the deg(X) representatives used for SEMI? and CAN?.
  - The R-numbers stay visible because engine strings name them: claim11's fact `(iii) … one fresh point (R1)` and the re-check item `4. GF at x (one fresh point, R1): …`. Wherever ui.js prints such an engine label (the ✓ lists of claim11, lemma14 and verify), each token `R` + digits that is a key of `READINGS` becomes the same `span.ref` with the same title, so every R-number on the page can be hovered.
  - This replaces the bordered reads box (one statement shown, the rest as "also: …"), the line "Reading R4: …" and the docs' Readings table.

### 5.2 Body

1. **Outcome**: always visible, with no heading. It is the step's result in one or two maths lines (`.out`), or a compact certificate (§5.4).
2. **`<details class="sec" data-sec="Inputs">`**: the summary is `Inputs`, plus a `.meta` count. It holds what the step starts from.
3. **`<details class="sec" data-sec="Computed">`**: the summary is `Computed`, plus a `.meta` count.

The rules for the two sections:
- **Open or closed (the model's `sectionOpen`):** both are closed until the user opens one.
  - The choice is remembered by title across steps and examples: once "Computed" is opened, it stays open on every step until closed.
  - Exception: a step whose Outcome is empty opens Computed by default, without recording that in `sectionOpen`. With the table in §5.3 the steps without an Outcome are the `input` step when the definition gave no warnings (so at boot the generator list shows) and unknown kinds.
- **Count (`.meta`):** only for a section that lists orbits: the orbit representatives `reps` (via `listOf(d, 'reps')`), or a generator list `gens` (one generator per orbit). It reads `n orbits` (`1 orbit`), and a truncated list `400 of 1,224 orbits`. Each renderer returns it with its parts, e.g. `{ i, c, o, nc: '1,224 orbits' }`. A section that lists something else (a path f₁, …, fₙ, preimages, φ and ψ, a certificate) has no count. Do not count `details.rep` elements and call them morphisms: ⟨Σ⟩ has infinitely many morphisms, and the list holds one per orbit.
- **An empty section is omitted.**

### 5.3 The per-kind strings

Every visible string of the renderers, new against old. `·` separates the parts of one line; subscripts render through `fmt`.

| kind | Outcome (visible) | Inputs (collapsed) | Computed (collapsed) | sentences that go |
| --- | --- | --- | --- | --- |
| input | the warnings, one per line, with `!`; nothing else (so without warnings the Outcome is empty and Computed opens, §5.2) | orbits table [`orbit`, `dim`, `group`]; label `objects` with the object table; muted `reserved: ⊥₁, ⊥₂`, titled `the collapse points of §4.1` | label `generators`; the morphism list, its entries closed (the current page opens them when there are at most 4; with Computed open at boot that would print every rule table under the definition that is already on screen) | "Reserved collapse points for §4.1: …" (→ the muted Inputs line); "generators, one per orbit" |
| measure | `μ(Σ) = (2, 1) ≮ (1, 1): Theorem 27 (§7)`, or `μ(Σ) = (0, 2) < (1, 1): base case (§3)`, with the node's label for Σ | — | label `objects of ⟨Σ⟩`; the object table; `unused: X, Y` | "Σ: 2 generators."; "objects of ⟨Σ⟩ (sources and targets of generators), one per orbit"; "μ(Σ) = max = …. Compared with (1, 1): smaller, so the base case (§3)." and "… not smaller, so the inductive step, Theorem 27 (§7)."; "declared but unused:" |
| base | `closed: 5 orbits · max |supp f| = 3 ≤ 3 = max |supp X ∪ supp Y|`; or `⟨∅⟩ = ∅` | — | the table [`n`, `new orbits`, `max |supp|`]; `✓ supp(f) ⊆ supp X ∪ supp Y for each f : X → Y`; label `orbits` with the list | "Closed: … orbits; largest |supp(f)| = … ≤ max |supp X ∪ supp Y| = …."; "each supp(f) ⊆ supp X ∪ supp Y (§3), for f : X → Y" |
| split | `Σ_top: 1 generator · Σ_low: 0`, plus ` · ⟨Σ_top⟩ = ∅` when Σ_top = ∅ | — | the table [`generator`, `μ(Xf)`, ``] with cells `(1, 1) = μ(Σ)` or `(0, 2) < μ(Σ)` and a `top`/`low` pill | "μ(Σ) = …." (the Inputs line); "Σtop: n generators; Σlow: …. Σtop = ∅, so ⟨Σtop⟩ = ∅."; the column "compared with μ(Σ)" |
| inclusion | certificate (§5.4), `over Σ` | certificate, `over Σ_top` | `⟨Σ_top⟩ ⊆ ⟨Σ⟩`; its title is the old sentence | "⟨Σtop⟩ ⊆ ⟨Σ⟩: the same morphism and witness; the word is read over Σ." (moved to the title) |
| lemma23b | certificate, `over Σ_top` | certificate, `over Σ~` | `⟨Σ~⟩ → ⟨Σ_top⟩: tags forgotten`; its title is the old sentence | "Tags forgotten: the same F, x and A; the objects become the inner ones." (moved to the title) |
| subst | certificate, `over Σ~` | certificate, `over Δ_X†` | `Δ_X† ⊆ ⟨Σ~⟩`; its title is the old sentence | "Each letter h σ of Δ_X† is replaced by its word over Σ~ (Δ_X† ⊆ ⟨Σ~⟩)." (moved to the title) |
| gamma | `Γ: 7 orbits` | — | `12 compositions t l · t ∈ ⟨Σ_top⟩, l ∈ Σ_low`; the list | "… compositions t l, t ∈ ⟨Σtop⟩, l ∈ Σlow, over every placement."; "Γ: n orbits." becomes the Outcome |
| gamma-prime | `μ(Γ') = (1, 1) < (2, 1) = μ(Σ): IH on Γ'`, or `… ≮ … ✗` | — | label `objects ⌜Xf⌝` with the table; label `generators ⌜id_Xf g⌝` with the list and muted `from X, Y` | "μ(Γ') = … compared with μ(Σ) = …: smaller ✓, so the IH applies to Γ'"; "not smaller ✗" |
| claim25 | certificate, `over Γ` | certificate, `over Γ'` | label `f₁, …, fₙ from the tags` with the list | "the path f1, …, fn, read off the tags"; "Over Γ: f2⋯fn on X1, witness (y0, A)" |
| claim26 | `⟨Γ⟩: 12 orbits` | — | kv [`identities`, `Γ`, `f₁ · untag(h)`]; `✓ |supp| ≤ |supp f₁| + |supp h|`; the list | "each |supp| ≤ |supp f1| + |supp h|" (now a ✓ line) |
| assemble | `⟨Σ⟩: 100 orbits · max |supp f| = 6` | — | kv [`⟨Σ_top⟩`, `⟨Γ⟩`, `⟨Γ⟩⟨Σ_top⟩`]; the list | "Closed: ⟨Σ⟩ has … orbits; largest |supp(f)| = …." |
| nominalise | `μ(Σ~) = μ(Σ) = (1, 1) (Lemma 23(a))` | the table [`object`, `enumerations of supp`, `strong before`]; `Σ |supp X|!·|supp Y|! = N` | label `objects of Σ~` with the table; `1 generator orbit · all strong ✓`; the list | "(the limit is checked before Σ~ is built)"; "every object strong: ✓."; "μ(Σ~) = … compared with μ(Σ) = …: equal (Lemma 23(a))" |
| forget | `⟨Σ_top⟩: 34 orbits` | — | `⟨Σ~⟩: 1,224 orbits ↦ ⟨Σ_top⟩: 34 orbits`; the list | "n orbits of ⟨Σ~⟩ become n orbits of ⟨Σtop⟩ once tags are forgotten."; "Closed: ⟨Σtop⟩ has n orbits." |
| dagger | `K = 1 (Lemma 21)` | — | per object, `{(a)}×A(a) · (r, d) = (1, 1) · X† = {…}`; label `f†` with the table [`generator`, `f†`]; the table [`X†`, `Y†`, `surj(|X†|, |Y†|)`] | "(n elements)"; "K = … (proof of Lemma 21)." |
| round | `6 calls of Theorem 15 · 2 reused` | `E₀ = ⟨Σ⟩≤0: 1 orbit` | `E₀ · Σ: 3 orbits · Δ_X† = {p : p† = id_X†}`; the table [`X†`, `|Δ_X†|`, `Theorem 15`] with cells: the node link, `= <link>` for reuse, `—` for empty; `Δ_X† = ∅ for every X†`; label `Δ_X† for <X†>` with the list | "Δ_X†: those p with p† compared with id_X†: equal."; "same input as" (→ `=`); "empty: no call" (→ `—`); "Every Δ_X† is empty: no call of Theorem 15."; ", n reused results" |
| reuse *(not in the text)* | `result of <link> reused` (`(round k)` when given) | — | — | "Δ_X† equals, as a set of orbits, the input of …; its result is reused." (moved to the tag's title) |
| cut | K: `k + 1 = K = 2: ⟨Σ⟩≤K = ⟨Σ⟩ ✓`; D1 *(not in the text)*: `E₂ = E₁: stop`; growing: `E₂: 5 orbits (+2) · k + 1 = 2 < K = 36` | — | `31 states (h, S) · E₂ = ⟨Σ⟩≤2: 5 orbits · 12 cuts checked`; the table [`word f₁⋯fₙ`, `blocks ∈ Δ_X₁†`, `product ∈ ⟨Δ_X₁†⟩`, `tail ∈ E_k`]; `first 400 of 1,234; all checked` | "…: equal, so ⟨Σ⟩≤K = ⟨Σ⟩ (the text's end); E_K · Σ ⊆ E_K ✓."; "E_k+1 compared with E_k as sets of orbit keys: equal. The rounds stop here (not in the text; see above)."; "…, compared with E_k: grows; …. The rounds go on."; "Cuts checked:"; "shown; all checked" |
| strong-closed | `⟨Σ~⟩: 4 orbits` | — | kv [`rounds`, `K`, `stop`, `max |supp|`], with `stop` written `k + 1 = K` or `E_k+1 = E_k (not in the text)`; the list | "Closed: ⟨Σ~⟩ has n orbits."; "(the text)" |
| gc-input | `one orbit ✓ · strong ✓ · SEMI? ✓ on 3 generators` (or `SEMI? ✗ on 1 of 3`) | the object table; `μ(Δ) = (1, 1) · ⊥₁` | label `SEMI?: x f = x^{X→Y} on #_{supp f ∪ supp Y} X` with the list and the pills `SEMI? ✓/✗` | "the objects form one orbit"; "strong" (both now in the Outcome); "μ(Δ) = …; collapse point …."; "SEMI? per generator: x f compared with x^{X→Y} on …" |
| quotient | `μ(Δ') = (0, 2) < (1, 1) (Claim 10): IH on Δ'` | `⊥₁ · 3 choices of Z` | label `objects X/Z` with the table; label `Δ' = {f/Z}: 3 orbits` with the list and muted `f = …` | "Collapse point …; n choices of Z per generator orbit."; "compared with (r, d) = …: smaller ✓ (Claim 10), so the IH applies to Δ'" |
| claim11 | certificate, `over Δ` (Transfer Lemma or the remaining case, in its title); or `φ₁ not canonical: Lemma 14` (or `g not canonical: Lemma 14`, whichever failed first) | certificate, `over Δ'` | kv [`(X₀, Z)`, `x`, `⌜x⌝ h`] with titles for the old long labels; label `f₁, …, fₙ` with the list; the trace table [`t`, `x_t`, `x_t ∈ #_{supp Z} X_t`]; Transfer case: `x_t ∉ #_{supp Z} X_t for all t ≥ 1: Transfer Lemma`; the remaining case: kv [`i`, `supp_A(x)`, `A₊`, `π`, `f^π`, `z = x^π f₁⋯f_i`, `z g`] (title on `i`: `the least exit index`); `φ₁: CAN? ✓` and `g: CAN? ✗ at p(b)`, each with its list; the ✓ facts | "(X0, Z), the tag of dom h"; "x, the underlying point"; "preimages"; "No t ≥ 1 has …: the Transfer Lemma applies."; "i (least exit)"; "(fails at …)" (→ `at`); "A morphism is not canonical: Lemma 14's proof is applied to it (next step)."; "Over Δ (Transfer Lemma)" and "Over Δ (the remaining case)" (→ title) |
| claim12 | `N = 205,115` | — | kv [`M'`, `N'`, `N_Δ`], titled `orbits of ⟨Δ'⟩`, `largest |supp| in ⟨Δ'⟩` and `largest |supp| in Δ`; `N = 2N_Δ + (M' − 1)(2N' + 4N_Δ) + N' + 2N_Δ = 2·5 + 5397·(2·9 + 4·5) + 9 + 2·5 = 205,115` | "M' = orbits of ⟨Δ'⟩", "N' = largest |supp| in ⟨Δ'⟩" and "N_Δ = largest |supp| in Δ" (the long kv labels, now titles) |
| saturate | closed: `⟨Δ⟩: 7 orbits · all canonical · max |supp| = 3 ≤ N = 16`; a failure: certificate-like, `not canonical` (red) with `x φ = p(c) ≠ p(b) = x^{X→Y} at x = p(a): Lemma 14` and the morphism | — | the table [`n`, `new orbits`, `max |supp| vs N`, `CAN?`]; label `orbits of ⟨Δ⟩` with the list | "Closed: ⟨Δ⟩ has …; every new morphism canonical; largest |supp| = … ≤ N = …."; "at x = …. Lemma 14's proof is applied to it."; "compared with N" (header) |
| lemma14 | `Step 1: x₀ψ = p(c) ∈ #_∅ dom ψ: trap`, or `… ∉ … : leak`; then `Definition 5 at (x₀, supp dom ψ): trap ✓ leak ✗`, with READINGS R9 as its title; then the certificate, `trap` or `leak` | the morphism φ; `x = p(a) (CAN?)`; `x φ = p(c) ≠ p(b) = x^{X→Y}` | Step 2: `Step 2: φ : X → Y, X ≠ Y`, then kv [`β`, `π`, `e`, `g = φ^π⋯φ^π^(e−1)`, `B = supp_X(x)`, `g_B`, `y₀ = x^{X→Y}`], `y₀ g_B = x ✓`, and label `ψ = g_B φ` with the list. Step 1 alone: `Step 1: φ an endomorphism · ψ = φ, x₀ = x`. Then label `SEMI?` with the ✓ list | "Step 1 on ψ: x0 ψ = …, compared with #∅ dom ψ: in it, so a trap." (and "not in it, so a leak"); "Definition 5 at (x0, supp(dom ψ)), both clauses: trap ✓, leak ✗; the label is Step 1's (R9)."; "e (order of π)" (→ `e`, titled `the order of π`); "SEMI?, where the proof uses it"; "(from CAN?)"; "Lemma 14 gives" |
| verdict | closed: `⟨Σ⟩ is orbit-finite: 4 orbits · max |supp f| = 2 ≤ 4`, with the bound's source as the title of `4`; trap or leak: `⟨Σ⟩ is orbit-infinite (Lemma 6): a trap` and the certificate; open: `not finished: <reason>`; error: `internal check failed: <reason>` | — | closed: label `orbits` with the list and their words | "largest |supp(f)| = …; bound: … (…)." (rewritten); "the orbits, with a word each" (→ `orbits`); "Not finished within the limit"; "A bug in the page, not a verdict." (→ the title of the error line); the stats row "nodes", "IH calls", "depth", "steps", "time" (a measurement: → the title of the `done` progress line, §3.4) |
| verify *(not in the text)* | trap or leak: `re-check ✓ · concrete check ✓`, titled `checked in 2 ms`; closed: `re-check ✓`, titled `checked in 2 ms; the concrete check runs for traps and leaks only`; a failure: `re-check ✗ check failed` in red, titled `a bug in the page, never a verdict` | — | headings `Re-check ✓` and `Concrete check ✓`, each titled with its `trust` string, followed by its item list (verify.js's labels, unchanged); `Lemma 6's growth`, titled `F_n = f₁⋯fₙ, each f_i a copy of f renamed outside A`, with its table [`n`, …], [`|supp(F_n) ∖ A|`, …] | the visible trust lines "independent of the engine's recursion, …" and "shares only the parser" (→ titles); "n items, all ✓"; "checked in n ms" (→ the Outcome's title); "A failed check is a bug in the page, never a verdict."; "shares only the parser; it runs for traps and leaks"; the visible "F_n = f1⋯fn, …" line (→ title) |
| error | `internal check E3 failed: <message> (<where>)` in red, titled `a bug in the page, not a verdict` | — | — | "Internal check … failed" as an h2; "This is a bug in the page, not a verdict." |
| any other kind | — | — | `<details>` `data`, with the JSON | "the step's data" (→ `data`) |

Two rendering failures stay, shortened: `could not show this step: <message>` (was "This step could not be shown: …"). The empty detail shows nothing; "Computing the first step…" and "Load an example, or press Load." go.

### 5.4 Shared pieces, made compact

- **Certificate (`certHTML`)**: the old eyebrow plus kv table of 9 rows becomes 3–4 lines in `.cert` (red left rule):
  1. the label `trap` (red, weight 600) and the title text, e.g. `over Σ_top`;
  2. `f : A(b) → A(b) · x = p(a) · x f = p(c) · A = {b} · supp f = {a, b, c, d}` (mono, wrapping at ` · `);
  3. the word over the input, `t(b,d) t(d,c) t(c,a) t(a,b)`, then muted `4 letters` and `Copy`. Below it, the local word, only when it differs and the certificate is not the top one: muted `here:` followed by the word, its length and its own `Copy` (both through `wordHTML`, as now, so neither Copy is lost).
  4. `found at step 13` (a step link).

  Then the morphism's rows, in a collapsed `details.rep`.
  - The kv labels "morphism", "type", "supp", "witness x", "x f", "A", "word here", "word over the input" and "found at" go, and the eyebrow "Certificate" goes.
  - The certificate morphism's name, "the trap"/"the leak" as serial.js sends it, is shown as `f`: `certHTML` writes `f` on line 2 and passes `Object.assign({}, m, { name: 'f' })` to the collapsed `details.rep`. This is done in ui.js, not in serial.js: the recorded fixtures (del.json, tab.json) contain "the trap"/"the leak", so a serial.js change would show `f` in the engine build and "the leak" in the fixture build.
- **Morphism list (`morphList` / `morphSummary`)**:
  - The summary holds the name (mono), the muted mono `: X → Y`, and the pills `top`/`low`, `canonical`/`not canonical` and `semi-canonical`/`not semi-canonical`, only when the step sets them.
  - Then the muted `supp {b, c}`, then the word head, muted mono, only when it differs from the name.
  - The pills `loop` (now the summary's title, `loop`) and `length n` (now in the body's word line) go.
  - The body (opened on demand, as now) holds the rows and `word over the input: … n letters Copy`. `points` and `image` stay. The kv rows `type` and `supp` go, as the summary has them.
- **Small strings**:
  - `∅` replaces "none", "no rows" and "no items".
  - `…` replaces "loading…", as `<span class="small loading">…</span>`, so that tests wait for `.loading` to go rather than for a text.
  - `first 400 of N` and `first N` stay.
  - `worker ended` replaces "the worker was ended; Load again to open lists".
  - `Copy`, `Copied` and `select and copy` stay.
  - `not available` stays.
- **Tables** take the model's style: th 500 weight, muted, no uppercase, 13.5 px.

---

## 6. What happens to the other parts

### 6.1 Options: random settings, per-step pause and batch, all in one collapsed `<details id="opts">`

- **Summary:** `Options`, with no `.meta`. (A `pause after 20 s` there would be a standing note about a setting; the pause announces itself when it happens, §3.4.)
- **Body:** three small grids, each with a muted 12.5 px label line. The ids stay, so the hot snapshot's `FIELDS` and the tests keep working. Label texts stay verbatim inside this closed section.
  1. `#o-time`: label `seconds per step before pausing`.
  2. Label `random example`, then:
     - `kind` (`monoid on Q` / `category`);
     - `seed`, with the title `the same seed and settings give the same example`;
     - `orbits of Q, at most`, `dim Q, at most`, `generators, at most` and `atoms per generator, at most`;
     - `skip generators that are traps or leaks`.
     The dice (§2.1) uses these. The "Draw and load" button goes.
  3. Label `batch`, then:
     - `examples` and `seconds per example`;
     - `Run a batch`, titled `Run each draw to the end with the settings above, from the seed above; click a row to step through it`;
     - `Stop`, which keeps its id `#b-stop` (the run's Stop is `#b-halt`, §1).
     Then `#b-msg`, one status line: `running…`, or `batchSummary()` as now (`10 of 20: 1 closed, 5 trap, 0 leak, 4 open, 0 error · check failures: 0`), followed by ` · done` or ` · stopped` instead of ". Done." and " Stopped.", or `error: …`. Then `#b-table`, with its columns and row titles unchanged.
- It is closed at every width. The script no longer opens or closes panels by width.
- **Gone:**
  - "Seeds are deterministic: the same seed and settings give the same example." (→ the seed's title);
  - "Loaded seed N (n unusable seeds skipped). The seed field moved on, so the next draw is new.";
  - "Runs each draw to the end with the random settings above, from the seed above. Click a row to step through it." (→ the title of Run a batch);
  - the batch's "Done." and "Stopped." (→ ` · done`, ` · stopped`).
- **A batch row click** loads that draw as now (step 1 only). Its definition starts with the random header line. The `showNote` call with "Random monoid, seed N" and "batch result: …" goes. The row's own title keeps the result and where it stopped.

### 6.2 Example note, verdict panel, header, help lines: removed

- **The example note panel** (`#exnote-panel`: title, "Expected: …", "heavy · …", "Path: …", where and note) goes. The chip's title carries where and the expected answer. Path and note stay only as data in examples.js.
- **The verdict panel** (`#vpanel`) goes. The verdict chip (§3.3), the verdict and checks steps (§5.3) and the progress line (§3.4) carry its content. Its D1 lines go to the chip's title and the pill and tag marks (§4.3).
- **The header** goes: the eyebrow "MT26 · Theorem 7, run as a recursion" (→ the refs line), the h1 (→ the two h2), and the lead (the claude:search meta keeps the description).
- **The controls' help line** goes: "← → move between steps; → on the last one computes the next. Next step pauses after the seconds above; Run to the end goes on until a verdict or Stop. The syntax is at the bottom of the page." The key hints are now in the titles of ◂ and Next.

### 6.3 Syntax help: kept, collapsed

`<details id="syntax"><summary>Syntax</summary>` holds the current `pre.dsl-ex`, verbatim (it becomes `pre.syntax`), and the current paragraph verbatim as `p.small`. It is closed by default. The heading "Writing a definition" becomes the summary `Syntax`.

### 6.4 The docs section: removed

| part | what happens |
| --- | --- |
| "The procedure" (heading and paragraph) | removed; condensed into the title of `Theorem 7` in the refs line (§2.2) |
| "Traps and leaks (Definition 5)" (two paragraphs) | removed; Definition 5 goes into the title of `Definition 5` in the refs line and into line 3 of the trap or leak verdict chip's title; "Either makes ⟨Σ⟩ orbit-infinite (Lemma 6)" goes into the title of `Lemma 6` |
| "Readings" (heading, intro sentence, 12-row table) | removed; each reading goes into the title of an `R`-number ref on the steps that use it (§5.1): R3–R12 through the engine's `st.reading` (R9 on the verdict step), R1 and R2 through `EXTRA_READINGS`. All twelve stay reachable. `READINGS` stays in ui.js as data |
| "Writing a definition" | kept, collapsed, as Syntax (§6.3) |

---

## 7. Every visible string that remains

Outside closed `<details>`, titles, inputs and the definition:

- `#inPanel`:
  - `Orbit-finiteness`, `of ⟨Σ⟩`;
  - `MT26: Theorem 7, Definition 5, Lemma 6` (and `fixture build` on that build only);
  - the 14 chip labels of §2.3;
  - the gutter numbers and `…`;
  - the summaries `Options` and `Syntax`.
- `#runbar`:
  - `Steps`, the μ ladder (`Σ (2, 1) › …`, `… ›`), and `5 / 18`;
  - `◂` (an icon), `Next` / `Continue` / `Load`, `Stop`;
  - the verdict chip: `?`, `…`, `N orbit(s)`, `trap`, `leak`, `open`, `!`, and the suffix ` !`;
  - the progress line strings of §3.4.
- `#tree`:
  - `Input` and `Verdict`; the node line parts (`▾`/`▸`, `§n`, the label and sub, `(r, d)`);
  - the meta words `running`, `paused`, `closed`, `cached`, `trap`, `leak`, `open`, `error`, with ` · <brief>` and ` · n calls`, and `reused`;
  - the pill numbers and kind labels of §4.2, and the pending pill labels `next`, `…`, `paused`, `stopped`.
- `#detail`:
  - the h3 (`n · <kind title>`), the brief, `not in the text`, the refs line (section, READS names, `R`-numbers);
  - the Outcome strings of §5.3;
  - the summaries `Inputs` and `Computed`, with `n orbits` where they list orbits;
  - the certificate lines of §5.4 (`trap`/`leak`, `over …`, `n letters`, `Copy`, `found at`, `here:`), and the morphism summaries.
- `#dock`: the progress text, `Continue`, `Stop`.

Inside closed `<details>`:
- the Options labels of §6.1 and the batch status line;
- the Syntax pre and paragraph;
- the Inputs and Computed contents of §5.3.

## 8. Every visible string that goes

Each line gives the current string and where its content goes, if anywhere.

**Header**
- "MT26 · THEOREM 7, RUN AS A RECURSION" (→ the refs line).
- "Orbit-finiteness, step by step" (h1; → the h2 `Orbit-finiteness`).
- "Decides whether ⟨Σ⟩ is orbit-finite by running the proof of Theorem 7 (induction on the Morley's μ(Σ)); it answers with the orbits of ⟨Σ⟩ or a trap or a leak, each with a word over the input, and re-checks the answer." (→ the meta description only).
- "Fixture build: recorded engine streams replayed …" (→ the title of the `fixture build` tag).

**Library**
- "EXAMPLES".
- The group headings:
  - "§1–§2: traps and leaks";
  - "§3: the base case";
  - "§4: generically canonical";
  - "§5: strong objects";
  - "§6: nominalisation";
  - "§7: low generators";
  - "Not in the notes: Claim 11".
- The 14 titles: "del_a on 𝔸 ⊔ {⊥}", "const_a", "h_a", "transpositions (a b)", "g_abc : {a, b} → {b, c}", "t_ab : 𝔸 ∖ {a} → 𝔸 ∖ {b}", "the §4 running example", "{del_a, const_a}", "s and e_bc on 𝔸^(2) ⊔ {⊤}", "𝔸^(2) → (𝔸 choose 2)", "𝔸 ∖ {a, b}, not strong", "q_abc on 𝔸^(2)", "d_a: a ↦ ⊥ (Transfer case)", "d_ab: a ↦ (a, b) (remaining case)" (→ chip labels and titles).
- The 14 expect lines, e.g. "leak del_a, (a, ∅)" (→ chip titles).
- "heavy, about 3–4 min" and "heavy, stops at a limit after about 3 min" (→ chip titles and a dashed border).
- "No library in this build."

**Random and batch panels**
- "RANDOM EXAMPLE".
- "Draw and load" (→ the dice).
- "Seeds are deterministic: …" (→ the seed's title).
- "Loaded seed …".
- "No usable draw in 400 seeds; loosen the settings." (→ the progress line `no usable draw in 400 seeds`).
- "Random draws need the engine build (this is the fixture build)." (→ the dice's title).
- "BATCH" (→ the label `batch` inside Options).
- "Runs each draw to the end …" (→ the title of Run a batch).
- "…. Done." and "Stopped." (→ ` · done`, ` · stopped`).

**Editor and controls**
- "Q, THE OBJECTS AND THE GENERATORS" (→ the textarea's aria-label only).
- "Load" (→ Next's `Load` state).
- "Next step ▸" (→ `Next`).
- "Run to the end ▸▸" (→ the verdict chip `?`).
- "Continue for N s" (→ the label `Continue`, with `Continue for N s (→)` as its title).
- The help line "← → move between steps; …".

**Status line (`#status`)**
- "reading the definition…" (kept, in `#progress`).
- "running to the end… t · step n".
- "computing step n… t".
- "paused: step n ran past t. Continue, or Stop.".
- "stopped during step n; the worker was ended. Load starts again.".
- "stopped during step n. Next step or Run to the end resumes it.".
- "finished: n steps.".
- "n steps computed. Next step computes the next one."
- All are replaced by §3.4.

**Example note**
- "Expected: …", "· heavy: …", "Path: …", and the where/note sentences.
- For random draws, "Random monoid, seed N" and "batch result: …".

**Verdict panel**
- "No verdict yet" with "n steps, n nodes".
- "Next step computes step n; Run to the end goes on to the verdict."
- "The verdict is step n; the checks are step m."
- "Checks: not run yet (the next step runs them)."
- "No checks: there is no answer to check."
- "The definition was not run" (→ the red progress line and `!`).
- "Stopped by an error".
- "⟨Σ⟩ is orbit-finite: n orbits" as an h2, and "⟨Σ⟩ is orbit-infinite (Lemma 6): a trap" as an h2 (both → the verdict step's Outcome and the chip's title).
- "Not finished within the limit".
- "Internal check failed".
- "A bug in the page, not a verdict."
- The stats row.
- "Lemma 21: stopped at round k (not in the text, see step n)." (→ the marks of §4.3).
- The live block:
  - "Running to the end", "Reading the definition", "Computing step n";
  - "no report from the worker for t (one long computation; Stop is available)" (→ ` · no report for t`);
  - "stopping…".
- The halted block:
  - "Paused: step n ran past t";
  - "Continue gives it t more; Stop keeps the steps so far.";
  - "Stopped during step n";
  - "The worker did not answer, so it was ended. The steps so far stay; their lists can no longer be opened. Load starts again.";
  - "Next step or Run to the end resumes it.".

**Tracker**
- "μ along the IH calls" (→ the ladder's title).
- "no call yet".
- "step n of m so far" (→ `n / m`).
- "the definition as read".
- "pending".
- "Load an example, or press Load." and "No steps.".
- "computing…" and "stopping…" (→ `…`).
- "depth n" (→ the title).
- "n calls inside" (→ ` · n calls`).
- "same input as …" (→ `reused`, with this as its title).
- The `.thm` text "Theorem n · origin · ⊥" (→ the label's title).
- The bordered status pills (→ the meta words).
- The briefs under the dots (→ pill titles and the detail's meta).
- The tracker's own `◂ step n of m ▸` navigation: `#b-prev` moves into the run bar; the `▸` button `#b-fwd` goes (Next does the same, and → presses it).

**Detail**
- The eyebrow "Step n · § · path" (→ the h3 and its title).
- The reads box with its statement and "also: …" (→ the refs line's titles).
- "Reading Rn: …" (→ the title of the `Rn` ref in the refs line).
- The amber box with the D1 text (→ the `not in the text` tag's title).
- The eyebrows "INPUTS", "COMPUTED" and "OUTCOME" (→ the summaries `Inputs` and `Computed`; Outcome has no heading).
- "This step could not be shown:" (→ `could not show this step:`).
- "Computing the first step…".
- The per-kind sentences listed in the last column of §5.3.
- The certificate's labels (§5.4).
- The `loop` and `length n` pills.
- "none", "no rows", "no items" and "loading…".
- "the worker was ended; Load again to open lists".

**Runbar (fixed)**
- "paused: step n ran past t · Continue is beside the definition", and the running variants (→ `#dock`, §3.5).

**Docs**
- "The procedure" and its paragraph.
- "Traps and leaks (Definition 5)", its two paragraphs, and "Either makes ⟨Σ⟩ orbit-infinite (Lemma 6).".
- "Readings", "Where the text is not effective, the page reads it as follows; each step names the reading it uses.", and the table with its header "where the text is not effective" / "the page's reading" and rows R1–R12 (→ the `Rn` refs of §5.1; R1 and R2 through `EXTRA_READINGS`).

**Verdict step and checks step** (besides the per-kind sentences)
- The stats row of the verdict (→ the title of the `done` progress line).
- "checked in n ms" and the muted "concrete check —" (→ the title of the checks Outcome).

**Input step**
- "Reserved collapse points for §4.1: ⊥₁, ⊥₂." in the Outcome (→ a muted `reserved: ⊥₁, ⊥₂` inside Inputs).
- "Writing a definition" (→ `Syntax`).

---

## 9. Styles

### 9.1 Copied from the model, verbatim apart from renamings

- **The variables** (light, with the two dark rules: `prefers-color-scheme: dark` on `:root:not([data-theme="light"])`, and `:root[data-theme="dark"]`):
  - light: `--bg #f3f5f8; --surface #ffffff; --ink #18202c; --muted #5b6676; --line #d6dce5; --accent #2d55c8; --accent-soft #e6ecfb; --yes #17794a; --yes-soft #e2f4ea; --no #b3261e; --no-soft #fbe6e4; --unk #8a5a00; --unk-soft #fbf0d9`, with the model's `--font-body` and `--font-mono`, and `color-scheme: light`;
  - dark: `--bg #12161d; --surface #1a2029; --ink #e5e9f0; --muted #9aa5b5; --line #2e3744; --accent #8aa8ff; --accent-soft #232d44; --yes #5fd39a; --yes-soft #173327; --no #ff8a80; --no-soft #3a1d1b; --unk #f0c062; --unk-soft #3a2f17; color-scheme: dark`.
  - Keep ours for the rule highlights: light `--hl1 #fff0a3; --hl2 #dbe5ff; --hl3 #ecdcff`, dark `--hl1 #4b4219; --hl2 #263559; --hl3 #3a2a55`.
  - Rename everywhere: `--panel` → `--surface`, `--finite` → `--yes`, `--infinite` → `--no`, `--open` → `--unk`, `--body` → `--font-body`, `--mono` → `--font-mono`. `--display` is dropped.
- **Base:** `* { box-sizing: border-box }`, `html, body { margin: 0 }`, `body` (15 px, line-height 1.5), `main`, and the 980 px breakpoint.
- **Panels:** `.panel` (10 px radius, padding 16 px 18px 20 px, flex column, gap 14 px; not the dimming `.active`/`.inactive`/`.cover`), `.panel h2` (19 px, 600), `.panel h2 .amb` (400, muted, 16 px, margin-left 4 px), `.head`, `.head h2`, `.acts`, `.act`, `.act:hover`, `.act .ico`, and `.refs` (with `.refs .ref` styled like the model's `.refs a`).
- **Chips:** `.examples`, `.chip`, `.chip:hover`, `.chip.sel`, and the focus-visible rule.
- **Inputs:** `textarea` and `input[type=text]`; `.lined`, `.lined:focus-within`, `.gutter` and `.lined textarea`.
- **The verdict chip:** `.vchip`, `.vchip:hover`, `.vchip:disabled`, `.vchip.yes`, `.no`, `.unk` and `.err`, and their hover rule.
- **The rest:** `.progress` (both rules), `details`, `summary`, `summary .meta`, `.body`, `.small`, `.scroll`, the table rules, `.err`, the reduced-motion rule, `html { touch-action: manipulation }`, the `pointer: coarse` font rule, and the `max-width: 560px` block (panel padding 14 px 12px 18 px; `.acts` margin-right −4 px).

The rules named above, as the model has them (read from the artifact on 2026-12-17; only `main`'s columns, the `.refs a` → `.refs .ref` renaming and the dropped model-only selectors differ), so that the implementer need not open the artifact:

```css
:root {
  --bg: #f3f5f8; --surface: #ffffff; --ink: #18202c; --muted: #5b6676; --line: #d6dce5;
  --accent: #2d55c8; --accent-soft: #e6ecfb;
  --yes: #17794a; --yes-soft: #e2f4ea; --no: #b3261e; --no-soft: #fbe6e4; --unk: #8a5a00; --unk-soft: #fbf0d9;
  --font-body: "IBM Plex Sans", system-ui, -apple-system, "Segoe UI", sans-serif;
  --font-mono: "IBM Plex Mono", ui-monospace, "SFMono-Regular", Menlo, monospace;
  color-scheme: light;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --bg: #12161d; --surface: #1a2029; --ink: #e5e9f0; --muted: #9aa5b5; --line: #2e3744;
    --accent: #8aa8ff; --accent-soft: #232d44;
    --yes: #5fd39a; --yes-soft: #173327; --no: #ff8a80; --no-soft: #3a1d1b; --unk: #f0c062; --unk-soft: #3a2f17;
    color-scheme: dark;
  }
}
:root[data-theme="dark"] {
  --bg: #12161d; --surface: #1a2029; --ink: #e5e9f0; --muted: #9aa5b5; --line: #2e3744;
  --accent: #8aa8ff; --accent-soft: #232d44;
  --yes: #5fd39a; --yes-soft: #173327; --no: #ff8a80; --no-soft: #3a1d1b; --unk: #f0c062; --unk-soft: #3a2f17;
  color-scheme: dark;
}
* { box-sizing: border-box; }
html, body { margin: 0; }
body { background: var(--bg); color: var(--ink); font-family: var(--font-body); font-size: 15px; line-height: 1.5; }
main { display: grid; grid-template-columns: minmax(320px, 5fr) minmax(0, 7fr); gap: 16px; padding: 20px 20px 40px; max-width: 1560px; margin: 0 auto; align-items: start; }
@media (max-width: 980px) { main { grid-template-columns: minmax(0, 1fr); } }
.panel { position: relative; background: var(--surface); border: 1px solid var(--line); border-radius: 10px; padding: 16px 18px 20px; display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.panel h2 { margin: 0; font-size: 19px; font-weight: 600; }
.panel h2 .amb { font-weight: 400; color: var(--muted); font-size: 16px; margin-left: 4px; }
.examples { display: flex; flex-wrap: wrap; gap: 6px; }
.chip { font: inherit; font-size: 13px; border: 1px solid var(--line); background: var(--bg); color: var(--ink); border-radius: 99px; padding: 3px 10px; cursor: pointer; }
.chip:hover { border-color: var(--accent); }
.chip.sel { border-color: var(--accent); background: var(--accent-soft); color: var(--accent); font-weight: 600; }
.head { display: flex; align-items: flex-start; gap: 12px; }
.head h2 { flex: 1 1 auto; min-width: 0; }
.acts { flex: none; display: flex; gap: 2px; margin: -5px -8px 0 0; position: relative; z-index: 6; }
.act { width: 32px; height: 32px; padding: 0; display: grid; place-items: center; border: 1px solid transparent; border-radius: 8px; background: transparent; color: var(--muted); cursor: pointer; }
.act:hover { background: var(--accent-soft); color: var(--accent); }
.act .ico { width: 19px; height: 19px; }
.chip:focus-visible, button:focus-visible, textarea:focus-visible, input:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
textarea, input[type="text"] { font-family: var(--font-mono); font-size: 14px; color: var(--ink); background: var(--bg); border: 1px solid var(--line); border-radius: 6px; padding: 8px 10px; width: 100%; resize: vertical; }
.lined { display: flex; align-items: stretch; background: var(--bg); border: 1px solid var(--line); border-radius: 6px; overflow: hidden; }
.lined:focus-within { outline: 2px solid var(--accent); outline-offset: 1px; }
.gutter { flex: none; min-width: 2.4em; padding: 8px 8px 8px 6px; text-align: right; font-family: var(--font-mono); font-size: 14px; line-height: 22px; color: var(--muted); background: var(--surface); border-right: 1px solid var(--line); user-select: none; white-space: pre; }
.lined textarea { border: 0; border-radius: 0; background: transparent; line-height: 22px; padding: 8px 10px; resize: none; overflow-x: auto; overflow-y: hidden; white-space: pre; }
.lined textarea:focus-visible { outline: none; }
.refs { position: relative; z-index: 6; margin: -10px 0 0; font-size: 12px; color: var(--muted); width: fit-content; }
.vchip { font: inherit; font-weight: 600; font-size: 19px; line-height: 1; min-width: 50px; height: 34px; padding: 0 10px; border-radius: 99px; border: 1.5px solid var(--accent); background: var(--surface); color: var(--accent); cursor: pointer; transition: background .15s, color .15s, border-color .15s; }
.vchip:hover { background: var(--accent-soft); }
.vchip:disabled { cursor: progress; }
.vchip.yes { background: var(--yes); border-color: var(--yes); color: var(--surface); }
.vchip.no { background: var(--no); border-color: var(--no); color: var(--surface); }
.vchip.unk { background: var(--unk); border-color: var(--unk); color: var(--surface); }
.vchip.err { background: var(--no-soft); border-color: var(--no); color: var(--no); }
.vchip.yes:hover, .vchip.no:hover, .vchip.unk:hover { filter: brightness(1.08); }
.progress { min-height: 0; text-align: right; font-size: 13px; color: var(--muted); font-variant-numeric: tabular-nums; }
.progress:empty { display: none; }
details { border-top: 1px solid var(--line); padding-top: 8px; }
summary { cursor: pointer; font-weight: 600; font-size: 14.5px; }
summary .meta { font-weight: 400; color: var(--muted); font-size: 13px; margin-left: 6px; }
.body { padding: 8px 0 4px; display: flex; flex-direction: column; gap: 8px; }
.body p { margin: 0; }
.body ul { margin: 0; padding-left: 20px; }
.small { font-size: 13px; color: var(--muted); }
.scroll { overflow-x: auto; }
table { border-collapse: collapse; font-size: 13.5px; }
th, td { border-bottom: 1px solid var(--line); padding: 4px 8px; text-align: left; vertical-align: middle; white-space: nowrap; }
th { font-weight: 500; color: var(--muted); }
td.num { font-variant-numeric: tabular-nums; text-align: right; font-family: var(--font-mono); font-size: 13px; }
.err { color: var(--no); font-weight: 500; }
@media (prefers-reduced-motion: reduce) { .panel, .vchip { transition: none; } }
html { touch-action: manipulation; }
@media (pointer: coarse) { textarea, input[type="text"], .gutter { font-size: 16px; } }
@media (max-width: 560px) {
  .panel { padding: 14px 12px 18px; }
  .acts { margin-right: -4px; }
}
```

The model's `syncGutter` (§2.4), verbatim apart from the ids (`#dsl`, `#gutter`):

```js
function syncGutter(pad = false) {
  const ta = $('dsl');
  if (pad && ta.value && !ta.value.endsWith('\n')) ta.value += '\n';
  const lines = ta.value.split('\n'); if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop();
  const n = Math.max(1, lines.length);
  ta.rows = n + 1;
  ta.style.height = '';
  const bar = ta.offsetHeight - ta.clientHeight; // a horizontal scrollbar, if long lines need one
  if (bar > 0) ta.style.height = (ta.offsetHeight + bar) + 'px';
  ta.scrollTop = 0;
  $('gutter').textContent = [...Array.from({ length: n }, (_, i) => i + 1), '…'].join('\n');
}
```

### 9.2 New rules, in the model's idiom

```css
.examples { gap: 6px 14px; }                      /* between groups */
.cgroup { display: flex; flex-wrap: wrap; gap: 6px; }
.chip.heavy { border-style: dashed; }
.chip sub, .sp sub, .trow sub { font-size: 75%; line-height: 0; }
.lined { max-height: calc(24 * 22px + 18px); overflow-y: auto; }

.runbar { position: sticky; top: 0; z-index: 7; background: var(--surface); margin: -16px -18px 0; padding: 14px 18px 8px;
  border-bottom: 1px solid var(--line); border-radius: 10px 10px 0 0; display: flex; flex-direction: column; gap: 8px; }
.ctl { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.ctl .grow { flex: 1 1 auto; }
.where { font-size: 13px; color: var(--muted); font-variant-numeric: tabular-nums; white-space: nowrap; align-self: center; }
button.next, button.stop { font: inherit; font-size: 15px; font-weight: 600; height: 34px; padding: 0 16px; border-radius: 99px; cursor: pointer; }
button.next { min-width: 92px; border: 1.5px solid var(--accent); background: var(--accent); color: var(--surface); }
button.next:hover { filter: brightness(1.08); }
button.next:disabled { background: var(--surface); color: var(--muted); border-color: var(--line); cursor: default; filter: none; }
button.stop { border: 1.5px solid var(--no); background: var(--surface); color: var(--no); }
button.stop:hover { background: var(--no-soft); }
.progress { text-align: right; }
.progress.err { color: var(--no); text-align: left; }
.progress .late { color: var(--unk); }
#runPanel.stale .tree, #runPanel.stale .detail { opacity: .45; }

.tree { display: flex; flex-direction: column; gap: 2px; max-height: min(50vh, 480px); overflow-y: auto; overscroll-behavior: contain; }
.trow { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 8px; padding: 3px 6px; border-radius: 6px; font-size: 14px; min-width: 0; }
.trow.cur { background: var(--bg); }
.trow .tog { width: 14px; padding: 0; border: 0; background: none; color: var(--muted); font-size: 11px; cursor: pointer; }
.trow .tog.none { visibility: hidden; cursor: default; }
.trow .sec { color: var(--muted); font-size: 12.5px; }
.trow .lab { font-weight: 600; overflow-wrap: anywhere; }
.trow .lab .sub2 { font-weight: 400; color: var(--muted); }
.trow .mu { font-family: var(--font-mono); font-size: 12.5px; color: var(--muted); white-space: nowrap; }
.trow .meta { font-size: 13px; color: var(--muted); }
.meta.running { color: var(--accent); } .meta.closed, .meta.cached { color: var(--yes); }
.meta.trap, .meta.leak, .meta.error { color: var(--no); } .meta.paused, .meta.open { color: var(--unk); }

.sp { font: inherit; font-size: 12.5px; line-height: 1.55; padding: 0 8px; border: 1px solid var(--line); border-radius: 99px;
  background: var(--bg); color: var(--ink); cursor: pointer; white-space: nowrap; font-variant-numeric: tabular-nums; }
.sp .n { color: var(--muted); margin-right: 4px; }
.sp:hover { border-color: var(--accent); }
.sp.closed { border-color: var(--yes); color: var(--yes); }
.sp.raise { border-color: var(--no); color: var(--no); }
.sp.err { border-color: var(--no); color: var(--no); background: var(--no-soft); }
.sp.nit { border-style: dashed; border-color: var(--unk); color: var(--unk); background: var(--unk-soft); }
.sp.sel { border-color: var(--accent); background: var(--accent-soft); color: var(--accent); font-weight: 600; }
.sp.sel .n { color: inherit; }
.sp.pending { border-style: dashed; color: var(--muted); cursor: default; }
.sp.pending.running { border-color: var(--accent); color: var(--accent); }
.sp.pending.paused { border-color: var(--unk); color: var(--unk); }
@media (prefers-reduced-motion: no-preference) { .sp.pending.running { animation: pulse 1.1s ease-in-out infinite; } }
@keyframes pulse { 0%, 100% { box-shadow: 0 0 0 0 var(--accent-soft); } 50% { box-shadow: 0 0 0 4px var(--accent-soft); } }

.detail { border-top: 1px solid var(--line); padding-top: 12px; display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.dh { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 10px; }
.dh h3 { margin: 0; font-size: 17px; font-weight: 600; }
.dh .meta { color: var(--muted); font-size: 13px; }
.detail .refs { margin: -6px 0 0; font-size: 12.5px; }
.tag { font-size: 12px; padding: 0 7px; border-radius: 99px; border: 1px solid var(--line); color: var(--muted); white-space: nowrap; cursor: help; }
.tag.nit { border-color: var(--unk); background: var(--unk-soft); color: var(--unk); font-weight: 600; }
.out { display: flex; flex-direction: column; gap: 4px; overflow-x: auto; }
.cert { border-left: 3px solid var(--no); padding-left: 10px; display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.cert .lbl { color: var(--no); font-weight: 600; }
.cert .pts { font-family: var(--font-mono); font-size: 13px; overflow-wrap: anywhere; }
details.sec > .body { overflow-x: auto; }

.dock { position: fixed; left: 0; right: 0; bottom: 0; z-index: 10; display: flex; gap: 10px; align-items: center; background: var(--surface);
  border-top: 1px solid var(--line); box-shadow: 0 -4px 14px rgba(0,0,0,.10); font-size: 13px; color: var(--muted);
  padding: 6px max(16px, env(safe-area-inset-right, 0px)) calc(6px + env(safe-area-inset-bottom, 0px)) max(16px, env(safe-area-inset-left, 0px)); }
.dock .t { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-variant-numeric: tabular-nums; }
.dock button.next, .dock button.stop { height: 30px; font-size: 13.5px; padding: 0 12px; min-width: 0; }
body.has-dock { padding-bottom: 52px; }

#opts .grid { display: grid; grid-template-columns: 1fr auto; gap: 6px 10px; align-items: center; font-size: 13px; color: var(--muted); }
#opts .lbl { font-size: 12.5px; color: var(--muted); margin: 8px 0 4px; }
#opts input[type=number] { width: 70px; font: inherit; font-family: var(--font-mono); padding: 3px 6px; border: 1px solid var(--line); border-radius: 6px; background: var(--bg); color: var(--ink); }
#opts select { font: inherit; padding: 3px 4px; border: 1px solid var(--line); border-radius: 6px; background: var(--bg); color: var(--ink); }
pre.syntax { margin: 6px 0; background: var(--bg); border: 1px solid var(--line); border-radius: 6px; padding: 8px 10px; overflow-x: auto; font-size: 12.5px; line-height: 1.45; }

/* the model's summary rule (600, 14.5 px) is meant for section summaries; morphism rows keep their own weight */
details.rep summary { font-weight: 400; }
.refs .ref { text-decoration: underline dotted; text-decoration-color: var(--line); text-underline-offset: 2px; cursor: help; }
.refs .ref:hover, .refs .ref:focus-visible { color: var(--accent); text-decoration-color: currentColor; }
@media (max-width: 560px) {                       /* follow the model's narrower panel padding */
  .runbar { margin: -14px -12px 0; padding: 12px 12px 8px; }
}
```

### 9.3 Kept from the current stylesheet

These are restyled with the new variable names only:
- `[hidden] { display: none !important; }`: needed, since `.dock`, `button.stop` and others set `display`, and the page shows and hides them with the `hidden` attribute;
- `input[type=checkbox]` (accent colour), the `code, pre, textarea, .mono` font rule, `.mono, .w`, and the focus-visible rule for `button, textarea, input, select, summary`;
- `.clauses li .ck` with `.no` and `.na`, `.clauses .det`, `.trace td.flag`, `.tablewrap table.compact`;
- `.rules` (and its `.row`, `.k`, `.v`, `.arrow`, `.same`, `.h1`–`.h3`) and `.rulesbox`;
- `.members`, `.kv`, `.clauses`, `details.rep` (with its summary, body, `.w` and `.ty`);
- `.word`, `button.copy`, `textarea.copybox`;
- `.tablewrap`, `.batch-table` (with `.pick` and `.ck`), `.v-finite`, `.v-infinite`, `.v-open`;
- `.pill` with `.top`, `.low`, `.ok`, `.bad` and `.pump`;
- `.cmp` (with `.eq` and `.ne`), `.steplink`, `.generic pre`, and `.sw`.

### 9.4 Deleted from the current stylesheet

- `h1`, the serif `h1–h3` rule, `.eyebrow`, `.help` (use `.small`), `kbd`;
- `header`, `.layout`, `aside`, `.lib*`, `.form` (replaced by `#opts .grid`), `.btnrow`, `button.primary`, `button.ghost`, `button.stop` (old), `.editor`, `.controls`, `.status`, `.exnote`;
- `.tracker`, `.trk-head`, `.ladder`, `.trk-nav`, `.dots`, `.slot`, `.dot` and their animations, the old `.chip` (the § badge), `.depth`, `.inside`, `.thm`, `.brief`;
- `.verdict*`, `.stats`, `.vpanel`, `.prog*`, `.bar`, `.checks`, `.check .trust`, `.d1line`, `.reads`, `.readline`, `.nit` (the box), `.docs*`, `pre.dsl-ex`, `.fixture-banner`, the old `.runbar` and `.rb-text`, `body.has-runbar`, `.readings`, `.more` (use `.small`), `.certbox`, `.block`, `.blocks`, `.dhead`, `.why`.

### 9.5 Dark mode

- Everything uses the variables, so the model's dark set covers it.
- Specific checks:
  - the filled Next button is `--accent` #8aa8ff with `--surface` text, the model's `.vchip.yes` idiom;
  - the amber `.nit` pill and tag;
  - the rule highlights `--hl1`–`--hl3` in dark;
  - the dock's shadow is too faint to matter in dark; leave it.
  - `data-theme="light"` and `"dark"` override the media query, as in the model.

---

## 10. Behaviour notes for the implementer

- **Boot.** As now: the hot snapshot restore, or else `openExample('se')`, which loads it with step 1 only. Nothing more runs, with or without a snapshot.
- **The tree and detail.** `renderTree` and `renderDetail` keep their logic: grouping steps by node, curNode, collapse, follow, and the lazy details for morphisms. Only the markup changes, as in §4 and §5.
- **Stale.** `renderStatus` becomes `renderBar`, which sets `#runPanel[data-state]`, `.stale`, the Next label, Stop's visibility (with the 300 ms delay, measured from `S.t0`), the verdict chip, `#where` (with `data-sel` and `data-n`) and the progress line. It runs on every render and on the 250 ms interval while busy. `#dsl`'s `input` event re-runs `renderBar` and `syncChips`.
- **`showNote`, `renderLib`, `renderVPanel`, `liveBlock`, `haltedBlock`, `d1Lines` and the readings-table code go.** `READINGS` and `READS` stay, as data for titles.
- **The hot snapshot** is unchanged (`v`, `f`, `dsl`, `text`, `ex`, `sel`, `n`, `end`). The block in `start()` that collapses the side panels below 1020 px goes.
- **serial.js:** unchanged. The certificate's `f` is a display choice in ui.js (§5.4).
- **Dock observer.** The current IntersectionObserver on `#controls-panel` moves to `#runbar`; its callback sets the dock (`renderDock`, the old `renderRunbar`).
- **build.mjs:**
  - the title lint becomes `/<head>\s*<title>Orbit-Finiteness, Step by Step<\/title>\s*<meta name="claude:search" content="[^"]+">/`, which checks "first in head";
  - add a lint that the page has no `id="vpanel"`, `class="docs` or `class="help"`;
  - the rest is unchanged.

## 11. Tests to update

The implementer updates `test/ui-smoke.mjs`, `test/ui-engine.mjs` and `test/ui-screens.mjs`. Neither the fixtures nor the fixture worker need changes. Note that the fixture build has recorded streams for four examples only (`binom`, `del`, `se`, `tab`); any other definition gets the fixture worker's error `fixture build: no recorded stream for this definition …`.

| old | new |
| --- | --- |
| `#b-load` click | set `#dsl` and click `#b-next` (it reads `Load` when the text differs) |
| `#b-next` | `#b-next` (`Next`; `Continue` when paused) |
| `#b-all` | `#verdict` with `data-v="?"` |
| `#b-cont` | `#b-next` while `data-state="paused"` |
| `#b-halt` | unchanged: `#b-halt` is still the run's Stop |
| `#rb-stop` | `#dock-stop` |
| `#status` text (`/finished/`, `/computing step/`, `/paused/`, `/stopped during/`, `/1 step computed/`) | `#runPanel[data-state]` (`done`, `busy`/`run`, `paused`, `stopped`/`halted`, `idle` with `data-n="1"`) and `#progress` (`/^31 steps · /`, `/^paused: step \d+ ran past 1\.0 s/`, `/^stopped in step/`) |
| `#status.err` (`/no orbit declared/`) | `#progress.err`, and `#runPanel[data-state="error"]` |
| `#where` text `/step 1 of 1/`, `/of (\d+)/` | `#where[data-sel="1"][data-n="1"]` (both 1-based; or the text `1 / 1`) and `#where[data-n]` |
| `#vpanel` (verdict text, `Re-check ✓`, Copy buttons) | `#verdict[data-v]`, its text (`4 orbits`) and `title` (`re-check ✓`); the verdict and checks steps' `#detail`; the Copy buttons in `#detail` after a click on `#verdict` (which selects the verdict step) |
| `#vpanel .d1line .steplink` (binom-cut) | the pill `#tree .sp.nit[aria-label*=", cut"]` |
| `/Lemma 21: stopped at round 1 \(not in the text/` in `#vpanel` | the `#verdict` title's line `Lemma 21 stopped at round 1: not in the text.` |
| `#detail .nit` (the amber box) | `#detail .tag.nit` and its `title` |
| `#runbar`, `#rb-text` (the old fixed bar) | `#dock`, `#dock-text` |
| `#controls-panel` (observer target) | `#runbar` |
| screenshot regions `#controls-panel`, `#vpanel`, `#batch-panel` | `#inPanel`, `#runPanel`, `#opts` (opened) |
| `#lib-list button[data-id]` | `#examples .chip[data-id]` |
| `#ex-title` (`/s and e/`, `/Random .*seed/`) | `.chip.sel[data-id="se"]`; for a random draw or a batch row, the first line of `#dsl`: `/^# random (monoid\|category), seed \d+/` |
| `#lib-panel`, `#rand-panel`, `#batch-panel` `.open = true` | `#opts.open = true` |
| `#r-draw` | `#r-draw` (the dice) |
| `#r-msg` (`/Loaded seed 43/`) | the first line of `#dsl` (`# random monoid, seed 43`); `#progress` only for `no usable draw` |
| `#b-msg` `/Done/` | `#b-msg` `/ · done$/`; `/^10 of 10/` and `/check failures: 0/` still hold |
| `#detail h2` text | `#detail .dh h3` text with its leading `N · ` removed (`.replace(/^\d+ · /, '')`), also in ui-engine's `kindsSeen` (its `h === 'Lemma 23(b)'` test needs it) |
| `/loading…/` in `#detail` | `#detail .loading` |
| ui-engine `copy`: `#vpanel button.copy, #detail button.copy` on the L14 step, `nCopy >= 3` | `#detail button.copy` on the L14 step after opening its `Inputs` and `Computed` sections and every `details.rep` in it and waiting until no `.loading` is left; still `nCopy >= 3` |
| `.slot[data-p]`, aria-label regexes | `.sp[data-p]`, with the same aria-labels |
| `[data-tog]` text `▸` | unchanged |
| theme check on the body background: `rgb(242, 243, 246)` light, `rgb(20, 22, 27)` dark (ui-smoke and ui-screens) | the model's `--bg`: `rgb(243, 245, 248)` light, `rgb(18, 22, 29)` dark |

New checks (ui-smoke on the fixture build; ui-engine on the engine build; ui-screens at 400, 700 and 1280, six themes):
1. **Chips:**
   - ui-smoke: 14 chips, each with a non-empty `title`. Clicking each of the four recorded chips (`se`, `del`, `tab`, `binom`) loads its definition with exactly one step (`data-n="1"`, `data-state="idle"`), and that chip alone is `.sel`. Clicking another chip fills `#dsl` and selects that chip; its load ends in the fixture worker's error (`data-state="error"`, `#progress.err`), which is expected there.
   - ui-engine: each of the 12 light chips loads with exactly one step and is the only `.sel` chip.
   - Both: an input event that changes `#dsl` clears `.sel`, sets `#runPanel.stale`, and relabels Next `Load`; restoring the text selects the chip again and clears `.stale`.
2. **Next is the default:** after boot, `data-n="1"`. One → keypress gives `data-n="2"`, and 2 s later it is still 2.
3. **Progress:**
   - ui-smoke: run `se` to the end with `# fixture-speed 0.2` appended (as the current Stop test does; there is no sec4 fixture). Sample `#progress` (or `#dock-text` when the dock is shown) every 100 ms for 10 s.
   - ui-engine: the engine's `sec4`, sampled the same way for 15 s, so that the samples pass the 10 s mark where `secs()` would drop the decimal (§3.4).
   - In both, the text changes at least every 500 ms, and either `#runbar` or `#dock` is in the viewport at every sample, at 400 px scrolled to the top as well. ui-engine's sec4 run is its one long run: stop it (`#b-halt`) after the samples.
4. **Not in the text:** `binom` run to the end. Its `cut` step's pill has `.nit`, and its detail shows `.tag.nit` with a non-empty title. The `verify` step is flagged too.
5. **No notes:** on the start state and on t_ab's verdict, at 1280 px, every visible text node outside closed `<details>`, `textarea`, `pre`, `table`, `.cert`, `.progress` and `#dock` has at most 14 words. The exceptions are the h3 and the Outcome lines, which have at most 24 words.
6. **The rest:** the head order (`document.head.firstElementChild.tagName === 'TITLE'`, its next sibling being the claude:search meta), no sideways scroll, and no console errors, as now.

---

## 12. Self-critique against the user's instructions, and the revisions made

The first draft was checked against each instruction. Every finding below has been worked into §§1–11.

1. **Is any prose left that is a note?**
   - *Found:* the first draft put a muted `reading` tag beside the title of every step that has a reading: base, assemble, nominalise, cut, gc-input, claim11, claim12, saturate, lemma14 and verdict. That is about half the steps, and it reads as a recurring caveat.
     *Revised:* the reading is now the last item of the refs line, the line of hover references, styled like the other refs, so it adds no visible tag (§5.1). Only "not in the text" stays a visible tag, as the user asked. (After review, the ref is labelled by its R-number rather than the word `reading`; see the changelog.)
   - *Found:* the draft kept the visible trust lines of the checks ("independent of the engine's recursion, …"), the Lemma 6 growth caption, and the certificate's nine labelled rows.
     *Revised:* the trust lines and the caption are now titles; the certificate is 3–4 lines of maths (§5.3, §5.4).
   - *Found:* the draft's Outcome lines kept "so the IH applies to Δ'" and "Compared with (1, 1): not smaller, so …".
     *Revised:* rewritten as relations, `μ(Δ') = (0, 2) < (1, 1) (Claim 10): IH on Δ'` (§5.3). No Outcome line is a sentence of prose. The longest is `⟨Σ⟩ is orbit-infinite (Lemma 6): a trap`.
   - *Kept on purpose:*
     - the Syntax paragraph, inside a closed `<details>`, which the instructions allow;
     - the Options labels, inside a closed `<details>`;
     - the batch status line, which is status, not a note;
     - verify.js's check labels, which are long. They cannot be changed (engine), and they sit only inside the checks step's closed Computed section.
   - Check 5 of §11 now tests for notes on every build.
2. **Is Next still the default?**
   - Yes. Opening the page, clicking a chip, the dice and a batch row each compute only step 1, as before.
   - Next is the one filled button, and → presses it.
   - Running to the end needs a deliberate click on the `?` chip.
   - *Found:* the draft let → press Next even in the Load state, so an arrow key could replace the run after an edit.
     *Kept, with a reason:* → is exactly Next, and Next's label says `Load`. Loading computes only step 1 and never runs to the end, so the user's rule holds.
   - *Risk noted for the user:* the verdict chip doubles as "run to the end", following the model, where the chip is the decide button. A user who clicks `?` out of curiosity starts a run that can take minutes on §4. Stop appears within 300 ms, the chip's title says what a click does, and on heavy examples it says how long. If the user prefers an explicit `▸▸` icon button, it fits in `.ctl` without other changes.
3. **Is progress always visible?**
   - *Found:* the draft relied on the sticky run bar alone. Sticky works only while `#runPanel` is on screen, so at 400 px, with the page scrolled up to the chips, the progress was out of view.
     *Revised:* the dock (§3.5) shows the progress line and Stop at the bottom of the viewport whenever the run bar is out of view during a computation, and check 3 of §11 tests it.
   - *Found:* the draft left the load state, reading a large definition (up to 0.7 s on set8), without a ticking time.
     *Revised:* `reading the definition… t` (§3.4).
   - *Found:* the 300 ms delay before the live text keeps the previous line for up to 300 ms. That is within the 500 ms the user accepts.
4. **Does every chip have a hover title?** Yes: all 14 in §2.3. Each is one sentence giving its place in the notes and the expected answer. q_abc's title also says that the page ends open at a limit, so the chip does not promise "100 orbits". The dice, Clear, ◂, Next, Stop, the verdict chip, the refs and the μ ladder have titles as well.
5. **Is the layout the model's?** Yes:
   - panels with an h2 and a muted subtitle;
   - a refs line whose explanations are hover-only;
   - the icon actions at the top right;
   - the chips, the lined textarea, one verdict chip and one muted progress line;
   - results as `<details>` with counts.

   The one structural addition is the sticky run bar, which the per-step stepping needs; the model has no stepping.
   - *Found:* the draft had three disclosure layers in the detail ("Inputs", "Computed" and "Outcome", all collapsible).
     *Revised:* the Outcome is always shown, without a heading, and only the long parts collapse. Their state is remembered as in the model.
6. **Notation.**
   - "orbit" everywhere; "type" never appears as a name for an orbit. `type` survives only as a kv label for a morphism's source and target in the old morphism detail, and §5.4 removes that row.
   - "the Morley's" is in the Theorem 7 title and the ladder's title.
   - `#_{supp f ∪ supp Y}` stays in the SEMI? label.
   - Chip labels use the notes' names: del_a, const_a, h_a, (a b), g_abc, t_ab, §4, s and e_bc, q_abc. binom and nonstrong have no name in the notes, so they show their map and their object.

---

## 13. Changelog of the review (critic, 2026-12-17)

Checked against the model artifact (read in full), the current sources (ui.js, serial.js, engine.js `STEPS`, the fixture worker) and the current page (`scratch/minimal-shots/`). Changes made in place:

1. **Ids.** The run's Stop is `#b-halt` (its current id), not `#b-stop`, which is the batch's Stop and is wired to the batch worker (§1, §3.1, §6.1, §11).
2. **Theorem 7's title** said nominalisation and factorisation each call the induction on a smaller μ. They do not (Lemma 23(a): μ(Σ~) = μ(Σ)); the IH calls are on Δ′ (Claim 10) and Γ′ (§7). Rewritten (§2.2).
3. **Stale** is decided through the model's `norm` (trimmed non-empty lines), shared with `syncChips`; a raw comparison made a padded or restored text stale at once (§2.3, §3.2).
4. **State table:** error now offers `Load` (a crashed worker could otherwise only be left by editing the text); the verdict chip shows the verdict as soon as a verdict step exists; paused and stopped resume to the end with `compute('run')`; Stop in `run` also waits 300 ms (§3.2).
5. **Progress every ~500 ms:** `t` keeps one decimal while computing (`secs()` drops it at 10 s); an edit during a run no longer blanks the progress line; counts are only those serial.js sends, zeros left out, example fixed to `COUNT_ORDER`; the dice's failure message has a defined lifetime (§3.4).
6. **Notes removed from view:** the Options summary's `pause after 20 s`; the input step's `⊥₁, ⊥₂ reserved (§4.1)` (→ Inputs); the checks step's `· 2 ms` and `concrete check —` (→ title); the verdict step's stats line (→ the `done` progress title); claim11's `(next step)` (§5.3, §6.1, §7).
7. **Readings:** R1 and R2 belong to no engine step, so removing the docs table would have lost them; `EXTRA_READINGS` attaches them display-only. The refs line labels readings by R-number, because engine check labels still print `R1`; those tokens become hoverable too (§5.1, §6.4, §8).
8. **Section counts** read `n orbits` for orbit lists, never `n morphisms` (§5.2).
9. **Certificate `f`** is done in ui.js; serial.js stays unchanged, since the fixtures hold its strings (scope, §5.4, §10). The local word keeps its Copy (§5.4).
10. **Small definitions:** refs line and pill titles skip non-`§` sections and duplicates; `.sec` absent while a node has none; the input step's generator entries start closed; `.loading` class for the `…` placeholder (§4, §5).
11. **Styles made self-contained:** the model's rules and `syncGutter` quoted verbatim, the DICE, CLEAR and chevron SVGs given; added `[hidden] { display: none !important }` (the dock and Stop rely on it), `details.rep summary` weight, `.refs .ref`, and the run bar's margins at ≤ 560 px (§2.1, §9).
12. **Tests:** check 1 split by build (the fixture build has only binom, del, se, tab); check 3 uses `se` at `fixture-speed 0.2` (there is no sec4 fixture) and samples sec4 past 10 s in ui-engine; mappings added for the theme colours, `/Done/`, the h3 prefix, binom-cut, `.loading`, `#status.err`, the copy test and the screenshot regions (§11).

Left as designed, for the user to judge: the `?` verdict chip as the only run-to-the-end control (§12, item 2); the chip label `§4` for the §4 running example.
