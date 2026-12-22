# Exact comparison over bit-vector atoms: no "no return" certificate on words of length <= 4  <=>  finitely many orbits.
import sys,random,itertools
from bitvec import *; from orbits import orbits
allr=list(itertools.product(GEN,SP,SP,SP)); t={}; odd=[]
if sys.argv[1]=='one': S=[(r,) for r in allr]
else: random.seed(int(sys.argv[1])); S=[tuple(random.sample(allr,2)) for _ in range(int(sys.argv[2]))]
for s in S:
    c=cert(s,4)
    if c: k='certificate (so infinite)'
    else:
        o,b,n=orbits(s,7,40); k='none, exactly orbit-finite' if isinstance(o,dict) else 'none, UNDECIDED'
        if not isinstance(o,dict): odd.append((s,o,b,n))
    t[k]=t.get(k,0)+1
print(sys.argv[1:],t,odd[:3],flush=True)
