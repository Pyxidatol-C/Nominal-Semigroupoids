# Audit of lines 1-873 (intro, §1-§3) for C-supported generating sets

Variant: Sigma is an orbit-finite set of morphisms supported by a finite C (not necessarily equivariant).
"Orbit-finite" for a C-supported set = finitely many C-orbits (line 233-234 makes this independent of the support).
Script: /private/tmp/claude-501/s/760123997835/scratchpad/fs-generators/scratch/traps13.py
(brute force on a pool of 5-6 atoms; X = A ⊔ {⊥}; witnesses A enumerated with |A| <= N-3).

## Verdict

- Lemma 1, §1.2-§1.4 (dim, generic points, Morley's, Fixing Lemma), Transfer Lemma, mu(Sigma), base case: survive verbatim.
- Definition 5 is still a well-formed definition, but it now produces traps that certify nothing:
  Lemma 6 is FALSE verbatim. Theorem 7 stays true verbatim but only as a weaker statement
  (verbatim "trapless" is a stronger hypothesis than needed), and it is no longer the converse of Lemma 6.
- The single failing step is line 658: `<f^pi : pi in Aut_A(A)> ⊆ <Sigma>` needs `<Sigma>` to be Aut_A-invariant, i.e. A ⊇ C.
- Nothing in §1-§3 gets simpler. Every change costs text.

## Counterexample (requested test)

Sigma = {del_a} on X = A ⊔ {⊥}, C = {a}.
- `<Sigma>` = {id_X, del_a}, because del_a is idempotent: finite, hence orbit-finite. Script: |<del_a>| = 2 for N = 5 and N = 6.
- Def 5 verbatim: del_a is a trap and a leak witnessed by (a, ∅). This is exactly the margin example, line 600.
  Script: trap witnesses (0, ∅), (0, {1}), ..., (0, {4}); leak witnesses likewise.
- So Lemma 6 (line 638) fails, and line 794 ("Lemma 6 says an orbit-finite <Sigma> is trapless") fails.
- With A ⊇ supp(X) ∪ C there is no witness, since a ∈ A forces Orbit_A(a) = {a}, which del_a moves. Script: [] .
- Base case does not apply: mu(Sigma) = mu(X) = (1, 1). So in the variant, a finite <Sigma> with a 1-dimensional object
  reaches the inductive step. That is harmless.

## Every use (lines 1-873)

| line | what | under C-support |
|---|---|---|
| 79-80 | monster equivariant set | nothing |
| 83-87 | f^pi, supp(f) | nothing |
| 89-94 | running example Sigma = {del_a : a in A}, "one orbit", del_a^pi = del_{a^pi}, orbit-infinite via \|supp(f^pi)\| = \|supp(f)\| | still correct: an equivariant example is a special case. It could add the contrast {del_a} alone, where <Sigma> is finite (optional). |
| 124-126 | const_a example "forming 2 orbits only" (counts Aut(A)-orbits of an equivariant <Sigma>) | still correct. In general, count C-orbits. |
| **146** | "let Sigma be an equivariant orbit-finite set" | **the hypothesis itself: change it to "supported by a finite C"** |
| 147-154 | definition of <Sigma> | nothing. <Sigma> is C-supported, because composition is equivariant. |
| 155 | "only orbit-finitely many objects" | still true: dom/cod images of a C-supported orbit-finite set |
| 233-234 | orbit-finite iff finitely many A-orbits for any support A | this fact makes C-orbit-finiteness well-defined; nothing |
| 240-261 | Lemma 1: (=>) bounded supports; (<=) orbit-finite set of triples (X, Y, A), finitely many A-supported f per triple | survives verbatim. The triples set is C-supported orbit-finite, and the projection from {(X, Y, A, f)} has finite fibres and is C-supported, so its image <Sigma> has finitely many C-orbits. |
| 264-312 | dim, Gen_B; "Gen is equivariant" (309-310, any pi) | about sets, not Sigma; nothing |
| 319-451 | generic points of an orbit / a set | nothing |
| 455-477 | Def 3, deg counts supp(X)-orbits of X; Lemma (c) for f supported by A | about sets; nothing |
| 481-511 | generic fixing; "this notion is again equivariant" (510, any pi) | a property of the notion, not of membership in <Sigma>; nothing |
| 539-540 | Fixing (a): f^pi = f for pi in Aut_{supp(f) ∪ A} | the morphism's own support; nothing |
| 545-590 | Fixing (b)-(d) | nothing |
| **596, 620, 627** | Def 5: "(in <Sigma>)", witness "some finite A ⊇ supp(X)" | **well-formed but too permissive: del_a above. Needs A ⊇ C (see Fix).** |
| 600-618 | margin examples, incl. "(Any (a, A) with a ∉ A is also a witness.)" (602) | correct for the equivariant examples. Under the fix, also A ⊇ C. |
| 638 | Lemma 6 statement | false verbatim (del_a); true with the fix |
| 639-642 | remark: search through "orbits of" compositions; f^pi trap for any pi, witnessed by (x^pi, A^pi) | "orbits" means C-orbits; f^pi ∈ <Sigma> only for pi ∈ Aut_C |
| 645-652 | gray remark: witness can be shrunk to (x, A ∩ supp(f)) | under the fix, use A ∩ (supp(f) ∪ C) = (A ∩ supp(f)) ∪ C; the argument goes through unchanged. A ∩ supp(f) alone can lose C: Ex2 below. |
| **658** | `<f^pi : pi in Aut_A(A)> ⊆ <Sigma>` | **the only real use of equivariance in §1-§3. It needs <Sigma> to be Aut_A-invariant, i.e. A ⊇ supp(<Sigma>); A ⊇ C suffices.** |
| 662, 709 | (x_i, f_i) ∈ Orbit_A((x, f)) | fine once 658 is fine |
| 698 | "By equivariance, each f_j ... generically fixes Orbit_A(x)" | uses equivariance of the notion and X^pi = X (A ⊇ supp(X)), not of Sigma; nothing |
| 723 | Lemma 1 | fine |
| 728-787 | Transfer Lemma: "(in <Sigma> and in some other <Sigma'>)"; proof uses only f, f', A, the Fixing Lemma | survives verbatim as a statement about witnesses. Under the fix, the conclusion is a trap of <Sigma> only if A ⊇ C: add C to line 730. A ⊇ C' already follows from f's witness. |
| 793-794 | trapless/leakless; "Lemma 6 says ..." | fails verbatim; true with the fix |
| 797 | Theorem 7 | true verbatim but weaker (verbatim-trapless implies C-trapless); with the fix it is the converse of Lemma 6 |
| 800-806 | mu(Sigma) = max over objects | fine: mu(X^pi) = mu(X), and the objects form finitely many C-orbits, so the max is over finitely many values. mu does not involve C, so the induction is on mu alone while C may grow (C ∪ supp(Z) in §4.1). |
| 809-826 | base case: dim <= 0 so supp(x) ⊆ supp(X), f supported by supp(X) ∪ supp(Y), bounded object supports, Lemma 1 | survives verbatim; no trap notion is used |
| 855-858 | IH "for every Sigma'" | read as: every finitely supported Sigma', any C' |
| 863 | roadmap "they all lie in a single orbit" | in the variant, a single C-orbit (or a single object). Text change only; the substance is in §4. |

## Fix: options, least change first

1. Relativise the witness. Line 146: "supported by a finite C". Lines 620 and 627: "A ⊇ supp(X) ∪ C".
   Line 730: "A ⊇ supp(X) ∪ supp(X') ∪ C". Margins 602, 642 (pi ∈ Aut_C) and 645 (A ∩ (supp(f) ∪ C)).
   Then Lemma 6, Theorem 7 and the base case are true as worded.
   This also covers the later conjugations by pi ∈ Aut_A that need f^pi ∈ <Delta>: §4.1 lines 1221 and 1318 (outside my range).
   - Individual traps depend on C; traplessness does not.
     Ex2 below: del_0 is a trap for C = {b} but not for C2 = {0, b}, while del_1 is a trap for C2 (script).
     Independence of traplessness from the choice of C ⊇ supp(<Sigma>) follows from Lemma 6 plus Theorem 7.
2. Invariant on objects: "C ⊆ supp(X) for every nonempty object X of <Sigma>". Put intrinsically: <Sigma> is supported by supp(X) for each such X.
   Then any A ⊇ supp(X) contains C, and Def 5, Lemma 6 and the Transfer Lemma are verbatim; only line 146 changes.
   You get it at the start by tagging X -> {c-vec} × X, where c-vec is a tuple enumerating C (or tag by Sigma itself).
   mu is unchanged (Lemma (c), injective), and the Transfer Lemma moves traps both ways.
   Script: {a} × X with id × del_a has no verbatim witness; {b} × X with id × del_0 is a trap witnessed by ((b, 0), {b}).
   - The cost moves to §4-§7: every object built later must keep C' in its support.
     The (X, Z) tags of §4.1 (line 1109: supp(X/Z) = supp(X) ∪ supp(Z)) and the (X, f, Y) tags of Gamma' (§7) do keep it.
     Untagged subsets, images and quotients do not.
3. A better observation, which settles generality. Tag each copy by c-vec^pi and take the equivariant closure
   Sigma^C = U_pi {c-vec^pi} × Sigma^pi. This is equivariant and orbit-finite, with mu(Sigma^C) = mu(Sigma).
   <Sigma^C> is the disjoint union of copies of <Sigma>, because equal tags force pi|C equal and hence Sigma^pi equal.
   Its verbatim traps are exactly the C-relative traps of <Sigma>, by the Transfer Lemma both ways.
   So the C-supported Theorem 7 and Lemma 6 are equivalent to the equivariant ones: the variant proves no more, and
   the only question is whether the proof gets shorter.
   - Tag by a tuple, not by the set C. With the set, copies Sigma^pi and Sigma^pi' with C^pi = C^pi' but pi|C ≠ pi'|C
     carry the same tag, so they compose wherever their objects coincide (e.g. equivariant objects such as A ⊔ {⊥}).
   - The current §4.1 is already this construction: Delta'_{Z^pi} = (Delta'_Z)^pi.
     The tag Z determines its copy, and line 1109 says composable generators agree on Z, so <Delta'> is the disjoint union of the <Delta'_Z>.

Recommendation: option 1 (3 edits plus margins in §1-§3, robust to untagged constructions). Use option 3 as the one-line justification
that "C-supported" changes no statement's strength.

## Counterexamples (all brute-forced)

- Ex1: Sigma = {del_a}, C = {a}. <Sigma> = {id, del_a} is finite, yet del_a is a Def 5 trap and leak witnessed by (a, ∅).
  Lemma 6 and line 794 fail verbatim. There is no witness with A ∋ a.
- Ex2: Sigma = {del_c : c ≠ b}, C = {b}. <Sigma> is orbit-infinite (2^(N-1) morphisms on a pool of N atoms).
  del_0 is a C-trap witnessed by (0, {b}), and A ∩ supp(del_0) = ∅ does not contain C, so the gray remark (line 645) needs "∪ C".
- Ex2': same Sigma with C2 = {0, b}: del_0 has no witness, del_1 has witness (1, {0, b}). So trap-ness of a single morphism depends on C.

## Simplifications in §1-§3

None. Lemma 1, §1.2-§1.4, the Transfer Lemma and the base case are unchanged. Def 5, Lemma 6 and margins 602, 642, 645 get longer.
Any gain from the variant has to come from §4-§7 (e.g. §4.1 with one Z), and option 3 shows that gain is notational.
