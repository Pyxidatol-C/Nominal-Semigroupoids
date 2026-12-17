// my runner: engine on a family; dumps verdict, step, cost, timings and the certificate (word over Σ, x, A)
import * as F from '../fast/research/families.mjs';
import { ctxOf, runToEnd, Engine } from '../fast/test/load.mjs';
import fs from 'node:fs';
const a = process.argv.slice(2);
const out = a[a.length - 1].endsWith('.json') ? a.pop() : null;
const fam = a[0], nums = a.slice(1).map(Number);
const dsl = F[fam](...nums);
const tb = Date.now();
const ctx = ctxOf(dsl, { noVerify: false });
const tBuild = Date.now() - tb;
const t0 = Date.now();
const v = runToEnd(ctx, { budgetMs: 3600 * 1000 });
const ms = Date.now() - t0;
const res = ctx.result, c = res && res.cert;
let cert = null;
if (c) {
  const B = ctx.built;
  // same 'next' as VERIFY uses (certTop not exported): use a large fresh start
  const wd = Engine.inputLetters(ctx, c.word, 100000);
  cert = { label: c.label, word: wd.map(l => ({ gen: B.gens[l.gen].label, declared: B.gens[l.gen].declared, atoms: l.atoms })),
    x: { orbit: ctx.space.orbits[c.x.o].name, atoms: c.x.t }, A: c.A, stepKind: ctx.steps[c.step].kind };
}
const checks = ctx.checks ? { recheck: ctx.checks.recheck && ctx.checks.recheck.ok, concrete: ctx.checks.concrete && ctx.checks.concrete.ok, verifyMs: ctx.checks.ms } : null;
const r = { fam, args: nums, verdict: v.verdict, reason: v.reason, buildMs: tBuild, ms, stats: ctx.stats, certLen: cert ? cert.word.length : null, certStep: cert ? cert.stepKind : null, checks,
  lastStep: ctx.steps.length ? ctx.steps[ctx.steps.length - 1].kind : null, heapMB: Math.round(process.memoryUsage().heapUsed / 1048576) };
console.log(JSON.stringify(r));
if (out) fs.writeFileSync(out, JSON.stringify({ ...r, cert, dsl }));
