"""Finite-pool check of the claims on the two running examples of MT26-s4-images.
(1) X = A + A^(2), delta_a: Claim 18 and the image formula of Claim 20, over all of <Delta>.
(2) the category of the I_ab = A + {(a,b)} with the restrictions of rho_cd: the notes of section 5.3,
    Claim 22(a),(b), the image formula of Claim 25, and Claim 29 on random composites."""
import itertools as it, random as rnd
P=range(5); prs=list(it.permutations(P,2)); X=[(c,) for c in P]+prs; N=set(prs)
def d(a): return {x:(x[1],x[0]) if len(x)==2 else (x if x==(a,) else (x[0],a)) for x in X}
key=lambda f:tuple(f[x] for x in X); gens=[d(a) for a in P]
M={key({x:x for x in X})}; fr=list(M)
while fr:
    nx=[]
    for k in fr:
        for g in gens:
            h=tuple(g[y] for y in k)
            if h not in M: M.add(h); nx.append(h)
    fr=nx
imgs=set(); bot='bot'
for k in M:
    f=dict(zip(X,k)); assert {f[x] for x in N}==N and all(set(f[x])==set(x) for x in N)
    q={bot} | {bot if f[x] in N else f[x] for x in X if x not in N}
    assert set(k)==N|(q-{bot}); imgs.add(frozenset(set(k)-N))
print('monoid:',len(M),'elements;',len({len(i) for i in imgs}),'orbits of images, sizes of Xf minus pairs:',sorted({len(i) for i in imgs}))

# (2) rho_ab restricted to its images
P=range(5); objs=list(it.permutations(P,2)); pts=lambda o: tuple(P)+(o,)
rho=lambda x,c,d: (c,d) if x==c else (x[0] if isinstance(x,tuple) else x)
# rho_ab on atoms + pairs has image I_ab
allp=list(P)+objs
assert all({rho(x,*o) for x in allp}==set(pts(o)) for o in objs)
idx={o:{x:i for i,x in enumerate(pts(o))} for o in objs}
g1={(s,t):tuple(rho(x,*t) for x in pts(s)) for s in objs for t in objs}
for (s,t),g in g1.items(): assert set(g)==(set(pts(t)) if t[0]==s[0] else set(pts(t))-{t[0]})
mor={(s,t):({pts(s)} if s==t else set())|{g1[s,t]} for s in objs for t in objs}; new={k:set(v) for k,v in mor.items()}
while any(new.values()):
    nx={k:set() for k in mor}
    for (s,t),F in new.items():
        for u in objs:
            for f in F:
                h=tuple(g1[t,u][idx[t][y]] for y in f)
                if h not in mor[s,u]: mor[s,u].add(h); nx[s,u].add(h)
    new=nx
gen=lambda y,o,B=(): not isinstance(y,tuple) and y not in o and y not in B
col={(s,z):{x for i,x in enumerate(pts(s)) if all(gen(f[i],z) for f in mor[s,z])} for s in objs for z in objs}
for (s,z),C in col.items():
    a=s[0]; u,v=z
    for f in mor[s,z]:
        m=dict(zip(pts(s),f)); assert m[u] in (u,z) and m[v]==v and all(m[x]==x for x in P if x not in z)
        assert m[s]==a or (a==u and m[s]==z)
    assert set(pts(s))-C=={u,v}|({s} if a in z else set())
    assert {x for x in pts(s) if gen(x,s,z)}<=C                                   # 22(a)
    if s==z: assert C=={x for x in pts(s) if gen(x,s)}
for (s,t),F in mor.items():
    for f in F:
        m=dict(zip(pts(s),f))
        for z in objs: assert all(m[x] in col[t,z] for x in col[s,z])             # 22(b)
        rest={m[x] for x in pts(s) if x not in col[s,t] and m[x] not in col[t,t]}
        assert set(f)=={y for y in pts(t) if gen(y,t)}|rest                       # 25
# collapsing #_B instead: a point that comes back from the collapsed part
for B in [(),(0,),(0,1)]:
    bad=[(s,t,u,x) for s in objs for t in objs for u in objs for x in pts(s)
         if not gen(x,s,B) and gen(rho(x,*t),t,B) and not gen(rho(rho(x,*t),*u),u,B)]
    print("B =",B,": not a functor,",len(bad),"witnesses, e.g.",bad[0])
# claim 29: image of f1...fn on X = atoms+pairs equals the image of the restriction g of f2...fn to X f1
for _ in range(20000):
    w=[rnd.choice(objs) for _ in range(rnd.randint(2,6))]
    def run(x,w):
        for o in w: x=rho(x,*o)
        return x
    assert {run(x,w) for x in allp}=={run(y,w[1:]) for y in pts(w[0])}
# partial functions: c drops out if the next image is not I_cd
for s in objs:
    for (c,d) in objs:
        for t in objs:
            if c not in s and t!=(c,d): assert rho(c,c,d) not in pts(t)
print('rho: morphisms per pair of objects',sorted({len(v) for v in mor.values()}))
print('all assertions hold')
