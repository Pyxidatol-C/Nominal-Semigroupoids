// research/lib.mjs — naive saturation on the new engine (the host), with the tests T and P as add-ons.
//
//   host(dsl, opts)          saturate Σ, Σ^≤2, … over orbits (the loop of test/slow.mjs, on src/),
//                            with naive's own trap/leak search at each new endomorphism, and the
//                            tests on each new record.  Stops as opts.stop says.
//   tests(ctx, m, w)         T and P on one morphism m with word w over the input (below).
//   dagger(R, m)             f† for f : X → X^π top between strong objects, without listing X†:
//                            the permutation j of the top orbits and the holonomies in Sym(r).
//   twisted(R, m, w, π, k)   h_k = m m^π ⋯ m^{π^{k−1}} by repeated squaring, with its word.
//   confirm(ctx, w, x, A, label)  Definition 5 on concrete atoms (concrete.js's evaluator; the
//                            check of concrete.js, with its "letters compose" test memoised).
//
// The tests (one procedure; which branch fires names the test):
//   Let f : X → Y be top (μ(Xf) = μ(X)), X, Y strong in one orbit, Y = X^π with π finitary.
//   N = ord(f†) (f† is a surjection of the finite set X† = Y† onto itself, Claim 16, so a permutation).
//   f' = h_N = f f^π ⋯ f^{π^{N−1}} : X → X^{π^N} has f'† = (f†)^N = id (Lemma 19: functor, invariant).
//   P (endomorphism, π = id): f' = f^N acts semi-canonically (Claim 20); if it moves a point of #_∅ X,
//     it is a trap or a leak witnessed by (x, supp X) (Lemma 14, Step 1).
//   T (f† = id, N = 1, X ≠ Y): ⟨Orbit_∅(f)⟩ is dagger-trivial, so semi-canonical throughout (Lemma 19,
//     Claim 20); if f does not act canonically (CAN? fails at x), g_B f is a trap or a leak witnessed by
//     (x^{X→Y}, supp Y) (Lemma 14, Step 2, then Step 1), g = f^π ⋯ f^{π^{e−1}}, e = ord(π).
//   TP (both at once, X ≠ Y, N > 1): Step 1 on f' if X^{π^N} = X, else Step 2 on f' (π' = π^N).
//   Every output is checked against Definition 5 (nominal.js) and on concrete atoms (confirm).
import { Core as C, Obj as O, Nom as N, Engine, DSL, Concrete as K } from '../test/load.mjs';

export { C, O, N, Engine, DSL, K };
const uniq = a => [...new Set(a)].sort((x, y) => x - y);
const nvars = p => { let n = 0; for (const e of p.t) if (e < 0) n++; return n; };
const maxArr = a => { let m = 0; for (const x of a) if (x > m) m = x; return m; };
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const lcm = (a, b) => a / gcd(a, b) * b;

export function setup(dsl, opts) {
  const parsed = DSL.parse(dsl);
  const built = DSL.build(parsed);
  const ctx = Engine.makeCtx(built, Object.assign({ dsl }, opts || {}));
  ctx.Cc = K.load(DSL.parse(dsl));
  return ctx;
}

// ---------------------------------------------------------------- naive's own search
// as test/slow.mjs's findPumpM: x over the keys of X over U = supp(m) ∪ supp(X) that m moves,
// A = supp X ∪ T for T ⊆ the atoms of x and x m outside supp X (smallest first)
export function findTL(R, m) {
  if (!O.isLoop(m) || O.isId(R, m)) return null;
  const sp = R.space, X = m.src, AS = new Set(X.args);
  const W = O.instance(R, X).W;
  for (const k of C.keysIn(sp, W, uniq([...m.U, ...W.supp]))) {
    const v = C.evalAt(sp, m.F, k.o, k.t);
    if (C.patEq(sp, k, v)) continue;
    const free = uniq([...k.t, ...v.t].filter(e => e > 0 && !AS.has(e)));
    for (const T of C.subsetsBySize(free)) {
      const A = uniq([...X.args, ...T]);
      if (N.trapAt(R, m, k, A).ok) return { kind: 'trap', x: k, A };
      if (N.leakAt(R, m, k, A).ok) return { kind: 'leak', x: k, A };
    }
  }
  return null;
}

// ---------------------------------------------------------------- f† without listing X†
// The top keys x_1, …, x_deg of the orbit T (variables −1…−r).  f† sends (x_i, s) to (x_{j(i)}, ρ_i∘s):
// ρ_i renames the variables of x_i f to the canonical key x_{j(i)}.  Around a cycle i_1 → ⋯ → i_L of j
// the holonomy is H = ρ_{i_L}∘⋯∘ρ_{i_1}, and (x, H^k∘s) ~ (x, s) iff H^k ∈ G_{i_1}, the variable
// permutations fixing x_{i_1}.  So ord(f†) = lcm over the cycles of L·min{k ≥ 1 : H^k ∈ G}.
function topKeys(R, T) {
  if (T._topKeys) return T._topKeys;
  const r = T.mu[0];
  const all1n = [...Array(T.n).keys()].map(i => i + 1);
  T._topKeys = C.keysIn(R.space, T.W, all1n).filter(k => nvars(k) === r);
  return T._topKeys;
}
// H a permutation (Map) of the variables; powers through its cycles
function permPow(H, k) {
  const out = new Map(), seen = new Set();
  for (const a of H.keys()) {
    if (seen.has(a)) continue;
    const cyc = []; let b = a; while (!seen.has(b)) { seen.add(b); cyc.push(b); b = H.get(b); }
    cyc.forEach((c, i) => out.set(c, cyc[(i + k) % cyc.length]));
  }
  return out;
}
function permOrd(H) {
  const seen = new Set(); let o = 1;
  for (const a of H.keys()) { if (seen.has(a)) continue; let L = 0, b = a; while (!seen.has(b)) { seen.add(b); b = H.get(b); L++; } o = lcm(o, L); }
  return o;
}
function minPeriod(H, ok) {
  let k = permOrd(H);
  for (let p = 2; p <= k; p++) {
    if (k % p) continue;
    while (k % p === 0 && ok(permPow(H, k / p))) k /= p;
  }
  return k;
}
export function dagger(R, m) {
  const sp = R.space, X = m.src, Y = m.tgt, T = X.T;
  if (Y.T !== T) return { ok: false, why: 'X and Y in different orbits' };
  if (!T.strong) return { ok: false, why: 'not strong' };
  const r = T.mu[0];
  if (r < 1) return { ok: false, why: 'dimension 0' };
  const tops = topKeys(R, T);
  const toX = new Map(X.args.map((a, i) => [i + 1, a]));
  const fromY = new Map(Y.args.map((a, i) => [a, i + 1]));
  const j = [], rho = [];
  for (const xi of tops) {
    const x = { o: xi.o, t: xi.t.map(v => v > 0 ? toX.get(v) : v) };
    const y = C.evalAt(sp, m.F, x.o, x.t);
    const vx = uniq(x.t.filter(e => e < 0)), vy = uniq(y.t.filter(e => e < 0));
    if (vy.length !== vx.length || vx.some(v => !vy.includes(v))) return { ok: false, why: 'low: a generic point loses a fresh atom' };
    if (y.t.some(v => v > 0 && !fromY.has(v))) return { ok: false, why: 'low: a generic value has an atom outside supp Y' };
    const c = C.canon(sp.orbits[y.o], y.t.map(v => v < 0 ? v : fromY.get(v)));
    const jj = tops.findIndex(t => t.key === c.key);
    if (jj < 0) return { ok: false, why: 'low: a generic value is not generic' };
    j.push(jj);
    rho.push(new Map(c.map.map((orig, k) => [orig, -(k + 1)])));
  }
  if (new Set(j).size !== j.length) return { ok: false, why: 'low: f† is not onto' };
  // cycles of j, holonomies, orders
  const inG = (xi, H) => C.patEq(sp, { o: xi.o, t: xi.t.map(e => e < 0 ? H.get(e) : e) }, xi);
  const seen = new Array(j.length).fill(false);
  let order = 1, identity = true; const cycles = [];
  for (let i0 = 0; i0 < j.length; i0++) {
    if (seen[i0]) continue;
    const cyc = []; let i = i0; while (!seen[i]) { seen[i] = true; cyc.push(i); i = j[i]; }
    let H = new Map([...Array(r).keys()].map(k => [-(k + 1), -(k + 1)]));
    for (const i of cyc) { const Hn = new Map(); for (const [v, w] of H) Hn.set(v, rho[i].get(w)); H = Hn; }
    // smallest k with H^k ∈ G: the k with H^k ∈ G form kℤ ∋ ord(H), so strip prime factors of ord(H)
    const k = minPeriod(H, Hk => inG(tops[i0], Hk));
    const per = cyc.length * k;
    if (per !== 1) identity = false;
    cycles.push({ L: cyc.length, k });
    order = lcm(order, per);
  }
  return { ok: true, j, order, identity, cycles, deg: tops.length, r };
}

// ---------------------------------------------------------------- π and the twisted power
// π: β on supp X (X^β = Y), each maximal β-chain from supp X ∖ supp Y to supp Y ∖ supp X closed
// into a cycle (as engine.js's Lemma 14)
export function piOf(X, Y) {
  const beta = N.beta(X, Y);
  const sX = new Set(X.args), sY = new Set(Y.args);
  const pi = new Map();
  for (const a of X.args) pi.set(a, beta.get(a));
  for (const a1 of X.args) if (!sY.has(a1)) { let a = a1; while (sX.has(a)) a = beta.get(a); pi.set(a, a1); }
  let e = 1; const seen = new Set();
  for (const a of pi.keys()) { if (seen.has(a)) continue; let L = 0, b = a; while (!seen.has(b)) { seen.add(b); b = pi.get(b); L++; } e = lcm(e, L); }
  return { pi, e };
}
function piPow(pi, k) {
  const out = new Map();
  for (const a of pi.keys()) { let b = a; for (let s = 0; s < k; s++) b = pi.get(b); out.set(a, b); }
  return out;
}
function piPowFast(pi, k) {
  // cycle decomposition: π^k on each cycle
  const out = new Map(), seen = new Set();
  for (const a of pi.keys()) {
    if (seen.has(a)) continue;
    const cyc = []; let b = a; while (!seen.has(b)) { seen.add(b); cyc.push(b); b = pi.get(b); }
    const L = cyc.length, s = k % L;
    cyc.forEach((c, i) => out.set(c, cyc[(i + s) % L]));
  }
  return out;
}
const renameAll = (R, m, p) => O.renameM(R, m, new Map(m.U.map(a => [a, p.has(a) ? p.get(a) : a])));
const renameWordAll = (w, p) => w.map(l => ({ g: l.g, atoms: l.atoms.map(a => p.has(a) ? p.get(a) : a) }));
// h_k = m m^π ⋯ m^{π^{k−1}}, h_{a+b} = h_a (h_b)^{π^a}; the word of each segment evaluates to its
// morphism whatever atoms the other segments use, so the words concatenate as they are
export function twisted(R, m, w, pi, k, stats) {
  let res = null, rw = null, rs = 0;
  let base = m, bw = w, bs = 1;
  let kk = k;
  const comp = (a, b) => { stats.compositions++; const c = O.composeM(R, a, b); if (!c) throw new Error('twisted: copies do not compose'); return c; };
  while (kk > 0) {
    if (kk % 2 === 1) {
      if (!res) { res = base; rw = bw; rs = bs; }
      else { const p = piPowFast(pi, rs); res = comp(res, renameAll(R, base, p)); rw = rw.concat(renameWordAll(bw, p)); rs += bs; }
    }
    kk = Math.floor(kk / 2);
    if (kk > 0) { const p = piPowFast(pi, bs); base = comp(base, renameAll(R, base, p)); bw = bw.concat(renameWordAll(bw, p)); bs *= 2; }
  }
  return { h: res, w: rw };
}

// ---------------------------------------------------------------- the tests
// m : X → Y with its word w over ctx.input (record coordinates: atoms of m are 1..k, dangling > k)
export function tests(ctx, m, w, opt) {
  opt = opt || {};
  const R = ctx.R, sp = R.space, X = m.src, Y = m.tgt;
  const stats = { compositions: 0 };
  const t0 = Date.now();
  const out = r => Object.assign(r, { compositions: stats.compositions, ms: Date.now() - t0 });
  if (O.isLoop(m) && O.isId(R, m)) return out({ fired: null, why: 'identity' });
  const dg = dagger(R, m);
  if (!dg.ok) return out({ fired: null, why: dg.why });
  const endo = O.objKey(X) === O.objKey(Y);
  const { pi, e } = endo ? { pi: new Map(), e: 1 } : piOf(X, Y);
  const Nd = dg.order;
  if (!endo && Nd !== 1 && opt.noTP) return out({ fired: null, why: 'f† ≠ id (TP off)', N: Nd });
  // f' = h_N
  const fp = Nd === 1 ? { h: m, w } : twisted(R, m, w, pi, Nd, stats);
  const f1 = fp.h;
  if (O.objKey(f1.src) === O.objKey(f1.tgt)) {
    // Step 1 (P; or TP when X ≠ Y and π^N fixes X)
    const test = endo ? 'P' : 'TP';
    const sf = N.semiFail(R, f1);
    if (sf) return out({ fired: false, test, why: 'BUG? f\' is dagger-trivial but SEMI? fails', bug: true, N: Nd });
    const Xs = f1.src, W = O.instance(R, Xs).W;
    let x = null;
    for (const k of C.keysIn(sp, W, uniq([...f1.U, ...W.supp]))) {
      if (!N.isGeneric(R, Xs, k, [])) continue;
      const v = C.evalAt(sp, f1.F, k.o, k.t);
      if (!C.patEq(sp, v, k)) { x = k; break; }
    }
    if (!x) return out({ fired: false, test, why: 'f^N acts canonically', N: Nd });
    return out(finish(ctx, test, f1, fp.w, x, Xs.args, { N: Nd, e, dag: dg }));
  }
  // Step 2 (T; or TP with π' = π^N)
  const test = Nd === 1 ? 'T' : 'TP';
  const X1 = f1.src, Y1 = f1.tgt;
  const sf = N.semiFail(R, f1);
  if (sf) return out({ fired: false, test, why: 'BUG? f\' is dagger-trivial but SEMI? fails', bug: true, N: Nd });
  const fail = N.canFail(R, f1);
  if (!fail) return out({ fired: false, test, why: 'f\' acts canonically', N: Nd });
  let next = Math.max(maxArr(f1.U), O.wordMax(fp.w), maxArr(fail.x.t)) + 1;
  const fx = C.freshen(fail.x, null, next); next = fx.next;
  const x = fx.p;
  const { pi: p1, e: e1 } = piOf(X1, Y1);
  // g = h_{e−1}^π' : Y1 → X1
  const he = e1 - 1 >= 1 ? twisted(R, f1, fp.w, p1, e1 - 1, stats) : null;
  const g = renameAll(R, he.h, p1), gWord = renameWordAll(he.w, p1);
  if (O.objKey(g.src) !== O.objKey(Y1) || O.objKey(g.tgt) !== O.objKey(X1)) return out({ fired: false, test, why: 'BUG? g is not Y → X', bug: true });
  // g_B: g's atoms outside supp X ∪ supp Y renamed to unused atoms (avoiding B = supp_X(x))
  next = Math.max(next, O.wordMax(gWord) + 1);
  const keep = new Set([...X1.args, ...Y1.args]);
  const rho = new Map();
  for (const a of g.U) rho.set(a, keep.has(a) ? a : next++);
  const gB = O.renameM(R, g, rho);
  const rw = O.renameWordFresh(gWord, rho, next); next = rw.next;
  const y0 = N.rebase(x, X1, Y1);
  const y0gB = C.evalAt(sp, gB.F, y0.o, y0.t);
  if (!C.patEq(sp, y0gB, x)) return out({ fired: false, test, why: 'BUG? y_0 g_B ≠ x', bug: true });
  stats.compositions++;
  const psi = O.composeM(R, gB, f1);
  if (!psi || !O.isLoop(psi)) return out({ fired: false, test, why: 'BUG? ψ is not an endomorphism', bug: true });
  return out(finish(ctx, test, psi, rw.w.concat(fp.w), y0, Y1.args, { N: Nd, e: e1, dag: dg }));
}
function finish(ctx, test, psi, word, x0, Aargs, info) {
  const R = ctx.R, sp = R.space;
  const x0img = C.evalAt(sp, psi.F, x0.o, x0.t);
  const label = N.isGeneric(R, psi.src, x0img, []) ? 'trap' : 'leak';
  const A = uniq(Aargs.slice());
  const tr = N.trapAt(R, psi, x0, A), lk = N.leakAt(R, psi, x0, A);
  const def5 = label === 'trap' ? tr.ok : lk.ok;
  const tc = Date.now();
  const conf = confirm(ctx, word, x0, A, label);
  const confirmMs = Date.now() - tc;
  return { fired: def5 && conf.ok, test, label, both: { trap: tr.ok, leak: lk.ok }, def5, concrete: conf.ok, concreteItems: conf.ok ? undefined : conf.items,
    len: word.length, confirmMs, x: conf.x, A, N: info.N, e: info.e, cycles: info.dag.cycles, bug: !(def5 && conf.ok) };
}

// ---------------------------------------------------------------- concrete confirmation
// concrete.js's checkCert, item by item, with its "letters compose" comparison memoised per pair of
// instances (equal instances are equal sets); evaluation is concrete.js's own
const sameMemo = new WeakMap();
function sameInst(Cc, a, b) {
  const ka = a.name + '(' + a.args.join(',') + ')', kb = b.name + '(' + b.args.join(',') + ')';
  if (ka === kb) return true;
  let M = sameMemo.get(Cc); if (!M) { M = new Map(); sameMemo.set(Cc, M); }
  const k = ka + '|' + kb;
  if (!M.has(k)) M.set(k, K.sameInstance(Cc, a.name, a.args, b.name, b.args));
  return M.get(k);
}
function ends(Cc, l) {
  const g = Cc.gens[l.gen];
  const asg = new Map(g.supp.map((a, i) => [a, l.atoms[i]]));
  return { src: { name: g.src.name, args: g.src.args.map(a => asg.get(a)) }, tgt: { name: g.tgt.name, args: g.tgt.args.map(a => asg.get(a)) } };
}
export function checkCertFast(Cc, cert) {
  const items = [];
  const item = (label, ok) => { items.push({ label, ok: !!ok }); return ok; };
  const w = cert.word, x = cert.x, A = new Set(cert.A);
  const E = w.map(l => ends(Cc, l));
  let composes = true;
  for (let i = 0; i + 1 < E.length; i++) if (!sameInst(Cc, E[i].tgt, E[i + 1].src)) { composes = false; break; }
  item('the letters compose', composes);
  const first = E[0].src, last = E[E.length - 1].tgt;
  const endo = item('an endomorphism', sameInst(Cc, first, last));
  const inX = item('x lies in X', K.has(Cc, first.name, first.args, x));
  // an instance without parameters is equivariant (least support ∅); leastParams would list every
  // point over maxDim + 1 atoms first, d! of them for 𝔸^(d)
  const lp = first.args.length ? K.leastParams(Cc, first.name, first.args) : [];
  item('A ⊇ supp X', lp.every(a => A.has(a)));
  if (!composes || !endo || !inX) return { ok: false, items, trap: false, leak: false };
  const B = new Set(); for (const l of w) for (const a of l.atoms) B.add(a);
  const fresh = (used, n) => { let m = 0; for (const a of used) if (a > m) m = a; return Array.from({ length: n }, (_, i) => m + 1 + i); };
  const gfAt = p => {
    const used = [...A, ...B, ...p.t];
    const outside = p.t.filter(a => !A.has(a));
    const fr = fresh(used, outside.length);
    const ren = new Map(outside.map((a, i) => [a, fr[i]]));
    const y = K.point(Cc, p.o, p.t.map(a => ren.has(a) ? ren.get(a) : a));
    const yf = K.evalWord(Cc, w, y);
    return { ok: K.samePt(y, yf) };
  };
  const g1 = item('GF at x', gfAt(x).ok);
  const xf = K.evalWord(Cc, w, x);
  const moves = item('x f ≠ x', !K.samePt(x, xf));
  let g2; try { g2 = gfAt(xf); } catch (e) { g2 = { ok: false }; }
  const trapOk = item('trap: GF at x f', g2.ok);
  const xs = new Set(xf.t);
  const leakOk = item('leak: an atom of supp_A(x) missing from supp(x f)', x.t.some(a => !A.has(a) && !xs.has(a)));
  const base = composes && endo && inX && lp.every(a => A.has(a)) && g1 && moves;
  return { ok: base && (trapOk || leakOk), items, trap: base && trapOk, leak: base && leakOk, xf };
}
// a word over ctx.input, a witness (x a key: variables made fresh atoms), on concrete atoms
export function confirm(ctx, word, x, A, label) {
  let next = Math.max(O.wordMax(word), maxArr(x.t), maxArr(A)) + 1;
  const letters = Engine.inputLetters(ctx, word, next);
  for (const l of letters) for (const a of l.atoms) if (a >= next) next = a + 1;
  const xf = C.freshen(x, null, next);
  const xc = K.point(ctx.Cc, ctx.space.orbits[x.o].name, xf.p.t);
  const r = checkCertFast(ctx.Cc, { word: letters, x: xc, A });
  return { ok: r.ok && (label === 'trap' ? r.trap : r.leak), items: r.items, x: xc, letters };
}

// ---------------------------------------------------------------- the host saturation
// opts: maxLen, maxOrbits, ms, search (naive's own search, default true), tests (default false),
// stop: 'naive' | 'test' | 'first' (either) | 'none'; onRecord(rec, level)
export function host(dsl, opts) {
  opts = Object.assign({ maxLen: 1000, maxOrbits: 1e6, ms: 60000, search: true, tests: false, stop: 'first' }, opts || {});
  const t0 = Date.now();
  const ctx = setup(dsl);
  const R = ctx.R, G = ctx.input;
  const store = O.mkStore('host');
  const S = { ctx, store, levels: [], levelMs: [], whyCounts: {}, compositions: 0, testMs: 0, searchMs: 0, testComps: 0, testRuns: 0, fires: [], naive: null, firstTest: null, bugs: [] };
  const done = kind => Object.assign(S, { kind, ms: Date.now() - t0 });
  for (const X of N.objectsOf(R, G)) { const rec = O.addIfNew(R, store, O.identity(R, X), { word: [], len: 0 }); if (rec) rec.level = 0; }
  let frontier = store.reps.slice();
  S.levels.push(frontier.length);
  const onNew = (rec, n) => {
    let lastR = null;
    if (opts.tests) {
      const tt = Date.now();
      let r;
      try { r = tests(ctx, rec.m, rec.word, opts); } catch (e) { r = { fired: false, why: 'exception: ' + e.message, bug: true }; }
      S.testMs += Date.now() - tt; S.testComps += r.compositions || 0; S.testRuns++; lastR = r;
      if (r.bug) S.bugs.push({ level: n, why: r.why, test: r.test, items: r.concreteItems, word: rec.word });
      const wk = r.fired ? 'fired ' + r.test : (r.test ? r.test + ': ' : '') + (r.why || '?');
      S.whyCounts[wk] = (S.whyCounts[wk] || 0) + 1;
      if (r.fired) { const f = Object.assign({ level: n, rec: rec.id, recLen: rec.word.length }, r); S.fires.push(f); if (!S.firstTest) S.firstTest = Object.assign({ atMs: Date.now() - t0 }, f); }
    }
    if (opts.search && O.isLoop(rec.m) && !O.isId(R, rec.m)) {
      const ts = Date.now();
      const p = findTL(R, rec.m);
      if (p) {
        const c = confirm(ctx, rec.word, p.x, p.A, p.kind);
        if (c.ok && !S.naive) S.naive = { level: n, kind: p.kind, len: rec.word.length, x: c.x, A: p.A, atMs: Date.now() - t0, tests: lastR ? (lastR.fired ? 'fired ' + lastR.test : (lastR.test ? lastR.test + ': ' : '') + lastR.why) : null };
        if (!c.ok) S.bugs.push({ level: n, why: 'naive witness not confirmed concretely' });
      }
      S.searchMs += Date.now() - ts;
    }
    if (opts.onRecord) opts.onRecord(rec, n, ctx);
  };
  for (const rec of store.reps) onNew(rec, 0);
  const stopNow = () => (opts.stop === 'naive' && S.naive) || (opts.stop === 'test' && S.firstTest) || (opts.stop === 'first' && (S.naive || S.firstTest));
  if (stopNow()) return done('stopped');
  for (let n = 1; frontier.length; n++) {
    if (n > opts.maxLen) return done('open: maxLen ' + opts.maxLen);
    const next = [];
    for (const rec of frontier) for (const gen of G.gens) {
      if (gen.m.src.T !== rec.m.tgt.T) continue;
      for (const phi of O.placementsAfter(R, gen.m, rec.m.tgt, rec.m.U)) {
        if (Date.now() - t0 > opts.ms) { S.levels.push(next.length); return done('open: time ' + opts.ms / 1000 + ' s'); }
        const h = O.composeM(R, rec.m, O.renameM(R, gen.m, phi));
        S.compositions++;
        let cn;
        try { cn = O.normM(R, h); }
        catch (e) { if (e.name !== 'CanonLimit') throw e; S.levels.push(next.length); S.why = 'canonical form over ' + h.U.length + ' atoms: more than ' + R.canonLimit + ' serializations'; return done('open: canon limit'); }
        if (store.index.has(cn.key)) continue;
        const word = O.joinWords(rec.word, rec.k, [O.letterOf(gen)], phi);
        const r2 = O.addNormalized(R, store, h, cn, { word, len: word.length });
        r2.word = O.renameWord(r2.word, r2.mp, r2.k);
        r2.level = n;
        next.push(r2);
        if (store.reps.length > opts.maxOrbits) { S.levels.push(next.length); return done('open: maxOrbits ' + opts.maxOrbits); }
        onNew(r2, n);
        if (stopNow()) { S.levels.push(next.length); return done('stopped'); }
      }
    }
    S.levels.push(next.length); S.levelMs.push(Date.now() - t0);
    frontier = next;
  }
  return done('closed');
}
