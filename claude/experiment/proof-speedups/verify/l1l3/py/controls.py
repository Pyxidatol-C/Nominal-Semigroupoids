import sys, json
sys.path.insert(0, sys.argv[1])
from defn5 import *
certs = {(c['fam'], c['n']): c for c in json.load(open(sys.argv[2]))}
# L3(7): powers f_1^k at the agent's witness; only multiples of e should pass
c = certs[('L3', 7)]; s = c['sigma']; e = c['e']; x = tuple(c['x']['t'])
res = {k: check_def5('L3', l3_word_eval(s, [1] * k), {1}, set(), x, set(), l3_atoms)[:2] for k in range(1, 2 * e + 1)}
print('L3(7) f_1^k at x=(2..7,1), A={}: k with trap or leak =', [k for k, v in res.items() if v[0] or v[1]])
# L3(7): word of length e with letters b=1 at the witness but sigma replaced by one of order != e... (skip)
# x avoiding b: a generic tuple -> must fail (x w = x)
print('L3(7) f_1^12 at a tuple avoiding 1:', check_def5('L3', l3_word_eval(s, [1] * 12), {1}, set(), tuple(range(2, 9)), set(), l3_atoms)[:2])
# A containing x's atoms: Orbit_A(x) = {x}, GF at x needs x w = x -> fail
print('L3(7) f_1^12 at x with A = supp x:', check_def5('L3', l3_word_eval(s, [1] * 12), {1}, set(), x, set(x), l3_atoms)[:2])
# L1(7): agent's word without its last letter -> not an endomorphism
c = certs[('L1', 7)]; s = c['sigma']; n = 7
letters = [(tuple(l['atoms'][:n]), l['atoms'][n]) for l in c['word']]
ev, src, tgt = l1_word_eval(s, letters[:-1]); print('L1(7) word minus last letter: endomorphism?', src == tgt)
# L1(7): A missing an atom of C -> must fail "A >= supp X"
ev, src, tgt = l1_word_eval(s, letters)
A = set(c['A']); A.discard(min(A))
print('L1(7) A without one atom of C:', check_def5('L1', ev, set(range(1, 20)), set(src), (src, 1), A, l1_atoms)[:2])
# L1(7): witness at a fresh atom (not killed) -> fails
print('L1(7) witness (c, fresh atom 77):', check_def5('L1', ev, set(range(1, 20)), set(src), (src, 77), set(c['A']), l1_atoms)[:2])
# L1(7): witness at the other killed atom b' = 9: it is killed by the first e-1 letters, so also a leak
print('L1(7) witness (c, 9):', check_def5('L1', ev, set(range(1, 20)), set(src), (src, 9), set(c['A']), l1_atoms)[:2])
