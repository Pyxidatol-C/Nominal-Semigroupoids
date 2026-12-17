// cost of one naive step on L3(7): compose the word f_1 ... f_k (k atoms killed) on the old engine, then its canonical form
import { OE, slowRun, oldLetters } from '/private/tmp/claude-501/s/760123997835/scratchpad/verify/critic/fast/test/slow.mjs';
import * as F from '/private/tmp/claude-501/s/760123997835/scratchpad/verify/critic/fast/research/families.mjs';
const d = +process.argv[2];
const dsl = F.L3(d, F.landauPerm(d).sigma);
const S = slowRun(dsl, { ms: 0 });
for (const k of process.argv.slice(3).map(Number)) {
  const letters = Array.from({ length: k }, (_, i) => ({ gen: 0, atoms: [i + 1] }));
  const w = oldLetters(S, letters);
  let t = Date.now();
  const c = OE.composeWord(S.ctx, S.cat, w);
  const tc = Date.now() - t; t = Date.now();
  const cn = OE.normM(S.ctx, c.M);
  const tn = Date.now() - t;
  const rows = c.M.f && (c.M.f.rows ? c.M.f.rows.length : (c.M.f.size || (Array.isArray(c.M.f) ? c.M.f.length : '?')));
  console.log(JSON.stringify({ d, k, composeWordMs: tc, normMs: tn, exact: cn.exact, rows }));
}
