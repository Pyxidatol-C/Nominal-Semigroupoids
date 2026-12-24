"""Finite-pool check of the new claims on the two running examples.
(1) X = A + A^(2), delta_a: Claim 18 and the image formula of Claim 20, over all of <Delta>.
(2) the category of lines L_abc: Claim 22(a),(b) and the image formula of Claim 25."""
import itertools as it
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
P=range(6)
def L(o): a,b,c=o; return frozenset([(b,x) for x in P if x!=b]+[(a,c)])
def q(o):
    a,b,c=o
    return lambda p:(a,c) if p==(a,b) else (b,p[1]) if p[0]==a else (b,a)
obs=list(it.permutations(P,3)); LL={o:L(o) for o in obs}
gen=lambda o,p,B=():len(set(p)-set(o))==1 and not (set(p)-set(o))&set(B)
start=obs[0]; homs={}                       # all morphisms out of one object (enough, by equivariance)
def add(o,f,fr):
    k=(o,tuple(sorted(f.items())))
    if k not in seen: seen.add(k); fr.append((o,f))
seen=set(); fr=[]; add(start,{p:p for p in LL[start]},fr)
while fr:
    o,f=fr.pop()
    for o2 in obs:
        if o2[0]==o[1]:
            g=q(o2); h={p:g(y) for p,y in f.items()}; assert set(h.values())<=LL[o2]; add(o2,h,fr)
for o,k in seen: homs.setdefault(o,[]).append(dict(k))
print('L_abc: objects reached',len(homs),' morphisms',len(seen))
for Z,hs in homs.items():
    H={x for x in LL[start] if all(gen(Z,h[x]) for h in hs)}
    assert {x for x in LL[start] if gen(start,x,Z)}<=H                 # 23(a)
    for h in hs:                                                        # 26, with Y = Z
        im=set(h.values()); gy={y for y in LL[Z] if gen(Z,y)}
        assert im==gy|{h[x] for x in LL[start] if x not in H and h[x] not in gy}
print('all assertions hold')
