// Fill report.tmpl.md with the tables from tables.mjs and write ../REPORT.md.
// CLOCKNAIVE and CLOCKLEVEL come from the host naive run on clock(3, 3) in out/n3-naive.jsonl, if present.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const here = new URL('.', import.meta.url).pathname;
const t = n => execFileSync('node', [here + 'tables.mjs', String(n)], { encoding: 'utf8' }).trim();
let s = fs.readFileSync(here + 'report.tmpl.md', 'utf8');
s = s.replace('TABLE1', t(1)).replace('PART2', t(2)).replace('TABLE3', t(3)).replace('TABLE4', t(4));
const rows = fs.readFileSync(here + 'out/n3-naive.jsonl', 'utf8').trim().split('\n').map(l => JSON.parse(l));
const c = rows.filter(r => r.fam === 'clock' && r.mode === 'naive').pop();
let naive = 'open after 300 s at level 3 (part 2)', level = '3';
if (c && c.levels) {
  const lv = c.levels.length - 1;
  naive = c.verdict.startsWith('open') ? `still open after ${Math.round(c.ms / 1000)} s, at level ${lv} with ${c.orbits} orbits` : `${c.verdict} at level ${c.level}, ${c.orbits} orbits, ${Math.round(c.ms / 1000)} s`;
  level = String(lv);
}
s = s.replace('CLOCKNAIVE', naive).replace('CLOCKLEVEL', level);
fs.writeFileSync(here + '../REPORT.md', s);
console.log('wrote REPORT.md; clock:', naive);
