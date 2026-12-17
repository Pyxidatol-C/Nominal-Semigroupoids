# Design (final): "Orbit-Finiteness, Step by Step", second version (engine = the current proof)

This is the design the implementers follow. It is self-contained.

Sources:
- the proof: `calc/build/MT26.tex` (the user's working copy, uncommitted edits included). Results are cited by compiled number (`calc/spec/numbering.txt`); unnumbered results by name (Definition 4 = generic fixing, Fixing Lemma, Transfer Lemma, Lemma (Generic points of a single orbit), Lemma (Generic points of a set), "the Lemma after Definition 3");
- the specs `calc/spec/proof-1-4.md`, `proof-3-5-7.md`, `saturate.md`, `old-calculator.md`, and the critique `calc/spec/design-critique.md`;
- the old page `calc/old/old-calculator.html`, split into modules in `calc/scratch/old-run/` (`core.js`, `canon2.js`, `dsl.js`, `random.js`, `engine.js`, `serial.js`, `ui.js`, `style.css`, `shell.html`).

Conventions, as in the notes:
- composition is diagrammatic (`x f g = (x f) g`);
- 𝔸 is the set of atoms; A, B, C are finite sets of atoms;
- supp(f) is the support of the graph of f.

Notation is plain Unicode with no combining characters: Σ~ for the nominalisation, Δ_X† for Δ_{X†}, ⊥_j for the j-th collapse point. In the page, subscripts are `<sub>` elements.

Contents
0. Decisions at a glance
1. Engine
2. Data model
3. Checking the answers
4. Step records, worker protocol and UI
5. Examples
6. Testing plan
7. Source layout and build
8. Page rules checklist
9. Work split and milestones
10. Deferred (scope cuts)
11. Decisions for the user
12. Text issues flagged to the user (not changed)
Appendix A. Example definitions (DSL)
Appendix B. One-line statements of the results (shown in the page)
Critique responses

---------------------------------------------------------------------------------------------------

## 0. Decisions at a glance

- **Pipeline.** The engine reads Theorem 7 as a recursion, in the proof's order. It dispatches on one test only, the proof's own: μ(Σ) < (1,1).
  - `SOLVE` → base case (§3) or `ALL` (§7, Theorem 27) → `TOP` (§6, Theorem 24, always nominalises) → `STRONG` (§5, Theorem 22 via Lemma 21, always factorises) → `GC` (§4, Theorem 15) → `SOLVE(Δ')` (IH).
  - Then `ALL` builds Γ' → `SOLVE(Γ')` (IH).
- **Where the text is not constructive**, the page uses the readings R1–R12 of §1.12. Each step names the reading it applies. The main ones:
  - **Theorem 15 (R5).** Lemma 13's parts run first, in its order: Δ', the IH call, Claim 11 on a raised trap, and Claim 12's N. Then ⟨Δ⟩ is listed by a saturation within N (Lemma 1), and every new morphism is tested for canonical action. Lemma 14's proof is applied to the first morphism that fails. Claim 11's φ_1 and g are tested inside Claim 11.
  - **Lemma 21 (R4).** The text's own sets ⟨Σ⟩_≤k, computed exactly, round by round, after the round's GC calls. The rounds end at the text's K. The page also stops at the first k with ⟨Σ⟩_≤k+1 = ⟨Σ⟩_≤k. This second stop is **not in the text**: the page says so where it fires, and it is decision D1.
  - **Base case (R3).** A plain saturation.
- **Certificates.** Every answer comes with a word over the input generators.
  - Orbit-finite: the orbits of ⟨Σ⟩, a word for each, and the support bound where the proof states one.
  - Orbit-infinite: a trap or a leak `f ∈ ⟨Σ⟩`, with a word and a witness `(x, A)`.
- **Checks, with their trust bases stated (§3).**
  - The *re-check* (`verify.js`) does not use the engine's recursion, tagged objects, placements or tests. It does share Core, Canon2 and the DSL builder with the engine.
  - The *concrete check* (`concrete.js`) shares only the DSL parser. It evaluates a trap or leak certificate on concrete atoms.
  - The tests add a finite-pool brute force (on `concrete.js`) and a slow algorithm on the frozen old Core and Canon2.
- **Representation.** A point is its *underlying point* in Q ⊔ {⊥_1, …, ⊥_D}, where D = max(1, the largest dimension of a user orbit).
  - The tags of §4.1, §6 and §7 live in the *object's identity*, which is stored in a global registry of object orbits.
  - A GC call with q GC calls above it uses ⊥_{q+1}. Claim 10 bounds q + 1 by D (§1.13).
- **Old code kept:** Core and Canon2 (with partial tables and exact canonical forms), the DSL (unchanged grammar), Random (group-aware), the store/placement/word infrastructure of the old Engine, the worker loop, the CSS and theme code, the page shell, the library, random and batch panels, and the detail building blocks.
- **Old code replaced:** all of the old Engine's control flow, the step kinds, the tracker (lanes become a recursion tree) and every explanatory text.
- **Heavy examples.** `sec4` and `qabc` (the §4 and §7 running examples) are not light. Brute force gives M' = 5398 orbits for the first IH call of `sec4`. Their run time is measured at milestone E-2 before the library promises anything (§9, decision D2).

---------------------------------------------------------------------------------------------------

## 1. Engine

### 1.1 Generating sets, words, results

- **GenSet.** `{id, label, gens: [Gen], parent: GenSet|null, node}`, with `Gen = {i, m: Morph (on atoms 1..k), origin: Word over parent | null, name, declIdx?}`.
  - The root GenSet holds the input generators, one per orbit. Input duplicates are merged with a warning.
  - Every derived generating set records, for each generator, an **origin word** over its parent:

| generating set | made in | a generator | its origin word (over the parent) |
| --- | --- | --- | --- |
| Σ_top | §7 split | a top generator of Σ | `[itself]` |
| Σ~ | §6, Lemma 23 | `{u}×X → {v}×Y`, given by `{u↦v}×f` | `[f]` |
| Δ_X† | §5, Lemma 21 | `h σ`, h ∈ ⟨Σ~⟩_≤k, σ ∈ Σ~ | `word(h)·σ` |
| Δ' | §4.1 | `f/Z` | `[f]`: one stored preimage; any works (Claim 11) |
| Γ | §7 | `t l` (t ∈ ⟨Σ_top⟩, l ∈ Σ_low) | `word(t)·l` |
| Γ' | §7 | `⌜id_{Xf} g⌝` | `[g]`: the path is read off the tags (Claims 25, 26) |

- **Word.** An array of letters `{g, atoms}`, as in the old engine. Atoms beyond the morphism's support are dangling (fresh).
  - `expand(G, w)` replaces each letter by its origin, renamed; the dangling atoms of origins become fresh.
  - Iterating `expand` gives the word over the input. Words are plain arrays, not SLPs (§10).
- **Results.** Every procedure returns one of:
  - `Closed {store, maxGs, bound: {value, source} | null}`:
    - `store`: one record per orbit of the closure, each with a word over the procedure's input GenSet;
    - `maxGs` = max |supp(f)| observed;
    - `bound` is set only where the text states one: the §3 base case, Claim 12, Claim 26.
  - `Raise {cert: {label: 'trap'|'leak', m: Morph (an endomorphism), word, x: point, A: atoms[], trail: [stepIndex]}}`.
- **Carrying a certificate up.** Over underlying points, every carry-up in the notes is the identity on the witness.
  - These keep `x` and `A`: inclusion (Σ_top ⊆ Σ, Δ_X† ⊆ ⟨Σ~⟩), Lemma 23(b), Claim 25, and Claim 11's Transfer case.
  - Only Claim 11's remaining case and Lemma 14 build a new witness.
  - At each boundary the word is expanded one level, and the morphism is re-expressed over the parent's objects:
    - in Lemma 23(b), the tags are forgotten;
    - in Claim 25, it becomes `f_2⋯f_n`;
    - in Claim 11, it becomes `f` or `g`.

### 1.2 Driver, nodes, steps, limits, internal checks

- `Engine.run(ctx)` is a generator, as in the old engine. It yields:
  - `{ev:'node', node}` when a node is created or changes status;
  - `{ev:'step', step}` after each step;
  - `{ev:'progress', info}` at most every 250 ms;
  - `{ev:'pause', info}` when `Date.now() > ctx.deadline`.
  The worker resets `ctx.deadline = now + budget` after each step and on Continue.
- **Every procedure below is a generator.** Each one does `yield* tick(ctx, info)` inside every inner loop: at each composition, placement, state extension, canonicity test, Δ' generator built, and verification composition.
- **Node** = one call of SOLVE, TOP, STRONG or GC; §4.2 gives the record. A SOLVE node shows §3 or §7 once its `measure` step has run. Every node carries `q`, the number of GC calls above it.
- **Limits** (`ctx.limits`, defaults). Exceeding one ends the run as **open** ("not finished within the limit: …"), never with a verdict.
  - 250,000 orbit records in one store, and 1,000,000 records in all;
  - words of 200,000 letters;
  - a canonical-form search of 2,000,000 serialisations;
  - `nom`: before TOP builds Σ~, it computes the upper bound Σ over generator orbits g: X → Y of |supp X|!·|supp Y|!. The default limit is 100,000.
- **Internal checks.** These must never fail. A failure ends the run with the verdict **error**, naming the result it contradicts.
  - E1: μ not lower at an IH call (Claim 10; §7, μ(Γ') < μ(Σ)).
  - E2: Claim 12's bound exceeded.
  - E3: SEMI? fails where the proof uses semi-canonicity (Claim 20 with Lemma 19). The places are: the generators of Δ_X† (shown at `gc-input`), the morphism Lemma 14's Step 1 is applied to, and g_B.
  - E4: an f† value is not generic (Claim 16).
  - E5: the text's round K was reached without E_K·Σ ⊆ E_K (Lemma 21).
  - E6: Lemma 14's construction fails: y_0 g_B ≠ x, or the output fails Definition 5.
  - E7: Claim 11's output fails Definition 5.
  - E8: an object of Σ~ is not strong (Lemma 23(a)).
  - E9: Theorem 15's input is not one orbit of strong objects.
  - E10: the base-case inclusion supp(f) ⊆ supp X ∪ supp Y fails (§3).
  - E11: the collapse point index q + 1 exceeds D (Claim 10; §1.13).
  - E12: a cut of Lemma 21's proof fails: a block is not in Δ_{X_1†}, the product of the blocks is not in ⟨Δ_{X_1†}⟩, or the tail is not in E_k (§1.7).
  - E13: a morphism built from a table is not total on its source (§2.2).

### 1.3 SOLVE (Theorem 7)

```
*SOLVE(ctx, G, q, parent, label, origin)          q = number of GC calls above this call (0 at the root)
  node := newNode('solve', parent, label, origin, q)
  objs := the objects of ⟨G⟩ = sources and targets of G's generators, one per orbit   [§3; not the declared-but-unused ones]
  μ := max_X μ(X), lexicographic; (−∞, 0) if G = ∅                                  [Definition 3, §3]
  STEP measure
  if μ < (1,1): return yield* BASE(ctx, node, G)
  return yield* ALL(ctx, node, G, μ, q)
```
- μ(X) is computed over the object's full support (tags included), by `measureOver(W, supp X)`. Definition 3 allows any A ⊇ supp X.
- The root call is `SOLVE(ctx, input, 0, null, 'Σ', 'input')`, preceded by one `input` step.

### 1.4 BASE (§3 base case, reading R3)

```
*BASE(ctx, node, G)
  if G = ∅: STEP base (⟨∅⟩ = ∅); return Closed(∅)
  L := identities on the objects of ⟨G⟩; frontier := L
  while frontier ≠ ∅:                                   level n = word length
    next := []
    for rec in frontier (store order), g in G (order), φ in placementsAfter(g, rec.tgt, rec.U):
      h := rec.m · g^φ;  if new: word := rec.word · g^φ; check gsupp(h) ⊆ supp(src h) ∪ supp(tgt h) (E10); next.push
    frontier := next
  STEP base;  return Closed(L, bound = max |supp X ∪ supp Y| over pairs of objects, source '§3')
```
- It stops because supports are bounded (§3, Lemma 1).
- It never raises. Directly: at dimension ≤ 0, every A-orbit with A ⊇ supp X is a point.

### 1.5 ALL (§7, Theorem 27)

```
*ALL(ctx, node, G, μ, q)
  for g in G: imgμ(g) := μ(X g) over g.U;  top(g) := imgμ(g) = μ          [§5 "top"; Lemma after Def. 3 (c); §7]
  STEP split
  Gtop := the top generators (origin: themselves)
  r := Gtop ≠ ∅ ? yield* TOP(ctx, node, Gtop, q) : Closed(∅)               ["trivially if Σ_top = ∅"]
  if r is Raise: STEP inclusion (⟨Σ_top⟩ ⊆ ⟨Σ⟩); return Raise(expand)
  Mtop := r.store
  Γ := orbits of  Σ_low ∪ { t·l^φ : t ∈ Mtop, l ∈ Σ_low, φ ∈ placementsAfter(l, t.tgt, t.U) },  word(t)·l
  STEP gamma                                                              [§7: Γ = Σ_low ∪ ⟨Σ_top⟩Σ_low]
  Γ' := for f in Γ, g in Γ, φ in placementsAfter(g, f.tgt, f.U):
           S := obj img(f);  T := obj img(g^φ);  F := restriction of (g^φ).F to the underlying set of S
           generator (S –F→ T), origin [letter g^φ over Γ];  dedupe by orbit
  check μ(Γ') < μ (E1);  STEP gamma-prime                                [§7]
  r' := yield* SOLVE(ctx, Γ', q, node, "Γ'", 'IH (proof of Theorem 27)')
  if r' is Raise: cert := CLAIM25(r'.cert); STEP claim25; return Raise(cert)
  MΓ := Id(objects of ⟨Γ⟩) ∪ Γ ∪ { f_1 · untag(h) : h ∈ r'.store, h not an identity }   [Claim 26]
        f_1 := the tag morphism of dom h (its word: look up its orbit in Γ, rename that word)
        the composite is X_0 → X_n, where X_n = the target of the tag morphism of cod h; its word is word(f_1)·expand(word(h))
  STEP claim26
  M := Mtop ∪ MΓ ∪ { γ·t^φ : γ ∈ MΓ, t ∈ Mtop, φ ∈ placementsAfter(t, γ.tgt, γ.U) };  dedupe
  STEP assemble;  return Closed(M)                                        [Theorem 27]
```
- `CLAIM25(cert)`:
  - read the path off the tags: f_1 from the domain tag of h, and f_2, …, f_n from the letters' origins;
  - output the same kind, the morphism `f_2⋯f_n : X_1 → X_1` (composed from the Γ letters), and the witness `(y_0, A)`, where y_0 is the underlying point of z.
- The text never branches on Σ_low = ∅, and neither does ALL. In that case Γ = Γ' = ∅ and `SOLVE(∅)` is a one-step base case.
- Γ' composites are taken along equal tags only, as total maps between tagged objects. This follows the text's warning against composing restrictions as partial functions.
- An h that is an identity of ⟨Γ'⟩ gives f_1 · untag(h) = f_1 ∈ Γ, so skipping it loses nothing.

### 1.6 TOP (§6, Theorem 24; reading R10)

```
*TOP(ctx, parent, G, q)
  node := newNode('top', parent, 'Σ_top', 'Theorem 27 on Σ_top', q)
  check Σ_g |supp X|!·|supp Y|! ≤ ctx.limits.nom, else end as open          [limit, §1.2]
  Σ~ := for g: X → Y in G, u ∈ Enum(supp X), v ∈ Enum(supp Y):  nom(u, X) –F_g→ nom(v, Y);  dedupe; origin [g]
  check: every object of Σ~ strong (E8); μ(Σ~) = μ(G)                     [Lemma 23(a)]
  STEP nominalise
  r := yield* STRONG(ctx, node, Σ~, q)
  if r is Raise: forget the tags of cert.m (same F, x, A); STEP lemma23b; return Raise      [Lemma 23(b)]
  M := r.store with tags forgotten (F unchanged, src/tgt := the inner objects), deduped by orbit
  STEP forget;  return Closed(M)                                          [Lemma 23(c)]
```
- Enumerations are taken up to the object's automorphisms. For instance, 𝔸∖{a,b} gives one object orbit {(a,b)}×X, whose generators split into the two orbits u = v and u ≠ v.
- TOP nominalises even when every object is already strong, because Theorem 24 does.

### 1.7 STRONG (§5, Theorem 22 via Lemma 21; reading R4)

```
*STRONG(ctx, parent, G, q)                  G top, objects strong, μ(G) = (r, d)
  node := newNode('strong', parent, 'Σ~', 'Theorem 24', q)
  for each object orbit T: X†(T)                                         [§5, X†]
  for each g: g† (index array); check Claim 16: values generic (E4)       [§5 f†, Claim 18, Lemma 19]
  K := Σ over ordered pairs (T, T') of surj(|T†|, |T'†|)   (BigInt)       [proof of Lemma 21]
  STEP dagger
  states := ∅;  pending := { (id_X, ∅) : X an object of ⟨G⟩, one per orbit };  E_0 := Id     [⟨Σ⟩_≤0]
  for k = 0, 1, 2, ...:                                                   [round k: from ⟨Σ⟩_≤k to ⟨Σ⟩_≤k+1]
    P := E_k · Σ (placementsAfter), each p = hσ^φ with word word(h)·σ^φ and p† = h†·σ†   [Lemma 19]
    for each object orbit T:  Δ_T := { p ∈ P : p† = id_{T†} }              [Δ_X† of Lemma 21]
    STEP round
    for T with Δ_T ≠ ∅, in orbit order:
      if Δ_T (as a set of orbit keys) equals the input of an earlier GC call of this node: reuse its result   [STEP reuse]
      else r := yield* GC(ctx, node, Δ_T, q, k)                           [Theorem 15 at (r, d) itself]
      if r is Raise: STEP subst; return Raise(expand)                     [Δ_X† ⊆ ⟨Σ~⟩]
    frontier := pending;  pending := ∅                                    [round k−1 rejected these: |S| = k + 1, now allowed]
    while frontier ≠ ∅:
      added := the states of frontier not already in states and not subsumed;  states := states ∪ added
      for (h, S) in added, σ ∈ Σ, φ ∈ placementsAfter(σ, h.tgt, h.U):
        S' := S ∪ {(hσ^φ)†}
        if |S'| ≤ k + 1: the state (hσ^φ, S') joins the next frontier
        else:            it joins pending                                  [rejected by round k: |S'| = k + 2]
    E_{k+1} := the first components of states
    for every h in E_{k+1} that is not in E_k: check its cut (E12)
    STEP cut
    if k + 1 = K: check E_K · Σ ⊆ E_K (E5); break                         [the text's end: ⟨Σ⟩_≤K = ⟨Σ⟩]
    if E_{k+1} = E_k (as sets of orbit keys): break                        [NOT in the text: decision D1]
  STEP strong-closed;  return Closed(E_last)
```
- **States.** A state is a pair `(h, S)`, where S is the set of †-prefixes of the word for h, stored as sorted ids of morphisms of the target category of (−)†.
  - Two states are the same if they have the same orbit of h and the same S. S is invariant under Aut(𝔸) (Lemma 19).
  - The following are allowed, because they do not change the set of first components:
    - a state `(h, S')` is subsumed when a state `(h, S)` with `S ⊆ S'` is present;
    - compositions are memoised by (orbit key of h, generator, placement);
    - each round resumes from the previous round's states. The extensions round k rejects have |S'| = k + 2. They are kept in `pending`, and round k + 1 (bound k + 2) starts from them, extending only them and their descendants. Every other state was fully extended in an earlier round.
    - a subsumed state is not extended: its extensions are dominated by those of the state that subsumes it.
  - Termination: the first components lie in ⟨Σ⟩_≤0 ∪ Σ(⟨Σ⟩_≤0 ∪ ⋃⟨Δ_X†⟩)⟨Σ⟩_≤k, which is orbit-finite once the round's GC calls have returned. S ranges over a finite set.
- **The cut (E12).** For every new element h of E_{k+1}, take the state's word f_1 ⋯ f_n and Lemma 21's indices 1 = i_0 < … < i_m, those with (f_1⋯f_i)† = f_1†. The check makes three orbit look-ups:
  - each block f_{i_j+1}⋯f_{i_{j+1}} lies in Δ_{X_1†}, i.e. in the round's list Δ_T for T = the orbit of X_1;
  - the product of the blocks lies in ⟨Δ_{X_1†}⟩, i.e. in the store of the GC call on that Δ_T (or the cached one). For m = 0 it is the identity;
  - the tail f_{i_m+1}⋯f_n lies in E_k.

  This makes the text's covering inclusion `⟨Σ⟩_≤k+1 ⊆ ⟨Σ⟩_≤0 ∪ Σ(⟨Σ⟩_≤0 ∪ ⋃⟨Δ_X†⟩)⟨Σ⟩_≤k` concrete for each new element. It is also where the page uses the closures that GC returns. The step shows up to 20 cuts; all are checked.
- **The two stops.**
  - `k + 1 = K` is the text's end: "in particular, so is ⟨Σ⟩ = ⟨Σ⟩_≤K". It is tested first.
  - `E_{k+1} = E_k` is **not in the text**. Its `cut` step says so, gives the reason, and says what is compared.
    - Reason: ⟨Σ⟩_≤k·Σ ⊆ ⟨Σ⟩_≤k+1. If ⟨Σ⟩_≤k+1 = ⟨Σ⟩_≤k, then ⟨Σ⟩_≤k is closed under Σ and contains Id, so ⟨Σ⟩_≤k = ⟨Σ⟩ = ⟨Σ⟩_≤K. Every later round would repeat round k with the same sets Δ_X†.
    - Comparison: E_{k+1} against E_k, as sets of orbit keys.
    - It is needed in practice: K is a sum of surjection counts, and surj(12,12) = 12! ≈ 4.8·10^8.
    - The user decides whether to keep it (D1).
- **Order.** The GC calls of round k come before E_{k+1} is computed, as in the proof. Their results bound the pair saturation and feed the cut check.
- **Δ_X† and X†.** Grouping by object orbit is grouping by X†, since X† determines Orbit_∅(X) (proof of Claim 20). Each Δ_T is the text's Δ_X†. The text says it is "either empty or generically canonical", so there is no GC call when it is empty.

### 1.8 GC (§4, Theorem 15; reading R5)

The working copy has no proof block for Theorem 15; it is introduced by "Altogether, under the inductive hypothesis, we have proved". The page runs Lemma 13's parts first, in Lemma 13's order. It applies Lemma 14's proof to one morphism at a time, at the points where §4.1 uses canonicity, and it says so (R5).

```
*GC(ctx, parent, G, q, k)                   G = Δ_X†, nonempty
  node := newNode('gc', parent, 'Δ_X†', 'Theorem 22, Lemma 21 round k', q)
  j := q + 1;  check j ≤ D (E11)                                          [⊥_j is this call's collapse point; §1.13]
  check: the objects of ⟨G⟩ form one orbit T, T strong (E9); μ(G) = (r, d)
  for g in G: SEMI?(g), shown (E3 if it fails)                            [Theorem 15 cond. 2; Claim 20; R8]
  STEP gc-input
  Δ' := for g: X → Y in G, for Z in REFINE(T, g.U):
          (X/Z –g/Z→ Y/Z) with collapse point ⊥_j, origin [g];  dedupe by orbit
  check μ(Δ') < (r, d) (E1)                                               [§4.1, Claim 10]
  STEP quotient
  r' := yield* SOLVE(ctx, Δ', j, node, "Δ'", 'IH (proof of Lemma 13)')
  if r' is Raise: return yield* LIFT(ctx, node, G, r'.cert, j)            [Claim 11]
  M' := |r'.store|;  N' := max gsupp over r'.store;  N_Δ := max gsupp over G
  N := 2N_Δ + (M' − 1)(2N' + 4N_Δ) + N' + 2N_Δ
  STEP claim12                                                            [Claim 12]
  L := Id(objects of ⟨G⟩);  frontier := L
  loop:                                                                   [Lemma 13 → Lemma 1 (R5)]
    next := []
    for rec in frontier, g in G, φ in placementsBefore(g, rec.src, rec.U):   (prepend: Δ·L)
      h := g^φ · rec.m;  if its orbit is new in L:
        if (x := CANFAIL(h)) ≠ null: STEP saturate (fails at h); return yield* LEMMA14(ctx, node, G, h, x)
        if |gsupp(h)| > N: error E2
        add h to L with word g^φ · rec.word;  next.push
    if next = ∅: break;  frontier := next
  STEP saturate;  return Closed(L, bound = N, source 'Claim 12')
```
- **Why the loop ends.** Claim 12's argument for a composite uses canonicity of the composite and of its suffixes, and nothing else about ⟨Δ⟩. Because generators are prepended, every suffix of a new morphism's word is the word of an earlier orbit of L. All of these have been tested, and canonicity is invariant under Aut(𝔸).
  - So every morphism the loop keeps has support ≤ N (Claim 12).
  - By Lemma 1, orbit-finitely many morphisms have support ≤ N. Each level therefore either adds an orbit, stops, or meets a non-canonical morphism.
  - If ⟨Δ⟩ has a non-canonical morphism, a shortest one has a canonical suffix that is already in L. So the loop meets a non-canonical morphism at that level, or earlier.
- **Where canonicity is tested.** Claim 12 uses it at every composite and at its suffixes, which are all new morphisms of the loop. Claim 11 uses it at φ_1 and g, which LIFT tests. So Lemma 14's proof is applied exactly where §4.1 uses its conclusion.
- **Determinism** follows §1.11.

### 1.9 LIFT (Claim 11; reading R6)

```
*LIFT(ctx, node, G, cert, j)                cert over Δ': h = (f_1/Z)⋯(f_n/Z) : X_0/Z → X_0/Z, witness (⌜x⌝, A)
  f_1, …, f_n := the origins of the letters, as concrete morphisms (dangling atoms fresh)
  (X_0, Z) := the tag of dom h;  x := the underlying point (≠ ⊥_j; n ≥ 1)               ["Basic considerations"]
  trace x_t := x f_1⋯f_t (t = 0..n);  E := { t ≥ 1 : x_t ∈ #_{supp Z} X_t }            [the dichotomy]
  if E = ∅:                                                                            [Transfer Lemma]
     STEP claim11 (Transfer case);  return Raise(cert.label, f_1⋯f_n, x, A)
  i := min E                                                                           ["it does not matter"]
  A_+ := A ∪ supp(x) ∪ gsupp(h) ∪ gsupp(f_1) ∪ … ∪ gsupp(f_n)
  π := the involution swapping the atoms of supp_A(x), in increasing order, with the least atoms unused in the frame
  g := (f_{i+1}⋯f_n) f^π (f_1⋯f_i)   (word: f_{i+1..n}, f_1^π..f_n^π, f_1..f_i; if i = n the first block is id)
  φ_1 := (f_{i+1}⋯f_n)^π (f_1⋯f_i) : X_i^π → X_i;  z := x^π f_1⋯f_i
  if (p := CANFAIL(φ_1)): STEP claim11 (φ_1 fails); return yield* LEMMA14(ctx, node, G, φ_1, p)
  if (p := CANFAIL(g)):   STEP claim11 (g fails);   return yield* LEMMA14(ctx, node, G, g, p)
  assert TRAP?(g, z, A_+) (E7);  STEP claim11 (remaining case);  return Raise('trap', g, z, A_+)
```
- The trace is shown with one flag per t: "x_t ∈ #_{supp Z} X_t?".
- The facts (i)–(vi) of the proof (proof-1-4 §5.8) are shown as checked lines, one evaluation each.

### 1.10 LEMMA14 (§4.2, Lemma 14; reading R7)

```
*LEMMA14(ctx, node, G, φ: X → Y, x)         x from CANFAIL: x ∈ #_{supp Y} X, x φ ≠ x^{X→Y}
  if X = Y:                                                                           [Step 1]
    check SEMI?(φ) (E3);  (ψ, x_0) := (φ, x)
  else:                                                                               [Step 2]
    β := BETA(X, Y)                       (unique, X strong)
    π := β on supp X, closed into cycles: each maximal β-chain a_1 ↦ … ↦ a_k from supp X ∖ supp Y
         to supp Y ∖ supp X gets a_k ↦ a_1; identity elsewhere.   e := order of π (lcm of cycle lengths)
    g := φ^π φ^{π²} ⋯ φ^{π^{e−1}} : Y → X   (word: e − 1 renamed copies of φ's word)
    B := supp_X(x)
    g_B := g with its atoms outside supp X ∪ supp Y renamed to the least unused atoms (∉ B)
    check SEMI?(g_B) (E3)
    y_0 := x^{X→Y};  check y_0 g_B = x (E6)                                           [semi-canonicity, Lemma 9(b)]
    ψ := g_B φ : Y → Y;  check SEMI?(ψ) (E3);  x_0 := y_0
  label := (x_0 ψ ∈ #_∅ dom ψ) ? 'trap' : 'leak'                                      [Step 1's two cases]
  assert the Definition 5 clauses for (ψ, x_0, supp(dom ψ)) (E6)
  STEP lemma14;  return Raise(label, ψ, x_0, supp(dom ψ))
```
- SEMI? is checked exactly where Lemma 14's proof uses semi-canonicity:
  - Step 1 uses it at the endomorphism, to get generic fixing;
  - Step 2 uses it at g_B, to get y_0 g_B = x;
  - Step 1 then applies to ψ.

### 1.11 Primitive tests (all in `nominal.js`)

Each test says plainly what it compares with what.

- **GF(m, p, A).** Definition 4 via the Fixing Lemma (a) (reading R1). Replace the atoms of p outside A by variables (`genericize`), evaluate, and compare the value with that point. One evaluation.
- **TRAP?(m, p, A) and LEAK?(m, p, A).** Definition 5, clause by clause. Both kinds are reported, each with its clauses.
  - both: A ⊇ supp X; p ∈ X; GF(m, p, A); p m ≠ p;
  - trap: GF(m, p m, A);
  - leak: (atoms(p) ∖ A) ⊄ atoms(p m).
- **IS-TRAP / IS-LEAK search (m).** For each A with supp X ⊆ A ⊆ gsupp(m), and each x over the keys of X over gsupp(m): run TRAP? or LEAK?.
  - This uses the grey margin remark beside Lemma 6: (x, A) can be replaced by (x, A ∩ supp f).
  - Used by Random, by the batch, and as a display in the verdict.
- **top(m).** μ(X m) over m.U, compared with μ(Σ) (§5).
- **Generic points.**
  - `isGeneric(X, p, B)`: |atoms(p) ∖ (supp X ∪ B)| + |vars(p)| = dim X (third bullet after Definition 2).
  - `GEN(X, B)` = the deg(X) keys of X over supp X with dim X variables (Lemma (Generic points of a set)). The variables are fresh, so they avoid any B (reading R2).
- **Rebasing.**
  - `BETA(X, Y)`: for refs of the same strong orbit, `argsX[i] ↦ argsY[i]`.
  - `REBASE(p, X, Y)` renames the atoms of p that lie in supp X by β, and keeps the others (Definition 8).
- **CANFAIL(m) (CAN?).** On the keys over C = m.U that lie in #_{supp Y} X, compare `x m` with `REBASE(x, X, Y)`. Return the first key that differs, concretised with fresh atoms, or null.
  - One key per C-orbit suffices: both sides are C-supported on #_{supp Y} X (Lemma 9(c)).
  - For an endomorphism, this is "m fixes every key of #_∅ X over m.U".
- **SEMIFAIL(m) (SEMI?).** The same comparison on the deg(X) keys of #_{m.U} X, i.e. the keys whose atoms outside supp X are all variables.
- **X†(T).** Take the representative X of the strong orbit T, with r = dim and d = deg. Let x_1..x_d be the top keys of X over supp X.
  - For each i: F_i := the variables of x_i; G_i := { σ ∈ Sym(F_i) : canon(x_i^σ) = canon(x_i) }.
  - An element is a pair (i, an ordering of F_i), minimised over G_i.
  - X† is indexed 0..|X†|−1 in (i, ordering) order.
- **f†(m).** For each element (i, a) of X†:
  - take x_i transported to X by the ref's args (the variables stay fresh);
  - compute y := x_i m. It must have the same variables (Claim 16; E4);
  - find j and the renaming with y ~ y_j, via `canon` on Y's representative;
  - map a to an ordering of y_j's variables, reduce it modulo G_j, and look up its index.
  The result is an index array. A composite's † is the product of index arrays (Lemma 19), and a placed generator has the generator's † (invariance, Lemma 19).
- **surj(m, n)** = Σ_j (−1)^j C(n, j) (n − j)^m, as a BigInt.

**Determinism.** These orders fix all choices:
- generators in input order, and derived sets in construction order;
- stores in insertion order;
- `enumKeys` order: the constants of U in increasing order, then variables;
- placements: matching through `T.aut` in order, then host atoms in increasing order, then fresh atoms;
- fresh atoms = 1 + the largest atom in use in the current frame.

So two runs give the same steps, and the tests can pin expected words up to renaming.

### 1.12 Readings shown in the page (the "Readings" panel; each step names the one it uses)

| | where the text is not effective | the page's reading |
| --- | --- | --- |
| R1 | Definition 4 quantifies over #_{supp f} Orbit_A(x) | one point: x with its atoms outside A replaced by fresh atoms (Fixing Lemma (a)) |
| R2 | #_B X is infinite | its deg(X) top-dimensional orbits, one representative each (Lemma (Generic points of a set)) |
| R3 | §3 base case: "orbit-finite by Lemma 1" | ⟨Σ⟩ listed by plain saturation, one generator appended per round. It stops because every morphism is supported by supp X ∪ supp Y |
| R4 | Lemma 21: ⟨Σ⟩_≤k quantifies over words, and K may be huge | ⟨Σ⟩_≤k computed exactly, by saturating pairs (morphism, set of its word's †-prefixes) with at most k prefixes, after the round's GC calls. These are the text's own sets, and each new element's cut is checked against the text's Δ_X†. The rounds end at the text's K, or at the first k with ⟨Σ⟩_≤k+1 = ⟨Σ⟩_≤k. The second stop is **not in the text** (D1): from then on ⟨Σ⟩_≤k·Σ ⊆ ⟨Σ⟩_≤k, so ⟨Σ⟩_≤k = ⟨Σ⟩ = ⟨Σ⟩_≤K, and later rounds would repeat round k |
| R5 | Theorem 15 has no proof block; Lemma 14 is a statement about all of ⟨Δ⟩; Claim 12 gives only a support bound | Lemma 13's parts first, in its order: Δ', the IH, Claim 11 on a raised trap, Claim 12's N. Then ⟨Δ⟩ is listed by a saturation within N (Lemma 1), prepending generators and testing every new morphism for canonical action. Lemma 14's proof is applied to the first that fails. Claim 11's φ_1 and g are tested in Claim 11 |
| R6 | Claim 11: "some i", "π" | the least exit index i; π swaps supp_A(x) with the least unused atoms |
| R7 | Lemma 14, Step 2: "π can be taken finitary"; "any g_B" | π closes each β-chain into a cycle; g_B renames g's atoms outside supp X ∪ supp Y to unused atoms |
| R8 | Theorem 15's condition 2 is about all of ⟨Δ⟩ | not tested as such: Claim 20 and Lemma 19 give it for Δ_X†. SEMI? is checked where Lemma 14's proof uses it (E3), and is shown for the generators |
| R9 | trap or leak? | the label of the step that produced it. The verdict also shows Definition 5's check of both clauses (del_a: Lemma 14 says leak; both hold) |
| R10 | — | Theorem 24 nominalises even when all objects are already strong |
| R11 | §7 "⟨Γ⟩ is orbit-finite", Theorem 27 | ⟨Γ⟩ and ⟨Σ⟩ assembled by the proof's equations (Claim 26, Theorem 27) from explicit orbit lists with words, since Γ is built from ⟨Σ_top⟩ itself |
| R12 | Claim 12's pieces | only the bound N is used; the pieces of a composite are not computed (§10) |

### 1.13 Termination and the collapse points ⊥_j

- The calls that lower μ are `GC → SOLVE(Δ')` (Claim 10) and `ALL → SOLVE(Γ')` (§7). The calls at the same μ, `ALL → TOP → STRONG → GC`, form a chain of length 4.
- Loops:
  - BASE ends by the support bound of §3;
  - STRONG ends after at most K rounds, each pair saturation lying inside an orbit-finite set (Lemma 21);
  - GC ends by Claim 12's N and Lemma 1.
- μ is well-ordered (§3), so the recursion is finite.
- No step assumes "trapless and leakless". Where the text argues "otherwise a trap", the procedure raises that trap.
- **Collapse points.** §4.1 needs "⊥ … does not occur in any object of ⟨Δ⟩". Points are stored without their tags, so a quotient inside a quotient needs a new ⊥ (§2.3).
  - A GC call with q GC calls above it uses ⊥_{q+1}.
  - Its Δ has objects whose underlying points may contain ⊥_1, …, ⊥_q, but never ⊥_{q+1}.
  - Objects that contain ⊥_{q+1} stay inside the subtree of that call. The call uses only M', N' and a lifted certificate from it.
- **Why D bottoms suffice.** Each `GC → SOLVE(Δ')` strictly lowers the dimension (Claim 10: dim(X/Z) < r). No other call raises it: μ(Γ') < μ(Σ), and TOP, STRONG and GC keep μ. A GC call runs at dimension ≥ 1. So the GC calls on one path run at strictly decreasing dimensions between dim Q and 1, giving q + 1 ≤ D. E11 checks this.

---------------------------------------------------------------------------------------------------

## 2. Data model

### 2.1 Kept as they are

- **Core**
  - groups: `permClosure`, `symGroup`, `trivGroup`;
  - patterns: `lexLess`, `canon`, `canonFixed`, `patEq`, `enumKeys` (its cache stays valid, since the orbits are fixed at build time), `rowKeyOf`;
  - Fns: `renameFun`, `serialLines` (it serialises the table rows, so with partial tables exactly the domain);
  - sets: `setHas`, `setMembers`, `setKey`, `setEmpty`, `imageSet`, `isFiniteImage`;
  - order: `muLess`, `muEq`;
  - generic points: `genericize`, `fixedAt`, `subsetsBySize`;
  - rendering: `hash`, `atomName`, `varName`, `render`, `renderSet`;
  - the Core-layer `mkObj` / `objLast` / `mkMorph`, used only by the DSL's output.
- **Canon2:** `lineSerial`, `refSerial`, `fullSerial`, `rowsOf`, `refine`, `orderings`.
- **DSL:** the grammar and `parse` as they are. Every notes example builds unchanged (Appendix A, checked with the old parser). Objects are stored at the least support of their point set (`setFromPred` reduces), so least supports hold for input objects.
- **Old Engine infrastructure**, moved to `objects.js`:
  - `tick`;
  - `mkStore` / `addIfNew`;
  - `objRef` / `canonArgs` / `objKey`;
  - `mk` / `normM` / `renameM` / `composeM` / `isLoopM` / `isIdM`;
  - `placements`, split into `placementsAfter` and `placementsBefore`. Both take a Morph directly: the old `{m: …}` wrapper (old `engine.js` lines 174ff and 412) is dropped at every call site;
  - the word functions `joinWords`, `renameWord`, `letterOf`, `letterMorph`, `composeWord`, `expandWord`.
- **Old Serial:** `wordStr`, `setLines`, `rows`, and the `workerMain` loop, with pitfall 5 fixed: it uses its required handles, not globals.
- **Old UI:**
  - the shell, CSS and theme code;
  - status, pause and Continue (×2), Stop;
  - ←/→ navigation;
  - the library, the random form, the batch runner;
  - `rulesHTML`, `membersHTML`, `objectsTable`, `repList` + `wireDetails` + `fillDetail`, pills, verdict boxes.

### 2.2 Extended (exact signatures)

Core:
- `makeSpace(orbits, nbots)`: appends `nbots` 0-dimensional orbits named `⊥₁, ⊥₂, …` (`bot: j`), then `—`.
  - `DSL.build` passes `nbots = D = max(1, max user orbit dim)`, which is enough by §1.13.
  - Reserved names: `/^⊥[₀-₉]+$/` and `—`. A plain `⊥` is free for the user.
- **Partial tables and evaluation** (pitfall 3, and memory). An Fn's `table` holds only the rows of its domain, and `keyPat` is built only for those rows.
  - `mkFun(space, supp, table)`: as before, on partial tables.
  - `evalAt(space, f, o, t)` **throws** "no row" when the pattern's row is absent. It never returns `—` silently.
  - `evalOrUndef(space, f, o, t)` returns `—` for an absent row. It is the only call for points that may lie outside a domain (membership tests, display).
  - `compose(space, f, g)` tabulates only over refinements of f's rows to W = supp f ∪ supp g, evaluating g with `evalAt`, then calls `reduceSupport`. A composite is therefore total on f's domain, or the call throws.
  - `supportedWithout`, `reduceSupport`, `setFromPred` produce partial tables.
  - `isIdentityFn`, `renderRows` iterate over the present rows.
- `setMeasure(space, W)` → `[-Infinity, 0]` for ∅ (pitfall 9).
- New:
  - `refineKeys(space, kp, U) → [{key,o,t}]`: the keys over U that refine the key kp (REFINE);
  - `keysIn(space, W, U) → [{key,o,t}]`: the keys over U that lie in W;
  - `measureOver(space, W, U) → [dim, deg]`;
  - `atomsOf(p)`, `varsOf(p)`;
  - `freshen(p, keep: Set, next: int) → {p, map}`: concrete fresh atoms;
  - `fnKey(space, F) → string`: equality of Fns;
  - `maxOf(xs, f)`: a loop, replacing every `Math.max(...spread)` (pitfall 2).

`objects.js`, totality (E13): every Morph built from a table asserts that every key of W_src over U has a row whose value lies in W_tgt. Such Morphs are made by the DSL, QUOT (f/Z), nominalisation, the Γ' restrictions, and forgetting tags. Composites need no assertion: `compose` throws instead.

Canon2:
- `normalize(space, U, fns, refs) → {key, mp, order}` is **always exact**:
  - when the product of the class factorials exceeds 5040, it searches by individualisation and refinement, with backtracking;
  - it individualises the least atom of the first non-singleton class, refines, recurses, and keeps the least full serialisation;
  - it throws `CanonLimit` only past `ctx.limits.canon` serialisations, and the run then ends as open.
- `automorphisms(space, n, fns, refs) → perms`: exact, by the same search, collecting every leaf whose serialisation equals the identity's. This fixes pitfall 1: 𝔸∖{8 atoms} has 8! automorphisms, so it is not strong.

DSL:
- `build(parsed)` calls `makeSpace(orbits, D)` and reserves the bottom names.
  - `max-time N` sets `built.opts.stepSeconds`. On Load, the UI copies it into "seconds per step", so the option works.
  - `no-separation` is accepted, with the warning "ignored: option of the old procedure".

Random (`randomExample(seed, params)`):
- Values are group-aware. For a key with a nontrivial stabiliser, only values invariant under it are accepted, with up to 10 tries; then the identity, if it lands in the target (pitfall 4).
- The option "skip generators that are traps or leaks" uses `Nom.isTrapSearch` (Definition 5) in place of `Core.findPump`.
- The default dimension is at most 2, and the default supports have at most 2 atoms (this keeps nominalisation small).

### 2.3 New structures

**Object registry** (`objects.js`), global to a run: `R = {space, types: [], index: Map<key, T>}`.
- An object is a ref `{T, args}`: T is an object orbit, and args are the atoms its representative's atoms 1..n go to.
- `objKey(ref) = T.id + ':' + canonArgs(ref)`. Two objects are equal iff their keys are equal.
- An object orbit is `T = {id, key, shape, n, rep, W, parts, aut, strong, mu, name}`, where
  - `W` is the underlying set, the Fn id_W on atoms 1..n;
  - `strong = (aut.length === 1)`;
  - `mu = measureOver(W, 1..n)`.

| shape | the paper's object | parts | underlying set W | support (= 1..n) | Canon2 input |
| --- | --- | --- | --- | --- | --- |
| `base` | a declared object or Q | — | the members | supp(W) | fns [W] |
| `quot` | X/Z (§4.1) | X ref, Z ref, j | (W_X ∖ #_{supp Z} X) ∪ {⊥_j}: keys over supp X ∪ supp Z with fewer than dim X variables, plus ⊥_j | supp X ∪ supp Z | refs [X as `'qX'+j`, Z as `'qZ'`] |
| `nom` | {u} × X (§6) | u (tuple), X ref | W_X | atoms(u) = supp X | refs [u (`'nu'`, aut = id), X (`'nX'`)] |
| `img` | ⌜Xf⌝^(X,f,Y) (§7) | m = (X, F, Y) | imageSet(F) | m.U = supp f ∪ supp Y | fns [F], refs [X (`'iS'`), Y (`'iT'`)] |

- **Points.** A point of a tagged object is its underlying point: the tag is constant on the object, and the tag determines everything else.
  - Untagging (Lemma 23(b), (c); Claims 25, 26; Claim 11's Transfer case) does nothing to points.
  - ⊥_j has no preimage.
- **Least supports.** The support of a tagged object is the support of its tag, and the support of a tuple is the union of the supports of its parts. So every object is stored at its least support, as §4 needs.
- **Morph** `{F, src, tgt, U, gsupp}`:
  - `F`: an Fn on underlying points, with rows exactly on W_src, at its least support S(F);
  - `U = S(F) ∪ supp(src) ∪ supp(tgt)` = supp(f) ∪ supp(Y). It is used for orbits (Canon2: fns [F], refs [src, tgt]) and placements, and as a support B ⊇ supp(f) wherever the Fixing Lemma allows one;
  - `gsupp = S(F) ∪ supp(src) ∪ (tgt tagged ? supp(tgt) : ∅)` = the paper's supp(f) (graph support, X nonempty). It is used for N_Δ, N', N, A_+, Lemma 14's g_B, and the displayed supports.
  - Input objects are nonempty, since the DSL rejects empty objects. Every derived object is nonempty too: X/Z ∋ ⊥_j, {u}×X, Xf. So the edge case ⌜∅⌝ never arises.
- **Stores and recs.** `Store = {reps: [rec], index: Map<key, rec>}`. A rec is `{id, m (renamed to 1..k), key, word, len, gs = |gsupp|, dag?, extra}`.
- **Placements.**
  - `placementsAfter(R, g, at, host)`: every renaming of g's atoms with `g.src^φ = at` and g's other atoms sent to unused host atoms or to fresh ones, up to Aut(𝔸/host).
  - `placementsBefore(R, g, at, host)`: the same with `g.tgt^φ = at`.
  - `g` is a Morph on atoms 1..k (a generator's or a rec's), never a wrapper.

### 2.4 Module APIs

```
objects.js  Obj
  makeRegistry(space) → R
  typeOf(R, rep) → ref         rep = {shape:'base', W} | {shape:'quot', X, Z, j} | {shape:'nom', u, X} | {shape:'img', m}
  instance(R, ref) → {W, parts}        supp(ref) → atoms[]        objKey(ref)        objName(R, ref, names) → string
  mk(R, F, src, tgt) → Morph (asserts totality, E13)   normM(R, m)   renameM(R, m, mp)   composeM(R, m1, m2) → Morph|null
  identity(R, ref)   isLoop(m)   isId(R, m)   forgetTags(R, m) → Morph (nom: inner objects)
  mkStore()   addIfNew(R, store, m, extra) → rec|null   lookup(R, store, m) → {rec, mp}|null
  *placementsAfter(R, g: Morph, at, host)   *placementsBefore(R, g: Morph, at, host)
  letterOf(gen)   letterMorph(R, G, letter)   joinWords   renameWord   composeWord(R, G, w)   expand(G, w)   toInput(G, w)
  makeGenSet(label, gens, parent) → G
nominal.js  Nom
  muOf(R, ref)   muSigma(R, G)   isTop(R, m, mu) → {top, imgMu}
  isGeneric(R, X, p, B)   GEN(R, X)   freshen
  gf(R, m, p, A)   trapAt(R, m, p, A) → {ok, clauses}   leakAt(R, m, p, A) → {ok, clauses}   isTrapSearch(R, m) → {trap, leak, witness}
  beta(X, Y)   rebase(p, X, Y)   canFail(R, m) → point|null   semiFail(R, m) → point|null
  dagSet(R, T) → {elems, index}   dagOf(R, m) → int[]   surj(m, n) → BigInt
engine.js  Engine
  makeCtx(built, opts) → ctx {space, R, D, built, input: GenSet, opts, limits, deadline, nodes, steps, verdict}
  *run(ctx)     (internals: SOLVE, BASE, ALL, TOP, STRONG, GC, LIFT, LEMMA14, CLAIM25)
concrete.js  Conc          (imports nothing; reads the output of DSL.parse only)
  load(parsed) → C
  point(C, orbit, atoms) → concrete point (tuple normalised under the orbit's group)
  evalLetter(C, letter, p) → point (throws outside the source)      evalWord(C, word, p) → point
  has(C, obj, args, p) → bool      sameInstance(C, obj1, args1, obj2, args2) → bool      leastParams(C, obj, args) → atoms
  checkCert(C, certConcrete) → {ok, items}
  poolClosure(C, n) → {count}      (tests only)
verify.js  Verify          (uses Core, Canon2 and DSL.build's output; nothing from objects.js, nominal.js, engine.js)
  *trapLeak(built, certJSON, tick) → {ok, items, trap, leak, lemma6}
  *closed(built, orbitsJSON, tick) → {ok, items, compositions}
serial.js  Serial
  nodeData(ctx, node) → NodeRecord     stepData(ctx, ev) → StepRecord     detail(ctx, ref) → data
  workerMain(self)
```

---------------------------------------------------------------------------------------------------

## 3. Checking the answers

After the verdict, the engine yields a `verify` step at the root. It can be resumed through `tick` and runs in the worker. It runs up to two checks, each shown with its **trust base**: what it shares with the engine.

### 3.1 Re-check (`verify.js`)

Trust base: "independent of the engine's recursion, tagged objects, placements and tests; shares Core, Canon2 and the DSL builder".

`verify.js` imports nothing from `objects.js`, `nominal.js` or `engine.js`. It rebuilds what it needs from `DSL.build`'s generators, with Core and Canon2.

**Trap or leak** (`Verify.trapLeak`). The certificate is the morphism's table, the word over the input, x and A. Each check is shown with ✓ or ✗ and with what is compared with what:
1. The word composes: each letter is an input generator renamed by its atoms, and the target set of each letter equals the source set of the next.
2. The composite is an endomorphism: same source and target set.
3. The recomposed table equals the certificate's table (`fnKey`).
4. Definition 5 at (x, A), all clauses for both kinds:
   - A ⊇ supp X; x ∈ X;
   - GF at x (one fresh point, R1); x f ≠ x;
   - trap: GF at x f;
   - leak: an atom of supp_A(x) missing from supp(x f).
5. Independently of the witness, the search over A ⊆ supp(f) (§1.11). It says whether f is a trap, a leak, or both.
6. Display only, not a check: Lemma 6's growth. F_n = f_1⋯f_n, with f_i the copy of f renamed outside A, for n = 1, 2, 3, showing |supp(F_n) ∖ A| ≥ n.

**Orbit-finite** (`Verify.closed`). The input is the list M of orbits with words.
1. M contains the identity of every object of ⟨Σ⟩, i.e. of every source and target of a generator.
2. M·Σ ⊆ M: every composite of an element of M with a generator, over all placements, lies in an orbit of M.
   - The verifier has its own placement routine.
   - It finds the bijections supp(Y') → supp(Y) with Y'^ρ = Y by search, which handles non-strong objects such as {a, b}.
3. Each word evaluates to its morphism.
4. The orbits are pairwise distinct.

Then M = ⟨Σ⟩: M ⊆ ⟨Σ⟩ by 3, and ⟨Σ⟩ ⊆ M by 1 and 2, by induction on word length.

### 3.2 Concrete check (`concrete.js`)

Trust base: "shares only the parser".

`concrete.js` has its own evaluator of the DSL's semantics on concrete atoms. It reads the output of `DSL.parse`: orbits with their groups, objects with members and conditions, and generators with their rules. Points are tuples of concrete atoms, normalised under the orbit's group.

To evaluate a generator instance at a point:
- try the rules in order, the first matching rule winning;
- match the tuple up to the orbit's group;
- generator atoms must equal their assigned atoms, variables bind distinct atoms, and conditions filter the matches;
- build the value and normalise it.

It shares no code with Core, Canon2, `DSL.build` or the engine. It runs for **traps and leaks**. The certificate is translated to concrete form:
- a letter is (generator declaration index, a concrete atom for each declared atom; declared atoms outside the morphism's U get fresh distinct atoms);
- x is a concrete tuple;
- A is a set of concrete atoms.

The checks, each with what is compared:
1. Each letter's source and target are instances of declared objects. Consecutive letters compose: the target instance of letter i is the same set as the source instance of letter i+1, compared on all points over their parameters plus dim fresh atoms.
2. The word is an endomorphism: the first source instance is the same set as the last target instance.
3. x lies in the source instance.
4. A contains the least support of the source instance (`leastParams`: parameter a is in it iff swapping a with a fresh atom changes the membership of some point over the parameters plus dim + 1 fresh atoms).
5. GF at x. Let B := the atoms of all letters, which contains supp(f). Let y := x with its atoms outside A renamed to fresh atoms outside A ∪ B ∪ atoms(x). Compare y f with y (Fixing Lemma (a)).
6. x f compared with x: they must differ.
7. Trap: GF at x f, as in 5.
8. Leak: some atom of atoms(x) ∖ A is missing from atoms(x f).

Items 5–8 are reported for both kinds, as in §3.1.

For **orbit-finite** answers the page has only the re-check of §3.1. The finite-pool brute force and the slow algorithm are in the tests (§6).

### 3.3 What the page says

- The verdict panel lists the two checks under their own headings, each with its trust base in one line: "Re-check (shares Core and Canon2 with the engine)" and "Concrete check (shares only the parser)".
- A failed check shows a red "check failed" in the verdict panel. That is a bug in the page, never a verdict.
- The header and the meta description say "re-checked", not "checked independently".

---------------------------------------------------------------------------------------------------

## 4. Step records, worker protocol and UI

This section is the contract between the engine side (`engine.js`, `serial.js`) and the UI side (`ui.js`, `page.html`, `style.css`). Everything that crosses it is plain JSON.

### 4.1 Worker protocol

UI → worker:
- `{cmd:'load', dsl}`
- `{cmd:'next', budget}`: run to the next step record.
- `{cmd:'run', budget}`: run to the end.
- `{cmd:'continue', budget}`: after a pause.
- `{cmd:'detail', ref}`
- `{cmd:'batch', seed, count, budget, params}`

Worker → UI:
- `loaded {info: {objects, gens, warnings, stepSeconds?}}`
- `node {node}`: a NodeRecord; a record with the same id replaces the old one.
- `step {step}`
- `progress {info}`
- `paused {info, budget}`
- `done {verdict}`
- `detail {ref, data}`
- `error {message}`: DSL or internal.
- `row {row}`, `batchdone {}`

The worker source is built, as now, from the textContent of the script blocks `src-core … src-serial` plus `Serial.workerMain(self)`, in a Blob URL.

### 4.2 Node record

```
{ id, parent, depth, q, kind: 'solve'|'top'|'strong'|'gc',
  sec: '§3'|'§7'|'§6'|'§5'|'§4',          // a solve node: '§3' or '§7' after its measure step
  thm: 'Theorem 7'|'Theorem 27'|'Theorem 24'|'Theorem 22'|'Theorem 15',
  label: 'Σ'|'Σ_top'|'Σ~'|'Δ_X†'|"Δ'"|"Γ'",  sub: 'k = 1, X = L(a,b,c)' | '',
  origin: 'input'|'IH (proof of Lemma 13)'|'IH (proof of Theorem 27)'|'Theorem 27 on Σ_top'|'Theorem 24'|'Lemma 21, round k',
  mu: [r, d] | null (−∞), ngens, nobjs, bot?: '⊥₂' (gc nodes),
  status: 'running'|'closed'|'trap'|'leak'|'paused'|'cached'|'open'|'error',
  brief: '34 orbits' | 'leak' | 'same input as round 0' | …,
  steps: [i…], children: [id…], reusedFrom?: id }
```

### 4.3 Step record

```
{ i, node, kind, sec, reads: ['C11', 'TrL'],          // keys of Appendix B; the first is the result the step reads
  reading?: 'R5', notInText?: string, status: 'ok'|'raise'|'closed'|'error', brief: string (≤ 40 chars), data: {…} }
```
`notInText` is set only on a `cut` step whose stop is D1's. Its text is "Not in the text: the rounds stop because ⟨Σ⟩_≤k+1 = ⟨Σ⟩_≤k (E_{k+1} compared with E_k as sets of orbit keys: equal), so ⟨Σ⟩_≤k = ⟨Σ⟩ = ⟨Σ⟩_≤K; the text runs to K."

Shared JSON types:
- `Atom`: a display name (`a`, `b`, …; fresh atoms continue the sequence).
- `Pt`: a rendered point (`D(a, x)`, `p(b)`, `⊥₁`).
- `SetLines = [{m: Pt, c: 'x ∉ {a, b}'}]`.
- `ObjInfo = {name, shape, supp: [Atom], mu: [r|null, d], strong, members: SetLines, tag?: string, bot?: '⊥₁'}`. Names:
  - `Q`, `A(a)`, `L(a,b,c)` (base);
  - `L(a,b,c)/L(d,e,f)` (quot);
  - `{(a,b,c)}×L(a,b,c)` (nom);
  - `⌜Q·q(a,b,c)⌝` (img; the tag morphism by its name).
- `WordInfo = {len, head: string (≤ 30 letters), full?: string (≤ 2000 letters; longer ones via detail and Copy)}`. Input letters print as `label(atoms)`; equal labels get an index, e.g. `q#3(a,b,c,e)`.
- `MorphInfo = {id, name?, src, tgt, supp: [Atom] (gsupp), n, word: WordInfo, loop, flags?: {canonical?, semi?, top?}, rowsRef: {node, list, id}}`. The rows are fetched lazily.
- `CertInfo = {label, morph: MorphInfo, x: Pt, xf: Pt, A: [Atom], wordLocal: WordInfo, wordInput: WordInfo, step}`.
- Lists are truncated at 400 items, with `truncated: n`. Rows, members and full words are fetched with `detail` (`ref = {node, list, id}`).

Step kinds (kind | §, title | reads | `data` fields | the detail's blocks):

| kind | §, title | reads | data | Inputs / Computed / Outcome |
| --- | --- | --- | --- | --- |
| `input` | — Input | — | `{orbits:[{name,dim,group}], objects:[ObjInfo], gens:[MorphInfo+{label, rules}], warnings, bots}` | the definition as understood; merged duplicates; reserved ⊥₁…⊥_D |
| `measure` | §3 The Morley's of Σ | D3, T7 | `{set, ngens, objects:[ObjInfo], unused:[name], mu, base}` | objects of ⟨Σ⟩ with μ / μ(Σ) = max / "base case" or "inductive step: Theorem 27" |
| `base` | §3 Base case | base, L1 (R3) | `{levels:[{n,new,maxSupp}], count, reps:[MorphInfo], maxSupp, bound, inclusionOk}` | per level the new orbits; each supp(f) ⊆ supp X ∪ supp Y ✓ / closed, n orbits |
| `split` | §7 Top and low | top, sec7 | `{mu, gens:[MorphInfo+{imgMu, top}], ntop, nlow}` | μ(Xf) compared with μ(Σ), per generator / Σ_top, Σ_low (Σ_top = ∅: ⟨Σ_top⟩ = ∅) |
| `inclusion` | §7 A trap of ⟨Σ_top⟩ | T27 | `{in: CertInfo, out: CertInfo}` | same morphism and witness, word over Σ / raise |
| `gamma` | §7 Γ = Σ_low ∪ ⟨Σ_top⟩Σ_low | sec7 | `{count, compositions, reps}` | orbits of composable (t, l) / n orbits |
| `gamma-prime` | §7 Γ' | sec7, LemD3 | `{objects:[ObjInfo], gens:[MorphInfo+{from:[f,g]}], mu, muSigma}` | objects ⌜Xf⌝, generators ⌜id_{Xf} g⌝ / μ(Γ') compared with μ(Σ) / IH call |
| `claim25` | §7 Claim 25 | C25, TrL | `{in, path:[MorphInfo], out}` | path f_1..f_n read off the tags / f_2⋯f_n on X_1, witness (y_0, A) / raise |
| `claim26` | §7 Claim 26 | C26 | `{ids, gamma, composites, count, reps, boundOk}` | Id ∪ Γ ∪ {f_1·untag(h)}; each \|supp\| ≤ \|supp f_1\| + \|supp h\| ✓ / n orbits |
| `assemble` | §7 Theorem 27 | T27 (R11) | `{top, gamma, product, count, reps, maxSupp}` | ⟨Σ_top⟩ ∪ ⟨Γ⟩ ∪ ⟨Γ⟩⟨Σ_top⟩ / closed |
| `nominalise` | §6 Σ~ | L23a (R10) | `{objects:[{from:ObjInfo, copies, strongBefore}], after:[ObjInfo], ngens, reps, mu, nomBound}` | enumerations per object; strong ✓; μ(Σ~) compared with μ(Σ) |
| `lemma23b` | §6 Lemma 23(b) | L23b, TrL | `{in, out}` | tags forgotten / raise |
| `forget` | §6 Lemma 23(c) | L23c, T24 | `{before, after, reps}` | orbits merge when tags are forgotten / closed |
| `dagger` | §5 X† and f† | dag, C18, L19 | `{objects:[{name, r, d, elems:[string]}], gens:[{name, map}], K:string, Kterms:[{from,to,surj}]}` | X† elements as "orbit i, order (x, y)"; f† as maps; K |
| `round` | §5 Lemma 21, round k | L21, C20 | `{k, E, prod, deltas:[{type, count, reps, node?, reusedFrom?}]}` | ⟨Σ⟩_≤k·Σ; Δ_X† per X† (h† compared with id_X†) / GC calls |
| `reuse` | §4 same input | T15 | `{from: nodeId, round}` | Δ_X† equal to an earlier round's / reused result |
| `cut` | §5 ⟨Σ⟩_≤k+1 | L21 (R4) | `{k, states, count, added, checked, cuts:[{word, f1, blocks:[{word, ok}], product:{ok}, tail:{word, ok}}], stop: 'K'\|'stable'\|null, K}` | the states; cuts of the new words (all checked, 20 shown) / grows; or k + 1 = K: = ⟨Σ⟩ (the text); or E_{k+1} = E_k: = ⟨Σ⟩ (**not in the text**, `notInText`) |
| `strong-closed` | §5 Theorem 22 | T22, L21 | `{count, rounds, K, stop, maxSupp, reps}` | closed |
| `subst` | §5 A trap of ⟨Δ_X†⟩ | L21, T22 | `{in, out}` | the letters h σ replaced by their words / raise |
| `gc-input` | §4 Theorem 15's input | T15, can, semi, C20 (R8) | `{object: ObjInfo, strong, oneOrbit, mu, bot, gens:[MorphInfo+{semi}]}` | one orbit ✓, strong ✓; SEMI? per generator (x f compared with x^{X→Y} on #_{supp f ∪ supp Y} X) |
| `quotient` | §4.1 X/Z and Δ' | sec41, C10 | `{bot, nZ, objects:[ObjInfo], ngens, reps:[MorphInfo+{preimage}], mu, muDelta}` | ⊥_j; X/Z; f/Z with preimages / μ(Δ') compared with (r, d) / IH call |
| `claim11` | §4.1 Claim 11 | C11, TrL or FixL (R6) | `{in, preimages:[MorphInfo], trace:[{t, pt, exits}], case:'transfer'\|'remaining', i?, Aplus?, pi?, f_pi?, g?:{…, canonical, failAt?}, phi1?:{…}, z?, facts?:[{text, ok}], out?}` | the dichotomy; i, A_+, π, g; CAN? of φ_1 and g / raise, or Lemma 14 |
| `claim12` | §4.1 Claim 12 | C12, L1 | `{Mp, Np, ND, N, formula}` | N = 2N_Δ + (M'−1)(2N'+4N_Δ) + N' + 2N_Δ, in numbers |
| `saturate` | §4 ⟨Δ⟩ within N | L13, L1, can (R5) | `{levels:[{n, new, maxSupp, canonical}], count, N, maxSupp, reps, fail?:{phi, x, xphi, rebased}}` | per new morphism: CAN? (x φ compared with x^{X→Y}), \|supp\| compared with N / closed, or fails → Lemma 14 |
| `lemma14` | §4.2 Lemma 14 | L14, D5 (R7) | `{phi, x, step, semi:[{at, ok}], beta?, pi?, e?, gLen?, B?, gB?, y0?, y0gB?, psi?, x0, x0img, generic, label, out}` | Step 2's construction; SEMI? where the proof uses it; Step 1: x_0 ψ ∈ #_∅ X? / trap or leak |
| `verdict` | Verdict | T7, L6 | `{verdict:'closed'\|'trap'\|'leak'\|'open'\|'error', cert?, closed?:{count, reps, maxSupp, bound}, reason?, stats:{nodes, ihCalls, maxDepth, steps, ms}}` | |
| `verify` | Checks | D5 or closure | `{kind:'tl'\|'of', recheck:{ok, items:[{label, ok, detail}], trust}, concrete?:{ok, items, trust}, lemma6?:[{n, supp}], ms}` | each check with what it compares, under its trust base |
| `error` | Internal check | (the contradicted result) | `{code:'E2', message, where}` | |

### 4.4 Tracker: a recursion tree

- **Rows.** Each node is a row with:
  - a section chip (`§7`, `§6`, `§5`, `§4`, `§3`), the label with `sub`, μ, and a status pill;
  - under it, its steps as the old numbered dots (`.dot`, with the classes `done`, `sel`, `running`, plus `raise` in red and `closed` in green).
- **Layout.**
  - Children are indented 12 px per depth, up to 8 levels; deeper rows show a "depth n" badge.
  - The row wraps: the label line first, the dots below.
  - A row can be collapsed (▸/▾). A closed subtree with more than 3 descendants collapses on its own, unless it holds the selected step. The path of a raised certificate stays open.
- **Ladder** (top line): μ along the IH calls on the path to the selected node, e.g. `Σ (2, 1) › Γ' (1, 1) › Δ' (0, 7)`. A μ of dimension 0 is green, as before. Beside it: `◂ step i of n (so far) ▸`.
- **Pending nodes.** A running node's next dot pulses. A paused node is amber, with "paused".
- **Keyboard.** ←/→ move through the steps in creation order; → on the last step computes the next, or continues after a pause. Enter on a row toggles it.

### 4.5 Detail panel

- **Head.**
  - an eyebrow, e.g. `Step i · §4.1 · Σ › Σ_top › Σ~ › Δ_X† (k = 0) › Δ'`;
  - h2: the kind's title;
  - a **Reads** box: the primary result's number and its one-line statement (Appendix B), then the secondary results by number;
  - if `reading` is set, one line: "Reading R5: …" (§1.12);
  - if `notInText` is set, one amber line with its text.
- **Blocks.** Inputs, Computed and Outcome: three short blocks, as in the table of §4.3.
  - Comparisons are stated with both sides, e.g. "x φ = (b, a); x^{X→Y} = (b, c)".
  - Morphisms show their rules (key ↦ value, fixed rows muted) in a scroll container.
- **Lazy lists.** Long lists use the lazy `details.rep` rows.
- **Copy.** Copy buttons for words and certificates (`navigator.clipboard.writeText` inside the click handler; on refusal, select the text in a read-only textarea).

### 4.6 Verdict panel

A panel between the controls and the tracker, present after every Load.
- While running, it shows the status of the current node.
- At the end, a verdict box:
  - finite (green): "⟨Σ⟩ is orbit-finite: n orbits, largest |supp(f)| = s; bound: N (Claim 12) / none stated";
  - infinite (red): "⟨Σ⟩ is orbit-infinite (Lemma 6): a trap/leak", the certificate (morphism, word over the input with Copy, witness (x, A)), and the step that produced it;
  - open (amber): "not finished within the limit", with the last node and step;
  - error.
- Under the box:
  - the two checks of §3 with ✓/✗, each under its heading and trust-base line;
  - Lemma 6's growth for a trap or leak;
  - the counts (nodes, IH calls, depth, seconds);
  - if the run used D1's stop, the line "Lemma 21: stopped at round k (not in the text, see that step)".

### 4.7 Library, editor, random, batch, docs, layout

- **Library.** Grouped by section of the notes (§5). Each button shows the title and the expected verdict.
  - Heavy examples are marked "heavy". Opening one loads it without running; "Run to the end" starts it. Their time is printed only once milestone E-2 has measured it (D2).
  - The example note shows where the example is in the notes, the expected verdict, the expected path in one line, and remarks (e.g. "the page finds a different trap from the margin's t_ab t_bc t_ca").
- **Editor and controls.** Load, Next step ▸, Run to the end ▸▸, and "seconds per step before pausing" (default 20; `max-time` overrides it). The old options "separate objects" and "low step" are removed.
- **Random.** The same form, with defaults of dim ≤ 2 and supports ≤ 2. The checkbox is renamed "skip generators that are traps or leaks".
- **Batch.**
  - Row: seed | result (`closed · n` / `trap` or `leak` · node depth / `open` / `error`) | μ | IH calls | nodes | s | re-check ✓/✗ | concrete ✓/✗/– . A click on a row loads the draw.
  - Summary: counts per result, plus "check failures: 0".
- **Docs** (terse; four boxes):
  - the procedure: one paragraph, §3 → §7 → §6 → §5 → §4 with the two IH calls;
  - traps and leaks: Definition 5 in two lines;
  - readings: the table of §1.12;
  - writing a definition: the old DSL box, without `no-separation`.
- **Header.**
  - Eyebrow: "MT26 · Theorem 7, run as a recursion".
  - The lead, one sentence: "Decides whether ⟨Σ⟩ is orbit-finite by running the proof of Theorem 7 (induction on the Morley's μ(Σ)); it answers with the orbits of ⟨Σ⟩ or a trap or a leak, each with a word over the input, and re-checks the answer."
- **Widths.**
  - The old grid is kept: one column below 1020 px, and the editor stacks below 760 px.
  - Below 1020 px, the library, random and batch panels become `<details>`, collapsed by script at load when `innerWidth < 1020`.
  - Rules grids, tables and long words sit in `overflow-x:auto` containers, with `overflow-wrap:anywhere` for mono strings.
  - Tracker rows wrap. At 400 px and 700 px the page has no sideways scroll; a test checks this (§6).
- **Theme.** The old variables are kept, with all three modes:
  - `:root` is light by default;
  - `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {…} }`;
  - `:root[data-theme="dark"] {…}`.
  Section chips use `--accent-soft`, raises `--infinite`, closed nodes `--finite`, paused nodes and the "not in the text" line `--open`. No new colours.

### 4.8 State across reloads (`window.claude.hot`)

The script holds its own state (steps, selection), so the page keeps it itself instead of using the generic field snippet:
- `snapshot()` returns plain JSON: `{v:1, f:{id:value for r-kind, r-seed, r-orbits, r-dim, r-gens, r-supp, r-free, b-count, b-time, o-time}, dsl, ex, sel, n, end}`.
- It is registered with `window.claude?.hot?.snapshot(snapshot)`.
- Boot: `window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {})`.
- `start(d)`:
  - restores the fields and the DSL;
  - if `d.dsl` is set: Load, then compute `d.n` steps (or run to the end if `d.end`) within the usual budget, and select `d.sel`;
  - otherwise it opens the default example, `{s, e_bc}` (fast, and it passes through §7, §6, §5, §4 and §3), and runs it to the end.
- No localStorage.

---------------------------------------------------------------------------------------------------

## 5. Examples

The DSL texts are in Appendix A. Below are the library ids, sections and expected runs.
- Expected counts were checked by brute force on finite pools: `calc/scratch/saturate-spec/`, `calc/scratch/design/bf-extra.py`, and `calc/scratch/critic/sec4_mprime.py` (M' = 5398 on pools of 9, 10 and 11; re-run on 9 for this design).
- The expected traps and words below are for the deterministic orders of §1.11, up to renaming of fresh atoms.
- "Stop" says which of the two stops of §1.7 ends Lemma 21's rounds: "K" (the text's end) or "D1" (not in the text).

| id | notes | title | expected verdict | expected path |
| --- | --- | --- | --- | --- |
| `del` | §1 running ex.; Defs 4, 5 margins; §4.2 margin | del_a on 𝔸 ⊔ {⊥} | **leak** del_a, witness (a, ∅); Definition 5 check: trap ✓ leak ✓ | Σ (1,1) §7: del top → §6 (trivial) → §5: X† 1 point, K = 1 → round 0: Δ_X† = {del} → §4 (⊥₁): Δ' on X/X = {⌜⊥⌝, ⌜⊥₁⌝} (0,2) → §3: 1 orbit; Claim 12: M' = 1, N' = 0, N_Δ = 1, N = 4 → level 1: del_a not canonical at a → Lemma 14 Step 1: a del_a = ⊥ ∉ #_∅ X → leak; carried up by Lemma 21, Lemma 23(b), Theorem 27 |
| `const` | §1 | const_a | **closed, 2 orbits** (id, const_a) | §7: const low, Σ_top = ∅; Γ = Σ; Γ' at (0,2) → §3: 2 orbits; Claim 26: {id, const}; Theorem 27 |
| `h` | Def. 4 margin | h_a | **closed, 3 orbits** (id, h_a, everything ↦ ⊥) | as `const`; brute force: 3 orbits on pools of 5 and 6 |
| `swap` | Def. 5 margin | transpositions (a b) | **trap** (a b), witness (a, ∅); check: trap ✓ leak ✓ | §7 → §6 → §5 (K = 1) → §4: X/X = {⌜⊥₁⌝}, M' = 1, N = 8 → level 1: (a b) not canonical at a → Lemma 14 Step 1: b ∈ #_∅ 𝔸 → trap |
| `gabc` | §3 margin | g_abc: {a,b} → {b,c} | **closed, 5 orbits** | Σ (0,2): §3 base case only |
| `tab` | §4.2 margin, cautionary remark | t_ab: 𝔸∖{a} → 𝔸∖{b} | **trap** ψ = t(a,d) t(d,c) t(c,b) t(b,a) on 𝔸∖{a} (the 3-cycle b → c → d → b), witness (b, {a}) | §7 → §6 → §5 (K = 1) → §4: Δ' (0,2) → §3; saturate: level 1 t canonical; level 2: t_cb t_ba not canonical at b → Lemma 14 Step 2: β: c ↦ a, π = (a c), e = 2, g = t_ab t_bc, B = {b}, g_B = t_ad t_dc, y_0 = b → Step 1: b ψ = c ∈ #_∅ → trap. The margin's own t_ab t_bc t_ca is a different trap; the library note says so |
| `sec4` *(heavy)* | §4 running example (as input) | restrictions L_abc → L_{a'b'c'} of q_{a'b'c'}, a' = b (7 orbits of generators) | **closed, 34 orbits** | §7 → §6: 6 object orbits ({u}×L for the 6 orders u of {a,b,c}) → §5: six singleton X†, K = 36 → round 0: 6 GC calls, each Δ_T ≅ Δ; the first: Δ' at (0,7) (the margin's μ), ⟨Δ'⟩ with **M' = 5398, N' = 9**, N_Δ = 5, **N = 205,115** (brute force); every composite canonical → rounds 1, 2, …: each Δ_T grows, new GC calls → E stable by k = 6 (at most 6 distinct †-prefixes, one per object orbit), stop D1 → ⟨Σ~⟩: 34·36 = 1224 orbits (derived, not brute-forced) → Lemma 23(c): 34 |
| `delconst` | §5 margin | {del_a, const_a} | **leak** del_a, (a, ∅) | §7: del top, const low → TOP raises as in `del`, before Γ is built (inclusion) |
| `se` | §5 running example | s, e_bc on 𝔸^(2) ⊔ {⊤} | **closed, 4 orbits**: id, s, e_bc, e_bc s | §7 (all top; Γ' = ∅) → §6 trivial → §5: X† = {in order, reversed}, s† swap, e† id, K = 2. Round 0: Δ_X† = {e_bc} → §4: X/X = {⌜⊤⌝, ⌜⊥₁⌝}, Δ' (0,2) → §3: 2 orbits, N = 16; saturate: {id, e}. E_1 = 4 orbits. Round 1: Δ_X† = {id, e} → §4 (new input) → {id, e}. E_2 = E_1; stop K (k + 1 = 2 = K) |
| `binom` | §5, margin of Lemma 19 | 𝔸^(2) → (𝔸 choose 2) | **closed, 3 orbits** | §5: \|X†\| = 2, \|Y†\| = 1, f† constant, K = 4; every Δ_X† empty (no GC); E_2 = E_1 at k = 1: stop D1 |
| `nonstrong` | §6 margin (object); generators: its identities (not in the notes) | 𝔸∖{a,b} | **closed, 1 orbit** | §6: one object orbit {(a,b)}×X; Σ~ has 2 orbits (u = v, u ≠ v) → §5 (K = 1) → §4 on both (one GC call) → ⟨Σ~⟩ 2 orbits; stop K → Lemma 23(c): 1 |
| `qabc` *(heavy)* | §7 margin | q_abc on 𝔸^(2) | **closed, 100 orbits** (brute force on pools of 6, 7, 8; the notes give no count) | Σ (2,1) §7: q low, Σ_top = ∅, Γ = Σ → Γ' (1,1) → SOLVE(Γ') = §7 again: Γ'_top (a' = b; the tagged §4 example) → §6 → §5 → §4 (contains `sec4`'s computation); Γ'_low → Γ'' at dimension 0 → §3; then Claim 26 twice |
| `lift1` | not in the notes (tests Claim 11, Transfer case) | d_a: a ↦ ⊥ on 𝔸^(2) ⊔ 𝔸 ⊔ {⊥} | **leak** d_a, (a, ∅) | §4 at (2,1) (⊥₁) → Δ' on X/X = 𝔸 ⊔ {⌜⊥⌝, ⌜⊥₁⌝} (1,1) → nested §7 → §6 → §5 → §4 (⊥₂) → Lemma 14 Step 1 → leak (a, ∅) over Δ' → Claim 11: ⌜a⌝h = ⌜⊥⌝ ≠ ⌜⊥₁⌝: Transfer case |
| `lift2` | not in the notes (Claim 11, remaining case) | d_ab: a ↦ (a, b) | **trap** d(a',b) d(a,b), witness (a', {a, b}) | as `lift1`, but a d_ab = (a, b) is generic: ⌜a⌝h = ⌜⊥₁⌝ → remaining case: i = n = 1, A = ∅, A_+ = {a, b}, π = (a a'); φ_1 = d_ab and g = d_{a'b} d_ab both canonical → trap |

- `sec4` and `qabc` are marked heavy. Their cost is not yet known. Each GC call in `sec4`'s round 0 saturates ⟨Δ'⟩ to 5398 orbits, with about 100 placements per orbit, so about 5·10^5 compositions, each with an exact canonical form. There are 6 such calls in round 0, and the cache does not merge them (the six T are different orbits). Later rounds have larger inputs. Milestone E-2 measures this (§9), and decision D2 follows.
- The old examples (kill, swap, …, seed354) leave the library. They stay in the test suite as extra inputs: a verdict is a property of the category, not of the proof.

---------------------------------------------------------------------------------------------------

## 6. Testing plan (`calc/test/`)

All test scripts are node 24 ESM.
- They load the classic-script modules of `src/` with `createRequire`. Each module ends with `if (typeof module !== 'undefined') module.exports = X`, and finds its dependencies as `typeof X !== 'undefined' ? X : require('./x.js')`.
- The frozen old modules (`core.js`, `canon2.js`, `dsl.js`, `engine.js` of `calc/scratch/old-run/`) are copied unchanged into `calc/test/oracle/`, with their SHA-256 recorded.
- Outputs go to `test/out/`.

1. **`load.mjs`**: loads all modules. `runToEnd(dsl, {budgetMs, limits})` drives `Engine.run` as the worker does, collects the node and step records through `Serial`, and returns `{verdict, nodes, steps, ms, peakHeap}`.
2. **`unit-core.test.mjs`**
   - Partial tables:
     - `evalAt` throws on an absent row;
     - `evalOrUndef` returns `—`;
     - `mk` rejects a table missing a source row (E13);
     - `compose` throws on a value outside the next source.
   - Parity with the old Core, on 300 random Fns. The oracle is the frozen old Core. Compositions are compared as functions on every key over the joint support.
   - `refineKeys` against brute enumeration.
   - Canon2 exactness, against oracles that share no code with the new Canon2:
     - 𝔸∖{a_1..a_8} has 8! automorphisms (so it is not strong);
     - on 300 random structures with at most 7 interchangeable atoms, "same key" agrees with the frozen old Canon2 (exact there);
     - on 50 structures with 8–9 interchangeable atoms, "same key" agrees with a brute-force search over all permutations, written in the test.
3. **`unit-nominal.test.mjs`**: the margin examples, each comparison stated.
   - Definition 4: del_a generically fixes Orbit_∅(a); h_a generically fixes Orbit_{a}(a).
   - Definition 5:
     - del_a: trap ✓ and leak ✓ at (a, ∅);
     - (a b): trap and leak at (a, ∅) and at (b, ∅);
     - h_a: the search finds neither.
   - Generic points:
     - #_∅(𝔸 ⊔ 𝔸^(2)) = 𝔸^(2), and #_{b}(𝔸 ⊔ 𝔸^(2)) = (𝔸 ∖ {b})^(2);
     - the two lines {a, b} × (𝔸 ∖ {a, b, c}): deg = 2, and still two top-dimensional orbits over B = {d}.
   - Strong: 𝔸∖{a} is strong; 𝔸∖{a,b} is not.
   - Lemma 9(b) on random strong objects.
   - CAN? and SEMI?:
     - t_ab is canonical;
     - t_ab t_bc is not canonical at b;
     - del_a is semi-canonical but not canonical.
   - X† and f†: 𝔸^(2) has 2 elements, and (𝔸 choose 2) has 1. s† swaps, and e_bc† is the identity. K for `binom` is 4.
4. **`unit-concrete.test.mjs`**: `concrete.js` against hand-evaluated margin maps (del_a, h_a, t_ab, q_abc, s, e_bc). It is also run against `DSL.build`'s tables on 200 random draws: for each generator and each key over its support, the key is concretised and the two values are compared. These are two independent implementations of the DSL's semantics.
5. **`examples.test.mjs`**
   - Every library example runs to the end. Heavy ones run only with `--heavy`, with the budget set from the E-2 measurement.
   - Checks:
     - the verdict and label/count against §5;
     - the path markers: the sequence of node sections plus key step kinds, e.g. `del`: `§7 §6 §5 §4 §3 saturate lemma14:1:leak`;
     - the stop of each STRONG node (`K` or `D1`) against §5;
     - the intermediate values of §5: `del` N = 4; `swap` N = 8; `se` K = 2, N = 16; `binom` K = 4; `sec4` round 0, first GC call: M' = 5398, N' = 9, N = 205,115 (run by E-2's prototype test even without `--heavy`, if its measured time allows);
     - the re-check passes, and the concrete check passes for every trap or leak;
     - in the harness only, **every** node's Closed list is closed under that node's own generators, which helps locate bugs.
   - Run times and peak heap go to `test/out/times.json`.
6. **`pool.mjs`, finite-pool brute force on `concrete.js`** (shares only the parser with the engine).
   - Instantiate every generator on a pool of n atoms, then saturate concrete maps (identities on the concrete object instances, then compose).
   - Count Sym(n)-orbits as connected components under the transposition (0 1) and the n-cycle, as in `calc/scratch/saturate-spec/orbits.py`.
   - Run it on every light closed library example and on 60 small random draws that the engine closes, with pools n and n+1, where n = (largest generator support) + dim Q + 2.
   - The count must be the same on both pools and equal to the engine's count. Draws whose pool closure exceeds 200,000 maps are skipped and counted.
7. **`slow.mjs`, the slow algorithm, on the frozen old modules** (shares no code with the new engine).
   - Saturate Σ, Σ^≤2, Σ^≤3, …, appending one generator per level, with the old placements, stores and keys.
   - At every new endomorphism, search for a trap or a leak with the old witness search (`findPumpM`). Any hit is then confirmed by `concrete.js`.
   - Stop with one of:
     - `closed {count, store}` when a level adds nothing;
     - `tl {kind, word, witness}` at the first confirmed trap or leak;
     - `open` at the limits `maxLen` (12), `maxOrbits` (20,000), `maxSupp` (12), or time (20 s), or when the old `normalize` returns `exact: false`.
8. **`crosscheck.test.mjs`**: the engine against `slow.mjs`, on all examples and on 300 random draws (seeds 1–150 in each kind, monoid and category, with the defaults of §4.7). For each input it records what is compared with what:
   - engine closed and slow closed: each engine orbit's word is evaluated by the old Core and looked up in slow's store. The map must be a bijection, which compares the **sets of orbits**, not only the counts;
   - engine trap or leak: both checks ✓, and slow is tl or open;
   - slow tl while the engine says closed, or slow closed while the engine raised: a contradiction (Lemma 6), so the test fails;
   - either side open: no comparison, counted.
   The table goes to `test/out/crosscheck.md`. The finite-pool counts of `calc/scratch/saturate-spec/` serve as a further reference for the notes examples.
9. **`ui-smoke.test.mjs`**:
   - boot `ui.js` in a vm with the ~60-line DOM stub of `calc/scratch/old-run/run-ui.js` and an in-process Worker;
   - render hand-written fixtures, then real runs;
   - check: no exceptions; the expected node labels in the tracker HTML; ←/→ moves the selection; a `cut` step with `notInText` renders its amber line.
10. **`cdp.mjs` + `screens.test.mjs`**: headless Chrome, without npm packages.
    - **Driver.** `test/serve.mjs` is a 20-line `node:http` static server for `dist/`, because a file:// page may not start Blob workers.
      - Spawn `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome --headless=new --remote-debugging-port=0 --user-data-dir=<test/out/chrome> --no-first-run --no-default-browser-check`.
      - Read `DevTools listening on ws://…` from stderr, `fetch('http://127.0.0.1:PORT/json/list')` for the page target, and open the global `WebSocket`. Keep one promise per message id.
    - **Methods:** `Page.enable`, `Runtime.enable`, `Emulation.setDeviceMetricsOverride`, `Emulation.setEmulatedMedia` (prefers-color-scheme), `Page.addScriptToEvaluateOnNewDocument`, `Page.navigate`, `Runtime.evaluate` (awaitPromise), `Page.captureScreenshot` (captureBeyondViewport).
      - The new-document script sets `data-theme` and a `window.claude.hot` stub: `{data, snapshot(f){window.__snap = f}, ready(cb){cb(this.data)}}`.
    - **Matrix:** widths 400×900, 700×1000, 1280×900; themes none (light and dark media), light, dark. States:
      - start (the default example, run);
      - `tab` with the `lemma14` step selected;
      - `del` with the verdict;
      - `binom` with its `cut` step (D1 line) selected;
      - a DSL error;
      - the batch table after 5 draws.
    - **Checks:**
      - `document.scrollingElement.scrollWidth ≤ innerWidth + 1`;
      - no `Runtime.exceptionThrown` and no `console.error`;
      - the status reads "finished";
      - the tracker shows the expected labels;
      - the hot round trip: interact, call `__snap()`, reload with that data; the DSL, the fields and the selected step come back.
    - PNGs go to `test/out/screens/{state}-{width}-{theme}.png`, plus `report.json`. Someone looks at them before handing over.
11. **`build-lint.test.mjs`** checks `dist/step-by-step.html`:
    - one document;
    - `<title>` immediately followed by `<meta name="claude:search" …>`;
    - no `alert(` / `confirm(` / `prompt(` / `download` / `localStorage`;
    - external URLs only `fonts.googleapis.com` / `fonts.gstatic.com`;
    - the worker id list in `ui.js` equals the build's list;
    - the words "checked independently" do not occur;
    - the size is printed.

---------------------------------------------------------------------------------------------------

## 7. Source layout and build

```
calc/src/
  core.js       Core (kept + §2.2)                  canon2.js   Canon2 (exact)
  dsl.js        DSL (kept + §2.2)                   random.js   Random (group-aware)
  objects.js    Obj: registry, tagged objects, morphisms, stores, placements, words, GenSets
  nominal.js    Nom: μ, top, generic points, rebasing, CAN?/SEMI?, GF/TRAP?/LEAK?, X†, f†
  engine.js     Engine: SOLVE/BASE/ALL/TOP/STRONG/GC/LIFT/LEMMA14/CLAIM25, nodes, steps
  concrete.js   Conc: the DSL's semantics on concrete atoms (parser output only)
  verify.js     Verify (Core + Canon2 + DSL.build output; nothing from objects/nominal/engine)
  serial.js     Serial: NodeRecord/StepRecord JSON, detail, worker loop
  examples.js   Examples (Appendix A + §5 metadata)
  ui.js         the page logic (IIFE)
  page.html     head + body markup, with markers <!-- @style --> and <!-- @scripts -->
  style.css     the old CSS + tree, chips, verdict panel
calc/build.mjs  →  calc/dist/step-by-step.html
calc/test/      §6 (oracle/ holds the frozen old modules)
```

`build.mjs` (node 24, ESM):
- Script order: `core, canon2, dsl, random, objects, nominal, engine, concrete, verify, serial, examples, ui`. Each is inlined as `<script id="src-NAME">\n…\n</script>`, which runs it in the page too.
- The worker list is `core … serial`. `ui.js` declares the same list, and the build asserts that the two are equal.
- It replaces `<!-- @style -->` with `<style>…</style>`.
- It refuses any source containing `</script`, and it runs the lint checks of §6.11.
- It writes the file and prints its size.

The deliverable is the single file `dist/step-by-step.html`. Sources, tests and specs stay in `calc/`. Where the file goes (the user's branch, an artifact) is the user's decision.

The head of `page.html`:
```
<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Orbit-Finiteness, Step by Step</title>
<meta name="claude:search" content="An interactive calculator that decides whether a category generated by an orbit-finite set of finitely supported maps over the equality atoms is orbit-finite. Pick or type a definition, then step through the proof's recursion: induction on the Morley's, top and low generators, nominalisation, factorisation and quotients, shown as a tree of calls with a panel per step. It answers with the orbits of the category or a trap or leak, each with a word over the input, and re-checks the answer. Also called a nominal sets or orbit-finite monoid decision procedure.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="(the old Google Fonts URL)">
<!-- @style --></head>
```
The body keeps the old safe-area padding, as `viewport-fit=cover` requires.

---------------------------------------------------------------------------------------------------

## 8. Page rules checklist

- One HTML document: inline scripts and styles, plus the Google Fonts stylesheet.
- No alert, confirm or prompt; no downloads. Copy buttons only, with a refusal caught and a select-text fallback.
- Works at 400 px and about 700 px with no sideways scroll (tested). Reads well with `data-theme` dark, light or none (tested, with both media).
- `<title>`, then `<meta name="claude:search">`.
- The worker comes from a Blob URL of the page's own scripts.
- State survives a reload through `window.claude.hot` (§4.8).
- The old look and theme code are kept. Publishing (for instance as a new version of the old artifact) is for the user to decide; this work does not publish.

---------------------------------------------------------------------------------------------------

## 9. Work split and milestones

The contract between the two sides is §4: the NodeRecord, the StepRecord kinds with their `data` fields, and the worker protocol.

- **Engine side** (`core`, `canon2`, `dsl`, `random`, `objects`, `nominal`, `engine`, `concrete`, `verify`, `serial`, tests 1–8):
  - **E-1:** Core partial tables with the E13 assertions; exact Canon2 with its oracle tests; `objects.js`; `nominal.js`; `concrete.js`. `unit-*` green.
  - **E-2:** SOLVE/BASE/ALL/TOP/STRONG with the parameter q, plus a **GC prototype**: QUOT, `SOLVE(Δ')`, Claim 12's numbers, and the saturation within N. A failure of CAN? stops the prototype; LIFT and LEMMA14 come in E-3.
    - `const`, `h`, `gabc`, `binom`, `se`, `nonstrong` pass.
    - **Measurement:** run `sec4` up to the first GC call of round 0. Assert M' = 5398, N' = 9, N_Δ = 5, N = 205,115. Record the time and the peak heap of that call. Then run `sec4` and `qabc` to the end with a 30-minute budget and record how far they get.
    - The numbers go to the user with decision D2 before the UI's library metadata is written (U-3). If memory is the problem, freeing finished subtrees' stores (§10) is reconsidered here.
  - **E-3:** GC complete (LIFT, LEMMA14, SEMI? checks), and every light example passes. `serial.js` emits records exactly per §4.3, including `notInText`.
  - **E-4:** `verify.js`; `pool.mjs`; `slow.mjs` and the crosscheck on 300 draws; the heavy examples timed (or marked per D2).
- **UI side** (`ui`, `page.html`, `style.css`, `examples.js` metadata, tests 9–11):
  - **U-1:** shell, tree tracker, detail head, Reads/Reading/not-in-text lines, a generic `data` renderer. It runs on hand-written fixtures in `test/fixtures/` (a stream each for `del`, `se`, `tab` and `binom`, written from §4.3) before the engine exists.
  - **U-2:** a renderer for every step kind, the verdict panel with both checks, Copy.
  - **U-3:** library (after D2), random, batch, docs, hot state.
  - **U-4:** the screenshot matrix, fixed until all its checks pass.
- **Joint:** replace the fixtures by recorded engine streams; then the full screenshot pass and a look at every PNG.

---------------------------------------------------------------------------------------------------

## 10. Deferred (scope cuts)

- Claim 12's pieces for a chosen composite (exit sets Y_i, h_i, the three stages, the NSOP display). They are illustration only; the engine uses only N (R12).
- Claude's skeleton/ASM route for §4 from `algorithm-from-the-proof`. It is unchecked by the user and not in the text.
- Reading (A) of Lemma 21 (the superset R_k) as a switchable option.
- An in-page comparison with the slow algorithm, or in-page pool counts. They stay in the tests.
- Words as straight-line programs. Plain words are shown truncated, with Copy.
- A `gen*` DSL form for generators whose atoms may meet. The §4 example is written as 7 lines instead.
- Hash routing or bookmarking of examples.
- Freeing the stores of finished subtrees to save memory. Only if E-2's measurement needs it; their details then say "freed".
- Lemma 6's F_n beyond n = 3.
- A lighter replacement for `sec4` in the library. No verified candidate exists; `del`, `swap`, `tab`, `se`, `nonstrong`, `lift1` and `lift2` already run §4 lightly. Only if D2 removes `sec4`.

---------------------------------------------------------------------------------------------------

## 11. Decisions for the user

- **D1. Lemma 21's early stop** (R4). The rounds stop at the first k with ⟨Σ⟩_≤k+1 = ⟨Σ⟩_≤k. The text runs to K and never compares rounds.
  - It is sound, because every later round repeats round k. It is needed when K is large: `binom` stops at k = 1 with K = 4, and `sec4` stops by k = 6 with K = 36.
  - Recommended: keep it, labelled "not in the text" where it fires. Possibly add a remark to Lemma 21's proof: "the rounds may stop at the first k with ⟨Σ⟩_≤k+1 = ⟨Σ⟩_≤k; later rounds repeat it".
  - Alternative: run every round to K, with repeated rounds shown as cached repeats, and end the run as open when K exceeds 10^4.
- **D2. The heavy examples `sec4` and `qabc`**, after E-2's measurement.
  - Recommended: keep both in the library, marked heavy with the measured time, and not run on opening.
  - Alternative: move them to the `--heavy` tests only.
- **D3. Reading of Theorem 15** (R5). Lemma 13's parts run first (Δ', IH, Claim 11, Claim 12's N), then ⟨Δ⟩ is saturated within N, and Lemma 14's proof is applied to the first non-canonical morphism and to Claim 11's φ_1 and g. The text applies Lemma 14 to all of ⟨Δ⟩ before §4.1.
  - Recommended: confirm R5.
  - The skeleton/ASM route is deferred (not in the text).
- **D4. Trap or leak label** (R9).
  - Recommended: show the label of the step that produced it, plus Definition 5's check of both clauses. For del_a, Lemma 14 says leak, and both hold.
- **D5. `tab`'s trap.** The page finds ψ = t(a,d) t(d,c) t(c,b) t(b,a) with witness (b, {a}), not the margin's t_ab t_bc t_ca.
  - Recommended: keep the page's own trap, with a one-line library note.

---------------------------------------------------------------------------------------------------

## 12. Text issues flagged to the user (not changed)

- Theorem 15 has no proof block. It is introduced by "Altogether, under the inductive hypothesis, we have proved:" (MT26.tex line 1722). Lemmas 13 and 14 are now cited nowhere by number.
- The sentence after Theorem 15 says "In the next subsection" (line 1731), but §5 is a section. §5 proves the claim only for Δ_X† (Claim 20 with Lemma 19).
- Line 1947 (proof of Claim 18): the fresh atoms are "disjoint from A by the definition of X†". The disjointness comes from the choice x, x_1 ∈ #_A X, i.e. from the definition of f†. This is an optional wording point.

---------------------------------------------------------------------------------------------------

## Appendix A. Example definitions (DSL)

These texts build with the old parser unchanged (`calc/scratch/design/examples-dsl.js` builds them all).

```
# del: del_a on 𝔸 ⊔ {⊥} (§1 running example)
orbit p 1        # 𝔸
orbit ⊥ 0
gen [a] del
  p(a) -> ⊥
  p(x) -> p(x)
  ⊥ -> ⊥

# const: const_a on 𝔸 ⊔ {⊥} (§1)
orbit p 1
orbit ⊥ 0
gen [a] const
  p(x) -> p(a)
  ⊥ -> ⊥

# h: h_a on 𝔸 ⊔ {⊥} (margin of Definition 4)
orbit p 1
orbit ⊥ 0
gen [a] h
  p(a) -> p(a)
  p(x) -> ⊥
  ⊥ -> ⊥

# swap: the transpositions (a b) of 𝔸 (margin of Definition 5)
orbit p 1
gen [a b] t
  p(a) -> p(b)
  p(b) -> p(a)
  p(x) -> p(x)

# gabc: g_abc : {a, b} -> {b, c} (§3, base case)
orbit p 1
object P [a b]
  p(a)
  p(b)
gen [a b c] g : P(a, b) -> P(b, c)
  p(a) -> p(b)
  p(b) -> p(c)

# tab: t_ab : 𝔸 ∖ {a} -> 𝔸 ∖ {b}, b ↦ a (§4.2)
orbit p 1
object A [a]
  p(x) | x != a
gen [a b] t : A(a) -> A(b)
  p(b) -> p(a)
  p(x) -> p(x)

# sec4: the §4 running example: restrictions L_abc -> L_a'b'c' of q_a'b'c', a' = b
orbit D 2
object L [a b c]
  D(b, x) | x != b
  D(a, c)
# b' = d, c' = e; one line per way d, e may meet a, c
gen [a b c d e] q : L(a, b, c) -> L(b, d, e)
  D(b, d) -> D(b, e)
  D(b, x) -> D(d, x)
  D(a, c) -> D(d, b)
gen [a b c e] q : L(a, b, c) -> L(b, a, e)
  D(b, a) -> D(b, e)
  D(b, x) -> D(a, x)
  D(a, c) -> D(a, b)
gen [a b c e] q : L(a, b, c) -> L(b, c, e)
  D(b, c) -> D(b, e)
  D(b, x) -> D(c, x)
  D(a, c) -> D(c, b)
gen [a b c d] q : L(a, b, c) -> L(b, d, a)
  D(b, d) -> D(b, a)
  D(b, x) -> D(d, x)
  D(a, c) -> D(d, b)
gen [a b c d] q : L(a, b, c) -> L(b, d, c)
  D(b, d) -> D(b, c)
  D(b, x) -> D(d, x)
  D(a, c) -> D(d, b)
gen [a b c] q : L(a, b, c) -> L(b, a, c)
  D(b, a) -> D(b, c)
  D(b, x) -> D(a, x)
  D(a, c) -> D(a, b)
gen [a b c] q : L(a, b, c) -> L(b, c, a)
  D(b, c) -> D(b, a)
  D(b, x) -> D(c, x)
  D(a, c) -> D(c, b)

# delconst: {del_a, const_a} (§5, top and low)
orbit p 1
orbit ⊥ 0
gen [a] del
  p(a) -> ⊥
  p(x) -> p(x)
  ⊥ -> ⊥
gen [a] const
  p(x) -> p(a)
  ⊥ -> ⊥

# se: s and e_bc on 𝔸^(2) ⊔ {⊤} (§5 running example)
orbit D 2
orbit ⊤ 0
gen [] s
  D(x, y) -> D(y, x)
  ⊤ -> ⊤
gen [b c] e
  ⊤ -> D(b, c)
  D(x, y) -> D(x, y)

# binom: f : 𝔸^(2) -> (𝔸 choose 2), (b, c) ↦ {b, c} (§5, margin of Lemma 19)
orbit D 2
orbit S 2 sym
object X
  D(x, y)
object Y
  S{x, y}
gen [] f : X -> Y
  D(x, y) -> S{x, y}

# nonstrong: 𝔸 ∖ {a, b} is not strong (§6); its identities as generators
orbit p 1
object N [a b]
  p(x) | x != a, x != b
gen [a b] id : N(a, b) -> N(a, b)
  p(x) -> p(x)

# qabc: q_abc on 𝔸^(2) (§7 example)
max-time 120
orbit D 2
gen [a b c] q
  D(a, b) -> D(a, c)
  D(a, x) -> D(b, x)
  D(x, y) -> D(b, a)

# lift1: d_a on 𝔸^(2) ⊔ 𝔸 ⊔ {⊥}: a ↦ ⊥ (not in the notes; Claim 11, Transfer case)
orbit D 2
orbit p 1
orbit ⊥ 0
gen [a] d
  p(a) -> ⊥
  p(x) -> p(x)
  D(x, y) -> D(x, y)
  ⊥ -> ⊥

# lift2: d_ab on 𝔸^(2) ⊔ 𝔸 ⊔ {⊥}: a ↦ (a, b) (not in the notes; Claim 11, remaining case)
orbit D 2
orbit p 1
orbit ⊥ 0
gen [a b] d
  p(a) -> D(a, b)
  p(x) -> p(x)
  D(x, y) -> D(x, y)
  ⊥ -> ⊥
```

---------------------------------------------------------------------------------------------------

## Appendix B. One-line statements (the Reads box; key → shown text)

| key | shown |
| --- | --- |
| L1 | Lemma 1. ⟨Σ⟩ has orbit-finitely many morphisms iff the sizes \|supp(f)\| of its morphisms are bounded. |
| D2 | Definition 2. dim(X) = max \|supp_X(x)\|; #_B X: the points with dim(X) atoms outside supp(X) ∪ B. |
| GenOrb | Lemma (Generic points of a single orbit). #_B Orbit_A(x) is one (A ∪ B)-orbit, the one of top dimension. |
| GenSet | Lemma (Generic points of a set). #_B X is the union of #_B of the deg(X) top-dimensional supp(X)-orbits. |
| D3 | Definition 3. The Morley's μ(X) = (dim X, deg X), ordered lexicographically. |
| LemD3 | Lemma after Definition 3. (c) A map supported by A sends each A-orbit onto an A-orbit, so μ(Xf) ≤ μ(X). |
| D4 | Definition 4. f generically fixes Orbit_A(x) if f is the identity on #_{supp f} Orbit_A(x). |
| FixL | Fixing Lemma. (a) Generic fixing holds at one point of #_B Orbit_A(x), B ⊇ supp f, iff at all; (b) composites; (c) sub-orbits of the same dimension; (d) gh to hg. |
| D5 | Definition 5. With A ⊇ supp X: a trap: f generically fixes Orbit_A(x) and Orbit_A(xf), and xf ≠ x. A leak: f generically fixes Orbit_A(x) and loses an atom of supp_A(x). |
| L6 | Lemma 6. If ⟨Σ⟩ contains a trap or a leak, then it is orbit-infinite. |
| TrL | Transfer Lemma. A trap (leak) of f′ witnessed by (⌜x⌝, A) gives one of f witnessed by (x, A), along a compatible injection ⌜−⌝. |
| T7 | Theorem 7. If ⟨Σ⟩ is trapless and leakless, then it is orbit-finite (induction on μ(Σ)). |
| base | §3, base case. If μ(Σ) < (1, 1), every morphism X → Y is supported by supp(X) ∪ supp(Y). |
| D8 | Definition 8. For strong X, Y in one orbit and x ∈ #_{supp Y} X: rebasing x^{X→Y} = x^π, for π fixing supp_X(x) with X^π = Y. |
| L9 | Lemma 9 (Rebasing). Rebasing keeps genericity, composes, and is supported by supp(X) ∪ supp(Y). |
| can | §4. f acts canonically if xf = x^{X→Y} for all x ∈ #_{supp Y} X. |
| sec41 | §4.1. X/Z collapses the supp(Z)-generic points of X to ⊥, tagged with (X, Z); Δ′ = {f/Z}. |
| C10 | Claim 10. Δ′ is equivariant and orbit-finite with μ(Δ′) < (r, d). |
| C11 | Claim 11. As ⟨Δ⟩ is trapless and leakless, so is ⟨Δ′⟩. |
| C12 | Claim 12. If ⟨Δ′⟩ is orbit-finite, then so is ⟨Δ⟩. |
| L13 | Lemma 13. Under the assumptions of §4.1, ⟨Δ⟩ is orbit-finite. |
| semi | §4.2. f acts semi-canonically if xf = x^{X→Y} for all x ∈ #_{supp f ∪ supp Y} X. |
| L14 | Lemma 14. If ⟨Δ⟩ is trapless and leakless, with strong objects in one orbit, and every morphism acts semi-canonically, then every morphism acts canonically. |
| T15 | Theorem 15. Under the inductive hypothesis: if Δ is generically canonical, with μ(Δ) = (r, d) and ⟨Δ⟩ trapless and leakless, then ⟨Δ⟩ is orbit-finite. |
| top | §5. f ∈ ⟨Σ⟩ is top if μ(Xf) = μ(Σ), low otherwise. |
| C16 | Claim 16. For A ⊇ supp(f) ∪ supp(Y): f is top iff (#_A X)f = #_A Y; then supp_Y(xf) = supp_X(x). |
| C17 | Claim 17. All morphisms of ⟨Σ⟩ are top. |
| dag | §5. X†: the top orbits of X with an order of the fresh atoms; f† maps them along f. |
| C18 | Claim 18. f† is a well-defined surjection X† → Y†. |
| L19 | Lemma 19. (−)† is a functor to surjections between finite sets, invariant under Aut(𝔸). |
| C20 | Claim 20. If f† = id_{Z†}, then X, Y ∈ Orbit_∅(Z) and f acts semi-canonically. |
| L21 | Lemma 21 (Factorisation). If ⟨Δ⟩ is orbit-finite for every generically canonical Δ ⊆ ⟨Σ⟩, then ⟨Σ⟩ is orbit-finite. |
| T22 | Theorem 22. Top Σ, strong objects, ⟨Σ⟩ trapless and leakless: ⟨Σ⟩ is orbit-finite. |
| L23a | Lemma 23(a). Σ~ is top, with μ(Σ~) = μ(Σ), and all its objects are strong. |
| L23b | Lemma 23(b). If ⟨Σ⟩ is trapless and leakless, so is ⟨Σ~⟩. |
| L23c | Lemma 23(c). If ⟨Σ~⟩ is orbit-finite, so is ⟨Σ⟩. |
| T24 | Theorem 24. Top Σ, ⟨Σ⟩ trapless and leakless: ⟨Σ⟩ is orbit-finite. |
| sec7 | §7. Σ = Σ_top ⊔ Σ_low; Γ = Σ_low ∪ ⟨Σ_top⟩Σ_low; Γ′ = restrictions to images, tagged by (X, f, Y). |
| C25 | Claim 25. As ⟨Γ⟩ is trapless and leakless, so is ⟨Γ′⟩. |
| C26 | Claim 26. If ⟨Γ′⟩ is orbit-finite, then so is ⟨Γ⟩. |
| T27 | Theorem 27. If ⟨Σ⟩ is trapless and leakless with μ(Σ) = (r, d), then ⟨Σ⟩ is orbit-finite. |

---------------------------------------------------------------------------------------------------

## Critique responses

Each required change was checked against `MT26.tex` before it was accepted.

**Required changes: all accepted.**
1. **⊥ index.** Accepted. §4.1 (line 1040) needs ⊥ absent from every object of ⟨Δ⟩, and points are stored without tags, so nested quotients need distinct bottoms. The index is threaded as q through every procedure (§1.3–§1.8). D bottoms suffice because each GC → SOLVE(Δ') lowers dim (Claim 10) and no call raises it (§1.13, E11).
2. **Restart rule.** Accepted, with the critique's index: the extensions rejected in round k have |S'| = k + 2, and round k + 1 starts from them (§1.7, `pending`). The loop is also restated: round 0 starts from `pending = {(id, ∅)}`, and subsumed states are not extended.
3. **Partial tables.** Accepted. `evalAt` throws, `evalOrUndef` returns `—`, and `mk` asserts totality (E13). §2.2 also notes that composites need no assertion, because `compose` throws.
4. **Trust base.** Accepted. §3 states each check's trust base, and the page text says "re-checked". The added check that shares no code with the engine is `concrete.js` (only the parser): in the page it checks traps and leaks, and in the tests it drives the finite-pool counts. `slow.mjs` now runs on the frozen old modules. Canon2 is tested against oracles that share no code with it.
5. **Early stop.** Accepted. Lemma 21's proof runs the induction to K and never compares rounds (lines 2055–2151). The stop is now decision D1, labelled "not in the text" with its reason and comparison (§1.7, §4.3). One further change: the text's own end, k + 1 = K, is tested first, so `se` ends by the text's K.
6. **Feasibility.** Accepted. I re-ran `sec4_mprime.py` on a 9-atom pool and got M' = 5398. E-2 now contains the GC prototype and the measurement, the expected values are tests, and the library promises no time until D2 is decided.

**Optional suggestions.**
1. R5 wording: adopted (§0, §1.8, §1.12).
2. Reason for reading (B): adopted. This design chooses (B) because these are the text's own sets, and the cut check uses them. `proof-3-5-7.md` is not edited; it is not this task's file.
3. SEMI? on new morphisms: adopted in a narrower form. SEMI? runs where Lemma 14's proof uses semi-canonicity: the endomorphism Step 1 is applied to, g_B, and the generators (E3). On a morphism that passed CAN? it can never fail, since a canonical morphism is semi-canonical. So testing every new morphism adds cost and no check.
4. Nominalisation limit: adopted (`nom`, §1.2, §1.6), and random defaults have supports ≤ 2.
5. `tab` note about the append order: declined. The page never appends in GC, and a note about a run the page does not make is explanation the user did not ask for.
6. Text issues: adopted (§12).
7. T15 line: adopted (Appendix B).
8. Placements without the old wrapper: adopted (§2.1, §2.3).
9. "Derived" for the 1224 count: adopted (§5, and in the page's example note).

**Added beyond the critique** (each a check, not a shortcut):
- E12, the cut of Lemma 21 on every new element, using the GC closures;
- E11, the collapse point index;
- E13, totality.
