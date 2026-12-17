# MT26 §1, §2, (§3), §4 as an algorithm: specification

Source: `build/MT26.tex`, the user's working copy including the uncommitted edits. Line numbers refer to that file.
Numbers are the compiled ones: Lemma 1, Definitions 2–5, Lemma 6, Theorem 7, Definition 8, Lemma 9, Claims 10–12, Lemma 13, Lemma 14, Theorem 15.
Results without a number are cited by name: Lemma (Generic points of a single orbit), Lemma (Generic points of a set), "the Lemma after Definition 3", Fixing Lemma, Transfer Lemma.
In `numbering.txt` the Fixing Lemma shows as "1.4" and the Transfer Lemma as "2". These are the numbers of the enclosing (sub)section, picked up by `\phantomsection`. The PDF prints both lemmas without a number.

Notation is plain text: 𝔸, Aut_A(𝔸), Orbit_A(x), supp_A(x) = supp(x) ∖ A, #_B X, μ(X), x^{X→Y}, ⌜x⌝^X_Z, ⟨Δ⟩.
Composition is diagrammatic, as in the notes: x(fg) = (xf)g, and f_1⋯f_n applies f_1 first.

Contents
0. Conventions of the notes that the algorithm depends on
1. Computational model: data and primitive operations (P1–P9)
2. §1 Preliminaries, item by item
3. §2 Traps and leaks
4. §3 The induction: the recursion skeleton and the base case
5. §4 Strong objects, rebasing, (semi-)canonical action, §4.1, §4.2
6. Steps that are not effective as stated, and the finite object the proof uses there
7. Certificates passed up: summary
8. Margin notes in lines 78–1735: the example library
9. Open points for the designer

---------------------------------------------------------------------------

## 0. Conventions of the notes (lines 78–157)

- Everything is a finitely supported orbit-finite set inside a "monster" equivariant orbit-finite set. Elements of an orbit-finite set are finitely supported (lines 78–80).
- (X →f Y)^π = (X^π →f^π Y^π : x^π ↦ (xf)^π) (line 83).
- supp(f) is the support of the graph of f, a subset of X × Y (line 85). It contains supp(X) but not necessarily supp(Y); where supp(Y) is needed, it is added explicitly (lines 86–87).
  - So a morphism is the triple (X, f, Y). The proof of Lemma 1 uses supp(f) ∪ supp(Y) as its support (line 250).
- Σ is an equivariant orbit-finite set of morphisms (line 146). ⟨Σ⟩ consists of:
  - the identities id_{X_0} and id_{X_n};
  - the composites f_1 f_2 ⋯ f_n: X_0 → X_n of composable (X_{i−1} →f_i X_i) ∈ Σ.
  - If Σ = ∅, then ⟨Σ⟩ = ∅ (lines 147–154).
- The objects of ⟨Σ⟩ are the domains and codomains of generators, so there are only orbit-finitely many (line 155).
- The question is whether there are orbit-finitely many morphisms (line 157).

Consequence for the algorithm. Claim 11 and Lemma 14 build new morphisms as composites of specific generators: renamed copies, prefixes, suffixes. Hence every element of ⟨Σ⟩ that the algorithm handles must carry a word over specific generators, not only its graph.

---------------------------------------------------------------------------

## 1. Computational model (equality atoms)

None of this is in the notes. It is the minimum the items below need, and every step cites the fact of §1.1 (lines 185–237) that justifies it. The old calculator's `Core` (patterns, function tables over Aut_supp-orbits, `evalAt`, `compose`, `reduceSupport`) and `Canon2` (canonical forms of objects and morphisms up to Aut(𝔸)) implement P1–P8 for one ambient set Q of orbits of injective tuples modulo groups.

P1 Atoms and renamings.
- Atoms are names, with an unbounded supply of fresh ones.
- A renaming is an injective finite partial map ρ on atoms. x^ρ means x^π for any π ∈ Aut(𝔸) extending ρ. It is well defined when dom ρ ⊇ supp(x):
  - every finite injection extends to a permutation (line 189);
  - x^π depends only on π restricted to supp(x) (line 187).
- Implementation: substitute atoms in the normal form of x.

P2 Supports.
- Elements are finite terms built from atoms, constants (such as ⊥), tuples, tags ((X, Z), x), and objects.
- supp(x) is the set of atoms in the normal form of x. This holds provided every object inside the term is stored by its least support (P5).
- supp(x^π) = supp(x)^π (line 188).
- supp_A(x) = supp(x) ∖ A (line 183).

P3 Orbit test ORB(y; A, x), deciding y ∈ Orbit_A(x).
- Test: supp(y) ∩ A = supp(x) ∩ A, and some bijection β: supp_A(x) → supp_A(y) satisfies x^{β ∪ id} = y. There are at most k! candidates, with k = |supp_A(x)|.
- Equivalent: compare canonical forms in which the atoms outside A are replaced by placeholders, minimised over the local symmetries of x.

P4 Generic copy FRESH(x, A, B).
- Rename each atom of supp_A(x) to a distinct fresh atom, outside A ∪ B and outside every atom in use. The atoms of A are kept.
- The result lies in #_B Orbit_A(x), by Lemma (Generic points of a single orbit). It exists by line 190: every finite set of atoms outside A can be moved outside B by some π ∈ Aut_A(𝔸).
- The proofs use this wherever they say "pick y ∈ #_B Orbit_A(x)" or "choose π ∈ Aut_A(𝔸) moving … outside B":
  - the Fixing Lemma (a), (b), (d);
  - Lemma 6 (the (x_i, f_i));
  - Claim 11 (π);
  - Lemma 14 (g_B).
- For a pair, FRESH((x, f), A, B) renames (supp(x) ∪ supp(f)) ∖ A.

P5 Orbit-finite sets.
- X is stored as (S, [x_1, …, x_n]): a finite support S of X and representatives of its distinct S-orbits. Line 233: an orbit-finite set is a finite union of S-orbits for any S that supports it.
- Membership: x ∈ X iff ORB(x; S, x_j) for some j.
- Renaming: X^π = (S^π, [x_j^π]).
- REFINE(X, A), for finite A ⊇ S, lists representatives of the A-orbits of X:
  - for each x_j, and each injective partial map ι from supp_S(x_j) into A ∖ S, rename dom ι by ι and the other atoms of supp_S(x_j) to fresh atoms;
  - deduplicate with ORB(−; A, −).
  - This lists all A-orbits: how x_j^π sits relative to A is determined by which atoms of supp_S(x_j) π sends into A ∖ S, and where (lines 386–388). Deduplication is needed because that criterion is "not an iff … because of local symmetries" (margin, line 384).
- Equality X = X': refine both to S ∪ S' and compare.
- Least support LSUPP(X):
  - supp(X) = {a ∈ S : S ∖ {a} does not support X}, since the least support exists (lines 173–174);
  - S ∖ {a} supports X iff X^{(a c)} = X for one atom c outside S and outside all representatives (standard fact, not in the notes).
- Objects must be stored by their least support: #_B X, strongness, rebasing and X/Z all use supp(X) itself (see 2.3).
- Practical form, as in the old DSL:
  - an object is F(p), with F a family and p a tuple of parameters enumerating supp(F(p));
  - the family carries its symmetry group G_F = {σ : F(p∘σ) = F(p)};
  - X^π = F(p^π);
  - F(p) is strong iff G_F is trivial.

P6 Functions and morphisms.
- f: X → Y is stored as (C, table): C is a finite support of the graph (so C ⊇ supp(f) ⊇ supp(X)), and the table gives xf for each x ∈ REFINE(X, C).
- EVAL(f, y): find the table entry x and a renaming β of supp_C(x) with x^β = y (P3 with A = C), and return (xf)^β.
  - This is defined because supp(xf) ⊆ supp(x) ∪ supp(f) (line 192).
  - It is independent of β: x^π = x^σ implies (xf)^π = (xf)^σ.
- Composition fg: tabulate EVAL(g, EVAL(f, x)) over REFINE(X, C_f ∪ C_g).
- Least support of the graph: as in P5, testing f^{(a c)} = f on REFINE(X, C ∪ {c}).
- A morphism is the triple (X, f, Y), with support supp(f) ∪ supp(Y).
- Equal morphisms: equal X, equal Y, and equal tables after a common refinement.

P7 Orbits of morphisms and of objects.
- Canonical form of a triple (X, f, Y) up to Aut(𝔸): P3 with A = ∅. This is `Canon2`.
- The number of orbits of a finite list of morphisms is the number of canonical classes.

P8 Equivariant orbit-finite sets of morphisms.
- Σ is given by representatives m_1, …, m_k with pairwise distinct Orbit_∅.
- A specific generator is (index j, renaming).
- An element of ⟨Σ⟩ is a word of specific generators together with its evaluation.
- The objects of ⟨Σ⟩ are the Orbit_∅ of the domains and codomains of the m_j.

P9 Certificates (format for the calculator; not in the notes).
- TRAP-CERT = (kind ∈ {trap, leak}, a word w evaluating to an endomorphism f: X → X, a witness (x, A)). It can be checked by TRAP?/LEAK? (3.1).
- OF-CERT = (orbit representatives of ⟨Σ⟩, each with a word; the number M of orbits; a support bound N).
  - What the notes' arguments pass up is "orbit-finite". By Lemma 1 this is equivalent to a support bound N.
  - Claim 12 also needs the number M' of orbits of the recursive category. So a recursive call must return M' (or an upper bound on it) and N'.

---------------------------------------------------------------------------

## 2. §1 Preliminaries (lines 160–591)

### 2.1 Conventions (lines 162–170)
a, b, c are atoms; A, B, C finite sets of atoms; X, Y, Z orbit-finite sets; x, y, z their elements; f, g, h morphisms; Σ, Δ, Γ sets of morphisms; π, σ, τ permutations. No algorithmic content.

### 2.2 §1.1 Orbits (lines 172–237)

Definitions (lines 173–184).
- supp(x) is the least support: a finite A supports x iff A ⊇ supp(x).
- Aut_A(𝔸) = {π : π fixes every atom of A}.
- Orbit_A(x) = {x^π : π ∈ Aut_A(𝔸)}, the A-orbit, living in the monster set.
- supp_A(x) = supp(x) ∖ A.

Standard facts (lines 185–237), with their algorithmic use:
- x^π = x^σ when π, σ agree on supp(x): P1.
- supp(x^π) = supp(x)^π: P2.
- Injections extend to permutations; finite sets outside A can be moved outside B by Aut_A(𝔸): P1 and P4.
- supp(xf) ⊆ supp(x) ∪ supp(f): P6.
- Finite X: ⋃_{x∈X} supp(x) = supp(X), and supp(x) ∪ supp(x') = supp(x, x'): supports of finite sets and of tuples are unions.
- Nonempty X: ⋂_{x∈X} supp(x) ⊆ supp(X).
- A ∩ supp(x) ⊆ supp(Orbit_A(x)) ⊆ A, and at least one containment is an equality (lines 228–232). Read as a formula:
  - supp(Orbit_A(x)) = supp(x) if supp(x) ⊆ A, and then Orbit_A(x) = {x};
  - supp(Orbit_A(x)) = A otherwise.
- A finitely supported set is orbit-finite iff it is a finite union of A-orbits, for some (equivalently, every) finite A supporting it (lines 233–234). This is the representation P5, independent of the choice of support.
- Orbit-finite sets are closed under finite products, finite disjoint sums, finitely supported subsets, and images under finitely supported functions (lines 235–236).

How to compute Orbit_A(x).
- Orbit_A(x) is infinite unless supp(x) ⊆ A. Store it as (A, [x]).
- Membership: ORB.
- Dimension: |supp_A(x)| (2.4).
- Support: by the formula above.
- Generic points: FRESH (2.4).
- Refinement into (A ∪ B)-orbits: REFINE.

### 2.3 Lemma 1 (statement lines 240–245, proof 246–261)

Statement. ⟨Σ⟩ has orbit-finitely many morphisms iff sup over (X →f Y) ∈ ⟨Σ⟩ of |supp(f)| is finite.

What it computes.
- (⇒) From an OF-CERT: N = the maximum of |supp(f)| over the orbit representatives. The size of supports is constant on orbits.
- (⇐) From a support bound N:
  - let K be the maximum of |supp(X)| over the object representatives;
  - every morphism X →f Y is supported by supp(f) ∪ supp(Y), a set of at most N + K atoms containing supp(X) ∪ supp(Y);
  - the triples (X, Y, A) with |A| ≤ N + K and A ⊇ supp(X, Y) form an orbit-finite set;
  - for each such triple, the A-supported morphisms X → Y are unions of A-orbits of X × Y, and there are finitely many.
  - This gives an explicit, computable upper bound on the number of orbits of ⟨Σ⟩.
- Algorithmic use, not in the notes: Σ, Σ^{≤2}, Σ^{≤3}, … is an increasing chain of equivariant subsets of that orbit-finite set.
  - The chain stabilises after at most that many strict steps.
  - The first n with Σ^{≤n+1} = Σ^{≤n} gives ⟨Σ⟩ = Id ∪ Σ^{≤n}.
  - So a support bound makes plain saturation terminate, with an a priori bound on the number of rounds.

Certificate. Converts between "support bound N" and "orbit-finite".
- Used in the base case of §3 (bound ⇒ orbit-finite).
- Used in Lemma 6 (unbounded ⇒ orbit-infinite).
- Used twice in Claim 12: orbit-finite ⟨Δ'⟩ ⇒ bound N', and bound N ⇒ orbit-finite ⟨Δ⟩.

Effectivity. The supremum ranges over all of ⟨Σ⟩, so it is not computable as stated. The proof uses a given number N and the computable K.

### 2.4 Definition 2 (lines 264–298) and the bullets after it (lines 300–312)

Statement. Let X be orbit-finite.
- For x ∈ X, supp_X(x) = supp_{supp(X)}(x) = supp(x) ∖ supp(X).
- |supp_X(x)| is constant on each supp(X)-orbit, so it is bounded on X.
- dim(X) = max over x ∈ X of |supp_X(x)|, with dim(∅) = −∞.
- For finite B ⊆ 𝔸: #_B X = {x ∈ X : |supp_X(x)| = dim(X) and supp_X(x) ∩ B = ∅}, the B-generic points.

Bullets (lines 300–312):
- #_{B'} X ⊆ #_B X for finite B' ⊇ B.
- #_{B ∪ supp(X)} X = #_B X = #_{B ∖ supp(X)} X.
- x ∈ #_B X iff x still has dim(X) atoms outside supp(X) ∪ B.
- (#_B X)^π = #_{B^π} X^π.
- #_B X is supported by B ∪ supp(X), so it is orbit-finite.

Computation, for X = (S, reps) with S = supp(X) (P5):
- dim(X) = max_j |supp_S(x_j)|.
- Membership test x ∈ #_B X: x ∈ X and |supp(x) ∖ (supp(X) ∪ B)| = dim(X) (third bullet).
- #_B X as a set: see Lemma (Generic points of a set).
- #_B X needs the least support. Example: X = 𝔸 and S = {a} give #_∅ 𝔸 = 𝔸, but "generic relative to S" would give 𝔸 ∖ {a}.

Effectivity: finite.

### 2.5 Lemma (Generic points of a single orbit) (statement lines 319–367, proof 368–399)

Statement. Let x be finitely supported and let A, B ⊆ 𝔸 be finite. For every x' ∈ Orbit_A(x), supp_{Orbit_A(x)}(x') = supp_A(x'). So:
- dim(Orbit_A(x)) = |supp_A(x)|;
- #_B Orbit_A(x) = {x' ∈ Orbit_A(x) : supp_A(x') ∩ B = ∅}.

Moreover:
- (a) #_B Orbit_A(x) is a single (A ∪ B)-orbit, hence nonempty, in Orbit_A(x). It is the unique one of maximal dimension, dim(Orbit_A(x)).
- (b) If Orbit_{A'}(x') ⊆ Orbit_A(x) has the same dimension, then #_B Orbit_{A'}(x') ⊆ #_B Orbit_A(x). In particular this applies when x' = x and A' ⊇ A, with A' ∖ A disjoint from supp(x).

What it computes.
- The dimension of an A-orbit: |supp(x) ∖ A|.
- #_B Orbit_A(x) = Orbit_{A∪B}(FRESH(x, A, B)), a one-orbit representation. This is the justification of P4.
- Membership: x' ∈ Orbit_A(x) and (supp(x') ∖ A) ∩ B = ∅.
- The hypothesis of (b), checked finitely:
  - Orbit_{A'}(x') ⊆ Orbit_A(x) iff x' ∈ Orbit_A(x) and (A ⊆ A' or supp(x') ⊆ A'). This is my derivation, not in the notes. In every use in the notes A' ⊇ A, where inclusion is automatic.
  - The dimensions agree iff |supp(x') ∖ A'| = |supp(x) ∖ A|.

Proof content. In (a), Orbit_{A∪B}(x^π) = Orbit_{A∪B}(x^τ) whenever π and τ map the same subset of supp_A(x) into B in the same way. This is how REFINE enumerates the (A ∪ B)-orbits of an A-orbit.

### 2.6 Lemma (Generic points of a set) (statement lines 402–439, proof 440–451)

Statement. Let X be orbit-finite, and X = Orbit_{supp X}(x_1) ⊔ ⋯ ⊔ Orbit_{supp X}(x_n), where x_1, …, x_k are exactly the orbits with |supp_X(x)| = dim(X) and the rest have lower dimension. For every finite B:
- (a) the (B ∪ supp X)-orbits of X of dimension dim(X) are #_B Orbit_{supp X}(x_1), …, #_B Orbit_{supp X}(x_k); every other (B ∪ supp X)-orbit of X has smaller dimension;
- (b) #_B X = #_B Orbit_{supp X}(x_1) ⊔ ⋯ ⊔ #_B Orbit_{supp X}(x_k).

What it computes. GEN(X, B) = (B ∪ supp(X), [FRESH(x_i, supp X, B) : i ≤ k]): #_B X as exactly k = deg(X) orbits, one representative each. Every "generic point" of the later proofs comes from this.

### 2.7 Definition 3 (lines 455–458) and lines 459–463

Statement.
- deg(X) is the number of supp(X)-orbits of X of dimension dim(X).
- The Morley's of X are μ(X) = (dim(X), deg(X)), ordered lexicographically.
- μ(∅) = (−∞, 0), and every nonempty X has μ(X) ∈ ℕ × ℕ_{≥1}.
- supp(X) can be replaced by any finite A ⊇ supp(X): dim(X) is the largest dimension of an A-orbit of X, and deg(X) is the number of A-orbits of that dimension.

Computation. MU(X), from any (S, reps) with S ⊇ supp(X):
- dim = max_j |supp_S(x_j)|;
- deg = #{j : |supp_S(x_j)| = dim}.
- MU needs no least support. Comparison is lexicographic.

### 2.8 The Lemma after Definition 3 (lines 464–477)

Statement. Let X and Y be orbit-finite.
- (a) μ(X) = μ(#_B X) for every finite B.
- (b) If X ⊆ Y, then μ(X) ≤ μ(Y).
- (c) Let f: X → Y be supported by some finite A. Then:
  - f maps each A-orbit Orbit_A(x) of X onto Orbit_A(xf), with supp_A(x) ⊇ supp_A(xf), so dim(Orbit_A(xf)) ≤ dim(Orbit_A(x));
  - hence μ(Xf) ≤ μ(X);
  - if f is injective, then supp_A(xf) = supp_A(x): no dimension drops and no orbits merge, so μ(Xf) = μ(X).

What it computes.
- IMAGE(f) = (A, dedup{EVAL(f, x) : x ∈ REFINE(X, A)}), for A a support of f, and then μ(Xf).
- (a) is the fact behind Claim 10 (line 1114).
- (c) is used in §5–§7 (top and low generators).

### 2.9 §1.4 set-up (lines 480–482), Definition 4 (lines 483–508), equivariance (lines 510–511)

Set-up. X →f X is an endomorphism of an orbit-finite X, x ∈ X, and A ⊇ supp(X) is finite, so Orbit_A(x) ⊆ X.

Definition 4. f generically fixes Orbit_A(x) if f is the identity on #_{supp(f)} Orbit_A(x).

Equivariance. If f generically fixes Orbit_A(x), then f^π, an endomorphism of X^π, generically fixes Orbit_A(x)^π.

Effectivity. As stated, the definition quantifies over the infinite set #_{supp f} Orbit_A(x). The finite test is GF below.

### 2.10 Fixing Lemma (statement lines 513–532, proof 533–591)

Statement. Let X →f X, x and A be as in §1.4.
- (a) The following are equivalent:
  - (i) f fixes all points of #_B Orbit_A(x) for all finite B ⊇ supp(f);
  - (ii) f fixes all points of #_{supp f} Orbit_A(x), i.e. f generically fixes Orbit_A(x);
  - (iii) f fixes all points of #_B Orbit_A(x) for some finite B ⊇ supp(f);
  - (iv) f fixes some point of #_B Orbit_A(x) for some finite B ⊇ supp(f).
- (b) If endomorphisms f_1, …, f_n of X all generically fix Orbit_A(x), so does f_1⋯f_n.
- (c) Let A' ⊇ supp(X) be finite. If Orbit_{A'}(x') ⊆ Orbit_A(x) has the same dimension, then f generically fixes Orbit_{A'}(x') iff it generically fixes Orbit_A(x).
- (d) Let X →g Y →h X be morphisms with A ⊇ supp(g) ∪ supp(Y). If gh generically fixes Orbit_A(x), then hg generically fixes Orbit_A(xg).

Finite test GF(f, x, A).
- Preconditions: A ⊇ supp(X) finite, x ∈ X.
- Steps:
  1. Let C be any known finite support of f. It need not be the least.
  2. y := FRESH(x, A, C).
  3. Return [EVAL(f, y) = y].
- Correct by (a): y ∈ #_C Orbit_A(x) with C ⊇ supp(f). If f fixes y, then (iv) holds and so (ii). If f does not fix y, then (iii) fails, hence (ii) fails.
- Cost: one evaluation. Thanks to (a), the least support of f is not needed.

Constructions in the proof.
- (a) (iv)⇒(ii): if f fixes y ∈ #_{B_0} Orbit_A(x), then #_{supp f} Orbit_A(x) = Orbit_{supp(f) ∪ A}(y), and y^π f = y^π f^π = (yf)^π = y^π for π ∈ Aut_{supp(f) ∪ A}(𝔸).
- (b) B = supp(f_1) ∪ ⋯ ∪ supp(f_n). Each f_j fixes all of #_B Orbit_A(x), hence so does the composite, and B ⊇ supp(f_1⋯f_n). Computationally: one point FRESH(x, A, ⋃ C_j) is fixed by every f_j.
- (c) ∅ ≠ #_{supp f} Orbit_{A'}(x') ⊆ #_{supp f} Orbit_A(x), then (a). Use: lets a witness's A be enlarged to A_+ (Claim 11).
- (d) B = supp(gh) ∪ supp(hg) and x' := FRESH(x, A, B).
  - Then x'gh = x', so x'g is fixed by hg.
  - x'g ∈ #_B Orbit_A(xg), since Orbit_A(x)g = Orbit_A(xg) (A ⊇ supp g) and supp_A(x'g) ⊆ supp_A(x').
  - Then (a). Use: Claim 11, step 1.

---------------------------------------------------------------------------

## 3. §2 Traps and leaks (lines 594–787)

### 3.1 Definition 5 (lines 595–634)

Statement.
- An endomorphism X →f X (in ⟨Σ⟩) is a trap, witnessed by (x, A) for some x ∈ X and some finite A ⊇ supp(X), if:
  1. f generically fixes Orbit_A(x); and
  2. xf ≠ x, but f generically fixes Orbit_A(xf).
- It is a leak, witnessed by (x, A) as above, if:
  1. f generically fixes Orbit_A(x); and
  2. some atom of supp_A(x) is missing from supp(xf), i.e. supp_A(x) ⊄ supp_A(xf). In particular xf ≠ x.

Tests for a given witness.
- TRAP?(f, x, A) := A ⊇ supp(X) ∧ x ∈ X ∧ GF(f, x, A) ∧ EVAL(f, x) ≠ x ∧ GF(f, xf, A).
- LEAK?(f, x, A) := A ⊇ supp(X) ∧ x ∈ X ∧ GF(f, x, A) ∧ (supp(x) ∖ A) ⊄ supp(xf).
- At most three evaluations each.

Deciding whether a given f is a trap (some witness exists).
- As stated, Definition 5 quantifies over infinitely many finite A ⊇ supp(X).
- The grey bullet of the margin remark of Lemma 6 (lines 645–652) reduces this: if (x, A) witnesses f, so does (x, A ∩ supp(f)).
  - Note A ∩ supp(f) ⊇ supp(X), since supp(f) ⊇ supp(X).
  - The argument also works with any support C ⊇ supp(f) in place of supp(f), via the Fixing Lemma (a)(iv) with B = C.
- By equivariance (the first bullet, line 642), for fixed A ⊆ C the witness condition on x is invariant under Aut_C(𝔸), which fixes f, X and A.
- Procedure IS-TRAP(f), and likewise IS-LEAK(f): for each A with supp(X) ⊆ A ⊆ C, and each x ∈ REFINE(X, C), test TRAP?(f, x, A). This is finite.
- The remark itself says that requiring A ⊆ supp(f) "doesn't … add to the semi-effective search procedure". That is right for a search that dovetails over triples (f, x, A). For a test on one given f, this reduction is what makes the test finite.

Examples: §8, E8.

### 3.2 Lemma 6 (statement lines 637–655, proof 656–724)

Statement. If ⟨Σ⟩ contains a trap or a leak, then it is orbit-infinite.

Construction in the proof. Input: f ∈ ⟨Σ⟩ (a word), a trap or a leak witnessed by (x, A), and n ≥ 1.
1. (x_1, f_1) := (x, f).
2. For i = 2, …, n: (x_i, f_i) := FRESH((x, f), A, supp(x_1, f_1, …, x_{i−1}, f_{i−1})). That is, x_i = x^{π_i} and f_i = f^{π_i}, with π_i ∈ Aut_A(𝔸) renaming (supp(x) ∪ supp(f)) ∖ A to fresh atoms.
3. Each f_i is in ⟨Σ⟩ by equivariance; its word is f's word renamed. Each f_i is an endomorphism of X, since π_i fixes supp(X) ⊆ A.
4. Output F_n := f_1 f_2 ⋯ f_n, with |supp(F_n)| ≥ n.

Why |supp(F_n)| ≥ n, as in the proof:
- The supp_A((x_i, f_i)) are pairwise disjoint. Hence x_i ∈ #_{supp f_j} Orbit_A(x) and x_i f_i ∈ #_{supp f_j} Orbit_A(xf) for i ≠ j.
- Each f_j generically fixes Orbit_A(x), so x_i f_1⋯f_{i−1} = x_i.
- If f is a trap: each f_j also generically fixes Orbit_A(xf). So x_i F_n = x_i f_i ≠ x_i.
- If f is a leak: let a_i ∈ supp_A(x_i) ∖ supp_A(x_i f_i). Then a_i ∉ supp_A(f_j) for j ≠ i, and supp_A(x_i F_n) ⊆ supp_A(x_i f_i) ∪ ⋃_{j>i} supp_A(f_j). So x_i F_n ≠ x_i.
- By the Fixing Lemma (b), F_n generically fixes Orbit_A(x). So x_i ∉ #_{supp F_n} Orbit_A(x), i.e. supp(F_n) meets each supp_A(x_i). These sets are pairwise disjoint.
- Lemma 1 concludes.

Certificate. Lemma 6 is what makes a TRAP-CERT a certificate of orbit-infiniteness. It turns the TRAP-CERT into the explicit family (F_n). A calculator can display F_n for a chosen small n, together with supp(F_n).

Margin remark (lines 639–654). Traps and leaks can be searched semi-effectively "by going through orbits of longer and longer compositions":
- if (x, A) witnesses f, then (x^π, A^π) witnesses f^π;
- and (x, A ∩ supp(f)) also witnesses f (grey).

Effectivity. "Arbitrarily large n" is an infinite family. The finite object is the TRAP-CERT itself.

### 3.3 Transfer Lemma (statement lines 727–753, proof 754–787)

Statement. Let X →f X and X' →f' X' be endomorphisms (in ⟨Σ⟩ and in some other ⟨Σ'⟩), and let:
- A ⊇ supp(X) ∪ supp(X') be finite;
- Y ⊆ X be a subset supported by A;
- ⌜−⌝: Y → X', y ↦ ⌜y⌝, be an injection supported by A, with image ⌜Y⌝, such that for every y ∈ Y with ⌜y⌝f' ∈ ⌜Y⌝: yf ∈ Y and ⌜yf⌝ = ⌜y⌝f'.

If f' is a trap (respectively, a leak) witnessed by (⌜x⌝, A), where x ∈ Y and ⌜x⌝f' ∈ ⌜Y⌝, then f is a trap (respectively, a leak) witnessed by (x, A).

What it computes. Nothing needs to be searched: the witness of f is (x, A), read off from the witness (⌜x⌝, A) of f'. The kind is preserved.

Checking the hypotheses.
- Finite: the set of y violating the compatibility condition is supported by A ∪ supp(f) ∪ supp(f'), so check one y per orbit of REFINE(Y, A ∪ C_f ∪ C_f').
- In the uses in the notes, the hypotheses hold by construction:
  - Claim 11, by the dichotomy;
  - §6, line 2245;
  - §7, line 2427.

Proof content.
- supp_A(⌜y⌝) = supp_A(y), so ⌜−⌝ maps #_B Orbit_A(y) into #_B Orbit_A(⌜y⌝).
- With B = supp(f) ∪ supp(f'), a point y ∈ #_B Orbit_A(x) satisfies ⌜yf⌝ = ⌜y⌝f' = ⌜y⌝, so yf = y. Then the Fixing Lemma (a).
- Trap: the same argument at xf.
- Leak: supp_A(x) = supp_A(⌜x⌝) ⊄ supp_A(⌜x⌝f') = supp_A(xf).

---------------------------------------------------------------------------

## 4. §3 The induction (lines 792–870): recursion skeleton

Definitions (lines 793–806).
- A category is trapless (respectively, leakless) if it contains no traps (respectively, no leaks).
- μ(Σ) = max over objects X of ⟨Σ⟩ of μ(X), lexicographically, with μ(Σ) = (−∞, 0) if Σ = ∅. The values lie in {(−∞, 0)} ∪ (ℕ × ℕ_{≥1}), which is well-ordered.
- Computation: MU of each object representative, then the maximum. μ is invariant under renaming.

Theorem 7 (lines 796–798). If ⟨Σ⟩ is trapless and leakless, then it is orbit-finite.
- Algorithmic reading, with Lemma 6: SOLVE(Σ) returns an OF-CERT or a TRAP-CERT.
- Theorem 7 is proved by induction on μ(Σ), so SOLVE recurses on strictly smaller μ, which terminates because the order is well-founded.

Base case μ(Σ) < (1, 1) (lines 809–826).
- Every object has dimension ≤ 0, so supp(X) ⊇ supp(x) for every x ∈ X.
- Every morphism X →f Y is supported by supp(X) ∪ supp(Y), of bounded size. By Lemma 1, ⟨Σ⟩ is orbit-finite.
- Algorithm: plain saturation. It terminates because the bound 2K on supports is known in advance (2.3).
- Output: OF-CERT with N ≤ 2K.
- No TRAP-CERT exists in the base case (Lemma 6). Directly: at dimension ≤ 0 every A-orbit with A ⊇ supp(X) is a singleton.

Inductive step (lines 828–859).
- Fix (r, d) ≥ (1, 1). The IH is Theorem 7 for every Σ' with μ(Σ') < (r, d).
- Show ⟨Σ⟩ is orbit-finite for μ(Σ) = (r, d) with ⟨Σ⟩ trapless and leakless.
- These assumptions stand until the end of §7.
- The reductions go §7 → §6 → §5 → §4 (call graph, margin lines 829–854). The IH is called in §4, on Δ', and in §7, on Γ'.
- In this spec, the IH is the black box SOLVE(Δ').

---------------------------------------------------------------------------

## 5. §4 Morphisms acting canonically on one orbit of strong objects (lines 874–1732)

### 5.1 Strong sets (lines 875–879)

Statement. A finitely supported set X is strong if, for all π ∈ Aut(𝔸): X^π = X ⟺ π fixes every atom of supp(X). The implication from right to left always holds.

Test STRONG?(X).
- X^π depends only on π restricted to supp(X), and X^π = X forces supp(X)^π = supp(X).
- So X is strong iff X^σ ≠ X for every non-identity permutation σ of supp(X), extended by the identity.
- That is |supp X|! equality tests (P5). In the family form F(p): strong iff G_F is trivial.

Examples: §8, E14.

### 5.2 Definition 8, rebasing (lines 890–895), and its well-definedness (lines 897–930)

Statement. Let X and Y be strong sets in the same orbit. The rebasing of x ∈ #_{supp(Y)} X from X to Y is x^{X→Y} = x^π, where π ∈ Aut_{supp_X(x)}(𝔸) satisfies X^π = Y.

Well-defined (lines 918–930).
- Any two such π agree on supp(x) = supp_X(x) ⊔ (supp(X) ∩ supp(x)): on the first part because it is fixed, on the second because X is strong.
- Such a π exists. Any ρ with X^ρ = Y restricts to a bijection supp(X) → supp(Y). Extend it to a permutation of supp(X) ∪ supp(Y), and by the identity elsewhere. This lies in Aut_{supp_X(x)}(𝔸), because supp_X(x) is disjoint from supp(X) ∪ supp(Y) for x ∈ #_{supp Y} X.

Computation.
- BETA(X, Y): the bijection β: supp(X) → supp(Y) with X^β = Y. Find it by search over bijections. It is unique when X is strong. If none exists, X and Y are not in the same orbit; this is the same-orbit test.
  - In the family form X = F(p), Y = F(q): β(p_k) = q_k.
- REBASE(x, X, Y), for x ∈ #_{supp Y} X: rename the atoms of supp(x) ∩ supp(X) by β, and keep the atoms of supp_X(x).
  - This renaming is injective, because supp_X(x) is disjoint from supp(X) ∪ supp(Y).
  - Pure renaming: no search, no evaluation.

### 5.3 Lemma 9, rebasing (statement lines 933–947, proof 948–971)

Statement. Let X, Y, Z be strong sets in the same orbit.
- (a) supp_Y(x^{X→Y}) = supp_X(x) for every x ∈ #_{supp(Y)} X. So x^{X→Y} ∈ #_B Y iff x ∈ #_B X, for every finite B; in particular x^{X→Y} ∈ #_{supp(X)} Y.
- (b) x^{X→X} = x for x ∈ #_{supp(X)} X = #_∅ X; and (x^{X→Y})^{Y→Z} = x^{X→Z} for x ∈ #_{supp(Y) ∪ supp(Z)} X.
- (c) The map #_{supp(Y)} X → #_{supp(X)} Y, x ↦ x^{X→Y}, is supported by supp(X) ∪ supp(Y).

Algorithmic use.
- (a) keeps genericity across rebasing (Claim 11, steps 2 and 3; Lemma 14, step 2).
- (b) makes rebasing a functor on generic points. Hence a canonical endomorphism fixes #_∅ X (line 1028), and g_B undoes rebasing (Lemma 14, step 2).
- (c) makes canonicity testable on finitely many points (5.4), and gives the support of the generic part in Claim 12.

### 5.4 Acting canonically (lines 974–1029)

Statement.
- A morphism X →f Y between strong sets in the same orbit acts canonically if xf = x^{X→Y} for all x ∈ #_{supp(Y)} X.
- An endomorphism that acts canonically fixes every generic point of X, by Lemma 9(b).

Test CAN?(f) (my construction; the notes state no test). Returns yes, or a point x with xf ≠ x^{X→Y}.
- D := #_{supp Y} X = GEN(X, supp Y).
- On D, both x ↦ xf and x ↦ x^{X→Y} are supported by C := C_f ∪ supp(Y): use supp(X) ⊆ supp(f) and Lemma 9(c).
- So the set where they agree is a union of C-orbits. Test one point per orbit of REFINE(D, C).
- Needs supp(X) and supp(Y) least. For an endomorphism, the test is "f fixes each point of REFINE(#_∅ X, C_f)".

Margin example: the running example q_abc / L_abc / Δ (§8, E16).

### 5.5 §4.1 standing assumptions (lines 1033–1038)

Statement.
- Δ is a nonempty equivariant orbit-finite set of morphisms, with μ(Δ) = (r, d) ≥ (1, 1) and ⟨Δ⟩ trapless and leakless.
- The objects of ⟨Δ⟩ are strong and lie in a single orbit.
- Every morphism of ⟨Δ⟩ acts canonically.
- Consequently all objects have Morley's (r, d), with r ≥ 1.

Effectivity.
- Finite: "nonempty", "strong", "single orbit", and μ(Δ).
- Not effective as stated: "⟨Δ⟩ trapless and leakless" and "every morphism of ⟨Δ⟩ acts canonically" quantify over all of ⟨Δ⟩. See §6 for what the proof actually uses.

### 5.6 ⊥, tags, X/Z, f/Z and Δ' (lines 1040–1109)

Statement.
- ⊥ is a fixed equivariant element that does not occur in any object of ⟨Δ⟩.
- For objects X and Z of ⟨Δ⟩, and for x ∈ X or x = ⊥: ⌜x⌝^X_Z = ((X, Z), x).
- X/Z = {⌜x⌝^X_Z : x ∈ (X ∖ #_{supp(Z)} X) ⊔ {⊥}}. That is, the supp(Z)-generic points of X are collapsed to ⊥, and the result is tagged with (X, Z).
- For a generator (X →f Y) ∈ Δ, f/Z: X/Z → Y/Z is given by:
  - ⌜⊥⌝^X_Z ↦ ⌜⊥⌝^Y_Z;
  - ⌜x⌝^X_Z ↦ ⌜xf⌝^Y_Z if xf ∉ #_{supp(Z)} Y;
  - ⌜x⌝^X_Z ↦ ⌜⊥⌝^Y_Z if xf ∈ #_{supp(Z)} Y.
- Δ' = {X/Z →(f/Z) Y/Z : (X →f Y) ∈ Δ, Z an object of ⟨Δ⟩}.
- The tag makes X/Z determine X and Z, even when X ∖ #_{supp Z} X is empty. So supp(X/Z) = supp(X) ∪ supp(Z), and composable generators of Δ' agree on Z.

Construction QUOT.
- X/Z: let S := supp(X) ∪ supp(Z). The representatives are:
  - ⌜x⌝^X_Z for each x ∈ REFINE(X, S) with |supp(x) ∖ S| < r;
  - ⌜⊥⌝^X_Z.
  The S-orbits dropped are exactly the deg(X) orbits making up #_{supp Z} X: by Lemma (Generic points of a set) (a), and since x ∉ #_{supp Z} X iff |supp(x) ∖ S| < dim(X) = r (line 306).
- f/Z: tabulate over REFINE(X/Z, C_f ∪ supp(Y) ∪ supp(Z)), applying the three cases. The test "xf ∈ #_{supp Z} Y" is |supp(xf) ∖ (supp Y ∪ supp Z)| = r.
- Δ' representatives:
  - for each representative f: X → Y of Δ, and each Z ∈ REFINE(Obj, C_f ∪ supp(Y)), where Obj = Orbit_∅(X) is the single orbit of objects, emit (X/Z, f/Z, Y/Z);
  - deduplicate up to Aut(𝔸) (P7);
  - each generator of Δ' keeps its preimage (f, Z). Claim 11 needs a preimage f_i for each letter; any preimage works.
- Objects of ⟨Δ'⟩: X/Z for X = Obj's representative and Z ∈ REFINE(Obj, supp X).

Margin example: §8, E17. The notes write μ(Δ') = (0, 7) for the running example.

### 5.7 Claim 10 (statement lines 1111–1113, argument 1114–1119)

Statement. Δ' is equivariant and orbit-finite with μ(Δ') < (r, d).

Argument in the text.
- It follows from μ(#_{supp Z} X) = μ(X) and standard Morley results.
- Directly: dim({⌜x⌝^X_Z : x ∈ X ∖ #_{supp Z} X}) < r and dim({⌜⊥⌝^X_Z}) = 0 < r, so dim(X/Z) < r.
- Δ' is defined equivariantly (⊥ is equivariant) from Δ × objects of ⟨Δ⟩, which is equivariant and orbit-finite.
- A longer proof is commented out (lines 1121–1138).

What it computes.
- μ(Δ') = max over the objects of ⟨Δ'⟩ of MU(X/Z), displayed next to μ(Δ) = (r, d).
- The drop is always in the first coordinate, dim < r, not only in the degree. This holds because supp_{X/Z}(⌜x⌝) = supp(x) ∖ (supp X ∪ supp Z) has fewer than r atoms for every point that is kept.

Certificate. None. Claim 10 justifies the recursive call SOLVE(Δ').

### 5.8 Claim 11 (statement lines 1140–1142, proof 1143–1437)

Statement. As ⟨Δ⟩ is trapless and leakless, so is ⟨Δ'⟩.

Algorithmic reading: LIFT, which turns a TRAP-CERT of ⟨Δ'⟩ into a TRAP-CERT of ⟨Δ⟩.

Input.
- A word h = (f_1/Z)⋯(f_n/Z) over Δ', with chosen preimages (X_{i−1} →f_i X_i) ∈ Δ.
- h is an endomorphism of X_0/Z, a trap or a leak witnessed by (⌜x⌝, A), with A ⊇ supp(X_0/Z) = supp(X_0) ∪ supp(Z).
- Write ⌜−⌝ for ⌜−⌝^{X_0}_Z.

L0, basic considerations (lines 1151–1156).
- X_n = X_0, because the tag determines the object. Put f := f_1⋯f_n.
- Since ⌜x⌝h ≠ ⌜x⌝, we have n ≥ 1 and x ≠ ⊥. So x ∈ X_0 ∖ #_{supp Z} X_0.

The dichotomy (lines 1158–1180). For y ∈ X_0 ∖ #_{supp Z} X_0:
- if y f_1⋯f_j ∉ #_{supp Z} X_j for j = 1, …, n, then ⌜y⌝h = ⌜yf⌝;
- otherwise ⌜y⌝h = ⌜⊥⌝.

Computationally, trace x_j := x f_1⋯f_j for j = 0, …, n, and let E := {j ≥ 1 : x_j ∈ #_{supp Z} X_j}. Then ⌜x⌝h = ⌜⊥⌝ iff E ≠ ∅.

L1, Transfer case: E = ∅, i.e. ⌜x⌝h ≠ ⌜⊥⌝ (lines 1181–1186).
- Output: f = f_1⋯f_n with witness (x, A), of the same kind as h.
- This is the Transfer Lemma with:
  - Y := X_0 ∖ #_{supp Z} X_0;
  - ⌜Y⌝ := (X_0/Z) ∖ {⌜⊥⌝};
  - y ↦ ⌜y⌝, an injection supported by supp X_0 ∪ supp Z ⊆ A;
  - f' := h.
- The compatibility condition is the dichotomy. Margin cube: lines 1159–1171.

L2, the remaining case: E ≠ ∅, i.e. ⌜x⌝h = ⌜⊥⌝ (lines 1188–1434).
- The text notes that h is then both a trap and a leak. The reason (mine, the text gives none):
  - ⌜⊥⌝ has support ⊆ A, so its A-orbit is {⌜⊥⌝}, which h fixes. That makes h a trap.
  - supp_A(x) ≠ ∅, since otherwise condition 1 would give ⌜x⌝h = ⌜x⌝. Also supp_A(⌜⊥⌝) = ∅. That makes h a leak.
- Construction:
  1. Choose i ∈ E. Any i works; the text says the least is not needed. Then x f_1⋯f_i ∈ #_{supp Z} X_i.
  2. A_+ := A ∪ supp(x) ∪ supp(h) ∪ supp(f_1) ∪ ⋯ ∪ supp(f_n). It contains:
     - supp(X_0), …, supp(X_n);
     - supp(f_1), supp(f_1 f_2), …, supp(f);
     - supp(x f_1⋯f_i).
  3. π := (a_1 c_1)⋯(a_m c_m), where a_1, …, a_m enumerate supp_A(x) (nonempty) and c_1, …, c_m are distinct fresh atoms outside A_+. So π ∈ Aut_A(𝔸), π fixes A_+ ∖ supp_A(x), and π² = id.
  4. f^π := f_1^π ⋯ f_n^π, renamed generators. This is in ⟨Δ⟩ by equivariance, and is an endomorphism of X_0 because π fixes supp X_0 ⊆ A.
  5. g := (f_{i+1}⋯f_n) f^π (f_1⋯f_i), an endomorphism of X_i. As a word: f_{i+1}, …, f_n, f_1^π, …, f_n^π, f_1, …, f_i, of length 2n. If i = n, the first block is id_{X_0} (margin, line 1325).
  6. z := x^π f_1⋯f_i ∈ X_i.
  7. Output: TRAP-CERT (trap, g, (z, A_+)). The output is a trap even when h was only a leak.
- Intermediate facts, each with its reason, for step-by-step display:
  - (i) x^π ∈ #_{A_+} Orbit_A(x), and ⌜x^π⌝ ∈ #_{supp h} Orbit_A(⌜x⌝), because supp_A(⌜x^π⌝) = supp_A(x)^π avoids A_+ ⊇ supp(h).
  - (ii) ⌜x^π⌝h = ⌜x^π⌝ ≠ ⌜⊥⌝, by condition 1 for h, since Orbit_A(⌜x⌝) ⊆ (X_0/Z) ∖ {⌜⊥⌝}. By the dichotomy, x^π f_1⋯f_i ∉ #_{supp Z} X_i, and x^π f = x^π.
  - (iii) f generically fixes Orbit_A(x): it fixes x^π ∈ #_{A_+} Orbit_A(x) with A_+ ⊇ supp(f), then the Fixing Lemma (a).
    - So does f^π (equivariance).
    - So does f f^π (Fixing Lemma (b)).
    - f f^π generically fixes the sub-orbit Orbit_{A_+}(x^π) ⊆ Orbit_A(x), which has the same dimension (Fixing Lemma (c)).
  - (iv) Trap condition 1: g generically fixes Orbit_{A_+}(z). Apply the Fixing Lemma (d) to X_0 →(f_1⋯f_i) X_i →((f_{i+1}⋯f_n) f^π) X_0 with A_+ ⊇ supp(f_1⋯f_i) ∪ supp(X_i) and the point x^π.
  - (v) zg ≠ z.
    - zg = ((x f_1⋯f_i)^π)(f_{i+1}⋯f_n)^π(f_1⋯f_i).
    - (x f_1⋯f_i)^π ∈ #_{supp X_i ∪ supp Z} X_i^π: π fixes A_+ ∖ supp_A(x) and sends supp_A(x) outside A_+.
    - φ_1 := (f_{i+1}⋯f_n)^π (f_1⋯f_i): X_i^π → X_i acts canonically. So zg = ((x f_1⋯f_i)^π)^{X_i^π→X_i} ∈ #_{supp Z} X_i, by Lemma 9(a).
    - But z ∉ #_{supp Z} X_i, by (ii).
  - (vi) Trap condition 2: zg ∈ #_∅ X_i and A_+ ⊇ supp(X_i), so Orbit_{A_+}(zg) ⊆ #_∅ X_i. The endomorphism g acts canonically, so it fixes all of #_∅ X_i.

Where the standing hypothesis "every morphism of ⟨Δ⟩ acts canonically" is used. Only at:
- φ_1, at the single point (x f_1⋯f_i)^π (step (v));
- g, on Orbit_{A_+}(zg) ⊆ #_∅ X_i (step (vi)).

Without that hypothesis, TRAP?(g, z, A_+) is a finite test. If it fails, CAN?(φ_1) or CAN?(g) fails at a point, and Lemma 14's construction (5.11) turns that morphism into a TRAP-CERT, provided ⟨Δ⟩ acts semi-canonically (Theorem 15, condition 2).

Margin notes: the pictures of A_+ and π (lines 1202–1214), the two cylinders of g (1228–1305), the zigzag of (d) (1335–1357), the supports under π (1378–1405). Line 1315 has the user's comment on lines 1316–1434: "From here until the end of the proof lies a pure « astuce de merde » courtesy of Claude." It is not an example.

### 5.9 Claim 12 (statement lines 1441–1443, proof 1444–1567)

Statement. If ⟨Δ'⟩ is orbit-finite, then so is ⟨Δ⟩.

Inputs from the recursion (the IH plus Lemma 1):
- M' := the number of orbits of morphisms of ⟨Δ'⟩;
- N' := a bound on |supp| of the morphisms of ⟨Δ'⟩.

From Δ: N_Δ := the maximum of |supp(f)| over the generators. It also bounds |supp(X)| for every object, since the objects lie in one orbit.

Output (the bound).
- N := 2N_Δ + (M' − 1)(2N' + 4N_Δ) + N' + 2N_Δ bounds |supp| of every composite. An identity has support ≤ N_Δ.
- By Lemma 1, ⟨Δ⟩ is orbit-finite. The text calls the bound "very loose".
- Any upper bound on the number of orbits can replace M', since it is only used for t ≤ M' − 1. Any support bound can replace N'.

Construction in the proof: PIECES(w), the piecewise description of a given composite w = f_1⋯f_n: X_0 → X_n, with n ≥ 1.
1. Z := X_n, the target. The f_j/Z are generators of Δ'. Let h_i := (f_1/Z)⋯(f_i/Z): X_0/Z → X_i/Z, with h_0 = id_{X_0/Z}.
2. Generic part G := #_{supp Z} X_0. For x ∈ G: xw = x^{X_0→X_n}.
   - Reason: w acts canonically.
   - Support: supp X_0 ∪ supp X_n, by Lemma 9(c). At most 2N_Δ atoms.
3. Rest R := X_0 ∖ G. Exit sets: Y_i := {x ∈ R : ⌜x⌝^{X_0}_Z h_i = ⌜⊥⌝^{X_i}_Z}, for i = 0, …, n.
   - Y_i is supported by supp(h_i), so |supp(Y_i)| ≤ N'.
   - Y_0 = ∅ and Y_i ⊆ Y_{i+1}, since ⊥ ↦ ⊥.
   - If x ∉ Y_i, then ⌜x⌝h_i = ⌜x f_1⋯f_i⌝^{X_i}_Z.
   - Computation: let C_w := supp X_0 ∪ supp X_n ∪ ⋃_j C_{f_j}. For each x ∈ REFINE(R, C_w), trace x f_1⋯f_j. x ∈ Y_i iff some j ≤ i has x f_1⋯f_j ∈ #_{supp Z} X_j. This is the dichotomy of Claim 11, so it agrees with the definition through h_i.
4. Exit indices I := {i : Y_i ⊊ Y_{i+1}} = {i_1 < ⋯ < i_t}.
5. NSOP bound t ≤ M' − 1 (lines 1520–1528).
   - If i < j and h_j = h_i^π, then Y_j = Y_i^π, which forces Y_i = Y_j. Choose π finitary with π^e = id; then Y_i ⊆ Y_i^π ⊆ ⋯ ⊆ Y_i^{π^e} = Y_i.
   - So h_{i_1}, …, h_{i_t}, h_{i_t+1} lie in pairwise distinct orbits.
   - Display: the P7 classes of h_0, …, h_n, with the exit indices marked.
6. Layer Y_{i+1} ∖ Y_i, for i ∈ I. It is supported by supp(h_i) ∪ supp(h_{i+1}). On it, a point y moves in three stages:
   - y ↦ untag(⌜y⌝h_i) = y f_1⋯f_i: tag, apply h_i, untag. Supported by supp X_0 ∪ supp X_n ∪ supp(h_i).
   - ↦ y f_1⋯f_{i+1}, which lies in #_{supp Z} X_{i+1}. Supported by supp(f_{i+1}).
   - ↦ (y f_1⋯f_{i+1})^{X_{i+1}→X_n}. Reason: the suffix f_{i+2}⋯f_n acts canonically. Supported by supp X_{i+1} ∪ supp X_n.
   - Altogether ≤ 2N' + 4N_Δ atoms.
7. Never-exiting part R ∖ Y_n: xw = untag(⌜x⌝h_n). Supported by supp X_0 ∪ supp X_n ∪ supp(h_n), ≤ N' + 2N_Δ atoms.
8. w is the union of these restrictions, so supp(w) is contained in the union of the piece supports, which is ≤ N.

As a formula, the composite is determined by:
- rebasing on G;
- for each i ∈ I, the data (h_i, f_{i+1}, X_{i+1}) on the layer;
- h_n on the rest.

Where "every morphism of ⟨Δ⟩ acts canonically" is used. Only at:
- w itself, on G;
- the suffixes f_{i+2}⋯f_n for i ∈ I, at the points y f_1⋯f_{i+1} ∈ #_{supp Z} X_{i+1}.

Trapless-ness is not used.

What the proof gives, and what it does not.
- The proof derives only a support bound, from which Lemma 1 gives orbit-finiteness. It does not list ⟨Δ⟩.
- Listing ⟨Δ⟩ needs a saturation bounded by N (2.3), which is not in the proof.
- Claude's earlier note (`algorithm-from-the-proof`, unchecked by the user) instead reads PIECES as an assembly formula: "skeletons", then ASM, then one prepend check. That changes the proof's order and adds lemmas (L2–L4) that are not in the notes. See §9.

Effectivity.
- "For an arbitrary composite" is a universal statement. The finite objects are M' and N', computable only if SOLVE(Δ') returns its orbits or bounds.
- The finitary π of step 5 exists. To exhibit it, search bijections of supp(h_i).

Margin notes: "How f_1⋯f_n can map X_0, part by part" (lines 1458–1506); "For model theorists, this is just because (𝔸, =) has NSOP" (line 1526).

### 5.10 Lemma 13 (statement lines 1571–1573, proof 1574–1580)

Statement. Under the assumptions of §4.1, ⟨Δ⟩ is orbit-finite.

Proof. By Claims 10 and 11, Δ' is equivariant and orbit-finite, with μ(Δ') < (r, d) and ⟨Δ'⟩ trapless and leakless. So ⟨Δ'⟩ is orbit-finite by the IH, and hence so is ⟨Δ⟩ by Claim 12.

Algorithm QSOLVE(Δ), in the proof's order and read contrapositively:
1. Δ' := QUOT(Δ). Display μ(Δ') < (r, d) (Claim 10).
2. res := SOLVE(Δ'), the IH.
3. If res is a TRAP-CERT of ⟨Δ'⟩, given as a word over Δ' with preimages: output LIFT(res), a TRAP-CERT of ⟨Δ⟩ (Claim 11). In the proof this branch is excluded, because Claim 11 is used to verify the IH's hypothesis.
4. If res is an OF-CERT of ⟨Δ'⟩: read off M' and N', compute N (Claim 12), and output "⟨Δ⟩ orbit-finite, supports ≤ N" (Lemma 1).

### 5.11 §4.2: acting semi-canonically (lines 1584–1610)

Statement.
- X →f Y acts semi-canonically if xf = x^{X→Y} for all x ∈ #_{supp(f) ∪ supp(Y)} X.
- The right-hand side is defined, because #_{supp f ∪ supp Y} X ⊆ #_{supp Y} X.
- A morphism that acts canonically also acts semi-canonically.

Test SEMI?(f) (my construction). Returns yes, or the failing point.
- #_{C_f ∪ supp Y} X consists of exactly deg(X) orbits for C := C_f ∪ supp(Y), by Lemma (Generic points of a set). Both maps are C-supported.
- So test the deg(X) points FRESH(x_i, supp X, C), one for each top-dimensional supp(X)-orbit representative x_i.
- Any support C_f ⊇ supp(f) gives the same answer: each (supp f ∪ supp Y)-orbit of #_{supp f ∪ supp Y} X meets #_{C} X.
- For an endomorphism, the test is "f fixes #_{C_f} X".

Margin examples: §8, E22.

### 5.12 Lemma 14 (statement lines 1612–1617, proof 1618–1720)

Statement. Let Δ be an equivariant set of morphisms such that ⟨Δ⟩ is trapless and leakless, with all its objects strong and lying in a single orbit. If every morphism of ⟨Δ⟩ acts semi-canonically, then every morphism of ⟨Δ⟩ acts canonically.

Algorithmic reading: SEED, the constructive contrapositive.
- Input:
  - Δ as above, without assuming trapless or leakless, but with every morphism of ⟨Δ⟩ semi-canonical (in practice: the morphisms SEED touches);
  - φ ∈ ⟨Δ⟩, given as a word, that does not act canonically;
  - a point x ∈ #_{supp Y} X with xφ ≠ x^{X→Y}, as returned by CAN?.
- Output: a TRAP-CERT of ⟨Δ⟩.

Step 1: φ is an endomorphism of X (lines 1619–1639).
- x_0 := the failing point. Then x_0 ∈ #_∅ X ∖ #_{supp φ} X, and x_0 φ ≠ x_0.
- If x_0 φ ∈ #_∅ X: output (trap, φ, (x_0, supp X)).
- Otherwise |supp_X(x_0 φ)| < dim X = |supp_X(x_0)|: output (leak, φ, (x_0, supp X)).
- Reason. For every y ∈ #_∅ X, Orbit_{supp X}(y) is a top-dimensional supp(X)-orbit. So #_{supp φ} Orbit_{supp X}(y) ⊆ #_{supp φ} X, where φ is the identity by semi-canonicity, and φ generically fixes Orbit_{supp X}(y). Apply this to y = x_0, and for the trap also to y = x_0 φ.

Step 2: φ: X → Y with X ≠ Y (lines 1641–1719).
1. β := BETA(X, Y). Extend β to a permutation π of supp X ∪ supp Y, for example by mapping supp Y ∖ supp X bijectively onto supp X ∖ supp Y, with the identity elsewhere. π is finitary, X^π = Y. Let e := the order of π, so π^e = id and e ≥ 2.
2. g := φ^π φ^{π²} ⋯ φ^{π^{e−1}}: Y = X^π → X^{π^e} = X. In ⟨Δ⟩ by equivariance; its word is e − 1 renamed copies of φ's word. (If e = 1 then Y = X and g = id_Y.)
3. B := supp_X(x), which is disjoint from supp X ∪ supp Y.
4. g_B := FRESH((Y, g, X), supp X ∪ supp Y, B). This is a generic copy of the morphism: supp(g) ∖ (supp X ∪ supp Y) is renamed away from B. Then g_B ∈ ⟨Δ⟩, Y → X, and supp_{supp X ∪ supp Y}(g_B) ∩ B = ∅.
5. y_0 := x^{X→Y}. It lies in #_{supp X} Y ⊆ #_∅ Y, and supp_Y(y_0) = B (Lemma 9(a)).
6. y_0 g_B = (y_0)^{Y→X} = x: g_B is semi-canonical, y_0 ∈ #_{supp(g_B) ∪ supp X} Y, and Lemma 9(b).
7. ψ := g_B φ: Y → Y. Then y_0 ψ = xφ ≠ x^{X→Y} = y_0.
8. Apply Step 1 to (ψ, y_0). Output (trap or leak, ψ, (y_0, supp Y)).
- The proof phrases Step 2 positively, "by Step 1, x^{X→Y} = x^{X→Y}(g_B f)". Read contrapositively, Step 1 applied to ψ gives the trap or leak.
- Semi-canonicity is used only at ψ (in the reasoning of Step 1) and at g_B (point 6).

Margin notes:
- the cycle X → X^π → ⋯ → X (lines 1651–1663);
- the cautionary remark: Δ = {t_ab}, where every morphism is semi-canonical but t_ab t_bc t_ca is not canonical, and is a trap and a leak witnessed by (b, {a}). It shows that the lemma needs ⟨Δ⟩ trapless and leakless (lines 1679–1699).

### 5.13 Theorem 15 (lines 1722–1730) and the sentence after it (lines 1731–1732)

Statement.
- Call a nonempty equivariant orbit-finite set Δ of morphisms generically canonical if:
  1. all objects of ⟨Δ⟩ are strong and lie in a single orbit; and
  2. every morphism of ⟨Δ⟩ acts semi-canonically.
- Let Δ be generically canonical, with μ(Δ) = (r, d) and ⟨Δ⟩ trapless and leakless. Then ⟨Δ⟩ is orbit-finite.
- It is introduced by "Altogether, under the inductive hypothesis, we have proved". In the working copy there is no proof environment: the uncommitted edit removed "By Lemma 14 … by Lemma 13 …". The intended proof is Lemma 14, which gives the §4.1 hypothesis, then Lemma 13.
- Lemmas 13 and 14 are now cited nowhere by number.

The sentence after it. "In the next subsection we shall see that in fact, in 2) it is enough to require only the generators Δ to act semi-canonically."
- The next unit is §5, a section, not a subsection.
- What §5 shows is narrower. Claim 20: †-trivial morphisms act semi-canonically. With functoriality (Lemma 19), this gives that all of ⟨Δ_{X†}⟩ acts semi-canonically (line 2128).
- The general statement does hold, by a short argument that is not in the notes:
  - Let X, Y, Z be strong in one orbit, and f: X → Y, g: Y → Z semi-canonical. Put C := supp f ∪ supp g ∪ supp Y ∪ supp Z.
  - For x ∈ #_C X: xf = x^{X→Y} ∈ #_C Y (Lemma 9(a)), so x(fg) = x^{X→Z} (Lemma 9(b)).
  - Both fg and rebasing X → Z are (supp(fg) ∪ supp Z)-supported on #_{supp(fg) ∪ supp Z} X. That set consists of deg(X) orbits, and each meets #_C X.
  - So fg acts semi-canonically. Identities act canonically.
- With this argument (or the sentence), condition 2 becomes a finite test: SEMI? on the generators.

Algorithm GCSOLVE(Δ). Inputs: Δ, μ(Δ) = (r, d) ≥ (1, 1), and the IH (SOLVE below μ).
1. Check condition 1 (STRONG? and the single-orbit test) and condition 2 on the generators (SEMI?, plus the sentence above). This is finite.
2. Lemma 14 says that every morphism of ⟨Δ⟩ acts canonically. As a "for all" over ⟨Δ⟩ this is not effective. The proof needs canonicity only at the specific morphisms listed in 5.8 (φ_1, g) and 5.9 (w and its suffixes after exits).
   - Test CAN? exactly there. On failure, apply SEED (5.12) and output its TRAP-CERT.
   - The order of these checks relative to QSOLVE is a design decision; see §9.
3. Run QSOLVE(Δ) (Lemma 13).

---------------------------------------------------------------------------

## 6. Steps that are not effective as stated

| where | as stated | finite object the proof actually uses |
|---|---|---|
| Lemma 1 | sup of |supp f| over all of ⟨Σ⟩ | a given bound N; K from the object representatives |
| Definition 4 | f is the identity on the infinite set #_{supp f} Orbit_A(x) | one point FRESH(x, A, C), by the Fixing Lemma (a)(iv) |
| Definition 5 | a witness A ranges over all finite A ⊇ supp(X) | A ⊆ supp(f) (grey margin bullet, lines 645–652); x over REFINE(X, C) |
| Definition 2, #_B X | a subset of an infinite set | deg(X) representatives FRESH(x_i, supp X, B) (Lemma (Generic points of a set)) |
| "⟨Σ⟩ trapless and leakless" (§3 onward) | for all endomorphisms of ⟨Σ⟩ and all witnesses: only the complement is semi-decidable (remark of Lemma 6) | used only contrapositively, at constructed morphisms: Lemma 14 Steps 1 and 2 (φ or g_B φ, witness with A = supp of the object); Claim 11 (f_1⋯f_n, or g with (z, A_+)) |
| Lemma 6 | "arbitrarily large n" | the TRAP-CERT; F_n for any chosen n |
| §3 induction | the IH for all Σ' below μ | one recursive call SOLVE(Δ') in §4 (and others in §5–§7) |
| §4.1 "every morphism of ⟨Δ⟩ acts canonically" | for all of ⟨Δ⟩ | Claim 11: φ_1 = (f_{i+1}⋯f_n)^π(f_1⋯f_i) at (x f_1⋯f_i)^π, and g on Orbit_{A_+}(zg). Claim 12: w on #_{supp X_n} X_0, and the suffixes f_{i+2}⋯f_n at the exit points |
| Theorem 15, condition 2 | every morphism of ⟨Δ⟩ semi-canonical | the generators, by the sentence after Theorem 15 (argument in 5.13) |
| Lemma 14 | if all are semi-canonical, then all are canonical | SEED: one non-canonical φ with a failing point gives a TRAP-CERT |
| Claim 11 | "suppose we had a trap h" | a word for h over Δ', with preimages f_i of its letters |
| Claim 12 | a bound for "an arbitrary composite"; M', N' exist by the IH | M', N' from SOLVE(Δ')'s output; PIECES(w) for any given w |
| Claim 12, NSOP | "we may choose π finitary" | a bijection of supp(h_i), found by search |
| Lemma 14, Step 2 | "π can be taken to be finitary" | the extension of BETA(X, Y) to a permutation of supp X ∪ supp Y |
| Base case | ⟨Σ⟩ orbit-finite | saturation, bounded in advance by Lemma 1 with N = 2K |
| Definition 8 | "π ∈ Aut_{supp_X(x)}(𝔸) with X^π = Y" | the renaming β ∪ id on supp(x) |

Everything else in §1, §2 and §4 is a finite computation on orbit representatives (P1–P9).

---------------------------------------------------------------------------

## 7. Certificates passed up: summary

| step | trap or leak upward | orbit-finiteness upward |
|---|---|---|
| Lemma 6 | TRAP-CERT ⇒ orbit-infinite, via the explicit F_n | — |
| Transfer Lemma | witness (⌜x⌝, A) of f' ⇒ the same witness (x, A) of f, same kind | — |
| Base case | none exist | saturation; supports ≤ 2K |
| Claim 11 | TRAP-CERT of ⟨Δ'⟩ ⇒ (f_1⋯f_n, (x, A)), same kind (Transfer case), or (trap, g, (x^π f_1⋯f_i, A_+)) (remaining case) | — |
| Claim 12 | — | (M', N') of ⟨Δ'⟩ ⇒ support bound N for ⟨Δ⟩ |
| Lemma 1 | — | support bound ⇔ orbit-finite |
| Lemma 14 | non-canonical φ ⇒ (φ, (x_0, supp X)), or (g_B φ, (x^{X→Y}, supp Y)), a trap or a leak by Step 1's test | — |
| Lemma 13 / Theorem 15 | as Claim 11, plus Lemma 14 wherever canonicity fails | N from Claim 12 |

In §4 a trap arises only in two ways: lifted from the recursion (Claim 11), or created at a failure of canonicity (Lemma 14).

---------------------------------------------------------------------------

## 8. Margin notes in lines 78–1735: the example library

The objects, maps and claims below are exactly as in the text. "Illustrates" paraphrases the text's own words. Remarks marked [derived] are not in the text.

E1. RUNNING example del_a (lines 89–122).
- X = 𝔸 ⊔ {⊥}. del_a: X → X sends a to ⊥ and fixes everything else.
- supp(del_a) = {a}, del_a^π = del_{a^π}, and Σ = {del_a : a ∈ 𝔸} is one orbit.
- For distinct a_1, …, a_n: supp(del_{a_1}⋯del_{a_n}) = {a_1, …, a_n}, the atoms sent to ⊥.
- So ⟨Σ⟩ is orbit-infinite, as |supp(f^π)| = |supp(f)|. The picture shows n = 3.
- Illustrates orbit-infiniteness through growing supports (Lemma 1).

E2. const_a (lines 124–145).
- const_a: X → X sends every atom to a and fixes ⊥. const_a const_b = const_b.
- The const_a generate only id_X and the const_a's: 2 orbits.
- The contrast with E1.

E3. Orbits of x = (a, b) ∈ 𝔸^(2) (lines 197–227), attached to "A ∩ supp(x) ⊆ supp(Orbit_A(x)) ⊆ A".
- Orbit_∅(x) = 𝔸^(2).
- Orbit_{a}(x) = {(a, _) : _ ≠ a}.
- Orbit_{b}(x) = {(_, b) : _ ≠ b}.
- Orbit_{a,b}(x) = {x}.
- For c ∉ {a, b}:
  - Orbit_{a,b,c}(x) = {x};
  - Orbit_{a,c}(x) = {(a, _) : _ ≠ a, c};
  - Orbit_{c}(x) = (𝔸 ∖ {c})^(2).

E4. X = 𝔸 ⊔ 𝔸^(2) (lines 266–286), for Definition 2.
- X is equivariant, so supp_X(x) = supp(x), of size 1 on 𝔸 and 2 on 𝔸^(2). dim(X) = 2.
- #_∅ X = 𝔸^(2), and #_{b} X = (𝔸 ∖ {b})^(2).
- "Beware that for a finite X, dim(X) ≤ 0 and #_B X = X for any finite B."

E5. x = (a, b), A = {a}, B = {b} (lines 321–347), for Lemma (Generic points of a single orbit).
- Orbit_A(x) splits into two {a, b}-orbits: {x} of dimension 0, and #_B Orbit_A(x) of dimension 1. So x ∉ #_B Orbit_A(x).
- Non-example: Orbit_{a,b}(x) = {x} ⊆ Orbit_A(x) has lower dimension, and #_B {x} = {x} ⊄ #_B Orbit_A(x). This shows that the same-dimension hypothesis in (b) is needed.
- Continuation (lines 378–385): supp_A(x) = {b} = B, so each τ ∈ Aut_A either fixes b (x^τ = x) or moves b out of B (the other orbit). "The criterion is not an 'iff' as stated because of local symmetries."

E6. X = {a, b} × (𝔸 ∖ {a, b, c}) ⊆ 𝔸² (lines 411–428), for Lemma (Generic points of a set).
- supp(X) = {a, b, c}. The supp(X)-orbits are the two lines, of dimension 1 = dim(X). [derived: deg(X) = 2.]
- For B = {d}, d ∉ {a, b, c}, each line splits into a point ((a, d) or (b, d)) of dimension 0 and #_B of the line, of dimension 1.
- So X still has two (B ∪ supp(X))-orbits of top dimension.

E7. Generic fixing (lines 485–506), for Definition 4.
- del_a generically fixes Orbit_∅(a) = 𝔸, as it fixes #_{a} 𝔸 = 𝔸 ∖ {a}.
- h_a on 𝔸 ⊔ {⊥} sends 𝔸 ∖ {a} to ⊥ and fixes a and ⊥. It (generically) fixes Orbit_{a}(a) = {a}.

E8. Traps and leaks (lines 597–619), for Definition 5.
- del_a is a trap witnessed by (a, ∅): it moves a, but generically fixes Orbit_∅(a) = 𝔸 and Orbit_∅(⊥) = {⊥}. Any (a, A) with a ∉ A is also a witness.
- Any transposition (a b): 𝔸 → 𝔸 is a trap, witnessed by (a, ∅) and by (b, ∅).
- h_a is not a trap or a leak.
- Both del_a and (a b) are leaks, witnessed by (a, ∅).

E9. Remark on the semi-effective search (lines 639–654). See 3.1 and 3.2. Not an example.

E10. Proof idea of Lemma 6, n = 3, trap and leak (lines 671–697). A picture of x_i and f_i. "Shaded: an atom lost."

E11. The Transfer Lemma cube (lines 734–743) and its typical use (lines 756–763).
- X' = {z} × X, Y = X, ⌜y⌝ = (z, y). ⌜−⌝ is supported by supp(z) ∪ supp(X). The cube is just its back face.

E12. Base case example g_abc (lines 810–822).
- For distinct a, b, c: g_abc: {a, b} → {b, c}, a ↦ b, b ↦ c.
- The composite g_{a_1a_2a_3} g_{a_2a_3a_4} ⋯ g_{a_n a_{n+1} a_{n+2}}: {a_1, a_2} → {a_{n+1}, a_{n+2}} is supported by {a_1, a_2} ∪ {a_{n+1}, a_{n+2}}.
- Illustrates that in the base case every morphism is supported by supp X ∪ supp Y.

E13. Call graph (lines 829–854). Not an example.

E14. Strong sets (lines 880–889).
- Every equivariant set is strong, as is 𝔸 ∖ {a}.
- 𝔸 ∖ {a, b} is not strong: the transposition (a b) fixes it.

E15. Picture for the well-definedness of rebasing (lines 898–917). π maps supp(X) onto supp(Y) and fixes supp_X(x); the rest is arbitrary.

E16. RUNNING example of §4: q_abc, L_abc, Δ (lines 975–1023).
- For distinct a, b, c, q_abc: 𝔸^(2) → 𝔸^(2) sends:
  - (a, b) ↦ (a, c);
  - (a, x) ↦ (b, x) for x ≠ b;
  - every other pair ↦ (b, a).
- Its image L_abc = {(b, x) : x ≠ b} ⊔ {(a, c)} (a line and a point) is strong, with supp(L_abc) = {a, b, c}.
- Δ is the set of restrictions L_abc →q_{a'b'c'} L_{a'b'c'} with a' = b. Such a restriction sends:
  - (b, x) ↦ (b', x) for x ≠ b, b';
  - (b, b') = (a', b') ↦ (a', c'), the new point;
  - (a, c) ↦ (b', a') = (b', b), onto the new line.
- Every composite L_abc → L_{a''b''c''} in ⟨Δ⟩ is the bijection (b, x) ↦ (b'', x) for x ≠ b, b'', with the leftovers swapping roles:
  - (b, b'') ↦ (a'', c'');
  - (a, c) ↦ (b'', b) if b'' ≠ b, and otherwise (a, c) ↦ (a'', c'').
- "So it acts canonically, is not a trap or a leak, and is supported by {a, b, c, a'', b'', c''}. Thus ⟨Δ⟩ is trapless and leakless, and orbit-finite."
- [derived: Δ satisfies all the §4.1 assumptions, with μ(Δ) = (1, 1). This is the flagship input for QSOLVE.]
- §7 reuses it: Σ = {q_abc} on 𝔸^(2), where q_abc is low (line 2273).

E17. Δ' for the running example (lines 1058–1102).
- Take (L_abc →q_{a'b'c'} L_{a'b'c'}) ∈ Δ with a' = b, and another object L_def. Then Δ' contains L_abc/L_def →(q_{a'b'c'}/L_def) L_{a'b'c'}/L_def.
- The picture (atoms a, b, c, b', c', d, e, f pairwise distinct):
  - the {d, e, f}-generic points form a cloud collapsed to ⊥;
  - (b, a) and (b, c) are sent into the cloud: they exit;
  - (a, c) ↦ (b', b) is kept;
  - (b, d), (b, e), (b, f) ↦ (b', d), (b', e), (b', f).
- "Every object of ⟨Δ'⟩ has at most 3 + 3 + 1 points, so μ(Δ') = (0, 7) < (1, 1) = μ(Δ)."
  - [derived: these are the points (b, x) for x ∈ {a, c} ∪ supp(Z), the point (a, c), and ⊥. All 7 occur when supp(Z) is disjoint from {a, b, c}.]

E18. The Transfer cube for Claim 11 (lines 1159–1171): Y = X_0 ∖ #_{supp Z} X_0, and ⌜Y⌝ = (X_0/Z) ∖ {⌜⊥⌝}.

E19. Pictures for Claim 11 (lines 1202–1214, 1228–1305, 1335–1357, 1378–1405); margin "If i = n, the trivial composite f_{i+1}⋯f_n is the identity on X_n = X_0" (line 1325); the user's comment at line 1315. Not examples.

E20. Pictures for Claim 12: "how f_1⋯f_n can map X_0, part by part", with the exit sets Y_1 ⊆ Y_2 ⊆ Y_3 = Y_4 ⊆ Y_5 = ⋯ = Y_n (lines 1458–1506), and the NSOP remark (line 1526).

E21. Examples for §4.2 (lines 1585–1604).
- If X = Y is equivariant, rebasing is the identity, and acting semi-canonically requires that f fix #_{supp f} X. del_a does so, even though it does not act canonically on 𝔸 ⊔ {⊥}.
- For a ≠ b, t_ab: 𝔸 ∖ {a} → 𝔸 ∖ {b} sends b to a and fixes everything else. "It acts both semi-canonically and canonically, but we will see a problem soon."

E22. Picture for Lemma 14: the cycle X → X^π → X^{π²} → ⋯ → X^{π^{e−1}} → X of f, f^π, …, f^{π^{e−1}} (lines 1651–1663).

E23. Cautionary remark (lines 1679–1699).
- Δ = {t_ab : a ≠ b}. Each morphism fixes the atoms outside its support, so it acts semi-canonically.
- t_ab t_bc t_ca swaps b and c on 𝔸 ∖ {a}. It does not act canonically, and it is a trap and a leak, witnessed by (b, {a}).
- So Lemma 14 needs ⟨Δ⟩ trapless and leakless.

[derived] Inputs for the §4 machinery, using only the text's claims:
- {del_a}:
  - the object is equivariant, hence strong (E14);
  - del_a is semi-canonical (E21) but not canonical;
  - SEED Step 1 at x_0 = a gives a del_a = ⊥ ∉ #_∅ X: a leak witnessed by (a, ∅), as in E8.
- {(a b)}, the transpositions:
  - a(a b) = b ∈ #_∅ 𝔸, so SEED Step 1 gives a trap witnessed by (a, ∅), as in E8.
- {t_ab}:
  - Theorem 15's conditions 1 and 2 hold (E14, E23);
  - the generators are canonical;
  - canonicity already fails at length 2, not first at E23's t_ab t_bc t_ca:
    - t_ab t_bc: 𝔸 ∖ {a} → 𝔸 ∖ {c} sends b ↦ a and c ↦ b;
    - b ∈ #_{c}(𝔸 ∖ {a}), and rebasing keeps b.
  - SEED Step 2 then runs with φ = t_ab t_bc and the failing point x = b:
    - π = (a c), e = 2, g = t_cb t_ba, B = {b};
    - g_B = t_cd t_da, for a fresh atom d;
    - ψ = g_B φ is the 3-cycle a → d → b → a on 𝔸 ∖ {c}.
  - Step 1: bψ = a ∈ #_∅(𝔸 ∖ {c}), so the result is a trap witnessed by (b, {c}).
  - This is a different trap from E23's.
- Δ of E16: passes all checks; the expected output is orbit-finite.
- Not usable in §4 directly:
  - const_a: not semi-canonical; it is "low" (§5 margin, line 1743);
  - h_a: not semi-canonical, since it sends #_{a}(𝔸 ⊔ {⊥}) = 𝔸 ∖ {a} to ⊥.
  - Both belong to §5–§7.
- Beyond line 1735, the §5 example {del_a, const_a} (line 1740) and the §5 running example {s, e_bc} on 𝔸^(2) ⊔ {⊤} (line 1778 onward) reuse these.

---------------------------------------------------------------------------

## 9. Open points for the designer

See the StructuredOutput list. The same points, in short:
1. Theorem 15 has no proof environment in the working copy. Lemmas 13 and 14 are not cited by number anywhere.
2. The sentence after Theorem 15 says "next subsection" (it is §5). §5 proves the claim only for Δ_{X†}. 5.13 gives a short general argument; decide whether the calculator checks only the generators.
3. Where to test canonicity. The proof applies Lemma 14 to all of ⟨Δ⟩ before §4.1, which is not effective. Options:
   - (a) test only where §4.1 uses canonicity (5.8, 5.9);
   - (b) test every morphism produced by a saturation bounded by Claim 12's N.
   Both depart from the text's order, in different ways.
4. §4.1 proves orbit-finiteness through a support bound only. Listing ⟨Δ⟩ needs a bounded saturation (Lemma 1), which is not in the proof. The skeleton/assembly reading of Claim 12 in Claude's earlier note is a reordering, unchecked by the user.
5. SOLVE must return traps as words, with preimages for the letters of Δ', and orbit-finite answers with M' (or a bound on it) and N'.
6. ⊥ clashes with the running example's ⊥ ∈ 𝔸 ⊔ {⊥}. At nested quotients the same ⊥ could be reused (objects of ⟨Δ'⟩ contain tagged pairs, not ⊥), but a fresh constant per level is safer.
7. #_B X, strongness, rebasing and X/Z need least supports of objects. μ, GF and SEMI? do not.
8. The tests CAN?, SEMI? and IS-TRAP are my constructions; the notes give no test.
9. Choices left free by the text: i in Claim 11 (any element of E); π in Lemma 14 Step 2 (any finitary extension; it fixes e and the length of g).
