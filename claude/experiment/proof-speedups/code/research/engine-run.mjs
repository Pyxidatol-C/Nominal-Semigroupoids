// research/engine-run.mjs <family> <args…> [--budget s]: the calculator's engine (the proof as a
// recursion, src/engine.js) on a family instance; prints the verdict, where it was found, the cost
import * as F from './families.mjs';
import { ctxOf, runToEnd, Engine } from '../test/load.mjs';
const a = process.argv.slice(2);
const bi = a.indexOf('--budget'); const budget = bi >= 0 ? +a[bi + 1] : 120;
const nums = a.slice(1).filter((x, i) => /^\d+$/.test(x) && a[i] !== '--budget').map(Number);
const dsl = a[0] === 'L1' || a[0] === 'L3' ? F[a[0]](nums[0], F.landauPerm(nums[0]).sigma) : F[a[0]](...nums);
const ctx = ctxOf(dsl, { noVerify: false });
const t0 = Date.now();
const v = runToEnd(ctx, { budgetMs: budget * 1000 });
const c = ctx.result && ctx.result.cert;
const steps = ctx.steps.map(s => s.kind);
const cnt = {}; for (const k of steps) cnt[k] = (cnt[k] || 0) + 1;
console.log(JSON.stringify({ fam: a[0], args: nums, verdict: v.verdict, reason: v.reason, ms: Date.now() - t0,
  stats: ctx.stats, nodes: ctx.nodes.length, certLen: c ? c.word.length : null, certStep: c ? ctx.steps[c.step].kind + ' @ ' + Engine.pathOf(ctx, ctx.nodes[ctx.steps[c.step].node]) : null,
  checks: ctx.checks ? { recheck: ctx.checks.recheck && ctx.checks.recheck.ok, concrete: ctx.checks.concrete && ctx.checks.concrete.ok } : null, stepKinds: cnt }));
