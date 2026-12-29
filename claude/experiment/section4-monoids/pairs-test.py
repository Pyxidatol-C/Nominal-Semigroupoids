"""Random test of Definition 5 and Claim 8 of MT26-s4-F against the definition with fresh copies in MT26-s4-simplified.
Usage: SEED N.  X = K constants + P copies of A + Q copies of A^(2); f has named atoms 0,1.
F acts on A-orbits of pairs (x, y) in X x X, written with atoms outside A renamed in order of appearance.
(1) (x,x)F = (x,x) iff fresh copies fix x;  (2) the F-path from (x, x f) is the run x f_1...f_n, up to A-orbits;
(3) it reaches (x,x) iff the run returns to x, and then within n < k steps, k = number of A-orbits of X x X."""
import random,sys
from collections import Counter
rng=random.Random(int(sys.argv[1])); K,P,Q=2,3,2
sorts=[('c',i) for i in range(K)]+[('p',i) for i in range(P)]+[('q',i) for i in range(Q)]
ar={'c':0,'p':1,'q':2}
def pats():
    for s in sorts:
        n=ar[s[0]]
        if n==0: yield (s,())
        elif n==1: yield from ((s,(u,)) for u in ['*',0,1])
        else: yield from ((s,(u,v)) for u in ['*',0,1] for v in ['*',0,1] if u=='*' or u!=v)
def rand_f():
    f={}
    for s,p in pats():
        ats=[('x',i) for i,u in enumerate(p) if u=='*']; gen=len(ats)==len(p) and p
        if gen and rng.random()<.35: f[s,p]=(s,tuple(ats)); continue
        pool=ats*(3 if rng.random()<.6 else 1)+[('n',0),('n',1)]
        t=rng.choice([t for t in sorts if t[0]!='c' or rng.random()<.3] or sorts); im=[]
        while len(im)<ar[t[0]]:
            a=rng.choice(pool)
            if a not in im: im.append(a)
        f[s,p]=(t,tuple(im))
    return f
def ap(f,nm,x):
    s,a=x; t,im=f[s,tuple(nm.index(u) if u in nm else '*' for u in a)]
    return (t,tuple(a[i] if k=='x' else nm[i] for k,i in im))
def orb(x,A): return (x[0],tuple(u if u in A else '*' for u in x[1]))
def genfix(g,A,x):
    y=(x[0],tuple(u if u in A else 10**6+i for i,u in enumerate(x[1]))); return g(y)==y
def nor(A): m=len(A); return K+P*(1+m)+Q*(1+2*m+m*(m-1))
def verdict(f,x,A,N=80):
    cop=[(0,1)]+[tuple(u if u in A else 100+2*j+u for u in (0,1)) for j in range(1,N)]
    ys=[x]
    for c in cop: ys.append(ap(f,c,ys[-1]))
    return cop,ys
def points(at): return [(s,()) for s in sorts if s[0]=='c']+[(s,(a,)) for s in sorts if s[0]=='p' for a in at]+[(s,(a,b)) for s in sorts if s[0]=='q' for a in at for b in at if a!=b]

def canon(x,y,A):
    nm={}
    r=lambda u: u if u in A else nm.setdefault(u,1000+len(nm))
    return (x[0],tuple(map(r,x[1]))),(y[0],tuple(map(r,y[1])))
def F(f,O,A): # copy of f with names 500,501 outside A: independent from the pair
    return canon(O[0],ap(f,tuple(u if u in A else 500+u for u in (0,1)),O[1]),A)
def pairorbits(A):
    n=len(A); at=sorted(A)+[1000+i for i in range(4)]; pts=points(at)
    return len({canon(x,y,A) for x in pts for y in pts})
ks={A:pairorbits(A) for A in map(frozenset,[(),(0,),(1,),(0,1),(2,),(0,2)])}
st=Counter(); bad=Counter()
for _ in range(int(sys.argv[2])):
    f=rand_f()
    for x in points([0,1,2,3]):
        for A in ks:
            xf=ap(f,(0,1),x); D=canon(x,x,A)
            if xf==x: continue
            ex=F(f,D,A)==D; st['moved']+=1
            if ex!=genfix(lambda y:ap(f,(0,1),y),A,x): bad['1']+=1
            if not ex: continue
            st['exiles']+=1
            cop,ys=verdict(f,x,A,60); O=canon(x,xf,A); path=[O]
            for j in range(1,60):
                if canon(x,ys[j],A)!=path[-1]: bad['2']+=1
                path.append(F(f,path[-1],A))
            n=next((i for i,P in enumerate(path) if P==D),None)
            if (n is not None)!=(x in ys[1:]): bad['3']+=1
            if n is not None: st['returns']+=1; st['longest n']=max(st['longest n'],n); bad['k']+=n>=ks[A]
print(dict(st),'k:',sorted(ks.values()),'failures:',sum(bad.values()),dict(bad))
