// ui-screens.mjs — the screenshot matrix of design §6.10 (milestone U-4), on any build.
//   node test/ui-screens.mjs [--build FILE] [--out DIR] [--widths 400,700,1280] [--states start,tab-lemma14,...] [--timeout S]
// Defaults: --build dist/step-by-step.html, --out test/out/screens.
// States (default: the joint pass of the integrator): start (the default example: its first step only, the user's
//         boot rule), midrun (sec4 running to the end, live progress; stopped after the shots), tab-verdict (a trap),
//         se-verdict (closed), gc-detail (se: the detail of the first GC call's "⟨Δ⟩ within N" step).
//         Also available: tab-lemma14, del-verdict, binom-cut (the "not in the text" line), dsl-error, batch (5 draws).
// Themes: data-theme none / light / dark, each under prefers-color-scheme light and dark (six settings, named
//         <attr>-<media>, e.g. none-dark). With --contact, one contact sheet per state and width (the six shots side by side). Per shot: no sideways scroll, no exception or console error, the expected
//         status and tracker labels. Per width: the hot-state round trip. Writes {state}-{width}-{theme}.png
//         (the relevant region in the viewport), {state}-{width}-full.png (the whole page, none-light), report.json.
// On a fixture build the definitions get "# fixture-speed 10"; on an engine build they run as they are.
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
const STATES = opt('--states', 'start,midrun,tab-verdict,se-verdict,gc-detail').split(',');
const CONTACT = args.includes('--contact');
const RUN_MS = 1000 * +opt('--timeout', '120');
const THEMES = [['none-light', 'light', null], ['none-dark', 'dark', null], ['light-light', 'light', 'light'], ['light-dark', 'dark', 'light'], ['dark-light', 'light', 'dark'], ['dark-dark', 'dark', 'dark']];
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
    await p.waitFor(`/step 1 of 1/.test(document.getElementById('where').textContent)`, 30000);
    const fixture = await p.eval(`!!document.getElementById('src-fixtures')`);
    const suffix = fixture ? '# fixture-speed 10\n' : '';
    const loadEx = async id => {
      await p.eval(`document.getElementById('dsl').value = Examples.find(e => e.id === ${JSON.stringify(id)}).dsl + ${JSON.stringify(suffix)}; document.getElementById('b-load').click(); 1`);
      await p.waitFor(`/step 1 of 1/.test(document.getElementById('where').textContent) && !document.getElementById('b-all').disabled`, 30000);
    };
    const runToEnd = async () => { await p.click('#b-all'); await p.waitFor(`/finished/.test(document.getElementById('status').textContent)`, RUN_MS); };
    const selectKind = async re => p.eval(`(() => { const s = [...document.querySelectorAll('#tree .slot[data-p]')].find(x => ${re}.test(x.getAttribute('aria-label'))); if (!s) return -1; s.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return +s.dataset.p; })()`);
    const expandAll = () => p.eval(`(async () => { for (let i = 0; i < 50; i++) { const t = [...document.querySelectorAll('#tree [data-tog]')].find(x => x.textContent === '▸'); if (!t) break; t.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await new Promise(r => setTimeout(r, 30)); } return 1; })()`);
    for (const state of STATES) {
      const errs0 = p.errors.length;
      let region = '#detail', expectStatus = /finished/, labels = [];
      try {
        if (state === 'start') {
          await p.goto('file://' + BUILD);
          await p.waitFor(`/step 1 of 1/.test(document.getElementById('where').textContent)`, 30000);
          await sleep(800);
          region = '#controls-panel'; expectStatus = /^1 step computed/; labels = ['Input'];
        } else if (state === 'midrun') {
          await loadEx('sec4'); await p.click('#b-all');
          await sleep(fixture ? 1500 : 6000);
          region = '#vpanel'; expectStatus = /running to the end/; labels = ['Σ', 'Σtop', 'Σ~'];
        } else if (state === 'tab-verdict') {
          await loadEx('tab'); await runToEnd();
          region = '#vpanel'; labels = ['Σ', 'Σtop', 'Σ~', 'ΔX†', 'Δ\'', 'Verdict'];
        } else if (state === 'se-verdict') {
          await loadEx('se'); await runToEnd();
          region = '#vpanel'; labels = ['Σ', 'Σtop', 'Σ~', 'ΔX†', 'Δ\'', 'Γ\'', 'Verdict'];
        } else if (state === 'gc-detail') {
          await loadEx('se'); await runToEnd(); await expandAll();
          if (await selectKind('/, ⟨Δ⟩,/') < 0) fail(state + ' ' + w + ': no ⟨Δ⟩ step');
          await p.eval(`(async () => { const d = document.getElementById('detail'); d.querySelectorAll('details.rep').forEach(x => { x.open = true; }); for (let t = 0; t < 50 && /loading…/.test(d.textContent); t++) await new Promise(r => setTimeout(r, 20)); return 1; })()`);
          labels = ['Σ', 'Σtop', 'Σ~', 'ΔX†', 'Δ\''];
        } else if (state === 'tab-lemma14') {
          await loadEx('tab'); await runToEnd(); await expandAll();
          if (await selectKind('/ L14,/') < 0) fail(state + ' ' + w + ': no Lemma 14 step');
          labels = ['Σ', 'Σtop', 'Σ~', 'ΔX†', 'Δ\''];
        } else if (state === 'del-verdict') {
          await loadEx('del'); await runToEnd();
          await selectKind('/ verdict,/');
          region = '#vpanel'; labels = ['Σ', 'Σtop', 'Σ~', 'ΔX†', 'Δ\'', 'Verdict'];
        } else if (state === 'binom-cut') {
          await loadEx('binom'); await runToEnd(); await expandAll();
          const ok = await p.eval(`(() => { const l = document.querySelector('#vpanel .d1line .steplink'); if (!l) return false; l.click(); return true; })()`);
          if (!ok) fail(state + ' ' + w + ': no "not in the text" line in the verdict panel');
          await sleep(150);
          if (!(await p.eval(`!!document.querySelector('#detail .nit')`))) fail(state + ' ' + w + ': the cut step shows no amber line');
          labels = ['Σ', 'Σtop', 'Σ~', 'Γ\''];
        } else if (state === 'dsl-error') {
          await p.eval(`document.getElementById('dsl').value = 'gen [a] f\\n  p(a) -> p(a)\\n'; document.getElementById('b-load').click(); 1`);
          await p.waitFor(`document.getElementById('status').classList.contains('err')`, 30000);
          region = '#controls-panel'; expectStatus = /./;
        } else if (state === 'batch') {
          await p.eval(`document.getElementById('batch-panel').open = true; document.getElementById('b-count').value = 5; document.getElementById('b-time').value = 8; 1`);
          await p.click('#b-run');
          await p.waitFor(`/Done/.test(document.getElementById('b-msg').textContent)`, RUN_MS);
          region = '#batch-panel'; expectStatus = null;
        }
      } catch (e) { fail(state + ' ' + w + ': ' + e.message.split('\n')[0]); }
      await sleep(250);
      const st = await p.eval(`document.getElementById('status').textContent`);
      if (expectStatus && !expectStatus.test(st)) fail(state + ' ' + w + ': status', st);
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
        const themeOk = dark ? bg === 'rgb(20, 22, 27)' : bg === 'rgb(242, 243, 246)';
        const file = join(OUT, `${state}-${w}-${name}.png`);
        await p.screenshot(file);
        const errs = p.errors.slice(errs0);
        report.shots.push({ state, width: w, theme: name, file, overflow: o, themeOk, status: st, errors: errs });
        if (!o.ok) fail(`${state} ${w} ${name}: sideways scroll`, o);
        if (!themeOk) fail(`${state} ${w} ${name}: background ${bg}`);
        if (errs.length) fail(`${state} ${w} ${name}: console`, errs);
      }
      await p.colorScheme(''); await p.theme(null);
      if (state === 'midrun') { await p.click('#b-halt').catch(() => {}); await p.waitFor(`!/running/.test(document.getElementById('status').textContent)`, 5000).catch(() => {}); }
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
      await q.waitFor(`/finished/.test(document.getElementById('status').textContent)`, RUN_MS);
      const back = await q.eval(`({ dsl: document.getElementById('dsl').value, seed: document.getElementById('r-seed').value, otime: document.getElementById('o-time').value, where: document.getElementById('where').textContent })`);
      const ok = back.dsl === snap.dsl && back.seed === '11' && back.otime === '42' && back.where.startsWith('step ' + (snap.sel + 1) + ' of');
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
