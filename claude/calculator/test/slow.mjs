// test/slow.mjs — the slow algorithm on the frozen old modules (test/oracle; shares no code with
// the new engine).
//
// Saturate Σ, Σ^≤2, Σ^≤3, …, appending one generator per level, with the old placements, stores
// and keys.  At every new endomorphism, search for a trap or a leak with the old witness search
// (findPumpM); a hit is confirmed by concrete.js (which shares only the parser).  Stops with
//   closed {count}                 a level adds nothing
//   tl {kind, word, x, A}          the first confirmed trap or leak
//   open {why}                     maxLen (12), maxOrbits (20,000), maxSupp (12), time (20 s), or an
//                                  inexact old canonical form
// The old engine's file is unchanged (its SHA-256 is checked); only its export list is widened
// in memory, to reach its internal placements, stores and words.
//
//   slowRun(dsl, limits) → {kind, count?, store?, ctx, cat, ...}
//   slowLookup(S, word)   → the orbit of the slow store hit by a word over the input (declared atoms)
//
// CLI: node test/slow.mjs <example id | file.dsl>
import fs from 'node:fs';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { Concrete as K, DSL as NewDSL, Examples } from './load.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const odir = path.join(here, 'oracle');
const sums = new Map(fs.readFileSync(path.join(odir, 'SHA256SUMS'), 'utf8').trim().split('\n').map(l => { const [h, f] = l.trim().split(/\s+/); return [f, h]; }));
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(odir, f))).digest('hex');
for (const f of ['core.js', 'canon2.js', 'dsl.js', 'engine.js']) if (sha(f) !== sums.get(f)) throw new Error('test/oracle/' + f + ' differs from its recorded SHA-256');
const req = createRequire(path.join(odir, 'x.js'));
export const OC = req('./core.js');
export const OK = req('./canon2.js');
export const OD = req('./dsl.js');
const src = fs.readFileSync(path.join(odir, 'engine.js'), 'utf8');
const EXPORT = 'return { makeCtx, run, objKey, instance, toInputWord, expandWord, composeWord, letterMorph, isLoopM, findPumpM, normM, typeOf };';
if (!src.includes(EXPORT)) throw new Error('the old engine\'s export line was not found');
const patched = src.replace(EXPORT, 'return { makeCtx, run, objKey, instance, toInputWord, expandWord, composeWord, letterMorph, isLoopM, findPumpM, normM, typeOf, inputCat, placements, mkStore, addIfNew, composeM, renameM, joinWords, renameWord, isIdM };');
const mod = { exports: {} };
new Function('module', 'require', 'Core', 'Canon2', patched)(mod, req, OC, OK);
export const OE = mod.exports;

export const SLOW_LIMITS = { maxLen: 12, maxOrbits: 20000, maxSupp: 12, ms: 20000 };

// a word of the old input category as concrete letters {gen: declaration index, atoms per declared atom}
function concreteLetters(built, cat, w, next0) {
  let next = next0 || 1; for (const l of w) for (const a of l.atoms) if (a >= next) next = a + 1;
  return w.map(l => {
    const g = cat.gens[l.g], bg = built.gens[g.input];
    const atoms = bg.declared.map(name => {
      const id = built.atomNames.indexOf(name) + 1;
      const p = bg.declOrder.indexOf(id);
      return p >= 0 ? l.atoms[g.declIdx[p]] : next++;
    });
    return { gen: g.input, atoms };
  });
}
// concrete letters as a word of the old input category
export function oldLetters(S, letters) {
  const built = S.built, cat = S.cat;
  return letters.map(L => {
    const g = cat.gens[L.gen], bg = built.gens[L.gen];
    const atoms = g.m.U.map((u, j) => {
      const p = g.declIdx.indexOf(j);
      const id = bg.declOrder[p];
      const q = bg.declared.indexOf(built.atomNames[id - 1]);
      return L.atoms[q];
    });
    return { g: L.gen, atoms };
  });
}
export function slowLookup(S, letters) {
  const w = oldLetters(S, letters);
  const c = OE.composeWord(S.ctx, S.cat, w);
  if (!c.ok) return { ok: false, why: 'the word does not compose (old Core)' };
  const cn = OE.normM(S.ctx, c.M);
  const rec = S.store.index.get(cn.key);
  return { ok: !!rec, rec, key: cn.key };
}

// the frozen oracle reads only the old syntax (before spec/round4.md): a definition in the new syntax, line by line
// (gen [a b] g : A(a) -> B(b); object A [a]; members without the leading |; the condition after the target).
// Enough for the library and the random draws: it needs every rule written out (no fixed points left to the default)
// and every type with its parameters.
// total: with a rule Orbit(…) -> Orbit(…) for every orbit at the end of each generator, as the old syntax has no
// points that are fixed without a rule
export function toOldSyntax(text, total) {
  const ids = [...text.matchAll(/^orbit\s+(\S+)\s+(\d+)/gm)].map(m => { const p = m[1] + (+m[2] ? '(' + Array.from({ length: +m[2] }, (_, i) => 'v' + i).join(', ') + ')' : ''); return '  ' + p + ' -> ' + p; });
  if (total) text = text.split(/^(?=orbit\s|object\s|generator\s)/m).map(b => /^generator\s/.test(b) ? b.trimEnd() + '\n' + ids.join('\n') + '\n' : b).join('');
  const sub = s => { const m = s.trim().match(/^([^\s_{}]+)\s*(?:_\s*\{([^{}]*)\})?$/); if (!m) throw new Error('toOldSyntax: ' + s); return { name: m[1], args: m[2] ? m[2].split(/[\s,]+/).filter(Boolean) : [] }; };
  const ty = s => { const t = sub(s); return t.name + (t.args.length ? '(' + t.args.join(', ') + ')' : ''); };
  let block = null;
  return text.split('\n').map(raw => {
    const k = raw.indexOf('#'), code = (k < 0 ? raw : raw.slice(0, k)).trim();
    if (!code) return raw;
    let m;
    if (/^orbit\s/.test(code)) { block = null; return code; }
    if ((m = code.match(/^object\s+(.*?)\s*=$/))) { block = 'object'; const h = sub(m[1]); return 'object ' + h.name + (h.args.length ? ' [' + h.args.join(' ') + ']' : ''); }
    if ((m = code.match(/^generator\s+(.*?)\s*=$/))) {
      block = 'gen';
      const ci = m[1].indexOf(':'), h = sub(ci < 0 ? m[1] : m[1].slice(0, ci));
      const typing = ci < 0 ? '' : ' : ' + m[1].slice(ci + 1).split('->').map(ty).join(' -> ');
      return 'gen [' + h.args.join(' ') + '] ' + h.name + typing;
    }
    if (block === 'object') return '  ' + code.replace(/^\|\s*/, '');
    const ai = code.indexOf('->'), left = code.slice(0, ai), right = code.slice(ai + 2).trim(), bi = left.indexOf('|');
    return '  ' + (bi < 0 ? left.trim() : left.slice(0, bi).trim()) + ' -> ' + right + (bi < 0 ? '' : ' | ' + left.slice(bi + 1).trim());
  }).join('\n');
}
export function slowRun(dsl, limits) {
  const L = Object.assign({}, SLOW_LIMITS, limits || {});
  const t0 = Date.now();
  let built;
  try { built = OD.build(OD.parse(toOldSyntax(dsl))); }
  catch (e) { if (!/no rule covers/.test(e.message)) throw e; built = OD.build(OD.parse(toOldSyntax(dsl, true))); }
  const ctx = OE.makeCtx(built);
  const run = { depth: 0 };
  const cat = OE.inputCat(ctx, run);
  const store = OE.mkStore();
  const S = { built, ctx, cat, store, levels: [] };
  const Cc = K.load(NewDSL.parse(dsl));
  const sp = ctx.space;
  // identities of the sources and targets of the generators
  const seen = new Set();
  for (const g of cat.gens) for (const X of [g.m.src, g.m.tgt]) {
    const k = OE.objKey(X); if (seen.has(k)) continue; seen.add(k);
    const W = OE.instance(ctx, X).W;
    const id = { f: W, src: X, tgt: X, U: X.args.slice().sort((a, b) => a - b) };
    OE.addIfNew(ctx, store, id, { word: [] });
  }
  let frontier = store.reps.slice();
  S.levels.push(frontier.length);
  for (let n = 1; frontier.length; n++) {
    if (n > L.maxLen) return Object.assign(S, { kind: 'open', why: 'maxLen ' + L.maxLen, ms: Date.now() - t0 });
    const next = [];
    for (const rec of frontier) for (const g of cat.gens) {
      if (g.m.src.T !== rec.m.tgt.T) continue;
      for (const phi of OE.placements(g, rec.m.tgt, rec.m.U)) {
        if (Date.now() - t0 > L.ms) return Object.assign(S, { kind: 'open', why: 'time ' + L.ms / 1000 + ' s', ms: Date.now() - t0 });
        const h = OE.composeM(ctx, rec.m, OE.renameM(ctx, g.m, phi));
        const cn = OE.normM(ctx, h);
        if (!cn.exact) return Object.assign(S, { kind: 'open', why: 'inexact old canonical form', ms: Date.now() - t0 });
        if (store.index.has(cn.key)) continue;
        const word0 = OE.joinWords(rec.word, rec.m.U.length, [{ g: g.id, atoms: g.m.U.slice() }], phi);
        const r2 = OE.addIfNew(ctx, store, h, {});
        r2.word = OE.renameWord(word0, r2.mp, r2.m.U.length);
        next.push(r2);
        if (store.reps.length > L.maxOrbits) return Object.assign(S, { kind: 'open', why: 'maxOrbits ' + L.maxOrbits, ms: Date.now() - t0 });
        if (r2.m.U.length > L.maxSupp) return Object.assign(S, { kind: 'open', why: 'maxSupp ' + L.maxSupp, ms: Date.now() - t0 });
        if (OE.isLoopM(r2.m) && !OE.isIdM(ctx, r2.m)) {
          const p = OE.findPumpM(ctx, r2.m);
          if (p) {
            // confirm on concrete.js: x with its variables made fresh atoms
            let nx = Math.max(0, ...r2.m.U, ...r2.word.flatMap(l => l.atoms)) + 1;
            const vm = new Map();
            const t = p.alpha.t.map(e => e > 0 ? e : (vm.has(e) ? vm.get(e) : (vm.set(e, nx++), vm.get(e))));
            const letters = concreteLetters(built, cat, r2.word, nx);
            const x = K.point(Cc, sp.orbits[p.alpha.o].name, t);
            const chk = K.checkCert(Cc, { word: letters, x, A: p.S });
            const kind = p.kind === 'loss' ? 'leak' : 'trap';
            const confirmed = chk.ok && (kind === 'trap' ? chk.trap : chk.leak);
            if (confirmed) return Object.assign(S, { kind: 'tl', tl: kind, word: letters, x, A: p.S, len: r2.word.length, ms: Date.now() - t0 });
            S.unconfirmed = (S.unconfirmed || 0) + 1;
          }
        }
      }
    }
    S.levels.push(next.length);
    frontier = next;
  }
  return Object.assign(S, { kind: 'closed', count: store.reps.length, ms: Date.now() - t0 });
}

function main() {
  const id = process.argv[2];
  const text = fs.existsSync(id || '') ? fs.readFileSync(id, 'utf8') : (Examples.find(e => e.id === id) || {}).dsl;
  if (!text) { console.error('unknown input ' + id); process.exit(2); }
  const S = slowRun(text);
  console.log(JSON.stringify({ kind: S.kind, count: S.count, tl: S.tl, why: S.why, x: S.x, A: S.A, len: S.len, levels: S.levels, ms: S.ms, unconfirmed: S.unconfirmed || 0 }));
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
