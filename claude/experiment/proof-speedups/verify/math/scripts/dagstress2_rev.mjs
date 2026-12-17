// L = 2 cases: f swaps S1 and S2; G2 = conjugate of G1 so that a is well defined; b searched.
import { setup, dagger, C, O, N } from '../fast/research/lib_rev.mjs';
const r = +process.argv[2] || 4, trials = +process.argv[3] || 300;
let seed = +process.argv[4] || 777; const rnd = n => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % n; };
const randPerm = r => { const p = [...Array(r).keys()]; for (let i = r - 1; i > 0; i--) { const j = rnd(i + 1); [p[i], p[j]] = [p[j], p[i]]; } return p; };
function group(r, gens) { const id = [...Array(r).keys()], key = p => p.join(','); const seen = new Map([[key(id), id]]); const q = [id];
  while (q.length) { const p = q.pop(); for (const g of gens) { const s = p.map(i => g[i]); if (!seen.has(key(s))) { seen.set(key(s), s); q.push(s); } } } return [...seen.values()]; }
function* perms(a) { if (a.length <= 1) { yield a.slice(); return; } for (let i = 0; i < a.length; i++) for (const p of perms(a.slice(0, i).concat(a.slice(i + 1)))) yield [a[i], ...p]; }
const allP = [...perms([...Array(r).keys()])];
const wd = (G1, G2, a) => G1.every(g => G2.some(h => a.every((_, i) => g[a[i]] === a[h[i]])));
const inv = p => { const q = []; p.forEach((v, i) => q[v] = i); return q; };
const st = { built: 0, agree: 0, disagree: 0, L2: 0, kgt1: 0, orders: {} }; const bad = [];
for (let t = 0; t < trials; t++) {
  const G1 = group(r, [randPerm(r)].concat(rnd(2) ? [randPerm(r)] : []));
  if (G1.length === allP.length) continue;
  const a = randPerm(r);
  // G2 := { h : exists g in G1 with g∘a = a∘h }  i.e. h = a^{-1} g a in position terms
  const ai = inv(a);
  const G2 = G1.map(g => a.map((_, i) => ai[g[a[i]]]));
  if (!wd(G1, G2, a)) { bad.push({ why: 'G2 construction', G1, a }); continue; }
  const cands = allP.filter(b => wd(G2, G1, b));
  const b = cands[rnd(cands.length)];
  const xs = [...Array(r).keys()].map(i => 'x' + i);
  const gs = G => G.length > 1 ? ' gens ' + G.map(p => p.join(',')).join(';') : '';
  const dsl = [`orbit S1 ${r}${gs(G1)}`, `orbit S2 ${r}${gs(G2)}`, 'gen [] f',
    `  S1(${xs.join(',')}) -> S2(${a.map(i => xs[i]).join(',')})`,
    `  S2(${xs.join(',')}) -> S1(${b.map(i => xs[i]).join(',')})`, ''].join('\n');
  let ctx; try { ctx = setup(dsl); } catch (e) { bad.push({ why: 'build: ' + e.message }); continue; }
  st.built++;
  const R = ctx.R, m = ctx.input.gens[0].m;
  const dg = dagger(R, m);
  if (!dg.ok) { bad.push({ dsl, why: dg.why }); continue; }
  let fn = m, brute = null;
  for (let n = 1; n <= 400; n++) { if (!N.semiFail(R, fn)) { brute = n; break; } fn = O.composeM(R, fn, m); }
  const d = N.dagOf(R, m); let p = d.slice(), k = 1; while (!p.every((v, i) => v === i) && k < 1000) { p = p.map(i => d[i]); k++; }
  if (dg.cycles.some(c => c.L === 2)) st.L2++;
  if (dg.cycles.some(c => c.k > 1)) st.kgt1++;
  st.orders[dg.order] = (st.orders[dg.order] || 0) + 1;
  if (dg.order === brute && k === brute) st.agree++; else { st.disagree++; bad.push({ dsl, dagger: dg.order, brute, dagOf: k, cycles: dg.cycles }); }
}
console.log(JSON.stringify(st)); for (const x of bad.slice(0, 4)) console.log(JSON.stringify(x));
