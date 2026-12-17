# Can the MT26 proof decide orbit-infiniteness faster than naive saturation?

Date 2026-12-17. Faithfulness to the text is set aside (the user, 2026-12-17): every trick below is sound and names the lemma it comes from. Only the orbit-infinite case is studied. Lemma and claim numbers are those of claude/v5/MT26.tex.

**Answer.**
- **At the top, T and P beat naive when the trap's length is the order of a permutation that f† or the rebasing π sees.** On L1(K) and L3(d) that order is e = ord σ = g(K) or g(d), the trap's length.
  - T and P fire at the generator, after at most 22 compositions of tables no larger than the generator's. At e = 27,720 (K, d = 40) this takes 0.11 s, plus 1.1 s to check the word of length e on concrete atoms.
  - Naive must first create 1 + e(e−1)/2 orbits (proved). Since e = g(K) grows superpolynomially, naive is superpolynomially worse in K and d.
  - Measured: naive finishes only for e ≤ 6. At e = 12 (K, d = 7) it is still open after 900 s.
- **Elsewhere, at the top, they rarely help.** Random traps are short: a test fired on 159 of the 513 random and library inputs, and at most one level before naive (on 32 of them).
  - They do not help on P_m, the clock machine or N3, because the generators are low or f^N acts canonically.
  - On the cycle of objects, P fires at the same level as naive.
- **One level down, the proof wins where T and P cannot.** The calculator's engine (§7 → Γ′ → §6 → §5 → §4, then Lemma 14 at a GC node, then Claim 25 up to Σ) wins on N3, P_3 and the clock machine.
  - N3(3, 5), ℓ′ = 75: 233 compositions and 0.14 s, against naive's 599,384 orbits and 198 s.
  - N3(3, 7), ℓ′ = 147: 0.26 s, against naive out of memory (12 GB) after 284 s.
  - N3(4, 9), ℓ′ = 324: 0.54 s.
  - P_3: 9.6 s, against naive still open at 900 s at level 4 of 6.
  - The clock machine (3, 3): 125 s, against naive CLOCKNAIVE.
  - On N3 the measured gap grows polynomially in ℓ′. It is not shown to be superpolynomial.
  - On L1, L3, the cycle and P_2, the engine is slower than naive.
- **No soundness failure.** No test fired on an input that naive closes. Every output passed Definition 5 and the concrete check, and every f† cross-check agreed.

**What each comparison is against.**
- **naive** is test/slow.mjs: Σ, Σ^≤2, … saturated over orbits on the frozen old engine, with a trap or leak search at each new endomorphism. Its limits were lifted, except time.
- **host** is the same loop on the calculator's engine, src/ (research/lib.mjs `host`); it carries T and P.
  - Its orbit counts per level equal naive's wherever both finished: L1 and L3 for e ≤ 6, N3(2, 3) and N3(2, 5).
  - Its verdicts agree with report 4's exact solver (trap-length-gap/scripts/4/trapsolver.py) on every kill-or-mirror system that it finished. On the 153 orbit-infinite ones, its level equals ℓ′.
- **engine** is src/engine.js, the proof run as a recursion (part 4).
- **Costs** are compositions, the unit of both naive and the tests, and orbits; both counts are exact. Times are wall-clock on one core of a shared machine (Apple silicon, Node 24).

## The tests (proved)

Let f : X → Y be in ⟨Σ⟩, with X and Y strong and in one orbit, and dim X ≥ 1. Let Y = X^π, where π = β on supp X with its chains closed into cycles (as in engine.js), and let e = ord π. Assume μ(Xf) = μ(X). Then Σ′ = Orbit_∅(f) is top and its objects are strong, so §4–5 apply inside ⟨Σ′⟩ ⊆ ⟨Σ⟩.

- f† is a surjection of the finite set X† = Y† onto itself (Claim 18, and Lemma 19's invariance), so it is a permutation. Let N = ord(f†).
- h_k = f f^π ⋯ f^{π^{k−1}} has h_k† = (f†)^k (Lemma 19). So h_N is dagger-trivial, and every morphism of ⟨Orbit_∅(h_N)⟩ acts semi-canonically (Claim 20).
- **P** (f an endomorphism, π = id). If f^N moves some x ∈ #_∅ X, then f^N is a trap or a leak witnessed by (x, supp X) (Lemma 14, Step 1).
- **T** (N = 1, X ≠ Y). Suppose f does not act canonically, say x f ≠ x^{X→Y} with x ∈ #_{supp Y} X. Then ψ = g_B f is a trap or a leak witnessed by (x^{X→Y}, supp Y), where g = f^π ⋯ f^{π^{e−1}} (Lemma 14, Step 2, then Step 1).
- **TP** (X ≠ Y, N > 1). Apply Step 1 to h_N if X^{π^N} = X, and Step 2 with π^N otherwise. It never fired on any input.
- **Repeated squaring.** h_{a+b} = h_a (h_b)^{π^a}, so h_k costs at most 2⌊log₂ k⌋ compositions; T adds at most 2⌊log₂(e−1)⌋ + 1 for g and ψ.
  - π permutes supp X ∪ supp Y and fixes every other atom, so every copy f^{π^s}, and every h_k, is supported by supp f: the tables never grow.
- **N without listing X†.** Let x_1, …, x_deg be the top keys of X. f† sends (x_i, a⃗) to (x_{j(i)}, ρ_i ∘ a⃗), where ρ_i ∈ Sym(r) renames the fresh atoms of x_i f.
  - Then N = lcm, over the cycles of j, of L · min{k : H^k ∈ G}. Here L is the cycle's length, H the product of the ρ_i around it, and G the variable permutations fixing its first key.
  - This takes deg(X) evaluations of f. It agrees with nominal.js's explicit X† (dagOf) on every record where both ran (part 3).
- **Checks.** Every firing is checked against Definition 5 directly (nominal.js), and on concrete atoms with concrete.js's evaluator. So soundness does not rest on the argument above.

**L1 and L3 (proved).** The composites of length n < e are classified by the set B of atoms they kill, with 1 ≤ |B| ≤ n, and all of them are new. So naive creates exactly 1 + e(e−1)/2 orbits and about e³/6 compositions before level e, where the first trap appears (q2-q3 note). The measured level counts are 1, 1, 2, …, e−1.
- On L3, X† ≅ Sym(d) (the enumerations of a generic tuple) and f_b† is σ acting on them, so N = ord σ = e. f_b^e kills the tuples containing b and fixes #_{b} X, so P fires at the generator.
- On L1, X† is one point, so f† = id. g_{c,b} sends b to ⊥ ≠ b^{X→Y}, π = σ on C, and e = ord σ. So T fires at the generator.
- With e = g(K) = exp((1 + o(1))√(K ln K)), naive's e(e−1)/2 orbits are superpolynomial in K, against O(log e) = O(√(K log K)) compositions for T and P.
- **Caveat.** The certificate as a word over Σ still has e letters; the concrete check reads it in time linear in e.

## 1. L1(K) and L3(d) (measured)

σ is a product of cycles of prime-power lengths of largest order, so e = g(K) or g(d) (research/families.mjs `landauPerm`). L1's ordered tag c is carried by the path edges T(c_1, c_2), …, T(c_{K−1}, c_K), which make O_c strong. This category is isomorphic to the note's.

- **naive**: verdict, level (for an open run, the level in progress), orbits, time. The budget was 900 s. The trap is both a trap and a leak; each program prints the label it checks first.
- **T, P**: compositions, then time for the table part and for the concrete check of the word, then the trap.
- ✓✓ means that Definition 5 (nominal.js) and the concrete check both pass.

TABLE1

- **How naive fails.**
  - On L3, the composite that kills k atoms has Σ_j C(d, j)·k!/(k−j)! rows: 5.5 M for d = 7, k = 11. test/slow.mjs on L3(7) and L3(8) did not return from one composition within 120 s past its 900 s budget. A separate 200 s run on L3(7) reached level 7 with 28 orbits.
  - On L1 the tables are small, but the k killed atoms are interchangeable. Both canonical forms try about k! orderings: the old one gives up as inexact at k = 8, and canon2.js passes its 2 M limit at k = 10.
  - Either way, naive must create 1 + e(e−1)/2 orbits.

## 2. Where neither test helps

The host ran with the tests on every new record. The last column gives, per record, why the tests did not fire, or that they fired.

PART2

- **Cycle of equivariant objects.** The generators join p objects in p different orbits, so T (which needs Y = X^π) never applies. The first endomorphism has length p; P fires there, at the same level as naive.
- **P_m.** Every generator is low: a generic register point (b; t) with t ≠ c falls to (b; init). So no f† exists, and the length m! is the transient of Φ, a self-map of Sym(m) that the rules list explicitly.
- **Clock machine.** Its generators are low as well: generic R- and Cl-points fall to D. The length P² is a counter running on 1-dimensional points.
- **N3.** β_b is low, since its generic label map G is not injective. So the top morphisms are the powers of α, and α^N = id ("P: f^N acts canonically"). The length pq² comes from the phase of β against α on 1-dimensional points of lower degree.

## 3. Soundness and reach

The host ran with naive's search and the tests on every new record, until naive's own verdict or the limits maxLen 12, maxOrbits 20,000 and 30 s. "Levels earlier" is naive's level minus the level of the first firing. The f† cross-check compares lib.dagger with nominal.js's dagOf (order, and identity iff SEMI? passes) on every record with |X†| ≤ 720.

TABLE3

- **Soundness.** No test fired on an input that naive closes, nor on a kill-or-mirror system that the solver proves orbit-finite. No output failed Definition 5 or the concrete check, and there was no f† mismatch.
- **Firings in all**, counting every record: library P 4, T 1; monoid P 76; category P 62, T 7; kill-or-mirror P 47.
- **Why the tests missed naive's trap**, on inputs where naive found one and no test fired. Here "low" means that a generic point loses a fresh atom, "not onto" means that f† is not onto, and "canonical" means that f^N acts canonically.

  | set | low | not onto | canonical |
  | --- | --- | --- | --- |
  | library | 0 | 0 | 2 (lift1, lift2: the trap is in a lower dimension) |
  | monoid | 16 | 4 | 4 |
  | category | 8 | 6 | 1 |
  | kill-or-mirror | 125 | 0 | 0 |

- **Reach.** Random traps are short. 86 of the 96 monoid traps are generators; on the kill-or-mirror systems ℓ′ ≤ 6. So a firing can be at most one level early.
  - P is early when f² is the trap and f is not (N = 2; once N = 3).
  - T is early on the 7 category seeds of the t_ab kind, as on the library's tab: it fires at level 2, naive at level 3.

## 4. One level down: the engine's recursion (optional)

T one level down is the last step of the engine's recursion, which was run as it stands rather than as a separate test.
- §7 builds Γ′, then §6, §5's rounds and §4's GC run, and Lemma 14 fires at a GC node.
- Claim 25 then carries the trap up to Σ.
- The engine was run to the end, with its re-check and concrete check.

TABLE4

- **N3: yes, early and far cheaper.** ⟨α⟩ closes with lcm(p, q) orbits, and Γ′'s letters are the composites α^i β restricted to images. Inside Γ′'s top part, Lemma 14 Step 1 fires after a few levels.
  - So the clock α^{pq−1} is one letter of Γ′. The trap's word over Σ has length pq(q + 1) = ℓ′ + pq on every N3 run.
  - Naive must instead saturate to level pq². Its orbits grow by a factor 54 from ℓ′ = 18 to ℓ′ = 75, while the engine's compositions grow by a factor 2.2.
- **P_3 and the clock machine (3, 3): yes.** The engine needs 10⁵–10⁶ compositions; after 900 s naive is still on level 4 of 6, resp. CLOCKLEVEL of 9.
  - Here compositions are not a fair unit. On the clock machine naive made 35,766 compositions in 900 s (25 ms each on average), and the engine 631,737 in 125 s (0.2 ms each).
- **L1, L3, the cycle and P_2: no.** There T and P, or naive, are cheaper. On L1(7) the engine stops at §6's nominalisation limit, since Σ~ would have up to 25 M generator orbits.

## Files

All under /private/tmp/claude-501/s/760123997835/scratchpad/fast/research/.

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
