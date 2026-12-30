# "some letter has a strict majority in w, and at most k people wait in the club at any time"
from inst import *
def maj(k):
    # state: (club, frozenset of (letter, lead) with lead > -2k among letters read, min(|w|,2k))
    def f(s,a):
        club,L,n=s; d=dict(L)
        if a not in d and n<2*k: d[a]=-n
        new={b:v+(1 if b==a else -1) for b,v in d.items()}
        new=frozenset((b,v) for b,v in new.items() if v>-2*k)
        if club is None: club=(a,1)
        else: j=club[1]+(1 if club[0]==a else -1); club=(club[0],j) if j else None
        return None if club and club[1]>k else (club,new,min(n+1,2*k))
    return Machine((None,frozenset(),0),[(1,f)])
def lit(w,k):
    c,j=None,0
    for a in w:
        if j==0: c,j=a,1
        elif a==c: j+=1
        else: j-=1
        if j>k: return False
    return any(2*w.count(a)>len(w) for a in set(w))
def words(n):
    lv=[()]
    for _ in range(n+1):
        yield from lv
        lv=[w+(a,) for w in lv for a in range(max(w,default=-1)+2)]
for k in (1,2):
    M=maj(k); y=0; c=0
    for w in words(8):
        s=M.run([(0,(a,)) for a in w]); acc=s is not None and any(v>0 for b,v in s[1])
        assert acc==lit(w,k),w; y+=acc; c+=1
    print('k =',k,'automaton = definition on',c,'words,',y,'in it',flush=True); M.solve('majority k=%d'%k,150000)
