// test/crosscheck.mjs — the engine against the slow algorithm (test/slow.mjs, frozen old modules)
// and the finite-pool brute force (test/pool.mjs, concrete.js), design §6.8.
//
//   node test/crosscheck.mjs run --kind monoid|category --from 1 --to 150 [--examples] --out f.jsonl
//   node test/crosscheck.mjs merge f1.jsonl f2.jsonl … > test/out/crosscheck.md
// `run` compares each input in its own child process (`one`, heap 6 GB, 150 s), so that an input
// that exhausts memory costs one row ("crash", with the phase it was in), not the shard; inputs
// already in the --out file are skipped (a shard can be resumed).
//
// For each input, what is compared with what:
//   engine closed, slow closed: each engine orbit's word over the input is evaluated by the old
//     Core and looked up in the slow store; the map must be a bijection (the sets of orbits are
//     compared, not only the counts); identities are compared by number;
//   engine trap or leak: the re-check and the concrete check pass, and slow is tl or open;
//   slow tl while the engine says closed, or slow closed while the engine raised: a contradiction
//     (Lemma 6);
//   engine closed: the Sym(n)-orbit counts on two consecutive pools n, n + 1 equal the engine's
//     count (n from design §6.6, moved up while two consecutive pools differ; skipped above
//     200,000 maps);
//   either side open: no comparison, counted.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { Examples, Random, Engine, ctxOf } from './load.mjs';
import { slowRun, slowLookup } from './slow.mjs';
import { stablePools, poolDefault } from './pool.mjs';

const ENGINE_MS = 20000;
const PARAMS = { maxOrbits: 3, maxDim: 2, maxGens: 2, maxSupport: 2, tlFreeGens: true };

function engineRun(dsl) {
  const t0 = Date.now();
  const ctx = ctxOf(dsl);
  ctx.deadline = t0 + ENGINE_MS;
  const it = Engine.run(ctx);
  let paused = null, extra = false;
  try {
    for (;;) {
      const r = it.next();
      if (r.done) break;
      if (r.value.ev === 'pause') {
        if (ctx.verdict && !extra) { extra = true; ctx.deadline = Date.now() + ENGINE_MS; continue; }   // the checks get a second budget
        paused = r.value.info; break;
      }
    }
  } catch (e) { return { ctx, verdict: 'error', reason: String(e.message || e), ms: Date.now() - t0 }; }
  const v = ctx.verdict;
  const out = { ctx, ms: Date.now() - t0 };
  if (!v) return Object.assign(out, { verdict: 'open', reason: 'time ' + ENGINE_MS / 1000 + ' s at ' + (paused ? paused.path + ' · ' + paused.proc : '?') });
  Object.assign(out, { verdict: v.verdict, reason: v.reason });
  if (v.verdict === 'closed') out.count = v.closed.count;
  if (ctx.checks) { out.recheck = ctx.checks.recheck.ok; out.concrete = ctx.checks.concrete ? ctx.checks.concrete.ok : null; }
  else if (v.verdict === 'closed' || v.verdict === 'trap' || v.verdict === 'leak') out.checksUnfinished = true;
  return out;
}

function compare(name, dsl) {
  const row = { name };
  process.stderr.write('phase engine\n');
  const E = engineRun(dsl);
  row.engine = E.verdict + (E.count !== undefined ? ' ' + E.count : '');
  row.engineMs = E.ms;
  if (E.reason && (E.verdict === 'open' || E.verdict === 'error')) row.engineWhy = E.reason;
  process.stderr.write('phase slow\n');
  const S = slowRun(dsl);
  row.slow = S.kind === 'closed' ? 'closed ' + S.count : S.kind === 'tl' ? S.tl : 'open';
  if (S.kind === 'open') row.slowWhy = S.why;
  row.slowMs = S.ms;
  const notes = [];
  let status = 'agree';
  const tl = E.verdict === 'trap' || E.verdict === 'leak';
  if (E.verdict === 'error') { status = 'FAIL'; notes.push('engine error: ' + E.reason); }
  else if (E.verdict === 'open') { status = 'open'; notes.push('engine open: ' + E.reason); }
  if (tl) {
    if (E.recheck !== true || E.concrete !== true) { status = 'FAIL'; notes.push('a check failed or did not finish: re-check ' + E.recheck + ', concrete ' + E.concrete); }
    if (S.kind === 'closed') { status = 'FAIL'; notes.push('contradiction: the engine raised a ' + E.verdict + ' but slow closed (Lemma 6)'); }
    else notes.push('slow ' + (S.kind === 'tl' ? S.tl + ' (concrete ✓)' : 'open'));
  }
  if (E.verdict === 'closed') {
    if (E.recheck !== true) { status = 'FAIL'; notes.push('re-check ' + E.recheck); }
    if (S.kind === 'tl') { status = 'FAIL'; notes.push('contradiction: slow found a ' + S.tl + ' (concrete ✓) but the engine closed (Lemma 6)'); }
    else if (S.kind === 'closed') {
      // the sets of orbits: each engine orbit's word looked up in slow's store
      const ctx = E.ctx, R = ctx.result.store.reps;
      const hit = new Map(); let miss = 0, ids = 0;
      for (const r of R) {
        if (!r.word.length) { ids++; continue; }
        const letters = Engine.inputLetters(ctx, r.word, Math.max(0, ...r.m.U, ...r.word.flatMap(l => l.atoms)) + 1);
        const lk = slowLookup(S, letters);
        if (!lk.ok) miss++; else hit.set(lk.key, (hit.get(lk.key) || 0) + 1);
      }
      const slowIds = S.store.reps.filter(r => !r.word.length).length;
      const bij = miss === 0 && [...hit.values()].every(c => c === 1) && hit.size + ids === S.count && ids === slowIds;
      if (!bij) { status = 'FAIL'; notes.push(`orbit sets differ: ${miss} engine words not in slow's store, ${[...hit.values()].filter(c => c > 1).length} slow orbits hit twice, identities ${ids} / ${slowIds}, counts ${E.count} / ${S.count}`); }
      else notes.push('orbit sets equal (bijection)');
    } else notes.push('slow open (' + S.why + ')');
    // finite pools
    process.stderr.write('phase pool\n');
    const n0 = poolDefault(dsl);
    const { n, a, b, tried } = stablePools(dsl, n0);
    if (a.skipped || b.skipped) { row.pool = 'skipped'; notes.push('pool skipped (> 200,000 maps)'); }
    else {
      row.pool = `${a.orbits} / ${b.orbits} (n = ${n})` + (n > n0 ? '; pools ' + tried.map(t => t[0] + ': ' + t[1]).join(', ') : '');
      if (!(a.orbits === b.orbits && a.orbits === E.count)) { status = 'FAIL'; notes.push(`pool counts ${a.orbits}, ${b.orbits} differ from the engine's ${E.count}`); }
    }
  }
  if (status === 'agree' && S.kind === 'open') status = 'slow open';
  row.status = status;
  row.notes = notes.join('; ');
  return row;
}

const CHILD_MS = 150000, CHILD_HEAP = 6144;
const inputOf = (kind, key) => {
  if (kind === 'library') { const ex = Examples.find(e => e.id === key); return { name: key, dsl: ex.dsl, group: 'library' }; }
  const ex = Random.randomExample(+key, Object.assign({ category: kind === 'category' }, PARAMS));
  return { name: kind + ' ' + key, group: kind, ex };
};
// one input, in this process: prints its row as the last line of stdout
function runOne(args) {
  const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
  const inp = inputOf(opt('--kind', 'monoid'), opt('--key', '1'));
  let row;
  if (inp.group === 'library') row = Object.assign({ group: 'library' }, compare(inp.name, inp.dsl));
  else if (!inp.ex.built) row = { group: inp.group, name: inp.name, status: 'no draw', notes: inp.ex.error || 'no draw' };
  else {
    row = compare(inp.name, inp.ex.dsl);
    row.group = inp.group;
    row.flags = [inp.ex.trivial ? 'trivial' : '', inp.ex.genTL ? 'a generator is a trap or leak' : ''].filter(Boolean).join(', ');
  }
  process.stdout.write(JSON.stringify(row) + '\n');
}
function runShard(args) {
  const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
  const kind = opt('--kind', 'monoid'), from = +opt('--from', 1), to = +opt('--to', 150), out = opt('--out', null);
  const done = new Set(out && fs.existsSync(out) ? fs.readFileSync(out, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l).name) : []);
  const emit = row => { const line = JSON.stringify(row); if (out) fs.appendFileSync(out, line + '\n'); console.log(line); };
  const keys = [];
  if (args.includes('--examples')) for (const ex of Examples) if (!ex.heavy) keys.push(['library', ex.id, ex.id]);
  for (let seed = from; seed <= to; seed++) keys.push([kind, String(seed), kind + ' ' + seed]);
  for (const [k, key, name] of keys) {
    if (done.has(name)) continue;
    const t0 = Date.now();
    const r = spawnSync(process.execPath, ['--max-old-space-size=' + CHILD_HEAP, fileURLToPath(import.meta.url), 'one', '--kind', k, '--key', key],
      { encoding: 'utf8', timeout: CHILD_MS, maxBuffer: 1 << 26 });
    const last = (r.stdout || '').trim().split('\n').pop();
    let row = null;
    try { row = JSON.parse(last); } catch { row = null; }
    if (!row || r.status !== 0) {
      const phase = ((r.stderr || '').match(/phase (\w+)/g) || ['phase ?']).pop().slice(6);
      const oom = /heap out of memory/.test(r.stderr || '');
      const why = oom ? 'out of memory (' + CHILD_HEAP / 1024 + ' GB heap)' : r.error && r.error.code === 'ETIMEDOUT' ? 'killed after ' + CHILD_MS / 1000 + ' s' : 'exit ' + r.status + (r.signal ? ' ' + r.signal : '');
      row = { group: k === 'library' ? 'library' : k, name, status: 'crash', notes: 'the child process died in phase ' + phase + ': ' + why, engineMs: Date.now() - t0 };
    }
    emit(row);
  }
}
// engine verdict × slow verdict
function crossTable(rows) {
  const kinds = ['closed', 'trap', 'leak', 'open'];
  const head = r => (r || '').split(' ')[0];
  const n = (e, sl) => rows.filter(r => head(r.engine) === e && head(r.slow) === sl).length;
  return ['Engine verdict (rows) against the slow verdict (columns):', '',
    '| engine \\ slow | ' + kinds.join(' | ') + ' |', '| --- | ' + kinds.map(() => '---').join(' | ') + ' |',
    ...kinds.map(e => '| ' + e + ' | ' + kinds.map(sl => n(e, sl)).join(' | ') + ' |')];
}
// what the disagreements were and what was done (E-4)
const INVESTIGATED = ['What was investigated:', '',
  '- **Trap against leak.** Where both sides find a witness but with different labels (the engine a trap, slow a leak, or the other way), there is no contradiction: Lemma 6 needs either one, Definition 5\'s two clauses can both hold for one morphism, and the two sides find different morphisms (the engine\'s comes from Lemma 14, carried up by Claims 11 and 25; slow takes the first pump it finds). Each side\'s own witness passes concrete.js.',
  '- **Engine open.** The engine is loyal to the proof and slow by design; within 20 s it stops on the time budget or on the nominalisation limit (Σ |supp X|!·|supp Y|! > 100,000, design §1.2). No comparison is made for these rows.',
  '- **Category seeds 56 and 99 (fixed in verify.js).** The re-check first reported "orbits pairwise distinct: 1 repeated": the inclusion A(a) → B(a) and the identity of A(a) had the same key, because Canon2\'s serial lines do not include a set\'s support and the three tables of the key had different supports with the same row patterns. The verifier\'s key now refines all three tables over one common set of atoms. The engine\'s own keys were not affected: they carry the object orbits and their arguments.',
  '- **Category seed 144 (pool rule changed in pool.mjs).** The pool of n = 5 atoms gave 116 orbits, pools 6 and 7 gave 117, as the engine and slow do. One orbit of ⟨Σ⟩ has |U| = 6 > 5, so it has no instance in a pool of 5 atoms. The pool size now moves up while two consecutive pools differ.',
  '- **Monoid seeds 40 and 92 (fixed in engine.js).** The first shards ran out of an 8 GB heap: Lemma 21\'s rounds kept, for each orbit record, an array as long as Σ~ (59,620 generator orbits on seed 40) for the memoised extensions. It is now a Map holding only the extensions met. Each input now runs in its own child process, so that one input cannot end a shard.',
  '- **Object names (fixed in objects.js).** On category seeds 25, 119 and 121 a declared object A(a) whose set does not depend on a (its least support is empty) was named A(aNaN). Such a parameter now prints as _.'];
function merge(files) {
  const rows = files.flatMap(f => fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)));
  const by = s => rows.filter(r => r.status === s).length;
  const lines = ['# Crosscheck: the engine, the slow algorithm, finite pools (test/crosscheck.mjs)', '',
    'Engine: the new engine to the end, then its re-check and concrete check (20 s, plus 20 s for the checks). Slow: test/slow.mjs on the frozen old modules (maxLen 12, maxOrbits 20,000, maxSupp 12, 20 s); its traps and leaks are confirmed by concrete.js. Pool: Sym(n)-orbits of concrete maps on pools n and n + 1 (test/pool.mjs), for closed verdicts.', '',
    'Random draws: seeds 1–150, monoid and category, with the page\'s defaults (orbits ≤ 3, dim ≤ 2, generators ≤ 2, supports ≤ 2). Draws the page would skip (trivial, or a generator that is itself a trap or leak) are kept and flagged.', '',
    `Summary: ${rows.length} inputs; agree ${by('agree')}; slow open (no comparison of the sets of orbits) ${by('slow open')}; engine open ${by('open')}; no draw ${by('no draw')}; crash (a child process out of memory or killed) ${by('crash')}; FAIL ${by('FAIL')}.`, '',
    ...crossTable(rows), '',
    ...INVESTIGATED, '',
    '| input | engine | slow | pool | status | what was compared | flags | engine ms | slow ms |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
    ...rows.map(r => `| ${r.name} | ${r.engine || ''}${r.engineWhy ? ' (' + r.engineWhy.replace(/\|/g, '/') + ')' : ''} | ${r.slow || ''}${r.slowWhy ? ' (' + r.slowWhy + ')' : ''} | ${r.pool || ''} | ${r.status} | ${(r.notes || '').replace(/\|/g, '/')} | ${r.flags || ''} | ${r.engineMs ?? ''} | ${r.slowMs ?? ''} |`), ''];
  process.stdout.write(lines.join('\n'));
}
const [cmd, ...rest] = process.argv.slice(2);
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (cmd === 'run') runShard(rest);
  else if (cmd === 'one') runOne(rest);
  else if (cmd === 'merge') merge(rest);
  else { console.error('usage: crosscheck.mjs run … | merge files…'); process.exit(2); }
}
