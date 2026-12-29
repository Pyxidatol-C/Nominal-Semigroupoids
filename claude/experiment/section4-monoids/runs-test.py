"""Random test of the definition of exiles by runs x f f_1...f_n, and of Lemma 7 and Claim 8, in MT26-s4-F (2026-12-29).
Here "exile" is x f_1 = x but x f != x, as in the versions before; it "returns" if x f f_1...f_n = x for some n.
An exile in the sense of the present MT26-s4-F is one that never returns.
Usage: SEED N.  X = K constants + P copies of A + Q copies of A^(2); f has named atoms 0,1.  k = number of A-orbits of X.
(1) same exiles, and the same ones return, as with F on A-orbits of pairs (the former Definition 5);
(2) each orbit in (**) determines the next;  (3) x returns iff x f f_1...f_{k-1} = x, and then the orbits before are distinct;
(4) Lemma 7: neither (a) Orbit_A(x f f_1) = Orbit_A(x f) nor (b) a missing atom happens for an exile that returns;
(5) the new example at Lemma 7: neither (a) nor (b) applies, but a never returns;
(6) if (x, A) is an exile that never returns, then so is (x, A & {0,1}) -- margin note at Claim 8."""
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
st=Counter(); bad=Counter()
def missing(x,y,A): return not (set(x[1])-A)<=set(y[1])
for _ in range(int(sys.argv[2])):
    f=rand_f()
    for x in points([0,1,2,3]):
        for A in map(frozenset,[(),(0,),(1,),(0,1),(2,),(0,2)]):
            _,ys=verdict(f,x,A,60); ys=ys[1:]                      # x f, x f f_1, x f f_1 f_2, ...
            x1=ap(f,tuple(u if u in A else 100+u for u in (0,1)),x)  # x f_1
            D=canon(x,x,A); ex=x1==x and ys[0]!=x
            bad['1 exile']+=ex!=(F(f,D,A)==D and ys[0]!=x)
            if not ex: continue
            k=nor(A); os=[orb(y,A) for y in ys]; ret=x in ys; st['exiles']+=1; st['return']+=ret
            O=canon(x,ys[0],A); seen=set()
            while O not in seen: seen.add(O); O=F(f,O,A)
            bad['1 returns']+=ret!=(D in seen)
            nx={}; bad['2']+=sum(nx.setdefault(a,b)!=b for a,b in zip(os,os[1:]))
            bad['3']+=ret!=(ys[k-1]==x)
            if ret: n=ys.index(x); bad['3 distinct']+=len(set(os[:n+1]))!=n+1 or n+1>k
            a=os[1]==os[0]; b=missing(x,ys[0],A); st['(a)']+=a; st['(b)']+=b; bad['4']+=ret and (a or b)
            if not ret and not A<={0,1}:
                B=A&{0,1}; _,zs=verdict(f,x,B,60); st['(6)']+=1
                bad['6']+=not(ap(f,tuple(u if u in B else 100+u for u in (0,1)),x)==x and x not in zs[1:])
            st['never returns, neither (a) nor (b)']+=not ret and not a and not b
# (5): sorts p0 = A, q0 and q1 = the two copies of A^(2); f sends 0 to (0,1) in q0
f={}
for s,p in pats():
    ats=[('x',i) if u=='*' else ('n',u) for i,u in enumerate(p)]
    f[s,p]=(('q',1-s[1]) if s[0]=='q' else s,tuple(ats))
f[('p',0),(0,)]=(('q',0),(('n',0),('n',1)))
x=(('p',0),(0,)); A=frozenset(); _,ys=verdict(f,x,A,60); ys=ys[1:]
assert genfix(lambda y:ap(f,(0,1),y),A,x) and ys[0]!=x and x not in ys and orb(ys[1],A)!=orb(ys[0],A) and not missing(x,ys[0],A)
print(dict(st),'failures:',sum(bad.values()),{a:b for a,b in bad.items() if b})
