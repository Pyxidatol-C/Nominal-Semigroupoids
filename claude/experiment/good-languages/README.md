# A small zoo of languages over atoms: good ones and their bad twins (2026-12-30)

`Zoo.tex` / `Zoo.pdf` (12 pages, two languages on a page): eighteen languages that an orbit-finite monoid recognises, each next to a similar one that none recognises.
Each entry is only the language, some words that are in it and some that are not, and a short witness:
- *good*: a monoid, a single-use register automaton (how many copies of each letter are enough), or an automaton without exiles;
- *bad*: an exile, or words p·wₙ·q for all n in which replacing any single bᵢ by c changes the answer, so that there are orbit-infinitely many classes of words.

An appendix has the three lemmas that some witnesses need (merging, groups, search trees). Proofs by Claude, not checked by the user.

| good | bad twin | witness for good |
| --- | --- | --- |
| the first letter equals the last | it occurs again | monoid |
| hats on hooks, ≤ k wrong | any number wrong | no exiles (groups) |
| an even number of crossings, ≤ k arcs open | of nestings | no exiles (groups) |
| cars in a tunnel, ≤ k inside | in a cul-de-sac (k ≥ 3) | single-use, k copies |
| LRU cache: an even number of misses | MRU | single-use, k+1−i copies of the i-th page |
| no letter is ever more than k ahead of all others | only the first letter | single-use, k copies |
| Boyer–Moore majority vote, ≤ k people wait | the first letter occurs evenly often | single-use, k copies |
| an even number of pieces with ≤ 2 letters each | of letters not in the first piece | single-use, 2 + 1 copies |
| cancellation by aa = 1, height ≤ k | a b₁b₁⋯bₙbₙ a with bᵢ ≠ a | monoid: walks in a tree |
| any two factors of length m share a letter | no letter twice | monoid (search trees) |
| Klin's example | for some double letter | monoid |
| stutters | the first letter does not occur again | monoid |
| closed λ-terms, ≤ k open | no shadowing (k ≥ 3) | no exiles (merging) |
| triangles glue to a closed surface, ≤ k free sides | orientable (k ≥ 7); connected (k ≥ 4) | no exiles (merging) |
| networks that survive the loss of any cable | of any router (k ≥ 4) | no exiles (merging) |
| closed walks within Manhattan distance k | Euclidean (k ≥ 2) | no exiles (merging) |
| ≤ k taxis come home; last in, first out | first in, first out (k ≥ 2) | no exiles (merging) |
| some k atoms meet every letter | no two letters meet | monoid (search trees) |

## The long version

The first version (16 pages, 2026-12-29) is in commit 51914e5: `git show 51914e5:claude/experiment/good-languages/Zoo.pdf > long.pdf`.
It has full proofs, and some things that the short one leaves out:
- Theorem 14: for a paging policy, competitive ⇔ no careless loops ⇔ every regular trace language is good;
- the fewest pieces from *any* good language P that is closed under factors;
- any positive condition on the factors of length m, instead of `share a letter`.

More about other alphabets, with full proofs and the referees' corrections: [other-alphabets/](other-alphabets/).

## Checks

`cd checks`; each mode takes under a minute.
- `python3 short.py` (for the short version; needs only Python 3): the single-use automata, with exactly the copies that the text allows, against the literal definitions, on all words of length ≤ 8 (7 for k = 3) up to renaming; all swaps, for n ≤ 5, against the literal definitions of the twins; the words after `yes` and `no` in Zoo.tex (mode `words`).
- `python3 run.py MODE [names]` (for the long version; uses the exact solver of `../trap-length-gap/scripts/4/`): `defs`, `solve`, `bad`, `caches`, `count`.
- The numbers of orbits in the text come from the calculator ([../../calculator/](../../calculator/)), which has most of the languages of Section 1 as examples.

## Sources

- Single-use automata recognise the good languages: Bojańczyk, Stefański, arXiv 1907.10504, Theorem 5. No exiles: [../from-scratch/](../from-scratch/), Theorem 5.
- Klin's example: Frank, Milius, Urbat, *Positive Data Languages*, arXiv 2304.12947, Remark 2.10.
- Caches and intersecting families were not found as examples in the literature, after a limited search.
