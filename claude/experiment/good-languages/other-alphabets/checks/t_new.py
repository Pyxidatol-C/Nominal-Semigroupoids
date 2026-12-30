from inst import *
fs=frozenset
def surf(k,conn=False):                 # state: set of blocks (components), a block = set of open sides
    def f(s,a,b,c):
        if s=='done': return None
        T={fs([a,b]),fs([b,c]),fs([a,c])}
        if not conn:
            h=s^fs(T); return h if len(h)<=k else None
        hit=[B for B in s if B&T]; new=fs(T)
        for B in hit: new=new^B
        # sides open in two different blocks cannot coincide, so symmetric difference with the union is right
        rest=fs(B for B in s if B not in hit)
        if not new: return None if rest else 'done'
        out=rest|{new}; return out if sum(map(len,out))<=k else None
    return Machine(fs(),[(3,f)])
def curve(k):                            # one closed curve over (A choose 2): matching of the loose ends
    def f(s,a,b):
        if s=='done': return None
        P=[p for p in s if a in p or b in p]; rest=s-fs(P); ends=[a,b]
        for p in P: ends+=list(p)
        ends=[e for e in ends if ends.count(e)==1]
        if not ends: return None if rest else 'done'
        out=rest|{fs(ends)}; return out if 2*len(out)<=k else None
    return Machine(fs(),[(2,f)])
def net(k,test):                         # multigraph as frozenset of (edge, multiplicity)
    def add(s,a,b):
        d=dict(s); e=fs([a,b]); d[e]=d.get(e,0)+1; return fs(d.items()) if sum(d.values())<=k else None
    def rem(s,a,b):
        d=dict(s); e=fs([a,b])
        if e not in d: return None
        d[e]-=1; return fs((x,m) for x,m in d.items() if m)
    def ins(s): return s if test(s) else None
    return Machine(fs(),[(2,add),(2,rem),(0,ins)])
def connected(V,E):
    V=set(V)
    if not V: return True
    seen={next(iter(V))}; t=list(seen)
    while t:
        v=t.pop()
        for e in E:
            if v in e:
                for u in e:
                    if u in V and u not in seen: seen.add(u); t.append(u)
    return seen==V
def cable(s):
    L=[e for e,m in s for _ in range(m)]; V={v for e in L for v in e}
    return connected(V,L) and all(connected(V,L[:i]+L[i+1:]) for i in range(len(L)))
def router(s):
    L=[e for e,m in s]; V={v for e in L for v in e}
    return connected(V,L) and all(connected(V-{r},[e for e in L if r not in e]) for r in V)
def taxi(k,last):                        # (starts, places with stacks of taxi numbers)
    def f(s,a,b):
        st,pl=s; d=dict(pl)
        if a in d:
            q=d[a]; t=q[-1] if last else q[0]; q=q[:-1] if last else q[1:]
            if q: d[a]=q
            else: del d[a]
        else:
            if len(st)==k: return None
            t=len(st); st=st+(a,)
        d[b]=d.get(b,())+(t,); return (st,fs(d.items()))
    return Machine(((),fs()),[(2,f)])
def grid(ok):                            # Z^(A): letters +a, -a
    def step(sg):
        def f(s,a):
            d=dict(s); d[a]=d.get(a,0)+sg; h=fs((p,v) for p,v in d.items() if v)
            return h if ok([abs(v) for p,v in h]) else None
        return f
    return Machine(fs(),[(1,step(1)),(1,step(-1))])
def lamp(k,toggle):
    walk=lambda s,a:(a,s[1])
    def put(op):
        def f(s):
            z,on=s
            if z is None: return None
            on=on^{z} if op=='t' else on|{z} if op=='on' else on-{z}
            return (z,on) if len(on)<=k else None
        return f
    return Machine((None,fs()),[(1,walk)]+[(0,put(o)) for o in (['t'] if toggle else ['on','off'])])
def walks(k,apart):
    def f(s,a,b):
        d=dict(s)
        if a in d:
            d[a]-=1
            if not d[a]: del d[a]
        d[b]=d.get(b,0)+1
        if sum(d.values())>k or (apart and d[b]>1): return None
        return fs(d.items())
    return Machine(fs(),[(2,f)])
J={'closed surface k=3':lambda:surf(3),'closed surface k=4':lambda:surf(4),'connected closed surface k=4':lambda:surf(4,True),
 'one closed curve k=2':lambda:curve(2),'cable k=2':lambda:net(2,cable),'cable k=3':lambda:net(3,cable),'router k=4':lambda:net(4,router),'cable k=4':lambda:net(4,cable),
 'taxis, last k=1':lambda:taxi(1,True),'taxis, last k=2':lambda:taxi(2,True),'taxis, first k=2':lambda:taxi(2,False),
 'Manhattan k=2':lambda:grid(lambda v:sum(v)<=2),'Manhattan k=3':lambda:grid(lambda v:sum(v)<=3),'Euclid k=2':lambda:grid(lambda v:sum(x*x for x in v)<=4),
 'lamps toggle k=1':lambda:lamp(1,True),'lamps toggle k=2':lambda:lamp(2,True),'lamps on/off k=1':lambda:lamp(1,False),
 'walks k=2':lambda:walks(2,False),'walks apart k=2':lambda:walks(2,True)}
if __name__=='__main__':
    for n in sys.argv[1:]: J[n]().solve(n,120000)
