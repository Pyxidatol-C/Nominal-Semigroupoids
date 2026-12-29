# checks core.py: composition, least supports, images, canonical forms, exiles against (i) brute evaluation on finitely many atoms (ii) the older library
import sys
from gen import *
import lib as L
rng=random.Random(int(sys.argv[1])); T=time.time()+float(sys.argv[2]); n=0; ne=0; nx=0
def pts(X,at): 
    out=set(); S=frozenset(X[2]); fx=frozenset(X[3]); c,so,ex=KINDS[X[0]]
    for t,(a,sy) in enumerate(so):
        for co in itertools.permutations([u for u in at if not(ex and u in X[1])],a):
            x=(t,tuple(sorted(co)) if sy else co)
            if inn(X,x): out.add(x)
    return out
while time.time()<T:
    ks,gens=random_sigma(rng); n+=1
    f=rng.choice(gens); g=None
    for h in rng.sample(gens,len(gens)):
        tr=list(translates(h,f[1],[a for a in f[2] if a not in f[1][2]]))
        if tr: g=rng.choice(tr); break
    if g is None: continue
    h=comp(f,g); at=sorted(set(f[2])|set(g[2])|set(range(300,304))); X=f[0]
    P=pts(X,at)
    for x in P: assert ev(D(h),x)==ev(D(g),ev(D(f),x))
    # least support
    A2=[a for a in at if a<300]+[300,301,302]
    for a in set(f[2])|set(g[2]):
        d={a:303,303:a}; inv=rsub(h[0],d)==h[0] and rsub(h[1],d)==h[1] and all(rpt(h[1][0],ev(D(h),x),d)==ev(D(h),rpt(X[0],x,d)) for x in P if 303 not in x[1])
        assert inv==(a not in h[2])
    # image, by brute force: points with atoms in at-{303 or so}: value set
    I=image(h); Q=pts(h[1],A2); im={ev(D(h),x) for x in pts(X,A2+[303,304,305])}
    for y in Q: assert inn(I,y)==(y in im)
    # size: |X_T| by brute force
    s,d=size(I); T0=[400+i for i in range(s)]; big=pts(I,sorted(set(I[2])|set(T0)))
    assert sum(set(T0)<=set(y[1]) for y in big)==d==len(XT(I,tuple(T0)))==len(set(XT(I,tuple(T0))))
    assert not any(len(set(y[1])-set(I[2]))>s for y in pts(I,list(I[2])+[500,501,502]))
    # canonical forms
    m=dict(zip(h[2],rng.sample(range(50,90),len(h[2])))); assert canon(rmor(h,m))==canon(h)
    # exiles against old library's is_exile
    if h[0]==h[1]:
        k=h[0][0]; c,so,ex=ks[k]; sh=L.Shape(list(so),ex)
        fo=L.build(sh,h[0][1],h[0][1],h[2],lambda x:(lambda v:v)(ev(D(h),x)))
        for r in range(len(h[2])-c+1):
            for ch in itertools.combinations([a for a in h[2] if a not in h[0][1]],r):
                A=h[0][1]+ch
                for x,v in h[3]:
                    xx=rpt(k,x,{-1:700,-2:701}); o=L.is_exile(fo,xx,A,steps=40); w=is_exile(h,x,A); assert o==w; ne+=1; nx+=w
print('categories',n,'exile comparisons',ne,'of which exiles',nx)
