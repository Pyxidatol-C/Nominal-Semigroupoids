# The old calculator: anatomy and a reuse plan

Subject: `/private/tmp/claude-501/s/760123997835/scratchpad/calc/old/old-calculator.html`, the single-file app "Orbit-finiteness, step by step" (2862 lines).
Headless runs and scripts: `/private/tmp/claude-501/s/760123997835/scratchpad/calc/scratch/old-run/`.
Result numbers below cite the current proof by compiled number (`calc/build/MT26.txt`, `calc/spec/numbering.txt`).

## 0. Summary

- The app is a page plus a Web Worker. Six script blocks (core, canon2, dsl, random, engine, serial) are concatenated into the worker; examples and ui run in the page.
- The nominal-sets core (Core, Canon2) is generic and sound in the cases measured, and the input language (DSL) can express every example of the current notes that I tried (section 4.4).
- The Engine follows the old proof: levels, a measure ρ, saturation of ⟨Σ₁⟩ with a pump search on every loop, images or Δ = Σ₀ ∪ ⟨Σ₁⟩Σ₀, restrictions with "separation" tags, Up/Down bounds, and lifting a pump level by level. None of that control flow survives. Its infrastructure does: orbit stores keyed by canonical forms, object types with tags, placements, words and the `tick` pause protocol.
- Everything except the UI runs in node with no stubs. The UI also boots in node with a ~60-line DOM stub and an in-process Worker. All 16 examples give their expected verdicts. Times range from 0 to 0.5 s, and seed 354 is the slowest at 503 ms.
- Main pitfalls, each with evidence in section 5:
  - Canon2 stops being exact above 5040 orderings. It then reports `A ∖ {8 atoms}` as rigid, i.e. strong, which is false.
  - `Math.max(0, ...array)` overflows the stack at about 125k orbits. This was observed as a crash.
  - Fn tables are total over a fixed list of orbits, with only 4 preallocated ⊥ points.
  - Random draws ignore orbit symmetries, so about a third of draws are rejected.
  - The DSL option `max-time` is dead.
  - The worker's batch loop needs globals.
  - The "fresh copies" panel never receives data.
- Reuse estimate:
  - about 1,600 of the ~2,700 code lines can be kept (Core, Canon2, DSL, Random, the worker loop, UI shell, CSS, and the UI pieces);
  - the new engine plus its serialisation and detail views is roughly 1,900 to 2,300 new lines (section 6.5).

## 1. File layout

| lines | block | lines of code | role |
| --- | --- | --- | --- |
| 1–8 | head | | Google Fonts link (IBM Plex Sans/Mono, Source Serif 4), with local fallbacks |
| 9–196 | `<style>` | 186 | CSS variables, light/dark, layout, tracker, detail, pills, tables |
| 198–316 | HTML shell | 118 | header, aside (library, random, batch), main (editor, controls, example note, tracker, detail, docs) |
| 317–866 | `src-core` | 548 | `Core`: atoms, orbits, functions, sets, objects, morphisms, old pump test, rendering |
| 867–1038 | `src-canon2` | 170 | `Canon2`: canonical forms of structures, automorphisms |
| 1039–1277 | `src-dsl` | 237 | `DSL`: parser and builder of the input language |
| 1278–1437 | `src-random` | 158 | `Random`: seeded random examples, emitted as DSL text |
| 1438–1981 | `src-engine` | 542 | `Engine`: the old procedure, as a generator of events |
| 1982–2184 | `src-serial` | 201 | `Serial`: state to plain data, and the worker message loop |
| 2185–2436 | `src-examples` | 250 | `Examples`: 16 examples |
| 2437–2860 | `src-ui` | 422 | the page logic (IIFE, no exports) |

- Every block except `src-ui` ends with `if (typeof module !== 'undefined') module.exports = X;`. The ui block is an IIFE with no exports.
- Every block finds its dependencies as `(typeof Core !== 'undefined') ? Core : require('./core.js')`. So the blocks work both concatenated and as CommonJS files.
- The worker source is built at run time: `SRC_IDS.map(id => $(id).textContent).join('\n') + '\nSerial.workerMain(self);'` goes into a Blob URL, which feeds `new Worker`.

## 2. Data representations

### 2.1 The space Q

- `space = makeSpace(orbits)`.
- `space.orbits` is a list of orbits `{name, dim, group, style: 'tuple'|'set', index}`. Orbit i is the set of injective `dim`-tuples of atoms modulo `group` ≤ Sym(dim). The group is given as the list of all its permutations (arrays of positions), closed by `permClosure`.
- After the user's orbits come:
  - `NBOTS = 4` zero-dimensional orbits `⊥₁ … ⊥₄`, flagged `bot: j`. They are "bottom points for quotient categories, one per depth of nesting", and are never used by the Engine;
  - the orbit `—` (UNDEF, flagged `undef`), always last. `space.UNDEF` is its index, and `UNDEFV(space) = {o: UNDEF, t: []}`.
- Other fields:
  - `space.byName` maps user orbit names only;
  - `space.dim` is the largest user dimension;
  - `space.keyCache` caches `enumKeys` by `U.join(',')`, and is cleared wholesale above 4000 entries;
  - `space.omCache` is created lazily by the dead `objectMaps`.
- Atoms are positive integers; variables are negative integers.

### 2.2 Patterns and keys

- A pattern is `{o, t}`: orbit index o and a tuple t of length `dim`. Entries are atoms (> 0) or variables (< 0). A variable stands for a fresh atom outside the relevant support, distinct from the other variables.
- `canon(orb, t)` minimises t lexicographically over the group, renaming variables to -1, -2, … in order of first appearance. It returns `{key: index + '|' + t.join(','), map, t}`, where `map[k]` is the original variable of canonical variable -(k+1).
- A key over U, i.e. a canonical pattern with constants in U, is exactly one Aut_U(𝔸)-orbit of Q + {—}.
- `enumKeys(space, U)` lists all of them, `{key, o, t}`, orbit by orbit.
- Count per orbit of dimension d with trivial group and |U| = m: Σ_j C(d, j)·m(m−1)⋯(m−j+1). Measured totals over all orbits: Q = 𝔸 ⊔ 𝔸^(2) ⊔ 𝔸^(3) with |U| = 8 gives 616 keys; Q = 𝔸 ⊔ 𝔸^(2) with |U| = 8 gives 87.
- `canonFixed(orb, t)` gives the canonical key of a tuple without renaming variables. `patEq` compares two patterns with it.

### 2.3 Functions (Fn)

- An Fn is a finitely supported total function on Q + {—}, stored at its least support: `{supp: sorted atoms, suppSet, table: Map key → value pattern, keyPat: Map key → {o, t}}`.
- The value of key k is a pattern over the atoms of supp and the variables of k. It may drop variables, but it may not invent them.
- A partial function X ⇀ Q is stored with value `—` outside X, and `—` ↦ `—`. So the Fn of a morphism is supported exactly by the graph of the morphism: the domain is recoverable. This is the paper's supp(f).
- The table has one row per key of `enumKeys(space, supp)`, over all orbits of Q, the four ⊥ and `—` included. `mkFun` checks nothing; `evalAt` throws `missing key` if a row is absent.
- `evalAt(space, f, o, t)` evaluates at any pattern. Atoms outside `f.supp` are temporarily turned into variables, then mapped back.
- Composition is diagrammatic: `compose(space, f, g)(x) = g(f(x))`, as in the notes (x f g). It tabulates over W = supp f ∪ supp g and then calls `reduceSupport`.
- `reduceSupport` tests each atom a with `supportedWithout`. The test: every key over W∖{a} must not produce a, and substituting a for each variable must commute with f.
- A set W ⊆ Q is its identity Fn id_W (— outside W), at its least support. So `supp(W)` is the least support of the set.

### 2.4 Objects and morphisms: two layers

- **Core layer**, used only by DSL output and dead code:
  - an object is `{chain: [W_0, …, W_k], supp, key}`. Its points are W_k; the earlier sets are separation tags of the old proof (Lemma 3.6 there);
  - a morphism is `{f, src, tgt, U}`, where U = supp f ∪ supp src ∪ supp tgt.
- **Engine layer**, used by the procedure:
  - an object is a reference `ref = {T, args}` to a type T;
  - a type is one Aut(𝔸)-orbit of objects of one category: `{id, cat, n, rep: {W, tags}, mu, key, aut, rigid, name, …}`;
    - the representative's atoms are 1..n;
    - `rep.W` is the point set, an Fn;
    - `rep.tags` is a list of references `{lab, args, aut}` to objects of other categories, which are the separation tags;
    - `args[i-1]` is where rep atom i goes;
    - `T.aut` lists the automorphisms of the representative, as position permutations, from `Canon2.automorphisms`;
    - `T.rigid` means `aut.length === 1`, which is strongness;
  - `objKey(ref) = typeLab + ':' + args`, with args minimised over `T.aut`. It decides object equality, composability (`composeM`) and loops (`isLoopM`);
  - a morphism is `{f, src: ref, tgt: ref, U}`, with U = supp f ∪ src.args ∪ tgt.args.

### 2.5 Canonical keys (deciding one Aut(𝔸)-orbit)

`Canon2.normalize(space, U, fns, refs, cap = 5040)` works as follows:

1. Refine atom classes. Each row of each Fn is serialised once per atom it contains (`lineSerial`), and the same is done for each ref (`refSerial`). Signatures are hashed (cyrb53) and refined until the partition is stable. All of this is invariant under isomorphism.
2. Order the atoms by class, and try every ordering inside the classes (`orderings`). Take the lexicographically least full serialisation, `fullSerial`: the sorted `serialLines` of each Fn joined by `§`, then the refs.
3. Return `{key: |U| + '#' + class sizes + '#' + best, mp: atom → 1..m, order, exact}`.
4. If the number of orderings exceeds `cap`, fall back to the class order without search. The key is then prefixed `~`, `exact: false`, and isomorphic structures may get different keys (pitfall 1).

The procedure uses it as follows:

- a morphism's key is `normalize(U, [f], [srcRef, tgtRef])` (`Engine.normM`);
- `Engine.addIfNew(ctx, store, h)` keeps one representative per key, renamed to atoms 1..m. This is how the procedure decides that two morphisms lie in one Aut(𝔸)-orbit;
- an object type is `normalize(U, [W], tags)` (`Engine.typeOf`).

### 2.6 Words

- A letter is `{g, atoms}`: generator g of a category, with the generator's atoms 1..k sent to `atoms`.
- A word is an array of letters. Atoms above the represented morphism's support are dangling (fresh).
- `joinWords`, `renameWord`, `composeWord`, `expandWord` (via each generator's `origin` word in the previous category) and `toInputWord` translate words between levels.
- `Serial.wordStr` prints them as `g1(b,a) ; g1(a,c) ; …` in the input's generator names and declared atom order (`declIdx`).

## 3. Modules

### 3.1 Core (`src-core`)

Public API. Signatures take `space` first unless noted. ★ marks functions the Engine uses.

- groups:
  - `permClosure(dim, gens)` gives all elements of the generated group;
  - `symGroup(dim)`, `trivGroup(dim)`.
- space: `makeSpace(orbits)`, and `UNDEFV(space)`.
- patterns:
  - `canon(orb, t)` → `{key, map, t}`;
  - `canonFixed(orb, t)` → key;
  - `patEq(space, p, q)`★;
  - `enumKeys(space, U)`★ → `[{key, o, t}]`.
- functions:
  - `mkFun(space, supp, table)`;
  - `evalAt(space, f, o, t)`★ → pattern;
  - `rowKeyOf(space, f, p)` gives the row of f a pattern falls into;
  - `compose(space, f, g)`★;
  - `reduceSupport(space, f)`;
  - `isIdentityFn`★, `isFiniteImage`;
  - `renameFun(space, f, mapping)`★ renames atoms injectively;
  - `serialLines(space, f, mapping)` works under any atom map, not necessarily injective.
- sets:
  - `setFromPred(space, U, pred(k))`;
  - `setAll` is Q without ⊥;
  - `setHas(space, W, p)`, `setMembers`, `setKey`, `setEmpty`;
  - `setMeasure(space, W)`★ → `[dim, deg]` over W's least support, `[0, 0]` for ∅;
  - `imageSet(space, f)`★;
  - `muLess`★, `muEq`★.
- Core objects and morphisms:
  - `mkObj(space, chain)`, `objLast(A)`★, `renameObj`;
  - `mkMorph(space, f, src, tgt)`, `morphParts`, `renameMorph`, `composeMorph`, `isLoop`, `isIdentityMorph`, `identityOf`, `restrictMorph(space, m, W, S, T) = mkMorph(compose(W, m.f), S, T)`, `morphMeasure`.
- old canonical forms, now dead and superseded by Canon2: `hash`, used by Canon2; `normalizeStruct`, `isoStruct`, `normalizeMorph`, `normalizeObj`, `objectMaps`, and Core's own `placements`.
- old pumps:
  - `genericize(space, o, t, S)` replaces the atoms outside S by variables. This is a representative of #_{anything} Orbit_S(x);
  - `fixedAt(space, f, p)`;
  - `subsetsBySize`;
  - `findPump(space, m)`, used only by Random;
  - `checkPumpAt(space, m, k, S, v)`★ checks the three clauses of the old pump at (α = k, S). It returns `{kind: 'loss'|'trap', alpha, Malpha, S, lost?, rel, rel2?}` or null.
- rendering:
  - `atomName(id, names)` gives a, b, … then `a27`…;
  - `varName(v)` gives x, y, z, w, u, v, s, t, then `x9`…;
  - `render(space, p, names)` gives `p(a, x)` or `S{a, x}` for set style;
  - `renderRows(space, f, names)` lists the rows on the domain, flagged `same` when fixed;
  - `renderSet`.

Hot spots:

- `enumKeys` is polynomial of degree dim Q in |U|. It is cached per atom set.
- `compose` evaluates f and then g at every key over W. `reduceSupport` then re-enumerates keys over W∖{a} for every atom a and evaluates each variable substitution, so a composition costs about |W|·keys(W)·dim calls to `evalAt`. Each call runs `canon`, which costs |G|.
- Measured (`bench-core.js`): composing two random Fns with |W| = 12 on 𝔸 ⊔ 𝔸^(2) ⊔ 𝔸^(3) takes 2.5 ms; with |W| = 6 it takes 0.4 ms.
- `mkFun` builds a fresh `keyPat` Map per Fn. Together with total tables over all orbits, this dominates memory: seed 81 used 1.9 GB of heap at 125k stored orbits.

### 3.2 Canon2 (`src-canon2`)

- `lineSerial(space, kp, v, mu)`: one row under an atom map, minimised over the key orbit's group.
- `refSerial(r, mu)`: a reference `{lab, args, aut, set?}` under an atom map, minimised over `aut`.
- `fullSerial(space, fns, refs, mu)`.
- `refine(space, U, fns, refs)` → Map atom → class index, isomorphism-invariant.
- `normalize(space, U, fns, refs, cap)` → `{key, mp, order, exact}`, described in section 2.5.
- `automorphisms(space, n, fns, refs)` → position permutations of a structure on atoms 1..n. **Above 5040 candidate orderings it returns the identity alone.**

Hot spots:

- `normalize` tries the product of the factorials of the class sizes, up to 5040 orderings, with a full serialisation each.
- A set such as 𝔸 ∖ {a₁..a₇} therefore costs 5040 serialisations.
- Measured: 4.9 ms for one Fn of support 12, with an exact result.

### 3.3 DSL (`src-dsl`)

`parse(text)` → `{orbits, objects, gens, opts}`.

`build(parsed)` → `{space, atomNames, objects: [{name, params, ids, obj}], gens: [{m, label, declOrder, declared, src, tgt, text}], opts}`.

Grammar. One statement per line. `#` starts a comment, and blank lines are ignored. The line kinds are tried in this order:

```
orbit   ::= 'orbit' NAME DIM REST
            REST may contain 'as set' or 'as tuple' anywhere; what remains must be
            ''|'triv'  (trivial group)
            'sym'      (full symmetric group; style defaults to set)
            'gens' P (';' P)*   with P = comma-separated images of 0..DIM-1, a permutation
object  ::= 'object' NAME [ '[' PARAMS ']' ]        PARAMS separated by spaces or commas
gen     ::= 'gen' '[' ATOMS ']' [LABEL] [ ':' OBJPAT '->' OBJPAT ]
            LABEL is the text before ':' (default g1, g2, … by position);
            OBJPAT ::= OBJNAME [ '(' ATOM (',' ATOM)* ')' ]   (distinct atoms of the generator;
            as many as the object has parameters)
option  ::= 'max-time' INT | 'no-separation'
rule    ::= any line containing '->':  PAT '->' PAT [ '|' CONDS ]      (must follow a gen line)
member  ::= any other line after an object line:  PAT [ '|' CONDS ]  |  '*'  |  'all'
PAT     ::= ORBITNAME [ ('('|'{') ARG (',' ARG)* (')'|'}') ]   brackets interchangeable;
            a bare orbit name means all entries '*'
ARG     ::= NAME | '*'
CONDS   ::= NAME ('!='|'≠') NAME (',' NAME ('!='|'≠') NAME)*
```

Regexes:

- orbit: `^orbit\s+(\S+)\s+(\d+)(.*)$`
- object: `^object\s+(\S+?)\s*(?:\[([^\]]*)\])?\s*$`
- gen: `^gen\s*\[([^\]]*)\]\s*(.*)$`
- pattern: `^([^\s(){}]+)\s*(?:[({]\s*(.*?)\s*[)}])?$`

Semantics.

- **Members.**
  - A name that is not a parameter and not `*` is a variable. It matches any atom, parameters included, unless excluded by conditions. So `object A [a]` with member `p(x)` contains p(a); write `p(x) | x != a`.
  - Repeated variables in one member are an error.
  - The object's points are the union of its members. The set is built by `setFromPred` over the parameter atoms, with matching under the orbit group (`matches`).
  - Empty objects are errors.
- **Q.** Q is implicit, consisting of all user orbits. It is the only object when none is declared, and every generator is then Q → Q. Q cannot be redeclared. When objects are declared, Q exists only if a generator uses it.
- **Generators.**
  - The bracket names are the generator's atoms. Atom ids are global by first appearance (object parameters first).
  - A type is required iff objects are declared.
  - Rules:
    - Left-hand names that are not generator atoms are variables. They are distinct, and they also match generator atoms. Conditions filter matches.
    - The **first matching rule wins**, so specific rules go first.
    - `*` is forbidden in rules.
    - Right-hand names must be generator atoms or left variables.
  - The builder rejects:
    - a source point that no rule covers;
    - a rule that is ill-defined under the orbit group (several matches with different values);
    - a value not invariant under the key's stabiliser;
    - a repeated atom in a value;
    - a value outside the target.
  - The function is then reduced to its least support. `declOrder` keeps the declared order of the surviving atoms, for display.
- **Reserved.** `⊥₁…⊥₄` and `—` are reserved orbit names.
- **Options.**
  - `max-time N` sets `opts.timeLimitMs`, which nothing reads (pitfall 6).
  - `no-separation` sets `opts.separate = false` and overrides the UI checkbox.
- **Minor quirks.** A rule line is split on '->' with only two parts kept, so a third `->` is silently dropped. A label may contain spaces.

### 3.4 Random (`src-random`)

`randomExample(seed, params)` → `{seed, dsl, built, trivial, genPump}`, or `{seed, error[, dsl]}`.

The PRNG is `mulberry32(seed)`.

Parameters, with defaults in the code:

| parameter | default | UI control |
| --- | --- | --- |
| `category` | false | kind: monoid on Q / category |
| `maxOrbits` | 3 | orbits of Q, at most (1–5) |
| `maxDim` | 3 | dim Q, at most (1–3) |
| `minDim` | 2 | not exposed; the UI sets min(2, maxDim) |
| `maxGens` | 2 | generators, at most (1–4) |
| `maxSupport` | 2 | atoms per generator, at most (1–4) |
| `maxObjects` | 2 | not exposed |
| `pumpFreeGens` | true | skip generators that are pumps |

Procedure:

1. Draw 1 + ⌊rnd·maxOrbits⌋ orbits. Dimensions are weighted 0:1, 1:2, 2:3, 3:1.5, capped by maxDim. Groups: for dim 2, triv or sym; for dim 3, triv, sym, the cycle `gens 1,2,0` or the swap `gens 1,0,2`. At least one orbit is forced to reach minDim.
2. Category mode: draw 1 + ⌊rnd·maxObjects⌋ objects A, B, C. Each has 0 or 1 parameter (p = 0.55). Its members are a random subset (p = 0.7 each) of the Aut_{a}-orbits of Q, with at least one orbit that has a variable. Members are written with explicit `x != a` conditions.
3. Draw 1 + ⌊rnd·maxGens⌋ generators. The source is a random object. The target is the source, or (category mode, p = 0.5) a random object.
4. Each generator gets max(params needed, 1 + ⌊rnd·maxSupport⌋) atoms. For each key of the source:
   - with probability pId ∈ {0.75, 0.5, 0.25, 0} it is fixed, if it lies in the target;
   - otherwise it is sent to a random point of the target over the generator's atoms and the key's variables, preferring with pKeep ∈ {0.8, 0.5, 0.2} the points that keep all the key's variables.
5. Rules are sorted by number of constants, most specific first.
6. The draw is rejected when:
   - the build fails;
   - it is trivial: every generator has finite image or is an identity;
   - `pumpFreeGens` is on and some generator is itself an old pump (`Core.findPump`).

The UI tries up to 400 consecutive seeds and advances the seed field.

Observed rejection rates over seeds 1–200, with defaults:

| mode | usable | trivial | generator is a pump | unbuildable |
| --- | --- | --- | --- | --- |
| monoid | 19 | 44 | 72 | 65 |
| category | 65 | 44 | 44 | 47 |

Of the 112 unbuildable draws, 109 fail with "the rule is not well defined" on an orbit with a nontrivial group (pitfall 4). The other 3 have "no value in the target".

### 3.5 Engine (`src-engine`), the old procedure

Exports: `{makeCtx, run, objKey, instance, toInputWord, expandWord, composeWord, letterMorph, isLoopM, findPumpM, normM, typeOf}`.

The context, `makeCtx(built, opts)`:

- `{space, built, opts: {separate: true, timeLimitMs: 20000 (unused), route: 'theory' (anything but 'previous' means images)}, deadline: Infinity, lastProgress, runs, cats, instCache, verdict}`;
- `built.opts` overrides `opts`.

The protocol. `run(ctx)` is a generator that yields:

- `{ev: 'progress', info}`: from `tick`, at most every 250 ms. `info = {run, level, step: 'top'|'images'|'restrict'|'delta', …counters}`.
- `{ev: 'pause', info}`: from `tick`, once `Date.now() > ctx.deadline`. The driver may call `next()` again after resetting `deadline`, and the computation continues where it stopped.
- `{ev: 'step', kind, run, k}`: a step finished. `kind` is one of `measure`, `top`, `images`, `delta`, `restrict` or `verdict`. `run` is always 0: `newRun`, `depth`, `parent` and `DLETTERS` are vestiges of nested runs.

The step record carries no data. The data lives in `ctx.runs[0].levels[k]`, and the driver serialises it right after the yield with `Serial.stepData(ctx, kind, k)`.

Per level k, `runCat` does the following:

1. `measure` sets:
   - `L.rho` = the max of `T.mu` over **all registered types**;
   - `L.t` = the max T.n;
   - for each generator, `g.img`, `g.mu = setMeasure(imageSet(f))` and `g.top = (g.mu == ρ)`;
   - `L.base` = (ρ[0] = 0);
   - for top generators, `g.chi = chiOf(...)`: 'trivial' / 'nontrivial' / 'changes type' / 'object not rigid'.

   It yields `measure`. At the base case it stops.
2. `saturateTop` adds composites of top generators breadth-first:
   - new orbits are found through `placements(g, rec.m.tgt, rec.m.U)` and `addIfNew`, keeping a word per orbit;
   - every new loop is searched with `findPumpM`;
   - on a pump, it lifts the pump with `liftWithin` (old Down: expand the word to each lower level and recheck `checkPumpAt` with the same α and S), then yields `top` and returns.

   With no top generators, saturation is skipped, but `top` is still yielded.
3. With no low generators, the level ends ('nolow'). Otherwise one of two routes runs:
   - `images` (default):
     - `imageClosure` closes the images of objects under top generators, giving the store I;
     - it applies each low generator, then closes again, giving J. Each image is kept as a pair (W, Y);
     - it yields `images`;
     - `restrictImages` then builds the next category. Its objects are the pairs in J, tagged by `objRef(Y, 'in')` when `separate`. Its generators restrict each single generator. Identities are skipped.
   - `previous` (Δ):
     - `computeDelta` gives Δ = Σ₀ ∪ ⟨Σ₁⟩Σ₀, with words;
     - it yields `delta`;
     - `restrictDelta` builds the next category. Its objects are the images of elements of Δ, tagged by their target. Its generators are the restrictions of d₂ ∈ Δ to images of d ∈ Δ, with target the image of d₂.
4. It yields `restrict` and moves to the next level.

At the end:

- bounds B are composed bottom-up: 2t at a base case; B₁ with no low generators; max(B₁, B₁ + s₀ + B′) for images; max(B₁, s_Δ + B′ + B₁) for Δ;
- `run` computes `freshCopies` of a pump: supports of products of renamed copies (the old Proposition 2.9);
- it sets `ctx.verdict` to `{finite: true, bound}`, `{finite: false, pump}` or `{finite: null, reason}`, and yields `verdict`.

Engine infrastructure that is independent of the old proof:

- `tick`;
- `mkStore` / `addIfNew` (orbit stores);
- `typeOf` / `instance` / `objRef` / `canonArgs` / `objKey` (types and references);
- `mk`, `normM`, `renameM`, `composeM`, `isLoopM`, `isIdM`;
- `placements(g, at, host)`: every way to put g after an object `at` inside a host with atoms `host`, up to Aut(𝔸/host). The source arguments are matched through `at.T.aut`; the other atoms of g go to unused host atoms or to fresh atoms;
- the word functions;
- `findPumpM` (search for a witness, see section 6);
- `chiOf`. Despite its name, it is the test "acts semi-canonically" (section 6), for a morphism whose source and target have one rigid type and dimension ρ[0]. It looks at the keys over m.U that have ρ[0] variables and constants only in supp X, and compares the value with the key moved by `src.args[i] ↦ tgt.args[i]`.

Hot spots:

- saturation: orbits × generators × placements, where placements grow like (|host| + 1)^(atoms of g outside its source). Each placement costs a compose plus a `normalize`.
- The two random examples with pumps three and five levels down stored 1856 and 1714 orbits in their last saturation.
- Seed 81 reached 125,554 orbits and 1.9 GB before crashing (section 4.2).

### 3.6 Serial (`src-serial`): serialisation and the worker loop

Messages, UI → worker:

- `{cmd:'load', dsl, opts:{separate, timeLimitMs, route}}`
- `{cmd:'next', budget}` runs to the next `step`.
- `{cmd:'run', budget}` runs to the verdict. Each step resets the deadline to now + budget.
- `{cmd:'detail', ref:{k, list:'sat'|'delta'|'gens'|'next', id}}`
- `{cmd:'batch', seed, count, budget, params, route}`

Messages, worker → UI:

- `loaded {info:{objects, gens, separate, route}}`
- `step {step}`
- `progress {info}`
- `paused {info, budget}`
- `done`
- `detail {ref, data}`
- `error {message}`
- `row {row, skipped}`
- `batchdone {skipped}`

`stepData(ctx, kind, k)` gives plain, cloneable data. Lists are truncated at `MAXLIST = 400`. Every record has `{kind, k}`, plus:

- `measure`: `{rho, t, base, ntop, nlow, ngens, reduced, lowKind, objects:[typeInfo], gens:[…], truncated}`.
  - `typeInfo = {name, sig, supp, mu, top, rigid, members:[{m, c}], parent}`. A member's `c` is a condition such as `x ∉ {a, b}`.
  - At k = 0 a generator is `{id, name, sig, src, tgt, supp, mu, top, chi, rows:[{k, v, same, hl}], loop}`. At k > 0 it is `morphInfo + {mu, top, chi, from}`.
- `top`, when skipped: `{skipped: true, B1}`.
- `top`, otherwise: `{status, levels:[{n, newOrbits, maxSupp, loops}], norbits, loops, compositions, ms, B1, reduced, reps:[morphInfo], truncated, pump?, lift?}`.
  - `morphInfo = {id, name, word, src, tgt, supp, loop, mu?, top?, chi?, n?}`.
  - `pump = pumpInfo + {at, word, supp}`.
  - `pumpInfo = {kind, alpha, Malpha, S, rel, Mrel, rel2, lost, fresh, rows}`. The rows are highlighted 1 (α), 2 (generic relative of α) and 3 (generic relative of M(α)).
  - `lift = {ok, reason, trail:[{k, ok, len, supp}], levels, …pumpInfo, word, supp, at, copies}`.
- `images`: `{rho, nI, nJ, nJs, steps, I:[pairInfo], J:[pairInfo], truncated}`, with `pairInfo = {id, at, members, via: 'object'|'top'|'low'}`.
- `delta`: `{n, maxSupp, compositions, rho, truncated, reps:[morphInfo + {mu, from, image}]}`.
- `restrict`: `{rho, rho2, separate, lowKind, tried, objects:[typeInfo], ngens, truncated, gens:[morphInfo + {from}]}`.
- `verdict`: `{finite, bound, levels:[{k, rho, t, end, B1, s, B, ntop, nlow, sat, objs, delta, lowKind}], separate, route, reason, pump:{kind, word, k}|null}`.

`detail(ctx, ref)` → `{rows, src, tgt, word, supp:[names], image:[{m, c}]}`. It is fetched lazily when a `<details>` is opened.

`workerMain(self)` drives the generator:

- `drive('step'|'run', budget)`;
- `batch(msg)`: for each usable draw, it runs the engine to the end or to the pause and posts a row `{seed, dsl, ms, err, paused, where, finite, bound, k, kind, ladder, nobj, ngens, orbits}`.

### 3.7 Examples (`src-examples`)

The numbers in titles refer to an older document (`notes/no-obstruction-implies-orbit-finite.md`), not to MT26.

| id | group | title | expect | what it shows |
| --- | --- | --- | --- | --- |
| kill | Pumps at level 0 | Kill (Example 2.3) | orbit-infinite: a loss | f_a: a ↦ ⊥ on 𝔸 ⊔ {⊥}. This is the current del_a |
| swap | Pumps at level 0 | Swap (Example 2.4) | orbit-infinite: a trap | f_a swaps the pairs containing a, on 𝔸^(2) |
| reappear | Pumps at level 0 | The first letter reappears later | orbit-infinite: a loss | a DRA whose transition monoid is orbit-infinite |
| h71 | Pumps at level 0 | A trap into a pair (Example 7.1) | orbit-infinite: a trap | h_{e,c}: e ↦ (e, c) |
| u26 | Several objects | A pump at finitely supported objects (Example 2.6) | orbit-infinite: a loss in a loop of length 2 | objects A_a = (𝔸∖{a}) ∪ {a′}, u_{a,b,e}: A_a → A_b |
| b27 | Several objects | Why supp(A) ⊆ S (Example 2.7) | orbit-finite | a "pump" whose S misses supp of the object |
| park | Low steps | Parking (Examples 2.5 and 4.2) | orbit-finite, through the parking category | every f_a is low; level 1 is all top |
| parkcat | Several objects | The parking category as input (Example 4.2) | orbit-finite | v_{a,b}: A_a → A_b |
| fl | Low steps | First letter = last letter | orbit-finite, two levels | a DRA, all letters low |
| two | Low steps | Two levels (Example 6.2) | orbit-finite | f_e on 𝔸^(3) ⊔ 𝔸^(2) ⊔ 𝔸 |
| mark | Separation | Mark and delete (Example 4.1) | orbit-finite; a spurious pump with separation off | two objects sharing X; separation tags |
| g73 | Pumps at level 0 | Remark 7.3 | orbit-infinite: a loss at (x, c) | g_{a,c}: a ↦ (a,c), (x,c) ↦ x |
| seed54 | Found by random search | A pump three levels down (monoid, seed 54) | orbit-infinite: a trap at level 2 | one generator on 𝔸^(2) |
| seed281 | Found by random search | Three levels, orbit-finite (monoid, seed 281) | orbit-finite | g1: (x, y) ↦ (x, a), with g2 the identity |
| seed105 | Found by random search | Down to the base case (category, seed 105) | orbit-finite, ends at dimension 0 | two objects on 𝔸^(2) |
| seed354 | Found by random search | A pump five levels down (monoid, seed 354) | orbit-infinite: a loss at level 4 | Q = 𝔸 ⊔ 𝔸^(3) ⊔ 𝔸, the slowest example |

### 3.8 UI (`src-ui`) and shell

- **Layout.**
  - A header with an eyebrow, h1 and lead paragraph, all in old-proof wording.
  - A 300 px aside: the example library, grouped buttons showing title and expect; the random form; the batch form and table.
  - The main column:
    - the editor: textarea `#dsl`, Load, Next step ▸, Run to the end ▸▸, "seconds per step before pausing", the old options "separate objects" and "low step", a status line, Continue and Stop;
    - the example note;
    - the tracker;
    - the detail panel;
    - a docs panel describing the old procedure and the DSL.
  - The grid collapses below 1020 px, and the editor below 760 px. Safe-area insets are respected.
- **State.** `S = {gen, w, steps, sel, busy, mode, paused, done, error, progress, budget, t0, follow, pendingDetails, exampleId}`.
  - `load` terminates the old worker, makes a new one and posts `load`. After `loaded` it calls `compute(S.after)`.
  - `compute(mode)` posts `next` or `run`.
  - `halt` terminates the worker. Load must then be pressed again.
  - A `paused` message shows "Continue for 2×budget s", which doubles the budget.
  - A 500 ms interval re-renders the status while the engine is busy.
- **Tracker: levels as lanes.**
  - Each level k is a lane titled "Level k ρ = (r, d)", either "input" or "restrictions", with four slots: Measure, ⟨Σ₁⟩ ∥ pumps, Images or Δ, Restrictions.
  - A slot is a button with a numbered dot (the step index), a label and a one-line result.
  - Slot classes: `done`, `skip` (dashed, Σ₁ = ∅), `pump` (red), `fin` (green, base case), `na` (hidden), `running` (pulsing next slot), `sel` (ring).
  - Lanes not yet reached are drawn as dashed ghosts, and the slot pending next reads "next", "computing…" or "paused".
  - A final "Verdict" lane holds one slot: orbit-finite with its bound, orbit-infinite with the pump's level, or no verdict.
  - Above the lanes, a "ladder" shows ρ by level, `(2, 1) > (1, 3) > …`, with ρ of dimension 0 in green; beside it, ◂ "step i of n (so far)" ▸.
- **Detail panel.**
  - A head (eyebrow "Step i · Level k · step j of 4", h2 title), then a renderer per kind:
    - `detMeasure`: the ρ explanation, a base-case verdict box, χ pills, the objects table (object, points, |supp|, μ, lies in), and the generators as open `<details>` with rule rows;
    - `detTop`: stats (orbits, loops searched, composites, largest support, time), a pump verdict box with the lifting trail table, two pump cards (clauses with ✓ and colour swatches, highlighted rows), an unused "fresh copies" table (pitfall 7), a per-length table, and a lazy list of orbits;
    - `detImages`;
    - `detDelta`;
    - `detRestrict`;
    - `detVerdict`: a verdict box (finite / infinite / open) and a per-level table.
  - Reusable pieces:
    - `rulesHTML` (key ↦ value rows, fixed rows muted, highlights h1–h3);
    - `membersHTML` (∪-separated members with conditions);
    - `objectsTable`;
    - `repList` + `wireDetails` + `fillDetail` (lazy `<details>` that post `detail` to the worker);
    - pills (`top`, `low`, `loop`, `pump`, `ok`, `bad`).
- **Batch.**
  - A second worker runs `count` usable draws from the seed field, with `budget` seconds each.
  - A live table shows seed, result (finite ≤ B / kind@level / open / error), ladder and seconds, plus a summary line.
  - Clicking a row loads that draw. Stop terminates the batch worker.
- **Keyboard.**
  - `ArrowLeft` and `ArrowRight` only, ignored while focus is in a textarea, input or select.
  - → on the last step computes the next one, or continues after a pause.
  - The help line says so. There are no other shortcuts.
- **Theme.**
  - CSS variables, light by default (`color-scheme: light`).
  - Dark comes from `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {…} }`, and `:root[data-theme="dark"]` forces dark.
  - No script sets `data-theme`, so the page follows the OS unless a host sets the attribute.
  - Semantic colours: finite green, infinite red, open amber; highlights yellow, blue and violet.
- **`window.claude`.** It is not used anywhere: no `window.claude.hot`, no localStorage or sessionStorage, no network access except the Google Fonts stylesheet.
- **Start-up.** `openExample('seed54', 'run')` runs the default example to the end, then selects step 1.

## 4. Headless runs (node v24.9.0)

The scripts are in `scratch/old-run/`. `extract.py` splits the HTML into `core.js` … `ui.js`, `style.css` and `shell.html`, plus `all.js`, the concatenation as in the worker plus examples.

### 4.1 The engine on its own examples (`run-engine.js`, module mode, no DOM)

Each run builds the example, iterates `Engine.run` and calls `Serial.stepData` on every step, exactly as the worker does.

| example | expected | got | ms | levels: ρ, then the step results |
| --- | --- | --- | --- | --- |
| kill | infinite: loss | loss at level 0 | 5 | (1,1): top pump |
| swap | infinite: trap | trap at level 0 | 1 | (2,1): top pump |
| reappear | infinite: loss | loss at level 0 | 1 | (1,1) |
| h71 | infinite: trap | trap at level 0 | 3 | (2,1) |
| u26 | infinite: loss | loss at level 0 | 2 | (1,1), 2 orbits |
| b27 | finite | finite, bound 1 | 0 | (1,1) stabilised |
| park | finite | finite, bound 3 | 1 | (1,2) → (1,1) |
| parkcat | finite | finite, bound 2 | 1 | (1,1) |
| fl | finite, two levels | finite, bound 3 | 1 | (1,2) → (1,1) |
| two | finite | finite, bound 3 | 1 | (3,1) → (2,1) |
| mark | finite | finite, bound 6 | 4 | (1,3) → (1,2) → (1,1), 12 orbits |
| g73 | infinite: loss | loss at level 0 | 16 | (3,1) |
| seed54 | trap at level 2 | trap at level 2 | 199 | (2,1) → (1,3) → (1,2); the last saturation has 1856 orbits; 240 restrictions at level 1 |
| seed281 | finite | finite, bound 8 | 3 | (2,1) → (1,2) → (1,1) |
| seed105 | finite, dimension 0 | finite, bound 23 | 4 | (2,1) → (1,2) → (1,1) → (0,3) |
| seed354 | loss at level 4 | loss at level 4 | 503 | (3,1) → (2,2) → (1,3) → (1,2) → (1,1); the last saturation has 1714 orbits |

Options (`run-options.js`):

- `mark` with `separate: false` gives "no verdict: the word is not composable at level 1", as the example intends.
- Route `previous` gives the same verdicts. seed54 takes 90 ms and seed354 257 ms.
- Random: 200 draws take about 35 ms.

### 4.2 The worker loop in process (`run-worker.js`)

- With a fake `self` (postMessage = push into an array, JSON round trip as the structured clone), on the concatenated source:
  - `load` followed by repeated `next` on seed54 gives `loaded, step:measure@0, …, step:verdict@2, done`;
  - `detail` returns rows and words;
  - `batch` of 10 monoids from seed 1 took 8.2 s and skipped 78 draws.
- Seed 81 paused at the 8 s budget. Re-run with a 120 s budget (`run-81b.js`):
  - level 3 (ρ = (1,1)) had 5075 top generators;
  - it **crashed after 30.7 s with `RangeError: Maximum call stack size exceeded`** in `saturateTop`'s `info()` (`Math.max(0, ...sat.reps.map(...))`), at 125,554 orbits, with 1.9 GB of heap.
- In module mode (`require('./serial.js')` alone), `workerMain` fails with "DSL is not defined" and "Random is not defined" (pitfall 5).

### 4.3 The page itself (`run-ui.js`)

- The page's own `ui.js` ran in a vm context with a minimal DOM stub:
  - `getElementById` returns plain objects; their initial `value` and `checked` are parsed from the shell HTML, and script ids return the extracted sources as `textContent`;
  - `querySelectorAll` returns [];
  - there is a `Blob` / `URL.createObjectURL` stub;
  - a `Worker` class runs the Blob source in a second vm context and passes messages with `setImmediate` and `structuredClone`.
- The default example ran to the end in under 3 s, giving status "finished: 11 steps." and ladder "(2, 1) > (1, 3) > (1, 2)".
- The tracker HTML lists the three lanes and the verdict slot. The detail panel shows step 1.
- Simulated `ArrowRight` keydowns moved to step 3 and then to step 11, whose verdict reads "Orbit-infinite: a trap at level 2 … g1(b,a) ; g1(a,c) ; g1(a,c) ; g1(c,a)".
- So the UI logic can be driven, and its output checked, from node.

### 4.4 The current notes' examples in the old DSL (`notes-examples.js`)

All of these build without change to the language. The old engine's verdicts and object data:

| example (MT26) | DSL sketch | old verdict | old engine's view |
| --- | --- | --- | --- |
| del_a (§1–2) | `p(a) -> bot; p(x) -> p(x); bot -> bot` | infinite (loss) | top, χ trivial |
| {del_a, const_a} (§5) | adds `gen [a] const: p(x) -> p(a); bot -> bot` | infinite | del top, const low |
| h_a (Definition 4 margin) | `p(a) -> p(a); p(x) -> bot; bot -> bot` | finite | low, ρ (1,1) → (0,2) |
| t_ab (§4.2 remark) | `object A [a]: p(x) \| x != a`; `gen [a b] t : A(a) -> A(b): p(b) -> p(a); p(x) -> p(x)` | infinite | A rigid (strong) |
| q_abc (§4, §7) | `D(a,b) -> D(a,c); D(a,x) -> D(b,x); D(x,y) -> D(b,a)` | finite, 165 ms | ρ (2,1) → (1,1) → (0,2) |
| {s, e_bc} (§5) | `orbit top 0`; s swaps pairs; `e: top -> D(b,c)` | finite | s χ nontrivial, e trivial |
| g_abc (base case) | `object P [a b]: p(a); p(b)`; `gen [a b c] g : P(a,b) -> P(b,c)` | finite | μ (0,2), P not rigid (aut 2) |
| f: 𝔸^(2) → (𝔸 choose 2) (§5 † example) | `orbit S 2 sym`; objects X, Y | finite | f "changes type" |
| 𝔸 ∖ {a, b} (§6 example), with my own generator `n : N(a,b) -> N(b,c)`, c ↦ a | `object N [a b]: p(x) \| x != a, x != b` | infinite (loss) | N not rigid (aut 2), as it should be |

## 5. Pitfalls in the old code

1. **Canonical forms are inexact above 5040 orderings.**
   - `Canon2.normalize` falls back to a non-canonical `~` key when a refinement class is too large.
   - `Canon2.automorphisms` returns the identity alone in that case.
   - Checked: `A ∖ {a₁..a₈}` gives `exact: false` and 1 automorphism, whereas the true group is S₈. The object would be reported rigid, i.e. strong, which is false. With 7 atoms the answer is exact (5040).
   - Consequences:
     - duplicate orbits in stores, so saturation may fail to stop;
     - wrong `objKey`s, so composable morphisms look non-composable;
     - wrong strongness, which the new engine needs (Definition 8, §6).
2. **`Math.max(0, ...array)` overflows the stack** at about 125k–150k elements (measured), and it crashed seed 81. It is used in `saturateTop` (`info`, `levels`), `runCat` (B₁), `measure` (s₀), `computeDelta`, `freshCopies` and the UI stats. Use a loop or reduce.
3. **Fn tables are total over a fixed list of orbits.**
   - Adding an orbit after functions exist breaks every existing Fn (`evalAt` throws "missing key"), and two equal functions made before and after the change would serialise differently.
   - This is why exactly 4 ⊥ orbits are preallocated in every space. They are never used, yet they appear in every table and every key enumeration.
   - The quotients X/Z of §4.1 need a fresh ⊥ at each nesting depth, and that depth is not bounded in advance.
4. **The random generator ignores orbit symmetry.** It writes values for keys of `sym`, cycle or swap orbits without checking invariance, so 109 of 400 draws in section 3.4 are rejected as "not well defined". The good draws are therefore biased towards trivial groups.
5. **`Serial.workerMain` uses globals** (`DSL`, `Engine`, `Random`) instead of its `require`d handles. It works only in the concatenated worker, not as node modules.
6. **`max-time N` in the DSL is dead.** It sets `opts.timeLimitMs`, which nothing reads. The deadline comes only from the UI's "seconds per step" field. The help text advertises it.
7. **The "fresh copies" data never reaches the UI.** `freshCopies` runs after the `top` step has been serialised, so the step's `lift.copies` is always null. Checked on seed54 and kill.
8. **μ(Σ) is taken over all registered types**, including declared objects that no generator uses (`inputCat` registers every declared object). The proof's μ(Σ) is over the objects of ⟨Σ⟩, i.e. the sources and targets of generators (§3).
9. **`setMeasure(∅) = (0, 0)`**, where the paper has μ(∅) = (−∞, 0). The order is unaffected, but displays and "dim" tests should not use it for ∅.
10. **Supports of tagged objects.** `T.mu` and `setMeasure` use the least support of the point set W, which is right for μ (it may be computed over any A ⊇ supp X). But generic points #_B, strongness and rebasing must use the object's full support, tags included (`T.n` atoms, `ref.args`). `chiOf` gets this right; any new code must too.
11. **The old pump test reports one clause only.** `checkPumpAt` returns 'loss' before testing 'trap', so a point that is both a trap and a leak is shown as a loss.
12. **Pump search range.** `findPumpM` restricts the witness set S to supp(X) ∪ (atoms of x and x f). This is complete for the current Definition 5:
    - the margin remark beside Lemma 6 allows A ⊆ supp f;
    - the Fixing Lemma (c) then allows cutting A down to supp X ∪ (A ∩ (supp x ∪ supp xf)), since that does not change the dimensions of Orbit_A(x) and Orbit_A(xf), nor supp_A(x) or supp_A(xf).

    This reasoning is mine. It should be recorded if the search is kept.
13. **DSL gotchas.**
    - Variables in members and rules also match parameters and generator atoms; first match wins.
    - Extra `->` are dropped silently.
14. **Caches are cleared wholesale** (`keyCache` > 4000, `instCache` > 50k, `omCache` > 20k).
15. **No interruption inside one big operation.** `tick` sits only in the outer loops, so a single huge `normalize` cannot pause.
16. **Old-proof wording is everywhere in the page:** the header, the docs panel, KTITLE and KLABEL, the detail paragraphs ("Definition 3.2, Lemma 3.4, Theorem 2.10, Lemma 8.1, Lemma 3.6, Proposition 2.9, Up/Down"), the example titles, and the options "separate objects" and "low step". None of it matches MT26's numbering.

## 6. Reuse plan for an engine that follows the current proof

### 6.1 What stays, what goes

- **Stays (with small fixes):**
  - Core, without its dead structure and pump code;
  - Canon2, made exact;
  - the DSL;
  - Random, made group-aware;
  - the Engine infrastructure listed in section 3.5;
  - the event protocol `{ev:'progress'|'pause'|'step'}` with `tick` and deadline doubling;
  - the worker loop;
  - the UI shell, CSS, status, pause and continue, keyboard navigation, library, random draw, batch runner, and the detail pieces (`rulesHTML`, `membersHTML`, `objectsTable`, lazy `repList`, pills, verdict boxes).
- **Goes:**
  - `measure`'s χ and `reduced`, `saturateTop`'s pump search, `imageClosure`, `restrictImages`, `liftWithin`, `freshCopies`, the bounds B, and the `separate` and `route` options;
  - the level lanes of the tracker, and every explanatory text.
- **Shape change.**
  - The new procedure is a recursion tree, not a chain of levels. The call order is base case / §7 → §6 → §5 rounds → §4.1, with each recursive call one μ lower. So the tracker should show a call tree or outline, each node labelled with its case and its μ.
  - Step records should carry the path to their node and the claim or lemma that the step reads.
  - The lane, slot and dot CSS can be reused for the nodes.

### 6.2 Representation of the new objects

The proof builds tagged copies whose tag is constant on each object:

- ⌜x⌝^X_Z = ((X, Z), x) in X/Z (§4.1);
- {a₁…a_n} × X, nominalised (§6);
- ⌜y⌝_(X,f,Y) in ⌜Xf⌝_(X,f,Y) (§7).

The old design already handles such tags. Keep the **underlying point** as the point, and put the **tag in the object's identity**: type representative `{W, tags}`, where tags are references to typed objects or morphisms, and the canonical form is taken over W plus the tags. The injection y ↦ ⌜y⌝ is then implicit, as in the proof's uses of the Transfer Lemma. The extensions needed:

- **Morphism tags (§7).** Γ′ tags carry a morphism f, so `typeOf` and `instance` must accept tag Fns alongside tag references. Canon2 already takes `fns` and `refs`, so pass `[W, f]` and the refs of X and Y.
- **⊥ points (§4.1).**
  - X/Z has underlying set (X ∖ #_{supp Z} X) ∪ {⊥_j}, with tag (X, Z).
  - ⊥_j must not occur in any object of ⟨Δ⟩, so j = 1 + the largest ⊥ index already present. That needs ⊥ orbits created on demand (pitfall 3).
  - The cleanest fix is a **partial table**: an Fn stores rows only for keys in its domain, and a missing row means `—`. Then:
    - serialisation sees only the rows of the domain;
    - new orbits break no existing function;
    - memory drops.
  - Touches `mkFun`, `evalAt`, `compose`, `supportedWithout`, `reduceSupport`, `setFromPred`, `setMembers`, `imageSet`, `renderRows` and `enumKeys`'s cache (key it by orbit count too).
- **Supports.**
  - For a morphism between tagged objects, the paper's supp(f) (graph support) is `f.supp ∪ tagAtoms(src) ∪ tagAtoms(tgt)`, not `f.supp`.
  - `m.U` equals supp(f) ∪ supp(Y), and it can be used wherever the proof allows any B ⊇ supp f (Fixing Lemma (a)) and in "semi-canonical" (#_{supp f ∪ supp Y}).
  - Where the proof uses supp(f) itself, compute the graph support. This happens in support bounds and in Lemma 14's supp_{supp X ∪ supp Y}(g_B).
  - Generic points of a tagged object: ⌜x⌝ ∈ #_B ⌜X⌝ iff x ∈ #_{B ∪ supp(tag)} X.
- **Untagging.** Keep a parent pointer per type, as `T.parentT` did, so that tags can be forgotten (Lemma 23(c), Claim 26) and certificates read back in the input.
- **Global type registry.** The old registry is per category. A recursive engine compares objects across calls, for example "X ∈ Orbit_∅(Z)" in Claim 20. A global registry keyed by the exact canonical key avoids translating between calls.

### 6.3 Needs, one by one

"Provided" means an old function already does it; "extension" means it needs the stated change; "new" means it has to be written.

| need | where in MT26 | old code | status | size (lines) |
| --- | --- | --- | --- | --- |
| Orbit_A(x) as an object: the key of x over A | §1.1 | `Core.genericize(space, o, t, A)` returns the canonical pattern with atoms outside A as variables; membership y ∈ Orbit_A(x) is equality of these keys | provided; add a named wrapper | 5 |
| supp_A(x) | §1.1 | none; it is the atoms of t outside A, plus the variables | new, trivial (tag atoms cancel, since A ⊇ supp X in every use) | 5 |
| dim X, deg X, μ(X) | Definitions 2 and 3 | `Core.setMeasure(space, W)` → [dim, deg] | provided; return (−∞, 0) for ∅ (pitfall 9) | 2 |
| #_B X, X ∖ #_B X, "x ∈ #_B X" | Definition 2, the lemmas on generic points | none, but `setFromPred(space, supp X ∪ B, k => setHas(X, k) && #variables(k) == dim X)` gives it | new, on Core sets; use the object's full support | 15 |
| μ(Σ) of a set of morphisms; top or low | §3, §5 | `Engine.measure` (max over types; `imageSet` + `setMeasure` for top) | extension: max over the sources and targets of generators only (pitfall 8) | 10 |
| compose morphisms | throughout | `Core.compose` (diagrammatic), `Engine.composeM` (checks `objKey`) | provided | 0 |
| products of orbit-finite sets of morphisms (R·Σ, ⟨Σtop⟩Σlow, Σ·M·R) | Lemma 21, §7 | `Engine.placements(g, at, host)` + `addIfNew`; `restrictDelta` already places non-generators (`{m: d2.m}`) | provided | 0 |
| images Xf; restriction of g to Xf (id_{Xf} g) | Lemma (c) of §1.3, §7 | `Core.imageSet`; restriction = `Core.compose(space, imageSet(f), g.f)` | provided | 0 |
| one Aut(𝔸)-orbit: objects and morphisms | Lemma 1, all saturations and stores | `Canon2.normalize`, `Engine.typeOf`, `normM`, `addIfNew` | extension: make exact. Either throw on `exact: false` (5 lines), or replace the fallback by individualisation–refinement with backtracking (≈100) | 5–100 |
| strong objects | §4, Definition 8 | `T.rigid` from `Canon2.automorphisms` | provided once Canon2 is exact (pitfall 1) | 0 |
| generic fixing of Orbit_A(x) | Definition 4, Fixing Lemma (a)(iv) | `Core.fixedAt(space, f, Core.genericize(space, o, t, A))`, one point suffices | provided; add a named wrapper | 5 |
| trap or leak witnessed by (x, A) | Definition 5 | `Core.checkPumpAt(space, m, k, S, v)` (loss = leak clause 2, trap = trap clause 2) | extension: report both clauses; rename loss to leak; keep as the verifier of every certificate the new engine outputs | 20 |
| search for a witness at an endomorphism | Definition 5, the remark beside Lemma 6 | `Engine.findPumpM` | provided. The proof-faithful algorithm may never need it (witnesses come from Lemma 14 Step 1 as (x, supp X)); keep it for checking | 0 |
| rebasing x^{X→Y} | Definition 8, Lemma 9 | inside `Engine.chiOf`: `eta = src.args[i] ↦ tgt.args[i]` for one rigid type | extension: factor out `rebase(x, X, Y)`, which maps the atoms of supp X by the unique bijection and fixes the rest | 15 |
| acts canonically / semi-canonically, with a counterexample point | §4, §4.2, Lemma 14 | `Engine.chiOf` = semi-canonical on #_{m.U} X | extension: `actsSemiCanonically(m)` (keys over m.U with dim X variables and constants in supp X); `actsCanonically(m)` (also keys with constants in supp f ∖ (supp X ∪ supp Y)); return the failing key | 40 |
| quotient X/Z, ⌜⊥⌝, f/Z, Δ′ = {f/Z} | §4.1, Claim 10 | the ⊥ orbits exist (`makeSpace`, NBOTS = 4) but are unused | new, after the partial-table extension (pitfall 3, 80 lines); X/Z construction, f/Z table (send to ⊥ the points whose image is generic), Δ′ over pairs (f, Z) | 80 + 80 |
| exit sets Y_i, i.e. preimages of ⌜⊥⌝ | Claim 12 | none; `setFromPred` over the keys of a morphism | new | 15 |
| Claim 12 as a computation (pieces, rebasing on the generic part) | Claim 12 | none | new. Claude's skeleton/ASM reading of Claim 12 (`algorithm-from-the-proof.md`) is unchecked; the size depends on the designer's choice | 150–250 |
| Claim 11 lifting: π swapping supp_A(x) with fresh atoms, f^π, the composite g | Claim 11 | `Engine.renameM`, `composeM`; fresh numbering as in `placements` | new on top of these | 80 |
| Lemma 14: Step 1 witness (x, supp X); Step 2 finitary π with X^π = Y, its order e, φ^π⋯φ^(π^(e−1)), generic copy g_B | Lemma 14 | `renameM`, `composeM`, `typeOf` args (σ on supp X) | new | 60 |
| nominalisation Σ~ = {(a₁…a_n ↦ b₁…b_m) × f}, untagging | §6, Lemma 23 | tags as refs (`objRef`), `typeOf`; `Canon2` handles ordered tuples (aut = identity) | new; up to (#supp X)!·(#supp Y)! triples per generator orbit, deduplicated by `addIfNew` | 60 |
| X† and f† | §5, Claims 18 and 20, Lemma 19 | `enumKeys`/`setMembers` of the type representative, `canonFixed` (orderings of variables modulo the orbit group), `evalAt` | new. An element of X† is (a generic key of X with r variables, an order of its variables), up to the key's symmetries; f† evaluates f at keys of #_{m.U} X and re-expresses the value in Y's representative | 70 |
| Factorisation rounds: R, D_X = {h ∈ R·Σ : h† = id}, R_new = Id ∪ Σ·(Id ∪ ⋃ ⟨D_X⟩)·R, stop when R_new = R | Lemma 21 (Claude's reading in `algorithm-from-the-proof.md`, unchecked) | stores and placements | new | 80 |
| Γ = Σlow ∪ ⟨Σtop⟩Σlow and Γ′ with tags (X, f, Y); ⟨Σ⟩ = ⟨Σtop⟩ ∪ ⟨Γ⟩ ∪ ⟨Γ⟩⟨Σtop⟩ | §7, Claims 25 and 26, Theorem 27 | `computeDelta` (= Γ, with ⟨Σ₁⟩ from saturation) and `restrictDelta` (≈ Γ′ with tag Y only; restriction to the image of d, target the image of d₂) | extension: tag by (X, f, Y) (needs morphism tags); take ⟨Σtop⟩ from the recursive call; keep the identities, or say why dropping them is harmless | 80 |
| base case μ(Σ) < (1, 1): plain saturation | §3 | `saturateTop` without `findPumpM` (it keeps words) | extension (cut) | 40 |
| words or SLPs for every orbit and every certificate | §2 (Lemma 6 needs the trap as an element of ⟨Σ⟩) | letters, `joinWords`, `renameWord`, `composeWord`, `expandWord` / `origin`, `wordStr` | provided for words; SLPs (shared subwords, conjugation for Lemma 14's cycle) are new and optional | 0–80 |
| the recursive driver and its step records | Theorem 7 and its cases | `run`/`runCat` shape, `tick`, `{ev}` protocol | new driver, old protocol | 100 |

### 6.4 Serialisation and UI

- **Serial.**
  - Keep `wordStr`, `inst`, `setLines`, `typeInfo`, `rows`, `morphInfo` and `pumpInfo` (as `witnessInfo`: x, xf, A, the generic point of Orbit_A(x) and its image, and the leak atom). Keep the worker loop, with pitfall 5 fixed.
  - Write a new `stepData` per new step kind: base case, §7 split, Γ, Γ′, §6 nominalisation, X† and f†, a round of Lemma 21, Δ′, the Claim 12 data, the Lemma 14 seed, the Claim 11 lift, and the verdict with a certificate. About 250 lines.
- **UI.**
  - Keep the shell, CSS, status, pause and continue, keyboard, library, random, batch and the detail pieces.
  - New work:
    - a tracker as a call tree, about 150 lines;
    - detail renderers per step kind, citing compiled numbers and saying what each comparison is against, about 300 lines;
    - new docs text.
  - Change the batch row to verdict, certificate kind and depth.
  - The theme approach can stay. If the new page should honour a host theme, set `data-theme` from that host; the old page never did.
- **Examples.** Replace the titles with the current notes' examples. Section 4.4 shows that all of them are expressible. Keep the random-search finds. About 200 lines.

### 6.5 Size summary (JavaScript lines)

| part | kept | new or changed |
| --- | --- | --- |
| Core (minus ≈130 dead) + partial tables, generic sets, wrappers | ≈ 400 | ≈ 130 |
| Canon2 + exactness | 170 | 5–100 |
| DSL | 237 | ≈ 5 (drop or implement `max-time`) |
| Random (group-aware values) | 158 | ≈ 20 |
| Engine infrastructure (stores, types, placements, words, tick) | ≈ 170 | ≈ 60 (morphism tags, μ(Σ), global registry) |
| new engine (tests, constructions, recursion, Claims 11–12, Lemmas 14, 21, 23, §7) | | ≈ 900–1,200 |
| Serial | ≈ 120 | ≈ 250 |
| UI + CSS + shell | ≈ 550 | ≈ 450 |
| Examples | | ≈ 200 |

### 6.6 Testing from node

- The scripts in `scratch/old-run/` show that the core, the engine, the worker loop and the page logic can all be tested headless.
- Suggested harness:
  - extract the blocks;
  - for each example, run the new engine to the end;
  - check every certificate independently:
    - a trap or leak with the Definition 5 verifier (`checkPumpAt`, extended);
    - an orbit-finite answer by recomputing Id ∪ Σ·M ⊆ M on the returned orbits, plus the words;
  - compare with plain saturation (the slow algorithm), where it stops, and say so in the report.
- The UI stub (`run-ui.js`, about 60 lines) can be reused for smoke tests of the tracker and detail renderers.
