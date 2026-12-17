import { host, tests } from '/private/tmp/claude-501/s/760123997835/scratchpad/verify/critic/fast/research/lib.mjs';
import { Random, Examples } from '/private/tmp/claude-501/s/760123997835/scratchpad/verify/critic/fast/test/load.mjs';
const PARAMS = { maxOrbits: 3, maxDim: 2, maxGens: 2, maxSupport: 2, tlFreeGens: true };
for (const s of process.argv.slice(2)) {
  const dsl = s === 'tab' ? Examples.find(e => e.id === 'tab').dsl : Random.randomExample(+s, Object.assign({ category: true }, PARAMS)).dsl;
  const rows = [];
  const S = host(dsl, { tests: true, search: true, stop: 'naive', maxLen: 12, maxOrbits: 20000, ms: 30000,
    onRecord: (rec, n, ctx) => { if (n >= 1 && n <= 2) { const r = tests(ctx, rec.m, rec.word, {}); rows.push(`L${n} len${rec.word.length} ${r.fired ? 'FIRED ' + r.test + ' N=' + r.N : (r.test || '') + ' ' + r.why}`); } } });
  console.log('seed', s, 'naive', JSON.stringify(S.naive && { level: S.naive.level, kind: S.naive.kind }), 'first', S.firstTest && S.firstTest.test + '@' + S.firstTest.level);
  for (const r of rows) console.log('   ', r);
}
