// ============================================================================
//  nominal.js — the notions of the notes, as finite tests on representatives.
//  Each test says what it compares with what.
//
//    μ (Definition 3), top (§5), generic points (Definition 2, Lemma (Generic
//    points of a set)), generic fixing (Definition 4 via the Fixing Lemma (a)),
//    traps and leaks (Definition 5), rebasing (Definition 8), acting
//    canonically (§4) and semi-canonically (§4.2), X† and f† (§5).
//  These numbers are those of MT26, for engine.js. The page uses only the exiles
//  (exileAt, isExileSearch), numbered as in Exiles.tex (round5.md).
// ============================================================================
const Nom = (() => {
  'use strict';
  const C = (typeof Core !== 'undefined') ? Core : require('./core.js');
  const O = (typeof Obj !== 'undefined') ? Obj : require('./objects.js');
  const nvars = p => { let n = 0; for (const e of p.t) if (e < 0) n++; return n; };
  const distinctVars = p => [...new Set(p.t.filter(e => e < 0))];

  // ------------------------------------------------------------------ μ
  const muOf = (R, ref) => ref.T.mu;
  // the objects of ⟨G⟩: sources and targets of the generators, one per orbit
  function objectsOf(R, G) {
    const seen = new Map();
    for (const g of G.gens) for (const X of [g.m.src, g.m.tgt]) if (!seen.has(X.T)) seen.set(X.T, X);
    return [...seen.values()];
  }
  function muMax(objs) { let mu = [-Infinity, 0]; for (const X of objs) if (C.muLess(mu, X.T.mu)) mu = X.T.mu; return mu; }
  const muSigma = (R, G) => muMax(objectsOf(R, G));
  // μ(X m), computed over A = m.U ⊇ supp(Xm): each A-orbit of X maps onto an A-orbit (Lemma after Definition 3 (c))
  function imgMu(R, m) {
    const sp = R.space;
    const Ws = O.instance(R, m.src).W;
    const vals = new Map();
    for (const k of C.keysIn(sp, Ws, O.uniqSorted([...m.U, ...Ws.supp]))) {
      const v = C.evalAt(sp, m.F, k.o, k.t);
      const c = C.canon(sp.orbits[v.o], v.t);
      vals.set(c.key, nvars(c));
    }
    let r = -Infinity, d = 0;
    for (const n of vals.values()) { if (n > r) { r = n; d = 1; } else if (n === r) d++; }
    return [r, d];
  }
  function isTop(R, m, mu) { const im = imgMu(R, m); return { top: C.muEq(im, mu), imgMu: im }; }

  // --------------------------------------------------------- generic points
  // x ∈ #_B X iff x has dim(X) atoms outside supp(X) ∪ B (variables are such atoms)
  function isGeneric(R, X, p, B) {
    const S = new Set([...X.args, ...(B || [])]);
    let n = 0;
    for (const e of p.t) if (e < 0 || !S.has(e)) n++;
    return n === X.T.mu[0];
  }
  // #_B X for any B: its deg(X) orbits, one key each over supp X with dim X variables
  // (Lemma (Generic points of a set); the variables avoid every B)
  function GEN(R, X) {
    const W = O.instance(R, X).W;
    const r = X.T.mu[0];
    return C.keysIn(R.space, W, O.uniqSorted(X.args.slice())).filter(k => nvars(k) === r);
  }

  // ------------------------------------------------------ generic fixing
  // Definition 4 via the Fixing Lemma (a): f generically fixes Orbit_A(p) iff f fixes one point
  // of #_B Orbit_A(p) for B ⊇ supp f: p with its atoms outside A replaced by fresh variables.
  function gf(R, m, p, A) {
    const sp = R.space;
    const y = C.genericize(sp, p.o, p.t, new Set(A));
    const v = C.evalOrUndef(sp, m.F, y.o, y.t);
    return { ok: v.o !== sp.UNDEF && C.patEq(sp, v, y), point: y, value: v };
  }
  // Definition 5, clause by clause; both kinds are reported
  function witnessClauses(R, m, p, A) {
    const sp = R.space;
    const As = new Set(A);
    const X = m.src;
    const cl = {};
    cl.loop = O.isLoop(m);
    cl.AcontainsSuppX = X.args.every(a => As.has(a));
    const Ws = O.instance(R, X).W;
    cl.inX = C.setHas(sp, Ws, p);
    if (!cl.loop || !cl.inX) return cl;
    const pm = C.evalAt(sp, m.F, p.o, p.t);
    cl.pm = pm;
    const g1 = gf(R, m, p, A);
    cl.gfX = g1.ok; cl.gfXpoint = g1.point; cl.gfXvalue = g1.value;
    cl.moved = !C.patEq(sp, pm, p);
    const g2 = gf(R, m, pm, A);
    cl.gfXf = g2.ok; cl.gfXfpoint = g2.point; cl.gfXfvalue = g2.value;
    const suppA = p.t.filter(e => e < 0 || !As.has(e));
    const lost = suppA.filter(e => !pm.t.includes(e));
    cl.lost = lost;
    return cl;
  }
  function trapAt(R, m, p, A) {
    const cl = witnessClauses(R, m, p, A);
    return { ok: !!(cl.loop && cl.AcontainsSuppX && cl.inX && cl.gfX && cl.moved && cl.gfXf), clauses: cl };
  }
  function leakAt(R, m, p, A) {
    const cl = witnessClauses(R, m, p, A);
    return { ok: !!(cl.loop && cl.AcontainsSuppX && cl.inX && cl.gfX && cl.lost && cl.lost.length > 0), clauses: cl };
  }
  // the search over A with supp X ⊆ A ⊆ supp(m) (margin remark beside Lemma 6) and x over the
  // keys of X over supp(m); returns the first witness of each kind
  function isTrapSearch(R, m) {
    const sp = R.space;
    if (!O.isLoop(m)) return { trap: null, leak: null };
    const X = m.src;
    const C0 = O.uniqSorted(m.gsupp.slice());
    const AX = new Set(X.args);
    const extraAtoms = C0.filter(a => !AX.has(a));
    const keys = C.keysIn(sp, O.instance(R, X).W, O.uniqSorted([...C0, ...O.instance(R, X).W.supp]));
    let trap = null, leak = null;
    for (const T of C.subsetsBySize(extraAtoms)) {
      const A = [...X.args, ...T];
      for (const k of keys) {
        if (!trap && trapAt(R, m, k, A).ok) trap = { x: k, A: O.uniqSorted(A.slice()) };
        if (!leak && leakAt(R, m, k, A).ok) leak = { x: k, A: O.uniqSorted(A.slice()) };
        if (trap && leak) return { trap, leak };
      }
    }
    return { trap, leak };
  }

  // ------------------------------------------------------ exiles (Exiles.tex, Definition 4)
  // y f' for a copy f' of m over S that is independent of y and of all atoms below next: the atoms of y outside S are
  // no atoms of f', so they are read as variables; the atoms of m outside S that show up in the value are new
  function byCopy(R, m, y, Ss, next) {
    const sp = R.space, to = new Map(), back = new Map(), fresh = new Map();
    const v = C.evalOrUndef(sp, m.F, y.o, y.t.map(e => {
      if (Ss.has(e)) return e;
      if (!to.has(e)) { const w = -(to.size + 1); to.set(e, w); back.set(w, e); }
      return to.get(e);
    }));
    if (v.o === sp.UNDEF) return { y: v, next };
    return { y: { o: v.o, t: v.t.map(e => { if (e < 0) return back.get(e); if (Ss.has(e)) return e; if (!fresh.has(e)) fresh.set(e, next++); return fresh.get(e); }) }, next };
  }
  // does m : X → X exile x over S? By Claim 7 it does iff x m₁ = x and x m m₁ ⋯ m_{k−1} ≠ x, where X has k S-orbits
  // and m₁, m₂, … are independent copies of m over S; and once back at x, always at x. path: x m, x m m₁, … until x
  // is back, or all of them
  function exileAt(R, m, x, S) {
    const sp = R.space, X = m.src, Ss = new Set(S), W = O.instance(R, X).W;
    const cl = { loop: O.isLoop(m), ScontainsSuppX: X.args.every(a => Ss.has(a)), inX: C.setHas(sp, W, x) };
    if (!cl.loop || !cl.ScontainsSuppX || !cl.inX) return { ok: false, clauses: cl };
    let next = Math.max(0, ...m.U, ...m.F.supp, ...W.supp, ...S, ...x.t) + 1;
    const fx = C.freshen(x, null, next); next = fx.next; x = fx.p;
    cl.fixed = C.patEq(sp, byCopy(R, m, x, Ss, next).y, x);
    if (!cl.fixed) return { ok: false, clauses: cl };
    const k = C.keysIn(sp, W, O.uniqSorted([...S, ...W.supp])).length;
    let y = C.evalAt(sp, m.F, x.o, x.t);
    const path = [y];
    for (let n = 1; n < k && !C.patEq(sp, y, x); n++) { const r = byCopy(R, m, y, Ss, next); y = r.y; next = r.next; path.push(y); }
    cl.back = C.patEq(sp, y, x);
    return { ok: !cl.back, clauses: cl, k, path };
  }
  // the first exile of m, over S with supp X ⊆ S ⊆ supp(m) by size, and x over the keys of X over supp(m) (enough by
  // the margin remark at Claim 7): {x, S}, or null
  function isExileSearch(R, m) {
    if (!O.isLoop(m)) return null;
    const X = m.src, W = O.instance(R, X).W, AX = new Set(X.args);
    const C0 = O.uniqSorted(m.gsupp.slice());
    const keys = C.keysIn(R.space, W, O.uniqSorted([...C0, ...W.supp]));
    for (const T of C.subsetsBySize(C0.filter(a => !AX.has(a)))) {
      const S = O.uniqSorted([...X.args, ...T]);
      for (const x of keys) if (exileAt(R, m, x, S).ok) return { x, S };
    }
    return null;
  }

  // -------------------------------------------------------------- rebasing
  // the bijection supp X → supp Y with X^β = Y, for X, Y in one strong orbit
  function beta(X, Y) {
    if (X.T !== Y.T) throw new Error('beta: the objects lie in different orbits');
    if (!X.T.strong) throw new Error('beta: the object is not strong');
    return new Map(X.args.map((a, i) => [a, Y.args[i]]));
  }
  // x^{X→Y} for x ∈ #_{supp Y} X: rename the atoms of x in supp X by β, keep the others (Definition 8)
  function rebase(p, X, Y) {
    const b = beta(X, Y);
    return { o: p.o, t: p.t.map(e => e > 0 && b.has(e) ? b.get(e) : e) };
  }
  // CAN?: on the keys over C = m.U lying in #_{supp Y} X, compare x m with x^{X→Y}.
  // One key per C-orbit suffices: both sides are C-supported there (Lemma 9(c)).
  function canFail(R, m) { return firstFail(R, m, false); }
  // SEMI?: the same comparison on the deg(X) keys of #_{m.U} X (atoms outside supp X all fresh)
  function semiFail(R, m) { return firstFail(R, m, true); }
  function firstFail(R, m, semi) {
    const sp = R.space;
    const X = m.src, Y = m.tgt;
    const keys = semi ? GEN(R, X) : C.keysIn(sp, O.instance(R, X).W, O.uniqSorted([...m.U, ...O.instance(R, X).W.supp])).filter(k => isGeneric(R, X, k, Y.args));
    for (const k of keys) {
      const v = C.evalAt(sp, m.F, k.o, k.t);
      const rb = rebase(k, X, Y);
      if (!C.patEq(sp, v, rb)) return { x: k, xm: v, rebased: rb };
    }
    return null;
  }

  // ---------------------------------------------------------------- X†, f†
  function* perms(arr) {
    if (arr.length <= 1) { yield arr.slice(); return; }
    for (let i = 0; i < arr.length; i++) for (const p of perms(arr.slice(0, i).concat(arr.slice(i + 1)))) yield [arr[i], ...p];
  }
  // X† of a strong object orbit T: pairs (i, an ordering of the fresh atoms of the i-th top
  // key x_i), up to G_i = the permutations of those atoms fixing x_i (as a point)
  function dagSet(R, T) {
    if (T.dag) return T.dag;
    const sp = R.space;
    const all1n = [...Array(T.n).keys()].map(i => i + 1);
    const r = T.mu[0];
    const tops = C.keysIn(sp, T.W, all1n).filter(k => nvars(k) === r);
    const groups = tops.map(x => {
      const F = distinctVars(x).sort((a, b) => b - a);   // -1, -2, …
      const G = [];
      for (const s of perms(F)) {
        const sg = new Map(F.map((v, i) => [v, s[i]]));
        if (C.patEq(sp, { o: x.o, t: x.t.map(e => e < 0 ? sg.get(e) : e) }, x)) G.push(sg);
      }
      return { x, F, G };
    });
    const elems = [], index = new Map();
    groups.forEach((g, i) => {
      for (const a of perms(g.F)) {
        const rep = minOrdering(a, g.G);
        const key = i + ':' + rep.join(',');
        if (index.has(key)) continue;
        index.set(key, elems.length);
        elems.push({ i, a: rep });
      }
    });
    T.dag = { tops: groups, elems, index, r };
    return T.dag;
  }
  function minOrdering(a, G) {
    let best = null;
    for (const sg of G) { const b = a.map(v => sg.get(v)); if (best === null || C.lexLess(b, best)) best = b; }
    return best;
  }
  // f† as an index array X† → Y† (Claim 18; one evaluation per element). Checks Claim 16 (E4).
  function dagOf(R, m) {
    const sp = R.space;
    const X = m.src, Y = m.tgt;
    const dx = dagSet(R, X.T), dy = dagSet(R, Y.T);
    const toX = new Map(X.args.map((a, i) => [i + 1, a]));
    const fromY = new Map(Y.args.map((a, i) => [a, i + 1]));
    const out = [];
    for (const e of dx.elems) {
      const xi = dx.tops[e.i].x;
      const x = { o: xi.o, t: xi.t.map(v => v > 0 ? toX.get(v) : v) };
      const y = C.evalAt(sp, m.F, x.o, x.t);
      const vx = distinctVars(x), vy = distinctVars(y);
      const fail = msg => { const err = new Error('E4: Claim 16: ' + msg); err.code = 'E4'; err.point = x; err.value = y; return err; };
      if (vy.length !== vx.length || vx.some(v => !vy.includes(v)) || vy.length !== dy.r) throw fail('the value of a generic point is not generic (its fresh atoms are not kept)');
      const yt = y.t.map(v => { if (v < 0) return v; if (!fromY.has(v)) throw fail('the value of a generic point has an atom outside supp(Y)'); return fromY.get(v); });
      const c = C.canon(sp.orbits[y.o], yt);
      const j = dy.tops.findIndex(g => C.canon(sp.orbits[g.x.o], g.x.t).key === c.key);
      if (j < 0) throw fail('the value of a generic point lies in no top orbit of Y');
      const rho = new Map(c.map.map((orig, k) => [orig, -(k + 1)]));
      const b = minOrdering(e.a.map(v => rho.get(v)), dy.tops[j].G);
      const idx = dy.index.get(j + ':' + b.join(','));
      if (idx === undefined) throw new Error('dagOf: internal error');
      out.push(idx);
    }
    return out;
  }
  const dagId = (X, Y, arr) => X.T.id + '>' + Y.T.id + ':' + arr.join(',');
  const dagCompose = (a, b) => a.map(i => b[i]);
  const dagIdentity = T => [...Array(T.dag.elems.length).keys()];
  // surj(m, n) = Σ_j (−1)^j C(n, j) (n − j)^m, the number of surjections from an m-set onto an n-set
  function surj(m, n) {
    m = BigInt(m); n = BigInt(n);
    let s = 0n, binom = 1n;
    for (let j = 0n; j <= n; j++) {
      if (j > 0n) binom = binom * (n - j + 1n) / j;
      const term = binom * (n - j) ** m;
      s += (j % 2n === 0n) ? term : -term;
    }
    return s;
  }

  return { muOf, objectsOf, muMax, muSigma, imgMu, isTop, isGeneric, GEN, gf, witnessClauses, trapAt, leakAt, isTrapSearch, exileAt, isExileSearch,
    beta, rebase, canFail, semiFail, dagSet, dagOf, dagId, dagCompose, dagIdentity, surj, perms };
})();
if (typeof module !== 'undefined') module.exports = Nom;
