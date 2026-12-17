# An algorithm read off the proof

**LaTeX version (2026-12-16):** `algorithm-from-the-proof.tex`, built into `aux/algorithm-from-the-proof.pdf`. It has the same content, with the two versions of the algorithm merged, and adds a section on the user's two questions about case 4 (overapproximation; canonicity without saturating ⟨Δ⟩). Its case 1 follows the new tags of MT26 §7 (2026-12-16): objects ⌜Xf⌝^{(X,f,Y)} instead of Xf × {Y}, so words over Γ' spell out their paths in Γ; this .md still has the old tags.

**Question (the user, 2026-12-15).** The slow algorithm computes Σ, Σ², Σ³, … until either
(a) Σ^{n+1} ⊆ Σ ∪ ⋯ ∪ Σ^n, or (b) Σ^{n+1} contains a trap or a leak.
Can the reductions of the proof pass the certificates (a) and (b) upward, and so give a faster algorithm?
The user did not see how to use the Factorisation step (Lemma 21) in an algorithm.

**Status.** Claude's analysis, not checked by the user. Hand runs on five examples of the notes are at the end.
Case 4 was rewritten on 2026-12-16 after the user's suggestion (build ⟨Σ⟩ from ⟨Σ'⟩). The new case 4 was checked by two adversarial verifiers, an independent derivation, and a simulation on a finite pool of atoms (algorithm-scripts/case4_*.py; cases 0 and 4 only).
Numbering is that of the compiled v5 PDF (Lemma 14 = semi-canonical ⇒ canonical, Lemma 21 = Factorisation, Lemma 23 = Nominalising, Claims 25, 26 = restriction).

**Answer.** Yes. Every reduction passes both certificates upward, Factorisation included. Read as a recursion, the induction of §3 is an algorithm in which:
- exceptions (traps or leaks) are raised in one place only, SEED in case 4. The only test it runs is "does φ act canonically?", never "is this endomorphism a trap or a leak?";
- plain saturation happens only in case 0 (μ < (1,1)), where it is bounded before it starts. Every other case assembles ⟨Σ⟩ from recursive results by a formula of the proof: case 3 in at most K rounds, case 4 with one finite check. The slow algorithm's saturation has no such bound: on an orbit-infinite ⟨Σ⟩ it stops only when a trap shows up.

(The first version of this note said "never searches for a trap" and "never enumerates an orbit-infinite set". The user found that confusing; the two points above are what was meant.)

Whether it is *faster* is not established (see "Cost").

## Reformulation as one procedure SATURATE (the user's request, 2026-12-15)

SATURATE(Σ) returns the orbits of ⟨Σ⟩, each representative with a word (SLP) over Σ that evaluates to it, or raises TRAP(f, x, A) with f ∈ ⟨Σ⟩ a trap or leak witnessed by (x, A), again with a word. The cases are tested in order. This is the same algorithm as in the next section: case 2 is Solve_top, case 3 is Solve_strong, and case 4 is Solve_gc.

```
SATURATE(Σ):

case 0: μ(Σ) < (1,1)                                       [§3]
    plain saturation: add Σ^{n+1} until nothing new appears.
    Never raises (no traps or leaks exist). Stops, since every f : X → Y is supported by supp X ∪ supp Y.

case 1: some generator is low                              [§7]
    M_top := SATURATE(Σ_top)                               a TRAP propagates: it lies in ⟨Σ⟩
    Γ := Σ_low ∪ M_top·Σ_low
    M' := SATURATE(Γ')                                     μ(Γ') < μ(Σ)
        on TRAP(g × {X_1 ↦ X_1}, (y, X_1), A): raise TRAP(g_2⋯g_n, y, A)          Claim 25
    M_Γ := Id ∪ Γ ∪ { f · untag(h) : f : X → Y in Γ, h ∈ M' with domain Xf × {Y} }
    return M_top ∪ M_Γ ∪ M_Γ·M_top                         Claim 26

case 2: all generators top, some object not strong         [§6]
    M := SATURATE(Σ~)                                      on TRAP: re-raise with the tags forgotten (Lemma 23(b))
    return M with the tags forgotten                       Lemma 23(c)

case 3: all top, all objects strong, some f† ≠ id          [§5]
    R := Id
    repeat                                                 at most K rounds
        for each orbit of objects X:
            M_X := SATURATE({ h ∈ R·Σ : h† = id_{X†} })    lands in case 4; a TRAP propagates
        R_new := Id ∪ Σ·(Id ∪ ⋃_X M_X)·R
        if R_new = R: return R
        R := R_new

case 4: all top, all objects strong, every f† = id         [§4]
        (by Claim 20 every generator stays in one orbit of objects, and all of ⟨Σ⟩ acts semi-canonically;
         ⟨Σ⟩ is the disjoint union over the orbits of objects, so treat one orbit at a time, as §4.1 does)
    M' := SATURATE(Σ')                                     the quotient of §4.1; μ(Σ') < μ(Σ) by Claim 10
        on TRAP(h, ⌜x⌝, A): raise TRAP(LIFT(h, x, A))       Claim 11
    fix a target Z
    S := the skeletons into Z                              the data of Claim 12's proof; at most M'−1 marks
    C := { ASM(s) : s ∈ S }, ASM(s) with the word w(s)      Claim 12's piecewise description, as a formula
    for each orbit of pairs (g, s), g ∈ Σ, cod g = dom ASM(s):
        if g·ASM(s) ∉ C:                                   ⟺ g·ASM(s) does not act canonically (L4)
            raise TRAP(SEED(the first one not acting canonically among
                  eval(σ_t), …, eval(σ_1), eval(w(s)), eval(g·w(s))))      Claim 12's proof; Lemma 14
    return C and its translates                            = ⟨Σ⟩
    (skeletons, ASM, w(s), σ_j: see "Case 4 in detail")

SEED(φ):     φ in case 4, not acting canonically             (Lemma 14)
    φ : X → X:  take x ∈ #_∅ X with xφ ≠ x;  return (φ, x, supp X)
    φ : X → Y:  return SEED(g_B φ)         g_B : Y → X a generic copy of φ^π ⋯ φ^{π^(e−1)}, where X^π = Y;
                                           g_B φ moves x^{X→Y}, so it does not act canonically either

LIFT(h, x, A):     h = (f_1/Z)⋯(f_n/Z), witnessed by (⌜x⌝, A)    (Claim 11)
    if ⌜x⌝h ≠ ⌜⊥⌝: return (f_1⋯f_n, x, A)
    else, with i, π, A_+ as in the proof:
        g := (f_{i+1}⋯f_n) f^π (f_1⋯f_i);   φ_1 := (f_{i+1}⋯f_n)^π (f_1⋯f_i)
        if φ_1 or g does not act canonically: return SEED(that one)
        return (g, x^π f_1⋯f_i, A_+)
```

- **Termination.** Each recursive call either lowers μ (Γ' in case 1, Σ' in case 4), or stays at the same μ and moves to a later case (1 → 2, 3 or 4; 2 → 3 or 4; 3 → 4). Induction on (μ, case).
- **Only case 0 saturates ⟨Σ⟩ itself.** The others assemble it from recursive results: case 1 by the formula of Claim 26, case 2 by forgetting the tags, case 3 by at most K rounds of Factorisation, case 4 by the formula in Claim 12's proof followed by one check.

### Case 3 in detail (the user asked, 2026-12-15)

**Traces.**
- In case 3, every morphism h of ⟨Σ⟩ has h† : X† → Y†, a surjection between finite sets, and † is a functor (Lemma 19).
- The *trace* of a word f_1 ⋯ f_n is its sequence of †-prefixes (f_1)†, (f_1 f_2)†, …, (f_1 ⋯ f_n)†.
- The trace values are surjections out of X_0†, so a trace takes at most K distinct values.
- ⟨Σ⟩_{≤k} is the set of morphisms that have some word whose trace takes at most k distinct values.

**Cutting a word (the proof of Lemma 21).** Let w have at most k + 1 distinct trace values, and let α = (f_1)† be the first value. Cut w after every position where the trace returns to α:

    w = f_1 | loop_1 | loop_2 | ⋯ | loop_m | tail

- Each loop has † = id: α · (loop)† = α, and α is surjective.
- Before the last letter of a loop, and throughout the tail, the trace avoids α. Precomposing with α maps the trace of such a piece injectively into the trace of w. So these pieces have at most k distinct values, i.e. they lie in ⟨Σ⟩_{≤k}.

**A round,** from R_k to R_{k+1}.
1. D_X := { h ∈ R_k·Σ : h† = id_{X†} }. These are the candidate loops: an element of R_k followed by one generator, with † = id.
2. M_X := SATURATE(D_X), all composites of loops. This is case 4. A trap it raises lies in ⟨Σ⟩, because D_X ⊆ ⟨Σ⟩.
3. R_{k+1} := Id ∪ Σ·(Id ∪ ⋃_X M_X)·R_k. This is the cutting pattern: a generator, then loops, then an element of R_k.

**Invariant:** ⟨Σ⟩_{≤k} ⊆ R_k ⊆ ⟨Σ⟩.
- The proof is by induction on k, using the cutting: a loop minus its last letter is in ⟨Σ⟩_{≤k} ⊆ R_k, so the loop is in D_X, and the tail is in R_k.
- R_k may contain more than ⟨Σ⟩_{≤k}, which is harmless. That is why the rounds use R_k: ⟨Σ⟩_{≤k} itself is not computable, since it quantifies over words.

**Stopping.**
- R_k ⊆ R_{k+1}, and R_K = ⟨Σ⟩, since ⟨Σ⟩_{≤K} = ⟨Σ⟩.
- If R_{k+1} = R_k happens earlier, then R_k ⊇ Id ∪ Σ·R_k. By induction on length, R_k then contains every word, so R_k = ⟨Σ⟩.

**Against the slow algorithm.**
- Without the loop term, R_{k+1} = Id ∪ Σ·R_k, so R_k = Σ^{≤k}: this is the slow algorithm, adding one letter per round.
- The loop term inserts whole closures ⟨D_X⟩ at once. So a word costs one round per distinct trace value, not one per letter. This is why K rounds suffice, however long the words are.

**Example.** X = 𝔸^(3) ⊔ {⊤}: the §5 running example, with 𝔸^(2) and the swap s replaced by 𝔸^(3) and a rotation.
- Σ = {t, e_abc}:
  - t : (x, y, z) ↦ (y, z, x) fixes ⊤;
  - e_abc : ⊤ ↦ (a, b, c) fixes the triples.
- Both are top, and X is equivariant, hence strong.
- X† has 6 points, the orderings of the atoms of a triple. t† is a permutation ρ of order 3 (composition with a 3-cycle), and e† = id. So a trace records only the number of t's mod 3: K = 3.
- ⟨Σ⟩ has 6 orbits: t^i and t^i e for i = 0, 1, 2. Use e_abc t = t e_bca and e e' = e.

The run:
- R_0 = {id}.
- Round 1:
  - D = {e}, and SATURATE(D) = {id, e}.
  - R_1 = Id ∪ Σ·{id, e} = {id, t, e, te}.
  - R_1 holds every word with a constant trace. For example, t e e ⋯ e of any length cuts as t | e | e | ⋯ | e, and each loop e comes from D.
- Round 2:
  - D = {e} again. In R_1·Σ = {t, e, t², te, et, tet, …}, only e has † = id.
  - R_2 = {id, t, t², e, te, t²e}. These are the words with two trace values. For example, t e t e has trace ρ, ρ, ρ², ρ², and cuts as t | e | (t e), where the tail t e has a one-value trace and so lies in R_1.
- Round 3: R_3 = R_2, so stop, and R_2 = ⟨Σ⟩.

Here every loop is trivial, since e e' = e. Suppose instead that t³ were a †-trivial morphism other than id. Then round 3 would put t³ into D, and the recursive call would return all its powers at once.

### Case 4 in detail: building ⟨Σ⟩ from ⟨Σ'⟩ (the user's suggestion, 2026-12-16)

The user: "essentially we just piece together a bounded number of things in ⟨Σ'⟩, possibly followed by a generator in Σ". That is right. It is the piecewise description in Claim 12's proof, read as a formula whose inputs come from ⟨Σ'⟩.
(The version of 2026-12-15 said that Claim 12 does not rebuild ⟨Σ⟩ from ⟨Σ'⟩, and saturated ⟨Σ⟩ under a support bound. That was wrong.)

Claim 12 has two parts, and only the second needs canonicity:
- the NSOP paragraph bounds the number of exits by M'−1, in ⟨Σ'⟩ alone;
- the three stages identify the composite with a formula in its exit data, assuming the composite and its suffixes after the exits act canonically.

So the data can be computed before anything is known about canonicity, and canonicity is then checked once.

Fix a target Z (one per orbit of objects; the other targets are translates). Write ⌜x⌝ for ⌜x⌝^X_Z.

**Exit sets** (Claim 12's Y_i). For p ∈ ⟨Σ'⟩ with domain X_0/Z,

    E(p) = { x ∈ X_0 ∖ #_{supp Z} X_0 : ⌜x⌝p = ⌜⊥⌝ }.

E(p) ⊆ E(pq), since ⌜⊥⌝ is fixed, and E(p^π) = E(p)^π.

**Skeletons.** A skeleton from X_0 to Z is s = (u_0, g_1, u_1, …, g_t, u_t) with u_j ∈ ⟨Σ'⟩ (tag Z) and g_j ∈ Σ, composable, ending at Z/Z. Put

    p_j = u_0 (g_1/Z) u_1 ⋯ (g_j/Z) u_j,      q_j = p_{j−1} (g_j/Z).

The conditions:
- E(p_0) = ∅;
- E(p_{j−1}) ⊊ E(q_j): some point exits at g_j;
- E(q_j) = E(p_j): no point exits inside u_j.

The skeleton of a word f_1 ⋯ f_n into Z marks the letters f_{i+1} with Y_i ⊊ Y_{i+1}, and evaluates the stretches between marks in ⟨Σ'⟩.

**Bound** (the NSOP paragraph, no canonicity). E(p_0) ⊊ ⋯ ⊊ E(p_t), so p_0, …, p_t lie in distinct orbits, and t ≤ M'−1. So the skeletons form an orbit-finite set S, found by a search of depth at most M'−1: an exit-free piece, a generator that exits, an exit-free piece, and so on.

**Assembly** (Claim 12's three parts). ASM(s) : X_0 → Z sends

    x ∈ #_{supp Z} X_0               ↦  x^{X_0 → Z}                                   generic part
    x ∈ E(q_j) ∖ E(p_{j−1})          ↦  ( untag(⌜x⌝ p_{j−1}) g_j )^{cod g_j → Z}       x exits at g_j
    every other x                    ↦  untag(⌜x⌝ p_t)                                 x never exits

- The second line is the three stages: apply p_{j−1} in the quotient, then g_j itself (g_j/Z would forget where x lands), then rebase. It is defined, because untag(⌜x⌝p_{j−1}) g_j ∈ #_{supp Z}(cod g_j) by the definition of g_j/Z.
- ASM(s) acts canonically by construction, and depends only on p_0, g_1, …, g_t, p_t.
- C := { ASM(s) : s ∈ S }.

**Words.** w(s) = w(u_0) g_1 w(u_1) ⋯ g_t w(u_t), where w(u_j) is the word that SATURATE(Σ') returned for u_j, with each letter f/Z replaced by a stored preimage f (any choice works).
- L2: the skeleton of w(s) is s. The exits of w(s) are exactly the g_j, because the u_j are exit-free and the marks are strict.
- So every skeleton is the skeleton of a word.

**The check: prepend a generator.** For g ∈ Σ with cod g = dom ASM(s), is g·ASM(s) ∈ C?
- Why prepend: the tag is the target. Prepending g keeps Z. Appending would change the target, and with it every exit set.
- L3. The skeleton of g·w is g ▷ (skeleton of w). That is, put g/Z in front, as a new mark if some point exits at g, otherwise absorbed into u_0; then unmark every g_j at which no point exits any more, merging it as u (g_j/Z) u'. The reason: E((g/Z)p) = E(g/Z) ⊔ { x ∉ E(g/Z) : xg ∈ E(p) }.
- L4 (Claim 12's three stages, one letter at a time; no hypothesis). g·ASM(s) and ASM(g ▷ s) agree off #_{supp Z}(dom g). Take x not generic:
  - x exits at g: then xg is generic, and both sides give (xg)^{X_0 → Z};
  - x exits at g_j: both sides give (untag(⌜xg⌝ p_{j−1}) g_j)^{→Z}; merging marks does not change prefix products;
  - x never exits: both sides give untag(⌜xg⌝ p_t).
- Hence, as ASM(g ▷ s) is canonical by construction and every member of C is canonical:

      g·ASM(s) ∈ C   ⟺   g·ASM(s) = ASM(g ▷ s)   ⟺   g·ASM(s) acts canonically.

  The check is the user's certificate (a) and Lemma 14's test at the same time.

**If every pair passes: C = ⟨Σ⟩ (into Z).** By induction on length, eval(w) = ASM(skeleton of w) for every word w into Z:
- the empty word at Z has skeleton (id_{Z/Z}), and ASM of it is id_Z (Lemma 9(b) on the generic part);
- eval(g·v) = g·ASM(skel v) = ASM(g ▷ skel v) = ASM(skel(g·v)), by the check and L3.

With L2, ⟨Σ⟩ into Z is ASM(S) = C. This uses neither Lemma 6 nor Lemma 14: no "ignore, then unignore".

**If (g, s) fails: a trap.** Let w = w(s), and let σ_j be the part of w after g_j.
- If eval(w) and every eval(σ_j) act canonically, then eval(w) = ASM(s). This is Claim 12's proof: generic part by canonicity of w; layer j by the dichotomy, then g_j, then canonicity of σ_j; the rest by the dichotomy alone.
- Then eval(g·w) = g·ASM(s), which does not act canonically.
- So one of eval(σ_t), …, eval(σ_1), eval(w), eval(g·w) does not act canonically. These are suffixes of the one word g·w, so they lie in ⟨Σ⟩. They act semi-canonically (Claim 20), and SEED makes a trap or leak (Lemma 14).
- The suffixes are needed: in a random test (E7), eval(w) and eval(g·w) both acted canonically, but a suffix did not, and C was not closed.

**When the check fails, C may contain non-members.** For {t_ab}, the assembly of the skeleton of t_bc t_ca sends both a and c to c. It is not injective, so it is not in ⟨Σ⟩. That is why the check is needed, and why SEED is given a word, not a member of C.

**Run on t_ab** (the cautionary note of §4.2). Objects 𝔸 ∖ {a}, μ = (1,1), Σ' at (0,2). Take Z = 𝔸 ∖ {a}.
- The skeleton of t_ca : 𝔸 ∖ {c} → 𝔸 ∖ {a} has one mark: a exits at t_ca, landing on the generic c. So ASM = t_ca.
- The pair (t_bc, t_ca) fails: t_bc t_ca sends the generic atom c to b, where rebasing would keep it.
- Candidates: id and t_ca act canonically, t_bc t_ca does not.
- SEED, Step 2: π = (a b), B = {c}, g_B = t_ad t_db. Then t_ad t_db t_bc t_ca is the 3-cycle d → c → b → d on 𝔸 ∖ {a}: TRAP(·, c, {a}).

**What changed in the algorithm.** Case 4 is one recursive call plus one finite pass, with no loop. The bound N of Claim 12, and Lemma 1, are no longer used by the algorithm. Lemma 14 enters only as SEED, and Claim 11 only as LIFT.

Two slips of the 2026-12-15 version are also fixed:
- case 4 said "so the objects form one orbit". That does not follow at top level, since f† = id only keeps each generator inside one orbit. Fix: treat one orbit of objects at a time;
- CLOSED carried no words. Case 4's failure branch evaluates w(s), which needs words for the u_j ∈ ⟨Σ'⟩. Now every case returns a word per orbit; case 3 translates words over D_X ⊆ R·Σ into words over Σ through the words of R.

**Tests** (claude/experiment/algorithm-scripts/; a finite pool of atoms; cases 0 and 4 only).
- case4_assembly.py: the simulation. Examples:
  - E1, the §4 running example: passes, C = brute-force closure, max t = 3;
  - E2, {e_bc}: passes;
  - E3, t_ab: fails, SEED gives a verified trap;
  - E4, del_a: fails, SEED gives a verified trap;
  - E5, LIFT's Transfer case;
  - E6, LIFT's other case;
  - E7, the suffix example above;
  - over 450 random case-4 systems, compared with brute force wherever brute force finished.
- case4_left_check.py, with output case4_left_check_output.txt: the prepend check on E1–E4, E7 and 235 random systems, about 650,000 pairs.
  - 0 exceptions to "member ⟺ canonical ⟺ = ASM(g ▷ s)";
  - 0 violations of L4;
  - the verdict agreed with brute force;
  - every failure had a non-canonical candidate.
- case4_chain_check.py: L2 and soundness on 20,000 random words of the §4 example.
- Not exercised: LIFT's SEED fallback, and cases 1–3.

## Setting

- Equality atoms, and Σ is given effectively: finitely many orbit representatives, each an explicit finitely supported function.
- All the operations used are computable: composition, images, supports, orbit decompositions, μ, f†, rebasing, generic copies, and the test "acts canonically".
- Solve(Σ) returns one of:
  - **CLOSED(M)**, with M = ⟨Σ⟩ given as finitely many orbits, each representative with a word over Σ that evaluates to it. This is the certificate (a), and it can be checked in one round: the words give M ⊆ ⟨Σ⟩, and Id ⊆ M with Σ·M ⊆ M gives ⟨Σ⟩ ⊆ M. (Without the words, Id ⊆ M and Σ·M ⊆ M prove only ⟨Σ⟩ ⊆ M. That suffices for a saturated M, but not for an assembled one: see case 4.)
  - **TRAP(f, x, A)**, where f ∈ ⟨Σ⟩ is a trap or a leak witnessed by (x, A), together with a straight-line program (SLP) over Σ that evaluates to f. This is the certificate (b).
- Id is the set of identities on the objects of ⟨Σ⟩. Composition is diagrammatic, as in the notes: Σ·R means a generator first, then an element of R.

## The algorithm

```
Solve(Σ)                                   any Σ
  if Σ = ∅: return CLOSED(∅)
  if μ(Σ) < (1,1): return CLOSED(Saturate(Σ))           §3 base case: no traps or leaks exist
  Σtop, Σlow := generators with μ(Xf) = μ(Σ), and the rest
  Mtop := Solve_top(Σtop)                               same μ; a TRAP is returned as it is
  if Σlow = ∅: return CLOSED(Mtop)
  Γ := Σlow ∪ Mtop·Σlow;  build Γ'                      §7; μ(Γ') < μ(Σ)
  M' := Solve(Γ')                                       a TRAP is lifted by Claim 25
  MΓ := Id ∪ Γ ∪ { f · untag(h) : (X -f-> Y) ∈ Γ, h ∈ M' with domain Xf × {Y} }
  return CLOSED(Mtop ∪ MΓ ∪ MΓ·Mtop)

Solve_top(Σ)                               Σ top
  if some object is not strong: run Solve_strong on the nominalisation Σ~ and forget the tags (Lemma 23)
  else: Solve_strong(Σ)

Solve_strong(Σ)                            Σ top, all objects strong
  compute f† for f ∈ Σ;  R := Id
  loop                                                  at most K rounds
    for each orbit of objects X:
      D_X := { h ∈ R·Σ : h† = id_{X†} }
      M_X := Solve_gc(D_X)                              same μ; a TRAP is returned as it is
    R_new := Id ∪ Σ · (Id ∪ ⋃_X M_X) · R
    if R_new = R: return CLOSED(R)
    R := R_new

Solve_gc(Δ)                                objects strong, in one orbit; all of ⟨Δ⟩ semi-canonical
                                           (= case 4 of SATURATE, version of 2026-12-16)
  build Δ'                                              §4.1; μ(Δ') < μ(Δ) by Claim 10
  M' := Solve(Δ')                                       a TRAP h is passed to Lift(h)
  S := the skeletons into Z;  C := ASM(S)               Claim 12's proof, as a formula
  if some g ∈ Δ, s ∈ S have g·ASM(s) ∉ C:
    return Seed(a suffix of g·w(s) that does not act canonically)
  return CLOSED(C)

Seed(φ)                                    φ ∈ ⟨Δ⟩ as in Solve_gc, not acting canonically (Lemma 14)
  if φ is an endomorphism of X:
    pick x ∈ #_∅ X with xφ ≠ x;  return TRAP(φ, x, supp X)         Step 1: a trap or a leak
  else (φ : X → Y, with xφ ≠ x^{X→Y} for some x ∈ #_{supp Y} X):
    return Seed(g_B φ)                                             Step 2: g_B φ moves x^{X→Y}

Lift(h)                                    h ∈ ⟨Δ'⟩ a trap or leak witnessed by (⌜x⌝, A),
                                           h = (f_1/Z)⋯(f_n/Z)  (Claim 11)
  if ⌜x⌝h ≠ ⌜⊥⌝: return TRAP(f_1⋯f_n, x, A)                       Transfer Lemma
  choose i, A_+ and π as in the proof of Claim 11
  φ_1 := (f_{i+1}⋯f_n)^π (f_1⋯f_i);   g := (f_{i+1}⋯f_n) f^π (f_1⋯f_i)
  if φ_1 or g does not act canonically: return Seed(that morphism)
  return TRAP(g, x^π f_1⋯f_i, A_+)
```

Notes on the pseudo-code.
- Saturate(Σ) is the slow algorithm without trap checks: add Σ^{n+1} until nothing new appears.
- Each generator f/Z of Δ' stores a preimage f. Each generator of Γ' stores its g, and depends only on (Xf, Y, g). From an SLP of h ∈ ⟨Δ'⟩ or ⟨Γ'⟩ one therefore reads off the underlying path in Δ or Γ.
- In Lift, the index i can be found by descending the SLP of h. A node (a segment f_j⋯f_k) sends the current point to ⌜⊥⌝ iff the point exits inside that segment, by the dichotomy in the proof of Claim 11.
- Seed in Step 2 closes a cycle of e conjugates φ^π ⋯ φ^{π^{e−1}}. With a conjugation node, the SLP has size O(log e): put P_k = φ^π ⋯ φ^{π^k}, so that P_{2k} = P_k · (P_k)^{π^k}.

## How each reduction passes the certificates upward

| step of the proof | trap or leak, (b), upward | closure, (a), upward |
| --- | --- | --- |
| base case, μ < (1,1) | none exist | saturate; it stops because supp f ⊆ supp X ∪ supp Y |
| §7, Σ to Σtop | ⟨Σtop⟩ ⊆ ⟨Σ⟩ | (needs Γ' as well) |
| §7, Σ to Γ' (Claims 25, 26) | a trap of ⟨Γ'⟩ is g × {X_1 ↦ X_1} for a path g_2, …, g_n of Γ, and g_2⋯g_n is one in ⟨Γ⟩ | ⟨Γ⟩ = Id ∪ Γ ∪ Γ·untag⟨Γ'⟩, then ⟨Σ⟩ = ⟨Σtop⟩ ∪ ⟨Γ⟩ ∪ ⟨Γ⟩⟨Σtop⟩ |
| §6, Σ to Σ~ (Lemma 23) | forget the tags, same witness | forget the tags |
| §5, Σ to the D_X (Lemma 21) | D_X ⊆ ⟨Σ⟩ | R ↦ Id ∪ Σ(Id ∪ ⋃⟨D_X⟩)R, for at most K rounds |
| §4.2, semi-canonical to canonical (Lemma 14) | a non-canonical φ *creates* a trap: φ itself, or g_B φ | (nothing to pass) |
| §4.1, Δ to Δ' (Claims 11, 12) | f_1⋯f_n (Transfer), or g of Claim 11, or a seed where canonicity fails | C = ASM(skeletons), by the formula in Claim 12's proof; then one check Δ·C ⊆ C |

At every step (a) passes up by a formula. At §4.1 the formula needs one finite check, Δ·C ⊆ C, and that check is where Lemma 14 is used (see "Case 4 in detail"). The version of 2026-12-15 said that §4.1 passes up only a support bound; that was wrong.

## Factorisation as an algorithm

**The obstacle.** ⟨Σ⟩_{≤k} consists of the morphisms with *some* decomposition that has at most k distinct †-prefixes. As defined, it is not computable.

**The fix.** The proof never needs it exactly. Suppose ⟨Σ⟩_{≤k} ⊆ R ⊆ ⟨Σ⟩. Then the proof's covering of ⟨Σ⟩_{≤k+1} still works with R in place of ⟨Σ⟩_{≤k}:
- each block f_{i_j+1}⋯f_{i_{j+1}}, without its last letter, has at most k distinct †-prefixes, so it is in R. The block is then in R·Σ and has † = id, so it lies in D_{X_1} = {h ∈ R·Σ : h† = id_{X_1†}};
- the last block is in R.

Hence ⟨Σ⟩_{≤k+1} ⊆ R_new := Id ∪ Σ(Id ∪ ⋃_X ⟨D_X⟩)R ⊆ ⟨Σ⟩.

Starting from R = Id, after K rounds R ⊇ ⟨Σ⟩_{≤K} = ⟨Σ⟩. If R_new = R happens earlier, then R ⊇ Id ∪ ΣR, so R = ⟨Σ⟩ already.
- The rounds increase: R ⊆ R_new, by induction, since D_X is monotone in R.
- Each D_X is a valid input for Solve_gc. Its objects are strong, they lie in one orbit, and every morphism of ⟨D_X⟩ acts semi-canonically, by Claim 20 and functoriality (Lemma 19).
- If ⟨D_X⟩ is orbit-infinite, the recursive call returns a trap, which lies in ⟨Σ⟩. So every R that is ever computed is orbit-finite.

**The pattern.** This is the shape of the limitedness algorithms for distance automata: closure under product and *stabilisation* (Leung; Simon's factorisation forests prove it correct). One round here is one product with Σ, one with R, and one stabilisation ⟨D_X⟩, computed by recursion.

The analogy is exact on idempotents. The †-image of an endomorphism of X is a surjection X† → X†, i.e. a permutation. So the only idempotent of the †-image of End(X) is the identity, and "stabilise the †-idempotents" is the same as "stabilise the †-trivial morphisms".

## Correctness and termination

**Recursion.** μ drops strictly along Γ' and Δ'. Between two drops, the chain of calls is Solve → Solve_top → Solve_strong → Solve_gc, of length at most 4, and each call makes finitely many sub-calls. Since μ is well-ordered, the recursion is finite.

**Loops.** Each loop has an a priori bound.
- Base case: every morphism is supported by supp X ∪ supp Y.
- Solve_strong: at most K rounds. K is the number of morphisms of the finite target category of †, out of X_0†, and it can be computed from Σ.
- Solve_gc (case 4) has no loop. The skeleton search stops by depth M'−1 (the NSOP paragraph of Claim 12), and the check is one pass over finitely many orbits of pairs.

**Outputs.**
- A CLOSED answer is correct by the formulas above.
- A TRAP answer is correct by the proofs, read constructively:
  - Lemma 14 Step 1: an endomorphism that acts semi-canonically but moves x ∈ #_∅ X is a trap or a leak, witnessed by (x, supp X).
  - Lemma 14 Step 2 turns a non-canonical φ : X → Y into the non-canonical endomorphism g_B φ.
  - Claim 11 uses canonicity in exactly two places: φ_1 at the point (x f_1⋯f_i)^π (its step 2), and g on #_∅ X_i (its step 3). If both act canonically, g is a trap witnessed by (x^π f_1⋯f_i, A_+). Otherwise Seed applies.
  - Claims 25, 23(b) and the inclusions carry a trap up unchanged.

**So:** "Solve is total" is Theorem 7 together with Lemma 6, and the induction on μ in §3 *is* the termination proof. No step uses the hypothesis "trapless and leakless". Wherever the notes argue "else there would be a trap", the algorithm outputs that trap.

## Where traps come from

Every TRAP that Solve returns starts in **Seed**. A seed is an endomorphism φ of a strong object, inside a category whose morphisms all act semi-canonically, such that φ moves some generic point x ∈ #_∅ X. It is witnessed by the simplest possible pair, (x, supp X).
- The base case has no traps.
- Every other step (Lift, Claim 25, Lemma 23, the inclusions) only carries a trap up and assembles longer ones from it.

Read as a slogan: **a trap is a failure of canonicity somewhere down the recursion.** This seems to be the right way to narrate the orbit-infinite examples.

## Cost

Every comparison in this section is between SATURATE and the user's slow algorithm (Σ, Σ², … with a trap check at each level), on the same Σ, counting the orbits each computes. The cost is not analysed. As written, SATURATE is **not** faster in general.

This section is only for the record. The user prefers clarity and loyalty to the proof over speed (2026-12-15), so the algorithm above takes no shortcuts that the proof does not take.

**Gains.**
- No search for witnesses. The only test is "does φ act canonically?". It needs one point per (supp φ ∪ supp Y)-orbit of #_{supp Y} X. In the slow algorithm, by contrast, each endomorphism of each level needs a search over pairs (x, A).
- The only plain saturation is in case 0, and it is bounded before it starts.
- No need to reach the shortest-trap length ℓ. Long traps come out as short SLPs: Seed composes a cycle of e conjugates, Lift composes three pieces, and nesting multiplies the lengths.

**Losses.** The auxiliary closures: ⟨Δ'⟩ (whose objects X/Z range over all pairs of objects), ⟨Γ'⟩, the R-rounds, and the skeletons of case 4. These can cost far more than the plain saturation.
- In E1 (the §4 running example, on a pool of 8 atoms), ⟨Δ'⟩ into one tag has 205,596 morphisms and the skeleton search visits 308,916 states, while the answer has 336 morphisms in 34 orbits. Brute force takes under 0.1 s, case 4 about 75 s.
- The bound t ≤ M'−1 is very loose: M' ≥ 5,397 in E1, while the largest t is 3. It is only needed to know that the search stops, and the search stops by itself at the first depth with no extension.

**Example L1** (q2-q3-shortest-traps.md):
- The objects are O_c = {c} × ((𝔸 ∖ C) ⊔ {⊥}) for c ∈ 𝔸^(K), and the generators g_{c,b} : O_c → O_{c∘σ}.
- Everything is top, the objects are strong, and each O_c† is a single point, so D = Σ.
- Each g_{c,b} acts semi-canonically but not canonically, since it sends (c, b) to ⊥. Seed closes the cycle of length ord(σ) and at once returns a trap of the shortest possible length, ord(σ).
- But Solve_gc first builds Δ'. Its objects O_c/O_{c'} already form at least K! orbits, one for each partial matching of c with c'.
- Case 4's check then fails at once, at a pair (g, id), since g does not act canonically.
- The slow algorithm meets only O(ord(σ)²) orbits before the trap, and ord(σ) ≤ e^{O(√(K log K))}.
- A shortcut would avoid this: test the generators of Δ for canonicity before building Δ'. It is not part of the algorithm, because it departs from the order of the proof.

Open: a worst-case comparison with the slow algorithm. A benchmark on the long-trap families of trap-length-gap/ (P_m, N3, the clock machine) would be the natural test. The exact solver there (scripts/4/trapsolver.py) could serve as the slow baseline.

## Hand runs on the examples of the notes

1. **del_a** (the §1 running example). μ = (1,1). Σ is top, the object is equivariant (hence strong), and X† is one point, so D = Σ.
   - del_a acts semi-canonically but moves a ∈ #_∅ X to ⊥, so Seed returns TRAP(del_a, a, ∅). It is a leak, and also a trap.
   - Case 4: Δ' = {del_a/X} on the two points {⌜⊥_X⌝, ⌜⊥⌝} at μ = (0,2), and del_a/X is the identity, so ⟨Δ'⟩ = {id}. No point can exit, so the only skeleton is (id) and C = {id}.
   - The check fails at (del_a, id): del_a moves the generic point a. The candidates are id and del_a, so SEED(del_a), Step 1.
2. **{del_a, const_a}** (the §5 example). const_a is low, and Solve_top({del_a}) already returns the trap del_a. const_a is never looked at.
3. **t_ab** (the cautionary note in §4.2).
   - The objects 𝔸 ∖ {a} are strong and in one orbit, and t_ab acts canonically.
   - Δ' lies at μ = (0,2), since (𝔸 ∖ {a})/(𝔸 ∖ {c}) = {⌜c⌝, ⌜⊥⌝}.
   - Case 4, with Z = 𝔸 ∖ {a}: the skeleton of t_ca has one mark (a exits at t_ca), and ASM of it is t_ca.
   - The check fails at (t_bc, t_ca): t_bc t_ca sends the generic atom c to b, where rebasing would keep c.
   - Seed, Step 2: π = (a b), e = 2, and the generic copy over B = {c} is g_B = t_ad t_db.
   - g_B t_bc t_ca = t_ad t_db t_bc t_ca is the 3-cycle d → c → b → d on 𝔸 ∖ {a}: TRAP(·, c, {a}). (The note's own trap t_ab t_bc t_ca is one letter shorter.)
4. **{s, e_bc}** on 𝔸^(2) ⊔ {⊤} (the §5 running example).
   - X† = {in order, reversed}; s† is the swap and e_bc† = id.
   - Round 1: D = {e_bc}, case 4. Δ' is the constant map ⌜⊤⌝ ↦ ⌜⊥⌝ on X/X = {⌜⊤⌝, ⌜⊥⌝}, in the base case, so ⟨Δ'⟩ = {id, const}.
     - Skeletons: (id), and (id, e_bc, ·), where ⊤ exits at e_bc. Their assemblies are id and e_bc.
     - The check passes: e_{b'c'}·id = e_{b'c'} and e_{b'c'}·e_bc = e_{b'c'} are in C. So ⟨D⟩ = {id, e_bc}.
   - So R = the orbits of {id, s, e_bc, s e_bc}. (e_bc s = s e_cb is in the orbit of s e_bc.)
   - Round 2: R_new = R, so CLOSED. These are the four orbits of the margin note, now *derived*: nothing is computed first and recognised afterwards.
5. **q_abc** on 𝔸^(2) (the §7 example).
   - q_abc is low and Σtop = ∅, so Γ = Σ and Γ' lies at μ = (1,1).
   - The top part of Γ' (the restrictions with a' = b) is the §4 running example Δ. Its objects L_abc × {𝔸^(2)} are strong, with a one-point †, so D = Δ.
   - Δ' lies at μ = (0,7), in the base case. The skeletons have at most 3 marks, and the check passes. So C = ⟨Δ⟩, the bijections (b, x) ↦ (b'', x) of the margin note: CLOSED. (Computed on a pool of atoms: E1 in algorithm-scripts/.)
   - The low part of Γ' drops to dimension 0. The rest is assembled by the §7 formulas.

## For the narrative of the notes (later; nothing changed in v5)

- An example becomes a run of Solve. Orbit-finiteness is concluded from the lower-μ certificates and a formula with one finite check, and orbit-infiniteness from a seed carried upward. This removes the circularity the user objected to ("compute the closure, ignore that it is orbit-finite, see no trap, conclude that it is orbit-finite").
- Two facts that the algorithmic reading needs, and that the notes use without stating:
  - Claim 12's proof gives more than a support bound: a formula for the composite in terms of data from ⟨Δ'⟩ (the skeleton). The number of exits is bounded without canonicity; the formula needs canonicity only of the composite and of its at most M'−1 suffixes after the exits;
  - Lemma 21 works with any R between ⟨Σ⟩_{≤k} and ⟨Σ⟩.
