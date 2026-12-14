# Brief: a more natural quotient for §4.1 of MT26

**Do not modify** `claude/v5/MT26.tex` or anything else in `claude/v5/` or `original/`.
Write only your own report file in `claude/quotient-alternatives/`.

## Where to read
`claude/v5/MT26.tex` (compiled numbering is used below):
- lines 146–157: setting (right actions: `x f`; `f g` = first f then g; ⟨Σ⟩ = composites).
- lines 160–592: preliminaries: Orbit_A(x), supp_A(x) = supp(x) \ A, dim, #_B X (B-generic points),
  the Morley's μ = (dim, deg), "generically fixes", the Fixing Lemma (a)–(d).
- lines 595–788: traps, leaks (Def 5), Lemma 6 (trap/leak ⇒ orbit-infinite), Transfer Lemma.
- lines 793–872: the induction (IH: Theorem 7 for all Σ' with μ(Σ') < (r, d)).
- lines 875–1031: strong sets, rebasing x^{X→Y} (Def 8, Lemma 9), "acts canonically".
- **lines 1033–1575: §4.1, the target.** Construction X/Z, f/Z, Δ' (lines 1041–1110);
  Claim 10 (μ(Δ') < (r,d)), **Claim 11** (⟨Δ'⟩ trapless and leakless, lines 1141–1432),
  **Claim 12** (⟨Δ'⟩ orbit-finite ⇒ ⟨Δ⟩ orbit-finite, lines 1436–1562), Lemma 13.
- lines 1578–1729: §4.2 (semi-canonical ⇒ canonical), to see how §4.1 is used.
- The original notes, for comparison only: `original/MT26.tex` (its quotient section).

## The task (from the user)
Investigate whether there is a more natural "quotient" construction: keep **exactly the
assumptions of §4.1** (Δ nonempty, equivariant, orbit-finite, μ(Δ) = (r, d) ≥ (1, 1),
⟨Δ⟩ trapless and leakless, objects strong and in a single orbit, every morphism of ⟨Δ⟩
acts canonically), and the same goal (Lemma 13: ⟨Δ⟩ is orbit-finite, using the IH once),
but a possibly different construction Δ' that makes **Claims 11 and 12 easier**.
Δ' must still be an equivariant orbit-finite set of morphisms (functions between
orbit-finite sets) with μ(Δ') < (r, d), so that the IH (Theorem 7) applies to it.
(Anything else that achieves Lemma 13 with less work also counts.)

## Observations already made (verify them; do not just trust them)
- **O1 (functorial on paths ending at the tag).** For generators X_{i-1} →f_i X_i,
  (f_1/Z)⋯(f_n/Z) = (f_1⋯f_n)/Z whenever X_n = Z.
  Reason: if x f_1⋯f_j ∈ #_{supp Z} X_j, the suffix f_{j+1}⋯f_n : X_j → Z acts
  canonically, so x f_1⋯f_n = (x f_1⋯f_j)^{X_j→Z} ∈ #_∅ Z, which Z/Z also collapses.
  In general only the lax version holds: (f_1/Z)⋯(f_n/Z)(⌜x⌝) ∈ {(f_1⋯f_n)/Z(⌜x⌝), ⌜⊥⌝}.
- **O2 (what functoriality would buy).** If h = f/Z for f = f_1⋯f_n : X_0 → X_0, Claim 11 is
  short: either ⌜x⌝h ≠ ⌜⊥⌝ (Transfer Lemma, as now), or x f ∈ #_{supp Z} X_0 ⊆ #_∅ X_0;
  then x f ≠ x, f generically fixes Orbit_A(x) (via h), and Orbit_A(x f) ⊆ #_∅ X_0 is
  fixed pointwise by the canonical endomorphism f, so f itself is a trap witnessed by (x, A).
- **O3 (strict functoriality fails).** Running example (margin note at line 976):
  with Z = L_{def}, the point (b, b') of L_{abc} is in #_{supp Z} L_{abc}, but
  q_{a'b'c'} (a' = b) sends it to the special point (a', c') of L_{a'b'c'}, not generic.
  So (f_i/Z)(f_{i+1}/Z) ≠ (f_i f_{i+1})/Z in general, which is why Claim 11 has its
  hard case (⌜x⌝h = ⌜⊥⌝) and Claim 12 has its exit sets.
- **O4.** Non-functoriality at step i+1 needs x ∈ #_{supp Z} X_i whose free atoms
  supp_{X_i}(x) meet supp(X_{i+1}); if the path never changes object, f/Z is functorial.

## What to deliver
A report `claude/quotient-alternatives/<your file>.md`, at most ~350 lines:
1. **Verdict first** (3–6 lines): is there a better construction along your angle? Yes / no /
   partial, and how much shorter Claims 11 and 12 become.
2. The construction(s), precisely, with Claim 10 (equivariant, orbit-finite, μ drops) checked.
3. Proofs (complete enough for a referee to check) of the new Claims 11 and 12, or the exact
   point where each attempt fails, with a concrete counterexample where one exists
   (the running example q_{abc}, or a small new one).
4. A comparison with the current proofs (length, number of tricks, what is reused).

Rigour matters more than breadth: a short, *checked* positive result or a clean impossibility
statement beats a list of untested ideas. Mark anything unverified as such.

Notation (the notes' conventions): atoms a, b, c; finite atom sets A, B, C; orbit-finite sets
X, Y, Z; points x, y, z; morphisms f, g, h; sets of morphisms Σ, Δ, Γ; permutations π, σ, τ.
Orbit_A(x), supp_A(x), #_B X, x^{X→Y}, μ = "the Morley's". Plain Unicode or LaTeX is fine;
avoid combining characters (no combining arrows over letters).
