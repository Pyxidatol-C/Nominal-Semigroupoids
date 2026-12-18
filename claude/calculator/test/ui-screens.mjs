// ui-screens.mjs — the screenshot matrix of design §6.10 (milestone U-4; the DOM of design-minimal.md), on any build.
//   node test/ui-screens.mjs [--build FILE] [--out DIR] [--widths 400,700,1280] [--states start,tab-lemma14,...] [--themes none-light,none-dark] [--timeout S]
// Defaults: --build dist/step-by-step.html, --out test/out/screens.
// States (default: the joint pass of the integrator): start (the default example: its first step only, the user's
//         boot rule), midrun (sec4 running to the end, live progress; stopped after the shots; se at fixture speed 0.2
//         on a fixture build), tab-verdict (a trap), se-verdict (closed), gc-detail (se: the detail of the first GC
//         call's "⟨Δ⟩ within N" step, its sections and lists open), shifter-naive, naive-running and syntax (below).
//         Also available: tab-lemma14, del-verdict, binom-cut (the not-in-the-text tag), dsl-error, batch (5 draws),
//         cleared (after Clear), checks (tab's checks step, Computed open), open (test/inputs/minus8.dsl: the open
//         verdict at the nominalisation limit, then ■ on the naive worker; engine build only), syntax (the Syntax help
//         open), and on the engine build the naive panel (round2.md §6.3): shifter-loaded (the shifter chip, step 1),
//         shifter-naive (its naive saturation run from the naive chip's » to 551, the levels open, the proof at step 1),
//         naive-running (the same 3 s in; stopped after the shots), midrun-both (the run bar's » on the shifter: the
//         proof and the naive saturation running 3 s in; ■ after the shots). The states run by » wait for the naive
//         verdict before the shots; tab-verdict opens the naive details (the levels and the certificate).
// Themes: data-theme none / light / dark, each under prefers-color-scheme light and dark (six settings, named
//         <attr>-<media>, e.g. none-dark; --themes picks some of them). With --contact, one contact sheet per state and width (the six shots side by side). Per shot: no sideways scroll, no exception or console error, the expected
//         run state (data-state of #runPanel) and tree labels. Per width: the hot-state round trip. Writes {state}-{width}-{theme}.png
//         (the relevant region in the viewport), {state}-{width}-full.png (the whole page, none-light), report.json.
// On a fixture build the definitions get "# fixture-speed 10"; on an engine build they run as they are.
import { launch, hotStub } from './cdp.mjs';
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const CALC = dirname(dirname(fileURLToPath(import.meta.url)));
const args = process.argv.slice(2);
const opt = (f, d) => { const i = args.indexOf(f); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const BUILD = resolve(opt('--build', join(CALC, 'dist', 'step-by-step.html')));
const OUT = resolve(opt('--out', join(CALC, 'test', 'out', 'screens')));
const WIDTHS = opt('--widths', '400,700,1280').split(',').map(Number);
const HEIGHT = { 400: 900, 700: 1000, 1280: 900 };
const STATES = opt('--states', 'start,midrun,tab-verdict,se-verdict,gc-detail,shifter-naive,naive-running,syntax').split(',');
const THEME_NAMES = opt('--themes', '').split(',').filter(Boolean);
const CONTACT = args.includes('--contact');
const RUN_MS = 1000 * +opt('--timeout', '120');
const THEMES = [['none-light', 'light', null], ['none-dark', 'dark', null], ['light-light', 'light', 'light'], ['light-dark', 'dark', 'light'], ['dark-light', 'light', 'dark'], ['dark-dark', 'dark', 'dark']].filter(t => !THEME_NAMES.length || THEME_NAMES.includes(t[0]));
if (!existsSync(BUILD)) { console.error('no build at ' + BUILD + ' (run node build.mjs)'); process.exit(2); }
mkdirSync(OUT, { recursive: true });

const report = { build: BUILD, when: new Date().toISOString(), shots: [], hot: [], failures: [] };
const fail = (what, detail) => { report.failures.push({ what, detail }); console.log('FAIL ' + what + (detail ? '  ' + JSON.stringify(detail) : '')); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

const b = await launch({ dir: join(OUT, '..', 'chrome-screens') });
try {
  for (const w of WIDTHS) {
    const p = await b.newPage();
    await p.viewport(w, HEIGHT[w] || 900);
    await p.init(hotStub({}));
    await p.goto('file://' + BUILD);
    const IDLE1 = `document.getElementById('runPanel').dataset.state === 'idle' && document.getElementById('where').dataset.n === '1'`;
    await p.waitFor(IDLE1, 30000);
    const fixture = await p.eval(`!!document.getElementById('src-fixtures')`);
    // an example: its chip on an engine build; on a fixture build the box with "# fixture-speed X" and Next (Load)
    const loadEx = async (id, speed = 10) => {
      if (!fixture) await p.click(`#examples .chip[data-id="${id}"]`);
      else await p.eval(`(() => { document.getElementById('b-clear').click(); const t = document.getElementById('dsl'); t.value = Examples.find(e => e.id === ${JSON.stringify(id)}).dsl + '# fixture-speed ${speed}\\n'; t.dispatchEvent(new Event('input', { bubbles: true })); document.getElementById('b-next').click(); return 1; })()`);
      await p.waitFor(IDLE1, 30000);
    };
    // » runs the proof and, on the engine build, the naive saturation: wait for its verdict too
    const NV_ANSWERED = `!['idle', 'run'].includes(document.getElementById('satChip').dataset.v)`;
    const runToEnd = async () => { await p.click('#verdict'); await p.waitFor(`document.getElementById('runPanel').dataset.state === 'done'`, RUN_MS); if (!fixture) await p.waitFor(NV_ANSWERED, RUN_MS); };
    const selectKind = async re => p.eval(`(() => { const s = [...document.querySelectorAll('#tree .sp[data-p]')].find(x => ${re}.test(x.getAttribute('aria-label'))); if (!s) return -1; s.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return +s.dataset.p; })()`);
    const expandAll = () => p.eval(`(async () => { for (let i = 0; i < 50; i++) { const t = [...document.querySelectorAll('#tree [data-tog]')].find(x => x.textContent === '▸'); if (!t) break; t.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await new Promise(r => setTimeout(r, 30)); } return 1; })()`);
    for (const state of STATES) {
      const errs0 = p.errors.length;
      let region = '#detail', expectState = 'done', expectProg = null, labels = [], expectNaive = null, after = null;
      try {
        if (state === 'start') {
          await p.goto('file://' + BUILD);
          await p.waitFor(IDLE1, 30000);
          await sleep(800);
          region = '#inPanel'; expectState = 'idle'; expectProg = /^step 1 · \d+ ms$/; labels = ['Input'];
        } else if (state === 'midrun') {
          await loadEx(fixture ? 'se' : 'sec4', 0.2); await p.click('#verdict');
          await sleep(fixture ? 3000 : 6000);
          if (!fixture) { await p.waitFor(NV_ANSWERED, 10000).catch(() => fail(state + ' ' + w + ': no naive verdicts')); expectNaive = 'closed'; }
          region = '#runPanel'; expectState = 'run'; expectProg = /^step \d+ · (.* · )?\d+\.\d s/; labels = ['Σ', 'Σtop', 'Σ~'];
        } else if (state === 'tab-verdict') {
          await loadEx('tab'); await runToEnd();
          if (!fixture) await p.eval(`document.getElementById('satMore').open = true; 1`);
          region = fixture || w >= 980 ? '#runPanel' : '#satPanel'; labels = ['Σ', 'Σtop', 'Σ~', 'ΔX†', 'Δ\'', 'Verdict']; expectNaive = ['trap', 'leak'];
        } else if (state === 'se-verdict') {
          await loadEx('se'); await runToEnd();
          region = fixture || w >= 980 ? '#runPanel' : '#satPanel'; labels = ['Σ', 'Σtop', 'Σ~', 'ΔX†', 'Δ\'', 'Γ\'', 'Verdict']; expectNaive = 'closed';
        } else if (state === 'syntax') {
          await p.eval(`document.getElementById('syntax').open = true; 1`);
          region = '#syntax'; expectState = null;
          after = () => p.eval(`document.getElementById('syntax').open = false; 1`);
        } else if (state === 'shifter-loaded' || state === 'shifter-naive' || state === 'naive-running' || state === 'midrun-both') {
          if (fixture) { console.log('skip ' + state + ' at ' + w + ' px: engine build only'); continue; }
          await loadEx('shifter');
          expectState = 'idle'; expectProg = /^step 1 · /; labels = ['Input']; expectNaive = 'idle'; region = 'main';
          if (state === 'shifter-naive') {
            await p.click('#satChip');
            await p.waitFor(`document.getElementById('satChip').dataset.v === 'closed'`, RUN_MS);
            await p.eval(`document.getElementById('satMore').open = true; 1`);
            expectNaive = 'closed'; region = w >= 980 ? 'main' : '#satPanel';
          } else if (state === 'naive-running') {
            await p.click('#satChip'); await sleep(3000);
            expectNaive = 'run'; region = w >= 980 ? 'main' : '#satPanel';
            after = async () => { await p.click('#b-halt'); await p.waitFor(`document.getElementById('satPanel').dataset.state === 'stopped'`, 5000).catch(() => fail(state + ' ' + w + ': ■ not answered')); };
          } else if (state === 'midrun-both') {
            await p.click('#verdict'); await sleep(3000);
            expectState = 'run'; expectProg = /^step \d+ · /; labels = ['Σ']; expectNaive = 'run'; region = w >= 980 ? 'main' : '#satPanel';
            after = async () => { await p.click('#b-halt'); await p.waitFor(`document.getElementById('runPanel').dataset.state === 'stopped' && document.getElementById('satPanel').dataset.state === 'stopped'`, 5000).catch(() => fail(state + ' ' + w + ': ■ did not stop everything')); };
          }
        } else if (state === 'gc-detail') {
          await loadEx('se'); await runToEnd(); await expandAll();
          if (await selectKind('/, ⟨Δ⟩,/') < 0) fail(state + ' ' + w + ': no ⟨Δ⟩ step');
          await p.eval(`(async () => { const d = document.getElementById('detail'); for (let r = 0; r < 3; r++) d.querySelectorAll('details.sec, details.rep').forEach(x => { x.open = true; }); for (let t = 0; t < 50 && d.querySelector('.loading'); t++) await new Promise(r => setTimeout(r, 20)); return 1; })()`);
          labels = ['Σ', 'Σtop', 'Σ~', 'ΔX†', 'Δ\''];
        } else if (state === 'tab-lemma14') {
          await loadEx('tab'); await runToEnd(); await expandAll();
          if (await selectKind('/ L14,/') < 0) fail(state + ' ' + w + ': no Lemma 14 step');
          labels = ['Σ', 'Σtop', 'Σ~', 'ΔX†', 'Δ\''];
        } else if (state === 'del-verdict') {
          await loadEx('del'); await runToEnd();
          await selectKind('/ verdict,/');
          region = '#runPanel'; labels = ['Σ', 'Σtop', 'Σ~', 'ΔX†', 'Δ\'', 'Verdict'];
        } else if (state === 'binom-cut') {
          await loadEx('binom'); await runToEnd(); await expandAll();
          if (await selectKind('/, cut \\d/') < 0) fail(state + ' ' + w + ': no cut step');
          await sleep(150);
          if (!(await p.eval(`!!document.querySelector('#tree .sp.nit.sel[aria-label*=", cut"]')`))) fail(state + ' ' + w + ': the cut step\'s pill is not marked');
          if (!(await p.eval(`!!document.querySelector('#detail .dh .tag.nit[title]')`))) fail(state + ' ' + w + ': the cut step shows no not-in-the-text tag');
          labels = ['Σ', 'Σtop', 'Σ~', 'Γ\''];
        } else if (state === 'dsl-error') {
          await p.eval(`(() => { const t = document.getElementById('dsl'); t.value = 'gen [a] f\\n  p(a) -> p(a)\\n'; t.dispatchEvent(new Event('input', { bubbles: true })); document.getElementById('b-next').click(); return 1; })()`);
          await p.waitFor(`document.getElementById('progress').classList.contains('err')`, 30000);
          region = '#runPanel'; expectState = 'error'; expectProg = /no orbit declared|orbit/;
        } else if (state === 'cleared') {
          await loadEx('se');
          await p.eval(`document.getElementById('b-clear').click(); 1`);
          region = '#runPanel'; expectState = 'empty';
        } else if (state === 'checks') {
          await loadEx('tab'); await runToEnd();
          if (await selectKind('/, checks,/') < 0) fail(state + ' ' + w + ': no checks step');
          await sleep(100);
          await p.eval(`(() => { const d = document.querySelector('#detail details.sec[data-sec="Computed"]'); if (d && !d.open) d.querySelector('summary').click(); return 1; })()`);
          labels = ['Σ', 'Verdict'];
        } else if (state === 'open') {
          if (fixture) { console.log('skip open at ' + w + ' px: engine build only'); continue; }
          const dsl = readFileSync(join(CALC, 'test', 'inputs', 'minus8.dsl'), 'utf8');
          await p.eval(`(() => { const t = document.getElementById('dsl'); t.value = ${JSON.stringify(dsl)}; t.dispatchEvent(new Event('input', { bubbles: true })); document.getElementById('b-next').click(); return 1; })()`);
          await p.waitFor(IDLE1, 30000); await p.click('#verdict'); await p.waitFor(`document.getElementById('runPanel').dataset.state === 'done'`, RUN_MS);
          // the naive worker started with it stays in level 1 for minutes (round2.md §5.4): ■ stops only it
          await p.waitFor(`document.getElementById('satPanel').dataset.state !== 'start'`, 10000).catch(() => {});   // about 0.5 s to read the definition
          if (await p.eval(`document.getElementById('satPanel').dataset.state === 'run'`)) { await p.click('#b-halt'); await p.waitFor(`document.getElementById('satPanel').dataset.state === 'stopped'`, 5000).catch(() => fail(state + ' ' + w + ': ■ on the naive worker not answered')); }
          await p.click('#verdict'); await sleep(100);
          region = '#runPanel'; labels = ['Σ', 'Verdict']; expectNaive = 'stopped';
        } else if (state === 'batch') {
          await p.eval(`document.getElementById('opts').open = true; document.getElementById('b-count').value = 5; document.getElementById('b-time').value = 8; 1`);
          await p.click('#b-run');
          await p.waitFor(`/ · done$/.test(document.getElementById('b-msg').textContent)`, RUN_MS);
          region = '#opts'; expectState = null;
        }
      } catch (e) { fail(state + ' ' + w + ': ' + e.message.split('\n')[0]); }
      await sleep(250);
      const st = await p.eval(`({ state: document.getElementById('runPanel').dataset.state, prog: document.getElementById('progress').textContent, naive: document.getElementById('satPanel').dataset.state, naiveHidden: document.getElementById('satPanel').hidden, naivePanels: document.querySelectorAll('.panel.naive').length })`);
      if (expectState && st.state !== expectState) fail(state + ' ' + w + ': run state ' + st.state + ', expected ' + expectState, st);
      if (fixture && !st.naiveHidden) fail(state + ' ' + w + ': the naive panel shows on a fixture build');
      if (!fixture && expectNaive && ![].concat(expectNaive).includes(st.naive)) fail(state + ' ' + w + ': the naive panel in state ' + st.naive + ', expected ' + expectNaive, st);
      if (!fixture && st.naivePanels !== 1) fail(state + ' ' + w + ': ' + st.naivePanels + ' naive panels, expected 1', st);
      if (expectProg && !expectProg.test(st.prog)) fail(state + ' ' + w + ': progress line', st);
      const tree = await p.eval(`document.getElementById('tree').textContent`);
      for (const l of labels) if (!tree.includes(l)) fail(state + ' ' + w + ': tracker lacks ' + l);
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
      if (state === 'midrun') { await p.click('#b-halt').catch(() => {}); await p.waitFor(`document.getElementById('runPanel').dataset.state === 'stopped'`, 5000).catch(() => fail(state + ' ' + w + ': Stop not answered')); }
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
      console.log('ok   ' + state + ' at ' + w + ' px');
    }
    // the hot round trip
    try {
      await loadEx('del'); await runToEnd();
      await p.eval(`document.getElementById('r-seed').value = 11; document.getElementById('o-time').value = 42; 1`);
      await p.key('ArrowLeft'); await p.key('ArrowLeft');
      const snap = await p.eval('window.__snap()');
      const q = await b.newPage();
      await q.viewport(w, HEIGHT[w] || 900);
      await q.init(hotStub(snap));
      await q.goto('file://' + BUILD);
      await q.waitFor(`document.getElementById('runPanel').dataset.state === 'done'`, RUN_MS);
      const back = await q.eval(`({ dsl: document.getElementById('dsl').value, seed: document.getElementById('r-seed').value, otime: document.getElementById('o-time').value, where: document.getElementById('where').textContent, sel: document.getElementById('where').dataset.sel, n: document.getElementById('where').dataset.n })`);
      const ok = back.dsl === snap.dsl && back.seed === '11' && back.otime === '42' && back.sel === String(snap.sel + 1) && back.n === String(snap.n);
      report.hot.push({ width: w, ok, snap: { n: snap.n, sel: snap.sel, end: snap.end }, back: back.where, errors: q.errors });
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
