"""Checks the example phi_ab in section 2 of MT26-s4-simplified.

On A^(2), phi_ab fixes the pairs that contain a or b, and sends all other (x, y) to (b, y).
For all composites of at most 4 factors (up to renaming atoms), and all A within the support,
it lists the exiles (x, A) and lets each run for one step more than there are A-orbits (Claim 8).

Usage: python3 phi-example-test.py      (a few seconds)
"""
import itertools

NAMES = 'abcdefgh'


def phi(a, b, p):
    x, y = p
    return p if {x, y} & {a, b} else (b, y)


def run(word, p):
    for a, b in word:
        p = phi(a, b, p)
    return p


def words(length):
    """Words in the letters (a, b), a != b, up to renaming: atoms are numbered as they first appear."""
    def extend(word, used):
        if len(word) == length:
            yield tuple(word)
            return
        for a in range(used + 1):
            used_a = max(used, a + 1)
            for b in range(used_a + 1):
                if a != b:
                    yield from extend(word + [(a, b)], max(used_a, b + 1))
    yield from extend([], 0)


def exiles(word):
    """All (A, x, returns) such that word exiles x over A, with A within the support (see the remark on A in section 2)."""
    letters = sorted({c for g in word for c in g})
    g, h = 1000, 1001                                       # two atoms outside the word
    for A in itertools.chain.from_iterable(itertools.combinations(letters, r) for r in range(len(letters) + 1)):
        rest = [c for c in letters if c not in A]
        orbits = [((g, h), [(x, y) for x in rest + [g] for y in rest + [h] if x != y])]
        for c in A:
            orbits += [((g, c), [(x, c) for x in rest]), ((c, g), [(c, x) for x in rest])]
        k = 1 + 2 * len(A) + len(A) * (len(A) - 1)          # the number of A-orbits of A^(2)
        for generic, points in orbits:                      # a point that is fresh for the word, and those that are not
            if run(word, generic) != generic:
                continue                                    # (*) fails
            for x in points:
                y = run(word, x)
                if y == x:
                    continue
                fresh = 2000
                for _ in range(k):                          # k + 1 steps in all, with the first
                    copy = {c: c if c in A else fresh + i for i, c in enumerate(letters)}
                    fresh += len(letters)
                    y = run([(copy[a], copy[b]) for a, b in word], y)
                yield A, x, y == x


def show(p):
    return '(%s)' % ', '.join(NAMES[c] if c < 1000 else '*' for c in p)


for length in range(1, 5):
    total = some = 0
    never = {}
    for word in words(length):
        total += 1
        found = list(exiles(word))
        some += bool(found)
        bad = [(A, x) for A, x, returns in found if not returns]
        if bad:
            never[word] = bad
    print(f'{length} factor(s): {total} composites; {some} exile something; {len(never)} have an exile that never returns')
    for word, bad in never.items():
        print('   ', ' '.join('phi_' + NAMES[a] + NAMES[b] for a, b in word), ':',
              '; '.join(f'{show(x)} over {{{", ".join(NAMES[c] for c in A)}}}' for A, x in bad))
