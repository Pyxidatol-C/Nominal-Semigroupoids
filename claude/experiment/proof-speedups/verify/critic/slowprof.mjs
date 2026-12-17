// time per step kind inside test/slow.mjs's loop, by wrapping the old engine's exports
import { OE, slowRun } from '/private/tmp/claude-501/s/760123997835/scratchpad/verify/critic/fast/test/slow.mjs';
import * as F from '/private/tmp/claude-501/s/760123997835/scratchpad/verify/critic/fast/research/families.mjs';
const [fam, n, secs] = process.argv.slice(2);
const T = {}, Cn = {}, Max = {};
for (const k of ['composeM', 'normM', 'addIfNew', 'findPumpM']) {
  const f = OE[k];
  OE[k] = (...a) => { const t = Date.now(); try { return f(...a); } finally { const d = Date.now() - t; T[k] = (T[k] || 0) + d; Cn[k] = (Cn[k] || 0) + 1; Max[k] = Math.max(Max[k] || 0, d); } };
}
const dsl = fam === 'L3' ? F.L3(+n, F.landauPerm(+n).sigma) : F.L1(+n, F.landauPerm(+n).sigma);
const t0 = Date.now();
const iv = setInterval(() => {}, 1000);
const S = slowRun(dsl, { maxLen: 1000, maxOrbits: 1e7, maxSupp: 1000, ms: 1000 * +secs });
clearInterval(iv);
console.log(JSON.stringify({ kind: S.kind, why: S.why, levels: S.levels, orbits: S.store.reps.length, ms: Date.now() - t0, T, Cn, Max }));
