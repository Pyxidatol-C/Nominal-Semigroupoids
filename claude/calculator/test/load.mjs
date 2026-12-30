// test/load.mjs — loads the engine modules without a browser (CommonJS via createRequire).
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const src = f => path.join(here, '..', 'src', f);
export const Core = require(src('core.js'));
export const Canon2 = require(src('canon2.js'));
export const DSL = require(src('dsl.js'));
export const Obj = require(src('objects.js'));
export const Nom = require(src('nominal.js'));
export const Engine = require(src('engine.js'));
export function tryRequire(f) { try { return require(src(f)); } catch (e) { if (e.code === 'MODULE_NOT_FOUND') return null; throw e; } }
// Examples: MT26's, for the engine; Library: the page's (Exiles.tex and Zoo.tex)
export const Examples = require('./mt26-examples.js');
export const Library = tryRequire('examples.js');
export const Concrete = tryRequire('concrete.js');
export const Random = tryRequire('random.js');
export const Verify = tryRequire('verify.js');
export const Serial = tryRequire('serial.js');

// build a context from DSL text
export function ctxOf(text, opts) {
  const parsed = DSL.parse(text);
  const built = DSL.build(parsed);
  return Engine.makeCtx(built, Object.assign({ dsl: text }, opts || {}));
}
// run to the end (or until `budgetMs` of wall time); onEvent sees every event
export function runToEnd(ctx, { budgetMs = Infinity, onEvent = null } = {}) {
  const t0 = Date.now();
  ctx.deadline = budgetMs === Infinity ? Infinity : t0 + budgetMs;
  const it = Engine.run(ctx);
  let r;
  for (;;) {
    r = it.next();
    if (r.done) break;
    const ev = r.value;
    if (onEvent) onEvent(ev);
    if (ev.ev === 'pause') { it.return(); return { verdict: 'budget', info: ev.info, ms: Date.now() - t0 }; }
  }
  return r.value;
}
// design §6.1: drive Engine.run as the worker does and collect the node and step records through
// Serial, converted when they are posted: {verdict, nodes, steps, ms, peakHeap}.  (runToEnd above
// keeps the context-level form that the unit tests use.)
export function runToEndSerial(dsl, { budgetMs = Infinity, limits = null } = {}) {
  const ctx = ctxOf(dsl, limits ? { limits } : {});
  const nodes = new Map(), steps = [];
  let peak = 0;
  const t0 = Date.now();
  const r = runToEnd(ctx, { budgetMs, onEvent: ev => {
    if (ev.ev === 'node') nodes.set(ev.node.id, Serial.nodeData(ctx, ev.node));
    else if (ev.ev === 'step') steps.push(Serial.stepData(ctx, ev.step));
    const h = process.memoryUsage().heapUsed; if (h > peak) peak = h;
  } });
  for (const n of ctx.nodes) nodes.set(n.id, Serial.nodeData(ctx, n));   // the final state of every node
  const vs = steps.find(s => s.kind === 'verdict');
  return { verdict: vs ? vs.data : r, nodes: [...nodes.values()], steps, ms: Date.now() - t0, peakHeap: Math.round(peak / 1048576), ctx };
}
