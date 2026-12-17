// test/pool.mjs — finite-pool brute force on concrete.js (shares only the parser with the engine).
//
// Every generator is instantiated on a pool of n atoms (concrete.js's own evaluator); the
// concrete maps are saturated (identities on the object instances, then composition), and the
// Sym(n)-orbits of the maps are counted as connected components under the transposition (1 2)
// and the n-cycle (as calc/scratch/saturate-spec/orbits.py does).
//
//   poolOrbits(dsl, n, limit) → {orbits, maps, skipped}
//   poolDefault(dsl)          → n = (largest generator support) + dim Q + 2
//
// CLI: node test/pool.mjs [--draws 60] [--budget 10] [--out test/out/pool.md]
//   runs every light closed library example and the first `draws` random draws (seeds 1, 2, …,
//   monoids and categories alternately) that the engine closes, on pools n and n + 1 (moving on
//   to n + 1, n + 2 while two consecutive pools differ, at most to n + 3); the count must be the
//   same on two consecutive pools and equal to the engine's.  Then the light trap and leak
//   examples on pools n, n + 1, n + 2: the counts must grow (Lemma 6).  Exit code 1 on a mismatch.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { DSL, Concrete as K, Examples, Random, ctxOf, runToEnd } from './load.mjs';

const parsePt = s => { const i = s.indexOf('('); return { o: s.slice(0, i), t: s.slice(i + 1, -1) ? s.slice(i + 1, -1).split(',').map(Number) : [] }; };

export function poolDefault(dsl) {
  const parsed = DSL.parse(dsl);
  const maxSupp = Math.max(0, ...parsed.gens.map(g => g.supp.length));
  const dim = Math.max(0, ...parsed.orbits.map(o => o.dim));
  return maxSupp + dim + 2;
}
export function poolOrbits(dsl, n, limit) {
  const Cc = K.load(DSL.parse(dsl));
  const r = K.poolClosure(Cc, n, limit || 200000);
  if (r.skipped) return { orbits: null, maps: r.maps, skipped: true };
  const pool = r.pool;
  const allPts = K.pointsOver(Cc, pool);
  const order = new Map(allPts.map((p, i) => [K.ptKey(p), i]));
  // σ on point keys and on set keys (memoised)
  const ptMemo = new Map(), setMemo = new Map();
  const ptS = (sig, s) => { const k = sig.id + '|' + s; let v = ptMemo.get(k); if (v === undefined) { const p = parsePt(s); v = K.ptKey(K.point(Cc, p.o, p.t.map(a => sig.map[a]))); ptMemo.set(k, v); } return v; };
  const setS = (sig, sk) => {
    const k = sig.id + '|' + sk; let v = setMemo.get(k);
    if (v === undefined) { const pts = sk ? sk.split(' ').map(s => ptS(sig, s)) : []; pts.sort((a, b) => order.get(a) - order.get(b)); v = pts.join(' '); setMemo.set(k, v); }
    return v;
  };
  const mapKey = (s, t, tab) => s + '|' + t + '|' + [...tab].map(([a, b]) => a + '>' + b).join(';');
  const apply = (sig, m) => {
    const s = setS(sig, m.s), t = setS(sig, m.t);
    const tab = new Map();
    for (const [a, b] of m.tab) tab.set(ptS(sig, a), ptS(sig, b));
    const sorted = new Map([...tab].sort((x, y) => order.get(x[0]) - order.get(y[0])));
    return mapKey(s, t, sorted);
  };
  // the maps' own keys, with tables in the source's point order
  const keyOf = new Map();
  for (const m of r.maps) keyOf.set(mapKey(m.s, m.t, new Map([...m.tab].sort((x, y) => order.get(x[0]) - order.get(y[0])))), m);
  const ids = new Map([...keyOf.keys()].map((k, i) => [k, i]));
  const par = [...ids.values()];
  const find = x => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
  const sw = new Array(n + 1).fill(0).map((_, i) => i); if (n >= 2) { sw[1] = 2; sw[2] = 1; }
  const cyc = new Array(n + 1).fill(0).map((_, i) => i === 0 ? 0 : (i % n) + 1);
  const sigmas = [{ id: 'sw', map: sw }, { id: 'cy', map: cyc }];
  let missing = 0;
  for (const [k, m] of keyOf) {
    for (const sig of sigmas) {
      const k2 = apply(sig, m);
      const j = ids.get(k2);
      if (j === undefined) { missing++; continue; }
      const a = find(ids.get(k)), b = find(j);
      if (a !== b) par[a] = b;
    }
  }
  let orbits = 0;
  for (let i = 0; i < par.length; i++) if (find(i) === i) orbits++;
  return { orbits, maps: r.maps.length, skipped: false, missing };
}

// pools n0, n0 + 1, …: the first two consecutive pools with the same count (at most `extra` steps
// past n0).  A pool of n atoms holds only morphism orbits with |U| ≤ n, so the design's n0 can be
// too small (category seed 144: one orbit has |U| = 6 > n0 = 5).
export function stablePools(dsl, n0, extra, limit) {
  extra = extra === undefined ? 3 : extra;
  let a = poolOrbits(dsl, n0, limit), n = n0;
  const tried = [[n0, a.skipped ? null : a.orbits]];
  for (;;) {
    const b = poolOrbits(dsl, n + 1, limit);
    tried.push([n + 1, b.skipped ? null : b.orbits]);
    if (a.skipped || b.skipped) return { n, a, b, tried, skipped: true };
    if (a.orbits === b.orbits || n + 1 >= n0 + extra) return { n, a, b, tried, stable: a.orbits === b.orbits };
    a = b; n++;
  }
}

// -------------------------------------------------------------------- CLI
async function main() {
  const args = process.argv.slice(2);
  const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
  const draws = +opt('--draws', 60), budget = +opt('--budget', 10), outf = opt('--out', fileURLToPath(new URL('./out/pool.md', import.meta.url)));
  const rows = [];
  let bad = 0, skipped = 0;
  const one = (name, dsl, engineCount) => {
    const n0 = poolDefault(dsl);
    const t0 = Date.now();
    const { n, a, b, tried } = stablePools(dsl, n0);
    const ms = Date.now() - t0;
    let verdict;
    if (a.skipped || b.skipped) { verdict = 'skipped (more than 200,000 maps)'; skipped++; }
    else if (a.orbits === b.orbits && a.orbits === engineCount && !a.missing && !b.missing) verdict = 'agree' + (n > n0 ? ' (pools ' + tried.map(t => t[0] + ': ' + t[1]).join(', ') + ')' : '');
    else { verdict = 'MISMATCH'; bad++; }
    rows.push({ name, n, a: a.skipped ? '—' : a.orbits + ' (' + a.maps + ' maps)', b: b.skipped ? '—' : b.orbits + ' (' + b.maps + ' maps)', engine: engineCount, verdict, ms });
    console.log(`${name}: pool ${n}: ${rows[rows.length - 1].a}; pool ${n + 1}: ${rows[rows.length - 1].b}; engine ${engineCount}: ${verdict} (${ms} ms)`);
  };
  for (const ex of Examples) {
    if (ex.heavy || ex.verdict !== 'closed') continue;
    const ctx = ctxOf(ex.dsl, { noVerify: true });
    const v = runToEnd(ctx, { budgetMs: budget * 1000 });
    one(ex.id, ex.dsl, v.closed ? v.closed.count : v.verdict);
  }
  // traps and leaks: ⟨Σ⟩ is not orbit-finite (Lemma 6), so the counts should grow with n
  const tlRows = [];
  for (const ex of Examples) {
    if (ex.heavy || ex.verdict === 'closed') continue;
    const n0 = poolDefault(ex.dsl), t0 = Date.now(), counts = [];
    for (let n = n0; n <= n0 + 2; n++) { const r = poolOrbits(ex.dsl, n); counts.push([n, r.skipped ? null : r.orbits, r.maps]); if (r.skipped) break; }
    const got = counts.filter(c => c[1] !== null);
    const grows = got.length >= 2 && got.every((c, i) => i === 0 || c[1] > got[i - 1][1]);
    const verdict = got.length < 2 ? 'one pool only (the next exceeds 200,000 maps)' : grows ? 'grows' : 'STABLE';
    if (verdict === 'STABLE') bad++;
    tlRows.push({ name: ex.id, verdict: ex.verdict, counts: counts.map(c => c[0] + ': ' + (c[1] === null ? 'skipped' : c[1] + ' (' + c[2] + ' maps)')).join('; '), result: verdict, ms: Date.now() - t0 });
    console.log(`${ex.id} (${ex.verdict}): ${tlRows[tlRows.length - 1].counts}: ${verdict}`);
  }
  let seed = 0, got = 0, tried = 0, notClosed = 0;
  while (got < draws && tried < 20 * draws) {
    seed++;
    for (const category of [false, true]) {
      if (got >= draws) break;
      tried++;
      const ex = Random.randomExample(seed, { category, maxOrbits: 3, maxDim: 2, maxGens: 2, maxSupport: 2, tlFreeGens: true });
      if (!ex.built || ex.trivial || ex.genTL) continue;
      const ctx = ctxOf(ex.dsl, { noVerify: true });
      const v = runToEnd(ctx, { budgetMs: budget * 1000 });
      if (v.verdict !== 'closed') { notClosed++; continue; }
      got++;
      one(`${category ? 'category' : 'monoid'} seed ${seed}`, ex.dsl, v.closed.count);
    }
  }
  const md = ['# Finite-pool brute force (test/pool.mjs)', '',
    'Sym(n)-orbits of the concrete maps saturated on pools n and n + 1 (concrete.js; shares only the parser with the engine), compared with the engine\'s count of orbits of ⟨Σ⟩. n starts at (largest generator support) + dim Q + 2 (design §6.6) and moves up while two consecutive pools differ: a pool of n atoms holds only orbits with |U| ≤ n.', '',
    `Light closed library examples, then the first ${draws} random draws (UI defaults: orbits ≤ 3, dim ≤ 2, generators ≤ 2, supports ≤ 2; generators that are traps or leaks skipped) that the engine closes within ${budget} s; ${notClosed} draws it did not close were passed over.`, '',
    '| input | n | orbits on pool n | orbits on pool n + 1 | engine | result | ms |', '| --- | --- | --- | --- | --- | --- | --- |',
    ...rows.map(r => `| ${r.name} | ${r.n} | ${r.a} | ${r.b} | ${r.engine} | ${r.verdict} | ${r.ms} |`), '',
    '## Traps and leaks', '',
    'The light library examples whose verdict is a trap or a leak: ⟨Σ⟩ is not orbit-finite (Lemma 6), so the number of Sym(n)-orbits should grow with n. Pools n, n + 1, n + 2 (n as above), each up to 200,000 maps. Growth on a few pools is consistent with the verdict; it does not prove it.', '',
    '| input | verdict | orbits on pools | result | ms |', '| --- | --- | --- | --- | --- |',
    ...tlRows.map(r => `| ${r.name} | ${r.verdict} | ${r.counts} | ${r.result} | ${r.ms} |`), '',
    `Summary: ${rows.length} closed inputs, ${rows.length - skipped - rows.filter(r => r.verdict === 'MISMATCH').length} agree, ${rows.filter(r => r.verdict === 'MISMATCH').length} mismatch, ${skipped} skipped; ${tlRows.length} traps and leaks, ${tlRows.filter(r => r.result === 'grows').length} grow, ${tlRows.filter(r => r.result === 'STABLE').length} stable.`, ''];
  fs.mkdirSync(new URL('./out/', import.meta.url), { recursive: true });
  fs.writeFileSync(outf, md.join('\n'));
  console.log(`SUMMARY ${rows.length} inputs; ${bad} mismatch; ${skipped} skipped`);
  process.exit(bad ? 1 : 0);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
