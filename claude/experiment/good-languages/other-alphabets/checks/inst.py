from alpha import *
STAR='*'
def perm_mult(g,x,y):           # g: frozenset of (place, content) with place != content ; swap contents of places x,y
    d=dict(g); cx,cy=d.get(x,x),d.get(y,y); d[x],d[y]=cy,cx
    return frozenset((p,c) for p,c in d.items() if p!=c)
def displaced(g): return len({p.i for p,c in g if isinstance(p,At)}|{c.i for p,c in g if isinstance(c,At)})
def hats(k):
    def f(g,a):
        h=perm_mult(g,STAR,a); return h if displaced(h)<=k else None
    return Machine(frozenset(),[(1,f)])
def swaps(k):
    def f(g,a,b):
        h=perm_mult(g,a,b); return h if displaced(h)<=k else None
    return Machine(frozenset(),[(2,f)])
def cnot(k):                     # g: frozenset of (wire i, frozenset of inputs it holds), only wires != {i}
    def f(g,a,b):
        d=dict(g); va,vb=d.get(a,frozenset([a])),d.get(b,frozenset([b])); d[b]=va^vb
        h=frozenset((p,v) for p,v in d.items() if v!=frozenset([p]))
        return h if len(atoms(h))<=k else None
    return Machine(frozenset(),[(2,f)])
def debts(k):
    def f(g,a,b):
        d=dict(g); d[a]=d.get(a,0)+1; d[b]=d.get(b,0)-1
        h=frozenset((p,v) for p,v in d.items() if v); return h if sum(v for p,v in h if v>0)<=k else None
    return Machine(frozenset(),[(2,f)])
def debts_set(k):                # twin: a debt note (a,b) as such: at most one note per pair, repaying = (b,a)
    def f(g,a,b):
        h=g-{(b,a)} if (b,a) in g else None if (a,b) in g else g|{(a,b)}
        return h if h is not None and len(h)<=k else None
    return Machine(frozenset(),[(2,f)])
def xml(k,nonest=False):
    def op(s,a): return None if len(s)==k or (nonest and a in s) else s+(a,)
    def cl(s,a): return s[:-1] if s and s[-1]==a else None
    return Machine((),[(1,op),(1,cl)])
def locks(k,re=True):
    def ac(m,a):
        d=dict(m)
        if a in d and not re: return None
        d[a]=d.get(a,0)+1; return frozenset(d.items()) if sum(d.values())<=k else None
    def rl(m,a):
        d=dict(m)
        if a not in d: return None
        d[a]-=1; return frozenset((p,v) for p,v in d.items() if v)
    return Machine(frozenset(),[(1,ac),(1,rl)])
def fifo(k):
    return Machine((),[(1,lambda s,a:s+(a,) if len(s)<k else None),(1,lambda s,a:s[1:] if s and s[0]==a else None)])
def titles(strict):
    def f(s,a,b):
        if s=='start': return (a,a)
        fst,h=s
        if h==b: return (fst,a)
        if h==a or not strict: return s
        return None
    return Machine('start',[(2,f)])
def cover(k):                    # the set of all minimal covers of size <= k, as a monoid element: here the state = Cov(w), via kernel
    def f(s,a,b):
        out=set()
        for T in s:
            if a in T or b in T: out.add(T)
            elif len(T)<k: out|={T|{a},T|{b}}
        out={T for T in out if not any(U<T for U in out)}
        return frozenset(out) if out else None
    return Machine(frozenset([frozenset()]),[(2,f)])
def euler(k):
    def f(s,a,b):
        h=s^frozenset([a,b]); return h if len(h)<=k else None
    return Machine(frozenset(),[(2,f)])
def lam(k,linear=False,noshadow=False):
    """state: tuple of open things: '(' or [name, used]; plus flag: an atom has been read at the current level"""
    def binder(s,a):
        c,at=s
        if at or len(c)==k: return None
        if noshadow and any(x!='(' and x[0]==a for x in c): return None
        return (c+((a,0),),0)
    def var(s,a):
        c,at=s
        for i in range(len(c)-1,-1,-1):
            if c[i]!='(' and c[i][0]==a:
                if linear:
                    if c[i][1]: return None
                    c=c[:i]+((a,1),)+c[i+1:]
                return (c,1)
        return None
    def lp(s): c,at=s; return (c+('(',),0) if len(c)<k else None
    def close(c):
        c=list(c)
        while c and c[-1]!='(':
            if linear and not c[-1][1]: return None
            c.pop()
        return c
    def rp(s):
        c,at=s
        if not at: return None
        c=close(c)
        return None if not c else (tuple(c[:-1]),1)
    M=Machine(((),0),[(1,binder),(1,var),(0,lp),(0,rp)]); M.close=close
    M.acc=lambda s: s is not None and s[1]==1 and close(s[0]) is not None and len(close(s[0]))==0
    return M
if __name__=='__main__':
    J={'hats2':lambda:hats(2),'hats3':lambda:hats(3),'swaps2':lambda:swaps(2),'swaps3':lambda:swaps(3),'swaps4':lambda:swaps(4),'cnot2':lambda:cnot(2),'cnot3':lambda:cnot(3),
     'debts1':lambda:debts(1),'debts2':lambda:debts(2),'notes1':lambda:debts_set(1),'notes2':lambda:debts_set(2),
     'xml2':lambda:xml(2),'xml3':lambda:xml(3),'xml2 no self-nesting':lambda:xml(2,True),
     'locks2 reentrant':lambda:locks(2),'locks3 reentrant':lambda:locks(3),'locks2 not reentrant':lambda:locks(2,False),
     'fifo2':lambda:fifo(2),'fifo3':lambda:fifo(3),'titles, title matches only':lambda:titles(True),'titles, all matches':lambda:titles(False),
     'cover1':lambda:cover(1),'cover2':lambda:cover(2),'euler2':lambda:euler(2),'euler4':lambda:euler(4),
     'lambda2':lambda:lam(2),'lambda3':lambda:lam(3),'lambda3 linear':lambda:lam(3,True),'lambda3 no shadowing':lambda:lam(3,False,True)}
    for n in (sys.argv[1:] or J):
        J[n]().solve(n)
