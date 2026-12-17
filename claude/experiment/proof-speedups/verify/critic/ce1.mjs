// does "trap length = ord(f†)" make T/P fire before naive?  s = swap (s† of order 2), g = swap off a
import { host, tests, dagger } from '/private/tmp/claude-501/s/760123997835/scratchpad/verify/critic/fast/research/lib.mjs';
const dsl = `# critic: trap s g of length 2, ord(s†) = ord(g†) = 2
orbit D 2
gen [] s
  D(x, y) -> D(y, x)
gen [a] g
  D(a, y) -> D(a, y)
  D(x, a) -> D(x, a)
  D(x, y) -> D(y, x)
`;
const S = host(dsl, { tests: true, search: true, stop: 'none', maxLen: 4, ms: 20000,
  onRecord: (rec, n, ctx) => { if (n < 1) return; const d = dagger(ctx.R, rec.m); const r = tests(ctx, rec.m, rec.word, {});
    console.log('level', n, 'len', rec.word.length, 'dagger', d.ok ? 'N=' + d.order : d.why, '| tests:', r.fired ? 'FIRED ' + r.test : (r.test || '') + ' ' + r.why); } });
console.log('naive', JSON.stringify(S.naive && { level: S.naive.level, kind: S.naive.kind, len: S.naive.len, A: S.naive.A }), 'first test', S.firstTest && S.firstTest.test + '@' + S.firstTest.level, 'levels', S.levels, S.kind);
