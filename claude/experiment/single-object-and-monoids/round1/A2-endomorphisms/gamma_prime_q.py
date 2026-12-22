# Section 7 example of MT26: Sigma = {q_abc} on A^(2) (all low, so Gamma = Sigma).
# Gamma' has objects O_g = tagged image L_g of g, and from every object O_h a generator to O_g
# (the restriction of g to L_h): Gamma' is "complete".
# End(O_f) = {id} + { (w f)|_{L_f} : w in <Gamma>^1 }, and its first-return loops are
# { (w f)|_{L_f} : w in <Gamma \ {f}>^1 }  (tags determine paths, MT26 line 2411).
# Pool: parameters in PP = {0..n-1}, points in A^(2) over P = PP + {fresh}; exact for maps with
# parameters in PP (the fresh atom witnesses the generic behaviour).
import itertools, sys
n = int(sys.argv[1]) if len(sys.argv) > 1 else 5
PP = list(range(n)); FR = n; P = PP + [FR]
PTS = [(u, v) for u in P for v in P if u != v]
IDX = {p: i for i, p in enumerate(PTS)}

def q(g, p):
    a, b, c = g; u, v = p
    if (u, v) == (a, b): return (a, c)
    if u == a: return (b, v)
    return (b, a)
GENS = list(itertools.permutations(PP, 3))
GT = {g: tuple(IDX[q(g, p)] for p in PTS) for g in GENS}
def comp(t1, t2): return tuple(t2[i] for i in t1)

def swap_atom(a, b, x):
    return b if x == a else a if x == b else x
def conj_pt(a, p): return (swap_atom(a, FR, p[0]), swap_atom(a, FR, p[1]))
def supp_graph(graph):  # graph: frozenset of (point, point); least support inside PP
    s = []
    for a in PP:
        g2 = frozenset((conj_pt(a, x), conj_pt(a, y)) for x, y in graph)
        if g2 != graph: s.append(a)
    return s
def graph_of(t, dom=None):
    return frozenset((PTS[i], PTS[t[i]]) for i in range(len(PTS)) if dom is None or PTS[i] in dom)

def monoid(gens):
    idt = tuple(range(len(PTS)))
    seen = {idt}; frontier = [idt]
    while frontier:
        nxt = []
        for t in frontier:
            for g in gens:
                t2 = comp(t, GT[g])
                if t2 not in seen:
                    seen.add(t2); nxt.append(t2)
        frontier = nxt
    return seen

M = monoid(GENS)
print(f"pool {n}+1: |<Sigma>| = {len(M)} maps")

f = (0, 1, 2)
Lf = set(PTS[i] for i in set(GT[f]))
End = {graph_of(t, Lf) for t in (comp(w, GT[f]) for w in M)}
idLf = frozenset((p, p) for p in Lf)
print(f"End(O_f), f = q_012: {len(End | {idLf})} elements; id is the morphism of a word: {idLf in End}")
M2 = monoid([g for g in GENS if g != f])
FR_loops = {graph_of(t, Lf) for t in (comp(w, GT[f]) for w in M2)}
print(f"first-return loops at O_f: {len(FR_loops)} distinct morphisms; L(O_f) = End(O_f): {FR_loops == End | {idLf}}")
