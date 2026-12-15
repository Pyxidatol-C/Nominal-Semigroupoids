#!/usr/bin/env python3
"""Random and enumerated systems given by rule tables (for tests and the search)."""
import itertools, random
from trapsolver import Q, TableRule, eq_types, ref_options


def identity_spec(K, ty):
    return (K, tuple(('x', i) if t is None else ('b', t) for i, t in enumerate(ty)))


def table_slots(Qs, p):
    """the list of (K, type) entries of a rule table, with their possible images"""
    Qs = Q(Qs)
    slots = []
    for K, (ar, G) in Qs.kinds.items():
        for ty in eq_types(ar, p):
            if len(G) > 1:
                # keep one type per G-class (the rule is then evaluated on the class)
                key = min(tuple(-1 if ty[i] is None else ty[i] for i in g) for g in G)
                if key != tuple(-1 if v is None else v for v in ty):
                    continue
            slots.append(((K, ty), ref_options(Qs, K, ty, p)))
    return slots


def random_table(Qs, p, rng, p_id=0.3, slots=None):
    if slots is None:
        slots = table_slots(Qs, p)
    tab = {}
    for (K, ty), opts in slots:
        if rng.random() < p_id:
            tab[(K, ty)] = identity_spec(K, ty)
        else:
            tab[(K, ty)] = rng.choice(opts)
    return tab


def mutate(tab, slots, rng, k=1):
    t2 = dict(tab)
    for _ in range(k):
        (K, ty), opts = rng.choice(slots)
        t2[(K, ty)] = rng.choice(opts)
    return t2


def system_from_tables(Qs, tables):
    """tables: list of (p, table) -> gens"""
    return [(p, TableRule(Qs, p, tab, name='f%d' % i)) for i, (p, tab) in enumerate(tables)]


def all_tables(Qs, p):
    """iterate over all rule tables (product over slots) -- only for tiny cases"""
    slots = table_slots(Qs, p)
    keys = [s for s, _ in slots]
    for choice in itertools.product(*[opts for _, opts in slots]):
        yield dict(zip(keys, choice))


def n_tables(Qs, p):
    n = 1
    for _, opts in table_slots(Qs, p):
        n *= len(opts)
    return n


def rule_to_table(Qs, p, rule):
    """the table of an equivariant rule (evaluated on one realisation of each equality type)"""
    Qs = Q(Qs)
    tab = {}
    for (K, ty), _ in table_slots(Qs, p):
        b = tuple(1000 + j for j in range(p))
        t = tuple(b[ty[i]] if ty[i] is not None else i for i in range(len(ty)))
        K2, t2 = Qs.canon_point(rule(b, (K, t)))
        refs = []
        for a in t2:
            if a in b:
                refs.append(('b', b.index(a)))
            else:
                refs.append(('x', t.index(a)))
        tab[(K, ty)] = (K2, tuple(refs))
    return tab
