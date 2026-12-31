"""the examples in the text: del, transposition, const, rho, [a:=b]"""
from core import *
def pt(*a): return a
def M(X,Y,nm,f): return mkmor(X,Y,nm,f)
def sat(gens,**k):
    a=dict(maxorb=400,maxsupp=6,deadline=30); a.update(k); return Sat(gens,**a)
def ex(f): return sorted((x,A) for x,A in exiles(f))
if __name__=='__main__':
    # sort 0 = atoms, sort 1 = bot / pairs
    setkinds([(0,((1,0),(0,0)),False)]); X=full(0,())
    dele=M(X,X,(0,),lambda x:(1,()) if x==(0,(0,)) else x); print('del exiles',ex(dele),'size X',size(X))
    const=M(X,X,(0,),lambda x:(0,(0,))); print('const exiles',ex(const),'orbits of <const>',sat([const]).status,len(sat([const]).at))
    setkinds([(0,((1,0),),False)]); X=full(0,()); tr=M(X,X,(0,1),lambda x:(0,({0:1,1:0}.get(x[1][0],x[1][0]),))); print('transposition exiles',ex(tr))
    setkinds([(0,((1,0),(2,0)),False)]); X=full(0,())
    rho=M(X,X,(0,1),lambda x:((1,(0,1)) if x==(0,(0,)) else x) if x[0]==0 else (0,(x[1][0],))); print('rho exiles',ex(rho),'size',size(X))
    s=sat([rho],stop_at_exile=True); print('<rho>:',s.status,len(s.at),'exile',s.exile and s.exile[1:])
    # [a:=b] on pairs and bot: (a,x) is the memory where a is free, x holds 1, all others hold 0
    setkinds([(0,((2,0),(0,0)),False)]); X=full(0,()); bot=(1,())
    def mv(a,b): return M(X,X,(a,b),lambda x: bot if x==bot or x[1][0]!=a else (0,(b,a)) if x[1][1]==b else (0,(b,x[1][1])))
    S=mv(0,1); print('[a:=b] exiles',ex(S)); f=comp(comp(mv(0,1),mv(1,2)),mv(2,0)); print('[a:=b][b:=c][c:=a] exiles',ex(f)); print('   table',f[3])
    print('image of [a:=b]',image(S),'size',size(image(S)))
    w=S
    for i in range(1,5): w=comp(w,mv(i,i+1)); print('[0:=1]..[%d:=%d]'%(i,i+1),'supp',w[2],'image',image(w)[2:],size(image(w)))
    q=sat([S],stop_at_exile=False,maxorb=3000,maxsupp=9,deadline=60,maxlev=4)
    print('<[a:=b]>: status',q.status,'orbits by length',list(map(len,q.lev)),'max image size by length',[max(size(image(m)) for m in l) for l in q.lev])
