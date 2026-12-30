# Round 6 (2026-12-30): the page laid out again, around the zoo

The request: a layout of the zoo that shows the automata, the sketches, the good language against its bad variant, and a slider for k; the random settings next to the button; the page to be thought through again as a whole, not patched. Round 5's chips for the zoo and the `Options` drawer are gone.

## 1. The page

- **The header**: the title, four tabs (Zoo.tex, Exiles.tex, Random, Make your own; below, Zoo, Exiles, Random and Own), and the results of Exiles.tex with their statements as tooltips. Each tab keeps its own text, run and answer.
- **Three roles of colour.** Yellow: where the good language and its twin differ (words of the sentences, arrows, rules). Blue: the current choice, and the state of the word. Green and red: answers only, and in a sketch what puts the word out of the language. What matters in a sketch without being wrong is bold.
- **Zoo**: the 18 languages of Zoo.tex as a list (a row of chips up to 1200 px), and one spread with a fold in the middle (one half above the other up to 1200 px; the other tabs have two columns from 980 px on).
  - **The halves**: the good language at the left, its twin at the right. Each has its answer, its definition, a sketch and its automaton. The answers and the sketches are next to the fold, so that they stand side by side. The title of `good` says why it is good, that of `twin` gives the swaps.
  - **What the language is** (added later that day, as some of the analogies did not make it clear). The sentence gives the rule itself, and a picture such as the cars in the tunnel only where it helps; a twin says `The same, but …`. Under it are about six example words for this k, sorted into yes and no by the automaton. Both halves have the same words, and those on which the twins differ are yellow. A click on a word reads it. Letters and words in a sentence are set in italics, so that the letter a is not taken for the article.
  - **k** is a slider between the two answers. A red bar runs under the k for which the twin is bad; the titles of the numbers have the known answers.
  - **A word**, shared by both halves, in a field under the slider: there it stays in its place, whatever the drawings do. The state that it reaches is blue, its arrows are bold, the sketch follows it, and ∈ or ∉ says whether it is in the language. The letters are a, …, z; a word that cannot be read gets a dash, whose title says what a letter is. A click on an arrow reads its letter; if the word is somewhere else, it is replaced first by a shortest word to that arrow. A click on a state types a shortest word to it.
  - After an exile, the state x of the certificate has a red frame, and x and x f are written next to their states.
  - The rules in which the twins differ are yellow in the definition; a rule counts with its generator, and a state is the same under another name. The pointer on an arrow marks its rules in the definition, and the other way round. The title of an arrow `b / ba` says what it means: read b, then the state holds ba.
  - A click on a half puts it in the sheet. The choice stays when another language is picked, so that all twins can be gone through.
  - Three twins have no automaton (Meeting, Klin's example, Covers): `no DOFA`, and the swaps in the place of the automaton.
  - A slow run (more than 4 s, started by ») is put aside when k or the language changes, and is back, stopped where it was, when one returns to it. Two are kept.
  - An automaton with more than 14 boxes or 22 arrows is drawn only around the state of the word, with the number of its orbits of states.
- **The sheet** at the bottom is the same for all tabs: the definition at the left, its naive saturation at the right. It is not divided at the fold of the spread; at first it was, and the saturation looked like the twin's. The levels are the columns of the table, not its rows.
- **Exiles**: the 8 examples of Exiles.tex as chips.
- **Random**: one bar with the button and all settings. `Draw` runs what it draws. The seed is that of the example in the box; `Draw` again takes the next one.
- **Own**: definitions of one's own. Edited examples are listed here too, under their names, as soon as the tab is opened or another text takes their place. The button at the title of an edited example brings back the text before the edits. Undo (Ctrl+Z) brings back what Clear took, but never into another definition: a step of the browser's Undo to a text that the box has not had since the page last filled it is taken back. All of it is kept until the page is closed, not in the browser's storage.
- **Syntax**: open or closed for Own and for the examples apart; open at first where the box is empty.
- **The Tab key** completes a word in the definition, but not when it has just brought one into the box, or after Escape: then it goes on to the next thing on the page.
- **Runs.** Nothing runs when the page is opened. A pick runs at once, in the zoo only if its answer is known (then it takes at most about 3 s); it pauses after 4 s, and » goes on. Picks that follow each other within 250 ms, as in a drag of the slider, run when they stop. Edited text runs by » or Ctrl+Enter.

Not adopted, though considered: everything in one window without scrolling (the drawings would be too small to read); the answers written along the slider (they are in the titles); the state in the URL.

## 2. The files

- **src/zoo.js**: the languages. An automaton is a step function on plain states (strings are atoms, null is dead). `compile` finds its orbits up to renaming and writes the definition in the input language; no definition is typed by hand. `diagram` gives the boxes and arrows, with the lines of the definition that each arrow comes from. `run` reads a word, `known` has the recorded answers, `mark` has the words in which the two sentences differ, and `words` the example words, which `examples` sorts.
- **src/draw.js**: the layout of the automata (`dofa`), a language and its twin in one style with the differing arrows marked (`pair`, `changes`), the part around one state (`around`), and the sketches (`sketch`).
- **src/ui.js**: five runs (good, bad, exiles, random, own), each with its worker; the one in the sheet is `NV`, and `ASIDE` has the slow ones put aside.
- **src/examples.js**: only the examples of Exiles.tex.

## 3. Tests

- **zoo.test**: every automaton against a definition of its language written separately, on all short words; the written definition against the automaton, state by state.
- **zoo-answers.test**: every recorded answer, by the naive saturation. `PART=0`, `1` or `2` runs a third of it.
- **zoo-draw.test**: the drawings have no overlapping boxes or labels, and none is too wide to read; the arrows lead where the automaton does, and their labels say what the state then holds; hardly any label is cut by another arrow (one, in Stutters with k = 3); the sketches, also with letters up to z, and that they tell words in the language from words outside it where they once did not; the marks; the example words, on both sides of every language and twin.
- **ui-engine**: the parts `zoo` (the spread, k, words, the twins, the keyboard, the link between arrows and rules), `choice` (what stays when one goes around: the twin, the marks, the calculator, the focus), `own` (the list, Clear and its Undo, the Syntax, a reload), and `every` (all halves, at five widths); `stop` has the slow run put aside, and `aids` the way of the Tab key through the page.
- Test 8 of naive.test is replaced by zoo.test.
