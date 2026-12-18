# Round 2: conditions, syntax help, the shifter, arrow controls, two naive panels (round2.md)

Date 2026-12-17. Designer's spec for the implementer. It builds on spec/design-minimal.md (the page) and spec/design-final.md (the engine); where this file is silent, they hold.

The user's request (2026-12-17), verbatim:
> So first add an example chip for essentially the (A 2) variant of q_{abc}, which is the shifter in some notes. For the explanation of the syntax: can you write out more clearly, in bullet points, what are the allowed syntax for orbit, object, and gen – and which fields are optional? And for example how do you do conjunction, disjunction of conditions – and it may be easier to add (...) ~ (...) mod {a1,...,an} primitive to mean the tuples are in the same {a1,...,an} orbit.
> And instead of the "?" and "next" use only arrow buttons. "?" should say >>. And actually add two panels that naively try to saturate and naively try to find a trap/leak that gets run on the >> / run till the end button (maybe it even makes sense to do that recursively for the approach that follows the proof but that's a bit crazy).
> I also wonder if there are clearer ways to depict the call graph and the generators, but let's address this later.

**Not now:** the recursive variant (a naive search at every IH call of the proof's run) and new pictures of the call graph and the generators. Nothing below may preclude them; §5.1 keeps the naive search a function of any generating set for that reason.

Rules that stay (the user's standing preferences):
- A minimal page, modelled on the Equivariant Membership artifact: labels, maths and one-line status only; explanations in hover titles; no notes, caveats or measurements on the page. The syntax help is the one bulleted reference, inside a collapsed `<details>`.
- Nothing runs on open beyond reading the definition (step 1). Manual stepping is the default. While anything computes, its progress is on screen at least every ~500 ms. Steps not in the text stay marked "not in the text".
- The notation: "the Morley's", "orbit" (never "type"), # for generic points.

Machine load (the user's everyday computer):
- node with `--max-old-space-size=2048` or less, tests included (for `node --test`, through `NODE_OPTIONS` and with `--test-concurrency=1`: §6.2); at most one headless Chrome at a time, closed when done; no parallel heavy jobs; no browser run of sec4 to the end.
- The naive worker's memory limit is an estimated 500 MB (§5.4).

Files:
- changed: src/dsl.js (§1), src/concrete.js (§1), src/examples.js (§3), src/page.html (§2, §4, §5), src/style.css (§4, §5), src/ui.js (§4, §5), build.mjs (§5.1: the worker list);
- new: src/naive.js (§5.1); test/unit-conditions.test.mjs, test/naive.test.mjs, test/fixtures/dsl-tables.json (§6);
- updated tests: test/ui-smoke.mjs, test/ui-engine.mjs, test/ui-screens.mjs (§6).
- not changed: src/engine.js, core.js, canon2.js, objects.js, nominal.js, verify.js, serial.js, random.js, test/oracle/*, the fixtures of the fixture build.

Designer's scratch (scratch/designer/, git-ignored): cond-ref.mjs (a reference parser and evaluator for §1, with its self-test), naive-proto.mjs (a prototype of §5.1's loop, used for the timings below), shifter-pool.mjs, shifter-pool2.mjs, shifter-orbits.mjs (the brute force of §3), shifter-engine.mjs (the proof's run on the shifter).

---

## 1. Conditions

### 1.1 Where conditions go

A condition follows the first `|` of a member line or of a rule line:
- `PATTERN | CONDITION` (a member of an object);
- `LHS -> RHS | CONDITION` (a rule of a generator).

The line is split at its first `|` only (today: `split('|')`, which drops anything after a second `|`). So `|` is only the guard: inside a condition a disjunction is `or`. A second `|` reaches the condition's tokenizer, which rejects it with a message that says so (§1.6: `write "or" inside a condition, not a second "|"`).

A condition is not allowed on `*` (all of Q) or on an orbit name alone: there are no variables to constrain. Error: `line N: name the entries to add a condition, e.g. "D(x, y) | x != a"`. (Today the parser accepts one there and `instanceSet` ignores it for `*`.)

### 1.2 Grammar

Tokens (whitespace between tokens is ignored):
- symbols `=`, `!=`, `≠`, `~`, `(`, `)`, `{`, `}`, `,`, `¬`, `∧`, `∨`;
- keywords `and`, `or`, `not`, `mod`;
- a name: a maximal run of characters other than whitespace and `( ) { } , = ! ≠ ~ ¬ ∧ ∨ |` that is not a keyword. (`*` is read as a name and rejected by the parser, §1.6.)
- Anything else (for example a lone `!` or a `|`) is an error.

```
conds   := disj (',' disj)*                  the comma: and, binding loosest
disj    := conj (('or' | '∨') conj)*
conj    := unary (('and' | '∧') unary)*
unary   := ('not' | '¬') unary | primary
primary := tuple '~' tuple ['mod' set]        chosen when a tuple followed by '~' starts here
         | NAME ('=' | '!=' | '≠') NAME
         | '(' conds ')'
tuple   := '(' NAME (',' NAME)* ')' | NAME
set     := '{' [NAME (',' NAME)*] '}'
```

Precedence, tightest first: `not`, then `and`, then `or`, then the comma. So:
- `x != a, x != b` is (x ≠ a) and (x ≠ b), as today;
- `x = a or x = b, y != a` is (x = a or x = b) and y ≠ a;
- `x = a or x = b and y != a` is x = a or (x = b and y ≠ a);
- `not x = a and y = b` is (not x = a) and y = b;
- parentheses group, and may contain commas: `(x = a, y = b) or z = c`.

The choice at `(`: look ahead over `'(' NAME (',' NAME)* ')'`; if `~` follows, it is a tuple; otherwise it is a parenthesised condition. At a NAME, a following `~` makes it a one-name tuple; `=`, `!=` or `≠` make it an equation. A tuple-shaped group that no `~` follows (`(x, y)` alone) is an error (§1.6).

`mod {}` and a missing `mod` both mean mod ∅.

A reference implementation is in scratch/designer/cond-ref.mjs (`tokenize`, `parseCond`, `condNames`, `evalCond`), with the cases of §1.6 and §1.8 as a self-test. It passes: `node --max-old-space-size=512 scratch/designer/cond-ref.mjs` prints `random checks 76800 bad 0`. The implementer may copy it into dsl.js.

### 1.3 The parsed form (AST)

```
Cond = { op: 'eq',  a: NAME, b: NAME }                 x = y
     | { op: 'ne',  a: NAME, b: NAME }                 x != y, x ≠ y
     | { op: 'sim', s: [NAME], t: [NAME], mod: [NAME] } (s1, …, sk) ~ (t1, …, tk) mod {m1, …, mn}
     | { op: 'not', c: Cond }
     | { op: 'and', cs: [Cond] }                       and, ∧ and the comma (a single operand is not wrapped)
     | { op: 'or',  cs: [Cond] }
```

`DSL.parse` stores `cond` (a Cond, or `null` when the line has no `|`) on each member and rule. The old field `conds` (a list of pairs) goes; every consumer changes (§1.7). DSL exports `parseCond(text, lineNo)`, `condNames(cond)` and `evalCond(cond, val)` for the tests.

### 1.4 Meaning

A condition is read under an assignment `val` of atoms to the names in scope (§1.5). For one way of matching the pattern (one element of the orbit's group, as today):
- `x = y`: val(x) and val(y) are the same atom; `x != y`, `x ≠ y`: they differ;
- `(s1, …, sk) ~ (t1, …, tk) mod {m1, …, mn}`: some automorphism of the equality atoms that fixes val(m1), …, val(mn) pointwise sends val(si) to val(ti) for every i; that is, the two tuples lie in the same {m1, …, mn}-orbit. For the equality atoms this holds iff, for all i, j and every m:
  - val(si) = val(sj) ⇔ val(ti) = val(tj), and
  - val(si) = val(m) ⇔ val(ti) = val(m).
  (A partial injection of a finite set extends to a permutation of it, and from there to 𝔸; so this criterion is exact. cond-ref.mjs checks it against the search over permutations.)
- `not`, `and`, `or`, the comma: as usual.

How a line uses its condition (unchanged apart from the condition itself):
- A member line: a point belongs if some matching of the pattern satisfies the condition. Several member lines give the union.
- A rule line: the rule applies to a point if some matching satisfies the condition; all matchings that satisfy it must give one value (otherwise the existing error "the rule is not well defined on …"). The first rule that applies wins.

Variables bind atoms: inside the builder a variable that matched a fresh position holds a negative id (a fresh atom, distinct from every other); a parameter or a generator's atom holds its positive id. `=`, `!=` and `~` compare these ids, so the builder's tables (keys over the declared atoms, fresh atoms as variables) give the same answer as concrete atoms do.

### 1.5 Scope and equivariance

Names a condition may use:
- on a member line of `object A [p q …]`: the parameters p, q, … and the variables of the line's pattern;
- on a rule line of `gen [a b …] …`: the generator's atoms a, b, … and the variables of the rule's left side.

Any other name: `line N: unknown name "z" in the condition`. (Today only rules check this; members must too.)

Equivariance needs no further check. A condition names only atoms in scope, and each primitive keeps its truth value when one automorphism renames all atoms at once. So a member line's set is still supported by the object's parameters, and a rule's map by the generator's atoms, as the builder assumes.

Reserved words: `and`, `or`, `not` and `mod` may not be used as a parameter, a generator's atom or a variable: `line N: "or" is reserved (and, or, not and mod are words of conditions)`. No library example or random draw uses them.

### 1.6 Error messages

All start `line N: `, as the parser's other errors do.

| input after `\|` | message |
| --- | --- |
| nothing | `nothing after "\|": write a condition, e.g. x != a` |
| `x` | `expected =, != or ~ after "x"` |
| `x =`, `x = a or` | `the condition ends too early` |
| `(x = a`, `((x = a)` | `a "(" is not closed in the condition` |
| `x = a)` | `unexpected ")" in the condition` |
| `x = a b` | `unexpected "b" after the condition` |
| `(x, y)` | `expected ~ after "(x, y)"` |
| `(x, y) ~ (a)` | `(x, y) and (a) have different lengths` |
| `x ~ a mod a` | `write the atoms after mod in braces, e.g. mod {a, b}` |
| `x ~ a mod {a` | `a "{" is not closed in the condition` |
| `x ~ a mod {a b}` | `separate the atoms after mod with commas, e.g. mod {a, b}` |
| `x = *` | `* cannot appear in a condition; name the entry` |
| `x = a \| x = b`, `x = a \|\| x = b` (a second `\|`) | `write "or" inside a condition, not a second "\|"` |
| `x ! a` | `cannot read the condition at "! a"` (the rest of the condition from that token, trimmed) |
| a name out of scope | `unknown name "z" in the condition` |

In the table, `\|` stands for `|` (escaped so that the table renders); the messages have a plain `|`.

The old message `cannot read the condition "…" (write x != a)` goes; no test checks it (grep: only src/dsl.js has it).

cond-ref.mjs still prints the generic messages for the two cases `mod {a b}` (it says the `{` is not closed) and a second `|` (`cannot read the condition at "| x = b"`). The implementer adds both to the copy in dsl.js, and test (1) of §1.8 checks them:
- in `set`, a NAME where `,` or `}` is expected gives the `mod {a b}` message;
- in the tokenizer, a `|` gives the second-`|` message.

### 1.7 Every consumer of the conditions

grep for `conds` in src/: dsl.js, concrete.js, random.js (text only). Changes:

- **dsl.js `parse`.**
  - Split member and rule lines at the first `|`.
  - `cond: condRaw === undefined ? null : parseCond(condRaw, lineNo)` on members and rules, replacing `conds: parseConds(…)`.
  - Reject a condition on `*` and on an orbit name alone (§1.1).
- **dsl.js `build`.**
  - Members, the scope check: `condNames(mb.cond)` ⊆ params ∪ the pattern's variables.
  - Members, `instanceSet`: `if (evalCond(mb.cond, val)) return true;` replaces `if (mb.conds.every(([x, y]) => val(x) !== val(y))) return true;`.
  - Rules, the scope check: `condNames(r.cond)` ⊆ the generator's atoms ∪ the left side's variables, replacing the loop over `r.conds`.
  - Rules, the table: `if (!evalCond(r.cond, val)) continue;` replaces `if (r.conds.some(([x, y]) => val(x) === val(y))) continue;`.
  - The reserved-word check (§1.5) on parameters, generator atoms and pattern variables.
  - The implicit Q object: `{ pat: { name: '*', args: null }, cond: null }`.
- **concrete.js** (shares only the parser, so it gets its own evaluator, written independently of dsl.js's):
  - `load`: copy `cond` (the AST is plain data: `JSON.parse(JSON.stringify(c))`, or share it; nothing mutates it) instead of `conds.map(c => c.slice())`; the implicit Q member gets `cond: null`.
  - a local `holds(c, val)` with the same meaning (§1.4), on concrete atoms;
  - `has`: `if (holds(mb.cond, val)) return true;`;
  - `evalLetter`: `if (!holds(r.cond, val)) continue;`.
- **random.js:** no change. It writes conditions as text (`x != a, x != b`), which still parse with the same meaning.
- **test/oracle/dsl.js:** frozen (its SHA-256 is checked), so not changed. test/slow.mjs builds with it, so slow.mjs only reads definitions in the old syntax. Every library example, the shifter included, and every random draw is in the old syntax.
- serial.js, ui.js, verify.js and the engine read the built tables and the rules' raw text only: no change.

### 1.8 Tests (test/unit-conditions.test.mjs, new)

1. **Grammar.** The twelve cases of cond-ref.mjs's `eqs` table: text → AST, printed in one canonical form. Each error of §1.6, with its message.
2. **Meaning, built tables against a brute force.** 300 random conditions over the names x, y (variables) and a, b (atoms): depth ≤ 3; leaves `=`, `!=`, `≠` and `~` with tuples of 1–3 names and random mod sets; nodes not, and, or, ∧, ∨, ¬, the comma. Generate them with explicit parentheses, as cond-ref.mjs's `randomCond` does, so that each is a test of the meaning; precedence is tested by (1). Fixed seed. For each condition C, two definitions:
   - a rule:
     ```
     orbit D 2
     orbit E 2
     gen [a b] g
       D(x, y) -> E(x, y) | C
       D(x, y) -> D(x, y)
       E(x, y) -> E(x, y)
     ```
   - a member: `object A [a b]` with the line `D(x, y) | C`, a fallback member `E(x, y)` so that A is never empty, and the identity `gen [a b] i : A(a, b) -> A(a, b)` with rules `D(x, y) -> D(x, y)` and `E(x, y) -> E(x, y)`.
   - Expected answer: for every point (x, y) over the pool {1, …, 6} with a = 1 and b = 2, a brute-force evaluator in the test file. It decides `~` by searching the permutations of the atoms the relation names (cond-ref.mjs's `evalBrute`), not by the criterion.
   - Compared with:
     - concrete.js: `Conc.evalLetter` gives E(x, y) exactly when C holds; `Conc.has(…, 'A', [1, 2], p)` exactly when C holds or p is in E;
     - the builder's tables, for every key k of the generator's table and of A's set (C.keysIn over the declared atoms): k's variables as fresh atoms 101, 102, the declared atoms as 1, 2.
   - 300 conditions × 30 points × 2 definitions, in well under 10 s.
3. **The old syntax keeps its meaning.** Before changing dsl.js, the implementer records test/fixtures/dsl-tables.json: for every library example (the shifter included) and the random draws of seeds 1–20 (monoid and category, the UI's default settings), the built objects' set tables and the generators' tables (`[...table]` of each `Core` function, keys and values). After the change, the test rebuilds them and compares them exactly.
4. **The syntax help parses** (§2.3).

---

## 2. Syntax help

### 2.1 Placement

`<details id="syntax"><summary>Syntax</summary>` as now: collapsed by default, the last item of `#inPanel`. The current `pre.syntax` and its `p.small` are replaced by the text below. It is the page's one bulleted reference.

### 2.2 The exact text

```html
<details id="syntax">
  <summary>Syntax</summary>
  <div class="body">
    <ul class="syn">
      <li><code>orbit D 2 sym</code>: an orbit of Q.
        <ul>
          <li>Needed: a name and a dimension (the tuples of that many distinct atoms; 0 is one point).</li>
          <li>Optional, in either order: the group, <code>triv</code> (the default: ordered tuples), <code>sym</code> (sets) or <code>gens 1,2,0; …</code> (generated by these permutations of 0, …, dim − 1); and <code>as set</code> or <code>as tuple</code>, how points are written (default: set for <code>sym</code>, else tuple).</li>
        </ul></li>
      <li><code>object A [a b]</code>: an object, a subset of Q.
        <ul>
          <li>Needed: a name, then one or more member lines; the object is their union.</li>
          <li>Optional: the parameters in brackets.</li>
          <li>With no object lines there is one object, Q, and every generator is Q → Q; Q can always be named.</li>
        </ul></li>
      <li><code>D(a, x) | x != b</code>: a member line.
        <ul>
          <li>Needed: an orbit with one entry per dimension, in ( ) or { }; an entry is a parameter, <code>*</code> (any atom) or a variable (any other name, for any atom, a parameter included; no variable twice).</li>
          <li>Optional: <code>| condition</code>.</li>
          <li>The entries of a point are distinct atoms; on a <code>sym</code> orbit they match in any order. <code>D</code> alone is the whole orbit and <code>*</code> alone all of Q; neither takes a condition.</li>
        </ul></li>
      <li><code>gen [a b c] q : A(a, b) -> A(b, c)</code>: a generator.
        <ul>
          <li>Needed: its atoms in brackets (<code>[]</code> for none), then its rule lines.</li>
          <li>Optional: a label (default g1, g2, …).</li>
          <li>The type <code>: A(a, b) -> A(b, c)</code>: two objects, with parameters among the atoms. Needed once there are object lines; else optional (default Q → Q).</li>
        </ul></li>
      <li><code>D(a, x) -> D(b, x) | x != c</code>: a rule line.
        <ul>
          <li>Needed: a left and a right pattern. The left uses the generator's atoms and variables (no <code>*</code>, no variable twice); the right uses the generator's atoms and the left's variables.</li>
          <li>Optional: <code>| condition</code>.</li>
          <li>The first rule that applies wins; the rules must cover the source and land in the target.</li>
        </ul></li>
      <li>A condition, after the first <code>|</code> of a member or rule line:
        <ul>
          <li><code>x = a</code>, <code>x != a</code> (or <code>≠</code>).</li>
          <li><code>(x, y) ~ (u, v) mod {a, b}</code>: the two tuples lie in one {a, b}-orbit, i.e. some automorphism of 𝔸 fixing a and b sends x to u and y to v.</li>
          <li>Without <code>mod</code>: any automorphism. One name needs no parentheses: <code>x ~ y mod {a, b}</code>.</li>
          <li>And: <code>x != a and y != a</code>, or with a comma, <code>x != a, y != a</code>.</li>
          <li>Or: <code>x = a or x = b</code>, not a second <code>|</code>. Several member lines are also an or.</li>
          <li>Not, and parentheses: <code>not (x = a and y = b)</code>.</li>
          <li><code>not</code> binds tightest, then <code>and</code>, then <code>or</code>, then the comma: <code>x = a or x = b, y != a</code> reads (x = a or x = b) and y ≠ a.</li>
          <li>The names: the parameters (or the generator's atoms) and the line's variables.</li>
        </ul></li>
      <li><code>max-time 60</code>: optional; the seconds per step before pausing while this definition is loaded (default: Options, 20).</li>
      <li><code>#</code> starts a comment; indentation is free. Reserved: Q, the orbit names ⊥₁, ⊥₂, … and —, and the words and, or, not, mod.</li>
    </ul>
    <pre class="syntax">orbit p 1        # 𝔸
orbit D 2        # ordered pairs
object A [a b]
  # {a, b}
  p(x) | x = a or x = b
  # the {a}-orbit of (a, b)
  D(x, y) | (x, y) ~ (a, b) mod {a}
gen [a b c] g : A(a, b) -> A(b, c)
  p(a) -> p(b)
  p(b) -> p(c)
  D(a, y) -> D(b, c)

# more conditions
# D(x, y) | x != a, y != a
# D(x, y) | not (x = a and y = b)
# D(x, y) -> D(y, x) | x ~ y mod {a, b}</pre>
  </div>
</details>
```

Notes for the implementer (not page text):
- The example's object A(a, b) is {p(a), p(b)} ∪ {D(a, y) : y ≠ a}: `(x, y) ~ (a, b) mod {a}` holds on D exactly when x = a. g sends A(a, b) into A(b, c) = {p(b), p(c)} ∪ {D(b, y) : y ≠ b}. The same definition with the conditions written in the old syntax (`p(a)`, `p(b)`, `D(a, y)`) builds today (scratch/designer/syntax-check2.mjs).
- `x ~ y mod {a, b}` says x and y are both a, both b, or both outside {a, b}; on D, whose entries differ, that is "x, y ∉ {a, b}". Its old-syntax equivalent, `x != a, x != b, y != a, y != b`, builds in §2.3's template today (scratch/critic/help-check.mjs).
- `(x, y) ~ (u, v) mod {a, b}` in the bullet is a schema: u and v stand for any names in scope. The bullets' `<code>` codes are at most 34 characters, so the `nowrap` rule below still fits at 400 px.
- Every `<code>` form in the bullets that is a line or a condition parses (§2.3). `orbit D 2 sym`, `object A [a b]`, `D(a, x) | x != b`, `gen [a b c] q : A(a, b) -> A(b, c)`, `D(a, x) -> D(b, x) | x != c` and `max-time 60` parse with today's parser too (scratch/designer/syntax-check.mjs).
- What the bullets say was checked against src/dsl.js: `as set`/`as tuple` may stand before or after the group; `object A` without brackets has no parameters; a member's variable may equal a parameter (only the condition can exclude it); a rule's right side may use any of the generator's atoms (`D(a, x) -> D(b, x)` uses b); a generator's label may be left out even with a type (`gen [a] : A(a) -> A(a)`).

Styles (in the model's idiom):
```css
#syntax ul.syn { margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 5px; font-size: 13px; color: var(--muted); }
#syntax ul.syn code { color: var(--ink); white-space: nowrap; }
```
`pre.syntax` and `#syntax code` keep their current rules. At 400 px the `nowrap` codes are each at most 34 characters, which fits the 376 px panel at 12.5 px mono (about 7.5 px a character).

### 2.3 Test: the help parses (in test/unit-conditions.test.mjs)

Read src/page.html; take `#syntax`'s `pre.syntax` text and each `<code>` of `ul.syn`.
- The pre block, with its `#` lines dropped by the parser as comments, must `DSL.build`.
- Each commented line `# …` under "more conditions", with its `#` and leading spaces stripped, must build inside this template (the line goes after the `object` line when it has no `->`, else after the `gen` line):
  ```
  orbit D 2
  object A [a b]
    D(x, y)
  gen [a b] t : A(a, b) -> A(a, b)
    D(x, y) -> D(x, y)
  ```
  The member form adds a member, which keeps A's union equal; the rule form must come before the catch-all rule to be tested; put it first.
- The bullet codes: `orbit D 2 sym` and `max-time 60` as lines of a small definition; `object A [a b]` with the member `D(a, x) | x != b` and `gen [a b c] q : A(a, b) -> A(b, c)` with the rule `D(a, x) -> D(b, x) | x != c` as one definition, checked to parse (`DSL.parse`). The fragments `(x, y) ~ (u, v) mod {a, b}`, `x = a or x = b, y != a`, `x = a`, `x != a` go through `DSL.parseCond`. The other codes (`triv`, `sym`, `gens 1,2,0; …`, `as set`, `*`, `D`, `|`, `not`, …) are words, not lines, and are not parsed.
- Each bullet's code is at most 34 characters (the `nowrap` budget of §2.2).

---

## 3. The shifter chip

### 3.1 What it is

q_abc of the §7 margin, on (𝔸 choose 2) instead of 𝔸^(2): for distinct a, b, c,
- {a, b} ↦ {a, c};
- {a, x} ↦ {b, x} for x ≠ b;
- the rest ↦ {a, b}.

On pairs, the margin's third rule sends the rest to (b, a), which as a set is {a, b}.

### 3.2 The entry in examples.js

Placed right after `qabc`, in group `§7: low generators`, so the two chips sit side by side.

```js
{ id: 'shifter', label: 'shifter',
  hover: '§7 margin, q_abc on (𝔸 choose 2), the shifter: {a, b} ↦ {a, c}, {a, x} ↦ {b, x} for x ≠ b, the rest ↦ {a, b}: 551 orbits by brute force; the proof\'s run stops open at a limit after about 3–4 min.',
  needs: 'E-2', group: '§7: low generators', title: 'the shifter: q_abc on (𝔸 choose 2)', expect: 'closed, 551 orbits', verdict: 'closed', count: 551,
  where: 'the (𝔸 choose 2) variant of the §7 margin\'s q_abc (called the shifter elsewhere)',
  note: 'The count is by brute force (Sym(n)-orbits of the concrete maps on pools of n = 8, 9, 10 atoms: 551 each; 549 on 7) and by test/slow.mjs (551); the notes give none. The proof\'s run does not reach it: one level down, Γ\'\' passes 250,000 orbit records in one store.',
  path: 'Σ (2,1) §7: q low, Γ = Σ → Γ\' (1,1), 34 generators → §7 again: 7 top (sec4\'s computation, 1224 → 34 orbits), 27 low → Γ of Γ\' 637 orbits → its Γ\' passes the store limit: open',
  heavy: true, time: 'stops at a limit after about 3–4 min',
  measured: 'Engine (Node 24, one core, memory limit lowered to 1000 MB for machine load; scratch/designer/shifter-engine.mjs): open after 233 s, "more than 250000 orbit records in one store (Γ\')" at Σ › Γ\', 28 nodes, peak heap 1.5 GB; the estimate was 601 MB there, so the default 2000 MB limit would not have stopped it first. Naive saturation (scratch/designer/naive-proto.mjs, the current modules): closed, 551 orbits, levels 1, 1, 16, 75, 191, 178, 77, 12, 0, in 11.9 s, of which 1.6 s in 550 Definition 5 tests; heap 32 MB.',
  dsl: `max-time 120
orbit D 2 sym     # (𝔸 choose 2)
gen [a b c] q
  D(a, b) -> D(a, c)
  D(a, x) -> D(b, x)
  D(x, y) -> D(a, b)
` },
```

- **Label** `shifter`: short, and the user's own name for it. The hover carries the maths. (The alternative label `q_abc on (𝔸 choose 2)`, at 22 characters, would be the longest chip; see §7.)
- **Heavy:** it gets the dashed border. Its `time` goes into the » chip's title, as for sec4 and qabc. `max-time 120`, as in qabc, so that ▸ on its long steps does not pause at 20 s.
- **The expected answer, 551, was confirmed independently.** None of these checks shares code with the engine; the last two share only the parser:
  - test/slow.mjs (the frozen old engine): closed, 551, levels [1, 1, 16, 75, 191, 178, 77, 12, 0], 6.9 s;
  - scratch/designer/shifter-pool2.mjs: the concrete maps saturated on a pool of n atoms (written from the description in §3.1; its letters checked against concrete.js on the parsed DSL for n ≤ 7). Sym(n)-orbits counted by union-find under (1 2) and the n-cycle: n = 4, 5, 6, 7, 8 give 160, 402, 523, 549, 551 (4,036,397 maps on 8 atoms; 303 s, 237 MB);
  - scratch/designer/shifter-orbits.mjs: a BFS over Sym(n)-orbit representatives with a canonical form, which reproduces 402, 523, 549 and 551 for n = 5–8. It gives 551 for n = 9 and n = 10 too, with the levels [1, 1, 16, 75, 191, 178, 77, 12, 0] at n = 8, 9, 10. The largest support it meets is 8, so n = 10 has two atoms to spare;
  - the naive prototype (§5) on the current engine's modules: 551, the same levels.
- **Two hovers that the naive panels make wrong** (examples.js; no test pins their text):
  - qabc's hover says "the page stops open at a limit after about 3 min". With the naive panels the page answers 100 in about a second, so it becomes `§7 margin, q_abc on 𝔸^(2): 100 orbits by brute force; the proof's run stops open at a limit after about 3 min.`
  - sec4's hover ends "orbit-finite, 34 orbits, in about 3–4 min", while the naive panels answer in 25 ms. Its ending becomes `orbit-finite, 34 orbits; the proof's run takes about 3–4 min.`
  - Their `time` fields stay: they go into »'s title as "the proof: …".
- **What the page does with it** (the hover's last clause):
  - The proof's run goes the way qabc's does: Γ′ at (1, 1) holds sec4's computation, then the Γ′ of the next level passes the store limit of 250,000 records. Open after 233 s in Node, so about 3 min in Chrome (qabc: 225 s in Node, 170 s in Chrome).
  - The naive saturation (§5) closes it with 551 orbits in about 12 s. That is the point of the chip next to the naive panels; the page does not say so, and the panels show it.
- **Tests:** examples.test.mjs picks examples by id, so it is untouched. verify-serial.test.mjs skips `heavy`. The UI tests count 15 chips, three of them dashed: qabc, sec4 and shifter (§6). test/naive.test.mjs checks 551 (§6).

---

## 4. Controls: arrow buttons only

### 4.1 The run bar's row

`.ctl`, left to right:
1. ◂ `#b-prev`;
2. ▸ `#b-next`;
3. ■ `#b-halt`, only while something computes;
4. the flexible gap;
5. » `#verdict`.

All are 34 px high. The words go into the titles and the aria-labels.

```html
<div class="ctl">
  <button class="arrow" type="button" id="b-prev" title="Previous step (←)" aria-label="Previous step">ICON-PREV</button>
  <button class="arrow fill" type="button" id="b-next" data-act="step" title="Next step (→)" aria-label="Next step">ICON-NEXT</button>
  <button class="arrow stop" type="button" id="b-halt" title="Stop: the steps so far stay" aria-label="Stop" hidden>ICON-STOP</button>
  <span class="grow"></span>
  <button class="vchip" type="button" id="verdict" data-v="?" title="Run to the end" aria-label="Run to the end">ICON-RUN</button>
</div>
```

The icons, 16 × 16 (the first is today's CHEVRON-LEFT):
- ICON-PREV: `<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5L5.5 8l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`
- ICON-NEXT: `<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5L10.5 8 6 12.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`
- ICON-RUN (»): `<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3.5L7.5 8 3 12.5M8.5 3.5L13 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`
- ICON-STOP (■): `<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><rect x="4" y="4" width="8" height="8" rx="1.5" fill="currentColor"/></svg>`

In ui.js these four strings are constants (`ICON.prev`, `ICON.next`, `ICON.run`, `ICON.stop`); the naive panels' chips (§5) and the dock (§4.5) use them too.

### 4.2 Styles

These follow the model's `button.arrow` (a round outlined accent button), at 34 px to match the verdict chip. `button.next` and `button.stop` go.

```css
button.arrow { flex: none; width: 34px; height: 34px; padding: 0; display: grid; place-items: center; border-radius: 50%; border: 1.5px solid var(--accent); background: var(--surface); color: var(--accent); cursor: pointer; }
button.arrow:hover { background: var(--accent-soft); }
button.arrow .ico { width: 16px; height: 16px; }
button.arrow.fill { background: var(--accent); color: var(--surface); }
button.arrow.fill:hover { background: var(--accent); filter: brightness(1.08); }
button.arrow.stop { border-color: var(--no); color: var(--no); }
button.arrow.stop:hover { background: var(--no-soft); }
button.arrow:disabled { border-color: var(--line); color: var(--muted); background: var(--surface); opacity: .5; cursor: default; filter: none; }
button.arrow.sm { width: 30px; height: 30px; }
.vchip .ico { display: block; width: 18px; height: 18px; margin: 0 auto; }
.ctl .act { margin-left: 0; }          /* the old ◂ rule goes with the .act ◂ */
```

- ▸ is the only filled control: it stays the default.
- ◂ is outlined.
- ■ is red-outlined, as Stop was.
- » keeps the `.vchip` pill. While it shows the icon, `.vchip[data-v="?"]` keeps its current rules: accent outline, and muted when disabled.

### 4.3 ▸ by state (`#b-next`)

▸ keeps the logic of today's Next. The label is now the icon in every state. What changes with the state is `data-act`, `title`, `aria-label` and `disabled`. There is no separate visual for Load or Continue: in those states the page already shows why. Stale is the dimmed tree and the » chip; paused is the progress line `paused: step 6 ran past 20 s`.

| state (design-minimal §3.2) | `data-act` | enabled | `title` | `aria-label` | click |
| --- | --- | --- | --- | --- | --- |
| empty | `load` | no | `Load the definition (→)` | `Load the definition` | — |
| stale, error (box not empty), halted | `load` | yes | `Load the definition: step 1 (→)` | `Load the definition` | `loadBox()` |
| load | `load` | no | `Reading the definition` | `Load the definition` | — |
| any, selected step < last | `select` | yes | `Next step (→)` | `Next step` | select the next step |
| idle, last step selected, unfinished | `step` | yes | `Next step: compute it (→)` | `Next step` | `compute('next')` |
| busy, run or stopping, last step selected | `step` | no | `Computing step 6` | `Next step` | — |
| paused | `continue` | yes | `Continue for 40 s (→)` | `Continue` | `cont()` |
| stopped | `step` | yes | `Go on with step 6 (→)` | `Next step` | `compute('next')` (resumes that step, as now) |
| done, last step selected | `step` | no | `Last step` | `Next step` | — |

ui.js (renderBar): set `nb.dataset.act`, `nb.title`, `nb.setAttribute('aria-label', …)` and `nb.disabled` by this table; never `textContent`. `nextClick` is unchanged.

### 4.4 » by state (`#verdict`)

The chip keeps its data and behaviour (design-minimal §3.3). Three things change:
- where today's label was `?`, it shows ICON-RUN (`vc.innerHTML = ICON.run`, only when not already there);
- `data-v` stays `"?"` (it means "no verdict yet");
- the click also starts the naive panels (§5.3).

| `data-v` | content | title | aria-label | click |
| --- | --- | --- | --- | --- |
| `?` | ICON-RUN | `Run to the end, with the naive saturation and trap search: until the verdicts, or Stop`; for a heavy example, append ` (the proof: <ex.time>)` | `Run to the end` | stale: load, then run the proof to the end and start the naive panels; otherwise run the proof to the end (`compute('run')`) and start or resume the naive panels |
| `run` | `…` | `Running to the end; Stop stops it` | `Running to the end` | disabled |
| `closed`, `trap`, `leak`, `open`, `error` | the verdict text, as now (`4 orbits`, `trap`, `open`, `!`) | as now | `Verdict: …` | as now (select the verdict step) |

When the proof's run has a verdict, the chip shows it, so » is no longer there; this happens after ▸ to the end too. The naive panels then start from their own » chips (§5.3).

### 4.5 ■, the dock, keys

- **■ `#b-halt`.**
  - Shown when today's rule shows Stop, or when the naive worker has been running for 300 ms or is stopping (§5.3).
  - Title: `Stop: the steps so far stay`; while paused, `Stop here: the steps so far stay`; while the naive worker runs, `Stop: the steps and levels so far stay`.
  - Click: `stopAll()` (§5.3).
- **The dock** (`#dock`):
  - `#dock-next` becomes `<button class="arrow fill sm" id="dock-next" aria-label="Continue" title="Continue for 40 s" hidden>ICON-NEXT</button>`.
  - `#dock-stop` becomes `<button class="arrow stop sm" id="dock-stop" aria-label="Stop" title="Stop">ICON-STOP</button>`.
  - The CSS rule `.dock button.next, .dock button.stop {…}` goes (`.sm` sizes them).
  - When the dock shows: §5.3.
- **Keys**, unchanged: → clicks ▸ whatever its `data-act` (when enabled); ← selects the previous step; Ctrl/Cmd+Enter in the box clicks ▸.

---

## 5. The two naive panels

### 5.1 The computation: one worker, src/naive.js

**One worker, walking the levels once, serves both panels.**
- The trap and leak search needs the endomorphisms that the saturation produces, one per orbit and in order of word length. Two workers would each build the same store of orbit records: twice the memory and twice the CPU.
- The two answers are tied:
  - if the saturation closes, every endomorphism orbit of ⟨Σ⟩ has been tested, so "no trap or leak" is a complete answer;
  - if a trap or leak turns up, ⟨Σ⟩ is orbit-infinite (Lemma 6), so the saturation would never close and stops there.
- The cost: the saturation's time includes the tests. The chip's title gives the tests' share (§5.2).

**The loop.** `Naive.run(ctx, G, opts)` is a generator, like the engine's procedures:
- `ctx` comes from `Engine.makeCtx(built, { dsl, limits: { memory: … } })`;
- `G` is a generating set (`ctx.input` on the page). It is never assumed to be the input: words are over G, and are expanded to the input for display through `O.toInput`/Serial. A later "naive search at every IH call" can then call it on Δ′ or Γ′ (not now).

The steps are BASE's saturation (engine.js `BASE`), without its §3 check E10, and with a Definition 5 test of each new endomorphism:

```
store ← O.mkStore('⟨Σ⟩')
for X of N.objectsOf(R, G): add O.identity(R, X), word []                      level 0
frontier ← store.reps; levels ← [{n: 0, new, orbits, tests: 0}]; yield {ev: 'level', row}
for n = 1, 2, …:
  next ← []
  for rec of frontier, gen of G.gens with gen.m.src.T === rec.m.tgt.T:
    for φ of O.placementsAfter(R, gen.m, rec.m.tgt, rec.m.U):
      tick                                                         (progress every 250 ms; the stop flag)
      h ← O.composeM(R, rec.m, O.renameM(R, gen.m, φ)); compositions++
      cn ← O.normM(R, h); if store.index has cn.key: continue
      word ← O.joinWords(rec.word, rec.k, [O.letterOf(gen)], φ); checkWord
      r ← O.addNormalized(R, store, h, cn, {}); r.word ← O.renameWord(word, r.mp, r.k)
      charge r's bytes; check the limits (§5.4); next.push(r)
      if O.isLoop(r.m) and not O.isId(R, r.m):
        tests++; s ← yield* trapSearch(R, r.m)                     (Definition 5; supp X ⊆ A ⊆ supp f; ticks inside)
        if s.trap or s.leak: return certificate(r, s)              (below)
  push the row {n, new: next.length, orbits: store.reps.length, tests: tests in level n}; yield {ev: 'level', row}
  if next is empty: return {kind: 'closed', …}
  frontier ← next
```

Why the order matters:
- The levels are canonical: an orbit is at level n iff its shortest word over G has n letters. So the level counts can be compared with test/slow.mjs exactly, whatever the order inside a level.
- The first trap or leak found lies at the least level that has one. Being a trap or a leak is invariant under Aut(𝔸), so testing one record per orbit suffices.

**The certificate** (`certificate(r, s)`):
- Label: `trap` if `s.trap`, else `leak`. If both: `trap`, with the leak's witness kept as `also`.
- x: `C.freshen(s.trap.x, null, next)`, its variables made concrete atoms above every atom of r.m, r.word and A (as engine.js LEMMA14 does).
- Internal check: `N.trapAt(R, r.m, x, A).ok` (or `leakAt`). If it fails, the run ends with kind `error`, "the witness fails Definition 5".
- The page's two checks, as engine.js VERIFY does:
  - `word = Engine.inputLetters(ctx, O.toInput(G, r.word), next)` (for G = ctx.input, `O.toInput` returns the word itself);
  - the re-check `yield* Verify.trapLeak(ctx.built, cj, () => tick())`, with `cj = { label, F: r.m.F, src: O.instance(R, r.m.src).W, tgt: O.instance(R, r.m.tgt).W, word, x, A }`;
  - the concrete check: `K = Conc.load(DSL.parse(dsl))`, `res = Conc.checkCert(K, { word, x: Conc.point(K, ctx.space.orbits[x.o].name, x.t), A })`, ok when `res.ok && (label === 'trap' ? res.trap : res.leak)`.
  - A check that throws counts as failed, with its message as the item (as VERIFY does).
- Result: `{kind: label, cert: {label, m: r.m, word: r.word, x, A}, also, checks: {recheck: {ok}, concrete: {ok}}, level: n, …}`.

**The result**, common fields:
- `kind`: `closed`, `trap`, `leak`, `open` or `error`;
- `level`: the last level started;
- `orbits`;
- `levels`: the rows;
- `tests` and `testMs`: the Definition 5 tests and the ms spent in them;
- `compositions`;
- `ms`: compute time, pauses excluded;
- `reason`: for open and error, in the engine's wording (`not finished within the limit: more than 500 MB of data (estimated)`).

A `CanonLimit` from `normM` or a limit of §5.4 ends the run `open`. Any other exception ends it `error`.

**The ticks.**
- `tick` yields `{ev: 'progress', p}` when 250 ms have passed since the last one (engine.js `tick`'s rule, with its own clock), with `p = {level, orbits, levelNew, tests, compositions, ms}`.
- It runs per placement, as in BASE, and inside each Definition 5 test.
- **The test ticks inside.** `N.isTrapSearch` runs over every subset T of supp f ∖ supp X and every key x, so it costs 2^|supp f ∖ supp X| × the keys. One test took at most 3 ms on the shifter and on the stress inputs (naive-proto.mjs), but supports grow along the words of an orbit-infinite ⟨Σ⟩. A run of seconds there would leave the page with no progress and the worker deaf to `stop`, and the grace timer would kill it. So naive.js has its own generator `trapSearch(R, m)`:
  - it is `N.isTrapSearch` line for line, in the same order (T by size, then the keys), with the same result (the first trap and the first leak);
  - it does `yield* tick` before each pair (T, x);
  - it calls the exported `N.trapAt` and `N.leakAt`, so nominal.js does not change.
  test/naive.test.mjs checks that it agrees with `N.isTrapSearch` (§6.2).

**The worker**, `Naive.workerMain(self)`. It is modelled on Serial.workerMain's loop: pull events, and return to the event loop at every progress event, so that `stop` is answered.

| in | effect |
| --- | --- |
| `{cmd: 'start', dsl, limits?}` | `DSL.build(DSL.parse(dsl))`, `Engine.makeCtx`, then run; post `started`, then events |
| `{cmd: 'stop'}` | stop pulling at the next event; post `paused` with the last `p`. The generator and the store are kept |
| `{cmd: 'resume'}` | pull again; the compute clock goes on from where it stopped |

| out | when |
| --- | --- |
| `{type: 'started', info: {gens, objects}}` | after the build |
| `{type: 'progress', p}` | at most every 250 ms while running |
| `{type: 'level', row}` | when a level is complete (n = 0 is the identities) |
| `{type: 'paused', p}` | after `stop` |
| `{type: 'done', r}` | the end; `r` as above, serialised (below) |
| `{type: 'error', message}` | a build error or an exception |

Serialising `r` for posting:
- `r.cert` becomes `Serial.conv(ctx, {node: null, list: 'naive'}, {$cert: cert, $G: G})`, a CertInfo as the proof's verdict carries.
- Then, so that the page never asks this worker for details:
  - `ci.morph.rows = Serial.detail(ctx, ci.morph.rowsRef).rows`;
  - `ci.wordInput.full ??= Serial.detail(ctx, ci.morph.rowsRef).word`;
  - `delete ci.morph.rowsRef`.
- `also` (the leak's witness when the morphism is both) has its x freshened like the trap's, then becomes `{x: conv({$p: x}), A: conv({$a: A})}`.
- `levels` are plain numbers.
- The posted result is all the page ever needs, so the page terminates the worker as soon as `done` or `error` arrives (NV.w = null), which frees the store at once. An `open` run otherwise keeps up to 500 MB (estimated) alive while the user reads the answer.
- While stopped (`paused`), the store, the ctx and the generator stay in the worker, for » to resume. A reset (§5.3) terminates the worker in every state.

**The build.**
- build.mjs: `WORKER` gains `'naive'` after `'serial'` (naive.js reads Serial, Verify and Conc).
- ui.js: `WORKER_IDS` gains `'src-naive'` (the build's check of the two lists stays).
- `workerSource(entry)` joins the blocks as now, then appends `entry`:
  - `'\nSerial.workerMain(self);'` for the proof's worker and the batch;
  - `'\nNaive.workerMain(self);'` for the naive worker.
  - These are two blob URLs, each made once. The proof's worker thus carries naive.js unused, about 10 KB.
- The fixture build has no engine modules, so no naive.js: the panels are hidden there (§5.2).

### 5.2 The page: markup, place, states

**Place.** The left column becomes a wrapper holding the definition and then the two panels; the right column is the steps, as now.

```html
<main>
  <div class="col">
    <section class="panel" id="inPanel">…</section>
    <section class="panel naive" id="satPanel" data-state="idle" aria-labelledby="satTitle">
      <div class="head"><h2 id="satTitle" title="Naive, not the proof's method: ⟨Σ⟩ listed by words of length 0, 1, 2, …, one record per orbit, until a level adds nothing.">Saturation <span class="amb">of ⟨Σ⟩</span></h2>
        <button class="vchip" type="button" id="satChip" data-v="idle" aria-label="Run the naive searches">ICON-RUN</button></div>
      <div class="nstat" id="satStat"></div>
      <details class="nmore" id="satMore" hidden><summary>Levels</summary><div class="body" id="satBody"></div></details>
    </section>
    <section class="panel naive" id="tlPanel" data-state="idle" aria-labelledby="tlTitle">
      <div class="head"><h2 id="tlTitle" title="Naive, not the proof's method: the search of the remark beside Lemma 6. Every new endomorphism of the saturation, one per orbit, is tested by Definition 5 over supp X ⊆ A ⊆ supp f. If ⟨Σ⟩ is orbit-infinite, a trap or a leak turns up (Theorem 7).">Traps and leaks <span class="amb">in ⟨Σ⟩</span></h2>
        <button class="vchip" type="button" id="tlChip" data-v="idle" aria-label="Run the naive searches">ICON-RUN</button></div>
      <div class="nstat" id="tlStat"></div>
      <details class="nmore" id="tlMore" hidden><summary>Certificate</summary><div class="body" id="tlBody"></div></details>
      <div class="sr" id="nvLive" aria-live="polite"></div>
    </section>
  </div>
  <section class="panel" id="runPanel" …>…</section>
</main>
```

- At ≥ 980 px the panels sit under the definition in the left column, beside the steps (at 1280 px about 510 px wide).
- Below 980 px the order is definition, Saturation, Traps and leaks, Steps. Idle, each panel is one row (h2 and chip), about 66 px tall.
- In the fixture build (`FIXTURE_MODE`, or no `#src-naive`): both sections get `hidden`.

Each panel is the model's panel shape:
- a head with the h2, a muted `.amb` subtitle, and a verdict chip on the right;
- one muted status line (`.nstat`, empty and hidden when there is nothing to say);
- one collapsed `<details>`: the levels for Saturation, the certificate for Traps and leaks.

**The naive state in ui.js:**

```js
const NV = { w: null, gen: 0, dsl: null, state: 'idle', p: null, pAt: 0, t0: 0, base: 0, levels: [], res: null, err: null, stopTimer: null };
```
`state` is one of `idle`, `start` (reading the definition), `run`, `stopping`, `stopped`, `halted` (the worker was ended by the grace timer), `done` and `error`. `res.kind` says which verdict `done` holds. The time shown while computing is `NV.base + (now − NV.t0)`:
- `base` adds the computed span at every pause;
- `t0` is reset at start and at resume;
- after `done`, `res.ms` (the worker's) is shown.

**Saturation, by state.** The chip is `#satChip`; the status line is `#satStat`. Numbers as in the progress line (`toLocaleString('en-US')`); times with one decimal while computing (`secs1`), `runTime` after.

| state | chip: content, class | chip title | status line |
| --- | --- | --- | --- |
| idle | ICON-RUN | `Run the naive saturation and trap search (» in the run bar also runs the proof)` | (empty) |
| idle, box stale or empty | ICON-RUN, disabled | `Load the definition first (▸)` | (empty) |
| idle, the loaded text has a definition error | ICON-RUN, disabled | `Fix the definition first` | (empty) |
| idle, the proof's worker reading the definition | ICON-RUN, disabled | `Reading the definition` | (empty) |
| start | `…`, disabled | `Reading the definition` | `reading the definition… 0.3 s` |
| run | `…`, disabled | `Running; Stop stops it` | `level 5 · 1,234 orbits · 3.2 s`, plus `<span class="late"> · no report for 2.3 s</span>` after 2 s without a report |
| stopping | `…`, disabled | `Stopping` | `stopping…` |
| stopped, halted | ICON-RUN | `Go on from level 5` (halted: `Start again`) | `stopped at level 5 · 1,234 orbits · 3.2 s` (halted: append ` · worker ended`) |
| done, closed | `551 orbits`, `.yes` | `⟨Σ⟩ is orbit-finite: 551 orbits, by words of up to 7 letters (level 8 adds nothing).` + line 2 (comparison, below) + line 3 `11.9 s, of which 1.6 s in Definition 5 tests.` In general: N orbits, words of up to L letters, level L + 1 adds nothing, where L + 1 is the last row of `levels` (`new` 0) | `closed at level 8 · 11.9 s` |
| done, trap or leak | `∞`, `.no` | `⟨Σ⟩ is orbit-infinite: a trap at level 3 (Traps and leaks), so the saturation would not end (Lemma 6).` + `Stopped with 57 orbits.` | `stopped at level 3 · 57 orbits · 0.4 s` |
| done, open | `open`, `.unk` | `Not finished: more than 500 MB of data (estimated).` | `level 9 · 312,004 orbits · 48.1 s` |
| done, error; error | `!`, `.err` | `<message>`, then `a bug in the page, not a verdict` (a definition error never gets here: §5.3) | the message, `.err` |

**Traps and leaks, by state** (`#tlChip`, `#tlStat`):

| state | chip | chip title | status line |
| --- | --- | --- | --- |
| idle (and stale) | as Saturation's | as Saturation's | (empty) |
| start, stopping | as Saturation's | as Saturation's | as Saturation's |
| run | `…`, disabled | `Running; Stop stops it` | `level 5 · 87 endomorphisms tested · 3.2 s` |
| stopped, halted | ICON-RUN | as Saturation's | `stopped at level 5 · 87 endomorphisms tested` |
| done, closed | `none`, `.yes` | `No trap or leak: none of the 550 endomorphism orbits of ⟨Σ⟩ other than the identities is one (Definition 5), and the saturation closed.` + line 2 (comparison) | `none in 551 orbits · 550 endomorphisms tested · 11.9 s` |
| done, trap or leak | `trap` or `leak`, `.no` | `⟨Σ⟩ is orbit-infinite (Lemma 6): a trap, f = <wordInput.head, … past 30 letters> at x = <x>, A = <A>, found at level 3.` + `re-check ✓ · concrete check ✓` + (both kinds) `Also a leak at x = <x>, A = <A>.` (after the checks, which ran on the first witness only) + line (comparison) + `Definition 5. <DEF5>` | `level 3 · 12 endomorphisms tested · 0.4 s` |
| done, open | `open`, `.unk` | `Not finished: more than 500 MB of data (estimated). No trap or leak among the 23,000 endomorphisms tested.` | `none in 312,004 orbits · 23,000 endomorphisms tested` |
| done, error; error | `!`, `.err` | as Saturation's | as Saturation's |

- A check of the naive certificate that fails (re-check or concrete) adds ` !` to the `trap`/`leak` label, and to Saturation's `∞`, which rests on that certificate. Its title line then reads `check failed: <which>; a bug in the page, not a verdict`, as on the proof's chip.
- `data-v` of each chip: `idle`, `run`, `closed`, `inf` (∞), `none`, `trap`, `leak`, `open`, `error`.
- `data-state` of each section: NV.state, with `done` refined to the chip's `data-v`.

**Comparison with the proof's verdict** (line 2 of the closed and trap/leak titles). It applies once the proof's verdict step exists and is `closed`, `trap` or `leak`; for `open` or `error` there is no line:
- they agree when both are finite with the same count, or both are infinite. The line is then `The proof's run: 551 orbits.` (or `The proof's run: a leak.`);
- otherwise the naive chips that hold a verdict get ` !`, and the line reads `Differs from the proof's run (549 orbits): a bug in the page, not a verdict.`

A trap here and a leak there agree: del_a is both, and the two searches may name different kinds. The proof's own verdict chip is not changed by the comparison.

**The details.**
- `#satMore`, summary `Levels`. Shown (`hidden` off) once level 0 is in. The body is a compact table (`simpleTable`), one row per complete level:

  | level | new | orbits | endomorphisms tested |
  | --- | --- | --- | --- |
  | 0 | 1 | 1 | 0 |
  | 1 | 1 | 2 | 1 |
  | … | | | |

  Numbers right-aligned (`td.num`). The last row of a closed run is the level that adds nothing (`new` 0). Long runs: all rows; levels are few.
- `#tlMore`, summary `Certificate`. Shown only for a trap or leak. The body is `certHTML(r.cert, '', true)`. It prints no `found at` line because `c.step` is undefined (certHTML already tests `c.step !== undefined`). Then one line `<p class="small">level 3 · re-check ✓ · concrete check ✓</p>`. The morphism's rows come inline (§5.1), so `morphList` renders them without a request; Copy takes `wordInput.full`.
- A click on a chip that holds a verdict opens its panel's details and scrolls them into view (`block: 'nearest'`).

**Stale.**
- The panels follow the proof's rule: an edit that makes the box differ from the loaded text adds `.stale` to both sections (`#satPanel.stale .nstat, #satPanel.stale .nmore`, the same for `#tlPanel`: opacity .45).
- An idle chip is disabled with the title `Load the definition first (▸)`.
- A chip that shows a verdict keeps it, dimmed with its panel. Unlike the proof's chip it does not turn back into »: the naive chip's » would run on the loaded text, not the box, which is confusing while the box differs. The proof's » covers that case.
- A run in progress goes on, as the proof's does.
- Restoring the text clears `.stale`.

### 5.3 Behaviour

- **» in the run bar** (data-v `?`; the chip's click handler):
  - `act === 'load-run'` (stale): `loadBox({steps: 1, end: true, naive: true})`. `runPlan` gains, before its `P.end` branch, `if (P.naive) { P.naive = false; naiveGo(); }`, so when `loaded` arrives the naive worker starts on `S.loadedDsl`, then `compute('run')` runs as now. A definition error never starts the naive worker (`loaded` never comes), so the panels stay idle. `load()`'s default plan gets `naive: false`.
  - `act === 'run'`: `compute('run')`, then `naiveGo()`.
- **» on a naive chip:** `naiveGo()` only; the proof is not touched.
- **`naiveGo()`:**
  - NV.state `idle` or `halted`: start a new worker on `S.loadedDsl`;
  - `stopped`: post `resume`;
  - anything else: nothing (running, or already answered).
- **▸ never starts the naive panels.** "Run on the >> button": they are run-to-the-end tools.
- **■ (`stopAll()`):**
  - the proof: today's `stop()` when it is busy or paused;
  - the naive worker: when it is in `run`, set NV.state `stopping` and post `stop`. If `paused` does not come within STOP_GRACE (1200 ms), terminate it: NV.state `halted`.
  - the naive worker in `start` (still reading the definition, nothing computed): terminate it; NV.state `idle`, the panels as after a reset.
  - ■'s visibility (§4.5) counts the naive worker as computing in `start`, `run` and `stopping`.
  - Either way the levels so far stay on screen. » (either) goes on from there; after `halted` it starts again.
- **When one side answers first:**
  - The proof's verdict does not stop the naive worker, and a naive verdict does not stop the proof. Each runs to its own verdict, its limit or ■. The user compares the times.
  - On the shifter and qabc the naive panels answer (551, 100) while the proof's run ends open.
  - On an orbit-infinite input without an early trap, the naive worker runs until its memory limit or ■.
- **Reset:**
  - Every `load()` and Clear terminate the naive worker and reset NV to `idle`. Panels reset: chips », status lines empty, details hidden and emptied.
  - `load()` is behind a chip click, the dice, ▸ in its Load role, » in its load-run role, a batch row, and a restore.
  - A new definition never shows the previous definition's levels.
- **Restore** (hot snapshot): unchanged. NV is not saved; after a reload the panels are idle. Nothing runs on open.
- **Messages from an old worker** are dropped by generation, as for the proof (`NV.gen`).
- **Rendering.**
  - `renderNaive()` updates both panels.
  - It runs on every naive message (throttled as `scheduleLive` is), and on the existing 250 ms interval while NV.state is `start`, `run` or `stopping`; the interval's condition becomes `S.busy || S.stopping || NV computing`. So each status line changes at least every 250 ms while computing: its time has one decimal.
  - `renderBar` also runs on naive state changes (■'s visibility).
- **The dock** (`renderDock`). It shows when the run bar is out of view and either:
  - the proof is live (today's rule): today's content;
  - or only the naive worker computes: the text is `saturation · ` + `#satStat`'s text, with ■ and no ▸.

### 5.4 Memory and limits

`Naive.LIMITS = { memory: 500, storeRecords: 250000, wordLetters: 200000 }`, overridable by `opts.limits` (the tests use small ones). Tests may also pass `opts.ms`, a deadline that ends the run `open` with `not finished within the limit: time`. The page passes none of these.

- **Memory, 500 MB estimated.**
  - The engine's estimate: per record `Engine.MEM.rec + Engine.MEM.row × table rows + key length + word bytes` (engine.js `recBytes`), added to `ctx.mem`; checked as `Engine.memUsed(ctx) > 500 × 1048576` after each record.
  - That estimate ran 1.0–1.5 × the live Node heap (test/REPORT.md, C2), so the worker stays under about 750 MB, and less in Chrome.
  - The proof's worker, at its own limit of 2000 MB estimated, peaked at about 1.7 GB of heap in headless Chrome (REPORT.md C2). With the naive worker the page stays under about 2.5 GB in the worst case.
  - The naive runs measured used little: the shifter 32 MB of heap; sec4, qabc and the stress inputs at most 64 MB in 40 s.
- **At the limit:** both chips `open` (§5.2); the reason is the engine's sentence with `not finished within the limit: ` dropped (`openReason`).
- **Stopped:** the worker keeps its store, at most the limit, until a reset or a resume.
- **Done or error:** the worker is terminated at once (§5.1), so a finished naive run holds no memory.

Timings of the prototype (scratch/designer/naive-proto.mjs, Node, one core; the page's worker is about as fast):

| input | naive result | levels | time |
| --- | --- | --- | --- |
| del, swap, delconst, lift1, lift2, m3011, c4003 | trap (both kinds) at level 1 | — | < 10 ms |
| tab | trap at level 3 | 1, 1, 1 | 1 ms |
| const, h, gabc, se, binom, nonstrong | closed: 2, 3, 5, 4, 3, 1 (as examples.js) | | ≤ 4 ms |
| sec4 | closed, 34 | 1, 7, 26, 0 | 25 ms |
| qabc | closed, 100 | 1, 1, 8, 28, 54, 8, 0 | 1.0 s |
| shifter | closed, 551 | 1, 1, 16, 75, 191, 178, 77, 12, 0 | 11.9 s (1.6 s in tests) |
| test/inputs/minus8 | still in level 1 after 40 s | | — |
| test/inputs/set7-transp | 12 orbits by level 4 after 40 s | | — |

On m3011 and c4003 the proof's run ends open after 30 s or more (REPORT.md C5), while the naive search finds a generator that is itself a trap at once. The page shows this without comment.

### 5.5 Styles

```css
.col { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.panel.naive { gap: 6px; padding: 12px 18px 12px; }
.panel.naive .head { align-items: center; }
.panel.naive h2 { font-size: 16px; }
.panel.naive h2 .amb { font-size: 14px; }
.panel.naive .vchip { font-size: 15px; height: 28px; min-width: 42px; padding: 0 9px; }
.panel.naive .vchip .ico { width: 16px; height: 16px; }
.nstat { font-size: 13px; color: var(--muted); font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
.nstat:empty { display: none; }
.nstat.err { color: var(--no); font-weight: 500; }
.nstat .late { color: var(--unk); }
.nmore { padding-top: 6px; }
.nmore summary { font-size: 13.5px; }
.panel.naive.stale .nstat, .panel.naive.stale .nmore, .panel.naive.stale .vchip:not([data-v="idle"]):not([data-v="run"]) { opacity: .45; }
.sr { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; border: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@media (max-width: 560px) { .panel.naive { padding: 10px 12px 10px; } }
```

- The chips reuse `.vchip`'s colours: `.yes`, `.no`, `.unk` and `.err`.
- `.vchip[data-v="idle"]:disabled` takes the rule `.vchip[data-v="?"]:disabled` has (muted outline): extend that selector.
- `cursor: progress` for `data-v="run"`, as on the proof's chip.
- Dark mode comes from the variables.

---

## 6. What does not change, and the tests

### 6.1 Unchanged

- The proof's engine and every step, step kind, limit and string it produces.
- serial.js and the recorded fixtures.
- The step tree and the step detail, the ladder and `#where`.
- The refs line, the chips' grouping and every other chip, except the hovers of qabc and sec4 (§3.2).
- Options: the random settings, the per-step pause and the batch; the batch has its own worker and is not affected.
- The hot snapshot format and `FIELDS`.
- Boot: the default example loaded with step 1 only.
- The not-in-the-text marks.
- The keyboard.

### 6.2 Unit tests (`NODE_OPTIONS=--max-old-space-size=2048 node --test --test-concurrency=1 test/*.test.mjs`)

- `node --test` runs each test file in its own child process. A `--max-old-space-size` given on its command line does not reach them: checked with Node 24.9, `node --max-old-space-size=300 --test` gave a child a heap limit of 4288 MB. Through `NODE_OPTIONS` it does (492 MB for 300, the young generation added). So the limit goes in `NODE_OPTIONS`.
- The children also run in parallel by default. `--test-concurrency=1` runs them one at a time, so naive.test.mjs (about 25 s of saturation) never overlaps the others.

- **test/unit-conditions.test.mjs** (new): §1.8 and §2.3.
- **test/naive.test.mjs** (new). Each case drives `Naive.run` to the end with a deadline (`opts.ms`); `test/slow.mjs` gives the expected results. One process, cases in sequence.
  1. Every library example, the heavy ones included: the naive result against `slowRun`:
     - kind closed against closed, with equal counts and equal `levels` arrays;
     - trap or leak against `tl`, with equal levels (`r.level` = slow's `len`; the least level with a trap or leak is canonical) and equal `levels` arrays (both hold the complete levels before the hit). The kind (trap or leak) is not compared: a morphism can be both, and the two searches may name either (slow.mjs says leak for tab and del, the prototype trap; both hold).
     - The closed counts also equal examples.js's `count`: 551 for the shifter, 100 for qabc, 34 for sec4.
     - Expected time: about 15 s for the naive side (shifter 12 s, qabc 1 s) and about 8 s for slow.mjs (shifter 6.9 s, qabc 0.5 s, sec4 58 ms; all checked 2026-12-17: the same counts and levels as the prototype).
  2. 30 random draws: seeds 1–15, monoid and category, the UI's default settings, skipping draws whose generators are traps or leaks (as the batch does). Each side has a 10 s deadline. Compare where slow.mjs is decisive (not `open`) and the naive side ends within its deadline; report how many were compared (at least 20 expected).
  3. Every trap or leak: `N.trapAt`/`leakAt` holds at the freshened x, and `checks.recheck.ok` and `checks.concrete.ok` are true.
  3a. naive.js's `trapSearch` against `N.isTrapSearch`: on every endomorphism record tested in cases 1 and 2 (or the first 2,000 of them), driven to the end, it gives the same trap and the same leak (x and A), or the same nulls.
  4. Limits: the shifter with `limits.memory: 1` ends `open` with `more than 1 MB of data (estimated)`; with `limits.storeRecords: 100` it ends `open` with the records reason; both before its end.
  5. Progress: on the shifter, the gaps between consecutive `progress` events (and from the start, and to the end) are at most 500 ms. Each `level` event's row agrees with the final `levels`.
  6. The worker protocol through a stub `self` (`{ postMessage: m => out.push(m), onmessage: null }`, driving `self.onmessage({data})` and running the event loop with `await new Promise(r => setTimeout(r, …))`):
     - start on the shifter; after 1 s, stop. `paused` arrives within 500 ms, and no `progress` arrives in the following 1 s.
     - resume. `done` with 551 arrives.
     - a certificate's posted form has `morph.rows`, no `morph.rowsRef`, and `wordInput.full`.
- **examples.test.mjs, verify-serial.test.mjs, unit-*.test.mjs, regress-fixer.test.mjs:** unchanged; they must still pass (59 tests today).
- **test/crosscheck.mjs** (`--examples` skips heavy ones): unchanged.

### 6.3 UI tests (one headless Chrome at a time; close it when done)

**test/ui-smoke.mjs** (fixture build):
- 15 chips with titles, three of them dashed (qabc, sec4, shifter); `#examples .chip[data-id="shifter"]` has the label `shifter`. Clicking it ends in the fixture worker's "no recorded stream" error, as the other unrecorded chips do.
- Replace every `#b-next` `textContent` check:
  - `'Next'` → `dataset.act` in `select`/`step`;
  - `'Load'` → `dataset.act === 'load'`;
  - `'Continue'` → `dataset.act === 'continue'`, and the title still matches `/Continue for 2\.0 s/`.
- Each control has an aria-label and an SVG and no text: `#b-prev`, `#b-next`, `#b-halt`, `#dock-next`, `#dock-stop`, and `#verdict` while `data-v="?"` (aria-label `Run to the end`).
- The naive panels are hidden (`#satPanel[hidden]`, `#tlPanel[hidden]`).
- `#syntax` closed by default; open, it shows `ul.syn` with 8 items, and the page still has no sideways scroll at 400 px.
- The word-count rule (NOTES_CHECK) holds with `#syntax` open: the bullets are inside `<details>`, which the check skips only when closed. So add `#syntax` to its skip list, as the one sanctioned reference.

**test/ui-engine.mjs** (engine build). Its `light` part keeps running every light chip to the end with »; that now also runs the naive panels.
- **boot:** both panels idle, chips » enabled, status lines empty. 2 s later still idle: nothing runs.
- **light:** for each light example, after the proof's verdict, wait until both naive chips hold a verdict (≤ 5 s each). Then:
  - closed examples: `#satChip` reads `N orbits` with examples.js's count, and `#tlChip` reads `none`;
  - trap and leak examples: `#tlChip` reads `trap` or `leak`, and `#satChip` reads `∞`;
  - no chip has ` !`; `#tlChip`'s title has `re-check ✓ · concrete check ✓`;
  - `#satMore` opens and has one row per level.
- **shifter** (new part):
  - the chip loads step 1 only;
  - `#satChip` » (not the run bar's) runs only the naive search. The proof stays at step 1, `#runPanel[data-state="idle"]`.
  - Sample `#satStat` every 100 ms: it changes at least every 500 ms. Within 60 s `#satChip` reads `551 orbits` and `#tlChip` reads `none`.
  - Then another chip: both panels are idle again.
- **stop** (new part, on the shifter):
  - `#satChip` »; after 2 s press ■. `#satPanel[data-state="stopped"]` within 1.5 s; the status line `stopped at level …` does not change for 1 s.
  - » again: it finishes with 551.
- **stale:** an edit dims both panels and disables an idle naive chip; undo restores.
- **controls:** ▸'s `data-act` sequence through se as in the `next` part (`step` at the last step, `select` before it); → still steps.
- **sec4:** the run bar's » now also starts the naive panels. Within 2 s `#satChip` reads `34 orbits`, while the proof's progress line keeps changing at least every 500 ms (the existing sampling). ■ stops the proof, as now.
- **dice, open, maxtime, batch, hot:** unchanged. hot: after a reload the naive panels are idle.
- **open** (minus8 by »): the naive worker started with it stays in level 1 for minutes (§5.4). Once the proof's verdict is in and `#satPanel[data-state="run"]`, the part presses ■, which now stops only the naive worker, and checks `#satPanel[data-state="stopped"]`. So no naive run grinds on in the background of the later parts. The same goes for every part that runs » on a test input outside the library (random draws included): once the proof's verdict is checked, ■ if the naive worker still computes.

**test/ui-screens.mjs**, states to add or refresh. Widths 400, 700 and 1280; six themes for the new states; full-page shots at 1280:
- `start`: the new controls, idle panels, the shifter chip in the chip row;
- `se-verdict`: run by », with three verdicts (`4 orbits`, `4 orbits`, `none`);
- `tab-verdict`: run by », with the proof `trap`, Saturation `∞` and Traps and leaks `trap`; `#tlMore` open;
- `shifter-naive` (new): the shifter loaded, its naive search run from `#satChip` to `551 orbits` (`#satMore` open), the proof at step 1;
- `naive-running` (new): the shifter's naive search 3 s in, its status line live; stopped after the shot;
- `syntax` (new): `#syntax` open, at 400 and 1280;
- `midrun`: as now (sec4 by »), so the shot also shows the naive panels closed at 34.

Per shot, as now: no sideways scroll, no console error, the expected `data-state`s.
- States run by » (`se-verdict`, `tab-verdict`, `midrun`) wait for both naive chips to hold a verdict before the shot, so the shots do not depend on timing.
- `open` (minus8 by »): ■ once the proof's verdict is in and `#satPanel[data-state="run"]`, before the shot, as in ui-engine's open part; the panels then show `stopped at level 1 …`.
- Each state is computed once per width and then shot in the six themes, as now; the shifter's naive run thus happens three times (about 12 s each).

### 6.4 After the tests

No Chrome or node process of the tests may be left running. test/REPORT.md gets a short section for this round: the commands, the counts and the timings.

---

## 7. Questions settled (with the choice made)

1. **One worker for both panels or two?** One. They need the same store; one walk halves memory and CPU, and each answer completes the other (§5.1).
2. **Should the saturation stop when a trap is found?** Yes. It would never close (Lemma 6). Its chip shows `∞`, and the title says the trap search found it.
3. **Should the naive panels stop when the proof answers, or the reverse?** No: each runs to its own verdict, its limit or ■, so the times can be compared.
4. **How do the naive panels start after a manual ▸ run to the end, when » has become the verdict?** Their own chips read » and run the naive search alone. The run bar's » runs everything. ▸ never starts them.
5. **What does ■ do to the naive worker?** It pauses it (state kept); » resumes it. It is ended after 1.2 s without an answer.
6. **The memory limit:** 500 MB estimated, with 250,000 records; at the limit, `open` (§5.4). The worker is terminated as soon as it answers, so only a stopped run holds memory.
7. **Which of trap or leak when a morphism is both?** `trap`, with the leak's witness in the title. Comparisons with the proof's verdict treat trap and leak alike.
8. **Do the naive panels check their answer?** Their certificate gets the re-check and the concrete check. A closed answer is compared with the proof's count when the proof has one; a mismatch marks ` !`.
9. **Are the panels tagged "not in the text"?** No: they are not steps of the proof's run, and the amber tag means a step not in the text. Their h2 titles say "Naive, not the proof's method".
10. **Where are they?** Under the definition in the left column, so they sit beside the steps at ≥ 980 px; below it, before the steps, on narrow screens. They are hidden in the fixture build.
11. **Stale naive verdicts:** kept and dimmed; the chip does not turn back into » (§5.2).
12. **▸'s Load and Continue:** the same icon; the meaning is in `title`, `aria-label` and `data-act`, and the state shows elsewhere on the page (§4.3).
13. **» keeps `data-v="?"`:** it still means "no verdict yet", and keeps the tests' and the CSS's hooks.
14. **Comma precedence in conditions:** loosest, below `or`. A comma-separated list is a conjunction of disjunctions, as side conditions are written ("x ∈ {a, b}, y ≠ c"). Old definitions keep their meaning.
15. **Conditions on `*` or a bare orbit name:** an error (there is nothing to constrain). Today one is silently ignored on `*`.
16. **Unicode synonyms:** `≠` (already), `¬`, `∧`, `∨`. No `!~`: write `not (…) ~ (…)`.
17. **Reserved words:** `and`, `or`, `not`, `mod`, reserved for every name (parameters, generator atoms, variables), so that a condition can always be read.
18. **The shifter's label:** `shifter`, short and the user's name for it, with the maths in the hover. Alternative: `q_abc on (𝔸 choose 2)`, a one-word change in examples.js if the user prefers the notes' style.
19. **The shifter's expected answer:** 551, confirmed by two brute forces on pools of atoms and by test/slow.mjs (§3.2). The proof's run ends open there; the hover says so, as qabc's does.
20. **Not now, not precluded:** `Naive.run(ctx, G)` takes any generating set and words over G, so the recursive variant can call it at every IH call. The call-graph and generator pictures are untouched.

---

## Changelog: the critic's review (2026-12-17)

Checked point by point against the user's request. Every asked item is there: the shifter chip, the bulleted syntax with what is optional, conjunction and disjunction, `~ mod`, arrow-only controls with » for "?", and the two naive panels run by ». The two "not now" items are neither built nor precluded. Also checked:
- the grammar: precedence, `|` against `or`, and commas in tuples against commas as and; the reference parser's self-test passes;
- `~ mod` against the brute force: the criterion is exact for the equality atoms;
- 551: the designer's orbit BFS is a sound canonical form, with n = 10 leaving two atoms to spare;
- the semantics of the naive panels: Lemma 6 for a trap or leak, closure for orbit-finite; the search is the remark beside Lemma 6.

Changes:
1. **§2.2, the syntax help.**
   - The rule bullet said "the right side uses names of the left". That is wrong: it may use any of the generator's atoms, as the bullet's own `D(a, x) -> D(b, x)` does.
   - Each bullet now says what is needed and what is optional.
   - The member bullet adds: no variable twice; a variable may equal a parameter; on a `sym` orbit the entries match in any order (the shifter relies on this).
   - The `~` example `(x, y) ~ (a, z) mod {a}` was degenerate ("fixing a, sends x to a"), and z was out of scope. It is now the schema `(x, y) ~ (u, v) mod {a, b}`.
   - The help says to write `or`, not a second `|`, and that several member lines are also an or.
   - The pre block's `~` line gets the comment `# the {a}-orbit of (a, b)`.
   - The non-idiomatic `x ~ a mod {b}` (which is just x ≠ b) becomes `x ~ y mod {a, b}`; its old-syntax equivalent builds in §2.3's template (scratch/critic/help-check.mjs).
   - §2.3's fragments follow.
2. **§1.1, §1.6: two specific error messages.** A second `|` gets `write "or" inside a condition, not a second "|"`. `mod {a b}` gets `separate the atoms after mod with commas, e.g. mod {a, b}`. cond-ref.mjs gives misleading generic messages for both, and gen and object lines separate atoms with spaces, so `mod {a b}` is a likely slip.
3. **§3.2: hovers.**
   - The shifter's hover now has "for x ≠ b" and the same "§7 margin, …" form as qabc's.
   - It says "the proof's run stops open", because with the naive panels the page itself closes the shifter in about 12 s.
   - qabc's hover ("the page stops open") and sec4's ("34 orbits, in about 3–4 min") become wrong or misleading once the naive panels answer in about 1 s and 25 ms, so both are reworded (§6.1 notes the exception).
4. **§5.1: the Definition 5 test ticks inside.** `N.isTrapSearch` is 2^|supp f ∖ supp X| × keys with no tick. On an orbit-infinite input with growing supports, one test could block progress and `stop` for seconds. naive.js gets its own generator copy, `trapSearch`, which gives the same result, ticks per (A, x) and calls the exported `trapAt`/`leakAt`. A test checks that it agrees (§6.2, 3a).
5. **§5.1, §5.4, §7.6: the naive worker is terminated as soon as it answers.** Its posted result is self-contained. Before, an `open` run kept up to 500 MB estimated alive until the next load.
6. **§5.3: ■ while the naive worker is still reading the definition** terminates it and returns to idle. Before, that state was not covered. ■'s visibility counts `start` as computing.
7. **§5.2: titles.**
   - The Traps-and-leaks h2 title now says the search is the remark beside Lemma 6, and that by Theorem 7 it finds a trap or leak whenever ⟨Σ⟩ is orbit-infinite. Together with the saturation, that is why the two panels decide.
   - The closed title's "pass Definition 5's search" (ambiguous) is reworded.
   - A failed check of the naive certificate now marks Saturation's `∞` with ` !` too, since `∞` rests on that certificate.
8. **§6.2, §0: the node heap limit did not reach the tests.** `node --max-old-space-size=… --test` does not pass the flag to the per-file child processes: checked on Node 24.9, a child had a 4288 MB limit. The command is now `NODE_OPTIONS=--max-old-space-size=2048 node --test --test-concurrency=1 test/*.test.mjs`: the limit through NODE_OPTIONS, which does propagate, and one file at a time (no parallel heavy jobs).
9. **§6.3: machine load and determinism in the UI tests.**
   - The parts and shots that run » on minus8 (or on random draws) press ■ once the proof's verdict is in, so no naive run grinds on in the background.
   - The » shots wait for the naive verdicts before the shot.
10. **§1.6: escaped `|` in the error table** so that it renders, with a note that the messages have a plain `|`.

Left as designed (judgement calls, not errors): ■ as an icon (the row is then all icon buttons); the naive panels' own » chips (needed after ▸ to the end); the comparison line in the naive chips' titles; the Unicode synonyms ¬ ∧ ∨, which the help does not list; the comma binding loosest; the label `shifter`.

## Changelog: the fixer's round on the reviewer's findings F1–F7 (2026-12-18)

- **F1** §5.5: the stale rule dims a verdict chip too, as §5.2 says (not the idle », which has its own disabled look, nor a running …).
- **F2** §2.2: the pre's comments go above the members, and the "more conditions" lines are indented by one space. Every line is at most 39 characters, which fits the box at 400 px (41 did not: 328 px in 317).
- **F3** §2.2: the bullets nest. Orbit, object, member, gen and rule each have Needed and Optional sub-bullets; the condition's bullet has one sub-bullet per form (=, ≠; ~ mod; and; or; not; precedence; names). No sub-bullet runs past 40 words.
- **F4** §5.2: the idle chips say `Fix the definition first` after a definition error and `Reading the definition` while the proof's worker reads it.
- **F5** §5.2: when level 1 adds nothing, the closed title reads `N orbits, by the identities alone (level 1 adds nothing).`
- **F6** §5.2: the status lines are no longer live regions (they tick four times a second). One visually hidden live region, `#nvLive`, says the changes of state only: `Running the naive searches`, `Naive searches stopped at level N`, then the two chips' aria-labels (e.g. `Saturation: 551 orbits. Traps and leaks: none.`). The proof's `#progress` is still a ticking live region, as design-minimal.md has it.
- **F7** §5.2: `Also a leak …` comes after the checks line.

## Changelog: one naive panel (2026-12-18)

- §5.2–§5.5: the user asked for the two naive panels in one. `#satPanel`, titled `Naive saturation`, has one chip (» idle, … running, `N orbits`, `trap` or `leak`, `open`, `!`; `data-v` idle, run, closed, trap, leak, open, error), one status line (`level 5 · 191 orbits · 87 tested · 3.2 s`; `closed at level 8 · 550 tested · …`, `found at level 3 · …`, `stopped at level 5 · …`) and one collapsed details (`Levels`, or `Levels and certificate` once a trap or leak is found). `#nvLive` says `Running the naive saturation`, `Naive saturation stopped at level N`, then the chip's aria-label (e.g. `Naive saturation: 551 orbits`). The `#tl…` ids are gone; src/naive.js and the behaviour of » and ■ are unchanged. Where §5 still describes two panels, this entry holds.
