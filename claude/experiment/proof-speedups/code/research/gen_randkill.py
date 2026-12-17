#!/usr/bin/env python3
"""Random kill-or-mirror monoids (trap-length-gap/scripts/2/randkill.py, unchanged generator), exported
as JSON tables, with the exact shortest trap length ell and shortest trap-or-leak length ellp from
report 4's solver (scripts/4/trapsolver.py; inf = orbit-finite).

usage: PYTHONDONTWRITEBYTECODE=1 python3 gen_randkill.py d nsys seed [V] > out.jsonl
"""
import sys, os, json, math, random
sys.dont_write_bytecode = True
BR = os.environ.get('CLAUDE_BRANCH', '/private/tmp/claude-501/s/760123997835/scratchpad/claude-branch')
sys.path.insert(0, os.path.join(BR, 'claude/experiment/trap-length-gap/scripts/2'))
sys.path.insert(0, os.path.join(BR, 'claude/experiment/trap-length-gap/scripts/4'))
import randkill as RK
import trapsolver as T

d, nsys, seed = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3])
kinds = {'U': d, 'bot': 0}
if len(sys.argv) > 4: kinds['V'] = d - 1
rng = random.Random(seed)
for s in range(nsys):
    gens = []; tbls = []
    for g in range(rng.choice([1, 2])):
        p = rng.choice([1, 2])
        rule, tbl = RK.random_rule(kinds, p, rng, pkill=rng.choice([0.2, 0.5]), palive=0.7)
        assert RK.check_Kprime(kinds, p, tbl)
        T.check_rule(kinds, p, rule)
        gens.append((p, rule))
        tbls.append({'p': p, 'rows': [[K, list(pat), [o[0], [list(x) for x in o[1]]]] for (K, pat), o in tbl.items()]})
    r = T.shortest_trap(kinds, gens)
    rp = T.shortest_trap(kinds, gens, leaks=True)
    enc = lambda L: None if L == math.inf else L
    print(json.dumps({'name': 'kill d%d s%d #%d' % (d, seed, s), 'd': d, 'kinds': kinds, 'gens': tbls,
                      'ell': enc(r.length), 'ellp': enc(rp.length)}), flush=True)
