// summary of out/*.jsonl (random-sets.mjs), and the comparison with the old test P/T on the same seeds (../code/research/out/r-*.jsonl)
import fs from 'node:fs';
const old = {};
for (const s of ['library', 'monoid', 'category', 'kill']) { const f = `../code/research/out/r-${s}.jsonl`; if (fs.existsSync(f)) for (const l of fs.readFileSync(f, 'utf8').trim().split('\n')) { const r = JSON.parse(l); old[s + '/' + r.key] = r; } }
const by = {};
for (const f of fs.readdirSync('out').filter(f => f.endsWith('.jsonl'))) for (const l of fs.readFileSync('out/' + f, 'utf8').trim().split('\n').filter(Boolean)) { const r = JSON.parse(l); (by[r.set] ||= []).push(r); }
const med = a => a.length ? a.sort((x, y) => x - y)[a.length >> 1] : null;
for (const [set, R] of Object.entries(by)) {
  const c = { inputs: R.length, closed: 0, infinite: 0, open: 0, exc: 0 };
  const bad = [], early = { ex: {}, bl: {} }, vsOld = {}, ratio = { ex: [], bl: [] }, sum = { tl: 0, ex: 0, bl: 0, tlc: 0, exc: 0, blc: 0 }; let fin = 0, onlyEx = 0, confirmed = 0, lateBl = 0;
  for (const r of R) {
    const inf = ['tl', 'ex', 'bl'].filter(m => r[m].kind === 'infinite'), cl = ['tl', 'ex', 'bl'].filter(m => r[m].kind === 'closed');
    if (inf.length && cl.length) bad.push(r.key + ' contradiction');
    for (const m of inf) if (r[m].ok === false) bad.push(r.key + ' unconfirmed ' + m); else if (r[m].ok === true) confirmed++;
    if (['tl', 'ex', 'bl'].some(m => /exception/.test(r[m].kind))) { c.exc++; bad.push(r.key + ' ' + r.tl.kind + ' ' + r.ex.kind + ' ' + r.bl.kind); continue; }
    if (inf.length) c.infinite++; else if (cl.length) c.closed++; else c.open++;
    if (r.tl.kind === 'infinite') for (const m of ['ex', 'bl']) { if (r[m].kind !== 'infinite') { bad.push(r.key + ' ' + m + ' missed: ' + r[m].kind); continue; } const d = r.tl.level - r[m].level; early[m][d] = (early[m][d] || 0) + 1; if (d < 0) bad.push(r.key + ' ' + m + ' later'); }
    if (r.tl.kind !== 'infinite' && inf.length) onlyEx++;
    if (cl.length === 3) { fin++; for (const m of ['tl', 'ex', 'bl']) { sum[m] += r[m].ms; sum[m + 'c'] += r[m].checkMs; } }
    const o = old[set + '/' + r.key]; if (o && r.bl.kind === 'infinite' && r.tl.kind === 'infinite') { const k = o.first ? 'P/T level − bl level = ' + (o.first.level - r.bl.level) : 'P/T never fired, bl ' + (r.tl.level - r.bl.level) + ' before naive'; vsOld[k] = (vsOld[k] || 0) + 1; }
  }
  console.log(set, JSON.stringify(c), '\n  levels earlier than trap/leak:', JSON.stringify(early), ' found only by ex/bl:', onlyEx, ' concrete checks passed:', confirmed);
  console.log('  closed inputs:', fin, 'total ms', Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, Math.round(v)])), '\n  against P/T:', JSON.stringify(vsOld), '\n  problems:', bad.length, bad.slice(0, 6).join(' ; '));
}
