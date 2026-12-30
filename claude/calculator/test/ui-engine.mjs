// ui-engine.mjs — the engine build (dist/step-by-step.html) in headless Chrome: the page of spec/round6.md.
//   node test/ui-engine.mjs [--build FILE] [--out DIR] [--only a,b,…]
// Parts (all by default; --only picks some): boot, zoo, choice, own, every, chips, light, shifter, stop, keys, aids, stale,
// error, expect, dice, open, hot.
//   boot    opening the page: the head order; the step UI is gone; the zoo at Tunnel, k = 2, with both halves; nothing
//           runs (2 s later: no worker made, the panel idle, its » enabled, its line empty); the title and heading "How
//           many orbits?"; the panel's title says what it does; no notes on the page (word counts)
//   zoo     both answers at once; the slider by keys and by the pointer; a word typed (also an unreadable
//           one, letters up to z, the field in its place), by arrows and by boxes; the twin
//           in the sheet, with its lines marked; the link between arrows and rules; an edit; the list and tabs by keys
//   choice  what stays when one goes around: the twin, the marks with other blank lines and by generator, the
//           calculator's word, the focus
//   own     the tab Own: empty at first; the edited examples are kept there, at once; +, Clear and its Undo; the
//           Syntax for itself; a reload
//   every   all languages, k and halves: definition, automaton, sketch, answer; no sideways scroll at five widths
//   chips   the chips of Exiles.tex in one row; each fills the box, is the only selected one and runs at once; after the
//           longest one the box starts at the top and shrinks; an edit unselects the chip and marks the panel stale, the
//           undo restores both
//   light   » on every example: the count of examples.js in the chip ("N orbits"), or "∞ orbits" where it records an
//           exile; "As expected for this example" in its title, no " !"; the levels table shown without a click
//           (levels 0 … L); closed: the first title line; exiles: f, x and S and the level of examples.js in the
//           title, both checks ✓, the certificate under the levels with its f rows, its check line and Copy (no
//           exception); #nvLive says the chip's aria-label; a click on the answer runs nothing
//           the calculator (round 4) after every answer: the list of the orbits (found), one record each; on se
//           (MT26's, typed into the box), e s e = s e_{c,b} (orbit #4 of 4, level 2) with its rows, and a record's
//           rows on demand
//   shifter (MT26's, typed into the box) its » runs the naive saturation: the line (level · orbits · tested · time) changes at least every
//           500 ms, ■ shows, the levels table fills in while it runs; 551 orbits, 550 tested, as expected; the status
//           line is not live, #nvLive says "running" then the label; another chip during a run resets the panel
//   stop    ■ after 2 s: stopped within 1.5 s, the line frozen for 1 s, ■ hidden; » goes on to 551; a slow run of the zoo
//           is put aside for another k and comes back
//   keys    Ctrl+Enter in the box runs (del: an exile); on an empty box nothing runs, the chip disabled
//   aids    (round 4) real key events: the pairs _{} and (), -> and !=, stepping over and Backspace, Tab, LaTeX, Undo;
//           = and Enter; the orbits on an indented line; Ctrl/Cmd+/; the rest of a word Tab completes in gray;
//           Tab into the box and out of it; a line's warning or error shown at once on hover
//   stale   an edit dims the answer (status line, chip, levels) and the chip's click runs the edited text; the undo
//           restores; an idle » keeps its look and stays enabled
//   error   a definition error: "!", a red status line, no "bug" line; an internal error (a stub worker): the bug line
//   expect  a wrong count or verdict in examples.js gives " !" and a title that says what was expected
//   dice    the settings beside the button; Draw fills the box and runs; the seeds; a failed draw says so in the status
//           line until the next action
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
  const skip = 'textarea, pre, table, .cert, #syntax, .def, script, style, svg';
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
const ONLY = opt('--only', 'boot,zoo,choice,own,every,chips,light,shifter,stop,keys,aids,stale,error,expect,dice,open,hot').split(',');
const Examples = createRequire(import.meta.url)(join(CALC, 'src', 'examples.js'));
const Zoo = createRequire(import.meta.url)(join(CALC, 'src', 'zoo.js'));
const MT26 = createRequire(import.meta.url)('./mt26-examples.js');
const old = id => MT26.find(e => e.id === id);
mkdirSync(OUT, { recursive: true });
if (!existsSync(BUILD)) { console.error('no build at ' + BUILD); process.exit(2); }

const results = [];
const ok = (name, cond, detail) => { results.push({ name, ok: !!cond, detail }); console.log((cond ? 'ok   ' : 'FAIL ') + name + (detail !== undefined ? '  ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)).slice(0, 400) : '')); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const timings = {};
// counts the workers the page makes (nothing may run on open)
const COUNT_WORKERS = `window.__workers = window.__live = 0; { const W0 = window.Worker; window.Worker = class extends W0 { constructor(...a) { super(...a); window.__workers++; window.__live++; } terminate() { if (!this.__end) window.__live--; this.__end = true; super.terminate(); } }; }`;

const srv = await serve(dirname(BUILD));
const URL_ = srv.url + basename(BUILD);
const b = await launch({ dir: join(OUT, 'chrome') });
let p;
// the panel: its chip, state, status line, live region and the levels (shown, not collapsed: round 3b), then a
// certificate
const nv = (q = p) => q.eval(`(() => { const g = id => document.getElementById(id), c = g('satChip'), d = g('satMore');
  return { v: c.dataset.v, text: c.textContent, title: c.title, dis: c.hasAttribute('aria-disabled'), act: c.dataset.act, svg: !!c.querySelector('svg'), aria: c.getAttribute('aria-label'), state: g('satPanel').dataset.state,
    stat: g('satStat').textContent, statCls: g('satStat').className, live: g('nvLive').textContent, stale: g('satPanel').classList.contains('stale'), more: !d.hidden, shown: !d.hidden && !!d.offsetParent && d.getBoundingClientRect().height > 0,
    details: g('satPanel').querySelectorAll('details:not(.rep):not(#calcList)').length, below: d.compareDocumentPosition(g('satStat')) === Node.DOCUMENT_POSITION_PRECEDING,
    rows: d.querySelectorAll('table.compact tr:first-child .num').length, partial: (() => { const R = [...d.querySelectorAll('table.compact tr')], t = d.querySelectorAll('.partial'); return !t.length ? '' : t.length === R.length && R.every(r => r.lastElementChild.classList.contains('partial')) ? t[0].title : 'misplaced'; })(), cert: !!d.querySelector('.cert'), halt: !g('satStop').hidden, panels: document.querySelectorAll('.panel.naive').length }; })()`);
const NV_IDLE = n => n.panels === 1 && n.state === 'idle' && n.v === 'idle' && n.svg && !n.stat && !n.more && !n.live && !n.halt;
const NV_ANSWERED = `!['idle', 'run'].includes(document.getElementById('satChip').dataset.v)`;
const NV_STATE = st => `document.getElementById('satPanel').dataset.state === '${st}'`;
const selChips = () => p.eval(`[...document.querySelectorAll('#examples .chip.sel')].map(c => c.dataset.id).join()`);
const NV_GOING = `['run', 'start'].includes(document.getElementById('satPanel').dataset.state)`;
// a click on a chip of the Exiles tab: its text in the box, and it runs
async function chip(id) {
  await tab('exiles');
  await p.click(`#examples .chip[data-id="${id}"]`);
  await p.waitFor(`document.getElementById('dsl').value === Examples.find(e => e.id === ${JSON.stringify(id)}).dsl`, 10000);
}
const tab = id => p.eval(`document.getElementById('tab-${id}').click(); 1`);
// the text of an example put into the empty box of the tab Own: the panel idle
const clear = async () => { await tab('own'); await p.click('#b-clear'); };
const put = async id => { await clear(); await setBox(await p.eval(`Examples.find(e => e.id === ${JSON.stringify(id)}).dsl`)); };
// examples of MT26 (not on the page), added to its library with a chip each: from then on chip(id) loads them
const addOld = ids => p.eval(`(() => { for (const e of ${JSON.stringify(ids.map(old))}) { if (Examples.some(x => x.id === e.id)) continue; Examples.push(e);
  document.getElementById('examples').insertAdjacentHTML('beforeend', '<button class="chip" type="button" data-id="' + e.id + '">' + e.id + '</button>'); } return 1; })()`);
const setBox = txt => p.eval(`(() => { const t = document.getElementById('dsl'); t.value = ${JSON.stringify(txt)}; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
const edit = () => p.eval(`(() => { const t = document.getElementById('dsl'); t.__v0 = t.value; t.value = t.value + '# edited\\n'; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
const undo = () => p.eval(`(() => { const t = document.getElementById('dsl'); t.value = t.__v0; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
// until an answer: a run that a pick has started goes on (also after its pause), otherwise the chip starts one
const run = async (ms = 30000) => {
  const t0 = Date.now(), done = `${NV_ANSWERED} && !document.getElementById('satPanel').classList.contains('stale')`;
  while (Date.now() - t0 < ms) {
    if (await p.eval(done)) return;
    if (!(await p.eval(NV_GOING))) await p.click('#satChip');
    await p.waitFor(`(${done}) || !${NV_GOING}`, ms);
  }
  throw new Error('no answer in ' + ms + ' ms');
};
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
    ok('boot: the zoo, at Tunnel with k = 2, its good automaton in the box', await p.eval(`!document.getElementById('v-zoo').hidden && document.getElementById('tab-zoo').getAttribute('aria-selected') === 'true' && document.querySelector('#z-langs .sel').dataset.id === 'tunnel' && document.getElementById('z-k').value === '2' && document.getElementById('dsl').value === Zoo.diagram('tunnel', true, 2).dsl`));
    ok('boot: both halves of the plate with a definition, an automaton, a sketch and an idle »', await p.eval(`['good', 'bad'].every(v => { const e = document.getElementById('p-' + v); return e.querySelector('.def').textContent && e.querySelector('.auto svg') && e.querySelector('.sk svg') && e.querySelector('.vchip').dataset.v === 'idle'; })`));
    await sleep(2000);
    const n0 = await nv();
    const w0 = await p.eval(`window.__workers`);
    ok('boot: nothing runs on open (2 s later: no worker made; the one panel idle, its » enabled, its line empty)', w0 === 0 && NV_IDLE(n0) && !n0.dis && n0.act === 'run' && n0.title === 'Run the naive saturation until a verdict, or ■ (Ctrl+Enter in the box)', { workers: w0, nv: n0 });
    const h2 = await p.eval(`document.getElementById('satTitle').title`);
    ok('boot: the panel\'s title says what it does (levels, exiles, Lemma 6), not the proof', /level by level/.test(h2) && /exiles some x/.test(h2) && /Lemma 6/.test(h2) && !/proof|step|trap|leak/i.test(h2), h2);
    const notes = await p.eval(NOTES_CHECK);
    ok('boot: no notes on the page (≤ 14 words a block)', notes.bad.length === 0 && notes.blocks > 10, notes.bad.length ? notes.bad : notes.blocks + ' blocks');
    await p.screenshot(join(OUT, 'boot-1280.png'));
  }

  // ------------------------------------------------------------------ zoo: the plate, k, the word, the twins, the keys
  const plate = v => p.eval(`(() => { const e = document.getElementById('p-${v}'), c = e.querySelector('.vchip'), h = e.querySelector('.d-here'); return { v: c.dataset.v, text: c.textContent, flat: c.classList.contains('flat'), sel: e.classList.contains('sel'), def: e.querySelector('.def').textContent,
    svg: !!e.querySelector('.auto svg'), many: (e.querySelector('.many') || {}).textContent || '', sk: !!e.querySelector('.sk svg'), mem: e.querySelector('.mem').textContent, here: h ? h.textContent.trim() : null, exiled: e.querySelectorAll('.d-exiled').length, hot: e.querySelectorAll('.d-hot').length }; })()`);
  const setKTo = k => p.eval(`(() => { const t = document.getElementById('z-k'); t.value = ${k}; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
  const setW = w => p.eval(`(() => { const t = document.getElementById('z-word'); t.value = ${JSON.stringify(w)}; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
  const lang = id => p.click('#z-langs [data-id=' + id + ']');
  // (picks that follow each other closely run 250 ms later)
  const settled = async (ms = 15000) => { await sleep(320); return p.waitFor(`[...document.querySelectorAll('.plate .vchip')].every(c => c.dataset.v !== 'run')`, ms).catch(() => {}); };
  const word = () => p.eval(`document.getElementById('z-word').value`);
  const key = async (k, code) => { for (const type of ['keyDown', 'keyUp']) await p.send('Input.dispatchKeyEvent', { type, key: k, code: k, windowsVirtualKeyCode: code }); };
  if (ONLY.includes('zoo')) {
    await tab('zoo'); await lang('tunnel'); await lang('cache'); await lang('tunnel'); await settled();
    let g = await plate('good'), t = await plate('bad');
    ok('zoo: Tunnel with k = 2: both answers at once, 120 and 39 orbits; the good one is in the panels', g.text === '120 orbits' && t.text === '39 orbits' && g.sel && !t.sel && (await p.eval(`document.getElementById('defTitle').textContent`)) === 'Tunnel, k = 2' && (await p.eval(`document.getElementById('dsl').value`)) === Zoo.diagram('tunnel', true, 2).dsl, { g: g.text, t: t.text });
    // the slider by the keyboard; the known answers beside it
    await p.eval(`document.getElementById('z-k').focus(); 1`); await key('ArrowRight', 39); await settled();
    g = await plate('good'); t = await plate('bad');
    const cells = await p.eval(`[...document.querySelectorAll('#z-kbox .tick')].map(c => c.textContent + (c.classList.contains('on') ? '*' : '') + (c.classList.contains('bad') ? '!' : '')).join(' ')`), says = await p.eval(`document.querySelector('#z-kbox .tick.on').title + ' | ' + document.getElementById('z-k').getAttribute('aria-valuetext')`);
    ok('zoo: → on the slider gives k = 3: the text, the automata and the answers follow; red from the first k on for which the twin is bad', (await p.eval(`document.getElementById('z-k').value`)) === '3' && /more than 3/.test(g.def) && g.v === 'idle' && t.text === '∞ orbits' && t.exiled === 1 && cells === '1 2 3*! 4!' && says === 'k = 3\ngood: not counted here: this takes long\ntwin: ∞ orbits | k = 3: good not counted here: this takes long, twin ∞ orbits', { g: g.text, t: t.text, cells, says, def: g.def });
    { const xy = await p.eval(`(() => { const r = document.querySelector('#z-kbox .tick[data-k="1"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`); for (const type of ['mousePressed', 'mouseReleased']) await p.send('Input.dispatchMouseEvent', { type, ...xy, button: 'left', clickCount: 1 }); } await settled();
    ok('zoo: a click on a number goes to this k', (await p.eval(`document.getElementById('z-k').value`)) === '1' && (await plate('good')).text === '9 orbits');
    // the word: typed, a wrong letter, the last letter deleted, an arrow, a box
    await setKTo(2); await settled(); await setW('ab');
    g = await plate('good'); t = await plate('bad');
    await setW('ab%'); const badW = await p.eval(`document.getElementById('z-word').getAttribute('aria-invalid')`), badS = await p.eval(`[...document.querySelectorAll('.mem')].map(m => m.className + m.textContent + ' ' + m.title).join(' | ') + ' | ' + document.getElementById('z-word').title`);
    await setW('abb'); const g2 = await plate('good'), t2 = await plate('bad');
    await p.click('#z-back'); const w1 = await word();
    ok('zoo: a word marks the state it reaches and says whether it is in the language; the twins part at abb', g.here === 'ab' && t.here === 'ab' && g.mem === '∉' && badW === 'true' && g2.here !== t2.here && t2.here === 'a' && w1 === 'ab', { g: [g.here, g.mem], g2: [g2.here, g2.mem], t2: [t2.here, t2.mem], badW, w1 });
    const ttl = await p.eval(`document.getElementById('z-word').title`);
    ok('zoo: a word that cannot be read gets no ∈ or ∉, but a sentence that says what a letter is; it goes with the mistake', badS === Array(2).fill('mem– Not a word: the letters are a, b, …, z.').join(' | ') + ' | Not a word: the letters are a, b, …, z.' && ttl === '', [badS, ttl]);
    // the example words: the answers that they are listed under, the word that is read, and the ones on which the twins differ
    await setW('ab');
    const exs = () => p.eval(`['good', 'bad'].map(v => [...document.querySelectorAll('#p-' + v + ' .exs dd')].map(d => [...d.children].map(b => b.textContent + (b.classList.contains('dif') ? '!' : '') + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')).join(' ')).join(' | ')).join(' || ')`), x1 = await exs();
    await p.click('#p-bad .exs dd button'); const x2 = await exs(), x3 = [await word(), (await plate('good')).mem, (await plate('bad')).mem, (await plate('good')).sel];
    await p.click('#p-good .exs dd button.dif'); const x4 = [await word(), (await plate('good')).mem, (await plate('bad')).mem];
    ok('zoo: examples under each sentence, yes and no; a click reads one, and does not turn to the other half; yellow: the twins differ', x1 === 'aa abab! abacbc! | ab* abba! abcabc || aa abba! | abab! abacbc! ab* abcabc' && x2.startsWith('aa* ') && x2.includes('|| aa* ') && x3.join() === 'aa,∈,∈,true' && x4.join() === 'abab,∈,∉', [x1, x2, x3, x4]);
    const tabs = await p.eval(`[...document.querySelectorAll('[role=tab]')].map(b => b.textContent).join(' | ')`); ok('zoo: the names of the tabs', tabs === 'Zoo.tex | Exiles.tex | Random | Make your own', tabs);
    await setW('ab');
    // the letters go up to z, and the word field stays where it is, whatever the drawings do
    const ys = []; for (const w of ['x', 'xy', 'xyyx', 'xyxyxyxyxyxyxyxyxyxyxyxyxyxyxyxyxyxyxyxyxyxyxyxyxyxyxyxy', 'ab']) { await setW(w); ys.push(await p.eval(`document.querySelector('.wbox').getBoundingClientRect().top + document.getElementById('z-word').getAttribute('aria-invalid')`)); }
    await lang('hats'); ys.push(await p.eval(`document.querySelector('.wbox').getBoundingClientRect().top + 'false'`)); await setW('abcdefgh'); const hats = await p.eval(`document.querySelector('#p-good .sk').textContent + document.querySelector('#p-bad .sk').textContent`); await lang('tunnel'); await settled(); await setW('ab');
    ok('zoo: letters up to z are read; the word field does not move; more hats than hooks', ys.every(y => y === ys[0]) && /false$/.test(ys[0]) && !/undefined/.test(hats), [ys, hats]);
    await p.eval(`document.querySelector('#p-good .d-a.d-live').dispatchEvent(new MouseEvent('click', { bubbles: true })); 1`); const w3 = await word();
    await p.eval(`document.querySelectorAll('#p-good .d-n')[0].dispatchEvent(new MouseEvent('click', { bubbles: true })); 1`); const w4 = await word();
    await p.eval(`document.querySelectorAll('#p-good .d-n')[2].dispatchEvent(new MouseEvent('click', { bubbles: true })); 1`); const w5 = await word();
    ok('zoo: a click on an arrow reads its letter; on a box, a shortest word to it', w3.length === 3 && w4 === '' && w5.length === 2, [w3, w4, w5]);
    // the twin in the panels: its definition, with its changed lines marked
    await p.click('#p-bad .pname'); const n = await nv(), gut = await p.eval(`document.querySelectorAll('#lit .diff').length`);
    ok('zoo: a click on the twin puts it in the panels, with its answer; the lines that differ are marked', (await plate('bad')).sel && !(await plate('good')).sel && (await p.eval(`document.getElementById('dsl').value`)) === Zoo.diagram('tunnel', false, 2).dsl && n.text === '39 orbits' && gut > 0, { text: n.text, gut });
    // an arrow and its rules: the pointer on one marks the other (only for the automaton in the box)
    const lit = () => p.eval(`({ lines: [...document.querySelectorAll('#lit i:not(.diff)')].map(i => document.getElementById('dsl').value.split('\\n')[(parseInt(i.style.top) - 8) / 22].trim()), arrows: [...document.querySelectorAll('.d-lit')].map(g => g.closest('.plate').dataset.v + g.dataset.a) })`);
    const over = (v, i) => p.eval(`document.querySelectorAll('#p-${v} .d-a')[${i}].querySelector('.d-t').dispatchEvent(new MouseEvent('mouseover', { bubbles: true })); 1`);
    await over('bad', 3); const h1 = await lit(); await over('good', 3); const h2 = await lit();
    const at9 = await p.eval(`(() => { const r = document.getElementById('dsl').getBoundingClientRect(); return { x: r.left + 60, y: r.top + 8 + 22 * 8 + 11 }; })()`);
    await p.send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...at9 }); const h3 = await lit();
    await p.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 890 }); const h4 = await lit();
    ok('zoo: the pointer on an arrow marks its rule, on a rule its arrow; nothing for the other automaton', h1.lines.join() === 'Two(x, a) -> One(x)' && h2.lines.length === 0 && h3.lines.join() === 'Two(x, a) -> One(x)' && h3.arrows.join() === 'bad3' && !h4.lines.length && !h4.arrows.length, { h1, h2, h3, h4 });
    // an edit: its answer is the panel's, the plate keeps to its automaton
    await setBox('orbit p 1\ngenerator f_{a} =\n  p(a) -> p(a)\n  p(x) -> p(a)\n'); await run();
    const e1 = await nv(), e2 = await plate('bad'), vis = await p.eval(`document.getElementById('satChip').getBoundingClientRect().height > 0`);
    ok('zoo: another definition typed there runs in the panel (its chip shows); the plate does not take its answer', e1.text === '2 orbits' && vis && e2.v === 'idle', { e1: e1.text, vis, e2: e2.text });
    await p.click('#p-bad button.vchip'); await settled(); await sleep(100);
    ok('zoo: » on the plate brings its automaton back and runs it', (await plate('bad')).text === '39 orbits' && (await p.eval(`document.getElementById('dsl').value`)) === Zoo.diagram('tunnel', false, 2).dsl && (await nv()).text === '39 orbits');
    // the list by the keyboard
    await p.eval(`document.querySelector('#z-langs .sel').focus(); 1`); await key('ArrowDown', 40); const l1 = await p.eval(`document.activeElement.dataset.id + ' ' + document.querySelector('#z-langs .sel').dataset.id`);
    await key('End', 35); const l2 = await p.eval(`document.activeElement.dataset.id`); await key('ArrowDown', 40); const l3 = await p.eval(`document.activeElement.dataset.id`);
    ok('zoo: ↓ and End in the list pick the next and the last language, and it wraps', l1 === 'cache cache' && l2 === 'covers' && l3 === 'ends', [l1, l2, l3]);
    ok('zoo: Both ends has no k: no slider', await p.eval(`document.getElementById('z-kbox').hidden`));
    // the tabs by the keyboard; the zoo as it was after a look elsewhere
    await lang('stutters'); await settled(); await p.click('#p-good .pname'); await p.eval(`document.getElementById('tab-zoo').focus(); 1`); await key('ArrowRight', 39); const t1 = await p.eval(`document.querySelector('main').dataset.tab + ' ' + document.activeElement.id`);
    await key('ArrowLeft', 37); const bk = [await p.eval(`document.querySelector('main').dataset.tab + ' ' + document.querySelector('#z-langs .sel').dataset.id`), (await plate('good')).text, (await nv()).text];
    ok('zoo: → on the tabs goes to Exiles, ← back to the zoo as it was, with its answers', t1 === 'exiles tab-exiles' && bk[0] === 'zoo stutters' && bk[1] === '19 orbits' && bk[2] === '19 orbits', { t1, bk });
    await p.screenshot(join(OUT, 'zoo.png'));
  }

  // ------------------------------------------------------------------ choice: what stays when one goes around in the zoo
  const active = () => p.eval(`(() => { const a = document.activeElement, q = a.closest('.plate'); return (q ? q.id + ' ' : '') + (a.id || a.className || a.tagName); })()`);
  if (ONLY.includes('choice')) {
    await tab('zoo'); await lang('tunnel'); await setKTo(2); await settled();
    await p.click('#p-bad .pname'); const ch = [];
    for (const id of ['cancel', 'meeting', 'klin', 'stutters']) { await lang(id); ch.push(await p.eval(`document.querySelector('.plate.sel').dataset.v`)); }
    ok('choice: the twin stays chosen from language to language, also after those whose twin has no automaton', ch.join() === 'bad,good,good,bad', ch);
    await lang('tunnel'); await settled(); await p.click('#p-good .pname');
    // text selected somewhere on the page: the names still work, and a drag over the text of a half does not count as a click
    await p.eval(`(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector('#p-good .def')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return 1; })()`);
    await p.eval(`document.querySelector('#p-bad .def').click(); 1`); const c1 = (await plate('bad')).sel; await p.eval(`document.querySelector('#p-bad .pname').click(); 1`); const c2 = (await plate('bad')).sel; await p.eval(`getSelection().removeAllRanges(); 1`);
    ok('choice: with text selected, a click on a half does nothing, but one on its name does', !c1 && c2, [c1, c2]);
    // a blank line in the box: the marks stay with their rules
    const lines = () => p.eval(`(() => { const L = document.getElementById('dsl').value.split('\\n'), at = q => [...document.querySelectorAll(q)].map(i => (L[(parseInt(i.style.top) - 8) / 22] || '').trim()); return { diff: at('#lit i.diff'), lit: at('#lit i:not(.diff)') }; })()`);
    const hover = () => p.eval(`document.querySelectorAll('#p-bad .d-a')[3].querySelector('.d-t').dispatchEvent(new MouseEvent('mouseover', { bubbles: true })); 1`);
    await hover(); const b1 = await lines(); await setBox('\n\n' + (await p.eval(`document.getElementById('dsl').value`)).replace('\ngenerator', '\n\ngenerator')); await hover(); const b2 = await lines();
    ok('choice: with more blank lines in the box, the marks are on the same rules', b1.diff.length > 0 && b1.lit.length === 1 && JSON.stringify(b1) === JSON.stringify(b2) && (await p.eval(`document.getElementById('b-undo').hidden`)), { b1, b2 });
    // the calculator of the other half: a word typed there has its value when one comes back
    await lang('ends'); await lang('tunnel'); await setKTo(2); await settled(); await p.click('#p-bad .pname'); await p.waitFor(`!document.getElementById('satCalc').hidden`, 5000);
    const calcWord = w => p.eval(`(() => { const t = document.getElementById('calcIn'); t.value = '${w}'; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`), out = () => p.eval(`document.getElementById('calcIn').value + ' = ' + (document.querySelector('#calcOut code') || {}).textContent`);
    await calcWord('read'); await sleep(400); const v1 = await out(); await calcWord('read read'); await p.click('#p-good .pname'); await sleep(300); await p.click('#p-bad .pname'); await sleep(400); const v2 = await out();
    await p.click('#p-good .pname'); await setKTo(1); await settled(); await p.click('#p-bad .pname'); await p.waitFor(`!document.getElementById('satCalc').hidden`, 5000); await sleep(400); const v3 = await out();
    ok('choice: the calculator shows the value of the word that is in it, also after a look at the other half or a new run', v1 === 'read = read_{a}' && v2 === 'read read = read_{a} read_{a}' && v3 === v2, [v1, v2, v3]);
    // … but not with other generators
    await chip('const'); await run(); await p.waitFor(`!document.getElementById('satCalc').hidden`, 5000); await calcWord('c'); await chip('del'); const v4 = await p.eval(`document.getElementById('calcIn').value`); await tab('zoo');
    ok('choice: the word of the calculator goes when an example with other generators comes', v4 === '', v4);
    await calcWord('');
    // the lines that differ: a rule counts with its generator
    await lang('networks'); await setKTo(3); await settled(); const nl = [];
    for (const v of ['good', 'bad']) { await p.click('#p-' + v + ' .pname'); nl.push((await lines()).diff); }
    await lang('tunnel'); await setKTo(2); await settled(); await p.click('#p-bad .pname');
    await lang('lambda'); await setKTo(2); await settled(); const ll = []; for (const v of ['good', 'bad']) { await p.click('#p-' + v + ' .pname'); ll.push((await lines()).diff); } await lang('tunnel'); await setKTo(2); await settled(); await p.click('#p-bad .pname');
    ok('choice: … and the same rule is not, when only the names of the states differ', ll[0].length > 0 && ll[0].length < 20 && ll[1].length === 1, ll);
    ok('choice: a rule that both twins have, but for another generator, is marked', nl[0].length > 0 && nl[1].length === 0 || nl.every(x => x.length > 0), nl);
    // the focus: » keeps it while it runs and after, ■ gives it to »
    await setKTo(2); await settled(); await setKTo(3); await settled(); await p.eval(`document.querySelector('#p-good .vchip').focus(); 1`); const f0 = await active();
    await key('Enter', 13); await p.eval(`document.activeElement.click(); 1`); await sleep(700); const f1 = await active(), r1 = (await plate('good')).v;
    await p.eval(`document.querySelector('#p-good .stop').focus(); document.activeElement.click(); 1`); await sleep(1500); const f2 = await active(), r2 = (await plate('good')).v;
    ok('choice: the focus stays on », and goes from ■ back to it', f0 === f1 && f1 === f2 && /^p-good vchip/.test(f0) && r1 === 'run' && r2 === 'idle', [f0, r1, f1, r2, f2]);
    await lang('ends'); await settled();
  }

  // ------------------------------------------------------------------ own: definitions of one's own, and edited examples
  if (ONLY.includes('own')) {
    await p.goto(URL_); await sleep(600);
    const own = () => p.eval(`({ chips: [...document.querySelectorAll('#own .chip')].map(c => c.textContent + (c.classList.contains('sel') ? '*' : '')).join(' | '), title: document.getElementById('defTitle').textContent, box: document.getElementById('dsl').value, undo: !document.getElementById('b-undo').hidden, clear: !document.getElementById('b-clear').hidden, syntax: document.getElementById('syntax').open })`);
    await tab('own'); const o0 = await own();
    ok('own: at first an empty box, with the Syntax open and one button for a new definition', o0.chips === '+' && o0.title === 'Definition' && o0.box === '' && o0.syntax && !o0.undo && o0.clear, o0);
    await p.eval(`document.getElementById('syntax').open = false; 1`);
    const A = 'orbit P 1\ngenerator f_{a} =\n  P(a) -> P(a)\n  P(x) -> P(a)\n'; await setBox(A); await run(); const n1 = await nv();
    // an edit of an example: kept under its name when another one is picked; undone by its button
    await chip('del'); await run(); const D = await p.eval(`document.getElementById('dsl').value`), t0 = await own(); await edit(); const t1 = await own();
    await p.click('#b-undo'); const t2 = await own(); await run();
    ok('own: an edited example says so and has a button that brings the text back', !t0.undo && !t0.clear && t1.undo && t1.title === t0.title + ', edited' && !t2.undo && t2.box === D && t2.title === t0.title && (await nv()).text === '∞ orbits', [t0.title, t1.title, t2.title]);
    await edit(); const E1 = D + '# edited\n'; await chip('const'); await run();
    await tab('zoo'); await lang('tunnel'); await setKTo(2); await settled(); await p.click('#p-bad .pname'); await edit(); const E2 = await p.eval(`document.getElementById('dsl').value`); await p.click('#p-good .pname'); await setKTo(1); await settled(); await setKTo(2); await settled(); await p.click('#p-bad .pname');
    const z = await own(); await tab('own'); const o1 = await own();
    ok('own: the edited texts of the examples are kept there, also that of the half that was not in the box', !z.undo && o1.chips === 'own 1* | ' + t0.title + ', edited | Tunnel, the twin, k = 2, edited | +' && o1.box === A && n1.text === '2 orbits' && (await nv()).text === '2 orbits', o1.chips);
    await p.click('#own .chip[data-i="1"]'); await run(); const o2 = await own(); await p.click('#own .chip[data-i="2"]'); const o3 = await own();
    ok('own: a chip brings its text back and runs it', o2.box === E1 && o2.title === t0.title + ', edited' && o3.box === E2 && !o3.undo, [o2.title, o3.title]);
    await p.click('#own .chip[data-i="new"]'); const o4 = await own(); await p.click('#own .chip[data-i="new"]'); const o5 = await own(); await setBox('orbit R 1'); await p.click('#own .chip[data-i="0"]'); await p.click('#own .chip[data-i="3"]'); const o6 = await own();
    ok('own: + gives one empty definition, not two; what is typed there stays', o4.box === '' && /own 2\* \| \+$/.test(o4.chips) && o5.chips === o4.chips && o6.box.trim() === 'orbit R 1', [o4.chips, o5.chips, o6]);
    await p.click('#b-clear'); const o7 = await own(); await p.click('#own .chip[data-i="1"]'); await p.click('#b-clear'); await tab('zoo'); await tab('own'); const o8 = await own();
    ok('own: Clear empties the one in the box; the empty ones go when another is picked', o7.box === '' && o8.chips.split(' | ').length === 4, [o7.chips, o8.chips]);
    // an edit is listed there at once, further edits go to the same entry; after a change there, to a new one
    const n0 = o8.chips.split(' | ').length; await chip('del'); await edit(); await tab('own'); const l1 = await own(); await tab('exiles'); await setBox(D + '# more\n'); await tab('own'); const l2 = await own(), l2t = await p.eval(`window.__snap().own.list.map(o => o.text)`);
    await p.eval(`document.querySelector('#own .chip:nth-last-child(2)').click(); 1`); await setBox(D + '# mine\n'); await tab('exiles'); await setBox(D + '# yet more\n'); await tab('own'); const l3 = await own(), l3t = await p.eval(`window.__snap().own.list.map(o => o.text)`);
    const has = (l, t) => l.filter(x => x.trim() === (D + t).trim()).length;
    ok('own: an edited example is listed at once; one entry for its further edits, and another when that was changed', l1.chips.split(' | ').length === n0 + 1 && l2.chips === l1.chips && has(l2t, '# more') === 1 && /\* \| dela, edited 2 \| \+$/.test(l3.chips) && has(l3t, '# mine') === 1 && has(l3t, '# yet more') === 1, [l1.chips, l3.chips]);
    // Clear, and its Undo
    await p.eval(`document.querySelector('#own .chip:nth-last-child(3)').click(); 1`); const u0 = await own(); await p.click('#b-clear'); const u1 = await own(); await p.eval(`document.execCommand('undo')`); const u2 = await own();
    ok('own: Undo brings back what Clear took, with its name', u0.box.includes('# mine') && u1.box === '' && u2.box === u0.box && u2.title === u0.title && u2.chips === u0.chips, [u0.chips, u1.chips, u2.chips]);
    // Undo stays with the text in the box: what Clear took from another one does not come back into this one
    const undoKey = () => p.eval(`document.getElementById('dsl').focus(); document.execCommand('undo'); 1`); await p.click('#b-clear'); await p.eval(`document.querySelector('#own .chip:not(.sel)').click(); 1`); const v0 = await own(); await undoKey(); await undoKey(); const v1 = await own();
    await p.eval(`(() => { const t = document.getElementById('dsl'); t.focus(); t.setSelectionRange(t.value.length, t.value.length); document.execCommand('insertText', false, 'zz'); return 1; })()`); const v2 = await own(); await undoKey(); await undoKey(); await undoKey(); const v3 = await own();
    ok('own: Undo in another definition does not bring what was cleared into it, but undoes what was typed there', v1.box === v0.box && v2.box === v0.box + 'zz' && v3.box === v0.box, [v0.box, v1.box, v2.box, v3.box]);
    // a cleared edit does not come back when the tab is opened again, and one continued there is not listed twice
    await chip('goI'); await edit(); const texts = async () => (await p.eval(`window.__snap().own.list.map(o => o.text)`)).filter(t => t.includes('goI') || t.includes(G0)), G0 = (await own()).box.split('\n').find(l => /^generator/.test(l));
    await tab('own'); const g0 = await texts(); await p.eval(`document.querySelector('#own .chip:nth-last-child(2)').click(); 1`); await setBox((await own()).box + '# on\n'); await tab('exiles'); await tab('own'); const g1 = await texts(); await p.click('#b-clear'); await tab('own'); await tab('exiles'); await tab('own'); const g2 = await texts();
    ok('own: an edit continued there is not listed twice, and one cleared there does not come back', g0.length === 1 && g1.length === 1 && g1[0].endsWith('# on\n') && !g2.length, [g0, g1, g2]);
    // the only other definition has no chip: it runs all the same; the calculator's word goes with its generators
    { const q = await b.newPage(); await q.viewport(1280, 900); await q.init(COUNT_WORKERS); await q.goto(URL_); await sleep(500); const box = t => q.eval(`(() => { const e = document.getElementById('dsl'); e.value = ${JSON.stringify(t)}; e.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`), done = () => q.waitFor(`!document.getElementById('satCalc').hidden`, 5000);
      await q.click('#tab-own'); await box('orbit A 1\ngenerator e_{a} =\n  A(a) -> A(a)\n'); await q.click('#satChip'); await done(); await q.eval(`(() => { const t = document.getElementById('calcIn'); t.value = 'e e'; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
      await q.click('#own .chip[data-i="new"]'); await box('orbit B 1\ngenerator h_{a} =\n  B(x) -> B(a)\n'); await q.click('#satChip'); await done(); const cw = await q.eval(`document.getElementById('calcIn').value`);
      await q.click('#b-clear'); await q.click('#own .chip[data-i="0"]'); await done().catch(() => {}); await sleep(300); const an = await q.eval(`document.getElementById('satChip').textContent + ' ' + document.getElementById('dsl').value.includes('e_{a}') + ' ' + document.querySelectorAll('#own .chip').length`);
      ok('own: another definition starts with an empty word in the calculator; the last one left runs too, though it has no chip', cw === '' && /^\d+ orbits? true 1$/.test(an) && !q.errors.length, [cw, an, q.errors]); await q.close(); }
    // the Syntax is open or closed for Own and for the examples apart
    const syn = on => p.eval(`(() => { const d = document.getElementById('syntax'); const was = d.open; ${on === undefined ? '' : 'd.open = ' + on + ';'} return was; })()`);
    await syn(true); await tab('zoo'); const y1 = await syn(); await tab('own'); const y2 = await syn(false); await tab('exiles'); await syn(true); await tab('own'); const y3 = await syn(); await tab('exiles'); const y4 = await syn(false); await tab('own');
    ok('own: the Syntax stays as it was left, there and with the examples', !y1 && y2 && !y3 && y4, [y1, y2, y3, y4]);
    // all of it comes back after a reload
    const q = await b.newPage(); await q.viewport(1280, 900); await q.init(hotStub(JSON.parse(JSON.stringify(await p.eval('window.__snap()')))) + COUNT_WORKERS); await q.goto(URL_); await sleep(600);
    const c1 = await p.eval(`document.getElementById('own').textContent`), c2 = await q.eval(`document.getElementById('own').textContent + '/' + document.querySelector('main').dataset.tab + '/' + window.__workers`);
    ok('own: they come back after a reload, and nothing runs', c2 === c1 + '/own/0' && !q.errors.length, [c1, c2, q.errors]); await q.close();
  }

  // ------------------------------------------------------------------ every: all languages, twins and k
  if (ONLY.includes('every')) {
    const bad = [], wide = [], paused = []; let n = 0;
    await tab('zoo');
    for (const L of Zoo.languages) {
      await lang(L.id);
      for (const k of L.k ? Array.from({ length: L.k[1] - L.k[0] + 1 }, (_, i) => L.k[0] + i) : [0]) {
        if (k) await setKTo(k);
        await settled();
        for (const v of ['good', 'bad']) {
          const x = await plate(v), want = L[v] ? Zoo.known(L.id, v === 'good', k) : 'none'; n++;
          const answered = want === 'none' ? x.flat && x.text === 'no DOFA' : want === null ? x.v === 'idle' : want > 0 ? x.text === plural(want).replace(/^\d+/, d => (+d).toLocaleString('en')) : x.text === '∞ orbits' && x.exiled === (x.svg && !x.many ? 1 : x.exiled);
          if (!answered && want > 0 && x.v === 'idle') paused.push(L.id + ' ' + v + ' ' + k);
          else if (!answered || (L[v] && !x.svg) || !x.sk || !/^[∈∉]$/.test(x.mem) || !x.def || /undefined|NaN|function/.test(x.def)) bad.push([L.id, v, k, want, x]);
        }
        for (const w of [400, 700, 980, 1280, 1560]) { await p.viewport(w, 900); const o = await p.overflow(); if (!o.ok) wide.push([L.id, k, w]); }
        await p.viewport(1280, 900);
      }
    }
    ok('every: the ' + n + ' halves of the plate: definition, automaton (or no DOFA), sketch, and the known answer, or an idle » if it takes long', !bad.length, bad.slice(0, 5));
    ok('every: at most three of them pause before their answer', paused.length <= 3, paused);
    ok('every: no sideways scroll at 400, 700, 980, 1280 and 1560 px', !wide.length, wide.slice(0, 10));
  }

  // ------------------------------------------------------------------ chips
  if (ONLY.includes('chips')) {
    await tab('exiles');
    const w00 = await p.eval(`window.__workers`);
    const chips = await p.eval(`[...document.querySelectorAll('#examples .chip')].map(c => ({ id: c.dataset.id, title: c.title, heavy: c.classList.contains('heavy'), top: Math.round(c.getBoundingClientRect().top) }))`);
    ok('the chips of examples.js in one row, each with a title, none dashed', chips.map(c => c.id).join() === Examples.map(e => e.id).join() && chips.every(c => c.title.trim() && !c.heavy) && new Set(chips.map(c => c.top)).size === 1, chips.length + ' chips');
    ok('no trap, leak or MT26 on the page', !/\b(trap|leak|MT26)/i.test(await p.eval(`document.body.innerText + [...document.querySelectorAll('[title]')].map(e => e.title).join(' ')`)));
    const bad = [];
    for (const ex of Examples) {
      await chip(ex.id);
      await run(); const n = await nv();
      if ((await selChips()) !== ex.id || !['closed', 'exile'].includes(n.state)) bad.push(ex.id + ': ' + (await selChips()) + ' ' + n.state);
    }
    ok('each chip fills the box, is the only one selected and runs at once, to an answer', !bad.length && (await p.eval(`window.__workers`)) > w00, bad);
    const boxBad = [], longest = Examples.slice().sort((a, b) => b.dsl.split('\n').length - a.dsl.split('\n').length)[0].id;
    for (const w of [400, 700, 1280]) {
      await p.viewport(w, 900);
      for (const id of ['del', 'swap', 'const']) {
        await chip(longest);
        await p.eval(`document.querySelector('.lined').scrollTop = 99999; 1`);
        await chip(id); await sleep(80);
        const bx = await p.eval(`(() => { const l = document.querySelector('.lined'), t = document.getElementById('dsl'); return { top: l.scrollTop, h: t.offsetHeight, lines: t.value.replace(/\\n$/, '').split('\\n').length }; })()`);
        if (bx.top > 0 || bx.h > 22 * (bx.lines + 1) + 16 + 24) boxBad.push(w + ' ' + id + ': ' + JSON.stringify(bx));
      }
    }
    await p.viewport(1280, 900);
    ok('after the longest one (box scrolled to its end), a shorter example starts at the top and the box shrinks (400, 700, 1280 px)', !boxBad.length, boxBad);
    await chip('thetaJ');
    await edit();
    const a = { sel: (await selChips()), nv: await nv() };
    await undo();
    const c = { sel: (await selChips()), nv: await nv() };
    ok('an edit unselects the chip and marks the panel stale; the undo restores both', a.sel === '' && a.nv.stale && c.sel === 'thetaJ' && !c.nv.stale, { a: [a.sel, a.nv.stale], c: [c.sel, c.nv.stale] });
  }

  await addOld(['se', 'tab', 'shifter']);

  // ------------------------------------------------------------------ light: every example, and MT26's se
  const calcBad = [];
  if (ONLY.includes('light')) for (const ex of [...Examples, old('se')]) {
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
        && tl[1] === 'As expected for this example.' && /, of which .* in tests for exiles\.$/.test(tl[2]);
    } else {
      const certTxt = await p.eval(`((document.querySelector('#satMore .cert') || {}).textContent || '')`);
      good = good && nq.text === '∞ orbits' && nq.v === 'exile' && nq.state === 'exile' && nq.aria === 'Naive saturation: ∞ orbits' && /^exile.*x = .*x f = .*S = /.test(certTxt)
        && /^⟨Σ⟩ is orbit-infinite \(Lemma 6\): f = .+ exiles x = .+ over S = (∅|\{.+\}) \(level \d+\)\.$/.test(tl[0]) && tl[1] === 're-check ✓ · concrete check ✓' && tl[2] === 'As expected for this example.' && /^Definition 4\. /.test(tl[3])
        && +lvM === ex.level && nq.rows === +lvM + 1 && nq.partial === 'Level ' + lvM + ', not finished: the exile was found here.' && nq.cert && certRows > 0 && /^found at level \d+ · [\d,]+ orbits? · [\d,]+ tested · /.test(nq.stat)
        && /^level \d+ · re-check ✓ · concrete check ✓$/.test(certLine);
    }
    ok(ex.id + ': ' + (ex.verdict === 'closed' ? plural(ex.count) : '∞ orbits, an exile at level ' + ex.level) + ', as examples.js says; the levels shown; checks ✓; no " !"', good, { ms: timings[ex.id], text: nq.text, aria: nq.aria, stat: nq.stat, rows: nq.rows, shown: nq.shown, below: nq.below, details: nq.details, cert: nq.cert, certRows, certLine, live: nq.live, title: nq.title.replace(/\n/g, ' | ').slice(0, 300) });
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
    if (ex.id === 'go') {
      // Copy on the certificate: no exception
      const e0 = p.errors.length;
      const nCopy = await p.eval(`document.querySelectorAll('#satMore .cert button.copy').length`);
      await p.eval(`document.querySelectorAll('#satMore .cert button.copy').forEach(x => x.click()); 1`);
      await sleep(300);
      const after = await p.eval(`[...document.querySelectorAll('#satMore .cert button.copy')].map(x => x.textContent)`);
      ok('go: Copy on the certificate, no exception', nCopy >= 1 && p.errors.length === e0 && after.every(t => /^(Copy|Copied|select and copy)$/.test(t)), after);
      const notes = await p.eval(NOTES_CHECK);
      ok('go: no notes with the levels and the certificate shown (≤ 14 words a block)', notes.bad.length === 0, notes.bad);
      await p.screenshot(join(OUT, 'go-verdict.png'));
    }
    // a click on the answer runs nothing (the levels stay as they are)
    const w0 = await p.eval(`window.__workers`);
    await p.click('#satChip'); await sleep(100);
    const o = await nv();
    if (ex.id === 'del' || ex.id === 'se') ok(ex.id + ': a click on the answer runs nothing; the levels stay shown', o.shown && o.rows === nq.rows && o.state === nq.state && o.text === nq.text && (await p.eval(`window.__workers`)) === w0, { shown: o.shown, state: o.state });
  }
  if (ONLY.includes('light')) {
    ok('light: after every answer the calculator lists the orbits (found), one record each', !calcBad.length, calcBad);
    ok('light: the chips read "∞ orbits" on go, "2 orbits" on const and "5 orbits" on rho', chipTexts.go === '∞ orbits' && chipTexts.const === '2 orbits' && chipTexts.rho === '5 orbits', chipTexts);
  }

  // ------------------------------------------------------------------ shifter: to 551
  if (ONLY.includes('shifter')) {
    await p.viewport(1280, 900); await p.eval(`scrollTo(0, 0); 1`);
    await put('shifter');
    const n1 = await nv();
    ok('shifter: its text in the box, the panel idle, the » enabled', NV_IDLE(n1) && !n1.dis && n1.title === 'Run the naive saturation until a verdict, or ■ (Ctrl+Enter in the box)', n1.title);
    await p.click('#satChip');
    const t0 = Date.now(), smp = [];
    while (Date.now() - t0 < 60000) {
      const s = await p.eval(`({ stat: document.getElementById('satStat').textContent, live: document.getElementById('nvLive').textContent, v: document.getElementById('satChip').dataset.v, halt: !document.getElementById('satStop').hidden, haltT: document.getElementById('satStop').title,
        rows: document.getElementById('satMore').hidden ? 0 : document.querySelectorAll('#satMore table.compact tr:first-child .num').length })`);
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
    ok('shifter: 551 orbits (the count confirmed by brute force), 550 endomorphisms tested, no exile; as expected; the levels shown', n2.text === '551 orbits' && n2.shown && n2.v === 'closed' && n2.state === 'closed' && n2.rows === 9 && !n2.cert && /^closed at level 8 · 550 tested · /.test(n2.stat) && /by words of up to 7 letters \(level 8 adds nothing\)/.test(n2.title) && /\nAs expected for this example\.\n/.test(n2.title) && !n2.halt, { text: n2.text, stat: n2.stat, rows: n2.rows, title: n2.title });
    const liveVals = [...new Set(live.map(s => s.live))], liveEnd = await p.eval(`document.getElementById('nvLive').textContent`);
    const ariaStat = await p.eval(`document.getElementById('satStat').getAttribute('aria-live')`);
    ok('shifter: the status line is not live; #nvLive says "running" while the line ticks, then the chip\'s label', ariaStat === null && liveVals.length === 1 && liveVals[0] === 'Running the naive saturation' && liveEnd === 'Naive saturation: 551 orbits' && liveEnd === n2.aria, { ariaStat, liveVals, liveEnd });
    await p.screenshot(join(OUT, 'shifter-naive.png'));
    await put('se');
    ok('shifter: a new definition resets the panel (idle, line empty, levels hidden)', NV_IDLE(await nv()));
    // another chip during a run ends it
    await put('shifter');
    await p.click('#satChip'); await sleep(1500);
    const r0 = (await nv()).state;
    await chip('del'); await run();
    await sleep(1000);
    const r1 = await nv();
    ok('shifter: another chip during a run ends it, and only its own answer comes', r0 === 'run' && r1.text === '∞ orbits' && r1.state === 'exile', { r0, r1: r1.state, stat: r1.stat });
    // a run that a pick has started pauses after 4 s; » goes on without another pause
    await chip('shifter');
    const tP = Date.now();
    await p.waitFor(NV_STATE('stopped'), 8000).catch(() => {});
    const msP = Date.now() - tP, r2 = await nv();
    await p.click('#satChip');
    await p.waitFor(NV_ANSWERED, 60000).catch(() => {});
    const r3 = await nv();
    ok('shifter: started by its chip, it pauses after about 4 s, and » goes on to the end', msP > 3000 && msP < 5500 && r2.state === 'stopped' && /^Go on from level \d+$/.test(r2.title) && r3.text === '551 orbits', { msP, r2: r2.stat, r3: r3.stat });
  }

  // ------------------------------------------------------------------ stop: ■, then » goes on
  if (ONLY.includes('stop')) {
    await p.viewport(1280, 900); await p.eval(`scrollTo(0, 0); 1`);
    await put('shifter');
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
    // a slow run of the zoo is put aside while one looks at another k, and is there again after; the edits of the box are not lost
    await tab('zoo'); await lang('tunnel'); await setKTo(3); await settled(); await p.eval(`document.querySelector('#p-good .pname').click(); document.querySelector('#p-good .vchip').click(); 1`); await sleep(5500);
    const a0 = await nv(); await setKTo(2); await settled(); const a1 = await nv(); await lang('ends'); await settled(); await lang('tunnel'); await settled(); const a2 = await nv(); await setKTo(3); await sleep(900); const a3 = await nv(), a3p = await plate('good');
    const lv = x => +(/level (\d+)/.exec(x.stat) || [])[1]; await p.click('#satChip'); await sleep(1500); const a4 = await nv(); await p.click('#satStop'); await p.waitFor(NV_STATE('stopped'), 3000).catch(() => {}); const a5 = await nv();
    ok('stop: a slow run started by » is put aside when k or the language changes, and is back with them; » goes on', a0.v === 'run' && a1.text === '120 orbits' && a2.text === '120 orbits' && a3.state === 'stopped' && lv(a3) >= lv(a0) && lv(a3) > 0 && a3p.v === 'idle' && a3.rows > 0 && a4.v === 'run' && lv(a4) >= lv(a3) && a5.state === 'stopped', [a0, a1, a2, a3, a4, a5].map(x => x.text + ' ' + x.stat));
    // a run on an edit that was undone is not kept: no worker is left behind
    const live = () => p.eval(`window.__live`); await lang('meeting'); await settled(); await lang('tunnel'); await setKTo(3); await settled(); const L0 = await live();
    for (let i = 0; i < 2; i++) { await edit(); await p.click('#satChip'); await sleep(4600); await undo(); await setKTo(2); await settled(); await setKTo(3); await settled(); } const L1 = await live();
    ok('stop: a slow run on an edit that was undone ends when k changes', L1 <= L0, [L0, L1]);
    await edit(); await setKTo(2); await settled(); await setKTo(3); await settled(); const a6 = await nv(); await tab('own'); const a7 = await p.eval(`document.getElementById('own').textContent`); await tab('zoo');
    ok('stop: an edited one starts anew, and the edit is kept under Own', a6.state === 'idle' && /Tunnel, k = 3, edited/.test(a7), [a6.state, a7]);
    ok('stop: » goes on from there and ends at 551 orbits', fin && s3.text === '551 orbits' && /^closed at level 8 · 550 tested · /.test(s3.stat), s3.stat);
    await chip('se');
  }

  // ------------------------------------------------------------------ keys: Ctrl+Enter
  if (ONLY.includes('keys')) {
    await put('del');
    await ctrlEnter();
    let k = true; await p.waitFor(NV_ANSWERED, 30000).catch(() => { k = false; });
    const n = await nv();
    ok('keys: Ctrl+Enter in the box runs it (del: ∞ orbits)', k && n.text === '∞ orbits', n.text);
    await clear();
    const w0 = await p.eval(`window.__workers`);
    await ctrlEnter(); await sleep(300);
    const e = await nv();
    ok('keys: on an empty box Ctrl+Enter runs nothing; the » disabled with a title', NV_IDLE(e) && e.dis && e.title === 'Pick an example or type a definition first' && (await p.eval(`window.__workers`)) === w0, { dis: e.dis, title: e.title });
  }

  // ------------------------------------------------------------------ stale
  if (ONLY.includes('stale')) {
    await p.viewport(1280, 900); await p.eval(`scrollTo(0, 0); 1`);
    await tab('zoo');
    await p.click('#z-langs [data-id=hats]'); await p.eval(`(() => { const t = document.getElementById('z-k'); t.value = 3; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
    const i0 = await nv();
    await edit(); const a = await nv(); const opA = await opac(); await undo(); const a2 = await nv();
    ok('stale: Hats with k = 3 does not run by itself; an edit marks the idle panel stale; its » keeps its look and stays enabled (it runs the box); the undo clears the mark', NV_IDLE(i0) && a.stale && !a.dis && a.act === 'run' && opA[1] === 1 && !a2.stale, { i0: i0.state, a: [a.stale, a.dis, a.act], opA, a2: a2.stale });
    await chip('del');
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
    await clear();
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
    ok('aids: the rest of the word in gray at the caret, the menu\'s choice once open; none after Escape, when Tab completes nothing, inside a word or without focus',
      g1 === 'erator@1:true' && g2 === '' && g3 === 'rbit@1:true' && g4 === 'bject@1:true' && g5 === '' && g6 === '' && g7 === '' && g8 === 'orbit@0:true' && g9 === '', [g1, g2, g3, g4, g5, g6, g7, g8, g9]);
    // Tab goes through the page: past the box when it came in by Tab, or after Escape; a key typed, and it completes again
    const foc = () => p.eval(`document.activeElement.id || document.activeElement.closest('[id]').id`), atBox = async t => { await setBox(t); await p.eval(`(() => { document.activeElement.blur(); document.getElementById('b-clear').focus(); const t = document.getElementById('dsl'); t.setSelectionRange(t.value.length, t.value.length); document.getElementById('b-clear').focus(); return 1; })()`); };
    await atBox('orbit P 1\n'); await type('‹Tab›'); const f1 = await foc(), h1 = await gh(); await type('‹Tab›'); const f2 = await foc(), h2 = await p.eval(`document.getElementById('dsl').value`);
    await atBox('orbit P 1\n'); await type('‹Tab›gen'); const h3 = await gh(); await type('‹Tab›'); const f3 = await foc(), h4 = await p.eval(`document.getElementById('dsl').value`);
    await typed('o', 'orbit P 1\n'); await type('‹Tab›‹Escape›‹Tab›'); const f4 = await foc();
    ok('aids: Tab goes into the box and out of it; after a key it completes; after Escape it goes on', f1 === 'dsl' && h1 === '' && f2 !== 'dsl' && h2 === 'orbit P 1\n' && h3 === 'erator@1:true' && f3 === 'dsl' && h4 === 'orbit P 1\ngenerator ' && f4 !== 'dsl', [f1, h1, f2, h2, h3, f3, h4, f4]);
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
    for (const sel of ['#refs .ref:nth-of-type(3)', '#satCalc .cin label', '#satTitle', '#satChip', '#tab-random', '#examples .chip']) {
      const want = await p.eval(`document.querySelector('${sel}').title`), q = await at(sel);
      for (let i = 0; i < 6; i++) { await move({ x: q.x + i % 2, y: q.y }); await sleep(30); }
      const r = await p.eval(`(() => { const t = document.getElementById('gtip'), b = t.getBoundingClientRect(); return { text: t.hidden ? '' : t.textContent, native: document.querySelector('${sel}').title, inside: b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight }; })()`);
      if (sel.startsWith('#refs')) await p.screenshot(join(OUT, 'title.png'));
      await move({ x: 1270, y: 890 });
      const back = await p.eval(`document.getElementById('gtip').hidden && document.querySelector('${sel}').title`);
      if (!want || r.text !== want || r.native || !r.inside || back !== want) tb.push({ sel, want: want.slice(0, 60), r, back });
    }
    ok('titles: Theorem 5, word, the heading, the chip and the buttons show at once in the page\'s box, not the browser\'s, and get their title back', !tb.length, tb);
    ok('the word\'s placeholder is a word alone', (await p.eval(`document.getElementById('calcIn').placeholder`)) === 's e');
    await clear(); await sleep(50); await move(await at('#satChip')); await sleep(200);
    const dis = await tip(); await move({ x: 1270, y: 890 });
    ok('titles: the disabled » says why', dis === 'gtip: Pick an example or type a definition first', dis);
  }

  // ------------------------------------------------------------------ error
  if (ONLY.includes('error')) {
    await clear();
    await setBox('generator f_{a} =\n  p(a) -> p(a)\n');
    await run();
    const e = await nv();
    ok('error: a definition error: "!", a red status line, no "bug" line', e.v === 'error' && e.text === '!' && e.state === 'error' && /\berr\b/.test(e.statCls) && e.stat.length > 3 && e.title === e.stat && !/bug in the page/.test(e.title) && e.aria === 'Naive saturation: the definition has an error' && e.live === e.aria && !e.more, { stat: e.stat, title: e.title, aria: e.aria });
    await p.screenshot(join(OUT, 'error.png'));
    await p.eval(`(() => { const t = document.getElementById('dsl'); t.value += '# edited\\n'; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
    const e2 = await nv();
    ok('error: after an edit the "!" dims and a click runs the edit', e2.stale && e2.act === 'run' && /^The definition was edited since/.test(e2.title), e2.title);
    // an internal error: a worker that fails at once
    await p.eval(`window.__W = window.Worker; window.Worker = class { constructor() { setTimeout(() => this.onerror && this.onerror({ message: 'boom' }), 50); } postMessage() {} terminate() {} }; 1`);
    await chip('del');
    await run();
    await p.eval(`window.Worker = window.__W; 1`);
    const f = await nv();
    ok('error: an internal error says it is a bug in the page, not a verdict', f.text === '!' && /^internal: boom \(out of memory\?\)\na bug in the page, not a verdict$/.test(f.title) && f.aria === 'Naive saturation: error' && /\berr\b/.test(f.statCls), { title: f.title, aria: f.aria });
    await chip('se'); await run();
    const g = await nv();
    ok('error: the next example runs as usual', g.text === '4 orbits' && !/\berr\b/.test(g.statCls), g.text);
  }

  // ------------------------------------------------------------------ expect: a disagreement with examples.js
  if (ONLY.includes('expect')) {
    await p.eval(`Examples.find(e => e.id === 'const').count = 3; 1`);
    await chip('const'); await run();
    const a = await nv();
    await p.eval(`Examples.find(e => e.id === 'const').count = 2; Object.assign(Examples.find(e => e.id === 'swap'), { verdict: 'closed', count: 5 }); 1`);
    await chip('swap'); await run();
    const c = await nv();
    await p.eval(`Object.assign(Examples.find(e => e.id === 'swap'), { verdict: 'exile' }); delete Examples.find(e => e.id === 'swap').count; 1`);
    ok('expect: a count that differs from examples.js gives " !" and says what was expected', a.text === '2 orbits !' && a.title.split('\n')[1] === 'Expected for this example: 3 orbits; a bug in the page, not a verdict.', { text: a.text, title: a.title });
    ok('expect: a verdict that differs gives " !" and says what was expected', c.text === '∞ orbits !' && /\nExpected for this example: 5 orbits; a bug in the page, not a verdict\.\n/.test(c.title), { text: c.text, title: c.title.replace(/\n/g, ' | ') });
    await p.screenshot(join(OUT, 'expect-mismatch.png'));
    await chip('se');
  }

  // ------------------------------------------------------------------ dice
  if (ONLY.includes('dice')) {
    await tab('random');
    const setF = o => p.eval(`(() => { const o = ${JSON.stringify(o)}; for (const k in o) document.getElementById(k).value = o[k]; return 1; })()`);
    const at0 = await p.eval(`({ box: document.getElementById('dsl').value, idle: document.getElementById('satPanel').dataset.state === 'idle', row: [...document.querySelectorAll('#r-form > *')].map(e => (e.querySelector('input, select') || e).id).join() })`);
    ok('dice: the button and all settings are in one bar; the first example is there when the tab opens, not run', /^# random/.test(at0.box) && at0.idle && at0.row === 'r-draw,r-kind,r-orbits,r-dim,r-gens,r-supp,r-free,r-seed', at0);
    await setF({ 'r-seed': 43, 'r-kind': 'monoid' });
    await p.click('#r-draw');
    await sleep(300);
    const look = () => p.eval(`({ line: document.getElementById('dsl').value.split('\\n')[0], seed: document.getElementById('r-seed').value, title: document.getElementById('defTitle').textContent })`);
    const d1 = await look();
    let fin = true; await run(30000).catch(() => { fin = false; });
    let r = await nv();
    if (!fin) { await p.click('#satStop'); await p.waitFor(NV_STATE('stopped'), 3000).catch(() => {}); r = await nv(); }
    ok('dice: Draw fills the box and runs; the line, the title and the seed box name the same seed', /^# random (monoid|category), seed \d+\b/.test(d1.line) && d1.line.match(/seed (\d+)/)[1] === d1.seed && d1.title === 'Random, seed ' + d1.seed && +d1.seed >= 43, d1);
    ok('dice: the run answers (or ■ after 30 s stops it), with no comparison line', (fin ? ['closed', 'exile', 'open'].includes(r.v) && !/ !$/.test(r.text) && !/xpected/.test(r.title) && (r.v === 'closed' || r.v === 'open' || /re-check ✓ · concrete check ✓/.test(r.title)) : r.state === 'stopped'), { fin, text: r.text, stat: r.stat });
    await p.click('#r-draw'); await sleep(300); const d2 = await look();
    await setF({ 'r-seed': d1.seed }); await p.click('#r-draw'); await sleep(300); const d3 = await look();
    ok('dice: Draw again gives the next seed; the first seed typed back gives the first example', +d2.seed > +d1.seed && d3.line === d1.line && d3.seed === d1.seed, [d1.seed, d2.seed, d3.seed]);
    // Enter in a setting draws too
    await p.eval(`document.getElementById('r-seed').focus(); 1`); for (const type of ['keyDown', 'keyUp']) await p.send('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, ...(type === 'keyDown' ? { text: '\r' } : {}) });
    await sleep(300); const d4 = await look();
    ok('dice: Enter in a setting draws', +d4.seed > +d3.seed, d4.seed);
    // a failed draw (every setting 0) says so in the status line until the next action
    await run().catch(() => {});
    const keep = await p.eval(`(() => { const o = {}; for (const id of ['r-orbits', 'r-dim', 'r-gens', 'r-supp']) o[id] = document.getElementById(id).value; return o; })()`), boxWas = await p.eval(`document.getElementById('dsl').value`);
    await setF({ 'r-orbits': 0, 'r-dim': 0, 'r-gens': 0, 'r-supp': 0 });
    await p.eval(`document.getElementById('r-draw').click(); 1`);
    await sleep(300);
    ok('dice: a setting out of its range is refused by the browser, and nothing is drawn', (await p.eval(`document.querySelectorAll('#r-form input:invalid').length`)) === 4 && (await p.eval(`document.getElementById('dsl').value`)) === boxWas);
    await p.eval(`document.getElementById('r-form').noValidate = true; document.getElementById('r-draw').click(); document.getElementById('r-form').noValidate = false; 1`);
    await sleep(500);
    const df = await nv();
    ok('dice: a failed draw says so in the status line; the box keeps its text', /no usable draw in 400 seeds/.test(df.stat) && (await p.eval(`document.getElementById('dsl').value`)) === boxWas, df.stat);
    await p.viewport(400, 900); await p.eval(`document.getElementById('satPanel').scrollIntoView(); 1`); await sleep(200);
    await p.screenshot(join(OUT, 'dice-fail-400.png'));
    await p.viewport(1280, 900);
    await setF(keep); await p.eval(`scrollTo(0, 0); 1`);
    await p.click('#r-draw'); await sleep(300);
    const dn = await nv();
    ok('dice: the message goes at the next draw', !/no usable draw/.test(dn.stat), dn.stat);
  }

  // ------------------------------------------------------------------ open: minus8 stays in level 1; ■
  if (ONLY.includes('open')) {
    await clear();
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
      const back = await q.eval(`({ tab: document.querySelector('main').dataset.tab, dsl: document.getElementById('dsl').value, seed: document.getElementById('r-seed').value, kind: document.getElementById('r-kind').value, chips: [...document.querySelectorAll('#examples .chip.sel')].map(c => c.dataset.id).join(), workers: window.__workers })`);
      back.nv = await nv(q); back.errors = q.errors.slice();
      await q.close();
      return back;
    };
    await chip('go'); await run();
    await p.eval(`document.getElementById('r-seed').value = 9; document.getElementById('r-kind').value = 'cat'; 1`);
    const snap = await p.eval('window.__snap()');
    const back = await restore(snap);
    ok('hot: after an answer the tab, the text, its chip and the fields come back; nothing runs (2 s later: no worker, the panel idle)', back.dsl === (await p.eval(`document.getElementById('dsl').value`)) && back.tab === 'exiles' && back.seed === '9' && back.kind === 'cat' && back.chips === 'go' && back.workers === 0 && NV_IDLE(back.nv) && !back.errors.length, back);
    await edit();
    const snap3 = await p.eval('window.__snap()');
    const back3 = await restore(snap3);
    ok('hot: an edited box comes back edited, the panel stale and idle', back3.dsl.endsWith('# edited\n') && back3.chips === '' && back3.nv.stale && back3.nv.state === 'idle' && !back3.nv.dis && back3.workers === 0 && !back3.errors.length, { stale: back3.nv.stale, state: back3.nv.state });
    await undo();
    // the zoo: the language, k, the twin, the word, an edit
    await tab('zoo');
    await p.click('#z-langs [data-id=tunnel]'); await p.eval(`(() => { const t = document.getElementById('z-k'); t.value = 3; t.dispatchEvent(new Event('input', { bubbles: true })); const w = document.getElementById('z-word'); w.value = 'abc'; w.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('#p-bad .pname').click(); return 1; })()`);
    await run(); await edit();
    const zoo = q => q.eval(`({ tab: document.querySelector('main').dataset.tab, lang: document.querySelector('#z-langs .sel').dataset.id, k: document.getElementById('z-k').value, word: document.getElementById('z-word').value, sel: document.querySelector('.plate.sel').dataset.v, dsl: document.getElementById('dsl').value })`);
    const q = await b.newPage(); await q.viewport(1280, 900); await q.init(hotStub(JSON.parse(JSON.stringify(await p.eval('window.__snap()')))) + COUNT_WORKERS); await q.goto(URL_); await sleep(1500);
    const z1 = await zoo(p), z2 = await zoo(q), w2 = await q.eval(`window.__workers`), n2 = await nv(q);
    ok('hot: the zoo comes back at the same language, k, twin and word, with the edit; nothing runs', JSON.stringify(z1) === JSON.stringify(z2) && z2.lang === 'tunnel' && z2.k === '3' && z2.word === 'abc' && z2.sel === 'bad' && z2.dsl.endsWith('# edited\n') && w2 === 0 && n2.stale && !q.errors.length, { z2: { ...z2, dsl: z2.dsl.length }, w2, stale: n2.stale, errors: q.errors });
    // the version before the tabs (v 1) and nonsense: the page as at first
    for (const [name, d] of [['v 1', { v: 1, dsl: 'orbit p 1\n', f: { 'r-seed': '5' } }], ['nonsense', { v: 2, tab: 'x', z: { id: 'nope', k: 'z' }, runs: { good: 3, foo: {} } }]]) {
      const q2 = await b.newPage(); await q2.viewport(1280, 900); await q2.init(hotStub(d) + COUNT_WORKERS); await q2.goto(URL_); await sleep(500);
      const z3 = await zoo(q2); ok('hot: an old or broken state (' + name + ') opens the page as at first', z3.tab === 'zoo' && z3.lang === 'tunnel' && !q2.errors.length, { ...z3, dsl: z3.dsl.length, errors: q2.errors }); await q2.close();
    }
    await q.close(); await undo();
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
