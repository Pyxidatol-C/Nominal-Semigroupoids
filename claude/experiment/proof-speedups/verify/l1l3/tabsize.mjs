import { host, O } from './fast/research/lib.mjs';
import { L1, L3, landauPerm } from './fast/research/families.mjs';
const cm = O.composeM; let log = [];
O.composeM = (R, a, b) => { const r = cm(R, a, b); if (r) log.push([a.F.table.size, b.F.table.size, r.F.table.size, r.U.length]); return r; };
for (const job of process.argv.slice(2)) {
  const [fam, ns] = job.split(':'); const n = +ns; const lp = landauPerm(n);
  const dsl = fam === 'L3' ? L3(n, lp.sigma) : L1(n, lp.sigma);
  log = [];
  const S = host(dsl, { tests: true, search: false, stop: 'test', ms: 120000 });
  const gen = S.ctx.input.gens[0].m;
  const maxIn = Math.max(...log.slice(1).map(l => Math.max(l[0], l[1]))); const maxOut = Math.max(...log.slice(1).map(l => l[2])), maxU = Math.max(...log.slice(1).map(l => l[3]));
  console.log(fam, n, 'generator table rows', gen.F.table.size, 'U', gen.U.length, '| compositions in tests', log.length - 1, 'max input rows', maxIn, 'max result rows', maxOut, 'max U', maxU);
}
