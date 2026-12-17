// research/tables.mjs — the tables of REPORT.md from research/out/*.jsonl
import fs from 'node:fs';
const rd = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
const O = 'out/';
const sec = ms => ms === undefined || ms === null ? '' : ms < 1000 ? ms + ' ms' : (ms / 1000).toFixed(ms < 10000 ? 1 : 0) + ' s';
const sum = a => a.reduce((s, x) => s + x, 0);
const pt = x => x ? x.o + '(' + (x.t.length > 5 ? x.t.slice(0, 2).join(',') + ',…,' + x.t.slice(-2).join(',') : x.t.join(',')) + ')' : '';
const naiveCell = r => {
  if (!r) return 'not run';
  const v = r.verdict;
  const reached = r.levels ? (r.mode === 'naive' ? r.levels.length - 1 : r.levels.length) : null;
  const orbits = r.orbits;
  if (v === 'crash') return r.why === 'out of memory' ? `out of memory (12 GB heap) after ${sec(r.wallMs)}` : `killed after ${sec(r.wallMs)}: a single step ran more than 120 s past the 900 s budget`;
  if (v === 'trap' || v === 'leak') return `${v} at level ${r.level || r.len}, ${orbits} orbits, ${sec(r.ms)}`;
  return `open (${(r.why || v).replace('open: ', '')}) at level ${reached}, ${orbits} orbits, ${sec(r.ms)}`;
};
function part1() {
  const slow = [...rd(O + 'l1-slow.jsonl'), ...rd(O + 'l3-slow.jsonl')];
  const host = rd(O + 'naive-host.jsonl');
  const tests = rd(O + 'tests.jsonl');
  for (const fam of ['L3', 'L1']) {
    const tname = fam === 'L3' ? 'P' : 'T';
    console.log(`\n| ${fam === 'L3' ? 'd' : 'K'} | e = ord σ | naive: test/slow.mjs | naive: host (src/) | ${tname}: compositions | ${tname}: time (table / word check) | trap: length, witness |`);
    console.log('| --- | --- | --- | --- | --- | --- | --- |');
    const ns = [...new Set(tests.filter(r => r.fam === fam).map(r => +r.n))].sort((a, b) => a - b);
    for (const n of ns) {
      const t = tests.find(r => r.fam === fam && +r.n === n);
      const s = slow.find(r => r.fam === fam && +r.n === n);
      const h = host.find(r => r.fam === fam && +r.n === n);
      const tt = t.testMs - (t.confirmMs || 0);
      const wit = `${t.len}, (${pt(t.x)}, ${t.A.length ? '{' + (t.A.length > 4 ? t.A[0] + ',…,' + t.A[t.A.length - 1] : t.A.join(',')) + '}' : '∅'})`;
      console.log(`| ${n} | ${t.order} | ${naiveCell(s)} | ${naiveCell(h)} | ${t.testCompositions} | ${sec(tt)} / ${sec(t.confirmMs)} | ${t.verdict} ${wit}${t.def5 && t.concrete ? ' ✓✓' : ' ✗'} |`);
    }
  }
}
function part3() {
  const sets = [['library', 'r-library.jsonl'], ['monoid seeds 1–150', 'r-monoid.jsonl'], ['category seeds 1–150', 'r-category.jsonl'], ['kill-or-mirror', 'r-kill.jsonl']];
  console.log('\n| inputs | naive: closed / trap or leak / open | a test fired | first firing: P / T / TP | levels earlier than naive: 0 / 1 / 2+ | fired where naive closed | wrong outputs | f† cross-checks (mismatches) |');
  console.log('| --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const [name, f] of sets) {
    const rows = rd(O + f).filter(r => !r.status);
    const nd = rd(O + f).filter(r => r.status).length;
    const v = k => rows.filter(r => r.naive.verdict === k).length;
    const tl = v('trap') + v('leak');
    const fired = rows.filter(r => r.fires > 0);
    const fb = k => fired.filter(r => r.first.test === k).length;
    const e = k => fired.filter(r => r.earlier === k).length;
    const e2 = fired.filter(r => r.earlier >= 2).length;
    const closedFired = rows.filter(r => r.naive.verdict === 'closed' && r.fires > 0).length;
    const bugs = sum(rows.map(r => r.bugs.length));
    const dc = sum(rows.map(r => r.dag.compared)), dm = sum(rows.map(r => r.dag.nMismatch));
    console.log(`| ${name} (${rows.length}${nd ? ' + ' + nd + ' no draw' : ''}) | ${v('closed')} / ${tl} / ${v('open')} | ${fired.length} | ${fb('P')} / ${fb('T')} / ${fb('TP')} | ${e(0)} / ${e(1)} / ${e2} | ${closedFired} | ${bugs} | ${dc} (${dm}) |`);
  }
}
const ellOf = (fam, a) => fam === 'N3' ? a[0] * a[1] * a[1] : fam === 'cycle' ? a[0] : fam === 'Pm' ? [1, 1, 2, 6, 24][a[0]] : fam === 'clock' ? a[1] * a[1] : null;
const keyOf = (fam, a) => fam + '(' + a.join(', ') + ')';
// the naive runs: test/slow.mjs first, else the host
function naiveRuns() {
  const m = new Map();
  const put = (k, src, r) => { if (!m.has(k)) m.set(k, {}); m.get(k)[src] = r; };
  for (const r of [...rd(O + 'n3-naive.jsonl'), ...rd(O + 'l1-slow.jsonl'), ...rd(O + 'l3-slow.jsonl'), ...rd(O + 'naive-host.jsonl')]) {
    const a = Array.isArray(r.n) ? r.n : String(r.n).split(',').map(Number);
    put(keyOf(r.fam, a), r.mode === 'slow' ? 'slow' : 'host', r);
  }
  for (const r of rd(O + 'part2.jsonl')) put(keyOf(r.fam, r.args), 'part2', r);
  return m;
}
const p2cell = r => r.naive ? `${r.naive.kind} at level ${r.naive.level}, ${r.orbits} orbits, ${sec(r.ms)}` : `open (${r.kind.replace('open: ', '')}) at level ${r.levels.length - 1}, ${r.orbits} orbits, ${sec(r.ms)}`;
function part2() {
  const rows = rd(O + 'part2.jsonl');
  console.log('\n| input | ℓ′ | naive (host) | what the tests said, per record |');
  console.log('| --- | --- | --- | --- |');
  for (const r of rows) {
    const w = Object.entries(r.whyCounts || {}).filter(([k]) => k !== 'identity').map(([k, c]) => `${k}: ${c}`).join('; ');
    console.log(`| ${keyOf(r.fam, r.args)} | ${ellOf(r.fam, r.args)} | ${p2cell(r)} | ${w} |`);
  }
}
function part4() {
  const eng = new Map(); for (const r of rd(O + 'engine.jsonl')) eng.set(keyOf(r.fam, r.args), r);
  const nv = naiveRuns();
  const tests = rd(O + 'tests.jsonl');
  console.log('\n| input | ℓ′ | engine: verdict, last step, word length | engine: compositions, records, time | naive: test/slow.mjs | naive: host |');
  console.log('| --- | --- | --- | --- | --- | --- |');
  const fo = ['N3', 'cycle', 'Pm', 'clock', 'L1', 'L3'];
  const es = [...eng].sort((a, b) => fo.indexOf(a[1].fam) - fo.indexOf(b[1].fam) || String(a[1].args).localeCompare(String(b[1].args), undefined, { numeric: true }));
  for (const [k, r] of es) {
    const ell = r.fam === 'L1' || r.fam === 'L3' ? (tests.find(t => t.fam === r.fam && +t.n === r.args[0]) || {}).order : ellOf(r.fam, r.args);
    const where = r.certStep ? r.certStep.replace(/ @ .*/, '') : '';
    const v = r.verdict === 'budget' ? `open (budget 300 s; the step in progress ended at ${sec(r.ms)})` : r.verdict + (r.reason ? ' (' + r.reason.replace('not finished within the limit: ', '') + ')' : '');
    const N = nv.get(k) || {};
    const host = N.host ? naiveCell(N.host) : N.part2 ? p2cell(N.part2) : '—';
    console.log(`| ${k} | ${ell} | ${v}${where ? ', ' + where : ''}${r.certLen ? ', ' + r.certLen : ''} | ${r.stats.compositions}, ${r.stats.records}, ${sec(r.ms)} | ${N.slow ? naiveCell(N.slow) : '—'} | ${host} |`);
  }
}
const which = process.argv[2] || 'all';
if (which === 'all' || which === '1') part1();
if (which === 'all' || which === '2') part2();
if (which === 'all' || which === '3') part3();
if (which === 'all' || which === '4') part4();
