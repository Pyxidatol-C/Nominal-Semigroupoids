# A small zoo of languages over 𝔸 that orbit-finite monoids recognise (2026-12-29)

`Zoo.tex` / `Zoo.pdf` (16 pages) answers a question of the user's: which *interesting* languages of deterministic orbit-finite automata are recognised by an orbit-finite monoid?
Each language has a definition and a "bad twin", a similar language that no orbit-finite monoid recognises; most have a drawing of the automaton.
Proofs checked by Claude only. The note uses the theorem of [../from-scratch/](../from-scratch/) ("orbit-finite iff no exile").

| § | good | bad twin | why good |
| --- | --- | --- | --- |
| 2 | arcs between equal letters, at most k open: no nesting; an even number of crossings | no crossing; an even number of nestings (k ≥ 3) | no careless loops; walks in a group |
| 3 | w cancels to ε by aa = ε, at height ≤ k | a b₁b₁ ⋯ bₙbₙ a with all bᵢ ≠ a | walks in a group |
| 4 | LRU cache of size k: any regular property of the hits and misses | MRU (k ≥ 2): an even number of misses | no careless loops |
| 5 | the first letter fills half of w, and is at most k off in every prefix | the first letter occurs an even number of times | no careless loops |
| 6 | any two factors of length m share a letter | they share no letter | a tree of flats, as in Erdős–Lovász 1975 |
| 7 | the fewest pieces w can be cut into (e.g. with ≤ 2 distinct letters each) are even in number | count the letters that are not in the first piece | directly by the theorem, cutting greedily |
| 8 | Klin's example; no one dominates; the same from both ends; stutters | one each | by hand |

## Tools for the proofs

- Lemma 1 (Swaps), for bad languages: elementary, needs neither the theorem nor a minimal automaton.
- Lemma 3 (No careless loops) and Lemma 4 (Walks in a group), for good ones.
- Theorem 14: for a paging policy, competitive ⇔ no careless loops ⇔ every regular trace language is good.

## Checks

`cd checks`, then `python3 run.py MODE [names]`; each takes under a minute. It imports the exact solver of `../trap-length-gap/scripts/4/`.

- `defs`: every automaton against the literal definition, on all words of length ≤ 8 up to renaming (the cache automata only against the same policy function).
- `solve`: every one of these automata has an orbit-finite transition monoid, for small k.
- `bad`: the swaps of the bad twins, for n ≤ 5.
- `caches`: LRU against its definition by distinct letters; the FIFO example; careless loops of length ≤ 6 for LRU, FIFO, MRU, CLOCK and SIEVE.
- `count`: the number of orbits of the transition monoid (`count.py`), e.g. 39 for cancellation with k = 2; and the table of these 39 by diameter.

## Sources

- Klin's example: Frank, Milius, Urbat, *Positive Data Languages*, arXiv 2304.12947, Remark 2.10. The reversal example of §1: Stefański's thesis, arXiv 2406.18934, §1.4.2.
- Caches and intersecting families were not found as examples in the literature, after a limited search.
