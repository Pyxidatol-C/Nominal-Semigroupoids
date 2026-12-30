// build.mjs — assembles calc/dist/step-by-step.html from calc/src (design §7; the naive-only page of round3.md).
//   node build.mjs                 real engine scripts if all are present in src/, else the fixture build
//   node build.mjs --fixtures      the fixture build: the page without the engine modules (nothing is computed)
//   node build.mjs --out FILE      write elsewhere (default dist/step-by-step.html)
// The fixture build inlines a marker block src-fixtures instead of the engine modules, and src/examples.js if
// present, else test/fixtures/examples.js. Lint checks of design §6.11 run last.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SRC = join(ROOT, 'src'), FIX = join(ROOT, 'test', 'fixtures');
const args = process.argv.slice(2);
const flag = f => args.includes(f);
const opt = (f, d) => { const i = args.indexOf(f); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const OUT = resolve(opt('--out', join(ROOT, 'dist', 'step-by-step.html')));

// the page's worker is naive.js's (round2.md §5.1): it reads Engine (the context and the memory estimate), Serial,
// Verify and Conc, so it comes last; random.js is the dice's, in the page
const WORKER = ['core', 'canon2', 'dsl', 'random', 'objects', 'nominal', 'engine', 'concrete', 'verify', 'serial', 'naive'];
const ALL = [...WORKER, 'examples', 'zoo', 'draw', 'ui'];
const fail = msg => { console.error('build: ' + msg); process.exit(1); };
const read = p => readFileSync(p, 'utf8');

// ---------------------------------------------------------------- mode
const missing = WORKER.filter(n => !existsSync(join(SRC, n + '.js')));
const fixtures = flag('--fixtures') || missing.length > 0;
if (!flag('--fixtures') && missing.length) console.log('build: engine modules missing (' + missing.join(', ') + '): fixture build');
for (const f of ['page.html', 'style.css', 'ui.js']) if (!existsSync(join(SRC, f))) fail('missing src/' + f);

// ---------------------------------------------------------------- the worker list in ui.js
const ui = read(join(SRC, 'ui.js'));
const m = ui.match(/const WORKER_IDS = \[([^\]]*)\]/);
if (!m) fail('ui.js does not declare WORKER_IDS');
const uiList = [...m[1].matchAll(/'([^']+)'/g)].map(x => x[1]);
const buildList = WORKER.map(n => 'src-' + n);
if (JSON.stringify(uiList) !== JSON.stringify(buildList)) fail('worker list differs:\n  ui.js: ' + uiList.join(' ') + '\n  build: ' + buildList.join(' '));
if (!/const FIXTURE_ID = 'src-fixtures'/.test(ui)) fail('ui.js does not name the fixture block src-fixtures');

// ---------------------------------------------------------------- the scripts
const blocks = [];
const add = (id, text, from) => {
  if (/<\/script/i.test(text)) fail(from + ' contains "</script"');
  blocks.push({ id, text, from });
};
let examplesFrom;
if (fixtures) {
  const exPath = existsSync(join(SRC, 'examples.js')) ? join(SRC, 'examples.js') : join(FIX, 'examples.js');
  examplesFrom = exPath;
  add('src-fixtures', '// fixture build: no engine modules, so nothing is computed (the naive saturation is hidden)', 'build.mjs');
  add('src-examples', read(exPath), exPath);
  for (const n of ['zoo', 'draw']) add('src-' + n, read(join(SRC, n + '.js')), 'src/' + n + '.js');   // they need no engine
  add('src-ui', ui, 'src/ui.js');
} else {
  for (const n of ALL) add('src-' + n, read(join(SRC, n + '.js')), 'src/' + n + '.js');
  examplesFrom = join(SRC, 'examples.js');
}

// ---------------------------------------------------------------- assemble
let page = read(join(SRC, 'page.html'));
const css = read(join(SRC, 'style.css'));
if (!page.includes('<!-- @style -->') || !page.includes('<!-- @scripts -->')) fail('page.html lacks the @style or @scripts marker');
if (/<\/style/i.test(css)) fail('style.css contains "</style"');
page = page.replace('<!-- @style -->', () => '<style>\n' + css + '\n</style>');
page = page.replace('<!-- @scripts -->', () => blocks.map(b => '<script id="' + b.id + '">\n' + b.text + '\n</script>').join('\n'));

// ---------------------------------------------------------------- lint (design §6.11)
const problems = [];
const count = (re) => (page.match(re) || []).length;
if (count(/<!DOCTYPE html>/gi) !== 1 || count(/<html[\s>]/gi) !== 1 || count(/<\/html>/gi) !== 1 || count(/<head>/gi) !== 1 || count(/<body[\s>]/gi) !== 1) problems.push('not exactly one document');
if (!/<head>\s*<title>How many orbits\?<\/title>\s*<meta name="claude:search" content="[^"]+">/.test(page)) problems.push('<title> is not first in <head>, immediately followed by <meta name="claude:search">');
// design-minimal §10: no notes on the page (the old verdict panel, docs section and help lines)
for (const bad of ['id="vpanel"', 'class="docs', 'class="help"']) if (page.includes(bad)) problems.push('contains ' + bad + ' (no notes on the page)');
// round3.md: the naive saturation only; the proof's run (steps, run bar, verdict chip, dock) is not on the page
for (const bad of ['runPanel', 'runbar', 'id="tree"', 'id="detail"', 'id="verdict"', 'id="b-next"', 'id="b-prev"', 'id="b-halt"', 'id="dock', 'id="o-time"', 'id="b-run"'])
  if (page.includes(bad)) problems.push('contains ' + bad + ' (the proof\'s run is not on this page)');
for (const bad of ['alert(', 'confirm(', 'prompt(', 'download', 'localStorage']) {
  let i = page.indexOf(bad);
  if (i >= 0) { const line = page.slice(0, i).split('\n').length; problems.push('contains "' + bad + '" (line ' + line + ': ' + page.split('\n')[line - 1].trim().slice(0, 100) + ')'); }
}
for (const u of page.matchAll(/https?:\/\/([^\/\s"'<>)]+)/g)) if (!/^fonts\.(googleapis|gstatic)\.com$/.test(u[1])) problems.push('external URL ' + u[0]);
if (/checked independently/i.test(page)) problems.push('says "checked independently"');
// every <script> is ours and inline
for (const s of page.matchAll(/<script([^>]*)>/g)) if (!/^ id="src-[a-z0-9]+"$/.test(s[1])) problems.push('unexpected script tag <script' + s[1] + '>');
if (problems.length) fail('lint:\n  ' + problems.join('\n  '));

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, page);
const kb = (Buffer.byteLength(page) / 1024).toFixed(1);
console.log('build: ' + (fixtures ? 'FIXTURE build' : 'engine build') + ' → ' + OUT + ' (' + kb + ' KiB; scripts: ' + blocks.map(b => b.id.slice(4)).join(', ') + '; library from ' + examplesFrom.replace(ROOT + '/', '') + ')');
console.log('build: worker list in ui.js = build list (' + buildList.length + ' blocks); lint ok');
