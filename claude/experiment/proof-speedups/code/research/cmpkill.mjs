import fs from 'node:fs';
const rows = fs.readFileSync('out/r-kill.jsonl', 'utf8').trim().split('\n').map(l => JSON.parse(l));
const truth = {};
for (const f of ['out/rk-d2.jsonl', 'out/rk-d3.jsonl', 'out/rk-d3V.jsonl']) for (const l of fs.readFileSync(f, 'utf8').trim().split('\n')) { const s = JSON.parse(l); truth[s.name] = s; }
const c = {}; const inc = k => c[k] = (c[k] || 0) + 1; const ex = [];
for (const r of rows) {
  const t = truth[r.name], nv = r.naive.verdict;
  if (t.ellp === null) { inc('solver orbit-finite: naive ' + nv); if (r.fires) inc('solver orbit-finite but a test fired'); }
  else {
    if (nv === 'trap' || nv === 'leak') { if (r.naive.level === t.ellp) inc('solver orbit-infinite: naive level = ell\''); else { inc('naive level != ell\''); ex.push([r.name, r.naive.level, t.ell, t.ellp]); } }
    else inc('solver orbit-infinite: naive ' + nv);
    if (r.first) inc('solver orbit-infinite: a test fired');
  }
}
console.log(c); console.log(ex.slice(0, 10));
const fl = {}; for (const r of rows) if (r.first) { const k = 'test@' + r.first.level + ' naive@' + r.naive.level; fl[k] = (fl[k] || 0) + 1; } console.log(fl);
const h = {}; for (const r of rows) { const t = truth[r.name]; if (t.ellp !== null) h[t.ellp] = (h[t.ellp] || 0) + 1; } console.log('ell\' histogram', h);
