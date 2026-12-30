# the lambda automaton against a recursive parser: all words of length <= 6 up to renaming
from inst import *
def parse(w,lin,nosh):
    """returns max number of open binders and brackets if w is a closed term, else None"""
    best=0
    def term(i,ctx,d):
        nonlocal best
        best=max(best,d)
        if i<len(w) and w[i][0]=='L':
            a=w[i][1]
            if nosh and any(c[0]==a for c in ctx): return None
            c=[a,0]; r=term(i+1,ctx+[c],d+1)
            return None if r is None or (lin and c[1]!=1) else r
        j=i
        while j<len(w) and w[j][0] in 'v(':
            if w[j][0]=='v':
                c=next((c for c in reversed(ctx) if c[0]==w[j][1]),None)
                if c is None: return None
                c[1]+=1; j+=1
            else:
                r=term(j+1,ctx,d+1)
                if r is None or r>=len(w) or w[r][0]!=')': return None
                j=r+1
        return j if j>i else None
    r=term(0,[],0); return best if r==len(w) else None
def words(n):
    lv=[((),0)]
    for _ in range(n+1):
        yield from (w for w,_ in lv)
        lv=[(w+(l,),max(m,l[1]+1 if len(l)>1 else 0)) for w,m in lv for l in [(t,a) for t in 'Lv' for a in range(m+1)]+[('(',),(')',)]]
G={'L':0,'v':1,'(':2,')':3}; k=3
W=list(words(6)); print(len(W),'words')
for lin,nosh in ((False,False),(True,False),(False,True)):
    M=lam(k,lin,nosh); y=0
    for w in W:
        s=M.run([(G[l[0]],l[1:]) for l in w]); a=bool(M.acc(s)); d=parse(w,lin,nosh); b=d is not None and d<=k
        assert a==b,(w,a,d); y+=a
    print('linear' if lin else 'no shadowing' if nosh else 'plain',': automaton = parser,',y,'closed terms')
