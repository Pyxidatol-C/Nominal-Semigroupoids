// TP: X != Y, N = ord f† = 2 (f swaps the generic pair), π of order K (cyclic shift of the tag)
import { host } from '../fast/research/lib.mjs';
function dsl(K) {
  const cs = Array.from({ length: K }, (_, i) => 'c' + (i + 1)), cs2 = cs.map((_, i) => cs[(i + 1) % K]);
  const E = v => v.slice(0, -1).map((a, i) => `T(${a}, ${v[i + 1]})`);
  const nc = v => cs.map(c => `${v} != ${c}`).join(', ');
  return ['orbit T 2', 'orbit D 2', 'orbit ⊥ 0', `object O [${cs.join(' ')}]`, ...E(cs).map(e => '  ' + e), `  D(x, y) | ${nc('x')}, ${nc('y')}`, '  ⊥',
    `gen [${cs.join(' ')} b] g : O(${cs.join(', ')}) -> O(${cs2.join(', ')})`, ...E(cs).map((e, i) => `  ${e} -> ${E(cs2)[i]}`),
    '  D(x, y) -> D(y, x) | x != b, y != b', '  D(x, y) -> ⊥', '  ⊥ -> ⊥', ''].join('\n');
}
for (const K of [2, 3, 4, 5]) {
  for (const mode of ['tests', 'naive']) {
    const S = host(dsl(K), mode === 'tests' ? { tests: true, search: false, stop: 'test', ms: 60000 } : { tests: false, search: true, stop: 'naive', ms: 60000 });
    const f = mode === 'tests' ? S.firstTest : S.naive;
    console.log(K, mode, S.kind, JSON.stringify(f ? { level: f.level, test: f.test, label: f.label || f.kind, len: f.len, N: f.N, e: f.e, def5: f.def5, concrete: f.concrete, x: f.x, A: f.A, both: f.both } : null), 'bugs', S.bugs.length, JSON.stringify(S.whyCounts || {}), 'levels', JSON.stringify(S.levels));
  }
}
