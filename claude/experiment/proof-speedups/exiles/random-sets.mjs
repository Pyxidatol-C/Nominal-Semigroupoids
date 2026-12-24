// random-sets.mjs <set> [--from a --to b] [--files f.jsonl,…] [--ms budget per run]
// The three checks of exiles.mjs on every input of a set, one JSON line per input, then a summary on stderr.
// What is checked:  no check fires on an input that another one closes (soundness);  ex fires no later than tl,
// and bl no later than ex;  on the kill-or-mirror systems the level of tl is the solver's ell'.
import { run, inputs, randomInput } from './exiles.mjs';
const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
const set = a[0], lim = { ms: +opt('--ms', 20000), maxLen: 12, maxOrbits: 20000 };
let list;
if (set === 'monoid' || set === 'category') { list = []; for (let s = +opt('--from', 1); s <= +opt('--to', 150); s++) { const i = randomInput(set, s); if (i) list.push(i); } }
else list = inputs(set, opt('--files', '').split(',').filter(Boolean));
for (const inp of list) {
  const row = { set, key: inp.key, ellp: inp.ellp };
  for (const mode of ['tl', 'ex', 'bl']) {
    let S; try { S = run(inp.dsl, mode, lim); } catch (e) { S = { kind: 'exception: ' + e.message }; }
    row[mode] = { kind: S.kind, level: S.hit && S.hit.level, N: S.hit && S.hit.N, ok: S.hit && S.hit.ok, orbits: S.orbits, comps: S.compositions, ms: S.ms, checkMs: S.checkMs };
  }
  console.log(JSON.stringify(row));
}
