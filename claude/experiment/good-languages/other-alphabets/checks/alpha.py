"""Automata over other alphabets, for the exact solver. A state is any nested tuple/frozenset whose atoms are wrapped as At(i)."""
import sys, math, time, itertools
import os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../trap-length-gap/scripts/4'))
sys.dont_write_bytecode=True
from trapsolver import shortest_trap, check_rule
class At:
    __slots__=('i',)
    def __init__(s,i): s.i=i
    def __eq__(s,o): return isinstance(o,At) and s.i==o.i
    def __hash__(s): return hash(('At',s.i))
    def __repr__(s): return '@%d'%s.i
def atoms(x):
    if isinstance(x,At): return {x.i}
    if isinstance(x,(tuple,frozenset)): return set().union(*map(atoms,x)) if x else set()
    return set()
def ren(x,m):
    if isinstance(x,At): return At(m[x.i]) if x.i in m else x
    if isinstance(x,tuple): return tuple(ren(y,m) for y in x)
    if isinstance(x,frozenset): return frozenset(ren(y,m) for y in x)
    return x
def key(x):
    if isinstance(x,frozenset): return '{'+','.join(sorted(map(key,x)))+'}'
    if isinstance(x,tuple): return '('+','.join(map(key,x))+')'
    return repr(x)
class Machine:
    """gens: list of (p, step) with step(state, b1..bp) -> state or None (dead)"""
    def __init__(M,start,gens,limit=4000):
        M.enc={}; M.kinds={'dead':0}; M.rep={}; M.gens=gens; M.start=start
        todo=[start]; seen=set()
        while todo:
            s=todo.pop(); k,t=M.encode(s)
            if k in seen: continue
            seen.add(k); assert len(seen)<limit,'too many orbits'
            n=len(t); s0=M.rep[k]
            for p,f in gens:
                for b in M.params(n,p):
                    r=f(s0,*map(At,b))
                    if r is not None: todo.append(r)
    @staticmethod
    def params(n,p):
        out=[]
        def rec(t,fr):
            if len(t)==p: out.append(t); return
            for a in range(n):
                if a not in t: rec(t+(a,),fr)
            rec(t+(n+fr,),fr+1)
        rec((),0); return out
    def encode(M,s):
        A=sorted(atoms(s)); best=None; ords=[]
        for o in itertools.permutations(A):
            k=key(ren(s,{a:i for i,a in enumerate(o)}))
            if best is None or k<best: best=k; ords=[o]
            elif k==best: ords.append(o)
        if best not in M.kinds:
            n=len(A)
            if len(ords)==1: M.kinds[best]=n
            else:
                o0=ords[0]; M.kinds[best]=(n,[tuple(o0.index(a) for a in o) for o in ords[1:]])
            M.rep[best]=ren(s,{a:i for i,a in enumerate(ords[0])})
        return best,ords[0]
    def rule(M,f):
        cache={}
        def r(b,pt):
            if pt[0]=='dead': return pt
            t=pt[1]; nm={a:i for i,a in enumerate(t)}; c=len(t); bb=[]
            for a in b:
                if a not in nm: nm[a]=c; c+=1
                bb.append(nm[a])
            q=(pt[0],tuple(bb))
            if q not in cache:
                x=f(M.rep[pt[0]],*map(At,bb))
                cache[q]=('dead',()) if x is None else M.encode(x)
            k,u=cache[q]; inv={i:a for a,i in nm.items()}
            return (k,tuple(inv[i] for i in u))
        return r
    def solve(M,name,max_states=400000):
        t=time.time(); G=[(p,M.rule(f)) for p,f in M.gens]
        for p,r in G: check_rule(M.kinds,p,r)
        d=max(v if isinstance(v,int) else v[0] for v in M.kinds.values())
        R=shortest_trap(M.kinds,G,leaks=True,max_states=max_states)
        v='GOOD (orbit-finite)' if R.length==math.inf else 'undecided, nothing shorter than %s'%R.lower if R.length is None else 'BAD: %s at %s'%(R.word,R.x)
        print(f'{name:34s} {len(M.kinds):4d} orbits of states, dim {d}: {v} [{time.time()-t:.1f}s]',flush=True); return R
    def run(M,w):
        s=M.start
        for g,b in w:
            s=M.gens[g][1](s,*map(At,b))
            if s is None: return None
        return s
