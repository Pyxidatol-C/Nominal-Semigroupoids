// record-fixtures.mjs — records the real engine's worker streams for the fixture build
// (design §9 "Joint": the hand-written streams of make-fixtures.mjs are replaced by these).
//   node test/fixtures/record-fixtures.mjs [ids…]          default: del se tab binom
// Each library example runs through Engine.run as the worker drives it; every node and step
// record is converted by Serial exactly as the worker posts it (Serial.nodeData / stepData), and
// the rows behind every MorphInfo are stored as the worker's detail answers (Serial.detail).
// Only the replay times are not the engine's: the light examples compute in a few ms, so each
// step is stretched to at least STEP_MS (nodes NODE_MS), and the progress shown while a step
// "computes" is the engine's own live state at that step (node, procedure, what, and the
// composition and orbit counts growing from their values at the previous step).
// Writes test/fixtures/<id>.json: {id, recorded: {engineMs, when}, events: [{dt, prog?, msg}], details}.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ctxOf, Engine, Serial, Examples } from '../load.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const STEP_MS = 400, NODE_MS = 20;
const ids = process.argv.slice(2).length ? process.argv.slice(2) : ['del', 'se', 'tab', 'binom'];

function refsIn(v, out) {
  if (!v || typeof v !== 'object') return out;
  if (Array.isArray(v)) { for (const x of v) refsIn(x, out); return out; }
  if (v.rowsRef && typeof v.rowsRef === 'object') out.push(v.rowsRef);
  for (const k of Object.keys(v)) refsIn(v[k], out);
  return out;
}

for (const id of ids) {
  const ex = Examples.find(e => e.id === id);
  if (!ex) { console.error('no example ' + id); process.exit(1); }
  const ctx = ctxOf(ex.dsl);
  const events = [];
  const t0 = Date.now();
  let prevComp = 0;
  const loaded = { type: 'loaded', info: { objects: ctx.built.objects.length, gens: ctx.input.gens.length, warnings: ctx.warnings.slice(), recorded: true } };
  if (ctx.built.opts && ctx.built.opts.stepSeconds) loaded.info.stepSeconds = ctx.built.opts.stepSeconds;
  ctx.deadline = Infinity;
  const it = Engine.run(ctx);
  for (;;) {
    const r = it.next();
    if (r.done) break;
    const e = r.value;
    if (e.ev === 'node') events.push({ dt: NODE_MS, msg: { type: 'node', node: Serial.nodeData(ctx, e.node) } });
    else if (e.ev === 'step') {
      const L = ctx.live || {};
      const comp = ctx.stats.compositions;
      const counts = { compositions: [prevComp, comp] };
      if (L.store && L.store.reps) counts.orbits = [0, L.store.reps.length];
      if (L.k !== null && L.k !== undefined) counts.round = L.k;
      if (L.states) counts.states = [0, L.states];
      const prog = { node: L.node ? L.node.id : e.step.node, proc: L.proc || 'SOLVE', what: L.what || '', counts };
      prevComp = comp;
      events.push({ dt: STEP_MS, prog, msg: { type: 'step', step: Serial.stepData(ctx, e.step) } });
    }
  }
  const engineMs = Date.now() - t0;
  // the verdict the worker posts with done (Serial.workerMain: the verdict step's data)
  const vstep = events.map(e => e.msg).find(m => m.type === 'step' && m.step.kind === 'verdict');
  events.push({ dt: 0, msg: { type: 'done', verdict: vstep ? vstep.step.data : null } });
  const details = {};
  for (const ev of events) for (const ref of refsIn(ev.msg, [])) {
    const k = JSON.stringify(ref);
    if (!(k in details)) details[k] = Serial.detail(ctx, ref);
  }
  const out = { id, recorded: { engineMs, when: new Date().toISOString(), stepMs: STEP_MS, nodeMs: NODE_MS }, loaded, events, details };
  writeFileSync(join(here, id + '.json'), JSON.stringify(out));
  const steps = events.filter(e => e.msg.type === 'step').length;
  console.log(id + ': ' + steps + ' steps, ' + events.filter(e => e.msg.type === 'node').length + ' node records, ' + Object.keys(details).length + ' details; engine ' + engineMs + ' ms; verdict ' + (vstep ? vstep.step.data.verdict : '?'));
}
