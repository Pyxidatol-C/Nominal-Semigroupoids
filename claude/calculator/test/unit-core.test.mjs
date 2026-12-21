// test/unit-core.test.mjs — Core partial tables, parity with the frozen old Core,
// refineKeys against brute enumeration, Canon2 exactness (design §6.2).
// Run: node --test test/unit-core.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { Core as C, Canon2 as K, Obj as O, DSL } from './load.mjs';
const require = createRequire(import.meta.url);
const OC = require('./oracle/core.js');
const OK = require('./oracle/canon2.js');

function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pick = (r, a) => a[Math.floor(r() * a.length)];
const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// the same user orbits in both spaces; the new space with the old's 4 collapse points, so indices agree
const ORBITS = () => [
  { name: 'p', dim: 1, group: C.trivGroup(1), style: 'tuple' },
  { name: 'D', dim: 2, group: C.trivGroup(2), style: 'tuple' },
  { name: 'S', dim: 2, group: C.symGroup(2), style: 'set' },
  { name: 'z', dim: 0, group: C.trivGroup(0), style: 'tuple' },
];
const NS = C.makeSpace(ORBITS(), 4);
const OS = OC.makeSpace(ORBITS());
const userOrbits = NS.orbits.filter(o => !o.bot && !o.undef);

// ------------------------------------------------------------ partial tables
test('partial tables: evalAt throws on an absent row, evalOrUndef gives —, mk asserts totality (E13)', () => {
  const b = DSL.build(DSL.parse('orbit p 1\nobject A_{a} =\n  p(x) | x != a\ngenerator t_{a, b} : A_{a} -> A_{b} =\n  p(b) -> p(a)\n  p(x) -> p(x)\n'));
  const sp = b.space;
  const W = C.objLast(b.objects[0].obj);           // 𝔸 ∖ {a}, a = atom 1
  assert.throws(() => C.evalAt(sp, W, 0, [1]), /no row/, 'p(a) lies outside 𝔸 ∖ {a}');
  assert.equal(C.evalOrUndef(sp, W, 0, [1]).o, sp.UNDEF, 'evalOrUndef(p(a)) = —');
  assert.deepEqual(C.evalAt(sp, W, 0, [5]), { o: 0, t: [5] }, 'p(e) ∈ 𝔸 ∖ {a}');
  // mk: the generator's table has no row at p(a); as a map 𝔸 → 𝔸 it is not total
  const R = O.makeRegistry(sp);
  const Q = O.typeOf(R, { shape: 'base', W: C.setAll(sp) });
  const g = b.gens[0].m;
  assert.throws(() => O.mk(R, g.f, Q, Q), e => e.code === 'E13', 'a table missing a source row is rejected');
  const src = O.typeOf(R, { shape: 'base', W: C.objLast(g.src) }), tgt = O.typeOf(R, { shape: 'base', W: C.objLast(g.tgt) });
  assert.ok(O.mk(R, g.f, src, tgt), 'the same table on its own source is accepted');
  // compose throws on a value outside the next source: t_ab then t_ab again (b ∉ A(a)? no: the value p(a) of p(b) lies outside A(a))
  assert.throws(() => C.compose(sp, g.f, g.f), /no row/, 't_ab · t_ab: p(b) ↦ p(a), and p(a) has no row in t_ab');
});

// ------------------------------------------------------------ random Fns
// a random function supported by U: per key, a value whose atoms are atoms of U or the key's
// variables (invariant under the key's stabiliser); `partial` leaves some keys undefined
function randomFn(r, U, partial) {
  const nt = new Map(), ot = new Map();
  for (const k of C.enumKeys(NS, U)) {
    const orb = NS.orbits[k.o];
    if (orb.undef || orb.bot) { ot.set(k.key, { o: OS.UNDEF, t: [] }); continue; }
    if (partial && r() < 0.25) { ot.set(k.key, { o: OS.UNDEF, t: [] }); continue; }
    const vars = [...new Set(k.t.filter(e => e < 0))];
    let val = null;
    for (let tries = 0; tries < 10 && !val; tries++) {
      const o = pick(r, userOrbits);
      const pool = shuffle(r, U.concat(vars));
      if (pool.length < o.dim) continue;
      const v = { o: o.index, t: pool.slice(0, o.dim) };
      // invariance under the stabiliser of k (S{x,y} has the swap)
      let ok = true;
      for (const gp of orb.group) {
        const perm = k.t.map((_, i) => k.t[gp[i]]);
        const c = C.canon(orb, perm);
        if (c.key !== k.key) continue;
        const sg = new Map(); c.map.forEach((orig, j) => sg.set(orig, -(j + 1)));
        if (!C.patEq(NS, { o: v.o, t: v.t.map(e => e < 0 ? sg.get(e) : e) }, v)) ok = false;
      }
      if (ok) val = v;
    }
    if (!val) val = { o: NS.byName.get('z').index, t: [] };
    nt.set(k.key, val); ot.set(k.key, val);
  }
  return { nf: C.reduceSupport(NS, C.mkFun(NS, U, nt)), of: OC.reduceSupport(OS, OC.mkFun(OS, U, ot)) };
}

test('parity with the frozen old Core: compose on 300 random pairs, compared on every key over the joint support', () => {
  const r = rng(42);
  let compared = 0;
  for (let n = 0; n < 300; n++) {
    const U1 = shuffle(r, [1, 2, 3, 4]).slice(0, Math.floor(r() * 3)).sort((a, b) => a - b);
    const U2 = shuffle(r, [1, 2, 3, 4]).slice(0, Math.floor(r() * 3)).sort((a, b) => a - b);
    const f = randomFn(r, U1, true), g = randomFn(r, U2, false);
    assert.deepEqual(f.nf.supp, f.of.supp, 'least supports agree (f)');
    const nh = C.compose(NS, f.nf, g.nf), oh = OC.compose(OS, f.of, g.of);
    assert.deepEqual(nh.supp, oh.supp, 'least support of the composite');
    const J = [...new Set([...U1, ...U2, 9])].sort((a, b) => a - b);
    for (const k of C.enumKeys(NS, J)) {
      if (NS.orbits[k.o].undef) continue;
      const ov = OC.evalAt(OS, oh, k.o, k.t);
      const nv = C.evalOrUndef(NS, nh, k.o, k.t);
      assert.ok(ov.o === nv.o && (ov.o === OS.UNDEF || C.patEq(NS, ov, nv)), `at ${k.key}: old ${JSON.stringify(ov)} new ${JSON.stringify(nv)}`);
      compared++;
    }
  }
  assert.ok(compared > 3000);
});

// ------------------------------------------------------------ refineKeys
test('refineKeys against brute enumeration over V ∪ extra', () => {
  const r = rng(7);
  for (let n = 0; n < 200; n++) {
    const V = shuffle(r, [1, 2, 3]).slice(0, Math.floor(r() * 3)).sort((a, b) => a - b);
    const extra = [4, 5, 6].slice(0, 1 + Math.floor(r() * 3));
    const keysV = C.enumKeys(NS, V).filter(k => !NS.orbits[k.o].undef);
    const kp = pick(r, keysV);
    const got = new Set(C.refineKeys(NS, kp, extra).map(k => k.key));
    // brute: the keys over V ∪ extra whose atoms of `extra`, made variables, give kp
    const want = new Set();
    for (const k of C.enumKeys(NS, V.concat(extra))) {
      if (k.o !== kp.o) continue;
      let mv = Math.min(0, ...k.t); const ren = new Map();
      const t = k.t.map(e => extra.includes(e) ? (ren.has(e) ? ren.get(e) : (ren.set(e, --mv), mv)) : e);
      if (C.canon(NS.orbits[k.o], t).key === C.canon(NS.orbits[kp.o], kp.t).key) want.add(k.key);
    }
    assert.deepEqual([...got].sort(), [...want].sort(), 'refinements of ' + kp.key + ' by ' + extra);
  }
});

// ------------------------------------------------------------ Canon2 exactness
test('Canon2: 𝔸 ∖ {a_1..a_8} has 8! automorphisms (not strong)', () => {
  const sp = DSL.build(DSL.parse('orbit p 1\nobject A_{a, b, c, d, e, f, g, h} =\n  p(x) | x != a, x != b, x != c, x != d, x != e, x != f, x != g, x != h\ngenerator id_{a, b, c, d, e, f, g, h} : A_{a, b, c, d, e, f, g, h} -> A_{a, b, c, d, e, f, g, h} =\n  p(x) -> p(x)\n')).space;
  const W = C.setFromPred(sp, [1, 2, 3, 4, 5, 6, 7, 8], k => k.o === 0 && k.t[0] < 0);
  const aut = K.automorphisms(sp, 8, [W], []);
  assert.equal(aut.length, 40320);
});

// a set over U given by its members (keys over U), as a new partial table and as an old total table
function bothFns(U, members) {
  const nt = new Map(), ot = new Map();
  for (const k of C.enumKeys(NS, U)) {
    if (members.has(k.key)) { nt.set(k.key, { o: k.o, t: k.t.slice() }); ot.set(k.key, { o: k.o, t: k.t.slice() }); }
    else ot.set(k.key, { o: OS.UNDEF, t: [] });
  }
  return { n: C.mkFun(NS, U, nt), o: OC.mkFun(OS, U, ot) };
}
const memberKeys = U => C.enumKeys(NS, U).filter(k => !NS.orbits[k.o].undef && !NS.orbits[k.o].bot && NS.orbits[k.o].name !== 'z');
function renameMembers(members, U, pi) {
  const out = new Set();
  for (const k of memberKeys(U)) if (members.has(k.key)) out.add(C.canon(NS.orbits[k.o], k.t.map(e => e > 0 ? pi.get(e) : e)).key);
  return out;
}

test('Canon2: "same key" agrees with the frozen old Canon2 on 300 random pairs with ≤ 7 interchangeable atoms', () => {
  const r = rng(99);
  let same = 0, diff = 0;
  for (let n = 0; n < 300; n++) {
    const m = 3 + Math.floor(r() * 5);            // 3..7 atoms
    const U = [...Array(m).keys()].map(i => i + 1);
    const keys = memberKeys(U);
    const density = 0.03 + r() * 0.07;            // sparse: many atoms stay interchangeable
    const A = new Set(keys.filter(() => r() < density).map(k => k.key));
    const perm = shuffle(r, U); const pi = new Map(U.map((a, i) => [a, perm[i]]));
    const B = renameMembers(A, U, pi);
    if (r() < 0.5) { const k = pick(r, keys).key; if (B.has(k)) B.delete(k); else B.add(k); }   // perturb one row
    const a = bothFns(U, A), b = bothFns(U, B);
    const kn1 = K.normalize(NS, U, [a.n], []).key, kn2 = K.normalize(NS, U, [b.n], []).key;
    const ko1 = OK.normalize(OS, U, [a.o], [], 5040), ko2 = OK.normalize(OS, U, [b.o], [], 5040);
    assert.ok(ko1.exact && ko2.exact, 'the old search is exact here (at most 7! orderings)');
    assert.equal(kn1 === kn2, ko1.key === ko2.key, `pair ${n}: new says ${kn1 === kn2}, old says ${ko1.key === ko2.key}`);
    if (kn1 === kn2) same++; else diff++;
  }
  assert.ok(same > 50 && diff > 50, `both outcomes occur (same ${same}, different ${diff})`);
});

// graphs on n atoms as subsets of D (pairs (i, j)); circulants make every atom look alike to refinement
function circulant(n, S) {
  const t = new Map();
  for (let i = 1; i <= n; i++) for (const s of S) { const j = ((i - 1 + s) % n) + 1; t.set(C.canon(NS.orbits[1], [i, j]).key, { o: 1, t: [i, j] }); }
  return t;
}
const asFn = (n, t) => C.mkFun(NS, [...Array(n).keys()].map(i => i + 1), t);
// brute force: is there a permutation of 1..n taking edge set a to edge set b? (all n! permutations)
function bruteIso(n, ea, eb) {
  const B = new Set(eb.map(([i, j]) => i + ',' + j));
  if (ea.length !== eb.length) return false;
  const p = [...Array(n).keys()].map(i => i + 1);
  const heap = (k) => {
    if (k === 1) return ea.every(([i, j]) => B.has(p[i - 1] + ',' + p[j - 1]));
    for (let i = 0; i < k; i++) {
      if (heap(k - 1)) return true;
      const j = k % 2 === 0 ? i : 0; [p[j], p[k - 1]] = [p[k - 1], p[j]];
    }
    return false;
  };
  return heap(n);
}
test('Canon2: "same key" agrees with a brute-force search over all permutations on 50 pairs with 8–9 interchangeable atoms', () => {
  const r = rng(5);
  let same = 0, diff = 0;
  for (let n = 0; n < 50; n++) {
    const m = n < 40 ? 8 : 9;
    const S1 = shuffle(r, [...Array(m - 1).keys()].map(i => i + 1)).slice(0, 1 + Math.floor(r() * 2));
    let S2;
    if (r() < 0.5) { const units = [...Array(m).keys()].filter(u => u > 0 && gcd(u, m) === 1); const u = pick(r, units); S2 = S1.map(s => (s * u) % m); }   // isomorphic: multiply by a unit
    else S2 = shuffle(r, [...Array(m - 1).keys()].map(i => i + 1)).slice(0, S1.length);
    const t1 = circulant(m, S1), t2 = circulant(m, S2);
    // relabel the second randomly
    const perm = shuffle(r, [...Array(m).keys()].map(i => i + 1));
    const mp = new Map(perm.map((a, i) => [i + 1, a]));
    const f1 = asFn(m, t1), f2 = C.renameFun(NS, asFn(m, t2), mp);
    const edges = f => C.keysIn(NS, f, [...Array(m).keys()].map(i => i + 1)).map(k => k.t);
    const brute = bruteIso(m, edges(f1), edges(f2));
    const U = [...Array(m).keys()].map(i => i + 1);
    const k1 = K.normalize(NS, U, [f1], []).key, k2 = K.normalize(NS, U, [f2], []).key;
    assert.equal(k1 === k2, brute, `pair ${n} (n = ${m}, S = ${S1} vs ${S2}): Canon2 says ${k1 === k2}, brute force says ${brute}`);
    if (brute) same++; else diff++;
  }
  assert.ok(same > 10 && diff > 5, `both outcomes occur (same ${same}, different ${diff})`);
});
function gcd(a, b) { return b ? gcd(b, a % b) : a; }
