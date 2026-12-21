// ui-engine.mjs — the engine build (dist/step-by-step.html) in headless Chrome: the page of round3.md (the naive
// saturation only; design-minimal.md §11 for the rest).
//   node test/ui-engine.mjs [--build FILE] [--out DIR] [--only a,b,…]
// Parts (all by default; --only picks some): boot, chips, light, shifter, stop, keys, aids, stale, error, expect, dice, open, hot.
//   boot    opening the page: the head order; the step UI is gone; the default example (se) in the box, its chip
//           selected; nothing runs (2 s later: no worker made, the panel idle, its » enabled, its line empty); the
//           title and heading "How many orbits?"; the panel's title says what it does; no details in the panel but
//           the calculator's (hidden); no
//           notes on the page (word counts)
//   chips   the 15 chips (only the shifter dashed); each fills the box, is the only selected chip and leaves the
//           panel idle (no worker); after the long sec4 the box starts at the top and shrinks; an edit unselects
//           the chip and marks the panel stale, the undo restores both
//   light   » on every example but the shifter: the count of examples.js in the chip ("N orbits", "1 orbit"), or
//           "∞ orbits" where it records a trap or leak (the chip's title says which: the search tests for a trap
//           first); "As expected for this example" in its title, no " !"; the levels table shown without a click
//           (levels 0 … L); closed: the first title line; traps and leaks: both checks ✓, the certificate under the
//           levels with its f rows, its check line and Copy (no exception); #nvLive says the chip's aria-label, e.g.
//           "Naive saturation: ∞ orbits (trap)"; a click on the answer runs nothing; a second leak witness ("Also a
//           leak …") right after the checks line; the chips of se, nonstrong, tab and del read 4 orbits, 1 orbit,
//           ∞ orbits, ∞ orbits
//           the calculator (round 4) after every answer: the list of the orbits (found), one record each; on se,
//           e s e = s e_{c,b} (orbit #4 of 4, level 2) with its rows, and a record's rows on demand
//   shifter its » runs the naive saturation: the line (level · orbits · tested · time) changes at least every
//           500 ms, ■ shows, the levels table fills in while it runs; 551 orbits, 550 tested, as expected; the status
//           line is not live, #nvLive says "running" then the label; another chip during a run resets the panel
//   stop    ■ after 2 s: stopped within 1.5 s, the line frozen for 1 s, ■ hidden; » goes on to 551
//   keys    Ctrl+Enter in the box runs (del: a leak); on an empty box nothing runs, the chip disabled
//   aids    (round 4) real key events: the pairs _{} and (), -> and !=, stepping over and Backspace, Tab, LaTeX, Undo;
//           = and Enter; the orbits on an indented line; Ctrl/Cmd+/; the rest of a word Tab completes in gray; a line's warning or error shown at once on hover
//   stale   an edit dims the answer (status line, chip, levels) and the chip's click runs the edited text; the undo
//           restores; an idle » keeps its look and stays enabled
//   error   a definition error: "!", a red status line, no "bug" line; an internal error (a stub worker): the bug line
//   expect  a wrong count or verdict in examples.js gives " !" and a title that says what was expected
//   dice    a draw (seed 43) fills the box and runs nothing; a failed draw says so in the status line until the next
//           action
//   open    test/inputs/minus8.dsl: still in level 1 after the definition is read; ■ stops it there
//   hot     reload with a window.claude.hot stub: the text, its chip and the fields come back and nothing runs (also
//           after an answer); an edited box comes back edited (the panel stale)
// Writes DIR/report.json (default test/out/ui-engine) and a few screenshots. Exit 1 on any failure.
import { launch, hotStub, serve } from './cdp.mjs';
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

// visible text blocks of more than 14 words, outside closed details, the definition box, pre, tables, certificates
// and the Syntax help (the same check as ui-smoke.mjs)
const NOTES_CHECK = `(() => {
  const skip = 'textarea, pre, table, .cert, #syntax, script, style, svg';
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
  for (const [b, s] of texts) { n++; const k = words(s); if (k > 14) bad.push(k + ' words: ' + s.replace(/\\s+/g, ' ').trim().slice(0, 120)); }
  return { blocks: n, bad };
})()`;
// the proof's run is not on the page (round3.md): none of its elements (the same check as ui-smoke.mjs)
const STEP_UI = `['runPanel', 'runbar', 'tree', 'detail', 'verdict', 'b-next', 'b-prev', 'b-halt', 'progress', 'where', 'ladder', 'dock', 'dock-next', 'dock-stop', 'o-time', 'b-run', 'b-stop', 'b-count', 'b-time', 'b-table', 'b-msg', 'tlPanel']
  .filter(id => document.getElementById(id)).concat([...document.querySelectorAll('.runbar, .tree, .sp, .detail, .dock, .progress')].map(e => '.' + e.className))`;

const CALC = dirname(dirname(fileURLToPath(import.meta.url)));
const args = process.argv.slice(2);
const opt = (f, d) => { const i = args.indexOf(f); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const BUILD = resolve(opt('--build', join(CALC, 'dist', 'step-by-step.html')));
const OUT = resolve(opt('--out', join(CALC, 'test', 'out', 'ui-engine')));
const ONLY = opt('--only', 'boot,chips,light,shifter,stop,keys,aids,stale,error,expect,dice,open,hot').split(',');
const Examples = createRequire(import.meta.url)(join(CALC, 'src', 'examples.js'));
mkdirSync(OUT, { recursive: true });
if (!existsSync(BUILD)) { console.error('no build at ' + BUILD); process.exit(2); }

const results = [];
const ok = (name, cond, detail) => { results.push({ name, ok: !!cond, detail }); console.log((cond ? 'ok   ' : 'FAIL ') + name + (detail !== undefined ? '  ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 400) : '')); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const timings = {};
// counts the workers the page makes (nothing may run on open)
const COUNT_WORKERS = `window.__workers = 0; { const W0 = window.Worker; window.Worker = class extends W0 { constructor(...a) { super(...a); window.__workers++; } }; }`;

const srv = await serve(dirname(BUILD));
const URL_ = srv.url + basename(BUILD);
const b = await launch({ dir: join(OUT, 'chrome') });
let p;
// the panel: its chip, state, status line, live region and the levels (shown, not collapsed: round 3b), then a
// certificate
const nv = (q = p) => q.eval(`(() => { const g = id => document.getElementById(id), c = g('satChip'), d = g('satMore');
  return { v: c.dataset.v, text: c.textContent, title: c.title, dis: c.disabled, act: c.dataset.act, svg: !!c.querySelector('svg'), aria: c.getAttribute('aria-label'), state: g('satPanel').dataset.state,
    stat: g('satStat').textContent, statCls: g('satStat').className, live: g('nvLive').textContent, stale: g('satPanel').classList.contains('stale'), more: !d.hidden, shown: !d.hidden && !!d.offsetParent && d.getBoundingClientRect().height > 0,
    details: g('satPanel').querySelectorAll('details:not(.rep):not(#calcList)').length, below: d.compareDocumentPosition(g('satStat')) === Node.DOCUMENT_POSITION_PRECEDING,
    rows: d.querySelectorAll('table.compact tr').length - 1, partial: (() => { const t = d.querySelectorAll('table.compact tr.partial'); return t.length === 1 && t[0] === d.querySelector('table.compact tr:last-child') ? t[0].title : (t.length ? 'misplaced' : ''); })(), cert: !!d.querySelector('.cert'), halt: !g('satStop').hidden, panels: document.querySelectorAll('.panel.naive').length }; })()`);
const NV_IDLE = n => n.panels === 1 && n.state === 'idle' && n.v === 'idle' && n.svg && !n.stat && !n.more && !n.live && !n.halt;
const NV_ANSWERED = `!['idle', 'run'].includes(document.getElementById('satChip').dataset.v)`;
const NV_STATE = st => `document.getElementById('satPanel').dataset.state === '${st}'`;
const selChips = () => p.eval(`[...document.querySelectorAll('#examples .chip.sel')].map(c => c.dataset.id).join()`);
async function chip(id) {
  await p.click(`#examples .chip[data-id="${id}"]`);
  await p.waitFor(`document.getElementById('dsl').value === Examples.find(e => e.id === ${JSON.stringify(id)}).dsl && ${NV_STATE('idle')}`, 10000);
}
const setBox = txt => p.eval(`(() => { const t = document.getElementById('dsl'); t.value = ${JSON.stringify(txt)}; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
const edit = () => p.eval(`(() => { const t = document.getElementById('dsl'); t.__v0 = t.value; t.value = t.value + '# edited\\n'; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
const undo = () => p.eval(`(() => { const t = document.getElementById('dsl'); t.value = t.__v0; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
const run = async (ms = 30000) => { await p.click('#satChip'); await p.waitFor(NV_ANSWERED, ms); };
const opac = () => p.eval(`['satStat', 'satChip', 'satMore'].map(id => +getComputedStyle(document.getElementById(id)).opacity)`);
const ctrlEnter = () => p.eval(`(() => { const t = document.getElementById('dsl'); t.focus(); t.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true })); return 1; })()`);
const plural = n => n + (n === 1 ? ' orbit' : ' orbits');
const chipTexts = {};

try {
  p = await b.newPage();
  await p.viewport(1280, 900);
  await p.init(hotStub({}) + COUNT_WORKERS);

  // ------------------------------------------------------------------ boot
  await p.goto(URL_);
  if (ONLY.includes('boot')) {
    ok('boot: <title> first in <head> ("How many orbits?"), then the claude:search meta; the heading says the same', await p.eval(`document.head.firstElementChild.tagName === 'TITLE' && document.title === 'How many orbits?' && document.head.firstElementChild.nextElementSibling.getAttribute('name') === 'claude:search' && document.getElementById('inTitle').textContent === 'How many orbits?'`));
    ok('boot: no details in the panel but the calculator\'s list of orbits, hidden (the levels are not collapsed)', await p.eval(`[...document.querySelectorAll('#satPanel details')].every(d => d.id === 'calcList') && document.getElementById('satMore').hidden && document.getElementById('satCalc').hidden`));
    const gone = await p.eval(STEP_UI);
    ok('boot: the proof\'s run is not on the page (no steps, run bar, verdict chip, progress line, dock, per-step pause or batch)', gone.length === 0, gone);
    ok('boot: the default example se in the box, its chip selected', await p.eval(`document.getElementById('dsl').value === Examples.find(e => e.id === 'se').dsl`) && (await selChips()) === 'se');
    await sleep(2000);
    const n0 = await nv();
    const w0 = await p.eval(`window.__workers`);
    ok('boot: nothing runs on open (2 s later: no worker made; the one panel idle, its » enabled, its line empty)', w0 === 0 && NV_IDLE(n0) && !n0.dis && n0.act === 'run' && n0.title === 'Run the naive saturation until a verdict, or ■ (Ctrl+Enter in the box)', { workers: w0, nv: n0 });
    const h2 = await p.eval(`document.getElementById('satTitle').title`);
    ok('boot: the panel\'s title says what it does (levels, Definition 5, Lemma 6), not the proof', /level by level/.test(h2) && /Definition 5/.test(h2) && /Lemma 6/.test(h2) && !/proof|step/i.test(h2), h2);
    const notes = await p.eval(NOTES_CHECK);
    ok('boot: no notes on the page (≤ 14 words a block)', notes.bad.length === 0 && notes.blocks > 10, notes.bad.length ? notes.bad : notes.blocks + ' blocks');
    await p.screenshot(join(OUT, 'boot-1280.png'));
  }

  // ------------------------------------------------------------------ chips
  if (ONLY.includes('chips')) {
    const chips = await p.eval(`[...document.querySelectorAll('#examples .chip')].map(c => ({ id: c.dataset.id, title: c.title, heavy: c.classList.contains('heavy') }))`);
    ok('15 chips with titles, only the shifter dashed', chips.length === 15 && chips.every(c => c.title.trim()) && chips.filter(c => c.heavy).map(c => c.id).join() === 'shifter', chips.filter(c => c.heavy).map(c => c.id).join());
    const bad = [];
    for (const ex of Examples) {
      await chip(ex.id);
      const n = await nv();
      if ((await selChips()) !== ex.id || !NV_IDLE(n)) bad.push(ex.id + ': ' + (await selChips()) + ' ' + n.state);
    }
    ok('each chip fills the box, is the only one selected and leaves the panel idle; no worker made', !bad.length && (await p.eval(`window.__workers`)) === 0, bad);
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
    await chip('lift2');
    await edit();
    const a = { sel: (await selChips()), nv: await nv() };
    await undo();
    const c = { sel: (await selChips()), nv: await nv() };
    ok('an edit unselects the chip and marks the panel stale; the undo restores both', a.sel === '' && a.nv.stale && c.sel === 'lift2' && !c.nv.stale, { a: [a.sel, a.nv.stale], c: [c.sel, c.nv.stale] });
  }

  // ------------------------------------------------------------------ light: every example but the shifter
  const alsoSeen = [];
  const calcBad = [];
  if (ONLY.includes('light')) for (const ex of Examples.filter(e => !e.naiveTime)) {
    await chip(ex.id);
    const t0 = Date.now();
    let answered = true; await run(30000).catch(() => { answered = false; });
    timings[ex.id] = Date.now() - t0;
    const nq = await nv();
    const lvM = (nq.stat.match(/^(?:closed|found) at level (\d+)/) || [])[1];
    chipTexts[ex.id] = nq.text;
    const certRows = await p.eval(`document.querySelectorAll('#satMore .cert .rules .row').length`);
    const certLine = await p.eval(`((document.querySelector('#satMore > p.small') || {}).textContent || '')`);
    const tl = nq.title.split('\n');
    // the levels show without a click, under the status line; no details
    let good = answered && !/ !$/.test(nq.text) && nq.live === nq.aria && /^Naive saturation: /.test(nq.aria) && nq.act === 'show' && !nq.halt && nq.shown && nq.below && nq.details === 0;
    if (ex.verdict === 'closed') {
      good = good && nq.text === plural(ex.count) && nq.aria === 'Naive saturation: ' + plural(ex.count) && nq.v === 'closed' && nq.state === 'closed' && nq.rows === +lvM + 1 && nq.partial === '' && !nq.cert && /^closed at level \d+ · [\d,]+ tested · /.test(nq.stat)
        && /^⟨Σ⟩ is orbit-finite: [\d,]+ orbits?, (by words of up to [\d,]+ letters?|by the identities alone) \(level \d+ adds nothing\)\.$/.test(tl[0])
        && tl[1] === 'As expected for this example: ' + plural(ex.count) + '.' && /, of which .* in Definition 5 tests\.$/.test(tl[2])
        && (ex.id !== 'nonstrong' || /^⟨Σ⟩ is orbit-finite: 1 orbit, by the identities alone \(level 1 adds nothing\)\.$/.test(tl[0]));
    } else {
      const iChk = tl.findIndex(l => /^re-check /.test(l)), iAlso = tl.findIndex(l => /^Also a leak /.test(l)), iExp = tl.findIndex(l => /^As expected for this example: orbit-infinite\.$/.test(l));
      if (iAlso >= 0) alsoSeen.push(ex.id);
      // the chip says ∞ orbits; trap or leak is in its title, the aria-label and the certificate
      const kind = (tl[0].match(/^⟨Σ⟩ is orbit-infinite \(Lemma 6\): a (trap|leak), f = /) || [])[1];
      const certLbl = await p.eval(`((document.querySelector('#satMore .cert .lbl') || {}).textContent || '')`);
      good = good && nq.text === '∞ orbits' && !!kind && nq.v === kind && nq.state === kind && nq.aria === 'Naive saturation: ∞ orbits (' + kind + ')' && certLbl === kind
        && tl[1] === 're-check ✓ · concrete check ✓' && iChk === 1 && (iAlso < 0 || iAlso === 2) && iExp === (iAlso < 0 ? 2 : 3) && /^Definition 5\. /.test(tl[iExp + 1])
        && nq.rows === +lvM + 1 && nq.partial === 'Level ' + lvM + ', not finished: the ' + kind + ' was found here.' && nq.cert && certRows > 0 && /^found at level \d+ · [\d,]+ orbits? · [\d,]+ tested · /.test(nq.stat)
        && /^level \d+ · re-check ✓ · concrete check ✓$/.test(certLine);
    }
    ok(ex.id + ': ' + (ex.verdict === 'closed' ? plural(ex.count) : '∞ orbits (examples.js: a ' + ex.verdict + '; the naive search may find a trap first)') + ', as examples.js says; the levels shown; checks ✓; no " !"', good, { ms: timings[ex.id], text: nq.text, aria: nq.aria, stat: nq.stat, rows: nq.rows, shown: nq.shown, below: nq.below, details: nq.details, cert: nq.cert, certRows, certLine, live: nq.live, title: nq.title.replace(/\n/g, ' | ').slice(0, 300) });
    // the calculator (round 4): after the answer, the list of the orbits (found); on se, a word and its record
    const sum = await p.waitFor(`!document.getElementById('satCalc').hidden && document.getElementById('calcSum').textContent`, 5000).catch(() => '');
    const nOrb = ex.verdict === 'closed' ? ex.count : +((nq.stat.match(/([\d,]+) orbits? ·/) || [])[1] || NaN);
    const items = await p.eval(`document.querySelectorAll('#calcBody details.rep').length`);
    if (sum !== 'the ' + plural(nOrb) + (ex.verdict === 'closed' ? '' : ' found') || items !== nOrb) calcBad.push({ id: ex.id, sum, items });
    if (ex.id === 'se') {
      await p.eval(`(() => { const t = document.getElementById('calcIn'); t.value = 'e s e'; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
      await p.waitFor(`document.getElementById('calcOut').textContent.length > 0`, 5000).catch(() => {});
      const out = await p.eval(`document.getElementById('calcOut').innerText`);
      ok('se: the calculator: e s e = s e_{c,b}, orbit #4 of 4, level 2, with its rows', /^e_\{b,c\} s e_\{b,c\} = s e_\{c,b\}\nQ → Q · supp \{b, c\} · orbit #4 of 4, level 2\n/.test(out) && /⊤\n↦ Pair\(c, b\)/.test(out), out);
      await p.eval(`(() => { const d = document.querySelector('#calcBody details[data-id="3"]'); d.open = true; return 1; })()`);
      const rws = await p.waitFor(`document.querySelectorAll('#calcBody details[data-id="3"] .rules .row').length`, 5000).catch(() => 0);
      ok('se: the list of orbits: a record opened shows its rows (on demand)', rws === 8, rws);
      await p.eval(`(() => { const t = document.getElementById('calcIn'); t.value = ''; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
    }
    if (ex.id === 'tab') {
      // Copy on the certificate: no exception
      const e0 = p.errors.length;
      const nCopy = await p.eval(`document.querySelectorAll('#satMore .cert button.copy').length`);
      await p.eval(`document.querySelectorAll('#satMore .cert button.copy').forEach(x => x.click()); 1`);
      await sleep(300);
      const after = await p.eval(`[...document.querySelectorAll('#satMore .cert button.copy')].map(x => x.textContent)`);
      ok('tab: Copy on the certificate, no exception', nCopy >= 1 && p.errors.length === e0 && after.every(t => /^(Copy|Copied|select and copy)$/.test(t)), after);
      const notes = await p.eval(NOTES_CHECK);
      ok('tab: no notes with the levels and the certificate shown (≤ 14 words a block)', notes.bad.length === 0, notes.bad);
      await p.screenshot(join(OUT, 'tab-verdict.png'));
    }
    // a click on the answer runs nothing (the levels stay as they are)
    const w0 = await p.eval(`window.__workers`);
    await p.click('#satChip'); await sleep(100);
    const o = await nv();
    if (ex.id === 'del' || ex.id === 'se') ok(ex.id + ': a click on the answer runs nothing; the levels stay shown', o.shown && o.rows === nq.rows && o.state === nq.state && o.text === nq.text && (await p.eval(`window.__workers`)) === w0, { shown: o.shown, state: o.state });
  }
  if (ONLY.includes('light')) {
    ok('light: a second leak witness ("Also a leak …") appears, right after the checks line', alsoSeen.length >= 3, alsoSeen.join());
    ok('light: after every answer the calculator lists the orbits (found), one record each', !calcBad.length, calcBad);
    ok('light: the chips read "∞ orbits" on tab and del, "4 orbits" on se and "1 orbit" on nonstrong', chipTexts.tab === '∞ orbits' && chipTexts.del === '∞ orbits' && chipTexts.se === '4 orbits' && chipTexts.nonstrong === '1 orbit', chipTexts);
  }

  // ------------------------------------------------------------------ shifter: to 551
  if (ONLY.includes('shifter')) {
    await p.viewport(1280, 900); await p.eval(`scrollTo(0, 0); 1`);
    await chip('shifter');
    const n1 = await nv();
    ok('shifter: the chip loads it, the panel idle, the » title gives the time', NV_IDLE(n1) && !n1.dis && n1.title === 'Run the naive saturation until a verdict, or ■ (Ctrl+Enter in the box); about 10 s', n1.title);
    await p.click('#satChip');
    const t0 = Date.now(), smp = [];
    while (Date.now() - t0 < 60000) {
      const s = await p.eval(`({ stat: document.getElementById('satStat').textContent, live: document.getElementById('nvLive').textContent, v: document.getElementById('satChip').dataset.v, halt: !document.getElementById('satStop').hidden, haltT: document.getElementById('satStop').title,
        rows: document.getElementById('satMore').hidden ? 0 : document.querySelectorAll('#satMore table.compact tr').length - 1 })`);
      s.t = Date.now() - t0; smp.push(s);
      if (s.v !== 'run') break;
      await sleep(100);
    }
    timings.shifter = Date.now() - t0;
    writeFileSync(join(OUT, 'shifter-samples.json'), JSON.stringify(smp, null, 1));
    const live = smp.filter(s => s.v === 'run');
    let gap = 0, last = live[0];
    for (const s of live) if (s.stat !== last.stat) { gap = Math.max(gap, s.t - last.t); last = s; }
    if (live.length) gap = Math.max(gap, smp[smp.length - 1].t - last.t);
    ok('shifter: » runs it; its line (level · orbits · tested · time) changes at least every 500 ms', live.length > 10 && gap <= 500 && live.some(s => /^level \d+ · [\d,]+ orbits? · [\d,]+ tested · \d+\.\d s/.test(s.stat)) && live.some(s => /· [1-9][\d,]* tested ·/.test(s.stat)), gap + ' ms over ' + live.length + ' samples (' + Math.round(smp[smp.length - 1].t / 100) / 10 + ' s); ' + (live[Math.floor(live.length / 2)] || {}).stat);
    ok('shifter: ■ shows while it runs, titled for the levels', live.filter(s => s.t > 500).every(s => s.halt && s.haltT === 'Stop: the levels so far stay'), live.find(s => s.t > 500 && !s.halt));
    // the levels table fills in while it runs (rebuilt on the 250 ms ticks), never shrinking
    const rowSeq = live.map(s => s.rows);
    ok('shifter: the levels table fills in while it runs (no click), row by row', rowSeq.some(n => n >= 3) && new Set(rowSeq.filter(n => n > 0)).size >= 3 && rowSeq.every((n, i) => !i || n >= rowSeq[i - 1]), [...new Set(rowSeq)].join(' → '));
    const n2 = await nv();
    ok('shifter: 551 orbits (the count confirmed by brute force), 550 endomorphisms tested, no trap or leak; as expected; the levels shown', n2.text === '551 orbits' && n2.shown && n2.v === 'closed' && n2.state === 'closed' && n2.rows === 9 && !n2.cert && /^closed at level 8 · 550 tested · /.test(n2.stat) && /by words of up to 7 letters \(level 8 adds nothing\)/.test(n2.title) && /\nAs expected for this example: 551 orbits\.\n/.test(n2.title) && !n2.halt, { text: n2.text, stat: n2.stat, rows: n2.rows, title: n2.title });
    const liveVals = [...new Set(live.map(s => s.live))], liveEnd = await p.eval(`document.getElementById('nvLive').textContent`);
    const ariaStat = await p.eval(`document.getElementById('satStat').getAttribute('aria-live')`);
    ok('shifter: the status line is not live; #nvLive says "running" while the line ticks, then the chip\'s label', ariaStat === null && liveVals.length === 1 && liveVals[0] === 'Running the naive saturation' && liveEnd === 'Naive saturation: 551 orbits' && liveEnd === n2.aria, { ariaStat, liveVals, liveEnd });
    await p.screenshot(join(OUT, 'shifter-naive.png'));
    await chip('se');
    ok('shifter: a new definition resets the panel (idle, line empty, levels hidden)', NV_IDLE(await nv()));
    // another chip during a run ends it
    await chip('shifter');
    await p.click('#satChip'); await sleep(1500);
    const r0 = (await nv()).state;
    await chip('del');
    await sleep(1000);
    const r1 = await nv();
    ok('shifter: another chip during a run resets the panel, and it stays idle', r0 === 'run' && NV_IDLE(r1), { r0, r1: r1.state, stat: r1.stat });
  }

  // ------------------------------------------------------------------ stop: ■, then » goes on
  if (ONLY.includes('stop')) {
    await p.viewport(1280, 900); await p.eval(`scrollTo(0, 0); 1`);
    await chip('shifter');
    await p.click('#satChip');
    await sleep(2000);
    const tS = Date.now();
    await p.click('#satStop');
    let stopped = true; await p.waitFor(NV_STATE('stopped'), 1500).catch(() => { stopped = false; });
    const ms = Date.now() - tS;
    const s1 = await nv();
    ok('stop: ■ stops it within 1.5 s; its line says where; #nvLive says stopped', stopped && /^stopped at level \d+ · [\d,]+ orbits? · [\d,]+ tested · \d+\.\d s$/.test(s1.stat) && s1.v === 'idle' && /^Go on from level \d+$/.test(s1.title) && s1.aria === 'Go on with the naive saturation' && s1.act === 'resume' && /^Naive saturation stopped at level \d+$/.test(s1.live), ms + ' ms · ' + s1.stat + ' · ' + s1.live);
    await p.screenshot(join(OUT, 'stopped.png'));
    await sleep(1000);
    const s2 = await nv();
    ok('stop: nothing changes in the second after (no level, no report); ■ hidden', s2.stat === s1.stat && s2.state === 'stopped' && !s2.halt, s2.stat);
    await p.click('#satChip');
    let fin = true; await p.waitFor(`document.getElementById('satChip').dataset.v === 'closed'`, 60000).catch(() => { fin = false; });
    const s3 = await nv();
    ok('stop: » goes on from there and ends at 551 orbits', fin && s3.text === '551 orbits' && /^closed at level 8 · 550 tested · /.test(s3.stat), s3.stat);
    await chip('se');
  }

  // ------------------------------------------------------------------ keys: Ctrl+Enter
  if (ONLY.includes('keys')) {
    await chip('del');
    await ctrlEnter();
    let k = true; await p.waitFor(NV_ANSWERED, 30000).catch(() => { k = false; });
    const n = await nv();
    ok('keys: Ctrl+Enter in the box runs it (del: ∞ orbits)', k && n.text === '∞ orbits', n.text);
    await p.click('#b-clear');
    const w0 = await p.eval(`window.__workers`);
    await ctrlEnter(); await sleep(300);
    const e = await nv();
    ok('keys: on an empty box Ctrl+Enter runs nothing; the » disabled with a title', NV_IDLE(e) && e.dis && e.title === 'Pick an example or type a definition first' && (await p.eval(`window.__workers`)) === w0, { dis: e.dis, title: e.title });
  }

  // ------------------------------------------------------------------ stale
  if (ONLY.includes('stale')) {
    await p.viewport(1280, 900); await p.eval(`scrollTo(0, 0); 1`);
    await chip('del');
    await edit(); const a = await nv(); const opA = await opac(); await undo(); const a2 = await nv();
    ok('stale: an edit marks the idle panel stale; its » keeps its look and stays enabled (it runs the box); the undo clears the mark', a.stale && !a.dis && a.act === 'run' && opA[1] === 1 && !a2.stale, { a: [a.stale, a.dis, a.act], opA, a2: a2.stale });
    await run();
    await edit(); const c = await nv(); const op = await opac();
    await p.screenshot(join(OUT, 'stale.png'));
    await undo(); const d = await nv(); const op2 = await opac();
    ok('stale: the answer stays through an edit, dimmed (status line, chip, levels and certificate), its title says a click runs the edit; the undo restores', c.stale && c.text === '∞ orbits' && c.shown && op.every(x => x < 0.5) && /^The definition was edited since: a click runs it \(Ctrl\+Enter\)\.\n⟨Σ⟩ is orbit-infinite/.test(c.title) && c.act === 'run' && c.aria === 'Run the naive saturation on the edited definition'
      && !d.stale && d.text === c.text && d.act === 'show' && !/edited since/.test(d.title) && op2.every(x => x === 1), { c: [c.stale, c.text, c.act, c.title.split('\n')[0]], op, d: [d.stale, d.text, d.act], op2 });
    await edit();
    await run();
    const e = await nv();
    ok('stale: a click on the dimmed answer runs the edited text (no longer stale; no "As expected" line: not a library example)', !e.stale && e.text === '∞ orbits' && !/xpected/.test(e.title) && (await p.eval(`document.getElementById('dsl').value.endsWith('# edited\\n')`)), { stale: e.stale, text: e.text, title: e.title.replace(/\n/g, ' | ').slice(0, 200) });
  }

  // ------------------------------------------------------------------ the typing aids
  if (ONLY.includes('aids')) {
    const VK = { Tab: 9, Backspace: 8, Enter: 13, Escape: 27, ArrowDown: 40, ArrowLeft: 37 };
    const press = async (key, extra = {}) => { for (const type of ['keyDown', 'keyUp']) await p.send('Input.dispatchKeyEvent', Object.assign({ type, key }, VK[key] ? { code: key, windowsVirtualKeyCode: VK[key] } : {}, type === 'keyDown' ? (key === 'Enter' ? { text: '\r' } : key.length === 1 ? { text: key } : {}) : {}, extra)); };
    // characters, or ‹Key›
    const type = async str => { for (const m of str.matchAll(/‹(\w+)›|[\s\S]/gu)) await press(m[1] || (m[0] === '\n' ? 'Enter' : m[0])); };
    // the box's text with | at the caret, after typing into it from `pre`
    const typed = async (str, pre = '') => { await setBox(pre); await p.eval(`(() => { const t = document.getElementById('dsl'); t.focus(); t.setSelectionRange(t.value.length, t.value.length); return 1; })()`); await type(str);
      return p.eval(`(() => { const t = document.getElementById('dsl'); return t.value.slice(0, t.selectionStart) + '|' + t.value.slice(t.selectionStart); })()`); };
    const G = 'generator g =\n  ';
    const bad = [];
    for (const [str, want, pre] of [
      ['P(', 'P(|)'], ['P(x, y)', 'P(x, y)|'], ['P(‹Backspace›', 'P|'], ['((x)', '((x)|)'], ['# (', '# (|'],
      ['x !', 'x !=|'], ['x != a', 'x != a|'], ['x !‹Backspace›', 'x |'], ['x !==', 'x !==|'], ['# a! b-c_d', '# a! b-c_d|'],
      ['-', '->|'], ['-> x', '-> x|'], ['g_', 'g_{|}'], ['g_{a}', 'g_{a}|'], ['g_‹Backspace›', 'g|'],
      ['P(x) | not (x != a) -> P(x)', G + 'P(x) | not (x != a) -> P(x)|', G],
      ['gen‹Tab›', 'generator |'], ['o‹Tab›‹ArrowDown›‹Tab›', 'object |'], ['x \\neq a', 'x ≠ a|']]) {
      const got = await typed(str, pre); if (got !== want) bad.push({ str, got, want });
    }
    ok('aids: ( gives (), ! gives !=, - gives ->, _ gives _{}; the twin typed after, Backspace, comments, Tab, LaTeX', !bad.length, bad);
    // the lines: = and Enter; the orbits on an indented line; no orbit, object, generator there
    const O = 'orbit Pair 2\norbit Atom 1 # c\norbit T 0\n', bad2 = [];
    for (const [str, want, pre] of [
      ['generator g_a} =', 'generator g_{a} =\n  |'], ['object A =\nx', 'object A =\n  x|'], ['object A =‹Backspace›', 'object A =|'], ['orbit P =', 'orbit P =|'],
      ['x = a', G + 'x = a|', G], ['P(x)\ny', G + 'P(x)\n  y|', G], ['P(x)\n\ny', G + 'P(x)\n\ny|', G],
      ['‹Tab›‹ArrowDown›‹Tab›x', O + G + 'Atom(x|)', O + G], ['‹Tab›‹Escape›', O + G + '|', O + G], ['A‹Tab›x) -> T‹Tab›', O + G + 'Atom(x) -> T|', O + G],
      ['at‹Tab›', O + G + 'Atom(|)', O + G], ['T -‹Tab›‹Enter›', O + G + 'T -> Pair(|)', O + G], ['Atom‹Tab›', O + G + 'Atom(|)', O + G],
      ['| P‹Tab›', O + 'object A =\n  | Pair(|)', O + 'object A =\n  ']]) {
      const got = await typed(str, pre); if (got !== want) bad2.push({ str, got, want });
    }
    ok('aids: = opens an indented line, Enter keeps or ends the indentation; Tab completes the orbits on an indented line, with () where they have entries', !bad2.length, bad2);
    const menuAt = async (str, pre) => { await typed(str, pre); await sleep(50); return p.eval(`(() => { const m = document.getElementById('hmenu'), g = document.querySelector('#hl .ghost'); return { items: m.hidden ? '' : [...m.children].map(l => l.textContent).join(), ghost: g ? g.textContent : '', dx: m.hidden || !g ? 0 : Math.abs(m.getBoundingClientRect().left - g.getBoundingClientRect().left) }; })()`); };
    const m1 = await menuAt('‹Tab›', O + G); await p.screenshot(join(OUT, 'orbits.png'));
    const m2 = await menuAt('‹Tab›', O), m3 = await menuAt('Atom(x) | ', O + G), m4 = await menuAt('Atom(', O + G);
    ok('aids: the menu of the orbits at the caret on a blank indented line, of the line starts on an unindented one; nothing in a condition or in ( )', m1.items === 'Pair,Atom,T' && m1.ghost === 'Pair()' && m1.dx < 1.5 && m2.items === 'orbit,object,generator' && !m3.ghost && !m4.ghost, [m1, m2, m3, m4]);
    // the = of a line whose rules are there already adds nothing
    await setBox('generator g \n  P(x) -> P(x)\n'); await p.eval(`(() => { const t = document.getElementById('dsl'); t.focus(); t.setSelectionRange(12, 12); return 1; })()`); await type('=');
    ok('aids: = above lines already there opens none', (await p.eval(`document.getElementById('dsl').value`)) === 'generator g =\n  P(x) -> P(x)\n');
    // Ctrl/Cmd+/: selection as [from, to] in the text
    const slash = async (txt, from, to, mod = 2) => { await setBox(txt); await p.eval(`(() => { const t = document.getElementById('dsl'); t.focus(); t.setSelectionRange(${from}, ${to}); return 1; })()`); await press('/', { modifiers: mod, text: undefined, code: 'Slash', windowsVirtualKeyCode: 191 });
      return p.eval(`(() => { const t = document.getElementById('dsl'); return [t.value, t.value.slice(t.selectionStart, t.selectionEnd), t.selectionStart]; })()`); };
    const T3 = 'a\n  b\n\n  c\nd', C3 = 'a\n  # b\n\n  # c\nd';
    const c1 = await slash(T3, 2, 11), c2 = await slash(C3, 2, 15, 4), c3 = await slash('ab', 1, 1), c4 = await slash('# x\ny', 0, 5), c5 = await slash('  #x', 4, 4);
    await slash(T3, 2, 11); await p.eval(`document.execCommand('undo')`); const c6 = await p.eval(`document.getElementById('dsl').value`);
    ok('aids: Ctrl+/ and Cmd+/ comment the selected lines out and in (blank lines and the line after left alone); one Undo', JSON.stringify([c1, c2, c3, c4[0], c5[0], c6]) === JSON.stringify([[C3, '  # b\n\n  # c\n', 2], [T3, '  b\n\n  c\n', 2], ['# ab', '', 3], '# # x\n# y', '  x', T3]), [c1, c2, c3, c4, c5, c6]);
    // ( before a word pairs nothing
    await setBox('Px)'); await p.eval(`document.getElementById('dsl').focus(); document.getElementById('dsl').setSelectionRange(1, 1)`); await type('(');
    ok('aids: ( just before a word is not paired', (await p.eval(`document.getElementById('dsl').value`)) === 'P(x)');
    await typed('P('); await p.eval(`document.execCommand('undo')`);
    ok('aids: Undo undoes a pair', !(await p.eval(`document.getElementById('dsl').value`)).includes('('));
    // the gray rest of the word
    const gh = () => p.eval(`(() => { const g = document.querySelector('#hl .ghost'), t = document.getElementById('dsl'); if (!g) return ''; const r = g.getBoundingClientRect(), h = document.getElementById('hl').getBoundingClientRect(); return g.textContent + '@' + Math.floor((r.top - h.top - 8) / 22) + ':' + (getComputedStyle(g).color === getComputedStyle(document.getElementById('gutter')).color); })()`);
    const g1 = (await typed('gen', 'orbit P 1\n'), await gh()), g2 = (await type('‹Tab›'), await gh());
    const g3 = (await typed('o', 'orbit P 1\n'), await gh()), g4 = (await type('‹Tab›‹ArrowDown›'), await sleep(50), await gh()), g5 = (await type('‹Escape›'), await sleep(50), await gh());
    const g6 = (await type('‹ArrowLeft›'), await sleep(50), await gh());
    const g7 = (await typed('x', 'orbit P 1\n'), await gh()), g8 = (await typed('', ''), await sleep(50), await gh()), g9 = (await p.eval(`document.getElementById('dsl').blur()`), await sleep(50), await gh());
    ok('aids: the rest of the word in gray at the caret, the menu\'s choice once open; none when Tab completes nothing, inside a word or without focus',
      g1 === 'erator@1:true' && g2 === '' && g3 === 'rbit@1:true' && g4 === 'bject@1:true' && g5 === 'rbit@1:true' && g6 === '' && g7 === '' && g8 === 'orbit@0:true' && g9 === '', [g1, g2, g3, g4, g5, g6, g7, g8, g9]);
    // the messages of the marked lines: at once on hover, gone when the pointer leaves
    await setBox('orbit P 1\ngenerator g_{a} =\n  P(x) -> P(x)\n'); await p.waitFor(`document.querySelector('#gutter .gw')`, 3000);
    const at = sel => p.eval(`(() => { const r = document.querySelector('${sel}').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
    const move = q => p.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: q.x, y: q.y });
    const tip = () => p.eval(`(() => { const t = document.getElementById('gtip'); return t.hidden ? '' : t.className + ': ' + t.textContent; })()`);
    await move(await at('#gutter .gw')); const t1 = await tip();
    await p.screenshot(join(OUT, 'tip.png'));
    await move(await at('#inTitle')); const t2 = await tip();
    await setBox('orbit P 1\ngenerator g =\n  P(x) -> P(y)\n'); await p.waitFor(`document.querySelector('#gutter .ge')`, 3000);
    await move(await at('#gutter .ge')); const t3 = await tip();
    ok('aids: a warning and an error show at once on hover, and go when the pointer leaves', t1 === 'gtip gw: g does not depend on a' && t2 === '' && /^gtip ge: "y" on the right is neither/.test(t3), [t1, t2, t3]);
    await move(await at('#inTitle'));
    await typed('gen', 'orbit P 1\nobject A =\n  P(x)\n'); await p.screenshot(join(OUT, 'ghost.png'));
    // the titles: in the page's box soon after the pointer enters, though it keeps moving; put back when it leaves
    await chip('se'); await run();
    await p.waitFor(`!document.getElementById('satCalc').hidden`, 5000);
    const tb = [];
    for (const sel of ['#refs .ref:nth-of-type(3)', '#satCalc .cin label', '#satTitle', '#satChip', '#r-draw', '#examples .chip']) {
      const want = await p.eval(`document.querySelector('${sel}').title`), q = await at(sel);
      for (let i = 0; i < 6; i++) { await move({ x: q.x + i % 2, y: q.y }); await sleep(30); }
      const r = await p.eval(`(() => { const t = document.getElementById('gtip'), b = t.getBoundingClientRect(); return { text: t.hidden ? '' : t.textContent, native: document.querySelector('${sel}').title, inside: b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight }; })()`);
      if (sel.startsWith('#refs')) await p.screenshot(join(OUT, 'title.png'));
      await move({ x: 1270, y: 890 });
      const back = await p.eval(`document.getElementById('gtip').hidden && document.querySelector('${sel}').title`);
      if (!want || r.text !== want || r.native || !r.inside || back !== want) tb.push({ sel, want: want.slice(0, 60), r, back });
    }
    ok('titles: Definition 5, word, the heading, the chip and the buttons show at once in the page\'s box, not the browser\'s, and get their title back', !tb.length, tb);
    ok('the word\'s placeholder is a word alone', (await p.eval(`document.getElementById('calcIn').placeholder`)) === 's e');
    await p.click('#b-clear'); await sleep(50); await move(await at('#satChip')); await sleep(200);
    const dis = await tip(); await move({ x: 1270, y: 890 });
    ok('titles: the disabled » says why', dis === 'gtip: Pick an example or type a definition first', dis);
  }

  // ------------------------------------------------------------------ error
  if (ONLY.includes('error')) {
    await setBox('generator f_{a} =\n  p(a) -> p(a)\n');
    await run();
    const e = await nv();
    ok('error: a definition error: "!", a red status line, no "bug" line', e.v === 'error' && e.text === '!' && e.state === 'error' && /\berr\b/.test(e.statCls) && e.stat.length > 3 && e.title === e.stat && !/bug in the page/.test(e.title) && e.aria === 'Naive saturation: the definition has an error' && e.live === e.aria && !e.more, { stat: e.stat, title: e.title, aria: e.aria });
    await p.screenshot(join(OUT, 'error.png'));
    await p.eval(`(() => { const t = document.getElementById('dsl'); t.value += '# edited\\n'; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
    const e2 = await nv();
    ok('error: after an edit the "!" dims and a click runs the edit', e2.stale && e2.act === 'run' && /^The definition was edited since/.test(e2.title), e2.title);
    // an internal error: a worker that fails at once
    await chip('del');
    await p.eval(`window.__W = window.Worker; window.Worker = class { constructor() { setTimeout(() => this.onerror && this.onerror({ message: 'boom' }), 50); } postMessage() {} terminate() {} }; 1`);
    await run();
    await p.eval(`window.Worker = window.__W; 1`);
    const f = await nv();
    ok('error: an internal error says it is a bug in the page, not a verdict', f.text === '!' && /^internal: boom \(out of memory\?\)\na bug in the page, not a verdict$/.test(f.title) && f.aria === 'Naive saturation: error' && /\berr\b/.test(f.statCls), { title: f.title, aria: f.aria });
    await chip('se');
    const g = await nv();
    ok('error: the next example resets the panel', NV_IDLE(g));
  }

  // ------------------------------------------------------------------ expect: a disagreement with examples.js
  if (ONLY.includes('expect')) {
    await p.eval(`Examples.find(e => e.id === 'const').count = 3; 1`);
    await chip('const'); await run();
    const a = await nv();
    await p.eval(`Examples.find(e => e.id === 'const').count = 2; Object.assign(Examples.find(e => e.id === 'swap'), { verdict: 'closed', count: 5 }); 1`);
    await chip('swap'); await run();
    const c = await nv();
    await p.eval(`Object.assign(Examples.find(e => e.id === 'swap'), { verdict: 'trap' }); delete Examples.find(e => e.id === 'swap').count; 1`);
    ok('expect: a count that differs from examples.js gives " !" and says what was expected', a.text === '2 orbits !' && a.title.split('\n')[1] === 'Expected for this example: 3 orbits; a bug in the page, not a verdict.', { text: a.text, title: a.title });
    ok('expect: a verdict that differs gives " !" and says what was expected', c.text === '∞ orbits !' && /\nExpected for this example: 5 orbits; a bug in the page, not a verdict\.\n/.test(c.title), { text: c.text, title: c.title.replace(/\n/g, ' | ') });
    await p.screenshot(join(OUT, 'expect-mismatch.png'));
    await chip('se');
  }

  // ------------------------------------------------------------------ dice
  if (ONLY.includes('dice')) {
    await p.eval(`document.getElementById('opts').open = true; document.getElementById('r-seed').value = 43; document.getElementById('r-kind').value = 'monoid'; 1`);
    const w0 = await p.eval(`window.__workers`);
    await p.eval(`document.getElementById('r-draw').click(); 1`);
    await sleep(500);
    const first = await p.eval(`document.getElementById('dsl').value.split('\\n')[0]`);
    const n = await nv();
    ok('dice: a draw fills the box (its first line names it) and runs nothing', /^# random (monoid|category), seed \d+\b/.test(first) && NV_IDLE(n) && !n.dis && (await selChips()) === '' && (await p.eval(`window.__workers`)) === w0, { first, nv: n.state });
    let fin = true; await run(30000).catch(() => { fin = false; });
    let r = await nv();
    if (!fin) { await p.click('#satStop'); await p.waitFor(NV_STATE('stopped'), 3000).catch(() => {}); r = await nv(); }
    ok('dice: » on the draw answers (or ■ after 30 s stops it), with no comparison line', (fin ? ['closed', 'trap', 'leak', 'open'].includes(r.v) && !/ !$/.test(r.text) && !/xpected/.test(r.title) && (r.v === 'closed' || r.v === 'open' || /re-check ✓ · concrete check ✓/.test(r.title)) : r.state === 'stopped'), { first, fin, text: r.text, stat: r.stat });
    // a failed draw (every setting 0) says so in the status line until the next action
    await chip('se');
    const keep = await p.eval(`(() => { const o = {}; for (const id of ['r-orbits', 'r-dim', 'r-gens', 'r-supp']) { o[id] = document.getElementById(id).value; document.getElementById(id).value = 0; } return o; })()`);
    await p.eval(`document.getElementById('r-draw').click(); 1`);
    await sleep(500);
    const df = await nv();
    const box = await p.eval(`document.getElementById('dsl').value === Examples.find(e => e.id === 'se').dsl`);
    ok('dice: a failed draw says so in the status line; the box keeps its text', /no usable draw in 400 seeds/.test(df.stat) && box && df.state === 'idle', df.stat);
    await p.viewport(400, 900); await p.eval(`document.getElementById('satPanel').scrollIntoView(); 1`); await sleep(200);
    await p.screenshot(join(OUT, 'dice-fail-400.png'));
    await p.viewport(1280, 900);
    await p.eval(`(() => { const o = ${JSON.stringify(keep)}; for (const k in o) document.getElementById(k).value = o[k]; document.getElementById('opts').open = false; scrollTo(0, 0); return 1; })()`);
    await run();
    const dn = await nv();
    ok('dice: the message goes at the next action (»)', !/no usable draw/.test(dn.stat) && dn.text === '4 orbits', dn.stat);
  }

  // ------------------------------------------------------------------ open: minus8 stays in level 1; ■
  if (ONLY.includes('open')) {
    await setBox(readFileSync(join(CALC, 'test', 'inputs', 'minus8.dsl'), 'utf8'));
    await p.click('#satChip');
    await p.waitFor(`document.getElementById('satPanel').dataset.state !== 'start'`, 15000).catch(() => {});
    await sleep(1500);
    const nb = await nv();
    await p.click('#satStop');
    await p.waitFor(`['stopped', 'halted'].includes(document.getElementById('satPanel').dataset.state)`, 3000).catch(() => {});
    const na = await nv();
    ok('open: minus8 is still in level 1 after the definition is read; ■ stops it there', nb.state === 'run' && na.state === 'stopped' && /^stopped at level 1 · /.test(na.stat), { before: nb.stat, after: na.stat });
    await chip('se');
  }

  // ------------------------------------------------------------------ hot
  if (ONLY.includes('hot')) {
    await p.viewport(1280, 900);
    const restore = async (snap, t = 2000) => {
      const q = await b.newPage();
      await q.viewport(1280, 900);
      await q.init(hotStub(JSON.parse(JSON.stringify(snap))) + COUNT_WORKERS);
      await q.goto(URL_);
      await sleep(t);
      const back = await q.eval(`({ dsl: document.getElementById('dsl').value, seed: document.getElementById('r-seed').value, kind: document.getElementById('r-kind').value, chips: [...document.querySelectorAll('#examples .chip.sel')].map(c => c.dataset.id).join(), workers: window.__workers })`);
      back.nv = await nv(q); back.errors = q.errors.slice();
      await q.close();
      return back;
    };
    await chip('tab');
    await p.eval(`document.getElementById('r-seed').value = 9; document.getElementById('r-kind').value = 'cat'; 1`);
    const snap = await p.eval('window.__snap()');
    const back = await restore(snap);
    ok('hot: the text, its chip and the fields come back; nothing runs (2 s later: no worker, the panel idle)', back.dsl === snap.dsl && back.seed === '9' && back.kind === 'cat' && back.chips === 'tab' && back.workers === 0 && NV_IDLE(back.nv) && !back.errors.length, back);
    await run();
    const snap2 = await p.eval('window.__snap()');
    const back2 = await restore(snap2);
    ok('hot: after an answer the text comes back and the panel is idle (the run is not kept)', back2.dsl === snap2.dsl && back2.chips === 'tab' && back2.workers === 0 && NV_IDLE(back2.nv) && !back2.errors.length, { snapKeys: Object.keys(snap2), back2 });
    await edit();
    const snap3 = await p.eval('window.__snap()');
    const back3 = await restore(snap3);
    ok('hot: an edited box comes back edited, the panel stale and idle', back3.dsl.endsWith('# edited\n') && back3.chips === '' && back3.nv.stale && back3.nv.state === 'idle' && !back3.nv.dis && back3.workers === 0 && !back3.errors.length, { stale: back3.nv.stale, state: back3.nv.state });
    await undo();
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
writeFileSync(join(OUT, 'report.json'), JSON.stringify({ build: BUILD, when: new Date().toISOString(), passed: results.length - failed.length, failed: failed.length, timings, results }, null, 1));
console.log('timings (ms): ' + JSON.stringify(timings));
console.log('\n' + (results.length - failed.length) + ' passed, ' + failed.length + ' failed; ' + OUT);
process.exit(failed.length ? 1 : 0);
