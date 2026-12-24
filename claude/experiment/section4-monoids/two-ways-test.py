"""X = K constants + A + M copies of A^(2). Atoms are ints; f has named atoms 0,1; copies rename them.
T1: f a bijection, not supported by A  =>  f1 f2^-1 is a trap or a leak (two disjoint copies over A).
T2: f top; if f does not map #_0 X onto itself keeping supports, then s = f f'^(e-1) is a trap or a leak
    (f^e fixes generic points), witnessed by a point of #_0 X."""
import random,sys
rng=random.Random(int(sys.argv[1])); T=int(sys.argv[2]); K,M=2,2
def supp(x): return frozenset(x[1])
def pats():
    P=[('c%d'%i,()) for i in range(K)]+[('p',(s,)) for s in ('*',0,1)]
    for m in range(M): P+=[('q%d'%m,(s,t)) for s in ('*',0,1) for t in ('*',0,1) if s=='*' or s!=t]
    return P
PATS=pats(); st_=lambda p:sum(s=='*' for s in p[1])
def ap(f,nm,x):
    p=(x[0],tuple(nm.index(a) if a in nm else '*' for a in x[1])); free=[a for a in x[1] if a not in nm]
    q,perm=f[p]; it=iter(perm)
    return (q[0],tuple(nm[s] if s!='*' else free[next(it)] for s in q[1]))
def inv(f): 
    g={}
    for p,(q,perm) in f.items():
        r=[0]*len(perm)
        for i,j in enumerate(perm): r[j]=i
        g[q]=(p,tuple(r))
    return g
def bij():
    f={}
    for k in range(3):
        src=[p for p in PATS if st_(p)==k]; tgt=src[:]
        if rng.random()<.8: rng.shuffle(tgt)
        for p,q in zip(src,tgt): 
            pr=list(range(k)); rng.shuffle(pr); f[p]=(q,tuple(pr))
    return f
def top():
    f={}; tops=[p for p in PATS if st_(p)==2]; tg=tops[:]; rng.shuffle(tg)
    for p,q in zip(tops,tg):
        pr=[0,1]; rng.shuffle(pr); f[p]=(q,tuple(pr))
    for p in PATS:
        k=st_(p)
        if k==2: continue
        if rng.random()<.5: # extend the generic rule, to get near-miss cases
            gp=(p[0],('*',)*len(p[1]))
            if st_(gp)==2:
                q,pr=f[gp]; f[p]=((q[0],tuple(p[1][j] for j in pr)),tuple(range(k)) ); continue
        q=rng.choice([q for q in PATS if st_(q)<=k])
        f[p]=(q,tuple(rng.sample(range(k),st_(q))))
    return f
def points(at):
    R=[('c%d'%i,()) for i in range(K)]+[('p',(a,)) for a in at]
    for m in range(M): R+=[('q%d'%m,(a,b)) for a in at for b in at if a!=b]
    return R
def genfix(g,A,x):
    fr=iter(range(10**6,10**6+9)); ren={}
    y=(x[0],tuple(a if a in A else ren.setdefault(a,next(fr)) for a in x[1])); return g(y)==y
def kind(g,A,x):
    y=g(x)
    if y==x or not genfix(g,A,x): return None
    return 'trap' if genfix(g,A,y) else 'leak' if not (supp(x)-A)<=(supp(y)-A) else None
c=dict(t1=0,t1trap=0,t1leakonly=0,t2=0,t2trap=0,t2leakonly=0,t2ok=0); bad=0
for _ in range(T):
    f=bij(); g=inv(f)
    for A in (frozenset(),frozenset({0})):
        n1=(0,1); n2=(0 if 0 in A else 10,11); at=sorted(set(n1+n2))+[20,21]
        if all(ap(f,n1,x)==ap(f,n2,x) for x in points(at)): continue
        c['t1']+=1; t=lambda x:ap(g,n2,ap(f,n1,x))
        ks={kind(t,A,x) for x in points(at)}
        if 'trap' in ks: c['t1trap']+=1
        elif 'leak' in ks: c['t1leakonly']+=1
        else: bad+=1; print('T1 fails',f,A)
    f=top(); n=[(0,1),(10,11)]; at=[0,1,10,11,20,21]
    pw=lambda nm,k,x: x if k==0 else pw(nm,k-1,ap(f,nm,x))
    gen=[('q%d'%m,(20,21)) for m in range(M)]
    e=next(e for e in range(1,50) if all(pw(n[0],e,x)==x for x in gen))
    N=[x for x in points(at) if len(x[1])==2]
    broken=[x for x in N if supp(ap(f,n[0],x))!=supp(x) or ap(f,n[0],x)[0][0]!='q']
    if not broken: c['t2ok']+=1; continue
    c['t2']+=1; s=lambda x:pw(n[1],e-1,ap(f,n[0],x)); A=frozenset()
    ks={kind(s,A,x) for x in N}
    # e=1 gives s=f; use e -> 2e so that a second copy is present
    if 'trap' in ks: c['t2trap']+=1
    elif 'leak' in ks: c['t2leakonly']+=1
    else: bad+=1; print('T2 fails',e,f)
print(c,'failures:',bad)
