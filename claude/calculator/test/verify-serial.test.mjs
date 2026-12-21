// test/verify-serial.test.mjs — the re-check (verify.js) and the worker loop (serial.js).
//   * Verify.trapLeak accepts the engine's certificates and rejects tampered ones (wrong x,
//     wrong A, a table that is not the word's composite);
//   * object names: a declared parameter outside the least support prints as _ (category seed 25);
//   * Verify.closed accepts the engine's orbit lists and rejects a list with an orbit removed or
//     repeated; its keys tell an inclusion A(a) → B(a) from the identity of A(a) (category seed 56);
//   * the worker (Serial.workerMain with a fake `self`): load, then Next posts exactly one step;
//     Run to the end posts every step, then done with the verdict; detail answers with rows;
//     every light example runs to the end through the worker, each message survives
//     structuredClone (as postMessage), and the verdict and the number of steps are the engine's;
//     on sec4, progress reports come at most every 250 ms (+ slack) and Stop ends the run at once
//     (no step afterwards), Next resumes it; a step past its budget posts paused, continue resumes.
// Run: node --test test/verify-serial.test.mjs      (about 15 s)
import test from 'node:test';
import assert from 'node:assert/strict';
import { Examples, ctxOf, runToEnd, Verify, Serial, Engine, Obj as O, Random } from './load.mjs';

const ex = id => Examples.find(e => e.id === id);
function certOf(id) {
  const ctx = ctxOf(ex(id).dsl, { noVerify: true });
  runToEnd(ctx);
  const c = ctx.result.cert, R = ctx.R;
  return { ctx, cj: { label: c.label, F: c.m.F, src: O.instance(R, c.m.src).W, tgt: O.instance(R, c.m.tgt).W, x: c.x, A: c.A, word: null }, c };
}
const run = gen => { let r; do r = gen.next(); while (!r.done); return r.value; };

test('Verify.trapLeak: the engine\'s certificates pass; tampered ones fail', () => {
  for (const id of ['del', 'swap', 'tab', 'lift1', 'lift2']) {
    const { ctx, cj, c } = certOf(id);
    cj.word = Engine.inputLetters(ctx, c.word, 1000);
    const ok = run(Verify.trapLeak(ctx.built, cj));
    assert.equal(ok.ok, true, id + ': ' + JSON.stringify(ok.items.filter(i => i.ok === false)));
    // x moved to a point that f fixes: Definition 5 fails
    const bad = Object.assign({}, cj, { x: { o: cj.x.o, t: cj.x.t.map(a => a + 500) } });
    const r1 = run(Verify.trapLeak(ctx.built, bad));
    if (id !== 'lift2') assert.equal(r1.ok, false, id + ': a fixed point is no witness');
    // the table of another morphism: check 3 fails
    const other = Object.assign({}, cj, { F: cj.src });
    const r2 = run(Verify.trapLeak(ctx.built, other));
    assert.equal(r2.ok, false, id + ': the identity table is not the word\'s composite');
    assert.ok(r2.items.some(i => /^3\./.test(i.label) && i.ok === false));
  }
});

test('Verify.closed: the engine\'s lists pass; a list with an orbit removed or repeated fails', () => {
  for (const id of ['const', 'h', 'gabc', 'se', 'binom', 'nonstrong']) {
    const ctx = ctxOf(ex(id).dsl);
    runToEnd(ctx);
    assert.equal(ctx.checks.recheck.ok, true, id);
    const R = ctx.R;
    const orbits = ctx.result.store.reps.map(r => ({ F: r.m.F, src: O.instance(R, r.m.src).W, tgt: O.instance(R, r.m.tgt).W, word: [] }));
    // words are not needed for 1, 2, 4: drop the last non-identity orbit
    const k = ctx.result.store.reps.findIndex(r => r.word.length > 0);
    if (k >= 0) {
      const less = orbits.filter((_, i) => i !== k).map(o => Object.assign({}, o, { word: [] }));
      const r = run(Verify.closed(ctx.built, less));
      assert.equal(r.items[1].ok, false, id + ': M · Σ ⊄ M once an orbit is removed');
    }
    const more = orbits.concat([orbits[0]]);
    const r2 = run(Verify.closed(ctx.built, more));
    assert.equal(r2.items[3].ok, false, id + ': a repeated orbit is found');
  }
});

test('Verify keys: the inclusion A(a) → B(a) and the identity of A(a) are different orbits (category seed 56)', () => {
  const ex56 = Random.randomExample(56, { category: true, maxOrbits: 3, maxDim: 2, maxGens: 2, maxSupport: 2, tlFreeGens: true });
  const ctx = ctxOf(ex56.dsl);
  const v = runToEnd(ctx);
  assert.equal(v.verdict, 'closed');
  assert.equal(v.closed.count, 3);
  assert.equal(ctx.checks.recheck.ok, true);
});

test('object names: a declared parameter outside the least support of the set is left out (category seed 25: A_{a} is equivariant, so it prints as A)', () => {
  const d = Random.randomExample(25, { category: true, maxOrbits: 3, maxDim: 2, maxGens: 2, maxSupport: 2, tlFreeGens: true });
  const ctx = ctxOf(d.dsl);
  const recs = [];
  runToEnd(ctx, { budgetMs: 1500, onEvent: ev => { if (ev.ev === 'step') recs.push(JSON.stringify(Serial.stepData(ctx, ev.step))); if (ev.ev === 'progress') recs.push(JSON.stringify(Serial.progressData(ev.info))); } });
  assert.ok(recs.length > 5);
  assert.ok(recs.every(r => !/NaN/.test(r)), 'no NaN in a name');
  assert.ok(recs.some(r => r.includes('"A"') || r.includes('A →') || r.includes('→ A')), 'A by its name alone');
  assert.ok(recs.every(r => !r.includes('A_{') && !r.includes('A(')), 'never A_{a}, nor the old A(_)');
});

// ---------------------------------------------------------------- the worker
function worker() {
  const msgs = [];
  const self = { postMessage: m => { structuredClone(m); JSON.stringify(m); msgs.push(Object.assign({ at: Date.now() }, m)); } };   // as postMessage would clone it
  Serial.workerMain(self);
  const send = m => self.onmessage({ data: m });
  const wait = (pred, ms = 30000) => new Promise((res, rej) => { const t0 = Date.now(); const t = setInterval(() => { if (pred()) { clearInterval(t); res(); } else if (Date.now() - t0 > ms) { clearInterval(t); rej(new Error('timeout')); } }, 5); });
  const count = type => msgs.filter(m => m.type === type).length;
  return { msgs, send, wait, count };
}

test('worker: Next posts exactly one step; Run to the end posts the rest and done with the verdict; detail answers', async () => {
  const W = worker();
  W.send({ cmd: 'load', dsl: ex('tab').dsl });
  await W.wait(() => W.count('loaded'));
  W.send({ cmd: 'next', budget: 20000 });
  await W.wait(() => W.count('step') === 1);
  await new Promise(r => setTimeout(r, 300));
  assert.equal(W.count('step'), 1, 'one step only');
  W.send({ cmd: 'next', budget: 20000 });
  await W.wait(() => W.count('step') === 2);
  await new Promise(r => setTimeout(r, 300));
  assert.equal(W.count('step'), 2);
  W.send({ cmd: 'run', budget: 1e13 });
  await W.wait(() => W.count('done'));
  const steps = W.msgs.filter(m => m.type === 'step').map(m => m.step);
  assert.deepEqual(steps.map(s => s.i), steps.map((_, i) => i), 'steps in order, none lost or repeated');
  assert.equal(steps[steps.length - 1].kind, 'verify');
  const done = W.msgs.find(m => m.type === 'done');
  assert.equal(done.verdict.verdict, 'trap');
  assert.ok(done.verdict.cert && done.verdict.cert.wordInput.len === 4);
  const ref = done.verdict.cert.morph.rowsRef;
  W.send({ cmd: 'detail', ref });
  const d = W.msgs[W.msgs.length - 1];
  assert.equal(d.type, 'detail');
  assert.ok(d.data.rows.length >= 2 && d.data.wordLen === 4);
  // the last node records are final
  const last = new Map(); for (const m of W.msgs) if (m.type === 'node') last.set(m.node.id, m.node);
  assert.ok([...last.values()].every(n => n.status !== 'running'), 'no node is left running');
});

test('worker: every light example runs to the end through Serial; every message clones; the verdict and the step count are the library\'s', async () => {
  for (const e of Examples) {
    if (e.heavy) continue;
    const W = worker();
    W.send({ cmd: 'load', dsl: e.dsl });
    await W.wait(() => W.count('loaded'));
    W.send({ cmd: 'run', budget: 1e13 });
    await W.wait(() => W.count('done') || W.count('error'));
    assert.equal(W.count('error'), 0, e.id);
    const done = W.msgs.find(m => m.type === 'done');
    assert.equal(done.verdict.verdict, e.verdict, e.id);
    const ctx = ctxOf(e.dsl); runToEnd(ctx);
    assert.equal(W.count('step'), ctx.steps.length, e.id + ': every step posted once');
    const kinds = new Set(W.msgs.filter(m => m.type === 'step').map(m => m.step.kind));
    assert.ok(kinds.has('verdict') && kinds.has('verify'), e.id);
  }
});

test('worker: progress at most every 250 ms while computing; Stop stops at once; Next resumes; a long step pauses and continue resumes', async () => {
  const W = worker();
  W.send({ cmd: 'load', dsl: ex('sec4').dsl });
  await W.wait(() => W.count('loaded'));
  W.send({ cmd: 'run', budget: 1e13 });
  await new Promise(r => setTimeout(r, 3000));
  const prog = W.msgs.filter(m => m.type === 'progress');
  assert.ok(prog.length >= 5, 'progress reports: ' + prog.length);
  for (let i = 1; i < prog.length; i++) assert.ok(prog[i].at - prog[i - 1].at >= 240, 'not more often than every 250 ms');
  const info = prog[prog.length - 1].info;
  assert.ok(info.proc && info.path && info.counts && info.counts.compositions !== undefined);
  const t0 = Date.now();
  W.send({ cmd: 'stop' });
  const stopped = W.msgs[W.msgs.length - 1];
  assert.equal(stopped.type, 'paused'); assert.equal(stopped.stopped, true);
  const n = W.count('step');
  await new Promise(r => setTimeout(r, 1000));
  assert.equal(W.count('step'), n, 'no step after Stop');
  assert.ok(Date.now() - t0 < 1500);
  W.send({ cmd: 'next', budget: 300 });
  await W.wait(() => W.count('step') > n || W.msgs[W.msgs.length - 1].type === 'paused' && W.msgs[W.msgs.length - 1].at > t0 + 1000, 30000);
  const last = W.msgs[W.msgs.length - 1];
  if (last.type === 'paused') {
    assert.ok(!last.stopped, 'a budget pause');
    W.send({ cmd: 'continue', budget: 60000 });
    await W.wait(() => W.count('step') > n, 60000);
  }
  assert.equal(W.count('step'), n + 1, 'Next resumed and stopped after one step');
  W.send({ cmd: 'stop' });
});

test('worker: batch rows', async () => {
  const W = worker();
  W.send({ cmd: 'batch', seed: 1, count: 4, budget: 3000, params: { category: false, maxOrbits: 3, maxDim: 2, maxGens: 2, maxSupport: 2, tlFreeGens: true } });
  await W.wait(() => W.count('batchdone'), 60000);
  const rows = W.msgs.filter(m => m.type === 'row').map(m => m.row);
  assert.equal(rows.length, 4);
  for (const r of rows) {
    assert.ok(['closed', 'trap', 'leak', 'open', 'error'].includes(r.result));
    assert.notEqual(r.result, 'error', r.err);
    if (r.result === 'trap' || r.result === 'leak') assert.ok(r.recheck === true && r.concrete === true && r.depth >= 0);
    if (r.result === 'closed') assert.ok(r.recheck === true && r.count > 0);
  }
});
