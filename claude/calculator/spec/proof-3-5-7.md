# MT26 §3, §5, §6, §7 read as an algorithm: specification

Source: `build/MT26.tex` (the user's working copy, uncommitted edits included). Line numbers refer to that file; result numbers are the compiled ones (`build/MT26.pdf`, `spec/numbering.txt`).

## Part 0. Conventions

- Composition is diagrammatic, as in the notes: `f g` is "first f, then g", and `x f` is f applied to x. For sets of morphisms, `P·Q = { p q : p ∈ P, q ∈ Q, cod p = dom q }`.
- 𝔸 is the set of atoms; A, B, C are finite sets of atoms. The paper's tuples (vec a, vec b) are written **a**, **b**. Σ~ is the paper's Σ-tilde.
- A morphism is a triple (X, f, Y). supp(f) is the support of the graph; it contains supp(X) but not necessarily supp(Y) (lines 85–87).
- The objects of ⟨Σ⟩ are the domains and codomains of generators; if Σ = ∅ then ⟨Σ⟩ = ∅ (lines 146–157).
- "Id" means the identities on the objects of the system at hand.

**Computational model assumed.** Elements are finite data built from atoms, finitely many equivariant constants (⊥, ⊤, ...), tuples and tags (a tag may contain objects and morphisms, see §6, §7). An orbit-finite set is given by its support and one representative per orbit; a function by its values on representatives of the supp(f)-orbits of its domain. Over the equality atoms the following are decidable: supp(x); the A-orbit decomposition of X for finite A ⊇ supp(X); whether y ∈ Orbit_A(x), with a witness π; evaluation x f, composition, image X f; μ(X); a representative of #_B X (rename the fresh atoms away from B); the orbits of P·Q from orbit lists of P and Q. Nothing in §3, §5–§7 needs more than this.

**The two certificates.**
- **TL** (trap or leak): a kind (trap / leak), an endomorphism f : X → X of ⟨Σ⟩ with a word over Σ evaluating to it, and a witness (x, A) with A ⊇ supp(X) (Definition 5, lines 595–634). Checkable with one generic point per orbit (Fixing Lemma (a)(iv)). By Lemma 6, a TL proves ⟨Σ⟩ orbit-infinite.
- **OF** (orbit-finite): one representative per orbit of ⟨Σ⟩, each with a word over Σ; from it, M = number of orbits and N = max |supp(f)|. Checkable: Id ⊆ list, list·Σ ⊆ list, and the words. The proof itself only ever passes "orbit-finite" (via Lemma 1, a support bound); an explicit list is needed because §7 builds Γ from ⟨Σ_top⟩ (step 3 of `All` in Part 1), and words are needed by Claim 25 (and by Claim 11 in §4).

## Part 1. The order in which the proof applies the sections

The only test is the base case. Every reduction after it is applied unconditionally.

```
Solve(Σ)                                     Theorem 7 (§3)
  if μ(Σ) < (1,1): return BaseCase(Σ)        the only test
  return All(Σ)                              Theorem 27 (§7)

All(Σ), (r,d) = μ(Σ)                         §7
  1. split Σ = Σ_top ⊔ Σ_low                 lines 2316–2322
  2. P := Top(Σ_top) if Σ_top ≠ ∅, else ∅    Theorem 24; a TL is returned unchanged
  3. Γ := Σ_low ∪ P·Σ_low; build Γ'          lines 2325–2413
  4. Q := Solve(Γ')                          IH (line 2484); μ(Γ') < (r,d)
       on TL: return Claim25(TL)
  5. G := Id ∪ Γ ∪ { f·untag(h) }            Claim 26
  6. return OF(P ∪ G ∪ G·P)                  Theorem 27

Top(Σ)                                       Theorem 24 (§6)
  Σ~ := nominalisation of Σ                  Lemma 23, always (even if the objects are strong)
  T := Strong(Σ~)                            Theorem 22
  return T with the tags forgotten           Lemma 23(b) for a TL, 23(c) for an OF

Strong(Σ)                                    Theorem 22 = Lemma 21 + Theorem 15 (§5)
  X† per orbit of objects, f† per orbit of generators, K
  R_0 := Id
  for k = 0, ..., K−1:
    for each orbit of objects X:
      Δ_X := { h f : h ∈ R_k, f ∈ Σ, (h f)† = id_{X†} }
      C_X := GenCan(Δ_X) = ⟨Δ_X⟩ if Δ_X ≠ ∅   Theorem 15 at (r,d); a TL is returned unchanged
    R_{k+1} := R_0 ∪ Σ·(R_0 ∪ ⋃_X C_X)·R_k
  return OF(R_K)

GenCan(Δ)                                    Theorem 15 (§4), specified elsewhere;
                                             calls Solve(Δ') (IH, line 1578)
```

`R_k` stands in for the proof's ⟨Σ⟩_≤k, which is not computable as defined; see entry 4.9 (Lemma 21) for this and an alternative.

Answer to "which case is tested first": after the base-case test, §7 is applied to Σ. Inside its step 2, §6 nominalises Σ_top, §5 runs the factorisation, and each round calls §4 on the Δ_X, which calls the IH on Δ'. Only after ⟨Σ_top⟩ is complete does §7 build Γ' and make its own IH call. So the first IH calls come from §4 (inside the Σ_top branch) and the last from §7. This is the call graph in the margin of §3 (lines 829–854): the dashed arrow returns from Σ' to Σ, "which then makes its second call". The notes present the sections bottom-up (§4 first), but the calls go top-down from §7.

The proof never asks whether Σ_low = ∅, whether the objects are already strong, or whether all f† are identities. In those cases the reductions still run and are cheap or trivial: Σ_low = ∅ gives Γ = Γ' = ∅ and Solve(∅) = OF(∅); strong objects are nominalised anyway (up to |supp X|! copies each); if every f† is an identity then R_1 = ⟨Σ⟩ and R_2 = R_1.

## Part 2. §3, the induction (lines 792–871)

### 2.1 Trapless, leakless (line 793, unnumbered)
- **Statement.** A category is trapless if it contains no traps, leakless if it contains no leaks.
- **Computes.** Nothing: universally quantified over all endomorphisms of ⟨Σ⟩ and all witnesses (x, A). Not decidable a priori. In §3, §5–§7 it is used only through inheritance to subcategories (⟨Σ_top⟩, ⟨Γ⟩, ⟨Δ⟩ ⊆ ⟨Σ⟩) and transfer to derived systems (Lemma 23(b), Claim 25), each with a constructive contrapositive. The algorithm never checks it; it carries TLs upward.

### 2.2 Theorem 7 (lines 796–798)
- **Statement.** If ⟨Σ⟩ is trapless and leakless, then it is orbit-finite.
- **Computes.** `Solve(Σ)`: input Σ, equivariant and orbit-finite, by orbit representatives; output a TL or an OF. With Lemma 6 this decides orbit-finiteness.
- **Proof.** Induction on μ(Σ) (§2.3), base case §2.4, inductive step = Theorem 27.
- **Certificate.** The output of the recursion.

### 2.3 The Morley's of Σ (lines 800–806)
- **Statement.** μ(Σ) = max over objects X of ⟨Σ⟩ of μ(X), lexicographically; μ(∅) := (−∞, 0). Values lie in {(−∞,0)} ∪ (ℕ × ℕ_≥1), which is well-ordered.
- **Computes.** μ(Σ) from the orbit representatives of Σ. Since μ(X^π) = μ(X), one representative object per orbit suffices. For each: S = supp(X); split X into S-orbits; the dimension of the orbit of x is |supp(x) ∖ S|; μ(X) = (max dimension, number of S-orbits attaining it) (Definition 3, lines 455–462). An empty object has μ = (−∞, 0).
- **Effective.** Yes.

### 2.4 Base case μ(Σ) < (1,1) (lines 809–826)
- **Statement.** "The base case μ(Σ) < (1,1) is trivial: every object X of ⟨Σ⟩ then has dimension at most 0, so supp(X) ⊇ supp(x) for every x ∈ X; thus any morphism (X →f Y) ∈ ⟨Σ⟩ is supported by just supp(X) ∪ supp(Y), which has bounded size, and ⟨Σ⟩ is orbit-finite by Lemma 1."
- **Computes.** OF(⟨Σ⟩). Either Σ = ∅ (return OF(∅)), or every object is a finite set: dimension ≤ 0 means that every x is supported by supp(X), so each supp(X)-orbit is a single point (compare the margin of Definition 2, line 286). Every morphism lies in the orbit-finite universe U = {(X, f, Y) : X, Y objects, f : X → Y any function}. Compute ⟨Σ⟩ by saturation: S_0 = Id, S_{n+1} = S_n ∪ S_n·Σ, stop when no new orbit appears. It stops because U is orbit-finite.
- **Flag.** The proof gives orbit-finiteness and the support bound but not a procedure that lists ⟨Σ⟩. The saturation is the obvious one; it is the only plain saturation in the whole recursion.
- **Certificate.** OF with N ≤ max |supp(X) ∪ supp(Y)| ≤ 2·max_X |supp X|. No TL can arise: for A ⊇ supp(X) and dim X ≤ 0, Orbit_A(x) = {x} = #_B{x}, so "f generically fixes Orbit_A(x)" means x f = x, which contradicts the second condition of a trap or a leak. (Immediate from Definitions 4–5; not stated in §3.)

### 2.5 Inductive hypothesis (lines 828–859)
- **Statement.** "Fix (r,d) ≥ (1,1), and assume as the inductive hypothesis (IH) that Theorem 7 holds for every Σ' with μ(Σ') < (r,d). We must show that ⟨Σ⟩ is orbit-finite for every Σ with μ(Σ) = (r,d) and ⟨Σ⟩ trapless and leakless. These assumptions stand until the end of §7."
- **Computes.** A recursive call `Solve(Σ')` for any equivariant orbit-finite Σ' of smaller Morley's, returning a TL of ⟨Σ'⟩ or an OF of ⟨Σ'⟩.
- **Where it is invoked.** Exactly twice:
  1. Lemma 13, line 1578: Σ' = Δ', the quotient of §4.1 (μ(Δ') < (r,d) by Claim 10). Reached from §5 through Theorem 15, once per nonempty Δ_X per round.
  2. Theorem 27, line 2484: Σ' = Γ' (μ(Γ') < (r,d), lines 2370–2375).

  Theorem 15 ("under the inductive hypothesis", line 1722), Theorem 22 ("Theorem 15 at (r,d) itself", line 2165), Theorem 24 and Theorem 27 all depend on it. Theorem 15 is not itself an IH call: it runs at the same (r,d).
- **What the callers need back.** Claim 12 (§4) uses M' (number of orbits of ⟨Δ'⟩) and N'; Claim 26 uses N'; Claim 25 and Claim 11 need a word for a returned trap. The uniform return format OF-with-words / TL-with-word covers all of these.
- **Termination.** Every IH call strictly lowers μ, and between two IH calls the chain §7 → §6 → §5 → §4 is finite with finitely many calls (one per nonempty Δ_X per round, plus one for Γ'). μ is well-ordered, so the recursion is finite. There is no a priori bound on its depth: (r,d) can drop to (r−1, d') with d' arbitrary.

### 2.6 Roadmap paragraph (lines 861–870)
States the special cases in the order §4 (strong objects in one orbit, morphisms acting canonically; quotient lowers μ), §5 (top generators, strong objects), §6 (drop strongness), §7 (drop topness). No computational content.

## Part 3. Notions imported from §4 (as used by §5)

- **Strong** (lines 875–879). X is strong if for all π: X^π = X ⟺ π fixes every atom of supp(X). *Decidable (derived, not in the text):* X^π depends only on π on supp(X), and X^π = X forces π(supp X) = supp X; so X is strong iff no non-identity permutation σ of supp(X), extended by the identity, has X^σ = X. The proof never tests it: §6 makes every object strong.
- **Rebasing** (Definition 8, lines 890–895). For X, Y strong in one orbit and x ∈ #_{supp Y} X: x^(X→Y) = x^π with π ∈ Aut_{supp_X(x)}(𝔸) and X^π = Y. *Computable:* any ρ with X^ρ = Y gives the bijection supp(X) → supp(Y) (unique by strongness); extend it by the identity on supp_X(x).
- **Acts canonically** (lines 1024–1027): x f = x^(X→Y) for all x ∈ #_{supp Y} X. **Acts semi-canonically** (lines 1606–1608): the same for x ∈ #_{supp f ∪ supp Y} X. For one given morphism both are decidable with one point per (supp f ∪ supp X ∪ supp Y)-orbit of the relevant generic set (derived).
- **Generically canonical, Theorem 15** (lines 1723–1730). "Call a nonempty equivariant orbit-finite set Δ of morphisms generically canonical if 1) all objects of ⟨Δ⟩ are strong and lie in a single orbit, and 2) every morphism of ⟨Δ⟩ acts semi-canonically. Let Δ be generically canonical, with μ(Δ) = (r,d) and ⟨Δ⟩ trapless and leakless. Then ⟨Δ⟩ is orbit-finite."
- **Interface `GenCan(Δ)` used by §5.** Input: Δ by orbit representatives. The caller guarantees condition 2) for all of ⟨Δ⟩ (by Claim 20), so it is not checked. Output: a TL in ⟨Δ⟩ or OF(⟨Δ⟩). The proof is Lemma 14 (semi-canonical ⇒ canonical, using trapless and leakless), then Lemma 13 (quotient Δ', IH, Claims 10–12; Claim 12 gives N ≤ 2N_Δ + (M'−1)(2N' + 4N_Δ) + N' + 2N_Δ).
- **Flag for the §4 spec.** Claims 11 and 12 use that every morphism of ⟨Δ⟩ acts canonically (Lemma 14's conclusion). That cannot be checked on infinitely many morphisms. Lemma 14 is also the only place in the whole proof where a trap or leak is produced from a failure, here a failure of canonicity; §3 and §5–§7 only carry TLs upward. How GenCan detects the failure is for the §4 specification.

## Part 4. §5, top generators on strong objects (lines 1736–2166)

### 4.1 Top and low (lines 1737–1775)
- **Statement.** For Σ ≠ ∅, a morphism (X →f Y) ∈ ⟨Σ⟩ is top (in Σ) if μ(X f) = μ(Σ), low otherwise. Since μ(Σ) ≥ μ(X) ≥ μ(Xf) ≤ μ(Y) ≤ μ(Σ), a top morphism has μ(X) = μ(Xf) = μ(Y) = μ(Σ). Σ is top if all its generators are top in Σ.
- **Decides.** Whether a given morphism is top: compute μ(Xf) with A = supp(f) in place of supp(Xf) (allowed, lines 460–462). Split X into supp(f)-orbits; each maps onto Orbit_{supp f}(x f) (the unnamed Lemma of §1.3, (c)); image dimension |supp(xf) ∖ supp(f)|; merge coinciding image orbits; take (max dimension, count). Whether Σ is top: check one representative per orbit (being top is equivariant).

### 4.2 Standing assumptions (lines 1777–1807)
Σ is top, μ(Σ) = (r,d), every object of ⟨Σ⟩ is strong. Hence every object of ⟨Σ⟩ has Morley's (r,d). Trapless and leakless is not assumed in §5 until Theorem 22.

### 4.3 Claim 16 (lines 1810–1842)
- **Statement.** Let (X →f Y) ∈ ⟨Σ⟩ and A ⊇ supp(f) ∪ supp(Y) finite. Then f is top iff (#_A X) f = #_A Y. In that case supp_Y(xf) = supp_X(x) for every x ∈ #_A X.
- **Decides.** Top-ness from generic points only. Take representatives x_1, ..., x_d of #_A X, one per top-dimensional supp(X)-orbit, with fresh atoms outside A. f is top iff every x_i f lies in #_A Y and the Orbit_A(x_i f) are pairwise distinct (then they are the d A-orbits of #_A Y, as μ(Y) = (r,d)).
- **Constructed in the proof.** X = #_A X ⊔ (A-orbits of dimension < r) with #_A X = ⊔_{i≤d} Orbit_A(x_i); X f = ⋃_i Orbit_A(x_i f) ∪ (lower); conclusion #_A Y = ⊔_i Orbit_A(x_i f).
- **Use.** The second sentence (f does not touch the fresh atoms of a generic point) is what makes f† land in Y† (Claim 18) and what makes † functorial (Lemma 19).

### 4.4 Claim 17 (lines 1844–1856)
- **Statement.** Not only the generators in Σ but all morphisms in ⟨Σ⟩ are top.
- **Computes.** Nothing; it guarantees that f† is defined for every f ∈ ⟨Σ⟩. Proof: Claim 16 with A = supp(f) ∪ supp(g) ∪ supp(Z) for composable top f, g; identities are top since μ(X) = (r,d).

### 4.5 X† (lines 1859–1876)
- **Statement.** X† = { Orbit_∅((X, x, **a**)) : x ∈ #_∅ X, **a** enumerates supp_X(x) }, of size at most d·r!. For every finite B the same set is obtained with x restricted to #_B X (move x by some σ ∈ Aut_{supp X}(𝔸)).
- **Concretely.** An element of X† is a top-dimensional supp(X)-orbit of X together with an ordering of the fresh atoms of its points, up to the local symmetry of a point. Since X is strong, a permutation with X^π = X fixes supp(X) pointwise, so:

```
DaggerSet(X):                     X strong, dim X = r ≥ 1, deg X = d
  S := supp(X)
  x_1, ..., x_d := representatives of the S-orbits of X of dimension r
  for each i:
    F_i := supp(x_i) ∖ S                               r atoms
    G_i := { σ ∈ Sym(F_i) : x_i^σ = x_i }             σ extended by the identity
    contribute the G_i-orbits of the enumerations of F_i   (r!/|G_i| elements)
  X† := ⊔_i Enum(F_i)/G_i                              size Σ_i r!/|G_i| ≤ d·r!

Class(Y, y, b):                   y ∈ #_∅ Y, b enumerates supp_Y(y); an element of Y†
  find j and τ ∈ Aut_{supp Y}(𝔸) with y = y_j^τ        (j is unique)
  return the G_j-class of b^(τ^-1)
```

- **Identification across an orbit.** (X^π)† = X† (Lemma 19): compute O† once for one representative object O per orbit, and transport representatives by π for X = O^π. Strongness makes the transport independent of the choice of π. X† determines Orbit_∅(X) (proof of Claim 20), so the objects of the target category of † correspond to the orbits of objects.
- **Effective.** Yes. The elements are Aut(𝔸)-orbits (infinite sets) and are represented by representative triples; equality is decided by finding π.

### 4.6 f† (lines 1878–1903)
- **Statement.** For (X →f Y) ∈ ⟨Σ⟩ (top by Claim 17), the relation f† : Orbit_∅((X, x, **a**)) ↦ Orbit_∅((Y, xf, **a**)), for x ∈ #_{supp f ∪ supp Y} X and **a** enumerating supp_X(x).
- **Computes.**

```
Dagger(f : X → Y):
  A := supp(f) ∪ supp(Y)
  for each element e of X†, given by (i, a), a an enumeration of F_i:
    choose σ ∈ Aut_{supp X}(𝔸) moving F_i outside A           (Claim 18, item 2)
    x := x_i^σ;  a' := a^σ                                    x ∈ #_A X
    f†(e) := Class(Y, x f, a')                               Claim 16: xf ∈ #_A Y,
                                                             supp_Y(xf) = supp_X(x)
```

  One evaluation of f per element of X†.

### 4.7 Claim 18 (lines 1906–1972)
- **Statement.** f† is a well-defined surjection X† → Y†.
- **Lets the algorithm** use any one representative per element of X† (items 1 and 2: the result does not depend on the choice), and guarantees surjectivity (item 3), which Lemma 21 needs.
- **Constructed in the proof.** For two representatives (X, x, **a**), (X, x_1, **a**_1) of one element: π with X^π = X (so π fixes supp X, by strongness), x^π = x_1, **a**^π = **a**_1; then τ ∈ Aut_A(𝔸) agreeing with π on supp_X(x), hence on supp(x), and (Y, xf, **a**)^τ = (Y, x_1 f, **a**_1).
- **Nit (wording, optional).** Line 1947 says supp_X(x) and supp_X(x_1) are "disjoint from A by the definition of X†". The disjointness comes from the choice x, x_1 ∈ #_A X (the definition of f†), not from the definition of X†.

### 4.8 Lemma 19 (lines 1974–2020) and Claim 20 (lines 2023–2035)
- **Lemma 19, statement.** (−)† is a functor from ⟨Σ⟩ to the category of surjective functions between finite sets of the form X†. Moreover it is invariant under Aut(𝔸): ((X →f Y)^π)† = (X →f Y)†.
- **Computes.** f† once per orbit of morphisms; (f_1 ⋯ f_n)† = f_1† ⋯ f_n†, a product of finite maps. (Computing h† directly with `Dagger(h)` is equally faithful.) The proof picks representatives with x ∈ #_A X for A = supp(f) ∪ supp(g) ∪ supp(Z).
- **Claim 20, statement.** Let Z be an object and X →f Y a morphism of ⟨Σ⟩. If f† = id_{Z†}, then X and Y lie in Orbit_∅(Z) and f acts semi-canonically.
- **Decides.** The finite test f† = id_{Z†} certifies that f stays in one orbit of objects and acts semi-canonically, with no rebasing computed. With functoriality, this holds for all of ⟨Δ⟩ whenever every generator of Δ has † = id_{Z†}. This is how §5 discharges condition 2) of "generically canonical" for infinitely many morphisms at once.
- **Constructed in the proof.** The π taking (X, x, **a**) to (Y, xf, **a**) fixes supp_X(x) and has X^π = Y, so it is a rebasing permutation: x f = x^π = x^(X→Y).

### 4.9 Lemma 21, Factorisation (lines 2037–2152)
- **Statement.** If ⟨Δ⟩ is orbit-finite for every generically canonical Δ ⊆ ⟨Σ⟩, then ⟨Σ⟩ is orbit-finite. (Under §5's standing assumptions: Σ top, objects strong.)
- **Objects defined in the proof.**
  - A *decomposition* of h ∈ ⟨Σ⟩: a word (f_1, ..., f_n) over Σ evaluating to h; n = 0 allowed for identities.
  - Its *†-prefixes*: (f_1 ⋯ f_i)† = f_1† ⋯ f_i† : X_0† → X_i†, for 1 ≤ i ≤ n.
  - K: the number of morphisms of the target category (all surjections between the finitely many sets X†). A decomposition has at most K distinct †-prefixes, and none iff n = 0. *Computable:* K = Σ over ordered pairs of object orbits (O, O') of surj(|O†|, |O'†|), with surj(m, n) = n!·S(m, n) (Stirling numbers of the second kind). It can be huge.
  - ⟨Σ⟩_≤k: the morphisms having *some* decomposition with at most k distinct †-prefixes. ⟨Σ⟩_≤0 = Id, ⟨Σ⟩_≤K = ⟨Σ⟩, each ⟨Σ⟩_≤k is equivariant.
  - Δ_{X†} = { h f : h ∈ ⟨Σ⟩_≤k, f ∈ Σ, (h f)† = id_{X†} }, one per orbit of objects. Identities can occur (h f = id).
- **The cutting argument** (induction on k; the step k → k+1). Take a decomposition (f_1, ..., f_n), n ≥ 1, with at most k+1 distinct †-prefixes.

```
Cut(f_1, ..., f_n):
  α := f_1†
  1 = i_0 < i_1 < ... < i_m  :=  the indices i with (f_1 ⋯ f_i)† = α
  block_j := f_{i_j + 1} ⋯ f_{i_{j+1}}       j = 0, ..., m−1;  block_j† = id_{X_1†}
  tail    := f_{i_m + 1} ⋯ f_n               empty if i_m = n
  h = f_1 · block_0 ⋯ block_{m−1} · tail
```

  - Each block has † = id_{X_1†}: f_1† · block† = f_1† and f_1† is surjective (margin, lines 2103–2115). Note X_{i_j}† = X_1†.
  - Each block without its last letter, and the tail, has at most k distinct †-prefixes. Precomposing their †-prefixes with the surjection f_1† maps them injectively to †-prefixes of the whole word, none equal to f_1† by the choice of the i_j.
  - So every block lies in Δ_{X_1†} and the tail in ⟨Σ⟩_≤k, whence

    ⟨Σ⟩_≤(k+1) ⊆ ⟨Σ⟩_≤0 ∪ Σ·(⟨Σ⟩_≤0 ∪ ⋃_{X†} ⟨Δ_{X†}⟩)·⟨Σ⟩_≤k ⊆ ⟨Σ⟩.

    The middle ⟨Σ⟩_≤0 covers m = 0; the outer one covers n = 0.
  - Each Δ_{X†} is equivariant (Lemma 19) and orbit-finite (⟨Σ⟩_≤k is, by the induction on k). It is empty or generically canonical: its objects are objects of ⟨Σ⟩, hence strong; † sends all of ⟨Δ_{X†}⟩ to id_{X†} (functoriality); so by Claim 20 the objects lie in the single orbit Orbit_∅(X) and every morphism acts semi-canonically. The hypothesis then makes ⟨Δ_{X†}⟩ orbit-finite (trivially if empty), so the right-hand side is orbit-finite, and so is its equivariant subset ⟨Σ⟩_≤(k+1).
- **What it lets an algorithm compute.** ⟨Σ⟩ in at most K rounds, from closures ⟨Δ⟩ supplied by GenCan. Each round inserts whole closures of †-trivial loops instead of one letter at a time.
- **Not effective as stated, and what the proof actually uses.**
  1. The hypothesis quantifies over all generically canonical Δ ⊆ ⟨Σ⟩. The proof uses it only for the Δ_{X†}: one per orbit of objects per round, at most K rounds.
  2. ⟨Σ⟩_≤k quantifies over decompositions (words). The proof uses only: ⟨Σ⟩_≤0 = Id; the covering inclusion above; the fact that ⟨Σ⟩_≤k is orbit-finite and contained in ⟨Σ⟩; and ⟨Σ⟩_≤K = ⟨Σ⟩. Two readings:
     - **(A) Computable superset** (recommended; the reading of `algorithm-from-the-proof`). R_0 = Id, R_{k+1} = R_0 ∪ Σ·(R_0 ∪ ⋃_X ⟨Δ_X^{R_k}⟩)·R_k with Δ_X^{R} = { h f : h ∈ R, f ∈ Σ, (h f)† = id_{X†} }. Invariant: ⟨Σ⟩_≤k ⊆ R_k ⊆ ⟨Σ⟩. The cutting argument goes through verbatim with R_k in place of ⟨Σ⟩_≤k. Each Δ_X^{R_k} is itself a generically canonical subset of ⟨Σ⟩ (or empty), so the lemma's hypothesis covers it. R_K = ⟨Σ⟩. Since R_{k+1} is a fixed function of R_k, a round with R_{k+1} = R_k already gives R_K = R_k, so stopping there computes the same set as running all K rounds; it is not a shortcut. No saturation is involved.
     - **(B) Exact ⟨Σ⟩_≤k.** Saturate pairs (h, P), with P the set of distinct †-prefixes of a word for h: start from (id, ∅), extend by (h, P) ↦ (h f, P ∪ {(h f)†}), and keep |P| ≤ k. Run this only after the round's GenCan calls have returned, so that the covering set is explicit and orbit-finite; that bounds the saturation. Closer to the text's definitions, but it adds a saturation that the proof does not have, and it gives no early stop (⟨Σ⟩_≤(k+1) = ⟨Σ⟩_≤k does not obviously imply stabilisation).
  3. K is finite and computable but may be astronomically large. With (A) the fixpoint makes this harmless.
  4. Condition 2) of generically canonical is over infinitely many morphisms. It is never checked: Claim 20 and functoriality give it.
- **Certificates.**
  - TL: a trap or leak of ⟨Δ_{X†}⟩ is one of ⟨Σ⟩, with the same morphism and witness (Definition 5 depends only on f, X, x, A). Its word over Σ comes by substitution: a letter h f of Δ_X has the word word(h)·f.
  - OF: R_K with words. Derived bound, not stated in the text: since supp(f m t) ⊆ supp(f) ∪ supp(m) ∪ supp(t), N(R_{k+1}) ≤ max(N_obj, N(Σ) + max_X N(⟨Δ_X⟩) + N(R_k)), where N_obj = max |supp X| bounds the identities.

### 4.10 Theorem 22 (lines 2154–2166)
- **Statement.** Let Σ be top, with μ(Σ) = (r,d) and ⟨Σ⟩ trapless and leakless, and let every object of ⟨Σ⟩ be strong. Then ⟨Σ⟩ is orbit-finite.
- **Proof as a procedure.** `Strong(Σ)`: Lemma 21, with each needed Δ discharged by Theorem 15 at (r,d) itself. Δ ⊆ ⟨Σ⟩ makes ⟨Δ⟩ trapless and leakless, and its objects have Morley's (r,d), so μ(Δ) = (r,d).
- **Certificates.** As in Lemma 21.

## Part 5. §6, top generators (lines 2170–2266)

### 5.1 Nominalised objects (lines 2171–2191)
- **Statement.** An object is nominalised if it is {**a**} × X with **a** ∈ supp(X)^(|supp X|) an enumeration of supp(X). Then supp({**a**} × X) = supp(X); {**a**} × X is strong; μ({**a**} × X) = μ(X), via the injection x ↦ (**a**, x) supported by supp(X). A morphism between nominalised objects has the form {**a**} × X → {**b**} × Y, given by {**a** ↦ **b**} × f for a unique X →f Y.
- **Concretely.** The function (**a**, x) ↦ (**b**, x f).

### 5.2 Lemma 23, Nominalising (lines 2193–2256)
- **Statement.** Let Σ be top, and Σ~ = { {**a**} × X → {**b**} × Y given by {**a** ↦ **b**} × f : (X →f Y) ∈ Σ, **a** an enumeration of supp(X), **b** an enumeration of supp(Y) }.
  - (a) Σ~ is a top equivariant orbit-finite set of morphisms with μ(Σ~) = μ(Σ), and every object of ⟨Σ~⟩ is nominalised, hence strong.
  - (b) If ⟨Σ⟩ is trapless and leakless, then so is ⟨Σ~⟩.
  - (c) If ⟨Σ~⟩ is orbit-finite, then so is ⟨Σ⟩.
- **Computes.** Σ~ from Σ: for each generator orbit, the orbits of triples (f, **a**, **b**), with **a**, **b** ranging independently over all enumerations. The objects of ⟨Σ~⟩ are all {**a**} × X, X an object of ⟨Σ⟩. A composite is {**a**_0} × X_0 → {**a**_n} × X_n, (**a**_0, x) ↦ (**a**_n, x f_1 ⋯ f_n): the intermediate enumerations are forgotten.
- **(a), proof.** Equivariant image of the equivariant orbit-finite set of triples (f, **a**, **b**); the image of a generator is {**b**} × Xf, with μ = μ(Xf) = μ(Σ).
- **(b), as a procedure.** An endomorphism of {**a**} × X in ⟨Σ~⟩ is {**a** ↦ **a**} × f with f : X → X in ⟨Σ⟩. A TL for it witnessed by ((**a**, x), A) gives a TL of the same kind for f, witnessed by (x, A): the Transfer Lemma with Y = X, ⌜y⌝ = (**a**, y), supported by A ⊇ supp(X). Its word over Σ: forget the tags letter by letter.
- **(c), as a procedure.** Forgetting the tags, ({**a** ↦ **b**} × f) ↦ f, is an equivariant map from the morphisms of ⟨Σ~⟩ onto those of ⟨Σ⟩. Image of the orbit list, words with tags forgotten; N(⟨Σ⟩) ≤ N(⟨Σ~⟩).
- **Cost of loyalty.** The proof nominalises unconditionally. An object with an s-element support gets s! nominalised copies (up to the symmetry of X), and the object orbits multiply accordingly. Skipping the step when all objects are already strong is a shortcut the proof does not take.

### 5.3 Theorem 24 (lines 2258–2266)
- **Statement.** Let Σ be top, with μ(Σ) = (r,d) and ⟨Σ⟩ trapless and leakless. Then ⟨Σ⟩ is orbit-finite.
- **Procedure.** `Top(Σ)`: Σ~ satisfies Theorem 22's hypotheses (Lemma 23(a), (b)); run `Strong(Σ~)`, then forget the tags (Lemma 23(c), or 23(b) for a TL).

## Part 6. §7, all generators (lines 2270–2488)

### 6.1 Σ_top, Σ_low (lines 2271–2323)
- **Statement.** ⟨Σ⟩ trapless and leakless, μ(Σ) = (r,d). Group Σ into the top morphisms Σ_top and the low ones Σ_low. Σ_top is equivariant and orbit-finite. If Σ_top ≠ ∅, then μ(Σ_top) = μ(Σ), because μ(Σ) = μ(Xf) ≤ μ(X) ≤ μ(Σ_top) ≤ μ(Σ). So Σ_top is top (in itself), and ⟨Σ_top⟩ ⊆ ⟨Σ⟩ is trapless and leakless. Hence ⟨Σ_top⟩ is orbit-finite by Theorem 24 (trivially if Σ_top = ∅).
- **Computes.** The partition, by the test of 4.1 on each generator orbit. Then `P := Top(Σ_top)`, or P := ∅.
- **Certificate.** A TL from Top(Σ_top) is a TL of ⟨Σ⟩ (inclusion), with the same word.

### 6.2 Γ (lines 2325–2333)
- **Statement.** Γ = Σ_low ∪ ⟨Σ_top⟩·Σ_low is equivariant and orbit-finite. Every (X →f Y) ∈ Γ has μ(Xf) < μ(Σ), as its image lies in the image of a low generator. ⟨Σ⟩ = ⟨Σ_top⟩ ∪ ⟨Γ⟩ ∪ ⟨Γ⟩·⟨Σ_top⟩.
- **Computes.** Γ from the explicit orbit list P of ⟨Σ_top⟩: orbits of composable pairs (t, l), t ∈ P, l ∈ Σ_low; word(t l) = word(t)·l. This is why the recursion must return explicit closures and not only bounds. (The decomposition of ⟨Σ⟩: cut a word after each low letter.)

### 6.3 Γ' (lines 2335–2413)
- **Definition.** Γ' = { ⌜Xf⌝^(X,f,Y) → ⌜Yg⌝^(Y,g,Z), given by ⌜id_{Xf} g⌝ : (X →f Y), (Y →g Z) ∈ Γ }, where:
  - ⌜y⌝^(X,f,Y) = (y, (X, f, Y)): a point of the image, tagged with the whole morphism f;
  - ⌜Xf⌝^(X,f,Y) = { ⌜y⌝^(X,f,Y) : y ∈ Xf };
  - the generator sends ⌜y⌝^(X,f,Y) ↦ ⌜y g⌝^(Y,g,Z). Here id_{Xf} g is the restriction of g to Xf ⊆ Y, mapping into Yg, composed as graphs of *total* functions.
  - "One should *not* compose these restrictions id_{Xf} g as graphs of partial functions: doing that may create smaller and smaller domains of unbounded support size" (lines 2367–2368). In the calculator: compose only along equal tags, as total maps between tagged objects.
- **Computes.** One generator per orbit of composable pairs (f, g) ∈ Γ × Γ, cod f = dom g. supp(⌜Xf⌝^(X,f,Y)) = supp(f) ∪ supp(Y) when Xf ≠ ∅.
- **Facts stated.**
  - μ(⌜Xf⌝^(X,f,Y)) = μ(Xf) < μ(Σ), because y ↦ ⌜y⌝ is an injection on Xf supported by supp(f) ∪ supp(Y). The objects of ⟨Γ'⟩ are all of this form, so μ(Γ') < μ(Σ).
  - For n ≥ 2 and a path (X_{i−1} →f_i X_i) in Γ, the restrictions in the bottom row of the diagram (lines 2379–2395) commute with f_2, ..., f_n. Tagged, they are the generators ⌜X_{i−1} f_i⌝^(X_{i−1},f_i,X_i) → ⌜X_i f_{i+1}⌝^(X_i,f_{i+1},X_{i+1}), i = 1, ..., n−1. Their composite is ⌜g⌝ : ⌜X_0 f_1⌝^(X_0,f_1,X_1) → ⌜X_{n−1} f_n⌝^(X_{n−1},f_n,X_n), with g the restriction of f_2 ⋯ f_n to X_0 f_1, sending ⌜y⌝ ↦ ⌜y g⌝.
  - A nonempty object determines its tag, so every composite of generators of Γ' with nonempty domain comes from the path f_1, ..., f_n read off its tags: generator i has domain tag (X_{i−1}, f_i, X_i) and codomain tag (X_i, f_{i+1}, X_{i+1}).
- **Representation flag.** Tags contain morphisms (graphs). They must be represented canonically, for instance as (index of the orbit of (X, f, Y), the atoms of its support, up to the stabiliser of the representative). The same issue arises for the tags (X, Z) of §4.1 and the tuples **a** of §6.
- **Edge case.** ⌜∅⌝ = ∅ carries no tag, so all empty objects coincide. Claim 25 is unaffected (its domain contains z), and so is Claim 26 (it bounds supports only). But the path cannot be read off an empty-domain composite, so words must be kept, or empty objects excluded from the input.

### 6.4 Claim 25 (lines 2415–2443)
- **Statement.** As ⟨Γ⟩ is trapless and leakless, so is ⟨Γ'⟩.
- **As a procedure (the TL lift for the IH call on Γ').**

```
Claim25(h with word γ_1 ⋯ γ_{n−1} over Γ', kind, witness (z, A)):
  read the path f_1, ..., f_n in Γ from the tags of the γ_i
  h is an endomorphism with nonempty domain, so (X_{n−1}, f_n, X_n) = (X_0, f_1, X_1)
  Y_1 := X_0 f_1;   z = ⌜y_0⌝^(X_0,f_1,X_1) with y_0 ∈ Y_1
  A ⊇ supp(⌜Y_1⌝^(X_0,f_1,X_1)) = supp(Y_1) ∪ supp(f_1) ∪ supp(X_1)  ⊇ supp(X_1)
  return (same kind, f_2 ⋯ f_n : X_1 → X_1 in ⟨Γ⟩, witness (y_0, A),
          word = word(f_2) ⋯ word(f_n) over Σ)
```

- **Proof.** Transfer Lemma with f = f_2 ⋯ f_n on X_1, f' = ⌜g⌝ on X' = ⌜Y_1⌝, and the tagging y ↦ ⌜y⌝ from Y_1 ⊆ X_1 onto X', supported by A; ⌜y⌝ f' = ⌜y f_2 ⋯ f_n⌝ with y f_2 ⋯ f_n = y g ∈ X_{n−1} f_n = Y_1 (margin, lines 2428–2435).
- **Flag.** The path f_2, ..., f_{n−1} cannot be recovered from h itself (its tags give only f_1 = f_n). The IH call must return the trap together with a word over Γ'.

### 6.5 Claim 26 (lines 2445–2460)
- **Statement.** If ⟨Γ'⟩ is orbit-finite, then so is ⟨Γ⟩.
- **Proof.** The identities and Γ have bounded supports (orbit-finitely many). A composite f_1 ⋯ f_n with n ≥ 2 has the graph of f_1 g, where h = ⌜g⌝ ∈ ⟨Γ'⟩, so supp ⊆ supp(f_1) ∪ supp(g) ⊆ supp(f_1) ∪ supp(h) (composing graphs and forgetting tags are equivariant). Then Lemma 1.
- **Computes.** The closure, by the proof's own equation:

  ⟨Γ⟩ = Id ∪ Γ ∪ { X_0 → X_n with graph f·untag(h) : (X_0 →f X_1) ∈ Γ, h ∈ ⟨Γ'⟩ not an identity, dom h = ⌜X_0 f⌝^(X_0,f,X_1), cod h = ⌜…⌝^(…,…,X_n) }

  with untag(h) = { (y, y') : (⌜y⌝, ⌜y'⌝) ∈ h } and X_n read off the codomain tag of h. Words: word(f)·word(f_2) ⋯ word(f_n), along the path of h.
- **Certificate.** OF; N(⟨Γ⟩) ≤ max(N_obj, N(Γ) + N(⟨Γ'⟩)) (the proof's bound, made explicit).

### 6.6 Theorem 27 (lines 2462–2486)
- **Statement.** Let ⟨Σ⟩ be trapless and leakless, with μ(Σ) = (r,d). Then ⟨Σ⟩ is orbit-finite.
- **Procedure.** `All(Σ)` (Part 1): ⟨Σ_top⟩ and Γ are orbit-finite; Γ' is equivariant, orbit-finite, with μ(Γ') < (r,d); by Claim 25, ⟨Γ'⟩ is trapless and leakless; IH; Claim 26; ⟨Σ⟩ = ⟨Σ_top⟩ ∪ ⟨Γ⟩ ∪ ⟨Γ⟩·⟨Σ_top⟩.
- **Certificates.** TL: from step 2 unchanged, or from step 4 through Claim 25. OF: the union, with N(⟨Σ⟩) ≤ max(N(⟨Σ_top⟩), N(⟨Γ⟩) + N(⟨Σ_top⟩)) (derived).
- **Closing line** (2487–2488): this completes the inductive step and the proof of Theorem 7.

## Part 7. How the certificates pass upward

| step | TL upward | OF upward |
| --- | --- | --- |
| base case | none can exist | saturation inside U; N ≤ 2·max \|supp X\| |
| Theorem 27, Σ_top ⊆ Σ | same morphism, word, witness | ⟨Σ_top⟩ feeds Γ and the final union |
| Claim 25, Γ' → Γ | h (word over Γ') with (⌜y_0⌝, A) ↦ f_2 ⋯ f_n on X_1 with (y_0, A), same kind | — |
| Claim 26, Theorem 27 | — | ⟨Γ⟩ = Id ∪ Γ ∪ {f·untag(h)}; ⟨Σ⟩ = P ∪ G ∪ G·P; bounds as in entries 6.5, 6.6 |
| Lemma 23(b), (c) | {**a** ↦ **a**} × f with ((**a**, x), A) ↦ f with (x, A) | forget the tags; N ≤ N(⟨Σ~⟩) |
| Theorem 22 / Lemma 21 | a TL of ⟨Δ_X⟩ is a TL of ⟨Σ⟩, word by substitution | R_K with words; bound as in entry 4.9 (derived) |
| Theorem 15 (§4) | created by Lemma 14, or lifted by Claim 11 | Claim 12: 2N_Δ + (M'−1)(2N' + 4N_Δ) + N' + 2N_Δ |

In §3 and §5–§7 traps are only transported. Each transport keeps the kind (trap or leak), because every transfer in the notes is stated "respectively".

## Part 8. Steps not effective as stated, and what the proof actually uses

1. **"⟨Σ⟩ trapless and leakless"** (Theorems 7, 15, 22, 24, 27; Lemma 23(b); Claim 25). Not checkable. Used only through inclusions and constructive transfers; the algorithm carries TLs upward (table in Part 7). In §4, Lemma 14 turns it into "all of ⟨Δ⟩ acts canonically", which Claims 11 and 12 rely on (flag for the §4 spec).
2. **The IH.** Effective as well-founded recursion, provided the call returns explicit data: an orbit list with words, or a TL with a word.
3. **"Orbit-finite" conclusions** (base case, Lemma 21, Lemma 23(c), Theorem 27). Existential in the text (via Lemma 1 or "image of an orbit-finite set"). The algorithm produces the explicit closures by the formulas above. Only the base case needs a saturation.
4. **Lemma 21's hypothesis** "for every generically canonical Δ ⊆ ⟨Σ⟩". Infinitely many Δ; only the Δ_{X†} are used, one per orbit of objects per round.
5. **⟨Σ⟩_≤k**: an existential over words. Use R_k (reading A) or the bounded pair-saturation (reading B); see entry 4.9.
6. **K**: computable but possibly huge; with reading (A) the fixpoint ends the rounds without departing from the proof.
7. **Condition 2) of "generically canonical"**: infinitely many morphisms; never checked, given by Claim 20 and Lemma 19.
8. **f† as a relation** over all x and all enumerations: one representative per element of X† suffices (Claim 18).
9. **X†**: a set of Aut(𝔸)-orbits; represented by representative triples, equality decided by finding π.
10. **Strongness of every object**: decidable (Part 3), never tested; §6 nominalises regardless.
11. **Claim 25**: needs the path of the trap in ⟨Γ'⟩, which a bare morphism does not carry; keep words.
12. **Γ needs ⟨Σ_top⟩ explicitly**: a support bound alone would force an extra saturation.

## Part 9. Margin notes in §3 and §5–§7

Lines are the `\marginnote` lines in `build/MT26.tex`. "Run" lines say what a faithful run should produce, where this is clear; they are not in the notes.

**§3**
1. *Base case example* (810–822). For distinct a, b, c, g_abc : {a, b} → {b, c} sends a ↦ b, b ↦ c. The composite g_{a1 a2 a3} g_{a2 a3 a4} ⋯ g_{an a(n+1) a(n+2)} : {a1, a2} → {a(n+1), a(n+2)} is supported by just {a1, a2} ∪ {a(n+1), a(n+2)} (picture: a staircase of red arrows). *Illustrates:* in dimension 0 the support of a composite is bounded by the supports of its endpoints, however many atoms it passes through. μ = (0, 2) per object. *Run:* base case. ⟨Σ⟩ consists of the bijections between 2-element sets, in 5 orbits (identity, swap, one point fixed and one sent to a new atom, the g_abc pattern, both sent to new atoms); N ≤ 4.
2. *Call graph of the rest of the paper* (829–854). Boxes, bottom-up: "Σ, with μ(Σ) = (r,d)" →§7→ "top generators" →§6→ "+ strong objects" →§5→ "+ single orbit of objects, all morphisms map generic points in the obvious way" →§4→ "IH: Σ', with μ(Σ') < (r,d)", then ⋮ up to "Base case: μ(Σ) < (1,1)". A dashed arrow returns from Σ' to Σ, and a second §7 arrow goes from Σ to the IH. *Illustrates:* the call order of Part 1, two IH calls (§4 first, §7 second).

**§5**
3. *Example, top/low* (1739–1766). Σ = {del_a, const_a : a ∈ 𝔸} on X = 𝔸 ⊔ {⊥} (the §1 running example, lines 89–145: del_a sends a ↦ ⊥ and fixes the rest; const_a sends every atom to a and fixes ⊥). del_a is top: its image (𝔸 ∖ {a}) ⊔ {⊥} has Morley's (1,1). const_a is low: its image {a, ⊥} has (0,2). *Illustrates:* the definition of top and low. *Run:* Σ_top = {del_a}. Nominalisation is trivial (supp X = ∅), X† is a single point, K = 1, and Δ_X = {del_a}. GenCan must find a TL in ⟨del_a⟩, for instance del_a itself (Lemma 14, Step 1: a del_a = ⊥ is not generic, so it is a leak witnessed by (a, ∅); Definition 5's margin notes it is also a trap). The TL passes up unchanged, and Γ' is never built.
4. *RUNNING example of §5* (1778–1805). X = 𝔸^(2) ⊔ {⊤}; Σ = {s, e_bc}: s : (x, y) ↦ (y, x) fixing ⊤; e_bc : ⊤ ↦ (b, c) fixing all pairs. "⟨Σ⟩ consists of the orbits of id_X, s, e_bc, and e_bc s. Everything is top, and nothing is a trap or a leak." (Picture: the square 𝔸^(2), the swap s as a curve, e_bc from ⊤ into the pairs.) TeX comment in the source, not rendered (1786–1788): "Jingjie: This is a cyclic reasoning/example." with a quoted reply by Claude. *Illustrates:* the standing assumptions of §5 (top, strong since equivariant). *Run (derives the four orbits instead of asserting them):* μ = (2,1); all top, so Σ_low = ∅; nominalisation trivial; X† = {in order, reversed}; s† swaps them and e_bc† = id; K = surj(2,2) = 2. Round 0: Δ_X = {e_bc}. GenCan gives ⟨Δ_X⟩ = {id, e_bc} (its Δ' is ⌜⊤⌝ ↦ ⌜⊥⌝ on {⌜⊤⌝, ⌜⊥⌝}, base case). R_1 = {id, s, e, s e}; e_bc s = s e_cb lies in the orbit of s e. Round 1: Δ_X = {id = s s, e, s e s = e_cb}, the same closure, so R_2 = R_1 = ⟨Σ⟩, 4 orbits. Γ' = ∅.
5. *Example, X† and f†* (1880–1898). Same X. X† has two elements, the orbits of (X, (b, c), (b, c)) and (X, (b, c), (c, b)) ("in order", "reversed"); s† exchanges them; e_bc† fixes both. *Illustrates:* the definition of X† and f†.
6. *Picture in Claim 18's proof* (1921–1946). A ⊇ supp(X), π = id on supp(X); π maps supp_X(x) (outside A) onto supp_X(x_1). *Illustrates* item 1 of the proof (choice of τ).
7. *Example, Lemma 19* (1985–2005). f : 𝔸^(2) → Y = binom(𝔸, 2) (2-element subsets), (b, c) ↦ {b, c}: equivariant and onto; μ(Y) = (2,1) = μ(𝔸^(2)), so top in {f}. Y† is a singleton, as (Y, {b,c}, (b,c)) and (Y, {b,c}, (c,b)) lie in one orbit, so f† is constant (picture: two points to one). *Illustrates:* † lands in surjections, not bijections; local symmetry shrinks Y†. *Run:* K = 2 + 1 + 1 + 0 = 4; no Δ_X is nonempty; R_1 = {id_{𝔸^(2)}, id_Y, f} = R_2: 3 orbits.
8. *Staircase in Lemma 21's proof* (2070–2093). The word f_1 ⋯ f_8 with †-prefix values α, β, α, γ, β, α, γ, β (red: α = f_1†). Cuts after positions 1, 3, 6. Blocks f_2 f_3 (an identity; the values it covers: {β}), f_4 f_5 f_6 (an identity; {β, γ}), and the last block f_7 f_8 ({β, γ}). *Illustrates* the cutting: 3 = k+1 distinct values overall, at most k = 2 inside each block.
9. *"f_1† g† = f_1† implies g† = id_{X_1†}"* (2103–2115). Three points of X_0† onto two of X_1†, with g† looping on each. *Illustrates* cancellation by a surjection.

**§6**
10. *Example, nominalisation* (2195–2210). X = 𝔸 ∖ {a, b} is not strong (the transposition (a b) fixes it; see also the §4 example at lines 880–889: equivariant sets and 𝔸 ∖ {a} are strong). Its nominalisations {(a, b)} × X and {(b, a)} × X are strong; (a b) fixes X but swaps the two. *Illustrates:* why the tuple restores strongness. The two are distinct objects in one orbit.

**§7**
11. *Example, all generators* (2272–2314). Σ = {q_abc} on 𝔸^(2), from the §4 running example (lines 975–1023): q_abc sends (a, b) ↦ (a, c), (a, x) ↦ (b, x) for x ≠ b, and the rest to (b, a); its image is L_abc = {(b, x) : x ≠ b} ⊔ {(a, c)}, strong, with support {a, b, c}. Each q_abc is low: μ(L_abc) = (1,1) < (2,1) = μ(𝔸^(2)). Restricted to L_abc, q_a'b'c' is:
    - for a' = b, a generator of the §4 running example, top, "and altogether generating an orbit-finite category" (it sends (b, x) ↦ (b', x) for x ≠ b, b'; (b, b') ↦ (a', c'); (a, c) ↦ (b', b));
    - for a' ≠ b, low: it sends the whole line {(b, x)} to (b', a'), so its image has at most 2 points.

    "These restrictions have smaller Morley's (1,1) < (2,1)." *Illustrates:* Γ and Γ'. Here Σ_top = ∅, Γ = Σ, and Γ' consists of the restrictions ⌜L_abc⌝^(𝔸^(2), q_abc, 𝔸^(2)) → ⌜L_a'b'c'⌝^(𝔸^(2), q_a'b'c', 𝔸^(2)), at μ = (1,1). *Run:* the recursive call on Γ' goes through §7 again: Γ'_top (a' = b) is the tagged §4 running example, nominalised (6 enumerations of {a, b, c}) and then §5 and §4; Γ'_low drops to dimension 0. The final verdict (orbit-finite) is expected but not stated in the notes.
12. *Picture of Γ'* (2345–2358). Ellipses X, Y, Z, with Xf ⊆ Y, Yg ⊆ Z; f and g on top; id_{Xf} g in red from Xf to Yg.
13. *Back face of the Transfer Lemma cube* (2428–2435), for Claim 25: Y_1 → Y_1 by f_2 ⋯ f_n over X' → X' by f', vertical maps the tagging. It commutes because f_2 ⋯ f_n agrees with g on Y_1 = X_0 f_1, and g maps into X_{n−1} f_n = Y_1.
14. *Summary of the proof* (2468–2479). Thm 15: (semi-)canonical morphisms ← Lemma 21 (Factorisation) ← Thm 22: top generators, strong objects ← Lemma 23 (Nominalisation) ← Thm 24: top generators ← applied to Σ_top ← Thm 27: all generators. Labels: "IH for Δ'" at Theorem 15, "IH for Γ'" at Theorem 27. Second roadmap, same order as item 2.
15. *Author's note, green* (2491–2510, after the proof). Jingjie's open questions, "modulo unchecked Claude slop": is "trapless and leakless" equivalent to "trapless"; can one compute l(Q) such that every orbit-infinite submonoid ⟨Σ⟩ ⊆ (Q → Q) has a trap or leak in Σ^≤l(Q); are there orbit-infinite submonoids where traps or leaks only appear after very long compositions as μ(Q_i) → ∞; can one decide which {0,1}-output weighted automata are monoids. Not an example.

**Requested but not in the current §3 or §5–§7.** "two-lines X_ab", "m", "const_ab": no such objects exist in the current file. The "two lines" example is X = {a, b} × (𝔸 ∖ {a, b, c}) in §1.2 (lines 411–428, Lemma "Generic points of a set"). "s" is the swap of item 4. "const_a" (not const_ab) is from §1 (lines 124–145) and is used in item 3.

## Part 10. Relation to Claude's earlier reading (`claude/experiment/algorithm-from-the-proof.{md,tex}`, 2026-12-16)

- **Case tests.** The earlier SATURATE tests "some generator is low", "some object is not strong", "some f† ≠ id" and dispatches on them. The current proof has none of these tests: §7, §6 and §5 are applied unconditionally (Part 1). A faithful calculator should follow the proof's order and let the trivial cases run.
- **Factorisation.** The earlier R_k rounds agree with reading (A) of 4.9. Its "if R_new = R: return" yields the same R_K, as argued there.
- **§7 tags.** The `.tex` already uses the current tags ⌜Xf⌝^(X,f,Y); the `.md` still has the old Xf × {Y}. The closure formula of Claim 26 and the Claim 25 lift agree with entries 6.4–6.5.
- **Case 4 at top level.** The earlier case 4 ("all f† = id") had to treat one orbit of objects at a time. In the proof's order this case never occurs at top level: GenCan only receives Δ_X, whose objects already lie in one orbit (Claim 20).
- **§4 machinery** (skeletons, ASM, SEED, LIFT). Outside this specification; it belongs to the §4 spec, together with the flag in Part 3 about canonicity.
