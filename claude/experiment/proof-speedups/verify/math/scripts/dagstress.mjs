// Stress lib.dagger's order formula against brute force (least n with f^n semi-canonical)
// and against nominal.js dagOf, on random monoids Q = S1 ⊔ S2 (dim r, random position groups),
// f: S1 -> S2 by coordinate map a, S2 -> S1 by b (or S1 -> S1, S2 -> S2), well-defined only.
import { setup, dagger, C, O, N } from '../fast/research/lib.mjs';
const r0 = +process.argv[2] || 4, trials = +process.argv[3] || 300;
let seed = 12345; const rnd = n => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % n; };
const randPerm = r => { const p = [...Array(r).keys()]; for (let i = r - 1; i > 0; i--) { const j = rnd(i + 1); [p[i], p[j]] = [p[j], p[i]]; } return p; };
const closure = (r, gens) => C.permClosure ? null : null;
function group(r, gens) { // closure of position perms
  const id = [...Array(r).keys()], key = p => p.join(','); const seen = new Map([[key(id), id]]); const q = [id];
  while (q.length) { const p = q.pop(); for (const g of gens) { const s = p.map(i => g[i]); if (!seen.has(key(s))) { seen.set(key(s), s); q.push(s); } } }
  return [...seen.values()];
}
// rule t -> t∘a (out[i] = t[a[i]]) is well defined from G1 to G2 iff for each g in G1 there is h in G2 with t∘g∘a = t∘a∘h,
// i.e. (g∘a)[i] = a[h[i]] for all i  (positions: (t∘g)[i] = t[g[i]])
function wd(G1, G2, a) { return G1.every(g => G2.some(h => a.every((_, i) => g[a[i]] === a[h[i]]))); }
const stats = { tried: 0, built: 0, agree: 0, disagree: 0, nontrivHol: 0, Gnontriv: 0, kLess: 0, swapcase: 0 };
const bad = [];
for (let t = 0; t < trials; t++) {
  const r = r0;
  const g1 = rnd(3) ? [randPerm(r)] : [], g2 = rnd(3) ? [randPerm(r)] : [];
  const G1 = group(r, g1), G2 = group(r, g2);
  const swap = rnd(4) > 0;  // S1 <-> S2, else S1 -> S1, S2 -> S2
  let a, b, ok = false;
  for (let k = 0; k < 200 && !ok; k++) { a = randPerm(r); b = randPerm(r); ok = swap ? (wd(G1, G2, a) && wd(G2, G1, b)) : (wd(G1, G1, a) && wd(G2, G2, b)); }
  stats.tried++;
  if (!ok) continue;
  const xs = [...Array(r).keys()].map(i => 'x' + i);
  const gs = G => G.length > 1 ? ' gens ' + g1s(G) : '';
  const g1s = G => G.map(p => p.join(',')).join(';');
  const dsl = [`orbit S1 ${r}${gs(G1)}`, `orbit S2 ${r}${gs(G2)}`, 'gen [] f',
    `  S1(${xs.join(',')}) -> ${swap ? 'S2' : 'S1'}(${a.map(i => xs[i]).join(',')})`,
    `  S2(${xs.join(',')}) -> ${swap ? 'S1' : 'S2'}(${b.map(i => xs[i]).join(',')})`, ''].join('\n');
  let ctx; try { ctx = setup(dsl); } catch (e) { continue; }
  stats.built++;
  const R = ctx.R, m = ctx.input.gens[0].m;
  const dg = dagger(R, m);
  if (!dg.ok) { bad.push({ dsl, why: dg.why }); continue; }
  // brute force: least n with f^n semi-canonical
  let fn = m, n = 1, brute = null;
  for (; n <= 200; n++) { if (!N.semiFail(R, fn)) { brute = n; break; } fn = O.composeM(R, fn, m); }
  // dagOf order
  const d = N.dagOf(R, m); let p = d.slice(), k = 1; while (!p.every((v, i) => v === i) && k < 1000) { p = p.map(i => d[i]); k++; }
  if (dg.cycles.some(c => c.k > 1)) stats.nontrivHol++;
  if (dg.order === brute && k === brute) stats.agree++; else { stats.disagree++; bad.push({ dsl, dagger: dg.order, brute, dagOf: k, cycles: dg.cycles }); }
  if (G1.length > 1 || G2.length > 1) stats.Gnontriv++;
  if (swap) stats.swapcase++;
}
console.log(JSON.stringify(stats));
for (const b of bad.slice(0, 5)) console.log(JSON.stringify(b));
