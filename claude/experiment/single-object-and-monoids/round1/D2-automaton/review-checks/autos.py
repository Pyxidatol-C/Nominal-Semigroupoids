# The automata, re-implemented from the REPORT's verbal descriptions (reviewer).
def flag(prm, p):                     # flagship: flip pairs, fix a, b -> (b,a); T -> a
    a = prm[0]
    if p[0] == 'T': return ('L', a)
    if p[0] == 'L': return p if p[1] == a else ('P', p[1], a)
    return ('P', p[2], p[1])

def sib1(prm, p):                     # flip a full register only when one of its letters is read
    a = prm[0]
    if p[0] == 'P': return ('P', p[2], p[1]) if a in p[1:] else p
    return flag(prm, p)

def sib2(prm, p):                     # (b,a) -> (a,b) when a is read; other pairs fixed
    a = prm[0]
    if p[0] == 'P': return ('P', a, p[1]) if p[2] == a else p
    return flag(prm, p)

def sib3(prm, p):                     # forget the letter read if stored
    a = prm[0]
    if p[0] == 'P':
        if p[1] == a: return ('L', p[2])
        if p[2] == a: return ('L', p[1])
        return p
    return flag(prm, p)

def sibG(prm, p):                     # reviewer's sibling: flip unless the letter read is stored (keeps G = Z/2)
    a = prm[0]
    if p[0] == 'P': return p if a in p[1:] else ('P', p[2], p[1])
    return flag(prm, p)

def cancel(prm, p):                   # census variant: reading the stored letter again empties the register
    a = prm[0]
    if p[0] == 'T': return ('L', a)
    if p[0] == 'L': return ('T',) if p[1] == a else ('P', p[1], a)
    return ('P', p[2], p[1])

def s_swap(prm, p):                   # the notes' s (letter #)
    return ('P', p[2], p[1]) if p[0] == 'P' else p

def e_store(prm, p):                  # e_a: T -> a, b -> (b,a), all else fixed
    a = prm[0]
    if p[0] == 'T': return ('L', a)
    if p[0] == 'L': return p if p[1] == a else ('P', p[1], a)
    return p

def d0(prm, p):                       # two-label: (a,0) stores a into the empty state
    return ('L', prm[0]) if p[0] == 'T' else p

def d1(prm, p):                       # two-label: (a,1) stores a as second register
    a = prm[0]
    if p[0] == 'L' and p[1] != a: return ('P', p[1], a)
    return p

def f0(prm, p):                       # reviewer's variant: two-label with the flip on both labels
    a = prm[0]
    if p[0] == 'T': return ('L', a)
    if p[0] == 'P': return ('P', p[2], p[1])
    return p

def f1(prm, p):
    a = prm[0]
    if p[0] == 'L' and p[1] != a: return ('P', p[1], a)
    if p[0] == 'P': return ('P', p[2], p[1])
    return p
