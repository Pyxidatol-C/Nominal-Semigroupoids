from core import *
def random_mor(k1,p,k2,q,extra,rng,pkeep=.4,ptop=.8,pspecial=.0,topperm=True):
    """random morphism Y_{k1,p} -> Y_{k2,q}. pkeep: keep the point when possible; ptop: generic top patterns go to top patterns with the same atoms;
    pspecial: a special pattern behaves like the generic one"""
    X,Y=full(k1,p),full(k2,q); nm=tuple(sorted(set(p)|set(q)|set(extra))); s1,s2=KINDS[k1][1],KINDS[k2][1]; ex2=KINDS[k2][2]
    okq=[a for a in nm if not(ex2 and a in q)]; tab={}
    top=max(n for n,_ in s1); tops2=[t for t,(n,_) in enumerate(s2) if n==top]; rng.shuffle(tops2); used={}
    pats=sorted(patterns(k1,p,nm),key=lambda q:-nneg(q)); gen={}
    for P in pats:
        t,a=P; n1,sy=s1[t]; free=[u for u in a if u<0]; own=[u for u in a if u>=0 and u in okq]; fr=len(free)
        def symok(e):
            if not(sy and fr>1): return True
            f=[u for u in e[1] if u<0]
            return not f or (s2[e[0]][1] and len(f)==fr)
        v=None
        if fr==n1 and n1==top and n1>0 and tops2 and rng.random()<ptop:
            t2=tops2[len(used)%len(tops2)]; used[t]=1
            if s2[t2][1]: v=(t2,tuple(range(-n1,0)))
            else:
                l=list(range(-n1,0)); rng.shuffle(l); v=(t2,tuple(l))
                if not symok(v): v=None
        if v is None and fr<n1 and rng.random()<pspecial and (t,) in gen:
            # like the generic pattern of the same sort
            g=gen[(t,)]; coords=sorted(a) if sy else a
            m={-1-i:u for i,u in enumerate(coords)}
            e=(g[0],tuple(m.get(u,u) for u in g[1]))
            if all(u<0 or u in okq for u in e[1]) and len(set(e[1]))==len(e[1]) and symok(e) and not sy: v=e
        if v is None and rng.random()<pkeep and t<len(s2) and s2[t]==s1[t] and all(u<0 or u in okq for u in a): v=(t,a)
        n=0
        while v is None:
            n+=1
            if n>300: return None
            t2=rng.randrange(len(s2)); m=s2[t2][0]; pool=(free+own)*3+okq
            if len(set(pool))<m: continue
            l=[]
            while len(l)<m:
                u=rng.choice(pool)
                if u not in l: l.append(u)
            e=(t2,tuple(l))
            if symok(e): v=e
        v=(v[0],tuple(sorted(v[1])) if s2[v[0]][1] else tuple(v[1])); tab[P]=v
        if fr==n1: gen[(t,)]=v
    return mkmor(X,Y,nm,lambda x:tab[x])
SHAPES1=[((1,0),),((1,0),(0,0)),((1,0),(0,0),(0,0)),((1,0),(1,0)),((1,0),(1,0),(0,0)),((1,0),(1,0),(1,0))]
SHAPES2=[((2,0),),((2,0),(0,0)),((2,1),),((2,1),(0,0)),((2,1),(1,0)),((2,0),(1,0)),((2,1),(2,1)),((2,1),(1,0),(0,0))]
def random_sigma(rng,dim=None):
    d=dim or rng.choice([1,1,1,2]); nk=rng.choice([1,1,1,2]); ks=[]
    for i in range(nk):
        sh=rng.choice(SHAPES1 if d==1 else (SHAPES2 if rng.random()<.8 else SHAPES1)); c=rng.choice([0,0,1,1,2] if d==1 else [0,0,0,1])
        ks.append((c,sh,rng.random()<.6))
    setkinds(ks); gens=[]; pk=rng.choice([.2,.5,.8]); pt=rng.choice([.6,1,1]); ps=rng.choice([0,.5,.8])
    ng=rng.choice([1,1,2,2,3]) if nk==1 else rng.choice([2,3])
    tries=0
    while len(gens)<ng:
        tries+=1
        if tries>25: return random_sigma(rng,dim)
        i=len(gens); k1=rng.randrange(nk); k2=rng.randrange(nk)
        if nk==2 and i==0: k1,k2=0,1
        if nk==2 and i==1: k1,k2=1,rng.choice([0,0,0,1])
        c1,c2=ks[k1][0],ks[k2][0]; m=max(c1,c2)
        p,q=tuple(sorted(rng.sample(range(m+1),c1))),tuple(sorted(rng.sample(range(m+1),c2)))
        u=len(set(p)|set(q)); mx=(3 if d==1 else 2)-u
        extra=[5,6][:max(0,min(rng.choice([0,1,1,2]),mx))]
        if u+len(extra)==0: extra=[5]
        g=random_mor(k1,p,k2,q,extra,rng,pk,pt,ps)
        if g: gens.append(g)
    return ks,gens
def dump(ks,gens): return repr((ks,[(g[0][0],g[0][1],g[1][0],g[1][1],g[2],g[3]) for g in gens]))
def load(s):
    import ast
    ks,gs=ast.literal_eval(s) if isinstance(s,str) else s; setkinds(ks)
    return ks,[(full(a,b),full(c,d),nm,tuple(tab)) for a,b,c,d,nm,tab in gs]
