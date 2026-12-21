// ============================================================================
//  naive.js — the naive saturation panel (round2.md §5; one panel since round 2b): not the proof's method.
//
//    run(ctx, G, opts)   a generator: ⟨G⟩ saturated level by level (words over G of
//                        length 0, 1, 2, …, one record per orbit), every new
//                        endomorphism tested by Definition 5 over supp X ⊆ A ⊆ supp f
//                        (the remark beside Lemma 6). It ends
//                          closed     a level adds nothing
//                          trap/leak  the first hit (at the least level with one),
//                                     re-checked (verify.js) and checked concretely
//                                     (concrete.js)
//                          open       a limit (memory, records, word length, canonical
//                                     form; the tests' deadline opts.ms)
//                          error      an exception, or a witness that fails Definition 5
//                        It yields {ev:'progress', p} at most every 250 ms (per
//                        placement and inside each test) and {ev:'level', row} at the
//                        end of each level.
//    trapSearch(R, m, tk)   Nom.isTrapSearch as a generator, ticking per (A, x)
//    calculator(ctx, store, G)  after a run: a word of the declared generators composed, and its orbit's record
//    workerMain(self)    start / stop / resume, then orbits / rows / eval (the page's naive worker)
//
//  G is any generating set (the page passes ctx.input): words are over G and are
//  expanded to the input only for the checks and the display.
// ============================================================================
const Naive = (() => {
  'use strict';
  const C = (typeof Core !== 'undefined') ? Core : require('./core.js');
  const O = (typeof Obj !== 'undefined') ? Obj : require('./objects.js');
  const N = (typeof Nom !== 'undefined') ? Nom : require('./nominal.js');
  const E = (typeof Engine !== 'undefined') ? Engine : require('./engine.js');
  const lazyV = () => (typeof Verify !== 'undefined') ? Verify : require('./verify.js');
  const lazyConc = () => (typeof Conc !== 'undefined') ? Conc : require('./concrete.js');
  const lazyDSL = () => (typeof DSL !== 'undefined') ? DSL : require('./dsl.js');
  const lazySerial = () => (typeof Serial !== 'undefined') ? Serial : require('./serial.js');

  // memory: MB of data by the engine's estimate (engine.js recBytes, memUsed); records in the store; letters of a word
  const LIMITS = { memory: 500, storeRecords: 250000, wordLetters: 200000 };
  const TICK = 250;

  const maxArr = a => { let m = 0; for (const x of a) if (x > m) m = x; return m; };
  const atomsOfPt = p => p ? p.t.filter(e => e > 0) : [];
  const wordBytes = w => { let b = 0; if (w) for (const l of w) b += E.MEM.letter + 8 * l.atoms.length; return b; };
  function openStop(message) { const e = new Error(message); e.open = true; return e; }

  // Definition 5 over supp X ⊆ A ⊆ supp f: N.isTrapSearch line for line (T by size, then the keys), with the same
  // result (the first trap and the first leak); tk() is ticked before each pair (T, x)
  function* trapSearch(R, m, tk) {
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
        if (tk) yield* tk();
        if (!trap && N.trapAt(R, m, k, A).ok) trap = { x: k, A: O.uniqSorted(A.slice()) };
        if (!leak && N.leakAt(R, m, k, A).ok) leak = { x: k, A: O.uniqSorted(A.slice()) };
        if (trap && leak) return { trap, leak };
      }
    }
    return { trap, leak };
  }

  // opts: {limits, ms (a compute-time deadline, for the tests), live (an object kept up to date with the progress
  // fields, for the worker's paused report), onTest(m, s) (each Definition 5 test, for the tests)}
  function* run(ctx, G, opts) {
    opts = opts || {};
    const L = Object.assign({}, LIMITS, opts.limits || {});
    const R = ctx.R;
    const live = opts.live || {};
    // the compute clock: the time spent between being resumed and yielding (pauses excluded)
    let spent = 0, seg = Date.now(), lastTick = Date.now();
    const computeMs = () => spent + (Date.now() - seg);
    const store = O.mkStore('⟨' + (G.label || 'Σ') + '⟩');
    if (opts.keep) opts.keep.store = store;   // the calculator's, after the run
    const levels = [];
    let level = 0, levelNew = 0, tests = 0, levelTests = 0, testMs = 0, compositions = 0;
    const prog = () => {
      const p = { level, orbits: store.reps.length, levelNew, tests, compositions, ms: computeMs() };
      Object.assign(live, p);
      return p;
    };
    function* pause(ev) {                 // a yield that the compute clock does not count
      spent += Date.now() - seg;
      yield ev;
      seg = Date.now();
    }
    function* tick() {
      if (opts.ms && computeMs() > opts.ms) throw openStop('not finished within the limit: time');
      const now = Date.now();
      if (now - lastTick > TICK) { lastTick = now; yield* pause({ ev: 'progress', p: prog() }); lastTick = Date.now(); }
    }
    function charge(rec) {
      if (ctx.stats) ctx.stats.records++;
      if (store.reps.length > L.storeRecords) throw openStop(`not finished within the limit: more than ${L.storeRecords} orbit records in one store (${store.label})`);
      rec.bytes = E.MEM.rec + E.MEM.row * rec.m.F.table.size + rec.key.length + wordBytes(rec.word);
      ctx.mem += rec.bytes;
      if (E.memUsed(ctx) > L.memory * 1048576) throw openStop(`not finished within the limit: more than ${L.memory} MB of data (estimated)`);
    }
    const common = () => ({ level, orbits: store.reps.length, levels: levels.map(r => Object.assign({}, r)), tests, testMs, compositions, ms: computeMs() });
    function* rowDone(n, nNew) {
      const row = { n, new: nNew, orbits: store.reps.length, tests: levelTests };
      levels.push(row); levelTests = 0;
      Object.assign(live, prog());
      yield* pause({ ev: 'level', row: Object.assign({}, row) });
    }

    // the certificate of a hit: x made concrete above every atom of the morphism, its word and A; Definition 5
    // at (x, A); the re-check and the concrete check of engine.js VERIFY
    function* certificate(r, s) {
      const label = s.trap ? 'trap' : 'leak';
      const w = s[label];
      let next = Math.max(maxArr(r.m.U), O.wordMax(r.word), maxArr(atomsOfPt(w.x)), maxArr(w.A), s.leak ? maxArr(atomsOfPt(s.leak.x)) : 0) + 1;
      const fx = C.freshen(w.x, null, next); next = fx.next;
      const x = fx.p, A = w.A.slice();
      let also = null;
      if (label === 'trap' && s.leak) { const fl = C.freshen(s.leak.x, null, next); next = fl.next; also = { x: fl.p, A: s.leak.A.slice() }; }
      const def5 = label === 'trap' ? N.trapAt(R, r.m, x, A) : N.leakAt(R, r.m, x, A);
      if (!def5.ok) return { kind: 'error', reason: 'the witness fails Definition 5' };
      if (also && !N.leakAt(R, r.m, also.x, also.A).ok) return { kind: 'error', reason: 'the leak\'s witness fails Definition 5' };
      const cert = { label, m: r.m, word: r.word, x, A };
      const checks = {};
      let word = null;
      try {
        const wIn = O.toInput(G, r.word, next);
        word = E.inputLetters(ctx, wIn, Math.max(next, O.wordMax(wIn) + 1));
      } catch (e) {
        const it = { label: 'the word over the input: ' + (e.message || e), ok: false };
        return { kind: label, cert, also, checks: { recheck: { ok: false, items: [it] }, concrete: { ok: false, items: [it] } } };
      }
      const cj = { label, F: r.m.F, src: O.instance(R, r.m.src).W, tgt: O.instance(R, r.m.tgt).W, word, x, A };
      try { const rc = yield* lazyV().trapLeak(ctx.built, cj, () => tick()); checks.recheck = { ok: !!rc.ok, items: rc.items }; }
      catch (e) { if (e && e.open) throw e; checks.recheck = { ok: false, items: [{ label: 'the re-check stopped: ' + (e.message || e), ok: false }] }; }
      try {
        const K = lazyConc();
        const Cc = K.load(lazyDSL().parse(ctx.opts.dsl));
        const res = K.checkCert(Cc, { word, x: K.point(Cc, ctx.space.orbits[x.o].name, x.t), A });
        checks.concrete = { ok: !!(res.ok && (label === 'trap' ? res.trap : res.leak)), items: res.items };
      } catch (e) { checks.concrete = { ok: false, items: [{ label: 'the concrete check stopped: ' + (e.message || e), ok: false }] }; }
      return { kind: label, cert, also, checks };
    }

    try {
      // level 0: the identities of the objects of G
      for (const X of N.objectsOf(R, G)) {
        const cn = O.normM(R, O.identity(R, X));
        if (store.index.has(cn.key)) continue;
        const rec = O.addNormalized(R, store, O.identity(R, X), cn, { level: 0 });
        rec.word = [];
        charge(rec);
      }
      let frontier = store.reps.slice();
      levelNew = frontier.length;
      yield* rowDone(0, frontier.length);
      for (let n = 1; ; n++) {
        level = n; levelNew = 0;
        const next = [];
        for (const rec of frontier) for (const gen of G.gens) {
          if (gen.m.src.T !== rec.m.tgt.T) continue;
          for (const phi of O.placementsAfter(R, gen.m, rec.m.tgt, rec.m.U)) {
            yield* tick();
            const h = O.composeM(R, rec.m, O.renameM(R, gen.m, phi));
            compositions++;
            if (ctx.stats) ctx.stats.compositions++;
            const cn = O.normM(R, h);
            if (store.index.has(cn.key)) continue;
            const word = O.joinWords(rec.word, rec.k, [O.letterOf(gen)], phi);
            if (word.length > L.wordLetters) throw openStop(`not finished within the limit: a word of more than ${L.wordLetters} letters`);
            const r = O.addNormalized(R, store, h, cn, { level: n });
            r.word = O.renameWord(word, r.mp, r.k);
            charge(r);
            next.push(r); levelNew = next.length;
            if (O.isLoop(r.m) && !O.isId(R, r.m)) {
              tests++; levelTests++;
              const t0 = computeMs();
              const s = yield* trapSearch(R, r.m, tick);
              testMs += computeMs() - t0;
              if (opts.onTest) opts.onTest(r.m, s, r);
              if (s.trap || s.leak) {
                const c = yield* certificate(r, s);
                return Object.assign(common(), c);
              }
            }
          }
        }
        yield* rowDone(n, next.length);
        if (!next.length) return Object.assign(common(), { kind: 'closed' });
        frontier = next;
      }
    } catch (e) {
      const open = !!(e && (e.open || e.name === 'CanonLimit'));
      return Object.assign(common(), { kind: open ? 'open' : 'error', reason: String((e && e.message) || e) });
    }
  }

  // ------------------------------------------------------------ the calculator (round 4)
  // After a run, its store (every orbit found, with its level and word). A word of the declared generators is
  // composed left to right, the first letter applied first; a letter is a generator's name (g#2 for the second of two
  // declared under one name), alone (its declared atoms) or with atoms, as in g_{b, c}. The composite is a morphism
  // in the atoms named; its orbit's record has a word w, renamed into these atoms: the composite equals it, letter
  // for letter, so every word is one of the words of the store, renamed (saturation).
  const ATOM = /^[^\s{}_,()#|:;=]+$/u;
  function calculator(ctx, store, G) {
    const R = ctx.R, B = ctx.built, S = lazySerial(), ROWS = 200;
    const an = a => E.atomLabel(ctx, a);
    const count = new Map(), seen = new Map();
    for (const g of B.gens) count.set(g.label, (count.get(g.label) || 0) + 1);
    // the declared generators, as makeCtx names them; their morphisms in the declared atoms (before any merging)
    const letters = B.gens.map(g => {
      const nth = (seen.get(g.label) || 0) + 1; seen.set(g.label, nth);
      const src = O.typeOf(R, { shape: 'base', W: C.objLast(g.m.src) }), tgt = O.typeOf(R, { shape: 'base', W: C.objLast(g.m.tgt) });
      return { name: count.get(g.label) > 1 ? g.label + '#' + nth : g.label, m: O.mk(R, g.m.f, src, tgt), declared: g.declared.slice(), ids: g.declared.map(n => B.atomNames.indexOf(n) + 1) };
    });
    const labels = () => { E.atomLabels(ctx, 1); return ctx.labels; };
    // an atom by its name: a declared atom, an atom already shown, or a new one
    function atomOf(name) {
      const L = labels(), i = L.list.indexOf(name);
      if (i >= 0) return i + 1;
      L.list.push(name); L.used.add(name);
      return L.list.length;
    }
    const objName = ref => S.objName(ctx, ref);
    const wordStr = w => { if (!w.length) return ''; const x = S.inputWord(ctx, w, G); return x.full !== undefined ? x.full : x.head + ' …'; };
    const recInfo = r => ({ id: r.id, level: r.level, word: wordStr(r.word), src: objName(r.m.src), tgt: objName(r.m.tgt), supp: r.m.gsupp.map(an) });
    function list(cap) { return { total: store.reps.length, list: store.reps.slice(0, cap || 300).map(recInfo) }; }
    function rowsOf(id) { const r = store.reps[id]; return r ? S.rows(ctx, r.m, ROWS) : []; }
    function evalWord(text) {
      const s = String(text == null ? '' : text).trim();
      if (!s) throw new Error('type a word, e.g. ' + letters.slice(0, 2).map(l => l.name).join(' '));
      const re = /([^\s_{}]+)(?:_\{([^}]*)\})?\s*/y;
      const names = () => letters.map(l => l.name).join(', ');
      let M = null, at = 0;
      const shown = [];
      while (at < s.length) {
        re.lastIndex = at;
        const m = re.exec(s);
        if (!m) throw new Error(s[at] === '_' ? 'write the atoms as ' + (shown.length ? 'g' : s.slice(0, at).trim().split(/\s+/).pop() || 'g') + '_{a, b}' : 'cannot read "' + s.slice(at) + '"');
        at = re.lastIndex;
        const L = letters.find(l => l.name === m[1]);
        if (!L) throw new Error('"' + m[1] + '" is not a generator (' + names() + ')');
        if (s[at] === '_') throw new Error('write the atoms as ' + L.name + '_{' + L.declared.join(', ') + '}');
        const args = m[2] === undefined ? L.declared.slice() : m[2].split(',').map(x => x.trim()).filter(Boolean);
        if (args.length !== L.declared.length)
          throw new Error(L.declared.length ? L.name + ' has ' + L.declared.length + (L.declared.length === 1 ? ' atom' : ' atoms') + ': write ' + L.name + '_{' + L.declared.join(', ') + '}' : L.name + ' has no atoms: write ' + L.name + ' alone');
        for (const x of args) if (!ATOM.test(x)) throw new Error('"' + x + '" is not an atom name');
        if (new Set(args).size !== args.length) throw new Error('the atoms of ' + L.name + '_{' + args.join(', ') + '} must be distinct');
        const ids = args.map(atomOf);
        const mp = new Map(L.m.U.map(a => { const j = L.ids.indexOf(a); if (j < 0) throw new Error('internal: an atom of ' + L.name + ' is not declared'); return [a, ids[j]]; }));
        const Lm = O.renameM(R, L.m, mp);
        const str = L.name + (args.length ? '_{' + args.join(',') + '}' : '');
        if (M) {
          const h = O.composeM(R, M, Lm);
          if (!h) throw new Error(shown.join(' ') + ' ends in ' + objName(M.tgt) + ', and ' + str + ' starts in ' + objName(Lm.src));
          M = h;
        } else M = Lm;
        shown.push(str);
      }
      const out = { word: shown.join(' '), src: objName(M.src), tgt: objName(M.tgt), supp: M.gsupp.map(an), rows: S.rows(ctx, M, ROWS), orbits: store.reps.length, rec: null };
      const f = O.lookup(R, store, M);
      if (f) {
        // the record's word renamed into the atoms of M (its other atoms fresh, after every atom named so far)
        const inv = new Map([...f.mp].map(([a, c]) => [c, a]));
        const w = O.renameWord(f.rec.word, inv, Math.max(labels().list.length, O.uniqSorted([...M.U]).pop() || 0));
        out.rec = { id: f.rec.id, level: f.rec.level, word: wordStr(w) };
      }
      return out;
    }
    return { list, rowsOf, evalWord, names: letters.map(l => l.name) };
  }

  // ------------------------------------------------------------ the worker
  // {cmd:'start', dsl, limits?} · {cmd:'stop'} · {cmd:'resume'}  →  started, progress, level, paused, done, error
  //   after a run that ends at its answer (orbit-finite, a trap or a leak): {cmd:'orbits', cap?} → orbits,
  //   {cmd:'rows', id} → rows, {cmd:'eval', word, seq} → eval (the calculator)
  function workerMain(self) {
    const post = m => self.postMessage(m);
    let ctx = null, it = null, G = null, running = false, finished = false, timer = null, live = {}, dsl = '', keep = {}, calc = null;
    const clear = () => { if (timer) clearTimeout(timer); timer = null; };
    function serialise(r) {
      const S = lazySerial();
      const out = Object.assign({}, r);
      if (r.cert) {
        const at = { node: null, list: 'naive' };
        const ci = S.conv(ctx, at, { $cert: r.cert, $G: G });
        if (ci.morph && ci.morph.rowsRef) {
          const d = S.detail(ctx, ci.morph.rowsRef);
          ci.morph.rows = d ? d.rows : [];
          if (ci.wordInput && ci.wordInput.full === undefined && d && d.word !== undefined) ci.wordInput.full = d.word;
          delete ci.morph.rowsRef;
        }
        delete ci.step;
        out.cert = ci;
      }
      if (r.also) out.also = { x: S.conv(ctx, {}, { $p: r.also.x }), A: S.conv(ctx, {}, { $a: r.also.A }) };
      if (r.checks) out.checks = { recheck: r.checks.recheck ? { ok: r.checks.recheck.ok, items: (r.checks.recheck.items || []).map(i => ({ label: i.label, ok: i.ok })) } : null,
        concrete: r.checks.concrete ? { ok: r.checks.concrete.ok, items: (r.checks.concrete.items || []).map(i => ({ label: i.label, ok: i.ok })) } : null };
      return JSON.parse(JSON.stringify(out));
    }
    function loop() {
      timer = null;
      if (!it || finished || !running) return;
      try {
        for (;;) {
          const r = it.next();
          if (r.done) {
            finished = true; running = false;
            post({ type: 'done', r: serialise(r.value) });
            // the store stays for the calculator once the run has its answer (not after a limit: free it)
            if (keep.store && ['closed', 'trap', 'leak'].includes(r.value.kind)) calc = calculator(ctx, keep.store, G);
            ctx = null; it = null; keep = {};
            return;
          }
          const e = r.value;
          if (e.ev === 'progress') { post({ type: 'progress', p: e.p }); timer = setTimeout(loop, 0); return; }
          if (e.ev === 'level') post({ type: 'level', row: e.row });
        }
      } catch (err) {
        finished = true; running = false;
        post({ type: 'error', message: 'internal: ' + String((err && err.message) || err) });
      }
    }
    self.onmessage = e => {
      const m = e.data || {};
      try {
        if (m.cmd === 'start') {
          clear(); finished = false; running = false; live = {}; keep = {}; calc = null;
          dsl = String(m.dsl || '');
          const D = lazyDSL();
          const built = D.build(D.parse(dsl));
          const lim = Object.assign({}, LIMITS, m.limits || {});
          ctx = E.makeCtx(built, { dsl, limits: { memory: lim.memory, storeRecords: lim.storeRecords, wordLetters: lim.wordLetters } });
          G = ctx.input;
          it = run(ctx, G, { limits: lim, live, keep });
          post({ type: 'started', info: { gens: G.gens.length, objects: N.objectsOf(ctx.R, G).length } });
          running = true;
          timer = setTimeout(loop, 0);
        } else if (m.cmd === 'stop') {
          clear(); running = false;
          post({ type: 'paused', p: Object.assign({}, live) });
        } else if (m.cmd === 'resume') {
          if (it && !finished && !running) { running = true; timer = setTimeout(loop, 0); }
        } else if (m.cmd === 'orbits') {
          if (calc) post(Object.assign({ type: 'orbits', names: calc.names }, calc.list(m.cap)));
        } else if (m.cmd === 'rows') {
          if (calc) post({ type: 'rows', id: m.id, rows: calc.rowsOf(m.id) });
        } else if (m.cmd === 'eval') {
          if (!calc) post({ type: 'eval', seq: m.seq, error: 'no run to look in' });
          else {
            let r = null, error = null;
            try { r = calc.evalWord(m.word); } catch (err) { error = String((err && err.message) || err); }
            post({ type: 'eval', seq: m.seq, r, error });
          }
        }
      } catch (err) { finished = true; running = false; post({ type: 'error', message: String((err && err.message) || err) }); }
    };
  }

  return { run, trapSearch, calculator, workerMain, LIMITS };
})();
if (typeof module !== 'undefined') module.exports = Naive;
