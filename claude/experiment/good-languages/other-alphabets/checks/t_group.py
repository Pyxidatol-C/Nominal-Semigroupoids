# J from the screenshot: (sign, S) with pi acting by the parity of (pi(a1),...,pi(ak)); product by sorting the concatenation. EvenCross_k = W_k(J)?
import itertools, random, sys
import os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../checks')); sys.dont_write_bytecode=True
from zoo import arcs, max_open, crossings
def inv(t): return sum(t[i]>t[j] for i in range(len(t)) for j in range(i+1,len(t)))
def act(x,p): s,S=x; a=sorted(S); return ((s+inv([p[i] for i in a]))%2, frozenset(p[i] for i in a))
def mul(x,y,sq):  # sq: 0 if aa=1, 1 if aa=-1
    (s,S),(t,T)=x,y
    return ((s+t+sum(a>b for a in S for b in T)+sq*len(S&T))%2, S^T)
random.seed(1); R=range(7)
el=lambda:(random.randrange(2),frozenset(a for a in R if random.random()<.5))
for sq in (0,1):
    for _ in range(40000):
        x,y,z=el(),el(),el(); p=list(R); random.shuffle(p)
        assert mul(mul(x,y,sq),z,sq)==mul(x,mul(y,z,sq),sq)
        assert act(mul(x,y,sq),p)==mul(act(x,p),act(y,p),sq)
print('both products (aa=1, aa=-1) are associative and equivariant for the action in the screenshot (40000 random triples each)')
def words(n):
    lv=[()]
    for _ in range(n+1):
        yield from lv
        lv=[w+(a,) for w in lv for a in range(max(w,default=-1)+2)]
W=list(words(8)); cnt=0
for sq in (0,1):
    for k in (1,2,3):
        yes=0
        for w in W:
            x=(0,frozenset()); ok=True
            for a in w:
                x=mul(x,(0,frozenset([a])),sq); ok=ok and len(x[1])<=k
            inW= ok and x==(0,frozenset())
            lit= arcs(w) is not None and max_open(w)<=k and (crossings(w)+sq*len(arcs(w)))%2==0
            assert inW==lit; yes+=inW
        print('aa =','-1' if sq else '+1',': W_%d(J) = arcs language on all %d words of length <= 8 (%d in it)'%(k,len(W),yes))
