# scripts/4: an exact shortest-trap solver

Pure Python 3 (standard library only). Run everything from this folder. The theory (why the
answers are exact) is §1 of [../../4-solver-and-experiments.md](../../4-solver-and-experiments.md).

## Files

| file | what it is |
| --- | --- |
| `trapsolver.py` | **the solver**: `shortest_trap`, `shortest_trap_par`, `check_trap`, `check_leak`, `check_rule`, `TableRule` |
| `examples.py` | known examples: L3, L3lcm, example C, the two cycle examples, `two_cycles` |
| `shiftfamily.py` | the one-orbit "shift" family on A^(d) (S12 and its relatives) |
| `test_solver.py` | validation suite (`python3 test_solver.py quick`: 5 s; without `quick`: + 150 random systems against symb.py) |
| `crosscheck.py` | random systems, solver vs `../../../search/symb.py` |
| `symbcheck.py` | wrapper around symb.py giving exact ℓ, ℓ′ (or a lower bound) |
| `independent.py` | independent check of a saved or named system with symb.py |
| `family8.py` | decides the 4,000 systems of family 8 of the v2 review, incl. the 26 undecided ones |
| `randsys.py` | random / enumerated rule tables |
| `search.py` | exhaustive search and hill climbing (`exhaust`, `climb`) |
| `run_exhaust.sh`, `run_climbs.sh`, `climbs_d2.txt`, `climbs_d3.txt`, `climbs_seeded.txt`, `pending_jobs.py` | the runs of §3 of the report (`bash run_climbs.sh JOBFILE NPROC` runs only the jobs without a final summary line) |
| `mkseeds.py` | writes the hand-made systems (chains D_m, S12, S12 plus a fixed copy, `two_cycles`) as seed tables `out/seeds_*.jsonl` |
| `chaincheck.py` | ℓ, ℓ′ of the chains D_m, m = 1..7 |
| `chainshift.py`, `run_chainshift.sh` | counter chains over the shift rule in d = 3 (a dead end, §4 of the report) |
| `anew_test.py` | shows that witness sets A ⊆ supp(x) do not suffice (Remark in §1.1) |
| `permmachine.py` | report 1's permutation machine P_m(π), re-encoded from its definition, solved with `shortest_trap_par` |
| `out/` | raw outputs (`*.txt`) and the extremal systems found (`*.jsonl`) |

## Usage

A set Q is a dict of *kinds*: name → arity (a tagged copy of A^(k)), or name → (arity, list of
coordinate permutations generating a symmetry group). A point is `(name, tuple_of_atoms)`; atoms are
ints. A generator orbit is `(p, rule)`, where `rule(b, point)` gives the image of `point` under
f_b for an injective p-tuple `b`; it must be equivariant (`check_rule` tests this).

```python
from trapsolver import shortest_trap, check_rule, check_trap

# Example L3 with d = 3, sigma = 3-cycle:  X = A^(3) + {bot}
def f(b, pt):
    K, t = pt
    if K == 'bot' or b[0] in t:
        return ('bot', ())
    return ('T', (t[1], t[2], t[0]))

Q = {'T': 3, 'bot': 0}
check_rule(Q, 1, f)                    # raises if f is not an equivariant rule
r = shortest_trap(Q, [(1, f)])         # shortest trap:  r.length == 3
print(r.length, r.word, r.x, r.A, r.xw)
#   3 [(0, (0,)), (0, (6,)), (0, (7,))] ('T', (0, 1, 2)) set() ('bot', ())
rp = shortest_trap(Q, [(1, f)], leaks=True)   # shortest trap or leak
print(check_trap(Q, [(1, f)], r.word, r.x, r.A))   # (True, 'trap, x w = ...')
```

- `r.word` is a list of `(generator index, parameter tuple)`; `(r.x, r.A)` is a witness and
  `r.xw` the image of x. `r.y0`, `r.z0` are the generic points used by the search.
- `r.length == math.inf` means: no trap (resp. no trap or leak) at all, so ⟨Σ⟩ is orbit-finite.
- Options: `max_states=N` / `max_len=L` stop the search early; then `r.length is None` and
  `r.lower` is a proven lower bound.
- `shortest_trap_par(Q, gens, leaks=False, processes=8)` gives the same answer with one BFS per
  configuration in forked worker processes (much faster when there are many configurations,
  e.g. dimension 4).

Rules given by tables on equality types:

```python
from trapsolver import TableRule
# S6 on A^(2):  f_b(p,q) = (q,b) for b fresh, (q,p) if b = q, (p,q) if b = p.
tab = {('P', (None, None)): ('P', (('x', 1), ('b', 0))),   # x0, x1 both != b
       ('P', (None, 0)):    ('P', (('b', 0), ('x', 0))),   # x1 = b
       ('P', (0, None)):    ('P', (('b', 0), ('x', 1)))}   # x0 = b (identity)
g = TableRule({'P': 2}, 1, tab)
print(shortest_trap({'P': 2}, [(1, g)]).length)            # 6
print('\n'.join(g.describe()))
```

A type is a tuple with one entry per coordinate: `j` if the coordinate equals parameter `b_j`,
`None` if it is none of the parameters. An image is `(kind, refs)` with refs `('x', i)` (a free
coordinate) or `('b', j)` (a parameter). Missing types are the identity.

Command lines:

```
python3 test_solver.py quick                 # validation on the known examples
python3 crosscheck.py 1500 2 6 3000          # 1500 random systems vs symb.py (seed 2)
python3 family8.py                           # the 26 undecided systems of family 8
python3 family8.py all                       # all 4000 systems of family 8, vs symb.py and am.py
python3 search.py exhaust 2,1,1 1 ell        # all one-generator (p=1) systems on A^(2)+A+A
python3 search.py climb 3,1 1 1500 1 ell     # hill climbing
python3 shiftfamily.py 1,2,0 0,2,1           # S12
python3 shiftfamily.py par 1,2,3,0 0,1,3,2 8 # a d = 4 member, parallel solver
python3 independent.py S12 12 400000         # S12 against symb.py up to word length 12
python3 shiftfamily.py yupper 5              # mode-y upper bounds for the shift member, d <= 5
python3 chaincheck.py                        # the chains D_m
python3 permmachine.py 3 6 both              # report 1's P_3: ell = ell' = 6 (about 2 min each)
python3 permmachine.py 3 1 leaks             # P_3 has no leak at all
python3 anew_test.py 300 3                   # witness sets must be allowed to meet supp(xw)
python3 chainshift.py 3 3 012 -               # counter chain C_3 over S12: ell = 16
bash run_chainshift.sh > out/chainshift_d3.txt # all counter-chain variants, d = 3, m = 2, 3
```
