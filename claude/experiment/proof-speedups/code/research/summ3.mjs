import fs from 'node:fs';
const files = process.argv.slice(2);
for (const f of files) {
  const rows = fs.readFileSync(f, 'utf8').trim().split('\n').map(l => JSON.parse(l));
  const c = {}; const inc = k => c[k] = (c[k] || 0) + 1;
  const earlier = {}; const firesBy = {}; let bugs = 0, contra = 0, dagCmp = 0, dagMis = 0, firedInputs = 0;
  const firstBy = {};
  for (const r of rows) {
    if (r.status) { inc('status ' + r.status); continue; }
    inc('naive ' + r.naive.verdict + (r.naive.verdict === 'open' ? ' (' + r.naive.why + ')' : ''));
    if (r.fires) { firedInputs++; for (const [k, v] of Object.entries(r.byTest)) firesBy[k] = (firesBy[k] || 0) + v; firstBy[r.first.test] = (firstBy[r.first.test] || 0) + 1; }
    if (r.first && r.earlier !== null) earlier[r.earlier] = (earlier[r.earlier] || 0) + 1;
    if (r.first && r.naive.verdict === 'open') inc('test fired, naive open');
    if (r.naive.verdict === 'trap' || r.naive.verdict === 'leak') inc(r.first ? 'naive tl, test fired' : 'naive tl, no test fired');
    bugs += r.bugs.length; if (r.contradiction) { contra++; console.log('CONTRA', r.name, r.contradiction); }
    dagCmp += r.dag.compared; dagMis += r.dag.nMismatch;
    if (r.bugs.length) console.log('BUG', r.name, JSON.stringify(r.bugs.slice(0, 2)));
    if (r.dag.nMismatch) console.log('DAGMIS', r.name, JSON.stringify(r.dag.mismatches));
  }
  console.log(f, rows.length, JSON.stringify(c), 'inputs with a firing', firedInputs, 'fires by test', JSON.stringify(firesBy), 'first by test', JSON.stringify(firstBy), 'levels earlier', JSON.stringify(earlier), 'bugs', bugs, 'contradictions', contra, 'dagger cross-checks', dagCmp, 'mismatches', dagMis);
}
