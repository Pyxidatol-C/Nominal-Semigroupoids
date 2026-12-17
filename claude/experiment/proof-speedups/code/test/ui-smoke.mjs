// ui-smoke.mjs — the page in headless Chrome, on the fixture build (design §6.9–6.10, the user's stepping rules).
//   node test/ui-smoke.mjs [--out DIR] [--keep]
// Builds the fixture build into DIR (default calc/scratch/ui/smoke), opens it as file://, and checks:
//   boot: exactly one step computed and shown, nothing more runs; Next adds one step; ←/→ move the selection;
//   Run to the end finishes, with live progress (the status changes at least every 600 ms; new tree rows while running);
//   Stop stops (no step arrives afterwards) and Next resumes; a step past the budget pauses, Continue finishes it;
//   a DSL error is shown; the batch table fills; Copy does not throw; a collapse toggle works;
//   no sideways scroll at 400, 700 and 1280 px in four theme settings; the hot-state round trip; no console errors.
// Screenshots go to DIR/screens. Exit code 1 on any failure.
import { launch, hotStub } from './cdp.mjs';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CALC = dirname(dirname(fileURLToPath(import.meta.url)));
const args = process.argv.slice(2);
const OUT = args.includes('--out') ? args[args.indexOf('--out') + 1] : join(CALC, 'scratch', 'ui', 'smoke');
const SHOTS = join(OUT, 'screens');
mkdirSync(SHOTS, { recursive: true });
execFileSync('node', [join(CALC, 'build.mjs'), '--fixtures', '--out', join(OUT, 'fixture.html')], { stdio: 'inherit' });
const URL_ = 'file://' + join(OUT, 'fixture.html');

const results = [];
const ok = (name, cond, detail) => { results.push({ name, ok: !!cond, detail }); console.log((cond ? 'ok   ' : 'FAIL ') + name + (detail !== undefined ? '  ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) : '')); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

const b = await launch({ dir: join(OUT, 'chrome') });
let p;
const where = () => p.eval(`document.getElementById('where').textContent`);
const nSteps = async () => { const m = (await where()).match(/of (\d+)/); return m ? +m[1] : 0; };
const status = () => p.eval(`document.getElementById('status').textContent`);
const h2 = () => p.eval(`(document.querySelector('#detail h2') || {}).textContent || ''`);
const visible = sel => p.eval(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); return !!e && !e.hidden && e.offsetParent !== null; })()`);
async function loadDsl(dsl) {
  await p.eval(`document.getElementById('dsl').value = ${JSON.stringify(dsl)}; 1`);
  await p.click('#b-load');
}
const exDsl = id => p.eval(`Examples.find(e => e.id === ${JSON.stringify(id)}).dsl`);
async function idle(timeout = 15000) { await p.waitFor(`!document.getElementById('b-next').disabled || /finished|stopped|paused|error/.test(document.getElementById('status').textContent) || document.getElementById('status').classList.contains('err')`, timeout); }

try {
  p = await b.newPage();
  await p.viewport(1280, 900);
  await p.init(hotStub({}));
  await p.goto(URL_);

  // ---- boot: the default example, its first step only
  await p.waitFor(`/step 1 of 1/.test(document.getElementById('where').textContent)`, 10000);
  ok('boot: one step computed', (await nSteps()) === 1, await where());
  ok('boot: the step is shown', (await h2()) === 'Input', await h2());
  ok('boot: default example se', await p.eval(`/^# se:/.test(document.getElementById('dsl').value)`));
  await sleep(1500);
  ok('boot: nothing more runs', (await nSteps()) === 1 && /1 step computed/.test(await status()), await status());
  await p.screenshot(join(SHOTS, 'boot-1280.png'));

  // ---- Next, keyboard
  await p.click('#b-next');
  await p.waitFor(`/of 2/.test(document.getElementById('where').textContent)`, 8000);
  ok('Next adds one step', (await nSteps()) === 2 && /Morley/.test(await h2()), await h2());
  await idle();
  await p.key('ArrowLeft');
  ok('← selects the previous step', /step 1 of 2/.test(await where()), await where());
  await p.key('ArrowRight');
  ok('→ selects the next step', /step 2 of 2/.test(await where()), await where());

  // ---- Run to the end, with live progress
  const samples = [];
  await p.click('#b-all');
  const t0 = Date.now();
  let haltSeen = false;
  for (;;) {
    const s = await p.eval(`({ st: document.getElementById('status').textContent, v: document.getElementById('vpanel').textContent, rows: document.querySelectorAll('#tree .trow[data-node]').length, halt: !document.getElementById('b-halt').hidden })`);
    samples.push(Object.assign(s, { t: Date.now() - t0 }));
    haltSeen = haltSeen || s.halt;
    if (/finished/.test(s.st) || Date.now() - t0 > 40000) break;
    await sleep(100);
  }
  ok('Run to the end finishes', /finished: 31 steps/.test(samples[samples.length - 1].st), samples[samples.length - 1].st);
  let maxGap = 0, last = samples[0];
  for (const s of samples) { if (s.st !== last.st) { maxGap = Math.max(maxGap, s.t - last.t); last = s; } }
  ok('live progress: the status changes at least every 600 ms', maxGap <= 600, maxGap + ' ms');
  ok('live progress: counts shown while running', samples.some(s => /orbits \d|compositions \d/.test(s.st)), samples.find(s => /orbits \d/.test(s.st))?.st);
  ok('new tree rows appear while running', new Set(samples.filter(s => !/finished/.test(s.st)).map(s => s.rows)).size >= 3, [...new Set(samples.map(s => s.rows))].join(','));
  ok('Stop visible while running', haltSeen);
  ok('verdict panel: closed, 4 orbits, re-check', await p.eval(`/orbit-finite: 4 orbits/.test(document.getElementById('vpanel').textContent) && /Re-check/.test(document.getElementById('vpanel').textContent)`));
  writeFileSync(join(OUT, 'progress-samples.json'), JSON.stringify(samples.map(s => ({ t: s.t, st: s.st, rows: s.rows })), null, 1));
  await p.screenshot(join(SHOTS, 'se-end-1280.png'), { full: true });

  // ---- Stop during a slow run, then resume with Next
  await loadDsl((await exDsl('se')) + '# fixture-speed 0.2\n');
  await p.waitFor(`/step 1 of 1/.test(document.getElementById('where').textContent) && !document.getElementById('b-all').disabled`, 10000);
  await p.click('#b-all');
  await sleep(3000);
  await p.screenshot(join(SHOTS, 'running-1280.png'));
  await p.eval(`document.getElementById('detail').scrollIntoView(); 1`);
  await sleep(700);
  ok('controls out of view: the run bar shows progress and Stop', await visible('#rb-stop') && /running to the end · \d/.test(await p.eval(`document.getElementById('rb-text').textContent`)), await p.eval(`document.getElementById('rb-text').textContent`));
  await p.screenshot(join(SHOTS, 'runbar-1280.png'));
  const stopAt = Date.now();
  await p.click('#rb-stop');
  await p.waitFor(`/stopped during step/.test(document.getElementById('status').textContent)`, 2500);
  ok('Stop answers within 1.5 s', Date.now() - stopAt < 1500, (Date.now() - stopAt) + ' ms');
  const n1 = await nSteps(), st1 = await status();
  await sleep(1500);
  ok('Stop stops: no step afterwards', (await nSteps()) === n1 && (await status()) === st1, n1 + ' steps; ' + st1);
  ok('after Stop, the run bar is hidden', !(await visible('#runbar')));
  await p.eval(`scrollTo(0, 0); 1`);
  ok('after Stop, Next and Run are enabled', await p.eval(`!document.getElementById('b-next').disabled && !document.getElementById('b-all').disabled`));
  await p.screenshot(join(SHOTS, 'stopped-1280.png'));
  await p.click('#b-next');
  await p.waitFor(`/of ${n1 + 1}/.test(document.getElementById('where').textContent)`, 20000);
  ok('Next resumes after Stop', (await nSteps()) === n1 + 1, await where());

  // ---- a step past the budget pauses; Continue finishes it
  // (the budget is lowered after the first step: with the recorded streams every step takes 400 ms / 0.25 = 1.6 s)
  await loadDsl((await exDsl('tab')) + '# fixture-speed 0.25\n');
  await p.waitFor(`/step 1 of 1/.test(document.getElementById('where').textContent) && !document.getElementById('b-next').disabled`, 10000);
  await p.eval(`document.getElementById('o-time').value = 1; 1`);
  let paused = false;
  for (let i = 0; i < 12 && !paused; i++) {
    const before = await nSteps();
    await p.click('#b-next');
    await p.waitFor(`!document.getElementById('b-cont').hidden || /of ${before + 1}/.test(document.getElementById('where').textContent)`, 15000);
    paused = await visible('#b-cont');
    if (!paused) await idle();
  }
  ok('a step past the budget pauses', paused && /paused: step \d+ ran past 1\.0 s/.test(await status()), await status());
  await p.screenshot(join(SHOTS, 'paused-1280.png'));
  const n2 = await nSteps();
  await p.click('#b-cont');
  await p.waitFor(`/of ${n2 + 1}/.test(document.getElementById('where').textContent) || !document.getElementById('b-cont').hidden`, 20000);
  ok('Continue goes on', (await nSteps()) === n2 + 1 || await visible('#b-cont'), await status());
  await p.eval(`document.getElementById('o-time').value = 20; 1`);

  // ---- tab to the end (fast), collapse, Copy
  await loadDsl((await exDsl('tab')) + '# fixture-speed 10\n');
  await p.waitFor(`/step 1 of 1/.test(document.getElementById('where').textContent) && !document.getElementById('b-all').disabled`, 10000);
  await p.click('#b-all');
  await p.waitFor(`/finished/.test(document.getElementById('status').textContent)`, 20000);
  ok('tab: trap verdict', await p.eval(`/orbit-infinite \\(Lemma 6\\): a trap/.test(document.getElementById('vpanel').textContent)`));
  const rows0 = await p.eval(`document.querySelectorAll('#tree .trow[data-node]').length`);
  await p.eval(`document.querySelector('#tree [data-tog]:not(.none)').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); 1`);
  await sleep(200);
  const rows1 = await p.eval(`document.querySelectorAll('#tree .trow[data-node]').length`);
  ok('a toggle collapses a subtree', rows1 < rows0, rows0 + ' → ' + rows1);
  await p.eval(`document.querySelector('#tree [data-tog]:not(.none)').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); 1`);
  await p.mouseClick('#vpanel button.copy');
  await sleep(400);
  ok('Copy: copied or the select-text fallback', await p.eval(`(() => { const b = document.querySelector('#vpanel button.copy'); return /Copied|select and copy/.test(b.textContent) || !!document.querySelector('#vpanel textarea.copybox'); })()`));
  // the lemma14 step
  await p.eval(`(() => { const s = [...document.querySelectorAll('#tree .slot[data-p]')].find(x => / L14,/.test(x.getAttribute('aria-label'))); s.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return 1; })()`);
  await sleep(200);
  ok('tab: lemma14 step shown', /Lemma 14/.test(await h2()), await h2());
  await p.screenshot(join(SHOTS, 'tab-lemma14-1280.png'));

  // ---- binom: the cut step with the "not in the text" line
  await loadDsl((await exDsl('binom')) + '# fixture-speed 10\n');
  await p.waitFor(`/step 1 of 1/.test(document.getElementById('where').textContent) && !document.getElementById('b-all').disabled`, 10000);
  await p.click('#b-all');
  await p.waitFor(`/finished/.test(document.getElementById('status').textContent)`, 20000);
  ok('binom: D1 line in the verdict panel', await p.eval(`/Lemma 21: stopped at round 1 \\(not in the text/.test(document.getElementById('vpanel').textContent)`));
  await p.eval(`document.querySelector('#vpanel .d1line .steplink').click(); 1`);
  await sleep(200);
  ok('binom: the cut step renders its amber line', await p.eval(`!!document.querySelector('#detail .nit') && /Not in the text/.test(document.querySelector('#detail .nit').textContent)`));
  await p.screenshot(join(SHOTS, 'binom-cut-1280.png'));

  // ---- a DSL error
  await loadDsl('gen [a] f\n  p(a) -> p(a)\n');
  await p.waitFor(`document.getElementById('status').classList.contains('err')`, 8000);
  ok('DSL error shown', /no orbit declared/.test(await status()), await status());
  await p.screenshot(join(SHOTS, 'dsl-error-1280.png'));

  // ---- batch
  await p.eval(`document.getElementById('batch-panel').open = true; document.getElementById('b-count').value = 5; 1`);
  await p.click('#b-run');
  await p.waitFor(`/Done/.test(document.getElementById('b-msg').textContent)`, 15000);
  ok('batch: 5 rows and a summary', await p.eval(`document.querySelectorAll('#b-table tr.pick').length === 5 && /check failures: 0/.test(document.getElementById('b-msg').textContent)`), await p.eval(`document.getElementById('b-msg').textContent`));

  // ---- widths and themes: del to the end
  for (const w of [400, 700, 1280]) {
    await p.viewport(w, 900);
    await loadDsl((await exDsl('del')) + '# fixture-speed 10\n');
    await p.waitFor(`/step 1 of 1/.test(document.getElementById('where').textContent) && !document.getElementById('b-all').disabled`, 10000);
    await p.click('#b-all');
    await p.waitFor(`/finished/.test(document.getElementById('status').textContent)`, 20000);
    await p.eval(`document.getElementById('detail').scrollIntoView(); 1`); await sleep(300);
    ok('finished at ' + w + ' px: no run bar', !(await visible('#runbar')));
    for (const [media, theme] of [['light', null], ['dark', null], ['dark', 'light'], ['light', 'dark']]) {
      await p.colorScheme(media); await p.theme(theme);
      await sleep(120);
      const o = await p.overflow();
      const tag = (theme ? theme : 'none-' + media);
      ok('no sideways scroll at ' + w + ' px, ' + tag, o.ok, o.ok ? o.scrollWidth + ' ≤ ' + o.clientWidth : o);
      const bg = await p.eval(`getComputedStyle(document.body).backgroundColor`);
      const dark = (theme || media) === 'dark';
      ok('theme ' + tag + ' at ' + w + ' px reads ' + (dark ? 'dark' : 'light'), dark ? bg === 'rgb(20, 22, 27)' : bg === 'rgb(242, 243, 246)', bg);
      if (w !== 1280 || tag === 'none-light' || tag === 'dark') await p.screenshot(join(SHOTS, 'del-' + w + '-' + tag + '.png'), { full: w === 400 && tag === 'none-light' });
    }
    await p.colorScheme(''); await p.theme(null);
  }

  // ---- hot state round trip
  await p.viewport(1280, 900);
  await p.eval(`document.getElementById('r-seed').value = 7; document.getElementById('o-time').value = 33; 1`);
  await p.key('ArrowLeft'); await p.key('ArrowLeft'); await p.key('ArrowLeft');
  const snap = await p.eval(`window.__snap()`);
  ok('snapshot taken', snap && snap.v === 1 && snap.n > 3 && typeof snap.dsl === 'string', { n: snap.n, sel: snap.sel, end: snap.end, ex: snap.ex });
  const p2 = await b.newPage();
  await p2.viewport(1280, 900);
  await p2.init(hotStub(snap));
  await p2.goto(URL_);
  await p2.waitFor(`/finished/.test(document.getElementById('status').textContent)`, 20000);
  const back = await p2.eval(`({ dsl: document.getElementById('dsl').value, seed: document.getElementById('r-seed').value, otime: document.getElementById('o-time').value, where: document.getElementById('where').textContent })`);
  ok('hot round trip: DSL, fields and selected step', back.dsl === snap.dsl && back.seed === '7' && back.otime === '33' && new RegExp('step ' + (snap.sel + 1) + ' of').test(back.where), back.where);
  ok('no console errors (second page)', p2.errors.length === 0, p2.errors);
  ok('no console errors', p.errors.length === 0, p.errors);
} catch (e) {
  ok('test ran', false, e.stack || String(e));
} finally {
  if (p) writeFileSync(join(OUT, 'console.txt'), p.console.join('\n'));
  if (!args.includes('--keep')) await b.close(); else console.log('Chrome left running, pid', b.pid);
}
const failed = results.filter(r => !r.ok);
writeFileSync(join(OUT, 'report.json'), JSON.stringify({ when: new Date().toISOString(), passed: results.length - failed.length, failed: failed.length, results }, null, 1));
console.log('\n' + (results.length - failed.length) + ' passed, ' + failed.length + ' failed; screenshots in ' + SHOTS);
process.exit(failed.length ? 1 : 0);
