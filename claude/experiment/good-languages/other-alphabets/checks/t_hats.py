# follow one hat / one cup, against following all of them
from inst import *
def myhat(): return Machine('hand',[(1,lambda s,a: a if s=='hand' else 'hand' if s==a else s)])
def shell():                      # letter c puts the ball under cup c (once); then swaps
    return Machine('start',[(1,lambda s,a:(a,a) if s=='start' else None),(2,lambda s,a,b: None if s=='start' else (s[0],b if s[1]==a else a if s[1]==b else s[1]))])
def shell_all(k):                 # the same, but all cups are followed, at most k of them displaced
    sw=swaps(k).gens[0][1]
    def f(s,a,b):
        if s=='start': return None
        g=sw(s[1],a,b); return None if g is None else (s[0],g)
    return Machine('start',[(1,lambda s,a:(a,frozenset()) if s=='start' else None),(2,f)])
myhat().solve('my hat only (alphabet A)'); shell().solve('shell game, ball only'); shell_all(2).solve('shell game, all cups, k=2'); shell_all(3).solve('shell game, all cups, k=3',150000)
def lit(w):                       # literal hats: hand and hooks
    hand='me'; hook={}
    for a in w: hand,hook[a]=hook.get(a,a),hand
    return hand=='me'
import itertools
M=myhat(); n=0
for L in range(8):
    for w in itertools.product(range(4),repeat=L): assert (M.run([(0,(a,)) for a in w])=='hand')==lit(w); n+=1
print('my-hat automaton = simulation of all hats on',n,'words')
for n in range(1,7):
    b=list(range(n)); w=[99]+b+[99]; assert lit(w); assert not any(lit([99]+b[:i]+[99]+b[i+1:]+[99]) for i in b)
print('swaps for my hat: c b1..bn c is in, replacing any b_i by c puts it out (n <= 6)')
