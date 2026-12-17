// ============================================================================
//  engine.js — the decision procedure, one step at a time (second version).
//
//  A run works on a category, level by level.  Level k:
//   measure   ρ(C), top generators Σ1 and low ones Σ0, and the generic
//             behaviour χ of each top generator (5.3).
//   top       ⟨Σ1⟩ is saturated, searching every new loop for a pump.  (The
//             quotient of 6.1 cannot replace this step: Lemma 6.4 assumes the
//             reduced category is pump-free, and Example 2.6 has an
//             orbit-finite quotient but a pump.)
//   images    the sets c s c′(X), c, c′ ∈ ⟨Σ1⟩, s ∈ Σ0, each with the object
//             it lies in, by closing sets under generators.
//   restrict  the category C″: those images as objects, restrictions of
//             single generators as generators; ρ(C″) < ρ(C).
//  The previous procedure (saturate ⟨Σ1⟩, then restrictions of
//  Δ = Σ0 ∪ ⟨Σ1⟩Σ0) is kept as opts.route = 'previous'.
//
//  Objects are references {T, args}: a type T of the category (an orbit of
//  objects, with a representative on atoms 1..n) and the atoms its
//  parameters go to, up to T's automorphisms T.aut.  Morphisms are
//  {f, src, tgt, U}.  run() is a generator yielding {ev:'progress'|'pause'|
//  'step'}; everything computed is kept in ctx.runs.
// ============================================================================
const Engine = (() => {
  'use strict';
  const C = (typeof Core !== 'undefined') ? Core : require('./core.js');
  const K = (typeof Canon2 !== 'undefined') ? Canon2 : require('./canon2.js');
  const LETTERS = ['', 'W', 'V', 'U', 'T', 'S', 'R', 'P'];
  const DLETTERS = ['D', 'E', 'F', 'G'];
  const sortN = a => a.sort((x, y) => x - y);
  const lexLessArr = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i]; return false; };
  const uniq = a => [...new Set(a)];

  function makeCtx(built, opts) {
    const o = Object.assign({ separate: true, timeLimitMs: 20000, route: 'theory' }, opts || {}, built.opts || {});
    return { space: built.space, built, opts: o, deadline: Infinity, lastProgress: 0, runs: [], cats: [], instCache: new Map(), verdict: null };
  }
  function* tick(ctx, info) {
    const now = Date.now();
    if (now > ctx.deadline) { yield { ev: 'pause', info: info() }; ctx.lastProgress = Date.now(); }
    else if (now - ctx.lastProgress > 250) { ctx.lastProgress = now; yield { ev: 'progress', info: info() }; }
  }

  // ------------------------------------------------------------ categories
  function newCat(ctx, run, k, parent) {
    const cat = { id: ctx.cats.length, run, k, types: [], typeIndex: new Map(), gens: [], parent };
    ctx.cats.push(cat);
    return cat;
  }
  const typeLab = T => T.cat.id + '.' + T.id;
  const objRef = (ref, lab) => ({ lab: lab + typeLab(ref.T), args: ref.args, aut: ref.T.aut });
  function canonArgs(ref) {
    const aut = ref.T.aut;
    if (aut.length <= 1) return ref.args.join(',');
    let best = null;
    for (const p of aut) { const t = p.map(i => ref.args[i]); if (best === null || lexLessArr(t, best)) best = t; }
    return best.join(',');
  }
  const objKey = ref => typeLab(ref.T) + ':' + canonArgs(ref);
  // the type of a concrete representative {W, tags}; returns the reference {T, args}
  function typeOf(ctx, cat, rep, extra) {
    const sp = ctx.space;
    const U = sortN(uniq([...rep.W.supp, ...rep.tags.flatMap(t => t.args)]));
    const cn = K.normalize(sp, U, [rep.W], rep.tags);
    let T = cat.typeIndex.get(cn.key);
    if (!T) {
      const W = C.renameFun(sp, rep.W, cn.mp);
      const tags = rep.tags.map(t => Object.assign({}, t, { args: t.args.map(a => cn.mp.get(a)) }));
      T = { id: cat.types.length, cat, n: U.length, rep: { W, tags }, mu: C.setMeasure(sp, W), key: cn.key };
      T.aut = K.automorphisms(sp, T.n, [W], tags);
      T.rigid = T.aut.length === 1;
      Object.assign(T, extra ? extra(T, cn) : {});
      if (!T.name) T.name = (cat.run.depth ? DLETTERS[cat.run.depth - 1] + (cat.k ? LETTERS[cat.k] : '') : (LETTERS[cat.k] || 'L' + cat.k)) + (T.id + 1);
      cat.types.push(T); cat.typeIndex.set(cn.key, T);
    }
    return { T, args: cn.order.slice() };
  }
  function instance(ctx, ref) {
    const key = objKey(ref);
    let v = ctx.instCache.get(key);
    if (v) return v;
    const mp = new Map(ref.args.map((a, i) => [i + 1, a]));
    v = { W: C.renameFun(ctx.space, ref.T.rep.W, mp), tags: ref.T.rep.tags.map(t => Object.assign({}, t, { args: t.args.map(a => mp.get(a)) })) };
    if (ctx.instCache.size > 50000) ctx.instCache.clear();
    ctx.instCache.set(key, v);
    return v;
  }

  // -------------------------------------------------------------- morphisms
  function mk(f, src, tgt) { return { f, src, tgt, U: sortN(uniq([...f.supp, ...src.args, ...tgt.args])) }; }
  const normM = (ctx, m) => K.normalize(ctx.space, m.U, [m.f], [objRef(m.src, 's'), objRef(m.tgt, 't')]);
  function renameM(ctx, m, mp) {
    return mk(C.renameFun(ctx.space, m.f, mp), { T: m.src.T, args: m.src.args.map(a => mp.get(a)) }, { T: m.tgt.T, args: m.tgt.args.map(a => mp.get(a)) });
  }
  function composeM(ctx, m1, m2) {
    if (objKey(m1.tgt) !== objKey(m2.src)) return null;
    return mk(C.compose(ctx.space, m1.f, m2.f), m1.src, m2.tgt);
  }
  const isLoopM = m => objKey(m.src) === objKey(m.tgt);
  const isIdM = (ctx, m) => isLoopM(m) && C.isIdentityFn(ctx.space, m.f);
  function findPumpM(ctx, m) {
    if (!isLoopM(m)) return null;
    const sp = ctx.space, AS = new Set(m.src.args);
    for (const k of C.enumKeys(sp, m.U)) {
      if (k.o === sp.UNDEF) continue;
      const v = C.evalAt(sp, m.f, k.o, k.t);
      if (v.o === sp.UNDEF || C.patEq(sp, k, v)) continue;
      const free = sortN(uniq([...k.t, ...v.t].filter(e => e > 0 && !AS.has(e))));
      for (const T of subsets(free)) {
        const r = C.checkPumpAt(sp, m, k, new Set([...AS, ...T]), v);
        if (r) return r;
      }
    }
    return null;
  }
  function* subsets(arr) { for (let size = 0; size <= arr.length; size++) yield* combos(arr, size, 0); }
  function* combos(arr, size, start) { if (size === 0) { yield []; return; } for (let i = start; i <= arr.length - size; i++) for (const c of combos(arr, size - 1, i + 1)) yield [arr[i], ...c]; }

  // stores of orbits, keyed by canonical form
  function mkStore() { return { reps: [], index: new Map() }; }
  function addIfNew(ctx, store, h, extra) {
    const cn = normM(ctx, h);
    if (store.index.has(cn.key)) return null;
    const m = renameM(ctx, h, cn.mp);
    const rec = Object.assign({ id: store.reps.length, m, supp: m.U.length, key: cn.key, mp: cn.mp }, extra || {});
    store.index.set(cn.key, rec); store.reps.push(rec);
    return rec;
  }

  // ------------------------------------------------------------------ words
  // A letter {g, atoms} of a category is an instance of its generator g, with
  // the generator's atoms 1..k sent to atoms[0..k-1].  Atoms of a morphism's
  // support are 1..m; other atoms of its word are dangling.
  const wordMax = w => { let m = 0; for (const l of w) for (const a of l.atoms) if (a > m) m = a; return m; };
  function joinWords(wa, ma, wb, phi) {
    let F = Math.max(ma, wordMax(wa), ...phi.values(), 0) + 1;
    const da = new Map(), db = new Map();
    const A = x => x <= ma ? x : (da.has(x) ? da.get(x) : (da.set(x, F++), da.get(x)));
    const B = x => phi.has(x) ? phi.get(x) : (db.has(x) ? db.get(x) : (db.set(x, F++), db.get(x)));
    return wa.map(l => ({ g: l.g, atoms: l.atoms.map(A) })).concat(wb.map(l => ({ g: l.g, atoms: l.atoms.map(B) })));
  }
  function renameWord(w, mp, k) {
    const ext = new Map(mp); let F = k + 1;
    const R = x => ext.has(x) ? ext.get(x) : (ext.set(x, F++), ext.get(x));
    return w.map(l => ({ g: l.g, atoms: l.atoms.map(R) }));
  }
  const letterOf = g => ({ g: g.id, atoms: g.m.U.slice() });
  function letterMorph(ctx, cat, l) { const g = cat.gens[l.g]; return renameM(ctx, g.m, new Map(g.m.U.map((a, i) => [a, l.atoms[i]]))); }
  function composeWord(ctx, cat, w) {
    let M = null;
    for (let i = 0; i < w.length; i++) {
      const L = letterMorph(ctx, cat, w[i]);
      if (!M) { M = L; continue; }
      M = composeM(ctx, M, L);
      if (!M) return { ok: false, at: i };
    }
    return { ok: true, M };
  }
  // a word of cat as a word of the category it was built from: every letter is replaced by its origin word
  function expandWord(cat, w) {
    let F = wordMax(w) + 1;
    const out = [];
    for (const l of w) {
      const g = cat.gens[l.g];
      const ext = new Map(g.m.U.map((a, i) => [a, l.atoms[i]]));
      for (const ol of g.origin) out.push({ g: ol.g, atoms: ol.atoms.map(x => ext.has(x) ? ext.get(x) : (ext.set(x, F++), ext.get(x))) });
    }
    return out;
  }
  function originOf(word, mp, k) { return renameWord(word, mp, k); }

  // placements of the generator g whose source is the object `at`, inside a host with atoms `host`:
  // maps φ of g's atoms with g.src^φ = at, other atoms to host atoms or fresh ones, up to Aut(A/host)
  function* placements(g, at, host) {
    if (g.m.src.T !== at.T) return;
    const gargs = g.m.src.args, seen = new Set();
    const base = Math.max(0, ...host) + 1;
    for (const p of at.T.aut) {
      const sigma = new Map(gargs.map((a, i) => [a, at.args[p[i]]]));
      const sk = [...sigma].join(';'); if (seen.has(sk)) continue; seen.add(sk);
      const rest = g.m.U.filter(a => !sigma.has(a));
      const used = new Set(sigma.values());
      const free = host.filter(a => !used.has(a));
      const choice = new Map(sigma); const taken = new Set();
      function* rec(i, nextFresh) {
        if (i === rest.length) { yield new Map(choice); return; }
        for (const a of free) { if (taken.has(a)) continue; taken.add(a); choice.set(rest[i], a); yield* rec(i + 1, nextFresh); taken.delete(a); }
        choice.set(rest[i], nextFresh); yield* rec(i + 1, nextFresh + 1);
        choice.delete(rest[i]);
      }
      yield* rec(0, base);
    }
  }

  // ---------------------------------------------------------------- level 0
  function inputCat(ctx, run) {
    const sp = ctx.space, b = ctx.built;
    const cat = newCat(ctx, run, 0, { kind: 'input' });
    for (const o of b.objects) typeOf(ctx, cat, { W: C.objLast(o.obj), tags: [] }, (T, cn) => ({ name: o.name, decl: o, params: o.ids.filter(a => cn.mp.has(a)).map(a => cn.mp.get(a)) }));
    b.gens.forEach((g, i) => {
      const src = typeOf(ctx, cat, { W: C.objLast(g.m.src), tags: [] });
      const tgt = typeOf(ctx, cat, { W: C.objLast(g.m.tgt), tags: [] });
      const h = mk(g.m.f, src, tgt);
      const cn = normM(ctx, h);
      const m = renameM(ctx, h, cn.mp);
      cat.gens.push({ id: i, m, supp: m.U.length, name: g.label, input: i, declIdx: g.declOrder.map(a => m.U.indexOf(cn.mp.get(a))), origin: null });
    });
    return cat;
  }
  // words of any category, translated to letters of the input
  function toInputWord(ctx, cat, w) {
    let c = cat, word = w;
    while (c.parent.kind !== 'input') { word = expandWord(c, word); c = c.parent.cat; }
    return word;
  }

  // ---------------------------------------------------------------- measure
  function chiOf(ctx, L, g) {
    const sp = ctx.space, src = g.m.src, tgt = g.m.tgt;
    if (src.T !== tgt.T) return 'changes type';
    if (!src.T.rigid) return 'object not rigid';
    const r = L.rho[0], A = new Set(src.args);
    const eta = new Map(src.args.map((a, i) => [a, tgt.args[i]]));
    for (const k of C.enumKeys(sp, g.m.U)) {
      if (k.o === sp.UNDEF) continue;
      if (k.t.filter(e => e < 0).length !== r || k.t.some(e => e > 0 && !A.has(e))) continue;
      const v = C.evalAt(sp, g.m.f, k.o, k.t);
      if (v.o === sp.UNDEF) continue;
      if (!C.patEq(sp, v, { o: k.o, t: k.t.map(e => e > 0 ? eta.get(e) : e) })) return 'nontrivial';
    }
    return 'trivial';
  }
  function measure(ctx, run, L) {
    const sp = ctx.space, cat = L.cat;
    L.rho = [0, 0]; L.t = 0;
    for (const T of cat.types) { if (C.muLess(L.rho, T.mu)) L.rho = T.mu; L.t = Math.max(L.t, T.n); }
    for (const g of cat.gens) { g.img = C.imageSet(sp, g.m.f); g.mu = C.setMeasure(sp, g.img); g.top = C.muEq(g.mu, L.rho); g.chi = null; }
    L.top = cat.gens.filter(g => g.top); L.low = cat.gens.filter(g => !g.top);
    L.base = L.rho[0] === 0;
    L.s0 = Math.max(0, ...L.low.map(g => g.supp));
    if (L.base) return;
    for (const g of L.top) g.chi = chiOf(ctx, L, g);
    L.reduced = L.top.length > 0 && L.top.every(g => g.chi === 'trivial');
    L.low_mode = L.low.length ? (ctx.opts.route === 'previous' ? 'delta' : 'images') : null;
  }

  // ------------------------------------------------------------ top: saturate
  function* saturateTop(ctx, run, L) {
    const sp = ctx.space;
    const sat = Object.assign(mkStore(), { levels: [], status: 'running', pump: null, loops: 0, compositions: 0, t0: Date.now() });
    L.sat = sat;
    const info = () => ({ run: run.id, level: L.k, step: 'top', n: sat.levels.length + 1, orbits: sat.reps.length, loops: sat.loops, maxSupp: Math.max(0, ...sat.reps.map(r => r.supp)), compositions: sat.compositions });
    const consider = rec => {
      if (!isLoopM(rec.m)) return false;
      sat.loops++;
      const p = findPumpM(ctx, rec.m);
      if (p) { sat.pump = { rec, p }; return true; }
      return false;
    };
    let frontier = [];
    for (const g of L.top) {
      const rec = addIfNew(ctx, sat, g.m, { satLevel: 1, srcT: g.m.src.T, tgtT: g.m.tgt.T });
      if (!rec) continue;
      rec.word = renameWord([letterOf(g)], rec.mp, rec.supp);
      frontier.push(rec);
      if (consider(rec)) break;
    }
    sat.levels.push({ n: 1, newOrbits: frontier.length, maxSupp: Math.max(0, ...frontier.map(r => r.supp)), loops: sat.loops });
    let n = 1;
    while (frontier.length && !sat.pump) {
      n++;
      const next = [];
      outer:
      for (const rec of frontier) {
        for (const g of L.top) {
          if (g.m.src.T !== rec.m.tgt.T) continue;
          for (const phi of placements(g, rec.m.tgt, rec.m.U)) {
            yield* tick(ctx, info);
            const h = composeM(ctx, rec.m, renameM(ctx, g.m, phi));
            sat.compositions++;
            const nrec = addIfNew(ctx, sat, h, { satLevel: n, parent: rec.id, gen: g.id });
            if (!nrec) continue;
            nrec.word = renameWord(joinWords(rec.word, rec.supp, [letterOf(g)], phi), nrec.mp, nrec.supp);
            next.push(nrec);
            if (consider(nrec)) break outer;
          }
        }
      }
      sat.levels.push({ n, newOrbits: next.length, maxSupp: Math.max(0, ...next.map(r => r.supp)), loops: sat.loops });
      frontier = next;
    }
    sat.status = sat.pump ? 'pump' : 'stabilised';
    sat.ms = Date.now() - sat.t0;
  }

  // ------------------------------------------------------------ low: images
  const pairRef = Y => objRef(Y, 'y');
  function addPair(ctx, store, W, Y, extra) {
    const U = sortN(uniq([...W.supp, ...Y.args]));
    const cn = K.normalize(ctx.space, U, [W], [pairRef(Y)]);
    if (store.index.has(cn.key)) return null;
    const rec = Object.assign({ id: store.reps.length, W: C.renameFun(ctx.space, W, cn.mp), Y: { T: Y.T, args: Y.args.map(a => cn.mp.get(a)) }, atoms: U.map((_, i) => i + 1), key: cn.key }, extra || {});
    store.index.set(cn.key, rec); store.reps.push(rec);
    return rec;
  }
  function* imageClosure(ctx, run, L) {
    const sp = ctx.space, cat = L.cat;
    const I = mkStore(), J = mkStore();
    const st = { I, J, steps: 0 };
    L.images = st;
    const info = () => ({ run: run.id, level: L.k, step: 'images', I: I.reps.length, J: J.reps.length });
    const closeUnder = function* (store, frontier) {
      while (frontier.length) {
        const next = [];
        for (const p of frontier) for (const g of L.top) {
          if (g.m.src.T !== p.Y.T) continue;
          for (const phi of placements(g, p.Y, p.atoms)) {
            yield* tick(ctx, info);
            st.steps++;
            const g2 = renameM(ctx, g.m, phi);
            const rec = addPair(ctx, store, C.imageSet(sp, C.compose(sp, p.W, g2.f)), g2.tgt, { via: 'top', from: p.id, gen: g.id });
            if (rec) next.push(rec);
          }
        }
        frontier = next;
      }
    };
    const seeds = [];
    for (const T of cat.types) {
      const Y = { T, args: [...Array(T.n).keys()].map(i => i + 1) };
      const rec = addPair(ctx, I, instance(ctx, Y).W, Y, { via: 'object' });
      if (rec) seeds.push(rec);
    }
    yield* closeUnder(I, seeds);
    const js = [];
    for (const p of I.reps) for (const s of L.low) {
      if (s.m.src.T !== p.Y.T) continue;
      for (const phi of placements(s, p.Y, p.atoms)) {
        yield* tick(ctx, info);
        st.steps++;
        const s2 = renameM(ctx, s.m, phi);
        const rec = addPair(ctx, J, C.imageSet(sp, C.compose(sp, p.W, s2.f)), s2.tgt, { via: 'low', from: p.id, gen: s.id });
        if (rec) js.push(rec);
      }
    }
    st.nJ = J.reps.length;
    yield* closeUnder(J, js);
  }
  function* restrictImages(ctx, run, L) {
    const sp = ctx.space, cat = L.cat;
    const next = newCat(ctx, run, L.k + 1, { kind: 'restrict', cat });
    const G = Object.assign(mkStore(), { tried: 0 });
    const info = () => ({ run: run.id, level: L.k, step: 'restrict', objects: next.types.length, orbits: G.reps.length });
    const sep = ctx.opts.separate;
    const objOf = (W, Y) => typeOf(ctx, next, { W, tags: sep ? [objRef(Y, 'in')] : [] }, () => ({ parentT: sep ? Y.T : null }));
    for (const p of L.images.J.reps) p.obj = objOf(p.W, p.Y);
    for (const p of L.images.J.reps) {
      for (const g of cat.gens) {
        if (g.m.src.T !== p.Y.T) continue;
        for (const phi of placements(g, p.Y, p.atoms)) {
          yield* tick(ctx, info);
          G.tried++;
          const g2 = renameM(ctx, g.m, phi);
          const f = C.compose(sp, p.W, g2.f);
          const tW = g.top ? C.imageSet(sp, f) : C.imageSet(sp, g2.f);
          const h = mk(f, p.obj, objOf(tW, g2.tgt));
          if (isIdM(ctx, h)) continue;
          const rec = addIfNew(ctx, G, h, { from: g.id, pair: p.id });
          if (!rec) continue;
          rec.origin = originOf([{ g: g.id, atoms: g.m.U.map(a => phi.get(a)) }], rec.mp, rec.supp);
        }
      }
    }
    G.reps.forEach((g, i) => { g.name = 'r' + (i + 1); });
    next.gens = G.reps; next.store = G;
    return next;
  }

  // ------------------------------------------------- low: Δ (previous procedure)
  function* computeDelta(ctx, run, L) {
    const D = Object.assign(mkStore(), { compositions: 0 });
    L.delta = D;
    const info = () => ({ run: run.id, level: L.k, step: 'delta', orbits: D.reps.length, compositions: D.compositions });
    for (const s of L.low) { const rec = addIfNew(ctx, D, s.m, { c: null, s: s.id }); if (rec) rec.word = renameWord([letterOf(s)], rec.mp, rec.supp); }
    if (L.sat) for (const c of L.sat.reps) for (const s of L.low) {
      if (s.m.src.T !== c.m.tgt.T) continue;
      for (const phi of placements(s, c.m.tgt, c.m.U)) {
        yield* tick(ctx, info);
        const h = composeM(ctx, c.m, renameM(ctx, s.m, phi));
        D.compositions++;
        const rec = addIfNew(ctx, D, h, { c: c.id, s: s.id });
        if (rec) rec.word = renameWord(joinWords(c.word, c.supp, [letterOf(s)], phi), rec.mp, rec.supp);
      }
    }
    D.reps.forEach((d, i) => { d.name = 'δ' + (i + 1); d.img = C.imageSet(ctx.space, d.m.f); d.mu = C.setMeasure(ctx.space, d.img); });
    D.maxSupp = Math.max(0, ...D.reps.map(d => d.supp));
  }
  function* restrictDelta(ctx, run, L) {
    const sp = ctx.space, cat = L.cat;
    const next = newCat(ctx, run, L.k + 1, { kind: 'restrict', cat });
    const G = Object.assign(mkStore(), { tried: 0 });
    const P = mkStore();
    const info = () => ({ run: run.id, level: L.k, step: 'restrict', objects: next.types.length, orbits: G.reps.length });
    const sep = ctx.opts.separate;
    const objOf = (W, Y) => typeOf(ctx, next, { W, tags: sep ? [objRef(Y, 'in')] : [] }, () => ({ parentT: sep ? Y.T : null }));
    for (const d of L.delta.reps) { const rec = addPair(ctx, P, d.img, d.m.tgt, { from: d.id }); d.pair = rec; }
    L.pairs = P.reps;
    for (const p of P.reps) p.obj = objOf(p.W, p.Y);
    for (const p of P.reps) for (const d2 of L.delta.reps) {
      if (d2.m.src.T !== p.Y.T) continue;
      // view d2 as a "generator" for placements
      for (const phi of placements({ m: d2.m }, p.Y, p.atoms)) {
        yield* tick(ctx, info);
        G.tried++;
        const g2 = renameM(ctx, d2.m, phi);
        const f = C.compose(sp, p.W, g2.f);
        const h = mk(f, p.obj, objOf(C.imageSet(sp, g2.f), g2.tgt));
        if (isIdM(ctx, h)) continue;
        const rec = addIfNew(ctx, G, h, { from: d2.id, pair: p.id });
        if (!rec) continue;
        rec.origin = renameWord(joinWords([], 0, d2.word, phi), rec.mp, rec.supp);
      }
    }
    G.reps.forEach((g, i) => { g.name = 'r' + (i + 1); });
    next.gens = G.reps; next.store = G;
    return next;
  }

  // ----------------------------------------------------- lifting along a run
  // a pump at level k of a run, as a pump of every earlier level (Down), checked at each
  function liftWithin(ctx, run, k, pump) {
    const sp = ctx.space;
    const trail = [{ k, ok: true, len: pump.word.length, supp: pump.M.U.length }];
    let word = pump.word, M = pump.M, p = pump.p;
    for (let j = k; j > 0; j--) {
      const catJ = run.levels[j].cat, catI = run.levels[j - 1].cat;
      word = expandWord(catJ, word);
      const cw = composeWord(ctx, catI, word);
      if (!cw.ok) { trail.push({ k: j - 1, ok: false, reason: 'the word is not composable at level ' + (j - 1) }); return { ok: false, trail, reason: 'the word is not composable at level ' + (j - 1) + (ctx.opts.separate ? '' : ' (separation is off: Example 4.1)') }; }
      if (!isLoopM(cw.M)) { trail.push({ k: j - 1, ok: false }); return { ok: false, trail, reason: 'the word is composable but not a loop at level ' + (j - 1) }; }
      const r = C.checkPumpAt(sp, cw.M, p.alpha, new Set(p.S));
      if (!r) { trail.push({ k: j - 1, ok: false }); return { ok: false, trail, reason: 'the clauses fail at level ' + (j - 1) }; }
      M = cw.M; p = r;
      trail.push({ k: j - 1, ok: true, len: word.length, supp: M.U.length });
    }
    return { ok: true, word, M, p, trail };
  }

  // supports of products of fresh copies of a loop (proof of Proposition 2.9)
  function freshCopies(ctx, M, p) {
    const S = new Set(p.S);
    const alphaAtoms = p.alpha.t.filter(e => e > 0);
    const top = Math.max(0, ...M.U, ...alphaAtoms);
    const E = uniq([...M.U, ...alphaAtoms]).filter(a => !S.has(a));
    const block = Math.max(1, E.length + p.alpha.t.filter(e => e < 0).length);
    const out = []; let Pi = null; const t0 = Date.now();
    for (let j = 1; j <= 5; j++) {
      const sigma = new Map();
      for (const a of M.U) sigma.set(a, S.has(a) || j === 1 ? a : top + (j - 1) * block + E.indexOf(a) + 1);
      const Mj = j === 1 ? M : renameM(ctx, M, sigma);
      Pi = Pi ? composeM(ctx, Pi, Mj) : Mj;
      if (!Pi) break;
      out.push({ n: j, supp: Pi.U.length });
      if (Date.now() - t0 > 2500 || Pi.U.length > 13) break;
    }
    return out;
  }

  // ------------------------------------------------------------------- runs
  function newRun(ctx, parent, depth, label) {
    const run = { id: ctx.runs.length, parent, depth, levels: [], label, result: null };
    ctx.runs.push(run);
    return run;
  }
  function* runCat(ctx, run, cat) {
    for (let k = 0; ; k++) {
      cat.k = k;
      const L = { k, cat };
      run.levels.push(L);
      measure(ctx, run, L);
      yield { ev: 'step', kind: 'measure', run: run.id, k };
      if (L.base) { L.end = 'base'; break; }
      let pump = null;
      if (L.top.length) {
        {
          yield* saturateTop(ctx, run, L);
          if (L.sat.pump) { const r = L.sat.pump.rec; pump = { word: r.word, M: r.m, p: L.sat.pump.p, how: 'saturation' }; }
          else L.B1 = Math.max(L.t, ...L.sat.reps.map(r => r.supp));
        }
      } else L.B1 = L.t;
      if (pump) {
        L.end = 'pump'; L.pump = pump;
        L.lift = liftWithin(ctx, run, k, pump);
        yield { ev: 'step', kind: 'top', run: run.id, k };
        if (!L.lift.ok) return { fail: L.lift.reason };
        return { pump: { word: L.lift.word, M: L.lift.M, p: L.lift.p, alpha: L.lift.p.alpha, S: L.lift.p.S, k } };
      }
      yield { ev: 'step', kind: 'top', run: run.id, k };
      if (!L.low.length) { L.end = 'nolow'; break; }
      let next;
      if (L.low_mode === 'images') {
        yield* imageClosure(ctx, run, L);
        yield { ev: 'step', kind: 'images', run: run.id, k };
        next = yield* restrictImages(ctx, run, L);
      } else {
        yield* computeDelta(ctx, run, L);
        yield { ev: 'step', kind: 'delta', run: run.id, k };
        next = yield* restrictDelta(ctx, run, L);
      }
      L.next = next;
      yield { ev: 'step', kind: 'restrict', run: run.id, k };
      cat = next;
    }
    for (let k = run.levels.length - 1; k >= 0; k--) {
      const L = run.levels[k];
      const Bn = k + 1 < run.levels.length ? run.levels[k + 1].B : null;
      if (L.end === 'base') L.B = 2 * L.t;
      else if (L.end === 'nolow') L.B = L.B1;
      else if (L.B1 === null || Bn === null) L.B = null;
      else if (L.low_mode === 'images') L.B = Math.max(L.B1, L.B1 + L.s0 + Bn);
      else L.B = Math.max(L.B1, L.delta.maxSupp + Bn + L.B1);
    }
    return { finite: true, bound: run.levels[0].B };
  }

  function* run(ctx) {
    const main = newRun(ctx, null, 0, 'input');
    const res = yield* runCat(ctx, main, inputCat(ctx, main));
    main.result = res;
    if (res.pump) {
      res.pump.copies = freshCopies(ctx, res.pump.M, res.pump.p);
      ctx.verdict = { finite: false, pump: res.pump };
    } else if (res.fail) ctx.verdict = { finite: null, reason: res.fail };
    else ctx.verdict = { finite: true, bound: res.bound };
    yield { ev: 'step', kind: 'verdict', run: 0, k: main.levels.length - 1 };
    return ctx.verdict;
  }

  return { makeCtx, run, objKey, instance, toInputWord, expandWord, composeWord, letterMorph, isLoopM, findPumpM, normM, typeOf };
})();
if (typeof module !== 'undefined') module.exports = Engine;

