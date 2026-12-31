// ui-screens.mjs — the screenshot matrix of design §6.10 for the page of round3.md (the naive saturation only), on any build.
//   node test/ui-screens.mjs [--build FILE] [--out DIR] [--widths 400,700,1280] [--states start,lru-verdict,...] [--themes none-light,none-dark] [--timeout S] [--contact]
// Defaults: --build dist/step-by-step.html, --out test/out/screens.
// States (default: start, tunnel, crossings, taxis, meeting, exiles, random, own, running, syntax):
//   start       the page as opened (Tunnel, k = 2; nothing runs)
//   tunnel      Tunnel, k = 3, the twin in the panels: an exile
//   crossings   Even crossings, k = 2: two automata of different shapes
//   taxis       Taxis, k = 2: only the part around the state of the word
//   meeting     Meeting: a twin without an automaton
//   exiles      [a := b] (id go): "∞ orbits", the levels and the certificate
//   random      a random example (seed 1), run
//   running     the shifter (MT26's, added to the chips) 3 s in (■ after the shots)
//   stopped     the shifter stopped by ■ 3 s in
//   stale       del by its chip, then the box edited: the answer dimmed
//   error       a definition error ("!", the red status line)
//   cleared     the tab Own, empty: the Syntax help is open
//   own         the tab Own with an edited example in it
//   syntax      the Syntax help open (the grammar, then the example)
// The states that run need the engine build; on a fixture build they are skipped.
// Themes: data-theme none / light / dark, each under prefers-color-scheme light and dark (six settings, named
//         <attr>-<media>, e.g. none-dark; --themes picks some of them). With --contact, one contact sheet per state and
//         width. Per shot: no sideways scroll, the theme's background, no exception or console error, the expected
//         panel state (data-state of #satPanel), its chip's text and no details in it. Per width: the step UI is gone, and the hot-state round trip (the text
//         and the fields come back; nothing runs). Writes {state}-{width}-{theme}.png (the relevant region in the
//         viewport), {state}-{width}-full.png (the whole page, none-light), report.json.
import { launch, hotStub } from './cdp.mjs';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const CALC = dirname(dirname(fileURLToPath(import.meta.url)));
const args = process.argv.slice(2);
const opt = (f, d) => { const i = args.indexOf(f); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const BUILD = resolve(opt('--build', join(CALC, 'dist', 'step-by-step.html')));
const OUT = resolve(opt('--out', join(CALC, 'test', 'out', 'screens')));
const WIDTHS = opt('--widths', '400,700,1280,1560').split(',').map(Number);
const HEIGHT = { 400: 900, 700: 1000, 1280: 900, 1560: 1000 };
const STATES = opt('--states', 'start,tunnel,crossings,taxis,meeting,exiles,random,own,running,syntax').split(',');
const THEME_NAMES = opt('--themes', '').split(',').filter(Boolean);
const CONTACT = args.includes('--contact');
const RUN_MS = 1000 * +opt('--timeout', '120');
const THEMES = [['none-light', 'light', null], ['none-dark', 'dark', null], ['light-light', 'light', 'light'], ['light-dark', 'dark', 'light'], ['dark-light', 'light', 'dark'], ['dark-dark', 'dark', 'dark']].filter(t => !THEME_NAMES.length || THEME_NAMES.includes(t[0]));
if (!existsSync(BUILD)) { console.error('no build at ' + BUILD + ' (run node build.mjs)'); process.exit(2); }
mkdirSync(OUT, { recursive: true });

const report = { build: BUILD, when: new Date().toISOString(), shots: [], hot: [], failures: [] };
const fail = (what, detail) => { report.failures.push({ what, detail }); console.log('FAIL ' + what + (detail ? '  ' + JSON.stringify(detail) : '')); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const COUNT_WORKERS = `window.__workers = 0; { const W0 = window.Worker; window.Worker = class extends W0 { constructor(...a) { super(...a); window.__workers++; } }; }`;
const STEP_UI = `['runPanel', 'runbar', 'tree', 'detail', 'verdict', 'b-next', 'b-prev', 'b-halt', 'progress', 'where', 'dock', 'o-time', 'b-run'].filter(id => document.getElementById(id))`;
const NV_ANSWERED = `!['idle', 'run'].includes(document.getElementById('satChip').dataset.v)`;
const NV_STATE = st => `document.getElementById('satPanel').dataset.state === '${st}'`;

const SHIFTER = createRequire(import.meta.url)('./mt26-examples.js').find(e => e.id === 'shifter');
const b = await launch({ dir: join(OUT, '..', 'chrome-screens') });
try {
  for (const w of WIDTHS) {
    const p = await b.newPage();
    await p.viewport(w, HEIGHT[w] || 900);
    await p.init(hotStub({}) + COUNT_WORKERS);
    await p.goto('file://' + BUILD);
    await p.waitFor(`document.getElementById('dsl').value.length > 0`, 30000);
    const fixture = await p.eval(`!!document.getElementById('src-fixtures')`);
    const gone = await p.eval(STEP_UI);
    if (gone.length) fail('step UI present at ' + w, gone);
    const addShifter = () => p.eval(`(() => { if (Examples.some(e => e.id === 'shifter')) return 1; Examples.push(${JSON.stringify(SHIFTER)}); document.getElementById('examples').insertAdjacentHTML('beforeend', '<button class="chip" type="button" data-id="shifter">shifter</button>'); return 1; })()`);
    const tab = id => p.eval(`document.getElementById('tab-${id}').click(); 1`);
    const answered = () => p.waitFor(NV_ANSWERED, RUN_MS);
    const loadEx = async id => { await tab('exiles'); await p.click(`#examples .chip[data-id="${id}"]`); await p.waitFor(`document.getElementById('dsl').value === Examples.find(e => e.id === ${JSON.stringify(id)}).dsl`, 10000); };
    const zoo = async (id, k, v = 'good') => { await tab('zoo'); await p.click(`#z-langs [data-id=${id}]`); if (k) await p.eval(`(() => { const t = document.getElementById('z-k'); t.value = ${k}; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`); await p.click('#p-' + v + ' .pname'); if (!fixture) { await answered(); await p.waitFor(`[...document.querySelectorAll('.plate .vchip')].every(c => c.dataset.v !== 'run')`, RUN_MS); } };
    for (const state of STATES) {
      const errs0 = p.errors.length;
      let region = 'body', expectNaive = null, expectChip = null, after = null;
      const engineOnly = ['tunnel', 'crossings', 'taxis', 'meeting', 'exiles', 'random', 'own', 'running', 'stopped', 'stale', 'error'].includes(state);
      if (fixture && engineOnly) { console.log('skip ' + state + ' at ' + w + ' px: engine build only'); continue; }
      try {
        if (state === 'start') {
          await p.goto('file://' + BUILD);
          await p.waitFor(`document.getElementById('dsl').value.length > 0`, 30000);
          await sleep(800);
          if (await p.eval(`window.__workers`)) fail('start ' + w + ': a worker was made on open');
          expectNaive = 'idle';
        } else if (state === 'tunnel') { await zoo('tunnel', 3, 'bad'); expectNaive = 'exile'; expectChip = '∞ orbits'; }
        else if (state === 'crossings') { await zoo('crossings', 2); expectNaive = 'closed'; expectChip = '148 orbits'; }
        else if (state === 'taxis') { await zoo('taxis', 2); expectNaive = 'closed'; expectChip = '24 orbits'; }
        else if (state === 'meeting') { await zoo('meeting'); expectNaive = 'closed'; expectChip = '16 orbits'; }
        else if (state === 'exiles') { await loadEx('go'); await answered(); expectNaive = 'exile'; expectChip = '∞ orbits'; }
        else if (state === 'random') {
          await tab('random'); await p.eval(`document.getElementById('r-seed').value = 1; 1`); await p.click('#r-draw'); await answered();
        } else if (state === 'running' || state === 'stopped') {
          await addShifter(); await loadEx('shifter'); await sleep(3000);
          expectNaive = 'run';
          const halt = async () => { if (await p.eval(NV_STATE('run'))) await p.click('#satStop'); await p.waitFor(NV_STATE('stopped'), 5000).catch(() => fail(state + ' ' + w + ': ■ not answered')); };
          if (state === 'stopped') { await halt(); expectNaive = 'stopped'; } else after = halt;
        } else if (state === 'stale') {
          await loadEx('del'); await answered();
          await p.eval(`(() => { const t = document.getElementById('dsl'); t.value += '# edited\\n'; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
          expectNaive = 'exile';
          if (!(await p.eval(`document.getElementById('satPanel').classList.contains('stale')`))) fail(state + ' ' + w + ': not marked stale');
        } else if (state === 'error') {
          await tab('own'); await p.click('#b-clear');
          await p.eval(`(() => { const t = document.getElementById('dsl'); t.value = 'generator f_{a} =\\n  p(a) -> p(a)\\n'; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
          await p.click('#satChip'); await answered();
          expectNaive = 'error';
        } else if (state === 'cleared') {
          await tab('own'); await p.click('#b-clear'); expectNaive = fixture ? null : 'idle';
        } else if (state === 'own') {
          await loadEx('del'); await answered();
          await p.eval(`(() => { const t = document.getElementById('dsl'); t.value += '# edited\\n'; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
          await loadEx('rho'); await tab('own'); await p.eval(`[...document.querySelectorAll('#own .chip')].slice(-2)[0].click(); document.getElementById('syntax').open = false; 1`); await answered(); expectNaive = 'exile'; expectChip = '∞ orbits';
        } else if (state === 'syntax') {
          await tab('exiles'); await p.eval(`document.getElementById('syntax').open = true; 1`);
          region = '#syntax';
          after = () => p.eval(`document.getElementById('syntax').open = false; 1`);
        }
      } catch (e) { fail(state + ' ' + w + ': ' + e.message.split('\n')[0]); }
      await sleep(250);
      const st = await p.eval(`({ naive: document.getElementById('satPanel').dataset.state, hidden: document.getElementById('satPanel').hidden, chip: document.getElementById('satChip').textContent, stat: document.getElementById('satStat').textContent, panels: document.querySelectorAll('.panel.naive').length,
        details: document.querySelectorAll('#satPanel details:not(.rep):not(#calcList)').length, levels: !document.getElementById('satMore').hidden })`);
      if (fixture && !st.hidden) fail(state + ' ' + w + ': the naive panel shows on a fixture build');
      if (!fixture && expectNaive && ![].concat(expectNaive).includes(st.naive)) fail(state + ' ' + w + ': the panel in state ' + st.naive + ', expected ' + expectNaive, st);
      if (st.panels !== 1) fail(state + ' ' + w + ': ' + st.panels + ' naive panels, expected 1', st);
      if (st.details) fail(state + ' ' + w + ': a details in the panel (the levels are not collapsed)', st);
      if (!fixture && expectChip && (st.chip !== expectChip || !st.levels)) fail(state + ' ' + w + ': the chip reads ' + st.chip + ', expected ' + expectChip + ', with the levels shown', st);
      await p.screenshot(join(OUT, `${state}-${w}-full.png`), { full: true });
      for (const [name, media, attr] of THEMES) {
        await p.colorScheme(media); await p.theme(attr);
        await p.eval(`(() => { const e = document.querySelector(${JSON.stringify(region)}); if (e) e.scrollIntoView({ block: 'start' }); return 1; })()`);
        await sleep(150);
        const o = await p.overflow();
        const bg = await p.eval(`getComputedStyle(document.body).backgroundColor`);
        const dark = (attr || media) === 'dark';
        const themeOk = dark ? bg === 'rgb(18, 22, 29)' : bg === 'rgb(243, 245, 248)';
        const file = join(OUT, `${state}-${w}-${name}.png`);
        await p.screenshot(file);
        const errs = p.errors.slice(errs0);
        report.shots.push({ state, width: w, theme: name, file, overflow: o, themeOk, status: st, errors: errs });
        if (!o.ok) fail(`${state} ${w} ${name}: sideways scroll`, o);
        if (!themeOk) fail(`${state} ${w} ${name}: background ${bg}`);
        if (errs.length) fail(`${state} ${w} ${name}: console`, errs);
      }
      await p.colorScheme(''); await p.theme(null);
      if (after) await after();
      if (CONTACT) {
        const imgs = THEMES.map(([name]) => '<figure><figcaption>' + name + '</figcaption><img src="file://' + join(OUT, `${state}-${w}-${name}.png`) + '"></figure>').join('');
        const html = join(OUT, `contact-${state}-${w}.html`);
        writeFileSync(html, '<!DOCTYPE html><html><body style="margin:0;background:#888;font:14px sans-serif"><div style="display:grid;grid-template-columns:repeat(' + (w >= 1280 ? 2 : 3) + ', ' + w + 'px);gap:6px;padding:6px">' + imgs.replace(/<figure>/g, '<figure style="margin:0">').replace(/<figcaption>/g, '<figcaption style="color:#fff;padding:2px">') + '</div></body></html>');
        const cs = await b.newPage();
        const cols = w >= 1280 ? 2 : 3, rowsN = Math.ceil(THEMES.length / cols);
        await cs.viewport(cols * (w + 6) + 6, rowsN * ((HEIGHT[w] || 900) + 28) + 6);
        await cs.goto('file://' + html);
        await sleep(300);
        await cs.screenshot(join(OUT, `contact-${state}-${w}.png`));
        await cs.close();
      }
      console.log('ok   ' + state + ' at ' + w + ' px · ' + st.naive + (st.chip ? ' · ' + st.chip : '') + (st.stat ? ' · ' + st.stat : ''));
    }
    // the hot round trip: the text, its chip and the fields come back; nothing runs (also after an answer)
    try {
      await loadEx('del');
      if (!fixture) await answered();
      await p.eval(`document.getElementById('r-seed').value = 11; 1`);
      const snap = await p.eval('window.__snap()');
      const q = await b.newPage();
      await q.viewport(w, HEIGHT[w] || 900);
      await q.init(hotStub(snap) + COUNT_WORKERS);
      await q.goto('file://' + BUILD);
      await sleep(1500);
      const back = await q.eval(`({ dsl: document.getElementById('dsl').value, seed: document.getElementById('r-seed').value, chips: [...document.querySelectorAll('#examples .chip.sel')].map(c => c.dataset.id).join(), naive: document.getElementById('satPanel').dataset.state, workers: window.__workers })`);
      const ok = back.dsl === snap.runs.exiles.src && back.seed === '11' && back.chips === 'del' && back.naive === 'idle' && back.workers === 0;
      report.hot.push({ width: w, ok, back, errors: q.errors });
      if (!ok) fail('hot round trip at ' + w, back); else console.log('ok   hot round trip at ' + w + ' px');
      if (q.errors.length) fail('hot round trip console at ' + w, q.errors);
      await q.close();
    } catch (e) { fail('hot round trip at ' + w + ': ' + e.message.split('\n')[0]); }
    await p.close();
  }
} finally {
  await b.close();
  writeFileSync(join(OUT, 'report.json'), JSON.stringify(report, null, 1));
}
console.log(report.shots.length + ' screenshots, ' + report.failures.length + ' failures; ' + OUT);
process.exit(report.failures.length ? 1 : 0);
