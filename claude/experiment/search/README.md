# Exact search for traps and leaks

These scripts come from referee 8 of the independent review of v2 (2026-12-04): they were in `review/scripts/report8/`. They are pure Python 3, with no dependencies. Claude ran only a smoke test after the move: `python3 e9.py` reproduces the report's 192 orbits for E9.

**Vocabulary.** The code and its comments use v2's words:
- a *pump* is a trap or a leak;
- a *Trap pump* is a trap, and a *Loss pump* is a leak;
- `S` is the witness set, which v5 calls A.

**What `pumps()` checks.** It takes an orbit representative F, a point x with xF ≠ x, and S ⊆ (supp(x) ∪ supp(xF)) ∩ supp(F).
1. F must fix one generic copy of x over S. Fixing Lemma (a)(iv) of v5 says this is enough.
2. Then F must also fix a generic copy of xF over S (a trap), or xF must lose a free atom of x (a leak).

It returns tuples (S = ∅, leak, trap).

## Files

| file | what it does |
| --- | --- |
| `symb.py` | the exact engine. Objects are sums of kinds, where a kind is the tagged injective m-tuples. A morphism is a table on patterns. `orbit_closure` lists the orbits of ⟨Σ⟩ until supports exceed `T` or the number of orbits exceeds `maxreps`. `analyse` adds the pump search and the shortest length (`minlen`). |
| `engine.py` | an independent cross-check: explicit tables on a finite set of atoms |
| `examples.py`, `examples2.py`, `e6e8.py`, `e9.py`, `e9trunc.py` | examples E1–E9 of the report |
| `symb_test.py` | sanity check of `symb.py` against earlier examples |
| `family.py`, `family2.py`, `symfam.py`, `symfam2.py`, `fam2rank.py` | the families with one object: rank 1 (`rank1_family`) and rank 2 (`rank2_family`, family 8) |
| `named.py`, `named2.py` | one orbit of objects X_c, encoded as a monoid on their disjoint union plus a sink |
| `twoorb.py` | two orbits of objects |
| `quot.py` | a statement-level test of the quotient Δ′ (then "Lemma D(b)", now §4.1 of v5) |
| `lossS.py` | a side experiment for Q1: when there is a pump, is there also a trap? Is there one with S = supp(X)? |
| `crit3.py`, `close3.py`, `closeall3.py` | family 3: a hand criterion for orbit-finiteness, compared with the engine |
| `am.py`, `agemono.py`, `amx.py` | family 8: the "age-monotone" criterion (supports ≤ 10, hence orbit-finite) |
| `r2und.py`, `r2und_rest.py` | family 8: lists the undecided systems (they wrote `und_sub.txt` and `und_rest.txt`) |
| `deep54.py` | family 8: reruns the 54 undecided systems that are not age-monotone, at T = 12. With cap 40,000, 28 terminate and 26 stay undecided. |
| `one2.py`, `one3.py` | single-system runs |

Some scripts take arguments `k K` to split the work into K shards: for example `python3 deep54.py 0 1 40000` runs everything with cap 40,000. They import their siblings, so run them from this folder.

The raw outputs (`*.txt`, apart from the two input lists) and the two scripts that patched the report text were not kept. They are in git: `git show 7a1ed03:claude/experiment/review/scripts/report8/<file>`. The results are summarised in [../q2-q3-shortest-traps.md](../q2-q3-shortest-traps.md) (last section) and [../q1-leaks-redundant.md](../q1-leaks-redundant.md) (Evidence).
