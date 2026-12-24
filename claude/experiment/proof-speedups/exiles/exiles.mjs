// exiles.mjs: naive saturation, with three different checks on each new morphism.
//
//   node exiles.mjs fam <family> <args…> --mode tl|ex|bl [--ms budget] [--len maxLen]
//   node exiles.mjs set <library|monoid|category|kill> <key> --mode … [--files a.jsonl,…]
//
// The loop is that of ../code/research/lib.mjs `host` (Σ, Σ^≤2, … over orbits); only the check differs.
//   tl  naive's own search for a trap or a leak (findTL).
//   ex  an exile that never returns (MT26-s4-images, Definition 5): f generically fixes Orbit_A(x), x f ≠ x,
//       and x f_1 ⋯ f_n ≠ x for all n, for fresh copies f_j of f over A.  Decided by running x until the orbit
//       of (x, x f_1 ⋯ f_n) over A repeats.
//   bl  the same "up to powers": let y be generic in Orbit_A(x), and let N ≥ 1 be least with y f_1 ⋯ f_N = y.
//       If x f_1 ⋯ f_{jN} ≠ x for all j ≥ 1, then h = f_1 ⋯ f_N ∈ ⟨Σ⟩ has the exile (x, A), and it never
//       returns: consecutive blocks of N fresh copies of f are fresh copies of h.  Nothing is composed.
//       For f : X → X^π between strong objects of one orbit, f_j is a fresh copy of f^{π^{j−1}} over a set A
//       closed under π, and N must be a multiple of ord π.
// A ranges over supp X ⊆ A ⊆ supp f (enough, by the margin remark at Theorem 9); if supp f has more than
// FULL atoms outside supp X, only over subsets of the atoms of x and x f, as findTL does.
import fs from 'node:fs';
import * as F from '../code/research/families.mjs';
import { setup, findTL, confirm, piOf, C, O, N, K, Engine } from '../code/research/lib.mjs';
import { Examples, Random } from '../code/test/load.mjs';

const FULL = 7, STEPS = 2e6;
const uniq = a => [...new Set(a)].sort((x, y) => x - y);

// one step of a run: apply a copy of m that is fresh over A to the point p, then π^{-1}.
// p's atoms outside A are negative tokens; the copy's own atoms outside A become new tokens.
function mkStep(R, m, As, pinv, ctr) {
  const sp = R.space;
  return p => {
    const v = C.evalAt(sp, m.F, p.o, p.t), ren = new Map();
    return { o: v.o, t: v.t.map(e => {
      if (e < 0) return e;
      if (As.has(e)) return pinv.has(e) ? pinv.get(e) : e;
      if (!ren.has(e)) ren.set(e, --ctr.n);
      return ren.get(e);
    }) };
  };
}
// the orbit of p over A and the tokens of x: those become constants, all other tokens variables
function stateKey(sp, p, xt) {
  return C.canon(sp.orbits[p.o], p.t.map(e => xt.has(e) ? 1e7 - e : e)).key;
}
export function neverReturns(R, m, x, A, pi, e, block) {
  const sp = R.space, As = new Set(A), ctr = { n: -1e6 };
  const pinv = new Map([...pi].map(([a, b]) => [b, a]));
  const step = mkStep(R, m, As, pinv, ctr);
  const tok = p => ({ o: p.o, t: p.t.map(a => a > 0 && !As.has(a) ? -(1000 + a) : a) });
  // the generic run, up to its first return
  const X0 = tok(x);
  const y = { o: x.o, t: X0.t.slice() };        // tokens are fresh for every copy: X0 read generically is y
  const yt = new Set(y.t.filter(a => a < 0));
  let N0 = 0;
  { let p = y; const seen = new Set();
    for (let j = 1; j <= STEPS; j++) {
      p = step(p);
      if (j % e === 0 && C.patEq(sp, p, y)) { N0 = j; break; }
      if (!block && j >= e) return null;
      const k = (j % e) + '/' + stateKey(sp, p, yt);
      if (seen.has(k)) return null;
      seen.add(k);
    } }
  if (!N0) return null;
  // the run of x: the first copy is f itself, whose atoms may occur in x
  const v = C.evalAt(sp, m.F, x.o, x.t);
  const inX = new Set(x.t.filter(a => a > 0));
  const ren = new Map();
  let p = { o: v.o, t: v.t.map(a => {
    if (a < 0) return a;
    if (As.has(a)) return pinv.has(a) ? pinv.get(a) : a;
    if (inX.has(a)) return -(1000 + a);
    if (!ren.has(a)) ren.set(a, --ctr.n);
    return ren.get(a);
  }) };
  const seen = new Set();
  for (let j = 1; j <= STEPS; j++) {
    if (j % N0 === 0 && C.patEq(sp, p, X0)) return null;
    const k = (j % N0) + '/' + stateKey(sp, p, yt);
    if (seen.has(k)) return { N: N0, steps: j };
    seen.add(k);
    p = step(p);
  }
  return null;
}
export function findExile(R, m, block) {
  const loop = O.isLoop(m);
  if (loop && O.isId(R, m)) return null;
  let pi = new Map(), e = 1;
  if (!loop) {
    if (!block || m.src.T !== m.tgt.T || !m.src.T.strong) return null;
    ({ pi, e } = piOf(m.src, m.tgt));
  }
  const sp = R.space, X = m.src;
  const base = uniq([...X.args, ...m.tgt.args, ...pi.keys()]), BS = new Set(base);
  const W = O.instance(R, X).W;
  const supp = uniq([...m.U, ...W.supp, ...base]);
  const free = supp.filter(a => !BS.has(a));
  for (const x of C.keysIn(sp, W, supp)) {
    const own = x.t.filter(a => a > 0 && !BS.has(a));
    if (!own.length) continue;                    // x meets f only inside A: x is its own generic point
    const v = C.evalAt(sp, m.F, x.o, x.t);
    if (loop && !block && C.patEq(sp, v, x)) continue;
    const cand = free.length <= FULL ? free : uniq([...own, ...v.t.filter(a => a > 0 && !BS.has(a))]);
    for (const T of C.subsetsBySize(cand)) {
      if (own.every(a => T.includes(a))) continue;
      const A = uniq([...base, ...T]);
      const r = neverReturns(R, m, x, A, pi, e, block);
      if (r) return { x, A, N: r.N, steps: r.steps };
    }
  }
  return null;
}

// an independent look at a plain exile (N = 1, an endomorphism): the word itself, on concrete atoms, with
// `copies` explicitly renamed fresh copies (concrete.js's evaluator)
export function confirmExile(ctx, word, x, A, copies) {
  let next = Math.max(O.wordMax(word), 0, ...x.t, ...A) + 1;
  const letters = Engine.inputLetters(ctx, word, next);
  for (const l of letters) for (const a of l.atoms) if (a >= next) next = a + 1;
  const fz = C.freshen(x, null, next); next = fz.next;
  const As = new Set(A), name = ctx.space.orbits[x.o].name;
  const xc = K.point(ctx.Cc, name, fz.p.t);
  const ren0 = new Map();
  const yc = K.point(ctx.Cc, name, fz.p.t.map(a => { if (As.has(a)) return a; if (!ren0.has(a)) ren0.set(a, next++); return ren0.get(a); }));
  if (!K.samePt(K.evalWord(ctx.Cc, letters, yc), yc)) return false;
  let p = K.evalWord(ctx.Cc, letters, xc);
  for (let j = 1; j <= copies; j++) {
    if (K.samePt(p, xc)) return false;
    const ren = new Map();
    const lj = letters.map(l => ({ ...l, atoms: l.atoms.map(a => { if (As.has(a)) return a; if (!ren.has(a)) ren.set(a, next++); return ren.get(a); }) }));
    p = K.evalWord(ctx.Cc, lj, p);
  }
  return !K.samePt(p, xc);
}

export function run(dsl, mode, lim) {
  lim = Object.assign({ ms: 60000, maxLen: 1000, maxOrbits: 2e6 }, lim || {});
  const t0 = performance.now(), ctx = setup(dsl), R = ctx.R, G = ctx.input, store = O.mkStore('host');
  const S = { mode, levels: [], compositions: 0, checks: 0, checkMs: 0 };
  let hit = null;
  const done = kind => Object.assign(S, { kind, hit, orbits: store.reps.length, ms: +(performance.now() - t0).toFixed(1), checkMs: +S.checkMs.toFixed(1) });
  const check = (rec, n) => {
    const t = performance.now();
    S.checks++;
    if (mode === 'tl') {
      if (O.isLoop(rec.m) && !O.isId(R, rec.m)) {
        const p = findTL(R, rec.m);
        if (p) hit = { level: n, len: rec.word.length, kind: p.kind, x: p.x, A: p.A, ok: confirm(ctx, rec.word, p.x, p.A, p.kind).ok };
      }
    } else {
      const p = findExile(R, rec.m, mode === 'bl');
      if (p) hit = { level: n, len: rec.word.length, N: p.N, x: p.x, A: p.A, steps: p.steps,
        ok: p.N === 1 && O.isLoop(rec.m) ? confirmExile(ctx, rec.word, p.x, p.A, 40) : 'n/a' };
    }
    S.checkMs += performance.now() - t;
  };
  for (const X of N.objectsOf(R, G)) O.addIfNew(R, store, O.identity(R, X), { word: [], len: 0 });
  let frontier = store.reps.slice(); S.levels.push(frontier.length);
  for (let n = 1; frontier.length; n++) {
    if (n > lim.maxLen) return done('open: maxLen');
    const next = [];
    for (const rec of frontier) for (const gen of G.gens) {
      if (gen.m.src.T !== rec.m.tgt.T) continue;
      for (const phi of O.placementsAfter(R, gen.m, rec.m.tgt, rec.m.U)) {
        if (performance.now() - t0 > lim.ms) { S.levels.push(next.length); return done('open: time'); }
        const h = O.composeM(R, rec.m, O.renameM(R, gen.m, phi));
        S.compositions++;
        let cn;
        try { cn = O.normM(R, h); } catch (e) { if (e.name !== 'CanonLimit') throw e; S.levels.push(next.length); return done('open: canon limit'); }
        if (store.index.has(cn.key)) continue;
        const word = O.joinWords(rec.word, rec.k, [O.letterOf(gen)], phi);
        const r2 = O.addNormalized(R, store, h, cn, { word, len: word.length });
        r2.word = O.renameWord(r2.word, r2.mp, r2.k);
        next.push(r2);
        check(r2, n);
        if (hit) { S.levels.push(next.length); return done('infinite'); }
        if (store.reps.length > lim.maxOrbits) { S.levels.push(next.length); return done('open: maxOrbits'); }
      }
    }
    S.levels.push(next.length); frontier = next;
  }
  return done('closed');
}

function killDsl(sys) {                            // as ../code/research/exp3.mjs
  const names = ['a', 'b'], L = ['# ' + sys.name];
  for (const [Kd, ar] of Object.entries(sys.kinds)) L.push(`orbit ${Kd} ${ar}`);
  sys.gens.forEach((g, gi) => {
    const ps = names.slice(0, g.p);
    L.push(`gen [${ps.join(' ')}] f${gi + 1}`);
    for (const [Kd, pat, out] of g.rows) {
      const args = pat.map((j, i) => j === null ? 'x' + (i + 1) : ps[j]);
      const conds = args.filter(a => a.startsWith('x')).flatMap(v => ps.map(p => v + ' != ' + p));
      const rhs = out[0] === 'bot' ? 'bot' : out[0] + '(' + out[1].map(([s, i]) => s === 'u' ? args[i] : ps[i]).join(', ') + ')';
      L.push(`  ${Kd}(${args.join(', ')}) -> ${rhs}` + (conds.length ? ' | ' + conds.join(', ') : ''));
    }
    L.push('  bot -> bot');
  });
  return L.join('\n') + '\n';
}
export function inputs(set, files) {
  if (set === 'library') return Examples.map(e => ({ key: e.id, dsl: e.dsl }));
  if (set === 'kill') return files.flatMap(f => fs.readFileSync(f, 'utf8').trim().split('\n').map(l => { const s = JSON.parse(l); return { key: s.name, dsl: killDsl(s), ell: s.ell, ellp: s.ellp }; }));
  throw new Error('inputs: ' + set);
}
export function randomInput(set, seed) {
  const ex = Random.randomExample(seed, { category: set === 'category', maxOrbits: 3, maxDim: 2, maxGens: 2, maxSupport: 2, tlFreeGens: true });
  return ex.built ? { key: String(seed), dsl: ex.dsl } : null;
}
// wheel(q): f_b sends the point b of the orbit I to the wheel C_0, …, C_{q−1}, which every generator turns by one.
// f_b exiles b at once; a trap must turn the wheel all the way, so its length is a multiple of q; no leaks.
function wheel(q) {
  const L = [`# wheel(${q})`, 'orbit I 1'];
  for (let i = 0; i < q; i++) L.push(`orbit C${i} 1`);
  L.push('gen [b] f', '  I(b) -> C0(b)', '  I(x) -> I(x)');
  for (let i = 0; i < q; i++) L.push(`  C${i}(x) -> C${(i + 1) % q}(x)`);
  return L.join('\n') + '\n';
}
export function familyDsl(fam, nums) {
  if (fam === 'wheel') return wheel(nums[0]);
  if (fam === 'L1' || fam === 'L3') return F[fam](nums[0], F.landauPerm(nums[0]).sigma);
  return F[fam](...nums);
}

const isMain = process.argv[1] && process.argv[1].endsWith('exiles.mjs');
if (isMain) {
  const a = process.argv.slice(2);
  const opt = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
  const pos = []; for (let i = 0; i < a.length; i++) { if (a[i].startsWith('--')) i++; else pos.push(a[i]); }
  const mode = opt('--mode', 'ex'), lim = { ms: +opt('--ms', 60000), maxLen: +opt('--len', 1000) };
  let name, dsl;
  if (pos[0] === 'fam') { const nums = pos.slice(2).map(Number); name = `${pos[1]}(${nums})`; dsl = familyDsl(pos[1], nums); }
  else throw new Error('usage: see the head of the file');
  const S = run(dsl, mode, lim);
  console.log(JSON.stringify({ name, ...S, levels: S.levels.length > 14 ? S.levels.slice(0, 14).concat('…') : S.levels }));
}
