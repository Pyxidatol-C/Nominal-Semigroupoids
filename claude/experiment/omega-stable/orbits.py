# Exact: the orbits of <Sigma> under GL(V), V infinite over F_2.  An element = (d, generic rule, table on F_2^d minus 0 and p1,p2), d = support dim.
import sys,itertools,pickle,time
from bitvec import *
def norm(G,T,d):
    """G: ('s',c) or ('k',value); T: dict on 1..2^d-1,P1,P2. Reduce to the least support, then canonicalise. Returns (key, stabiliser)."""
    gen=(lambda x:x^G[1] if G[0]=='s' else G[1])
    vec=[]
    if G[1]>0: vec.append(G[1])
    for x in range(1,2**d):
        if G[0]=='s' and x==G[1]: continue
        if T[x]!=gen(x): vec+=[x]+([T[x]] if T[x]>0 else [])
    vec+=[T[p] for p in (P1,P2) if T[p]>0]
    if G[0]=='s' and G[1]>0: pass
    sp={0}
    for v in vec:
        if v not in sp: sp|={s^v for s in sp}
    W=[w for w in sp if w]
    col={w:(w==G[1],T[P1]==w,T[P2]==w,T[w] if T[w]<0 else 1+(T[w]==gen(w))) for w in W}
    def ren(c):
        ks={k:i for i,k in enumerate(sorted(set(c.values())))}; return {w:ks[c[w]] for w in W},len(ks)
    col,k=ren(col)
    while W:
        new={w:(col[w],col[T[w]] if T[w]>0 else -1,tuple(sorted((col[u],col[u^w]) for u in W if u!=w))) for w in W}
        new,k2=ren(new)
        if k2==k: break
        col,k=new,k2
    cl={}
    for w in W: cl.setdefault(col[w],[]).append(w)
    order=sorted(cl,key=lambda c:(len(cl[c]),c)); best=None; cnt=0
    def rec(basis,span):
        nonlocal best,cnt
        if len(span)==len(sp):
            m={}; inv=[0]*len(span)
            for i,b in enumerate(basis):
                for j in range(2**i): inv[j+2**i]=inv[j]^b
            for i,v in enumerate(inv): m[v]=i
            f=lambda v:m[v] if v>=0 else v
            key=(G[0],f(G[1]),tuple(f(T[inv[i]]) for i in range(1,len(inv))),f(T[P1]),f(T[P2]))
            if best is None or key<best: best=key;cnt=1
            elif key==best: cnt+=1
            return
        for c in order:
            cand=[w for w in cl[c] if w not in span]
            if cand:
                for w in cand: rec(basis+[w],span|{s^w for s in span})
                return
    rec([],{0}); return best,cnt
def orbits(rules,maxd,limit=60):
    t0=time.time(); one=('s',0,(),P1,P2); seen={one:1}; fr=[one]; big=0
    while fr:
        nx=[]
        for (g0,g1,tab,t1,t2) in fr:
            d=(len(tab)+1).bit_length()-1; T={i+1:v for i,v in enumerate(tab)}; T[P1]=t1;T[P2]=t2
            D=d+1; gen=(lambda x:x^g1 if g0=='s' else g1); X=1<<30
            for w in range(2**d,2**D): T[w]=gen(w)
            for r in rules:
                for b in range(1,2**d+1):               # b in the support, or one fresh b = 2^d
                    U={x:ap(r,b,y) for x,y in T.items()}
                    z=ap(r,b,gen(X)); G=('s',z^X) if z>=X else ('k',z)
                    k,c=norm(G,U,D)
                    if k not in seen:
                        seen[k]=c; nx.append(k); e=(len(k[2])+1).bit_length()-1; big=max(big,e)
                        if e>maxd: return None,big,len(seen)
            if time.time()-t0>limit: return 'timeout',big,len(seen)
        fr=nx
    return seen,big,len(seen)
def size(seen,m):
    s=0
    for k,c in seen.items():
        d=(len(k[2])+1).bit_length()-1; n=1
        for i in range(d): n*=2**m-2**i
        s+=max(n,0)//c
    return s
if __name__=='__main__':
    bad=pickle.load(open('bad.pkl','rb'))
    for i in map(int,sys.argv[1:]):
        t=time.time(); s,b,n=orbits(bad[i],6,95); print('system',i,'orbits',n,'max support',b, 'sizes m=2..5' if isinstance(s,dict) else s, [size(s,m) for m in (2,3,4,5)] if isinstance(s,dict) else '',round(time.time()-t),'s',flush=True)
