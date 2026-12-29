"""Claim 7: k-1 steps are enough (k = number of A-orbits of X); is k-2 enough?  Margin: A inside supp f is enough; independence of the choice of copies. args: seed seconds"""
from gen import *
import sys
from collections import Counter
rng=random.Random(int(sys.argv[1])); T=time.time()+float(sys.argv[2]); st=Counter(); bad=Counter(); slack=Counter(); tight=Counter(); ret=Counter()
SH=[((1,0),(0,0)),((1,0),(1,0)),((1,0),(1,0),(1,0)),((1,0),(1,0),(1,0),(1,0)),((1,0),(1,0),(0,0),(0,0)),((2,0),),((2,0),(1,0)),((2,1),(1,0)),((2,1),(2,1),(0,0)),((2,0),(2,0))]
def steps(f,x,A,L,shared=False):
    """x f, x f f1, ..; the run with new labels for all atoms of f_i outside A"""
    R=Run(f,x,A); y=ev(R.F,x); ys=[y]
    for _ in range(L): y=R.copy(y); ys.append(y)
    return ys,R
def explicit(f,x,A,L):
    """the same with explicit renamed copies f_i as morphisms"""
    ys=[ev(D(f),x)]; c=5000
    for _ in range(L):
        d={}
        for a in f[2]:
            if a not in A: d[a]=c; c+=1
        ys.append(ev(D(rmor(f,d)),ys[-1]))
    return ys
while time.time()<T:
    sh=rng.choice(SH); two=max(a for a,_ in sh)==2; c=rng.choice([0,0,0,1] if two else [0,0,1,2]); setkinds([(c,sh,rng.random()<.5)]); p=tuple(range(c))
    f=random_mor(0,p,0,p,rng.sample([5,6,7],rng.choice([1,2] if (two or c) else [1,2,3])),rng,rng.choice([.2,.4,.7]),rng.choice([.5,1]),rng.choice([0,.5]))
    if f is None: continue
    st['functions f']+=1
    X=f[0]; ex=[a for a in f[2] if a not in p]; z=99   # z: an atom outside supp f that A may contain
    N=f[2]+(z,)
    for r in range(len(ex)+2):
        for B in itertools.combinations(ex+[z],r):
            A=p+B; k=norb(X,A); L=2*k+8
            for x in patterns(0,p,N):
                R=Run(f,x,A)
                if R.copy(x)!=x: continue
                ys,_=steps(f,x,A,L); st['(f,x,A) with x f_1 = x']+=1; back=x in ys
                if ys[0]!=x: st['... and x f != x']+=1
                bad['k-1 not enough']+=back!=(ys[k-1]==x)
                bad['is_exile']+=is_exile(f,x,A)==back
                if rng.random()<.02: st['explicit copies compared']+=1; bad['explicit copies differ']+=(x in explicit(f,x,A,L))!=back
                if back:
                    m=ys.index(x); ret[m]+=1; slack[k-1-m]+=1; bad['return later than k-1']+=m>k-1; bad['leaves again']+=any(y!=x for y in ys[m:])
                    if m==k-1 and m>0: tight[k]+=1
                elif ys[0]!=x: st['exiles']+=1
                A2=tuple(a for a in A if a in f[2])
                if A2!=A:
                    st['A not inside supp f']+=1
                    if not back: bad['margin: A cap supp f']+=not is_exile(f,x,A2)
print(dict(st)); print('returns after m copies:',dict(sorted(ret.items()))); print('slack k-1-m:',dict(sorted(slack.items()))); print('tight (m=k-1>0), by k:',dict(sorted(tight.items())))
print('FAILURES',{a:b for a,b in bad.items() if b},'of',list(bad))
# family showing that k-2 is not enough: X = A x {0..k-1}, f_a : (c,i) -> (c,i+1), except that (c,0) stays for c != a
for k in range(2,9):
    setkinds([(0,tuple((1,0) for _ in range(k)),False)]); X=full(0,())
    f=mkmor(X,X,(0,),lambda x:x if x[0]==0 and x[1]!=(0,) else ((x[0]+1)%k,x[1])); x=(0,(0,))
    ys,_=steps(f,x,(),k+3); print('k',k,'= orbits',norb(X,()),'returns after',ys.index(x),'copies; exile:',is_exile(f,x,()))
