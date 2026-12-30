# "Which automata are monoids? Those that exile no one": a write-up from scratch (2026-12-29)

`Exiles.tex` / `Exiles.pdf` (14 pages, every section on a new page): a self-contained proof that, for an equivariant orbit-finite set Σ of morphisms, ⟨Σ⟩ is orbit-finite iff it has no exile.
The user asked Claude to rethink notation, proof, structure and narrative. It replaces nothing: MT26, MT26-s4 and MT26-s4-F are untouched.
Proofs checked by Claude only. The user read the first version and gave 13 suggestions; the second version (same day) has them:
S and T for finite sets of atoms, size (r, d), O^(n) for independent copies, T \ind X instead of "T outside supp(X)", the running example `[a := b]` (move a value into the free variable; `go_ab` in `checks/`) instead of the sliding hole,
a rewritten proof of Lemma 13, and more pictures.

## The proof

By contradiction, with a counterexample of smallest dimension: Σ ⇝ Δ ⇝ Δ′, where Δ′ is a counterexample of smaller dimension.

1. **Σ ⇝ Δ (§3).** Size = (dim, deg), where deg(X) is the number of points that contain a given set T of dim(X) fresh atoms (not the Morley degree).
   The largest size of an image, among morphisms of length n, stops dropping at some length N. Cut long shortest paths into pieces of length N and restrict to images: this is Δ₀.
   Δ ⊆ Δ₀ has as few orbits as possible with ⟨Δ⟩ orbit-infinite. So all maps are bijective on generic points, and everything has a way back.
2. **Almost equal (§4).** f ≡ f′ if they agree on X_T for fresh T. "No exile" is used directly only once, in Lemma 12: if f ≡ id, then f fixes X_T for every T outside supp(X).
   With ways back, Lemma 13: h ≡ h′ : X → Z agree on X_T for every T outside supp(X) ∪ supp(Z).
3. **Δ ⇝ Δ′ (§5).** x is settled for Z if xh = xh′ for all h ≡ h′ : X → Z. Collapse the settled points: X/Z has smaller dimension, still no exile, and is still orbit-infinite.

## Compared with MT26-s4-F (26 pages)

- Gone: the split into top and low generators, germ tags, "semi-canonical", the separate ways-back lemma, the Transfer Lemma, the induction on (dimension, Morley degree) with its base case, the monoid warm-up, the appendix, #-notation.
- Also absent: the quick tests, Σ^{≤n} = Σ^{≤n+1} as part of the theorem, the call graph, most examples (e.g. φ_ab, q_abc, t_ab), the open questions at the end, the acknowledgements.
- Conventions that differ: supp(f) is the support of (X, f, Y), not of the graph; objects are nonempty; deg is not the Morley degree; f *exiles* x over S (an exile is no longer a pair (x, A)).
- Price: a proof by contradiction. Decidability follows (§2), but the proof does not build ⟨Σ⟩, or an exile, step by step.

## Checks

- Three rounds of review by independent agents: on the proof before it was written up (with a different §3), on the first version, and on what changed in the second version.
  No false step was found in the last two rounds; their remarks are applied, and those last small edits were only reread by Claude.
- Random tests, in `checks/`, with no counterexample to any step tested.
  - `sec3.py SEED SECONDS`: sizes, N, Δ₀, Δ, ways back, Lemmas 12 and 13. 5089 random Σ of dimension ≤ 2: 2053 saturated without an exile, 2929 had an exile, 107 undecided within the budget. 50 of those 107 were then followed up, and agree with the theorem.
  - `claim7.py SEED SECONDS`: 1.4 million triples (f, x, A). The bound k − 1 is sharp for k = 2, ..., 8.
  - `t2.py SEED SECONDS`: §5 on random orbit-finite ⟨Δ⟩. `examples.py`: the examples of the text. `selftest.py SEED SECONDS`: the library itself.
- Not tested: dimension ≥ 3; Claim 18 for a Δ that comes from some Σ. An orbit-infinite ⟨Δ⟩ without exile cannot be tested, as there is none.
