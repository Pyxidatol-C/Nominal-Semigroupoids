"""Exact finitely supported functions between objects X_p = {p} x (sum of sorts); sorts = (arity, sym) ;
p = sorted tuple of atoms (a finite SET of atoms); excl: the coordinates of points avoid p.
Point: (sort, tuple of distinct atoms); sym sorts: tuple sorted (unordered set).
Function: F(p,q,nm,tab), nm sorted tuple of atoms >= p,q ; tab: pattern -> (sort, entries), entry >=0 atom, <0 = coordinate -1-i of the ordered point."""
import itertools, random
S='*'
class Shape:
    def __init__(s,sorts,excl): s.sorts=sorts; s.excl=excl; s.maxar=max(a for a,_ in sorts)
    def norm(s,x):
        t,a=x; return (t,tuple(sorted(a))) if s.sorts[t][1] else x
    def patterns(s,p,nm):
        use=[a for a in nm if not(s.excl and a in p)]
        for t,(n,sym) in enumerate(s.sorts):
            for j in range(n+1):
                for named in (itertools.combinations(use,j) if sym else itertools.permutations(use,j)):
                    if sym: yield (t,tuple(named)+(S,)*(n-j))
                    else:
                        for pos in itertools.combinations(range(n),j):
                            l=[S]*n
                            for i,a in zip(pos,named): l[i]=a
                            yield (t,tuple(l))
    def order(s,x,nm): # ordered coordinates + pattern
        t,a=x
        if s.sorts[t][1]: a=tuple(sorted(u for u in a if u in nm))+tuple(sorted(u for u in a if u not in nm))
        return a,(t,tuple(u if u in nm else S for u in a))
    def orbits(s,p,A): return sum(1 for _ in s.patterns(p,tuple(sorted(A))))
    def points(s,p,atoms):
        at=[a for a in atoms if not(s.excl and a in p)]
        for t,(n,sym) in enumerate(s.sorts):
            for c in (itertools.combinations(at,n) if sym else itertools.permutations(at,n)): yield (t,tuple(sorted(c)) if sym else c)
class F:
    __slots__=('p','q','nm','tab','sh','_h')
    def __init__(f,sh,p,q,nm,tab): f.sh,f.p,f.q,f.nm,f.tab=sh,p,q,nm,tab; f._h=None
    def __call__(f,x):
        a,pat=f.sh.order(x,f.nm); t,e=f.tab[pat]
        return f.sh.norm((t,tuple(u if u>=0 else a[-1-u] for u in e)))
    def ren(f,d): # permutation given on nm by dict d (injective)
        r=lambda u: d.get(u,u) if u!=S and u>=0 else u
        p=tuple(sorted(map(r,f.p))); q=tuple(sorted(map(r,f.q))); nm=tuple(sorted(map(r,f.nm))); tab={}
        for (t,a),(t2,e) in f.tab.items():
            b=tuple(map(r,a)); 
            if f.sh.sorts[t][1]: b=tuple(sorted(u for u in b if u!=S))+tuple(u for u in b if u==S)
            tab[t,b]=(t2,f.ne(t2,tuple(map(r,e))))
        return F(f.sh,p,q,nm,tab)
    def ne(f,t,e): return tuple(sorted(e)) if f.sh.sorts[t][1] else e
    def key(f):
        if f._h is None: f._h=(f.p,f.q,f.nm,tuple(sorted(f.tab.items(),key=repr)))
        return f._h
FRESH=10**6
def rep(sh,pat):
    t,a=pat; k=0; b=[]
    for u in a:
        if u==S: b.append(FRESH+k); k+=1
        else: b.append(u)
    return (t,tuple(b))
def build(sh,p,q,nm,fun):
    """function given by a callable that is supported by nm"""
    tab={}
    for pat in sh.patterns(p,nm):
        x=rep(sh,pat); y=fun(x); idx={u:-1-i for i,u in enumerate(x[1]) if u>=FRESH}
        e=tuple(idx.get(u,u) for u in y[1]); tab[pat]=(y[0],tuple(sorted(e)) if sh.sorts[y[0]][1] else e)
    return F(sh,p,q,nm,tab)
def reduce_(f):
    """least support (contains p,q)"""
    nm=list(f.nm)
    for a in list(nm):
        if a in f.p or a in f.q: continue
        # a not needed iff f is invariant under (a b), b fresh, iff the function built over nm-a (points avoiding a) agrees with f
        rest=tuple(u for u in nm if u!=a); ok=True; g=None
        try: g=build(f.sh,f.p,f.q,rest,f)
        except KeyError: ok=False
        if any(u==a for _,e in g.tab.values() for u in e): continue
        if all(g(rep(f.sh,pat))==f(rep(f.sh,pat)) for pat in f.tab): nm=list(rest); f=g
    return f
def comp(f,g):
    assert f.q==g.p
    return reduce_(build(f.sh,f.p,g.q,tuple(sorted(set(f.nm)|set(g.nm))),lambda x:g(f(x))))
def ident(sh,p): return build(sh,p,p,p,lambda x:x)
def canon(f):
    """canonical representative of the orbit of f, names 0..n-1"""
    col={a:(a in f.p,a in f.q) for a in f.nm}
    for _ in range(2):
        new={}
        for a in f.nm:
            m=lambda u: u if (u==S or u<0) else ('A' if u==a else ('o',col[u]))
            new[a]=(col[a],tuple(sorted(repr(((t,tuple(map(m,b))) if not f.sh.sorts[t][1] else (t,sorted(map(repr,map(m,b)))),(t2,tuple(map(m,e)) if not f.sh.sorts[t2][1] else sorted(map(repr,map(m,e)))))) for (t,b),(t2,e) in f.tab.items() if a in b or a in e)))
        srt=sorted(set(map(repr,new.values()))); col={a:srt.index(repr(new[a])) for a in f.nm}
    cl={}
    for a in f.nm: cl.setdefault(col[a],[]).append(a)
    best=None
    for perm in itertools.product(*(itertools.permutations(cl[c]) for c in sorted(cl))):
        d={a:i for i,a in enumerate(u for block in perm for u in block)}
        g=f.ren(d); k=repr(g.key())
        if best is None or k<best[0]: best=(k,g)
    return best[1]
ctr=[1000]
def fresh():
    ctr[0]+=1
    if ctr[0]>900000: ctr[0]=1000
    return ctr[0]
def copy(f,A): return f.ren({a:(a if a in A else fresh()) for a in f.nm})
def random_f(sh,p,q,extra,rng,generic=None,pconst=.3,pkeep=.35):
    """random function; generic: None or list {top sort: (sort,perm of coordinates)} for 3.1(d)"""
    nm=tuple(sorted(set(p)|set(q)|set(extra))); tab={}
    okq=[a for a in nm if not(sh.excl and a in q)]
    for pat in sh.patterns(p,nm):
        t,a=pat; free=[-1-i for i,u in enumerate(a) if u==S]; own=[u for u in a if u!=S and u in okq]
        if generic is not None and t in generic and len(free)==len(a):
            t2,pi=generic[t]; tab[pat]=(t2,tuple(-1-i for i in pi)); continue
        while True:
            if rng.random()<pkeep and all(u in okq for u in a if u!=S): e=(t,tuple(-1-i if u==S else u for i,u in enumerate(a))); 
            else:
                t2=rng.randrange(len(sh.sorts)); n=sh.sorts[t2][0]
                pool=(free+own)*3+okq
                if len(set(pool))<n: continue
                l=[]
                while len(l)<n:
                    u=rng.choice(pool)
                    if u not in l: l.append(u)
                e=(t2,tuple(l))
            if sh.sorts[t][1] and len(free)>1: # must be symmetric in the free coordinates
                fr=[u for u in e[1] if u<0]
                if fr and not(sh.sorts[e[0]][1] and len(fr)==len(free)): continue
            break
        tab[pat]=(e[0],tuple(sorted(e[1])) if sh.sorts[e[0]][1] else e[1])
    f=F(sh,p,q,nm,tab); return reduce_(f)
def run(f,x,A,n):
    """x f, x f f_1, ..., x f f_1..f_n"""
    ys=[f(x)]
    for _ in range(n): ys.append(copy(f,A)(ys[-1]))
    return ys
def is_exile(f,x,A,steps=None):
    A=frozenset(A); assert f.p==f.q and set(f.p)<=A
    if copy(f,A)(x)!=x: return False
    y=f(x); k=steps if steps is not None else f.sh.orbits(f.p,A)
    for _ in range(k):
        if y==x: return False
        y=copy(f,A)(y)
    return y!=x
def exiles(f):
    if f.p!=f.q: return
    extra=[a for a in f.nm if a not in f.p]
    pts=[rep(f.sh,pat) for pat in f.sh.patterns(f.p,f.nm)]
    pts=[f.sh.norm(x) for x in pts if f(x)!=x]
    if not pts: return
    for r in range(len(extra)+1):
        for c in itertools.combinations(extra,r):
            A=frozenset(f.p+c)
            for x in pts:
                if is_exile(f,x,A): yield x,A
