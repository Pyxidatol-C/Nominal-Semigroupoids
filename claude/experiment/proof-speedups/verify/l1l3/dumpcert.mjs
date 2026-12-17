// run the agent's host in tests mode and dump the certificate word that its concrete check evaluates
import { host, K } from './fast/research/lib.mjs';
import { L1, L3, landauPerm } from './fast/research/families.mjs';
import fs from 'node:fs';
const out = [];
const ev = K.evalWord; let captured = [];
K.evalWord = (C, w, p) => { captured.push(w); return ev(C, w, p); };
for (const job of process.argv.slice(2)) {
  const [fam, ns] = job.split(':'); const n = +ns;
  const lp = landauPerm(n);
  const dsl = fam === 'L3' ? L3(n, lp.sigma) : L1(n, lp.sigma);
  captured = [];
  const S = host(dsl, { tests: true, search: false, stop: 'test', ms: 120000 });
  const f = S.firstTest;
  const words = captured.filter(w => w.length === f.len);
  const w = words[words.length - 1];
  const gens = S.ctx.Cc.gens.map(g => ({ label: g.label, supp: g.supp }));
  out.push({ fam, n, sigma: lp.sigma, e: lp.order, test: f.test, label: f.label, len: f.len, x: f.x, A: f.A, gens, word: w.map(l => ({ gen: l.gen, atoms: l.atoms })) });
  console.error(fam, n, f.test, f.label, f.len, JSON.stringify(f.x), JSON.stringify(f.A), 'distinct words captured of length len:', new Set(words.map(x => JSON.stringify(x))).size);
}
fs.writeFileSync(process.env.OUT || 'certs.json', JSON.stringify(out));
