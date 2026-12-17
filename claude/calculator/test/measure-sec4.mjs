// test/measure-sec4.mjs — runs sec4 up to the end of the first GC call of round 0 and checks
// Claim 12's numbers against the design (§5): M' = 5398, N' = 9, N_Δ = 5, N = 205,115.
// Prints the time and peak heap of that call.  Exit code 1 on a mismatch.
import v8 from 'node:v8';
import { Examples, ctxOf, Engine } from './load.mjs';
const ex = Examples.find(e => e.id === 'sec4');
const t0 = Date.now();
const ctx = ctxOf(ex.dsl);
const it = Engine.run(ctx);
let gcNode = null, tStart = 0, peak = 0, claim = null, sat = null, steps = [];
const sample = () => { const h = v8.getHeapStatistics().used_heap_size; if (h > peak) peak = h; };
for (;;) {
  const r = it.next();
  if (r.done) break;
  const ev = r.value;
  sample();
  if (ev.ev === 'node' && ev.node.kind === 'gc' && !gcNode) { gcNode = ev.node; tStart = Date.now(); peak = v8.getHeapStatistics().used_heap_size; }
  if (ev.ev === 'step' && gcNode && (ev.step.node === gcNode.id || ctx.nodes[ev.step.node].parent === gcNode.id)) steps.push(ev.step.kind + ': ' + ev.step.brief);
  if (ev.ev === 'step' && gcNode && ev.step.node === gcNode.id && ev.step.kind === 'claim12') claim = ev.step.data;
  if (ev.ev === 'step' && gcNode && ev.step.node === gcNode.id && ev.step.kind === 'saturate') { sat = ev.step; break; }
}
it.return();
const ms = Date.now() - tStart;
const want = { Mp: 5398, Np: 9, ND: 5, N: 205115 };
const got = claim ? { Mp: claim.Mp, Np: claim.Np, ND: claim.ND, N: claim.N } : null;
const ok = got && Object.keys(want).every(k => got[k] === want[k]);
console.log(steps.join('\n'));
console.log(JSON.stringify({ firstGC: gcNode && Engine.pathOf(ctx, gcNode), claim12: got, want, ok, saturate: sat && sat.brief,
  gcCallMs: ms, sinceStartMs: Date.now() - t0, peakHeapMB: Math.round(peak / 1048576), compositions: ctx.stats.compositions }));
process.exit(ok ? 0 : 1);
