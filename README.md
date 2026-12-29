# Which automata are monoids?

Both [MT26.pdf](MT26.pdf) ([tex](MT26.tex)) and [claude-rewrite.pdf](claude-rewrite.pdf) follow the strategy of [bojanczyk/of-generated-monoids](https://github.com/bojanczyk/of-generated-monoids), started in 2024/25.

| | of-generated-monoids | MT26 | claude-rewrite |
|---|---|---|---|
| Orbit-finite iff supports are bounded | yes | Lemma 1 | Lemma 2 |
| Witnesses that ⟨Σ⟩ is orbit-infinite | non-injective | ⇒ trap | ⇒ **exile**: x never comes back under independent copies of f, Def. 4 |
| ... | lost atom | leak, Def. 5 | ⇒ exile |
| ... | one-time move | trap, Def. 5 | ⇒ exile |
| Why a witness is enough | compose independent copies | same, Lemma 6 | same, Lemma 6 |
| Size of a set | dimension and Morley degree | same, Defs. 2 and 3 | dimension and **number of points that contain given fresh atoms**, §3 |
| If images shrink | restrict to images, induct on size | same, §7 | restrict to images, **after cutting paths at a length where sizes stop dropping**, Claim 9 |
| Maps that agree on fresh points | made equal to the identity there, by factorisation forests | made canonical there, by factorisation forests with a specialised proof, Lemma 21 | “almost equal”: **kept as an equivalence relation**, Claim 11 |
| Ways back Y → X | from having one orbit of objects | same, in Lemma 14 | **from using as few orbits of generators as possible**, Lemma 10(c) |
| Without a witness, such maps agree on all generic points | yes | Lemma 14 | Lemmas 12 and 13 |
| What to collapse in X | one subset, closed under all maps; how to find it is unfinished | **for each target Z**, the points generic over Z, §4.1 | for each target Z, **all points where almost equal maps X → Z agree**, Def. 14 |
| Collapsing creates no witness | stated | **Claim 11** | Claim 17, **shorter thanks to exiles** |
| Collapsing keeps ⟨Σ⟩ orbit-infinite | yes: points fall into the collapsed part at boundedly many steps | same idea, Claim 12 | same idea, Claim 18 |
| Every orbit-infinite ⟨Σ⟩ has a witness | unfinished | **Theorem 7** | Theorem 5 |
