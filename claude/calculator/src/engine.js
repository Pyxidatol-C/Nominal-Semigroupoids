// ============================================================================
//  engine.js — the proof of Theorem 7 run as a recursion (MT26).
//
//    SOLVE (Theorem 7)  → BASE (§3)  or  ALL (§7, Theorem 27)
//    ALL    → TOP (§6, Theorem 24) on Σ_top, then SOLVE(Γ') (IH); Claim 25 on a
//             raised trap, Claim 26 on the closure
//    TOP    → nominalise, STRONG (§5, Theorem 22), forget the tags
//    STRONG → Lemma 21's rounds; each round calls GC (§4, Theorem 15) per Δ_X†
//    GC     → Δ', SOLVE(Δ') (IH), Claim 11 (LIFT) on a raised trap, Claim 12's N,
//             ⟨Δ⟩ saturated within N (R5), Lemma 14 on a non-canonical morphism
//
//  Every procedure is a generator.  run(ctx) yields
//    {ev:'node', node}      a node was created or changed status
//    {ev:'step', step}      a step finished
//    {ev:'progress', info}  at most every 250 ms
//    {ev:'pause', info}     once Date.now() > ctx.deadline (the driver resets it)
//  A procedure returns {kind:'closed', store, maxGs, bound} or {kind:'raise', cert},
//  cert = {label, m, word, x, A, step}: an endomorphism m with a word over the
//  procedure's input generating set, a witness (x, A) on concrete atoms, all in one
//  frame of atoms, and the index of the step that produced it.
//
//  Step data keeps engine values wrapped for serial.js, which renders them:
//    {$m, $w, $G}  a morphism with its word over G     {$recs, $G}  a list of records
//    {$gens: G}    the generators of G                  {$p}  a point   {$o} {$os}  objects
//    {$a}  atoms   {$cert, $G}  a certificate           {$word, $G}  a word (WordInfo)
//    {$oname}  an object's name                         {$wstr, $G}  a word's head as a string
// ============================================================================
const Engine = (() => {
  'use strict';
  const C = (typeof Core !== 'undefined') ? Core : require('./core.js');
  const O = (typeof Obj !== 'undefined') ? Obj : require('./objects.js');
  const N = (typeof Nom !== 'undefined') ? Nom : require('./nominal.js');
  // loaded when the checks run (after the verdict)
  const lazyV = () => (typeof Verify !== 'undefined') ? Verify : require('./verify.js');
  const lazyConc = () => (typeof Conc !== 'undefined') ? Conc : require('./concrete.js');
  const lazyDSL = () => (typeof DSL !== 'undefined') ? DSL : require('./dsl.js');

  // memory: MB of data the run keeps, by the estimate below (the worker's heap is about 4 GB; a run past it would crash the tab)
  const LIMITS = { storeRecords: 250000, totalRecords: 1000000, wordLetters: 200000, canon: 2000000, nom: 100000, memory: 2000 };
  // the size estimate, in bytes of Node's heap (Chrome's compressed heap is smaller): per record, table row,
  // word letter (+ 8 per atom), memoised extension (+ 40 per renamed atom), Lemma 21 state, registry row, cached key (Core)
  const MEM = { rec: 900, row: 320, letter: 64, ext: 420, state: 160, regRow: 320, key: 160 };

  // ------------------------------------------------------------------ errors
  // internal checks: must never fail; a failure ends the run with the verdict "error"
  const CHECKS = {
    E1: 'Claim 10 / §7: μ is not lower at an IH call', E2: "Claim 12's bound is exceeded", E3: 'SEMI? fails where the proof uses semi-canonicity (Claim 20, Lemma 19)',
    E4: 'Claim 16: an f† value is not generic', E5: 'Lemma 21: round K reached without E_K·Σ ⊆ E_K', E6: "Lemma 14's construction fails", E7: "Claim 11's output fails Definition 5",
    E8: 'Lemma 23(a): an object of Σ~ is not strong', E9: "Theorem 15's input is not one orbit of strong objects", E10: '§3: supp(f) ⊆ supp X ∪ supp Y fails',
    E11: 'Claim 10, §1.13: the collapse point index exceeds D', E12: "a cut of Lemma 21's proof fails", E13: 'a morphism built from a table is not total on its source',
    E14: "Claim 25's output fails Definition 5 (Transfer Lemma)",
  };
  function check(code, cond, message, where) {
    if (cond) return;
    const e = new Error(code + ': ' + message); e.code = code; e.where = where === undefined ? null : where; e.contradicts = CHECKS[code];
    throw e;
  }
  // the run ends as open, never with a verdict
  function openStop(message) { const e = new Error(message); e.open = true; return e; }

  // ------------------------------------------------------------ data wrappers
  const DM = (m, w, G, extra) => Object.assign({ $m: m, $w: w || null, $G: G || null }, extra || {});
  const DR = (reps, G, flag) => ({ $recs: reps, $G: G || null, $flag: flag || null });
  const DGS = (G, flag) => ({ $gens: G, $flag: flag || null });
  const DP = p => (p ? { $p: p } : null);
  const DO = ref => ({ $o: ref });
  const DON = ref => ({ $oname: ref });
  const DWS = (w, G) => ({ $wstr: w, $G: G });
  const DOS = refs => ({ $os: refs });
  const DA = atoms => ({ $a: atoms });
  const DC = (cert, G) => ({ $cert: cert, $G: G });
  const DW = (w, G) => ({ $word: w, $G: G });

  // ------------------------------------------------------------------ context
  function makeCtx(built, opts) {
    opts = Object.assign({}, opts || {});
    const limits = Object.assign({}, LIMITS, opts.limits || {});
    const space = built.space;
    const R = O.makeRegistry(space, { canonLimit: limits.canon });
    const warnings = (built.warnings || []).map(w => typeof w === 'string' ? w : 'line ' + w.lineNo + ': ' + w.text);
    // declared objects first (their names), then the generators, one per orbit
    for (const o of built.objects) O.typeOf(R, { shape: 'base', W: C.objLast(o.obj), decl: { name: o.name, ids: o.ids, params: o.params } });
    const gens = [], seen = new Map();
    const labelCount = new Map();
    for (const g of built.gens) labelCount.set(g.label, (labelCount.get(g.label) || 0) + 1);
    const labelSeen = new Map();
    built.gens.forEach((g, di) => {
      const src = O.typeOf(R, { shape: 'base', W: C.objLast(g.m.src) });
      const tgt = O.typeOf(R, { shape: 'base', W: C.objLast(g.m.tgt) });
      const m0 = O.mk(R, g.m.f, src, tgt);
      const cn = O.normM(R, m0);
      const nth = (labelSeen.get(g.label) || 0) + 1; labelSeen.set(g.label, nth);
      const display = labelCount.get(g.label) > 1 ? g.label + '#' + nth : g.label;
      if (seen.has(cn.key)) { warnings.push(`generator ${display} (declaration ${di + 1}) lies in the orbit of generator ${seen.get(cn.key).name} (declaration ${seen.get(cn.key).decl + 1}): merged`); return; }
      const m = O.renameM(R, m0, cn.mp);
      const gen = { i: gens.length, m, origin: null, name: display, label: g.label, declIdx: g.declOrder.map(a => m.U.indexOf(cn.mp.get(a))), decl: di, text: g.text, srcName: g.src, tgtName: g.tgt };
      gens.push(gen); seen.set(cn.key, gen);
    });
    const input = O.makeGenSet('Σ', gens, null);
    return {
      space, R, D: built.D || space.nbots, built, input, opts, limits, warnings,
      deadline: Infinity, lastProgress: 0, t0: 0,
      nodes: [], steps: [], verdict: null, stack: [],
      stats: { compositions: 0, records: 0, tests: 0, cuts: 0 }, mem: 0,
      live: { node: null, proc: '', what: '', store: null, k: null, level: null, states: null },
    };
  }

  function info(ctx) {
    const L = ctx.live, node = L.node;
    return {
      path: node ? pathOf(ctx, node) : '', proc: L.proc, what: L.what, node: node ? node.id : null,
      orbits: L.store ? L.store.reps.length : null, k: L.k, level: L.level, states: L.states,
      compositions: ctx.stats.compositions, tests: ctx.stats.tests, cuts: ctx.stats.cuts,
      nodes: ctx.nodes.length, records: ctx.stats.records, ms: Date.now() - ctx.t0,
    };
  }
  function* tick(ctx) {
    const now = Date.now();
    if (now > ctx.deadline) { yield { ev: 'pause', info: info(ctx) }; ctx.lastProgress = Date.now(); }
    else if (now - ctx.lastProgress > 250) { ctx.lastProgress = now; yield { ev: 'progress', info: info(ctx) }; }
  }
  // proc: the procedure (SOLVE, BASE, ALL, TOP, STRONG, GC, LIFT, LEMMA14, CLAIM25, VERIFY); what: one line
  function setLive(ctx, node, proc, what, store, extra) { ctx.live = Object.assign({ node, proc, what: what || '', store: store || null, k: null, level: null, states: null }, extra || {}); }

  // ------------------------------------------------------------------- nodes
  const KIND = {
    solve: { sec: null, thm: 'Theorem 7' }, top: { sec: '§6', thm: 'Theorem 24' },
    strong: { sec: '§5', thm: 'Theorem 22' }, gc: { sec: '§4', thm: 'Theorem 15' },
  };
  function newNode(ctx, kind, parent, label, origin, q, G) {
    const node = {
      id: ctx.nodes.length, parent: parent ? parent.id : null, depth: parent ? parent.depth + 1 : 0, q, kind,
      sec: KIND[kind].sec, thm: KIND[kind].thm, label, sub: '', origin, mu: null,
      ngens: G ? G.gens.length : 0, nobjs: G ? N.objectsOf(ctx.R, G).length : 0,
      status: 'running', brief: '', steps: [], children: [],
    };
    Object.defineProperty(node, 'G', { value: G, enumerable: false });
    ctx.nodes.push(node);
    if (parent) parent.children.push(node.id);
    return node;
  }
  function pathOf(ctx, node) {
    const parts = [];
    for (let n = node; n; n = n.parent === null ? null : ctx.nodes[n.parent]) parts.unshift(n.label + (n.sub ? ' (' + n.sub + ')' : ''));
    return parts.join(' › ');
  }
  const nodeEv = node => ({ ev: 'node', node });
  // node.store: the node's Closed list (not part of the NodeRecord; the tests check it is closed)
  function finish(node, res) {
    if (res.kind === 'closed') {
      node.status = 'closed'; node.brief = plural(res.store.reps.length, 'orbit');
      Object.defineProperty(node, 'store', { value: res.store, enumerable: false, configurable: true });
    } else { node.status = res.cert.label; node.brief = res.cert.label; }
  }
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

  // ------------------------------------------------------------------- steps
  const STEPS = {
    input: { sec: '—', reads: [] },
    measure: { sec: '§3', reads: ['D3', 'T7'] },
    base: { sec: '§3', reads: ['base', 'L1'], reading: 'R3' },
    split: { sec: '§7', reads: ['top', 'sec7'] },
    inclusion: { sec: '§7', reads: ['T27'] },
    gamma: { sec: '§7', reads: ['sec7'] },
    'gamma-prime': { sec: '§7', reads: ['sec7', 'LemD3'] },
    claim25: { sec: '§7', reads: ['C25', 'TrL'] },
    claim26: { sec: '§7', reads: ['C26'] },
    assemble: { sec: '§7', reads: ['T27'], reading: 'R11' },
    nominalise: { sec: '§6', reads: ['L23a'], reading: 'R10' },
    lemma23b: { sec: '§6', reads: ['L23b', 'TrL'] },
    forget: { sec: '§6', reads: ['L23c', 'T24'] },
    dagger: { sec: '§5', reads: ['dag', 'C18', 'L19'] },
    round: { sec: '§5', reads: ['L21', 'C20'] },
    reuse: { sec: '§4', reads: ['T15'] },
    cut: { sec: '§5', reads: ['L21'], reading: 'R4' },
    'strong-closed': { sec: '§5', reads: ['T22', 'L21'] },
    subst: { sec: '§5', reads: ['L21', 'T22'] },
    'gc-input': { sec: '§4', reads: ['T15', 'can', 'semi', 'C20'], reading: 'R8' },
    quotient: { sec: '§4.1', reads: ['sec41', 'C10'] },
    claim11: { sec: '§4.1', reads: ['C11', 'TrL'], reading: 'R6' },
    claim12: { sec: '§4.1', reads: ['C12', 'L1'], reading: 'R12' },
    saturate: { sec: '§4', reads: ['L13', 'L1', 'can'], reading: 'R5' },
    lemma14: { sec: '§4.2', reads: ['L14', 'D5'], reading: 'R7' },
    verdict: { sec: 'Verdict', reads: ['T7', 'L6'] },
    verify: { sec: 'Checks', reads: ['D5', 'L6'] },
    error: { sec: 'Internal check', reads: [] },
  };
  const NOT_IN_TEXT_D1 = 'Not in the text: the rounds stop because ⟨Σ⟩_≤k+1 = ⟨Σ⟩_≤k (E_{k+1} compared with E_k as sets of orbit keys: equal), so ⟨Σ⟩_≤k = ⟨Σ⟩ = ⟨Σ⟩_≤K; the text runs to K.';
  function* emitStep(ctx, node, kind, status, brief, data, extra) {
    const d = STEPS[kind];
    const step = Object.assign({ i: ctx.steps.length, node: node ? node.id : null, kind, sec: d.sec, reads: d.reads.slice(), status, brief, data }, d.reading ? { reading: d.reading } : {}, extra || {});
    ctx.steps.push(step);
    if (node) node.steps.push(step.i);
    yield { ev: 'step', step };
    return step;
  }

  // --------------------------------------------------------------- helpers
  function countRecord(ctx, store, rec) {
    ctx.stats.records++;
    if (store.reps.length > ctx.limits.storeRecords) throw openStop(`not finished within the limit: more than ${ctx.limits.storeRecords} orbit records in one store (${store.label})`);
    if (ctx.stats.records > ctx.limits.totalRecords) throw openStop(`not finished within the limit: more than ${ctx.limits.totalRecords} orbit records in all`);
    rec.bytes = recBytes(rec);
    memAdd(ctx, rec.bytes);
  }
  // ------------------------------------------------------------ the size estimate
  const wordBytes = w => { let b = 0; if (w) for (const l of w) b += MEM.letter + 8 * l.atoms.length; return b; };
  const recBytes = rec => MEM.rec + MEM.row * rec.m.F.table.size + rec.key.length + wordBytes(rec.word) + wordBytes(rec.origin);
  function memUsed(ctx) { const sp = ctx.space; return ctx.mem + MEM.regRow * (ctx.R.rows.types + ctx.R.rows.inst) + MEM.key * ((sp.keyRows || 0) + (sp.refineRows || 0)); }
  function memAdd(ctx, b) {
    ctx.mem += b;
    if (b > 0 && memUsed(ctx) > ctx.limits.memory * 1048576) throw openStop(`not finished within the limit: more than ${ctx.limits.memory} MB of data (estimated)`);
  }
  function checkWord(ctx, w) { if (w.length > ctx.limits.wordLetters) throw openStop(`not finished within the limit: a word of more than ${ctx.limits.wordLetters} letters`); }
  // the fields `word` and `origin` of `extra` are words in the coordinates of m; the record keeps
  // them in its own coordinates (m renamed to atoms 1..k)
  function intoRecord(rec) {
    if (rec.word) rec.word = O.renameWord(rec.word, rec.mp, rec.k);
    if (rec.origin) rec.origin = O.renameWord(rec.origin, rec.mp, rec.k);
    return rec;
  }
  function add(ctx, store, m, extra) {
    const rec = O.addIfNew(ctx.R, store, m, extra);
    if (rec) { intoRecord(rec); countRecord(ctx, store, rec); }
    return rec;
  }
  function addN(ctx, store, m, cn, extra) {
    const rec = intoRecord(O.addNormalized(ctx.R, store, m, cn, extra));
    countRecord(ctx, store, rec);
    return rec;
  }
  const maxGs = store => Math.max(0, C.maxOf(store.reps, r => r.gs));
  const muStr = mu => '(' + (mu[0] === -Infinity ? '−∞' : mu[0]) + ', ' + mu[1] + ')';
  const atomsOfPt = p => p ? p.t.filter(e => e > 0) : [];
  const maxArr = a => { let m = 0; for (const x of a) if (x > m) m = x; return m; };
  // the largest atom of a certificate's frame (morphism, word, witness)
  const certTop = c => Math.max(maxArr(c.m.U), O.wordMax(c.word), maxArr(atomsOfPt(c.x)), maxArr(c.A || []));
  // a certificate whose word is read over G.parent (dangling atoms fresh above the frame)
  const expandCert = (G, c) => Object.assign({}, c, { word: O.expand(G, c.word, certTop(c) + 1) });
  // a store whose records are those of `store`, words expanded from G to its parent
  function* expandStore(ctx, store, G, label) {
    const out = O.mkStore(label || store.label);
    for (const r of store.reps) {
      yield* tick(ctx);
      const nr = Object.assign({}, r, { id: out.reps.length, word: O.expand(G, r.word) });
      out.reps.push(nr); out.index.set(nr.key, nr);
      memAdd(ctx, MEM.rec + wordBytes(nr.word));
    }
    return out;
  }
  function genSetFromStore(label, store, parent, prefix) {
    return O.makeGenSet(label, store.reps.map((r, i) => ({ i, m: r.m, origin: r.word, name: prefix + (i + 1), rec: r })), parent);
  }
  // the U-orbits of the objects of the orbit T: each position of the representative goes to a
  // distinct atom of U or to a fresh atom (REFINE(T, U))
  function refineObj(T, U) {
    const n = T.n; let fresh0 = 0; for (const a of U) if (a > fresh0) fresh0 = a; fresh0++;
    const out = []; const seen = new Set();
    const args = new Array(n); const used = new Set();
    const rec = i => {
      if (i === n) {
        let f = fresh0; const a = args.map(x => x === null ? f++ : x);
        const ref = { T, args: a };
        // the Aut(𝔸/U)-orbit of the object: its pattern over U, fresh atoms as 0, minimised over Aut(T)
        const key = O.objKey({ T, args: args.map(x => x === null ? 0 : x) });
        if (!seen.has(key)) { seen.add(key); out.push(ref); }
        return;
      }
      for (const u of U) { if (used.has(u)) continue; used.add(u); args[i] = u; rec(i + 1); used.delete(u); }
      args[i] = null; rec(i + 1);
    };
    rec(0);
    return out;
  }
  // Definition 5 at (x, A) for the certificate's label
  function def5(ctx, c) { return c.label === 'trap' ? N.trapAt(ctx.R, c.m, c.x, c.A) : N.leakAt(ctx.R, c.m, c.x, c.A); }
  const ptEq = (ctx, p, q) => C.patEq(ctx.space, p, q);
  const evalPt = (ctx, m, p) => C.evalAt(ctx.space, m.F, p.o, p.t);
  // display names of atoms: the declared names, then fresh atoms continue the sequence a, b, …,
  // skipping the declared names
  function atomLabels(ctx, n) {
    const names = ctx.built.atomNames || [];
    if (!ctx.labels) ctx.labels = { list: names.slice(), cand: 0, used: new Set(names) };
    const L = ctx.labels;
    while (L.list.length < n) {
      const c = L.cand++;
      const nm = c < 26 ? String.fromCharCode(97 + c) : String.fromCharCode(97 + c % 26) + Math.floor(c / 26);
      if (!L.used.has(nm)) { L.used.add(nm); L.list.push(nm); }
    }
    return L.list;
  }
  const atomLabel = (ctx, a) => atomLabels(ctx, a)[a - 1];
  const showPt = (ctx, p) => C.render(ctx.space, p, atomLabels(ctx, maxArr(atomsOfPt(p))));
  const showAtoms = (ctx, as) => as.length ? '{' + as.map(a => atomLabel(ctx, a)).join(', ') + '}' : '∅';

  // ================================================================ SOLVE
  function* SOLVE(ctx, G, q, parent, label, origin, preNode) {
    const R = ctx.R;
    const node = preNode || newNode(ctx, 'solve', parent, label, origin, q, G);
    if (!preNode) yield nodeEv(node);
    ctx.stack.push(node);
    setLive(ctx, node, 'SOLVE', 'the Morley\'s of ' + label);
    const objs = N.objectsOf(R, G);
    const mu = N.muMax(objs);
    node.mu = mu;
    const base = C.muLess(mu, [1, 1]);
    node.sec = base ? '§3' : '§7';
    if (!base) node.thm = 'Theorem 27';
    yield nodeEv(node);
    const unused = node.depth === 0 ? R.types.filter(T => T.shape === 'base' && T.decl && !objs.some(X => X.T === T)).map(T => T.decl.name) : [];
    yield* emitStep(ctx, node, 'measure', 'ok', 'μ(' + label + ') = ' + muStr(mu) + (base ? ': base case' : ': Theorem 27'),
      { set: label, ngens: G.gens.length, objects: DOS(objs), unused, mu, base });
    const res = base ? yield* BASE(ctx, node, G, objs) : yield* ALL(ctx, node, G, mu, q);
    finish(node, res);
    ctx.stack.pop();
    yield nodeEv(node);
    return res;
  }

  // ================================================================ BASE (§3, R3)
  function* BASE(ctx, node, G, objs) {
    const R = ctx.R;
    const store = O.mkStore('⟨' + node.label + '⟩');
    if (!G.gens.length) {
      yield* emitStep(ctx, node, 'base', 'closed', '⟨∅⟩ = ∅', { levels: [], count: 0, reps: DR([], G), maxSupp: 0, bound: 0, inclusionOk: true, empty: true });
      return { kind: 'closed', store, maxGs: 0, bound: { value: 0, source: '§3' } };
    }
    setLive(ctx, node, 'BASE', 'saturating ⟨' + node.label + '⟩', store, { level: 0 });
    for (const X of objs) add(ctx, store, O.identity(R, X), { word: [], len: 0 });
    let frontier = store.reps.slice();
    const levels = [{ n: 0, new: frontier.length, maxSupp: C.maxOf(frontier, r => r.gs) }];
    let n = 0, inclusionOk = true;
    while (frontier.length) {
      n++; ctx.live.level = n;
      const next = [];
      for (const rec of frontier) for (const gen of G.gens) {
        if (gen.m.src.T !== rec.m.tgt.T) continue;
        for (const phi of O.placementsAfter(R, gen.m, rec.m.tgt, rec.m.U)) {
          yield* tick(ctx);
          const h = O.composeM(R, rec.m, O.renameM(R, gen.m, phi));
          ctx.stats.compositions++;
          const cn = O.normM(R, h);
          if (store.index.has(cn.key)) continue;
          // §3: every morphism is supported by supp X ∪ supp Y (E10)
          const XY = new Set([...h.src.args, ...h.tgt.args]);
          const ok = h.F.supp.every(a => XY.has(a));
          inclusionOk = inclusionOk && ok;
          check('E10', ok, 'a composite is not supported by supp X ∪ supp Y', node.id);
          const word = O.joinWords(rec.word, rec.k, [O.letterOf(gen)], phi);
          checkWord(ctx, word);
          next.push(addN(ctx, store, h, cn, { word, len: word.length }));
        }
      }
      levels.push({ n, new: next.length, maxSupp: next.length ? C.maxOf(next, r => r.gs) : 0 });
      frontier = next;
    }
    const nmax = C.maxOf(objs, X => X.T.n);
    const bound = 2 * Math.max(0, nmax);
    yield* emitStep(ctx, node, 'base', 'closed', plural(store.reps.length, 'orbit'),
      { levels, count: store.reps.length, reps: DR(store.reps, G), maxSupp: maxGs(store), bound, inclusionOk });
    return { kind: 'closed', store, maxGs: maxGs(store), bound: { value: bound, source: '§3' } };
  }

  // ================================================================ ALL (§7, Theorem 27)
  function* ALL(ctx, node, G, mu, q) {
    const R = ctx.R;
    setLive(ctx, node, 'ALL', 'top and low generators');
    // top or low: μ(X g) over g.U compared with μ(Σ) (§5; Lemma after Definition 3 (c))
    const split = [];
    for (const g of G.gens) { yield* tick(ctx); split.push(Object.assign({ gen: g }, N.isTop(R, g.m, mu))); }
    const tops = split.filter(s => s.top), lows = split.filter(s => !s.top);
    yield* emitStep(ctx, node, 'split', 'ok', tops.length + ' top, ' + lows.length + ' low',
      { mu, gens: split.map(s => DM(s.gen.m, [O.letterOf(s.gen)], G, { imgMu: s.imgMu, top: s.top })), ntop: tops.length, nlow: lows.length });
    // ⟨Σ_top⟩ by Theorem 24 ("trivially if Σ_top = ∅")
    const Gtop = O.makeGenSet('Σ_top', tops.map((s, i) => ({ i, m: s.gen.m, origin: [O.letterOf(s.gen)], name: s.gen.name, label: s.gen.label })), G);
    let Mtop = O.mkStore('⟨Σ_top⟩');
    if (Gtop.gens.length) {
      const r = yield* TOP(ctx, node, Gtop, q);
      if (r.kind === 'raise') {
        const cert = expandCert(Gtop, r.cert);
        yield* emitStep(ctx, node, 'inclusion', 'raise', 'a ' + cert.label + ' of ⟨Σ_top⟩ ⊆ ⟨Σ⟩', { in: DC(r.cert, Gtop), out: DC(cert, G) });
        return { kind: 'raise', cert };
      }
      Mtop = yield* expandStore(ctx, r.store, Gtop, '⟨Σ_top⟩');
    }
    // Γ = Σ_low ∪ ⟨Σ_top⟩ Σ_low
    setLive(ctx, node, 'ALL', 'Γ = Σ_low ∪ ⟨Σ_top⟩Σ_low');
    const Gam = O.mkStore('Γ');
    ctx.live.store = Gam;
    let compositions = 0;
    for (const s of lows) { yield* tick(ctx); add(ctx, Gam, s.gen.m, { word: [O.letterOf(s.gen)] }); }
    for (const t of Mtop.reps) for (const s of lows) {
      if (s.gen.m.src.T !== t.m.tgt.T) continue;
      for (const phi of O.placementsAfter(R, s.gen.m, t.m.tgt, t.m.U)) {
        yield* tick(ctx);
        const h = O.composeM(R, t.m, O.renameM(R, s.gen.m, phi));
        ctx.stats.compositions++; compositions++;
        const cn = O.normM(R, h);
        if (Gam.index.has(cn.key)) continue;
        addN(ctx, Gam, h, cn, { word: O.joinWords(t.word, t.k, [O.letterOf(s.gen)], phi) });
      }
    }
    yield* emitStep(ctx, node, 'gamma', 'ok', Gam.reps.length ? plural(Gam.reps.length, 'orbit') : 'Γ = ∅', { count: Gam.reps.length, compositions, reps: DR(Gam.reps, G) });
    // Γ': for composable f, g ∈ Γ, the restriction ⌜id_{Xf} g⌝ : ⌜Xf⌝^(X,f,Y) → ⌜Yg⌝^(Y,g,Z)
    setLive(ctx, node, 'ALL', "Γ': restrictions to images");
    const GamSet = genSetFromStore('Γ', Gam, G, 'γ');
    const Gp = O.mkStore("Γ'");
    ctx.live.store = Gp;
    const imgName = (T, g) => { if (!T.tagName) T.tagName = g.name; };
    for (const f of GamSet.gens) {
      const S = O.typeOf(R, { shape: 'img', m: f.m }), WS = O.instance(R, S).W;   // ⌜Xf⌝^(X,f,Y)
      imgName(S.T, f);
      for (const g of GamSet.gens) {
        if (g.m.src.T !== f.m.tgt.T) continue;
        for (const phi of O.placementsAfter(R, g.m, f.m.tgt, f.m.U)) {
          yield* tick(ctx);
          const gphi = O.renameM(R, g.m, phi);
          const T = O.typeOf(R, { shape: 'img', m: gphi });                          // ⌜Yg⌝^(Y,g,Z)
          imgName(T.T, g);
          const F = C.restrictFun(ctx.space, WS, gphi.F);
          const m = O.mk(R, F, S, T);
          add(ctx, Gp, m, { origin: [O.placedLetter(g, phi)], from: [f.name, g.name] });
        }
      }
    }
    const GpSet = O.makeGenSet("Γ'", Gp.reps.map((r, i) => ({ i, m: r.m, origin: r.origin, name: "γ'" + (i + 1), rec: r })), GamSet);
    const muP = N.muSigma(R, GpSet);
    check('E1', C.muLess(muP, mu), "μ(Γ') = " + muStr(muP) + ' is not below μ(Σ) = ' + muStr(mu), node.id);
    yield* emitStep(ctx, node, 'gamma-prime', 'ok', Gp.reps.length ? plural(Gp.reps.length, 'generator') + ", μ " + muStr(muP) : "Γ' = ∅",
      { objects: DOS(N.objectsOf(R, GpSet)), gens: DGS(GpSet, g => ({ from: g.rec.from })), mu: muP, muSigma: mu });
    const r1 = yield* SOLVE(ctx, GpSet, q, node, "Γ'", 'IH (proof of Theorem 27)');
    if (r1.kind === 'raise') return yield* CLAIM25(ctx, node, G, Gam, GamSet, GpSet, r1.cert);
    // Claim 26: ⟨Γ⟩ = Id ∪ Γ ∪ { f_1 · untag(h) : h ∈ ⟨Γ'⟩ not an identity }
    setLive(ctx, node, 'ALL', 'Claim 26: ⟨Γ⟩');
    const MG = O.mkStore('⟨Γ⟩');
    ctx.live.store = MG;
    for (const X of N.objectsOf(R, GamSet)) { yield* tick(ctx); add(ctx, MG, O.identity(R, X), { word: [] }); }
    for (const g of GamSet.gens) { yield* tick(ctx); add(ctx, MG, g.m, { word: [O.letterOf(g)] }); }
    let composites = 0, boundOk = true;
    for (const h of r1.store.reps) {
      if (O.isId(R, h.m)) continue;
      yield* tick(ctx);
      const f1 = O.instance(R, h.m.src).parts.m;          // the tag morphism (X_0, f_1, X_1) of dom h
      const Xn = O.instance(R, h.m.tgt).parts.m.tgt;      // X_n: the target of the tag morphism of cod h
      const F = C.compose(ctx.space, f1.F, h.m.F);
      ctx.stats.compositions++; composites++;
      const m = O.mkRaw(F, f1.src, Xn);
      // Claim 26: |supp| ≤ |supp f_1| + |supp h|
      const ok = m.gsupp.length <= f1.gsupp.length + h.m.gsupp.length;
      boundOk = boundOk && ok;
      const f1word = tagWord(ctx, Gam, f1);
      const word = f1word.concat(O.expand(GpSet, renumberAbove(h.word, h.k, f1word)));
      const cn = O.normM(R, m);
      if (MG.index.has(cn.key)) continue;
      checkWord(ctx, word);
      addN(ctx, MG, m, cn, { word });
    }
    yield* emitStep(ctx, node, 'claim26', 'ok', plural(MG.reps.length, 'orbit') + ' of ⟨Γ⟩',
      { ids: N.objectsOf(R, GamSet).length, gamma: GamSet.gens.length, composites, count: MG.reps.length, reps: DR(MG.reps, GamSet), boundOk });
    // Theorem 27: ⟨Σ⟩ = ⟨Σ_top⟩ ∪ ⟨Γ⟩ ∪ ⟨Γ⟩⟨Σ_top⟩
    setLive(ctx, node, 'ALL', 'Theorem 27: ⟨Σ_top⟩ ∪ ⟨Γ⟩ ∪ ⟨Γ⟩⟨Σ_top⟩');
    const MGs = yield* expandStore(ctx, MG, GamSet, '⟨Γ⟩');
    const M = O.mkStore('⟨Σ⟩');
    ctx.live.store = M;
    for (const r of Mtop.reps) { yield* tick(ctx); add(ctx, M, r.m, { word: r.word }); }
    for (const r of MGs.reps) { yield* tick(ctx); add(ctx, M, r.m, { word: r.word }); }
    let product = 0;
    for (const g of MGs.reps) for (const t of Mtop.reps) {
      if (t.m.src.T !== g.m.tgt.T) continue;
      for (const phi of O.placementsAfter(R, t.m, g.m.tgt, g.m.U)) {
        yield* tick(ctx);
        const h = O.composeM(R, g.m, O.renameM(R, t.m, phi));
        ctx.stats.compositions++; product++;
        const cn = O.normM(R, h);
        if (M.index.has(cn.key)) continue;
        const word = O.joinWords(g.word, g.k, t.word, phi);
        checkWord(ctx, word);
        addN(ctx, M, h, cn, { word });
      }
    }
    yield* emitStep(ctx, node, 'assemble', 'closed', plural(M.reps.length, 'orbit'),
      { top: Mtop.reps.length, gamma: MGs.reps.length, product, count: M.reps.length, reps: DR(M.reps, G), maxSupp: maxGs(M) });
    return { kind: 'closed', store: M, maxGs: maxGs(M), bound: null };
  }
  // the word over Γ of a tag morphism f_1 ∈ Γ: one letter, its record's generator renamed
  function tagWord(ctx, Gam, f1) {
    const lk = O.lookup(ctx.R, Gam, f1);
    if (!lk) throw new Error("Claim 26: the tag morphism of an object of Γ' is not in Γ");
    const inv = new Map([...lk.mp].map(([a, b]) => [b, a]));
    return [{ g: lk.rec.id, atoms: lk.rec.m.U.map(a => inv.get(a)) }];
  }
  // rename the dangling atoms (> k) of w above the atoms used by `w0`
  function renumberAbove(w, k, w0) {
    const top = Math.max(k, O.wordMax(w0));
    if (top === k) return w;
    let F = Math.max(top, O.wordMax(w)) + 1; const ext = new Map();
    return w.map(l => ({ g: l.g, atoms: l.atoms.map(a => a <= k ? a : (ext.has(a) ? ext.get(a) : (ext.set(a, F++), ext.get(a)))) }));
  }

  // ---------------------------------------------------------- CLAIM25 (§7)
  // A trap or leak h of ⟨Γ'⟩ witnessed by (z, A): read the path f_1, …, f_n off the tags; then
  // f_2⋯f_n : X_1 → X_1 in ⟨Γ⟩ is one too, witnessed by (y_0, A), y_0 the underlying point of z.
  function* CLAIM25(ctx, node, G, Gam, GamSet, GpSet, cert) {
    const R = ctx.R;
    setLive(ctx, node, 'CLAIM25', 'the path read off the tags');
    const h = cert.m;
    check('E14', O.isLoop(h), 'the morphism of ⟨Γ\'⟩ is not an endomorphism', node.id);
    const f1 = O.instance(R, h.src).parts.m;                       // (X_0, f_1, X_1), the domain tag
    const w = O.expand(GpSet, cert.word, certTop(cert) + 1);       // f_2 … f_n over Γ
    check('E14', w.length >= 1, 'the word of the trap is empty', node.id);
    const c = O.composeWord(R, GamSet, w);
    check('E14', c.ok, 'the letters f_2, …, f_n do not compose', node.id);
    const out = c.M;
    check('E14', O.isLoop(out) && O.objKey(out.src) === O.objKey(f1.tgt), 'f_2⋯f_n is not an endomorphism of X_1', node.id);
    const oc = { label: cert.label, m: out, word: w, x: cert.x, A: cert.A };
    const d5 = def5(ctx, oc);
    check('E14', d5.ok, 'f_2⋯f_n is not a ' + cert.label + ' at (y_0, A)', node.id);
    const path = [DM(f1, tagWord(ctx, Gam, f1), GamSet, { name: 'f_1 (the domain tag)' })].concat(w.map((l, t) => DM(O.letterMorph(R, GamSet, l), [l], GamSet, { name: 'f_' + (t + 2) })));
    oc.step = ctx.steps.length;                       // the index of the step below
    yield* emitStep(ctx, node, 'claim25', 'raise', 'a ' + cert.label + ' of ⟨Γ⟩ on X_1',
      { in: DC(cert, GpSet), path, out: DC(oc, GamSet), y0: DP(cert.x), A: DA(cert.A) });
    return { kind: 'raise', cert: expandCert(GamSet, oc) };
  }

  // ================================================================ TOP (§6, Theorem 24, R10)
  function* TOP(ctx, parent, G, q) {
    const R = ctx.R;
    const node = newNode(ctx, 'top', parent, 'Σ_top', 'Theorem 27 on Σ_top', q, G);
    yield nodeEv(node);
    ctx.stack.push(node);
    setLive(ctx, node, 'TOP', 'building Σ~');
    const fact = n => n <= 1 ? 1 : n * fact(n - 1);
    let nomBound = 0;
    for (const g of G.gens) nomBound += fact(g.m.src.args.length) * fact(g.m.tgt.args.length);
    if (nomBound > ctx.limits.nom) throw openStop(`not finished within the limit: nominalisation would make up to ${nomBound} generator orbits (limit ${ctx.limits.nom})`);
    // Σ~ = { {u}×X –{u↦v}×f→ {v}×Y }, u, v enumerations of supp X, supp Y (Lemma 23)
    const St = O.mkStore('Σ~');
    ctx.live.store = St;
    const objFrom = new Map();
    for (const g of G.gens) {
      const X = g.m.src, Y = g.m.tgt;
      for (const u of N.perms(X.args)) for (const v of N.perms(Y.args)) {
        yield* tick(ctx);
        const nX = O.typeOf(R, { shape: 'nom', u, X }), nY = O.typeOf(R, { shape: 'nom', u: v, X: Y });
        if (!objFrom.has(nX.T)) objFrom.set(nX.T, X.T);
        if (!objFrom.has(nY.T)) objFrom.set(nY.T, Y.T);
        const m = O.mk(R, g.m.F, nX, nY);
        add(ctx, St, m, { origin: [O.letterOf(g)], from: g.i });
      }
    }
    // names: the generator's name with a tilde, numbered when one generator gives several orbits
    const perGen = new Map(); for (const r of St.reps) perGen.set(r.from, (perGen.get(r.from) || 0) + 1);
    const seenGen = new Map();
    const SG = O.makeGenSet('Σ~', St.reps.map((r, i) => {
      const k = (seenGen.get(r.from) || 0) + 1; seenGen.set(r.from, k);
      return { i, m: r.m, origin: r.origin, name: G.gens[r.from].name + '~' + (perGen.get(r.from) > 1 ? k : ''), rec: r };
    }), G);
    const objs = N.objectsOf(R, SG);
    for (const X of objs) check('E8', X.T.strong, 'an object of Σ~ is not strong', node.id);
    const muT = N.muMax(objs), muG = N.muSigma(R, G);
    check('E8', C.muEq(muT, muG), 'μ(Σ~) = ' + muStr(muT) + ' differs from μ(Σ) = ' + muStr(muG), node.id);
    node.mu = muG;
    const before = N.objectsOf(R, G);
    yield* emitStep(ctx, node, 'nominalise', 'ok', plural(SG.gens.length, 'generator') + ', ' + plural(objs.length, 'object orbit'),
      { objects: before.map(X => ({ from: DO(X), copies: objs.filter(Y => objFrom.get(Y.T) === X.T).length, strongBefore: X.T.strong })), after: DOS(objs), ngens: SG.gens.length, reps: DGS(SG), mu: muT, muSigma: muG, nomBound });
    const r = yield* STRONG(ctx, node, SG, q);
    setLive(ctx, node, 'TOP', 'forgetting the tags');
    let res;
    if (r.kind === 'raise') {
      const cert = expandCert(SG, Object.assign({}, r.cert, { m: O.forgetTags(R, r.cert.m) }));
      yield* emitStep(ctx, node, 'lemma23b', 'raise', 'tags forgotten', { in: DC(r.cert, SG), out: DC(cert, G) });
      res = { kind: 'raise', cert };
    } else {
      // Lemma 23(c): forget the tags; orbits may merge
      const M = O.mkStore('⟨Σ_top⟩');
      ctx.live.store = M;
      for (const rec of r.store.reps) {
        yield* tick(ctx);
        const m = O.forgetTags(R, rec.m);
        const cn = O.normM(R, m);
        if (M.index.has(cn.key)) continue;
        addN(ctx, M, m, cn, { word: O.expand(SG, rec.word) });
      }
      yield* emitStep(ctx, node, 'forget', 'closed', r.store.reps.length + ' → ' + plural(M.reps.length, 'orbit'), { before: r.store.reps.length, after: M.reps.length, reps: DR(M.reps, G) });
      res = { kind: 'closed', store: M, maxGs: maxGs(M), bound: null };
    }
    finish(node, res); ctx.stack.pop(); yield nodeEv(node);
    return res;
  }

  // ================================================================ STRONG (§5, Theorem 22 via Lemma 21, R4)
  function* STRONG(ctx, parent, G, q) {
    const R = ctx.R;
    const node = newNode(ctx, 'strong', parent, 'Σ~', 'Theorem 24', q, G);
    yield nodeEv(node);
    ctx.stack.push(node);
    setLive(ctx, node, 'STRONG', 'X† and f†');
    const objs = N.objectsOf(R, G);
    node.mu = N.muMax(objs);
    for (const X of objs) { yield* tick(ctx); N.dagSet(R, X.T); }
    const gdag = [];
    for (const g of G.gens) { yield* tick(ctx); gdag.push(N.dagOf(R, g.m)); }   // Claim 16 checked inside (E4)
    // K = Σ over ordered pairs of surj(|X†|, |Y†|); the step lists the first LIST pairs
    const LIST = 400;
    let K = 0n; const Kterms = []; const surjOf = new Map();
    for (const X of objs) for (const Y of objs) {
      yield* tick(ctx);
      const m = X.T.dag.elems.length, n = Y.T.dag.elems.length, sk = m + ',' + n;
      let s = surjOf.get(sk); if (s === undefined) { s = N.surj(m, n); surjOf.set(sk, s); }
      K += s;
      if (Kterms.length < LIST) Kterms.push({ from: DON(X), to: DON(Y), surj: s.toString() });
    }
    node.K = K.toString();
    const dagData = { objects: objs.slice(0, LIST).map(X => ({ name: DON(X), r: X.T.dag.r, d: X.T.mu[1], elems: X.T.dag.elems.map(e => 'orbit ' + (e.i + 1) + ', order (' + e.a.map(v => C.varName(v)).join(', ') + ')') })),
      gens: G.gens.slice(0, LIST).map((g, i) => ({ name: g.name, map: Array.from(gdag[i]) })), K: K.toString(), Kterms };
    const cutAt = n => n > LIST ? n : 0;
    if (cutAt(objs.length * objs.length) || cutAt(G.gens.length)) dagData.truncated = { objects: cutAt(objs.length), gens: cutAt(G.gens.length), Kterms: cutAt(objs.length * objs.length) };
    yield* emitStep(ctx, node, 'dagger', 'ok', objs.slice(0, 8).map(X => '|X†| = ' + X.T.dag.elems.length).join(', ') + '; K = ' + K, dagData);

    // all morphisms of ⟨Σ~⟩ met so far, with their † and memoised extensions h ↦ h σ^φ
    const A = O.mkStore('⟨Σ~⟩');
    const dagIds = new Map();
    const intern = s => { let i = dagIds.get(s); if (i === undefined) { i = dagIds.size; dagIds.set(s, i); } return i; };
    const recData = (m, dag) => ({ dag, did: intern(N.dagId(m.src, m.tgt, dag)), ext: new Map() });            // a Map: an array of length |Σ~| per record costs |Σ~| slots
    const E0 = [];
    for (const X of objs) {
      const id = O.identity(R, X);
      const rec = add(ctx, A, id, Object.assign({ word: [] }, recData(id, N.dagIdentity(X.T))));
      E0.push(rec || O.lookup(R, A, id).rec);
    }
    // the generators of Σ~ by source object orbit: only these compose after a morphism into that orbit
    const bySrc = new Map();
    G.gens.forEach((g, gi) => { const l = bySrc.get(g.m.src.T); if (l) l.push(gi); else bySrc.set(g.m.src.T, [gi]); });
    const NONE = [];
    const gensAfter = rec => bySrc.get(rec.m.tgt.T) || NONE;
    function* extensions(rec, gi) {
      const got = rec.ext.get(gi); if (got) return got;
      const gen = G.gens[gi]; const out = [];
      if (gen.m.src.T !== rec.m.tgt.T) return NONE;                // not composable: nothing memoised
      for (const phi of O.placementsAfter(R, gen.m, rec.m.tgt, rec.m.U)) {
        yield* tick(ctx);
        const h = O.composeM(R, rec.m, O.renameM(R, gen.m, phi));
        ctx.stats.compositions++;
        const cn = O.normM(R, h);
        let child = A.index.get(cn.key);
        if (!child) {
          const word = O.joinWords(rec.word, rec.k, [O.letterOf(gen)], phi);
          checkWord(ctx, word);
          child = addN(ctx, A, h, cn, Object.assign({ word }, recData(h, N.dagCompose(rec.dag, gdag[gi]))));
        }
        out.push({ child, mp: cn.mp, phi });
        const b = MEM.ext + 40 * (cn.mp.size + phi.size);
        memo += b; memAdd(ctx, b);
      }
      rec.ext.set(gi, out);
      return out;
    }
    let memo = 0, stMem = 0;                       // estimated bytes of the memoised extensions and of the states
    const stAdd = b => { stMem += b; memAdd(ctx, b); };
    // after the rounds: the memo, the states and the records of ⟨Σ~⟩ no step or result keeps are dropped
    function release(keep) {
      let b = memo + stMem;
      for (const r of A.reps) { r.ext = null; if (!keep.has(r.id)) b += r.bytes || 0; }
      ctx.mem -= b; memo = 0; stMem = 0;
    }
    // the word of a state, rebuilt along its predecessors (memoised)
    function wordOf(st) {
      if (st.word) return st.word;
      const gen = G.gens[st.gi];
      st.word = O.renameWord(O.joinWords(wordOf(st.prev), st.prev.rec.k, [O.letterOf(gen)], st.e.phi), st.e.mp, st.rec.k);
      return st.word;
    }
    const isSubset = (a, b) => { let j = 0; for (const x of a) { while (j < b.length && b[j] < x) j++; if (j >= b.length || b[j] !== x) return false; } return true; };
    const insertSorted = (a, x) => { if (a.includes(x)) return a; const b = a.concat([x]); b.sort((p, q) => p - q); return b; };

    let Ek = new Set(E0.map(r => r.id));
    const states = new Map();                      // rec id -> the sets S of its states
    let pending = E0.map(rec => ({ rec, S: [], word: [] }));
    const gcCache = new Map();
    const kept = new Set();                        // records of ⟨Σ~⟩ that steps keep: the sets Δ_X†
    let stop = null, k, nstates = 0, raised = null;
    for (k = 0; ; k++) {
      setLive(ctx, node, 'STRONG', 'Lemma 21, round ' + k + ': E_' + k + ' · Σ and the sets Δ_X†', A, { k });
      // P = E_k · Σ, each p = h σ^φ with p† = h† σ† (Lemma 19)
      const P = new Map();
      for (const id of Ek) {
        const rec = A.reps[id];
        for (const gi of gensAfter(rec)) { yield* tick(ctx); for (const e of yield* extensions(rec, gi)) P.set(e.child.id, e.child); }
      }
      // Δ_X† = { p ∈ P : p† = id_{X†} }, one per object orbit
      const deltas = objs.map(X => ({ X, T: X.T, list: [] }));
      const byDid = new Map(objs.map((X, i) => [intern(N.dagId(X, X, N.dagIdentity(X.T))), deltas[i]]));
      for (const r of P.values()) { yield* tick(ctx); const d = byDid.get(r.did); if (d) d.list.push(r); }
      for (const d of deltas) {
        yield* tick(ctx);
        d.ck = d.list.map(r => r.key).sort().join('\n'); d.entry = d.list.length ? gcCache.get(d.ck) : null;
        for (const r of d.list) kept.add(r.id);
      }
      const roundData = { k, E: Ek.size, prod: P.size, deltas: deltas.map(d => Object.assign({ type: DON(d.X), count: d.list.length, reps: DR(d.list, G) }, d.entry ? { reusedFrom: d.entry.node } : {})) };
      const nonempty = deltas.filter(d => d.list.length).length;
      yield* emitStep(ctx, node, 'round', 'ok', 'k = ' + k + ': ' + (nonempty ? plural(nonempty, 'nonempty Δ_X†') : 'every Δ_X† empty'), roundData);
      const roundInfo = new Map();
      for (const [di, d] of deltas.entries()) {
        if (!d.list.length) continue;
        const ck = d.ck;
        let entry = d.entry;
        if (entry) {
          yield* emitStep(ctx, node, 'reuse', 'ok', 'Δ_X† as in round ' + entry.round, { from: entry.node, round: entry.round, X: DO(d.X) });
        } else {
          const DG = O.makeGenSet('Δ_X†', d.list.map((r, i) => ({ i, m: r.m, origin: r.word, name: 'δ' + (i + 1), rec: r })), G);
          const r = yield* GC(ctx, node, DG, q, k, d.X);
          setLive(ctx, node, 'STRONG', 'Lemma 21, round ' + k, A, { k });
          if (r.kind === 'raise') {
            const cert = expandCert(DG, r.cert);
            yield* emitStep(ctx, node, 'subst', 'raise', 'letters h σ replaced by their words', { in: DC(r.cert, DG), out: DC(cert, G) });
            raised = { kind: 'raise', cert };
            break;
          }
          entry = { res: r, node: r.node, round: k };
          gcCache.set(ck, entry);
        }
        roundInfo.set(d.T, { keys: new Set(d.list.map(r => r.key)), store: entry.res.store });
      }
      if (raised) break;
      // ⟨Σ⟩_≤k+1: saturate the states (h, S), S the set of †-prefixes of a word for h, |S| ≤ k+1;
      // round k resumes from the states round k−1 rejected (|S| = k+1)
      setLive(ctx, node, 'STRONG', 'Lemma 21, round ' + k + ': saturating states (h, S), |S| ≤ ' + (k + 1), A, { k, states: nstates });
      let frontier = pending; pending = [];
      const newStates = [];
      while (frontier.length) {
        const added = [];
        for (const st of frontier) {
          yield* tick(ctx);
          const list = states.get(st.rec.id);
          if (list && list.some(S0 => isSubset(S0, st.S))) continue;     // subsumed (or present)
          if (!list) { states.set(st.rec.id, [st.S]); newStates.push(st); } else list.push(st.S);
          added.push(st); nstates++; ctx.live.states = nstates;
        }
        const next = [];
        for (const st of added) for (const gi of gensAfter(st.rec)) {
          yield* tick(ctx);
          for (const e of yield* extensions(st.rec, gi)) {
            const S2 = insertSorted(st.S, e.child.did);
            const ns = { rec: e.child, S: S2, prev: st, gi, e, word: null };
            stAdd(MEM.state + 8 * S2.length);
            if (S2.length <= k + 1) next.push(ns); else pending.push(ns);
          }
        }
        frontier = next;
      }
      const E1 = new Set(states.keys());
      // the cut of every new element (E12): blocks in Δ_{X_1†}, their product in ⟨Δ_{X_1†}⟩, the tail in E_k
      setLive(ctx, node, 'STRONG', 'Lemma 21, round ' + k + ': the cuts of the new words', A, { k, states: nstates });
      const EkKeys = new Set([...Ek].map(id => A.reps[id].key));
      const cuts = [];
      let checked = 0;
      for (const st of newStates) {
        if (Ek.has(st.rec.id)) continue;
        yield* tick(ctx);
        const w = wordOf(st);
        stAdd(2 * wordBytes(w));
        const cut = cutOf(ctx, G, gdag, intern, w, roundInfo, EkKeys, A);
        checked++; ctx.stats.cuts++;
        if (cuts.length < 20) cuts.push(cut);
        check('E12', cut.ok, 'the cut of a word of ⟨Σ⟩_≤' + (k + 1) + ' fails: ' + cut.why, node.id);
      }
      const EkSame = E1.size === Ek.size && [...E1].every(id => Ek.has(id));
      let stopNow = null;
      if (BigInt(k + 1) === K) stopNow = 'K';
      else if (EkSame) stopNow = 'stable';                                  // decision D1: not in the text
      const brief = 'E_' + (k + 1) + ': ' + E1.size + ' orbits' + (stopNow === 'K' ? '; k + 1 = K' : stopNow === 'stable' ? '; = E_' + k : '');
      if (stopNow === 'K') {
        // the text's end: ⟨Σ⟩_≤K = ⟨Σ⟩, so E_K · Σ ⊆ E_K (E5)
        for (const id of E1) for (const gi of gensAfter(A.reps[id])) {
          yield* tick(ctx);
          for (const e of yield* extensions(A.reps[id], gi)) check('E5', E1.has(e.child.id), 'E_K · Σ ⊄ E_K', node.id);
        }
      }
      yield* emitStep(ctx, node, 'cut', stopNow ? 'closed' : 'ok', brief,
        { k, states: nstates, count: E1.size, added: E1.size - Ek.size, checked, cuts: cuts.map(c => cutData(c, G)), stop: stopNow, K: K.toString() },
        stopNow === 'stable' ? { notInText: NOT_IN_TEXT_D1 } : {});
      Ek = E1;
      if (stopNow) { stop = stopNow; break; }
    }
    for (const id of Ek) kept.add(id);
    release(kept);
    let res = raised;
    if (!res) {
      const store = O.mkStore('⟨Σ~⟩');
      for (const id of [...Ek].sort((a, b) => a - b)) { const r = A.reps[id]; const nr = Object.assign({}, r, { id: store.reps.length, ext: undefined }); store.reps.push(nr); store.index.set(nr.key, nr); }
      node.stop = stop; node.rounds = k + 1;
      yield* emitStep(ctx, node, 'strong-closed', 'closed', plural(store.reps.length, 'orbit') + '; stop ' + (stop === 'K' ? 'K' : 'E_k+1 = E_k'),
        { count: store.reps.length, rounds: k + 1, K: K.toString(), stop, maxSupp: maxGs(store), reps: DR(store.reps, G) });
      res = { kind: 'closed', store, maxGs: maxGs(store), bound: null };
    }
    finish(node, res); ctx.stack.pop(); yield nodeEv(node);
    return res;
  }
  function cutData(c, G) {
    return { word: DWS(c.word, G), f1: c.word.length ? DWS(c.word.slice(0, 1), G) : null, indices: c.indices || [],
      blocks: (c.blocks || []).map(b => ({ word: DWS(b.word, G), ok: b.ok })), product: c.product, tail: c.tail && !c.tail.identity ? { word: DWS(c.tail.word || [], G), ok: c.tail.ok } : null, ok: c.ok };
  }
  // Lemma 21's cut of a word f_1 ⋯ f_n at the indices i with (f_1⋯f_i)† = f_1†
  function cutOf(ctx, G, gdag, intern, w, roundInfo, EkKeys, A) {
    const R = ctx.R;
    const out = { word: w, n: w.length, ok: true, why: '' };
    if (!w.length) return out;
    const first = G.gens[w[0].g];
    const mOf = (lo, hi) => O.composeWord(R, G, w.slice(lo, hi));
    // prefix daggers
    let d = gdag[w[0].g]; const X = first.m.src;
    const did1 = intern(N.dagId(X, first.m.tgt, d));
    const idx = [1];
    for (let i = 2; i <= w.length; i++) {
      d = N.dagCompose(d, gdag[w[i - 1].g]);
      const Y = G.gens[w[i - 1].g].m.tgt;
      if (intern(N.dagId(X, Y, d)) === did1) idx.push(i);
    }
    const X1 = first.m.tgt;
    const inf = roundInfo.get(X1.T);
    out.indices = idx;
    out.blocks = [];
    for (let j = 0; j + 1 < idx.length; j++) {
      const bm = mOf(idx[j], idx[j + 1]);
      ctx.stats.compositions += idx[j + 1] - idx[j] - 1;
      const ok = !!(bm.ok && inf && inf.keys.has(O.normM(R, bm.M).key));
      out.blocks.push({ from: idx[j] + 1, to: idx[j + 1], word: w.slice(idx[j], idx[j + 1]), ok });
      if (!ok) { out.ok = false; out.why = 'a block is not in Δ_{X_1†}'; }
    }
    if (idx.length > 1) {
      const pm = mOf(1, idx[idx.length - 1]);
      const ok = !!(pm.ok && inf && inf.store.index.has(O.normM(R, pm.M).key));
      out.product = { ok };
      if (!ok) { out.ok = false; out.why = 'the product of the blocks is not in ⟨Δ_{X_1†}⟩'; }
    } else out.product = { ok: true, identity: true };
    const im = idx[idx.length - 1];
    if (im < w.length) {
      const tm = mOf(im, w.length);
      const ok = !!(tm.ok && EkKeys.has(O.normM(R, tm.M).key));
      out.tail = { from: im + 1, to: w.length, word: w.slice(im), ok };
      if (!ok) { out.ok = false; out.why = 'the tail is not in E_k'; }
    } else out.tail = { ok: true, identity: true, word: [] };
    return out;
  }

  // ================================================================ GC (§4, Theorem 15, R5)
  function* GC(ctx, parent, G, q, k, Xrep) {
    const R = ctx.R;
    const node = newNode(ctx, 'gc', parent, 'Δ_X†', 'Lemma 21, round ' + k, q, G);
    const j = q + 1;
    node.sub = 'k = ' + k + ', X = ' + O.objName(R, Xrep, null);
    node.bot = '⊥' + C.subscript(j);
    yield nodeEv(node);
    ctx.stack.push(node);
    const res = yield* GCbody(ctx, node, G, j);
    if (res.kind === 'closed') res.node = node.id;
    finish(node, res); ctx.stack.pop(); yield nodeEv(node);
    return res;
  }
  function* GCbody(ctx, node, G, j) {
    const R = ctx.R;
    setLive(ctx, node, 'GC', "Theorem 15's input");
    check('E11', j <= ctx.D, 'the collapse point ⊥_' + j + ' exceeds D = ' + ctx.D, node.id);
    const objs = N.objectsOf(R, G);
    check('E9', objs.length === 1 && objs[0].T.strong, "Theorem 15's input is not one orbit of strong objects", node.id);
    const T = objs[0].T, mu = T.mu;
    node.mu = mu;
    const semi = [];
    for (const g of G.gens) { yield* tick(ctx); semi.push(N.semiFail(R, g.m)); ctx.stats.tests++; }
    check('E3', semi.every(s => !s), 'a generator of Δ_X† does not act semi-canonically', node.id);
    yield* emitStep(ctx, node, 'gc-input', 'ok', 'one strong orbit; SEMI? ✓ on ' + plural(G.gens.length, 'generator'),
      { object: DO(objs[0]), strong: T.strong, oneOrbit: objs.length === 1, mu, bot: node.bot, gens: DGS(G, g => ({ semi: !semi[g.i] })) });

    // §4.1: Δ' = { X/Z –f/Z→ Y/Z }, Z an object of ⟨Δ⟩
    setLive(ctx, node, 'GC', "building X/Z and f/Z");
    const Dp = O.mkStore("Δ'");
    ctx.live.store = Dp;
    let nZ = 0;
    for (const gen of G.gens) {
      const X = gen.m.src, Y = gen.m.tgt;
      for (const Z of refineObj(T, gen.m.U)) {
        yield* tick(ctx);
        nZ++;
        const XZ = O.typeOf(R, { shape: 'quot', X, Z, j }), YZ = O.typeOf(R, { shape: 'quot', X: Y, Z, j });
        const F = quotFn(ctx, gen.m, Y, Z, j, XZ);
        const m = O.mk(R, F, XZ, YZ);
        add(ctx, Dp, m, { origin: [O.letterOf(gen)], preimage: gen.name });
      }
    }
    const DpSet = O.makeGenSet("Δ'", Dp.reps.map((r, i) => ({ i, m: r.m, origin: r.origin, name: "δ'" + (i + 1), rec: r })), G);
    const muP = N.muSigma(R, DpSet);
    check('E1', C.muLess(muP, mu), "μ(Δ') = " + muStr(muP) + ' is not below (r, d) = ' + muStr(mu), node.id);
    yield* emitStep(ctx, node, 'quotient', 'ok', "Δ': " + plural(Dp.reps.length, 'orbit') + ', μ ' + muStr(muP),
      { bot: node.bot, nZ, objects: DOS(N.objectsOf(R, DpSet)), ngens: Dp.reps.length, reps: DGS(DpSet, g => ({ preimage: g.rec.preimage })), mu: muP, muDelta: mu });

    const r1 = yield* SOLVE(ctx, DpSet, j, node, "Δ'", 'IH (proof of Lemma 13)');
    if (r1.kind === 'raise') return yield* LIFT(ctx, node, G, DpSet, r1.cert, j);

    // Claim 12: N = 2N_Δ + (M' − 1)(2N' + 4N_Δ) + N' + 2N_Δ
    setLive(ctx, node, 'GC', "Claim 12's bound");
    const Mp = r1.store.reps.length, Np = maxGs(r1.store), ND = C.maxOf(G.gens, g => g.m.gsupp.length);
    const Nb = 2 * ND + (Mp - 1) * (2 * Np + 4 * ND) + Np + 2 * ND;
    node.claim12 = { Mp, Np, ND, N: Nb };
    yield* emitStep(ctx, node, 'claim12', 'ok', 'N = ' + Nb, { Mp, Np, ND, N: Nb, formula: `2·${ND} + (${Mp} − 1)(2·${Np} + 4·${ND}) + ${Np} + 2·${ND} = ${Nb}` });

    // Lemma 13 → Lemma 1 (R5): ⟨Δ⟩ saturated within N, prepending generators, every new morphism tested for canonical action
    const L = O.mkStore('⟨Δ⟩');
    setLive(ctx, node, 'GC', '⟨Δ⟩ within N = ' + Nb, L, { level: 0 });
    for (const X of objs) add(ctx, L, O.identity(R, X), { word: [] });
    let frontier = L.reps.slice();
    const levels = [{ n: 0, new: frontier.length, maxSupp: C.maxOf(frontier, r => r.gs), canonical: true }];
    let n = 0;
    const canon = new Map();                          // record id -> passed CAN? (identities act canonically)
    while (frontier.length) {
      n++; ctx.live.level = n;
      const next = [];
      for (const rec of frontier) for (const gen of G.gens) {
        if (gen.m.tgt.T !== rec.m.src.T) continue;
        for (const phi of O.placementsBefore(R, gen.m, rec.m.src, rec.m.U)) {
          yield* tick(ctx);
          const h = O.composeM(R, O.renameM(R, gen.m, phi), rec.m);
          ctx.stats.compositions++;
          const cn = O.normM(R, h);
          if (L.index.has(cn.key)) continue;
          const fail = N.canFail(R, h);
          ctx.stats.tests++;
          const word = O.prependWord([O.placedLetter(gen, phi)], rec.word, rec.k);
          if (fail) {
            levels.push({ n, new: next.length, maxSupp: next.length ? C.maxOf(next, r => r.gs) : 0, canonical: false });
            yield* emitStep(ctx, node, 'saturate', 'ok', 'not canonical at level ' + n,
              { levels, count: L.reps.length, N: Nb, maxSupp: maxGs(L), reps: DR(L.reps, G, r => ({ flags: { canonical: true } })),
                fail: { phi: DM(h, word, G, { flags: { canonical: false } }), x: DP(fail.x), xphi: DP(fail.xm), rebased: DP(fail.rebased) } });
            return yield* LEMMA14(ctx, node, G, h, word, fail);
          }
          check('E2', h.gsupp.length <= Nb, '|supp| = ' + h.gsupp.length + ' exceeds N = ' + Nb, node.id);
          checkWord(ctx, word);
          next.push(addN(ctx, L, h, cn, { word }));
        }
      }
      levels.push({ n, new: next.length, maxSupp: next.length ? C.maxOf(next, r => r.gs) : 0, canonical: true });
      frontier = next;
    }
    yield* emitStep(ctx, node, 'saturate', 'closed', plural(L.reps.length, 'orbit') + ', all canonical',
      { levels, count: L.reps.length, N: Nb, maxSupp: maxGs(L), reps: DR(L.reps, G, r => ({ flags: { canonical: true } })) });
    return { kind: 'closed', store: L, maxGs: maxGs(L), bound: { value: Nb, source: 'Claim 12' } };
  }
  // f/Z on the underlying points: ⊥_j ↦ ⊥_j; x ↦ xf if xf ∉ #_{supp Z} Y, else ⊥_j
  function quotFn(ctx, g, Y, Z, j, XZ) {
    const sp = ctx.space, R = ctx.R;
    const U2 = O.uniqSorted([...g.U, ...Z.args]);
    const W = O.instance(R, XZ).W;
    const bot = C.botPoint(sp, j);
    const table = new Map();
    for (const x of C.keysIn(sp, W, U2)) {
      if (x.o === bot.o) { table.set(x.key, bot); continue; }
      const y = C.evalAt(sp, g.F, x.o, x.t);
      table.set(x.key, N.isGeneric(R, Y, y, Z.args) ? bot : y);
    }
    return C.reduceSupport(sp, C.mkFun(sp, U2, table));
  }

  // ---------------------------------------------------------- LIFT (Claim 11, R6)
  // cert over Δ': h = (f_1/Z)⋯(f_n/Z) : X_0/Z → X_0/Z, a trap or leak witnessed by (⌜x⌝, A).
  function* LIFT(ctx, node, G, DpSet, cert, j) {
    const R = ctx.R, sp = ctx.space;
    setLive(ctx, node, 'LIFT', 'Claim 11: the preimages and the dichotomy');
    const h = cert.m;
    let next = certTop(cert) + 1;
    const fw = O.expand(DpSet, cert.word, next);          // f_1 … f_n over Δ (one stored preimage each)
    next = Math.max(next, O.wordMax(fw) + 1);
    const n = fw.length;
    check('E7', n >= 1 && O.isLoop(h), 'the trap of ⟨Δ\'⟩ is an identity or not an endomorphism', node.id);
    const fs = fw.map(l => O.letterMorph(R, G, l));
    const tag = O.instance(R, h.src).parts;               // X_0/Z: the tag (X_0, Z)
    const X0 = tag.X, Z = tag.Z;
    const fcomp = O.composeWord(R, G, fw);
    check('E7', fcomp.ok && O.objKey(fs[0].src) === O.objKey(X0) && O.objKey(fs[n - 1].tgt) === O.objKey(X0), 'the preimages f_1, …, f_n do not form an endomorphism of X_0', node.id);
    const f = fcomp.M;
    const x = cert.x, A = cert.A;
    // basic considerations: x ∈ X_0 ∖ #_{supp Z} X_0
    check('E7', !sp.orbits[x.o].bot && !N.isGeneric(R, X0, x, Z.args), 'the witness is ⊥ or a collapsed point', node.id);
    // the dichotomy: trace x_t = x f_1⋯f_t
    const trace = [{ t: 0, pt: DP(x), exits: false }];
    const E = [];
    let cur = x;
    for (let t = 1; t <= n; t++) {
      cur = C.evalAt(sp, fs[t - 1].F, cur.o, cur.t);
      const exits = N.isGeneric(R, fs[t - 1].tgt, cur, Z.args);
      trace.push({ t, pt: DP(cur), exits });
      if (exits) E.push(t);
    }
    const xh = C.evalAt(sp, h.F, x.o, x.t);
    const xhBot = sp.orbits[xh.o].bot === j;
    check('E7', xhBot === (E.length > 0), 'the dichotomy fails: ⌜x⌝h = ' + showPt(ctx, xh) + ' but the trace says otherwise', node.id);
    const base = { in: DC(cert, DpSet), preimages: fs.map((fm, t) => DM(fm, [fw[t]], G, { name: 'f_' + (t + 1) })), trace, xh: DP(xh), Z: DO(Z), X0: DO(X0) };
    if (!E.length) {
      // the Transfer case: f = f_1⋯f_n is a trap (leak) witnessed by (x, A)
      const out = { label: cert.label, m: f, word: fw, x, A, step: ctx.steps.length };
      check('E7', def5(ctx, out).ok, 'f_1⋯f_n is not a ' + cert.label + ' at (x, A) (Transfer case)', node.id);
      yield* emitStep(ctx, node, 'claim11', 'raise', 'Transfer case: a ' + cert.label + ' of ⟨Δ⟩',
        Object.assign(base, { case: 'transfer', out: DC(out, G) }), { reads: ['C11', 'TrL'] });
      return { kind: 'raise', cert: out };
    }
    // the remaining case: ⌜x⌝h = ⌜⊥⌝
    setLive(ctx, node, 'LIFT', 'Claim 11: the remaining case');
    const i = E[0];
    const Aset = new Set(A);
    const Aplus = O.uniqSorted([...A, ...atomsOfPt(x), ...h.gsupp, ...[].concat(...fs.map(fm => fm.gsupp))]);
    const sA = O.uniqSorted(atomsOfPt(x).filter(a => !Aset.has(a)));          // supp_A(x)
    check('E7', sA.length > 0, 'supp_A(x) is empty', node.id);
    // π: swap supp_A(x), in increasing order, with the least atoms unused in the frame
    const pi = new Map();
    for (const a of sA) { const c = next++; pi.set(a, c); pi.set(c, a); }
    const P = a => pi.has(a) ? pi.get(a) : a;
    const fwPi = fw.map(l => ({ g: l.g, atoms: l.atoms.map(P) }));
    const gWord = fw.slice(i).concat(fwPi, fw.slice(0, i));                   // (f_{i+1}⋯f_n) f^π (f_1⋯f_i)
    const phi1Word = fwPi.slice(i).concat(fw.slice(0, i));                    // (f_{i+1}⋯f_n)^π (f_1⋯f_i)
    const gc = O.composeWord(R, G, gWord), pc = O.composeWord(R, G, phi1Word), fpc = O.composeWord(R, G, fwPi);
    ctx.stats.compositions += gWord.length + phi1Word.length;
    check('E7', gc.ok && pc.ok && fpc.ok && O.isLoop(gc.M), 'g or φ_1 does not compose', node.id);
    const g = gc.M, phi1 = pc.M, fPi = fpc.M;
    const xpi = { o: x.o, t: x.t.map(P) };
    let z = xpi; for (let t = 0; t < i; t++) z = C.evalAt(sp, fs[t].F, z.o, z.t);
    const Xi = fs[i - 1].tgt;
    // the facts (i)–(vi) of the proof, one evaluation each
    const facts = [];
    const fact = (text, ok) => { facts.push({ text, ok: !!ok }); return ok; };
    const ApSet = new Set(Aplus);
    fact('(i) x^π = ' + showPt(ctx, xpi) + ': supp_A(x^π) = ' + showAtoms(ctx, sA.map(P)) + ' compared with A_+: disjoint', sA.every(a => !ApSet.has(P(a))));
    const xpih = C.evalAt(sp, h.F, xpi.o, xpi.t);
    fact('(ii) ⌜x^π⌝h = ⌜' + showPt(ctx, xpih) + '⌝ compared with ⌜x^π⌝: equal', ptEq(ctx, xpih, xpi));
    const xpif = C.evalAt(sp, f.F, xpi.o, xpi.t);
    fact('(ii) x^π f = ' + showPt(ctx, xpif) + ' compared with x^π: equal', ptEq(ctx, xpif, xpi));
    fact('(ii) z = x^π f_1⋯f_i = ' + showPt(ctx, z) + ' compared with #_{supp Z} X_i: not in it', !N.isGeneric(R, Xi, z, Z.args));
    fact('(iii) f generically fixes Orbit_A(x): one fresh point (R1)', N.gf(R, f, x, A).ok);
    const ffpi = O.composeM(R, f, fPi);
    fact('(iii) f f^π generically fixes Orbit_{A_+}(x^π)', ffpi && N.gf(R, ffpi, xpi, Aplus).ok);
    fact('(iv) g generically fixes Orbit_{A_+}(z)', N.gf(R, g, z, Aplus).ok);
    const zg = C.evalAt(sp, g.F, z.o, z.t);
    fact('(v) z g = ' + showPt(ctx, zg) + ' compared with z = ' + showPt(ctx, z) + ': differ', !ptEq(ctx, zg, z));
    fact('(v) z g compared with #_{supp Z} X_i: in it', N.isGeneric(R, Xi, zg, Z.args));
    fact('(vi) z g compared with #_∅ X_i: in it', N.isGeneric(R, Xi, zg, []));
    fact('(vi) g generically fixes Orbit_{A_+}(z g)', N.gf(R, g, zg, Aplus).ok);
    // CAN? where the proof uses canonicity: φ_1 (step (v)) and g (step (vi))
    const failPhi1 = N.canFail(R, phi1); ctx.stats.tests++;
    const failG = failPhi1 ? null : N.canFail(R, g); if (!failPhi1) ctx.stats.tests++;
    const piStr = sA.map(a => '(' + atomLabel(ctx, a) + ' ' + atomLabel(ctx, pi.get(a)) + ')').join('');
    const data = Object.assign(base, { case: 'remaining', i, Aplus: DA(Aplus), suppA: DA(sA), pi: piStr, f_pi: DM(fPi, fwPi, G, { name: 'f^π' }), z: DP(z), zg: DP(zg),
      phi1: DM(phi1, phi1Word, G, { name: 'φ_1', canonical: !failPhi1, failAt: failPhi1 ? DP(failPhi1.x) : null }),
      g: DM(g, gWord, G, { name: 'g', canonical: failPhi1 ? null : !failG, failAt: failG ? DP(failG.x) : null }), facts });
    if (failPhi1) {
      yield* emitStep(ctx, node, 'claim11', 'ok', 'remaining case: φ_1 not canonical', data, { reads: ['C11', 'FixL'] });
      return yield* LEMMA14(ctx, node, G, phi1, phi1Word, failPhi1);
    }
    if (failG) {
      yield* emitStep(ctx, node, 'claim11', 'ok', 'remaining case: g not canonical', data, { reads: ['C11', 'FixL'] });
      return yield* LEMMA14(ctx, node, G, g, gWord, failG);
    }
    const out = { label: 'trap', m: g, word: gWord, x: z, A: Aplus, step: ctx.steps.length };
    check('E7', N.trapAt(R, g, z, Aplus).ok, 'g is not a trap at (z, A_+)', node.id);
    data.out = DC(out, G);
    yield* emitStep(ctx, node, 'claim11', 'raise', 'remaining case: a trap g of ⟨Δ⟩', data, { reads: ['C11', 'FixL'] });
    return { kind: 'raise', cert: out };
  }

  // ---------------------------------------------------------- LEMMA14 (§4.2, R7)
  // φ : X → Y in ⟨Δ⟩ with x ∈ #_{supp Y} X, x φ ≠ x^{X→Y} (from CAN?): a trap or leak of ⟨Δ⟩.
  function* LEMMA14(ctx, node, G, phi, word, fail) {
    const R = ctx.R, sp = ctx.space;
    setLive(ctx, node, 'LEMMA14', 'Lemma 14');
    let next = Math.max(maxArr(phi.U), O.wordMax(word), maxArr(atomsOfPt(fail.x))) + 1;
    const fx = C.freshen(fail.x, null, next); next = fx.next;
    const x = fx.p;                                       // the failing key, its fresh atoms concrete
    const X = phi.src, Y = phi.tgt;
    const semi = [];
    const data = { phi: DM(phi, word, G, { name: 'φ' }), x: DP(x), xphi: DP(evalPt(ctx, phi, x)), rebased: DP(N.rebase(x, X, Y)) };
    let psi, psiWord, x0;
    if (O.objKey(X) === O.objKey(Y)) {
      // Step 1: φ is an endomorphism; it acts semi-canonically, so it generically fixes every top orbit
      data.step = 1;
      const sf = N.semiFail(R, phi); ctx.stats.tests++;
      semi.push({ at: 'φ, Step 1 (generic fixing): x φ compared with x on #_{supp φ} X', ok: !sf });
      check('E3', !sf, 'φ does not act semi-canonically (Lemma 14, Step 1)', node.id);
      psi = phi; psiWord = word; x0 = x;
    } else {
      // Step 2: an opposite morphism g_B, then Step 1 on ψ = g_B φ
      data.step = 2;
      setLive(ctx, node, 'LEMMA14', 'Lemma 14, Step 2: g_B and ψ');
      const beta = N.beta(X, Y);
      const sX = new Set(X.args), sY = new Set(Y.args);
      // π: β on supp X, each maximal β-chain from supp X ∖ supp Y to supp Y ∖ supp X closed into a cycle
      const pi = new Map();
      for (const a of X.args) pi.set(a, beta.get(a));
      for (const a1 of X.args) if (!sY.has(a1)) { let a = a1; while (sX.has(a)) a = beta.get(a); pi.set(a, a1); }
      const cycles = []; const seen = new Set();
      for (const a of O.uniqSorted([...pi.keys()])) {
        if (seen.has(a)) continue;
        const cyc = []; let b = a; while (!seen.has(b)) { seen.add(b); cyc.push(b); b = pi.get(b); }
        if (cyc.length > 1) cycles.push(cyc);
      }
      const gcd = (a, b) => b ? gcd(b, a % b) : a;
      let e = 1; for (const c of cycles) e = e / gcd(e, c.length) * c.length;
      check('E6', e >= 2, 'π is the identity although X ≠ Y', node.id);
      // g = φ^π φ^{π²} ⋯ φ^{π^{e−1}} : Y → X
      let g = null, gWord = [], pk = new Map(pi);
      for (let s = 1; s < e; s++) {
        const mp = new Map(phi.U.map(a => [a, pk.has(a) ? pk.get(a) : a]));
        const ph = O.renameM(R, phi, mp);
        g = g ? O.composeM(R, g, ph) : ph;
        ctx.stats.compositions++;
        check('E6', !!g, 'the copies φ^{π^s} do not compose', node.id);
        const rw = O.renameWordFresh(word, mp, next); next = rw.next;
        gWord = gWord.concat(rw.w);
        const pk2 = new Map(); for (const [a, b] of pk) pk2.set(a, pi.has(b) ? pi.get(b) : b); pk = pk2;
      }
      check('E6', O.objKey(g.src) === O.objKey(Y) && O.objKey(g.tgt) === O.objKey(X), 'g is not a morphism Y → X', node.id);
      const B = O.uniqSorted(atomsOfPt(x).filter(a => !sX.has(a)));        // B = supp_X(x)
      // g_B: g's atoms outside supp X ∪ supp Y renamed to unused atoms (∉ B)
      const keep = new Set([...X.args, ...Y.args]);
      const rho = new Map();
      for (const a of g.U) rho.set(a, keep.has(a) ? a : next++);
      const gB = O.renameM(R, g, rho);
      const rbw = O.renameWordFresh(gWord, rho, next); next = rbw.next;
      const gBWord = rbw.w;
      const sg = N.semiFail(R, gB); ctx.stats.tests++;
      semi.push({ at: 'g_B (y_0 g_B = x): x g_B compared with x^{Y→X} on #_{supp g_B ∪ supp X} Y', ok: !sg });
      check('E3', !sg, 'g_B does not act semi-canonically (Lemma 14, Step 2)', node.id);
      const y0 = N.rebase(x, X, Y);                         // x^{X→Y}
      const y0gB = evalPt(ctx, gB, y0);
      check('E6', ptEq(ctx, y0gB, x), 'y_0 g_B = ' + showPt(ctx, y0gB) + ' differs from x = ' + showPt(ctx, x), node.id);
      psi = O.composeM(R, gB, phi);
      ctx.stats.compositions++;
      check('E6', !!psi && O.isLoop(psi), 'ψ = g_B φ is not an endomorphism of Y', node.id);
      psiWord = gBWord.concat(word);
      const sp2 = N.semiFail(R, psi); ctx.stats.tests++;
      semi.push({ at: 'ψ = g_B φ, Step 1 (generic fixing): x ψ compared with x on #_{supp ψ} Y', ok: !sp2 });
      check('E3', !sp2, 'ψ does not act semi-canonically (Lemma 14, Step 2)', node.id);
      x0 = y0;
      Object.assign(data, {
        beta: X.args.map(a => atomLabel(ctx, a) + ' ↦ ' + atomLabel(ctx, beta.get(a))).join(', '),
        pi: cycles.map(c => '(' + c.map(a => atomLabel(ctx, a)).join(' ') + ')').join(''), e, gLen: gWord.length,
        g: DM(g, gWord, G, { name: 'g' }), B: DA(B), gB: DM(gB, gBWord, G, { name: 'g_B' }), y0: DP(y0), y0gB: DP(y0gB),
        psi: DM(psi, psiWord, G, { name: 'ψ = g_B φ' }),
      });
    }
    // Step 1 on (ψ, x_0): trap if x_0 ψ ∈ #_∅ dom ψ, else leak; witness (x_0, supp(dom ψ))
    const x0img = evalPt(ctx, psi, x0);
    const generic = N.isGeneric(R, psi.src, x0img, []);
    const label = generic ? 'trap' : 'leak';
    const A = O.uniqSorted(psi.src.args.slice());
    const tr = N.trapAt(R, psi, x0, A), lk = N.leakAt(R, psi, x0, A);
    check('E6', !ptEq(ctx, x0img, x0), 'ψ fixes x_0', node.id);
    check('E6', label === 'trap' ? tr.ok : lk.ok, 'ψ is not a ' + label + ' at (x_0, supp(dom ψ)) (Definition 5)', node.id);
    const cert = { label, m: psi, word: psiWord, x: x0, A, step: ctx.steps.length };
    Object.assign(data, { semi, x0: DP(x0), x0img: DP(x0img), generic, label, both: { trap: tr.ok, leak: lk.ok }, out: DC(cert, G) });
    yield* emitStep(ctx, node, 'lemma14', 'raise', 'Step ' + data.step + (data.step === 2 ? ', then Step 1' : '') + ': ' + label, data);
    return { kind: 'raise', cert };
  }

  // ================================================================ checks (§3)
  // the input letters of a word over the input generating set: {gen: declaration index,
  // atoms: one per declared atom of the generator, in the declared order}; declared atoms
  // outside the morphism's support get fresh atoms from `next` on
  function inputLetters(ctx, w, next) {
    const B = ctx.built;
    return w.map(l => {
      const gen = ctx.input.gens[l.g], bg = B.gens[gen.decl];
      const atoms = bg.declared.map(name => {
        const id = B.atomNames.indexOf(name) + 1;
        const p = bg.declOrder.indexOf(id);
        return p >= 0 ? l.atoms[gen.declIdx[p]] : next++;
      });
      return { gen: gen.decl, atoms };
    });
  }
  function* VERIFY(ctx, root, res) {
    const R = ctx.R, sp = ctx.space;
    setLive(ctx, root, 'VERIFY', res.kind === 'raise' ? 're-checking the certificate' : 're-checking the orbit list');
    const t0 = Date.now();
    const V = lazyV();
    const tk = () => tick(ctx);
    const out = {};
    if (res.kind === 'raise') {
      const c = res.cert;
      const wd = inputLetters(ctx, c.word, certTop(c) + 1);
      const cj = { label: c.label, F: c.m.F, src: O.instance(R, c.m.src).W, tgt: O.instance(R, c.m.tgt).W, word: wd, x: c.x, A: c.A };
      out.kind = 'tl';
      try { out.recheck = yield* V.trapLeak(ctx.built, cj, tk); }
      catch (e) { out.recheck = { ok: false, items: [{ label: 'the re-check stopped: ' + (e.message || e), ok: false }], trust: V.TRUST }; }
      out.lemma6 = out.recheck.lemma6 || null;
      // the concrete check: the parser's output only
      if (ctx.opts.dsl) {
        try {
          const K = lazyConc();
          const Cc = K.load(lazyDSL().parse(ctx.opts.dsl));
          const xc = K.point(Cc, sp.orbits[c.x.o].name, c.x.t);
          const r = K.checkCert(Cc, { word: wd, x: xc, A: c.A });
          out.concrete = { ok: r.ok && (c.label === 'trap' ? r.trap : r.leak), items: r.items, trap: r.trap, leak: r.leak, trust: 'shares only the parser' };
        } catch (e) { out.concrete = { ok: false, items: [{ label: 'the concrete check stopped: ' + (e.message || e), ok: false }], trust: 'shares only the parser' }; }
      }
    } else {
      out.kind = 'of';
      const orbits = res.store.reps.map(r => ({ F: r.m.F, src: O.instance(R, r.m.src).W, tgt: O.instance(R, r.m.tgt).W, word: inputLetters(ctx, r.word, Math.max(maxArr(r.m.U), O.wordMax(r.word)) + 1) }));
      try { out.recheck = yield* V.closed(ctx.built, orbits, tk); }
      catch (e) { out.recheck = { ok: false, items: [{ label: 'the re-check stopped: ' + (e.message || e), ok: false }], trust: V.TRUST }; }
    }
    out.ms = Date.now() - t0;
    const ok = out.recheck.ok && (!out.concrete || out.concrete.ok);
    const brief = 're-check ' + (out.recheck.ok ? '✓' : '✗') + (out.concrete ? ' · concrete ' + (out.concrete.ok ? '✓' : '✗') : '');
    const reads = out.kind === 'tl' ? ['D5', 'L6'] : ['T7'];
    yield* emitStep(ctx, root, 'verify', ok ? 'ok' : 'error', brief, out, { reads });
    ctx.checks = out;
    return out;
  }

  // ================================================================ run
  function* run(ctx) {
    ctx.t0 = Date.now(); ctx.lastProgress = Date.now();
    const root = newNode(ctx, 'solve', null, 'Σ', 'input', 0, ctx.input);
    yield nodeEv(root);
    const fact = n => n <= 1 ? 1 : n * fact(n - 1);
    const orbits = ctx.space.orbits.filter(o => !o.bot && !o.undef).map(o => ({ name: o.name, dim: o.dim, group: o.group.length === 1 ? 'triv' : o.group.length === fact(o.dim) ? 'sym' : 'order ' + o.group.length }));
    const bots = ctx.space.bots.map(b => ctx.space.orbits[b].name);
    yield* emitStep(ctx, root, 'input', 'ok', plural(ctx.input.gens.length, 'generator orbit') + (ctx.warnings.length ? ', ' + plural(ctx.warnings.length, 'warning') : ''),
      { orbits, objects: DOS(N.objectsOf(ctx.R, ctx.input)), gens: DGS(ctx.input, g => ({ label: g.label, rules: true })), warnings: ctx.warnings, bots });
    let res = null, err = null;
    try { res = yield* SOLVE(ctx, ctx.input, 0, null, 'Σ', 'input', root); }
    catch (e) { err = e; }
    const stats = () => ({ nodes: ctx.nodes.length, ihCalls: ctx.nodes.filter(n => n.kind === 'solve' && n.depth > 0).length, maxDepth: C.maxOf(ctx.nodes, n => n.depth), steps: ctx.steps.length, ms: Date.now() - ctx.t0, compositions: ctx.stats.compositions, records: ctx.stats.records });
    if (err) {
      const open = !!(err.open || err.name === 'CanonLimit');
      const where = ctx.stack.length ? ctx.stack[ctx.stack.length - 1] : root;
      for (const n of ctx.stack) { n.status = open ? 'open' : 'error'; n.brief = open ? 'open' : 'error'; }
      const lastStep = ctx.steps.length ? ctx.steps[ctx.steps.length - 1].i : null;
      if (!open) yield* emitStep(ctx, where, 'error', 'error', err.code || 'exception', { code: err.code || null, message: String(err.message || err), where: where.id, path: pathOf(ctx, where), contradicts: err.contradicts || null, stack: err.code ? null : String(err.stack || '') });
      ctx.verdict = { verdict: open ? 'open' : 'error', reason: String(err.message || err), where: where.id, path: pathOf(ctx, where), lastStep, stats: stats() };
      for (const n of ctx.stack) yield nodeEv(n);
      ctx.stack.length = 0;
    } else if (res.kind === 'closed') {
      ctx.verdict = { verdict: 'closed', closed: { count: res.store.reps.length, reps: DR(res.store.reps, ctx.input), maxSupp: res.maxGs, bound: res.bound }, stats: stats() };
      ctx.result = res;
    } else {
      ctx.verdict = { verdict: res.cert.label, cert: DC(res.cert, ctx.input), stats: stats(), where: ctx.steps[res.cert.step] ? ctx.steps[res.cert.step].node : null };
      ctx.result = res;
    }
    const v = ctx.verdict;
    const tl = v.verdict === 'trap' || v.verdict === 'leak';
    yield* emitStep(ctx, root, 'verdict', v.verdict === 'closed' ? 'closed' : tl ? 'raise' : 'error',
      v.verdict === 'closed' ? 'orbit-finite: ' + plural(v.closed.count, 'orbit') : v.verdict === 'open' ? 'not finished' : v.verdict === 'error' ? 'internal check failed' : 'orbit-infinite: a ' + v.verdict, v, tl ? { reading: 'R9' } : {});
    if (!err && !ctx.opts.noVerify) yield* VERIFY(ctx, root, res);
    return ctx.verdict;
  }

  return { makeCtx, run, tick, pathOf, refineObj, inputLetters, atomLabels, atomLabel, memUsed, LIMITS, MEM, CHECKS, NOT_IN_TEXT_D1, STEPS };
})();
if (typeof module !== 'undefined') module.exports = Engine;
