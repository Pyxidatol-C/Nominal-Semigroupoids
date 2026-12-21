// test/unit-nominal.test.mjs — the notions of the notes on their margin examples (design §6.3).
// Each assertion says what it compares.  Run: node --test test/unit-nominal.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { Core as C, Obj as O, Nom as N, DSL, Examples } from './load.mjs';

// a registry and the generators of a definition as morphisms between object orbits
function setup(text) {
  const b = DSL.build(DSL.parse(text));
  const R = O.makeRegistry(b.space);
  const id = name => b.atomNames.indexOf(name) + 1;
  const gens = b.gens.map(g => {
    const src = O.typeOf(R, { shape: 'base', W: C.objLast(g.m.src) }), tgt = O.typeOf(R, { shape: 'base', W: C.objLast(g.m.tgt) });
    return O.mk(R, g.m.f, src, tgt);
  });
  const objs = b.objects.map(o => O.typeOf(R, { shape: 'base', W: C.objLast(o.obj), decl: { name: o.name, ids: o.ids, params: o.params } }));
  const orb = name => b.space.byName.get(name).index;
  const pt = (o, ...atoms) => ({ o: orb(o), t: atoms.map(a => typeof a === 'string' ? id(a) : a) });
  return { b, R, sp: b.space, id, gens, objs, pt };
}
const ex = id => Examples.find(e => e.id === id).dsl;
const render = (S, p) => C.render(S.sp, p, S.b.atomNames);

test('Definition 4: del_a generically fixes Orbit_∅(a); h_a generically fixes Orbit_{a}(a)', () => {
  const D = setup(ex('del'));
  const del = D.gens[0];
  const g1 = N.gf(D.R, del, D.pt('Atom', 'a'), []);
  assert.ok(g1.ok, 'del_a at the fresh point ' + render(D, g1.point) + ' compared with its value ' + render(D, g1.value));
  const H = setup(ex('h'));
  const h = H.gens[0];
  assert.ok(N.gf(H.R, h, H.pt('Atom', 'a'), [H.id('a')]).ok, 'h_a at p(a) (A = {a}: a stays) compared with p(a)');
  assert.ok(!N.gf(H.R, h, H.pt('Atom', 'a'), []).ok, 'h_a at a fresh p(x) gives ⊥, compared with p(x): not fixed');
});

test('Definition 5: del_a is a trap and a leak at (a, ∅); (a b) at (a, ∅) and (b, ∅); h_a neither', () => {
  const D = setup(ex('del'));
  const del = D.gens[0];
  assert.ok(N.trapAt(D.R, del, D.pt('Atom', 'a'), []).ok, 'del_a: trap clauses at (a, ∅)');
  assert.ok(N.leakAt(D.R, del, D.pt('Atom', 'a'), []).ok, 'del_a: leak clauses at (a, ∅)');
  const S = setup(ex('swap'));
  const t = S.gens[0];
  for (const a of ['a', 'b']) {
    assert.ok(N.trapAt(S.R, t, S.pt('Atom', a), []).ok, `(a b): trap at (${a}, ∅)`);
    assert.ok(N.leakAt(S.R, t, S.pt('Atom', a), []).ok, `(a b): leak at (${a}, ∅)`);
  }
  const H = setup(ex('h'));
  const r = N.isTrapSearch(H.R, H.gens[0]);
  assert.equal(r.trap, null, 'h_a: the search over A ⊆ supp(h_a) and keys over supp(h_a) finds no trap');
  assert.equal(r.leak, null, 'h_a: and no leak');
  const rd = N.isTrapSearch(D.R, del);
  assert.ok(rd.trap && rd.leak, 'del_a: the search finds both kinds');
});

test('generic points: #_∅(𝔸 ⊔ 𝔸^(2)) = 𝔸^(2); #_{b}(𝔸 ⊔ 𝔸^(2)) = (𝔸 ∖ {b})^(2)', () => {
  const S = setup('orbit p 1\norbit D 2\ngenerator k_{b} =\n  p(x) -> p(x)\n  D(x, y) -> D(x, y)\n');
  const Q = S.gens[0].src;
  assert.deepEqual(Q.T.mu, [2, 1], 'μ(𝔸 ⊔ 𝔸^(2)) = (2, 1)');
  const G = N.GEN(S.R, Q);
  assert.equal(G.length, 1, 'one top orbit');
  assert.equal(G[0].o, S.sp.byName.get('D').index, 'it is 𝔸^(2)');
  const b = S.id('b');
  assert.ok(N.isGeneric(S.R, Q, { o: G[0].o, t: [-1, -2] }, [b]), 'D(x, y), x, y fresh: in #_{b}');
  assert.ok(!N.isGeneric(S.R, Q, { o: G[0].o, t: [b, -1] }, [b]), 'D(b, x): not in #_{b}');
  assert.ok(!N.isGeneric(S.R, Q, { o: S.sp.byName.get('p').index, t: [-1] }, [b]), 'p(x): not top-dimensional');
});

test('generic points: the two lines {a, b} × (𝔸 ∖ {a, b, c}) have deg 2, and two top orbits over B = {d}', () => {
  const S = setup('orbit D 2\nobject L_{a, b, c} =\n  D(a, x) | x != a, x != b, x != c\n  | D(b, x) | x != a, x != b, x != c\ngenerator id_{a, b, c} : L_{a, b, c} -> L_{a, b, c} =\n  D(x, y) -> D(x, y)\n');
  const X = S.gens[0].src;
  assert.deepEqual(X.T.mu, [1, 2], 'μ = (1, 2)');
  assert.equal(N.GEN(S.R, X).length, 2, 'deg = 2 top keys over supp X');
  const d = 4;
  const keys = C.keysIn(S.sp, O.instance(S.R, X).W, [1, 2, 3, d]).filter(k => N.isGeneric(S.R, X, k, [d]));
  assert.equal(keys.length, 2, 'over supp X ∪ {d}: still 2 orbits in #_{d} X');
});

test('strong: 𝔸 ∖ {a} is strong; 𝔸 ∖ {a, b} is not', () => {
  const A = setup(ex('tab'));
  assert.ok(A.gens[0].src.T.strong, '𝔸 ∖ {a}: Aut = {id}');
  const B = setup(ex('nonstrong'));
  assert.ok(!B.gens[0].src.T.strong, '𝔸 ∖ {a, b}: the swap (a b) is an automorphism');
  assert.equal(B.gens[0].src.T.aut.length, 2);
});

test('Lemma 9(b): x^{X→X} = x on #_∅ X, and (x^{X→Y})^{Y→Z} = x^{X→Z} on #_{supp Y ∪ supp Z} X, for random strong objects', () => {
  const S = setup(ex('sec4'));
  const tabS = setup(ex('tab'));
  let checked = 0;
  let seed = 1; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (const Sx of [S, tabS]) {
    const T = Sx.gens[0].src.T;
    assert.ok(T.strong);
    for (let n = 0; n < 40; n++) {
      // X, Y, Z: the orbit's representative renamed to random atoms from 1..12
      const pickArgs = () => { const pool = [...Array(12).keys()].map(i => i + 1); const out = []; for (let i = 0; i < T.n; i++) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]); return out; };
      const X = { T, args: pickArgs() }, Y = { T, args: pickArgs() }, Z = { T, args: pickArgs() };
      // points of X with their atoms outside supp X fresh (≥ 20): in #_{supp Y ∪ supp Z} X when generic
      const WX = O.instance(Sx.R, X).W;
      for (const k of C.keysIn(Sx.sp, WX, O.uniqSorted(X.args.slice()))) {
        const x = C.freshen(k, new Set(X.args), 20).p;
        if (!N.isGeneric(Sx.R, X, x, [...Y.args, ...Z.args])) continue;
        assert.ok(C.patEq(Sx.sp, N.rebase(x, X, X), x), 'x^{X→X} compared with x');
        const lhs = N.rebase(N.rebase(x, X, Y), Y, Z), rhs = N.rebase(x, X, Z);
        assert.ok(C.patEq(Sx.sp, lhs, rhs), '(x^{X→Y})^{Y→Z} compared with x^{X→Z}');
        checked++;
      }
    }
  }
  assert.ok(checked > 40);
});

test('CAN? and SEMI?: t_ab canonical; t_ab t_bc not canonical at b; del_a semi-canonical, not canonical', () => {
  const T = setup(ex('tab'));
  const t = T.gens[0];
  assert.equal(N.canFail(T.R, t), null, 't_ab: x t_ab compared with x^{A(a)→A(b)} on every key of #_{supp Y} X over supp t: equal');
  // t_ab t_bc: place t again after t_ab, with c fresh
  const a = T.id('a'), b = T.id('b');
  const host = t.U;
  const phis = [...O.placementsAfter(T.R, t, t.tgt, host)];
  const phi = phis.find(m => ![a, b].includes(m.get(b)));           // the copy t_bc, c fresh
  const tt = O.composeM(T.R, t, O.renameM(T.R, t, phi));
  const fail = N.canFail(T.R, tt);
  assert.ok(fail, 't_ab t_bc is not canonical');
  assert.deepEqual(fail.x.t, [b], 'the first key where it fails is p(b): x f = ' + C.render(T.sp, fail.xm, T.b.atomNames) + ', x rebased = ' + C.render(T.sp, fail.rebased, T.b.atomNames));
  const D = setup(ex('del'));
  assert.equal(N.semiFail(D.R, D.gens[0]), null, 'del_a: on the generic key p(x): x del_a = x = x rebased');
  assert.ok(N.canFail(D.R, D.gens[0]), 'del_a: at p(a) ∈ #_∅ X over supp del_a: ⊥ compared with p(a)');
});

test('X† and f†: |𝔸^(2)†| = 2, |(𝔸 choose 2)†| = 1; s† swaps, e_bc† = id; K(binom) = 4', () => {
  const B = setup(ex('binom'));
  const f = B.gens[0];
  assert.equal(N.dagSet(B.R, f.src.T).elems.length, 2, '𝔸^(2): orderings (x, y) and (y, x) of the one top orbit');
  assert.equal(N.dagSet(B.R, f.tgt.T).elems.length, 1, '(𝔸 choose 2): the two orderings are identified by the symmetry');
  assert.deepEqual(N.dagOf(B.R, f), [0, 0], 'f† is constant');
  const K = [f.src, f.tgt].flatMap(X => [f.src, f.tgt].map(Y => N.surj(X.T.dag.elems.length, Y.T.dag.elems.length))).reduce((s, x) => s + x, 0n);
  assert.equal(K, 4n, 'K = surj(2,2) + surj(2,1) + surj(1,2) + surj(1,1) = 2 + 1 + 0 + 1');
  const S = setup(ex('se'));
  const [s, e] = S.gens;
  assert.equal(N.dagSet(S.R, s.src.T).elems.length, 2);
  assert.deepEqual(N.dagOf(S.R, s), [1, 0], 's† swaps');
  assert.deepEqual(N.dagOf(S.R, e), [0, 1], 'e_bc† = id');
});

test('surj(m, n): small values', () => {
  assert.equal(N.surj(3, 2), 6n); assert.equal(N.surj(2, 2), 2n); assert.equal(N.surj(1, 2), 0n); assert.equal(N.surj(12, 12), 479001600n);
});
