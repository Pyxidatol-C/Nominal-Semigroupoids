"""Test D's left-closure certification against the proposal's right test, B's right canonicity test,
and brute force, reusing the case-4 simulation (case4_assembly.py)."""
import sys, random, time, signal
from collections import defaultdict
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import case4_assembly as C

def analyse(W, sy, Z, cap=300000):
    gens = sy.gens
    qz = [C.quot(W, g, Z) for g in gens]
    qc = {(i, Z): qz[i] for i in range(len(gens))}
    S, maxt, nst = C.chain_search_genstep(W, gens, Z, sy.objs, qz)
    by_cod = defaultdict(list)
    for i, g in enumerate(gens):
        by_cod[g[1]].append(i)
    st = defaultdict(int)
    left_fail = []
    for s, letters in S.items():
        u = tuple(i for _, i in letters)
        X0 = s[0]
        for gi in by_cod[X0]:
            g = gens[gi]
            phi = C.comp(W, g, s)
            c1 = C.is_canonical(W, phi)
            c2 = phi in S
            st['pairs'] += 1
            st['pairwise canonical != member'] += (c1 != c2)
            # L4: agreement with the assembly of s(g u) off the generic part, no hypothesis
            jumps, fc, _ = C.chain_of_word(W, gens, (gi,) + u, g[0], Z, qc)
            G = W.generic_set(g[0], C.atoms(Z))
            bad = any(C.ap(W, phi, x) != C.ap(W, fc, x) for x in W.elems(g[0]) if x not in G)
            st['L4 violated (non-generic disagreement)'] += bad
            # c1 iff phi == ASM(s(g u))
            st['canonical != (phi == ASM(s(gu)))'] += (c1 != (phi == fc))
            if not c1:
                left_fail.append((gi, s, u))
    left_pass = not left_fail
    # failure branch candidates (D): eval(sigma_k), eval(w), eval(g w)
    for gi, s, u in left_fail[:300]:
        X0 = s[0]
        jumps, fc, _ = C.chain_of_word(W, gens, u, X0, Z, qc)
        cands = [C.compose_word(W, gens, u[p + 1:], gens[u[p]][1]) for p in jumps]
        cands.append(C.compose_word(W, gens, u, X0))
        cands.append(C.compose_word(W, gens, (gi,) + u, gens[gi][0]))
        st['left fails examined'] += 1
        st['left fail: NO non-canonical candidate'] += all(C.is_canonical(W, m) for m in cands)
    # proposal's right test and B's right canonicity test
    right_member = C.find_escape(W, gens, S, Z) is None
    outs = [i for i, g in enumerate(gens) if g[0] == Z]
    right_can = all(C.is_canonical(W, C.comp(W, s, gens[i])) for s in S for i in outs)
    try:
        T = C.closure_into(W, gens, Z, cap=cap)
        brute_eq = set(T) == set(S)
    except C.CapExceeded:
        brute_eq = None
    return dict(st), left_pass, right_member, right_can, brute_eq, len(S), maxt

def report(name, W, sy, Z=None):
    Z = Z or sy.objs[0]
    t0 = time.time()
    st, lp, rm, rc, be, nS, maxt = analyse(W, sy, Z)
    print('%-12s |S|=%5d maxt=%d left_pass=%s right_member_pass=%s right_canon_pass=%s S=brute:%s  %s  %.1fs'
          % (name, nS, maxt, lp, rm, rc, be, st, time.time() - t0), flush=True)
    return lp, rm, rc, be, st

if __name__ == '__main__':
    which = sys.argv[1:] or ['E1', 'E2', 'E3', 'E4', 'E7', 'random']
    for ex in which:
        if ex == 'E1':
            W, sy = C.make_E1(6); report('E1@6', W, sy)
        elif ex == 'E2':
            W, sy = C.make_E2(6); report('E2@6', W, sy)
        elif ex == 'E3':
            W, sy = C.make_E3(6); report('E3@6', W, sy)
        elif ex == 'E4':
            W, sy = C.make_E4(5); report('E4@5', W, sy)
        elif ex == 'E7':
            W, sy = C.make_E7(6); report('E7@6', W, sy)
        elif ex.startswith('random'):
            seed = int(ex[6:] or 1)
            rng = random.Random(seed)
            agg = defaultdict(int)
            def on_alarm(signum, frame): raise TimeoutError()
            signal.signal(signal.SIGALRM, on_alarm)
            for trial in range(120):
                W, sy, spec = C.make_random(rng, 6)
                signal.alarm(40)
                try:
                    st, lp, rm, rc, be, nS, maxt = analyse(W, sy, sy.objs[0])
                except (TimeoutError, C.PoolTooSmall, C.CapExceeded, AssertionError, ValueError) as e:
                    agg['skipped ' + type(e).__name__] += 1
                    continue
                finally:
                    signal.alarm(0)
                agg['systems'] += 1
                agg['left_pass'] += lp
                agg['left == right_member'] += (lp == rm)
                agg['left == right_canon'] += (lp == rc)
                if be is not None:
                    agg['brute computed'] += 1
                    agg['left == (S = brute)'] += (lp == be)
                for k, v in st.items():
                    agg[k] += v
            print('random seed %d:' % seed, dict(agg), flush=True)
