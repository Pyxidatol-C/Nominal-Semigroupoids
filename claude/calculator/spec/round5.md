# Round 5 (2026-12-30): exiles, and the zoo

The page follows Exiles.tex instead of MT26, and gets the examples of Zoo.tex. (The zoo's chips of §2, and test 8 of §3, were replaced in round 6.)

## 1. Exiles instead of traps and leaks

- **The test.** An endomorphism f of X exiles x over S iff x f1 = x and x f f1 ... f(k-1) != x, where f1, f2, ... are independent copies of f over S and k is the number of S-orbits of X (Claim 7 of Exiles.tex). It is enough to try supp X <= S <= supp f, and one x for each orbit under the permutations that fix supp f.
  - src/nominal.js: `exileAt(R, m, x, S)` decides one pair and returns the path; `isExileSearch(R, m)` returns the first exile. The functions for traps and leaks stay, for engine.js.
  - src/naive.js: `exileSearch` is the same search with ticks, so that it can be stopped.
- **The answers.** `closed`, `exile`, `open`, `error`. An exile comes with f, x and S, and two checks as before: src/verify.js `exile` recomputes it from the word with other code, and src/concrete.js `checkExile` does so on finitely many atoms.
- **The wording.** The certificate is titled "exile" and shows S. The line under the heading refers to Definition 4, Theorem 5, Lemma 6 and Claim 7 of Exiles.tex, with their statements as tooltips. The random settings say "skip generators that exile a point".

## 2. The examples (src/examples.js)

Two groups of chips. The hover title says what the example is, where it is from, and the expected answer.
- **Exiles**, in the order of the text: const_a (2 orbits), del_a, (a b), rho_ab (5), [a := b] (id go; length 3; the page opens with it), I_a -> I_b, theta_ab, J_a -> J_c.
- **Zoo**, in the order of Zoo.tex, the good language before its bad twin: first = last (3), first again; hats (119), my hat; even crossings (148), even nestings; tunnel (120), cul-de-sac; LRU (16), MRU; majority (186), half (42); pieces (48); aa = 1 (252); edges meet (16); tags (41), no tag in itself.

MT26's examples (q_abc, the shifter, s and e_bc, section 4, ...) left the page. They are in test/mt26-examples.js, where the engine's tests use them.

## 3. Tests

- naive.test 1 and 5: all examples, old and new, have the recorded answers, and both checks agree. On the old ones, the verdicts are the same as with traps and leaks.
- naive.test 3b: brute force. The definition itself, with many independent copies, against `exileAt` on random generators.
- naive.test 8: every automaton of the zoo accepts exactly its language, by a literal definition, on all words of up to 7 letters over 4 atoms (6 for tags).
