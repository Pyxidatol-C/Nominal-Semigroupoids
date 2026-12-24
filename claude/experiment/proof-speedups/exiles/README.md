# Is checking for exiles faster? (2026-12-24, the user's question)

"Exile" is Definition 5 of ../../section4-monoids/MT26-s4-images.tex. Written and checked by Claude only.

**Answer.** Naive saturation stays as it is; only the check on each new endomorphism changes. With exiles it never stops later than with traps and leaks (these are exiles that never return, Lemma 7 of MT26-s4-images) and sometimes much earlier. On the hard families it does not replace the algorithm that follows the proof's reductions (../REPORT.md, "engine"). If <Sigma> is orbit-finite, nothing is gained: all of it must be generated.

**The three checks** (`exiles.mjs`)
- `tl`: naive's own search for a trap or a leak.
- `ex`: an exile (x, A) that never returns, with supp X ⊆ A ⊆ supp f. Decided by following x under fresh copies of f until the orbit of (x, x f_1...f_n) over A repeats.
- `bl`: the same up to powers. Let y be generic in Orbit_A(x) and N least with y f_1...f_N = y. If x f_1...f_{jN} != x for all j >= 1, then h = f_1...f_N has the exile (x, A), which never returns. Nothing is composed. For f : X -> X^pi the copies are twisted by pi.
- If supp f has more than 7 atoms outside supp X, A only ranges over the atoms of x and x f, as in `tl`.

**Families** (level at which naive saturation stops; engine = the reductions)

| input | tl | ex | bl | engine |
| --- | --- | --- | --- | --- |
| wheel(q), q = 2..7: f_b sends b onto a wheel of q labels turned by every generator | level q, 2^(q-1) + 1 orbits | level 1, 2 orbits | level 1 | not run |
| L1(5), L3(5) | level 6 | level 6 | level 1 | see ../REPORT.md |
| L1(40), L3(40), shortest trap 27,720 | out of reach | out of reach | level 1, 0.2 s and 0.4 s | out of reach |
| cycle(4) | level 4 | level 4 | level 4 | see ../REPORT.md |
| N3(2,3) | level 18 | level 18 | level 18 | 0.07 s |
| N3(2,5), 278,219 orbits | level 50, 270 s | level 50, 200 s | level 50, 209 s | 0.2 s |
| N3(3,4), 183,138 orbits | level 48, 193 s | level 48, 168 s | level 48, 181 s | 0.15 s |
| P_3 | open after 900 s, level 4 | same | same | 24 s (10 s in ../REPORT.md) |
| clock(3,3) | open after 900 s, level 3 | same | same | over its 120 s budget here; 125 s in ../REPORT.md |

The old test P/T of ../REPORT.md also fires at the first generator on the wheel, L1 and L3.

**Random and library inputs** (`random-sets.mjs`, `summary.mjs`): 1,011 inputs, 626 orbit-infinite, 373 closed, 12 open (20 s, level 12 or 20,000 orbits).
- `ex` stopped earlier than `tl` on 20 of the 626 (by 1 level, once by 2), `bl` on 112 (by up to 3). Neither stopped at a later level. (`bl` ran out of its 20 s once, on "kill d3 s13 #43"; with 90 s it stops at the same level 4.)
- No check fired on an input that another one closes. On the 200 kill-or-mirror systems there is no disagreement with the exact solver (trap-length-gap/scripts/4).
- `bl` never fired later than P/T on the inputs they share, and fired on some where P/T never did.
- Cost of the check on the closed inputs: `ex` 57% of `tl` in total, slightly more than `tl` on some inputs. Total running times are about the same, as canonical forms take most of the time.

**Caveats.** Times were taken with about 13 processes on 12 cores. The level of the first exile on P_3 and the clock machine is not known. The formula 2^(q-1) + 1 is read off q <= 7. No upper or lower bounds were proved for exiles, beyond "at most the shortest trap or leak".

**Not tried:** the engine with `bl` as its test at every node.
