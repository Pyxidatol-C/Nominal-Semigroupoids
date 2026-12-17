# Audit of section 5 to section 7 (lines 1736-2511) for C-supported generators

Source: /private/tmp/claude-501/s/760123997835/scratchpad/calc/build/MT26.tex.
Checks: /private/tmp/claude-501/s/760123997835/scratchpad/fs-generators/scratch/check57.py (pool of 7 atoms).

Variant: Sigma is supported by a finite C. "Orbit-finite" means a finite union of C-orbits.
The IH covers every pair (Sigma', C') with mu(Sigma') < (r, d).
Invariant (Inv): C ⊆ supp(X) for every nonempty object X.

## Verdict

- Nothing in section 5 to section 7 gets shorter. The costs are local: about 15 one-phrase edits, plus one real change.
- The real change: X^dagger must consist of C-orbits Orbit_C((X, x, a)), not Orbit_∅.
  With Orbit_∅, Claim 20 only gives a single Aut(A)-orbit of objects.
  Lemma 14 Step 2 needs pi in Aut_C with X^pi = Y, and the counterexample in CE1 below shows that it fails without one.
- No reduction in section 5 to section 7 changes C: Sigma_top, Gamma, Gamma', Sigma~ and Delta_{X dagger} are all supported by the same C.
  Each of them preserves Inv.
- Inv makes every C-adjustment in section 5 free. Without Inv, use Gen_C X in X^dagger and add C to every A in Claims 18 and 19 (example E1).

## Uses, line by line

Section 5:
- 1767-1775, 1807: "top" means mu(Xf) = mu(Sigma). No group is involved. Nothing changes.
- 1810-1856 (Claims 16, 17): A-orbits with A ⊇ supp(f) ∪ supp(Y). Only single morphisms are involved. Nothing changes.
- 1863-1866: X^dagger counts Aut(A)-orbits of triples; bound d * r!.
  Under fs: use Orbit_C. Under Inv the Aut_C-stabiliser of a strong X is Aut_{supp X}, so the number of elements with first component X and the bound d * r! are unchanged.
- 1873-1876: sigma in Aut_{supp X} moves x into Gen_B X. With C-orbits sigma must fix C, which is automatic under Inv.
- 1901-1902: f^dagger on Aut(A)-orbits. Under fs: C-orbits.
- 1917-1918 (Claim 18): pi with X^pi = X fixes supp(X) because X is strong.
  This acts on X, x and a, not on Sigma, so it is fine verbatim with Orbit_∅. With Orbit_C, pi is in Aut_C and strongness is still needed.
- 1948-1957: tau in Aut_A, A = supp(f) ∪ supp(Y), and f^tau = f (single morphism).
  With C-orbits, tau must also fix C: A ⊇ supp(X) ⊇ C under Inv (line 2008 confirms that a morphism's support contains its domain's).
- 1977, 1980-1984 (Lemma 19): invariance under every pi, applied to f^pi, which need not lie in <Sigma>.
  With C-orbits this holds only for pi in Aut_C. Only Aut_C is used later (2054, 2062, 2124).
- 2008-2019: A ⊇ C under Inv. Nothing else changes.
- 2025-2034 (Claim 20): "X, Y in Orbit_∅(Z)", with an arbitrary pi.
  With Orbit_∅ daggers the objects can lie in several C-orbits (CE1). With Orbit_C daggers we get Orbit_C(Z) and pi in Aut_C.
- 2054-2056: K counts Aut(A)-orbits of objects through (X^pi)^dagger = X^dagger.
  Under fs: count C-orbits of objects instead. That number is finite, so K is finite.
- 2060-2062: "<Sigma>_{≤k} equivariant as Sigma is", via f_i^pi for arbitrary pi.
  Under fs: take pi in Aut_C; then <Sigma>_{≤k} is supported by C.
- 2120-2130: Delta_{X dagger} is "equivariant (Lemma 19)" and orbit-finite, its objects lie in "the single orbit Orbit_∅(X)", and there are "finitely many X^dagger".
  Under fs: Delta_{X dagger} is supported by C and is a subset of the orbit-finite set <Sigma>_{≤k} Sigma, with a single C-orbit Orbit_C(X), and finitely many C-orbits overall.
  Its objects are objects of <Sigma>, so Inv holds.
- 2131-2149: finite unions and composites of C-supported orbit-finite sets. Nothing changes.
- 2159-2165 (Theorem 22): <Delta> ⊆ <Sigma> stays trapless with the same C.
  Theorem 15's hypotheses at 1724-1726 ("equivariant", "single orbit") must read "C-supported" and "single C-orbit".

Section 6:
- 2173-2191: properties of nominalised objects. No group is involved. supp({a} × X) = supp(X), so Inv is preserved.
- 2211-2221, 2223, 2230: Sigma~ is the "equivariant image of an equivariant set of triples". Under fs: the C-supported image of a C-supported orbit-finite set.
- 2236-2248 (b): the Transfer Lemma with the same A. Nothing changes; C ⊆ A is kept.
- 2250-2255 (c): forgetting tags is an equivariant operation, not a use of Sigma. Nothing changes.
- 2262-2265: same C. Nothing changes.

Section 7:
- 2317: "Sigma_top equivariant, as being top is an equivariant property".
  Under fs: supported by C, because mu((Xf)^pi) = mu(Xf) for every pi.
- 2325-2329: Gamma "equivariant ... orbit-finite". Under fs: supported by C, as the image of the C-supported orbit-finite set of composable pairs.
- 2338-2359: Gamma' "still equivariant and orbit-finite". Under fs: supported by C.
  Inv holds: for nonempty Xf, supp(⌜Xf⌝^{(X,f,Y)}) = supp(Xf) ∪ supp((X,f,Y)) ⊇ supp(X) ⊇ C.
  The empty object ⌜∅⌝ = ∅ is shared by all tags, but Inv concerns only nonempty objects.
- 2370-2375, 2415-2443 (Claim 25): no group. The witness A ⊇ supp(⌜Y_1⌝) ⊇ C carries over unchanged.
- 2448-2460 (Claim 26): "orbit-finitely many of each" bounds supports, which also holds for C-supported sets. Line 2457 is about single morphisms. Nothing changes.
- 2480-2485 (Theorem 27): Gamma' is supported by C, and the IH is applied with the same C.

## Ideas for simplifying (all fail)

- Section 6 with one enumeration per object (CE2): no finitely supported choice X -> a_X exists, so Sigma~ still needs every enumeration.
- Section 5 with one object instead of an orbit (CE3): the blocks (2094-2122) run X_{i_j} -> X_{i_{j+1}} between different objects.
  Labels made of (object, dagger) pairs would be infinitely many, so Simon's induction on k ≤ K (2055-2059) breaks.
- "C-strong" in place of strong: under Inv, C-strong is the same as strong, so nothing is gained.

## Counterexamples

- CE1 (Claim 20 and Lemma 14 with Orbit_∅ daggers).
  Take C = {c, d}, X = {(c,d)} × (A \ C) and Y = {(d,c)} × (A \ C), both strong, with Inv holding.
  Let f_gh : X -> Y send ((c,d),e) to ((d,c),e) and swap the fibres over g and h. Delta = {f_gh : g ≠ h not in C} is supported by C.
  f_gh^dagger = id (Aut(A)-orbits), so f_gh lies in Delta_{X dagger} for k = 0.
  f_gh acts semi-canonically but not canonically. <Delta> has only identity endomorphisms, so it is trapless and leakless.
  No pi in Aut_C maps X to Y. So Lemma 14 fails for objects in one Aut(A)-orbit made of two C-orbits.
  With Orbit_C daggers, f_gh^dagger ≠ id. (All checked in check57.py.)
- CE2 (one enumeration per object): (a b), with a and b outside any proposed support C', fixes A \ {a,b} and swaps (a,b) with (b,a) (check57.py).
- CE3 (one object): in the running example at 985-1023 every dagger is trivial, yet the generators L_abc -> L_{a'b'c'} join distinct objects.
- E1 (no Inv, X^dagger over Gen_∅): take X = A, C = {c} and f = (c e).
  X^dagger has 2 C-orbits, (A, c, (c)) and a generic one.
  f^dagger is undefined on the first, because Gen_{supp f} A leaves out c. So use Gen_C X.
- Context, outside this range: the trap definition needs A ⊇ C.
  del_a with C = {a} generates {id, del_a}, which is finite, yet del_a is a trap witnessed by (a, ∅) (line 600).
  No witness with a in A exists (check57.py). Inv makes this automatic, which is one more reason to keep Inv.

Cross-reference, outside this range: Lemma 14 Step 2 (1664-1676) needs pi in Aut_C (so a single C-orbit) and Orbit_{supp X ∪ supp Y}(g) ⊆ <Delta> (so Inv).
The single-Z variant Delta'_Z is supported by C ∪ supp(Z) and keeps Inv, since supp(X/Z) = supp(X) ∪ supp(Z).
