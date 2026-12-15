# Brief: close the gap between the upper and lower bounds on shortest traps

**Write only your own report and scripts** (paths are in your task). Do not modify anything else; in particular, do not touch `claude/v5/`, where the author is editing.

## Read first

- `claude/experiment/q2-q3-shortest-traps.md`: the current bounds, the Shortening Lemma with its proof, the lower-bound examples L1, L3 and C, and the gap table. **This is the starting point.**
- `claude/v5/MT26.tex` §1–§2 (search for `\section{Preliminaries}` and `\section{Traps and leaks`): definitions of Orbit_A(x), supp_A, dim, #_B (generic points), the Morley's μ = (dim, deg), "generically fixes", the Fixing Lemma, traps and leaks.
- `claude/experiment/q1-leaks-redundant.md`: a leak yields a trap (composite of conjugate copies), so ⟨Σ⟩ is orbit-finite iff it is trapless.
- `claude/experiment/search/`: an exact orbit-enumeration engine (`symb.py`, see its README) that also finds the shortest "pump" (= trap or leak) by BFS over orbits of ⟨Σ⟩. Its limit: it stops when supports exceed a threshold T, so it cannot certify long shortest traps.

## Setting and notation (as in v5)

Equality atoms 𝔸. Finite sets of atoms are A, B, C (the q2-q3 note still writes S, T; Gen_T there is #_T). Right actions: x f, and f g = first f, then g. Σ is an equivariant orbit-finite set of morphisms; ⟨Σ⟩ is the category of its composites (and identities). A **monoid** is the case of one equivariant object Q, i.e. Σ ⊆ (Q → Q).

- Orbit_A(x) = {x^π : π ∈ Aut_A(𝔸)}; supp_A(x) = supp(x) ∖ A.
- #_B X = the points x of X with supp_X(x) ∩ B = ∅ (generic points fresh for B); dim X = max |supp_X(x)|.
- f : X → X **generically fixes** Orbit_A(x) if f fixes every point of #_{supp(f)} Orbit_A(x). By the Fixing Lemma (a), equivalently: f fixes *some* point of #_B Orbit_A(x) for *some* finite B ⊇ supp(f).
- **Trap** witnessed by (x, A), with A ⊇ supp(X) finite: f generically fixes Orbit_A(x), x f ≠ x, and f generically fixes Orbit_A(x f).
- **Leak** witnessed by (x, A): f generically fixes Orbit_A(x), and some atom of supp_A(x) is missing from supp(x f).
- v5's margin remark at Lemma 6: a witness (x, A) for f can be replaced by (x, A ∩ supp(f)).

## The quantity

For orbit-infinite ⟨Σ⟩ let ℓ(Σ) = the least j such that some composite f_1 ⋯ f_j of generators is a trap, and ℓ′(Σ) the same for "trap or leak" (so ℓ′ ≤ ℓ).

Parameters: d = max dim of an object; n = number of orbits of E = {(Z, z) : Z an object, z ∈ Z} (for a monoid: the number of orbits of Q); K = max |supp(X)| over objects (K = 0 for monoids).

Let M(n, d) = sup ℓ(Σ) over orbit-infinite monoids with these parameters, and M_K(n, d) the same over categories.

**Known** (details and proofs in q2-q3-shortest-traps.md):

| | lower bound | upper bound |
| --- | --- | --- |
| in d (fixed n) | M(2, d) ≥ ord(σ) up to Landau's g(d) = e^{(1+o(1))√(d ln d)} (L3) | M(n, d) ≤ n³ (3d+1)^{5d} = e^{O(d log d)} |
| in n (d = 1) | M(n, 1) ≥ (n−1)² (example C; explorer-checked only, **re-verify before relying on it**) | M(n, 1) ≤ n³ (up to constants) |
| in K (categories) | M_K(2, 1) ≥ g(K) (L1) | n³ (2K+4d+1)^{3K+5d} = e^{O(K log K)} |

Also: for a monoid with one top orbit and d = 1, ℓ′ = 1.

## Goal

Narrow any of the three gaps: better lower-bound constructions, better upper bounds, or exact answers for small parameters. The headline questions:

- **(D)** For fixed n, is log M(n, d) of order √(d log d) (permutation-like), d log d, or in between?
- **(N)** Is M(n, 1) of order n², n³, or in between?
- **(K)** The same as (D) for the object-support parameter K of categories.
- For each: does the answer change for ℓ′ (trap or leak)?

## Two observations (mine, unverified; check them before use)

**1. Shortest traps as shortest paths in a finite graph.** The Shortening Lemma suggests an exact algorithm. Fix a trap w = f_1 ⋯ f_j witnessed by (x, A), pick y_0 ∈ #_{T_0} Orbit_A(x) and z_0 ∈ #_{T_0} Orbit_A(xw) with T_0 = A ∪ ⋃ supp(f_i), and put R = supp(X) ∪ supp(xw) ∪ supp(y_0) ∪ supp(z_0).
- The run (X_t, x_t, y_t, z_t) is a walk in the finite graph whose nodes are the R-orbits of such quadruples. It starts at the R-orbit of (X, x, y_0, z_0) and ends at the singleton (X, xw, y_0, z_0).
- Each step applies a generator whose support avoids F = supp_A(y_0) ∪ supp_A(z_0).
- Conversely, any such walk ending with x_j ≠ x gives a trap, by Fixing Lemma (a): w fixes y_0 ∈ #_{supp(w)} Orbit_A(x) and z_0.
- So ℓ(Σ) is a shortest-path length in a graph of at most #(R-orbits) nodes. The upper bound is just the node count; any improvement must use the structure of this graph.

**2. The generic components are permutation-like.**
- Every atom of supp_A(y_0) lies in supp(y_t) for all t. It avoids every supp(f_i), so once it leaves it can never return, and y_j = y_0 contains it.
- So the free atoms of y_0 are carried injectively along the whole word. The same holds for z_0.
- If the components y and z alone mattered, the closing condition would be "the holonomy of a closed walk through the orbits is the identity permutation". That suggests bounds like poly(n) · g(d)^{O(1)}, i.e. Landau-type.
- The component x_t has no such rigidity: it can lose atoms and regain R-atoms through generator parameters. In example C the length (n−1)² comes from coupling the x-trajectory with the requirement that z's orbit is generically fixed. In L3 the length comes from the permutation part alone.
- My guess at the landscape: super-Landau lower bounds in d must exploit the x-component, perhaps as a counter through e^{Θ(d log d)} patterns that the closing condition forces. An improved upper bound must show that the x-component cannot be forced through that many states.

## Rules for the report

- **Start with a verdict paragraph**: what you established about which gap, with its status.
- **Label every claim** with one of:
  - PROVED, with a complete proof in the report;
  - COMPUTER-CHECKED, stating the script, the parameter range and the method;
  - CONJECTURE;
  - HEURISTIC.
- **Every lower-bound example** needs:
  - a proof that ⟨Σ⟩ is orbit-infinite;
  - its parameters n, d, K, counted correctly (n counts orbits of points, not of generators);
  - a proof that **no** shorter composite is a trap (or trap or leak, if you claim that), over **all** objects, points x and witness sets A.

  A computer check of small cases supports such a proof but does not replace it.
- **Every upper bound** needs a complete proof, or the precise lemma where it is stuck.
- Keep the scripts in your scripts folder, runnable from that folder with plain python3 (no packages beyond the standard library unless unavoidable), and say how to run them.
- **Dead ends are useful.** List the constructions that fail, and why, briefly.
- **Be honest about strength.** Narrowing a gap only for special classes (one generator orbit, strong objects, …) is fine, if the class is stated.
