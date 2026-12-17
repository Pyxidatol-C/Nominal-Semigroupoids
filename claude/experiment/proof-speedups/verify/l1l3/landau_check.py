import json, math, sys
from functools import reduce
def partitions(n, maxpart=None):
    if maxpart is None: maxpart = n
    if n == 0:
        yield []
        return
    for k in range(min(n, maxpart), 0, -1):
        for rest in partitions(n - k, k):
            yield [k] + rest
def lcm(a, b): return a * b // math.gcd(a, b)
def g(n):
    best = 1; cnt = 0
    for p in partitions(n):
        cnt += 1
        best = max(best, reduce(lcm, p, 1))
    return best, cnt
def perm_order(s):  # s: 1-based images
    n = len(s); seen = [False]*n; o = 1; cyc = []
    for i in range(n):
        if seen[i]: continue
        L = 0; j = i
        while not seen[j]:
            seen[j] = True; j = s[j]-1; L += 1
        o = lcm(o, L); cyc.append(L)
    return o, cyc
P = json.load(open(sys.argv[1]))
for n in [3,4,5,6,7,8,9,10,12,15,20,25,30,40]:
    gn, cnt = g(n)
    s = P[str(n)]['sigma']
    isperm = sorted(s) == list(range(1, n+1))
    o, cyc = perm_order(s)
    moved = sum(1 for i, v in enumerate(s) if v != i+1)
    print(f"n={n:2d} partitions={cnt:6d} g(n)={gn:6d} landauPerm: len={len(s)} perm={isperm} order={o} (JS says {P[str(n)]['order']}) cycles>1={[c for c in cyc if c>1]} support={moved} {'OK' if (isperm and o==gn and len(s)==n and moved<=n) else 'MISMATCH'}")
