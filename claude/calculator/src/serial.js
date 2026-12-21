// ============================================================================
//  serial.js — the engine's records as plain JSON (design §4.2, §4.3) and the
//  worker loop (design §4.1).
//
//    nodeData(ctx, node)     NodeRecord
//    stepData(ctx, step)     StepRecord; the engine's wrapped values rendered:
//                            ObjInfo, MorphInfo, CertInfo, WordInfo, Pt, Atom
//    detail(ctx, ref)        the rows, type, support and full input word of a MorphInfo
//    progressData(info)      {node, proc, what, counts}
//    workerMain(self)        load / next / run / continue / stop / detail / batch
// ============================================================================
const Serial = (() => {
  'use strict';
  const C = (typeof Core !== 'undefined') ? Core : require('./core.js');
  const O = (typeof Obj !== 'undefined') ? Obj : require('./objects.js');
  const E = (typeof Engine !== 'undefined') ? Engine : require('./engine.js');
  const lazyDSL = () => (typeof DSL !== 'undefined') ? DSL : require('./dsl.js');
  const lazyRandom = () => (typeof Random !== 'undefined') ? Random : require('./random.js');

  const CAP = 400;            // list items per step
  const HEAD = 30;            // letters in a word's head
  const FULL = 2000;          // letters in a word's full text inside a step
  const DETAIL_FULL = 200000; // letters in a word's full text in a detail
  const ROWS = 2000;          // rows in a detail
  const BRIEF = 40;

  const maxArr = a => { let m = 0; for (const x of a) if (x > m) m = x; return m; };
  function st(ctx) {
    if (!ctx.ser) ctx.ser = { reg: [], len: new Map() };
    return ctx.ser;
  }
  // ------------------------------------------------------------ atoms, points
  const names = (ctx, n) => E.atomLabels(ctx, n);
  const an = (ctx, a) => E.atomLabel(ctx, a);
  const decoOf = ref => !!ref && (ref.T.shape === 'quot' || ref.T.shape === 'img');
  function pt(ctx, p, deco) {
    if (!p) return null;
    const sp = ctx.space;
    const s = C.render(sp, p, names(ctx, maxArr(p.t)));
    return deco && !sp.orbits[p.o].bot ? '⌜' + s + '⌝' : s;
  }
  const muOut = mu => mu ? [mu[0] === -Infinity ? null : mu[0], mu[1]] : null;

  // ------------------------------------------------------------ objects
  function objName(ctx, ref) {
    const R = ctx.R, T = ref.T;
    if (T.shape === 'base') return O.objName(R, ref, names(ctx, maxArr(ref.args)));
    const I = O.instance(R, ref).parts;
    if (T.shape === 'quot') return objName(ctx, I.X) + '/' + objName(ctx, I.Z);
    if (T.shape === 'nom') return '{(' + I.u.map(a => an(ctx, a)).join(',') + ')}×' + objName(ctx, I.X);
    const tag = (T.tagName || 'f') + (I.m.U.length ? '(' + I.m.U.map(a => an(ctx, a)).join(',') + ')' : '');
    return '⌜' + objName(ctx, I.m.src) + '·' + tag + '⌝';
  }
  function setLines(ctx, W, deco) {
    const sp = ctx.space;
    const ms = C.setMembers(sp, W).map(p => ({ p, n: p.t.filter(e => e > 0).length }));
    ms.sort((a, b) => a.p.o - b.p.o || a.n - b.n);
    const supp = W.supp.map(a => an(ctx, a));
    const out = ms.slice(0, CAP).map(({ p }) => {
      const vars = [...new Set(p.t.filter(e => e < 0))].sort((a, b) => b - a).map(v => C.varName(v));
      return { m: pt(ctx, p, deco), c: vars.length && supp.length ? vars.join(', ') + ' ∉ {' + supp.join(', ') + '}' : '' };
    });
    if (ms.length > CAP) out.push({ m: '…', c: (ms.length - CAP) + ' more' });
    return out;
  }
  function objInfo(ctx, ref) {
    const T = ref.T, R = ctx.R;
    const o = { name: objName(ctx, ref), shape: T.shape, supp: ref.args.map(a => an(ctx, a)), mu: muOut(T.mu), strong: T.strong, members: setLines(ctx, O.instance(R, ref).W, decoOf(ref)) };
    if (T.shape === 'nom') o.tag = '(' + O.instance(R, ref).parts.u.map(a => an(ctx, a)).join(', ') + ')';
    if (T.shape === 'quot') { const I = O.instance(R, ref).parts; o.tag = '(' + objName(ctx, I.X) + ', ' + objName(ctx, I.Z) + ')'; o.bot = '⊥' + C.subscript(I.j); }
    if (T.shape === 'img') { const I = O.instance(R, ref).parts; o.tag = '(' + objName(ctx, I.m.src) + ', ' + (T.tagName || 'f') + ', ' + objName(ctx, I.m.tgt) + ')'; }
    return o;
  }

  // ------------------------------------------------------------ words
  // the length over the input of a letter of G, memoised per generating set
  function genLen(ctx, G, i) {
    if (!G.parent) return 1;
    const S = st(ctx);
    let a = S.len.get(G.id);
    if (!a) { a = new Array(G.gens.length).fill(-1); S.len.set(G.id, a); }
    if (a[i] < 0) a[i] = wordLen(ctx, G.parent, G.gens[i].origin);
    return a[i];
  }
  function wordLen(ctx, G, w) { let n = 0; for (const l of w) n += genLen(ctx, G, l.g); return n; }
  // the letters over the input of the first `max` letters of w (a prefix expanded level by level)
  function inputPrefix(ctx, G, w, max) {
    let g = G, word = w;
    while (g.parent) {
      let acc = 0, cut = word.length;
      for (let i = 0; i < word.length; i++) { acc += genLen(ctx, g, word[i].g); if (acc >= max) { cut = i + 1; break; } }
      word = O.expand(g, word.slice(0, cut), O.wordMax(word) + 1);
      g = g.parent;
    }
    return word.slice(0, max);
  }
  function inputLetterStrs(ctx, w) {
    const L = E.inputLetters(ctx, w, O.wordMax(w) + 1);
    return L.map((l, i) => { const gen = ctx.input.gens[w[i].g]; return gen.name + (l.atoms.length ? '_{' + l.atoms.map(a => an(ctx, a)).join(',') + '}' : ''); });
  }
  function localLetterStrs(ctx, G, w) {
    return w.map(l => { const gen = G.gens[l.g]; return (gen.name || ('g' + (l.g + 1))) + (l.atoms.length ? '_{' + l.atoms.map(a => an(ctx, a)).join(',') + '}' : ''); });
  }
  // WordInfo of the input word of w over G
  function inputWord(ctx, w, G, fullCap) {
    fullCap = fullCap || FULL;
    const len = wordLen(ctx, G, w);
    let letters;
    if (len <= Math.max(fullCap, HEAD)) letters = inputLetterStrs(ctx, O.toInput(G, w));
    else letters = inputLetterStrs(ctx, inputPrefix(ctx, G, w, HEAD));
    const out = { len, head: letters.slice(0, HEAD).join(' ') };
    if (len <= fullCap) out.full = letters.join(' ');
    return out;
  }
  function localWord(ctx, w, G) {
    const letters = localLetterStrs(ctx, G, w.slice(0, FULL));
    const out = { len: w.length, head: letters.slice(0, HEAD).join(' ') };
    if (w.length <= FULL) out.full = letters.join(' ');
    return out;
  }

  // ------------------------------------------------------------ morphisms
  function morphInfo(ctx, at, m, w, G, extra) {
    const S = st(ctx);
    const id = S.reg.length;
    S.reg.push({ m, w, G });
    const word = w && G ? inputWord(ctx, w, G) : null;
    let name = extra && extra.name;
    if (!name) {
      if (w && !w.length) name = 'id';
      else if (w && G && w.length <= 2) name = localLetterStrs(ctx, G, w).join(' ');
      else name = '#' + (id + 1);
    }
    const mi = { id, name, src: objName(ctx, m.src), tgt: objName(ctx, m.tgt), supp: m.gsupp.map(a => an(ctx, a)), n: word ? word.len : 1, word, loop: O.isLoop(m), rowsRef: { node: at.node, list: at.list, id } };
    if (extra) for (const k of Object.keys(extra)) if (k !== 'name') mi[k] = conv(ctx, at, extra[k]);
    return mi;
  }
  function rows(ctx, m, cap) {
    const sp = ctx.space, R = ctx.R;
    const W = O.instance(R, m.src).W;
    const keys = C.keysIn(sp, W, O.uniqSorted([...m.U, ...W.supp]));
    const ds = decoOf(m.src), dt = decoOf(m.tgt);
    const out = [];
    for (const k of keys.slice(0, cap || ROWS)) {
      const v = C.evalOrUndef(sp, m.F, k.o, k.t);
      out.push({ k: pt(ctx, k, ds), v: v.o === sp.UNDEF ? '—' : pt(ctx, v, dt), same: v.o !== sp.UNDEF && C.patEq(sp, k, v) });
    }
    if (keys.length > out.length) out.push({ k: '…', v: (keys.length - out.length) + ' more rows', same: false });
    return out;
  }
  function certInfo(ctx, at, c, G) {
    const sp = ctx.space;
    const xf = C.evalOrUndef(sp, c.m.F, c.x.o, c.x.t);
    return {
      label: c.label, morph: morphInfo(ctx, at, c.m, c.word, G, { name: c.label === 'trap' ? 'the trap' : 'the leak' }),
      x: pt(ctx, c.x, decoOf(c.m.src)), xf: xf.o === sp.UNDEF ? '—' : pt(ctx, xf, decoOf(c.m.tgt)), A: c.A.map(a => an(ctx, a)),
      wordLocal: localWord(ctx, c.word, G), wordInput: inputWord(ctx, c.word, G), step: c.step,
    };
  }

  // ------------------------------------------------------------ the walker
  // a list of more than CAP objects (steps can carry one per generator or per pair of objects): the first CAP are posted
  const bigList = a => a.length > CAP && a[0] !== null && typeof a[0] === 'object';
  function conv(ctx, at, v) {
    if (v === null || v === undefined) return v === undefined ? undefined : null;
    if (typeof v === 'bigint') return v.toString();
    if (typeof v === 'number') return v === -Infinity ? null : (Number.isFinite(v) ? v : String(v));
    if (typeof v !== 'object') return v;
    if (Array.isArray(v)) return (bigList(v) ? v.slice(0, CAP) : v).map(x => conv(ctx, at, x));
    if (v instanceof Map || v instanceof Set) return [...v].map(x => conv(ctx, at, x));
    if (ArrayBuffer.isView(v)) return Array.from(v);
    if ('$m' in v) { const { $m, $w, $G, ...rest } = v; return morphInfo(ctx, at, $m, $w, $G, rest); }
    if ('$recs' in v) return v.$recs.slice(0, CAP).map(r => morphInfo(ctx, at, r.m, r.word, v.$G, v.$flag ? v.$flag(r) : null));
    if ('$gens' in v) return v.$gens.gens.slice(0, CAP).map(g => {
      const ex = v.$flag ? Object.assign({}, v.$flag(g)) : {};
      if (ex.rules === true) ex.rules = rows(ctx, g.m);
      ex.name = g.name + (g.m.U.length ? '(' + g.m.U.map(a => an(ctx, a)).join(',') + ')' : '');
      return morphInfo(ctx, at, g.m, [O.letterOf(g)], v.$gens, ex);
    });
    if ('$p' in v) return pt(ctx, v.$p, v.$deco);
    if ('$o' in v) return objInfo(ctx, v.$o);
    if ('$os' in v) return v.$os.slice(0, CAP).map(r => objInfo(ctx, r));
    if ('$oname' in v) return objName(ctx, v.$oname);
    if ('$a' in v) return v.$a.map(a => an(ctx, a));
    if ('$cert' in v) return certInfo(ctx, at, v.$cert, v.$G);
    if ('$word' in v) return inputWord(ctx, v.$word, v.$G);
    if ('$wstr' in v) { const wi = inputWord(ctx, v.$wstr, v.$G, HEAD); return wi.head + (wi.len > HEAD ? ' …' : ''); }
    const out = {};
    for (const k of Object.keys(v)) {
      const x = v[k];
      if (typeof x === 'function') continue;
      if (x && typeof x === 'object') {
        const total = Array.isArray(x) ? (bigList(x) ? x.length : 0) : '$recs' in x ? x.$recs.length : '$gens' in x ? x.$gens.gens.length : '$os' in x ? x.$os.length : 0;
        if (total > CAP) { out.truncated = out.truncated && typeof out.truncated === 'object' ? out.truncated : {}; out.truncated[k] = total; }
      }
      if (k === 'truncated' && out.truncated && typeof out.truncated === 'object' && x && typeof x === 'object') { for (const [kk, n] of Object.entries(x)) if (n) out.truncated[kk] = n; continue; }
      out[k] = conv(ctx, at, x);
    }
    return out;
  }

  // ------------------------------------------------------------ records
  function nodeData(ctx, n) {
    const o = { id: n.id, parent: n.parent, depth: n.depth, q: n.q, kind: n.kind, sec: n.sec, thm: n.thm, label: n.label, sub: n.sub || '', origin: n.origin,
      mu: muOut(n.mu), ngens: n.ngens, nobjs: n.nobjs, status: n.status, brief: n.brief || '', steps: n.steps.slice(), children: n.children.slice() };
    if (n.bot) o.bot = n.bot;
    if (n.reusedFrom !== undefined) o.reusedFrom = n.reusedFrom;
    if (n.K !== undefined) o.K = n.K;
    if (n.claim12) o.claim12 = n.claim12;
    return o;
  }
  // a brief longer than BRIEF is cut between items (", ", "; ", " · "), else between words, not inside a word
  const clip = s => {
    s = String(s || ''); if (s.length <= BRIEF) return s;
    const t = s.slice(0, BRIEF - 1);
    const item = Math.max(t.lastIndexOf(', '), t.lastIndexOf('; '), t.lastIndexOf(' · ')), word = t.lastIndexOf(' ');
    const at = item > BRIEF / 2 ? item : word > BRIEF / 2 ? word : -1;
    return (at > 0 ? t.slice(0, at).replace(/[\s,;:·]+$/, '') : t) + '…';
  };
  function stepData(ctx, s) {
    const at = { node: s.node, list: s.kind + ':' + s.i };
    const o = { i: s.i, node: s.node, kind: s.kind, sec: s.sec, reads: s.reads.slice(), status: s.status, brief: clip(s.brief), data: conv(ctx, at, s.data) || {} };
    if (s.reading) o.reading = s.reading;
    if (s.notInText) o.notInText = s.notInText;
    return o;
  }
  function detail(ctx, ref) {
    if (!ctx || !ref) return null;
    const e = st(ctx).reg[ref.id];
    if (!e) return null;
    const m = e.m;
    const d = { rows: rows(ctx, m), src: objName(ctx, m.src), tgt: objName(ctx, m.tgt), supp: m.gsupp.map(a => an(ctx, a)) };
    if (e.w && e.G) {
      const wi = inputWord(ctx, e.w, e.G, DETAIL_FULL);
      d.word = wi.full !== undefined ? wi.full : wi.head + ' … (' + wi.len + ' letters; too long to show)';
      d.wordLen = wi.len;
    }
    if (m.src.T.shape !== 'base') d.members = setLines(ctx, O.instance(ctx.R, m.src).W, decoOf(m.src));
    return d;
  }
  function progressData(info) {
    if (!info) return null;
    const counts = {};
    const put = (k, v) => { if (v !== null && v !== undefined) counts[k] = v; };
    put('round', info.k); put('level', info.level); put('states', info.states); put('orbits', info.orbits);
    put('compositions', info.compositions); put('tests', info.tests); put('cuts', info.cuts);
    return { node: info.node, proc: info.proc, what: info.what, path: info.path, counts, ms: info.ms };
  }

  // ------------------------------------------------------------ batch rows
  // one random draw run within `budget` ms (the checks get a second budget)
  function batchRow(ex, budget) {
    const t0 = Date.now();
    const row = { seed: ex.seed, dsl: ex.dsl, ms: 0, result: 'error', recheck: null, concrete: null };
    let ctx;
    try {
      ctx = E.makeCtx(ex.built, { dsl: ex.dsl });
      ctx.deadline = t0 + budget;
      const it = E.run(ctx);
      let pausedAt = null;
      for (;;) {
        const r = it.next();
        if (r.done) break;
        if (r.value.ev === 'pause') {
          if (ctx.verdict && ctx.verdict.verdict !== 'open' && ctx.verdict.verdict !== 'error' && !ctx.extraBudget) { ctx.extraBudget = true; ctx.deadline = Date.now() + budget; continue; }
          pausedAt = r.value.info; break;
        }
      }
      const v = ctx.verdict;
      const root = ctx.nodes[0];
      row.mu = root ? muOut(root.mu) : null;
      row.nodes = ctx.nodes.length;
      row.ih = ctx.nodes.filter(n => n.kind === 'solve' && n.depth > 0).length;
      if (pausedAt && !v) { row.result = 'open'; row.where = pausedAt.path + (pausedAt.proc ? ' · ' + pausedAt.proc : '') + (pausedAt.what ? ': ' + pausedAt.what : ''); }
      else if (v) {
        row.result = v.verdict;
        if (v.verdict === 'closed') row.count = v.closed.count;
        if (v.verdict === 'trap' || v.verdict === 'leak') { const s = ctx.steps[ctx.result.cert.step]; row.depth = s && s.node !== null ? ctx.nodes[s.node].depth : undefined; }
        if (v.verdict === 'open' || v.verdict === 'error') { row.where = v.path; row.err = v.reason; }
        if (ctx.checks) { row.recheck = ctx.checks.recheck ? ctx.checks.recheck.ok : null; row.concrete = ctx.checks.concrete ? ctx.checks.concrete.ok : null; }
        else if (pausedAt) row.where = 'checks not finished';
      }
    } catch (e) { row.result = 'error'; row.err = String(e && e.message || e); }
    row.ms = Date.now() - t0;
    return row;
  }

  // ------------------------------------------------------------ the worker
  function workerMain(self) {
    const post = m => self.postMessage(m);
    let ctx = null, it = null, finished = false, mode = 'step', budget = 20000, timer = null, held = [], lastInfo = null, running = false;
    const clear = () => { if (timer) clearTimeout(timer); timer = null; running = false; };
    function postEvent(e) {
      if (e.ev === 'node') post({ type: 'node', node: nodeData(ctx, e.node) });
      else if (e.ev === 'step') {
        const sd = stepData(ctx, e.step);
        if (e.step.kind === 'verdict') ctx.verdictData = sd.data;
        post({ type: 'step', step: sd });
      }
    }
    function finish() {
      finished = true; running = false;
      post({ type: 'done', verdict: ctx.verdictData || (ctx.verdict ? conv(ctx, { node: 0, list: 'verdict' }, ctx.verdict) : null) });
    }
    // pull events until a step is posted (mode 'step') or the run ends; return to the event loop
    // at every progress report so that stop and detail are answered
    function loop() {
      timer = null;
      if (!ctx || finished) { running = false; return; }
      running = true;
      try {
        // events computed after the last step of a 'step' command
        while (held.length) {
          const e = held.shift();
          postEvent(e);
          if (e.ev === 'step') {
            ctx.deadline = Date.now() + budget;
            if (mode === 'step') { if (!held.length) trail(); running = false; return; }
          }
        }
        for (;;) {
          const r = it.next();
          if (r.done) { finish(); return; }
          const e = r.value;
          if (e.ev === 'progress') { lastInfo = progressData(e.info); post({ type: 'progress', info: lastInfo }); timer = setTimeout(loop, 0); return; }
          if (e.ev === 'pause') { running = false; lastInfo = progressData(e.info); post({ type: 'paused', info: lastInfo, budget }); return; }
          if (e.ev === 'step') {
            const sd = stepData(ctx, e.step);
            if (e.step.kind === 'verdict') ctx.verdictData = sd.data;
            post({ type: 'step', step: sd });
            lastInfo = null;
            ctx.deadline = Date.now() + budget;
            if (mode === 'step') { trail(); running = false; return; }
          } else postEvent(e);
        }
      } catch (err) {
        finished = true; running = false;
        post({ type: 'error', message: 'internal: ' + String(err && err.message || err) });
      }
    }
    // after a step in 'step' mode: post the node updates that follow at once (a short slice);
    // a step computed meanwhile is held for the next command
    function trail() {
      const save = ctx.deadline;
      ctx.deadline = Date.now() + 30;
      try {
        for (;;) {
          const r = it.next();
          if (r.done) { finish(); return; }
          const e = r.value;
          if (e.ev === 'node') { postEvent(e); continue; }
          if (e.ev === 'step') held.push(e);
          break;            // a step, a progress report or a pause: stop here
        }
      } finally { ctx.deadline = save; }
    }
    function drive(m, b) {
      if (!ctx) { post({ type: 'error', message: 'nothing loaded' }); return; }
      if (finished) { finish(); return; }
      clear();
      mode = m; budget = b || budget;
      ctx.deadline = Date.now() + budget;
      timer = setTimeout(loop, 0);
    }
    function batch(msg) {
      const R = lazyRandom();
      let seed = msg.seed, n = 0, tries = 0;
      const one = () => {
        if (n >= msg.count || tries > 400 * msg.count) { post({ type: 'batchdone', skipped: tries - n }); return; }
        let ex = null;
        while (!ex && tries <= 400 * msg.count) {
          tries++;
          let e = null; try { e = R.randomExample(seed++, msg.params); } catch (err) { e = null; }
          if (e && e.built && !e.trivial && !e.genTL && !e.genPump) ex = e;
        }
        if (!ex) { post({ type: 'batchdone', skipped: tries - n }); return; }
        n++;
        post({ type: 'row', row: batchRow(ex, msg.budget || 8000) });
        setTimeout(one, 0);
      };
      one();
    }
    self.onmessage = e => {
      const m = e.data || {};
      try {
        if (m.cmd === 'load') {
          clear(); held = []; finished = false; lastInfo = null;
          const D = lazyDSL();
          const built = D.build(D.parse(String(m.dsl || '')));
          ctx = E.makeCtx(built, { dsl: String(m.dsl || '') });
          it = E.run(ctx);
          const info = { objects: built.objects.length, gens: ctx.input.gens.length, warnings: ctx.warnings.slice() };
          if (built.opts && built.opts.stepSeconds) info.stepSeconds = built.opts.stepSeconds;
          post({ type: 'loaded', info });
        } else if (m.cmd === 'next') drive('step', m.budget);
        else if (m.cmd === 'run') drive('run', m.budget);
        else if (m.cmd === 'continue') drive(mode, m.budget);
        else if (m.cmd === 'stop') {
          const was = running;
          clear();
          post({ type: 'paused', info: lastInfo, budget, stopped: true, was });
        } else if (m.cmd === 'detail') post({ type: 'detail', ref: m.ref, data: ctx ? detail(ctx, m.ref) : null });
        else if (m.cmd === 'batch') batch(m);
      } catch (err) { post({ type: 'error', message: String(err && err.message || err) }); }
    };
  }

  return { nodeData, stepData, detail, progressData, objInfo, objName, morphInfo, inputWord, rows, batchRow, workerMain, conv };
})();
if (typeof module !== 'undefined') module.exports = Serial;
