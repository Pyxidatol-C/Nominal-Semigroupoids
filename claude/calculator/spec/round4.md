# Round 4: the new syntax, the typing aids and the calculator (round4.md)

Date 2026-12-21. It builds on spec/round3.md. Where round2.md §1–§2 (the conditions and the syntax help) describe the old syntax, this file holds.

The user's requests (2026-12-21), verbatim:
> I want to change the syntax so that the following makes sense:
> ```
> orbit UPair 2 triv
> orbit Atom 1
> orbit T 0
> object X_{a} =
>   UPair(x, y)
>   | Atom(x)
>   | T
> gen s : X_{a} -> X_{a} =
>   UPair(x, y) -> UPair(y, x)
> gen e_{b, c} : X -> X =
>   T -> UPair(b, c)
> gen p_{a} : X -> X =
>   Atom(x) | x != a -> UPair(a, x)
> ```
> Note that instead of `gen [b c] s : X -> X\n` I want the parameters to follow as `_{b, c}` (I WANT the editor to autocomplete a pair of {}'s after the user types in _ and puts the cursor in between; I also want to autocomplete `->` after putting `-`, and disallow _ or - from being used in names – use CamelCase in the examples.) and a trailing `=`, and that when the domain is specified any case that is left out is mapped identically (raise an error if these fall out of the codomain.) Also note how the conditions in the generator clauses are moved to before the target. Since we have autocomplete spell out `gen` as `generator` in full, and offer to autocomplete `orbit`, `object`, `generator` at the start of the line on tab.

> Also now, upon an orbit-finite input there is nothing at all that's displayed. At least include a calculator where the user can see what a composition evaluates to, or something to that effect that shows saturation.

> Ok automatically pair ( with ) after ( is inserted, without moving the cursor. Automatically complete "!" to "!=". When tab autocomplete is available show the remaining text in gray. […] Also to see the error text or warning text, I need to hover a _long_ time or press shift or alt (I'm not sure).

>
> Make ctrl / or cmd / comment or uncomment the selected lines out. After =, automatically insert a new line indented with 2 spaces. Pressing enter on an empty line should insert an unindented line. The generator/orbit/object tab should only show up at the start of a line. On an indented line, allow autocomplete of orbit names, inserting () if the orbit requires parameters; pressing a tab without anything should bring up the menu for orbit names here.

The user's answers to the questions asked:
- Parameters: "A slip for s: the user must declare it as s_{a}. But it should be allowed to declare more atoms than the least support; issue a small warning at most."
- No type: "Identity there too, but again put a warning on/near the line number saying everything else in {...} was implicitly fixed"
- Old syntax: "Replace it"
- Names: "Prefer orbits in words; top and bot can stay, but convert \top, \bot, and other latex symbols to unicode."

## 1. The syntax

```
orbit Name dim [group]
object Name[_{a, b}] =
  member
  | member
generator Name[_{a, b}] [: Src[_{…}] -> Tgt[_{…}]] =
  pattern [| cond] -> pattern
```

- `gen` is now `generator`. The old forms (`gen [a b] g`, `object A [a b]`, a type `A(a, b)`, a condition after the target) are errors that say how to write the new form. There is no old-syntax mode.
- A header line ends with `=`. A further member of an object starts with `|`; the first may too. A rule has its condition before `->`, and does not start with `|`.
- Names have no `_` or `-`; the error suggests CamelCase. `orbit`, `object` and `generator` cannot be names. A LaTeX command in a name is an error that points to the box's conversion.
- An object or generator may declare atoms beyond its least support. Each such declaration gives a warning (`X does not depend on a`). An object that depends on none of its parameters may be written without them in a type (`X` for `X_{a}`). An object that depends on its parameters must be given them; an atom given must be one of the generator's.
- A point of the source that no rule covers is fixed. It must lie in the target; otherwise the error is `no rule of g covers P, so it is fixed, but P is not in the target T`. A generator without a type is Q → Q. If it fixes something, it gets the warning `no type, so g : Q -> Q: everything else in Q is implicitly fixed`.
- Objects are unions of their members, which may meet, as before.
- Several generators may share a name; the page shows them as `q#1`, `q#2`, … as before.
- The library and the test inputs were converted and give the same tables as before: the 15 examples, the 7 test inputs, 239 random draws and the 55 cases of test/fixtures/dsl/dsl-tables.json. The orbits are renamed in words: `p` → `Atom`, the ordered `D` → `Pair`, the unordered `D`/`S` → `UPair`. ⊥ and ⊤ stay. test/slow.mjs gives the frozen oracle the old syntax through `toOldSyntax`.
- The user's example as written fails at `s`: `a is not an atom of s: declare it, as in s_{a}`. With `s_{a}` it builds with two warnings (lines 4 and 8) and closes with 84 orbits. Its `UPair` is `triv`, i.e. ordered pairs; with `sym`, s would be the identity.

## 2. The box

- **Colours.** As in round 3, every field has the colour of the Syntax help. `_` is punctuation: semibold, like the keywords. The atoms in `_{ }` take the atoms' colour. The objects of a type stay plain.
- **Typing aids** (src/ui.js `typingAids`; each edit goes through `execCommand('insertText')`, so Undo undoes it):
  - `_` gives `_{}` with the caret inside. A `{` typed right after is swallowed, and `}` steps over a `}`.
  - `(` gives `()` with the caret inside, unless a word follows directly. `)` steps over a `)`.
  - `-` gives `->` and `!` gives `!=`. A `>` or `=` typed right after is swallowed.
  - Backspace inside an empty `_{}` or `()` removes the pair; just after `->` or `!=` it removes both characters.
  - The `=` that ends an `object` or `generator` line opens a new line indented by two spaces, unless an indented line follows already. An Enter typed right after is swallowed, and Backspace takes the line back.
  - Enter keeps the line's indentation. On a blank line it starts an unindented line (and drops the blank line's spaces).
  - Ctrl+/ or Cmd+/ comments the selected lines out, with `#` at their least indentation, or back in if all of them are comments. Blank lines are left alone.
  - On an indented line, Tab completes the orbits the text declares, where a pattern starts: after the indentation, a leading `|` or `->`. An orbit with entries gets `()` with the caret inside. With nothing typed the menu lists them all; a single match is completed at once. Case is ignored when no orbit matches exactly.
  - Tab at the start of a line completes `orbit`, `object` or `generator` from what is typed. When several fit (an empty line, `o`), a menu opens: ↑↓ to choose, Tab or Enter to accept, Esc to close. The rest of the word shows in gray after the caret: the first that fits, or the menu's choice.
  - A LaTeX command becomes its sign at the next key that is not a letter (Tab is consumed), and in pasted text: `\top` ⊤, `\bot` ⊥, `\neq` ≠, `\neg` ¬, `\wedge` ∧, `\vee` ∨, `\to` `->`, `\emptyset` ∅, the Greek letters, `\mathbb{A}` 𝔸, and so on.
  - In a comment only the LaTeX applies: no pairs, `->` or `!=`.
- **Warnings and errors on the line numbers.** 400 ms after the last edit, the page parses and builds the text on the main thread (under 1 ms for the library, 8 ms for one orbit of dimension 5 with 5 atoms). A warning colours its line number amber and an error red, and its message shows at once when the pointer is on the number (or at a tap). It was a `title` at first, which the browser shows only after a delay. `#dslNotes`, the textarea's description, lists them for screen readers.

- **Titles.** Every `title` on the page (word, Definition 5, the chips, the buttons, …) shows in the same box as the line messages, 100 ms after the pointer enters, at keyboard focus, or at a tap outside the buttons. The browser's own tooltip waits for a pointer at rest. The title is off its element while the pointer is there and put back after.

## 3. The calculator

After a run that ends with an answer (`N orbits`, a trap or a leak), the worker keeps its store (src/naive.js `calculator`). After a limit (`open`) it frees the store, as before. Under the levels table, the page shows:
- **word** — an input. A word of the declared generators is composed left to right, the first letter applied first. A letter is a generator alone (its declared atoms) or with atoms (`e_{u, v}`). `_` gives `_{}` here too. The output shows:
  - the word in full and `= w`, where w is the word of the composite's orbit record, renamed into the word's atoms (the two are equal);
  - the composite's type, its support, the orbit's number and level, then its rows.
  - Errors say what is wrong: an unknown generator, the number of atoms, a letter whose source is not the target so far.
- **the N orbits** — a closed list, one record per orbit: number, word, type and level. Opening a record loads its rows.

Each record keeps its level (`rec.level`). The worker protocol adds `{cmd:'orbits'}`, `{cmd:'rows', id}` and `{cmd:'eval', word, seq}`; a new start forgets the store.

## 4. Tests

- unit-conditions: the Syntax-help tests now check the new grammar, every form and error, the warnings, and the help's example: no warnings, 8 orbits, its lines at most 50 characters.
- naive.test 7: every record's word, typed back, lands in its own record with the same rows (the user's example and 7 library examples). 150 random words each have the rows of the record's word renamed into their atoms. The test also checks the errors and the worker's orbits, rows and eval; after a limit, nothing is kept.
- ui-engine: after every answer, the list has one record per orbit. On se, `e s e` gives `= s e_{c,b}`, orbit #4 of 4, level 2, and an opened record shows its rows.
- ui-engine `aids`: the typing aids with real key events, the gray completion, and the messages on hover.
- ui-smoke: the help's example may scroll sideways at 400 px (its generator line has 47 characters); everything else still fits.
- The "no details in the panel" checks now allow the calculator's list.
