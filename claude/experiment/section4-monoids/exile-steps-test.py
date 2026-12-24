"""Random test of Claim 7 of MT26-s4-images (how long to wait for an exile), and of two side facts. Usage: SEED N.
X = K constants + P copies of A + Q copies of A^(2); f has named atoms 0,1.  k = number of A-orbits of X.
(1) x returns at some n <= 80  iff  x f_1...f_k = x;  (2) once y_j (j>=1) is in Orbit_A(x) it stays put;
(3) home at a wrong point => f_1...f_m is a trap witnessed by (x,A);  (4) same verdict for A and A & supp(f)."""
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
st=Counter(); first=Counter(); bad=0
for _ in range(int(sys.argv[2])):
    f=rand_f()
    for x in points([0,1,2,3]):
        for A in map(frozenset,[(),(0,),(1,),(0,1),(2,),(0,2)]):
            if ap(f,(0,1),x)==x or not genfix(lambda y:ap(f,(0,1),y),A,x): continue
            cop,ys=verdict(f,x,A); k=nor(A)
            n=next((j for j in range(1,len(ys)) if ys[j]==x),None)
            m=next((j for j in range(1,len(ys)) if orb(ys[j],A)==orb(x,A)),None)
            st['cases']+=1
            if n: first[n]+=1; st['returns']+=1
            if (n is not None)!=(ys[k]==x): bad+=1; print('1',f,x,A)
            if m and any(y!=ys[m] for y in ys[m:]): bad+=1; print('2',f,x,A)
            if m and m>k: bad+=1; print('m>k')
            if m and ys[m]!=x:
                st['home, wrong point']+=1
                def h(y):
                    for c in cop[:m]: y=ap(f,c,y)
                    return y
                if not(genfix(h,A,x) and h(x)!=x and genfix(h,A,h(x))): bad+=1; print('3',f,x,A)
            if not m: st['never home']+=1
            B=A&{0,1}
            if B!=A:
                st['A shrunk']+=1; _,zs=verdict(f,x,B)
                if (x in zs[1:])!=(n is not None): bad+=1; print('4',f,x,A)
print(dict(st),'first return:',dict(sorted(first.items())),'failures:',bad)
