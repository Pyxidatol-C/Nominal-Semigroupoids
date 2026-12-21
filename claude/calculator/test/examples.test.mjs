// test/examples.test.mjs — milestones E-2, E-3: every light library example to the end.
//   * the verdict, and the count or the certificate, against design §5 (examples.js);
//   * the path: the sections of the nodes in creation order, and the step that made the certificate;
//   * the stops of Lemma 21 (K, or E_{k+1} = E_k flagged "not in the text") and K;
//   * Claim 12's N where §5 gives it (del 4, swap 8, se 16) and sec4's first GC call
//     (M' = 5398, N' = 9, N_Δ = 5, N = 205,115);
//   * Lemma 14 and Claim 11's intermediate values for tab, lift1, lift2 (§5); Claim 11's remaining
//     case with φ_1 not canonical, then Lemma 14 (random draws monoid 547, category 443);
//   * the re-check passes, and the concrete check passes for every trap or leak;
//   * every step and node record goes through Serial as JSON (brief ≤ 40, known reads keys);
//   * in the harness only: every node's Closed list is closed under that node's generators,
//     contains the identities, and each record's word composes to its morphism.
// Run: node --test test/examples.test.mjs        (about 20 s)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import v8 from 'node:v8';
import { Examples, ctxOf, runToEnd, Engine, Obj as O, Nom as N, Core as C, Serial, Random } from './load.mjs';

const ex = id => Examples.find(e => e.id === id);
const times = {};
function run(id, budgetMs) {
  const t0 = Date.now();
  const ctx = ctxOf(ex(id).dsl);
  let peak = 0;
  const v = runToEnd(ctx, { budgetMs: budgetMs || 60000, onEvent: () => { const h = v8.getHeapStatistics().used_heap_size; if (h > peak) peak = h; } });
  times[id] = { ms: Date.now() - t0, peakHeapMB: Math.round(peak / 1048576), verdict: v.verdict };
  return { ctx, v };
}
const stepsOf = (ctx, kind) => ctx.steps.filter(s => s.kind === kind);
const secs = ctx => ctx.nodes.map(n => n.sec).join(' ');
const ptStr = (ctx, p) => C.render(ctx.space, p, Engine.atomLabels(ctx, 40));
const wordLabels = (ctx, w) => w.map(l => ctx.input.gens[l.g].label).join(' ');

// the harness check of a node's Closed list
function checkClosed(ctx, node) {
  const R = ctx.R, G = node.G, M = node.store;
  const prepend = node.kind === 'gc';
  for (const X of N.objectsOf(R, G)) assert.ok(O.lookup(R, M, O.identity(R, X)), `node ${node.id} (${node.label}): the identity of an object is in the list`);
  for (const rec of M.reps) for (const g of G.gens) {
    const places = prepend ? O.placementsBefore(R, g.m, rec.m.src, rec.m.U) : O.placementsAfter(R, g.m, rec.m.tgt, rec.m.U);
    for (const phi of places) {
      const gp = O.renameM(R, g.m, phi);
      const h = prepend ? O.composeM(R, gp, rec.m) : O.composeM(R, rec.m, gp);
      assert.ok(O.lookup(R, M, h), `node ${node.id} (${node.label}): a composite with a generator lies in the list`);
    }
  }
  for (const rec of M.reps) {
    if (!rec.word.length) { assert.ok(O.isId(R, rec.m), `node ${node.id}: an empty word stands for an identity`); continue; }
    const c = O.composeWord(R, G, rec.word);
    assert.ok(c.ok, `node ${node.id}: the word composes`);
    assert.equal(O.normM(R, c.M).key, rec.key, `node ${node.id}: the word's composite lies in the record's orbit`);
  }
}
function checkAllClosed(ctx) {
  let n = 0;
  for (const node of ctx.nodes) if (node.status === 'closed' && node.store) { checkClosed(ctx, node); n++; }
  return n;
}
// Appendix B keys
const READS = new Set(['L1', 'D2', 'GenOrb', 'GenSet', 'D3', 'LemD3', 'D4', 'FixL', 'D5', 'L6', 'TrL', 'T7', 'base', 'D8', 'L9', 'can', 'sec41', 'C10', 'C11', 'C12', 'L13', 'semi', 'L14', 'T15',
  'top', 'C16', 'C17', 'dag', 'C18', 'L19', 'C20', 'L21', 'T22', 'L23a', 'L23b', 'L23c', 'T24', 'sec7', 'C25', 'C26', 'T27']);
function checkSerial(ctx) {
  for (const n of ctx.nodes) { const r = Serial.nodeData(ctx, n); assert.deepEqual(JSON.parse(JSON.stringify(r)), r); }
  for (const s of ctx.steps) {
    const r = Serial.stepData(ctx, s);
    const j = JSON.stringify(r);
    assert.ok(j.length < 2e6, 'a step record stays below 2 MB');
    assert.ok(r.brief.length <= 40, 'brief ≤ 40 characters: ' + r.brief);
    for (const k of r.reads) assert.ok(READS.has(k), 'reads key ' + k + ' is in Appendix B');
    assert.ok(!/"\$[a-z]/.test(j), 'no engine wrapper left in ' + s.kind);
  }
  const anyRef = JSON.stringify(Serial.stepData(ctx, ctx.steps[0])).match(/"rowsRef":(\{[^}]*\})/);
  const d = Serial.detail(ctx, JSON.parse(anyRef[1]));
  assert.ok(d.rows.length > 0 && typeof d.word === 'string', 'a detail has rows and the input word');
}
function checkChecks(ctx, v) {
  assert.ok(ctx.checks, 'the checks ran');
  assert.equal(ctx.checks.recheck.ok, true, 'the re-check passes: ' + JSON.stringify(ctx.checks.recheck.items.filter(i => i.ok === false)));
  if (v.verdict === 'trap' || v.verdict === 'leak') assert.equal(ctx.checks.concrete.ok, true, 'the concrete check passes');
  const last = ctx.steps[ctx.steps.length - 1];
  assert.equal(last.kind, 'verify');
  assert.equal(last.status, 'ok');
}

// the last '§3' of se, binom, nonstrong is SOLVE(Γ') with Γ' = ∅ (design §1.5: a one-step base case)
const CLOSED = { const: '§7 §3', h: '§7 §3', gabc: '§3', se: '§7 §6 §5 §4 §3 §4 §3 §3', binom: '§7 §6 §5 §3', nonstrong: '§7 §6 §5 §4 §3 §3' };
for (const id of ['const', 'h', 'gabc', 'binom', 'se', 'nonstrong']) {
  test(`${id}: ${ex(id).expect}`, () => {
    const { ctx, v } = run(id);
    assert.equal(v.verdict, 'closed');
    assert.equal(v.closed.count, ex(id).count, 'the number of orbits of ⟨Σ⟩ compared with design §5');
    assert.equal(secs(ctx), CLOSED[id], 'the sections of the nodes, in creation order');
    const s = ex(id).strong;
    const strong = ctx.nodes.filter(n => n.kind === 'strong');
    if (s) {
      assert.equal(strong.length, 1);
      assert.equal(stepsOf(ctx, 'dagger')[0].data.K, String(s.K), 'K compared with §5');
      assert.equal(strong[0].stop, s.stop === 'D1' ? 'stable' : s.stop, 'the stop compared with §5');
      if (s.k !== undefined) assert.equal(strong[0].rounds, s.k + 1, 'the round of the stop');
      const cuts = stepsOf(ctx, 'cut');
      const last = cuts[cuts.length - 1];
      if (strong[0].stop === 'stable') assert.equal(last.notInText, Engine.NOT_IN_TEXT_D1, 'the D1 stop is flagged with the design text');
      else assert.equal(last.notInText, undefined, 'the text\'s stop is not flagged');
    }
    if (ex(id).gc0 && ex(id).gc0.N) for (const st of stepsOf(ctx, 'claim12')) assert.equal(st.data.N, ex(id).gc0.N, "Claim 12's N");
    assert.ok(checkAllClosed(ctx) >= 1);
    checkChecks(ctx, v);
    checkSerial(ctx);
  });
}

// certificates: [verdict, sections, the producing step 'kind:detail', x, A, word labels, Claim 12's N]
const TL = {
  del: ['leak', '§7 §6 §5 §4 §3', 'lemma14:1', 'Atom(a)', [], 'del', 4],
  swap: ['trap', '§7 §6 §5 §4 §3', 'lemma14:1', 'Atom(a)', [], 't', 8],
  delconst: ['leak', '§7 §6 §5 §4 §3', 'lemma14:1', 'Atom(a)', [], 'del', 4],
  tab: ['trap', '§7 §6 §5 §4 §3', 'lemma14:2', null, null, 't t t t', null],
  lift1: ['leak', '§7 §6 §5 §4 §7 §6 §5 §4 §3', 'claim11:transfer', 'Atom(a)', [], 'd', 4],
  lift2: ['trap', '§7 §6 §5 §4 §7 §6 §5 §4 §3', 'claim11:remaining', null, null, 'd d', 4],
};
for (const id of Object.keys(TL)) {
  const [verdict, sections, maker, x, A, labels, N0] = TL[id];
  test(`${id}: ${ex(id).expect}`, () => {
    const { ctx, v } = run(id);
    assert.equal(v.verdict, verdict, 'the verdict compared with §5');
    assert.equal(secs(ctx), sections, 'the sections of the nodes, in creation order');
    const c = ctx.result.cert;
    const st = ctx.steps[c.step];
    const mk = st.kind + ':' + (st.kind === 'lemma14' ? st.data.step : st.data.case);
    assert.equal(mk, maker, 'the step that made the certificate');
    if (x !== null) assert.equal(ptStr(ctx, c.x), x, 'the witness x');
    if (A !== null) assert.deepEqual(c.A, A, 'the witness A');
    assert.equal(wordLabels(ctx, c.word), labels, 'the word over the input');
    if (N0 !== null) assert.equal(stepsOf(ctx, 'claim12')[0].data.N, N0, "Claim 12's N compared with §5");
    if (id === 'delconst') assert.equal(stepsOf(ctx, 'gamma').length, 0, 'TOP raises before Γ is built');
    checkAllClosed(ctx);
    checkChecks(ctx, v);
    checkSerial(ctx);
  });
}

test('tab: Lemma 14 Step 2 as in §5 (up to renaming): β one atom, π a transposition, e = 2, |B| = 1, y_0 g_B = x, ψ of 4 letters, then Step 1: trap', () => {
  const { ctx } = run('tab');
  const d = stepsOf(ctx, 'lemma14')[0].data;
  assert.equal(d.step, 2);
  assert.match(d.beta, /^(\w) ↦ (\w)$/);
  assert.match(d.pi, /^\((\w) (\w)\)$/);
  assert.equal(d.e, 2);
  assert.equal(d.gLen, 2, 'g = φ^π, one copy of φ\'s 2 letters');
  assert.equal(d.B.$a.length, 1);
  assert.equal(ptStr(ctx, d.y0gB.$p), ptStr(ctx, d.x.$p), 'y_0 g_B compared with x: equal');
  assert.equal(d.psi.$w.length, 4);
  assert.equal(d.generic, true);
  assert.equal(d.label, 'trap');
  const c = ctx.result.cert;
  assert.equal(c.A.length, 1);
  assert.ok(c.x.t.every(a => !c.A.includes(a)), 'x has its atom outside A');
});

test('lift2: Claim 11 remaining case as in §5: i = n = 1, A = ∅, |A_+| = 2, π one swap, φ_1 and g canonical, facts (i)–(vi) ✓', () => {
  const { ctx } = run('lift2');
  const d = stepsOf(ctx, 'claim11')[0].data;
  assert.equal(d.case, 'remaining');
  assert.equal(d.i, 1);
  assert.equal(d.preimages.length, 1, 'n = 1');
  assert.deepEqual(d.in.$cert.A, []);
  assert.equal(d.Aplus.$a.length, 2);
  assert.match(d.pi, /^\((\w) (\w)\)$/);
  assert.equal(d.phi1.canonical, true);
  assert.equal(d.g.canonical, true);
  assert.ok(d.facts.length >= 9 && d.facts.every(f => f.ok), 'every fact ✓');
  assert.ok(d.trace[1].exits && !d.trace[0].exits, 'x_1 ∈ #_{supp Z} X_1');
});

test('lift1: Claim 11 Transfer case: no exit in the trace; the inner leak comes from Lemma 14 at ⊥₂', () => {
  const { ctx } = run('lift1');
  const d = stepsOf(ctx, 'claim11')[0].data;
  assert.equal(d.case, 'transfer');
  assert.ok(d.trace.every(t => !t.exits));
  const gcs = ctx.nodes.filter(n => n.kind === 'gc');
  assert.deepEqual(gcs.map(n => n.bot), ['⊥₁', '⊥₂']);
});

// Claim 11's remaining case where φ_1 is not canonical (the CAN? failure goes to Lemma 14): no library
// example reaches it; random draws found by a coverage scan of seeds 1–700 (UI defaults)
for (const [kind, seed, label, sections, also] of [['monoid', 547, 'trap', '§7 §6 §5 §4 §7 §6 §5 §4 §3', []], ['category', 443, 'leak', '§7 §6 §5 §4 §7 §7 §6 §5 §4 §3', ['claim25']]]) {
  test(`${kind} seed ${seed}: Claim 11 remaining case, φ_1 not canonical → Lemma 14 Step 1 → ${label}`, () => {
    const dr = Random.randomExample(seed, { category: kind === 'category', maxOrbits: 3, maxDim: 2, maxGens: 2, maxSupport: 2, tlFreeGens: true });
    const ctx = ctxOf(dr.dsl);
    const v = runToEnd(ctx, { budgetMs: 20000 });
    assert.equal(v.verdict, label);
    assert.equal(secs(ctx), sections);
    const c11 = stepsOf(ctx, 'claim11');
    assert.equal(c11.length, 1);
    assert.equal(c11[0].data.case, 'remaining');
    assert.equal(c11[0].status, 'ok', 'CAN? failed: the step hands over to Lemma 14');
    const l14 = stepsOf(ctx, 'lemma14');
    assert.equal(l14[l14.length - 1].i, c11[0].i + 1, 'Lemma 14 follows at once');
    assert.equal(l14[l14.length - 1].data.step, 1);
    for (const k of also) assert.ok(stepsOf(ctx, k).length > 0, k);
    checkChecks(ctx, v);
    checkSerial(ctx);
  });
}

test('sec4: the first GC call of round 0 gives M\' = 5398, N\' = 9, N_Δ = 5, N = 205,115', () => {
  const ctx = ctxOf(ex('sec4').dsl);
  let claim = null, sat = null, gc = null;
  const it = Engine.run(ctx);
  for (;;) {
    const r = it.next(); if (r.done) break; const e = r.value;
    if (e.ev === 'node' && e.node.kind === 'gc' && !gc) gc = e.node;
    if (e.ev === 'step' && gc && e.step.node === gc.id && e.step.kind === 'claim12') claim = e.step.data;
    if (e.ev === 'step' && gc && e.step.node === gc.id && e.step.kind === 'saturate') { sat = e.step; break; }
  }
  it.return();
  assert.deepEqual({ Mp: claim.Mp, Np: claim.Np, ND: claim.ND, N: claim.N }, ex('sec4').gc0);
  assert.equal(sat.status, 'closed');
  assert.equal(sat.data.count, 34, '⟨Δ_X†⟩ has 34 orbits');
});

test('pause and continue: a run paused at every tick gives the same steps as an uninterrupted run', () => {
  for (const id of ['se', 'nonstrong', 'const', 'tab', 'lift2']) {
    const a = run(id);
    const ctx = ctxOf(ex(id).dsl);
    ctx.deadline = 0;                                   // every tick pauses
    const it = Engine.run(ctx);
    let pauses = 0, r;
    for (;;) { r = it.next(); if (r.done) break; if (r.value.ev === 'pause') { pauses++; ctx.deadline = 0; } }
    assert.ok(pauses > 0, 'paused');
    assert.deepEqual(ctx.steps.map(s => s.kind + ':' + s.brief), a.ctx.steps.map(s => s.kind + ':' + s.brief), id + ': the same steps');
    assert.equal(r.value.verdict, a.v.verdict);
  }
});

test('progress events carry the procedure, path, orbits, round, compositions, nodes and ms', () => {
  const ctx = ctxOf(ex('se').dsl);
  ctx.lastProgress = -Infinity;
  const it = Engine.run(ctx);
  let info = null;
  for (;;) { const r = it.next(); if (r.done) break; if (r.value.ev === 'progress' && !info) info = r.value.info; ctx.lastProgress = -Infinity; }
  assert.ok(info, 'a progress event');
  for (const k of ['path', 'proc', 'what', 'orbits', 'k', 'compositions', 'nodes', 'ms']) assert.ok(k in info, k);
  const p = Serial.progressData(info);
  assert.ok(p.counts && 'compositions' in p.counts && typeof p.proc === 'string');
});

test.after(() => {
  fs.mkdirSync(new URL('./out/', import.meta.url), { recursive: true });
  fs.writeFileSync(new URL('./out/times.json', import.meta.url), JSON.stringify(times, null, 1));
});
