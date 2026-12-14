# 'Age-monotone' criterion for the rank-2 family (hand argument: supports <= 10 => orbit-finite).
# Abstract states: 'K', 'S', ('P', rel) with rel in {'NO' first newer, 'ON' first older, 'EQ' both input atoms}.
import sys, collections, itertools
from symfam import rank2_family
def am(spec):
    pg, pc, pd, sg, sc, kk = spec
    if pg in ('id', 'swap') or sg == 'id': return False       # a fresh letter must change the atom set of a non-K state
    sw = {'NO': 'ON', 'ON': 'NO', 'EQ': 'EQ'}
    seen = set(); todo = ['K', 'S', ('P', 'EQ')]
    while todo:
        s = todo.pop()
        if s in seen: continue
        seen.add(s); nxt = []
        if s == 'K':
            nxt.append('K' if kk == 'id' else 'S')
        elif s == 'S':
            nxt.append({'c': 'S', 'ac': ('P', 'ON'), 'ca': ('P', 'NO'), 'k': 'K'}[sg])   # fresh
            nxt.append('S' if sc == 'id' else 'K')                                          # stale
        else:
            rel = s[1]
            keep_first_ok = rel in ('NO', 'EQ'); keep_second_ok = rel in ('ON', 'EQ')
            # fresh letter
            if pg == 'ac':
                if not keep_first_ok: return False
                nxt.append(('P', 'ON'))
            elif pg == 'cb':
                if not keep_second_ok: return False
                nxt.append(('P', 'NO'))
            elif pg == 'sa':
                if not keep_first_ok: return False
                nxt.append('S')
            elif pg == 'sb':
                if not keep_second_ok: return False
                nxt.append('S')
            elif pg == 'sc': nxt.append('S')
            else: nxt.append('K')
            # stale letter = first component
            if pc == 'id': nxt.append(s)
            elif pc == 'swap': nxt.append(('P', sw[rel]))
            elif pc == 'sb':
                if not keep_second_ok: return False
                nxt.append('S')
            elif pc == 'sc':
                if not keep_first_ok: return False
                nxt.append('S')
            else: nxt.append('K')
            # stale letter = second component
            if pd == 'id': nxt.append(s)
            elif pd == 'swap': nxt.append(('P', sw[rel]))
            elif pd == 'sa':
                if not keep_first_ok: return False
                nxt.append('S')
            elif pd == 'sc':
                if not keep_second_ok: return False
                nxt.append('S')
            else: nxt.append('K')
        todo.extend(nxt)
    return True
if __name__ == '__main__':
    kinds, specs, mk = rank2_family()
    good = [s for s in specs if am(s)]
    print('systems satisfying the criterion:', len(good))
    und = set(l.strip() for f in ('und_sub.txt', 'und_rest.txt') for l in open(f))
    print('undecided satisfying the criterion:', sum(','.join(s) in und for s in good), 'of', len(und))
    rest = sorted(u for u in und if not am(tuple(u.split(','))))
    print('undecided NOT satisfying:', len(rest)); print(' '.join(rest))
    print(collections.Counter((s[0], s[3]) for s in good))
