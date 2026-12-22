"""Random test of the new notion, on X = k constants + A + A^(2), one generator f with a few named atoms.
(1) traps and leaks never return (Lemma 7); (2) a point of no return yields a trap among f_1..f_{3l} for some l (Lemma 30).
Atoms are ints; f is given by rules, copies rename the named atoms to fresh ones."""
import random,sys
rng=random.Random(int(sys.argv[1])); K=3; N=2                      # constants 0..K-1; named atoms a0,a1
C=[('c',i) for i in range(K)]
def supp(x): return set() if x[0]=='c' else set(x[1:])
def rand_f():
    """x -> image template over the coordinates of x and the named atoms; keyed by the pattern of x"""
    f={}
    pats=[('c',i) for i in range(K)]+[('p',s) for s in ['*',0,1]]+[('q',s,t) for s in ['*',0,1] for t in ['*',0,1] if s=='*' or s!=t]
    for p in pats:
        src=[] if p[0]=='c' else [('x',i) for i,s in enumerate(p[1:]) if s=='*']
        ats=src+[('n',0),('n',1)]
        kind=rng.choice('cpq' if p[0]!='c' else 'ccp')
        if p[0]!='c' and all(s=='*' for s in p[1:]) and rng.random()<.75: f[p]=(p[0],)+tuple(src)   # generically the identity
        elif kind=='c': f[p]=rng.choice(C)
        elif kind=='p': f[p]=('p',rng.choice(ats))
        else: f[p]=('q',)+tuple(rng.sample(ats,2))
    return f
def ap(f,nm,x):
    if x[0]=='c': t=f[x]
    else: t=f[(x[0],)+tuple(nm.index(a) if a in nm else '*' for a in x[1:])]
    if t[0]=='c': return t
    return (t[0],)+tuple(x[1+i] if k=='x' else nm[i] for k,i in t[1:])
def run(f,nms,x):
    for nm in nms: x=ap(f,nm,x)
    return x
def points(at): return C+[('p',a) for a in at]+[('q',a,b) for a in at for b in at if a!=b]
def genfix(g,sg,A,x):
    """g : point -> point, supported by sg; fixes a generic point of Orbit_A(x)?"""
    fr=iter(range(10**6,10**6+9)); ren={}
    y=x if x[0]=='c' else (x[0],)+tuple(a if a in A else ren.setdefault(a,next(fr)) for a in x[1:])
    return g(y)==y
st=dict(tested=0,trap=0,leak=0,nr=0,neither=0,maxl=0); bad=0
for _ in range(int(sys.argv[2])):
    f=rand_f(); nm=[(0,1)]+[(100+2*j,101+2*j) for j in range(1,60)]
    g=lambda y:ap(f,nm[0],y)
    for x in points([0,1,2]):
        for A in [frozenset(),frozenset({0}),frozenset({1}),frozenset({2})]:
            if A&{0,1}: cop=[tuple(a if a in A else b for a,b in zip((0,1),n)) for n in nm]
            else: cop=nm
            if g(x)==x or not genfix(g,{0,1},A,x): continue
            st['tested']+=1; y=g(x)
            trap=genfix(g,{0,1},A,y); leak=not (supp(x)-A)<=(supp(y)-A)
            z=x; ret=False
            for n in cop[:48]:
                z=ap(f,n,z)
                if z==x: ret=True; break
            st['trap']+=trap; st['leak']+=leak; st['nr']+=not ret
            if (trap or leak) and ret: bad+=1; bad<4 and print('Lemma 7 fails',f,x,A)
            if not ret:
                st['neither']+=not(trap or leak)
                for l in range(1,17):
                    h=lambda y:run(f,cop[:3*l],y); at=set(a for n in cop[:3*l] for a in n)
                    xh=h(x); c2=(supp(xh)&set(a for n in cop[2*l:3*l] for a in n))-A   # A' = A + what the last block wrote
                    A2=frozenset(A|c2)
                    if xh!=x and genfix(h,at,A2,x) and genfix(h,at,A2,xh): st['maxl']=max(st['maxl'],l); break
                else: bad+=1; bad<4 and print('no trap up to l=16',f,x,A)
print(st,'failures:',bad)
