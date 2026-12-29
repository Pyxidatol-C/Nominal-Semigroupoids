"""(ii) section 5 computed exactly on random Delta with 3.1(d) for which <Delta> is orbit-finite (saturated). args: seed seconds"""
from sat import *
import sys,time
from collections import Counter
rng=random.Random(int(sys.argv[1])); T=time.time()+float(sys.argv[2]); st=Counter(); bad=Counter(); steps=Counter(); ks=Counter(); msg=[]
SH=[([(1,0),(0,0)],1),([(1,0),(0,0),(0,0)],1),([(1,0),(1,0),(0,0),(0,0)],2),([(2,0),(1,0)],1),([(2,0),(1,0),(1,0)],1),([(2,0),(2,0),(1,0)],2),([(2,1),(1,0),(0,0)],1),([(2,1),(1,0),(1,0),(0,0)],1)]
def gen_perm(sh,k):
    s=sh.maxar; tg=list(range(k)); rng.shuffle(tg)
    return {i:(tg[i],tuple(range(s)) if sh.sorts[i][1] else tuple(rng.sample(range(s),s))) for i in range(k)}
while time.time()<T:
    so,k=rng.choice(SH); sh=Shape(so,rng.random()<.6); s=sh.maxar
    c=rng.choice([1,1,1,2] if s==1 else [0,1,1]); gens=[]
    for _ in range(rng.choice([1,1,2])):
        p,q=[tuple(sorted(rng.sample(range(c+1),c))) for _ in range(2)]
        gens.append(random_f(sh,p,q,rng.sample([5,6],rng.choice([0,0,0,1])),rng,gen_perm(sh,k),pkeep=rng.choice([.6,.85])))
    # make special top points outside q behave generically more often (else 4.3 fails and <Delta> is orbit-infinite)
    if rng.random()<.8:
        for g in gens:
            for (t,a),v in list(g.tab.items()):
                if sh.sorts[t][0]==s and t<k and not any(u!=S and (u in g.q or u in g.p) for u in a):
                    x=rep(sh,(t,a)); ge=g.tab[(t,(S,)*s)]; y=(ge[0],tuple(x[1][-1-u] for u in ge[1])); idx={u:-1-i for i,u in enumerate(z for z in x[1] if z>=FRESH)}
                    ar,_=sh.order(x,g.nm); idx={u:-1-i for i,u in enumerate(ar) if u>=FRESH}
                    e=tuple(idx.get(u,u) for u in y[1]); g.tab[(t,a)]=(y[0],tuple(sorted(e)) if sh.sorts[y[0]][1] else e)
        gens=[reduce_(F(sh,g.p,g.q,g.nm,g.tab)) for g in gens]
    if len(sys.argv)>3:
        sh=Shape([(1,0),(0,0),(0,0)],True); s=1;k=1; gens=[]
        for w in (1,2): gens.append(reduce_(F(sh,(0,),(1,),(0,1),{(0,(S,)):(0,(-1,)),(0,(1,)):(w,()),(1,()):(0,(0,)),(2,()):(0,(0,))})))
    st['categories']+=1
    r,seen=saturate(gens,250,6,None,time.time()+6); st[r]+=1
    if r!='finite': continue
    orb=[f for f,_ in seen.values()]
    for f in orb:
        if f.p==f.q:
            for z in exiles(f): bad['1.1: exile in finite']+=1; break
    homs={}   # (p,q) -> list of h : X_p -> X_q, all matchings of p,q (other atoms arbitrary)
    def hom(p,q):
        if (p,q) in homs: return homs[p,q]
        out=[]; keys=set()
        for h in orb:
            if len(set(h.p)&set(h.q))!=len(set(p)&set(q)): continue
            for a in itertools.permutations(p):
                d=dict(zip(h.p,a))
                if any((u in h.q) != (d[u] in q) for u in h.p): continue
                qr=[u for u in h.q if u not in h.p]
                for b in itertools.permutations([u for u in q if u not in p]):
                    e=dict(d); e.update(zip(qr,b)); e.update({u:500+i for i,u in enumerate(z for z in h.nm if z not in e)})
                    g=h.ren(e); 
                    if canon_key_over(g) not in keys: keys.add(canon_key_over(g)); out.append(g)
        homs[p,q]=out; return out
    def canon_key_over(g):  # orbit over p u q: minimise over permutations of the other atoms
        C=set(g.p)|set(g.q); o=[u for u in g.nm if u not in C]
        return min(repr(g.ren(dict(zip(o,z))).key()) for z in itertools.permutations([500+i for i in range(len(o))]))
    def gen_key(h): return tuple(h((i,tuple(range(700,700+s)))) for i in range(k))
    memo={}
    def settled(x,p,q):
        """x in X_p settled for X_q: all h=h' (almost) agree at x; all translates over p u q are tried"""
        C=set(p)|set(q); r_=sh.order(x,tuple(C))[1]; key=(r_,p,q)
        if key in memo: return memo[key]
        x=sh.norm(rep(sh,r_)); own=[u for u in x[1] if u not in C]; val={}; ok=True
        for h in hom(p,q):
            o=[u for u in h.nm if u not in C]
            for r in range(min(len(o),len(own))+1):
                for ch in itertools.combinations(o,r):
                    for im in itertools.permutations(own,r):
                        d=dict(zip(ch,im)); d.update({u:800+i for i,u in enumerate(z for z in o if z not in d)})
                        g=h.ren(d); y=g(x)
                        if any(800<=u<900 for u in y[1]) or val.setdefault(gen_key(g),y)!=y: ok=False
        memo[key]=ok; return ok
    # 3.1(c)
    obj=sorted({f.p for f in orb}|{f.q for f in orb})
    pairs=[(f.p,f.q) for f in orb]
    inh=set()
    for p,q in pairs: bad['3.1c']+=not hom(q,p)
    canonpairs={}
    for p,q in pairs:
        C=set(p)|set(q)
        for pat in sh.patterns(p,tuple(sorted(C))):
            x=sh.norm(rep(sh,pat)); ok=settled(x,p,q); top=len([u for u in x[1] if u not in p])==s
            if top and not any(u in q for u in x[1] if u not in p):
                st['(a) checks']+=1
                if not ok: bad['(a)=4.3']+=1; msg.append((so,sh.excl,[g.key() for g in gens],p,q,x))
            st['settled' if ok else 'unsettled']+=1; st['unsettled, in #X']+=top and not ok
            if not ok: bad['5.1']+=not len([u for u in x[1] if u not in C])<s
    # chains
    def rnd(f):
        g=rng.choice(gens); d=dict(zip(g.p,rng.sample(f.q,len(f.q)))); used=set(f.q); oth=[a for a in f.nm if a not in used]
        for a in g.nm:
            if a in d: continue
            po=[u for u in oth if u not in used]; v=rng.choice(po) if po and rng.random()<.7 else [u for u in range(30) if u not in used and u not in f.nm][0]
            d[a]=v; used.add(v)
        return g.ren(d)
    # k = number of orbits of <Delta/~>: canonical forms of f/Z
    BOT='bot'; quo=set(); nob=len(obj[0])
    def qkey(f,z):
        """orbit of f/X_z as a pointed function: table over nm(f) u z with settled replaced by BOT, up to renaming"""
        nm=tuple(sorted(set(f.nm)|set(z))); tab={}
        for pat in sh.patterns(f.p,nm):
            x=sh.norm(rep(sh,pat)); y=f(x); tab[x]=BOT if settled(x,f.p,z) or settled(y,f.q,z) else y
        # support of the table: C and atoms whose swap with a fresh atom changes it
        keep=[a for a in nm if a in f.p or a in f.q or a in z]
        def val(x):
            y=f(x); return BOT if settled(x,f.p,z) or settled(y,f.q,z) else y
        pts=[sh.norm(x) for x in sh.points(f.p,list(nm)+[900+i for i in range(s+1)])]
        for a in nm:
            if a in keep: continue
            sw=lambda x: x if x==BOT else sh.norm((x[0],tuple({a:900,900:a}.get(u,u) for u in x[1])))
            if any(sw(val(x))!=val(sw(x)) for x in pts): keep.append(a)
        best=None
        for perm in itertools.permutations(range(len(keep))):
            d=dict(zip(keep,perm)); g=lambda x: x if x==BOT else sh.norm((x[0],tuple(d.get(u,u) for u in x[1])))
            fr=[1100+i for i in range(s)]; inv={b:a for a,b in d.items()}
            pp,qq,zz=[tuple(sorted(d[u] for u in w)) for w in (f.p,f.q,z)]
            kk=(pp,qq,zz)
            if best is not None and repr(kk)>best[0]: continue
            row=[]
            for pat in sh.patterns(pp,tuple(range(len(keep)))):
                x=sh.norm(rep(sh,pat)); x0=sh.norm((x[0],tuple(inv.get(u,u) for u in x[1]))); row.append((x,g(val(x0))))
            b=(repr(kk),repr(sorted(row,key=repr)))
            if best is None or b<best: best=b
        return best,len(keep)
    small=len(orb)<=40 and max(len(f.nm) for f in orb)<=5
    if small:
        for f in orb:
            for h in orb:   # Z = target of a translate of h with source f.q, all relative positions of Z to supp f
                if len(h.p)!=len(f.q): continue
                for g in translates(h,f.q,[a for a in f.nm if a not in f.q]):
                    if len(set(f.nm)|set(g.q))>6: continue
                    quo.add(qkey(f,g.q)[0])
        kq=len(quo); ks[kq]+=1
    for _ in range(12):
        n=rng.choice([3,6,10]); f0=rng.choice(gens); ch=[f0]; tot=f0; ok=True
        while len(ch)<n:
            g=rnd(tot); ch.append(g); tot=comp(tot,g)
        z=ch[-1].q; p0=ch[0].p; nms=set(p0)|set(z)
        for g in ch: nms|=set(g.nm)
        if len(nms)>9: 
            st['chains skipped']+=1; continue
        pts=[sh.norm(rep(sh,pat)) for pat in sh.patterns(p0,tuple(sorted(nms)))]
        D=[]; cur={x:x for x in pts}; qs=[p0]+[g.q for g in ch]
        D.append({x for x in pts if settled(x,p0,z)}); inter=[dict(cur)]
        for g in ch:
            cur={x:g(y) for x,y in cur.items()}; inter.append(dict(cur)); D.append({x for x in pts if settled(cur[x],g.q,z)})
        bad['(b) D increasing']+=sum(not a<=b for a,b in zip(D,D[1:])); st['(b) checks']+=sum(map(len,D[:-1]))
        strict=[i for i in range(1,n+1) if D[i-1]!=D[i]]; steps[len(strict)]+=1; st['chains']+=1
        if small: bad['0.3 strict<k']+=not len(strict)<kq; st['0.3 with k']+=1
        # (c) and the pieces: value of a piece is supported by the claimed set
        def inv_on(dom,fun,sup):
            """fun restricted to dom is supported by sup: check transpositions of atoms outside sup (named or fresh)"""
            dt={x:fun[x] for x in dom}
            at=[a for a in nms if a not in sup]; allp=list(sh.points(p0,sorted(nms)+[950]))
            for a in at:
                w=lambda x: sh.norm((x[0],tuple({a:950,950:a}.get(u,u) for u in x[1])))
                for x in pts:
                    y=w(x); y1=ev(y) ; ind,vy=y1
                    if (x in dt)!=ind or (ind and w(dt[x])!=vy): return False
            return True
        def full(x):
            ys=[x]
            for g in ch: ys.append(g(ys[-1]))
            return ys
        def when(ys): 
            for i,y in enumerate(ys):
                if settled(y,qs[i],z): return i
            return None
        def ev(y): 
            ys=full(y); return when(ys)==target[0],ys[-1]
        fin=inter[-1]
        for tgt in [0]+strict+[None]:
            target=[tgt]
            dom=[x for x in pts if when(full(x))==tgt]
            if tgt==0: sup=set(p0)|set(z)
            elif tgt is None:
                # h_n: least support is that of a member of <Delta/~>; take supp of the composite and Z
                sup=set(tot.nm)|set(z); 
            else:
                a=ch[0]
                for g in ch[1:tgt-1]: a=comp(a,g)
                pre=set(a.nm) if tgt>1 else set(p0); sup=pre|set(ch[tgt-1].nm)|set(z)|set(p0)
            st['pieces']+=1; bad['piece support']+=not inv_on(dom,fin,sup)
print(dict(st)); print('strict steps of D_i:',dict(sorted(steps.items())),'orbits of <Delta/~>:',dict(sorted(ks.items()))); print('FAILURES',{a:b for a,b in bad.items() if b},'of checks',list(bad))
for m in msg[:1]: print(m)
