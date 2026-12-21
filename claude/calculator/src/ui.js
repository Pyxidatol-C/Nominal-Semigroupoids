// ============================================================================
//  ui.js — the page (design-minimal.md, round2.md, round3.md): example chips, the dice, Clear and the
//  lined definition box; beside it the naive saturation of ⟨Σ⟩ with its trap or leak test (src/naive.js),
//  run in a worker by its verdict chip » (or Ctrl/Cmd+Enter in the box) and stopped by ■; the chip answers "N orbits"
//  or "∞ orbits", and the levels table (then a certificate) is always shown under the status line. Nothing runs on
//  open. Explanations live in title attributes.
// ============================================================================
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // plain Unicode notation to HTML: x_1, x_{a b}, x^π, x^{X→Y}
  const fmt = s => esc(s)
    .replace(/_\{([^}]*)\}/g, '<sub>$1</sub>').replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>')
    .replace(/_([A-Za-z0-9≤†+∅\-]+)/g, '<sub>$1</sub>').replace(/\^(\(\d+\))/g, '<sup>$1</sup>').replace(/\^([A-Za-z0-9πφσψβ²†\-]+)/g, '<sup>$1</sup>');
  const isNum = x => typeof x === 'number' && isFinite(x);
  const N = x => isNum(x) ? x.toLocaleString('en-US') : (typeof x === 'string' && /^\d{5,}$/.test(x)) ? x.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : esc(x == null ? '—' : x);
  // digit runs of 4 or more inside engine text (reasons) grouped as N() groups numbers: 5398 → 5,398
  const grp = s => String(s == null ? '' : s).replace(/(?<![\w.,])\d{4,}(?![\w,])/g, m => m.replace(/\B(?=(\d{3})+(?!\d))/g, ','));
  // an open answer's reason without the engine's own "not finished within the limit: " (the page says "not finished" once)
  const openReason = r => grp(String(r || '').replace(/^not finished within the limit:\s*/i, ''));
  const plural = (n, w, ws) => N(n) + ' ' + (n === 1 ? w : (ws || w + 's'));
  const pl = (n, w) => (isNum(n) ? n.toLocaleString('en-US') : String(n)) + ' ' + (n === 1 ? w : w + 's');   // plain text, for titles
  const setStr = A => !A || !A.length ? '∅' : '{' + A.join(', ') + '}';
  const secs = ms => (ms / 1000).toFixed(ms < 9950 ? 1 : 0) + ' s';   // 9.96 s reads 10 s, not 10.0 s
  const secs1 = ms => (Math.max(0, ms) / 1000).toFixed(1) + ' s';           // while computing: always one decimal
  const runTime = ms => ms < 100 ? Math.round(ms) + ' ms' : secs(ms);             // a whole run: 0.6 s, but 12 ms, not 0.0 s
  const norm = s => String(s == null ? '' : s).split('\n').map(l => l.trim()).filter(Boolean).join('\n');   // the model's
  const okTxt = b => b === true ? '✓' : b === false ? '✗' : '–';

  // ------------------------------------------------------------ constants
  // The worker is built from these script blocks, in this order (build.mjs asserts the same list).
  const WORKER_IDS = ['src-core', 'src-canon2', 'src-dsl', 'src-random', 'src-objects', 'src-nominal', 'src-engine', 'src-concrete', 'src-verify', 'src-serial', 'src-naive'];
  const FIXTURE_ID = 'src-fixtures';
  const FIXTURE_MODE = !!$(FIXTURE_ID);
  const HAS_NAIVE = !FIXTURE_MODE && !!$('src-naive');   // the naive saturation needs the engine build
  const STOP_GRACE = 1200;           // ms to wait for the worker to answer ■ before ending it
  const STALE_MS = 2000;             // a progress report older than this is flagged
  const STOP_DELAY = 300;            // ■ appears after this many ms of computing
  const DEFAULT_EX = 'se';
  const FIELDS = ['r-kind', 'r-seed', 'r-orbits', 'r-dim', 'r-gens', 'r-supp', 'r-free'];
  const NV_COMPUTING = new Set(['start', 'run', 'stopping']);
  // the chip's icons, 16 × 16 (round2.md §4.1)
  const ICON = {
    run: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3.5L7.5 8 3 12.5M8.5 3.5L13 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };
  const DEF5 = 'With A ⊇ supp X and x ∈ X, an endomorphism f of X is a trap if it generically fixes Orbit_A(x) and Orbit_A(xf), and xf ≠ x; a leak if it generically fixes Orbit_A(x) and xf misses an atom of supp_A(x).';

  // ---------------------------------------------------------------- the worker (src/naive.js, Naive.workerMain)
  let workerURL = null;   // one blob URL, made once
  function newWorker(onmsg) {
    if (!workerURL) {
      const src = WORKER_IDS.map(id => { const el = $(id); if (!el) throw new Error('missing script block ' + id); return el.textContent; }).join('\n') + '\nNaive.workerMain(self);';
      workerURL = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
    }
    const w = new Worker(workerURL);
    w.onmessage = e => onmsg(e.data);
    w.onerror = e => { e.preventDefault && e.preventDefault(); onmsg({ type: 'error', message: 'internal: ' + (e.message || 'the worker stopped') + ' (out of memory?)' }); };
    return w;
  }

  // ---------------------------------------------------------------- state
  // S.dsl: the text the panel holds, set by a chip, the dice or a restore, and by every run; the box is stale when
  // it differs from it. NV: the naive run. state: idle, start (reading the definition), run, stopping, stopped,
  // halted (ended by the grace timer), done, error. The time shown while computing is base + (now − t0): base adds
  // the computed span at every pause.
  const S = { dsl: null, drawMsg: null };
  const NV = { w: null, gen: 0, dsl: null, state: 'idle', p: null, pAt: 0, t0: 0, goAt: 0, base: 0, levels: [], res: null, err: null, defErr: false, stopTimer: null };
  // the calculator's state: the orbits the worker kept (null: none), the last word's answer, its sequence number
  const CALC = { list: null, total: 0, names: [], kind: '', out: null, seq: 0, timer: null };
  const nvComputing = () => NV_COMPUTING.has(NV.state);
  const textStale = txt => S.dsl !== null && norm(txt) !== norm(S.dsl);
  const EXAMPLES = typeof Examples !== 'undefined' && Array.isArray(Examples) ? Examples : [];
  const exById = id => EXAMPLES.find(e => e.id === id) || null;
  const exampleOf = text => { const t = norm(text); return t ? EXAMPLES.find(e => norm(e.dsl) === t) || null : null; };

  function naiveReset() {
    if (NV.w) NV.w.terminate();
    clearTimeout(NV.stopTimer);
    NV.gen++;
    Object.assign(NV, { w: null, dsl: null, state: 'idle', p: null, pAt: 0, t0: 0, goAt: 0, base: 0, levels: [], res: null, err: null, defErr: false, stopTimer: null });
    clearTimeout(CALC.timer);
    Object.assign(CALC, { list: null, total: 0, names: [], kind: '', out: null, timer: null });
    calcShow();
  }
  // a new definition in the box (a chip, the dice, a restore): the panel back to idle; nothing runs
  function loadText(txt) { naiveReset(); S.dsl = txt; S.drawMsg = null; }
  // a new run on the box's text
  function naiveStart() {
    const txt = $('dsl').value;
    if (!HAS_NAIVE || !txt.trim() || nvComputing()) return;
    naiveReset();
    S.dsl = txt; S.drawMsg = null;
    NV.dsl = txt; NV.state = 'start'; NV.t0 = NV.goAt = Date.now();
    const g = NV.gen;
    try { NV.w = newWorker(m => { if (g === NV.gen) onNaive(m); }); }
    catch (e) { NV.w = null; NV.state = 'error'; NV.err = 'internal: the worker could not start: ' + (e.message || e); render(); return; }
    NV.w.postMessage({ cmd: 'start', dsl: txt });
    render(); later();
  }
  function naiveResume() {
    if (NV.state !== 'stopped' || !NV.w) return;
    S.drawMsg = null;
    NV.state = 'run'; NV.t0 = NV.goAt = Date.now(); NV.w.postMessage({ cmd: 'resume' });
    render(); later();
  }
  // ■ appears STOP_DELAY ms after a start or a resume: look again then
  const later = () => setTimeout(() => { if (nvComputing()) render(); }, STOP_DELAY + 10);
  // ■: while it runs, pause it (the store stays, » goes on); while it reads the definition, end it (back to idle)
  function naiveStop() {
    if (NV.state === 'start') { naiveReset(); render(); return; }
    if (NV.state !== 'run' || !NV.w) return;
    NV.state = 'stopping';
    NV.w.postMessage({ cmd: 'stop' });
    clearTimeout(NV.stopTimer);
    NV.stopTimer = setTimeout(() => {
      if (NV.state !== 'stopping') return;
      if (NV.w) NV.w.terminate();
      NV.w = null; NV.gen++; NV.base += Date.now() - NV.t0; NV.state = 'halted';
      render();
    }, STOP_GRACE);
    render();
  }
  function onNaive(m) {
    switch (m.type) {
      case 'started': if (NV.state === 'start') { NV.state = 'run'; NV.t0 = Date.now(); NV.base = 0; } break;
      case 'progress': NV.p = m.p || null; NV.pAt = Date.now(); break;
      case 'level': if (m.row) NV.levels.push(m.row); NV.pAt = Date.now(); break;
      case 'paused':
        clearTimeout(NV.stopTimer);
        if (NV.state === 'stopping' || NV.state === 'run') { NV.base += Date.now() - NV.t0; NV.state = 'stopped'; }
        if (m.p && isNum(m.p.level)) NV.p = m.p;
        break;
      case 'done':
        clearTimeout(NV.stopTimer);
        NV.res = m.r || { kind: 'error', reason: 'no result' };
        if (Array.isArray(NV.res.levels)) NV.levels = NV.res.levels;
        NV.state = 'done';
        // with an answer the worker keeps its store for the calculator; after a limit it is freed at once
        if (NV.w && ['closed', 'trap', 'leak'].includes(NV.res.kind)) { CALC.kind = NV.res.kind; NV.w.postMessage({ cmd: 'orbits' }); }
        else { if (NV.w) NV.w.terminate(); NV.w = null; }
        break;
      case 'orbits':
        Object.assign(CALC, { list: m.list || [], total: m.total || 0, names: m.names || [] });
        calcShow();
        if ($('calcIn').value.trim()) calcEval();
        return;
      case 'rows': calcRows(m.id, m.rows || []); return;
      case 'eval': if (m.seq === CALC.seq) { CALC.out = m; calcOut(); } return;
      case 'error':
        clearTimeout(NV.stopTimer);
        // the worker's start (reading and building the definition) says what is wrong with it; anything later is a bug
        NV.err = m.message || 'error'; NV.defErr = !/^internal: /.test(NV.err); NV.state = 'error';
        if (NV.w) NV.w.terminate();
        NV.w = null;
        break;
      default: return;
    }
    scheduleRender();
  }
  let renderTimer = null;
  function scheduleRender() { if (!renderTimer) renderTimer = setTimeout(() => { renderTimer = null; render(); }, 100); }
  // the ticks: while it computes, the status line and the levels table follow these (the table on no other render)
  setInterval(() => { if (nvComputing()) render(true); }, 250);

  // ---------------------------------------------------------------- the panel (round2.md §5.2, round3.md)
  const nvNow = () => NV.base + (Date.now() - NV.t0);
  // the level being computed (the one after the last complete level), the orbits and the tests so far
  function nvCur() {
    const last = NV.levels.length ? NV.levels[NV.levels.length - 1] : null, p = NV.p;
    const level = Math.max(p && isNum(p.level) ? p.level : 0, last ? last.n + 1 : 0);
    const orbits = Math.max(p && isNum(p.orbits) ? p.orbits : 0, last ? last.orbits : 0);
    const tests = p && isNum(p.tests) ? p.tests : NV.levels.reduce((a, r) => a + (r.tests || 0), 0);
    return { level, orbits, tests };
  }
  // the answer recorded in examples.js, when the run's text is an unedited library example: {line, bad}
  function expectLine(res) {
    const ex = exampleOf(NV.dsl);
    if (!ex || !ex.verdict) return { line: '', bad: false };
    const fin = ex.verdict === 'closed';
    const want = fin ? pl(ex.count, 'orbit') : 'orbit-infinite';
    const agree = res.kind === 'closed' ? fin && res.orbits === ex.count : !fin;
    return agree ? { line: 'As expected for this example: ' + want + '.', bad: false }
      : { line: 'Expected for this example: ' + want + '; a bug in the page, not a verdict.', bad: true };
  }
  function nvChecks(res) {
    const c = res.checks || {}, fail = [];
    const rc = c.recheck ? c.recheck.ok : null, cc = c.concrete ? c.concrete.ok : null;
    if (rc === false) fail.push('re-check');
    if (cc === false) fail.push('concrete check');
    const short = 're-check ' + okTxt(rc) + ' · concrete check ' + okTxt(cc);
    return { short, failed: fail.length > 0, line: fail.length ? 'check failed: ' + fail.join(', ') + '; a bug in the page, not a verdict' : short };
  }
  // the chip and the status line: {v, icon | label, cls, title, dis, act, stat, statCls, aria, ann}
  //   act: run (a new run on the box), resume, show (the levels into view), '' (nothing)
  function naiveView(stale, empty) {
    const st = NV.state;
    const ex = exampleOf($('dsl').value);
    const runT = 'Run the naive saturation until a verdict, or ■ (Ctrl+Enter in the box)' + (ex && ex.naiveTime ? '; ' + ex.naiveTime : '');
    const emptyT = 'Pick an example or type a definition first';
    const msg = S.drawMsg && !NV_COMPUTING.has(st) ? '<span class="late">' + esc(S.drawMsg) + '</span>' : null;
    if (st === 'idle') return { v: 'idle', icon: true, title: empty ? emptyT : runT, dis: empty, act: 'run', stat: msg || '', aria: 'Run the naive saturation', ann: '' };
    if (st === 'start') return { v: 'run', label: '…', title: 'Reading the definition', dis: true, stat: 'reading the definition… ' + secs1(Date.now() - NV.t0), aria: 'Reading the definition', ann: 'Running the naive saturation' };
    if (st === 'stopping') return { v: 'run', label: '…', title: 'Stopping', dis: true, stat: 'stopping…', aria: 'Stopping', ann: null };
    // level · orbits · tested
    const at = (lv, orbits, tests) => 'level ' + N(lv) + ' · ' + plural(orbits, 'orbit') + ' · ' + N(tests) + ' tested';
    if (st === 'run') {
      const c = nvCur(), now = Date.now(), lastAt = Math.max(NV.pAt, NV.t0);
      const late = now - lastAt > STALE_MS ? '<span class="late"> · no report for ' + secs1(now - lastAt) + '</span>' : '';
      return { v: 'run', label: '…', title: 'Running; ■ stops it', dis: true, stat: at(c.level, c.orbits, c.tests) + ' · ' + secs1(nvNow()) + late, aria: 'Running the naive saturation', ann: 'Running the naive saturation' };
    }
    if (st === 'stopped' || st === 'halted') {
      const c = nvCur(), h = st === 'halted', fresh = stale || h;
      return { v: 'idle', icon: true, title: empty ? emptyT : stale ? runT : h ? 'Start again' : 'Go on from level ' + c.level, dis: empty, act: fresh ? 'run' : 'resume',
        stat: msg || 'stopped at ' + at(c.level, c.orbits, c.tests) + ' · ' + secs1(NV.base) + (h ? ' · worker ended' : ''),
        aria: fresh ? 'Run the naive saturation' : 'Go on with the naive saturation', ann: 'Naive saturation stopped at level ' + c.level };
    }
    // an answer (or an error): after an edit of the box it stays, dimmed, and a click runs the new text
    const again = stale && !empty;
    const lead = again ? 'The definition was edited since: a click runs it (Ctrl+Enter).\n' : '';
    const againAria = 'Run the naive saturation on the edited definition';
    const r = NV.res || {}, k = st === 'error' ? 'error' : r.kind;
    if (k === 'error' || !['closed', 'trap', 'leak', 'open'].includes(k)) {
      const m = st === 'error' ? NV.err : (r.reason || 'no result'), def = st === 'error' && NV.defErr;
      const aria = def ? 'Naive saturation: the definition has an error' : 'Naive saturation: error';
      return { v: 'error', label: '!', cls: 'err', title: lead + m + (def ? '' : '\na bug in the page, not a verdict'), act: again ? 'run' : '', stat: msg || esc(m), statCls: msg ? '' : 'err',
        aria: again ? againAria : aria, ann: aria };
    }
    const time = runTime(r.ms || 0), lines = a => a.filter(Boolean).join('\n');
    if (k === 'closed') {
      const cmp = expectLine(r), lastN = r.levels && r.levels.length ? r.levels[r.levels.length - 1].n : r.level, L = lastN - 1;
      const by = L <= 0 ? 'by the identities alone' : 'by words of up to ' + pl(L, 'letter');
      const aria = 'Naive saturation: ' + pl(r.orbits, 'orbit');
      return { v: 'closed', label: pl(r.orbits, 'orbit') + (cmp.bad ? ' !' : ''), cls: 'yes', act: again ? 'run' : 'show',
        title: lead + lines(['⟨Σ⟩ is orbit-finite: ' + pl(r.orbits, 'orbit') + ', ' + by + ' (level ' + lastN + ' adds nothing).', cmp.line, time + ', of which ' + runTime(r.testMs || 0) + ' in Definition 5 tests.']),
        stat: msg || 'closed at level ' + N(lastN) + ' · ' + N(r.tests) + ' tested · ' + time, aria: again ? againAria : aria, ann: aria };
    }
    if (k === 'trap' || k === 'leak') {
      const cmp = expectLine(r), chk = nvChecks(r);
      const c = r.cert || {}, w = c.wordInput ? c.wordInput.head + (c.wordInput.len > 30 ? ' …' : '') : 'f';
      // the chip says ∞ orbits; which of the two, in its title and the certificate
      const aria = 'Naive saturation: ∞ orbits (' + k + ')';
      return { v: k, label: '∞ orbits' + (cmp.bad || chk.failed ? ' !' : ''), cls: 'no', act: again ? 'run' : 'show',
        title: lead + lines(['⟨Σ⟩ is orbit-infinite (Lemma 6): a ' + k + ', f = ' + w + (c.x !== undefined ? ' at x = ' + c.x : '') + (c.A ? ', A = ' + setStr(c.A) : '') + ', found at level ' + r.level + '.',
          chk.line, r.also ? 'Also a leak at x = ' + r.also.x + ', A = ' + setStr(r.also.A) + '.' : '', cmp.line, 'Definition 5. ' + DEF5]),
        stat: msg || 'found at ' + at(r.level, r.orbits, r.tests) + ' · ' + time, aria: again ? againAria : aria, ann: aria };
    }
    const aria = 'Naive saturation: not finished';
    return { v: 'open', label: 'open', cls: 'unk', act: again ? 'run' : 'show',
      title: lead + 'Not finished: ' + openReason(r.reason) + '. No trap or leak among the ' + pl(r.tests, 'endomorphism') + ' tested.',
      stat: msg || at(r.level, r.orbits, r.tests) + ' · ' + time, aria: again ? againAria : aria, ann: aria };
  }

  // ---------------------------------------------------------------- the levels and the certificate
  // rows: the complete levels; part: the level in progress, or the one in which the run ended (a trap or leak, a
  // limit), as a muted last row (null: none)
  function levelsTable(rows, part) {
    if (!rows.length) return '';
    const tr = (r, cls, title) => '<tr' + (cls ? ' class="' + cls + '"' : '') + (title ? ' title="' + esc(title) + '"' : '') + '><td class="num">' + N(r.n) + '</td><td class="num">' + N(r.new) + '</td><td class="num">' + N(r.orbits) + '</td><td class="num">' + N(r.tests) + '</td></tr>';
    return '<div class="tablewrap"><table class="compact"><tr><th class="num">level</th><th class="num">new</th><th class="num">orbits</th><th class="num">endomorphisms tested</th></tr>' +
      rows.map(r => tr(r)).join('') + (part ? tr(part, 'partial', part.title) : '') + '</table></div>';
  }
  function partialRow() {
    const r = NV.res, last = NV.levels.length ? NV.levels[NV.levels.length - 1] : null;
    if (!last) return null;
    let c = null, title = '';
    if (NV.state === 'done') {
      if (r && (r.kind === 'trap' || r.kind === 'leak' || r.kind === 'open') && isNum(r.level) && isNum(r.orbits)) {
        c = { level: r.level, orbits: r.orbits, tests: isNum(r.tests) ? r.tests : 0 };
        title = r.kind === 'open' ? 'Level ' + r.level + ', not finished: the run stopped at a limit.' : 'Level ' + r.level + ', not finished: the ' + r.kind + ' was found here.';
      }
    } else if (NV.state !== 'idle' && NV.state !== 'error') {
      c = nvCur();
      title = 'Level ' + c.level + ', in progress.';
    }
    if (!c || c.level <= last.n) return null;
    const before = NV.levels.reduce((a, x) => a + (x.tests || 0), 0);
    return { n: c.level, new: Math.max(0, c.orbits - last.orbits), orbits: c.orbits, tests: Math.max(0, c.tests - before), title };
  }
  function rulesHTML(rows) {
    if (!rows || !rows.length) return '<p class="small">∅</p>';
    return '<div class="rulesbox"><div class="rules">' + rows.map(r => '<div class="row' + (r.same ? ' same' : '') + '"><span class="k">' + esc(r.k) + '</span><span class="v"><span class="arrow">↦ </span>' + esc(r.v) + '</span></div>').join('') + '</div></div>';
  }
  // a word over the input: its head, its length, Copy (the full text, kept in copyTexts)
  const copyTexts = new Map(); let copyN = 0;
  function wordHTML(w) {
    if (!w) return '';
    const id = 'c' + (++copyN);
    copyTexts.set(id, w.full !== undefined ? w.full : (w.len !== undefined && w.head && w.head.split(' ').length >= w.len ? w.head : null));
    const shown = w.full !== undefined && w.full.length <= 400 ? w.full : w.head;
    const more = w.full !== undefined ? w.full.length > 400 : w.len !== undefined && w.len > 30;
    return '<span class="word"><code>' + esc(shown) + (more ? ' …' : '') + '</code>' +
      (w.len !== undefined ? '<span class="len">' + plural(w.len, 'letter') + '</span>' : '') + '<button class="copy" type="button" data-copy="' + id + '">Copy</button></span>';
  }
  // the certificate in 3–4 lines: the label; f, x, x f, A, supp f; the word over the input; f's rows
  function certHTML(c) {
    if (!c) return '';
    const m = c.morph || {};
    const parts = [];
    if (m.src !== undefined) parts.push('f : ' + esc(m.src) + ' → ' + esc(m.tgt));
    if (c.x !== undefined) parts.push('x = ' + esc(c.x));
    if (c.xf !== undefined) parts.push('x f = ' + esc(c.xf));
    if (c.A) parts.push('A = ' + esc(setStr(c.A)));
    if (m.supp) parts.push('supp f = ' + esc(setStr(m.supp)));
    const rows = m.rows ? '<details class="rep"><summary><span class="w">f</span>' + (m.src !== undefined ? '<span class="ty"> : ' + esc(m.src) + ' → ' + esc(m.tgt) + '</span>' : '') +
      (m.supp ? '<span class="small">supp ' + esc(setStr(m.supp)) + '</span>' : '') + '</summary><div class="body">' + rulesHTML(m.rows) + '</div></details>' : '';
    return '<div class="cert"><div><span class="lbl">' + esc(c.label || 'trap') + '</span></div>' +
      (parts.length ? '<div class="pts">' + parts.map(x => '<span>' + x + '</span>').join(' · ') + '</div>' : '') +
      (c.wordInput ? wordHTML(c.wordInput) : '') + rows + '</div>';
  }
  document.addEventListener('click', e => { const c = e.target.closest('button.copy[data-copy]'); if (c) doCopy(c); });
  function doCopy(btn) {
    const text = copyTexts.get(btn.dataset.copy);
    const fallback = t => {
      let ta = btn.parentElement.querySelector('textarea.copybox');
      if (!ta) { ta = document.createElement('textarea'); ta.className = 'copybox'; ta.readOnly = true; btn.parentElement.appendChild(ta); }
      ta.value = t; ta.focus(); ta.select(); btn.textContent = 'select and copy';
    };
    if (text === null || text === undefined) { fallback('not available'); return; }
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) { fallback(text); return; }
      navigator.clipboard.writeText(text).then(() => { btn.textContent = 'Copied'; setTimeout(() => { btn.textContent = 'Copy'; }, 1500); }, () => fallback(text));
    } catch (e) { fallback(text); }
  }

  // ---------------------------------------------------------------- render
  let bodyKey = null;
  // tick: called by the 250 ms ticks (while it computes, only they rebuild the levels table)
  function render(tick) {
    clearTimeout(renderTimer); renderTimer = null;
    if (!HAS_NAIVE) return;
    const txt = $('dsl').value, empty = !txt.trim(), stale = textStale(txt);
    const X = naiveView(stale, empty);
    const panel = $('satPanel'), chip = $('satChip'), stat = $('satStat');
    const ds = NV.state === 'done' || NV.state === 'error' ? X.v : NV.state;
    if (panel.dataset.state !== ds) panel.dataset.state = ds;
    panel.classList.toggle('stale', stale);
    if (chip.dataset.v !== X.v) chip.dataset.v = X.v;
    if (X.icon) { if (!chip.querySelector('svg')) chip.innerHTML = ICON.run; }
    else if (chip.textContent !== X.label || chip.querySelector('svg')) chip.textContent = X.label;
    const cls = 'vchip' + (X.cls ? ' ' + X.cls : '');
    if (chip.className !== cls) chip.className = cls;
    if (chip.title !== X.title) chip.title = X.title;
    chip.disabled = !!X.dis;
    chip.dataset.act = X.act || '';
    if (chip.getAttribute('aria-label') !== X.aria) chip.setAttribute('aria-label', X.aria);
    if (stat.__h !== X.stat) { stat.innerHTML = X.stat; stat.__h = X.stat; }
    const scls = 'nstat' + (X.statCls ? ' ' + X.statCls : '');
    if (stat.className !== scls) stat.className = scls;
    // ■: after STOP_DELAY ms of computing; disabled while stopping
    const sb = $('satStop'), nvRun = NV.state === 'start' || NV.state === 'run';
    sb.hidden = !((nvRun && Date.now() - NV.goAt >= STOP_DELAY) || NV.state === 'stopping');
    sb.disabled = !nvRun;
    // the live region: the changes of state only (running, stopped, the answer), never the ticking status line
    if (X.ann !== null && $('nvLive').textContent !== X.ann) $('nvLive').textContent = X.ann;
    // the levels table once level 0 is in, filled in as levels end, then the certificate of a trap or leak; while it
    // computes only the ticks rebuild it, and a new run, a pause or an answer at once
    const r = NV.res, hasCert = NV.state === 'done' && !!r && (r.kind === 'trap' || r.kind === 'leak') && !!r.cert;
    const part = partialRow();
    const key = NV.gen + ':' + NV.levels.length + ':' + hasCert + ':' + (part ? [part.n, part.new, part.orbits, part.tests, part.title].join(',') : '');
    const newRun = bodyKey === null || bodyKey.split(':')[0] !== String(NV.gen);
    if (key !== bodyKey && (tick === true || newRun || !nvComputing())) {
      bodyKey = key;
      copyTexts.clear();
      const more = $('satMore');
      more.innerHTML = levelsTable(NV.levels, part) + (hasCert ? certHTML(r.cert) + '<p class="small">level ' + N(r.level) + ' · ' + nvChecks(r).short + '</p>' : '');
      more.hidden = !NV.levels.length;
    }
  }
  // ---------------------------------------------------------------- the calculator (round 4)
  // After a run with an answer (N orbits, a trap or a leak) the worker keeps its store (Naive.calculator): a word typed
  // here is composed there, left to right; its value, and the word of its orbit's record renamed into its atoms (the
  // two are equal), are shown. The orbits are listed, each with its word, type and level; their rows on demand.
  function calcShow() {
    const on = !!CALC.list;
    $('satCalc').hidden = !on;
    if (!on) { $('calcOut').innerHTML = ''; $('calcOut').className = 'cout'; $('calcBody').innerHTML = ''; $('calcList').open = false; return; }
    $('calcIn').placeholder = CALC.names.slice(0, 3).join(' ');
    const found = CALC.kind === 'closed' ? '' : ' found';
    $('calcSum').textContent = (CALC.total > CALC.list.length ? 'the first ' + N(CALC.list.length) + ' of ' : 'the ') + pl(CALC.total, 'orbit') + found;
    $('calcBody').innerHTML = CALC.list.map(r => '<details class="rep" data-id="' + r.id + '"><summary><span class="small">#' + (r.id + 1) + '</span><span class="w">' + esc(r.word || 'id') + '</span><span class="ty"> : ' + esc(r.src) + ' → ' + esc(r.tgt) + '</span><span class="small">level ' + N(r.level) + '</span></summary><div class="body"><p class="small">supp ' + esc(setStr(r.supp)) + '</p></div></details>').join('');
  }
  function calcRows(id, rows) {
    const d = $('calcBody').querySelector('details[data-id="' + id + '"]');
    if (d && !d.dataset.rows) { d.dataset.rows = '1'; d.querySelector('.body').insertAdjacentHTML('beforeend', rulesHTML(rows)); }
  }
  $('calcBody').addEventListener('toggle', e => {
    const d = e.target;
    if (d.open && d.dataset && d.dataset.id !== undefined && !d.dataset.rows && NV.w) NV.w.postMessage({ cmd: 'rows', id: +d.dataset.id });
  }, true);
  function calcEval() {
    clearTimeout(CALC.timer); CALC.timer = null;
    const w = $('calcIn').value;
    if (!w.trim()) { CALC.seq++; CALC.out = null; calcOut(); return; }
    if (!NV.w || !CALC.list) return;
    NV.w.postMessage({ cmd: 'eval', word: w, seq: ++CALC.seq });
  }
  function calcOut() {
    const o = CALC.out, el = $('calcOut');
    if (!o) { el.className = 'cout'; el.innerHTML = ''; return; }
    if (o.error || !o.r) { el.className = 'cout err'; el.textContent = o.error || 'no answer'; return; }
    const r = o.r, rec = r.rec;
    const where = rec ? 'orbit #' + (rec.id + 1) + ' of ' + N(r.orbits) + ', level ' + N(rec.level)
      : CALC.kind === 'closed' ? 'not among the ' + pl(r.orbits, 'orbit') + ': a bug in the page' : 'not among the ' + pl(r.orbits, 'orbit') + ' found';
    el.className = 'cout';
    el.innerHTML = '<div class="eq"><code>' + esc(r.word) + '</code>' + (rec ? ' = <code>' + esc(rec.word || 'id') + '</code>' : '') + '</div>' +
      '<div class="small">' + esc(r.src) + ' → ' + esc(r.tgt) + ' · supp ' + esc(setStr(r.supp)) + ' · ' + esc(where) + '</div>' + rulesHTML(r.rows);
  }
  $('calcIn').addEventListener('input', () => { clearTimeout(CALC.timer); CALC.timer = setTimeout(calcEval, 150); });
  $('calcIn').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); calcEval(); } });

  // the chip, and Ctrl/Cmd+Enter in the box: run (the box's text), go on, or bring the answer's levels into view
  function chipClick() {
    const chip = $('satChip');
    if (!HAS_NAIVE || chip.disabled) return false;
    const act = chip.dataset.act;
    if (act === 'run') naiveStart();
    else if (act === 'resume') naiveResume();
    else if (act === 'show') { const d = $('satMore'); if (!d.hidden) d.scrollIntoView({ block: 'nearest' }); }
    return act === 'run' || act === 'resume';
  }
  if (HAS_NAIVE) {
    $('satChip').addEventListener('click', chipClick);
    $('satStop').addEventListener('click', naiveStop);
  } else $('satPanel').hidden = true;

  // --------------------------------------------------------------- syntax colours (the definition box and the Syntax example)
  // Each token takes the colour of the field of the Syntax help that it fills (the classes v-…, style.css): the name an
  // orbit, object or generator line declares, the dimension, the atoms in _{ } and after mod, the orbit of a member
  // or a rule side, its entries t (also those of a condition), and the comment. Literal text, the keywords and the
  // punctuation (_ included), is semibold (lit); the optional fields (the group's numbers, the objects of a type) stay
  // plain. Lines are read as DSL.parse reads them; a line being typed is coloured as far as it goes.
  const HL_TOK = /\s*(->|!=|[()[\]{},:|=≠~¬∧∨!_]|(?:(?!->)[^\s()[\]{},:|=!≠~¬∧∨_])+)/y;
  const HL_PUNCT = /^(?:->|!=|[()[\]{},:|=≠~¬∧∨!_])$/;
  const HL_KEYWORDS = new Set(['and', 'or', 'not', 'mod']);
  function hlLine(raw) {
    const k = raw.indexOf('#'), code = k < 0 ? raw : raw.slice(0, k), marks = [];
    const mark = (x, c) => marks.push([x.s, x.e, c]);
    const toks = []; HL_TOK.lastIndex = 0;
    for (let m; (m = HL_TOK.exec(code));) toks.push({ t: m[1], s: HL_TOK.lastIndex - m[1].length, e: HL_TOK.lastIndex, w: !HL_PUNCT.test(m[1]) });
    // orbit(t, …) or a lone orbit, * alone: all of Q
    const pattern = ts => {
      const lone = ts.length === 1 && ts[0].t === '*';
      let depth = 0;
      for (const x of ts) {
        if (!x.w) {
          mark(x, 'lit');
          if (x.t === '(' || x.t === '{') depth++;
          else if (x.t === ')' || x.t === '}') depth = Math.max(0, depth - 1);
        } else mark(x, lone ? 'lit' : depth ? 'v-t' : 'v-orbit');
      }
    };
    if (/^\s*orbit(\s|$)/.test(code)) {
      // orbit NAME DIM group: words as the parser reads them; in the group, triv, sym, gens and its , and ;
      const ws = [...code.matchAll(/\S+/g)].map(m => ({ s: m.index, e: m.index + m[0].length, t: m[0] }));
      mark(ws[0], 'lit');
      if (ws[1]) mark(ws[1], 'v-name');
      const d = ws[2] && ws[2].t.match(/^\d+/);
      if (d) {
        const at = ws[2].s + d[0].length;
        mark({ s: ws[2].s, e: at }, 'v-dim');
        for (const m of code.slice(at).matchAll(/\b(?:triv|sym|gens)\b|[,;]/g)) mark({ s: at + m.index, e: at + m.index + m[0].length }, 'lit');
      }
    } else if (/^\s*(object|generator)(\s|$)/.test(code)) {
      // object NAME_{a, …} =; generator NAME_{a, …} : object_{a, …} -> object_{b, …} =: the name, the atoms in _{ }
      let depth = 0, typed = false;
      toks.forEach((x, i) => {
        if (i === 0 || !x.w) {
          mark(x, 'lit');
          if (x.t === '{') depth++;
          else if (x.t === '}') depth = Math.max(0, depth - 1);
          else if (x.t === ':') typed = true;
        } else if (depth) mark(x, 'v-a');
        else if (i === 1 && !typed) mark(x, 'v-name');
      });
    } else {
      // a member, | further member, orbit(t, …) | cond; a rule, orbit(t, …) | cond -> orbit(t, …)
      let i = 0;
      if (toks.length && toks[0].t === '|') { mark(toks[0], 'lit'); i = 1; }
      const arrow = toks.findIndex(x => x.t === '->'), end = arrow < 0 ? toks.length : arrow;
      let bar = -1;
      for (let j = i; j < end; j++) if (toks[j].t === '|') { bar = j; break; }
      pattern(toks.slice(i, bar < 0 ? end : bar));
      if (bar >= 0) {
        mark(toks[bar], 'lit');
        let mod = 0;   // 1: after mod, 2: in its braces
        for (const x of toks.slice(bar + 1, end)) {
          if (!x.w || HL_KEYWORDS.has(x.t)) {
            mark(x, 'lit');
            if (x.t === 'mod') mod = 1;
            else if (mod === 1 && x.t === '{') mod = 2;
            else if (mod === 2 && x.t === '}') mod = 0;
          } else mark(x, mod === 2 ? 'v-a' : 'v-t');
        }
      }
      if (arrow >= 0) { mark(toks[arrow], 'lit'); pattern(toks.slice(arrow + 1)); }
    }
    if (k >= 0) mark({ s: k, e: raw.length }, 'v-comment');
    let out = '', at = 0;
    for (const [s, e, c] of marks) { out += esc(raw.slice(at, s)) + '<span class="' + c + '">' + esc(raw.slice(s, e)) + '</span>'; at = e; }
    return out + esc(raw.slice(at));
  }
  const hlText = text => String(text).split('\n').map(hlLine).join('\n');
  const hlScroll = () => { const ta = $('dsl'); $('hl').style.transform = 'translate(' + -ta.scrollLeft + 'px, ' + -ta.scrollTop + 'px)'; };
  $('dsl').addEventListener('scroll', hlScroll);
  { const ex = document.querySelector('#syntax pre.syntax'); if (ex) ex.innerHTML = hlText(ex.textContent); }

  // --------------------------------------------------------------- the definition box (the model's lined textarea)
  // LINT: the warnings and the error of the box's text by line (DSL.parse and DSL.build, 400 ms after the last edit),
  // marked on the line numbers, whose message shows on hover (gutterTip)
  const LINT = { marks: new Map(), timer: null, text: null };
  function syncGutter(pad = false) {
    const ta = $('dsl');
    if (pad && ta.value && !ta.value.endsWith('\n')) ta.value += '\n';
    const lines = ta.value.split('\n'); if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop();
    const n = Math.max(1, lines.length);
    // the gutter first: with the old line count it would stretch the grid row, and the box would keep its old height
    gutterHTML(n);
    if (pad) $('gutter').parentElement.scrollTop = 0;   // a new text from the page starts at its first line
    ta.rows = n + 1;
    ta.style.height = '';
    const bar = ta.offsetHeight - ta.clientHeight; // a horizontal scrollbar, if long lines need one
    if (bar > 0) ta.style.height = (ta.offsetHeight + bar) + 'px';
    ta.scrollTop = 0;
    hlDraw();
    hlScroll();
    lintLater(pad ? 0 : 400);
  }
  // the coloured copy, with the rest of the word that Tab would complete in gray after the caret (the first that fits,
  // or the one chosen in the Tab menu)
  const GHOST = { pick: null, shown: '' };
  function ghost() {
    const ta = $('dsl'), s = ta.selectionStart;
    if (document.activeElement !== ta || s !== ta.selectionEnd) return null;
    const v = ta.value, ls = v.lastIndexOf('\n', s - 1) + 1, le = v.indexOf('\n', s), before = v.slice(ls, s);
    if (v.slice(s, le < 0 ? v.length : le).trim()) return null;   // it would push the text after the caret aside
    const c = completions(before, v), w = GHOST.pick || c.items[0];
    return w ? { line: v.slice(0, ls).split('\n').length - 1, col: before.length, text: w.ins.slice(c.typed).trimEnd() } : null;
  }
  function hlDraw() {
    const v = $('dsl').value, g = ghost();
    GHOST.shown = g ? g.line + ':' + g.col + ':' + g.text : '';
    $('hl').innerHTML = !g ? hlText(v) : v.split('\n').map((l, i) => i === g.line ? hlLine(l.slice(0, g.col)) + '<span class="ghost">' + esc(g.text) + '</span>' : hlLine(l)).join('\n');
  }
  function ghostSync() { const g = ghost(); if ((g ? g.line + ':' + g.col + ':' + g.text : '') !== GHOST.shown) hlDraw(); }
  document.addEventListener('selectionchange', ghostSync);
  for (const t of ['focus', 'blur', 'keyup', 'mouseup']) $('dsl').addEventListener(t, ghostSync);
  function gutterHTML(n) {
    const g = $('gutter'), M = LINT.marks;
    g.innerHTML = Array.from({ length: n }, (_, i) => {
      const m = M.get(i + 1);
      return m ? '<span class="' + m.cls + '">' + (i + 1) + '</span>' : String(i + 1);
    }).join('\n') + '\n…';
  }
  // the message of a marked line, at once when the pointer is on its number (a title would wait), or at a tap
  function gutterTip(e) {
    const g = $('gutter'), r = g.getBoundingClientRect(), cs = getComputedStyle(g);
    const top = r.top + parseFloat(cs.paddingTop), lh = parseFloat(cs.lineHeight) || 22;
    const line = Math.floor((e.clientY - top) / lh) + 1, m = LINT.marks.get(line);
    g.style.cursor = m ? 'help' : '';
    if (!m) { tipOff(); return; }
    showTip(m.title, r.right + 4, top + line * lh, top + (line - 1) * lh, m.cls);
  }
  // the page's one message box: text at (left, top), kept inside the window, above `over` where there is no room below
  function showTip(text, left, top, over, cls) {
    const tip = $('gtip');
    if (tip.textContent !== text) tip.textContent = text;
    tip.className = 'gtip' + (cls ? ' ' + cls : '');
    tip.style.left = tip.style.top = '0px'; tip.hidden = false;
    const w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = Math.max(8, Math.min(left, document.documentElement.clientWidth - w - 8)) + 'px';
    tip.style.top = (top + h > innerHeight - 4 && over - h - 4 > 0 ? over - h - 4 : top) + 'px';
  }
  const tipOff = () => { $('gtip').hidden = true; };
  for (const t of ['mousemove', 'click']) $('gutter').addEventListener(t, gutterTip);
  $('gutter').addEventListener('mouseleave', tipOff);
  window.addEventListener('scroll', tipOff, true);
  $('dsl').addEventListener('input', tipOff);
  // Every title on the page shows in that box too, soon after the pointer enters (the browser's own tooltip waits for a
  // pointer at rest, and at times does not come), at keyboard focus, or at a tap outside the buttons. The title is taken
  // off its element while the pointer is there, so that the browser shows none of its own, and put back after.
  const TIP = { el: null, text: '', timer: null };
  const tipWatch = new MutationObserver(() => {   // a title changed meanwhile (the chip's, as a run goes on)
    const t = TIP.el && TIP.el.getAttribute('title');
    if (t) { TIP.text = t; TIP.el.removeAttribute('title'); if (!$('gtip').hidden) tipAt(); }
  });
  function tipAt() {
    if (!TIP.el || !TIP.el.isConnected) return;
    const r = TIP.el.getBoundingClientRect();
    showTip(TIP.text, r.left, r.bottom + 6, r.top - 2, '');
  }
  function tipLeave() {
    clearTimeout(TIP.timer); tipWatch.disconnect();
    if (!TIP.el) return;
    if (!TIP.el.hasAttribute('title')) TIP.el.setAttribute('title', TIP.text);
    TIP.el = null; tipOff();
  }
  function tipEnter(el) {
    if (el === TIP.el) return;
    const open = !!TIP.el && !$('gtip').hidden;
    tipLeave();
    if (!el || !el.getAttribute('title')) return;
    TIP.el = el; TIP.text = el.getAttribute('title'); el.removeAttribute('title');
    tipWatch.observe(el, { attributes: true, attributeFilter: ['title'] });
    if (open) tipAt(); else TIP.timer = setTimeout(tipAt, 100);
  }
  // the titled element at t; the one the box is for has no title just now
  const titled = t => { for (let e = t; e && e.closest; e = e.parentElement) if (e === TIP.el || e.getAttribute('title')) return e; return null; };
  document.addEventListener('pointerover', e => { const el = titled(e.target); tipEnter(e.pointerType === 'touch' && el && el.closest('button') ? null : el); });
  document.documentElement.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') tipLeave(); });
  document.addEventListener('focusin', e => { if (e.target.matches(':focus-visible') && e.target.getAttribute('title')) tipEnter(e.target); });
  document.addEventListener('focusout', e => { if (e.target === TIP.el) tipLeave(); });
  document.addEventListener('click', e => { if (TIP.el && TIP.el.closest('button') && TIP.el.contains(e.target)) { clearTimeout(TIP.timer); tipOff(); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { clearTimeout(TIP.timer); tipOff(); } });
  function lintLater(ms) { clearTimeout(LINT.timer); LINT.timer = setTimeout(lint, ms); }
  function lint() {
    LINT.timer = null;
    const ta = $('dsl'), text = ta.value;
    if (text === LINT.text) return;
    LINT.text = text;
    const M = new Map(), add = (line, cls, msg) => {
      const m = M.get(line);
      if (m) { m.title += '\n' + msg; if (cls === 'ge') m.cls = 'ge'; } else M.set(line, { cls, title: msg });
    };
    if (typeof DSL !== 'undefined' && text.trim()) {
      try {
        const built = DSL.build(DSL.parse(text));
        for (const w of built.warnings || []) if (w && w.lineNo) add(w.lineNo, 'gw', w.text);
      } catch (e) {
        const m = /^line (\d+): ([\s\S]*)$/.exec(String((e && e.message) || e));
        if (m) add(+m[1], 'ge', m[2]);
      }
    }
    LINT.marks = M;
    const n = Math.max(1, (() => { const l = text.split('\n'); if (l.length > 1 && l[l.length - 1] === '') l.pop(); return l.length; })());
    gutterHTML(n);
    $('dslNotes').textContent = [...M].sort((x, y) => x[0] - y[0]).map(([l, m]) => 'line ' + l + ': ' + m.title.replace(/\n/g, '; ')).join('\n');
  }
  // the chip whose example is in the box (the model's syncChips)
  function syncChips() {
    const t = norm($('dsl').value);
    for (const b of document.querySelectorAll('#examples .chip')) {
      const ex = exById(b.dataset.id); const on = !!ex && t !== '' && norm(ex.dsl) === t;
      b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on);
    }
  }
  $('dsl').addEventListener('input', () => { S.drawMsg = null; syncGutter(); syncChips(); render(); });
  // Ctrl/Cmd+Enter runs, as the chip does; the panel comes into view (below the box on narrow screens)
  $('dsl').addEventListener('keydown', e => {
    if (e.key !== 'Enter' || !(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    if (chipClick()) $('satPanel').scrollIntoView({ block: 'nearest' });
  });
  window.addEventListener('resize', () => syncGutter());

  // --------------------------------------------------------------- typing aids (round 4)
  // In the box: _ gives _{} and ( gives () with the caret inside, - gives -> and ! gives !=, and }, ), > or = typed
  // over its twin; Backspace inside an empty _{} or (), or just after -> or !=, takes both; the = that ends an object or generator line opens a line indented by two
  // spaces; Enter keeps the indentation, but on a blank line starts an unindented one; Tab completes orbit, object or
  // generator at the start of a line and the orbits on an indented one (a menu when several fit; the rest shows in
  // gray); Ctrl/Cmd+/ comments lines out and in; a LaTeX command (\bot, \neq,
  // \alpha, \mathbb{A}, …) becomes its sign at the next key that is not a letter, Tab included, and in pasted text.
  // None of them inside a comment but the LaTeX. Edits go through execCommand('insertText'), so Undo undoes them.
  const TEX = {
    top: '⊤', bot: '⊥', neq: '≠', ne: '≠', neg: '¬', lnot: '¬', wedge: '∧', land: '∧', vee: '∨', lor: '∨', sim: '~', mid: '|',
    to: '->', rightarrow: '->', mapsto: '->', emptyset: '∅', varnothing: '∅', infty: '∞', times: '×', cdot: '·', circ: '∘',
    star: '⋆', dagger: '†', ell: 'ℓ', aleph: 'ℵ', bullet: '•', square: '□', diamond: '⋄', triangle: '△', perp: '⊥',
    alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', vartheta: 'ϑ',
    iota: 'ι', kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', varpi: 'ϖ', rho: 'ρ', varrho: 'ϱ', sigma: 'σ',
    varsigma: 'ς', tau: 'τ', upsilon: 'υ', phi: 'φ', varphi: 'ϕ', chi: 'χ', psi: 'ψ', omega: 'ω',
    Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π', Sigma: 'Σ', Upsilon: 'Υ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω',
  };
  const BB_SPECIAL = { C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ' };
  const bb = c => /[A-Z]/.test(c) ? BB_SPECIAL[c] || String.fromCodePoint(0x1D538 + c.charCodeAt(0) - 65) : /[a-z]/.test(c) ? String.fromCodePoint(0x1D552 + c.charCodeAt(0) - 97) : c;
  const texAll = t => t.replace(/\\mathbb\{([A-Za-z])\}/g, (_, c) => bb(c)).replace(/\\([A-Za-z]+)(?![A-Za-z])/g, (m, c) => TEX[c] !== undefined ? TEX[c] : m);
  const HEADS = ['orbit', 'object', 'generator'];
  // the orbits the text declares: [name, dimension]
  function orbitsOf(text) {
    const m = new Map();
    for (const l of text.split('\n')) { const x = /^\s*orbit\s+([^\s#]+)\s+(\d+)/.exec(l); if (x && !m.has(x[1])) m.set(x[1], +x[2]); }
    return [...m];
  }
  // what Tab completes, from the caret's line up to the caret: at the start of a line orbit, object, generator; on an
  // indented line an orbit where a pattern starts (after the indentation, a leading | or ->), with () if it has entries.
  // typed: how many characters before the caret an item's ins replaces; caret: where it leaves the caret in ins
  function completions(before, text) {
    if (/^[a-z]*$/.test(before)) return { typed: before.length, items: HEADS.filter(h => h.startsWith(before) && h !== before).map(h => ({ label: h, ins: h + ' ', caret: h.length + 1 })) };
    const none = { typed: 0, items: [] };
    if (!/^[ \t]/.test(before) || before.includes('#') || /^\s*(orbit|object|generator)\s/.test(before)) return none;
    const k = before.lastIndexOf('->'), seg = k < 0 ? before.replace(/^\s*\|/, '') : before.slice(k + 2);
    const m = /^\s*([^\s()[\]{},:;|=!≠~¬∧∨*\\<>_-]*)$/u.exec(seg);
    if (!m) return none;
    const w = m[1], all = orbitsOf(text).filter(([n, d]) => n !== w || d > 0);
    const same = all.filter(([n]) => n.startsWith(w)), fit = same.length ? same : all.filter(([n]) => n.toLowerCase().startsWith(w.toLowerCase()));
    const sp = k >= 0 && !seg ? ' ' : '';   // just after an automatic ->
    return { typed: w.length, items: fit.map(([n, d]) => ({ label: n, ins: sp + n + (d ? '()' : ''), caret: sp.length + n.length + (d ? 1 : 0) })) };
  }
  // Ctrl/Cmd+/: comment the selected lines out (# at their least indentation), or back in if they all are comments
  function toggleComment(el) {
    const v = el.value, a = el.selectionStart, b = el.selectionEnd;
    const ls = v.lastIndexOf('\n', a - 1) + 1, last = b > a && v[b - 1] === '\n' ? b - 1 : b;
    const le = v.indexOf('\n', last) < 0 ? v.length : v.indexOf('\n', last);
    const lines = v.slice(ls, le).split('\n'), full = lines.filter(l => l.trim()), off = full.length > 0 && full.every(l => /^\s*#/.test(l));
    const ind = full.length ? Math.min(...full.map(l => l.search(/\S/))) : 0;
    // per line: the column of the change and its length (negative: removed)
    const ch = lines.map(l => full.length && !l.trim() ? [0, 0] : off ? [l.indexOf('#'), -(/# ?/.exec(l)[0].length)] : [Math.min(ind, l.length), 2]);
    const out = lines.map((l, i) => { const [c, n] = ch[i]; return n < 0 ? l.slice(0, c) + l.slice(c - n) : n ? l.slice(0, c) + '# ' + l.slice(c) : l; });
    const move = (pos, isStart) => {
      let p = ls, q = ls;
      for (let i = 0; i < lines.length; i++) {
        if (pos <= p + lines[i].length) {
          const col = pos - p, [c, n] = ch[i];
          return q + (n < 0 ? (col <= c ? col : Math.max(c, col + n)) : n && (isStart ? col > c : col >= c) ? col + n : col);
        }
        p += lines[i].length + 1; q += out[i].length + 1;
      }
      return q;   // the start of the line after them
    };
    const na = move(a, a !== b), nb = move(b, false);
    put(el, out.join('\n'), ls, le);
    el.setSelectionRange(na, nb);
  }
  // replace [from, to) by text, as typing does (one undo step; the input event follows)
  function put(el, text, from, to, caret) {
    el.focus();
    el.setSelectionRange(from, to);
    if (!document.execCommand('insertText', false, text)) {
      el.setRangeText(text, from, to, 'end');
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (caret !== undefined) el.setSelectionRange(caret, caret);
  }
  // opts: {code: ( gives (), - gives ->, ! gives !=, complete: Tab completes (completions), tex, indent, comments: # starts a comment}
  function typingAids(el, opts) {
    let auto = null;   // the caret just after an automatic _{, ->, != or = and new line: {kind, at}
    let menu = null;   // the Tab menu: {items (completions), i, from, to}
    const box = opts.complete ? $('hmenu') : null;
    const closeMenu = () => { if (!menu) return; menu = null; GHOST.pick = null; box.hidden = true; box.innerHTML = ''; ghostSync(); };
    const accept = () => { const m = menu; closeMenu(); take(m.items[m.i], m.from, m.to); };
    const take = (it, from, to) => put(el, it.ins, from, to, from + it.caret);
    function showMenu() {
      box.innerHTML = menu.items.map((w, i) => '<li role="option" id="hm' + i + '" aria-selected="' + (i === menu.i) + '" data-i="' + i + '">' + esc(w.label) + '</li>').join('');
      // below the caret's line (the menu is fixed: viewport coordinates)
      const line = el.value.slice(0, menu.from).split('\n').length, cs = getComputedStyle(el), r = el.getBoundingClientRect();
      const lh = parseFloat(cs.lineHeight) || 22;
      box.style.top = (r.top + (parseFloat(cs.paddingTop) || 0) + line * lh - el.scrollTop) + 'px';
      const pen = document.createElement('canvas').getContext('2d'); pen.font = cs.fontSize + ' ' + cs.fontFamily;
      const w = pen.measureText(el.value.slice(el.value.lastIndexOf('\n', menu.from - 1) + 1, menu.from)).width;
      box.style.left = (r.left + (parseFloat(cs.paddingLeft) || 0) + w - el.scrollLeft) + 'px';
      box.hidden = false;
      const on = box.querySelector('[aria-selected="true"]'); box.scrollTop = Math.max(0, on.offsetTop + on.offsetHeight - box.clientHeight);
      GHOST.pick = menu.items[menu.i]; ghostSync();
    }
    if (box) {
      box.addEventListener('mousedown', e => { const li = e.target.closest('li[data-i]'); e.preventDefault(); if (li && menu) { menu.i = +li.dataset.i; accept(); } });
      el.addEventListener('blur', closeMenu);
      el.addEventListener('input', closeMenu);
      el.addEventListener('scroll', closeMenu);
      window.addEventListener('scroll', e => { if (e.target !== box) closeMenu(); }, true);
      window.addEventListener('resize', closeMenu);
    }
    el.addEventListener('mousedown', () => { auto = null; closeMenu(); });
    el.addEventListener('keydown', e => {
      if (opts.code && e.key === '/' && (e.ctrlKey || e.metaKey) && !e.altKey && !e.isComposing) { e.preventDefault(); closeMenu(); auto = null; toggleComment(el); return; }
      if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
      if (menu) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          menu.i = (menu.i + (e.key === 'ArrowDown' ? 1 : menu.items.length - 1)) % menu.items.length;
          showMenu(); return;
        }
        if (e.key === 'Tab' || e.key === 'Enter') { e.preventDefault(); accept(); return; }
        if (e.key === 'Escape') { e.preventDefault(); closeMenu(); return; }
        closeMenu();
      }
      const a = auto; auto = null;
      let v = el.value, s = el.selectionStart;
      const t = el.selectionEnd, one = s === t;
      const lineStart = () => v.lastIndexOf('\n', s - 1) + 1;
      // a LaTeX command just before the caret, at a key that is not a letter
      if (opts.tex && one && (e.key === 'Tab' || e.key === 'Enter' || (e.key.length === 1 && !/[A-Za-z]/.test(e.key)))) {
        const before = v.slice(lineStart(), s);
        const mb = e.key === '}' && before.match(/\\mathbb\{([A-Za-z])$/);
        if (mb) { e.preventDefault(); put(el, bb(mb[1]), s - mb[0].length, v[s] === '}' ? s + 1 : s); return; }
        const m = before.match(/\\([A-Za-z]+)$/);
        if (m && TEX[m[1]] !== undefined) {
          put(el, TEX[m[1]], s - m[0].length, s);
          if (e.key === 'Tab') { e.preventDefault(); return; }
          v = el.value; s = el.selectionStart;
        }
      }
      if (!one) return;
      const ls = lineStart(), before = v.slice(ls, s), rest = v.slice(s, v.indexOf('\n', s) < 0 ? v.length : v.indexOf('\n', s));
      const code = !(opts.comments && before.includes('#'));
      if (e.key === '_' && code && rest[0] !== '{') { e.preventDefault(); put(el, '_{}', s, s, s + 2); auto = { kind: '_', at: s + 2 }; return; }
      if (e.key === '{' && a && a.kind === '_' && a.at === s && rest[0] === '}') { e.preventDefault(); auto = a; return; }
      if (e.key === '}' && rest[0] === '}') { e.preventDefault(); el.setSelectionRange(s + 1, s + 1); return; }
      if (opts.code && code && e.key === '(' && /^$|^[\s)}\],|]/.test(rest)) { e.preventDefault(); put(el, '()', s, s, s + 1); return; }
      if (opts.code && code && e.key === ')' && rest[0] === ')') { e.preventDefault(); el.setSelectionRange(s + 1, s + 1); return; }
      const two = opts.code && code ? { '-': '->', '!': '!=' }[e.key] : undefined;
      if (two && rest[0] !== two[1]) { e.preventDefault(); put(el, two, s, s); auto = { kind: two, at: s + 2 }; return; }
      if (a && a.at === s && (a.kind === '->' || a.kind === '!=') && e.key === a.kind[1]) { e.preventDefault(); return; }
      if (e.key === 'Backspace') {
        if (before.endsWith('_{') && rest[0] === '}') { e.preventDefault(); put(el, '', s - 2, s + 1); return; }
        if (opts.code && code && before.endsWith('(') && rest[0] === ')') { e.preventDefault(); put(el, '', s - 1, s + 1); return; }
        if (opts.code && code && /(->|!=)$/.test(before)) { e.preventDefault(); put(el, '', s - 2, s); return; }
      }
      if (opts.complete && e.key === 'Tab' && !e.shiftKey && (rest === '' || /^\s/.test(rest))) {
        const { typed, items } = completions(before, v);
        if (items.length === 1) { e.preventDefault(); take(items[0], s - typed, s); return; }
        if (items.length > 1) { e.preventDefault(); menu = { items, i: 0, from: s - typed, to: s }; showMenu(); return; }
      }
      if (opts.indent && !e.shiftKey) {
        const le = s + rest.length, below = v.slice(le + 1).split('\n')[0];
        // the = of an object or generator line, unless its lines are there already
        if (e.key === '=' && !rest.trim() && /^(object|generator)\s+[^=#]*$/.test(before) && !/^\s+\S/.test(below)) { e.preventDefault(); put(el, '=\n  ', s, le); auto = { kind: '=', at: s + 4 }; return; }
        if (a && a.kind === '=' && a.at === s && e.key === 'Enter') { e.preventDefault(); return; }
        if (a && a.kind === '=' && a.at === s && e.key === 'Backspace') { e.preventDefault(); put(el, '', s - 3, s); return; }
        if (e.key === 'Enter') {
          if (!(before + rest).trim()) { if (before + rest) { e.preventDefault(); put(el, '\n', ls, le); } return; }
          const next = before.replace(/#.*$/, '').trimEnd().endsWith('=') ? '  ' : before.match(/^[ \t]*/)[0];
          if (next) { e.preventDefault(); put(el, '\n' + next, s, s); }
        }
      }
    });
    if (opts.tex) el.addEventListener('paste', e => {
      const t = e.clipboardData && e.clipboardData.getData('text/plain');
      if (!t) return;
      const c = texAll(t);
      if (c !== t) { e.preventDefault(); put(el, c, el.selectionStart, el.selectionEnd); }
    });
  }
  typingAids($('dsl'), { code: true, complete: true, tex: true, indent: true, comments: true });
  typingAids($('calcIn'), {});   // the calculator's word: _ gives _{}

  // --------------------------------------------------------------- the example chips
  // one even row of chips, as in the model, in the order of the notes; dashed where the naive saturation takes long
  function renderChips() {
    $('examples').innerHTML = EXAMPLES.map(ex => '<button class="chip' + (ex.naiveTime ? ' heavy' : '') + '" type="button" data-id="' + esc(ex.id) + '" title="' +
      esc(ex.hover || ex.title || '') + '" aria-pressed="false">' + fmt(ex.label || ex.title || ex.id) + '</button>').join('');
  }
  $('examples').addEventListener('click', e => { const b = e.target.closest('.chip[data-id]'); if (b) openExample(b.dataset.id); });
  function openExample(id) {
    const ex = exById(id); if (!ex) return false;
    $('dsl').value = ex.dsl; syncGutter(true);
    loadText(ex.dsl); syncChips(); render();
    return true;
  }

  // ---------------------------------------------------------------- the dice and Clear
  const drawParams = () => ({ category: $('r-kind').value === 'cat', maxOrbits: +$('r-orbits').value, maxDim: +$('r-dim').value, minDim: Math.min(2, +$('r-dim').value),
    maxGens: +$('r-gens').value, maxSupport: +$('r-supp').value, pumpFreeGens: $('r-free').checked, tlFreeGens: $('r-free').checked });
  const hasRandom = () => typeof Random !== 'undefined' && Random && typeof Random.randomExample === 'function';
  function diceTitle() {
    if (!hasRandom()) return;
    $('r-draw').title = 'Random example (seed ' + ($('r-seed').value || 0) + ', ' + ($('r-kind').value === 'cat' ? 'category' : 'monoid') + ')';
  }
  if (!hasRandom()) { $('r-draw').disabled = true; $('r-draw').title = FIXTURE_MODE ? 'Random draws need the engine build' : 'not available in this build'; }
  $('r-seed').addEventListener('input', diceTitle);
  $('r-kind').addEventListener('change', diceTitle);
  $('r-draw').addEventListener('click', () => {
    if (!hasRandom()) return;
    let seed = +$('r-seed').value, tries = 0, ex = null;
    const Pm = drawParams();
    while (tries < 400) { let e = null; try { e = Random.randomExample(seed, Pm); } catch (err) { e = null; } seed++; tries++; if (e && e.built && !e.trivial && !e.genPump && !e.genTL) { ex = e; break; } }
    if (!ex) { S.drawMsg = 'no usable draw in 400 seeds'; render(); return; }
    $('r-seed').value = seed; diceTitle();
    $('dsl').value = ex.dsl; syncGutter(true);
    loadText(ex.dsl); syncChips(); render();
  });
  $('b-clear').addEventListener('click', () => {
    $('dsl').value = ''; syncGutter();
    naiveReset(); S.dsl = null; S.drawMsg = null;
    syncChips(); render();
  });

  // ------------------------------------------------------------------ state across reloads
  // {v, f: the Options fields, dsl: the text the panel holds, text: the box when it differs}; the run is not kept
  function snapshot() {
    const f = {};
    for (const id of FIELDS) { const el = $(id); if (el) f[id] = el.type === 'checkbox' ? el.checked : el.value; }
    const text = $('dsl').value;
    return { v: 1, f, dsl: S.dsl, text: textStale(text) || !S.dsl ? text : undefined };
  }
  function start(d) {
    d = d || {};
    if (d.f) for (const id of FIELDS) { const el = $(id); if (el && d.f[id] !== undefined) { if (el.type === 'checkbox') el.checked = !!d.f[id]; else el.value = d.f[id]; } }
    renderChips(); diceTitle();
    if (FIXTURE_MODE) $('refs').insertAdjacentHTML('beforeend', ' <span class="tag" title="Fixture build: the page without the engine modules, for testing the page; nothing is computed here.">fixture build</span>');
    // a restore puts the text back and runs nothing (the panel idle); so does the default example
    if (d.v === 1 && (typeof d.dsl === 'string' || typeof d.text === 'string')) {
      S.dsl = typeof d.dsl === 'string' && d.dsl ? d.dsl : null;
      // typed text comes back exactly as it was; the loaded text gets its final newline, as a chip gives it
      if (typeof d.text === 'string') { $('dsl').value = d.text; syncGutter(); } else { $('dsl').value = S.dsl || ''; syncGutter(true); }
      syncChips(); render();
    } else if (!openExample(DEFAULT_EX)) { if (EXAMPLES.length) openExample(EXAMPLES[0].id); else { syncGutter(); render(); } }
  }
  try { window.claude && window.claude.hot && window.claude.hot.snapshot && window.claude.hot.snapshot(snapshot); } catch (e) { /* no host */ }
  const hot = window.claude && window.claude.hot;
  if (hot && typeof hot.ready === 'function') hot.ready(start);
  else start((hot && hot.data) || {});
})();
