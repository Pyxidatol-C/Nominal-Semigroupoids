// test/unit-concrete.test.mjs — concrete.js against hand-evaluated margin maps, and against
// DSL.build's tables on 200 random draws (two independent implementations of the DSL's
// semantics; design §6.4).  Run: node --test test/unit-concrete.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { Core as C, DSL, Concrete as Conc, Random, Examples } from './load.mjs';

const ex = id => Examples.find(e => e.id === id).dsl;
const load = text => Conc.load(DSL.parse(text));
const P = (K, o, ...t) => Conc.point(K, o, t);
const key = Conc.ptKey;

test('margin maps evaluated by hand: del_a, h_a, t_ab, q_abc, s, e_bc', () => {
  // atoms: a = 1, b = 2, c = 3, others fresh
  let K = load(ex('del'));
  const del = { gen: 0, atoms: [1] };
  assert.equal(key(Conc.evalLetter(K, del, P(K, 'Atom', 1))), key(P(K, '⊥')), 'del_a: a ↦ ⊥');
  assert.equal(key(Conc.evalLetter(K, del, P(K, 'Atom', 7))), key(P(K, 'Atom', 7)), 'del_a: x ↦ x');
  assert.equal(key(Conc.evalLetter(K, del, P(K, '⊥'))), key(P(K, '⊥')), 'del_a: ⊥ ↦ ⊥');
  K = load(ex('h'));
  const h = { gen: 0, atoms: [1] };
  assert.equal(key(Conc.evalLetter(K, h, P(K, 'Atom', 1))), key(P(K, 'Atom', 1)), 'h_a: a ↦ a');
  assert.equal(key(Conc.evalLetter(K, h, P(K, 'Atom', 5))), key(P(K, '⊥')), 'h_a: x ↦ ⊥');
  K = load(ex('tab'));
  const t = { gen: 0, atoms: [1, 2] };
  assert.equal(key(Conc.evalLetter(K, t, P(K, 'Atom', 2))), key(P(K, 'Atom', 1)), 't_ab: b ↦ a');
  assert.equal(key(Conc.evalLetter(K, t, P(K, 'Atom', 6))), key(P(K, 'Atom', 6)), 't_ab: x ↦ x');
  assert.throws(() => Conc.evalLetter(K, t, P(K, 'Atom', 1)), /not in the source/, 't_ab: a lies outside 𝔸 ∖ {a}');
  // the margin's ψ-style word: t_ab then t_bc is not composable as maps 𝔸∖{a} → 𝔸∖{b} → 𝔸∖{c}? it is: A(b) = source of t_bc
  const tbc = { gen: 0, atoms: [2, 3] };
  assert.equal(key(Conc.evalWord(K, [t, tbc], P(K, 'Atom', 3))), key(P(K, 'Atom', 2)), 't_ab t_bc: c ↦ c ↦ b');
  K = load(ex('qabc'));
  const q = { gen: 0, atoms: [1, 2, 3] };
  assert.equal(key(Conc.evalLetter(K, q, P(K, 'Pair', 1, 2))), key(P(K, 'Pair', 1, 3)), 'q_abc: (a, b) ↦ (a, c)');
  assert.equal(key(Conc.evalLetter(K, q, P(K, 'Pair', 1, 9))), key(P(K, 'Pair', 2, 9)), 'q_abc: (a, x) ↦ (b, x)');
  assert.equal(key(Conc.evalLetter(K, q, P(K, 'Pair', 8, 9))), key(P(K, 'Pair', 2, 1)), 'q_abc: (x, y) ↦ (b, a)');
  assert.equal(key(Conc.evalLetter(K, q, P(K, 'Pair', 1, 1 + 1))), key(P(K, 'Pair', 1, 3)), 'the first matching rule wins');
  K = load(ex('se'));
  const s = { gen: 0, atoms: [] }, e = { gen: 1, atoms: [2, 3] };
  assert.equal(key(Conc.evalLetter(K, s, P(K, 'Pair', 4, 5))), key(P(K, 'Pair', 5, 4)), 's: (x, y) ↦ (y, x)');
  assert.equal(key(Conc.evalLetter(K, s, P(K, '⊤'))), key(P(K, '⊤')), 's: ⊤ ↦ ⊤');
  assert.equal(key(Conc.evalLetter(K, e, P(K, '⊤'))), key(P(K, 'Pair', 2, 3)), 'e_bc: ⊤ ↦ (b, c)');
  assert.equal(key(Conc.evalLetter(K, e, P(K, 'Pair', 4, 5))), key(P(K, 'Pair', 4, 5)), 'e_bc: (x, y) ↦ (x, y)');
  // sets: S{x, y} is normalised
  K = load(ex('binom'));
  assert.equal(key(Conc.evalLetter(K, { gen: 0, atoms: [] }, P(K, 'Pair', 5, 4))), key(P(K, 'UPair', 4, 5)), 'f: (y, x) ↦ {x, y}');
  assert.equal(key(P(K, 'UPair', 5, 4)), key(P(K, 'UPair', 4, 5)), '{5, 4} = {4, 5}');
});

test('objects: has, sameInstance, leastParams', () => {
  const K = load(ex('sec4'));
  assert.ok(Conc.has(K, 'L', [1, 2, 3], P(K, 'Pair', 2, 7)), '(b, x) ∈ L_abc');
  assert.ok(!Conc.has(K, 'L', [1, 2, 3], P(K, 'Pair', 3, 7)), '(c, x) ∉ L_abc');
  assert.ok(Conc.has(K, 'L', [1, 2, 3], P(K, 'Pair', 1, 3)), '(a, c) ∈ L_abc');
  assert.ok(!Conc.has(K, 'L', [1, 2, 3], P(K, 'Pair', 1, 4)), '(a, d) ∉ L_abc');
  assert.ok(Conc.sameInstance(K, 'L', [1, 2, 3], 'L', [1, 2, 3]));
  assert.ok(!Conc.sameInstance(K, 'L', [1, 2, 3], 'L', [3, 2, 1]), 'L_abc ≠ L_cba');
  assert.deepEqual(Conc.leastParams(K, 'L', [1, 2, 3]), [1, 2, 3]);
  const N = load(ex('nonstrong'));
  assert.ok(Conc.sameInstance(N, 'N', [1, 2], 'N', [2, 1]), '𝔸 ∖ {a, b} = 𝔸 ∖ {b, a}');
  const D = load('orbit p 1\nobject A_{a, b} =\n  p(x) | x != a\ngenerator t_{a, b} : A_{a, b} -> A_{a, b} =\n  p(x) -> p(x)\n');
  assert.deepEqual(Conc.leastParams(D, 'A', [1, 2]), [1], 'the parameter b does not matter');
});

test('checkCert: del_a at (a, ∅) is a trap and a leak; (a b) at (a, ∅) too; h_a at (a, ∅) is neither', () => {
  let K = load(ex('del'));
  let r = Conc.checkCert(K, { word: [{ gen: 0, atoms: [1] }], x: P(K, 'Atom', 1), A: [] });
  assert.ok(r.ok && r.trap && r.leak, JSON.stringify(r.items));
  K = load(ex('swap'));
  r = Conc.checkCert(K, { word: [{ gen: 0, atoms: [1, 2] }], x: P(K, 'Atom', 1), A: [] });
  assert.ok(r.ok && r.trap && r.leak);
  K = load(ex('h'));
  r = Conc.checkCert(K, { word: [{ gen: 0, atoms: [1] }], x: P(K, 'Atom', 1), A: [] });
  assert.ok(!r.ok, 'h_a at (a, ∅): GF fails (a fresh x goes to ⊥)');
  // tab: the trap of the design's §5, ψ = t(a,d) t(d,c) t(c,b) t(b,a) at (b, {a})
  K = load(ex('tab'));
  const [a, b, c, d] = [1, 2, 3, 4];
  r = Conc.checkCert(K, { word: [{ gen: 0, atoms: [a, d] }, { gen: 0, atoms: [d, c] }, { gen: 0, atoms: [c, b] }, { gen: 0, atoms: [b, a] }], x: P(K, 'Atom', b), A: [a] });
  assert.ok(r.ok && r.trap, JSON.stringify(r.items));
});

test('concrete.js against DSL.build on the library and 200 random draws: every key over each generator\'s atoms', () => {
  const texts = Examples.map(e => e.dsl);
  let s = 1;
  while (texts.length < Examples.length + 200) {
    const e = Random.randomExample(s, { category: s % 2 === 0, tlFreeGens: false });
    s++;
    if (e.built) texts.push(e.dsl);
  }
  let compared = 0;
  for (const text of texts) {
    const parsed = DSL.parse(text);
    const b = DSL.build(DSL.parse(text));
    const K = Conc.load(parsed);
    const sp = b.space;
    const idOf = n => b.atomNames.indexOf(n) + 1;
    b.gens.forEach((g, gi) => {
      const decl = parsed.gens[gi].supp;
      const atoms = decl.map(idOf);
      const letter = { gen: gi, atoms };
      const fresh0 = b.atomNames.length + 1;
      for (const k of C.enumKeys(sp, atoms.slice().sort((x, y) => x - y))) {
        const orb = sp.orbits[k.o];
        if (orb.undef || orb.bot) continue;
        const conc = t => t.map(e => e > 0 ? e : fresh0 - e);       // variable -j ↦ fresh atom
        const x = Conc.point(K, orb.name, conc(k.t));
        const inSrc = C.setHas(sp, C.objLast(g.m.src), k);
        let cv = null, err = null;
        try { cv = Conc.evalLetter(K, letter, x); } catch (e) { err = e.message; }
        if (!inSrc) { assert.ok(err && /not in the source/.test(err), `${text.split('\n')[0]} ${g.label} at ${key(x)}: outside the source for both`); compared++; continue; }
        assert.ok(!err, err);
        const bv = C.evalAt(sp, g.m.f, k.o, k.t);
        const bp = Conc.point(K, sp.orbits[bv.o].name, conc(bv.t));
        assert.equal(key(cv), key(bp), `${text.split('\n')[0]} ${g.label} at ${key(x)}: concrete ${key(cv)} compared with DSL.build ${key(bp)}`);
        compared++;
      }
    });
  }
  assert.ok(compared > 1500, 'compared ' + compared);
});
