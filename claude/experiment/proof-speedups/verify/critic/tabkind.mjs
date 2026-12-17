import { Random } from '/private/tmp/claude-501/s/760123997835/scratchpad/verify/critic/fast/test/load.mjs';
const PARAMS = { maxOrbits: 3, maxDim: 2, maxGens: 2, maxSupport: 2, tlFreeGens: true };
for (const s of process.argv.slice(2)) {
  const ex = Random.randomExample(+s, Object.assign({ category: true }, PARAMS));
  console.log('=== seed', s, ex.trivial ? 'trivial' : '', ex.genTL ? 'genTL' : '');
  console.log(ex.dsl);
}
