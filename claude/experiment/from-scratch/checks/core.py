"""Own library (independent of new/compute/lib.py; that one is used as a cross-check in selftest.py).
Atoms: ints >=0.  Negative ints -1,-2,.. in a pattern are its generic (free) atoms, numbered by order of appearance.
Kind k: KINDS[k]=(c,sorts,excl): ambient objects Y_{k,p}, p a set of c atoms; sorts=((arity,sym),..); excl: coordinates avoid p.
Point: (sort, coords).  Sub (an object): (k,p,nm,pats): the subset of Y_{k,p} given by the patterns pats over nm=LEAST support (contains p: objects are tagged).
Mor: (dom Sub, cod Sub, nm, table) , table: tuple of (pattern over nm in dom, value), nm = least support of the triple."""
import itertools, random, math
KINDS=[]
_pc={}
def setkinds(ks):
    KINDS[:]=ks; _pc.clear(); _cc.clear()
def sym(k,t): return KINDS[k][1][t][1]
def patterns(k,p,nm):
    key=(k,p,nm)
    r=_pc.get(key)
    if r is not None: return r
    c,sorts,excl=KINDS[k]; use=[a for a in nm if not(excl and a in p)]; out=[]
    for t,(n,sy) in enumerate(sorts):
        for j in range(n+1):
            if sy:
                for nam in itertools.combinations(use,j): out.append((t,tuple(sorted(nam+tuple(range(-(n-j),0))))))
            else:
                for pos in itertools.combinations(range(n),j):
                    for nam in itertools.permutations(use,j):
                        l=[None]*n
                        for i,a in zip(pos,nam): l[i]=a
                        q=-1
                        for i in range(n):
                            if l[i] is None: l[i]=q; q-=1
                        out.append((t,tuple(l)))
    if len(_pc)>200000: _pc.clear()
    _pc[key]=out; return out
def topat(x,nm):
    """pattern of the point x over nm, and the atoms its generics stand for"""
    # NB for sym sorts coords are sorted, negatives first
    fr=[]; l=[]
    for u in x[1]:
        if u in nm: l.append(u)
        else: fr.append(u); l.append(-len(fr))
    return (x[0],l),fr
def pat(k,x,nm):
    (t,l),fr=topat(x,nm)
    return (t,tuple(sorted(l)) if sym(k,t) else tuple(l)),fr
def ev(m,x):
    """value of the morphism m (dict form T) at x"""
    k1,k2,nm,tab=m
    q,fr=pat(k1,x,nm); t,e=tab[q]
    e=tuple(fr[-1-u] if u<0 else u for u in e)
    return (t,tuple(sorted(e)) if sym(k2,t) else e)
_dc={}
def D(m):
    """dict form of Mor for evaluation"""
    r=_dc.get(m)
    if r is None:
        if len(_dc)>50000: _dc.clear()
        r=_dc[m]=(m[0][0],m[1][0],frozenset(m[2]),dict(m[3]))
    return r
def inn(S,x): return pat(S[0],x,S[2])[0] in _fs(S)
_fc={}
def _fs(S):
    r=_fc.get(S)
    if r is None:
        if len(_fc)>50000: _fc.clear()
        r=_fc[S]=frozenset(S[3])
    return r
def mksub(k,p,nm,pats):
    """reduce to least support containing p"""
    nm=tuple(sorted(nm)); pats=set(pats)
    for a in nm:
        if a in p: continue
        rest=tuple(u for u in nm if u!=a); rs=frozenset(rest)
        new={q for q in patterns(k,p,rest) if q in pats}   # generics avoid a: same pattern over nm
        if all((q in pats)==(pat(k,q,rs)[0] in new) for q in patterns(k,p,nm)): nm=rest; pats=new
    return (k,p,nm,tuple(sorted(pats)))
def full(k,p): return (k,p,p,tuple(sorted(patterns(k,p,p))))
def mkmor(X,Y,nm,fun):
    """fun: callable on points of X, supported by nm"""
    base=set(X[2])|set(Y[2]); nm=tuple(sorted(set(nm)|base)); k,p=X[0],X[1]; k2=Y[0]; fx=_fs(X); sx=frozenset(X[2])
    tab={q:fun(q) for q in patterns(k,p,nm) if pat(k,q,sx)[0] in fx}
    for a in nm:
        if a in base: continue
        rest=tuple(u for u in nm if u!=a); rs=frozenset(rest); new={}; ok=True
        for q in patterns(k,p,rest):
            v=tab.get(q)
            if v is None: continue
            if a in v[1]: ok=False; break
            new[q]=v
        if not ok: continue
        m=(k,k2,rs,new)
        if all(a not in q[1] or ev(m,q)==v for q,v in tab.items()): nm=rest; tab=new
    return (X,Y,nm,tuple(sorted(tab.items())))
def comp(f,g):
    assert f[1]==g[0]
    F,G=D(f),D(g)
    return mkmor(f[0],g[1],set(f[2])|set(g[2]),lambda x:ev(G,ev(F,x)))
def ident(X): return mkmor(X,X,X[2],lambda x:x)
def image(f):
    S=frozenset(f[2]); return mksub(f[1][0],f[1][1],f[2],{pat(f[1][0],v,S)[0] for _,v in f[3]})
def subimage(I,v):
    """I v, for I a subset of dom v"""
    nm=tuple(sorted(set(I[2])|set(v[2]))); S=frozenset(nm); V=D(v); si=frozenset(I[2]); fi=_fs(I); k=v[1][0]
    return mksub(k,v[1][1],nm,{pat(k,ev(V,q),S)[0] for q in patterns(I[0],I[1],nm) if pat(I[0],q,si)[0] in fi})
def restrict(v,I,J):
    V=D(v); return mkmor(I,J,set(v[2])|set(I[2]),lambda x:ev(V,x))
def nneg(q): return sum(u<0 for u in q[1])
def size(X):
    s=max(map(nneg,X[3])); return s,sum(1 if sym(X[0],q[0]) else math.factorial(s) for q in X[3] if nneg(q)==s)
def XT(X,T):
    """all points of X containing the set T of dim X atoms outside supp X"""
    s=len(T); out=[]
    for q in X[3]:
        if nneg(q)!=s: continue
        for tt in ([T] if sym(X[0],q[0]) else itertools.permutations(T)):
            e=tuple(tt[-1-u] if u<0 else u for u in q[1]); out.append((q[0],tuple(sorted(e)) if sym(X[0],q[0]) else e))
    return out
# ---------- renaming, canonical forms
def rpt(k,x,d):
    e=tuple(d.get(u,u) for u in x[1]); return (x[0],tuple(sorted(e)) if sym(k,x[0]) else e)
def rsub(X,d): return (X[0],tuple(sorted(d.get(u,u) for u in X[1])),tuple(sorted(d.get(u,u) for u in X[2])),tuple(sorted(rpt(X[0],q,d) for q in X[3])))
def rmor(m,d):
    X,Y,nm,tab=m; k,k2=X[0],Y[0]
    X2=rsub(X,d); Y2=X2 if Y==X else rsub(Y,d)
    return (X2,Y2,tuple(sorted(d.get(u,u) for u in nm)),tuple(sorted((rpt(k,q,d),rpt(k2,v,d)) for q,v in tab)))
_cc={}
def canon(m):
    nm=m[2]
    d0={a:i for i,a in enumerate(nm)}
    if any(a!=i for a,i in d0.items()): m=rmor(m,d0); nm=m[2]
    r=_cc.get(m)
    if r is not None: return r
    X,Y,nm,tab=m; k,k2=X[0],Y[0]
    col={a:(a in X[1],a in Y[1],a in X[2],a in Y[2]) for a in nm}
    cl=None
    for _ in range(3):
        sig={}
        def mk(kk,x,a):
            l=[u if u<0 else ((-1,) if u==a else (0,col[u])) for u in x[1]]; l=list(map(repr,l))
            return (x[0],tuple(sorted(l)) if sym(kk,x[0]) else tuple(l))
        for a in nm:
            o=[('X',mk(k,q,a)) for q in X[3] if a in q[1]]+[('Y',mk(k2,q,a)) for q in Y[3] if a in q[1]]+[('t',mk(k,q,a),mk(k2,v,a)) for q,v in tab if a in q[1] or a in v[1]]
            sig[a]=repr((col[a],sorted(map(repr,o))))
        srt=sorted(set(sig.values())); new={a:srt.index(sig[a]) for a in nm}
        n=len(srt); 
        if cl==n: col=new; break
        cl=n; col=new
    cls={}
    for a in nm: cls.setdefault(col[a],[]).append(a)
    best=None
    for perm in itertools.product(*(itertools.permutations(cls[c]) for c in sorted(cls))):
        d={a:i for i,a in enumerate(u for b in perm for u in b)}
        g=rmor(m,d)
        if best is None or g<best: best=g
    if len(_cc)>300000: _cc.clear()
    _cc[m]=best; return best
def isos(X,Y):
    """bijections supp X -> supp Y taking the object X to Y"""
    if X[0]!=Y[0] or len(X[2])!=len(Y[2]) or len(X[3])!=len(Y[3]): return
    r=[a for a in X[2] if a not in X[1]]; r2=[a for a in Y[2] if a not in Y[1]]
    for a in itertools.permutations(Y[1]):
        for b in itertools.permutations(r2):
            d=dict(zip(X[1],a)); d.update(zip(r,b))
            if rsub(X,d)==Y: yield d
def translates(g,Y,others):
    """all g' in Orbit(g) with source Y, up to permutations fixing Y and `others` (atoms outside supp Y)"""
    ext=[a for a in g[2] if a not in g[0][2]]; n=len(ext); fr=[a for a in range(200,200+n)]; seen=set()
    for d0 in isos(g[0],Y):
        for r in range(min(n,len(others))+1):
            for ch in itertools.combinations(range(n),r):
                for im in itertools.permutations(others,r):
                    d=dict(d0); d.update((ext[i],b) for i,b in zip(ch,im)); j=0
                    for a in ext:
                        if a not in d: d[a]=fr[j]; j+=1
                    h=rmor(g,d)
                    if h not in seen: seen.add(h); yield h
# ---------- exiles
class Run:
    """x, xf, xff1, ... for independent copies f1,f2,.. of f over A"""
    def __init__(s,f,x,A): s.F=D(f); s.nm=f[2]; s.A=frozenset(A); s.c=1000; s.x=x; s.k=f[0][0]
    def copy(s,y):
        # f_i applied to y: atoms of y outside A are generic for f_i; atoms of f outside A become new
        q,fr=pat(s.k,y,s.A); t,e=s.F[3][q] if False else ev(s.F,q)
        d={}
        l=[]
        for u in e:
            if u<0: l.append(fr[-1-u])
            elif u in s.A: l.append(u)
            else:
                if u not in d: d[u]=s.c; s.c+=1
                l.append(d[u])
        return (t,tuple(sorted(l)) if sym(s.k,t) else tuple(l))
    def orb(s,y): return pat(s.k,y,s.A)[0]
def norb(X,A):
    """number of A-orbits of X"""
    S=frozenset(X[2]); fx=_fs(X); return sum(pat(X[0],q,S)[0] in fx for q in patterns(X[0],X[1],tuple(sorted(A))))
def is_exile(f,x,A):
    """exact: stops when an A-orbit repeats, not at k-1"""
    R=Run(f,x,A)
    if R.copy(x)!=x: return False
    y=ev(R.F,x); seen=set(); ox=R.orb(x)
    while True:
        if y==x: return False
        o=R.orb(y)
        if o==ox or o in seen: return True
        seen.add(o); y=R.copy(y)
def exiles(f):
    """all exiles up to renaming: A inside supp f, x up to supp(f)-orbits"""
    if f[0]!=f[1]: return
    pts=[q for q,v in f[3] if q!=v]
    if not pts: return
    base=f[0][2]; ex=[a for a in f[2] if a not in base]
    for r in range(len(ex)+1):
        for c in itertools.combinations(ex,r):
            A=base+c
            for x in pts:
                if is_exile(f,x,A): yield x,A
def has_exile(f):
    for e in exiles(f): return e
    return None
# ---------- saturation
import time
class Sat:
    def __init__(s,gens,maxorb,maxsupp,deadline,stop_at_exile=True,maxlev=10**9,keepsucc=False):
        s.gens=sorted({canon(g) for g in gens}); s.lev=[[]]; s.at={}; s.exile=None; s.status=None; s.succ={}; objs=set()
        for g in s.gens:
            for X in (g[0],g[1]):
                i=canon(ident(X))
                if i not in s.at: s.at[i]=0; s.lev[0].append(i)
        l=0; T=time.time()+deadline
        while True:
            cur=s.lev[l]
            if not cur: s.lev.pop(); s.status='finite'; return
            if l>=maxlev: s.status='maxlev'; return
            nxt=[]; l+=1
            for f in cur:
                sc=set()
                for g in s.gens:
                    if g[0][0]!=f[1][0] or len(g[0][2])!=len(f[1][2]): continue
                    for g2 in translates(g,f[1],[a for a in f[2] if a not in f[1][2]]):
                        if time.time()>T: s.status='time'; return
                        h=canon(comp(f,g2)); sc.add(h)
                        if h in s.at: continue
                        if len(h[2])>maxsupp: s.status='supp'; return
                        s.at[h]=l; nxt.append(h)
                        if s.exile is None:
                            e=has_exile(h)
                            if e:
                                s.exile=(h,l)+e
                                if stop_at_exile: s.status='exile'; s.lev.append(nxt); return
                        if len(s.at)>maxorb: s.status='orbits'; return
                if keepsucc: s.succ[f]=sc
            s.lev.append(nxt)
    # s.lev[0..] are complete levels unless status in (exile) where the last one is partial; for time/supp/orbits the partial level is not appended
