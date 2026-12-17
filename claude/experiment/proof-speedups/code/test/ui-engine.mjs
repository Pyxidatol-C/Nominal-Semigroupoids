// ui-engine.mjs — the engine build (dist/step-by-step.html) in headless Chrome: the joint checks of
// design §9 and the user's stepping rules.
//   node test/ui-engine.mjs [--build FILE] [--out DIR] [--sec4 SECONDS] [--sec4-full] [--only a,b,…]
// Parts (all by default; --only picks some): boot, next, light, kinds, copy, random, batch, sec4, hot.
//   boot    opening the page: the default example (se) is loaded, exactly its first step is shown,
//           and nothing more runs (2 s later: still one step, Next enabled, no progress)
//   next    Next step, one click at a time, through se to its verdict (each click adds exactly one step)
//   light   Run to the end on every light library example: the verdict and count of examples.js
//           (design §5), the re-check ✓ shown, the concrete check ✓ shown for traps and leaks; then
//           every step is selected and its detail must render (no fallback, no "undefined"/"NaN"),
//           every lazy list opened must load
//   kinds   the step kinds seen, against the 28 of design §4.3; random monoid seed 43 adds reuse and claim25
//   copy    every Copy button of a trap's verdict panel and detail: no exception
//   random  Draw and load (seed 43), run to the end
//   batch   a batch of 10 draws: 10 rows, "check failures: 0"
//   sec4    Run to the end on sec4: live progress for SECONDS (default 70): the status changes at least
//           every 600 ms, the compositions grow, nodes appear; then Stop (answered, no step after it),
//           then Run to the end resumes (progress again, new steps); with --sec4-full it runs to the verdict
//   hot     reload with a window.claude.hot stub: a snapshot at step 3 of se comes back at step 3
//           (DSL, fields, selection) and nothing more runs; a finished del comes back finished
// Writes DIR/report.json (default test/out/ui-engine) and a few screenshots. Exit 1 on any failure.
import { launch, hotStub, serve } from './cdp.mjs';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const CALC = dirname(dirname(fileURLToPath(import.meta.url)));
const args = process.argv.slice(2);
const opt = (f, d) => { const i = args.indexOf(f); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const BUILD = resolve(opt('--build', join(CALC, 'dist', 'step-by-step.html')));
const OUT = resolve(opt('--out', join(CALC, 'test', 'out', 'ui-engine')));
const SEC4_S = +opt('--sec4', '70');
const SEC4_FULL = args.includes('--sec4-full');
const ONLY = opt('--only', 'boot,next,light,kinds,copy,random,batch,sec4,hot').split(',');
const Examples = createRequire(import.meta.url)(join(CALC, 'src', 'examples.js'));
mkdirSync(OUT, { recursive: true });
if (!existsSync(BUILD)) { console.error('no build at ' + BUILD); process.exit(2); }

const results = [];
const ok = (name, cond, detail) => { results.push({ name, ok: !!cond, detail }); console.log((cond ? 'ok   ' : 'FAIL ') + name + (detail !== undefined ? '  ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 400) : '')); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ALL_KINDS = ['input', 'measure', 'base', 'split', 'inclusion', 'gamma', 'gamma-prime', 'claim25', 'claim26', 'assemble', 'nominalise', 'lemma23b', 'forget', 'dagger',
  'round', 'reuse', 'cut', 'strong-closed', 'subst', 'gc-input', 'quotient', 'claim11', 'claim12', 'saturate', 'lemma14', 'verdict', 'verify', 'error'];

const srv = await serve(dirname(BUILD));
const URL_ = srv.url + basename(BUILD);
const b = await launch({ dir: join(OUT, 'chrome') });
let p;
const where = () => p.eval(`document.getElementById('where').textContent`);
const nSteps = async () => { const m = (await where()).match(/of (\d+)/); return m ? +m[1] : 0; };
const status = () => p.eval(`document.getElementById('status').textContent`);
const h2 = () => p.eval(`(document.querySelector('#detail h2') || {}).textContent || ''`);
const vtext = () => p.eval(`document.getElementById('vpanel').textContent`);
async function loadDsl(dsl) {
  await p.eval(`document.getElementById('dsl').value = ${JSON.stringify(dsl)}; document.getElementById('b-load').click(); 1`);
  await p.waitFor(`/step 1 of 1/.test(document.getElementById('where').textContent) && !document.getElementById('b-all').disabled`, 30000);
}
const runToEnd = async (ms = 120000) => { await p.click('#b-all'); await p.waitFor(`/finished/.test(document.getElementById('status').textContent) || document.getElementById('status').classList.contains('err')`, ms); };
const selectPos = i => p.eval(`(() => { const s = document.querySelector('#tree .slot[data-p="${i}"]'); if (!s) return false; s.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return true; })()`);
const expandTree = () => p.eval(`(async () => { for (let i = 0; i < 80; i++) { const t = [...document.querySelectorAll('#tree [data-tog]')].find(x => x.textContent === '▸'); if (!t) break; t.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await new Promise(r => setTimeout(r, 20)); } return 1; })()`);
const kindsSeen = new Map();

// every step: select it, check the detail; open every lazy list and wait for its rows
async function checkAllSteps(tag) {
  await expandTree();
  const n = await nSteps();
  const bad = [];
  for (let i = 0; i < n; i++) {
    if (!(await selectPos(i))) { await expandTree(); if (!(await selectPos(i))) { bad.push(i + 1 + ': no slot'); continue; } }
    await sleep(15);
    const r = await p.eval(`(async () => {
      const d = document.getElementById('detail');
      const kind = (document.querySelector('#tree .slot.sel .lbl') || {}).textContent;
      d.querySelectorAll('details.rep').forEach(x => { if (!x.open) { x.open = true; x.dispatchEvent(new Event('toggle')); } });
      for (let t = 0; t < 100 && /loading…/.test(d.textContent); t++) await new Promise(r => setTimeout(r, 20));
      const txt = d.textContent;
      return { kind, h2: (d.querySelector('h2') || {}).textContent || '', fallback: !!d.querySelector('details.generic') || /could not be shown/.test(txt),
        undef: /\\bundefined\\b|\\bNaN\\b|\\[object Object\\]/.test(txt), loading: /loading…/.test(txt), notAvail: /not available/.test(txt), blocks: d.querySelectorAll('.block').length,
        sel: document.getElementById('where').textContent };
    })()`);
    const step = await p.eval(`(() => { const s = document.querySelector('#tree .slot.sel'); return s ? s.getAttribute('title') : ''; })()`);
    const kind = (step.match(/^§ \S* ?(.*?)(:|$)/) || [])[1];
    if (r.fallback || r.undef || r.loading || r.notAvail || !r.h2 || !r.blocks || !new RegExp('step ' + (i + 1) + ' of').test(r.sel)) bad.push((i + 1) + ' ' + r.h2 + ' ' + JSON.stringify({ fb: r.fallback, undef: r.undef, loading: r.loading, na: r.notAvail, blocks: r.blocks, sel: r.sel }));
    if (!kindsSeen.has(r.h2)) kindsSeen.set(r.h2, tag + ' step ' + (i + 1));
  }
  return { n, bad };
}

try {
  p = await b.newPage();
  await p.viewport(1280, 900);
  await p.init(hotStub({}));

  // ------------------------------------------------------------------ boot
  await p.goto(URL_);
  if (ONLY.includes('boot')) {
    const t0 = Date.now();
    await p.waitFor(`/step 1 of 1/.test(document.getElementById('where').textContent)`, 20000);
    ok('boot: the first step is shown', (await nSteps()) === 1 && (await h2()) === 'Input', (await where()) + ' · ' + (await h2()) + ' · ' + (Date.now() - t0) + ' ms');
    ok('boot: the default example se is loaded', await p.eval(`/^# se:/.test(document.getElementById('dsl').value) && /s and e/.test(document.getElementById('ex-title').textContent)`));
    await sleep(2000);
    const st = await p.eval(`({ st: document.getElementById('status').textContent, next: !document.getElementById('b-next').disabled, all: !document.getElementById('b-all').disabled, halt: !document.getElementById('b-halt').hidden, v: document.getElementById('vpanel').textContent })`);
    ok('boot: nothing more runs (2 s later)', (await nSteps()) === 1 && /^1 step computed/.test(st.st) && st.next && st.all && !st.halt && /No verdict yet/.test(st.v), st.st);
    await p.screenshot(join(OUT, 'boot.png'));
  } else await p.waitFor(`/step 1 of 1/.test(document.getElementById('where').textContent)`, 20000);

  // ------------------------------------------------------------------ next
  if (ONLY.includes('next')) {
    await loadDsl(Examples.find(e => e.id === 'se').dsl);
    let n = 1, oneEach = true, guard = 0;
    while (!/finished/.test(await status()) && guard++ < 80) {
      await p.click('#b-next');
      await p.waitFor(`!document.getElementById('b-next').disabled || /finished/.test(document.getElementById('status').textContent)`, 20000);
      const m = await nSteps();
      if (m !== n + 1) oneEach = false;
      n = m;
    }
    ok('Next: one step per click through se to its verdict', oneEach && /finished: 31 steps/.test(await status()) && /orbit-finite: 4 orbits/.test(await vtext()), n + ' steps; ' + await status());
  }

  // ------------------------------------------------------------------ light
  const light = Examples.filter(e => !e.heavy);
  if (ONLY.includes('light')) for (const ex of light) {
    await loadDsl(ex.dsl);
    const t0 = Date.now();
    await runToEnd();
    const ms = Date.now() - t0;
    const v = await vtext();
    const st = await status();
    let verdictOk;
    if (ex.verdict === 'closed') verdictOk = new RegExp('orbit-finite: ' + ex.count + ' orbits?').test(v);
    else verdictOk = new RegExp('orbit-infinite \\(Lemma 6\\): a ' + ex.verdict).test(v);
    const recheck = await p.eval(`(() => { const c = [...document.querySelectorAll('#vpanel .check')]; const r = c.find(x => /^Re-check/.test(x.querySelector('h3').textContent)); const k = c.find(x => /^Concrete check/.test(x.querySelector('h3').textContent)); return { r: r ? r.querySelector('h3').textContent : null, k: k ? k.querySelector('h3').textContent : null, ktrust: k ? k.querySelector('.trust').textContent : null }; })()`);
    const checksOk = /✓/.test(recheck.r || '') && !/failed/.test(recheck.r || '') && (ex.verdict === 'closed' ? /runs for traps and leaks/.test(recheck.ktrust || '') : /✓/.test(recheck.k || '') && !/failed/.test(recheck.k || ''));
    ok(ex.id + ': verdict as in §5 (' + (ex.verdict === 'closed' ? 'closed, ' + ex.count : ex.verdict) + '), both checks shown', /finished/.test(st) && verdictOk && checksOk, st + ' · ' + ms + ' ms · ' + JSON.stringify(recheck));
    const { n, bad } = await checkAllSteps(ex.id);
    ok(ex.id + ': every step\'s detail renders (' + n + ' steps)', !bad.length, bad.slice(0, 5));
    if (ex.id === 'tab') await p.screenshot(join(OUT, 'tab-end.png'));
  }

  // ------------------------------------------------------------------ random (seed 43: reuse and claim25)
  if (ONLY.includes('random') || ONLY.includes('kinds')) {
    await p.eval(`document.getElementById('rand-panel').open = true; document.getElementById('r-kind').value = 'monoid'; document.getElementById('r-seed').value = 43; 1`);
    await p.click('#r-draw');
    await p.waitFor(`/step 1 of 1/.test(document.getElementById('where').textContent) && !document.getElementById('b-all').disabled`, 30000);
    const msg = await p.eval(`document.getElementById('r-msg').textContent`);
    await runToEnd(60000);
    const v = await vtext();
    ok('random: Draw and load (monoid seed 43) runs to a verdict, re-checked', /Loaded seed 43/.test(msg) && /finished/.test(await status()) && /orbit-(in)?finite/.test(v) && /Re-check ✓/.test(v.replace(/\s+/g, ' ')), msg + ' · ' + v.slice(0, 120).replace(/\s+/g, ' '));
    const { n, bad } = await checkAllSteps('random 43');
    ok('random seed 43: every step\'s detail renders (' + n + ' steps)', !bad.length, bad.slice(0, 5));
  }
  if (ONLY.includes('kinds')) {
    const titles = { input: 'Input', measure: 'The Morley\'s of', base: 'Base case', split: 'Top and low', inclusion: 'of ⟨Σtop⟩', gamma: 'Γ = Σlow', 'gamma-prime': 'Γ\': restrictions', claim25: 'Claim 25', claim26: 'Claim 26',
      assemble: 'Theorem 27: ⟨Σ⟩ assembled', nominalise: 'Σ~: nominalisation', lemma23b: 'Lemma 23(b)', forget: 'Lemma 23(c)', dagger: 'X† and f†', round: 'Lemma 21, round', reuse: 'Same input as an earlier round', cut: '⟨Σ⟩≤',
      'strong-closed': 'Theorem 22', subst: 'of ⟨ΔX†⟩', 'gc-input': 'Theorem 15\'s input', quotient: 'X/Z and Δ\'', claim11: 'Claim 11', claim12: 'Claim 12: the bound N', saturate: '⟨Δ⟩ within N', lemma14: 'Lemma 14', verdict: 'Verdict', verify: 'Checks', error: 'Internal check' };
    const seen = ALL_KINDS.filter(k => [...kindsSeen.keys()].some(h => h.includes(titles[k]) && (k !== 'lemma23b' || h === 'Lemma 23(b)')));
    const missing = ALL_KINDS.filter(k => !seen.includes(k));
    ok('kinds: every step kind of §4.3 seen and rendered, except error (an internal check never fails)', missing.length === 1 && missing[0] === 'error', { seen: seen.length, missing });
  }

  // ------------------------------------------------------------------ copy
  if (ONLY.includes('copy')) {
    await loadDsl(Examples.find(e => e.id === 'tab').dsl);
    await runToEnd();
    const lp = await p.eval(`[...document.querySelectorAll('#tree .slot[data-p]')].find(s => / L14,/.test(s.getAttribute('aria-label'))).dataset.p`);
    await selectPos(lp); await sleep(100);
    const nCopy = await p.eval(`document.querySelectorAll('#vpanel button.copy, #detail button.copy').length`);
    const errs0 = p.errors.length;
    for (let i = 0; i < nCopy; i++) {
      await p.eval(`(() => { const b = [...document.querySelectorAll('#vpanel button.copy, #detail button.copy')][${i}]; b.scrollIntoView({ block: 'center' }); return 1; })()`);
      await p.eval(`[...document.querySelectorAll('#vpanel button.copy, #detail button.copy')][${i}].click(); 1`);
      await sleep(60);
    }
    await sleep(300);
    const after = await p.eval(`[...document.querySelectorAll('#vpanel button.copy, #detail button.copy')].map(b => b.textContent)`);
    ok('copy: ' + nCopy + ' Copy buttons, none throws', nCopy >= 3 && p.errors.length === errs0 && after.every(t => /Copy|Copied|select and copy/.test(t)), after.join(','));
  }

  // ------------------------------------------------------------------ batch
  if (ONLY.includes('batch')) {
    await p.eval(`document.getElementById('batch-panel').open = true; document.getElementById('r-seed').value = 1; document.getElementById('b-count').value = 10; document.getElementById('b-time').value = 8; 1`);
    const t0 = Date.now();
    await p.click('#b-run');
    await p.waitFor(`/Done/.test(document.getElementById('b-msg').textContent)`, 300000);
    const bm = await p.eval(`document.getElementById('b-msg').textContent`);
    const rows = await p.eval(`document.querySelectorAll('#b-table tr.pick').length`);
    ok('batch: 10 draws, 10 rows, no check failure', rows === 10 && /^10 of 10/.test(bm) && /check failures: 0/.test(bm), bm + ' · ' + Math.round((Date.now() - t0) / 1000) + ' s');
    await p.eval(`document.getElementById('batch-panel').scrollIntoView(); 1`);
    await p.screenshot(join(OUT, 'batch.png'));
    // a click on a row loads the draw
    await p.eval(`document.querySelector('#b-table tr.pick').click(); 1`);
    await p.waitFor(`/step 1 of 1/.test(document.getElementById('where').textContent)`, 20000);
    ok('batch: a row click loads the draw (first step only)', /Random .*seed/.test(await p.eval(`document.getElementById('ex-title').textContent`)) && (await nSteps()) === 1);
  }

  // ------------------------------------------------------------------ sec4
  if (ONLY.includes('sec4')) {
    await p.eval(`scrollTo(0, 0); 1`);
    await loadDsl(Examples.find(e => e.id === 'sec4').dsl);
    await p.click('#b-all');
    const t0 = Date.now(), samples = [];
    let shot = false;
    while (Date.now() - t0 < SEC4_S * 1000) {
      const s = await p.eval(`({ st: document.getElementById('status').textContent, rows: document.querySelectorAll('#tree .trow[data-node]').length, halt: !document.getElementById('b-halt').hidden, live: (document.querySelector('#vpanel .prog') || {}).textContent || '' })`);
      s.t = Date.now() - t0; s.steps = await nSteps();
      const m = s.st.match(/compositions ([\d,]+)/); s.comp = m ? +m[1].replace(/,/g, '') : null;
      const nm = s.st.match(/(\d+) nodes?/); s.nodes = nm ? +nm[1] : null;
      samples.push(s);
      if (!shot && s.t > 20000) { await p.screenshot(join(OUT, 'sec4-running.png')); shot = true; }
      if (/finished/.test(s.st)) break;
      await sleep(200);
    }
    writeFileSync(join(OUT, 'sec4-samples.json'), JSON.stringify(samples, null, 1));
    let maxGap = 0, last = samples[0];
    for (const s of samples) if (s.st !== last.st) { maxGap = Math.max(maxGap, s.t - last.t); last = s; }
    maxGap = Math.max(maxGap, samples[samples.length - 1].t - last.t);
    const comps = samples.map(s => s.comp).filter(x => x !== null);
    const nodes = samples.map(s => s.nodes).filter(x => x !== null);
    ok('sec4: running for ' + SEC4_S + ' s, the status changes at least every 600 ms', maxGap <= 600, maxGap + ' ms over ' + samples.length + ' samples');
    ok('sec4: the compositions grow', comps.length > 10 && comps[comps.length - 1] > comps[0] && new Set(comps).size > 20, comps[0] + ' → ' + comps[comps.length - 1]);
    ok('sec4: new nodes appear in the tracker while it runs', nodes.length && nodes[nodes.length - 1] > nodes[0] && new Set(samples.map(s => s.rows)).size >= 3, 'nodes ' + nodes[0] + ' → ' + nodes[nodes.length - 1] + '; rows ' + [...new Set(samples.map(s => s.rows))].join(','));
    ok('sec4: Stop visible throughout', samples.every(s => s.halt || /finished/.test(s.st)));
    ok('sec4: the live block names the node path and procedure', samples.some(s => /Σ › Σtop › Σ~/.test(s.live) && /§4, Theorem 15|§5, Lemma 21|§3 base case/.test(s.live)), (samples.find(s => /Σ › /.test(s.live)) || {}).live);
    // Stop
    const tS = Date.now();
    await p.click('#b-halt');
    await p.waitFor(`/stopped during step/.test(document.getElementById('status').textContent)`, 3000).catch(() => {});
    const stopMs = Date.now() - tS;
    const st1 = await status(), n1 = await nSteps();
    ok('sec4: Stop answers', /stopped during step/.test(st1) && stopMs < 1500 && !/ended/.test(st1), stopMs + ' ms · ' + st1);
    await sleep(2500);
    ok('sec4: no step after Stop', (await nSteps()) === n1 && (await status()) === st1, (await nSteps()) + ' steps');
    await p.screenshot(join(OUT, 'sec4-stopped.png'));
    // Run to the end resumes
    await p.click('#b-all');
    const t1 = Date.now(); const s2 = [];
    while (Date.now() - t1 < (SEC4_FULL ? 900000 : 25000)) {
      const st = await status(); const n = await nSteps();
      s2.push({ t: Date.now() - t1, st, n });
      if (/finished/.test(st)) break;
      await sleep(500);
    }
    const comp2 = s2.map(s => (s.st.match(/compositions ([\d,]+)/) || [])[1]).filter(Boolean);
    ok('sec4: Run to the end resumes after Stop', /running to the end/.test(s2[0].st) && (comp2.length > 3 || /finished/.test(s2[s2.length - 1].st)) && (s2[s2.length - 1].n > n1 || /finished/.test(s2[s2.length - 1].st)), s2[0].st.slice(0, 120) + ' … ' + s2[s2.length - 1].st.slice(0, 120));
    if (SEC4_FULL) {
      const v = await vtext();
      ok('sec4: closed, 34 orbits, re-checked', /orbit-finite: 34 orbits/.test(v) && /Re-check ✓/.test(v.replace(/\s+/g, ' ')), v.slice(0, 200).replace(/\s+/g, ' '));
      const tm = (v.match(/time ([\d.]+ s)/) || [])[1];
      results.push({ name: 'sec4 browser time', ok: true, detail: tm + ' engine time; ' + Math.round((Date.now() - t0) / 1000) + ' s wall from the first Run' });
      console.log('sec4 in the browser: ' + tm);
      await p.screenshot(join(OUT, 'sec4-end.png'));
    } else {
      await p.click('#b-halt');
      await p.waitFor(`/stopped during step/.test(document.getElementById('status').textContent)`, 3000).catch(() => {});
    }
  }

  // ------------------------------------------------------------------ hot
  if (ONLY.includes('hot')) {
    await p.eval(`document.getElementById('lib-panel').open = true; document.querySelector('#lib-list button[data-id="se"]').click(); 1`);
    await p.waitFor(`/step 1 of 1/.test(document.getElementById('where').textContent) && !document.getElementById('b-all').disabled`, 30000);
    await p.click('#b-next'); await p.waitFor(`/step 2 of 2/.test(document.getElementById('where').textContent) && !document.getElementById('b-next').disabled`, 20000);
    await p.click('#b-next'); await p.waitFor(`/step 3 of 3/.test(document.getElementById('where').textContent) && !document.getElementById('b-next').disabled`, 20000);
    await p.eval(`document.getElementById('r-seed').value = 9; document.getElementById('o-time').value = 31; 1`);
    await p.key('ArrowLeft');
    const snap = await p.eval('window.__snap()');
    const q = await b.newPage();
    await q.viewport(1280, 900);
    await q.init(hotStub(JSON.parse(JSON.stringify(snap))));
    await q.goto(URL_);
    await q.waitFor(`/of 3/.test(document.getElementById('where').textContent) && !document.getElementById('b-next').disabled`, 30000);
    await sleep(2000);
    const back = await q.eval(`({ dsl: document.getElementById('dsl').value, seed: document.getElementById('r-seed').value, otime: document.getElementById('o-time').value, where: document.getElementById('where').textContent, st: document.getElementById('status').textContent, ex: document.getElementById('ex-title').textContent })`);
    ok('hot: a snapshot at step 3 of se comes back at step 3 (DSL, fields, example, selection)', back.dsl === snap.dsl && back.seed === '9' && back.otime === '31' && back.where === 'step 2 of 3 so far' && /s and e/.test(back.ex), back);
    ok('hot: nothing more runs after the restore', /^3 steps computed/.test(back.st), back.st);
    ok('hot: no console errors on the restored page', q.errors.length === 0, q.errors);
    await q.close();
    // a finished run
    await loadDsl(Examples.find(e => e.id === 'del').dsl);
    await runToEnd();
    const snap2 = await p.eval('window.__snap()');
    const q2 = await b.newPage();
    await q2.viewport(1280, 900);
    await q2.init(hotStub(JSON.parse(JSON.stringify(snap2))));
    await q2.goto(URL_);
    await q2.waitFor(`/finished/.test(document.getElementById('status').textContent)`, 30000);
    const back2 = await q2.eval(`({ where: document.getElementById('where').textContent, v: document.getElementById('vpanel').textContent })`);
    ok('hot: a finished del comes back finished, with its verdict and checks', back2.where === 'step ' + (snap2.sel + 1) + ' of ' + snap2.n && /a leak/.test(back2.v) && /Concrete check/.test(back2.v), back2.where);
    await q2.close();
  }
  ok('no console errors or exceptions', p.errors.length === 0, p.errors.slice(0, 5));
} catch (e) {
  ok('the test ran', false, e.stack || String(e));
  try { await p.screenshot(join(OUT, 'failure.png')); } catch (e2) { /* page gone */ }
} finally {
  if (p) writeFileSync(join(OUT, 'console.txt'), p.console.join('\n'));
  await b.close(); srv.close();
}
const failed = results.filter(r => !r.ok);
writeFileSync(join(OUT, 'report.json'), JSON.stringify({ build: BUILD, when: new Date().toISOString(), passed: results.length - failed.length, failed: failed.length, kindsSeen: Object.fromEntries(kindsSeen), results }, null, 1));
console.log('\n' + (results.length - failed.length) + ' passed, ' + failed.length + ' failed; ' + OUT);
process.exit(failed.length ? 1 : 0);
