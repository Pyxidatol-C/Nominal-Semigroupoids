# Critique of design.md

Checked against `calc/build/MT26.tex` (read in full), the four spec notes, the old code in `calc/scratch/old-run/`, and new brute-force runs.
Scratch work: `calc/scratch/critic/sec4_mprime.py`.

## Verdict

The structure is sound and largely loyal. These parts match the text, with the right compiled numbers:

- the pipeline SOLVE → ALL (Theorem 27) → TOP (Theorem 24) → STRONG (Lemma 21, Theorem 22) → GC (Theorem 15) → SOLVE(Δ′);
- the Claim 11 lift (least exit index, A_+, π, canonicity tested at φ_1 and g);
- the two steps of Lemma 14 (Step 1 witness (x_0, supp X); Step 2 β-cycles, π^e = id, g_B);
- Claim 12's N;
- the assembly in Claims 25 and 26.

I re-derived these expected answers by hand or by brute force, and every one matches:

| example | checked result |
| --- | --- |
| `del` | N = 4 |
| `swap` | N = 8 |
| `tab` | prepend order: t_cb t_ba fails at b; π = (a c), e = 2, g_B = t_ad t_dc; trap (b, {a}) |
| `se` | K = 2, N = 16, E_2 = E_1 |
| `binom` | K = 4 |
| `nonstrong` | 1 orbit |
| `h` | 3 orbits |
| `lift1` | Transfer case |
| `lift2` | trap d_{a′b} d_ab, witness (a′, {a, b}) |

All 14 DSL texts build with the old parser.

The design needs six fixes before building:

- two spec bugs that can produce a false Closed or a false leak;
- a ⊥_d index that is undefined;
- a verifier that shares its trust base with the engine;
- a departure from the text (R4's early stop) that the user has not approved;
- no feasibility evidence for the heavy examples. A brute-force count says they will not run in seconds and may not run in minutes.

## Required changes

### 1. The ⊥_d index is undefined

STRONG calls `GC(ctx, node, Δ_T, depth + 1, k)` (design.md line 196), but STRONG has no `depth` parameter. SOLVE, ALL and TOP have none either (lines 106–172).

The only `depth` in the design is the node record's tree depth (line 552). If the implementer uses it:

- the first GC sits at tree depth 4 or more (SOLVE, ALL, TOP, STRONG, GC);
- `makeSpace` provides only `nbots = max(1, dim Q)` bottoms (line 395);
- so ⊥_5 is out of range on any one-dimensional input.

**Fix:** d = 1 + the number of GC ancestors.

- Thread it as `ctx.gcDepth` or as a parameter through SOLVE, ALL, TOP and STRONG.
- Assert d ≤ nbots, citing Claim 10: each GC's SOLVE(Δ′) has dim < r.
- This is what makes "⊥_d does not occur in any object of ⟨Δ⟩" (§4.1, line 1038) true in nested calls.

### 2. Off-by-one in STRONG's restart rule, which can give a false Closed

Line 210 says: "start round k+1 from the extensions rejected in round k because they had |S′| = k+1".

In the pseudo-code, round k computes E_{k+1}, and a state is kept iff |S′| ≤ k+1 (line 205). So the rejected extensions have |S′| = k+2.

Read literally, the restart set is empty. Then:

1. E_{k+2} = E_{k+1};
2. the test `E_{k+1} = E_k` at the next round stops the rounds;
3. STRONG returns a list that is not closed under Σ.

Verify would catch this only after the fact.

**Fix:** write "|S′| = k+2" and index the bullet by the pseudo-code's k.

### 3. Partial tables: `evalAt` must not silently return `—` for a point of the source

Design §2.2 (line 399): "`evalAt(space, f, o, t)`: an absent row is `—`". The old Core throws "missing key" here.

A morphism is total on its source, so `—` is only correct for points outside W_src. If a key bug drops a row of a source point:

1. CANFAIL reads x m = `—` ≠ REBASE(x);
2. Lemma 14 Step 1 then finds x_0 f ∉ #_∅ X and reports a **leak**;
3. `verify.js` evaluates the word with the same Core `evalAt`, so it confirms the false leak.

**Fix:**

- `mk` asserts that every key of W_src over U has a row whose value lies in W_tgt.
- `evalAt` throws on an absent row for a key of W_src.
- Points outside the source go through a separate call that returns `—`.

### 4. The verifier and the slow algorithm are not independent of the engine's riskiest code

`verify.js` uses "Core, Canon2 and the DSL" (line 484, line 496). `slow.mjs` "imports Core, Canon2 and the DSL only, and has its own … orbit keys" (line 760); that sentence contradicts itself, since Canon2 is the orbit-key code. The meta description promises answers "each checked independently" (line 837).

The two most-changed components are:

- Core with partial tables;
- Canon2 rewritten to be exact by individualisation and refinement.

Both are shared by the engine, `verify.js` and `slow.mjs`, so a bug there is common to all three. Item 3 is one concrete case. A Canon2 collision that merges two non-isomorphic morphisms would make `Verify.closed` and the crosscheck agree with a wrong engine.

The unit tests compare Core against the old Core (parity), but nothing compares Canon2 against an oracle that shares no code with it.

**Fix:**

- **State the trust base.** Write "independent of the engine's recursion; shares Core and Canon2" instead of "does not use the engine's code" (line 38) or "independent" (lines 760, 815). Make the page text match.
- **Add at least one check that shares no code:**
  - evaluate the trap or leak certificate concretely on a finite pool of atoms (Definition 5 by direct evaluation of the word's input generators on concrete points, as the Python scripts in `calc/scratch/saturate-spec/` do);
  - compare closed counts against finite-pool brute force for every light library example and for a sample of small random draws, stable over two pool sizes;
  - or run `slow.mjs` on the frozen old Core and Canon2 in `calc/scratch/old-run/`, counting a draw as open when the old `normalize` returns `exact: false`.

### 5. R4's early stop is a departure from the text, so the user must approve it and the page must say so

Lemma 21's proof runs the induction up to K (lines 2055–2059 and 2149–2151: "By induction, every ⟨Σ⟩_≤k is orbit-finite; in particular, so is ⟨Σ⟩ = ⟨Σ⟩_≤K"). It never compares ⟨Σ⟩_≤k+1 with ⟨Σ⟩_≤k.

The stop at E_{k+1} = E_k is sound:

- ⟨Σ⟩_≤k · Σ ⊆ ⟨Σ⟩_≤k+1;
- so equality gives E_k · Σ ⊆ E_k, hence E_k = ⟨Σ⟩;
- every later round would repeat round k with the same Δ_X† sets.

It is also needed: K is a sum of surjection counts, and surj(12,12) = 12! ≈ 4.8·10^8.

But it is a step the proof does not have. The user's rule is no shortcut unless it also improves the proof.

**Fix:**

- List the stop under "decisions for the user" as a proposed remark for Lemma 21's proof ("the rounds may stop at the first k with ⟨Σ⟩_≤k+1 = ⟨Σ⟩_≤k; later rounds repeat it").
- At the `cut` step that fires it, the page says:
  - "not in the text";
  - the reason;
  - what is compared with what: E_{k+1} against E_k, as sets of orbit keys.

Line 33 ("the text's own sets ⟨Σ⟩_≤k") is accurate about the sets. It must not suggest that the stopping rule is the text's too.

### 6. The heavy examples have no feasibility evidence, and the evidence I found is bad

The `sec4` row says only "each round: 6 GC calls, each with Δ′ at (0,7)" (line 711). The time is left as "about m minutes" (line 720).

I counted the first IH call by brute force (`calc/scratch/critic/sec4_mprime.py`). In round 0, Δ_T is sec4's Δ, carried along by the nominalisation: for each f and each u exactly one target ordering gives f† = id. I fixed Z = L_012, enumerated the 34 orbits of (X_0, Z), and took Δ′ = {q/Z} on pools of 9, 10 and 11 atoms.

- **M′ = |⟨Δ′⟩/Aut| = 5398 orbits**, stable on all three pools; N′ = 9.
- N_Δ = 5, so N = 2·5 + 5397·(2·9 + 4·5) + 9 + 2·5 = **205,115**. E2 can never fire.
- SOLVE(Δ′) is a base-case saturation to 5398 orbits. Each state is extended by every placement of q/Z with source its target: b′ and c′ range over supp(h) ∪ fresh, with |supp h| up to 9, so up to about 100 placements per state.
  - That is about 5·10^5 compositions, each with an exact canonical form, per GC call.
  - Round 0 has 6 such calls, one per T. The cache does not merge them: the six T are different orbits.
- **Round 1 is larger.**
  - Δ_T(1) ⊇ Δ_T(0) adds the 2-letter round trips. Δ′ therefore grows, so M′_1 ≥ 5398.
  - In general (fg)/Z ≠ (f/Z)(g/Z): a point that f sends to the supp(Z)-generic part can leave it under g, onto g's new atoms.
  - Round 1's inputs differ from round 0's, so the cache does not help.
- `qabc` contains this computation as its Γ′_top. The test budget (30 min, line 753) may not suffice.

**Fix:**

- At milestone E-2, before any UI work, prototype GC on one T of sec4's round 0.
- Record M′ = 5398 and N = 205,115 as expected intermediate values (a test, and the sec4 path column).
- Time the prototype, then decide one of:
  - keep sec4 and qabc in the library with a measured time;
  - or move them to `--heavy` tests and put a lighter §4 example in the library.

Until it is measured, the library must not promise a time.

## Optional suggestions

1. **Wording of R5.** Line 221 says the page reads Theorem 15 "as Lemma 14 followed by Lemma 13". The pseudo-code (and line 31) runs Lemma 13's parts first (Δ′, IH, N) and applies Lemma 14's proof at the first failure. Say the latter in both places.
2. **Correct proof-3-5-7.md.** It says reading (B) of Lemma 21 "gives no early stop". The argument in item 5 works for (B) as well. The reason recorded for choosing (A) should not rest on this.
3. **Theorem 15's condition 2 covers every morphism of ⟨Δ⟩** (line 1728). E3 tests SEMI? only on generators. Claim 20 (line 2023) gives it for every h with h† = id, so SEMI? could also run on each new morphism of GC's saturation. This is cheap and checks the hypothesis as stated.
4. **Nominalisation blow-up.** TOP gives s! orderings per object orbit and (s!)² variants per generator. If a nested call hits TOP with supports of 6 atoms (e.g. a quot object with supp X ∪ supp Z of 6), that is 720 object orbits and up to 518,400 generator orbits. The library examples avoid this: their Δ′ are at dim 0, so they go to the base case. Random draws may not avoid it. Add a limit that ends the run as open, and keep the random defaults' supports small.
5. **`tab` library note.** Besides the margin's t_ab t_bc t_ca, the note could mention proof-1-4's append-order run (t_ab t_bc fails, trap (b, {c})). That shows the answer depends on the deterministic order of §1.11.
6. **Text issues to flag to the user (not to change):**
   - Theorem 15 has no proof block; it is introduced by "Altogether, under the inductive hypothesis, we have proved:" (line 1722).
   - The sentence after it says "In the next subsection" (line 1731), but §5 is a section.
7. **Appendix B's T15 line** omits "μ(Δ) = (r, d), under the inductive hypothesis".
8. **Old placements.** The old `placements(g, at, host)` reads `g.m` (engine.js lines 174ff; line 412 wraps `{m: d2.m}`). The design's new rule that "g may be any morphism with atoms 1..k" (line 463) means every port of a call site must drop the wrapper consistently.
9. **The `sec4` count.** The 1224 orbits of ⟨Σ~⟩ is derived (34·36), not brute-forced. Keep the word "derived" in the page as well.
