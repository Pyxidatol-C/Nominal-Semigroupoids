// run test/slow.mjs's slowRun with progress logging (wraps OE.composeM / OE.addIfNew; no change to files)
import { slowRun, OE } from './fast/test/slow.mjs';
import { L1, L3, landauPerm } from './fast/research/families.mjs';
const [fam, ns, bs] = process.argv.slice(2);
const n = +ns, budget = 1000 * +bs;
const lp = landauPerm(n);
const dsl = fam === 'L3' ? L3(n, lp.sigma) : L1(n, lp.sigma);
const t0 = Date.now();
let comps = 0, adds = 0, lastLog = 0, maxCompMs = 0, maxU = 0;
const cm = OE.composeM, ad = OE.addIfNew;
OE.composeM = (...a) => { const t = Date.now(); const r = cm(...a); comps++; const dt = Date.now() - t; if (dt > maxCompMs) maxCompMs = dt; return r; };
OE.addIfNew = (...a) => { const r = ad(...a); adds++; if (r && r.m && r.m.U) maxU = Math.max(maxU, r.m.U.length);
  const now = Date.now(); if (now - lastLog > 10000) { lastLog = now; console.error(`[${((now - t0)/1000).toFixed(0)} s] orbits=${adds} compositions=${comps} maxCompMs=${maxCompMs} maxSupp=${maxU}`); } return r; };
setInterval(() => console.error(`[tick ${((Date.now() - t0)/1000).toFixed(0)} s] orbits=${adds} compositions=${comps} maxCompMs=${maxCompMs} maxSupp=${maxU}`), 30000).unref();
const S = slowRun(dsl, { maxLen: 1e6, maxOrbits: 1e8, maxSupp: 1e6, ms: budget });
console.log(JSON.stringify({ fam, n, order: lp.order, kind: S.kind, tl: S.tl, why: S.why, len: S.len, levels: S.levels, orbits: S.store.reps.length, compositions: comps, ms: S.ms, x: S.x, A: S.A }));
