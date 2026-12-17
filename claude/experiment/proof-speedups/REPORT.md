# Can the MT26 proof decide orbit-infiniteness faster than naive saturation?

Date 2026-12-17. Faithfulness to the text is set aside (the user, 2026-12-17): every trick below is sound and names the lemma it comes from. Only the orbit-infinite case is studied. Lemma and claim numbers are those of claude/v5/MT26.tex.

**Verified, with corrections.** Four independent checkers and a critic re-checked this report on 2026-12-17 (VERIFY.md). The statements they found wrong or overstated are corrected below, each marked *(corrected)*. The code under code/ is the snapshot the experiment ran on (the calculator's src/ and test/, plus research/); the checkers' scripts are under verify/.

**Answer.**
- **At the top, T and P beat naive when the trap is f^N, or Lemma 14's ψ, for a generator f (or another early record), and its length is the order N of f† or e of the rebasing π.** On L1(K) and L3(d) that order is e = ord σ = g(K) or g(d), the trap's length. *(corrected: a dagger of order equal to the trap length is not enough by itself; verify/critic/ce1.mjs has ord f† = 2 = the trap length, and P only ties naive.)*
  - T and P fire at the generator, after at most 22 compositions of tables no larger than the generator's. At e = 27,720 (K, d = 40) this takes 0.11 s, plus 1.1 s to check the word of length e on concrete atoms.
  - Naive must first create 1 + e(e−1)/2 orbits (proved). Since e = g(K) grows superpolynomially, naive is superpolynomially worse in K and d.
  - Measured: naive finishes only for e ≤ 6. *(corrected)* At e = 12 it fails for reasons of implementation, not of the orbit count, which is only 67 there. Canonical forms of composites with k interchangeable killed atoms cost about k! orderings. L1(7) stops at a canonical-form limit (test/slow.mjs after 5–6 s, the host after 50–77 s); L3(7) is open after 900 s, inside a level-7 canonical form. So the superpolynomial gap is the proved one (1 + e(e−1)/2 orbits); at small e the measured gap mostly reflects canonical-form costs.
- **Elsewhere, at the top, they rarely help.** Random traps are short: a test fired on 159 of the 513 random and library inputs, and at most one level before naive (on 32 of them). *(corrected)* 102 of the 159 firings are on draws where a generator is itself a trap or leak, so naive stops at level 1 there too.
  - They do not help on P_m, the clock machine or N3, because the generators are low or f^N acts canonically.
  - On the cycle of objects, P fires at the same level as naive.
- **One level down, the proof wins where T and P cannot.** The calculator's engine (§7 → Γ′ → §6 → §5 → §4, then Lemma 14 **Step 1** at a GC node, then Claim 25 up to Σ; *corrected*: not Step 2, so not T) wins on N3, P_3 and the clock machine.
  - N3(3, 5), ℓ′ = 75: 233 compositions and 0.14 s, against naive's 599,384 orbits and 198 s.
  - N3(3, 7), ℓ′ = 147: 0.26 s, against naive out of memory after 284 s (at the self-imposed 12 GB heap limit; the machine has 96 GB).
  - N3(4, 9), ℓ′ = 324: 0.54 s.
  - P_3: 9.6 s, against naive still open at 900 s at level 4 of 6.
  - The clock machine (3, 3): 125 s, against naive still open after 900 s, at level 3 with 486 orbits.
  - On N3 the measured gap grows polynomially in ℓ′. It is not shown to be superpolynomial.
  - *(corrected)* The engine's trap is not a shortest one (length ℓ′ + pq on N3, 7 against 6 on P_3, 12 against 9 on the clock); naive's is.
  - On L1, L3, the cycle and P_2, the engine is not faster than naive (slower except cycle(5), a tie).
- **No soundness failure.** No test fired on an input that naive closes. Every output passed Definition 5 and the concrete check. *(corrected)* The f† cross-check against dagOf is weak: 98.6% of its comparisons are both sides reporting "not a permutation", and dagOf shares the construction. The order formula is confirmed instead by an independent brute force (least n with f^n semi-canonical) on 1533 cases, which catches a reversed-product mutant (verify/math/scripts/dagstress*.mjs).

**What each comparison is against.**
- **naive** is test/slow.mjs: Σ, Σ^≤2, … saturated over orbits on the frozen old engine, with a trap or leak search at each new endomorphism. Its limits were lifted, except time and *(corrected)* the old canonical form's 7! cap, which sits in the SHA-checked oracle and cannot be lifted.
- **host** is the same loop on the calculator's engine, src/ (research/lib.mjs `host`); it carries T and P.
  - Its orbit counts per level equal naive's wherever both finished: L1 and L3 for e ≤ 6, N3(2, 3) and N3(2, 5).
  - Its verdicts agree with report 4's exact solver (trap-length-gap/scripts/4/trapsolver.py) on every kill-or-mirror system that it finished. On the 153 orbit-infinite ones, its level equals ℓ′.
- **engine** is src/engine.js, the proof run as a recursion (part 4).
- **Costs** are compositions, the unit of both naive and the tests, and orbits. *(corrected)* The engine's count leaves out Γ′'s restrictions to images, which core.js computes as compositions; and for naive, canonical forms, not compositions, take most of the time (about 97% on L3(7)). Times are wall-clock on one core of a shared machine (Apple silicon, Node 24).

## The tests (proved)

Let f : X → Y be in ⟨Σ⟩, with X and Y strong and in one orbit, and dim X ≥ 1. Let Y = X^π, where π = β on supp X with its chains closed into cycles (as in engine.js), and let e = ord π. Assume μ(Xf) = μ(X). Then Σ′ = Orbit_∅(f) is top and its objects are strong, so §4–5 apply inside ⟨Σ′⟩ ⊆ ⟨Σ⟩.

- f† is a surjection of the finite set X† = Y† onto itself (Claim 18, and Lemma 19's invariance), so it is a permutation. Let N = ord(f†).
- h_k = f f^π ⋯ f^{π^{k−1}} has h_k† = (f†)^k (Lemma 19). So h_N is dagger-trivial, and every morphism of ⟨Orbit_∅(h_N)⟩ acts semi-canonically (Claim 20).
- **P** (f an endomorphism, π = id). If f^N moves some x ∈ #_∅ X, then f^N is a trap or a leak witnessed by (x, supp X) (Lemma 14, Step 1).
- **T** (N = 1, X ≠ Y). Suppose f does not act canonically, say x f ≠ x^{X→Y} with x ∈ #_{supp Y} X. Then ψ = g_B f is a trap or a leak witnessed by (x^{X→Y}, supp Y), where g = f^π ⋯ f^{π^{e−1}} (Lemma 14, Step 2, then Step 1).
- **TP** (X ≠ Y, N > 1). Apply Step 1 to h_N if X^{π^N} = X, and Step 2 otherwise (the code uses β from X to X^{π^N} closed into cycles, which agrees with π^N on supp X; both are legitimate). It never fired in these runs; on four constructed inputs it fires correctly, by both steps (verify/math/scripts/tp.mjs).
- **Repeated squaring.** h_{a+b} = h_a (h_b)^{π^a}, so h_k costs at most 2⌊log₂ k⌋ compositions; T adds at most 2⌊log₂(e−1)⌋ + 1 for g and ψ.
  - π permutes supp X ∪ supp Y and fixes every other atom, so every copy f^{π^s}, and every h_k, is supported by supp f: the tables never grow.
- **N without listing X†.** Let x_1, …, x_deg be the top keys of X. f† sends (x_i, a⃗) to (x_{j(i)}, ρ_i ∘ a⃗), where ρ_i ∈ Sym(r) renames the fresh atoms of x_i f.
  - Then N = lcm, over the cycles of j, of L · min{k : H^k ∈ G}. Here L is the cycle's length, H the product of the ρ_i around it, and G the variable permutations fixing its first key.
  - This takes deg(X) evaluations of f. *(corrected)* The agreement with nominal.js's dagOf in part 3 is mostly vacuous (see the Answer); the independent brute force is the evidence.
- **Checks.** Every firing is checked against Definition 5 directly (nominal.js), and on concrete atoms with concrete.js's evaluator. So soundness does not rest on the argument above.

**L1 and L3 (proved).** The composites of length n < e are classified by the set B of atoms they kill, with 1 ≤ |B| ≤ n, and all of them are new. So naive creates exactly 1 + e(e−1)/2 orbits and about e³/6 compositions before level e, where the first trap appears (q2-q3 note). The measured level counts are 1, 1, 2, …, e−1.
- On L3, X† ≅ Sym(d) (the enumerations of a generic tuple) and f_b† is σ acting on them, so N = ord σ = e. f_b^e kills the tuples containing b and fixes #_{b} X, so P fires at the generator.
- On L1, X† is one point, so f† = id. g_{c,b} sends b to ⊥ ≠ b^{X→Y}, π = σ on C, and e = ord σ. So T fires at the generator.
- With e = g(K) = exp((1 + o(1))√(K ln K)), naive's e(e−1)/2 orbits are superpolynomial in K, against O(log e) = O(√(K log K)) compositions for T and P.
- **Caveat.** The certificate as a word over Σ still has e letters; the concrete check reads it in time linear in e.

## 1. L1(K) and L3(d) (measured)

σ is a product of cycles of prime-power lengths of largest order, so e = g(K) or g(d) (research/families.mjs `landauPerm`). L1's ordered tag c is carried by the path edges T(c_1, c_2), …, T(c_{K−1}, c_K), which make O_c strong. This category is isomorphic to the note's as a category; its objects carry K − 1 extra edge points, which every morphism fixes, so traps and leaks correspond.

- **naive**: verdict, level (for an open run, the level in progress), orbits, time. The budget was 900 s. The trap is both a trap and a leak; each program prints the label it checks first.
- **T, P**: compositions, then time for the table part and for the concrete check of the word, then the trap.
- ✓✓ means that Definition 5 (nominal.js) and the concrete check both pass.

| d | e = ord σ | naive: test/slow.mjs | naive: host (src/) | P: compositions | P: time (table / word check) | trap: length, witness |
| --- | --- | --- | --- | --- | --- | --- |
| 3 | 3 | leak at level 3, 5 orbits, 5 ms | not run | 2 | 1 ms / 1 ms | leak 3, (D(2,3,1), ∅) ✓✓ |
| 4 | 4 | leak at level 4, 8 orbits, 10 ms | not run | 2 | 1 ms / 0 ms | leak 4, (D(2,3,4,1), ∅) ✓✓ |
| 5 | 6 | leak at level 6, 17 orbits, 327 ms | trap at level 6, 17 orbits, 1.0 s | 3 | 1 ms / 1 ms | leak 6, (D(2,3,4,5,1), ∅) ✓✓ |
| 6 | 6 | leak at level 6, 17 orbits, 866 ms | trap at level 6, 17 orbits, 2.3 s | 3 | 0 ms / 1 ms | leak 6, (D(2,3,…,6,1), ∅) ✓✓ |
| 7 | 12 | killed after 1020 s: a single step ran more than 120 s past the 900 s budget | killed after 1020 s: a single step ran more than 120 s past the 900 s budget | 4 | 1 ms / 1 ms | leak 12, (D(2,3,…,7,1), ∅) ✓✓ |
| 8 | 15 | killed after 1020 s: a single step ran more than 120 s past the 900 s budget | open (time 900 s) at level 7, 28 orbits, 940 s | 6 | 2 ms / 1 ms | leak 15, (D(2,3,…,8,1), ∅) ✓✓ |
| 9 | 20 | open (time 900 s) at level 7, 28 orbits, 929 s | not run | 5 | 2 ms / 1 ms | leak 20, (D(2,3,…,9,1), ∅) ✓✓ |
| 10 | 30 | open (time 900 s) at level 7, 22 orbits, 909 s | not run | 7 | 3 ms / 1 ms | leak 30, (D(2,3,…,10,1), ∅) ✓✓ |
| 12 | 60 | not run | not run | 8 | 2 ms / 1 ms | leak 60, (D(2,3,…,12,1), ∅) ✓✓ |
| 15 | 105 | not run | not run | 9 | 3 ms / 3 ms | leak 105, (D(2,3,…,15,1), ∅) ✓✓ |
| 20 | 420 | not run | not run | 11 | 4 ms / 9 ms | leak 420, (D(2,3,…,20,1), ∅) ✓✓ |
| 25 | 1260 | not run | not run | 15 | 6 ms / 20 ms | leak 1260, (D(2,3,…,25,1), ∅) ✓✓ |
| 30 | 4620 | not run | not run | 15 | 7 ms / 44 ms | leak 4620, (D(2,3,…,30,1), ∅) ✓✓ |
| 40 | 27720 | not run | not run | 19 | 17 ms / 262 ms | leak 27720, (D(2,3,…,40,1), ∅) ✓✓ |

| K | e = ord σ | naive: test/slow.mjs | naive: host (src/) | T: compositions | T: time (table / word check) | trap: length, witness |
| --- | --- | --- | --- | --- | --- | --- |
| 3 | 3 | leak at level 3, 5 orbits, 10 ms | trap at level 3, 5 orbits, 6 ms | 2 | 1 ms / 1 ms | leak 3, (p(1), {2,3,4}) ✓✓ |
| 4 | 4 | leak at level 4, 8 orbits, 37 ms | not run | 3 | 2 ms / 2 ms | leak 4, (p(1), {2,3,4,5}) ✓✓ |
| 5 | 6 | leak at level 6, 17 orbits, 105 ms | trap at level 6, 17 orbits, 42 ms | 4 | 1 ms / 1 ms | leak 6, (p(1), {2,…,6}) ✓✓ |
| 6 | 6 | leak at level 6, 17 orbits, 123 ms | trap at level 6, 17 orbits, 48 ms | 4 | 2 ms / 2 ms | leak 6, (p(1), {2,…,7}) ✓✓ |
| 7 | 12 | open (inexact old canonical form) at level 8, 36 orbits, 6.4 s | open (canonical form over 17 atoms: more than 2000000 serializations) at level 10, 55 orbits, 77 s | 6 | 2 ms / 3 ms | leak 12, (p(1), {2,…,8}) ✓✓ |
| 8 | 15 | open (inexact old canonical form) at level 8, 36 orbits, 7.2 s | open (canonical form over 18 atoms: more than 2000000 serializations) at level 10, 55 orbits, 78 s | 6 | 1 ms / 3 ms | leak 15, (p(1), {2,…,9}) ✓✓ |
| 9 | 20 | open (inexact old canonical form) at level 8, 36 orbits, 7.5 s | not run | 7 | 2 ms / 4 ms | leak 20, (p(1), {2,…,10}) ✓✓ |
| 10 | 30 | not run | not run | 8 | 2 ms / 5 ms | leak 30, (p(1), {2,…,11}) ✓✓ |
| 12 | 60 | not run | not run | 10 | 2 ms / 8 ms | leak 60, (p(1), {2,…,13}) ✓✓ |
| 15 | 105 | not run | not run | 9 | 3 ms / 17 ms | leak 105, (p(1), {2,…,16}) ✓✓ |
| 20 | 420 | not run | not run | 13 | 6 ms / 45 ms | leak 420, (p(1), {2,…,21}) ✓✓ |
| 25 | 1260 | not run | not run | 17 | 8 ms / 107 ms | leak 1260, (p(1), {2,…,26}) ✓✓ |
| 30 | 4620 | not run | not run | 17 | 22 ms / 248 ms | leak 4620, (p(1), {2,…,31}) ✓✓ |
| 40 | 27720 | not run | not run | 22 | 107 ms / 1.1 s | leak 27720, (p(1), {2,…,41}) ✓✓ |

- **How naive fails.**
  - *(corrected)* On L3 the canonical forms take the time, not the compositions. In a 151 s profile of L3(7), compositions took 1.4 s and canonical forms 146 s; at k = 6 a composite composes in 0.3 s and normalises in 20 s, and at k = 7 (5040 orderings over about 131k rows) the canonical form had not returned after 270 s. test/slow.mjs on L3(7) and L3(8) was killed 120 s past its 900 s budget, inside such a step. A separate 150–200 s run on L3(7) reached level 7 with 28 orbits.
  - On L1 the tables are small, but the k killed atoms are interchangeable. Both canonical forms try about k! orderings: the old one gives up as inexact at k = 8, and canon2.js passes its 2 M limit at k = 10.
  - Either way, naive must create 1 + e(e−1)/2 orbits.

## 2. Where neither test helps

The host ran with the tests on every new record. The last column gives, per record, why the tests did not fire, or that they fired.

| input | ℓ′ | naive (host) | what the tests said, per record |
| --- | --- | --- | --- |
| cycle(3) | 3 | trap at level 3, 13 orbits, 8 ms | X and Y in different orbits: 9; fired P: 1 |
| cycle(4) | 4 | trap at level 4, 29 orbits, 22 ms | X and Y in different orbits: 24; fired P: 1 |
| cycle(5) | 5 | trap at level 5, 56 orbits, 36 ms | X and Y in different orbits: 50; fired P: 1 |
| cycle(6) | 6 | trap at level 6, 97 orbits, 43 ms | X and Y in different orbits: 90; fired P: 1 |
| Pm(2) | 2 | trap at level 2, 3 orbits, 16 ms | low: a generic point loses a fresh atom: 2 |
| N3(1, 3) | 9 | trap at level 9, 374 orbits, 104 ms | P: f^N acts canonically: 2; low: f† is not onto: 371 |
| N3(2, 3) | 18 | trap at level 18, 11154 orbits, 3.0 s | P: f^N acts canonically: 5; low: f† is not onto: 11148 |
| Pm(3) | 6 | open (time 300 s) at level 3, 454 orbits, 300 s | low: a generic point loses a fresh atom: 453 |
| clock(3, 3) | 9 | open (time 300 s) at level 3, 332 orbits, 300 s | low: a generic point loses a fresh atom: 331 |

- **Cycle of equivariant objects.** The generators join p objects in p different orbits, so T (which needs Y = X^π) never applies. The first endomorphism has length p; P fires there, at the same level as naive.
- **P_m.** Every generator is low: a generic register point (b; t) with t ≠ c falls to (b; init). So no f† exists, and the length m! is the transient of Φ, a self-map of Sym(m) that the rules list explicitly.
- **Clock machine.** Its generators are low as well: generic R-points fall to D, and Cl-points to R(b; c). The length P² is a counter running on 1-dimensional points.
- **N3.** β_b is low, since its generic label map G is not injective. So the top morphisms are the powers of α, and α^N = id ("P: f^N acts canonically"). The length pq² comes from the phase of β against α on 1-dimensional points of lower degree.

## 3. Soundness and reach

The host ran with naive's search and the tests on every new record, until naive's own verdict or the limits maxLen 12, maxOrbits 20,000 and 30 s. "Levels earlier" is naive's level minus the level of the first firing. The f† cross-check compares lib.dagger with nominal.js's dagOf (order, and identity iff SEMI? passes) on every record with |X†| ≤ 720.

| inputs | naive: closed / trap or leak / open | a test fired | first firing: P / T / TP | levels earlier than naive: 0 / 1 / 2+ | fired where naive closed | wrong outputs | f† cross-checks (mismatches) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| library (14) | 8 / 6 / 0 | 4 | 3 / 1 / 0 | 3 / 1 / 0 | 0 | 0 | 159 (0) |
| monoid seeds 1–150 (150) | 51 / 96 / 3 | 72 | 72 / 0 / 0 | 70 / 2 / 0 | 0 | 0 | 43422 (0) |
| category seeds 1–150 (149 + 1 no draw) | 78 / 70 / 1 | 55 | 48 / 7 / 0 | 40 / 15 / 0 | 0 | 0 | 4664 (0) |
| kill-or-mirror (200) | 43 / 153 / 4 | 28 | 28 / 0 / 0 | 14 / 14 / 0 | 0 | 0 | 13958 (0) |

- **Soundness.** No test fired on an input that naive closes, nor on a kill-or-mirror system that the solver proves orbit-finite. No output failed Definition 5 or the concrete check, and there was no f† mismatch.
- **Firings in all**, counting every record: library P 4, T 1; monoid P 76; category P 62, T 7; kill-or-mirror P 47.
- **Why the tests missed naive's trap**, on inputs where naive found one and no test fired. Here "low" means that a generic point loses a fresh atom, "not onto" means that f† is not onto, and "canonical" means that f^N acts canonically.

  | set | low | not onto | canonical |
  | --- | --- | --- | --- |
  | library | 0 | 0 | 2 (lift1, lift2: the trap is in a lower dimension) |
  | monoid | 16 | 4 | 4 |
  | category | 8 | 6 | 1 |
  | kill-or-mirror | 125 | 0 | 0 |

- **Reach.** Random traps are short. 86 of the 96 monoid traps are generators (exactly the draws where random.js flags a generator as a trap or leak; the calculator's Random panel skips these); on the kill-or-mirror systems ℓ′ ≤ 6. *(corrected)* No firing was more than one level early; this is observed, not implied by ℓ′ ≤ 6.
  - P is early when f² is the trap and f is not (N = 2; once N = 3).
  - T is early on the 7 category seeds of the t_ab kind, as on the library's tab: it fires at level 2, naive at level 3.

## 4. One level down: the engine's recursion (optional)

*(corrected)* The last step of the engine's recursion is Lemma 14 **Step 1** (the P kind of step), at a GC node; T (Step 2) does not fire there. The recursion was run as it stands rather than as a separate test.
- §7 builds Γ′, then §6, §5's rounds and §4's GC run, and Lemma 14 fires at a GC node.
- Claim 25 then carries the trap up to Σ.
- The engine was run to the end, with its re-check and concrete check.

| input | ℓ′ | engine: verdict, last step, word length | engine: compositions, records, time | naive: test/slow.mjs | naive: host |
| --- | --- | --- | --- | --- | --- |
| N3(1, 3) | 9 | trap, claim25, 12 | 94, 84, 46 ms | — | trap at level 9, 374 orbits, 104 ms |
| N3(2, 3) | 18 | trap, claim25, 24 | 106, 162, 88 ms | trap at level 18, 11154 orbits, 2.8 s | trap at level 18, 11154 orbits, 3.7 s |
| N3(2, 5) | 50 | trap, claim25, 60 | 213, 365, 123 ms | trap at level 50, 278219 orbits, 84 s | trap at level 50, 278219 orbits, 114 s |
| N3(3, 4) | 48 | trap, claim25, 60 | 171, 446, 127 ms | — | trap at level 48, 183138 orbits, 68 s |
| N3(3, 5) | 75 | trap, claim25, 90 | 233, 655, 138 ms | trap at level 75, 599384 orbits, 198 s | — |
| N3(3, 7) | 147 | trap, claim25, 168 | 384, 1193, 258 ms | out of memory (12 GB heap) after 284 s | — |
| N3(4, 9) | 324 | trap, claim25, 360 | 607, 3097, 538 ms | — | — |
| cycle(3) | 3 | leak, lemma14, 3 | 26, 27, 13 ms | — | trap at level 3, 13 orbits, 8 ms |
| cycle(4) | 4 | leak, lemma14, 4 | 70, 51, 35 ms | — | trap at level 4, 29 orbits, 22 ms |
| cycle(5) | 5 | leak, lemma14, 5 | 157, 88, 34 ms | — | trap at level 5, 56 orbits, 36 ms |
| cycle(6) | 6 | leak, lemma14, 6 | 308, 141, 224 ms | — | trap at level 6, 97 orbits, 43 ms |
| Pm(2) | 2 | trap, claim25, 3 | 2445, 929, 208 ms | — | trap at level 2, 3 orbits, 16 ms |
| Pm(3) | 6 | trap, claim25, 7 | 109586, 31324, 9.6 s | open (time 900 s) at level 4, 1259 orbits, 900 s | open (time 900 s) at level 4, 827 orbits, 900 s |
| clock(3, 3) | 9 | trap, claim25, 12 | 631737, 34302, 125 s | — | open (time 900 s) at level 3, 486 orbits, 900 s |
| L1(3) | 3 | leak, lemma14, 3 | 694, 410, 53 ms | leak at level 3, 5 orbits, 10 ms | trap at level 3, 5 orbits, 6 ms |
| L1(5) | 6 | leak, lemma14, 6 | 124279, 67484, 10 s | leak at level 6, 17 orbits, 105 ms | trap at level 6, 17 orbits, 42 ms |
| L1(7) | 12 | open (nominalisation would make up to 25401600 generator orbits (limit 100000)) | 0, 0, 1 ms | open (inexact old canonical form) at level 8, 36 orbits, 6.4 s | open (canonical form over 17 atoms: more than 2000000 serializations) at level 10, 55 orbits, 77 s |
| L3(3) | 3 | leak, lemma14, 3 | 10, 11, 10 ms | leak at level 3, 5 orbits, 5 ms | — |
| L3(5) | 6 | leak, lemma14, 6 | 53, 26, 5.2 s | leak at level 6, 17 orbits, 327 ms | trap at level 6, 17 orbits, 1.0 s |
| L3(7) | 12 | open (budget 300 s; the step in progress ended at 348 s) | 75, 29, 348 s | killed after 1020 s: a single step ran more than 120 s past the 900 s budget | killed after 1020 s: a single step ran more than 120 s past the 900 s budget |

- **N3: yes, early and far cheaper.** ⟨α⟩ closes with lcm(p, q) orbits, and Γ′'s letters are the composites α^i β restricted to images. Inside Γ′'s top part, Lemma 14 Step 1 fires after a few levels.
  - So the clock α^{pq−1} is one letter of Γ′. The trap's word over Σ has length pq(q + 1) = ℓ′ + pq on every N3 run.
  - Naive must instead saturate to level pq². Its orbits grow by a factor 54 from ℓ′ = 18 to ℓ′ = 75. *(corrected)* Over the same range the engine's table work (compositions plus Γ′'s restrictions) grows by about 4.0, its records by 4.0 and its time by 2.9; the reported 2.2 counted compositions only.
- **P_3 and the clock machine (3, 3): yes.** The engine needs 10⁵–10⁶ compositions; after 900 s naive is still on level 4 of 6, resp. 3 of 9.
  - Here compositions are not a fair unit. On the clock machine naive made 35,766 compositions in 900 s (25 ms each on average), and the engine 631,737 in 125 s (0.2 ms each).
- **L1, L3, the cycle and P_2: no.** There T and P, or naive, are cheaper (cycle(5) is a tie). On L1(7) the engine stops at §6's nominalisation limit, since Σ~ would have up to 25 M generator orbits.

## Files

All under code/research/. They run against the snapshot in code/src and code/test.

| file | content |
| --- | --- |
| lib.mjs | the host saturation; the tests (`tests`: P, T, TP); `dagger` (f† without X†); `twisted` (repeated squaring); `confirm` (Definition 5 on concrete atoms) |
| families.mjs | DSL text for L1, L3, the cycle, P_m, N3 and the clock machine |
| exp1.mjs, drive1.mjs | part 1 (modes slow, naive, tests) |
| exp2.mjs, drive2.mjs | part 2 (the tests' reasons per record), and the engine runs |
| exp3.mjs, summ3.mjs, cmpkill.mjs, gen_randkill.py | part 3; the kill-or-mirror systems come from randkill.py's own generator, with ℓ, ℓ′ from trapsolver.py |
| engine-run.mjs | part 4 |
| tables.mjs, report.tmpl.md, fill.mjs | the tables above, from out/*.jsonl; `node fill.mjs` rewrites ../REPORT.md |
| out/ | raw results, one JSON line per run |
