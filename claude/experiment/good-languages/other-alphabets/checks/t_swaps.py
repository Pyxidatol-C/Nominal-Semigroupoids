from t_new import *
def member(M,w,acc): s=M.run(w); return s is not None and acc(s)
def check(name,M,acc,p,block,q,c,N=6):
    ok=True
    for n in range(1,N+1):
        bs=[1000+i for i in range(n)]
        base=member(M,p+[l for b in bs for l in block(b)]+q,acc)
        for i in range(n):
            w=[l for j,b in enumerate(bs) for l in block(c if j==i else b)]
            ok&= member(M,p+w+q,acc)!=base
    print(f'{name:28s}','every single swap changes membership, n <= %d (original is %s)'%(N,'in' if base else 'out') if ok else 'FAILS')
home=lambda s: all(t<len(s[0]) and s[0][t]==p for p,q in s[1] for t in q)
T=lambda a,b:(0,(a,b)); a,a1,c,c1,d,e,g,h,ff=range(9)
blk=lambda b:[T(a,b),T(b,a)]
check('taxis first k=2',taxi(2,False),home,[T(a1,a),T(c1,c)],blk,[T(a,a1),T(c,c1)],c)
M=taxi(2,True); w=lambda i:[T(a1,a),T(c1,c)]+[l for j in range(5) for l in blk(c if j==i else 1000+j)]+[T(a,a1),T(c,c1)]
print('taxis last k=2: the same words all stay in:',all(member(M,w(i),home) for i in range(-1,5)))
check('Euclid k=2',grid(lambda v:sum(x*x for x in v)<=4),lambda s:not s,[(0,(c,)),(0,(d,))],lambda b:[(0,(b,)),(1,(b,))],[(1,(d,)),(1,(c,))],c)
check('router k=4',net(4,router),lambda s:True,[T(c,d),T(c,e)],lambda b:[T(b,d),T(b,e),(2,()),(1,(b,d)),(1,(b,e))],[],c)
M=net(4,cable); w=lambda i:[T(c,d),T(c,e)]+[l for j in range(5) for x in [c if j==i else 1000+j] for l in [T(x,d),T(x,e),(2,()),(1,(x,d)),(1,(x,e))]]
print('cable k=4: the same words all stay in:',all(member(M,w(i),lambda s:True) for i in range(-1,5)))
# orientable, k=7: global gluing
import itertools
def orientable(ts):
    par={}; glue=[]; mx=0; op={}
    for i,t in enumerate(ts):
        for x,y in ((t[0],t[1]),(t[1],t[2]),(t[2],t[0])):
            k=fs([x,y]); s=(x,y)
            if k in op: j,s2=op.pop(k); glue.append((i,j,s==s2))   # same direction: orientations must differ
            else: op[k]=(i,s)
        mx=max(mx,len(op))
    col={}
    for i in range(len(ts)):
        if i in col: continue
        col[i]=0; todo=[i]
        while todo:
            u=todo.pop()
            for x,y,diff in glue:
                for p,q in ((x,y),(y,x)):
                    if p==u:
                        v=col[u]^diff
                        if q not in col: col[q]=v; todo.append(q)
                        elif col[q]!=v: return False,mx,len(op)
    return True,mx,len(op)
P=[(c,d,h),(d,g,h)]; U=lambda b:[(b,d,ff),(b,d,g),(b,g,ff),(d,g,ff)]
for n in range(1,6):
    W=lambda i:P+[t for j in range(n) for t in U(c if j==i else 1000+j)]+P
    r=[orientable(W(i)) for i in range(-1,n)]
    assert r[0]==(True,r[0][1],0) and r[0][1]<=7 and all(x[0] is False and x[1]<=7 and x[2]==0 for x in r[1:]),r
print('orientable k=7: closed and orientable; each swap is closed, not orientable; at most 7 free sides (n <= 5)')
