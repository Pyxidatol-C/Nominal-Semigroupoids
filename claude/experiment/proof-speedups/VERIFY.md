# Verification of REPORT.md (2026-12-17)

Four independent checkers, each told to refute, then a critic over their results. Their scripts are in verify/. Every correction is applied in REPORT.md and marked *(corrected)* there.

## What holds

- **Soundness of T and P, against MT26.tex.**
  - Claim 18 and Lemma 19 make f† a permutation of X†.
  - Every composite of conjugates of h_N is dagger-trivial, hence acts semi-canonically by Claim 20.
  - Lemma 14's Steps 1 and 2 then apply as stated, with the witnesses the report gives.
  - The order formula for N was checked by an independent brute force on 1533 cases. That brute force catches a reversed-product mutant.
  - Repeated squaring equals sequential composition for k = 1..64, and the support never grows.
  - TP fires correctly on four constructed inputs.
  - Script folder: verify/math.
- **L1 and L3.**
  - Landau's g(n) was checked by brute force over partitions.
  - Naive meets 1 + e(e−1)/2 orbits before level e. This was checked three ways: by the proof, by an independent orbit count, and by naive's runs.
  - A brute force finds no trap or leak shorter than e for e ≤ 6.
  - An independent Python checker, written from the note's definitions, confirms the certificates of T and P at d, K = 5, 7, 12 and 40.
  - Script folder: verify/l1l3.
- **The engine on N3, P_3 and the clock machine.**
  - Verdicts, steps, word lengths, composition counts and record counts reproduce exactly.
  - Independent checkers confirm that every engine word is a trap under Definition 5, and they reject mutated words.
  - ℓ′ was confirmed by trapsolver.py and by an earlier review's refsolvers.
  - The naive runs reproduce:
    - N3(2, 5): level 50, 278,219 orbits;
    - N3(3, 5): level 75, 599,384 orbits;
    - N3(3, 7): out of memory at 12 GB.
  - Script folder: verify/engine.
- **The data.**
  - Every table matches the raw out/*.jsonl.
  - The random inputs regenerate byte for byte.
  - Six firings, re-run alone, pass nominal.js, concrete.js and verify.js.

## What was corrected

- **The headline condition for T and P.** A dagger of order equal to the trap length is not enough by itself (verify/critic/ce1.mjs). The trap must be f^N, or ψ, for an early record.
- **Naive at e = 12.** It fails on canonical-form limits, whose cost is about k! for k interchangeable killed atoms, not on the orbit count, which is only 67 there.
  - L1(7) stops on a limit, not on time.
  - On L3 the canonical forms take about 97% of the time; the compositions do not.
- **The engine wins by Lemma 14 Step 1 at a GC node, not by T.**
- **The engine's cost on N3 grows about 4.0× from ℓ′ = 18 to ℓ′ = 75, not 2.2×.** The 2.2 left out Γ′'s restrictions. Naive's orbits grow 54× over the same range.
- **Naive's trap is a shortest one; the engine's is not.**
- **The f† cross-check against dagOf is mostly vacuous.** In 98.6% of comparisons both sides report "not a permutation". The independent brute force is the real evidence.
- **102 of the 159 firings on random inputs are on draws where a generator is itself a trap.**
- **"At most one level early" is an observation, not a consequence of ℓ′ ≤ 6.**
- **Small wording fixes:**
  - the L1 isomorphism holds as categories;
  - the clock's Cl-points fall to R(b; c);
  - the old canonical form's 7! cap cannot be lifted;
  - the 12 GB heap is a self-imposed limit.

## Not rerun

The 900 s naive endpoints on P_3 and clock(3, 3). The 200 s reruns agree with the raw data.
