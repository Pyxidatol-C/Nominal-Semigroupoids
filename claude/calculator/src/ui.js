// ============================================================================
//  ui.js — the page (spec/round6.md).  On top, where the example comes from: the zoo (the languages of src/zoo.js,
//  each beside its bad twin, with the automata and sketches of src/draw.js, a slider for k and a word to follow), the
//  chips of Exiles.tex, or the dice with its settings.  Below, always the same two panels: the definition, and its naive
//  saturation (src/naive.js, in a worker).  A pick runs at once where the answer is known to be quick; an edited
//  definition runs by its chip » or Ctrl/Cmd+Enter, and ■ stops.  Nothing runs on open.
//  Explanations live in title attributes.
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
  const AUTO_MS = 4000;              // a run that a pick has started, and not the user's own », pauses after this time
  const FIELDS = ['r-kind', 'r-seed', 'r-orbits', 'r-dim', 'r-gens', 'r-supp', 'r-free'];
  const COMPUTING = new Set(['start', 'run', 'stopping']);
  // the chip's icons, 16 × 16 (round2.md §4.1)
  const ICON = {
    run: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3.5L7.5 8 3 12.5M8.5 3.5L13 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };
  const DEF4 = 'Let f : X → X, x ∈ X and S ⊇ supp X, and let f₁, f₂, … be independent copies of f over S. Then f exiles x over S if x f₁ = x, but x f f₁ ⋯ fₙ ≠ x for all n ≥ 0.';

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
  // One run for each thing that can be in the panels: the good language of the zoo and its twin (they run side by side), the
  // last example of Exiles.tex, the last random one, and the own definition.  NV is the run in the panels, and CALC its calculator.
  //   text: the text the run is about, set by a pick, a restore, and by every run; the box is stale when it differs from it
  //   no, gen: which run object it is, and how often it was reset
  //   kept: the entry under Own that holds the edits, and its text then (null: none)
  //   box, word: what the definition box and the calculator's input held when another run came into the panels
  //   state: idle, start (reading the definition), run, stopping, stopped, halted (ended by the grace timer), done, error
  // The time shown while computing is base + (now − t0): base adds the computed span at every pause.
  const blank = () => ({ w: null, dsl: null, state: 'idle', p: null, pAt: 0, t0: 0, goAt: 0, base: 0, levels: [], res: null, err: null, defErr: false, stopTimer: null, auto: false });
  let runN = 0;
  const newRun = id => ({ id, no: ++runN, gen: 0, text: null, src: null, name: '', box: '', word: '', drawMsg: null, kept: null,   // src: the text as it was picked, named name
    ...blank(),
    calc: { list: null, total: 0, names: [], kind: '', out: null, seq: 0, timer: null } });   // list: the orbits the worker kept (null: none)
  const RUNS = { good: newRun('good'), bad: newRun('bad'), exiles: newRun('exiles'), random: newRun('random'), own: newRun('own') };
  let NV = RUNS.good, CALC = NV.calc;
  const computing = r => COMPUTING.has(r.state);
  const textStale = txt => NV.text !== null && norm(txt) !== norm(NV.text);
  const EXAMPLES = typeof Examples !== 'undefined' && Array.isArray(Examples) ? Examples : [];
  const ZOO = typeof Zoo !== 'undefined' && typeof Draw !== 'undefined' ? Zoo.languages : [];
  const exById = id => EXAMPLES.find(e => e.id === id) || null;
  const exampleOf = text => { const t = norm(text); return t ? EXAMPLES.find(e => norm(e.dsl) === t) || null : null; };

  function naiveReset(r = NV) {
    if (r.w) r.w.terminate();
    clearTimeout(r.stopTimer); clearTimeout(r.calc.timer);
    r.gen++;
    Object.assign(r, blank());
    Object.assign(r.calc, { list: null, total: 0, names: [], kind: '', out: null, timer: null });
    if (r === NV) calcShow();
  }
  const heads = t => String(t || '').split('\n').map(l => l.trim()).filter(l => /^generator\b/.test(l)).join('\n');
  // The browser's Undo and Redo do not notice when the page puts another text into the box: a step of theirs to a text that
  // the box has not had since then is taken back.  had: those texts, by length and hash
  const PAST = { had: new Set(), was: '' };
  const textId = t => { let h = 0, g = 7; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); h = (Math.imul(h, 31) + c) | 0; g = (Math.imul(g, 131) ^ c) | 0; } return t.length + ' ' + h + ' ' + g; };
  const newText = () => { PAST.was = $('dsl').value; PAST.had = new Set([textId(PAST.was)]); };
  window.addEventListener('input', e => {
    const box = $('dsl'); if (e.target !== box) return;
    if (/^history/.test(e.inputType || '') && !PAST.had.has(textId(box.value))) { box.value = PAST.was; e.stopImmediatePropagation(); return; }
    PAST.was = box.value; PAST.had.add(textId(PAST.was));
  }, true);
  // a new definition for a run (a pick, a restore): idle; in the box, if the run is in the panels
  function loadText(r, txt, name = '') {
    keepEdit(r, txt); r.kept = null;
    if (heads(txt) !== heads(r.dsl || r.src)) { r.word = ''; if (r === NV) $('calcIn').value = ''; }   // (the calculator's word is in its generators)
    naiveReset(r); r.text = r.src = r.box = txt; r.name = name; r.drawMsg = null;
    if (r === NV) { $('dsl').value = txt; syncGutter(true); r.box = $('dsl').value; newText(); }
  }
  // another run into the panels
  function show(r) {
    if (r === NV) return;
    NV.box = $('dsl').value; NV.word = $('calcIn').value;
    NV = r; CALC = r.calc;
    $('dsl').value = r.box; newText(); LINT.marks = new Map(); LINT.text = null; syncGutter(); lintLater(0); $('dsl').closest('.lined').scrollTop = 0; $('calcIn').value = r.word;
    calcShow(); calcOut();
    if (CALC.list && r.word.trim()) calcEval();   // (typed, or the run made anew, while another one was here)
  }
  // a new run on txt; auto: started by a pick
  function naiveStart(r, txt, auto = false) {
    if (!HAS_NAIVE || !txt.trim() || computing(r)) return;
    naiveReset(r);
    r.text = txt; r.drawMsg = null;
    r.dsl = txt; r.state = 'start'; r.t0 = r.goAt = Date.now(); r.auto = auto;
    const g = r.gen;
    try { r.w = newWorker(m => { if (g === r.gen) onNaive(r, m); }); }
    catch (e) { r.w = null; r.state = 'error'; r.err = 'internal: the worker could not start: ' + (e.message || e); render(); return; }
    r.w.postMessage({ cmd: 'start', dsl: txt });
    render(); later(r);
  }
  function naiveResume(r) {
    if (r.state !== 'stopped' || !r.w) return;
    r.drawMsg = null; r.auto = false;
    r.state = 'run'; r.t0 = r.goAt = Date.now(); r.w.postMessage({ cmd: 'resume' });
    render(); later(r);
  }
  // ■ appears STOP_DELAY ms after a start or a resume: look again then
  const later = r => setTimeout(() => { if (computing(r)) render(); }, STOP_DELAY + 10);
  // ■: while it runs, pause it (the store stays, » goes on); while it reads the definition, end it (back to idle)
  function naiveStop(r) {
    if (r.state === 'start') { naiveReset(r); render(); return; }
    if (r.state !== 'run' || !r.w) return;
    r.state = 'stopping';
    r.w.postMessage({ cmd: 'stop' });
    clearTimeout(r.stopTimer);
    r.stopTimer = setTimeout(() => {
      if (r.state !== 'stopping') return;
      if (r.w) r.w.terminate();
      r.w = null; r.gen++; r.base += Date.now() - r.t0; r.state = 'halted';
      render();
    }, STOP_GRACE);
    render();
  }
  function onNaive(r, m) {
    switch (m.type) {
      case 'started': if (r.state === 'start') { r.state = 'run'; r.t0 = Date.now(); r.base = 0; } break;
      case 'progress': r.p = m.p || null; r.pAt = Date.now(); break;
      case 'level': if (m.row) r.levels.push(m.row); r.pAt = Date.now(); break;
      case 'paused':
        clearTimeout(r.stopTimer);
        if (r.state === 'stopping' || r.state === 'run') { r.base += Date.now() - r.t0; r.state = 'stopped'; }
        if (m.p && isNum(m.p.level)) r.p = m.p;
        break;
      case 'done':
        clearTimeout(r.stopTimer);
        r.res = m.r || { kind: 'error', reason: 'no result' };
        if (Array.isArray(r.res.levels)) r.levels = r.res.levels;
        r.state = 'done';
        // with an answer the worker keeps its store for the calculator; after a limit it is freed at once
        if (r.w && ['closed', 'exile'].includes(r.res.kind)) { r.calc.kind = r.res.kind; r.w.postMessage({ cmd: 'orbits' }); }
        else { if (r.w) r.w.terminate(); r.w = null; }
        break;
      case 'orbits':
        Object.assign(r.calc, { list: m.list || [], total: m.total || 0, names: m.names || [] });
        if (r === NV) { calcShow(); if ($('calcIn').value.trim()) calcEval(); }
        return;
      case 'rows': if (r === NV) calcRows(m.id, m.rows || []); return;
      case 'eval': if (m.seq === r.calc.seq) { r.calc.out = m; if (r === NV) calcOut(); } return;
      case 'error':
        clearTimeout(r.stopTimer);
        // the worker's start (reading and building the definition) says what is wrong with it; anything later is a bug
        r.err = m.message || 'error'; r.defErr = !/^internal: /.test(r.err); r.state = 'error';
        if (r.w) r.w.terminate();
        r.w = null;
        break;
      default: return;
    }
    if (r.auto && r.state === 'run' && nvNow(r) > AUTO_MS) naiveStop(r);
    scheduleRender();
  }
  let renderTimer = null;
  function scheduleRender() { if (!renderTimer) renderTimer = setTimeout(() => { renderTimer = null; render(); }, 100); }
  // the ticks: while it computes, the status line and the levels table follow these (the table on no other render)
  setInterval(() => { if (Object.values(RUNS).some(computing)) render(true); }, 250);

  // ---------------------------------------------------------------- the panel (round2.md §5.2, round3.md)
  const nvNow = r => r.base + (Date.now() - r.t0);
  // the level being computed (the one after the last complete level), the orbits and the tests so far
  function nvCur(r) {
    const last = r.levels.length ? r.levels[r.levels.length - 1] : null, p = r.p;
    const level = Math.max(p && isNum(p.level) ? p.level : 0, last ? last.n + 1 : 0);
    const orbits = Math.max(p && isNum(p.orbits) ? p.orbits : 0, last ? last.orbits : 0);
    const tests = p && isNum(p.tests) ? p.tests : r.levels.reduce((a, x) => a + (x.tests || 0), 0);
    return { level, orbits, tests };
  }
  // the recorded answer (examples.js, or known in zoo.js), when the run's text is an unedited example: {line, bad}
  function expectLine(run) {
    const res = run.res, ex = exampleOf(run.dsl), none = { line: '', bad: false };
    let fin, count, level;
    if (ex && ex.verdict) { fin = ex.verdict === 'closed'; count = ex.count; level = ex.level; }
    else {
      const z = (run.id === 'good' || run.id === 'bad') && ZOO.length && norm(run.dsl) === norm(zooText(run.id)) ? Zoo.known(Z.id, run.id === 'good', Z.k) : null;
      if (z === null) return none;
      fin = z > 0; count = z; level = -z;
    }
    const want = fin ? pl(count, 'orbit') : 'orbit-infinite, an exile at length ' + level;
    const agree = res.kind === 'closed' ? fin && res.orbits === count : !fin && (level === undefined || res.level === level);
    return agree ? { line: 'As expected for this example.', bad: false }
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
  function naiveView(run, stale, empty) {
    const st = run.state;
    const runT = 'Run the naive saturation until a verdict, or ■ (Ctrl+Enter in the box)';
    const emptyT = 'Pick an example or type a definition first';
    const msg = run.drawMsg && !COMPUTING.has(st) ? '<span class="late">' + esc(run.drawMsg) + '</span>' : null;
    if (st === 'idle') return { v: 'idle', icon: true, title: empty ? emptyT : runT, dis: empty, act: 'run', stat: msg || '', aria: 'Run the naive saturation', ann: '' };
    if (st === 'start') return { v: 'run', label: '…', title: 'Reading the definition', dis: true, stat: 'reading the definition… ' + secs1(Date.now() - run.t0), aria: 'Reading the definition', ann: 'Running the naive saturation' };
    if (st === 'stopping') return { v: 'run', label: '…', title: 'Stopping', dis: true, stat: 'stopping…', aria: 'Stopping', ann: null };
    // level · orbits · tested
    const at = (lv, orbits, tests) => 'level ' + N(lv) + ' · ' + plural(orbits, 'orbit') + ' · ' + N(tests) + ' tested';
    if (st === 'run') {
      const c = nvCur(run), now = Date.now(), lastAt = Math.max(run.pAt, run.t0);
      const late = now - lastAt > STALE_MS ? '<span class="late"> · no report for ' + secs1(now - lastAt) + '</span>' : '';
      return { v: 'run', label: '…', title: 'Running; ■ stops it', dis: true, stat: at(c.level, c.orbits, c.tests) + ' · ' + secs1(nvNow(run)) + late, aria: 'Running the naive saturation', ann: 'Running the naive saturation' };
    }
    if (st === 'stopped' || st === 'halted') {
      const c = nvCur(run), h = st === 'halted', fresh = stale || h;
      return { v: 'idle', icon: true, title: empty ? emptyT : stale ? runT : h ? 'Start again' : 'Go on from level ' + c.level, dis: empty, act: fresh ? 'run' : 'resume',
        stat: msg || 'stopped at ' + at(c.level, c.orbits, c.tests) + ' · ' + secs1(run.base) + (h ? ' · worker ended' : ''),
        aria: fresh ? 'Run the naive saturation' : 'Go on with the naive saturation', ann: 'Naive saturation stopped at level ' + c.level };
    }
    // an answer (or an error): after an edit of the box it stays, dimmed, and a click runs the new text
    const again = stale && !empty;
    const lead = again ? 'The definition was edited since: a click runs it (Ctrl+Enter).\n' : '';
    const againAria = 'Run the naive saturation on the edited definition';
    const r = run.res || {}, k = st === 'error' ? 'error' : r.kind;
    if (k === 'error' || !['closed', 'exile', 'open'].includes(k)) {
      const m = st === 'error' ? run.err : (r.reason || 'no result'), def = st === 'error' && run.defErr;
      const aria = def ? 'Naive saturation: the definition has an error' : 'Naive saturation: error';
      return { v: 'error', label: '!', cls: 'err', title: lead + m + (def ? '' : '\na bug in the page, not a verdict'), act: again ? 'run' : '', stat: msg || esc(m), statCls: msg ? '' : 'err',
        aria: again ? againAria : aria, ann: aria };
    }
    const time = runTime(r.ms || 0), lines = a => a.filter(Boolean).join('\n');
    if (k === 'closed') {
      const cmp = expectLine(run), lastN = r.levels && r.levels.length ? r.levels[r.levels.length - 1].n : r.level, L = lastN - 1;
      const by = L <= 0 ? 'by the identities alone' : 'by words of up to ' + pl(L, 'letter');
      const aria = 'Naive saturation: ' + pl(r.orbits, 'orbit');
      return { v: 'closed', label: pl(r.orbits, 'orbit') + (cmp.bad ? ' !' : ''), cls: 'yes', act: again ? 'run' : 'show',
        title: lead + lines(['⟨Σ⟩ is orbit-finite: ' + pl(r.orbits, 'orbit') + ', ' + by + ' (level ' + lastN + ' adds nothing).', cmp.line, time + ', of which ' + runTime(r.testMs || 0) + ' in tests for exiles.']),
        stat: msg || 'closed at level ' + N(lastN) + ' · ' + N(r.tests) + ' tested · ' + time, aria: again ? againAria : aria, ann: aria };
    }
    if (k === 'exile') {
      const cmp = expectLine(run), chk = nvChecks(r);
      const c = r.cert || {}, w = c.wordInput ? c.wordInput.head + (c.wordInput.len > 30 ? ' …' : '') : 'f';
      const aria = 'Naive saturation: ∞ orbits';
      return { v: k, label: '∞ orbits' + (cmp.bad || chk.failed ? ' !' : ''), cls: 'no', act: again ? 'run' : 'show',
        title: lead + lines(['⟨Σ⟩ is orbit-infinite (Lemma 6): f = ' + w + ' exiles x = ' + c.x + ' over S = ' + setStr(c.A || []) + ' (level ' + r.level + ').',
          chk.line, cmp.line, 'Definition 4. ' + DEF4]),
        stat: msg || 'found at ' + at(r.level, r.orbits, r.tests) + ' · ' + time, aria: again ? againAria : aria, ann: aria };
    }
    const aria = 'Naive saturation: not finished';
    return { v: 'open', label: 'open', cls: 'unk', act: again ? 'run' : 'show',
      title: lead + 'Not finished: ' + openReason(r.reason) + '. No exile among the ' + pl(r.tests, 'endomorphism') + ' tested.',
      stat: msg || at(r.level, r.orbits, r.tests) + ' · ' + time, aria: again ? againAria : aria, ann: aria };
  }

  // ---------------------------------------------------------------- the levels and the certificate
  // rows: the complete levels; part: the level in progress, or the one in which the run ended (an exile, a
  // limit), as a muted last row (null: none)
  function levelsTable(rows, part) {
    if (!rows.length) return '';
    const cols = part ? [...rows, part] : rows, td = (t, r) => '<' + t + ' class="num' + (r === part ? ' partial" title="' + esc(part.title) : '') + '">';
    const line = (name, get, t = 'td', title = '') => '<tr><th' + (title ? ' title="' + title + '"' : '') + '>' + name + '</th>' + cols.map(r => td(t, r) + N(get(r)) + '</' + t + '>').join('') + '</tr>';
    return '<div class="tablewrap" tabindex="0" role="region" aria-label="the levels"><table class="compact">' + line('level', r => r.n, 'th') + line('new', r => r.new) + line('orbits', r => r.orbits) + line('tested', r => r.tests || 0, 'td', 'endomorphisms tested') + '</table></div>';
  }
  function partialRow() {
    const r = NV.res, last = NV.levels.length ? NV.levels[NV.levels.length - 1] : null;
    if (!last) return null;
    let c = null, title = '';
    if (NV.state === 'done') {
      if (r && (r.kind === 'exile' || r.kind === 'open') && isNum(r.level) && isNum(r.orbits)) {
        c = { level: r.level, orbits: r.orbits, tests: isNum(r.tests) ? r.tests : 0 };
        title = r.kind === 'open' ? 'Level ' + r.level + ', not finished: the run stopped at a limit.' : 'Level ' + r.level + ', not finished: the exile was found here.';
      }
    } else if (NV.state !== 'idle' && NV.state !== 'error') {
      c = nvCur(NV);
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
  // the certificate in 3–4 lines: the label; f, x, x f, S, supp f; the word over the input; f's rows
  function certHTML(c) {
    if (!c) return '';
    const m = c.morph || {};
    const parts = [];
    if (m.src !== undefined) parts.push('f : ' + esc(m.src) + ' → ' + esc(m.tgt));
    if (c.x !== undefined) parts.push('x = ' + esc(c.x));
    if (c.xf !== undefined) parts.push('x f = ' + esc(c.xf));
    if (c.A) parts.push('S = ' + esc(setStr(c.A)));
    if (m.supp) parts.push('supp f = ' + esc(setStr(m.supp)));
    const rows = m.rows ? '<details class="rep"><summary><span class="w">f</span>' + (m.src !== undefined ? '<span class="ty"> : ' + esc(m.src) + ' → ' + esc(m.tgt) + '</span>' : '') +
      (m.supp ? '<span class="small">supp ' + esc(setStr(m.supp)) + '</span>' : '') + '</summary><div class="body">' + rulesHTML(m.rows) + '</div></details>' : '';
    return '<div class="cert"><div><span class="lbl">' + esc(c.label || 'exile') + '</span></div>' +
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
  // (not the attribute disabled, with which a button loses the focus)
  const dim = (b, on) => { if (on) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled'); };
  // a verdict chip and its ■, for the run r with the view X (naiveView)
  function showChip(chip, stop, r, X) {
    if (chip.dataset.v !== X.v) chip.dataset.v = X.v;
    if (X.icon) { if (!chip.querySelector('svg')) chip.innerHTML = ICON.run; }
    else if (chip.textContent !== X.label || chip.querySelector('svg')) chip.textContent = X.label;
    const cls = 'vchip' + (X.cls ? ' ' + X.cls : '');
    if (chip.className !== cls) chip.className = cls;
    if (chip.title !== X.title) chip.title = X.title;
    dim(chip, X.dis);
    chip.dataset.act = X.act || '';
    if (chip.getAttribute('aria-label') !== X.aria) chip.setAttribute('aria-label', X.aria);
    // ■: after STOP_DELAY ms of computing; disabled while stopping
    const nvRun = r.state === 'start' || r.state === 'run';
    const had = document.activeElement === stop;
    stop.hidden = !((nvRun && Date.now() - r.goAt >= STOP_DELAY) || r.state === 'stopping');
    if (had && stop.hidden) chip.focus();
    dim(stop, !nvRun);
  }
  let bodyKey = null;
  // tick: called by the 250 ms ticks (while it computes, only they rebuild the levels table)
  function render(tick) {
    clearTimeout(renderTimer); renderTimer = null;
    if (!HAS_NAIVE) return;
    const txt = $('dsl').value, empty = !txt.trim(), stale = textStale(txt);
    const X = naiveView(NV, stale, empty);
    const panel = $('satPanel'), stat = $('satStat');
    showChip($('satChip'), $('satStop'), NV, X);
    if (TAB === 'zoo') plateChips();
    const ds = NV.state === 'done' || NV.state === 'error' ? X.v : NV.state;
    if (panel.dataset.state !== ds) panel.dataset.state = ds;
    panel.classList.toggle('stale', stale);
    panel.classList.toggle('dup', TAB === 'zoo' && ZOO.length > 0 && !empty && !stale && norm(txt) === norm(zooText(Z.v)));
    if (stat.__h !== X.stat) { stat.innerHTML = X.stat; stat.__h = X.stat; }
    const scls = 'nstat' + (X.statCls ? ' ' + X.statCls : '');
    if (stat.className !== scls) stat.className = scls;
    // the live region: the changes of state only (running, stopped, the answer), never the ticking status line
    if (X.ann !== null && $('nvLive').textContent !== X.ann) $('nvLive').textContent = X.ann;
    // the levels table once level 0 is in, filled in as levels end, then the certificate of an exile; while it
    // computes only the ticks rebuild it, and a new run, a pause or an answer at once
    const r = NV.res, hasCert = NV.state === 'done' && !!r && r.kind === 'exile' && !!r.cert;
    const part = partialRow();
    const key = NV.no + '.' + NV.gen + ':' + NV.levels.length + ':' + hasCert + ':' + (part ? [part.n, part.new, part.orbits, part.tests, part.title].join(',') : '');
    const newRun = bodyKey === null || bodyKey.split(':')[0] !== NV.no + '.' + NV.gen;
    if (key !== bodyKey && (tick === true || newRun || !computing(NV))) {
      bodyKey = key;
      copyTexts.clear();
      const more = $('satMore');
      more.innerHTML = levelsTable(NV.levels, part) + (hasCert ? certHTML(r.cert) + '<p class="small">level ' + N(r.level) + ' · ' + nvChecks(r).short + '</p>' : '');
      more.hidden = !NV.levels.length;
    }
  }
  // ---------------------------------------------------------------- the calculator (round 4)
  // After a run with an answer (N orbits, or an exile) the worker keeps its store (Naive.calculator): a word typed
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
    if (!HAS_NAIVE || chip.hasAttribute('aria-disabled')) return false;
    const act = chip.dataset.act;
    if (act === 'run') naiveStart(NV, $('dsl').value);
    else if (act === 'resume') naiveResume(NV);
    else if (act === 'show') { const d = $('satMore'); if (!d.hidden) d.scrollIntoView({ block: 'nearest' }); }
    return act === 'run' || act === 'resume';
  }
  if (HAS_NAIVE) {
    $('satChip').addEventListener('click', chipClick);
    $('satStop').addEventListener('click', () => naiveStop(NV));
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
  // walked: the box was entered with the Tab key, or Escape was pressed in it: until something is typed, Tab goes on to
  // what comes next on the page
  const GHOST = { pick: null, shown: '', walked: false };
  {
    let key = null;   // the key pressed last, if nothing was pointed at since
    document.addEventListener('keydown', e => { key = e.key; }, true);
    document.addEventListener('pointerdown', () => { key = null; GHOST.walked = false; }, true);
    $('dsl').addEventListener('focus', () => { GHOST.walked = key === 'Tab'; });
    $('dsl').addEventListener('keydown', e => { if (e.key === 'Escape') GHOST.walked = true; else if (!['Tab', 'Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) GHOST.walked = false; }, true);
  }
  function ghost() {
    const ta = $('dsl'), s = ta.selectionStart;
    if (document.activeElement !== ta || s !== ta.selectionEnd || GHOST.walked) return null;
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
    bands();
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
  window.addEventListener('scroll', e => { if (!TIP.el || e.target.contains(TIP.el)) tipOff(); }, true);
  $('dsl').addEventListener('input', tipOff);
  // Every title on the page shows in that box too, soon after the pointer enters (the browser's own tooltip waits for a
  // pointer at rest, and at times does not come), at keyboard focus, or at a tap, but not on a button that does something else. The title is taken
  // off its element while the pointer is there, so that the browser shows none of its own, and put back after.
  const TIP = { el: null, text: '', timer: null };
  const tipWatch = new MutationObserver(() => {   // a title changed meanwhile (the chip's, as a run goes on)
    const t = TIP.el && TIP.el.getAttribute('title');
    if (t) { TIP.text = t; TIP.el.removeAttribute('title'); if (!$('gtip').hidden) tipAt(); }
  });
  function tipAt() {
    if (!TIP.el || !TIP.el.isConnected || !TIP.text) return;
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
  document.addEventListener('pointerover', e => { const el = titled(e.target); tipEnter(e.pointerType === 'touch' && el && el.closest('button:not(.pname)') ? null : el); });
  // a title that comes and goes (the word's)
  function setTitle(el, t) { if (t) el.title = t; else if (el !== TIP.el) el.removeAttribute('title'); else { TIP.text = ''; tipOff(); } }
  document.documentElement.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') tipLeave(); });
  document.addEventListener('focusin', e => { if (e.target.matches(':focus-visible') && e.target.getAttribute('title')) tipEnter(e.target); });
  document.addEventListener('focusout', e => { if (e.target === TIP.el) tipLeave(); });
  document.addEventListener('click', e => { if (TIP.el && TIP.el.closest('button:not(.pname)') && TIP.el.contains(e.target)) { clearTimeout(TIP.timer); tipOff(); } });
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
  // behind the text: the lines in which the language and its twin differ, and those of the arrow under the pointer
  let LIT = [];
  function bands() { const row = c => n => '<i' + c + ' style="top:' + (8 + 22 * (n - 1)) + 'px"></i>'; $('lit').innerHTML = twinLines().map(row(' class="diff"')).join('') + LIT.map(row('')).join(''); }
  // the chip whose example is in the box (the model's syncChips)
  function syncChips() {
    const t = norm($('dsl').value);
    for (const b of document.querySelectorAll('#examples .chip')) {
      const ex = exById(b.dataset.id); const on = !!ex && t !== '' && norm(ex.dsl) === t;
      b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on);
    }
  }
  $('dsl').addEventListener('input', () => { NV.drawMsg = null; if (NV === RUNS.own) ownInput(); syncGutter(); syncChips(); titles(); render(); });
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
  // \alpha, \mathbb{A}, …) becomes its sign at the next key that is not a letter, Tab included, and in pasted text.  In the
  // calculator's word a space leaves the braces.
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
        if (e.key === 'Escape') { e.preventDefault(); closeMenu(); ghostSync(); return; }
        closeMenu();
      }
      if (opts.complete && e.key === 'Tab' && GHOST.walked) return;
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
      if (e.key === ' ' && !opts.code && rest[0] === '}' && /_\{[^{}]*[^{},\s]$/.test(before)) { e.preventDefault(); put(el, ' ', s + 1, s + 1); return; }   // (the calculator: on to the next letter)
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

  // --------------------------------------------------------------- where the example comes from: the tabs
  const TABS = ['zoo', 'exiles', 'random', 'own'];
  let TAB = 'zoo';
  // the run that a tab puts into the panels
  const runOf = tab => tab === 'zoo' ? RUNS[Z.v] : RUNS[tab];
  const SYN = { own: null, rest: false };   // whether the syntax is open, for Own (null: not opened yet) and for the rest
  function openTab(tab, focus) {
    SYN[TAB === 'own' ? 'own' : 'rest'] = $('syntax').open;
    TAB = tab; document.querySelector('main').dataset.tab = tab;
    for (const t of TABS) { const b = $('tab-' + t), on = t === tab; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $('v-' + t).hidden = !on; if (on && focus) b.focus(); }
    // the first random example is drawn (not run) when its tab is first opened
    if (tab === 'random' && RUNS.random.text === null && !RUNS.random.box) draw(false);
    if (tab === 'own') { for (const r of Object.values(RUNS)) keepEdit(r, ''); renderOwn(); }
    $('syntax').open = tab !== 'own' ? SYN.rest : SYN.own === null ? !OWN.list[OWN.i].text.trim() : SYN.own;
    show(runOf(tab));
    syncChips(); titles(); render();
  }
  for (const t of TABS) $('tab-' + t).addEventListener('click', () => openTab(t));
  document.querySelector('.tabs').addEventListener('keydown', e => {
    const i = TABS.indexOf(TAB), n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: TABS.length - 1 }[e.key];
    if (n !== undefined) { e.preventDefault(); openTab(TABS[(n + TABS.length) % TABS.length], true); }
  });
  // the lines of the definition in the box that are not in that of the other twin, if they are few
  function twinLines() {
    if (TAB !== 'zoo' || !ZOO.length || !zooText('bad') || norm($('dsl').value) !== norm(zooText(Z.v))) return [];
    // a rule counts with its generator
    const under = t => { let g = ''; return t.split('\n').map(l => { const w = l.trim().split(/\s+/); if (/^(orbit|object|generator)$/.test(w[0])) { g = w.slice(0, 2).join(' '); return w.join(' '); } return w[0] && g + '\n' + w.join(' '); }); };
    // … and a state is the same under another name
    const byKey = v => { const m = new Map(diagram(Z.id, v, Z.k).nodes.map(n => [n.name, n.key])); return l => l.replace(/[A-Za-z][A-Za-z0-9]*/g, w => m.has(w) ? '«' + m.get(w) + '»' : w); };
    const w = Z.v === 'bad' ? 'good' : 'bad', other = under(zooText(w)).filter(Boolean), has = new Set(other), same = new Set(other.map(byKey(w))), key = byKey(Z.v), L = under($('dsl').value), out = [];
    L.forEach((l, i) => { if (l && !has.has(l) && !same.has(key(l))) out.push(i + 1); });
    return out.length * 2 > L.length ? [] : out;
  }
  // the title of the definition: what is in the box, if it is as it was picked
  function titles() {
    const edited = isEdited(NV), n = NV === RUNS.own ? ownName(OWN.i) : NV.name, t = !n ? 'Definition' : n + (edited ? ', edited' : '');
    if ($('defTitle').__t !== t) { $('defTitle').innerHTML = fmt(t); $('defTitle').__t = t; }
    $('b-undo').hidden = !edited; $('b-clear').hidden = NV !== RUNS.own;
  }
  // the text of a run's box, and whether it is an edited example
  const boxOf = r => r === NV ? $('dsl').value : r.box;
  const isEdited = r => r !== RUNS.own && r.src !== null && norm(boxOf(r)) !== norm(r.src);

  // --------------------------------------------------------------- own definitions
  // list: {name, text}, at least one; i: the one in the box.  An edited example is kept here when
  // another text replaces it, and is listed as soon as the tab is opened
  const OWN = { list: [{ name: '', text: '' }], i: 0 };
  const ownName = i => OWN.list[i].name || (OWN.list.length > 1 ? 'own ' + (1 + OWN.list.slice(0, i).filter(o => !o.name).length) : '');
  function ownInput() {
    const o = OWN.list[OWN.i]; o.text = $('dsl').value;
    if (o.was && norm(o.text) === norm(o.was.text)) { o.name = o.was.name; o.was = null; renderOwn(); }
  }
  // (txt: the text that comes; or '' when the tab Own is opened, while the example keeps its edits)
  function keepEdit(r, txt) {
    const t = boxOf(r); if (!isEdited(r) || !t.trim() || norm(t) === norm(txt)) return;
    const k = r.kept, o = k && k.o; if (k && k.t === t) return;   // listed already (and cleared or changed there since, perhaps)
    const same = OWN.list.find(o => norm(o.text) === norm(t)); if (same) { r.kept = { o: same, t }; return; }
    // the edits went on: the same entry, unless something was done with it
    if (o && OWN.list.includes(o) && o.text === k.t && !(o === OWN.list[OWN.i] && RUNS.own.state !== 'idle')) { o.text = k.t = t; return; }
    if (OWN.list.length === 1 && !OWN.list[0].text.trim()) OWN.list = [];
    let name = r.name + ', edited'; for (let n = 2; OWN.list.some(o => o.name === name); n++) name = r.name + ', edited ' + n;
    OWN.list.push({ name, text: t }); r.kept = { o: OWN.list[OWN.list.length - 1], t };
    OWN.i = Math.min(OWN.i, OWN.list.length - 1);
  }
  function renderOwn() {
    const at = OWN.list[OWN.i]; OWN.list = OWN.list.filter(o => o === at || o.text.trim()); OWN.i = OWN.list.indexOf(at);
    if (norm(boxOf(RUNS.own)) !== norm(at.text) || RUNS.own.src === null) loadText(RUNS.own, at.text);
    $('own').innerHTML = (OWN.list.length > 1 || at.name ? OWN.list.map((o, i) => '<button class="chip' + (i === OWN.i ? ' sel' : '') + '" type="button" data-i="' + i + '" aria-pressed="' + (i === OWN.i) + '">' + fmt(ownName(i)) + '</button>').join('') : '') +
      '<button class="chip" type="button" data-i="new" title="A new definition" aria-label="A new definition">+</button>';
  }
  $('own').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    if (b.dataset.i === 'new') { if (OWN.list[OWN.i].text.trim()) { OWN.list.push({ name: '', text: '' }); OWN.i = OWN.list.length - 1; } } else OWN.i = +b.dataset.i;
    renderOwn(); titles(); render();
    if (b.dataset.i === 'new') $('dsl').focus(); else { ($('own').querySelector('.sel') || $('dsl')).focus(); if (RUNS.own.state === 'idle') naiveStart(RUNS.own, $('dsl').value, true); }
  });

  // --------------------------------------------------------------- the example chips of Exiles.tex
  function renderChips() {
    $('examples').innerHTML = EXAMPLES.map(ex => '<button class="chip" type="button" data-id="' + esc(ex.id) + '" title="' + esc(ex.hover || '') + '" aria-pressed="false">' + fmt(ex.label || ex.id) + '</button>').join('');
  }
  $('examples').addEventListener('click', e => { const b = e.target.closest('.chip[data-id]'); if (b) openExample(b.dataset.id, true); });
  function openExample(id, run) {
    const ex = exById(id), r = RUNS.exiles; if (!ex) return false;
    if (run && r.text === ex.dsl && r === NV && !textStale($('dsl').value) && r.state !== 'idle') return true;   // it is there already
    loadText(r, ex.dsl, ex.label);
    if (run) naiveStart(r, ex.dsl, true);
    if (TAB === 'exiles') { syncChips(); titles(); render(); }
    return true;
  }

  // --------------------------------------------------------------- the zoo
  // Z: the language, k, the half that is in the panels (v) and the one chosen last (want; a twin without an automaton
  // cannot be in the panels), the word (null: the example word of the language for this k); the last draw: its seed and settings
  const Z = { id: 'tunnel', k: 2, v: 'good', want: 'good', word: null, seed: null, dice: null };
  const zooCache = new Map();   // the diagrams (null: no automaton), by language, twin and k, and their drawings
  function diagram(id, v, k) {
    const L = Zoo.byId(id), key = id + ' ' + v + ' ' + (L[v] && L[v].length ? k : '');
    if (!zooCache.has(key)) zooCache.set(key, L[v] ? Zoo.diagram(id, v === 'good', k) : null);
    return zooCache.get(key);
  }
  // the drawing of an automaton, next to that of its twin (null: too large)
  function picture(id, v, k) {
    const key = 'pair ' + id + ' ' + k, n = Zoo.byId(id).name;
    if (!zooCache.has(key)) zooCache.set(key, Draw.pair(diagram(id, 'good', k), diagram(id, 'bad', k), [n + ': the automaton', n + ', the twin: the automaton']));
    return zooCache.get(key)[v === 'good' ? 0 : 1];
  }
  // the arrows of an automaton that its twin has not, for a drawing of only a part of it
  function changedIn(id, v, k) {
    const key = 'changes ' + id + ' ' + k;
    if (!zooCache.has(key)) { const g = diagram(id, 'good', k), b = diagram(id, 'bad', k), c = [Draw.changes(b, g), Draw.changes(g, b)]; zooCache.set(key, c[0] && c[1] ? c : [new Set(), new Set()]); }
    return zooCache.get(key)[v === 'good' ? 0 : 1];
  }
  const zooText = v => { const d = diagram(Z.id, v, Z.k); return d ? d.dsl : ''; };
  const say = (x, k) => typeof x === 'function' ? x(k) : x;
  const sayAnswer = a => a === null ? 'not counted here: this takes long' : a > 0 ? pl(a, 'orbit') : '∞ orbits';
  const zooWord = () => Z.word === null ? Zoo.byId(Z.id).word(Z.k) : Z.word;
  // the known answer of a half; a twin without an automaton counts as orbit-infinite (its title says why)
  const answer = (v, k) => { const L = Zoo.byId(Z.id); return L[v] ? Zoo.known(Z.id, v === 'good', k) : -1; };

  function renderLangs() {
    $('z-langs').innerHTML = ZOO.map(L => '<button class="lang' + (L.n === 13 ? ' gap' : '') + '" type="button" role="radio" data-id="' + L.id + '" title="Zoo.tex, Language ' + L.n + '" aria-checked="false" tabindex="-1"><span class="n">' + L.n + '</span>' + esc(L.name) + '</button>').join('');
  }
  // the slider for k: its numbers, with a red bar where the twin is bad; the input is for the keyboard and screen readers
  function renderK() {
    const L = Zoo.byId(Z.id), box = $('z-kbox');
    box.hidden = !L.k; $('z-twins').style.setProperty('--n', L.k ? L.k[1] - L.k[0] + 1 : 0); $('z-twins').classList.toggle('nok', !L.k);
    if (!L.k) { box.innerHTML = ''; return; }
    const ks = []; for (let k = L.k[0]; k <= L.k[1]; k++) ks.push(k);
    box.innerHTML = '<label for="z-k">k</label><div class="ks"><input type="range" id="z-k" min="' + L.k[0] + '" max="' + L.k[1] + '" step="1" value="' + Z.k + '">' +
      ks.map(k => '<span class="tick' + (answer('bad', k) < 0 ? ' bad' : '') + '" data-k="' + k + '" title="' + esc('k = ' + k + '\ngood: ' + sayAnswer(answer('good', k)) + '\ntwin: ' + sayAnswer(answer('bad', k))) + '">' + k + '</span>').join('') + '</div>';
    $('z-k').addEventListener('input', e => setK(+e.target.value));
    markK();
  }
  function markK() {
    for (const x of $('z-kbox').querySelectorAll('[data-k]')) x.classList.toggle('on', +x.dataset.k === Z.k);
    const i = $('z-k'); if (i) { i.value = Z.k; i.setAttribute('aria-valuetext', 'k = ' + Z.k + ': good ' + sayAnswer(answer('good', Z.k)) + ', twin ' + sayAnswer(answer('bad', Z.k))); }
  }
  // the pointer: a press on a number, or a drag along them
  {
    let on = false;
    const to = e => { const ks = $('z-kbox').querySelector('.ks'), b = ks.getBoundingClientRect(), L = Zoo.byId(Z.id), n = L.k[1] - L.k[0]; setK(L.k[0] + Math.max(0, Math.min(n, Math.floor((e.clientX - b.left) / b.width * (n + 1))))); };
    $('z-kbox').addEventListener('pointerdown', e => { if (e.button || !e.target.closest('.ks')) return; e.preventDefault(); on = true; try { $('z-kbox').setPointerCapture(e.pointerId); } catch (x) { /* a synthetic event */ } to(e); $('z-k').focus({ preventScroll: true }); });
    $('z-kbox').addEventListener('pointermove', e => { if (on) to(e); });
    for (const t of ['pointerup', 'pointercancel']) $('z-kbox').addEventListener(t, () => { on = false; });
  }

  // some words that are in the language, and some that are not; yellow: the twin says the opposite.  A click reads one
  function examples(v) {
    const E = Zoo.examples(Z.id, Z.k), line = (is, name, title) => '<dt class="' + name + '" title="' + title + '">' + name + '</dt><dd>' +
      E.filter(e => e[v] === is).map(e => '<button class="exw' + (e.good !== e.bad ? ' dif' : '') + '" type="button" data-w="' + esc(e.text) + '" aria-pressed="false">' + esc(e.text) + '</button>').join('') + '</dd>';
    return '<dl class="exs">' + line(true, 'yes', 'words in the language') + line(false, 'no', 'words that are not in it') + '</dl>';
  }
  // one half of the plate: the name (its title says why), the answer, the definition, the automaton and the sketch
  function renderPlate(v) {
    const L = Zoo.byId(Z.id), d = diagram(Z.id, v, Z.k), el = $('p-' + v), good = v === 'good';
    el.classList.toggle('none', !d);
    const why = good ? say(L.why, Z.k) : (L.badFrom ? 'Bad for k ≥ ' + L.badFrom + '. ' : '') + 'Swaps: ' + L.swaps + '. Replacing any one bᵢ by c, wherever it occurs, changes whether the word is in the language.' + (d ? '' : ' There is not even an automaton.');
    const text = say(good ? L.text : L.twin, Z.k), mark = L.mark && L.mark[good ? 0 : 1], p = d && picture(Z.id, v, Z.k);
    el.innerHTML = '<div class="head"><button class="pname" type="button" aria-pressed="false" title="' + esc(why) + '">' + (good ? 'good' : 'twin') + '</button>' +
      (d ? '<button class="arrow stop" type="button" title="Stop: the levels so far stay" aria-label="Stop" hidden>' + $('satStop').innerHTML + '</button><button class="vchip" type="button" data-v="idle" aria-label="Run the naive saturation">' + ICON.run + '</button>'
        : '<span class="vchip flat" title="' + esc(why) + '" tabindex="0">no DOFA</span>') + '</div>' +
      '<div class="say"><div class="def"><p>' + (mark ? esc(text).replace(esc(mark), '<mark>' + esc(mark) + '</mark>') : esc(text)).replace(/_([^_]+)_/g, '<var>$1</var>') + '</p>' + examples(v) + '</div><div class="fig sk"></div></div>' +
      '<div class="fig auto">' + (p ? p.svg : '') + (d ? '' : '<p class="swaps" title="The swaps: replacing any one bᵢ by c changes whether the word is in the language.">' + esc(L.swaps) + '</p>') + '</div>';
  }
  // the word: its state in both automata, the arrows that leave it, the sketches, whether it is in the language
  function renderWord() {
    const text = zooWord(), inp = $('z-word'), w = Zoo.read(Z.id, text);
    if (inp.value !== text) inp.value = text;
    const not = w.bad < 0 ? '' : 'Not a word: ' + Zoo.form(Z.id) + '.';
    inp.setAttribute('aria-invalid', !!not); setTitle(inp, not);
    dim($('z-back'), !text);
    const plain = w.bad < 0 ? Zoo.write(Z.id, w.letters) : null;
    for (const b of $('z-twins').querySelectorAll('.exw')) b.setAttribute('aria-pressed', b.dataset.w === plain);
    for (const v of ['good', 'bad']) {
      const el = $('p-' + v), d = diagram(Z.id, v, Z.k), good = v === 'good', run = Zoo.run(Z.id, good, Z.k, w.letters), box = r => d ? d.nodes.findIndex(n => n.key === r.key) : -1, at = box(run);
      const sk = Draw.sketch(Z.id, good, Z.k, w.letters, run);
      el.querySelector('.sk').innerHTML = (sk ? sk.svg : '') + (not ? '<span class="mem" title="' + esc(not) + '">–</span>' : '<span class="mem ' + (run.member ? 'yes' : 'no') + '" title="' + (run.member ? 'The word is in the language.' : run.dead >= 0 ? 'The word is not in the language, whatever comes next.' : 'The word is not in the language.') + '">' + (run.member ? '∈' : '∉') + '</span>');
      if (!d) continue;
      if (!picture(Z.id, v, Z.k)) {   // too large to draw: the state that the word reaches, its arrows, and the state before
        // (a word that is out already: the last state that it was in)
        const live = at < 0 ? w.letters.slice(0, Math.max(0, run.dead)) : w.letters, on = at < 0 ? box(Zoo.run(Z.id, good, Z.k, live)) : at, was = live.length ? box(Zoo.run(Z.id, good, Z.k, live.slice(0, -1))) : -1, fig = el.querySelector('.auto');
        const part = Draw.around(d, on, was === on ? -1 : d.arrows.findIndex(a => a.from === was && a.to === on)), hot = changedIn(Z.id, v, Z.k);
        fig.innerHTML = Draw.dofa(part, { changed: new Set(part.arrows.flatMap((a, i) => hot.has(a.id) ? [i] : [])), label: 'the automaton around the state of the word' }).svg +
          '<span class="many" title="Too many to draw all: only the state of the word, and its arrows.">' + pl(d.orbits, 'orbit') + ' of states</span>';
      }
      el.querySelectorAll('.d-n').forEach(g => g.classList.toggle('d-here', +g.dataset.n === at));
      el.querySelectorAll('.d-a').forEach(g => g.classList.toggle('d-live', d.arrows[+g.dataset.a].from === at && !g.classList.contains('d-past')));
    }
    markExile();
  }
  // the states x and x f of an exile's certificate, in its automaton
  function markExile() {
    for (const v of ['good', 'bad']) {
      const d = diagram(Z.id, v, Z.k), r = RUNS[v], c = d && r.state === 'done' && r.res && r.res.kind === 'exile' && r.res.cert && norm(r.dsl) === norm(d.dsl) ? r.res.cert : null, name = x => x === undefined ? '' : String(x).split(/[({]/)[0], x = c ? name(c.x) : '', y = c ? name(c.xf) : '';
      $('p-' + v).querySelectorAll('.d-n').forEach(g => {
        const n = d && d.nodes[+g.dataset.n].name, tag = !c ? '' : [n === x ? 'x' : '', n === y ? 'x f' : ''].filter(Boolean).join(', '), t = g.querySelector('.d-tag');
        g.classList.toggle('d-exiled', !!c && n === x); g.classList.toggle('d-gone', !!c && n === y && n !== x);
        if (t.textContent !== tag) t.textContent = tag;
      });
    }
  }
  function setWord(text) { Z.word = text; renderWord(); }
  $('z-word').addEventListener('input', e => setWord(e.target.value));
  $('z-back').addEventListener('click', () => { const w = Zoo.read(Z.id, zooWord()); setWord(Zoo.write(Z.id, w.bad >= 0 ? w.letters : w.letters.slice(0, -1))); });

  // the shortest word that leads to a box, as the names in the boxes say
  function wordTo(d, target) {
    const from = d.nodes.map(() => null); from[0] = [];
    for (let i = 0, q = [0]; i < q.length; i++) for (const a of d.arrows) if (a.from === q[i] && !from[a.to]) { from[a.to] = [...from[a.from], a]; q.push(a.to); }
    let w = [];
    for (const a of from[target] || []) w = [...w, Zoo.concrete(a.labels[0], d.nodes[a.from].names, Zoo.run(Z.id, d === diagram(Z.id, 'good', Z.k), Z.k, w).t, w.flatMap(x => x.t))];
    return w;
  }
  $('z-twins').addEventListener('click', e => {
    const el = e.target.closest('.plate'); if (!el) return;
    const v = el.dataset.v, d = diagram(Z.id, v, Z.k), arrow = e.target.closest('.d-a'), node = e.target.closest('.d-n'), ex = e.target.closest('.exw');
    if (ex) setWord(ex.dataset.w);
    else if (arrow) {
      // from the state of the word, or else from the shortest word to where the arrow starts
      const a = d.arrows[+arrow.dataset.a], now = Zoo.read(Z.id, zooWord()).letters, w = arrow.classList.contains('d-live') ? now : wordTo(d, a.from);
      setWord(Zoo.write(Z.id, [...w, Zoo.concrete(a.labels[0], d.nodes[a.from].names, Zoo.run(Z.id, v === 'good', Z.k, w).t, w.flatMap(x => x.t))]));
    } else if (node) setWord(Zoo.write(Z.id, wordTo(d, +node.dataset.n)));
    else if (e.target.closest('.stop')) naiveStop(RUNS[v]);
    else if (e.target.closest('button.vchip')) {
      const act = e.target.closest('button.vchip').dataset.act;
      setTwin(Z.want = v);
      if (act === 'run') { if (textStale($('dsl').value) || norm(NV.text) !== norm(zooText(v))) loadText(NV, zooText(v), zooName(v)); naiveStart(NV, zooText(v)); titles(); }
      else if (act === 'resume') naiveResume(NV);
      else if (!$('satMore').hidden) $('satPanel').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } else if (d && (e.target.closest('.pname') || !String(getSelection()))) setTwin(Z.want = v);   // (not after a drag over the text)
  });
  // an arrow of the automaton in the panels and the rules that it comes from: the pointer on one marks the other
  const inBox = v => TAB === 'zoo' && v === Z.v && norm($('dsl').value) === norm(zooText(v)) ? diagram(Z.id, v, Z.k) : null;
  // the lines of the box, by those of the zoo's definition: the box may have other blank lines
  const boxLines = () => { const full = t => t.split('\n').flatMap((l, i) => l.trim() ? [i + 1] : []), a = full(zooText(Z.v)), b = full($('dsl').value); return new Map(a.map((n, i) => [n, b[i]])); };
  function light(lines, arrows) {
    const box = $('dsl').closest('.lined');
    LIT = lines; bands();
    if (lines.length && !arrows) { const y = 8 + 22 * (lines[0] - 1); if (y < box.scrollTop || y + 30 > box.scrollTop + box.clientHeight) box.scrollTop = y - 44; }
    for (const g of $('z-twins').querySelectorAll('.d-a')) g.classList.toggle('d-lit', !!arrows && g.closest('.plate').dataset.v === Z.v && arrows.includes(+g.dataset.a));
  }
  $('z-twins').addEventListener('mouseover', e => {
    const g = e.target.closest('.d-a'), d = g && inBox(g.closest('.plate').dataset.v);
    const at = d && boxLines();
    light(d ? d.arrows[+g.dataset.a].lines.map(n => at.get(n)) : [], null);
  });
  $('z-twins').addEventListener('mouseleave', () => light([], null));
  $('dsl').addEventListener('mousemove', e => {
    const d = inBox(Z.v); if (!d) return;
    const n = Math.floor((e.clientY - $('dsl').getBoundingClientRect().top - 8) / 22) + 1, at = boxLines(), on = d.arrows.map((a, i) => a.lines.some(l => at.get(l) === n) ? i : -1).filter(i => i >= 0);
    light(on.length ? [n] : [], on);
  });
  $('dsl').addEventListener('mouseleave', () => light([], null));
  $('dsl').addEventListener('input', () => light([], null));
  function setTwin(v) {
    if (!Zoo.byId(Z.id)[v]) return;
    Z.v = v;
    for (const w of ['good', 'bad']) { $('p-' + w).classList.toggle('sel', w === v); const b = $('p-' + w).querySelector('.pname'); if (b) { b.setAttribute('aria-pressed', w === v); b.disabled = !Zoo.byId(Z.id)[w]; } }
    if (TAB === 'zoo') show(RUNS[v]);
    titles(); render();
  }
  // both answers of the plate; a run is only the plate's if it is about its automaton, unedited
  function plateChips() {
    for (const v of ['good', 'bad']) {
      const chip = $('p-' + v).querySelector('button.vchip'), r = RUNS[v]; if (!chip) continue;
      const own = r.text !== null && norm(r.text) === norm(zooText(v)), idle = { ...newRun(v), text: zooText(v) };
      showChip(chip, $('p-' + v).querySelector('.stop'), own ? r : idle, naiveView(own ? r : idle, false, false));
    }
    markExile();
  }
  const zooName = v => { const L = Zoo.byId(Z.id); return L.name + (v === 'bad' ? ', the twin' : '') + (L.k && L[v] && L[v].length ? ', k = ' + Z.k : ''); };
  // a slow run that » started is put aside when k or the language changes, and is back with its automaton; two at most
  const ASIDE = new Map();
  function putAside(v, t) {
    const r = RUNS[v], key = x => v + ' ' + norm(x), back = ASIDE.get(key(t)), swap = to => { const was = RUNS[v]; RUNS[v] = to; if (was === NV) show(to); };
    const ms = r.state === 'done' ? (r.res && r.res.ms) || 0 : r.state === 'stopped' ? r.base : ['run', 'stopping'].includes(r.state) ? nvNow(r) : 0;
    if (ms > AUTO_MS && !r.auto && !isEdited(r) && norm(r.text) === norm(r.src)) {   // (not a run on edits that were undone)
      const old = ASIDE.get(key(r.text)); if (old) naiveReset(old);
      ASIDE.set(key(r.text), r); swap(newRun(v));
      if (ASIDE.size > 2 + (back ? 1 : 0)) { const [k, o] = [...ASIDE].find(([, o]) => o !== back); ASIDE.delete(k); naiveReset(o); }
      if (r.state === 'run') setTimeout(() => { if (r.state === 'run' && !Object.values(RUNS).includes(r)) naiveStop(r); });   // (when the page is done with the new pick)
    }
    if (back) { ASIDE.delete(key(t)); keepEdit(RUNS[v], t); naiveReset(RUNS[v]); swap(back); }
  }
  // a new language or k: both automata; they run at once if the answers are known to be quick, but not at every step of
  // a drag or of a key held down
  let lastPick = 0, pickTimer = null;
  function openZoo(run) {
    const L = Zoo.byId(Z.id);
    Z.v = L[Z.want] ? Z.want : 'good';
    for (const b of $('z-langs').children) { const on = b.dataset.id === Z.id; b.classList.toggle('sel', on); b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }
    for (const v of ['good', 'bad']) {
      renderPlate(v);
      const t = zooText(v); if (norm(RUNS[v].text) !== norm(t)) putAside(v, t);
      const r = RUNS[v];
      if (norm(r.text) !== norm(t) || norm(boxOf(r)) !== norm(t)) loadText(r, t, zooName(v));   // (a twin that does not depend on k keeps its run)
      else r.name = zooName(v);
    }
    const go = () => { for (const v of ['good', 'bad']) { const r = RUNS[v], t = zooText(v); if (t && r.state === 'idle' && norm(r.text) === norm(t) && !isEdited(r) && Zoo.known(Z.id, v === 'good', Z.k) !== null) naiveStart(r, t, true); } };
    clearTimeout(pickTimer);
    if (run) { const now = Date.now(), fast = now - lastPick < 250; lastPick = now; if (fast) pickTimer = setTimeout(go, 250); else go(); }
    renderWord(); setTwin(Z.v); light([], null);
  }
  function setLang(id, focus) {
    const L = Zoo.byId(id); if (!L) return;
    if (id !== Z.id) { Z.id = id; Z.k = L.k ? L.k[2] : 0; Z.word = null; }
    renderK(); openZoo(true);
    const b = $('z-langs').querySelector('[data-id="' + id + '"]');
    if (focus) b.focus();
    b.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  function setK(k) { if (k === Z.k) return; Z.k = k; markK(); openZoo(true); }
  $('z-langs').addEventListener('click', e => { const b = e.target.closest('.lang'); if (b) setLang(b.dataset.id); });
  $('z-langs').addEventListener('keydown', e => {
    const i = ZOO.findIndex(L => L.id === Z.id), n = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: ZOO.length - 1 }[e.key];
    if (n !== undefined) { e.preventDefault(); setLang(ZOO[(n + ZOO.length) % ZOO.length].id, true); }
  });

  // ---------------------------------------------------------------- the dice and Clear
  const drawParams = () => ({ category: $('r-kind').value === 'cat', maxOrbits: +$('r-orbits').value, maxDim: +$('r-dim').value, minDim: Math.min(2, +$('r-dim').value),
    maxGens: +$('r-gens').value, maxSupport: +$('r-supp').value, exileFreeGens: $('r-free').checked });
  const hasRandom = () => typeof Random !== 'undefined' && Random && typeof Random.randomExample === 'function';
  if (!hasRandom()) { $('r-draw').disabled = true; $('r-draw').title = FIXTURE_MODE ? 'Random draws need the engine build' : 'not available in this build'; }
  // the first usable example from the seed on, or from the next one when the seed's own is in the box already; the seed
  // field shows the seed of what was drawn
  function draw(run) {
    if (!hasRandom()) return;
    const r = RUNS.random, Pm = drawParams(); const of = JSON.stringify(Pm); let seed = Math.max(0, Math.floor(+$('r-seed').value) || 0), tries = 0, ex = null;
    if (Z.seed === seed && Z.dice === of && r.src !== null && !isEdited(r)) seed++;
    while (tries < 400) { let e = null; try { e = Random.randomExample(seed, Pm); } catch (err) { e = null; } seed++; tries++; if (e && e.built && !e.trivial && !e.genExile) { ex = e; break; } }
    if (!ex) { r.drawMsg = 'no usable draw in 400 seeds'; render(); return; }
    Z.seed = seed - 1; $('r-seed').value = Z.seed; Z.dice = of;
    loadText(r, ex.dsl, 'Random, seed ' + Z.seed);
    if (run) naiveStart(r, ex.dsl, true);
    titles(); render();
  }
  $('r-form').addEventListener('submit', e => { e.preventDefault(); draw(true); });
  $('b-clear').addEventListener('click', () => {
    const o = OWN.list[OWN.i], was = { name: o.name, text: o.text };
    put($('dsl'), '', 0, $('dsl').value.length);   // (as typing does: Undo brings the text back, and with it the name)
    naiveReset(RUNS.own); RUNS.own.text = RUNS.own.src = RUNS.own.word = $('calcIn').value = ''; o.name = ''; if (was.name) o.was = was;
    renderOwn(); titles(); render();
  });
  $('b-undo').addEventListener('click', () => {
    const t = NV.src, zoo = TAB === 'zoo';
    loadText(NV, t, NV.name);
    if (!zoo || Zoo.known(Z.id, Z.v === 'good', Z.k) !== null) naiveStart(NV, t, true);
    syncChips(); titles(); render(); $('dsl').focus();
  });

  // ------------------------------------------------------------------ state across reloads
  // {v, tab, f: the settings of the dice, z: the zoo's state, own, runs: {id: {src: the text as it was picked, name, box: the
  // box if it was edited, kept: the entry of own that has the edits, and its text then}}}; the runs are not kept
  function snapshot() {
    const f = {}, runs = {};
    for (const id of FIELDS) { const el = $(id); if (el) f[id] = el.type === 'checkbox' ? el.checked : el.value; }
    for (const r of Object.values(RUNS)) if (r !== RUNS.own) runs[r.id] = { src: r.src, name: r.name, box: isEdited(r) ? boxOf(r) : undefined, kept: r.kept ? { i: OWN.list.indexOf(r.kept.o), t: r.kept.t } : undefined };
    return { v: 2, tab: TAB, f, z: { ...Z }, own: { list: OWN.list.map(o => ({ ...o })), i: OWN.i }, runs };
  }
  function start(d) {
    d = d || {};
    if (d.f) for (const id of FIELDS) { const el = $(id); if (el && d.f[id] !== undefined) { if (el.type === 'checkbox') el.checked = !!d.f[id]; else el.value = d.f[id]; } }
    renderChips();
    if (FIXTURE_MODE) $('refs').insertAdjacentHTML('beforeend', ' <span class="tag" title="Fixture build: the page without the engine modules, for testing the page; nothing is computed here.">fixture build</span>');
    // nothing runs: neither on open nor after a restore, which puts the texts back
    const old = d.v === 2 ? d : {};
    if (EXAMPLES.length) openExample(EXAMPLES[0].id);
    if (ZOO.length) {
      const z = old.z, L = z && Zoo.byId(z.id);
      if (L) Object.assign(Z, { id: z.id, want: z.want === 'bad' ? 'bad' : 'good', word: typeof z.word === 'string' ? z.word : null, seed: isNum(z.seed) ? z.seed : null, dice: typeof z.dice === 'string' ? z.dice : null, k: L.k ? Math.max(L.k[0], Math.min(L.k[1], +z.k || L.k[2])) : 0 });
      renderLangs(); renderK(); openZoo(false);
    } else $('tab-zoo').hidden = true;
    const o = old.own, own = o && Array.isArray(o.list) ? o.list.filter(x => x && typeof x.text === 'string' && typeof x.name === 'string') : [];
    if (own.length) { OWN.list = own.map(x => ({ name: x.name, text: x.text })); OWN.i = own[o.i] ? o.i : 0; }
    for (const [id, x] of Object.entries(old.runs || {})) {
      const r = RUNS[id]; if (!r || !x || r === RUNS.own) continue;
      if (typeof x.src === 'string') loadText(r, x.src, typeof x.name === 'string' ? x.name : '');
      if (typeof x.box === 'string') { r.box = x.box; if (r === NV) { $('dsl').value = x.box; newText(); syncGutter(); } }
      if (x.kept && typeof x.kept.t === 'string') r.kept = { o: OWN.list[x.kept.i] || null, t: x.kept.t };
    }
    openTab(TABS.includes(old.tab) && (old.tab !== 'zoo' || ZOO.length) ? old.tab : ZOO.length ? 'zoo' : 'exiles');
  }
  try { window.claude && window.claude.hot && window.claude.hot.snapshot && window.claude.hot.snapshot(snapshot); } catch (e) { /* no host */ }
  const hot = window.claude && window.claude.hot;
  if (hot && typeof hot.ready === 'function') hot.ready(start);
  else start((hot && hot.data) || {});
})();
