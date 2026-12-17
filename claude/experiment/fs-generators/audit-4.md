# Audit of §4 (lines 874-1735) for C-supported generating sets

Source: /private/tmp/claude-501/s/760123997835/scratchpad/calc/build/MT26.tex.
Checks: /private/tmp/claude-501/s/760123997835/scratchpad/fs-generators/scratch/check4.py (pool of 7 atoms; run `python3 -I check4.py`).

Variant: Delta is supported by a finite C, not necessarily equivariant. §4.1 uses Delta'_Z = { f/Z : f in Delta } for one object Z.
Notation: "Inv" = C ⊆ supp(X) for every object X of <Delta> (the invariant the §5-7 audit also uses).

## Verdict

- §4 does not get simpler. The single Z saves one clause (1109) and one sentence (1118-1119).
  Claim 11 is unchanged. Claim 12 and Lemma 13 gain one sentence about uniformity over Z.
- Why: by 1109, <Delta'> is the disjoint union over Z of <Delta'_Z>.
  Since Delta is equivariant and the objects lie in one orbit, Delta'_{Z0^pi} = (Delta'_{Z0})^pi, so Delta' is just the Aut(A)-closure of Delta'_{Z0}.
  The current text already uses a single Z. Equivariance costs only the Z in the tag plus clause 1109, and the tag stays anyway (see S2).
- The C-supported variant itself breaks Lemma 14 verbatim. There are two counterexamples, CE1 and CE2.
  Least fix for all of §4: assume Inv, and read "single orbit" as "single C-orbit".
  For strong objects, these two together say: every pi with X^pi = Y (X, Y objects) fixes C.
  With that, every pi in §4 that acts on a morphism of <Delta> lies in Aut_C, and §4 holds verbatim up to wording.

## Every use (lines 874-1735)

| line | what | under C-support |
|---|---|---|
| 877-879 | strong: pi acts on a set | nothing |
| 891, 893, 925-929 | rebasing: X, Y in the same Aut(A)-orbit; pi relates objects, not morphisms of Delta | nothing; Def 8 needs only an Aut(A)-orbit |
| 934-971 | Lemma 9; sigma (964-970) acts on X, Y, x only | nothing |
| 974, 1024-1029 | "acts canonically": property of one morphism, on Gen_{supp Y} X | definition fine; it fails to be derived (CE1). Under Inv, Gen_{supp Y} X = Gen_{C ∪ supp Y} X |
| 985-1023 | running example Delta: equivariant | special case; fine |
| **1033** | "Delta ... equivariant orbit-finite" | hypothesis: "supported by C" |
| **1035** | "objects ... lie in a single orbit" | must be a single C-orbit (CE2, CE2'), plus Inv (CE1) |
| 1037 | single orbit ⇒ all mu = (r, d) | uses only mu(X^pi) = mu(X); nothing |
| 1040, 1516 | ⊥ equivariant | nothing |
| 1041-1056 | X/Z, f/Z | nothing (no Delta involved) |
| 1103-1106 | Delta' = union over all Z | the place where the variant changes |
| 1107-1109 | tag (X, Z); supp(X/Z) = supp(X) ∪ supp(Z); composable generators agree on Z | see S1-S2 |
| **1112, 1118-1119** | Claim 10: "Delta' equivariant", "defined equivariantly from Delta × objects" | Delta'_Z is supported by C ∪ supp(Z) as the image of Delta under the supp(Z)-supported map f ↦ f/Z; it is orbit-finite. The dims (1114-1117) are unchanged |
| 1145-1148 | h = (f_1/Z) ⋯ (f_n/Z), one Z (relies on 1109) | by definition |
| 1152-1153, 1185, 1408 | witness A ⊇ supp(X_0) ∪ supp(Z) | nothing; under Inv also A ⊇ C |
| 1221-1226, 1309 | pi in Aut_A(A) applied to x and ⌜x⌝ only | nothing |
| **1318** | "By equivariance, f^pi in <Delta>", pi in Aut_A(A) | the only real use in Claim 11. f^pi lies in <Delta> iff pi fixes C (enough), so we need C ⊆ A. This holds under Inv (A ⊇ supp(X_0) ⊇ C) or with C-relative witnesses (the §1-3 fix). Without either, the step breaks when supp_A(x) meets C (no counterexample found) |
| 1319, 1327, 1360-1361 | f f^pi, g in <Delta> | same use as 1318 |
| **1417**, 1421 | (f_{i+1} ⋯ f_n)^pi (f_1 ⋯ f_i) : X_i^pi → X_i in <Delta>, acting canonically | same use, and X_i^pi must be an object. Canonicity needs Inv; otherwise collapse Gen_{C ∪ supp Z} (E3) |
| 1433 | canonical endomorphism fixes Gen_∅ X_i | nothing under Inv |
| **1445-1446** | M' = number of orbits of morphisms of <Delta'>; N' from Lemma 1 | count the Aut(A)-orbits that meet <Delta'_Z> (finite). Single Z: M', N' depend on Z, see S5 |
| 1447-1449 | N_Delta; single orbit ⇒ \|supp X\| constant | nothing |
| **1453** | f_i/X_n in Delta': the target is Z = X_n | Single Z: needs Delta'_{X_n} for every target, see S5 |
| 1457, 1550 | composites act canonically | hypothesis; nothing |
| 1520-1524 | any pi with h_j = h_i^pi, taken finitary | needs no closure of <Delta'> under pi (pi need only exist); nothing |
| 1527-1528 | "distinct orbits", t ≤ M' - 1 | verbatim, with Aut(A)-orbits meeting <Delta'_{X_n}>; M' uniform by S5 |
| **1576-1578** | Lemma 13: "Delta' equivariant", IH | Delta'_Z supported by C' = C ∪ supp(Z). Inv for Delta'_Z holds: supp(X/Z) ⊇ supp(X) ∪ supp(Z) ⊇ C' (tag, 1109) |
| 1586-1588 | margin: del_a semi-canonical, not canonical | harmless when equivariant; under C-support it is CE1 |
| **1613-1614** | Lemma 14 hypotheses: equivariant, single orbit | C-supported, single C-orbit, Inv |
| 1620-1639 | Step 1: no group used; witness (x_0, supp(X)) | survives verbatim. With C-relative witnesses it needs supp(X) ⊇ C (Inv), else see Alt |
| **1664-1666** | pi in Aut(A) with X^pi = Y, finitary | needs pi in Aut_C. With a single C-orbit plus Inv, any such pi fixes C: Y = X^sigma with sigma in Aut_C, and pi sigma^-1 fixes supp(X) ⊇ C because X is strong. A finitary pi' agreeing on supp(X) ∪ supp(f) also fixes C. CE2 shows it fails otherwise |
| **1667-1673** | f^{pi^k} in <Delta> | closure under pi; fine once pi is in Aut_C |
| **1676** | Gen_B Orbit_{supp X ∪ supp Y}(g) ⊆ <Delta> | needs C ⊆ supp X ∪ supp Y (Inv). Otherwise use Orbit_{C ∪ supp X ∪ supp Y}, which needs x in Gen_{C ∪ supp Y} X |
| 1680-1683 | margin t_ab, Delta equivariant | fine |
| **1724-1726** | Theorem 15: "equivariant", "single orbit" | C-supported, single C-orbit, Inv |
| 1731-1732 | only generators need to be semi-canonical | §5's job; not checked here |

## Single Z: exactly what changes

- S1. 1105: drop the quantifier "Z an object of <Delta>". 1109: drop "and composable generators of Delta' agree on Z". 1145: holds by definition.
- S2. The tag (X, Z) stays. X is needed so that X/Z determines X (1107-1108).
  Z gives supp(X/Z) ⊇ supp(Z), which is used at 1153, 1185 and 1408, and for Inv of Delta'_Z.
  Dropping Z from the tag would need a new fact: supp(Gen_B X) ⊇ B \ supp(X) when dim X ≥ 1. It is true (E5), but adding it saves nothing.
  The notation ⌜x⌝^X_Z can lose its Z only in Claim 11. In Claim 12, Z = X_n varies (1513-1559).
- S3. Claim 10 (1118-1119): "image of Delta under f ↦ f/Z, supported by supp(Z)" replaces the product Delta × objects.
  It is one clause shorter. The dimension computation 1114-1117 is unchanged.
- S4. Claim 11 (1140-1437): unchanged apart from S1 and the wording at 1318.
- S5. Claim 12 / Lemma 13: the proof quotients by the target, Z = X_n (1453), so it needs <Delta'_Z> for every Z, with uniform M' and N'.
  One sentence fixes this: for sigma in Aut_C, Delta'_{Z^sigma} = (Delta'_Z)^sigma, so M' and N' depend only on the C-orbit of Z.
  There is one C-orbit (single C-orbit), or finitely many (take the max). Apply the IH to one Z0 and conjugate.
  The NSOP step (1520-1528) is verbatim.
- Net: about one sentence saved, one added.
  Under Inv, the full union Delta' is itself C-supported, so the single Z is optional.
- The thing that would really shrink §4 is a single object (a monoid), not a single Z.
  Then Def 8, Lemma 9, strongness, Step 2 and S5 would all go.
  C-support does not deliver that: §5's blocks run between different objects (2100-2122), and Claim 12's composites go X_0 → X_n.

## What survives; least change

- "single orbit of objects" does not survive as an Aut(A)-orbit (CE2, CE2'). It must be a single C-orbit.
- "acts canonically" and "semi-canonical": the definitions survive, but Lemma 14 fails without Inv (CE1).
- X/Z: verbatim under Inv. Without Inv it must collapse Gen_{C ∪ supp Z} X (E3); no C-tag is needed (E5).
- Lemma 14: Step 1 survives verbatim. Step 2 needs single C-orbit + Inv (1664-1676).
- Least change: Inv + single C-orbit. With them, §4 is verbatim except for "equivariant" → "supported by C" at 1033, 1112, 1118, 1576, 1613, 1724; "By equivariance" → "as pi fixes A ⊇ supp(X_0) ⊇ C" at 1318; "pi in Aut_C" at 1664.
- Alt (no Inv, more edits): use C-relative witnesses (A ⊇ C), C-(semi-)canonical (Gen_{C ∪ supp Y} X), and collapse Gen_{C ∪ supp Z} in X/Z.
  Step 1 then uses witness (x_0, C ∪ supp X): trap if x_0 f is in Gen_C X, else |supp_A(x_0 f)| < dim, a leak. Step 2 uses Orbit_{C ∪ supp X ∪ supp Y}(g). It still needs a single C-orbit.

## Counterexamples (script output in check4.py)

- CE1. Delta = {del_a}, C = {a}, X = A ⊔ {⊥}. One strong object. <Delta> = {id, del_a}: finite, so orbit-finite.
  del_a is semi-canonical (it fixes Gen_{a} X = A \ {a}), but not canonical (a ↦ ⊥, and a is in Gen_∅ X).
  Under verbatim Def 5, del_a is a trap witnessed by (a, ∅), so Lemma 14 is vacuous here (but Lemma 6 fails).
  With witnesses A ⊇ C there is no trap and no leak, so Lemma 14 fails verbatim, and Claim 12's 1457 premise fails.
  Under Inv (X_a = {a} × X): Gen_∅ X_a = {a} × (A \ {a}), del_a is canonical, and there is no trap or leak. Consistent.
- CE2. C = {a}, Delta = { k_bc : A \ {b} → A \ {a} }, with a ↦ c, c ↦ b, and every other atom fixed.
  The objects are strong and lie in one Aut(A)-orbit, but in two C-orbits.
  No codomain is a domain, so <Delta> = ids ∪ Delta: trapless, leakless, orbit-finite.
  k_bc is semi-canonical but not canonical: c ↦ b ≠ c = c^{X→Y}. Lemma 14 fails, under any trap definition.
- CE2'. The same failure with Inv: W_uv = {u} × (A \ {v}), and m : W_ab → W_ba with (a, a) ↦ (b, c), (a, c) ↦ (b, b), (a, x) ↦ (b, x).
  a lies in every support. One Aut(A)-orbit (via (a b)), two C-orbits. Semi-canonical, not canonical.
  So Inv alone is not enough: we need a single C-orbit.
- E3 (needed only for Alt). With Z = X in CE1, a is in Gen_{supp Z} X but a del_a ≠ a^{X→X}.
  So collapsing Gen_{supp Z} breaks 1417 and 1457. Collapse Gen_{C ∪ supp Z} instead; the remainder {a, ⊥} has support {a} ⊇ C.
- E5. supp(Gen_{3,4} A^(2)) = {3, 4}, and supp(Gen_{3,4}(A \ {1})) = {1, 3, 4}.

## Costs (§4 only; §1-3 and §5-7 are audited separately)

- 1033-1036, 1613-1614, 1724-1726: new hypotheses (C-supported, single C-orbit, Inv). Inv must be delivered by tagging at the start and kept by §5-7.
- 1112, 1118-1119, 1576-1578: Delta'_Z is supported by C ∪ supp(Z), and the IH must cover (Delta', C') pairs.
- 1318, 1664-1666, 1676: say why pi lies in Aut_C.
- 1445-1446, 1453, 1578: the uniformity sentence (S5) if a single Z is used.
