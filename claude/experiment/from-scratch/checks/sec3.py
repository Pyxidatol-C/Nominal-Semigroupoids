"""sections 3 and 4 of Exiles.tex on random Sigma. args: seed seconds [dim]"""
from gen import *
import sys
from collections import Counter
BUD=[500,6,2.5]
def pairkey(X,Y): return canon((X,Y,tuple(sorted(set(X[2])|set(Y[2]))),()))
def reach(gens):
    """all pairs of objects (X,Y) joined by a composite of >=1 generators, up to renaming, with one such composite; exact (finitely many orbits of pairs)"""
    R={}; cur=[]
    def add(f):
        k=pairkey(f[0],f[1])
        if k in R: return
        f=canon(f); R[k]=f; cur.append(f)     # canonical: names 0..n-1, so that the atoms 200.. of translates are fresh
    for g in gens: add(g)
    while cur:
        f=cur.pop()
        for g in gens:
            for g2 in translates(g,f[1],[a for a in f[0][2] if a not in f[1][2]]):
                # g2 may share atoms with supp X or be fresh; atoms of supp f outside X,Y are irrelevant for the pair
                add(comp(f,g2))
    return R
def way(R,X,Y):
    """some X->Y in the category, or None"""
    f=R.get(pairkey(X,Y))
    if f is None: return None
    for d in isos(f[0],X):
        r=[a for a in f[1][2] if a not in d]; r2=[a for a in Y[2] if a not in X[2]]
        if len(r)!=len(r2): continue
        for b in itertools.permutations(r2):
            e=dict(d); e.update(zip(r,b))
            if rsub(f[1],e)==Y:
                j=600
                for a in f[2]:
                    if a not in e: e[a]=j; j+=1
                return rmor(f,e)
    assert 0,'pair key without renaming'
def delta0(U,V,sd):
    out=set(); ims={}
    for u in U:
        I=image(u); ims.setdefault(canon(ident(I)),(I,u))
    for I,_ in ims.values():
        if size(I)!=sd: continue
        Y=full(I[0],I[1])
        for v in V:
            if v[0][0]!=I[0]: continue
            for v2 in translates(v,Y,[a for a in I[2] if a not in I[1]]):
                if size(subimage(I,v2))==sd: out.add(canon(restrict(v2,I,image(v2))))
    return sorted(out)
def bij(g,sd):
    X,Y=g[0],g[1]; T=tuple(range(900,900+sd[0]))
    a=XT(X,T); G=D(g); vals=[ev(G,x) for x in a]
    return len(set(vals))==len(vals)==sd[1] and set(vals)==set(XT(Y,T))
def germ(f,s):
    """the values on X_T, T fresh, as (pattern over supp X, value)"""
    F=D(f); return tuple((q,ev(F,q)) for q in f[0][3] if nneg(q)==s)
def subst(k2,v,fr):
    e=tuple(fr[-1-u] if u<0 else u for u in v[1]); return (v[0],tuple(sorted(e)) if sym(k2,v[0]) else e)
def generic_value(f,s,x,G=None):
    """value that x in X_T gets from any h' = f almost, with T outside supp h'"""
    q,fr=pat(f[0][0],x,frozenset(f[0][2])); return subst(f[1][0],dict(G or germ(f,s))[q],fr)
def top_points(f,s,avoid):
    """x in X_T for T outside `avoid` (contains supp X), up to permutations fixing supp f"""
    out=[]
    for q,v in f[3]:
        o=[u for u in q[1] if u not in f[0][2]]
        if len(o)==s and not any(u in avoid for u in o): out.append((q,v,any(u>=0 for u in o)))
    return out
def power(f,m):
    r=None
    while m:
        if m&1: r=f if r is None else comp(r,f)
        m>>=1
        if m: f=comp(f,f)
    return r
def freshcopy(h,C,base):
    d={}; j=base
    for a in h[2]:
        if a not in C: d[a]=j; j+=1
    return rmor(h,d)
def lemma11(f,s,st,bad):
    """f = id almost: returns the moved x in X_T; each must be exiled over supp X"""
    n=0
    for x,v,nontriv in top_points(f,s,f[0][2]):
        st['L11 points']+=1; st['L11 points, T meets supp f']+=nontriv
        if v!=x:
            n+=1; bad['L11: moved but not exiled']+=not is_exile(f,x,f[0][2])
    return n
def lemma12(h,s,d,R,st,bad,mode):
    X,Z=h[0],h[1]; C=set(X[2])|set(Z[2]); G=germ(h,s); fails=0
    for _,v in G: bad['9(b) germ supported by X,Z,T']+=any(u>=0 and u not in C for u in v[1])
    for x,v,nontriv in top_points(h,s,C):
        st['L12 points']+=1; st['L12 points, T meets supp h']+=nontriv; st['finite: L12 points, T meets supp h']+=nontriv and mode=='finite'
        if v==generic_value(h,s,x,G): continue
        fails+=1
        if mode=='finite' or R is None: continue
        # follow the proof: some loop is almost the identity but moves x or xh
        h1=freshcopy(h,C,700)      # h' = h^pi, T outside supp h'
        assert germ(h1,s)==G and ev(D(h1),x)!=v
        g=way(R,Z,X)
        if g is None: bad['L12 no way back']+=1; continue
        if math.factorial(d)>24: st['L12 d!>24 skipped']+=1; continue
        hg=comp(h,g); hb=comp(g,power(hg,math.factorial(d)-1)) if d>1 else g
        hb=freshcopy(hb,C,800); a=comp(h,hb); b=comp(hb,h1)
        bad['hb almost undoes h']+= germ(a,s)!=germ(ident(X),s) or germ(comp(hb,h),s)!=germ(ident(Z),s) or germ(b,s)!=germ(ident(Z),s)
        y=v; m1=ev(D(a),x)!=x; inZT=set(u for u in x[1] if u not in X[2])<=set(y[1]); m2=ev(D(b),y)!=y
        if m1: st['L12 fails via h hb']+=1; bad['L12 a']+=not is_exile(a,x,X[2])
        else:
            bad['L12 xh in Z_T']+=not inZT; bad['L12 no loop moves']+=not m2
            st['L12 fails via hb h1']+=1; bad['L12 b']+=not is_exile(b,y,Z[2])
    return fails
def decide(gens,cache,**k):
    key=frozenset(gens)
    if key not in cache:
        a=dict(maxorb=250,maxsupp=7,deadline=2); a.update(k); S=Sat(gens,**a); cache[key]=(S.status if S.status in('finite','exile') else 'undecided',S)
    return cache[key]
def minimal(D0,cache,st):
    """equivariant subsets of D0 with as few orbits as possible and orbit-infinite (certified by an exile), all smaller ones certified finite.
    returns (kind, list of Delta)"""
    if len(D0)<=9:
        for r in range(1,len(D0)+1):
            res=[]; und=0
            for c in itertools.combinations(D0,r):
                t,_=decide(c,cache)
                if t=='exile': res.append(c)
                elif t=='undecided': und+=1
            if und: return 'undecided',[]
            if res: return 'fewest',res[:6]
        return 'none',[]
    cur=list(D0)
    if len(D0)>40: return 'too many',[]
    t,_=decide(cur,cache)
    if t!='exile': return ('none' if t=='finite' else 'undecided'),[]
    for g in list(D0):
        c=[x for x in cur if x!=g]
        if not c: continue
        t,_=decide(c,cache)
        if t=='undecided': return 'undecided',[]
        if t=='exile': cur=c
    return 'inclusion-minimal',[tuple(cur)]
def big(gens,sd,maxorb,deadline):
    """exact breadth-first search of the morphisms whose image has size >= sd (closed under prefixes by Claim 8(b)); orbits per length, and whether it ended"""
    gens=sorted({canon(g) for g in gens}); T=time.time()+deadline
    cur=list({canon(ident(X)) for g in gens for X in g[:2]}); cur=[i for i in cur if size(i[0])>=sd]; seen=set(cur); lev=[]
    while cur:
        lev.append(len(cur)); nxt=[]
        for f in cur:
            for g in gens:
                if g[0][0]!=f[1][0]: continue
                for g2 in translates(g,f[1],[a for a in f[2] if a not in f[1][2]]):
                    if time.time()>T or len(seen)>maxorb: return lev,False
                    h=comp(f,g2)
                    if size(image(h))<sd: continue
                    h=canon(h)
                    if h not in seen: seen.add(h); nxt.append(h)
        cur=nxt
    return lev,True
def one(ks,gens,st,bad,info):
    S=Sat(gens,maxorb=BUD[0],maxsupp=BUD[1],deadline=BUD[2],stop_at_exile=False,keepsucc=True)
    st['Sigma']+=1; st['Sigma '+S.status]+=1; st['Sigma with exile']+=S.exile is not None
    bad['Lemma 5: finite but exile']+=S.status=='finite' and S.exile is not None
    if S.exile: # the claimed exile, checked again with the brute definition over 40 steps
        h,l,x,A=S.exile; Rn=Run(h,x,A); y=ev(Rn.F,x); ok=Rn.copy(x)==x and y!=x
        for _ in range(40): y=Rn.copy(y); ok&=y!=x
        bad['exile recheck']+=not ok
    # (1)
    M=[max(size(image(m)) for m in l) for l in S.lev]; L=len(M)-1
    for a,b in zip(M,M[1:]): st['(1) comparisons']+=1; st['(1) strict drops']+=b<a; bad['(1) size increases with length']+=b>a
    cache={}
    if S.status=='finite':
        # words of exactly n generators instead of length n
        W=frozenset(S.lev[0]); seq=[W]; pos={W:0}
        while True:
            W=frozenset(h for f in seq[-1] for h in S.succ[f])
            if W in pos: break
            pos[W]=len(seq); seq.append(W)
            if not W: break
        if not W: st['finite, words die out']+=1; return
        MW=[max(size(image(m)) for m in w) for w in seq]
        for a,b in zip(MW,MW[1:]): bad['(1w) size increases']+=b>a; st['(1w) comparisons']+=1
        sd=MW[-1]; N=max(1,next(i for i,m in enumerate(MW) if m==sd)); 
        if len(seq)<=N: return   # cannot happen
        U=seq[N]; case='finite'
    else:
        if L<2: st['too few levels']+=1; return
        sd=M[L]; N=max(1,next(i for i,m in enumerate(M) if m==sd))
        if 2*N>L: st['2N > levels seen']+=1; return
        U=S.lev[N]; case='infinite' if S.exile else 'open'
    st[case+': N found']+=1; info['N',case,N]+=1; info['(s,d)',case,sd]+=1
    s,d=sd
    U=[u for u in U if size(image(u))>=sd]      # only these can matter: im(uv) is contained in im(v), and size(im(uv))<=size(im(u))
    if len(U)>80: st['skipped: more than 80 orbits of length N and full size']+=1; return
    D0=delta0(U,U,sd); info['|Delta_0|',case,min(len(D0),20)]+=1
    if not D0: bad['Delta_0 empty']+=1; return
    # (2)
    for g in D0:
        st['(2) generators of Delta_0']+=1; st['(2) ... with s>=1, d>=2']+=s>=1 and d>=2
        bad['(2) object sizes']+=size(g[0])!=sd or size(g[1])!=sd; bad['(2) not a bijection X_T->Y_T']+=not bij(g,sd)
    if case=='finite':
        t,S0=decide(tuple(D0),cache,maxorb=1500,deadline=5)
        bad['<Delta_0> not finite']+=t=='exile'
        if s==0: st['finite: s=0']+=1; return
        R=reach(D0); D1=tuple(g for g in D0 if way(R,g[1],g[0]) is not None)
        st['finite: Delta_0 generators without way back']+=len(D0)-len(D1)
        if not D1: st['finite: nothing recurrent']+=1; return
        R1=reach(D1)
        for f in R1.values(): st['finite: ways back in Delta_1']+=1; bad['no way back in Delta_1']+=way(R1,f[1],f[0]) is None
        t,S1=decide(D1,cache,maxorb=1500,deadline=5)
        if t!='finite': st['finite: <Delta_1> over budget']+=1; return
        st['finite: Delta_1 examined']+=1; info['(s,d) of Delta_1, finite',sd]+=1
        for h in S1.at:
            st['finite: morphisms of <Delta_1>']+=1; st['finite: ... with atoms beyond supp X u supp Z']+=len(set(h[2])-set(h[0][2])-set(h[1][2]))>0
            bad['10(a)']+=not bij(h,sd)
            bad['L12 fails, no exile']+=lemma12(h,s,d,R1,st,bad,'finite')
            if h[0]==h[1]:
                e=power(h,math.factorial(d)) if d<=4 else None
                if e: st['9(c)']+=1; bad['9(c)']+=germ(e,s)!=germ(ident(e[0]),s); bad['L11 fails, no exile']+=lemma11(e,s,st,bad)
                if germ(h,s)==germ(ident(h[0]),s): bad['L11 fails, no exile']+=lemma11(h,s,st,bad)
        return
    if case=='infinite':
        bad['s=0 although infinite']+=s==0
        t,SS=decide(tuple(D0),cache,maxorb=800,deadline=4)
        # If <Delta_0> has an exile, it is orbit-infinite (Lemma 5) with all objects of size sd, hence there are u v1..vm of unbounded length with image of size sd:
        # so M(n)=sd for ever and N is EXACT.  If <Delta_0> is finite, N must have been read off too early: look for a later drop.
        st['<Delta_0> '+t]+=1
        if t=='finite':
            lev,done=big(gens,sd,20000,60)
            if done: st['N misread: exactly checked that size drops later']+=1
            else: bad['<Delta_0> finite, size not seen to drop']+=1
            return
        if t=='exile': st['N certified exact']+=1; info['certified: N',N]+=1; info['certified: (s,d)',sd]+=1
        kind,res=minimal(D0,cache,st); st['Delta: '+kind]+=1
        for De in res:
            st['(3) Delta examined']+=1; info['|Delta|',len(De)]+=1; info['(s,d) of Delta',sd]+=1; st['(3) Delta != Delta_0']+=len(De)<len(D0)
            R=reach(De)
            for f in R.values():
                st['(3) pairs X->Y']+=1; bad['(3) no way back']+=way(R,f[1],f[0]) is None
            S2=Sat(De,maxorb=200,maxsupp=6,deadline=1.5,stop_at_exile=False); F11=F12=0
            for h in S2.at:
                if not S2.at[h]: continue
                st['Delta: morphisms']+=1; bad['10(a)']+=not bij(h,sd)
                F12+=lemma12(h,s,d,R,st,bad,'infinite')
                if h[0]==h[1]:
                    e=power(h,math.factorial(d)) if d<=4 else None
                    if e: st['9(c)']+=1; bad['9(c)']+=germ(e,s)!=germ(ident(e[0]),s); F11+=lemma11(e,s,st,bad)
                    if germ(h,s)==germ(ident(h[0]),s): F11+=lemma11(h,s,st,bad)
            st['Delta where L11 fails']+=F11>0; st['Delta where L12 fails']+=F12>0; st['L11 failures (all exiles)']+=F11; st['L12 failures (all give exiles)']+=F12
        R=reach(D0); nb=sum(way(R,g[1],g[0]) is None for g in D0); st['Delta_0 with a generator without way back']+=nb>0
        return
    # open: neither finite nor an exile within the budget
    st['open']+=1
    with open('open.txt','a') as o: o.write(dump(ks,gens)+'\n')
    if s and len(D0)<=30:
        R=reach(D0); D1=tuple(g for g in D0 if way(R,g[1],g[0]) is not None)
        if D1:
            R1=reach(D1); S1=Sat(D1,maxorb=200,maxsupp=6,deadline=1.5,stop_at_exile=False); st['open: <Delta_1> '+S1.status+(' exile' if S1.exile else '')]+=1
            for h in S1.at: 
                F=lemma12(h,s,d,R1,st,bad,'infinite'); st['open: L12 fails']+=F>0
if __name__=='__main__':
    import signal
    class Stop(BaseException): pass
    def h_(*a): raise Stop
    signal.signal(signal.SIGTERM,h_)
    seed=int(sys.argv[1]); rng=random.Random(seed); T=time.time()+float(sys.argv[2]); dim=int(sys.argv[3]) if len(sys.argv)>3 else None
    st=Counter(); bad=Counter(); info=Counter()
    deep=len(sys.argv)>4 and sys.argv[4]=='deep'
    if deep: BUD[:]=[1500,8,4]
    while time.time()<T:
        ks,gens=random_sigma(rng,dim)
        if deep:   # only Sigma whose largest image size still drops after length 1, and stays of dimension >=1
            P=Sat(gens,maxorb=200,maxsupp=8,deadline=.5,stop_at_exile=False,maxlev=2); st['deep: drawn']+=1
            if len(P.lev)<3: continue
            m=[max(size(image(x)) for x in l) for l in P.lev]
            if not(m[2]<m[1] and m[2][0]>=1): continue
        b0=sum(bad.values())
        try: one(ks,gens,st,bad,info)
        except Stop: st['stopped by the clock']+=1; break
        except Exception as e:
            bad['exception '+repr(e)[:60]]+=1
        if sum(bad.values())>b0:
            with open('fail.txt','a') as o: o.write(repr((seed,{a:b for a,b in bad.items() if b}))+' '+dump(ks,gens)+'\n')
    for a,b in sorted(st.items()): print('%-50s %d'%(a,b))
    print('INFO',sorted(info.items(),key=repr)); print('FAILURES',{a:b for a,b in bad.items() if b}); print('checks with 0 failures:',[a for a,b in bad.items() if not b])
