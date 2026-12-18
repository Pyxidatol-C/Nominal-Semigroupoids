// ui-smoke.mjs — the page in headless Chrome, on the fixture build (design-minimal.md §11, the user's stepping rules).
//   node test/ui-smoke.mjs [--out DIR] [--keep]
// Builds the fixture build into DIR (default calc/scratch/ui/smoke), opens it as file://, and checks:
//   the head order; boot: exactly one step computed and shown, nothing more runs; the 15 chips (titles, three dashed,
//   a click loads its example with one step and selects that chip alone; an edit unselects it and marks the run stale,
//   an undo restores both); the arrow controls (an aria-label and an icon each, no text; ▸'s role in data-act); the
//   naive panel hidden (fixture build); the Syntax help (closed by default; open: 8 bullets, no sideways scroll at
//   400 px, no notes outside it); ▸ is the default (→ adds one step, nothing more); ←/→ move the selection;
//   » runs to the end, with live progress (the line changes at least every 500 ms, at 1280 and at
//   400 px, the run bar or the dock always on screen); ■ stops (no step arrives afterwards) and ▸ resumes;
//   a step past the budget pauses and ▸ (Continue) goes on; the not-in-the-text marks (binom's cut, the checks);
//   a DSL error; Clear; the batch table; Copy; a collapse toggle; no notes on the page (word counts);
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
const ok = (name, cond, detail) => { results.push({ name, ok: !!cond, detail }); console.log((cond ? 'ok   ' : 'FAIL ') + name + (detail !== undefined ? '  ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 400) : '')); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

// visible text blocks with more words than allowed (14; the h3 and the Outcome lines 24), outside closed details,
// the definition box, pre, tables, certificates, the progress line, the dock and the Syntax help (the one sanctioned
// reference, round2.md §2)
export const NOTES_CHECK = `(() => {
  const skip = 'textarea, pre, table, .cert, .progress, #dock, #syntax, script, style, svg';
  const words = s => s.split(/\\s+/).filter(t => /[\\p{L}\\p{N}]/u.test(t)).length;
  const blockOf = el => { while (el && el !== document.body && getComputedStyle(el).display === 'inline') el = el.parentElement; return el; };
  const texts = new Map();
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t = w.nextNode(); t; t = w.nextNode()) {
    if (!t.textContent.trim()) continue;
    const p = t.parentElement; if (!p || p.closest(skip)) continue;
    let hid = false; for (let d = p.closest('details'); d; d = d.parentElement && d.parentElement.closest('details')) if (!d.open && !p.closest('summary')?.parentElement?.isSameNode(d)) { hid = true; break; }
    if (hid) continue;
    const r = document.createRange(); r.selectNodeContents(t); if (!r.getClientRects().length) continue;
    const b = blockOf(p); texts.set(b, (texts.get(b) || '') + t.textContent);
  }
  const bad = [];
  let n = 0;
  for (const [b, s] of texts) {
    n++;
    const lim = b.closest('.dh h3, .out > div, .out li') ? 24 : 14;
    const k = words(s);
    if (k > lim) bad.push(k + ' words: ' + s.replace(/\\s+/g, ' ').trim().slice(0, 120));
  }
  return { blocks: n, bad };
})()`;

const b = await launch({ dir: join(OUT, 'chrome') });
let p;
const ds = sel => `document.querySelector(${JSON.stringify(sel)})`;
const state = () => p.eval(`document.getElementById('runPanel').dataset.state`);
const nSteps = async () => +(await p.eval(`document.getElementById('where').dataset.n`));
const selPos = async () => +(await p.eval(`document.getElementById('where').dataset.sel`));
const prog = () => p.eval(`document.getElementById('progress').textContent`);
const h3 = () => p.eval(`((document.querySelector('#detail .dh h3') || {}).textContent || '').replace(/^\\d+ · /, '')`);
const visible = sel => p.eval(`(() => { const e = ${ds(sel)}; return !!e && !e.hidden && e.offsetParent !== null; })()`);
const inView = sel => p.eval(`(() => { const e = ${ds(sel)}; if (!e || e.hidden || !e.getClientRects().length) return false; const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.height > 0; })()`);
const exDsl = id => p.eval(`Examples.find(e => e.id === ${JSON.stringify(id)}).dsl`);
// a definition typed into the box, then ▸ (its role is load: the text differs from the loaded one)
async function loadDsl(dsl) {
  await p.eval(`(() => { const t = document.getElementById('dsl'); t.value = ${JSON.stringify(dsl)}; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
  await p.click('#b-next');
}
const idleWith = n => `document.getElementById('runPanel').dataset.state === 'idle' && document.getElementById('where').dataset.n === '${n}'`;
const DONE = `document.getElementById('runPanel').dataset.state === 'done'`;
// the part of the dock's text that is on screen (the line is clamped to two lines): characters inside its box
const DOCK_VISIBLE = `(() => { const el = document.getElementById('dock-text'); const box = el.getBoundingClientRect(); let shown = '';
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) for (let i = 0; i < n.length; i++) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); const q = r.getBoundingClientRect();
    if (q.width === 0 && q.height === 0) continue; if (q.bottom <= box.bottom + 1 && q.right <= box.right + 1) shown += n.data[i]; }
  return shown; })()`;
async function chip(id) { await p.click(`#examples .chip[data-id="${id}"]`); }

try {
  p = await b.newPage();
  await p.viewport(1280, 900);
  await p.init(hotStub({}));
  await p.goto(URL_);

  // ---- the head: <title> first, the claude:search meta right after it
  ok('head: <title> first, then the claude:search meta', await p.eval(`document.head.firstElementChild.tagName === 'TITLE' && document.head.firstElementChild.nextElementSibling.getAttribute('name') === 'claude:search'`));

  // ---- boot: the default example, its first step only
  await p.waitFor(idleWith(1), 10000);
  ok('boot: one step computed', (await nSteps()) === 1 && (await selPos()) === 1, await p.eval(`document.getElementById('where').textContent`));
  ok('boot: the step is shown', (await h3()) === 'Input', await h3());
  ok('boot: default example se, its chip selected', await p.eval(`document.getElementById('dsl').value === Examples.find(e => e.id === 'se').dsl && [...document.querySelectorAll('#examples .chip.sel')].map(c => c.dataset.id).join() === 'se'`));
  await sleep(1500);
  ok('boot: no call reads "running" while nothing runs', await p.eval(`document.querySelectorAll('#tree .meta.running').length === 0`), await p.eval(`document.getElementById('tree').textContent`));
  ok('boot: nothing more runs', (await nSteps()) === 1 && (await state()) === 'idle' && /^step 1 · \d+ ms$/.test(await prog()) && await p.eval(`document.getElementById('b-halt').hidden && document.getElementById('verdict').dataset.v === '?'`), await prog());
  const notes0 = await p.eval(NOTES_CHECK);
  ok('no notes on the start page (≤ 14 words a block; h3 and Outcome ≤ 24)', notes0.bad.length === 0 && notes0.blocks > 20, notes0.bad.length ? notes0.bad : notes0.blocks + ' blocks');
  await p.screenshot(join(SHOTS, 'boot-1280.png'));

  // ---- the arrow controls: an aria-label and an icon each, no text (round2.md §4); the naive panel hidden here
  const ctl = await p.eval(`['b-prev', 'b-next', 'b-halt', 'dock-next', 'dock-stop', 'verdict'].map(id => { const e = document.getElementById(id);
    return { id, aria: e.getAttribute('aria-label') || '', svg: !!e.querySelector('svg.ico'), text: e.textContent.trim(), cls: e.className, v: e.dataset.v || '' }; })`);
  ok('each control has an aria-label and an icon and no text (◂ ▸ ■, the dock\'s ▸ ■, and » while it reads ?)', ctl.every(c => c.aria && c.svg && c.text === '') && ctl.find(c => c.id === 'verdict').aria === 'Run to the end' && ctl.find(c => c.id === 'verdict').v === '?', ctl);
  ok('▸ is the filled arrow, ◂ outlined, ■ red-outlined', ctl.find(c => c.id === 'b-next').cls === 'arrow fill' && ctl.find(c => c.id === 'b-prev').cls === 'arrow' && ctl.find(c => c.id === 'b-halt').cls === 'arrow stop', ctl.map(c => c.id + ': ' + c.cls));
  ok('boot: ▸ computes the next step (data-act step)', await p.eval(`document.getElementById('b-next').dataset.act === 'step' && !document.getElementById('b-next').disabled && document.getElementById('b-next').title === 'Next step: compute it (→)'`), await p.eval(`document.getElementById('b-next').title`));
  ok('the naive panel is hidden on the fixture build (one panel)', await p.eval(`document.getElementById('satPanel').hidden && !document.getElementById('satPanel').offsetParent && document.querySelectorAll('.panel.naive').length === 1 && !document.getElementById('tlPanel')`));
  // ---- the Syntax help
  {
    const closed = await p.eval(`!document.getElementById('syntax').open`);
    await p.viewport(400, 900);
    await p.eval(`document.getElementById('syntax').open = true; document.getElementById('syntax').scrollIntoView(); 1`);
    await sleep(150);
    const syn = await p.eval(`({ n: document.querySelectorAll('#syntax ul.syn > li').length, vis: !!document.querySelector('#syntax ul.syn').offsetParent })`);
    const o = await p.overflow();
    const notesS = await p.eval(NOTES_CHECK);
    ok('Syntax: closed by default; open, 8 bullets and no sideways scroll at 400 px; no notes outside it', closed && syn.n === 8 && syn.vis && o.ok && notesS.bad.length === 0, { closed, syn, o: o.ok ? 'ok' : o, notes: notesS.bad });
    await p.screenshot(join(SHOTS, 'syntax-400.png'));
    // fixer round 2 (F2, F3): the example's lines fit its box (no sideways scroll inside the pre) at 400, 700 and 1280 px;
    // the bullets nest, every top-level item but the last two with sub-bullets
    const preW = [];
    for (const w of [400, 700, 1280]) {
      await p.viewport(w, 900); await sleep(100);
      preW.push(await p.eval(`(() => { const e = document.querySelector('#syntax pre.syntax'); return { w: ${w}, scroll: e.scrollWidth, client: e.clientWidth }; })()`));
    }
    const nest = await p.eval(`[...document.querySelectorAll('#syntax ul.syn > li')].map(li => li.querySelectorAll(':scope > ul > li').length)`);
    ok('Syntax: the example fits its box (no sideways scroll in the pre) at 400, 700 and 1280 px; the bullets nest', preW.every(x => x.scroll <= x.client) && nest.slice(0, 6).every(n => n >= 2) && nest[6] === 0 && nest[7] === 0, { preW, nest });
    await p.eval(`document.getElementById('syntax').open = false; scrollTo(0, 0); 1`);
    await p.viewport(1280, 900);
  }

  // ---- chips
  const chips = await p.eval(`[...document.querySelectorAll('#examples .chip')].map(c => ({ id: c.dataset.id, title: c.title, label: c.textContent, heavy: c.classList.contains('heavy') }))`);
  ok('15 chips, each with a title; qabc, sec4 and shifter dashed; the shifter chip reads "shifter"', chips.length === 15 && chips.every(c => c.title.trim() && c.label.trim()) && chips.filter(c => c.heavy).map(c => c.id).sort().join() === 'qabc,sec4,shifter' && (chips.find(c => c.id === 'shifter') || {}).label === 'shifter', chips.map(c => c.label).join(' | '));
  ok('the dice is disabled on the fixture build, with a title', await p.eval(`document.getElementById('r-draw').disabled && /engine build/.test(document.getElementById('r-draw').title)`));
  for (const id of ['del', 'tab', 'binom', 'se']) {
    await chip(id);
    await p.waitFor(idleWith(1), 10000);
    const r = await p.eval(`({ sel: [...document.querySelectorAll('#examples .chip.sel')].map(c => c.dataset.id), dsl: document.getElementById('dsl').value })`);
    ok('chip ' + id + ': loads with one step, selected alone', r.sel.join() === id && r.dsl === await exDsl(id) && (await h3()) === 'Input', r.sel);
  }
  const unrecorded = chips.map(c => c.id).filter(id => !['del', 'tab', 'binom', 'se'].includes(id)), badU = [];
  for (const id of unrecorded) {
    await chip(id);
    await p.waitFor(`document.getElementById('runPanel').dataset.state === 'error'`, 10000);
    if (!(await p.eval(`document.getElementById('dsl').value === Examples.find(e => e.id === ${JSON.stringify(id)}).dsl && [...document.querySelectorAll('#examples .chip.sel')].map(c => c.dataset.id).join() === ${JSON.stringify(id)} && document.getElementById('progress').classList.contains('err') && /no recorded stream/.test(document.getElementById('progress').textContent) && document.getElementById('verdict').textContent === '!'`))) badU.push(id + ': ' + await prog());
  }
  ok('the ' + unrecorded.length + ' chips without a recording (the shifter included): fill the box, selected, the fixture error shown', unrecorded.length === 11 && unrecorded.includes('shifter') && !badU.length, badU);
  await chip('se');
  await p.waitFor(idleWith(1), 10000);
  // an edit: the chip unselected, the run stale, ▸ loads; the undo restores all three
  const edit = await p.eval(`(() => { const t = document.getElementById('dsl'); const v0 = t.value; t.value = v0 + 'orbit q 1\\n'; t.dispatchEvent(new Event('input', { bubbles: true }));
    const a = { sel: document.querySelectorAll('#examples .chip.sel').length, stale: document.getElementById('runPanel').classList.contains('stale'), next: document.getElementById('b-next').dataset.act, title: document.getElementById('b-next').title, aria: document.getElementById('b-next').getAttribute('aria-label'), v: document.getElementById('verdict').dataset.v };
    t.value = v0; t.dispatchEvent(new Event('input', { bubbles: true }));
    const b = { sel: [...document.querySelectorAll('#examples .chip.sel')].map(c => c.dataset.id).join(), stale: document.getElementById('runPanel').classList.contains('stale'), next: document.getElementById('b-next').dataset.act };
    return { a, b }; })()`);
  ok('an edit unselects the chip, marks the run stale and gives ▸ the load role', edit.a.sel === 0 && edit.a.stale && edit.a.next === 'load' && edit.a.title === 'Load the definition: step 1 (→)' && edit.a.aria === 'Load the definition' && edit.a.v === '?', edit.a);
  ok('restoring the text selects the chip again and clears the stale mark', edit.b.sel === 'se' && !edit.b.stale && edit.b.next === 'step', edit.b);

  // ---- Next is the default: one → is one step, and nothing more
  await p.key('ArrowRight');
  await p.waitFor(idleWith(2), 8000);
  ok('→ computes one step', (await nSteps()) === 2 && /Morley/.test(await h3()), await h3());
  await sleep(2000);
  ok('… and 2 s later still 2 steps', (await nSteps()) === 2 && (await state()) === 'idle', await prog());
  await p.key('ArrowLeft');
  ok('← selects the previous step', (await selPos()) === 1 && (await p.eval(`document.getElementById('where').textContent`)) === '1 / 2', await p.eval(`document.getElementById('where').textContent`));
  await p.key('ArrowRight');
  ok('→ selects the next step', (await selPos()) === 2, await p.eval(`document.getElementById('where').textContent`));
  await p.click('#b-prev');
  ok('◂ selects the previous step', (await selPos()) === 1);
  ok('▸ before the last step selects the next one (data-act select)', await p.eval(`document.getElementById('b-next').dataset.act === 'select' && document.getElementById('b-next').title === 'Next step (→)' && !document.getElementById('b-next').disabled`), await p.eval(`document.getElementById('b-next').dataset.act`));
  await p.click('#b-next');
  ok('Next on an earlier step selects the next one', (await selPos()) === 2 && (await nSteps()) === 2);

  // ---- the verdict chip runs to the end, with live progress
  const samples = [];
  await p.click('#verdict');
  const t0 = Date.now();
  let haltSeen = false;
  for (;;) {
    const s = await p.eval(`({ st: document.getElementById('runPanel').dataset.state, pr: document.getElementById('progress').textContent, rows: document.querySelectorAll('#tree .trow[data-node]').length, halt: !document.getElementById('b-halt').hidden, v: document.getElementById('verdict').dataset.v })`);
    samples.push(Object.assign(s, { t: Date.now() - t0 }));
    haltSeen = haltSeen || s.halt;
    if (s.st === 'done' || Date.now() - t0 > 40000) break;
    await sleep(100);
  }
  const lastS = samples[samples.length - 1];
  ok('run to the end finishes: 31 steps', lastS.st === 'done' && /^31 steps · /.test(lastS.pr), lastS.pr);
  let maxGap = 0, last = samples.find(s => s.t >= 300) || samples[0];
  for (const s of samples.filter(s => s.t >= 300 && s.st !== 'done')) { if (s.pr !== last.pr) { maxGap = Math.max(maxGap, s.t - last.t); last = s; } }
  ok('live progress: the line changes at least every 500 ms', maxGap <= 500, maxGap + ' ms over ' + samples.length + ' samples');
  ok('live progress: counts shown while running', samples.some(s => /\d orbits?|\d compositions?/.test(s.pr)), (samples.find(s => /\d orbits?/.test(s.pr)) || {}).pr);
  ok('the verdict chip reads … while running', samples.some(s => s.v === 'run'));
  ok('new tree rows appear while running', new Set(samples.filter(s => s.st !== 'done').map(s => s.rows)).size >= 3, [...new Set(samples.map(s => s.rows))].join(','));
  ok('Stop visible while running', haltSeen);
  const vc = await p.eval(`({ v: document.getElementById('verdict').dataset.v, t: document.getElementById('verdict').textContent, title: document.getElementById('verdict').title, cls: document.getElementById('verdict').className })`);
  ok('the verdict chip: 4 orbits, re-check ✓ in its title', vc.v === 'closed' && vc.t === '4 orbits' && /yes/.test(vc.cls) && /re-check ✓/.test(vc.title), vc);
  await p.click('#verdict');
  ok('a click on the verdict chip selects the verdict step', (await h3()) === 'Verdict' && /orbit-finite: 4 orbits/.test(await p.eval(`document.querySelector('#detail .out').textContent`)), await h3());
  writeFileSync(join(OUT, 'progress-samples.json'), JSON.stringify(samples, null, 1));
  await p.screenshot(join(SHOTS, 'se-end-1280.png'), { full: true });

  // ---- a slow run: progress at 1280 and at 400 px (scrolled to the top), the run bar or the dock on screen; Stop; Next resumes
  await loadDsl((await exDsl('se')) + '# fixture-speed 0.2\n');
  await p.waitFor(idleWith(1), 10000);
  await p.click('#verdict');
  const slow = [];
  const t1 = Date.now();
  let switched = false;
  while (Date.now() - t1 < 20000) {
    if (!switched && Date.now() - t1 > 10000) { await p.viewport(400, 900); await p.eval(`scrollTo(0, 0); 1`); switched = true; await sleep(50); }
    const s = await p.eval(`(() => { const dock = !document.getElementById('dock').hidden; const vis = e => { const r = e.getBoundingClientRect(); return !e.hidden && r.height > 0 && r.top >= -1 && r.bottom <= innerHeight + 1; };
      return { dock, text: dock ? ${DOCK_VISIBLE} : document.getElementById('progress').textContent, full: dock ? document.getElementById('dock-text').textContent : '', bar: vis(document.getElementById('runbar')), dockIn: dock && vis(document.getElementById('dock')), st: document.getElementById('runPanel').dataset.state, w: innerWidth }; })()`);
    s.t = Date.now() - t1; slow.push(s);
    await sleep(100);
  }
  let gap2 = 0, l2 = slow.find(s => s.t >= 300);
  for (const s of slow.filter(s => s.t >= 300)) if (s.text !== l2.text) { gap2 = Math.max(gap2, s.t - l2.t); l2 = s; }
  gap2 = Math.max(gap2, slow[slow.length - 1].t - l2.t);
  ok('slow run, 20 s at 1280 then 400 px: the line on screen (the dock\'s visible part) changes at least every 500 ms', gap2 <= 500 && slow.every(s => s.st === 'run'), gap2 + ' ms over ' + slow.length + ' samples; docked ' + slow.filter(s => s.dock).length);
  // while computing, ← and → move the selection; → is not blocked by the computation (it computes nothing new)
  const fw = await p.eval(`(() => { const sel = () => +document.getElementById('where').dataset.sel; const k = key => document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    k('ArrowLeft'); k('ArrowLeft'); const a = sel(); k('ArrowRight'); const b = sel(); const next = !document.getElementById('b-next').disabled; k('ArrowRight'); k('ArrowRight');
    return { a, b, next, st: document.getElementById('runPanel').dataset.state }; })()`);
  ok('while running, ← then → moves the selection back and forward', fw.st === 'run' && fw.a >= 1 && fw.b === fw.a + 1 && fw.next, fw);
  ok('… and the run bar or the dock is on screen at every sample', slow.every(s => s.bar || s.dockIn), slow.filter(s => !(s.bar || s.dockIn)).slice(0, 3));
  writeFileSync(join(OUT, 'slow-samples.json'), JSON.stringify(slow, null, 1));
  // the dock: a short window at 400 px, scrolled to the top, puts the run bar out of view
  await p.viewport(400, 420); await p.eval(`scrollTo(0, 0); 1`); await sleep(700);
  const dk = await p.eval(`({ shown: !document.getElementById('dock').hidden, text: document.getElementById('dock-text').textContent, prog: document.getElementById('progress').textContent, stop: !document.getElementById('dock-stop').hidden })`);
  ok('run bar out of view: the dock shows the progress line (step and time first) and Stop', dk.shown && dk.stop && /^step \d+ · \d+\.\d s( · |$)/.test(dk.text), dk.text);
  await p.screenshot(join(SHOTS, 'dock-400.png'));
  const stopAt = Date.now();
  await p.click('#dock-stop');
  await p.waitFor(`document.getElementById('runPanel').dataset.state === 'stopped'`, 2500);
  ok('Stop answers within 1.5 s', Date.now() - stopAt < 1500, (Date.now() - stopAt) + ' ms · ' + await prog());
  ok('stopped: the progress line says so', /^stopped in step \d+/.test(await prog()), await prog());
  const stoppedTree = await p.eval(`({ running: document.querySelectorAll('#tree .meta.running').length, stopped: document.querySelectorAll('#tree .meta.stopped').length })`);
  ok('stopped: the open calls read "stopped", none "running"', stoppedTree.running === 0 && stoppedTree.stopped > 0, stoppedTree);
  const n1 = await nSteps(), st1 = await prog();
  await sleep(1500);
  ok('Stop stops: no step afterwards', (await nSteps()) === n1 && (await prog()) === st1, n1 + ' steps; ' + st1);
  ok('after Stop, the dock is hidden', !(await visible('#dock')));
  await p.viewport(1280, 900); await p.eval(`scrollTo(0, 0); 1`);
  ok('after Stop, ▸ (go on with the step) and » are enabled', await p.eval(`!document.getElementById('b-next').disabled && ['select', 'step'].includes(document.getElementById('b-next').dataset.act) && /^(Go on with step \\d+|Next step) \\(→\\)$/.test(document.getElementById('b-next').title) && !document.getElementById('verdict').disabled && document.getElementById('verdict').dataset.v === '?'`), await p.eval(`document.getElementById('b-next').dataset.act + ' · ' + document.getElementById('b-next').title`));
  await p.screenshot(join(SHOTS, 'stopped-1280.png'));
  await p.click('#b-next');
  await p.waitFor(`document.getElementById('where').dataset.n === '${n1 + 1}'`, 20000);
  ok('Next resumes after Stop', (await nSteps()) === n1 + 1);
  await p.waitFor(`document.getElementById('runPanel').dataset.state === 'idle'`, 20000);

  // ---- a step past the budget pauses; Next (Continue) goes on
  // (the budget is lowered after the first step: with the recorded streams every step takes 400 ms / 0.25 = 1.6 s)
  await loadDsl((await exDsl('tab')) + '# fixture-speed 0.25\n');
  await p.waitFor(idleWith(1), 10000);
  await p.eval(`document.getElementById('o-time').value = 1; 1`);
  let paused = false;
  for (let i = 0; i < 12 && !paused; i++) {
    const before = await nSteps();
    await p.click('#b-next');
    await p.waitFor(`document.getElementById('runPanel').dataset.state === 'paused' || document.getElementById('where').dataset.n === '${before + 1}'`, 15000);
    paused = (await state()) === 'paused';
    if (!paused) await p.waitFor(`document.getElementById('runPanel').dataset.state === 'idle'`, 15000);
  }
  ok('a step past the budget pauses', paused && /^paused: step \d+ ran past 1\.0 s/.test(await prog()), await prog());
  ok('paused: ▸ continues (data-act continue), ■ is shown', await p.eval(`document.getElementById('b-next').dataset.act === 'continue' && document.getElementById('b-next').getAttribute('aria-label') === 'Continue' && !document.getElementById('b-next').disabled && !document.getElementById('b-halt').hidden && /Continue for 2\\.0 s/.test(document.getElementById('b-next').title) && document.getElementById('b-halt').title === 'Stop here: the steps so far stay'`));
  await p.screenshot(join(SHOTS, 'paused-1280.png'));
  const n2 = await nSteps();
  await p.click('#b-next');
  await p.waitFor(`document.getElementById('where').dataset.n === '${n2 + 1}' || document.getElementById('runPanel').dataset.state === 'paused'`, 20000);
  ok('Continue goes on', (await nSteps()) === n2 + 1 || (await state()) === 'paused', await prog());
  await p.eval(`document.getElementById('o-time').value = 20; 1`);

  // ---- tab to the end (fast): the trap, a collapse toggle, Copy, the Lemma 14 step, no notes
  await loadDsl((await exDsl('tab')) + '# fixture-speed 10\n');
  await p.waitFor(idleWith(1), 10000);
  await p.click('#verdict');
  await p.waitFor(DONE, 20000);
  ok('tab: the verdict chip reads trap', await p.eval(`document.getElementById('verdict').dataset.v === 'trap' && document.getElementById('verdict').textContent === 'trap' && /orbit-infinite \\(Lemma 6\\): a trap/.test(document.getElementById('verdict').title) && /concrete check ✓/.test(document.getElementById('verdict').title)`));
  const rows0 = await p.eval(`document.querySelectorAll('#tree .trow[data-node]').length`);
  await p.eval(`document.querySelector('#tree [data-tog]:not(.none)').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); 1`);
  await sleep(200);
  const rows1 = await p.eval(`document.querySelectorAll('#tree .trow[data-node]').length`);
  ok('a toggle collapses a subtree', rows1 < rows0 && await p.eval(`document.querySelector('#tree [data-tog]:not(.none)').textContent === '▸'`), rows0 + ' → ' + rows1);
  await p.eval(`document.querySelector('#tree [data-tog]:not(.none)').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); 1`);
  await p.click('#verdict');
  await sleep(150);
  ok('tab: the verdict step shows the certificate', (await h3()) === 'Verdict' && await p.eval(`!!document.querySelector('#detail .cert button.copy')`));
  const notes1 = await p.eval(NOTES_CHECK);
  ok('no notes on t_ab\'s verdict (≤ 14 words a block; h3 and Outcome ≤ 24)', notes1.bad.length === 0, notes1.bad.length ? notes1.bad : notes1.blocks + ' blocks');
  await p.mouseClick('#detail .cert button.copy');
  await sleep(400);
  ok('Copy: copied or the select-text fallback', await p.eval(`(() => { const b = document.querySelector('#detail .cert button.copy'); return /Copied|select and copy/.test(b.textContent) || !!document.querySelector('#detail textarea.copybox'); })()`));
  await p.eval(`(() => { const s = [...document.querySelectorAll('#tree .sp[data-p]')].find(x => / L14,/.test(x.getAttribute('aria-label'))); s.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return 1; })()`);
  await sleep(200);
  await p.eval(`(() => { const s = [...document.querySelectorAll('#tree .sp[data-p]')].find(x => /, checks,/.test(x.getAttribute('aria-label'))); s.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return 1; })()`);
  await sleep(150);
  await p.eval(`(() => { const d = document.querySelector('#detail details.sec[data-sec="Computed"]'); if (d && !d.open) d.querySelector('summary').click(); return 1; })()`);
  await sleep(150);
  const ckn = await p.eval(NOTES_CHECK);
  const items = await p.eval(`[...document.querySelectorAll('#detail details.sec[data-sec="Computed"] .clauses li')].map(li => ({ t: li.textContent, title: li.title }))`);
  ok('tab: the checks step with Computed open: short status lines, details in the titles (no notes)', ckn.bad.length === 0 && items.length >= 8 && items.every(i => i.t.split(/\s+/).length <= 9 && i.title.length > i.t.length - 2), ckn.bad.length ? ckn.bad : items.map(i => i.t));
  await p.eval(`(() => { const s = [...document.querySelectorAll('#tree .sp[data-p]')].find(x => / L14,/.test(x.getAttribute('aria-label'))); s.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return 1; })()`);
  await sleep(200);
  ok('tab: the Lemma 14 step shown', /Lemma 14/.test(await h3()) && /trap/.test(await p.eval(`document.querySelector('#detail .out').textContent`)), await h3());
  await p.screenshot(join(SHOTS, 'tab-lemma14-1280.png'));

  // ---- binom: not in the text (the cut step of decision D1, and the checks)
  await loadDsl((await exDsl('binom')) + '# fixture-speed 10\n');
  await p.waitFor(idleWith(1), 10000);
  await p.click('#verdict');
  await p.waitFor(DONE, 20000);
  ok('binom: the verdict chip title names the early stop', await p.eval(`/Lemma 21 stopped at round 1: not in the text\\./.test(document.getElementById('verdict').title)`), await p.eval(`document.getElementById('verdict').title`));
  const nit = await p.eval(`(() => { const all = [...document.querySelectorAll('#tree .sp.nit')].map(s => s.getAttribute('aria-label')); const cut = document.querySelector('#tree .sp.nit[aria-label*=", cut"]'); if (cut) cut.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return { all, cut: !!cut }; })()`);
  await sleep(150);
  ok('binom: the cut step\'s pill is marked not in the text', nit.cut, nit.all);
  ok('binom: the checks step is marked too', nit.all.some(a => /, checks,/.test(a)), nit.all);
  ok('binom: the cut step\'s detail has the not-in-the-text tag with its explanation', await p.eval(`(() => { const t = document.querySelector('#detail .dh .tag.nit'); return !!t && t.textContent === 'not in the text' && /Not in the text/.test(t.title); })()`));
  ok('binom: the cut step\'s pill title ends with "not in the text"', await p.eval(`/ · not in the text$/.test(document.querySelector('#tree .sp.nit.sel').title)`));
  await p.screenshot(join(SHOTS, 'binom-cut-1280.png'));

  // ---- a DSL error
  await loadDsl('gen [a] f\n  p(a) -> p(a)\n');
  await p.waitFor(`document.getElementById('runPanel').dataset.state === 'error'`, 8000);
  ok('DSL error shown in the progress line, the verdict chip reads !', /no orbit declared/.test(await prog()) && await p.eval(`document.getElementById('progress').classList.contains('err') && document.getElementById('verdict').textContent === '!' && document.getElementById('b-next').dataset.act === 'load' && !document.getElementById('b-next').disabled`), await prog());
  await p.screenshot(join(SHOTS, 'dsl-error-1280.png'));
  await p.viewport(400, 420); await p.eval(`scrollTo(0, 0); 1`); await sleep(500);
  const de = await p.eval(`({ shown: !document.getElementById('dock').hidden, text: document.getElementById('dock-text').textContent, err: document.getElementById('dock-text').classList.contains('err'), stop: !document.getElementById('dock-stop').hidden, bar: (() => { const r = document.getElementById('runbar').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })() })`);
  ok('a DSL error with the run bar out of view (400 px): the dock shows it, without Stop', de.shown && !de.bar && /no orbit declared/.test(de.text) && de.err && !de.stop, de);
  await p.screenshot(join(SHOTS, 'dsl-error-dock-400.png'));
  await p.viewport(1280, 900); await p.eval(`scrollTo(0, 0); 1`); await sleep(200);

  // ---- Clear
  await chip('se'); await p.waitFor(idleWith(1), 10000);
  await p.click('#b-clear');
  await sleep(200);
  const cl = await p.eval(`({ dsl: document.getElementById('dsl').value, tree: document.getElementById('tree').textContent, detail: document.getElementById('detail').textContent, prog: document.getElementById('progress').textContent, v: document.getElementById('verdict').dataset.v, vdis: document.getElementById('verdict').disabled, next: document.getElementById('b-next').dataset.act, ntitle: document.getElementById('b-next').title, dis: document.getElementById('b-next').disabled, sel: document.querySelectorAll('#examples .chip.sel').length, st: document.getElementById('runPanel').dataset.state })`);
  ok('Clear: an empty box, tree, detail and progress line; » and ▸ (load) disabled', cl.dsl === '' && cl.tree === '' && cl.detail === '' && cl.prog === '' && cl.v === '?' && cl.vdis && cl.next === 'load' && cl.ntitle === 'Load the definition (→)' && cl.dis && cl.sel === 0 && cl.st === 'empty', cl);
  ok('Clear: no divider under the run bar', await p.eval(`getComputedStyle(document.getElementById('runbar')).borderBottomColor === 'rgba(0, 0, 0, 0)'`), await p.eval(`getComputedStyle(document.getElementById('runbar')).borderBottomColor`));
  {
    await p.eval(`(() => { const t = document.getElementById('dsl'); t.value = 'orbit p 1\\ngen [a] f\\n  p(a) -> p(a)\\n  p(x'; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
    const typed = await p.eval(`document.getElementById('dsl').value`);
    const snapC = await p.eval(`window.__snap()`);
    const p3 = await b.newPage(); await p3.viewport(1280, 900); await p3.init(hotStub(snapC)); await p3.goto(URL_); await sleep(1200);
    const back3 = await p3.eval(`({ dsl: document.getElementById('dsl').value, n: document.getElementById('where').dataset.n, next: document.getElementById('b-next').dataset.act, chips: document.querySelectorAll('#examples .chip.sel').length })`);
    ok('after Clear and typing, a reload keeps the typed text and loads nothing', back3.dsl === typed && back3.n === '0' && back3.next === 'load' && back3.chips === 0, back3);
    await p3.close();
  }
  await p.eval(`(() => { const t = document.getElementById('dsl'); t.value = Examples.find(e => e.id === 'del').dsl; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
  ok('after Clear, typing a definition enables ▸ (load) and selects its chip', await p.eval(`document.getElementById('b-next').dataset.act === 'load' && !document.getElementById('b-next').disabled && document.querySelector('#examples .chip.sel').dataset.id === 'del'`));
  await p.click('#b-next');
  await p.waitFor(idleWith(1), 10000);
  ok('… and ▸ (load) computes step 1 only', (await nSteps()) === 1);

  // ---- batch
  await p.eval(`document.getElementById('opts').open = true; document.getElementById('b-count').value = 5; 1`);
  await p.click('#b-run');
  await p.waitFor(`/ · done$/.test(document.getElementById('b-msg').textContent)`, 15000);
  ok('batch: 5 rows and a summary', await p.eval(`document.querySelectorAll('#b-table tr.pick').length === 5 && /^5 of 5/.test(document.getElementById('b-msg').textContent) && /check failures: 0/.test(document.getElementById('b-msg').textContent)`), await p.eval(`document.getElementById('b-msg').textContent`));
  await p.eval(`document.querySelector('#b-table tr.pick').click(); 1`);
  await p.waitFor(idleWith(1), 10000);
  ok('batch: a row click loads the draw (first step only)', (await nSteps()) === 1);
  await p.eval(`document.getElementById('opts').open = false; 1`);

  // ---- widths and themes: del to the end
  await p.viewport(400, 900);
  await loadDsl((await exDsl('del')) + '# fixture-speed 10\n');
  await p.waitFor(idleWith(1), 10000);
  await p.click('#verdict');
  await p.waitFor(DONE, 20000);
  for (const w of [400, 700, 1280]) {
    await p.viewport(w, 900);
    await p.eval(`document.getElementById('detail').scrollIntoView(); 1`); await sleep(300);
    ok('finished at ' + w + ' px: no dock', !(await visible('#dock')));
    for (const [media, theme] of [['light', null], ['dark', null], ['dark', 'light'], ['light', 'dark']]) {
      await p.colorScheme(media); await p.theme(theme);
      await sleep(120);
      const o = await p.overflow();
      const tag = (theme ? theme : 'none-' + media);
      ok('no sideways scroll at ' + w + ' px, ' + tag, o.ok, o.ok ? o.scrollWidth + ' ≤ ' + o.clientWidth : o);
      const bg = await p.eval(`getComputedStyle(document.body).backgroundColor`);
      const dark = (theme || media) === 'dark';
      ok('theme ' + tag + ' at ' + w + ' px reads ' + (dark ? 'dark' : 'light'), dark ? bg === 'rgb(18, 22, 29)' : bg === 'rgb(243, 245, 248)', bg);
      if (w !== 1280 || tag === 'none-light' || tag === 'dark') await p.screenshot(join(SHOTS, 'del-' + w + '-' + tag + '.png'), { full: w === 400 && tag === 'none-light' });
    }
    await p.colorScheme(''); await p.theme(null);
  }

  // ---- hot state round trip
  await p.viewport(1280, 900);
  await p.eval(`document.getElementById('r-seed').value = 7; document.getElementById('o-time').value = 33; scrollTo(0, 0); 1`);
  await p.key('ArrowLeft'); await p.key('ArrowLeft'); await p.key('ArrowLeft');
  const snap = await p.eval(`window.__snap()`);
  ok('snapshot taken', snap && snap.v === 1 && snap.n > 3 && typeof snap.dsl === 'string', { n: snap.n, sel: snap.sel, end: snap.end, ex: snap.ex });
  const p2 = await b.newPage();
  await p2.viewport(1280, 900);
  await p2.init(hotStub(snap));
  await p2.goto(URL_);
  await p2.waitFor(`document.getElementById('runPanel').dataset.state === 'done'`, 30000);
  const back = await p2.eval(`({ dsl: document.getElementById('dsl').value, seed: document.getElementById('r-seed').value, otime: document.getElementById('o-time').value, sel: document.getElementById('where').dataset.sel, n: document.getElementById('where').dataset.n })`);
  ok('hot round trip: DSL, fields and selected step', back.dsl === snap.dsl && back.seed === '7' && back.otime === '33' && back.sel === String(snap.sel + 1) && back.n === String(snap.n), back);
  ok('no console errors (second page)', p2.errors.length === 0, p2.errors);
  ok('no console errors', p.errors.length === 0, p.errors);
} catch (e) {
  ok('test ran', false, e.stack || String(e));
  try { await p.screenshot(join(SHOTS, 'failure.png')); } catch (e2) { /* page gone */ }
} finally {
  if (p) writeFileSync(join(OUT, 'console.txt'), p.console.join('\n'));
  if (!args.includes('--keep')) await b.close(); else console.log('Chrome left running, pid', b.pid);
}
const failed = results.filter(r => !r.ok);
writeFileSync(join(OUT, 'report.json'), JSON.stringify({ when: new Date().toISOString(), passed: results.length - failed.length, failed: failed.length, results }, null, 1));
console.log('\n' + (results.length - failed.length) + ' passed, ' + failed.length + ' failed; screenshots in ' + SHOTS);
process.exit(failed.length ? 1 : 0);
