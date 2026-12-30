// ui-smoke.mjs — the page in headless Chrome, on the fixture build (the page without the engine modules;
// design-minimal.md §11, round3.md: the naive saturation only).
//   node test/ui-smoke.mjs --out ABSOLUTE_DIR [--keep]
// Builds the fixture build into DIR (default calc/scratch/ui/smoke), opens it as file:// (so --out must be absolute),
// and checks: the head order; the step UI is gone (no steps, run bar, verdict chip, dock, per-step pause or batch);
// nothing runs on open (no worker is made); boot: the default example in the box, its chip selected; the naive panel
// hidden (fixture build: nothing is computed); the chips (titles that do not mention the proof's run, none
// dashed; a click fills the box and selects that chip alone, and starts nothing; an edit unselects it, an
// undo selects it again); the dice disabled; Options (the random settings only); the Syntax help (closed by default;
// open (round 3b): the legend, then the grammar, its keywords and its optional parts marked, gray in both themes; the
// remarks below their productions at 400 and 1280 px and beside them at 700 px; nothing scrolls sideways at 400, 700
// and 1280 px, the example fits its box but at 400 px; no notes outside it); the panel has no details but the
// calculator's list of orbits (the levels are not
// collapsed); Clear; no notes on the page (word counts); no sideways scroll at 400, 700 and 1280 px in four theme
// settings; the hot-state round trip (nothing runs after it); no console errors.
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

// visible text blocks with more words than allowed (14), outside closed details, the definition box, pre, tables,
// certificates and the Syntax help (the one sanctioned reference, round2.md §2)
export const NOTES_CHECK = `(() => {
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
  for (const [b, s] of texts) {
    n++;
    const k = words(s);
    if (k > 14) bad.push(k + ' words: ' + s.replace(/\\s+/g, ' ').trim().slice(0, 120));
  }
  return { blocks: n, bad };
})()`;
// the proof's run is not on the page (round3.md): none of its elements
export const STEP_UI = `['runPanel', 'runbar', 'tree', 'detail', 'verdict', 'b-next', 'b-prev', 'b-halt', 'progress', 'where', 'ladder', 'dock', 'dock-next', 'dock-stop', 'o-time', 'b-run', 'b-stop', 'b-count', 'b-time', 'b-table', 'b-msg', 'tlPanel']
  .filter(id => document.getElementById(id)).concat([...document.querySelectorAll('.runbar, .tree, .sp, .detail, .dock, .progress')].map(e => '.' + e.className))`;
// counts the workers the page makes (nothing may run on open)
const COUNT_WORKERS = `window.__workers = 0; { const W0 = window.Worker; window.Worker = class extends W0 { constructor(...a) { super(...a); window.__workers++; } }; }`;

const b = await launch({ dir: join(OUT, 'chrome') });
let p;
const ds = sel => `document.querySelector(${JSON.stringify(sel)})`;
const exDsl = id => p.eval(`Examples.find(e => e.id === ${JSON.stringify(id)}).dsl`);
const selChips = () => p.eval(`[...document.querySelectorAll('#examples .chip.sel')].map(c => c.dataset.id).join()`);
async function chip(id) { await p.click(`#examples .chip[data-id="${id}"]`); }

try {
  p = await b.newPage();
  await p.viewport(1280, 900);
  await p.init(hotStub({}) + COUNT_WORKERS);
  await p.goto(URL_);

  // ---- the head: <title> first, the claude:search meta right after it
  ok('head: <title> first ("How many orbits?"), then the claude:search meta', await p.eval(`document.head.firstElementChild.tagName === 'TITLE' && document.title === 'How many orbits?' && document.head.firstElementChild.nextElementSibling.getAttribute('name') === 'claude:search'`));
  ok('the heading reads "How many orbits?"', await p.eval(`document.getElementById('inTitle').textContent === 'How many orbits?'`));
  ok('the panel has no details but the calculator\'s list of orbits: the levels and the certificate are not collapsed (round 3b, round 4)', await p.eval(`[...document.querySelectorAll('#satPanel details')].every(d => d.id === 'calcList') && document.getElementById('satMore').tagName === 'DIV'`));

  // ---- the step UI is gone
  const gone = await p.eval(STEP_UI);
  ok('the proof\'s run is not on the page: no steps, run bar, verdict chip, progress line, dock, per-step pause or batch', gone.length === 0, gone);

  // ---- boot: the default example in the box, nothing runs
  await sleep(1500);
  ok('boot: the zoo at Tunnel, k = 2, its good automaton in the box', await p.eval(`document.querySelector('main').dataset.tab === 'zoo' && document.querySelector('#z-langs .sel').dataset.id === 'tunnel' && document.getElementById('z-k').value === '2' && document.getElementById('dsl').value === Zoo.diagram('tunnel', true, 2).dsl`));
  ok('boot: nothing runs on open (no worker made, 1.5 s later)', (await p.eval(`window.__workers`)) === 0, await p.eval(`window.__workers`));
  ok('the naive panel is hidden on the fixture build (one panel)', await p.eval(`document.getElementById('satPanel').hidden && !document.getElementById('satPanel').offsetParent && document.querySelectorAll('.panel.naive').length === 1`));
  ok('the fixture build says so in the refs line', await p.eval(`/fixture build/.test(document.getElementById('refs').textContent)`));
  const notes0 = await p.eval(NOTES_CHECK);
  ok('no notes on the start page (≤ 14 words a block)', notes0.bad.length === 0 && notes0.blocks > 10, notes0.bad.length ? notes0.bad : notes0.blocks + ' blocks');
  ok('Theorem 5\'s title says why the naive saturation ends', await p.eval(`(() => { const r = [...document.querySelectorAll('#refs .ref')].find(e => e.textContent === 'Theorem 5'); return !!r && !/runs its proof|recursion/.test(r.title) && /naive saturation/.test(r.title); })()`));
  await p.screenshot(join(SHOTS, 'boot-1280.png'));

  // ---- the settings of the dice are beside its button
  await p.click('#tab-random');
  const opts = await p.eval(`[...document.querySelectorAll('#v-random input, #v-random select, #v-random button')].map(e => e.id)`);
  ok('Random: one bar with the button and its settings', opts.join() === 'r-draw,r-kind,r-orbits,r-dim,r-gens,r-supp,r-free,r-seed' && await p.eval(`!document.getElementById('v-random').hidden && document.getElementById('v-zoo').hidden`), opts);
  await p.click('#tab-exiles');

  // ---- the Syntax help (round 3b: the grammar)
  {
    const closed = await p.eval(`!document.getElementById('syntax').open`);
    await p.viewport(400, 900);
    await p.eval(`document.getElementById('syntax').open = true; document.getElementById('syntax').scrollIntoView(); 1`);
    await sleep(150);
    const syn = await p.eval(`(() => { const s = document.getElementById('syntax'), dl = s.querySelector('dl.bnf');
      const lit = [...dl.querySelectorAll('dt')].map(dt => { const c = dt.cloneNode(true); c.querySelectorAll('var, .sr').forEach(v => v.replaceWith(' ')); return c.textContent; }).join(' ')
        + ' ' + [...dl.querySelectorAll('dd code')].map(c => c.textContent).join(' ');
      const opts = [...dl.querySelectorAll('.opt')];
      return { key: (s.querySelector('.body > p.key') || {}).textContent, keyFirst: s.querySelector('.body').firstElementChild.className === 'key', dts: dl.querySelectorAll('dt').length, dds: dl.querySelectorAll('dd').length,
        vis: !!dl.offsetParent, bullets: s.querySelectorAll('ul.syn').length, maxtime: /max-time|per step/.test(s.textContent),
        missing: ['orbit', 'object', 'generator', 'mod', 'not', 'and', 'or', 'triv', 'sym', 'gens'].filter(k => !new RegExp('(^|[^\\\\w])' + k + '($|[^\\\\w])').test(lit)),
        opts: opts.length, unmarked: opts.filter(o => o.title !== 'optional' || !o.querySelector('.sr') || o.querySelector('.sr').textContent.trim() !== '(optional)').length,
        varsItalic: [...dl.querySelectorAll('dt var')].every(v => getComputedStyle(v).fontStyle === 'italic'), litUpright: getComputedStyle(dl.querySelector('dt .ln')).fontStyle === 'normal',
        remarkColor: getComputedStyle(dl.querySelector('dd')).color === getComputedStyle(document.body).color, preAfter: !!dl.nextElementSibling && dl.nextElementSibling.matches('pre.syntax') }; })()`);
    const o = await p.overflow();
    const notesS = await p.eval(NOTES_CHECK);
    ok('Syntax: closed by default; open: the legend first, then 7 productions with remarks and the example; no bullets, no max-time; no notes outside it', closed && syn.key === 'gray = optional, italic = fill in, … = more of the same' && syn.keyFirst && syn.dts === 7 && syn.dds === 7 && syn.vis && !syn.bullets && !syn.maxtime && syn.preAfter && notesS.bad.length === 0, { closed, syn, notes: notesS.bad });
    ok('Syntax: every keyword (orbit, object, generator, mod, not, and, or, triv, sym, gens) is in the grammar as literal text', !syn.missing.length, syn.missing);
    ok('Syntax: 7 optional parts, each titled "optional" with "(optional)" for screen readers; placeholders italic, literal text upright; remarks in the text colour', syn.opts === 7 && !syn.unmarked && syn.varsItalic && syn.litUpright && syn.remarkColor, syn);
    await p.screenshot(join(SHOTS, 'syntax-400.png'));
    // gray: the optional parts against the literal text and the page, legible in both themes (contrast ≥ 4.5 on the panel)
    const contrast = await p.eval(`(() => {
      const rgb = c => c.match(/\\d+(\\.\\d+)?/g).slice(0, 3).map(Number), lum = c => { const [r, g, b] = rgb(c).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
      const out = {};
      for (const t of ['light', 'dark']) {
        document.documentElement.setAttribute('data-theme', t);
        const opt = getComputedStyle(document.querySelector('#syntax dt .opt')).color, lit = getComputedStyle(document.querySelector('#syntax dt .ln')).color, bg = getComputedStyle(document.getElementById('inPanel')).backgroundColor;
        out[t] = { onPanel: +ratio(opt, bg).toFixed(2), vsLiteral: +ratio(opt, lit).toFixed(2), grayer: opt !== lit };
      }
      document.documentElement.removeAttribute('data-theme');
      return out; })()`);
    ok('Syntax: the gray of the optional parts is legible in light and dark (≥ 4.5 : 1 on the panel) and differs from the literal text', ['light', 'dark'].every(t => contrast[t].onPanel >= 4.5 && contrast[t].grayer && contrast[t].vsLiteral >= 1.8), contrast);
    // the field colours (2026-12-19): a placeholder outside the optional parts has its field's colour, the same in the
    // production and the remark, not gray and not the text colour; distinct fields differ within one entry; optional
    // ones gray; legible in both themes (≥ 4.5 : 1 on the panel)
    const fc = await p.eval(`(() => {
      const rgb = c => c.match(/\\d+(\\.\\d+)?/g).slice(0, 3).map(Number), lum = c => { const [r, g, b] = rgb(c).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
      const out = {};
      for (const t of ['light', 'dark']) {
        document.documentElement.setAttribute('data-theme', t);
        const bg = getComputedStyle(document.getElementById('inPanel')).backgroundColor, ink = getComputedStyle(document.body).color;
        const gray = getComputedStyle(document.querySelector('#syntax dt .opt')).color, bad = [];
        const dts = [...document.querySelectorAll('#syntax dl.bnf dt')];
        dts.forEach(dt => {
          const field = new Map();
          for (const v of [...dt.querySelectorAll('var'), ...dt.nextElementSibling.querySelectorAll('var')]) {
            const c = getComputedStyle(v).color, w = v.textContent === 'b' ? 'a' : v.textContent;
            if (v.closest('.opt') || v.classList.contains('v-opt')) { if (c !== gray) bad.push(t + ': optional ' + w + ' not gray'); continue; }
            if (c === gray || c === ink) bad.push(t + ': ' + w + ' uncoloured');
            if (ratio(c, bg) < 4.5) bad.push(t + ': ' + w + ' contrast ' + ratio(c, bg).toFixed(2));
            if (field.has(w) && field.get(w) !== c) bad.push(t + ': ' + w + ' in two colours');
            field.set(w, c);
          }
          const cs = [...field.values()];
          if (new Set(cs).size !== cs.length) bad.push(t + ': two fields share a colour in ' + dt.textContent.trim().slice(0, 20));
        });
        out[t] = bad;
      }
      document.documentElement.removeAttribute('data-theme');
      return out; })()`);
    ok('Syntax: one colour per field (production and remark alike), distinct within an entry, legible in both themes; optional ones gray', !fc.light.length && !fc.dark.length, fc);
    // nothing scrolls sideways at 400, 700 and 1280 px (the page, the grammar, its lines; the example too, but at 400 px,
    // where its 47-character generator line scrolls in its own box (round 4)); the remarks below
    // their productions in a narrow box (400 and 1280 px: the left column) and beside them in a wide one (700 px)
    const lay = [];
    for (const w of [400, 700, 1280]) {
      await p.viewport(w, 900); await sleep(120);
      const r = await p.eval(`(() => { const dl = document.querySelector('#syntax dl.bnf'), pre = document.querySelector('#syntax pre.syntax');
        const dts = [...dl.querySelectorAll('dt')], dds = [...dl.querySelectorAll('dd')];
        return { w: ${w}, box: Math.round(document.querySelector('#syntax > .body').getBoundingClientRect().width),
          wide: [dl, ...(${w} > 400 ? [pre] : []), ...dl.querySelectorAll('dt, dd, .ln')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.tagName + ' ' + e.textContent.slice(0, 30)),
          beside: dts.every((dt, i) => dds[i].getBoundingClientRect().left > dt.getBoundingClientRect().left + 100 && Math.abs(dds[i].getBoundingClientRect().top - dt.getBoundingClientRect().top) < 10),
          below: dts.every((dt, i) => dds[i].getBoundingClientRect().top >= dt.getBoundingClientRect().bottom - 1) }; })()`);
      r.page = (await p.overflow()).ok;
      lay.push(r);
    }
    ok('Syntax: nothing scrolls sideways at 400, 700 and 1280 px (page, grammar, lines; the example but at 400 px)', lay.every(x => x.page && !x.wide.length), lay);
    ok('Syntax: the remarks below their productions in a narrow box (at 400 and 1280 px), beside them in one of 560 px or more (at 700 px)', lay.every(x => x.box < 560 ? x.below : x.beside) && lay[0].below && lay[1].beside, lay.map(x => ({ w: x.w, box: x.box, below: x.below, beside: x.beside })));
    await p.eval(`document.getElementById('syntax').open = false; scrollTo(0, 0); 1`);
    await p.viewport(1280, 900);
  }

  // ---- chips
  const chips = await p.eval(`[...document.querySelectorAll('#examples .chip')].map(c => ({ id: c.dataset.id, title: c.title, label: c.textContent, heavy: c.classList.contains('heavy') }))`);
  ok('the chips: each with a title and a label, none dashed', chips.length === await p.eval('Examples.length') && chips.every(c => c.title.trim() && c.label.trim() && !c.heavy), chips.map(c => c.label).join(' | '));
  const proofHovers = chips.filter(c => /proof|the page|stops open|\bmin\b/.test(c.title));
  ok('no chip title mentions the proof\'s run; each gives the expected answer', !proofHovers.length && chips.every(c => /Orbit-finite, [\d,]+ orbits?\b|An exile\b/.test(c.title)), proofHovers.map(c => c.id + ': ' + c.title));
  ok('the dice is disabled on the fixture build, with a title', await p.eval(`document.getElementById('r-draw').disabled && /engine build/.test(document.getElementById('r-draw').title)`));
  const badC = [];
  for (const c of chips) {
    await chip(c.id);
    const r = await p.eval(`({ sel: [...document.querySelectorAll('#examples .chip.sel')].map(c => c.dataset.id).join(), dsl: document.getElementById('dsl').value })`);
    if (r.sel !== c.id || r.dsl !== await exDsl(c.id)) badC.push(c.id + ': ' + r.sel);
  }
  ok('each chip fills the box with its example and is the only one selected', !badC.length, badC);
  ok('… and no chip starts anything (no worker made)', (await p.eval(`window.__workers`)) === 0);
  await chip('go');
  // an edit unselects the chip; the undo selects it again
  const edit = await p.eval(`(() => { const t = document.getElementById('dsl'); const v0 = t.value; t.value = v0 + 'orbit q 1\\n'; t.dispatchEvent(new Event('input', { bubbles: true }));
    const a = document.querySelectorAll('#examples .chip.sel').length;
    t.value = v0; t.dispatchEvent(new Event('input', { bubbles: true }));
    return { a, b: [...document.querySelectorAll('#examples .chip.sel')].map(c => c.dataset.id).join() }; })()`);
  ok('an edit unselects the chip; restoring the text selects it again', edit.a === 0 && edit.b === 'go', edit);
  // Ctrl+Enter in the box: nothing to run on the fixture build, and no error
  await p.eval(`(() => { const t = document.getElementById('dsl'); t.focus(); t.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true })); return 1; })()`);
  await sleep(200);
  ok('Ctrl+Enter on the fixture build starts nothing', (await p.eval(`window.__workers`)) === 0);

  // ---- Clear, in the tab Own
  const setBox0 = () => p.eval(`(() => { const t = document.getElementById('dsl'); t.value = 'orbit p 1\\norbit q 1\\n'; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
  await p.click('#tab-own'); await setBox0(); await p.click('#b-clear');
  await sleep(200);
  const cl = await p.eval(`({ dsl: document.getElementById('dsl').value, gutter: document.getElementById('gutter').textContent, sel: document.querySelectorAll('#examples .chip.sel').length })`);
  ok('Clear: an empty box, no chip selected', cl.dsl === '' && cl.gutter === '1\n…' && cl.sel === 0, cl);
  {
    await p.eval(`(() => { const t = document.getElementById('dsl'); t.value = 'orbit p 1\\ngenerator f_{a} =\\n  p(a) -> p(a)\\n  p(x'; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
    const typed = await p.eval(`document.getElementById('dsl').value`);
    const snapC = await p.eval(`window.__snap()`);
    const p3 = await b.newPage(); await p3.viewport(1280, 900); await p3.init(hotStub(snapC) + COUNT_WORKERS); await p3.goto(URL_); await sleep(1200);
    const back3 = await p3.eval(`({ dsl: document.getElementById('dsl').value, chips: document.querySelectorAll('#examples .chip.sel').length, workers: window.__workers })`);
    ok('after Clear and typing, a reload keeps the typed text and runs nothing', back3.dsl === typed && back3.chips === 0 && back3.workers === 0, back3);
    await p3.close();
  }
  await p.click('#tab-exiles');
  await p.eval(`(() => { const t = document.getElementById('dsl'); t.value = Examples.find(e => e.id === 'del').dsl; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
  ok('typing an example\'s text selects its chip', await p.eval(`document.querySelector('#examples .chip.sel').dataset.id === 'del'`));

  // ---- widths and themes
  for (const tab of ['zoo', 'exiles', 'random', 'own']) for (const w of [400, 700, 1280, 1560]) {
    await p.viewport(w, 900);
    await p.eval(`document.getElementById('tab-${tab}').click(); scrollTo(0, 0); 1`); await sleep(200);
    for (const [media, theme] of [['light', null], ['dark', null], ['dark', 'light'], ['light', 'dark']]) {
      await p.colorScheme(media); await p.theme(theme);
      await sleep(120);
      const o = await p.overflow();
      const tag = (theme ? theme : 'none-' + media);
      ok(tab + ': no sideways scroll at ' + w + ' px, ' + tag, o.ok, o.ok ? o.scrollWidth + ' ≤ ' + o.clientWidth : o);
      const bg = await p.eval(`getComputedStyle(document.body).backgroundColor`);
      const dark = (theme || media) === 'dark';
      ok(tab + ': theme ' + tag + ' at ' + w + ' px reads ' + (dark ? 'dark' : 'light'), dark ? bg === 'rgb(18, 22, 29)' : bg === 'rgb(243, 245, 248)', bg);
      if (w !== 1280 || tag === 'none-light' || tag === 'dark') await p.screenshot(join(SHOTS, tab + '-' + w + '-' + tag + '.png'), { full: w === 400 && tag === 'none-light' });
    }
    await p.colorScheme(''); await p.theme(null);
  }

  // ---- hot state round trip: the box, the chip and the fields come back; nothing runs
  await p.viewport(1280, 900);
  await p.click('#tab-exiles');
  await chip('thetaJ');
  await p.eval(`document.getElementById('r-seed').value = 7; document.getElementById('r-kind').value = 'cat'; scrollTo(0, 0); 1`);
  const snap = await p.eval(`window.__snap()`);
  ok('snapshot taken: the text and the fields, no run', snap && snap.v === 2 && snap.tab === 'exiles' && snap.runs.exiles.src === await exDsl('thetaJ') && snap.f['r-seed'] === '7' && snap.z.id === 'tunnel', snap && { tab: snap.tab, z: snap.z, f: snap.f });
  const p2 = await b.newPage();
  await p2.viewport(1280, 900);
  await p2.init(hotStub(snap) + COUNT_WORKERS);
  await p2.goto(URL_);
  await sleep(1200);
  const back = await p2.eval(`({ dsl: document.getElementById('dsl').value, seed: document.getElementById('r-seed').value, kind: document.getElementById('r-kind').value, chips: [...document.querySelectorAll('#examples .chip.sel')].map(c => c.dataset.id).join(), workers: window.__workers })`);
  ok('hot round trip: the text, its chip and the fields; nothing runs', back.dsl === snap.runs.exiles.src && back.seed === '7' && back.kind === 'cat' && back.chips === 'thetaJ' && back.workers === 0, back);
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
