// test/run-example.mjs <id | file.dsl> [--budget s] [--quiet] [--progress]
// Runs one example without a browser; prints the step stream and the verdict.
import fs from 'node:fs';
import { Examples, ctxOf, runToEnd, Engine } from './load.mjs';
const args = process.argv.slice(2);
const id = args.find(a => !a.startsWith('--') && !/^\d+(\.\d+)?$/.test(a));
const bi = args.indexOf('--budget');
const budget = bi >= 0 ? Number(args[bi + 1]) : Infinity;
const quiet = args.includes('--quiet'), progress = args.includes('--progress');
let text;
if (id && fs.existsSync(id)) text = fs.readFileSync(id, 'utf8');
else {
  const ex = Examples && Examples.find(e => e.id === id);
  if (!ex) { console.error('unknown example ' + id + '; known: ' + (Examples || []).map(e => e.id).join(' ')); process.exit(2); }
  text = ex.dsl;
}
const ctx = ctxOf(text, { noVerify: args.includes('--noverify') });
const indent = n => '  '.repeat(n);
let peak = 0;
const v = runToEnd(ctx, {
  budgetMs: budget === Infinity ? Infinity : budget * 1000,
  onEvent: ev => {
    const h = process.memoryUsage().heapUsed; if (h > peak) peak = h;
    if (ev.ev === 'step' && !quiet) {
      const s = ev.step, node = s.node === null ? null : ctx.nodes[s.node];
      const flag = s.notInText ? '  [not in the text]' : '';
      console.log(`${indent(node ? node.depth : 0)}#${s.i} ${s.kind} [${s.sec}] ${s.status}: ${s.brief}${flag}  @ ${node ? Engine.pathOf(ctx, node) : ''}`);
    } else if (ev.ev === 'progress' && progress) {
      const i = ev.info;
      console.log(`  … ${i.ms} ms ${i.proc} @ ${i.path}; orbits ${i.orbits}, k ${i.k}, level ${i.level}, nodes ${i.nodes}, compositions ${i.compositions}, records ${i.records}`);
    }
  },
});
const c = ctx.result && ctx.result.cert;
const wit = c ? { x: Engine.showPt ? undefined : JSON.stringify(c.x), A: c.A, m: c.m.src.args, len: c.word.length, step: c.step } : undefined;
console.log('VERDICT', JSON.stringify({ verdict: v.verdict, reason: v.reason, count: v.closed ? v.closed.count : undefined, label: v.cert ? v.cert.label : undefined, witness: wit, stats: v.stats || v.info, peakHeapMB: Math.round(peak / 1048576) }));
if (ctx.checks) console.log('CHECKS', JSON.stringify({ recheck: ctx.checks.recheck && ctx.checks.recheck.ok, concrete: ctx.checks.concrete && ctx.checks.concrete.ok, ms: ctx.checks.ms }));
