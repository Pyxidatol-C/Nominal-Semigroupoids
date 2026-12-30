// test/naive.test.mjs — the naive saturation (src/naive.js, round5.md) against test/slow.mjs, the slow algorithm on the
// frozen old engine (test/oracle; it shares no code with naive.js). slow.mjs looks for MT26's traps and leaks, which are
// exiles, so an exile may come at an earlier level, but not at a later one.
//   1. every library example (the page's and MT26's): the answer recorded in the library; closed with the same count and
//      levels as slow.mjs, or an exile where slow.mjs finds a trap or leak, at its level or before
//   2. random draws (seeds from 1, monoid and category, the page's default settings, draws whose generators exile a
//      point skipped, as on the page): compared where slow.mjs is decisive and the naive run ends in time
//   3. every exile: Definition 4 holds at the freshened x; the re-check and the concrete check pass
//   3a. exileSearch (the ticking copy) = Nom.isExileSearch on every endomorphism tested in 1 and 2 (the first 2,000), and
//      a trap or leak (Nom.isTrapSearch) is an exile
//   3b. Nom.isExileSearch against brute force with concrete.js: all S and x over the atoms of a random generator
//   4. limits: the shifter with memory 1 MB, and with 100 records, ends open with the limit's reason
//   5. progress on the shifter: events at most 500 ms apart (from the start and to the end too); the level rows
//   6. the worker protocol through a stub self: stop, paused, no progress after it, resume, done; the posted
//      certificate has its rows inline
//   7. the calculator (round 4): every record's word typed back lands in its record; random words equal their
//      record's word renamed; its errors; the worker's orbits, rows and eval after done, none after a limit
//   (8. the zoo: zoo.test.mjs, zoo-answers.test.mjs and zoo-draw.test.mjs)
// Limits are modest (memory 200 MB estimated; deadlines of a few seconds). Run:
//   NODE_OPTIONS=--max-old-space-size=2048 node --test --test-concurrency=1 test/naive.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { Core as C, DSL, Engine as E, Nom as N, Obj as O, Concrete as K, Examples, Library, Random, tryRequire } from './load.mjs';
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
// 3a: the ticking search against Nom.isExileSearch, and the traps and leaks, on the first 2,000 tested endomorphisms
const search = { compared: 0, traps: 0, bad: [] };
const key = w => w ? JSON.stringify({ o: w.x.o, t: w.x.t, S: w.S }) : null;
function onTest(ctx, m, s) {
  if (search.compared >= 2000) return;
  search.compared++;
  const ref = N.isExileSearch(ctx.R, m), tl = N.isTrapSearch(ctx.R, m);
  if (key(ref) !== key(s)) search.bad.push({ ref: key(ref), got: key(s) });
  if (tl.trap || tl.leak) { search.traps++; if (!s) search.bad.push({ trapOrLeak: true, exile: false }); }
}
// 3: a hit's witness and checks
const hits = { n: 0, bad: [] };
function checkHit(name, ctx, r) {
  hits.n++;
  const c = r.cert, d4 = N.exileAt(ctx.R, c.m, c.x, c.S).ok;
  if (!d4 || !r.checks.recheck.ok || !r.checks.concrete.ok) hits.bad.push({ name, d4, recheck: r.checks.recheck.ok, concrete: r.checks.concrete.ok });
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
    if (r.kind !== 'exile') return 'naive ' + r.kind + ', slow ' + s.tl;
    if (r.level > s.len) return 'level ' + r.level + ' > ' + s.len;
    if (JSON.stringify(lv) !== JSON.stringify(s.levels.slice(0, lv.length))) return 'levels ' + JSON.stringify(lv) + ' ≠ ' + JSON.stringify(s.levels);
    return null;
  }
  return 'slow is not decisive';
}

test('1, 5. every library example: the recorded answer, and slow.mjs; progress on the shifter', () => {
  assert.ok(Naive, 'src/naive.js loads');
  const bad = [], lines = [];
  for (const ex of [...Library, ...Examples]) {
    const n = naiveRun(ex.dsl, { onTest });
    const s = slowRun(ex.dsl, { ms: 30000, maxLen: 16 });
    const d = compare(n.r, s);
    if (d) bad.push(ex.id + ': ' + d);
    if (ex.verdict === 'closed' ? n.r.kind !== 'closed' || n.r.orbits !== ex.count : n.r.kind !== 'exile' || (ex.level && n.r.level !== ex.level))
      bad.push(ex.id + ': naive ' + n.r.kind + ' ' + n.r.orbits + ' @' + n.r.level + ', the library ' + ex.verdict + ' ' + (ex.count || ex.level));
    if (n.r.kind === 'exile') checkHit(ex.id, n.ctx, n.r);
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
  const P = category => ({ category, maxOrbits: 3, maxDim: 2, minDim: 2, maxGens: 2, maxSupport: 2, exileFreeGens: true });
  const draws = [];
  for (const category of [false, true]) {
    let seed = 1, got = 0;
    while (got < 15 && seed < 400) {
      let e = null; try { e = Random.randomExample(seed++, P(category)); } catch (err) { e = null; }
      if (e && e.built && !e.trivial && !e.genExile) { draws.push({ category, seed: e.seed, dsl: e.dsl }); got++; }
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
    if (n.r.kind === 'exile') checkHit(name, n.ctx, n.r);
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

test('3, 3a. every exile: Definition 4 and both checks; the ticking search = Nom.isExileSearch; traps and leaks are exiles', () => {
  assert.ok(hits.n >= 20, hits.n + ' hits');
  assert.deepEqual(hits.bad, []);
  assert.ok(search.compared >= 700, search.compared + ' searches compared');
  assert.deepEqual(search.bad.slice(0, 5), []);
  console.log('# ' + hits.n + ' exiles checked; ' + search.compared + ' searches compared, ' + search.traps + ' of them of a trap or leak');
});

test('3b. Nom.isExileSearch against brute force: every S and x over the atoms of a random generator, by concrete.js', () => {
  const n = { exile: 0, none: 0, notrap: 0 }, bad = [];
  const subsets = a => a.reduce((r, x) => r.concat(r.map(s => s.concat([x]))), [[]]);
  for (let seed = 1; seed <= 250; seed++) for (const category of [false, true]) {
    const e = Random.randomExample(seed, { category });
    if (!e.built) continue;
    const parsed = DSL.parse(e.dsl), Cc = K.load(parsed), R = O.makeRegistry(e.built.space);
    e.built.gens.forEach((g, gen) => {
      const at = W => O.typeOf(R, { shape: 'base', W: C.objLast(W) }), m = O.mk(R, g.m.f, at(g.m.src), at(g.m.tgt));
      if (!O.isLoop(m)) return;
      const atoms = parsed.gens[gen].supp.map(a => e.built.atomNames.indexOf(a) + 1), top = Math.max(0, ...atoms);
      const pts = K.pointsOver(Cc, [...atoms, ...Array.from({ length: Cc.maxDim }, (_, i) => top + i + 1)]);
      const want = subsets(atoms).some(S => pts.some(x => K.checkExile(Cc, { word: [{ gen, atoms }], x, S }).ok));
      const got = N.isExileSearch(R, m), tl = N.isTrapSearch(R, m);
      n[want ? 'exile' : 'none']++;
      if (want && !tl.trap && !tl.leak) n.notrap++;
      if (want !== !!got) bad.push({ seed, category, gen, want, got: key(got) });
    });
  }
  console.log('# brute force: ' + JSON.stringify(n) + ' (notrap: an exile that is neither a trap nor a leak)');
  assert.ok(n.exile > 50 && n.none > 50, JSON.stringify(n));
  assert.deepEqual(bad.slice(0, 5), []);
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
  // an exile: the posted certificate carries its rows and its full word; nothing refers back to the worker
  const v = stub();
  v.send({ cmd: 'start', dsl: Examples.find(e => e.id === 'tab').dsl });
  assert.ok(await until(() => v.out.some(m => m.type === 'done' || m.type === 'error'), 10000));
  const r = v.out.find(m => m.type === 'done').r;
  assert.equal(r.kind, 'exile');
  assert.equal(r.level, 3);
  const ci = r.cert;
  assert.ok(Array.isArray(ci.morph.rows) && ci.morph.rows.length > 0, 'morph.rows');
  assert.ok(!('rowsRef' in ci.morph), 'no rowsRef');
  assert.equal(typeof ci.wordInput.full, 'string');
  assert.equal(ci.wordInput.len, 3);
  assert.ok(typeof ci.x === 'string' && Array.isArray(ci.A), JSON.stringify({ x: ci.x, A: ci.A }));
  assert.ok(r.checks.recheck.ok && r.checks.concrete.ok);
});

// 7. the calculator (round 4): after a run that closes, every record's word, typed back, lands in its own record with
// the same rows; a word and the record's word renamed into its atoms (shown as equal) have the same rows; the errors
// of a word; through the worker: orbits, rows and eval after done
const USER = `orbit UPair 2 triv
orbit Atom 1
orbit T 0
object X_{a} =
  UPair(x, y)
  | Atom(x)
  | T
generator s_{a} : X_{a} -> X_{a} =
  UPair(x, y) -> UPair(y, x)
generator e_{b, c} : X -> X =
  T -> UPair(b, c)
generator p_{a} : X -> X =
  Atom(x) | x != a -> UPair(a, x)
`;
test('7. the calculator: records typed back, a word equal to its record\'s word, the errors, the worker\'s orbits, rows and eval', async () => {
  const keepRun = dsl => {
    const ctx = E.makeCtx(DSL.build(DSL.parse(dsl)), { dsl, limits: LIM });
    const keep = {};
    const it = Naive.run(ctx, ctx.input, { ms: 30000, limits: LIM, keep });
    let x; for (;;) { x = it.next(); if (x.done) break; }
    return { r: x.value, calc: Naive.calculator(ctx, keep.store, ctx.input) };
  };
  const texts = [['user', USER], ...['const', 'h', 'gabc', 'sec4', 'se', 'binom', 'nonstrong'].map(id => [id, Examples.find(e => e.id === id).dsl])];
  for (const [id, dsl] of texts) {
    const { r, calc } = keepRun(dsl);
    assert.equal(r.kind, 'closed', id);
    const L = calc.list(1000);
    assert.equal(L.total, r.orbits, id);
    assert.deepEqual(L.list.map(x => x.id), [...Array(r.orbits).keys()], id);
    for (const x of L.list) {
      assert.equal(x.level, x.word ? x.word.split(' ').length : 0, id + ' #' + x.id + ': the level is the word\'s length');
      if (!x.word) continue;
      const o = calc.evalWord(x.word);
      assert.equal(o.rec && o.rec.id, x.id, id + ': ' + x.word + ' lands in its record');
      assert.deepEqual(o.rows, calc.rowsOf(x.id), id + ': ' + x.word + ' has its record\'s rows');
    }
  }
  // the user's example: random words over a, b, c, d; each equals its record's word renamed (the same rows)
  const { calc } = keepRun(USER);
  const rnd = (s => () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648)(7);
  const pick = a => a[Math.floor(rnd() * a.length)];
  const atoms = ['a', 'b', 'c', 'd'];
  for (let i = 0; i < 150; i++) {
    const n = 1 + Math.floor(rnd() * 7);
    const w = Array.from({ length: n }, () => { const g = pick(['s', 'e', 'p', 's', 'p']); if (g === 'e') { const b = pick(atoms); return 'e_{' + b + ', ' + pick(atoms.filter(x => x !== b)) + '}'; } return rnd() < .3 ? g : g + '_{' + pick(atoms) + '}'; }).join(' ');
    const o = calc.evalWord(w);
    assert.ok(o.rec, w + ': found');
    if (o.rec.word) assert.deepEqual(calc.evalWord(o.rec.word).rows, o.rows, w + ' = ' + o.rec.word);
    else assert.ok(o.rows.every(x => x.same), w + ' = id');
  }
  assert.equal(calc.evalWord('s s').rec.word, '');
  assert.equal(calc.evalWord('e s').rec.word.replace(/s_\{\w+\}/, 's_{·}'), 's_{·} e_{c,b}');
  for (const [w, re] of [['', /type a word, e\.g\. s e/], ['q', /"q" is not a generator \(s, e, p\)/], ['s_{a, b}', /s has 1 atom: write s_\{a\}/],
    ['e_{a, a}', /must be distinct/], ['s_', /write the atoms as s_\{a\}/], ['s_{a(}', /not an atom name/]]) assert.throws(() => calc.evalWord(w), re, w);
  // a category: a letter whose source is not the target so far
  const { calc: cg } = keepRun(Examples.find(e => e.id === 'gabc').dsl);
  assert.throws(() => cg.evalWord('g g'), /ends in .* and g_\{a,b,c\} starts in/);
  // the worker: after done, orbits (the list, its total and the generators' names), rows, eval; a new start forgets them
  const v = stub();
  v.send({ cmd: 'start', dsl: Examples.find(e => e.id === 'se').dsl });
  assert.ok(await until(() => v.out.some(m => m.type === 'done' || m.type === 'error'), 10000));
  v.send({ cmd: 'orbits' });
  const ob = v.out.find(m => m.type === 'orbits');
  assert.ok(ob, 'orbits posted');
  assert.equal(ob.total, 4); assert.deepEqual(ob.names, ['s', 'e']);
  assert.deepEqual(ob.list.map(x => [x.word, x.level, x.src, x.tgt]), [['', 0, 'Q', 'Q'], ['s', 1, 'Q', 'Q'], ['e_{b,c}', 1, 'Q', 'Q'], ['s e_{b,c}', 2, 'Q', 'Q']]);
  v.send({ cmd: 'rows', id: 3 });
  const rw = v.out.find(m => m.type === 'rows');
  assert.ok(rw && rw.id === 3 && rw.rows.some(x => x.k === '⊤' && x.v === 'Pair(b, c)'), JSON.stringify(rw));
  v.send({ cmd: 'eval', word: 'e s e', seq: 7 });
  const ev = v.out.find(m => m.type === 'eval');
  assert.ok(ev && ev.seq === 7 && !ev.error && ev.r.rec.id === 3 && ev.r.word === 'e_{b,c} s e_{b,c}' && ev.r.rec.word === 's e_{c,b}', JSON.stringify(ev));
  v.send({ cmd: 'eval', word: 'x', seq: 8 });
  assert.match(v.out.filter(m => m.type === 'eval').pop().error, /"x" is not a generator/);
  // a run that ends at a limit keeps nothing
  const u = stub();
  u.send({ cmd: 'start', dsl: Examples.find(e => e.id === 'shifter').dsl, limits: { storeRecords: 100 } });
  assert.ok(await until(() => u.out.some(m => m.type === 'done' || m.type === 'error'), 20000));
  assert.equal(u.out.find(m => m.type === 'done').r.kind, 'open');
  u.send({ cmd: 'eval', word: 'q', seq: 1 });
  assert.equal(u.out.filter(m => m.type === 'eval').pop().error, 'no run to look in');
});
