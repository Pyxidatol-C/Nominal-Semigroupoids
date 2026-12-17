// test/heavy.mjs <id> [--minutes M] [--limits-x F] [--log file]
// Runs one (heavy) example to the end as the worker does (with the checks), within a time
// budget; logs the procedure, node path and counts every 30 s and prints a final JSON line
// with the verdict, or where it stood when the budget ran out.
import fs from 'node:fs';
import v8 from 'node:v8';
import { Examples, ctxOf, Engine } from './load.mjs';
const args = process.argv.slice(2);
const id = args[0];
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const minutes = +opt('--minutes', 30), lx = +opt('--limits-x', 1), logf = opt('--log', null);
const ex = Examples.find(e => e.id === id);
const limits = {}; for (const [k, v] of Object.entries(Engine.LIMITS)) limits[k] = v * lx;
const ctx = ctxOf(ex.dsl, { limits });
const t0 = Date.now();
ctx.deadline = t0 + minutes * 60000;
let peak = 0, lastLog = 0, steps = 0, paused = null;
const log = s => { const line = new Date().toISOString().slice(11, 19) + ' ' + s; console.log(line); if (logf) fs.appendFileSync(logf, line + '\n'); };
log(`start ${id}: budget ${minutes} min, limits x${lx}`);
const it = Engine.run(ctx);
for (;;) {
  const r = it.next();
  if (r.done) break;
  const ev = r.value;
  const h = v8.getHeapStatistics().used_heap_size; if (h > peak) peak = h;
  if (ev.ev === 'step') { steps++; if (['round', 'cut', 'claim12', 'saturate', 'strong-closed', 'gamma', 'gamma-prime', 'claim26', 'assemble', 'verdict', 'verify', 'forget', 'base'].includes(ev.step.kind)) log(`#${ev.step.i} ${ev.step.kind}: ${ev.step.brief} @ ${Engine.pathOf(ctx, ctx.nodes[ev.step.node] || ctx.nodes[0])} (${((Date.now() - t0) / 1000).toFixed(0)} s)`); }
  if (ev.ev === 'progress' && Date.now() - lastLog > 30000) { lastLog = Date.now(); const i = ev.info; log(`… ${(i.ms / 1000).toFixed(0)} s ${i.proc} @ ${i.path}: ${i.what}; orbits ${i.orbits}, k ${i.k}, level ${i.level}, states ${i.states}, nodes ${i.nodes}, compositions ${i.compositions}, records ${i.records}, heap ${Math.round(h / 1048576)} MB`); }
  if (ev.ev === 'pause') { paused = ev.info; break; }
}
const v = ctx.verdict;
const out = { id, minutes, limitsX: lx, ms: Date.now() - t0, peakHeapMB: Math.round(peak / 1048576), steps, nodes: ctx.nodes.length, compositions: ctx.stats.compositions, records: ctx.stats.records,
  verdict: v ? v.verdict : 'budget', count: v && v.closed ? v.closed.count : undefined, reason: v ? v.reason : undefined, where: paused ? paused.path + ' · ' + paused.proc + ': ' + paused.what : (v && v.path) || undefined,
  checks: ctx.checks ? { recheck: ctx.checks.recheck.ok, concrete: ctx.checks.concrete ? ctx.checks.concrete.ok : null, ms: ctx.checks.ms } : null };
log('RESULT ' + JSON.stringify(out));
process.exit(0);
