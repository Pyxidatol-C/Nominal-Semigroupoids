// test/unit-random.test.mjs — Random: defaults, group-aware values, and the option "skip
// generators that are traps or leaks" (Nom.isTrapSearch), whose witnesses are confirmed by
// concrete.js (which shares only the parser).  Run: node --test test/unit-random.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { Core as C, Obj as O, Nom as N, DSL, Concrete as Conc, Random } from './load.mjs';

test('defaults: dimension ≤ 2, supports of at most 2 atoms; every draw builds (values invariant under stabilisers)', () => {
  let built = 0, refused = 0;
  for (let seed = 1; seed <= 200; seed++) for (const category of [false, true]) {
    const e = Random.randomExample(seed, { category });
    // a key whose stabiliser no tried value respects, and whose identity leaves the target, refuses the
    // draw (design §2.2: 10 tries, then the identity); the page then draws the next seed
    if (e.error) { assert.match(e.error, /no admissible value/, `seed ${seed}: ${e.error}`); refused++; continue; }
    built++;
    const parsed = DSL.parse(e.dsl);
    for (const o of parsed.orbits) assert.ok(o.dim <= 2, 'orbit dimension ≤ 2');
    for (const g of parsed.gens) assert.ok(g.supp.length <= 2, 'generator support ≤ 2 atoms');
  }
  assert.ok(refused <= 8, 'refused draws: ' + refused);
  assert.equal(built + refused, 400);
});

test('"skip generators that are traps or leaks": each witness of Nom.isTrapSearch passes the concrete check', () => {
  let witnesses = 0;
  for (let seed = 1; seed <= 150; seed++) for (const category of [false, true]) {
    const e = Random.randomExample(seed, { category });
    if (!e.genTL) continue;
    const parsed = DSL.parse(e.dsl), b = e.built, K = Conc.load(parsed);
    const R = O.makeRegistry(b.space);
    b.gens.forEach((g, gi) => {
      const src = O.typeOf(R, { shape: 'base', W: C.objLast(g.m.src) }), tgt = O.typeOf(R, { shape: 'base', W: C.objLast(g.m.tgt) });
      const m = O.mk(R, g.m.f, src, tgt);
      if (!O.isLoop(m)) return;
      const r = N.isTrapSearch(R, m);
      for (const kind of ['trap', 'leak']) {
        const w = r[kind];
        if (!w) continue;
        // concretise: variables of x to fresh atoms above every atom in use
        const fresh0 = b.atomNames.length + 10;
        const x = Conc.point(K, b.space.orbits[w.x.o].name, w.x.t.map(a => a > 0 ? a : fresh0 - a));
        const letter = { gen: gi, atoms: parsed.gens[gi].supp.map(n => b.atomNames.indexOf(n) + 1) };
        const cc = Conc.checkCert(K, { word: [letter], x, A: w.A });
        assert.ok(cc.ok && cc[kind], `seed ${seed} ${category ? 'category' : 'monoid'} ${g.label}: the ${kind} witness at ${Conc.ptKey(x)}, A = {${w.A}} fails the concrete check: ${JSON.stringify(cc.items.filter(i => !i.ok))}`);
        witnesses++;
      }
    });
  }
  assert.ok(witnesses > 20, 'witnesses checked: ' + witnesses);
});
