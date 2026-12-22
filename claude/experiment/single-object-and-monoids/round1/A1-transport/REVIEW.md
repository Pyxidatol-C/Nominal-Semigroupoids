# Review of REPORT.md (question 2a, transport onto one object)

## Results

- **The headline stands.** Reading (a1) fails for every finitely supported family of bijections. E1 and N' are correct counterexamples in the §4 setting (canonical, trapless, orbit-finite, mu = (1,1)), and both arise from orbit-finite monoids through §7. Readings (a2) and (a3) are analysed correctly.
- **One claim is false: "crit".** As stated, "M trapless <=> M leakless <=> every element of M fixes Gen_empty X pointwise" is wrong. Its "conceptual reason" is wrong with it: "transported canonical morphisms become semi-canonical but not canonical, hence traps (Lemma 14 Step 1)" only explains dimension 1. Two counterexamples follow (C1, C2). The real obstruction is Lemma T.
- **Three sentences overreach.**
  - Verdict 1, last bullet: "The failure is not caused by the new composites of morphisms that were not composable." This is misleading. A single Phi(s_cd) has bounded support. The unbounded supports come from products of Aut_C-conjugates, Phi(s_cd) Phi(s_c'd') with {c,d} != {c',d'}, and those images of s_cd, s_c'd' are not composable in <Delta>. What is true: one transported generator is already an anchored trap.
  - Verdict 4: "The obstruction lives entirely between different components." This is not proved. Lemma T also bites inside an infinite component that contains a morphism Y -> Y^pi with pi in Aut_{supp X}. The report itself lists that case as open.
  - §5: "all daggers are trivial" and "Factorisation (k = 0)". These are literally false once §6 nominalises. The conclusion still holds; see "origin" below.

## Verdicts per claim

| id | verdict | note |
| --- | --- | --- |
| T | confirmed | Re-derived (below). |
| shape | confirmed | The §1(b) wording needs a fix (below). |
| crit | **refuted** | First half true; the equivalence false (C1, C2). |
| E1 | confirmed | Proof checked; recomputed independently. |
| Np | confirmed | Proof checked; recomputed independently. |
| origin | confirmed | The closures are provable by hand (below). Small imprecision about nominalisation. |
| general | confirmed | Witness checked against Def 5 with A = C. |
| a2 | confirmed | Follows from Lemma 9(a,b). |
| a3 | confirmed | Proof checked; L_abc recomputed. |
| componentwise | confirmed | Needs "all morphisms canonical" (implicit). Content is nearly trivial. |
| open | unclear | Labelled open; the example in it is correct. |
| tau | confirmed | Also provable by hand. |

## Counterexamples to "crit"

All three are proved by hand below.

**C2: the "<=" direction is false, even in the §4 setting** [P; computed: review/rv_dim2.py, pool 7].
- *Setup.*
  - Objects: Y_ab = A^(2) + N_ab, with N_ab = {(a,b)} x (A \ {a,b}). Each is strong with supp {a,b}, they form one orbit, and mu = (2,1).
  - Generators: s_ab : Y_ab -> Y_ba is the identity on A^(2) and sends (a,b,x) to (b,a,x).
- *<Delta> is fine.* <Delta> = Delta + identities, since s_ab s_ba = id. It is canonical: on Gen_{a,b} Y_ab = (A \ {a,b})^(2) rebasing is the identity. It is trapless and orbit-finite.
- *The transport.* Base X = Y_{a0 b0}, C = {a0, b0}. Take b_Y = id on A^(2), and on the N-part any C-supported family (for example tau). This b acts by rebasing on Gen_{C u supp Y} X.
- *M is canonical.* Every element of M is the identity on A^(2), which contains Gen_empty X, so every element is canonical.
- *M is not trapless.* For c, d not in C, Phi(s_cd) is (c d) on N_{a0 b0}. It is an anchored trap and leak, witnessed by ((a0,b0,c), C), so M is orbit-infinite.
- *So:* transported morphisms can be canonical and still be traps, on a lower-dimensional orbit that generic points never see. Lemma 14 Step 1 cannot explain this failure; Lemma T does.
- The report's own "open" item ("a transposition on the A-part of A + A^(2)") already contradicts "<=".

**C1: the "=>" direction is false with anchored witnesses** [P; computed: review/rv_L_tau.py, pool 5]. Anchored witnesses (A contains C) are the only ones that certify orbit-infiniteness of a C-supported M.
- *Setup.* X = A + {bot}, a single equivariant object. Delta = {g_a : bot -> a, all atoms fixed}. Then <Delta> = {id, g_a}: canonical, trapless and orbit-finite.
- *The transport.* C = {c} and b_X = the swap of c and bot. This b is C-supported and is the identity (= rebasing) on Gen_C X.
- *Result.* M = {id, del_c} + {(c -> a) : a != c}, which has 3 C-orbits.
  - M is orbit-finite and has no anchored trap or leak: the only moved point is c, and Orbit_A(c) = {c} for A containing c.
  - Yet del_c moves the generic point c.
- *With unanchored witnesses* the "=>" direction holds: del_c is a trap with witness (c, empty). But then trapless is not the right test for M, because this M is orbit-finite.
- *What is missing from the proof.* Step 1 gives only "(trapless and leakless) => canonical". It gives neither "trapless => ..." nor "trapless <=> leakless". The latter would settle a special case of the open margin question, and it is not proved.

**What survives of "crit"** [P, checked]:
- Arranging b_Y to rebase on Gen_{C u supp Y} X is always possible: b_Y maps Gen_{C u supp Y} X onto Gen_{C u supp Y} Y, because injections preserve supp_A.
- Then every Phi(f) with f semi-canonical is semi-canonical: Phi(f) fixes Gen_B X for B = C u supp Y u supp Y' u supp f, and Fixing Lemma (a) applies per top-dimensional orbit.

## Re-derivations

- **T.**
  - (b_Y)^pi = [pi^-1]_X b_Y [pi]_Y as functions, from (f)^pi : x^pi -> (x f)^pi and X^pi = X.
  - Inverting gives b_{Y^pi}^-1 = [pi^-1]_{Y^pi} b_Y^-1 [pi]_X, and substituting gives the formula.
  - C contains supp X, because b_{Y^sigma} must have domain X^sigma = X for all sigma in Aut_C.
- **shape (b).** The text calls v_Y "C-supported", but it is only (C u supp Y)-supported. The conclusion is still right: with D = C u supp Y, X and Y have the same number of D-orbits, since |D \ supp X| = |D \ supp Y| = |C| - |C n supp Y|.
- **E1 and Np.**
  - The witness ((a0,b0,c), C) satisfies Def 5 with A = C, which contains supp X.
  - In N', the point p = (star_cd) b_Y^-1 is (C u {c,d})-supported, so it is not a generic (a0,b0,y). Hence at least one of z1, z2 is swapped.
  - The proofs cover every C and every family, so no enumeration is needed.
- **general.** pi^sigma moves only atoms outside C. Choose a generic x with supp(x) n moved(pi^sigma) = {c}. Then (x, C) witnesses a trap, and also a leak, because the preimage of c is moved and so is not in supp x.
- **origin.**
  - Closure of <f_ab> on Q2, by hand: f_ab f_ba = e (the identity on the line (b,a,.), everything else to bot). f_ab f_cd with (c,d) != (b,a) is k_{(b,a),(c,d)}. e f_ab = l_ab. Then k_{p,q} for all (p,q) and m_{p,q} for all (p,q), plus const_bot.
  - It is closed under right and left multiplication by every f_cd. That gives 2 + 3N + 2N^2 elements and 5 + 7 + 7 = 19 orbits.
  - Hence orbit-finite, hence trapless and leakless by Lemma 6. The pool trap search was unnecessary.
  - Nuance: §6 nominalises the already strong objects O_ab = <Q f_ab>. {(a,b)} x O_ab and {(b,a)} x O_ab lie in **two** orbits, because the tag f_ab breaks the symmetry. Cross-orbit generators then have non-identity daggers, so K = 4, not 1.
  - The Factorisation block at k = 0 for each orbit is still a tagged copy of E1+{bot} (resp. N'). The tags commute with [(c d)], so Lemma T applies unchanged, and the conclusion "N' is a §4 input" holds.
- **a3.**
  - <Phi(Delta n K)> = End(X) follows from functoriality and u_X = id. The bound follows from supp(u_Y) contained in supp X u supp Y.
  - The corollary (no permutation action [pi]_Y with pi in Aut_{supp X} \ {id} inside such a component) is right: [pi]_X would be a trap in <Delta>.
  - The Green variant gives M = End(X) = {id, eps} for N' as well. "N' kills (a3)" holds because §1(b) forces functorial transports to be isomorphisms.
- **componentwise.**
  - It needs canonical generators; canonical maps between objects of equal support compose canonically, by Lemma 9(a,b).
  - In dimension 1 a canonical endomorphism has no witness of any kind: a moved point has supp(x) inside supp X, which is inside A, and singleton orbits are not generically fixed.
  - Note: a finite dimension-1 component is finite in every respect anyway (finitely many non-generic points), so transport adds nothing there.

## Independent computations

Pure Python, with my own engine in review/rv_core.py; none of the reviewed scripts were imported. Every run took under 20 s and under 20 MB.

| script | pool, C | result |
| --- | --- | --- |
| rv_transport.py E1 | 7, {0,1} | 2 invariant bijections. Both give the (2 3)-action, an anchored trap and leak. 84 morphisms, endomorphisms only id. |
| rv_transport.py E1 | 8, {0,1,2} | 6 bijections, same result. |
| rv_transport.py Np | 7, {0,1} | 24 bijections, all anchored traps and leaks. 0 injective morphisms. The only non-identity endomorphism is star -> bot. |
| rv_transport.py Np | 8, {0,1,2} | 120 bijections, all anchored traps and leaks. |
| rv_monoids.py Q1 | 6 | 62 = 2 + 2N, 4 orbits. Exactly 1 top restriction (f_10), equal to the (0 1)-action. |
| rv_monoids.py Q2 | 6 | 1892 = 2 + 3N + 2N^2, 19 orbits, supports at most 4. The top restriction differs from the (0 1)-action only at (0,1) -> bot. |
| rv_monoids.py Q2 | 5 | Size 862 matches the formula. The orbit count (27) is a truncation artefact: support-4 elements leave one free atom. |
| rv_L_tau.py, L_abc | 6 | 14400 = 120^2 morphisms, thin, all bijections, connected. |
| rv_L_tau.py, tau | 6, 7 | Phi(r_12) = (0 1 2), an anchored trap and leak. \|M\| = 720 / 5040. With r_0a, \|M\| = 1. |
| rv_L_tau.py, C1 | 5 | M has 6 elements = {id, del_0, (0 -> a)}. No anchored witness. |
| rv_dim2.py, C2 | 7, {0,1} | Phi(s_23) fixes Gen_empty X pointwise. It swaps (0,1,2) and (0,1,3), an anchored trap and leak. |

Witnesses were checked directly against Def 5. Supports came from a subset search (smallest S such that every transposition outside S fixes the map), with at least 2 atoms left outside each computed support except where flagged.

## Suggested edits to the report

- Replace §1(e) by: "semi-canonical, and (trapless and leakless, unanchored) => canonical". Add C1 and C2.
- State the conceptual reason as Lemma T alone. Lemma 14 Step 1 only explains dimension 1.
- Reword the three overreaching sentences listed under Results.
