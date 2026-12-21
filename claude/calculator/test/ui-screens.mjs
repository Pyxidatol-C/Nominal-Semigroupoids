// ui-screens.mjs — the screenshot matrix of design §6.10 for the page of round3.md (the naive saturation only), on any build.
//   node test/ui-screens.mjs [--build FILE] [--out DIR] [--widths 400,700,1280] [--states start,se-verdict,...] [--themes none-light,none-dark] [--timeout S] [--contact]
// Defaults: --build dist/step-by-step.html, --out test/out/screens.
// States (default: start, se-verdict, tab-verdict, shifter-naive, naive-running, syntax):
//   start          the page as opened (the default example in the box, the panel idle; nothing runs)
//   se-verdict     se by »: closed, "4 orbits", the levels (always shown, round 3b)
//   tab-verdict    tab by »: a trap, "∞ orbits", the levels and the certificate
//   shifter-naive  the shifter by »: "551 orbits" after about 10 s, the levels
//   naive-running  the shifter 3 s in (■ after the shots)
//   stopped        the shifter stopped by ■ 3 s in
//   stale          del by », then the box edited: the answer dimmed
//   error          a definition error ("!", the red status line)
//   cleared        after Clear
//   syntax         the Syntax help open (the grammar, then the example)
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

const CALC = dirname(dirname(fileURLToPath(import.meta.url)));
const args = process.argv.slice(2);
const opt = (f, d) => { const i = args.indexOf(f); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const BUILD = resolve(opt('--build', join(CALC, 'dist', 'step-by-step.html')));
const OUT = resolve(opt('--out', join(CALC, 'test', 'out', 'screens')));
const WIDTHS = opt('--widths', '400,700,1280').split(',').map(Number);
const HEIGHT = { 400: 900, 700: 1000, 1280: 900 };
const STATES = opt('--states', 'start,se-verdict,tab-verdict,shifter-naive,naive-running,syntax').split(',');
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
    const loadEx = async id => { await p.click(`#examples .chip[data-id="${id}"]`); await p.waitFor(`document.getElementById('dsl').value === Examples.find(e => e.id === ${JSON.stringify(id)}).dsl`, 10000); };
    const run = async () => { await p.click('#satChip'); await p.waitFor(NV_ANSWERED, RUN_MS); };
    const wide = w >= 980;
    for (const state of STATES) {
      const errs0 = p.errors.length;
      let region = wide ? 'main' : '#satPanel', expectNaive = null, expectChip = null, after = null;
      const engineOnly = ['se-verdict', 'tab-verdict', 'shifter-naive', 'naive-running', 'stopped', 'stale', 'error'].includes(state);
      if (fixture && engineOnly) { console.log('skip ' + state + ' at ' + w + ' px: engine build only'); continue; }
      try {
        if (state === 'start') {
          await p.goto('file://' + BUILD);
          await p.waitFor(`document.getElementById('dsl').value.length > 0`, 30000);
          await sleep(1500);
          if (await p.eval(`window.__workers`)) fail('start ' + w + ': a worker was made on open');
          region = 'main'; expectNaive = 'idle';
        } else if (state === 'se-verdict') {
          await loadEx('se'); await run();
          expectNaive = 'closed'; expectChip = '4 orbits';
        } else if (state === 'tab-verdict') {
          await loadEx('tab'); await run();
          expectNaive = ['trap', 'leak']; expectChip = '∞ orbits';
        } else if (state === 'shifter-naive') {
          await loadEx('shifter'); await run();
          expectNaive = 'closed'; expectChip = '551 orbits';
        } else if (state === 'naive-running' || state === 'stopped') {
          await loadEx('shifter'); await p.click('#satChip'); await sleep(3000);
          expectNaive = 'run';
          if (state === 'stopped') { await p.click('#satStop'); await p.waitFor(NV_STATE('stopped'), 5000).catch(() => fail(state + ' ' + w + ': ■ not answered')); expectNaive = 'stopped'; }
          else after = async () => { await p.click('#satStop'); await p.waitFor(NV_STATE('stopped'), 5000).catch(() => fail(state + ' ' + w + ': ■ not answered')); };
        } else if (state === 'stale') {
          await loadEx('del'); await run();
          await p.eval(`(() => { const t = document.getElementById('dsl'); t.value += '# edited\\n'; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
          expectNaive = ['trap', 'leak'];
          if (!(await p.eval(`document.getElementById('satPanel').classList.contains('stale')`))) fail(state + ' ' + w + ': not marked stale');
        } else if (state === 'error') {
          await p.eval(`(() => { const t = document.getElementById('dsl'); t.value = 'generator f_{a} =\\n  p(a) -> p(a)\\n'; t.dispatchEvent(new Event('input', { bubbles: true })); return 1; })()`);
          await run();
          expectNaive = 'error';
        } else if (state === 'cleared') {
          await loadEx('se');
          await p.eval(`document.getElementById('b-clear').click(); 1`);
          region = '#inPanel'; expectNaive = fixture ? null : 'idle';
        } else if (state === 'syntax') {
          await p.eval(`document.getElementById('syntax').open = true; 1`);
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
      if (!fixture) await run();
      await p.eval(`document.getElementById('r-seed').value = 11; 1`);
      const snap = await p.eval('window.__snap()');
      const q = await b.newPage();
      await q.viewport(w, HEIGHT[w] || 900);
      await q.init(hotStub(snap) + COUNT_WORKERS);
      await q.goto('file://' + BUILD);
      await sleep(1500);
      const back = await q.eval(`({ dsl: document.getElementById('dsl').value, seed: document.getElementById('r-seed').value, chips: [...document.querySelectorAll('#examples .chip.sel')].map(c => c.dataset.id).join(), naive: document.getElementById('satPanel').dataset.state, workers: window.__workers })`);
      const ok = back.dsl === snap.dsl && back.seed === '11' && back.chips === 'del' && back.naive === 'idle' && back.workers === 0;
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
