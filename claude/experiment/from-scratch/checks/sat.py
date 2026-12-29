"""saturation: orbits of <Sigma>, level by level"""
from lib import *
def translates(g,p,others):
    """all g^pi with source p, atoms outside the source going to `others` (atoms of supp f outside p) or fresh: orbits of pairs"""
    ext=[a for a in g.nm if a not in g.p]; fr=[a for a in range(200,200+len(ext))]
    for pp in itertools.permutations(p):
        d0=dict(zip(g.p,pp))
        for r in range(min(len(ext),len(others))+1):
            for ch in itertools.combinations(range(len(ext)),r):
                for im in itertools.permutations(others,r):
                    d=dict(d0); d.update({ext[i]:b for i,b in zip(ch,im)}); k=0
                    for i,a in enumerate(ext):
                        if a not in d: d[a]=fr[k]; k+=1
                    yield g.ren(d)
def saturate(gens,maxorb,maxsupp,on_new=None,deadline=None):
    """returns (status, orbits:list of (f,level)); status: 'finite', 'stopped' (on_new said so), 'budget'"""
    import time
    gens=[canon(reduce_(g)) for g in gens]; gens=list({g.key():g for g in gens}.values())
    seen={}; lev=[]; 
    def add(f,l):
        f=canon(f); k=f.key()
        if k in seen: return False
        seen[k]=(f,l); lev.append(f); return bool(on_new and on_new(f,l))
    for g in gens:
        for p in {g.p,g.q}: 
            add(ident(g.sh,p),0)
    cur=[]
    for g in gens:
        if g.key() not in seen: cur.append(g)
        if add(g,1): return 'stopped',seen
    l=1
    while cur:
        nxt=[]; l+=1
        for f in cur:
            for g in gens:
                if len(g.p)!=len(f.q): continue
                for g2 in translates(g,f.q,[a for a in f.nm if a not in f.q]):
                    if deadline and time.time()>deadline: return 'budget time',seen
                    h=canon(comp(f,g2))
                    if h.key() in seen: continue
                    if len(h.nm)>maxsupp: return 'budget supp',seen
                    if len(seen)>=maxorb: return 'budget orbits',seen
                    nxt.append(h)
                    if add(h,l): return 'stopped',seen
        cur=nxt
    return 'finite',seen
