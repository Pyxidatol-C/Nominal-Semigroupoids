# claim A for GL_fin(F_2) and Sym_fin: |supp(x g^pi)| <= |supp(x g_1)| when g_1's atoms outside S are new for x; random matrices from gate words, and all loops
import random, time
random.seed(2); t0=time.time()
def gate(m,a,b): m=dict(m); v=m.get(a,frozenset([a]))^m.get(b,frozenset([b])); m[b]=v; return {p:q for p,q in m.items() if q!=frozenset([p])}
def tr(m,a,b): m=dict(m); m[a],m[b]=m.get(b,frozenset([b])),m.get(a,frozenset([a])); return {p:q for p,q in m.items() if q!=frozenset([p])}
def supp(m): return set(m)|{x for v in m.values() for x in v}
def run(x,u,f):
    out=[]
    for a,b in u: x=f(x,a,b); out.append(x)
    return out
n=0; loops=0; strict=0
while time.time()-t0<40:
    f=random.choice((gate,tr)); r=random.randint(2,5)
    x=run({},[random.sample(range(r),2) for _ in range(random.randint(1,8))],f)[-1]; F=supp(x)
    S={a for a in range(r) if random.random()<.5}
    pool=list(range(r))+[r,r+1]; u=[random.sample(pool,2) for _ in range(random.randint(1,7))]
    if random.random()<.5: u=u+u[::-1]                     # val(u)=1 : a loop
    new={a:(a if a in S else 100+a) for a in pool}
    A=run(x,u,f); B=run(x,[(new[a],new[b]) for a,b in u],f)
    for p,q in zip(A,B):
        assert len(supp(p))<=len(supp(q)),(x,u,S); strict+=len(supp(p))<len(supp(q)); n+=1
    if B[-1]==x: loops+=1; assert A[-1]==x
print(f'{n} prefixes: friends never displace more than strangers ({strict} times strictly less); {loops} loops x u_1 = x, all with x u = x')
