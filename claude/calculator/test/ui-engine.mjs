// ui-engine.mjs — the engine build (dist/step-by-step.html) in headless Chrome: the joint checks of
// design-minimal.md §11 and the user's stepping rules.
//   node test/ui-engine.mjs [--build FILE] [--out DIR] [--sec4 SECONDS] [--sec4-full] [--only a,b,…]
// Parts (all by default; --only picks some): boot, next, chips, light, kinds, copy, random, dice, open, maxtime, batch,
// shifter, stop, stale, sec4, hot.
//   boot    opening the page: the head order; the default example (se) is loaded, its chip selected, exactly its
//           first step is shown, and nothing more runs (2 s later: one step, ▸ enabled, the verdict chip »; both
//           naive panels idle, their » enabled, their lines empty); no notes on the page (word counts)
//   next    → adds one step, and 2 s later there are still 2; ←/→ and ◂ move the selection; then ▸, one
//           click at a time, through se to its verdict (each click adds exactly one step; ▸'s data-act is step at
//           the last step, select before it; Last step at the end); ▸ never starts the naive panels
//   chips   the 15 chips (qabc, sec4, shifter dashed); each of the 12 light chips loads its example with one step and
//           is the only selected chip; an edit unselects it, marks the run stale and gives ▸ the load role; the undo
//           restores all three
//   light   » runs every light example to the end: the verdict and count of examples.js in the
//           chip, re-check ✓ in its title, concrete check ✓ for traps and leaks; the naive panels answer too
//           (closed: N orbits and none; traps and leaks: ∞ and trap or leak, both checks ✓; no " !"; the levels
//           table); then every step is selected
//           and its detail must render (no fallback, no "undefined"/"NaN"), every lazy list opened must load;
//           binom: the cut step and the checks are marked not in the text; tab: no notes on its verdict
//   shifter the shifter chip loads step 1 only; Saturation's » runs the naive searches alone (the proof stays at
//           step 1): its line changes at least every 500 ms, then 551 orbits and none; another chip resets the panels
//   stop    Saturation's », ■ after 2 s: stopped within 1.5 s, the line frozen for 1 s; the dock (400 px, scrolled to
//           the top) shows the saturation line and ■ while only the naive worker computes; » goes on to 551; then the
//           run bar's » on the shifter starts the proof and both panels, and ■ stops everything
//   stale   an edit dims both panels and disables an idle naive chip; verdicts stay, dimmed; the undo restores
//   kinds   the step kinds seen, against the 28 of design §4.3; random monoid seed 43 adds reuse and claim25
//   copy    every Copy button of tab's Lemma 14 step (Inputs, Computed and every list open): no exception
//   random  the dice (seed 43): a draw is loaded (first step only), its first line names it; run to the end
//   batch   a batch of 10 draws: 10 rows, "check failures: 0"; a row click loads the draw
//   sec4    » on sec4 (the naive panels answer 34 orbits within 2 s): live progress for SECONDS (default 70; the last third at 400 px scrolled to
//           the top): the line changes at least every 500 ms, the run bar or the dock is always on screen, the
//           compositions grow, nodes appear; then Stop (#b-halt: answered, no step after it), then the verdict
//           chip resumes (progress again, new steps); with --sec4-full it runs to the verdict, else Stop again
//   dice    a draw that fails (every setting 0) says so in the run bar, and in the dock when the run bar is out of
//           view (400 px, Options open, the dice at the top); the message goes at the next action (Next)
//   open    test/inputs/minus8.dsl ends open: "not finished" said once in the chip title and the Outcome, numbers grouped;
//           then ■ stops the naive worker, still in level 1 (so no naive run grinds on in the later parts)
//   maxtime a definition's max-time N sets the field while it is loaded; the next example puts the user's value back
//   hot     reload with a window.claude.hot stub: a snapshot at step 3 of se comes back at step 3
//           (DSL, fields, chip, selection) and nothing more runs, the naive panels idle; a finished del comes back finished
// Writes DIR/report.json (default test/out/ui-engine) and a few screenshots. Exit 1 on any failure.
import { launch, hotStub, serve } from './cdp.mjs';
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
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
const ONLY = opt('--only', 'boot,next,chips,light,kinds,copy,random,dice,open,maxtime,batch,shifter,stop,stale,sec4,hot').split(',');
const Examples = createRequire(import.meta.url)(join(CALC, 'src', 'examples.js'));
mkdirSync(OUT, { recursive: true });
if (!existsSync(BUILD)) { console.error('no build at ' + BUILD); process.exit(2); }

const results = [];
const ok = (name, cond, detail) => { results.push({ name, ok: !!cond, detail }); console.log((cond ? 'ok   ' : 'FAIL ') + name + (detail !== undefined ? '  ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 400) : '')); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ALL_KINDS = ['input', 'measure', 'base', 'split', 'inclusion', 'gamma', 'gamma-prime', 'claim25', 'claim26', 'assemble', 'nominalise', 'lemma23b', 'forget', 'dagger',
  'round', 'reuse', 'cut', 'strong-closed', 'subst', 'gc-input', 'quotient', 'claim11', 'claim12', 'saturate', 'lemma14', 'verdict', 'verify', 'error'];

// visible text blocks with more words than allowed (14; the h3 and the Outcome lines 24), outside closed details,
// the definition box, pre, tables, certificates, the progress line and the dock (the same check as ui-smoke.mjs)
const NOTES_CHECK = `(() => {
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

const srv = await serve(dirname(BUILD));
const URL_ = srv.url + basename(BUILD);
const b = await launch({ dir: join(OUT, 'chrome') });
let p;
const state = () => p.eval(`document.getElementById('runPanel').dataset.state`);
const nSteps = async () => +(await p.eval(`document.getElementById('where').dataset.n`));
const selPos = async () => +(await p.eval(`document.getElementById('where').dataset.sel`));
const prog = () => p.eval(`document.getElementById('progress').textContent`);
const h3 = () => p.eval(`((document.querySelector('#detail .dh h3') || {}).textContent || '').replace(/^\\d+ · /, '')`);
const vchip = () => p.eval(`(() => { const v = document.getElementById('verdict'); return { v: v.dataset.v, text: v.textContent, title: v.title, dis: v.disabled }; })()`);
// the naive panels: chips, states, status lines
const nv = (q = p) => q.eval(`(() => { const g = id => document.getElementById(id); const c = id => ({ v: g(id).dataset.v, text: g(id).textContent, title: g(id).title, dis: g(id).disabled, svg: !!g(id).querySelector('svg') });
  return { sat: c('satChip'), tl: c('tlChip'), satState: g('satPanel').dataset.state, tlState: g('tlPanel').dataset.state, satStat: g('satStat').textContent, tlStat: g('tlStat').textContent,
    stale: g('satPanel').classList.contains('stale') && g('tlPanel').classList.contains('stale'), satMore: !g('satMore').hidden, tlMore: !g('tlMore').hidden }; })()`);
const NV_IDLE = n => n.satState === 'idle' && n.tlState === 'idle' && n.sat.v === 'idle' && n.tl.v === 'idle' && n.sat.svg && n.tl.svg && !n.satStat && !n.tlStat && !n.satMore && !n.tlMore;
const NV_ANSWERED = `!['idle', 'run'].includes(document.getElementById('satChip').dataset.v) && !['idle', 'run'].includes(document.getElementById('tlChip').dataset.v)`;
const NV_STATE = st => `document.getElementById('satPanel').dataset.state === '${st}'`;
// ■ when the naive worker still computes (after a proof's verdict on an input outside the library, round2.md §6.3)
async function naiveHalt() {
  if (!(await p.eval(`['start', 'run'].includes(document.getElementById('satPanel').dataset.state)`))) return null;
  await p.click('#b-halt');
  await p.waitFor(`['stopped', 'halted', 'idle'].includes(document.getElementById('satPanel').dataset.state)`, 3000).catch(() => {});
  return p.eval(`document.getElementById('satPanel').dataset.state`);
}
const IDLE1 = `document.getElementById('runPanel').dataset.state === 'idle' && document.getElementById('where').dataset.n === '1'`;
const ENDED = `['done', 'error'].includes(document.getElementById('runPanel').dataset.state)`;
const selChips = () => p.eval(`[...document.querySelectorAll('#examples .chip.sel')].map(c => c.dataset.id).join()`);
async function chip(id) { await p.click(`#examples .chip[data-id="${id}"]`); await p.waitFor(IDLE1, 30000); }
// a definition typed into the box, then Next (it reads Load: the text differs from the loaded one)
async function loadDsl(dsl) {
  await p.eval(`(() => { const t = document.getElementById('dsl'); t.value = ${JSON.stringify(dsl)}; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
  await p.click('#b-next');
  await p.waitFor(IDLE1, 30000);
}
const runToEnd = async (ms = 120000) => { await p.click('#verdict'); await p.waitFor(ENDED, ms); };
const selectPos = i => p.eval(`(() => { const s = document.querySelector('#tree .sp[data-p="${i}"]'); if (!s) return false; s.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return true; })()`);
const expandTree = () => p.eval(`(async () => { for (let i = 0; i < 80; i++) { const t = [...document.querySelectorAll('#tree [data-tog]')].find(x => x.textContent === '▸'); if (!t) break; t.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await new Promise(r => setTimeout(r, 20)); } return 1; })()`);
const kindsSeen = new Map();
// open every section and list of the detail, and wait for the lazy lists
const OPEN_ALL = `(async () => {
  const d = document.getElementById('detail');
  for (let round = 0; round < 3; round++) d.querySelectorAll('details.sec, details.rep').forEach(x => { if (!x.open) { x.open = true; x.dispatchEvent(new Event('toggle')); } });
  for (let t = 0; t < 150 && d.querySelector('.loading'); t++) await new Promise(r => setTimeout(r, 20));
  return !d.querySelector('.loading');
})()`;

// every step: select it, check the detail; open every section and lazy list and wait for its rows
async function checkAllSteps(tag) {
  await expandTree();
  const n = await nSteps();
  const bad = [];
  for (let i = 0; i < n; i++) {
    if (!(await selectPos(i))) { await expandTree(); if (!(await selectPos(i))) { bad.push(i + 1 + ': no pill'); continue; } }
    await sleep(15);
    const loaded = await p.eval(OPEN_ALL);
    const r = await p.eval(`(() => {
      const d = document.getElementById('detail');
      const txt = d.textContent;
      return { h3: ((d.querySelector('.dh h3') || {}).textContent || '').replace(/^\\d+ · /, ''), fallback: !!d.querySelector('details.generic') || /could not show this step/.test(txt),
        undef: /\\bundefined\\b|\\bNaN\\b|\\[object Object\\]/.test(txt), notAvail: /not available|worker ended/.test(txt), body: d.querySelectorAll('.out, details.sec').length,
        sel: document.getElementById('where').dataset.sel };
    })()`);
    if (r.fallback || r.undef || !loaded || r.notAvail || !r.h3 || !r.body || r.sel !== String(i + 1)) bad.push((i + 1) + ' ' + r.h3 + ' ' + JSON.stringify({ fb: r.fallback, undef: r.undef, loading: !loaded, na: r.notAvail, body: r.body, sel: r.sel }));
    if (!kindsSeen.has(r.h3)) kindsSeen.set(r.h3, tag + ' step ' + (i + 1));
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
    ok('boot: <title> first in <head>, then the claude:search meta', await p.eval(`document.head.firstElementChild.tagName === 'TITLE' && document.head.firstElementChild.nextElementSibling.getAttribute('name') === 'claude:search'`));
    await p.waitFor(IDLE1, 20000);
    ok('boot: the first step is shown', (await nSteps()) === 1 && (await selPos()) === 1 && (await h3()) === 'Input', (await h3()) + ' · ' + (Date.now() - t0) + ' ms');
    ok('boot: the default example se is loaded, its chip selected', await p.eval(`document.getElementById('dsl').value === Examples.find(e => e.id === 'se').dsl`) && (await selChips()) === 'se');
    ok('boot: no call reads "running" while nothing runs', await p.eval(`document.querySelectorAll('#tree .meta.running').length === 0`), await p.eval(`document.getElementById('tree').textContent`));
    await sleep(2000);
    const st = await p.eval(`({ st: document.getElementById('runPanel').dataset.state, pr: document.getElementById('progress').textContent, next: !document.getElementById('b-next').disabled && document.getElementById('b-next').dataset.act === 'step', halt: !document.getElementById('b-halt').hidden, v: document.getElementById('verdict').dataset.v, vdis: document.getElementById('verdict').disabled, vsvg: !!document.querySelector('#verdict svg') })`);
    ok('boot: nothing more runs (2 s later)', (await nSteps()) === 1 && st.st === 'idle' && /^step 1 · \d+ ms$/.test(st.pr) && st.next && !st.halt && st.v === '?' && !st.vdis && st.vsvg, st);
    const n0 = await nv();
    ok('boot: both naive panels idle (2 s later), their » enabled, their lines empty', NV_IDLE(n0) && !n0.sat.dis && !n0.tl.dis && /^Run the naive saturation and trap search/.test(n0.sat.title), n0);
    const notes = await p.eval(NOTES_CHECK);
    ok('boot: no notes on the page (≤ 14 words a block; h3 and Outcome ≤ 24)', notes.bad.length === 0 && notes.blocks > 20, notes.bad.length ? notes.bad : notes.blocks + ' blocks');
    await p.screenshot(join(OUT, 'boot.png'));
  } else await p.waitFor(IDLE1, 20000);

  // ------------------------------------------------------------------ next
  if (ONLY.includes('next')) {
    await chip('se');
    await p.key('ArrowRight');
    await p.waitFor(`document.getElementById('runPanel').dataset.state === 'idle' && document.getElementById('where').dataset.n === '2'`, 20000);
    await sleep(2000);
    ok('Next is the default: one → is one step, still 2 steps 2 s later', (await nSteps()) === 2 && (await state()) === 'idle' && /Morley/.test(await h3()), (await prog()) + ' · ' + (await h3()));
    await p.key('ArrowLeft');
    const a = await selPos();
    await p.key('ArrowRight');
    const c = await selPos();
    await p.click('#b-prev');
    const d = await selPos();
    ok('←, → and ◂ move the selection', a === 1 && c === 2 && d === 1 && (await nSteps()) === 2, [a, c, d]);
    await p.key('ArrowRight');
    let n = 2, oneEach = true, guard = 0;
    const acts = new Set();
    while ((await state()) !== 'done' && guard++ < 80) {
      acts.add(await p.eval(`document.getElementById('b-next').dataset.act + ' · ' + document.getElementById('b-next').title`));
      await p.click('#b-next');
      await p.waitFor(`['idle', 'done'].includes(document.getElementById('runPanel').dataset.state) && document.getElementById('where').dataset.n !== '${n}'`, 20000);
      const m = await nSteps();
      if (m !== n + 1) oneEach = false;
      n = m;
    }
    const v = await vchip();
    ok('Next: one step per click through se to its verdict', oneEach && (await state()) === 'done' && /^31 steps · /.test(await prog()) && v.v === 'closed' && v.text === '4 orbits', n + ' steps; ' + (await prog()) + ' · ' + v.text);
    ok('at the last step ▸ is disabled (Last step), the selection on the last step', await p.eval(`document.getElementById('b-next').disabled && document.getElementById('b-next').dataset.act === 'step' && document.getElementById('b-next').title === 'Last step'`) && (await selPos()) === n);
    ok('controls: ▸ at the last step computes it (data-act step) on every click through se', [...acts].length === 1 && [...acts][0] === 'step · Next step: compute it (→)', [...acts]);
    await p.key('ArrowLeft');
    const sl = await p.eval(`({ act: document.getElementById('b-next').dataset.act, title: document.getElementById('b-next').title, dis: document.getElementById('b-next').disabled })`);
    await p.key('ArrowRight');
    ok('controls: before the last step ▸ selects (data-act select); → moves on', sl.act === 'select' && sl.title === 'Next step (→)' && !sl.dis && (await selPos()) === n, sl);
    const nn = await nv();
    ok('▸ never starts the naive panels: idle after stepping se to its verdict', NV_IDLE(nn), nn);
  }

  // ------------------------------------------------------------------ chips
  const light = Examples.filter(e => !e.heavy);
  if (ONLY.includes('chips')) {
    const chips = await p.eval(`[...document.querySelectorAll('#examples .chip')].map(c => ({ id: c.dataset.id, title: c.title, heavy: c.classList.contains('heavy') }))`);
    ok('15 chips with titles, qabc, sec4 and shifter dashed', chips.length === 15 && chips.every(c => c.title.trim()) && chips.filter(c => c.heavy).map(c => c.id).sort().join() === 'qabc,sec4,shifter', chips.map(c => c.id).join());
    const bad = [];
    for (const ex of light) {
      await chip(ex.id);
      const r = await p.eval(`({ dsl: document.getElementById('dsl').value, n: document.getElementById('where').dataset.n })`);
      const sel = await selChips();
      if (sel !== ex.id || r.dsl !== ex.dsl || r.n !== '1' || (await h3()) !== 'Input') bad.push(ex.id + ': ' + sel + ', ' + r.n);
    }
    ok('each of the ' + light.length + ' light chips loads its example with one step, only that chip selected', light.length === 12 && !bad.length, bad);
    const edit = await p.eval(`(() => { const t = document.getElementById('dsl'); const v0 = t.value; t.value = v0 + 'orbit q 1\\n'; t.dispatchEvent(new Event('input', { bubbles: true }));
      const a = { sel: document.querySelectorAll('#examples .chip.sel').length, stale: document.getElementById('runPanel').classList.contains('stale'), next: document.getElementById('b-next').dataset.act };
      t.value = v0; t.dispatchEvent(new Event('input', { bubbles: true }));
      const b = { sel: [...document.querySelectorAll('#examples .chip.sel')].map(c => c.dataset.id).join(), stale: document.getElementById('runPanel').classList.contains('stale'), next: document.getElementById('b-next').dataset.act };
      return { a, b }; })()`);
    // the box after the long sec4, scrolled to its end: the next chip's text starts at the top and the box shrinks to it
    const boxBad = [];
    for (const w of [400, 700, 1280]) {
      await p.viewport(w, 900);
      for (const id of ['del', 'binom', 'nonstrong']) {
        await chip('sec4');
        await p.eval(`document.querySelector('.lined').scrollTop = 99999; 1`);
        await chip(id); await sleep(80);
        const bx = await p.eval(`(() => { const l = document.querySelector('.lined'), t = document.getElementById('dsl'); return { top: l.scrollTop, h: t.offsetHeight, lines: t.value.replace(/\\n$/, '').split('\\n').length }; })()`);
        if (bx.top > 0 || bx.h > 22 * (bx.lines + 1) + 16 + 24) boxBad.push(w + ' ' + id + ': ' + JSON.stringify(bx));
      }
    }
    await p.viewport(1280, 900);
    ok('after sec4 (box scrolled to its end), a shorter example starts at the top and the box shrinks (400, 700, 1280 px)', !boxBad.length, boxBad);
    await chip(light[light.length - 1].id);
    ok('an edit unselects the chip, marks the run stale, ▸ loads; the undo restores all three', edit.a.sel === 0 && edit.a.stale && edit.a.next === 'load' && edit.b.sel === light[light.length - 1].id && !edit.b.stale && edit.b.next === 'step', edit);
  }

  // ------------------------------------------------------------------ light
  const alsoSeen = [];
  if (ONLY.includes('light')) for (const ex of light) {
    await chip(ex.id);
    const t0 = Date.now();
    await runToEnd();
    const ms = Date.now() - t0;
    const v = await vchip();
    const st = await state(), pr = await prog();
    const verdictOk = v.v === ex.verdict && (ex.verdict === 'closed' ? v.text === ex.count + (ex.count === 1 ? ' orbit' : ' orbits') && /^⟨Σ⟩ is orbit-finite: /.test(v.title)
      : v.text === ex.verdict && new RegExp('orbit-infinite \\(Lemma 6\\): a ' + ex.verdict).test(v.title));
    const checksOk = /re-check ✓/.test(v.title) && !/✗|check failed/.test(v.title) && (ex.verdict === 'closed' || /concrete check ✓/.test(v.title));
    ok(ex.id + ': the verdict chip as in examples.js (' + (ex.verdict === 'closed' ? 'closed, ' + ex.count : ex.verdict) + '), checks ✓ in its title', st === 'done' && verdictOk && checksOk && /^\d+ steps · /.test(pr), pr + ' · ' + ms + ' ms · ' + v.text + ' · ' + v.title.replace(/\n/g, ' | '));
    // the naive panels, started by the same »
    let nvOk = true; await p.waitFor(NV_ANSWERED, 5000).catch(() => { nvOk = false; });
    const nq = await nv();
    const plural = n => n + (n === 1 ? ' orbit' : ' orbits');
    const lvM = (nq.satStat.match(/^(?:closed|stopped) at level (\d+)/) || [])[1];
    const satRows = await p.eval(`(() => { const d = document.getElementById('satMore'); d.open = true; return d.querySelectorAll('tr').length - 1; })()`);
    const tlCert = await p.eval(`!!document.querySelector('#tlMore .cert') && document.querySelectorAll('#tlMore .rules .row').length > 0`);
    const noBang = !/ !$/.test(nq.sat.text) && !/ !$/.test(nq.tl.text);
    const agree = /The proof's run: /.test(nq.sat.title) && !/Differs/.test(nq.sat.title + nq.tl.title);
    let nvVerdict;
    if (ex.verdict === 'closed') nvVerdict = nq.sat.text === plural(ex.count) && nq.tl.text === 'none' && nq.satState === 'closed' && nq.tlState === 'none' && satRows === +lvM + 1 && !nq.tlMore;
    else nvVerdict = nq.sat.text === '∞' && ['trap', 'leak'].includes(nq.tl.text) && nq.satState === 'inf' && nq.tlState === nq.tl.text && /re-check ✓ · concrete check ✓/.test(nq.tl.title) && satRows === +lvM && tlCert;
    // fixer round 2: the closed title's first line reads well when level 1 adds nothing (F5); a second leak witness is
    // listed after the checks, which ran on the first witness only (F7)
    const tl = nq.tl.title.split('\n'), iChk = tl.findIndex(l => /^re-check /.test(l)), iAlso = tl.findIndex(l => /^Also a leak /.test(l));
    if (ex.verdict === 'closed') nvVerdict = nvVerdict && /^⟨Σ⟩ is orbit-finite: [\d,]+ orbits?, (by words of up to [\d,]+ letters?|by the identities alone) \(level \d+ adds nothing\)\.$/.test(nq.sat.title.split('\n')[0])
      && (ex.id !== 'nonstrong' || /^⟨Σ⟩ is orbit-finite: 1 orbit, by the identities alone \(level 1 adds nothing\)\.$/.test(nq.sat.title.split('\n')[0]));
    else { nvVerdict = nvVerdict && iChk === 1 && (iAlso < 0 || iAlso === iChk + 1); if (iAlso >= 0) alsoSeen.push(ex.id); }
    ok(ex.id + ': the naive panels answer (' + nq.sat.text + ', ' + nq.tl.text + '), as the proof does; no " !"', nvOk && nvVerdict && noBang && agree, { sat: nq.sat.text, tl: nq.tl.text, satStat: nq.satStat, tlStat: nq.tlStat, rows: satRows, tlCert, satTitle: nq.sat.title.replace(/\n/g, ' | '), tlTitle: nq.tl.title.replace(/\n/g, ' | ').slice(0, 300) });
    await p.eval(`document.getElementById('satMore').open = false; 1`);
    if (ex.id === 'binom') {
      const nit = await p.eval(`[...document.querySelectorAll('#tree .sp.nit')].map(s => s.getAttribute('aria-label'))`);
      ok('binom: the cut step and the checks are marked not in the text', nit.some(a => /, cut /.test(a)) && nit.some(a => /, checks,/.test(a)), nit);
      await p.eval(`document.querySelector('#tree .sp.nit[aria-label*=", cut"]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); 1`);
      await sleep(100);
      ok('binom: the cut step\'s detail has the tag, explained in its title', await p.eval(`(() => { const t = document.querySelector('#detail .dh .tag.nit'); return !!t && t.textContent === 'not in the text' && t.title.length > 20; })()`));
      ok('binom: the verdict chip title names the early stop', /Lemma 21 stopped at round \d+: not in the text\./.test(v.title), v.title);
    }
    if (ex.id === 'tab') {
      await p.click('#verdict'); await sleep(100);
      const notes = await p.eval(NOTES_CHECK);
      ok('tab: no notes on the verdict step (≤ 14 words a block; h3 and Outcome ≤ 24)', (await h3()) === 'Verdict' && notes.bad.length === 0, notes.bad.length ? notes.bad : notes.blocks + ' blocks');
      await p.screenshot(join(OUT, 'tab-end.png'));
    }
    // the checks step, Computed opened by a click (it stays open across steps): short status lines only
    await p.eval(`(() => { const s = [...document.querySelectorAll('#tree .sp[data-p]')].find(x => /, checks,/.test(x.getAttribute('aria-label'))); s.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return 1; })()`);
    await sleep(60);
    await p.eval(`(() => { const d = document.querySelector('#detail details.sec[data-sec="Computed"]'); if (d && !d.open) d.querySelector('summary').click(); return 1; })()`);
    await sleep(60);
    const ckn = await p.eval(NOTES_CHECK);
    const items = await p.eval(`[...document.querySelectorAll('#detail details.sec[data-sec="Computed"] .clauses li')].map(li => li.textContent)`);
    ok(ex.id + ': the checks step with Computed open has no notes (' + items.length + ' items)', ckn.bad.length === 0 && items.length >= 4 && items.every(t => t.split(/\s+/).length <= 9), ckn.bad.length ? ckn.bad : items);
    await p.eval(`(() => { const d = document.querySelector('#detail details.sec[data-sec="Computed"]'); if (d && d.open) d.querySelector('summary').click(); return 1; })()`);
    const { n, bad } = await checkAllSteps(ex.id);
    ok(ex.id + ': every step\'s detail renders (' + n + ' steps)', !bad.length, bad.slice(0, 5));
  }
  if (ONLY.includes('light')) ok('light: a second leak witness ("Also a leak …") appears, after the checks line (fixer round 2, F7)', alsoSeen.length >= 3, alsoSeen.join());

  // ------------------------------------------------------------------ random (seed 43: reuse and claim25)
  if (ONLY.includes('random') || ONLY.includes('kinds')) {
    await p.eval(`document.getElementById('opts').open = true; document.getElementById('r-kind').value = 'monoid'; document.getElementById('r-kind').dispatchEvent(new Event('change')); document.getElementById('r-seed').value = 43; document.getElementById('r-seed').dispatchEvent(new Event('input')); 1`);
    const diceT = await p.eval(`document.getElementById('r-draw').title`);
    await p.click('#r-draw');
    await p.waitFor(IDLE1, 30000);
    const first = await p.eval(`document.getElementById('dsl').value.split('\\n')[0]`);
    ok('random: the dice draws and loads (first step only), its first line names it', /^# random monoid, seed 43\b/.test(first) && (await nSteps()) === 1 && (await selChips()) === '' && diceT === 'Random example (seed 43, monoid)', first + ' · ' + diceT + ' → ' + await p.eval(`document.getElementById('r-draw').title`));
    await runToEnd(60000);
    const v = await vchip();
    ok('random: the draw runs to a verdict, re-checked', (await state()) === 'done' && ['closed', 'trap', 'leak'].includes(v.v) && /re-check ✓/.test(v.title), v.text + ' · ' + v.title.replace(/\n/g, ' | '));
    const halted = await naiveHalt();
    if (halted) console.log('     (random: the naive worker was still computing; ■ → ' + halted + ')');
    const { n, bad } = await checkAllSteps('random 43');
    ok('random seed 43: every step\'s detail renders (' + n + ' steps)', !bad.length, bad.slice(0, 5));
    await p.eval(`document.getElementById('opts').open = false; 1`);
  }
  if (ONLY.includes('kinds')) {
    const titles = { input: 'Input', measure: 'The Morley\'s of', base: 'Base case', split: 'Top and low', inclusion: 'of ⟨Σtop⟩', gamma: 'Γ = Σlow', 'gamma-prime': 'Γ\': restrictions', claim25: 'Claim 25', claim26: 'Claim 26',
      assemble: 'Theorem 27: ⟨Σ⟩ assembled', nominalise: 'Σ~: nominalisation', lemma23b: 'Lemma 23(b)', forget: 'Lemma 23(c)', dagger: 'X† and f†', round: 'Lemma 21, round', reuse: 'Same input as an earlier round', cut: '⟨Σ⟩≤',
      'strong-closed': 'Theorem 22', subst: 'of ⟨ΔX†⟩', 'gc-input': 'Theorem 15\'s input', quotient: 'X/Z and Δ\'', claim11: 'Claim 11', claim12: 'Claim 12: the bound N', saturate: '⟨Δ⟩ within N', lemma14: 'Lemma 14', verdict: 'Verdict', verify: 'Checks', error: 'Internal check' };
    const seen = ALL_KINDS.filter(k => [...kindsSeen.keys()].some(h => h.includes(titles[k]) && (k !== 'lemma23b' || h === 'Lemma 23(b)')));
    const missing = ALL_KINDS.filter(k => !seen.includes(k));
    ok('kinds: every step kind of §4.3 seen and rendered, except error (an internal check never fails)', missing.length === 1 && missing[0] === 'error', { seen: seen.length, missing, titles: [...kindsSeen.keys()] });
  }

  // ------------------------------------------------------------------ copy
  if (ONLY.includes('copy')) {
    await chip('tab');
    await runToEnd();
    const lp = await p.eval(`[...document.querySelectorAll('#tree .sp[data-p]')].find(s => / L14,/.test(s.getAttribute('aria-label'))).dataset.p`);
    await selectPos(lp); await sleep(100);
    const loaded = await p.eval(OPEN_ALL);
    const nCopy = await p.eval(`document.querySelectorAll('#detail button.copy').length`);
    const errs0 = p.errors.length;
    for (let i = 0; i < nCopy; i++) {
      await p.eval(`(() => { const b = [...document.querySelectorAll('#detail button.copy')][${i}]; b.scrollIntoView({ block: 'center' }); return 1; })()`);
      await p.eval(`[...document.querySelectorAll('#detail button.copy')][${i}].click(); 1`);
      await sleep(60);
    }
    await sleep(300);
    const after = await p.eval(`[...document.querySelectorAll('#detail button.copy')].map(b => b.textContent)`);
    ok('copy: ' + nCopy + ' Copy buttons on Lemma 14, none throws', loaded && nCopy >= 3 && p.errors.length === errs0 && after.every(t => /Copy|Copied|select and copy/.test(t)), after.join(','));
    await p.screenshot(join(OUT, 'tab-lemma14.png'), { full: true });
  }

  // ------------------------------------------------------------------ dice (a failed draw)
  if (ONLY.includes('dice')) {
    await chip('se');
    await p.viewport(400, 700);
    const keep = await p.eval(`(() => { const o = {}; for (const id of ['r-orbits', 'r-dim', 'r-gens', 'r-supp']) o[id] = document.getElementById(id).value; document.getElementById('opts').open = true;
      for (const id of ['r-orbits', 'r-dim', 'r-gens', 'r-supp']) document.getElementById(id).value = 0; scrollTo(0, 0); return o; })()`);
    await sleep(300);
    await p.eval(`document.getElementById('r-draw').click(); 1`);
    await sleep(500);
    const df = await p.eval(`({ prog: document.getElementById('progress').textContent, dock: !document.getElementById('dock').hidden, dockText: document.getElementById('dock-text').textContent, stop: !document.getElementById('dock-stop').hidden, n: document.getElementById('where').dataset.n })`);
    ok('dice: a failed draw says so in the run bar, and in the dock when the run bar is out of view (400 px)', /no usable draw/.test(df.prog) && df.dock && /no usable draw/.test(df.dockText) && !df.stop && df.n === '1', df);
    await p.screenshot(join(OUT, 'dice-fail-400.png'));
    await p.eval(`(() => { const o = ${JSON.stringify(keep)}; for (const k in o) document.getElementById(k).value = o[k]; document.getElementById('opts').open = false; scrollTo(0, 0); return 1; })()`);
    await p.viewport(1280, 900);
    await p.click('#b-next');
    await p.waitFor(`document.getElementById('runPanel').dataset.state === 'idle' && document.getElementById('where').dataset.n === '2'`, 20000);
    ok('dice: the message goes at the next action (Next)', !/no usable draw/.test(await prog()) && /^step 2 · /.test(await prog()), await prog());
  }

  // ------------------------------------------------------------------ open (a limit): "not finished" once, numbers grouped
  if (ONLY.includes('open')) {
    await loadDsl(readFileSync(join(CALC, 'test', 'inputs', 'minus8.dsl'), 'utf8'));
    await runToEnd(60000);
    const v = await vchip();
    await p.click('#verdict'); await sleep(100);
    const o = await p.eval(`({ out: document.querySelector('#detail .out').textContent, meta: (document.querySelector('#detail .dh .meta') || {}).textContent || '' })`);
    const times = t => (t.match(/not finished/gi) || []).length;
    ok('open: "not finished" once in the chip title and once in the verdict step, the numbers grouped', v.v === 'open' && times(v.title) === 1 && times(o.out + ' ' + o.meta) === 1 && /1,625,702,400/.test(v.title) && /100,000/.test(o.out), { title: v.title, out: o.out, meta: o.meta });
    await p.screenshot(join(OUT, 'open-verdict.png'));
    // the proof ends in milliseconds here; the naive worker needs about 0.5 s to read the definition
    await p.waitFor(`document.getElementById('satPanel').dataset.state !== 'start'`, 10000).catch(() => {});
    const nb = await nv();
    const halted = await naiveHalt();
    const na = await nv();
    ok('open: the naive worker started with it is still computing; ■ stops only it (stopped at level 1)', nb.satState === 'run' && halted === 'stopped' && /^stopped at level 1 · /.test(na.satStat) && (await state()) === 'done', { before: nb.satStat, after: na.satStat, halted });
  }

  // ------------------------------------------------------------------ maxtime: a definition's max-time is its own
  if (ONLY.includes('maxtime')) {
    await chip('se');
    const before = await p.eval(`document.getElementById('o-time').value`);
    await loadDsl(Examples.find(e => e.id === 'se').dsl + 'max-time 3\n');
    const during = await p.eval(`document.getElementById('o-time').value`);
    await chip('del');
    const after = await p.eval(`document.getElementById('o-time').value`);
    ok('maxtime: max-time 3 sets the field while its definition is loaded; the next example puts the user\'s value back', during === '3' && after === before, { before, during, after });
  }

  // ------------------------------------------------------------------ batch
  if (ONLY.includes('batch')) {
    await p.eval(`document.getElementById('opts').open = true; document.getElementById('r-seed').value = 1; document.getElementById('b-count').value = 10; document.getElementById('b-time').value = 8; 1`);
    const t0 = Date.now();
    await p.click('#b-run');
    await p.waitFor(`/ · (done|stopped)$/.test(document.getElementById('b-msg').textContent) || /^error/.test(document.getElementById('b-msg').textContent)`, 300000);
    const bm = await p.eval(`document.getElementById('b-msg').textContent`);
    const rows = await p.eval(`document.querySelectorAll('#b-table tr.pick').length`);
    ok('batch: 10 draws, 10 rows, no check failure', rows === 10 && /^10 of 10/.test(bm) && /check failures: 0 · done$/.test(bm), bm + ' · ' + Math.round((Date.now() - t0) / 1000) + ' s');
    await p.eval(`document.getElementById('opts').scrollIntoView(); 1`);
    await p.screenshot(join(OUT, 'batch.png'));
    await p.eval(`document.querySelector('#b-table tr.pick').click(); 1`);
    await p.waitFor(IDLE1, 20000);
    ok('batch: a row click loads the draw (first step only)', /^# random (monoid|category), seed \d+/.test(await p.eval(`document.getElementById('dsl').value.split('\\n')[0]`)) && (await nSteps()) === 1);
    await p.eval(`document.getElementById('opts').open = false; 1`);
  }

  // ------------------------------------------------------------------ shifter: the naive searches alone, to 551
  if (ONLY.includes('shifter')) {
    await p.viewport(1280, 900); await p.eval(`scrollTo(0, 0); 1`);
    await chip('shifter');
    await sleep(500);
    const n1 = await nv();
    ok('shifter: the chip loads step 1 only, the naive panels idle', (await nSteps()) === 1 && (await state()) === 'idle' && (await h3()) === 'Input' && NV_IDLE(n1) && !n1.sat.dis, { n: await nSteps(), nv: n1 });
    await p.click('#satChip');
    const t0 = Date.now(), smp = [];
    while (Date.now() - t0 < 60000) {
      const s = await p.eval(`({ stat: document.getElementById('satStat').textContent, tlStat: document.getElementById('tlStat').textContent, live: document.getElementById('nvLive').textContent, v: document.getElementById('satChip').dataset.v, st: document.getElementById('runPanel').dataset.state, n: document.getElementById('where').dataset.n, halt: !document.getElementById('b-halt').hidden, haltT: document.getElementById('b-halt').title })`);
      s.t = Date.now() - t0; smp.push(s);
      if (s.v !== 'run') break;
      await sleep(100);
    }
    writeFileSync(join(OUT, 'shifter-samples.json'), JSON.stringify(smp, null, 1));
    const live = smp.filter(s => s.v === 'run');
    let gap = 0, last = live[0];
    for (const s of live) if (s.stat !== last.stat) { gap = Math.max(gap, s.t - last.t); last = s; }
    if (live.length) gap = Math.max(gap, smp[smp.length - 1].t - last.t);
    ok('shifter: Saturation\'s » runs the naive searches; its line changes at least every 500 ms', live.length > 10 && gap <= 500 && live.some(s => /^level \d+ · [\d,]+ orbits? · \d+\.\d s/.test(s.stat)) && live.some(s => /endomorphisms? tested/.test(s.tlStat)), gap + ' ms over ' + live.length + ' samples (' + Math.round(smp[smp.length - 1].t / 100) / 10 + ' s); ' + (live[Math.floor(live.length / 2)] || {}).stat);
    ok('shifter: ■ shows while the naive worker runs, titled for the levels', live.filter(s => s.t > 500).every(s => s.halt && s.haltT === 'Stop: the steps and levels so far stay'), live.find(s => s.t > 500 && !s.halt));
    ok('shifter: the proof stays at step 1 while the naive searches run', smp.every(s => s.n === '1' && s.st === 'idle'), smp.filter(s => s.n !== '1' || s.st !== 'idle').slice(0, 2));
    const n2 = await nv();
    const rows = await p.eval(`document.querySelectorAll('#satMore tr').length - 1`);
    ok('shifter: Saturation reads 551 orbits and Traps and leaks none (the count confirmed by brute force)', n2.sat.text === '551 orbits' && n2.tl.text === 'none' && n2.satState === 'closed' && n2.tlState === 'none' && rows === 9 && /none of the 550 endomorphism orbits/.test(n2.tl.title) && /by words of up to 7 letters \(level 8 adds nothing\)/.test(n2.sat.title), { sat: n2.sat.text, tl: n2.tl.text, satStat: n2.satStat, tlStat: n2.tlStat, rows, title: n2.sat.title });
    ok('shifter: no comparison line while the proof has no verdict', !/proof's run/.test(n2.sat.title + n2.tl.title), n2.sat.title);
    // fixer round 2 (F6): the ticking status lines are not live regions; one hidden live region says the changes of state only
    const liveVals = [...new Set(live.map(s => s.live))], liveEnd = await p.eval(`document.getElementById('nvLive').textContent`);
    const ariaStat = await p.eval(`['satStat', 'tlStat'].map(id => document.getElementById(id).getAttribute('aria-live'))`);
    ok('shifter: the status lines are not live; #nvLive says "running" while the lines tick, then the verdicts', ariaStat.every(a => a === null) && liveVals.length === 1 && liveVals[0] === 'Running the naive searches' && liveEnd === 'Saturation: 551 orbits. Traps and leaks: none.', { ariaStat, liveVals, liveEnd });
    await p.eval(`document.getElementById('satMore').open = true; 1`);
    await p.screenshot(join(OUT, 'shifter-naive.png'));
    await chip('se');
    const n3 = await nv();
    ok('shifter: a new definition resets the panels (idle, lines empty, details hidden)', NV_IDLE(n3) && !n3.sat.dis, n3);
  }

  // ------------------------------------------------------------------ stop: ■ on the naive worker, then on everything
  if (ONLY.includes('stop')) {
    await p.viewport(1280, 900); await p.eval(`scrollTo(0, 0); 1`);
    await chip('shifter');
    await p.click('#satChip');
    await sleep(2000);
    // the dock: only the naive worker computes; at 400 × 500 px, scrolled to the top, the run bar is out of view
    await p.viewport(400, 500); await p.eval(`scrollTo(0, 0); 1`); await sleep(500);
    const dk = await p.eval(`({ shown: !document.getElementById('dock').hidden, text: document.getElementById('dock-text').textContent, stop: !document.getElementById('dock-stop').hidden, next: !document.getElementById('dock-next').hidden })`);
    ok('stop: while only the naive worker computes, the dock (400 px) shows the saturation line and ■', dk.shown && /^saturation · level \d+ · /.test(dk.text) && dk.stop && !dk.next, dk);
    await p.screenshot(join(OUT, 'naive-dock-400.png'));
    await p.viewport(1280, 900); await p.eval(`scrollTo(0, 0); 1`);
    const tS = Date.now();
    await p.click('#b-halt');
    let stopped = true; await p.waitFor(NV_STATE('stopped'), 1500).catch(() => { stopped = false; });
    const ms = Date.now() - tS;
    const s1 = await nv();
    ok('stop: ■ stops the naive worker within 1.5 s; its lines say where', stopped && /^stopped at level \d+ · [\d,]+ orbits? · \d+\.\d s$/.test(s1.satStat) && /^stopped at level \d+ · [\d,]+ endomorphisms? tested$/.test(s1.tlStat) && s1.sat.v === 'idle' && /^Go on from level \d+$/.test(s1.sat.title), ms + ' ms · ' + s1.satStat + ' · ' + s1.tlStat);
    await sleep(1000);
    const s2 = await nv();
    ok('stop: nothing changes in the second after (no level, no report); ■ hidden', s2.satStat === s1.satStat && s2.tlStat === s1.tlStat && s2.satState === 'stopped' && await p.eval(`document.getElementById('b-halt').hidden`), s2.satStat);
    ok('stop: the proof untouched (step 1)', (await nSteps()) === 1 && (await state()) === 'idle');
    await p.click('#satChip');
    let fin = true; await p.waitFor(`document.getElementById('satChip').dataset.v === 'closed'`, 60000).catch(() => { fin = false; });
    const s3 = await nv();
    ok('stop: » goes on from there and ends at 551 orbits, none', fin && s3.sat.text === '551 orbits' && s3.tl.text === 'none', s3.satStat + ' · ' + s3.tlStat);
    // ■ stops everything: the run bar's » starts the proof and both panels
    await chip('shifter');
    await p.click('#verdict');
    await sleep(2000);
    const r0 = { st: await state(), nv: (await nv()).satState, v: (await vchip()).v };
    await p.screenshot(join(OUT, 'midrun-both.png'));
    await p.click('#b-halt');
    let both = true; await p.waitFor(`document.getElementById('runPanel').dataset.state === 'stopped' && ${NV_STATE('stopped')}`, 1500).catch(() => { both = false; });
    const nA = await nSteps(), pA = await prog(), sA = await nv();
    await sleep(1000);
    const sB = await nv();
    ok('stop: the run bar\'s » starts the proof and both panels; ■ stops everything within 1.5 s', r0.st === 'run' && r0.nv === 'run' && r0.v === 'run' && both && /^stopped in step \d+/.test(pA), { r0, pA, sat: sA.satStat });
    ok('stop: after ■ nothing moves (steps, progress line, the panels\' lines) for 1 s', (await nSteps()) === nA && (await prog()) === pA && sB.satStat === sA.satStat && sB.tlStat === sA.tlStat && await p.eval(`document.getElementById('b-halt').hidden`), { n: nA, pA, sat: sB.satStat });
    await chip('se');
    ok('stop: a new definition resets the panels', NV_IDLE(await nv()));
  }

  // ------------------------------------------------------------------ stale: the naive panels follow the proof's rule
  if (ONLY.includes('stale')) {
    await p.viewport(1280, 900); await p.eval(`scrollTo(0, 0); 1`);
    await chip('del');
    const edit = () => p.eval(`(() => { const t = document.getElementById('dsl'); t.__v0 = t.value; t.value = t.value + 'orbit q 1\\n'; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
    const undo = () => p.eval(`(() => { const t = document.getElementById('dsl'); t.value = t.__v0; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
    await edit(); const a = await nv(); await undo(); const b = await nv();
    ok('stale: an edit dims both panels and disables the idle naive chips; the undo restores', a.stale && a.sat.dis && a.tl.dis && a.sat.title === 'Load the definition first (▸)' && !b.stale && !b.sat.dis && !b.tl.dis, { a: { stale: a.stale, dis: a.sat.dis, title: a.sat.title }, b: { stale: b.stale, dis: b.sat.dis } });
    await runToEnd(); await p.waitFor(NV_ANSWERED, 5000);
    const opac = () => p.eval(`['satStat', 'satChip', 'tlChip'].map(id => +getComputedStyle(document.getElementById(id)).opacity)`);
    await edit(); const c = await nv();
    const op = await opac();
    await undo(); const d = await nv(); const op2 = await opac();
    // fixer round 2 (F1): the verdict chips dim with their panels, as the status lines do
    ok('stale: verdicts stay through an edit, dimmed (status line and both chips); the undo clears the mark', c.stale && c.sat.text === '∞' && ['trap', 'leak'].includes(c.tl.text) && op.every(x => x < 0.5) && !d.stale && d.sat.text === '∞' && op2.every(x => x === 1), { c: [c.stale, c.sat.text, c.tl.text], op, d: [d.stale, d.sat.text], op2 });
    // the idle » is not dimmed further while stale (it has its own disabled look)
    await chip('del'); await edit();
    const idleOp = await p.eval(`+getComputedStyle(document.getElementById('satChip')).opacity`);
    await undo();
    ok('stale: an idle naive chip keeps its own disabled look (not dimmed)', idleOp === 1, idleOp);
    // fixer round 2 (F4): after a definition error the idle chips say to fix it, not to load it; an edit then asks for a load
    await p.eval(`(() => { const t = document.getElementById('dsl'); t.value = 'orbit D 2\\ngen [a b] g\\n  D(x, y) -> D(y, x) | x = a | x = b\\n'; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
    await p.click('#b-next');
    await p.waitFor(`document.getElementById('runPanel').dataset.state === 'error'`, 10000).catch(() => {});
    const e1 = await nv(), e1st = await state();
    await p.eval(`(() => { const t = document.getElementById('dsl'); t.value += '# edited\\n'; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
    const e2 = await nv();
    ok('error: after a definition error both idle chips read "Fix the definition first" (disabled); after an edit, "Load the definition first (▸)"', e1st === 'error' && NV_IDLE(e1) && e1.sat.dis && e1.tl.dis && e1.sat.title === 'Fix the definition first' && e1.tl.title === 'Fix the definition first' && e2.sat.title === 'Load the definition first (▸)' && e2.sat.dis, { st: e1st, t1: e1.sat.title, t2: e2.sat.title });
    await chip('se');
  }

  // ------------------------------------------------------------------ sec4
  if (ONLY.includes('sec4')) {
    await p.viewport(1280, 900);
    await p.eval(`scrollTo(0, 0); 1`);
    await chip('sec4');
    const vt = await vchip();
    ok('sec4: » offers the run, with the proof\'s time', vt.v === '?' && !vt.dis && /^Run to the end, with the naive saturation and trap search: until the verdicts, or Stop \(the proof: .+\)$/.test(vt.title), vt.title);
    await p.click('#verdict');
    const t0 = Date.now(), samples = [];
    let nv34 = null;
    let shot = false, narrow = false;
    while (Date.now() - t0 < SEC4_S * 1000) {
      if (!narrow && Date.now() - t0 > SEC4_S * 1000 * 2 / 3) { await p.viewport(400, 900); await p.eval(`scrollTo(0, 0); 1`); narrow = true; await sleep(50); }
      const s = await p.eval(`(() => { const dock = !document.getElementById('dock').hidden; const vis = e => { const r = e.getBoundingClientRect(); return !e.hidden && r.height > 0 && r.top >= -1 && r.bottom <= innerHeight + 1; };
        const pr = document.getElementById('progress');
        const shown = el => { const box = el.getBoundingClientRect(); let t = ''; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
          for (let n = w.nextNode(); n; n = w.nextNode()) for (let i = 0; i < n.length; i++) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); const q = r.getBoundingClientRect(); if ((q.width || q.height) && q.bottom <= box.bottom + 1 && q.right <= box.right + 1) t += n.data[i]; }
          return t; };
        return { st: document.getElementById('runPanel').dataset.state, text: dock ? shown(document.getElementById('dock-text')) : pr.textContent, prog: pr.textContent, title: pr.title, dock, bar: vis(document.getElementById('runbar')), dockIn: dock && vis(document.getElementById('dock')),
          rows: document.querySelectorAll('#tree .trow[data-node]').length, halt: !document.getElementById('b-halt').hidden, n: +document.getElementById('where').dataset.n, w: innerWidth }; })()`);
      s.t = Date.now() - t0;
      if (nv34 === null && (await p.eval(`document.getElementById('satChip').textContent === '34 orbits' && document.getElementById('tlChip').textContent === 'none'`))) nv34 = s.t;
      const m = s.prog.match(/([\d,]+) compositions?/); s.comp = m ? +m[1].replace(/,/g, '') : null;
      const nm = s.title.match(/(\d+) nodes?/); s.nodes = nm ? +nm[1] : null;
      samples.push(s);
      if (!shot && s.t > 20000) { await p.screenshot(join(OUT, 'sec4-running.png')); shot = true; }
      if (s.st === 'done') break;
      await sleep(100);
    }
    await p.screenshot(join(OUT, 'sec4-running-400.png'));
    writeFileSync(join(OUT, 'sec4-samples.json'), JSON.stringify(samples, null, 1));
    const live = samples.filter(s => s.t >= 300);
    let maxGap = 0, last = live[0];
    for (const s of live) if (s.text !== last.text) { maxGap = Math.max(maxGap, s.t - last.t); last = s; }
    maxGap = Math.max(maxGap, samples[samples.length - 1].t - last.t);
    const comps = samples.map(s => s.comp).filter(x => x !== null);
    const nodes = samples.map(s => s.nodes).filter(x => x !== null);
    ok('sec4: » also starts the naive panels: 34 orbits and none within 2 s', nv34 !== null && nv34 <= 2000, nv34 + ' ms');
    ok('sec4: running for ' + SEC4_S + ' s, the line on screen (in the dock: its visible part) changes at least every 500 ms', maxGap <= 500, maxGap + ' ms over ' + samples.length + ' samples; docked ' + samples.filter(s => s.dock).length);
    ok('sec4: the run bar or the dock on screen at every sample (the last third at 400 px, scrolled to the top)', samples.every(s => s.bar || s.dockIn) && samples.some(s => s.w === 400), samples.filter(s => !(s.bar || s.dockIn)).slice(0, 3));
    ok('sec4: the compositions grow', comps.length > 10 && comps[comps.length - 1] > comps[0] && new Set(comps).size > 20, comps[0] + ' → ' + comps[comps.length - 1]);
    ok('sec4: new nodes appear in the tree while it runs', nodes.length && nodes[nodes.length - 1] > nodes[0] && new Set(samples.map(s => s.rows)).size >= 3, 'nodes ' + nodes[0] + ' → ' + nodes[nodes.length - 1] + '; rows ' + [...new Set(samples.map(s => s.rows))].join(','));
    ok('sec4: Stop visible throughout (after the first 300 ms)', samples.every(s => s.halt || s.st === 'done' || s.t < 400), samples.filter(s => !s.halt && s.st !== 'done').map(s => s.t).slice(0, 8));
    ok('sec4: the progress line\'s title names the node path and procedure', samples.some(s => /Σ › Σ_?top › Σ~/.test(s.title) && /§4, Theorem 15|§5, Lemma 21|§3 base case/.test(s.title)), (samples.find(s => /Σ › /.test(s.title)) || {}).title);
    // Stop
    const tS = Date.now();
    await p.click('#b-halt');
    await p.waitFor(`document.getElementById('runPanel').dataset.state === 'stopped'`, 3000).catch(() => {});
    const stopMs = Date.now() - tS;
    const st1 = await prog(), n1 = await nSteps();
    ok('sec4: Stop answers', (await state()) === 'stopped' && /^stopped in step \d+/.test(st1) && stopMs < 1500 && !/worker ended/.test(st1), stopMs + ' ms · ' + st1);
    await sleep(2500);
    ok('sec4: no step after Stop', (await nSteps()) === n1 && (await prog()) === st1, (await nSteps()) + ' steps');
    await p.screenshot(join(OUT, 'sec4-stopped-400.png'));
    await p.viewport(1280, 900); await p.eval(`scrollTo(0, 0); 1`);
    // the verdict chip resumes
    const v1 = await vchip();
    await p.click('#verdict');
    const t1 = Date.now(); const s2 = [];
    while (Date.now() - t1 < (SEC4_FULL ? 1200000 : 25000)) {
      const s = { t: Date.now() - t1, st: await state(), pr: await prog(), n: await nSteps() };
      s2.push(s);
      if (s.st === 'done' || s.st === 'error') break;
      await sleep(500);
    }
    const comp2 = s2.map(s => (s.pr.match(/([\d,]+) compositions?/) || [])[1]).filter(Boolean);
    const endS = s2[s2.length - 1];
    ok('sec4: the verdict chip resumes after Stop', v1.v === '?' && !v1.dis && s2[0].st === 'run' && (comp2.length > 3 || endS.st === 'done') && (endS.n > n1 || endS.st === 'done'), s2[0].pr.slice(0, 120) + ' … ' + endS.pr.slice(0, 120));
    if (SEC4_FULL) {
      const v = await vchip();
      ok('sec4: closed, 34 orbits, re-checked', v.v === 'closed' && v.text === '34 orbits' && /re-check ✓/.test(v.title), v.text + ' · ' + v.title.replace(/\n/g, ' | '));
      const tm = await p.eval(`document.getElementById('progress').title`);
      results.push({ name: 'sec4 browser time', ok: true, detail: (await prog()) + ' (' + tm + '); ' + Math.round((Date.now() - t0) / 1000) + ' s wall from the first run' });
      console.log('sec4 in the browser: ' + (await prog()) + ' · ' + tm);
      await p.screenshot(join(OUT, 'sec4-end.png'));
    } else {
      await p.click('#b-halt');
      await p.waitFor(`document.getElementById('runPanel').dataset.state === 'stopped'`, 3000).catch(() => {});
    }
  }

  // ------------------------------------------------------------------ hot
  if (ONLY.includes('hot')) {
    await p.viewport(1280, 900);
    await chip('se');
    await p.click('#b-next'); await p.waitFor(`document.getElementById('where').dataset.n === '2' && document.getElementById('runPanel').dataset.state === 'idle'`, 20000);
    await p.click('#b-next'); await p.waitFor(`document.getElementById('where').dataset.n === '3' && document.getElementById('runPanel').dataset.state === 'idle'`, 20000);
    await p.eval(`document.getElementById('r-seed').value = 9; document.getElementById('o-time').value = 31; 1`);
    await p.key('ArrowLeft');
    const snap = await p.eval('window.__snap()');
    const q = await b.newPage();
    await q.viewport(1280, 900);
    await q.init(hotStub(JSON.parse(JSON.stringify(snap))));
    await q.goto(URL_);
    await q.waitFor(`document.getElementById('where').dataset.n === '3' && document.getElementById('runPanel').dataset.state === 'idle'`, 30000);
    await sleep(2000);
    const back = await q.eval(`({ dsl: document.getElementById('dsl').value, seed: document.getElementById('r-seed').value, otime: document.getElementById('o-time').value, sel: document.getElementById('where').dataset.sel, n: document.getElementById('where').dataset.n, where: document.getElementById('where').textContent, st: document.getElementById('runPanel').dataset.state, prog: document.getElementById('progress').textContent, chips: [...document.querySelectorAll('#examples .chip.sel')].map(c => c.dataset.id).join() })`);
    ok('hot: a snapshot at step 3 of se comes back at step 3 (DSL, fields, chip, selection)', back.dsl === snap.dsl && back.seed === '9' && back.otime === '31' && back.sel === '2' && back.n === '3' && back.where === '2 / 3' && back.chips === 'se', back);
    ok('hot: nothing more runs after the restore', back.st === 'idle' && /^step 3 · /.test(back.prog), back.prog);
    const nh = await nv(q);
    ok('hot: the naive panels are idle after the restore', NV_IDLE(nh), nh);
    ok('hot: no console errors on the restored page', q.errors.length === 0, q.errors);
    await q.close();
    // a finished run
    await chip('del');
    await runToEnd();
    const snap2 = await p.eval('window.__snap()');
    const q2 = await b.newPage();
    await q2.viewport(1280, 900);
    await q2.init(hotStub(JSON.parse(JSON.stringify(snap2))));
    await q2.goto(URL_);
    await q2.waitFor(`document.getElementById('runPanel').dataset.state === 'done'`, 30000);
    const back2 = await q2.eval(`({ sel: document.getElementById('where').dataset.sel, n: document.getElementById('where').dataset.n, v: document.getElementById('verdict').dataset.v, title: document.getElementById('verdict').title })`);
    ok('hot: a finished del comes back finished, with its verdict and checks', back2.sel === String(snap2.sel + 1) && back2.n === String(snap2.n) && back2.v === 'leak' && /concrete check ✓/.test(back2.title), back2);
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
