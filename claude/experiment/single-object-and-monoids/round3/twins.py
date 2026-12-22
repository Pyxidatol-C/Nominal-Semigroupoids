# D2 and its twin, checked on a pool: which blocks (words of length 2) fix all pairs, and the trap conditions.
import itertools
n=7; at=range(n)
pts=[(x,) for x in at]+list(itertools.permutations(at,2))
flip=lambda p:(p[1],p[0])
def good(a): return lambda p: flip(p) if len(p)==2 else (p if p[0]==a else (p[0],a))
def bad(a):  return lambda p: (p if a in p else flip(p)) if len(p)==2 else (p if p[0]==a else (p[0],a))
def third(a,b): return lambda p: flip(p) if len(p)==2 else ((a,b) if p[0]==a else p)
def comp(*fs):
    def h(p):
        for f in fs: p=f(p)
        return p
    return h
def table(h): return {p:h(p) for p in pts}
for name,L in (('good',good),('bad',bad)):
    for (a,b) in ((0,0),(0,1)):
        t=table(comp(L(a),L(b)))
        moved={p:q for p,q in t.items() if len(p)==2 and p!=q}
        gen_moved=[p for p in moved if not set(p)&{a,b}]
        print(name,'d_%d d_%d'%(a,b),'pairs moved:',len(moved),'generic pairs moved:',len(gen_moved),dict(list(moved.items())[:3]),
              'atoms:',{p[0]:t[p] for p in t if len(p)==1 and p[0]<4})
h=comp(third(0,1),third(2,3)); t=table(h)
print('q_01 q_23: pairs moved',sum(1 for p in t if len(p)==2 and t[p]!=p),{p[0]:t[p] for p in t if len(p)==1})
h=comp(third(0,1),third(0,1)); t=table(h)
print('q_01^2: pairs moved',sum(1 for p in t if len(p)==2 and t[p]!=p),{p[0]:t[p] for p in t if len(p)==1})
# quotient letters of the good automaton generate only 4 kinds: id, h_a, const
Q=list(at)+['bot']
def quo(a,b):
    t=table(comp(good(a),good(b))); return tuple([p[0] if len(t[p])==1 else 'bot' for p in pts if len(p)==1]+['bot'])
G={quo(a,b) for a in at for b in at}; S={tuple(Q)}|G
while True:
    N={tuple(g[Q.index(y)] for y in s) for s in S for g in G}|S
    if N==S: break
    S=N
print('quotient monoid size',len(S),'= 1 +',n,'+ 1')
