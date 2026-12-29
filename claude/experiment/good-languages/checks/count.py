"""Orbits of the transition monoid of an automaton, by saturation: words of length 0, 1, 2, ..., up to renaming.
A transition function is stored by its values on the states over (its least support + fresh atoms)."""
import itertools, time
import zoo                                        # sets the path to trapsolver
from trapsolver import Q as MkQ
def count(Qd, f, maxlen=16, tmax=50):
    QQ=MkQ(Qd); d=max((v if isinstance(v,int) else v[0]) for v in Qd.values())
    ar={k:(v if isinstance(v,int) else v[0]) for k,v in Qd.items()}
    def canonpt(pt): return QQ.canon_point(pt) if QQ.sym else pt
    # function f supported by S (|S|=s, atoms 0..s-1): table on points with atoms in S + fresh s..s+d-1 in first-use order
    def points(s):
        out=[]
        for K,n in ar.items():
            def rec(t,fr):
                if len(t)==n: out.append((K,t)); return
                for a in range(s):
                    if a not in t: rec(t+(a,),fr)
                rec(t+(s+fr,),fr+1)
            rec((),0)
        return out
    P={}
    def pts(s):
        if s not in P: P[s]=points(s)
        return P[s]
    def evalw(tab_s,tab,pt):
        # apply function given by table over support size s to arbitrary point (atoms <s are the support)
        K,t=pt; ren={};inv={};c=0;u=[]
        for a in t:
            if a<tab_s: u.append(a)
            else: ren[a]=tab_s+c; inv[tab_s+c]=a; c+=1; u.append(ren[a])
        v=tab[(K,tuple(u))]
        return canonpt((v[0],tuple(inv.get(a,a) for a in v[1])))
    def reduce(s,fun):
        """fun: point->point, supported by 0..s-1 ; return canonical (size, table) on least support"""
        full={p:canonpt(fun(p)) for p in pts(s)}
        # an atom a in S is needed iff swapping a with a fresh atom F changes fun
        def swapped_differs(a):
            F=s+d+5
            sw=lambda pt:canonpt((pt[0],tuple(F if x==a else a if x==F else x for x in pt[1])))
            test=points(s+1) # atoms 0..s ; atom s plays the fresh one
            G=s
            sw=lambda pt:(pt[0],tuple(G if x==a else a if x==G else x for x in pt[1]))
            for p in test:
                if canonpt(sw(canonpt(fun(p))))!=canonpt(fun(sw(p))): return True
            return False
        need=[a for a in range(s) if swapped_differs(a)]
        n=len(need); best=None
        for o in itertools.permutations(need):
            to={a:i for i,a in enumerate(o)}
            back={i:a for a,i in to.items()}
            tab=[]
            ok=True
            for p in pts(n):
                q=(p[0],tuple(back[x] if x<n else x+1000 for x in p[1]))
                v=canonpt(fun(q))
                v=canonpt((v[0],tuple(to[x] if x in to else x-1000 if x>=1000 else 777 for x in v[1])))
                tab.append(v)
            tab=tuple(tab)
            if best is None or tab<best: best=tab
        return n,best
    ident=reduce(0,lambda p:p)
    seen={ident}; level=[ident]; lv=[1]; t0=time.time()
    for L in range(1,maxlen+1):
        new=[]
        for (s,tb) in level:
            tab=dict(zip(pts(s),tb))
            for a in range(s+1):     # next letter: in support or fresh (=s)
                r=reduce(s+1, lambda p: f((a,),evalw(s,tab,p)))
                if r not in seen: seen.add(r); new.append(r)
            if time.time()-t0>tmax: return f'NOT FINISHED: more than {len(seen)} orbits'
        if not new: return f'{len(seen)} orbits, supports of size <= {max(x[0] for x in seen)}, longest needed word {len(lv)-1}, per length {lv}'
        lv.append(len(new)); level=new
    return f'NOT FINISHED: more than {len(seen)} orbits'
