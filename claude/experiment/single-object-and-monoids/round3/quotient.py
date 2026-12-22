# Check of the invariant quotient  S_Z(Y) = {y : exists z in Gen Z, y h = z for ALL h in hom(Y,Z)}.
# Finite model: object parameters range over range(P); points use one extra fresh atom F=P.
# Morphisms are exact restrictions of the nominal ones to this pool.
import itertools, sys
P=int(sys.argv[1]) if len(sys.argv)>1 else 4
AT=list(range(P+1))
def close(objs,gens):            # gens: dict src -> list of (dst, tuple map)
    hom={}
    for X in objs:
        idm=tuple(range(len(objs[X])))
        seen={(X,idm)}; st=[(X,idm)]
        while st:
            Y,m=st.pop()
            for (W,g) in gens.get(Y,[]):
                n=(W,tuple(g[i] for i in m))
                if n not in seen: seen.add(n); st.append(n)
        for (Y,m) in seen: hom.setdefault((X,Y),[]).append(m)
    return hom
def run(name,objs,supp,gen,gens):
    hom=close(objs,gens)
    # canonical on the pool: endomorphisms fix generic points
    canon=all(m[i]==i for X in objs for m in hom[X,X] for i in range(len(objs[X])) if i in gen[X])
    S={}
    for (Y,Z),H in hom.items():
        S[Y,Z]={i for i in range(len(objs[Y])) if len({h[i] for h in H})==1 and H[0][i] in gen[Z]}
    old={(Y,Z):{i for i in gen[Y] if not (set(objs[Y][i][1])&set(supp[Z]))} for (Y,Z) in hom}
    inv=oldinv=True; contains=all(old[k]<=S[k] for k in S); diag=all(S[Z,Z]==gen[Z] for Z in objs)
    for (Y,W),H in hom.items():
        for Z in objs:
            if (W,Z) not in hom: continue
            for f in H:
                if any(f[i] not in S[W,Z] for i in S[Y,Z]): inv=False
                if any(f[i] not in old[W,Z] for i in old[Y,Z]): oldinv=False
    print(f"{name}: objects {len(objs)}, morphisms {sum(map(len,hom.values()))}, max hom {max(map(len,hom.values()))}, canonical {canon}")
    print(f"   Gen_supp(Z) Y inside S: {contains};  S_Z(Z)=Gen Z: {diag};  S invariant: {inv};  old set Gen_supp(Z) Y invariant: {oldinv}")
def build(objs,maps):
    idx={X:{p:i for i,p in enumerate(objs[X])} for X in objs}
    gens={}
    for X,Y,fn in maps: gens.setdefault(X,[]).append((Y,tuple(idx[Y][fn(p)] for p in objs[X])))
    return gens
# points are pairs (label, tuple of atoms outside/inside) ; 2nd component = atoms used
# 1. L_abc
objs={t:[('l',(x,)) for x in AT if x!=t[1]]+[('pt',())] for t in itertools.permutations(range(P),3)}
maps=[]
for (a,b,c) in objs:
    for (a2,b2,c2) in objs:
        if a2!=b: continue
        def fn(p,b=b,b2=b2):
            if p[0]=='pt': return ('l',(b,))
            x=p[1][0]; return ('pt',()) if x==b2 else ('l',(x,))
        maps.append(((a,b,c),(a2,b2,c2),fn))
# generic: atoms outside supp L_abc={a,b,c}
gen={t:{i for i,p in enumerate(objs[t]) if p[0]=='l' and p[1][0] not in t} for t in objs}
run('L_abc',objs,{t:t for t in objs},gen,build(objs,maps))
# 2. choice: X_a = A\{a} + {p,q};  f^e_ab : b -> e in {p,q}, p,q -> a, rest fixed
objs={a:[('l',(x,)) for x in AT if x!=a]+[('p',()),('q',())] for a in range(P)}
maps=[]
for a in objs:
    for b in objs:
        if a==b: continue
        for e in 'pq':
            def fn(pt,a=a,b=b,e=e):
                if pt[0]!='l': return ('l',(a,))
                return (e,()) if pt[1][0]==b else pt
            maps.append((a,b,fn))
gen={a:{i for i,p in enumerate(objs[a]) if p[0]=='l'} for a in objs}
run('choice',objs,{a:(a,) for a in objs},gen,build(objs,maps))
# 3. choice + a one-way point t: t -> t, or t -> any atom of the target (escape into the generic part)
objs={a:[('l',(x,)) for x in AT if x!=a]+[('p',()),('q',()),('t',())] for a in range(P)}
maps=[]
for a in objs:
    for b in objs:
        if a==b: continue
        for e in 'pq':
            for tt in ['t']+[x for x in range(P) if x!=b]:
                def fn(pt,a=a,b=b,e=e,tt=tt):
                    if pt[0]=='t': return ('t',()) if tt=='t' else ('l',(tt,))
                    if pt[0]!='l': return ('l',(a,))
                    return (e,()) if pt[1][0]==b else pt
                maps.append((a,b,fn))
gen={a:{i for i,p in enumerate(objs[a]) if p[0]=='l'} for a in objs}
run('choice+one-way',objs,{a:(a,) for a in objs},gen,build(objs,maps))
