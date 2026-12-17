// research/exp1.mjs <family> <param> <mode> [budget s]
//   family: L1 | L3 (σ = a permutation of Landau order g(param)), cycle, Pm
//   mode:   slow   test/slow.mjs (the frozen old engine), limits raised: maxLen, maxOrbits, maxSupp
//                  unbounded, time = budget
//           naive  the host (src/ engine), naive's own search only, stop at its first trap or leak
//           tests  the host with T and P only (no naive search), stop at the first confirmed firing
// prints one JSON line
import * as F from './families.mjs';
const { L1, L3, landauPerm } = F;
import { host } from './lib.mjs';
import { slowRun } from '../test/slow.mjs';

const [fam, ps, mode, bs] = process.argv.slice(2);
const nums = ps.split(',').map(Number), n = nums[0], budget = 1000 * +(bs || 600);
const lp = landauPerm(n);
const dsl = fam === 'L3' ? L3(n, lp.sigma) : fam === 'L1' ? L1(n, lp.sigma) : F[fam](...nums);
const order = fam === 'L1' || fam === 'L3' ? lp.order : null;
const row = { fam, n: nums.length > 1 ? nums : n, order, mode };
const t0 = Date.now();
let peak = 0;
const mem = setInterval(() => { const h = process.memoryUsage().heapUsed; if (h > peak) peak = h; }, 200);
if (mode === 'slow') {
  const S = slowRun(dsl, { maxLen: 1e6, maxOrbits: 1e8, maxSupp: 1e6, ms: budget });
  Object.assign(row, { verdict: S.kind === 'tl' ? S.tl : S.kind, why: S.why, len: S.len, levels: S.levels, orbits: S.store.reps.length, ms: S.ms, x: S.x, A: S.A });
} else {
  const S = host(dsl, mode === 'naive' ? { tests: false, search: true, stop: 'naive', ms: budget } : { tests: true, search: false, stop: 'test', ms: budget, noTP: false });
  const f = mode === 'naive' ? S.naive : S.firstTest;
  Object.assign(row, { verdict: f ? f.kind || f.label : S.kind, why: S.why, levels: S.levels, orbits: S.store.reps.length, ms: S.ms, satCompositions: S.compositions });
  if (f) Object.assign(row, { level: f.level, len: f.len, x: f.x, A: f.A, atMs: f.atMs });
  if (mode === 'tests') Object.assign(row, { test: f && f.test, N: f && f.N, e: f && f.e, testCompositions: S.testComps, testMs: S.testMs, testRuns: S.testRuns, confirmMs: f && f.confirmMs, def5: f && f.def5, concrete: f && f.concrete, bugs: S.bugs.length });
}
clearInterval(mem);
row.peakMB = Math.round(Math.max(peak, process.memoryUsage().heapUsed) / 1048576);
row.wallMs = Date.now() - t0;
console.log(JSON.stringify(row));
