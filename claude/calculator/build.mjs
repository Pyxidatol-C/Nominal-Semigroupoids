// build.mjs — assembles calc/dist/step-by-step.html from calc/src (design §7).
//   node build.mjs                 real engine scripts if all are present in src/, else the fixture build
//   node build.mjs --fixtures      the fixture build (fake worker replaying the recorded streams test/fixtures/*.json)
//   node build.mjs --out FILE      write elsewhere (default dist/step-by-step.html)
// The fixture build inlines src-fixtures (FIXTURES + FixtureWorker) instead of the engine modules,
// and src/examples.js if present, else test/fixtures/examples.js. Lint checks of design §6.11 run last.
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SRC = join(ROOT, 'src'), FIX = join(ROOT, 'test', 'fixtures');
const args = process.argv.slice(2);
const flag = f => args.includes(f);
const opt = (f, d) => { const i = args.indexOf(f); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const OUT = resolve(opt('--out', join(ROOT, 'dist', 'step-by-step.html')));

// naive.js (the naive panel's worker, round2.md §5.1) reads Serial, Verify and Conc: it comes last
const WORKER = ['core', 'canon2', 'dsl', 'random', 'objects', 'nominal', 'engine', 'concrete', 'verify', 'serial', 'naive'];
const ALL = [...WORKER, 'examples', 'ui'];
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
  const Examples = createRequire(import.meta.url)(exPath);
  const fx = {};
  for (const f of readdirSync(FIX).filter(f => f.endsWith('.json')).sort()) {
    const j = JSON.parse(read(join(FIX, f)));
    const ex = Array.isArray(Examples) ? Examples.find(e => e.id === j.id) : null;
    if (ex) j.dsl = ex.dsl;
    fx[j.id] = j;
  }
  if (!Object.keys(fx).length) fail('no fixtures in test/fixtures (run node test/fixtures/record-fixtures.mjs)');
  add('src-fixtures', '// fixture build: recorded engine streams (test/fixtures/record-fixtures.mjs) replayed by a fake worker\nconst FIXTURES = ' + JSON.stringify(fx) + ';\n' + read(join(FIX, 'fixture-worker.js')), 'test/fixtures');
  add('src-examples', read(exPath), exPath);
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
if (!/<head>\s*<title>Orbit-Finiteness, Step by Step<\/title>\s*<meta name="claude:search" content="[^"]+">/.test(page)) problems.push('<title> is not first in <head>, immediately followed by <meta name="claude:search">');
// design-minimal §10: no notes on the page (the old verdict panel, docs section and help lines)
for (const bad of ['id="vpanel"', 'class="docs', 'class="help"']) if (page.includes(bad)) problems.push('contains ' + bad + ' (no notes on the page)');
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
