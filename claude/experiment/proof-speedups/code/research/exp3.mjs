// research/exp3.mjs — soundness and reach of T and P inside naive saturation.
//
//   node exp3.mjs run --set library|monoid|category|kill --out f.jsonl [--from 1 --to 150] [--files a.jsonl,…] [--par 4]
//   node exp3.mjs one --set … --key …          (one input, one JSON line)
//
// Per input: the host saturation (lib.mjs) with naive's own search and the tests on every new record,
// run until naive's own verdict (its first confirmed trap or leak, or closure), or the limits
// maxLen 12, maxOrbits 20,000, 30 s (test/slow.mjs's defaults, 30 s instead of 20).  Also, on every
// record where both are cheap, f† from lib.dagger is compared with nominal.js's dagOf (the explicit
// permutation of X†: its order, and identity iff SEMI? passes).
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { host, dagger, N, O, C } from './lib.mjs';
import { Examples, Random } from '../test/load.mjs';

const PARAMS = { maxOrbits: 3, maxDim: 2, maxGens: 2, maxSupport: 2, tlFreeGens: true };
const LIM = { maxLen: 12, maxOrbits: 20000, ms: 30000 };

export function killDsl(sys) {
  const names = ['a', 'b'];
  const L = ['# ' + sys.name + ' (kill-or-mirror, randkill.py)'];
  for (const [K, ar] of Object.entries(sys.kinds)) L.push(`orbit ${K} ${ar}`);
  sys.gens.forEach((g, gi) => {
    const ps = names.slice(0, g.p);
    L.push(`gen [${ps.join(' ')}] f${gi + 1}`);
    for (const [K, pat, out] of g.rows) {
      const args = pat.map((j, i) => j === null ? 'x' + (i + 1) : ps[j]);
      const vars = args.filter(a => a.startsWith('x'));
      const conds = vars.flatMap(v => ps.map(p => v + ' != ' + p));
      const rhs = out[0] === 'bot' ? 'bot' : out[0] + '(' + out[1].map(([s, i]) => s === 'u' ? args[i] : ps[i]).join(', ') + ')';
      L.push(`  ${K}(${args.join(', ')}) -> ${rhs}` + (conds.length ? ' | ' + conds.join(', ') : ''));
    }
    L.push('  bot -> bot');
  });
  return L.join('\n') + '\n';
}

function inputOf(set, key, files) {
  if (set === 'library') { const ex = Examples.find(e => e.id === key); return { name: key, dsl: ex.dsl, truth: ex.verdict + (ex.count ? ' ' + ex.count : '') }; }
  if (set === 'kill') {
    for (const f of files) for (const l of fs.readFileSync(f, 'utf8').trim().split('\n')) { const s = JSON.parse(l); if (s.name === key) return { name: key, dsl: killDsl(s), truth: s.ell === null ? 'orbit-finite' : 'ell ' + s.ell + ', ell\' ' + s.ellp, ell: s.ell, ellp: s.ellp }; }
    throw new Error('no system ' + key);
  }
  const ex = Random.randomExample(+key, Object.assign({ category: set === 'category' }, PARAMS));
  if (!ex.built) return { name: set + ' ' + key, dsl: null, why: ex.error || 'no draw' };
  return { name: set + ' ' + key, dsl: ex.dsl, flags: [ex.trivial ? 'trivial' : '', ex.genTL ? 'a generator is a trap or leak' : ''].filter(Boolean).join(', ') };
}

// the order of an index array (a permutation) as a permutation
function permOrder(arr) {
  const seen = new Array(arr.length).fill(false); let o = 1;
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  for (let i = 0; i < arr.length; i++) { if (seen[i]) continue; let L = 0, j = i; while (!seen[j]) { seen[j] = true; j = arr[j]; L++; } o = o / gcd(o, L) * L; }
  return o;
}
function runOne(set, key, files) {
  const inp = inputOf(set, key, files);
  const row = { set, name: inp.name, truth: inp.truth, flags: inp.flags };
  if (!inp.dsl) return Object.assign(row, { status: 'no draw', why: inp.why });
  const dagChecks = { compared: 0, mismatches: [] };
  let R0 = null;
  const S = host(inp.dsl, Object.assign({ tests: true, search: true, stop: 'naive' }, LIM, {
    onRecord: (rec, n, ctx) => {
      // dagger cross-check on small X†
      const m = rec.m, X = m.src, Y = m.tgt;
      if (X.T !== Y.T || !X.T.strong || X.T.mu[0] < 1) return;
      const fact = k => k <= 1 ? 1 : k * fact(k - 1);
      if (X.T.mu[1] * fact(X.T.mu[0]) > 720) return;
      const R = ctx.R;
      const mine = dagger(R, m);
      let theirs = null;
      try { theirs = N.dagOf(R, m); } catch (e) { theirs = null; }
      dagChecks.compared++;
      const tTop = theirs !== null && new Set(theirs).size === theirs.length;
      if (mine.ok !== tTop) { dagChecks.mismatches.push({ level: n, mine: mine.ok, theirs: !!theirs, why: mine.why }); return; }
      if (!mine.ok) return;
      const ord = permOrder(theirs);
      const isId = theirs.every((v, i) => v === i);
      const semi = N.semiFail(R, m) === null;
      if (ord !== mine.order || isId !== mine.identity || isId !== semi) dagChecks.mismatches.push({ level: n, mineOrder: mine.order, theirOrder: ord, mineId: mine.identity, theirId: isId, semi });
    },
  }));
  const naive = S.naive ? { verdict: S.naive.kind, level: S.naive.level, len: S.naive.len, tests: S.naive.tests } : S.kind === 'closed' ? { verdict: 'closed', count: S.store.reps.length } : { verdict: 'open', why: S.kind };
  const byTest = {};
  for (const f of S.fires) byTest[f.test] = (byTest[f.test] || 0) + 1;
  const ft = S.firstTest;
  Object.assign(row, {
    naive, levels: S.levels, orbits: S.store.reps.length, ms: S.ms, testMs: S.testMs, testRuns: S.testRuns,
    fires: S.fires.length, byTest,
    first: ft ? { test: ft.test, label: ft.label, level: ft.level, recLen: ft.recLen, N: ft.N, e: ft.e, len: ft.len, x: ft.x, A: ft.A } : null,
    earlier: ft && S.naive ? S.naive.level - ft.level : null,
    bugs: S.bugs.map(b => ({ level: b.level, test: b.test, why: b.why })), dag: { compared: dagChecks.compared, mismatches: dagChecks.mismatches.slice(0, 3), nMismatch: dagChecks.mismatches.length },
  });
  if (naive.verdict === 'closed' && S.fires.length) row.contradiction = 'a test fired but naive closed';
  if (inp.ell === null && inp.ellp === null && S.fires.length) row.contradiction = 'a test fired on a system the solver proves orbit-finite';
  return row;
}
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const cmd = args[0];
if (cmd === 'one') {
  const set = opt('--set'), key = opt('--key'), files = (opt('--files', '') || '').split(',').filter(Boolean);
  let row;
  try { row = runOne(set, key, files); } catch (e) { row = { set, name: key, status: 'exception', why: String(e.message || e), stack: String(e.stack).slice(0, 600) }; }
  process.stdout.write(JSON.stringify(row) + '\n');
} else if (cmd === 'run') {
  const set = opt('--set'), out = opt('--out'), par = +opt('--par', 4), files = opt('--files', '');
  let keys = [];
  if (set === 'library') keys = Examples.map(e => e.id);
  else if (set === 'kill') keys = files.split(',').flatMap(f => fs.readFileSync(f, 'utf8').trim().split('\n').map(l => JSON.parse(l).name));
  else for (let s = +opt('--from', 1); s <= +opt('--to', 150); s++) keys.push(String(s));
  const done = new Set(fs.existsSync(out) ? fs.readFileSync(out, 'utf8').trim().split('\n').filter(Boolean).map(l => { const r = JSON.parse(l); return r.key; }) : []);
  keys = keys.filter(k => !done.has(k));
  let i = 0, running = 0;
  const next = () => {
    while (running < par && i < keys.length) {
      const key = keys[i++]; running++;
      const t0 = Date.now();
      const ch = spawn(process.execPath, ['--max-old-space-size=8192', fileURLToPath(import.meta.url), 'one', '--set', set, '--key', key, '--files', files], { stdio: ['ignore', 'pipe', 'pipe'] });
      let so = '', se = '';
      ch.stdout.on('data', d => so += d); ch.stderr.on('data', d => se += d);
      const kill = setTimeout(() => ch.kill('SIGKILL'), 240000);
      ch.on('close', (code, sig) => {
        clearTimeout(kill);
        let row;
        try { row = JSON.parse(so.trim().split('\n').pop()); } catch { row = { set, name: key, status: 'crash', why: /heap out of memory/.test(se) ? 'out of memory' : sig ? 'killed' : 'exit ' + code, err: se.slice(-400) }; }
        row.key = key; row.wallMs = Date.now() - t0;
        fs.appendFileSync(out, JSON.stringify(row) + '\n');
        running--; next();
      });
    }
  };
  next();
}
