# Atoms = infinite vector space V over F_2 (omega-categorical, omega-stable, not trivial). X = (V minus 0) + {p1,p2}, Morley rank 1.
# One orbit of generators f_b (b != 0): rule = (image of generic x, of b, of p1, of p2).
# Compare: (I) is <f_b> orbit-infinite?  closure over F_2^5 exceeds a cap;  (T) is there a "no return" certificate on a short word?
import sys, itertools, random
P1,P2=-1,-2
GEN=['x','x+b','b','p1','p2']; SP=['b','p1','p2']
val=lambda c,x,b: {'x':x,'x+b':None if x is None or x<0 else x^b,'b':b,'p1':P1,'p2':P2}[c]
def ap(rule,b,x):
    if x==P1: return val(rule[2],x,b)
    if x==P2: return val(rule[3],x,b)
    if x==b: return val(rule[1],x,b)
    return val(rule[0],x,b)
def closure(rules,m,cap):
    n=2**m; pts=list(range(1,n))+[P1,P2]; idx={p:i for i,p in enumerate(pts)}
    gens=[bytes([idx[ap(r,b,p)] for p in pts]+list(range(len(pts),256))) for r in rules for b in range(1,n)]
    one=bytes(range(len(pts))); seen={one}; fr=[one]
    while fr:
        nx=[]
        for w in fr:
            for g in gens:
                h=w.translate(g)
                if h not in seen:
                    seen.add(h); nx.append(h)
                    if len(seen)>cap: return None
        fr=nx
    return len(seen)
def subspaces(k):
    out=[]
    for r in range(k):
        for c in itertools.combinations(range(1,2**k),r):
            sp={0}
            for v in c: sp|={s^v for s in sp}
            if len(sp)==2**r and sp not in out: out.append(sp)
    return out
SUBS={k:subspaces(k) for k in (1,2,3)}
def cert(rules,maxlen):
    # word h with parameters in span(e1..ek), k<=3; A a subspace of the span; x in X outside acl(A), generically fixed by h
    for L in range(1,maxlen+1):
        for k in range(1,min(L,3)+1):
            for bs in itertools.product(range(1,2**k),repeat=L):
                sp={0}
                for v in bs: sp|={s^v for s in sp}
                if len(sp)<2**k: continue
                for rs in itertools.product(rules,repeat=L):
                    def run(par,x):
                        for r,b in zip(rs,par): x=ap(r,b,x)
                        return x
                    g=1<<20
                    if run(bs,g)!=g: continue
                    for x in range(1,2**k):
                        if run(bs,x)==x: continue
                        for A in SUBS[k]:
                            if x in A: continue
                            # basis of span extending a basis of A; copies move the complement to fresh vectors
                            basis=[];span={0}
                            for v in sorted(A)+list(range(1,2**k)):
                                if v not in span: basis.append((v,v in A)); span|={s^v for s in span}
                            coord={0:()}
                            for i,(v,_) in enumerate(basis): coord.update({s^v:c+(i,) for s,c in list(coord.items())})
                            y=run(bs,x); fr=30; ok=True
                            for j in range(24):
                                if y==x: ok=False;break
                                im=[]
                                for v,inA in basis:
                                    if inA: im.append(v)
                                    else: im.append(1<<fr); fr+=1
                                def tr(v):
                                    s=0
                                    for i in coord[v]: s^=im[i]
                                    return s
                                y=run([tr(b) for b in bs],y)
                            if ok: return (bs,rs,x,sorted(A))
    return None
if __name__=='__main__':
    allr=list(itertools.product(GEN,SP,SP,SP)); tab={}; bad=[]; sizes=[]
    if sys.argv[1]=='one': systems=[(r,) for r in allr]; ml=4
    else:
        random.seed(int(sys.argv[1])); systems=[tuple(random.sample(allr,2)) for _ in range(int(sys.argv[2]))]; ml=4
    for S in systems:
        c=closure(S,5,150000); t=cert(S,ml)
        key=('infinite' if c is None else 'finite','certificate' if t else 'none'); tab[key]=tab.get(key,0)+1
        if c: sizes.append(c)
        if (c is None)!=(t is not None): bad.append((S,c,t))
    print(tab,'largest finite',max(sizes or [0])); print('mismatch',len(bad),bad[:4])
    if sys.argv[1]=='one': print('0_1,0_2 example:',closure([('x+b','p1','b','b'),('x+b','p2','b','b')],5,150000), 'expected',2*31+3)
