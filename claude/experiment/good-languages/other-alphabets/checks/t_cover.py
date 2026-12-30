# the cover automaton against the literal definition: all edge words of length <= 5 up to renaming
from inst import *; import itertools
def rgs(n):
    lv=[((),0)]
    for _ in range(n+1):
        yield from (w for w,_ in lv)
        lv=[(w+((a,b),),max(m,b+1)) for w,m in lv for a in range(m+1) for b in range(a+1,max(m,a+1)+1)]
def tau_le(w,k):
    V={x for e in w for x in e}; return any(all(set(T)&set(e) for e in w) for j in range(k+1) for T in itertools.combinations(V,j))
for k,n in ((1,5),(2,5)):
    M=cover(k); c=0; y=0
    for w in rgs(n):
        a=M.run([(0,e) for e in w]) is not None; assert a==tau_le(w,k),w; c+=1; y+=a
    print(f'cover automaton k={k} = "vertex cover of size <= {k}" on all {c} edge words of length <= {n} ({y} in it)')
