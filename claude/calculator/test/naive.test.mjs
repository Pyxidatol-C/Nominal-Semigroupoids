// test/naive.test.mjs — the naive panels' computation (src/naive.js, round2.md §5.1, §6.2) against test/slow.mjs,
// the slow algorithm on the frozen old engine (test/oracle; it shares no code with naive.js).
//   1. every library example: closed with the same count and levels, or a trap or leak at the same level with the
//      same complete levels before it (the kind is not compared: a morphism can be both); closed counts = examples.js
//   2. random draws (seeds from 1, monoid and category, the page's default settings, draws whose generators are traps
//      or leaks skipped, as the batch does): compared where slow.mjs is decisive and the naive run ends in time
//   3. every trap or leak: Definition 5 holds at the freshened x; the re-check and the concrete check pass
//   3a. trapSearch (the ticking copy) = Nom.isTrapSearch on every endomorphism tested in 1 and 2 (the first 2,000)
//   4. limits: the shifter with memory 1 MB, and with 100 records, ends open with the limit's reason
//   5. progress on the shifter: events at most 500 ms apart (from the start and to the end too); the level rows
//   6. the worker protocol through a stub self: stop, paused, no progress after it, resume, done; the posted
//      certificate has its rows inline
// Limits are modest (memory 200 MB estimated; deadlines of a few seconds). Run:
//   NODE_OPTIONS=--max-old-space-size=2048 node --test --test-concurrency=1 test/naive.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { DSL, Engine as E, Nom as N, Examples, Random, tryRequire } from './load.mjs';
import { slowRun } from './slow.mjs';

const Naive = tryRequire('naive.js');
const LIM = { memory: 200 };
const DRAW_MS = 4000;

// drive Naive.run to the end, as the worker does (without the pauses): {r, ctx, events}
function naiveRun(dsl, { ms = 30000, limits = LIM, onTest = null } = {}) {
  const ctx = E.makeCtx(DSL.build(DSL.parse(dsl)), { dsl, limits: { memory: limits.memory || LIM.memory } });
  const events = [];
  const t0 = Date.now();
  const it = Naive.run(ctx, ctx.input, { ms, limits, onTest: onTest ? (m, s) => onTest(ctx, m, s) : null });
  let x;
  for (;;) { x = it.next(); if (x.done) break; events.push({ t: Date.now() - t0, ev: x.value }); }
  return { r: x.value, ctx, events, t: Date.now() - t0 };
}
// 3a: the ticking search against Nom.isTrapSearch, on the first 2,000 tested endomorphisms
const search = { compared: 0, bad: [] };
const key = w => w ? JSON.stringify({ o: w.x.o, t: w.x.t, A: w.A }) : null;
function onTest(ctx, m, s) {
  if (search.compared >= 2000) return;
  search.compared++;
  const ref = N.isTrapSearch(ctx.R, m);
  if (key(ref.trap) !== key(s.trap) || key(ref.leak) !== key(s.leak)) search.bad.push({ ref: [key(ref.trap), key(ref.leak)], got: [key(s.trap), key(s.leak)] });
}
// 3: a hit's witness and checks
const hits = { n: 0, bad: [] };
function checkHit(name, ctx, r) {
  hits.n++;
  const c = r.cert;
  const d5 = (c.label === 'trap' ? N.trapAt : N.leakAt)(ctx.R, c.m, c.x, c.A).ok;
  const also = r.also ? N.leakAt(ctx.R, c.m, r.also.x, r.also.A).ok : true;
  if (!d5 || !also || !r.checks.recheck.ok || !r.checks.concrete.ok) hits.bad.push({ name, d5, also, recheck: r.checks.recheck.ok, concrete: r.checks.concrete.ok });
}
// naive against slow: null when they agree, else a description
function compare(r, s) {
  const lv = r.levels.map(x => x.new);
  if (s.kind === 'closed') {
    if (r.kind !== 'closed') return 'naive ' + r.kind + ', slow closed ' + s.count;
    if (r.orbits !== s.count) return 'counts ' + r.orbits + ' ≠ ' + s.count;
    if (JSON.stringify(lv) !== JSON.stringify(s.levels)) return 'levels ' + JSON.stringify(lv) + ' ≠ ' + JSON.stringify(s.levels);
    return null;
  }
  if (s.kind === 'tl') {
    if (r.kind !== 'trap' && r.kind !== 'leak') return 'naive ' + r.kind + ', slow ' + s.tl;
    if (r.level !== s.len) return 'level ' + r.level + ' ≠ ' + s.len;
    if (JSON.stringify(lv) !== JSON.stringify(s.levels)) return 'levels ' + JSON.stringify(lv) + ' ≠ ' + JSON.stringify(s.levels);
    return null;
  }
  return 'slow is not decisive';
}

test('1, 5. every library example against slow.mjs; the closed counts are those of examples.js; progress on the shifter', () => {
  assert.ok(Naive, 'src/naive.js loads');
  const bad = [], lines = [];
  for (const ex of Examples) {
    const n = naiveRun(ex.dsl, { onTest });
    const s = slowRun(ex.dsl, { ms: 30000 });
    const d = compare(n.r, s);
    if (d) bad.push(ex.id + ': ' + d);
    if (n.r.kind === 'closed' && n.r.orbits !== ex.count) bad.push(ex.id + ': ' + n.r.orbits + ' orbits, examples.js says ' + ex.count);
    if (ex.verdict === 'closed' ? n.r.kind !== 'closed' : !['trap', 'leak'].includes(n.r.kind)) bad.push(ex.id + ': naive ' + n.r.kind + ', examples.js ' + ex.verdict);
    if (n.r.kind === 'trap' || n.r.kind === 'leak') checkHit(ex.id, n.ctx, n.r);
    lines.push(ex.id + ' ' + n.r.kind + (n.r.kind === 'closed' ? ' ' + n.r.orbits : ' @' + n.r.level) + ' ' + n.t + ' ms (slow ' + s.ms + ' ms)');
    if (ex.id === 'shifter') {
      // 5: progress events at most 500 ms apart, from the start and to the end; the level events are the final rows
      const ts = [0, ...n.events.filter(e => e.ev.ev === 'progress').map(e => e.t), n.t];
      let gap = 0; for (let i = 1; i < ts.length; i++) gap = Math.max(gap, ts[i] - ts[i - 1]);
      assert.ok(gap <= 500, 'shifter: the largest gap between progress events is ' + gap + ' ms');
      assert.ok(ts.length > 10, 'shifter: ' + (ts.length - 2) + ' progress events');
      const rows = n.events.filter(e => e.ev.ev === 'level').map(e => e.ev.row);
      assert.deepEqual(rows, n.r.levels, 'shifter: the level events are the final levels');
      assert.deepEqual(n.r.levels.map(x => x.new), [1, 1, 16, 75, 191, 178, 77, 12, 0]);
      assert.equal(n.r.tests, 550);
      assert.ok(n.r.testMs > 0 && n.r.testMs < n.r.ms, 'testMs ' + n.r.testMs + ' of ' + n.r.ms);
      lines.push('shifter: largest progress gap ' + gap + ' ms over ' + (ts.length - 2) + ' events');
    }
  }
  console.log('# ' + lines.join('\n# '));
  assert.deepEqual(bad, []);
});

test('2. random draws against slow.mjs (monoid and category, the page\'s default settings)', () => {
  const P = category => ({ category, maxOrbits: 3, maxDim: 2, minDim: 2, maxGens: 2, maxSupport: 2, pumpFreeGens: true, tlFreeGens: true });
  const draws = [];
  for (const category of [false, true]) {
    let seed = 1, got = 0;
    while (got < 15 && seed < 400) {
      let e = null; try { e = Random.randomExample(seed++, P(category)); } catch (err) { e = null; }
      if (e && e.built && !e.trivial && !e.genTL && !e.genPump) { draws.push({ category, seed: e.seed, dsl: e.dsl }); got++; }
    }
  }
  assert.equal(draws.length, 30);
  let compared = 0, prefix = 0;
  const bad = [], kinds = {};
  for (const d of draws) {
    const name = (d.category ? 'category' : 'monoid') + ' seed ' + d.seed;
    const n = naiveRun(d.dsl, { ms: DRAW_MS, onTest });
    const s = slowRun(d.dsl, { ms: DRAW_MS });
    if (n.r.kind === 'error') bad.push(name + ': naive error ' + n.r.reason);
    if (n.r.kind === 'trap' || n.r.kind === 'leak') checkHit(name, n.ctx, n.r);
    if (s.kind !== 'open' && n.r.kind !== 'open') {
      compared++;
      kinds[n.r.kind] = (kinds[n.r.kind] || 0) + 1;
      const diff = compare(n.r, s);
      if (diff) bad.push(name + ': ' + diff);
    } else {
      // both stopped by a limit: their complete levels agree as far as both got
      const a = n.r.levels.map(x => x.new), b = s.levels, k = Math.min(a.length, b.length);
      if (JSON.stringify(a.slice(0, k)) !== JSON.stringify(b.slice(0, k))) bad.push(name + ': levels ' + JSON.stringify(a) + ' vs ' + JSON.stringify(b));
      prefix++;
    }
  }
  console.log('# random draws: ' + compared + ' of ' + draws.length + ' compared ' + JSON.stringify(kinds) + '; ' + prefix + ' undecided, their levels agree as far as both got');
  assert.ok(compared >= 20, 'only ' + compared + ' draws compared');
  assert.deepEqual(bad, []);
});

test('3, 3a. every trap or leak: Definition 5 and both checks; the ticking search = Nom.isTrapSearch', () => {
  assert.ok(hits.n >= 20, hits.n + ' hits');
  assert.deepEqual(hits.bad, []);
  assert.ok(search.compared >= 700, search.compared + ' searches compared');
  assert.deepEqual(search.bad.slice(0, 5), []);
  console.log('# ' + hits.n + ' traps and leaks checked; ' + search.compared + ' searches compared');
});

test('4. limits: memory and records end the run open, with the reason', () => {
  const dsl = Examples.find(e => e.id === 'shifter').dsl;
  const a = naiveRun(dsl, { limits: { memory: 1 } }).r;
  assert.equal(a.kind, 'open');
  assert.match(a.reason, /^not finished within the limit: more than 1 MB of data \(estimated\)$/);
  assert.ok(a.orbits < 551, a.orbits + ' orbits');
  const b = naiveRun(dsl, { limits: { memory: 200, storeRecords: 100 } }).r;
  assert.equal(b.kind, 'open');
  assert.match(b.reason, /^not finished within the limit: more than 100 orbit records in one store/);
  assert.ok(b.orbits <= 101 && b.levels.length >= 2, b.orbits + ' orbits');
  const c = naiveRun(dsl, { ms: 300 }).r;
  assert.equal(c.kind, 'open');
  assert.equal(c.reason, 'not finished within the limit: time');
});

// a stub `self` for Naive.workerMain: posted messages are structured-cloned, as a real worker's are
function stub() {
  const out = [], t0 = Date.now();
  const self = { postMessage: m => out.push(Object.assign({ at: Date.now() - t0 }, structuredClone(m))), onmessage: null };
  Naive.workerMain(self);
  return { self, out, send: data => self.onmessage({ data }), t0 };
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function until(f, ms) { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) return false; await sleep(20); } return true; }

test('6. the worker protocol: start, stop (paused at once, then silence), resume, done; a certificate posted inline', async () => {
  const dsl = Examples.find(e => e.id === 'shifter').dsl;
  const w = stub();
  w.send({ cmd: 'start', dsl });
  assert.equal(w.out[0].type, 'started');
  assert.deepEqual(w.out[0].info, { gens: 1, objects: 1 });
  await sleep(1000);
  const tStop = Date.now();
  w.send({ cmd: 'stop' });
  assert.ok(await until(() => w.out.some(m => m.type === 'paused'), 500), 'paused within 500 ms');
  const paused = w.out.find(m => m.type === 'paused');
  assert.ok(Date.now() - tStop < 500);
  assert.ok(paused.p && paused.p.level >= 1 && paused.p.orbits >= 1, JSON.stringify(paused.p));
  const nAfter = w.out.length;
  await sleep(1000);
  assert.equal(w.out.length, nAfter, 'nothing posted in the second after paused: ' + w.out.slice(nAfter).map(m => m.type).join());
  w.send({ cmd: 'resume' });
  assert.ok(await until(() => w.out.some(m => m.type === 'done' || m.type === 'error'), 60000), 'done within 60 s');
  const done = w.out.find(m => m.type === 'done');
  assert.ok(done, JSON.stringify(w.out.filter(m => m.type === 'error')));
  assert.equal(done.r.kind, 'closed');
  assert.equal(done.r.orbits, 551);
  const rows = w.out.filter(m => m.type === 'level').map(m => m.row);
  assert.deepEqual(rows, done.r.levels);
  const prog = w.out.filter(m => m.type === 'progress');
  assert.ok(prog.length > 10 && prog.every(m => m.p && Number.isFinite(m.p.ms)), prog.length + ' progress messages');
  // a trap: the posted certificate carries its rows and its full word; nothing refers back to the worker
  const v = stub();
  v.send({ cmd: 'start', dsl: Examples.find(e => e.id === 'tab').dsl });
  assert.ok(await until(() => v.out.some(m => m.type === 'done' || m.type === 'error'), 10000));
  const r = v.out.find(m => m.type === 'done').r;
  assert.ok(r.kind === 'trap' || r.kind === 'leak', r.kind);
  assert.equal(r.level, 3);
  const ci = r.cert;
  assert.ok(Array.isArray(ci.morph.rows) && ci.morph.rows.length > 0, 'morph.rows');
  assert.ok(!('rowsRef' in ci.morph), 'no rowsRef');
  assert.equal(typeof ci.wordInput.full, 'string');
  assert.equal(ci.wordInput.len, 3);
  assert.ok(typeof ci.x === 'string' && Array.isArray(ci.A), JSON.stringify({ x: ci.x, A: ci.A }));
  assert.ok(r.checks.recheck.ok && r.checks.concrete.ok);
  if (r.also) assert.ok(typeof r.also.x === 'string' && Array.isArray(r.also.A));
});
