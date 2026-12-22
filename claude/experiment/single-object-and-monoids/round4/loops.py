# Test of the key step of "End(X) bounded => all of <Sigma> bounded" (see README.md, section 1).
# Objects X_u (u a tuple of s distinct atoms); points (q, tuple of distinct atoms), q of arity ar[q], equivariant shape.
# A generator with parameters B = (u, u', extra) : X_u -> X_u' acts by a rule on the pattern of the point against B.
# For a random path: germs F_i of p_i on O = Orbit_A(y); s<t with (X_s,F_s) ~_A (X_t,F_t); the loop
# l = g g^{pi_1} ... g^{pi_{e-1}} must fix generic F_s(x), and move F_s(w_k) for each y_k that is healthy at s, special at t.
import random, sys, itertools
random.seed(int(sys.argv[1]) if len(sys.argv)>1 else 0)
fresh=itertools.count(10**6)
def trial():
    K=random.randint(2,4); ar=[random.randint(0,3) for _ in range(K)]; s=random.randint(1,2)
    if max(ar)==0: return None
    ngen=random.randint(1,3); extra=[random.randint(0,2) for _ in range(ngen)]
    over=[random.random()<.5 for _ in range(ngen)]    # may the new object share atoms with the old one?
    rule={}
    def step(G,p):                                    # G = (kind, B); p = (q, tuple)
        k,B=G; q,t=p; inv={b:i for i,b in enumerate(B)}
        eq=tuple(B.index(b) for b in B)               # equality type of B
        pat=tuple(inv.get(a,-1) for a in t) if len(set(B))==len(B) else tuple(B.index(a) if a in B else -1 for a in t)
        key=(k,eq,q,pat)
        if key not in rule:
            src=[('t',i) for i in range(len(t)) if pat[i]==-1]+[('b',j) for j in sorted(set(eq))]
            opts=[r for r in range(K) if ar[r]<=len(src)]
            r=q if (q in opts and random.random()<.6) else random.choice(opts)
            if r==q and random.random()<.75:          # often: keep the point, as far as possible
                keep=[('t',i) if pat[i]==-1 else ('b',pat[i]) for i in range(len(t))]; rule[key]=(q,keep)
            else: rule[key]=(r,random.sample(src,ar[r]))
        r,e=rule[key]; return (r,tuple(t[i] if c=='t' else B[i] for c,i in e))
    pool=list(range(random.randint(6,14)))
    u=tuple(random.sample(pool,s)); us=[u]; gens=[]
    for _ in range(random.randint(10,40)):
        k=random.randrange(ngen); old=us[-1]
        new=tuple(random.sample(pool if over[k] else [a for a in pool if a not in old],s))
        ex=random.sample([a for a in pool if a not in old+new],extra[k]); gens.append((k,old+new+tuple(ex))); us.append(new)
    # O = Orbit_A(y): shape q0, some positions constant (in A), the others free
    q0=random.choice([q for q in range(K) if ar[q]>0]); n=ar[q0]
    const=[random.random()<.3 for _ in range(n)]
    if all(const): const[0]=False
    ker=random.sample(pool,n); A=set(us[0])|{ker[i] for i in range(n) if const[i]}
    free=[i for i in range(n) if not const[i]]
    def pt(v): v=iter(v); return (q0,tuple(ker[i] if const[i] else next(v) for i in range(n)))
    rest=[a for a in pool if a not in A]; random.shuffle(rest); ys=[]
    while rest:                                       # pairwise disjoint petals
        v=[rest.pop() if rest and (j==0 or random.random()<.5) else next(fresh) for j in range(len(free))]; random.shuffle(v); ys.append(tuple(v))
    gx=tuple(next(fresh) for _ in free); traj=[pt(gx)]; ty=[[pt(v)] for v in ys]
    for G in gens:
        traj.append(step(G,traj[-1]))
        for T in ty: T.append(step(G,T[-1]))
    def F(i,v):                                       # germ of p_i at O, evaluated at pt(v)
        m=dict(zip(gx,v)); r,t=traj[i]; return (r,tuple(m.get(a,a) for a in t))
    def data(i):                                      # atoms outside A of (X_i, F_i), and the type over A
        names={}; r,t=traj[i]; out=[]
        for a in us[i]+t:
            if a in A: out.append(('A',a))
            elif a in gx: out.append(('x',gx.index(a)))
            else: out.append(('n',names.setdefault(a,len(names))))
        return list(names),(r,tuple(out))
    D=[data(i) for i in range(len(us))]; done=moved=0
    pairs=[(a,b) for a in range(len(us)) for b in range(a+1,len(us)) if D[a][1]==D[b][1]]; random.shuffle(pairs)
    for a,b in pairs[:10]:
        Ba,Bb=D[a][0],D[b][0]; W=set(Ba)|set(Bb)
        pi=dict(zip(Ba,Bb))                           # extend the injection Ba -> Bb to a permutation of W
        dom=[w for w in W if w not in pi]; ran=[w for w in W if w not in pi.values()]; pi.update(zip(dom,ran))
        pw=lambda w,l: w if l==0 else pw(pi[w],l-1)
        e=1
        while any(pw(w,e)!=w for w in W): e+=1
        g=gens[a:b]; loop=[]; maps=[]
        for l in range(e):
            m={x:x for x in A}; m.update({w:pw(w,l) for w in W})
            f=(lambda m,l:(lambda x: m.setdefault(x, x if l==0 else next(fresh))))(m,l); maps.append(f)
            loop+=[(k,tuple(f(x) for x in B)) for k,B in g]
        def run(p):
            for G in loop: p=step(G,p)
            return p
        assert loop[-1][1][s:2*s]==us[a]              # it is an endomorphism of X_s
        z=tuple(next(fresh) for _ in free); assert run(F(a,z))==F(a,z), 'generic point moved'
        done+=1
        for v,T in zip(ys,ty):
            if set(v)&W: continue
            if T[a]==F(a,v) and T[b]!=F(b,v):
                w=tuple(maps[-1](x) for x in v); assert run(F(a,w))!=F(a,w),'special point not moved'; moved+=1
    return done,moved,max([0]+[1])
L=M=tr=0
for _ in range(6000):
    r=trial()
    if r: tr+=1; L+=r[0]; M+=r[1]
print('paths',tr,'loops',L,'special points moved',M,'no failure')
