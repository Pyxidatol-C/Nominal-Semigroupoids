# SATURATE, read off the current proof

Sources compared.
- The proof: `calc/build/MT26.tex`, the user's working copy of 2026-12-17 with its uncommitted edits. Numbers are the compiled ones (`spec/numbering.txt`). Definition 4 is generic fixing; the Fixing Lemma and the Transfer Lemma have no numbers.
- The note: `claude/experiment/algorithm-from-the-proof.tex` (2026-12-16) and `.md` (2026-12-15/16; the .md still has the old §7 tags). Unchecked by the user.
- The scripts: `claude/experiment/algorithm-scripts/` (they cover the note's case 4 only, and the cases 0 and 4 of its dispatcher).

Conventions.
- Composition is diagrammatic, as in the notes: `x f g = (x f) g`, and `Σ·R` means a generator first, then an element of `R`.
- A *word* for a morphism is a decomposition in the sense of Lemma 21's proof: a list of generators that evaluates to it. A word `w` for `m` gives the word `w^π` for `m^π`, because the generators form an equivariant set.
- Enumerations of supports (the text's vec a, vec b) are written `u`, `v`.
- `𝔸` is the set of atoms; `A, B, C` are finite sets of atoms.

---------------------------------------------------------------------------------------------------

## Part 1. The procedure

### Part 1.0. Answers and primitive tests

Every call returns one of:
- `CLOSED(M)`: the orbits of `⟨Σ⟩`, one representative per orbit, each with a word over `Σ`.
- `RAISE(kind, f, x, A)`: `kind ∈ {trap, leak}`, with `f ∈ ⟨Σ⟩` an endomorphism witnessed by `(x, A)` as in Definition 5, and a word over `Σ` for `f`.

A raised trap is passed upward, and its word is rewritten at each level. A letter of an intermediate generating set (`Γ`, `Δ_{X†}`, `Σ~`, `Δ'`) is replaced by its own word, or by its stored preimage.

Tests used (all are standard effective readings, class (b) in Part 3):
- *Orbits.* Every set that occurs is orbit-finite and given by representatives. Images, supports, `μ` (Definition 3) and `#_B X` (Definition 2) are computed from the `A`-orbits for some `A ⊇ supp(X)`, as in MT26 §1.3.
- *Acts canonically* (§4, before §4.1). `x φ = x^{X→Y}` must hold for every `x ∈ #_{supp(Y)} X`. It is enough to test one `x` per `(supp(φ) ∪ supp(Y))`-orbit of `#_{supp(Y)} X`, since both sides are supported by `supp(φ) ∪ supp(Y)` (Lemma 9(c)).
- *Acts semi-canonically* (§4.2). The same test on `#_{supp(φ) ∪ supp(Y)} X`.
- *Is a trap / a leak witnessed by (x, A)* (Definition 5). By the Fixing Lemma (a)(iv), generic fixing of `Orbit_A(y)` is a test of one point of `#_B Orbit_A(y)`, for any finite `B ⊇ supp(f)`. The calculator can run this check on every answer it raises.

### Part 1.1. Top level and base case

```
SATURATE(Σ)                                              [Theorem 7: induction on μ(Σ), §3]
  if μ(Σ) < (1,1): return BASE(Σ)                         [§3, base case]
  return ALL(Σ)                                           [inductive step; it enters at §7, Theorem 27]

BASE(Σ)                                                  [§3, base case]
  if Σ = ∅: return CLOSED(∅)                              [⟨∅⟩ = ∅, convention after the definition of ⟨Σ⟩]
  M := identities on the objects of ⟨Σ⟩, with empty words
  repeat M := M ∪ M·Σ until nothing new                   [every orbit kept with the word that found it]
  return CLOSED(M)
```
- *Why it stops.* Every object has dimension ≤ 0, so every `f : X → Y` in `⟨Σ⟩` is supported by `supp(X) ∪ supp(Y)` (§3). By the proof of Lemma 1 there are orbit-finitely many such `f`.
- *It never raises.* Here `⟨Σ⟩` is orbit-finite, so by Lemma 6 there is nothing to raise.

### Part 1.2. All generators: ALL (§7, Theorem 27)

```
ALL(Σ)                     μ(Σ) = (r,d) ≥ (1,1)
  Σ_top := {(X –f→ Y) ∈ Σ : μ(Xf) = μ(Σ)};  Σ_low := Σ ∖ Σ_top          [§7; "top" as defined in §5]
  M_top := TOP(Σ_top)                                                    [Theorem 24 at (r,d); TOP(∅) = CLOSED(∅), "trivially if Σ_top = ∅"]
     on RAISE(k, f, x, A): re-raise it unchanged                         [⟨Σ_top⟩ ⊆ ⟨Σ⟩]
  Γ := Σ_low ∪ M_top·Σ_low                                               [§7: Γ = Σ_low ∪ ⟨Σ_top⟩Σ_low, orbit-finite]
  Γ' := { ⌜Xf⌝^(X,f,Y) –⌜id_{Xf} g⌝→ ⌜Yg⌝^(Y,g,Z) : (X –f→ Y), (Y –g→ Z) ∈ Γ }      [§7]
        where ⌜y⌝^(X,f,Y) = (y, (X,f,Y)), and ⌜id_{Xf} g⌝ sends ⌜y⌝^(X,f,Y) to ⌜yg⌝^(Y,g,Z)
  check μ(Γ') < (r,d)                                                    [§7: μ(⌜Xf⌝^(X,f,Y)) = μ(Xf) < μ(Σ)]
  C' := SATURATE(Γ')                                                     [IH, proof of Theorem 27]
     on RAISE(k, h, z, A):                                               [Claim 25]
        read the path f_1, ..., f_n of h off the tags of its word;
        then (X_{n-1}, f_n, X_n) = (X_0, f_1, X_1), Y_1 := X_0 f_1, and z = ⌜y_0⌝^(X_0,f_1,X_1) with y_0 ∈ Y_1
        raise RAISE(k, (X_1 –f_2⋯f_n→ X_1), y_0, A)                      [witness (y_0, A) exactly as in Claim 25]
  M_Γ := Id(Γ) ∪ Γ ∪ { f_1 · g : ⌜g⌝ ∈ C', with domain ⌜X_0 f_1⌝^(X_0,f_1,X_1),
                                        codomain tag (X_{n-1}, f_n, X_n) }  [diagram before Claim 25; proof of Claim 26]
        f_1 · g : X_0 → X_n has the graph of f_1 followed by g, the untagged ⌜g⌝;
        its word is word(f_1) word(f_2) ⋯ word(f_n), with the path read off the tags of the word of ⌜g⌝
  return CLOSED(M_top ∪ M_Γ ∪ M_Γ·M_top)                                 [proof of Theorem 27: ⟨Σ⟩ = ⟨Σ_top⟩ ∪ ⟨Γ⟩ ∪ ⟨Γ⟩⟨Σ_top⟩]
```
- `M_Γ` is `⟨Γ⟩`. Each non-identity, non-generator morphism of `⟨Γ⟩` is `f_1 · g` for the `⌜g⌝ ∈ ⟨Γ'⟩` that its path defines (Claim 26). Conversely each such `f_1 · g` is the composite `f_1 f_2 ⋯ f_n` (the diagram).
- Support bound to display (Claim 26): `|supp(f_1⋯f_n)| ≤ |supp(f_1)| + |supp(⌜g⌝)|`.
- A word over `Γ'` gives its path in `Γ` by the tags. The generator into `⌜X_{i-1} f_i⌝^(X_{i-1},f_i,X_i)` names `f_i` (§7: "from the path f_1, ..., f_n read off its tags"). So nothing has to be stored.
- When `Σ_top = ∅`: `Γ = Σ_low` and `⟨Σ⟩ = ⟨Γ⟩`. When `Σ_low = ∅`: `Γ = Γ' = ∅` and `⟨Σ⟩ = ⟨Σ_top⟩`. The text does not branch on either, so neither does `ALL`.

### Part 1.3. Top generators: TOP (§6, Theorem 24)

```
TOP(Σ)                     Σ top, μ(Σ) = (r,d)
  if Σ = ∅: return CLOSED(∅)
  Σ~ := { {u}×X –{u↦v}×f→ {v}×Y : (X –f→ Y) ∈ Σ, u enumerates supp(X), v enumerates supp(Y) }   [Lemma 23]
  check: Σ~ is top, μ(Σ~) = (r,d), every object nominalised (so strong)                        [Lemma 23(a)]
  C~ := STRONG(Σ~)                                                                            [Theorem 22 at (r,d)]
     on RAISE(k, {u↦u}×f, (u,x), A): raise RAISE(k, f, x, A)                                   [Lemma 23(b), Transfer Lemma along y ↦ (u,y)]
  return CLOSED({ f : {u↦v}×f ∈ C~ }, words with each letter {u↦v}×f replaced by f)           [Lemma 23(c): forget the tags]
```
- Forgetting tags can merge orbits, so the result is deduplicated up to orbits.
- The text always nominalises, even when every object is already strong (§6 and the proof of Theorem 24).

### Part 1.4. Top generators on strong objects: STRONG (§5, Theorem 22 by Lemma 21)

```
STRONG(Σ)                  Σ top, μ(Σ) = (r,d), every object of ⟨Σ⟩ strong
  X† := { Orbit_∅((X, x, u)) : x ∈ #_∅ X, u enumerates supp_X(x) },  one set per orbit of objects  [§5, definition of X†]
  f† : Orbit_∅((X,x,u)) ↦ Orbit_∅((Y, xf, u)),  x ∈ #_{supp(f) ∪ supp(Y)} X,  for f ∈ Σ          [Claim 18; Lemma 19]
  K := number of morphisms of the target category of (−)†
       (all surjections between the finitely many sets X†)                                       [proof of Lemma 21]
  E_0 := identities                                                                              [⟨Σ⟩_{≤0}]
  for k = 0, ..., K−1:                                                                           [induction on k, proof of Lemma 21]
     for each set X†:
        Δ_{X†} := { h ∈ E_k·Σ : h† = id_{X†} }        each h = h_0·σ with the word word(h_0)·σ            [proof of Lemma 21]
        if Δ_{X†} = ∅: G_{X†} := ∅                                                               ["trivially if Δ_{X†} = ∅"]
        else: G_{X†} := GC(Δ_{X†})                                                               [Theorem 15 at (r,d) itself, proof of Theorem 22]
           on RAISE(...): re-raise it, letters replaced by their words                           [Δ_{X†} ⊆ ⟨Σ⟩]
     U_{k+1} := E_0 ∪ Σ·(E_0 ∪ ⋃ G_{X†})·E_k                                                     [proof of Lemma 21: orbit-finite, ⊇ ⟨Σ⟩_{≤k+1}]
     E_{k+1} := ⟨Σ⟩_{≤k+1}, by saturating pairs (h, S) as below;  check E_{k+1} ⊆ U_{k+1}
  return CLOSED(E_K)                                                                             [⟨Σ⟩_{≤K} = ⟨Σ⟩]
```
- **Input of GC.** `Δ_{X†}` is a valid input of `GC` ("either empty or generically canonical", proof of Lemma 21). Its objects are objects of `⟨Σ⟩`, hence strong. By functoriality, `(−)†` sends every morphism of `⟨Δ_{X†}⟩` to `id_{X†}`, so by Claim 20 these objects lie in one orbit and every morphism acts semi-canonically. It is equivariant and orbit-finite because `E_k` is. Its `μ` is `(r,d)`, since every object of `⟨Σ⟩` has `μ = (r,d)` (§5).
- **Computing `⟨Σ⟩_{≤k+1}`** (class (b)).
  - A state is a pair `(h, S)`, where `S` is the set of distinct †-prefixes of a word for `h`.
  - Start from the states `(id_X, ∅)`. Step from `(h, S)` to `(hσ, S ∪ {(hσ)†})` for each composable `σ ∈ Σ`, and keep the new state if `|S ∪ {(hσ)†}| ≤ k+1`.
  - `E_{k+1}` is the set of first components. The word of each one is the decomposition of the text.
  - This stops: every first component lies in `U_{k+1}`, which is orbit-finite, and `S` ranges over finitely many sets. `S` is invariant under `Aut(𝔸)` (Lemma 19).
- The rounds after `E_k` stops changing call `GC` on the same `Δ_{X†}` again, so cache `GC` by its input. Then running to `k = K` costs little (see Part 5, open point 2).

### Part 1.5. One orbit of strong objects: GC (§4, Theorem 15 = Lemma 14 + Lemma 13)

Theorem 15 now has no proof block: "Altogether, under the inductive hypothesis, we have proved". The proof it means is Lemma 14 (canonicity), then Lemma 13 (Claims 10–12 with the IH).

GC runs Lemma 13 in the text's order. Lemma 14's conclusion cannot be checked on all of `⟨Δ⟩` in advance, so GC applies Lemma 14's proof to one morphism at a time, exactly where §4.1 uses canonicity:
- in Claim 11: `φ_1` (MT26.tex line 1417) and `g` (line 1433);
- in Claim 12: the composite `f_1⋯f_n` (line 1457) and the suffix `f_{i+2}⋯f_n` (line 1550).

```
GC(Δ)                      Δ generically canonical, μ(Δ) = (r,d) ≥ (1,1)                        [Theorem 15]
  N_Δ := max |supp(f)| over f ∈ Δ                                                                [proof of Claim 12]
  ⊥ := a fresh equivariant symbol, not a point of any object of ⟨Δ⟩                              [§4.1]
  Δ' := { X/Z –f/Z→ Y/Z : (X –f→ Y) ∈ Δ, Z an object of ⟨Δ⟩ }, each letter storing one preimage f    [§4.1]
        X/Z = { ⌜x⌝^X_Z : x ∈ (X ∖ #_{supp(Z)} X) ⊔ {⊥} };
        f/Z : ⌜⊥⌝ ↦ ⌜⊥⌝,  ⌜x⌝ ↦ ⌜xf⌝ if xf ∉ #_{supp(Z)} Y,  ⌜x⌝ ↦ ⌜⊥⌝ otherwise
  check μ(Δ') < (r,d)                                                                            [Claim 10]
  C' := SATURATE(Δ')                                                                             [IH, Lemma 13]
     on RAISE(k, h, ⌜x⌝, A): return LIFT(k, h, x, A)                                             [Claim 11]
  M' := number of orbits of C';  N' := max |supp(h)| over C'                                     [proof of Claim 12, by Lemma 1]
  N := 2N_Δ + (M' − 1)(2N' + 4N_Δ) + N' + 2N_Δ                                                   [proof of Claim 12]
  L := identities on the objects of ⟨Δ⟩
  loop                                                                                           [Lemma 1, read as a bounded saturation]
     New := (Δ·L) ∖ L, one representative per orbit, with its word
     for φ in New:
        if φ does not act canonically: return LEMMA14(φ)                                         [Lemma 14, where Claim 12 uses canonicity]
        check |supp(φ)| ≤ N                                                                      [Claim 12]
     if New = ∅: return CLOSED(L)
     L := L ∪ New
```
- *Why the loop stops.* `L` after `n` rounds is exactly the set of morphisms with a word of length ≤ `n`. So the suffixes that Claim 12 needs to be canonical were found, and tested, in earlier rounds.
- While no test fails, every `φ` found has support ≤ `N` (Claim 12). By the proof of Lemma 1 there are orbit-finitely many such morphisms, so the loop reaches `New = ∅` or meets a non-canonical `φ`.
- `⟨Δ'⟩` enters only through `M'` and `N'`, and through the traps it raises. This is also all that Claim 12 takes from it.
- *Optional display* (class (a)). For any composite, show the text's exit sets `Y_i`, the maps `h_i` and the three stages of Claim 12's proof. `Y_i` is computed from `h_i = (f_1/X_n)⋯(f_i/X_n)`.

### Part 1.6. LEMMA14: one non-canonical morphism (proof of Lemma 14)

```
LEMMA14(φ : X → Y)         φ ∈ ⟨Δ⟩ with Δ as in GC: acts semi-canonically (Claim 20), not canonically
  if X = Y:                                                                                      [Step 1]
     x_0 := a point of #_∅ X with x_0 φ ≠ x_0             (one per supp(φ)-orbit of #_∅ X is enough)
     if x_0 φ ∈ #_∅ X: return RAISE(trap, φ, x_0, supp(X))
     else:             return RAISE(leak, φ, x_0, supp(X))
  else:                                                                                          [Step 2]
     x := a point of #_{supp(Y)} X with x φ ≠ x^{X→Y};   B := supp_X(x)
     π := a finitary permutation with X^π = Y (extend a bijection supp(X) → supp(Y) to supp(X) ∪ supp(Y));  e := its order
     g := φ^π φ^{π^2} ⋯ φ^{π^{e−1}} : Y → X               word: the word of φ, conjugated letter by letter
     g_B := g^σ for some σ ∈ Aut_{supp(X) ∪ supp(Y)}(𝔸) moving supp(g) ∖ (supp(X) ∪ supp(Y)) off B
            (so g_B ∈ #_B Orbit_{supp(X) ∪ supp(Y)}(g))
     -- x^{X→Y} g_B = x (g_B acts semi-canonically; Lemma 9(b)), hence x^{X→Y} (g_B φ) = x φ ≠ x^{X→Y}
     return Step 1 for g_B φ : Y → Y at x_0 := x^{X→Y} ∈ #_{supp(X)} Y ⊆ #_∅ Y
```

### Part 1.7. LIFT: a trap of ⟨Δ'⟩ into ⟨Δ⟩ (proof of Claim 11)

```
LIFT(k, h, x, A)           h = (f_1/Z)⋯(f_n/Z) : X_0/Z → X_0/Z in ⟨Δ'⟩, a k witnessed by (⌜x⌝, A)
  f_i := the stored preimage of the i-th letter (X_{i−1} –f_i→ X_i in Δ, X_n = X_0);  f := f_1⋯f_n
  -- n ≥ 1, x ∈ X_0 ∖ #_{supp(Z)} X_0, A ⊇ supp(X_0) ∪ supp(Z)                                   ["Basic considerations"]
  if ⌜x⌝h ≠ ⌜⊥⌝: return RAISE(k, f, x, A)                                                         [dichotomy + Transfer Lemma]
  -- the remaining case: h is then both a trap and a leak
  i := an index ≥ 1 with x f_1⋯f_i ∈ #_{supp(Z)} X_i        (it exists by the dichotomy; take the least: "it does not matter")
  A_+ := A ∪ supp(x) ∪ supp(h) ∪ supp(f_1) ∪ ⋯ ∪ supp(f_n)
  π := the involution swapping the atoms of supp_A(x) with distinct atoms outside A_+, fixing the rest of A_+   (π ∈ Aut_A(𝔸))
  φ_1 := (f_{i+1}⋯f_n)^π (f_1⋯f_i) : X_i^π → X_i;  if φ_1 does not act canonically: return LEMMA14(φ_1)     [used in item 2]
  g := (f_{i+1}⋯f_n) f^π (f_1⋯f_i) : X_i → X_i;     if g does not act canonically: return LEMMA14(g)         [used in item 3]
  return RAISE(trap, g, x^π f_1⋯f_i, A_+)                                                         [items 1–3 of the proof]
```
- If `i = n`, the factor `f_{i+1}⋯f_n` is the identity on `X_n = X_0` (margin of Claim 11).
- Different `f` can give the same letter `f/Z`, so a letter of `Δ'` stores one preimage. Any preimage works: the proof starts from "`h = (f_1/Z)⋯(f_n/Z)`, then `(X_{i−1} –f_i→ X_i) ∈ Δ`".

### Part 1.8. Termination

- *Calls that lower μ:*
  - `ALL → SATURATE(Γ')`, because `μ(Γ') < μ(Σ)` (§7);
  - `GC → SATURATE(Δ')`, because `μ(Δ') < μ(Δ)` (Claim 10).
- *Calls at the same μ:* `ALL → TOP(Σ_top) → STRONG(Σ~) → GC(Δ_{X†})`.
  - `μ(Σ_top) = μ(Σ)` when `Σ_top ≠ ∅` (§7).
  - `μ(Σ~) = μ(Σ)` (Lemma 23(a)).
  - `μ(Δ_{X†}) = (r,d)` (proof of Theorem 22).
  - So the chain at one value of μ has length 4.
- *Loops:*
  - `BASE`: the base-case support bound and Lemma 1.
  - `STRONG`: `K` rounds, and each pair saturation stays inside `U_{k+1}`.
  - `GC`: the bound `N` of Claim 12, and Lemma 1.
- μ is well-ordered (§3), so the recursion is finite.
- No step assumes "trapless and leakless". Where the text argues "otherwise a trap", the procedure raises that trap.
- Every trap or leak first appears in `LEMMA14`, since `BASE` never raises. `LIFT`, Claim 25 and Lemma 23(b) only transform traps and leaks.

### Part 1.9. Summary

| procedure (text) | recursive calls | why they terminate | trap/leak carried up | answer assembled |
| --- | --- | --- | --- | --- |
| BASE (§3) | none | dimension ≤ 0: `supp(f) ⊆ supp(X) ∪ supp(Y)`; Lemma 1 | never raises | plain saturation |
| ALL (Thm 27) | TOP(Σ_top), same μ; SATURATE(Γ'), lower μ | §7: `μ(Γ') < μ(Σ)` | from ⟨Σ_top⟩: unchanged. From Γ': `(f_2⋯f_n, y_0, A)` (Claim 25) | `⟨Σ_top⟩ ∪ ⟨Γ⟩ ∪ ⟨Γ⟩⟨Σ_top⟩`, where `⟨Γ⟩ = Id ∪ Γ ∪ {f_1·g}` (Claim 26) |
| TOP (Thm 24) | STRONG(Σ~), same μ | Lemma 23(a) | `({u↦u}×f, (u,x), A) → (f, x, A)` (Lemma 23(b)) | forget the tags (Lemma 23(c)) |
| STRONG (Thm 22, Lemma 21) | GC(Δ_{X†}) per X†, per round, same μ | `K` rounds; pair saturation inside `U_{k+1}` | unchanged (`Δ_{X†} ⊆ ⟨Σ⟩`); words substituted | `E_K = ⟨Σ⟩_{≤K} = ⟨Σ⟩` |
| GC (Thm 15 = Lemma 14 + Lemma 13) | SATURATE(Δ'), lower μ | Claim 10; the loop is bounded by `N` (Claim 12, Lemma 1) | Claim 11: `(f, x, A)` (Transfer) or `(g, x^π f_1⋯f_i, A_+)`; Lemma 14: `(φ, x_0, supp X)` or `(g_B φ, x^{X→Y}, supp Y)` | saturation of ⟨Δ⟩ with a canonicity test per new orbit |

---------------------------------------------------------------------------------------------------

## Part 2. Discrepancies between the note and the current text

Kind **T**: the text changed after the note was written (diff of the user's working copy against commit d3ed26c of 2026-12-15, which the note cites). Kind **N**: the note departs from the text in every version. In each row, follow the text.

| # | kind | where | the note | the current text | follow |
| --- | --- | --- | --- | --- | --- |
| 1 | T | §7, Γ', Claims 25–26 | `.md`: objects `Xf × {Y}`, generators `id_{Xf} g × {Y↦Z}`, a trap `g × {X_1↦X_1}` witnessed by `((y, X_1), A)`, and "generators of Γ' store their g". (`.tex`: already the new tags.) | Objects `⌜Xf⌝^(X,f,Y)`, generators `⌜id_{Xf} g⌝`, composite `⌜g⌝`. Claim 25: `(X_{n-1},f_n,X_n) = (X_0,f_1,X_1)`, `z = ⌜y_0⌝^(X_0,f_1,X_1)`, `A ⊇ supp(Y_1) ∪ supp(f_1) ∪ supp(X_1)`. The path is read off the tags. | the text (= the `.tex` note) |
| 2 | T | Theorem 15 | The note assumes the proof "Lemma 14, then Lemma 13" and reverses it (quotient first, canonicity last). | Definition "generically canonical" (unchanged): nonempty; all objects of ⟨Δ⟩ strong and in one orbit; every morphism of ⟨Δ⟩ semi-canonical. Changed: the proof block ("By Lemma 14 …; by Lemma 13 …") is gone, replaced by "Altogether, under the inductive hypothesis, we have proved". New sentence after it: "in 2) it is enough to require only the generators Δ to act semi-canonically". | GC with the text's input condition, in the order of Lemma 13, with Lemma 14 at each use of canonicity (Part 1.5) |
| 3 | T | Claim 11, remaining case | LIFT: "choose i, A_+ and π as in the proof"; i "found by descending the SLP" (the exit index); the kind of the result is not stated. | "(which implies that h is both a trap and a leak)"; "(It does not matter if we take i to be the least.)"; g "is a trap" (the remark "(even if h is a leak!)" is gone). | any i with `x f_1⋯f_i ∈ #_{supp Z} X_i`, e.g. the least; result kind = trap |
| 4 | T | Lemma 21, proof | loops cut where the trace returns to `α = f_1†` (consistent with the new text); K = morphisms out of `X_0†`; loops taken from `R·Σ` | Changed: the block identity now follows from `(f_1⋯f_{i_j})† = f_1†` and functoriality alone (previously "by induction and functoriality"). K = all morphisms of the target category. `Δ_{X†} = {h ∈ ⟨Σ⟩_{≤k}Σ : h† = id_{X†}}`, "either empty or generically canonical". The bound is `⟨Σ⟩_{≤0} ∪ Σ(⟨Σ⟩_{≤0} ∪ ⋃⟨Δ_{X†}⟩)⟨Σ⟩_{≤k}`. | the text's K and `Δ_{X†}` (see row 11 for `R` against `⟨Σ⟩_{≤k}`) |
| 5 | N | §4.2, Lemma 14, Step 1 | SEED Step 1: "take x ∈ #_∅ X with xφ ≠ x; return (φ, x, supp X)", called "a trap or a leak". Hand run 1: `TRAP(del_a, a, ∅)`. | Step 1 splits two cases: trap if `x_0 f ∈ #_∅ X`, leak otherwise. In Step 2 the point is `x^{X→Y}`. | Report the kind Lemma 14 gives. del_a is reported as a **leak** witnessed by `(a, ∅)`, even though Definition 5's margin calls it both. |
| 6 | N | §4.1 | Case 4 builds Δ' and the skeletons without canonicity, and checks canonicity once at the end. "The bound N of Claim 12, and Lemma 1, are no longer used." | §4.1 assumes that all of ⟨Δ⟩ acts canonically. Claim 12 proves only a support bound N, which Lemma 13 turns into orbit-finiteness through Lemma 1. | GC (Part 1.5): N bounds a saturation of ⟨Δ⟩ |
| 7 | N | §§4–7, the flow | A dispatcher. Case 1 if some generator is low, case 2 if some object is not strong, case 3 if some f† ≠ id, case 4 otherwise. | A fixed pipeline. Theorem 27 always splits Σ; Theorem 24 always nominalises; Theorem 22 always factorises; Theorem 15 is called "at (r,d) itself" on each `Δ_{X†}`. | `ALL → TOP → STRONG → GC` |
| 8 | N | Theorem 22 → Theorem 15 | `M_X := SATURATE(D_X)`, which "lands in case 4" | `⟨Δ_{X†}⟩` is orbit-finite "by Theorem 15 at (r,d) itself" | call GC directly |
| 9 | N | Lemma 21, stopping | stop when `R_{k+1} = R_k` | run to `k = K` | run to K (cache GC); early stop is open point 2 |
| 10 | N | Lemma 21 | "⟨Σ⟩_{≤k} is not computable, since it quantifies over words" | — | Not quite accurate: given the text's orbit-finite superset `U_{k+1}`, `⟨Σ⟩_{≤k+1}` can be computed exactly (Part 1.4). |
| 11 | N | Lemma 21 | `R_k` with `⟨Σ⟩_{≤k} ⊆ R_k ⊆ ⟨Σ⟩` in place of `⟨Σ⟩_{≤k}` | `⟨Σ⟩_{≤k}` | Exact `⟨Σ⟩_{≤k}` (Part 1.4). `R_k` is an acceptable class-(b) alternative (open point 2). |
| 12 | N | hand run 5 (`q_abc`) | "objects ⌜L_abc⌝ … are strong, with a one-point †, so D = Δ" | Theorem 24 nominalises them, which makes 6 orbits of objects, 6 singleton sets X†, and K = 36. | the text (test T10) |
| 13 | N | design claims | "Only case 0 saturates ⟨Σ⟩ itself"; "exceptions are raised in one place only, SEED" | — | The first fails under GC (Part 1.5), which saturates ⟨Δ⟩ within Claim 12's bound. The second still holds: every trap starts in LEMMA14. |
| 14 | – | numbering | the note's numbers (Lemmas 14, 19, 21, 23; Claims 10–12, 20, 25, 26) and line references 1417, 1433, 1457, 1550 | unchanged in the current text | – |

The other edits in the working copy do not touch the algorithm: margin offsets, and the wording around Claim 20 (`X† ≠ ∅`).

---------------------------------------------------------------------------------------------------

## Part 3. Classification of the note's steps

- **(a)** a direct reading of a construction in the text.
- **(b)** a standard effective reading of a non-constructive statement.
- **(c)** the note's own addition.

| step of the note | class | remark; for (c): a closer reading, and its cost |
| --- | --- | --- |
| Σ given by orbit representatives; composition, images, supports, μ, f†, rebasing, generic copies are computable | (b) | |
| CLOSED with a word per orbit | (b) | |
| "CLOSED can be checked in one round" (`Id ⊆ M`, `Σ·M ⊆ M`, plus the words) | (c) | Not needed; at most an extra display. |
| TRAP with an SLP; SEED's `O(log e)` SLP with conjugation nodes | (b) words, (c) SLP | Plain words are closer. They are longer: Lemma 14 Step 2 multiplies the length by about e, and nesting multiplies again. Only the display gets slower. |
| canonicity test on one point per `(supp φ ∪ supp Y)`-orbit | (b) | |
| case dispatcher (tests 0–4 in order) | (c) | Closer: the fixed pipeline (row 7 of Part 2). Always splitting costs nothing. Always factorising costs one more round when every f† = id. Always nominalising multiplies the orbits of morphisms by up to `(s!)²` and the sets X† by up to `s!`, where `s = max |supp X|` (T10: 34 orbits become 1224 in ⟨Σ~⟩). |
| case 0: saturate; it stops because `supp f ⊆ supp X ∪ supp Y` | (b) | §3 and Lemma 1 |
| case 1: `M_top`, `Γ`, `Γ'`, `μ(Γ') < μ(Σ)` | (a) | §7 |
| case 1: Claim 25 carrying a trap (path read off the tags) | (a) | |
| case 1: `M_Γ = Id ∪ Γ ∪ {f·untag(h)}`; return `M_top ∪ M_Γ ∪ M_Γ·M_top` | (a) | the diagram before Claim 25, Claim 26's proof, Theorem 27's proof |
| case 2: nominalise; forget the tags; Lemma 23(b) | (a) | Only the trigger "some object not strong" is (c). |
| case 3: traces, cutting a word into `f_1 | loops | tail` | (a) | proof of Lemma 21 |
| case 3: `D_X` from `R·Σ`, rounds `R_{k+1} = Id ∪ Σ(Id ∪ ⋃M_X)R_k`, the invariant `⟨Σ⟩_{≤k} ⊆ R_k ⊆ ⟨Σ⟩` | (b) | Closer: exact `⟨Σ⟩_{≤k}` (Part 1.4). It costs one saturation of pairs `(h, S)` per round, inside the text's `U_{k+1}`. |
| case 3: one call per orbit of objects | (a) | the same thing as one per set X† (Claim 20's proof) |
| case 3: `SATURATE(D_X)` through the dispatcher | (c) | Closer: GC directly. No cost. |
| case 3: stop at `R_new = R`; K counted out of `X_0†` | (c) | Closer: run to the text's K. Extra rounds are cheap with GC cached. |
| case 3: words translated through the words of R | (b) | |
| "the pattern" (Leung; Simon's stabilisation) | commentary | |
| case 4: one orbit of objects at a time | (a) | the single-orbit input of Theorem 15; `Δ_{X†}` is single-orbit already |
| case 4: `M' := SATURATE(Σ')`, `μ` drops | (a) | §4.1, Claim 10, Lemma 13 |
| case 4: LIFT, Transfer case and the remaining case | (a) | proof of Claim 11 |
| LIFT: test `φ_1` and `g`, and SEED on failure | (b) | §4.1's standing assumption, read one morphism at a time through Lemma 14 |
| LIFT: find i by descending the SLP | (c) | Closer: evaluate `x f_1⋯f_j` for `j = 1, 2, …` and take the first generic one. This costs n compositions. |
| case 4: exit sets `E(p)` | (a) | Claim 12's `Y_i` |
| case 4: fix one target Z and translate | (c) | part of the skeleton construction |
| case 4: skeletons and their enumeration; the bound `t ≤ m − 1` | (c); bound (a) | The bound is Claim 12's NSOP paragraph; enumerating all skeletons is not in the text. |
| case 4: `ASM(s)`, the piecewise formula | (c) | read off the three stages of Claim 12's proof; the text proves only a support bound |
| case 4: words `w(s)`, (L2), the prepend check, (L3), (L4), "member ⇔ canonical ⇔ `= ASM(g ▷ s)`" | (c) | |
| case 4: "if every pair passes, `C = ⟨Δ⟩`" (induction on length) | (c) | |
| case 4: on failure, the first non-canonical among `σ_t, …, σ_1, w, g·w` | (c) | It mirrors Claim 12's two uses of canonicity. |
| *The whole skeleton route above* | (c) | Closer: GC of Part 1.5, a saturation of ⟨Δ⟩ bounded by Claim 12's N, with Lemma 14 on the first non-canonical orbit. Both routes need `SATURATE(Δ')`. GC then saturates ⟨Δ⟩ instead of searching skeletons, which is usually cheaper. The note's own measurement on E1 (§4 running example, pool of 8 atoms) was a brute-force closure of ⟨Δ⟩ in under 0.1 s, against about 75 s and 308,916 skeleton states. If ⟨Δ⟩ is orbit-infinite, GC saturates level by level until the first non-canonical composite. That happens at level 1 for del_a and level 2 for t_ab, and N bounds it a priori. |
| SEED Step 1 | (b) | Lemma 14 Step 1 for one endomorphism; the trap/leak label differs (row 5 of Part 2) |
| SEED Step 2 via `g_B` | (b) | Lemma 14 Step 2 read contrapositively. `g_B` is the text's own construction (`g = f^π ⋯ f^{π^{e−1}}`, `g_B ∈ #_B Orbit_{supp X ∪ supp Y}(g)`, `B = supp_X(x)`), so this is not an invention. Only the `O(log e)` SLP is. |
| termination by (μ, case) | (a) | the induction of §3; the case numbers are the note's |
| "every trap starts in SEED" | (a) | a consequence; still true |
| cost section; L1 example; narrative; the two questions of 2026-12-16 | commentary | |
| scripts `case4_*.py` | (c) | They test the skeleton route only. GC of Part 1.5 is untested. |

---------------------------------------------------------------------------------------------------

## Part 4. Test cases

The orbit counts were checked by brute force on finite pools of atoms, with Sym(pool)-orbits. The script is `calc/scratch/saturate-spec/examples.py`.

| # | input (from the notes) | expected path | expected answer |
| --- | --- | --- | --- |
| T1 | base-case margin, §3: `g_abc : {a,b} → {b,c}`, `a ↦ b`, `b ↦ c` | `μ = (0,2) < (1,1)`, so BASE | **CLOSED, 5 orbits** (pools of 6 and 7 atoms).<br>The orbits are bijections between 2-sets: identity; swap (word length 4); `a ↦ b, b ↦ fresh` (= `g`); one point fixed, the other sent to a fresh atom (length 3); disjoint 2-sets (length 2). |
| T2 | `{const_a}` on `𝔸 ⊔ {⊥}` (§1) | ALL: `const_a` is low (`μ({a,⊥}) = (0,2)`), `Σ_top = ∅`, `Γ = Σ`.<br>`Γ'` at `(0,2)`, so BASE. `⟨Γ'⟩` has 2 orbits: the endomorphism (= id) and `⌜{a,⊥}⌝ → ⌜{c,⊥}⌝`.<br>`M_Γ = {id_X, const_a}`. | **CLOSED, 2 orbits**: `id_X`, `const_a` (the §1 margin) |
| T3 | `{del_a}` on `𝔸 ⊔ {⊥}` (§1) | ALL (all top) → TOP (one nominalisation) → STRONG (X† one point, K = 1, `Δ = Σ~`) → GC.<br>`Δ'` on `X/X = {⌜⊥_X⌝, ⌜⊥⌝}` at `(0,2)`; BASE gives `{id}`, so `M' = 1`, `N' = 0`, `N = 4`.<br>Level 1: `del_a` is not canonical → LEMMA14 Step 1 at `x_0 = a`; `a del_a = ⊥ ∉ #_∅ X`. | **LEAK `del_a`, witness `(a, ∅)`**, word `del_a` (Lemma 14's label; Definition 5's margin also calls it a trap) |
| T4 | `{del_a, const_a}` (§5 margin) | ALL: `Σ_top = {del_a}`; `TOP(Σ_top)` raises as in T3 before Γ is built | **LEAK `del_a`, `(a, ∅)`** |
| T5 | `{t_ab}` on the objects `𝔸∖{a}` (§4.2, cautionary remark) | ALL → TOP (one nominalisation each) → STRONG (one X†, K = 1) → GC.<br>`Δ'` at `(0,2)`; BASE, closed.<br>Level 1: `t_ab` is canonical.<br>Level 2: `t_ab t_ba = id`; `t_ab t_bc` sends `b ↦ a`, where rebasing keeps `b` → LEMMA14 Step 2: `x = b`, `B = {b}`, `π = (a c)`, `e = 2`, `g = t_cb t_ba`, `g_B = t_cd t_da`.<br>Step 1 on `t_cd t_da t_ab t_bc` (the 3-cycle `a ↦ d ↦ b ↦ a` on `𝔸∖{c}`) at `x_0 = b`: `b ↦ a ∈ #_∅`, so a trap. | **TRAP `t_cd t_da t_ab t_bc`, witness `(b, {c})`**. This is the orbit of the note's `t_ad t_db t_bc t_ca`; the margin's own trap `t_ab t_bc t_ca` is shorter. |
| T6 | `{s, e_bc}` on `𝔸^(2) ⊔ {⊤}` (§5 running example) | ALL → TOP (trivial) → STRONG: `X† = {in order, reversed}`, `s† = swap`, `e† = id`, K = 2.<br>k = 0: `Δ = {e_bc}` → GC: `Δ'` is the constant `⌜⊥⌝` on `{⌜⊤⌝, ⌜⊥⌝}` at `(0,2)`, `M' = 2`, `N' = 0`, `N = 16`; `e_bc` is canonical and `e e' = e`, so `{id, e_bc}`.<br>`E_1 = {id, s, e_bc, s e_bc}`.<br>k = 1: `Δ = {id_X (= ss), e_bc}` → the same closure; `E_2 = E_1`. | **CLOSED, 4 orbits**: `id`, `s`, `e_bc`, `e_bc s` (= `s e_cb`) (§5 margin) |
| T7 | `f : 𝔸^(2) → binom(𝔸,2)`, `(b,c) ↦ {b,c}` (margin of Lemma 19) | ALL (top) → TOP → STRONG: `|X†| = 2`, `|Y†| = 1`, f† constant, K = 4.<br>Every `Δ_{X†}` is empty (no GC call). `E_1 = … = E_4`. | **CLOSED, 3 orbits**: `id_{𝔸^(2)}`, `id_{binom}`, `f` (tests the "Δ_{X†} = ∅" branch) |
| T8 | the note's E5: `d_a` on `𝔸^(2) ⊔ 𝔸 ⊔ {⊥}`, `a ↦ ⊥`, identity elsewhere (del_a lifted by one dimension) | ALL → TOP → STRONG (`|X†| = 2`, `d_a† = id`, K = 2) → GC.<br>`Δ'` on `X/X = 𝔸 ⊔ {⌜⊥_X⌝, ⌜⊥⌝}` at `(1,1)`; `SATURATE(Δ')` runs like T3 (with an extra fixed point `⌜⊥⌝`) and gives LEAK `(⌜a⌝, ∅)`.<br>LIFT: `⌜a⌝h = ⌜⊥_X⌝ ≠ ⌜⊥⌝`, so the Transfer case. | **LEAK `d_a`, `(a, ∅)`** (tests LIFT, Transfer case) |
| T9 | the note's E6: `d_ab` on the same X, `a ↦ (a,b)`, identity elsewhere | As in T8, but `d_ab/X` sends `⌜a⌝ ↦ ⌜⊥⌝` (as `(a,b)` is generic), so the inner run gives LEAK `(⌜a⌝, ∅)`.<br>LIFT, remaining case: `n = i = 1`, `A = ∅`, `A_+ = {a,b}`, `π = (a a')`; `φ_1 = d_ab` and `g = d_{a'b} d_ab` are both canonical. | **TRAP `d_{a'b} d_ab`, witness `(a', {a,b})`**, `a'` fresh (tests LIFT, remaining case). `d_ab` alone is a trap witnessed by `(a, ∅)`, but the text's construction returns the length-2 one. |
| T10 | the §4 running example Δ (restrictions `L_abc → L_{a'b'c'}` of `q_{a'b'c'}` with `a' = b`) as input | ALL (all top) → TOP: 6 nominalisations per object, so 6 orbits of objects → STRONG: six singleton sets X†, K = 36. Each `Δ_{X†} ≅ Δ` → GC: `Δ'` at `(0,7)` (margin), BASE; every composite acts canonically (margin). | **CLOSED, 34 orbits**: one composite per orbit of pairs of objects, and all 34 orbits of pairs of injective triples are reached (pools of 6, 7 and 8 atoms). `⟨Σ~⟩` has 34 · 36 = 1224 orbits (derived, not brute-forced). |
| T11 | `{q_abc}` on `𝔸^(2)` (§7 example) | ALL at `(2,1)`: `q_abc` is low, `Σ_top = ∅`, `Γ = Σ`, `Γ'` at `(1,1)` → `SATURATE(Γ')` = ALL at `(1,1)`.<br>`Γ'_top` is T10 with tags (`a' = b`); `Γ'_low` (`a' ≠ b`) has images of at most 2 points, so its `Γ''` is at dimension 0 and goes to BASE.<br>Then the Claim 26 formulas, twice. | **CLOSED**. The text gives no count. Brute force gives 99 / 100 / 100 / 100 orbits on pools of 5 / 6 / 7 / 8 atoms, so expect **100 orbits** (script `calc/scratch/saturate-spec/qabc.py`). Heavy; not hand-checkable. |
| T12 | §6 margin: identities on `𝔸∖{a,b}` (objects not strong) | TOP: two nominalisations `{(a,b)}×X`, `{(b,a)}×X` per object; `⟨Σ~⟩` has 2 orbits (`{u↦u}×id`, `{u↦swapped u}×id`), both canonical | **CLOSED, 1 orbit** after forgetting the tags (tests nominalisation where it matters) |

---------------------------------------------------------------------------------------------------

## Part 5. Open points for the designer

1. **GC.** The default here is the text-loyal bounded saturation of Part 1.5. The note's skeleton/ASM route builds ⟨Δ⟩ from ⟨Δ'⟩. It answers the user's own question of 2026-12-16, but it is not in the text. Should the calculator offer it, for instance as an optional view?
2. **Lemma 21.** Exact `⟨Σ⟩_{≤k}` (by pair saturation inside `U_{k+1}`), or the note's sandwich `R_k`? Run to the text's K with GC cached, or stop early once `E_k·Σ ⊆ E_k`? That stop is sound (certificate (a)), but the text does not have it.
3. **Always nominalise.** This blows up the orbit counts on strong objects (T10: 1224 orbits in ⟨Σ~⟩). The text has no shortcut.
4. **Trap/leak labels.** Lemma 14 calls `del_a` a leak, while Definition 5's margin calls it both. The default here is to show the label of the step that produced the answer, plus the result of the Definition 5 check.
5. **The sentence after Theorem 15** ("In the next subsection we shall see that in fact, in 2) it is enough to require only the generators …").
   - It points to a subsection that does not prove this. §5 gets semi-canonicity of all of `⟨Δ_{X†}⟩` from Claim 20 and Lemma 19.
   - The statement itself seems true. Composites of semi-canonical morphisms between strong objects of one orbit are semi-canonical: agreement with rebasing on `#_B X`, `B = supp f ∪ supp g ∪ supp Z`, spreads to `#_{supp(fg) ∪ supp Z} X` by equivariance.
   - This is flagged only. For the algorithm it matters only in input checks.
6. **Lemma 14 Step 2.** Its words have length about `e · |w(φ)|`, and LIFT conjugates and concatenates. Nesting can make the raised words long. Plain words or an SLP display?
7. **T11's count** (100 orbits) comes from brute force on pools of up to 8 atoms, not from the text.
