import { host, setup, piOf, dagger, N, O } from '../fast/research/lib.mjs';
const dsl = `orbit p 1\nobject A [a]\n  p(x) | x != a\ngen [a b] t : A(a) -> A(b)\n  p(b) -> p(a)\n  p(x) -> p(x)\n`;
for (const mode of ['tests', 'naive']) {
  const S = host(dsl, mode === 'tests' ? { tests: true, search: false, stop: 'test', ms: 30000, onRecord: (rec, n, ctx) => {
      if (mode === 'tests' && n <= 2 && !O.isLoop(rec.m)) { const p = piOf(rec.m.src, rec.m.tgt); console.log('  level', n, 'src', rec.m.src.args, 'tgt', rec.m.tgt.args, 'pi', JSON.stringify([...p.pi]), 'e', p.e, 'canFail', JSON.stringify(N.canFail(ctx.R, rec.m))); } } }
    : { tests: false, search: true, stop: 'naive', ms: 30000 });
  const f = mode === 'tests' ? S.firstTest : S.naive;
  console.log(mode, JSON.stringify(f ? { level: f.level, test: f.test, label: f.label || f.kind, len: f.len, N: f.N, e: f.e, def5: f.def5, concrete: f.concrete, x: f.x, A: f.A } : null), 'bugs', S.bugs.length, JSON.stringify(S.whyCounts), JSON.stringify(S.levels));
}
