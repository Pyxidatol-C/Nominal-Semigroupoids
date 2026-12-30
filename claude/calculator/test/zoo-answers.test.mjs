// test/zoo-answers.test.mjs — the answers recorded in src/zoo.js (known), by the naive saturation as the page runs it.
// Three parts that can run at the same time:  PART=0|1|2 node --test test/zoo-answers.test.mjs   (no PART: all)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DSL, Engine as E, tryRequire } from './load.mjs';
const Zoo = tryRequire('zoo.js'), Naive = tryRequire('naive.js');
const part = process.env.PART, all = [];
for (const L of Zoo.languages) for (const v of ['good', 'bad']) L.known[v].forEach((want, i) => all.push({ L, v, want, k: L.k ? (L[v].length ? L.k[0] + i : L.k[2]) : 0 }));
all.forEach((c, n) => {
  if (part !== undefined && n % 3 !== +part) return;
  test(c.L.name + ', ' + (c.v === 'good' ? 'good' : 'twin') + (c.L.k ? ', k = ' + c.k : ''), () => {
    const dsl = Zoo.compile(c.L[c.v](c.k)).dsl, built = DSL.build(DSL.parse(dsl));
    assert.deepEqual(built.warnings || [], [], 'no warnings');
    const ctx = E.makeCtx(built, { dsl }), it = Naive.run(ctx, ctx.input, { ms: 60000 });
    const t = Date.now(); let x; do x = it.next(); while (!x.done);
    const r = x.value;
    assert.equal(r.kind === 'closed' ? r.orbits : r.kind === 'exile' ? -r.level : r.kind, c.want);
    if (r.kind === 'exile') { assert.ok(!r.checks || !r.checks.recheck || r.checks.recheck.ok !== false); assert.ok(!r.checks || !r.checks.concrete || r.checks.concrete.ok !== false); }
    if (Date.now() - t > 2000) console.log('# ' + c.L.id + ' ' + c.v + ' ' + c.k + ': ' + (Date.now() - t) + ' ms');
  });
});
test('every twin with an automaton is bad for the largest k, or says from which k on', () => {
  for (const L of Zoo.languages) { if (!L.bad) continue; const a = L.known.bad, last = a[a.length - 1]; if (L.id === 'networks') assert.ok(L.badFrom > L.k[1]); else assert.ok(last < 0, L.id); if (L.badFrom && L.badFrom <= L.k[1]) a.forEach((x, i) => assert.equal(x < 0, L.k[0] + i >= L.badFrom, L.id + ' ' + (L.k[0] + i))); }
});
