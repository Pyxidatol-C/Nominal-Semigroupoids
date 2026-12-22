# Random test of the dichotomy with the short proof's own h = E_0 E_1 E_2, each E_i a product of L fresh copies of f.
# X: orbits k with arity n_k, points (k, tuple of distinct atoms).  A = {} (atoms of A can be coded into k).
# f is supported by B = b_0..b_{m-1}: its value on (k,t) depends on k and on which entries of t are which b's.
import random, math, itertools, sys
random.seed(int(sys.argv[1]) if len(sys.argv)>1 else 0)
def run():
    K=random.randint(2,4); ar=[random.randint(0,3) for _ in range(K)]; m=random.randint(1,3); rule={}
    unordered={k for k in range(K) if ar[k]==2 and random.random()<.3}
    norm=lambda p:(p[0],tuple(sorted(p[1]))) if p[0] in unordered else p
    k0=random.randrange(K)
    if ar[k0]==0: return None
    def f(B,p):
        k,t=norm(p); inv={b:i for i,b in enumerate(B)}
        pat=tuple(inv.get(a,-1) for a in t)
        if k in unordered:                       # order the pair so that the pattern is sorted
            t=tuple(sorted(t,key=lambda a:inv.get(a,-1))); pat=tuple(inv.get(a,-1) for a in t)
        if (k,pat) not in rule:
            if k==k0 and set(pat)=={-1}: rule[k,pat]=(k,[('t',i) for i in range(ar[k])])
            else:
                src=[('t',i) for i in range(ar[k]) if pat[i]==-1]+[('b',j) for j in range(m)]
                if k in unordered and pat==(-1,-1): # must be symmetric in the two entries
                    opts=[q for q in range(K) if ar[q]<=m or (q in unordered)]
                    if not opts: raise ValueError
                    q=random.choice(opts)
                    rule[k,pat]=(q,[('t',0),('t',1)] if q in unordered and random.random()<.5 or ar[q]>m else [('b',j) for j in random.sample(range(m),ar[q])])
                else:
                    opts=[q for q in range(K) if ar[q]<=len(src)]
                    if not opts: raise ValueError
                    q=random.choice(opts); rule[k,pat]=(q,random.sample(src,ar[q]))
        q,s=rule[k,pat]
        return norm((q,tuple(t[i] if c=='t' else B[i] for c,i in s)))
    # L as in the simplified proof: more than K, with the L-th power of (beta, q) idempotent
    for k in range(K):                      # make sure the generic rules exist
        f(tuple(range(-m,0)),(k,tuple(range(10,10+ar[k]))))
    one=(tuple(rule[k,(-1,)*ar[k]][0] for k in range(K)),
         tuple(tuple(i if c=='t' else None for c,i in rule[k,(-1,)*ar[k]][1]) for k in range(K)))
    def mul(u,v):                           # first u, then v
        return (tuple(v[0][u[0][k]] for k in range(K)),
                tuple(tuple(None if r is None else u[1][k][r] for r in v[1][u[0][k]]) for k in range(K)))
    P=one; L=1
    while not (L>K and mul(P,P)==P):
        P=mul(P,one); L+=1
        assert L<100000
    c=itertools.count(1000); blocks=[tuple(next(c) for _ in range(m)) for _ in range(3*L)]
    n=ar[k0]; pat=[random.choice([None]+list(range(m))) for _ in range(n)]
    used=set(); t=[]
    for p in pat:
        if p is None or blocks[0][p] in used: t.append(next(c))
        else: used.add(blocks[0][p]); t.append(blocks[0][p])
    x=norm((k0,tuple(t)))
    def h(p):
        for B in blocks: p=f(B,p)
        return p
    y=h(x)
    if y==x: return 'returned'
    # A' = atoms of y coming from E_2; rename the other atoms of y to fresh ones and test h z = z
    E2={a for B in blocks[2*L:] for a in B}
    z=norm((y[0],tuple(a if a in E2 else next(c) for a in y[1])))
    w=norm((k0,tuple(next(c) for _ in range(n))))
    assert h(w)==w and h(z)==z and not (E2&set(x[1])), (y,z,h(z))
    return 'trap'
cnt={}
for _ in range(20000):
    try: r=run()
    except ValueError: r='skip'
    cnt[r]=cnt.get(r,0)+1
print(cnt)
