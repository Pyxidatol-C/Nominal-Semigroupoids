// ============================================================================
//  ui.js — the page: the example library, random draws and batches, a worker
//  that runs the proof of Theorem 7 one step at a time, the recursion tree of
//  calls, the selected step, and the verdict with its two checks.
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
  const MU = m => !m ? '(−∞, 0)' : '(' + (m[0] === null || m[0] === undefined || m[0] === -Infinity ? '−∞' : m[0]) + ', ' + m[1] + ')';
  const muZero = m => m && m[0] === 0;
  const plural = (n, w, ws) => N(n) + ' ' + (n === 1 ? w : (ws || w + 's'));
  const setStr = A => !A || !A.length ? '∅' : '{' + A.join(', ') + '}';
  const secs = ms => (ms / 1000).toFixed(ms < 10000 ? 1 : 0) + ' s';
  const ck = b => b === true ? '<span class="ck">✓</span>' : b === false ? '<span class="ck no">✗</span>' : '<span class="ck na">–</span>';
  const okTxt = b => b === true ? '✓' : b === false ? '✗' : '–';

  // ------------------------------------------------------------ constants
  // The worker is built from these script blocks, in this order (build.mjs asserts the same list).
  const WORKER_IDS = ['src-core', 'src-canon2', 'src-dsl', 'src-random', 'src-objects', 'src-nominal', 'src-engine', 'src-concrete', 'src-verify', 'src-serial'];
  const FIXTURE_ID = 'src-fixtures';
  const FIXTURE_MODE = !!$(FIXTURE_ID);
  const NO_BUDGET = 1e13;            // Run to the end: no pause (the user's decision); Stop ends it
  const STOP_GRACE = 1200;           // ms to wait for the worker to answer Stop before ending it
  const STALE_MS = 2000;             // a progress report older than this is flagged
  const DEFAULT_EX = 'se';
  const AUTO_COLLAPSE_DEPTH = 3;     // closed subtrees with > 3 calls collapse on their own from this depth on
  const FIELDS = ['r-kind', 'r-seed', 'r-orbits', 'r-dim', 'r-gens', 'r-supp', 'r-free', 'b-count', 'b-time', 'o-time'];

  // Appendix B: key → [name, statement]
  const READS = {
    L1: ['Lemma 1', '⟨Σ⟩ has orbit-finitely many morphisms iff the sizes |supp(f)| of its morphisms are bounded.'],
    D2: ['Definition 2', 'dim(X) = max |supp_X(x)|; #_B X: the points with dim(X) atoms outside supp(X) ∪ B.'],
    GenOrb: ['Lemma (Generic points of a single orbit)', '#_B Orbit_A(x) is one (A ∪ B)-orbit, the one of top dimension.'],
    GenSet: ['Lemma (Generic points of a set)', '#_B X is the union of #_B of the deg(X) top-dimensional supp(X)-orbits.'],
    D3: ['Definition 3', 'The Morley\'s μ(X) = (dim X, deg X), ordered lexicographically.'],
    LemD3: ['Lemma after Definition 3', '(c) A map supported by A sends each A-orbit onto an A-orbit, so μ(Xf) ≤ μ(X).'],
    D4: ['Definition 4', 'f generically fixes Orbit_A(x) if f is the identity on #_{supp f} Orbit_A(x).'],
    FixL: ['Fixing Lemma', '(a) Generic fixing holds at one point of #_B Orbit_A(x), B ⊇ supp f, iff at all; (b) composites; (c) sub-orbits of the same dimension; (d) gh to hg.'],
    D5: ['Definition 5', 'With A ⊇ supp X: a trap: f generically fixes Orbit_A(x) and Orbit_A(xf), and xf ≠ x. A leak: f generically fixes Orbit_A(x) and loses an atom of supp_A(x).'],
    L6: ['Lemma 6', 'If ⟨Σ⟩ contains a trap or a leak, then it is orbit-infinite.'],
    TrL: ['Transfer Lemma', 'A trap (leak) of f′ witnessed by (⌜x⌝, A) gives one of f witnessed by (x, A), along a compatible injection ⌜−⌝.'],
    T7: ['Theorem 7', 'If ⟨Σ⟩ is trapless and leakless, then it is orbit-finite (induction on μ(Σ)).'],
    base: ['§3, base case', 'If μ(Σ) < (1, 1), every morphism X → Y is supported by supp(X) ∪ supp(Y).'],
    D8: ['Definition 8', 'For strong X, Y in one orbit and x ∈ #_{supp Y} X: rebasing x^{X→Y} = x^π, for π fixing supp_X(x) with X^π = Y.'],
    L9: ['Lemma 9 (Rebasing)', 'Rebasing keeps genericity, composes, and is supported by supp(X) ∪ supp(Y).'],
    can: ['§4 (canonical action)', 'f acts canonically if xf = x^{X→Y} for all x ∈ #_{supp Y} X.'],
    sec41: ['§4.1', 'X/Z collapses the supp(Z)-generic points of X to ⊥, tagged with (X, Z); Δ′ = {f/Z}.'],
    C10: ['Claim 10', 'Δ′ is equivariant and orbit-finite with μ(Δ′) < (r, d).'],
    C11: ['Claim 11', 'As ⟨Δ⟩ is trapless and leakless, so is ⟨Δ′⟩.'],
    C12: ['Claim 12', 'If ⟨Δ′⟩ is orbit-finite, then so is ⟨Δ⟩.'],
    L13: ['Lemma 13', 'Under the assumptions of §4.1, ⟨Δ⟩ is orbit-finite.'],
    semi: ['§4.2 (semi-canonical action)', 'f acts semi-canonically if xf = x^{X→Y} for all x ∈ #_{supp f ∪ supp Y} X.'],
    L14: ['Lemma 14', 'If ⟨Δ⟩ is trapless and leakless, with strong objects in one orbit, and every morphism acts semi-canonically, then every morphism acts canonically.'],
    T15: ['Theorem 15', 'Under the inductive hypothesis: if Δ is generically canonical, with μ(Δ) = (r, d) and ⟨Δ⟩ trapless and leakless, then ⟨Δ⟩ is orbit-finite.'],
    top: ['§5 (top)', 'f ∈ ⟨Σ⟩ is top if μ(Xf) = μ(Σ), low otherwise.'],
    C16: ['Claim 16', 'For A ⊇ supp(f) ∪ supp(Y): f is top iff (#_A X)f = #_A Y; then supp_Y(xf) = supp_X(x).'],
    C17: ['Claim 17', 'All morphisms of ⟨Σ⟩ are top.'],
    dag: ['§5 (X† and f†)', 'X†: the top orbits of X with an order of the fresh atoms; f† maps them along f.'],
    C18: ['Claim 18', 'f† is a well-defined surjection X† → Y†.'],
    L19: ['Lemma 19', '(−)† is a functor to surjections between finite sets, invariant under Aut(𝔸).'],
    C20: ['Claim 20', 'If f† = id_{Z†}, then X, Y ∈ Orbit_∅(Z) and f acts semi-canonically.'],
    L21: ['Lemma 21 (Factorisation)', 'If ⟨Δ⟩ is orbit-finite for every generically canonical Δ ⊆ ⟨Σ⟩, then ⟨Σ⟩ is orbit-finite.'],
    T22: ['Theorem 22', 'Top Σ, strong objects, ⟨Σ⟩ trapless and leakless: ⟨Σ⟩ is orbit-finite.'],
    L23a: ['Lemma 23(a)', 'Σ~ is top, with μ(Σ~) = μ(Σ), and all its objects are strong.'],
    L23b: ['Lemma 23(b)', 'If ⟨Σ⟩ is trapless and leakless, so is ⟨Σ~⟩.'],
    L23c: ['Lemma 23(c)', 'If ⟨Σ~⟩ is orbit-finite, so is ⟨Σ⟩.'],
    T24: ['Theorem 24', 'Top Σ, ⟨Σ⟩ trapless and leakless: ⟨Σ⟩ is orbit-finite.'],
    sec7: ['§7', 'Σ = Σ_top ⊔ Σ_low; Γ = Σ_low ∪ ⟨Σ_top⟩Σ_low; Γ′ = restrictions to images, tagged by (X, f, Y).'],
    C25: ['Claim 25', 'As ⟨Γ⟩ is trapless and leakless, so is ⟨Γ′⟩.'],
    C26: ['Claim 26', 'If ⟨Γ′⟩ is orbit-finite, then so is ⟨Γ⟩.'],
    T27: ['Theorem 27', 'If ⟨Σ⟩ is trapless and leakless with μ(Σ) = (r, d), then ⟨Σ⟩ is orbit-finite.'],
  };
  // §1.12: [where the text is not effective, the page's reading]
  const READINGS = {
    R1: ['Definition 4 quantifies over #_{supp f} Orbit_A(x)', 'one point: x with its atoms outside A replaced by fresh atoms (Fixing Lemma (a)).'],
    R2: ['#_B X is infinite', 'its deg(X) top-dimensional orbits, one representative each (Lemma (Generic points of a set)).'],
    R3: ['§3 base case: "orbit-finite by Lemma 1"', '⟨Σ⟩ listed by plain saturation, one generator appended per round; it stops because every morphism is supported by supp X ∪ supp Y.'],
    R4: ['Lemma 21: ⟨Σ⟩_≤k quantifies over words, and K may be huge', '⟨Σ⟩_≤k computed exactly, by saturating pairs (morphism, set of its word\'s †-prefixes) with at most k prefixes, after the round\'s GC calls; each new element\'s cut is checked against Δ_X†. The rounds end at the text\'s K, or at the first k with ⟨Σ⟩_≤k+1 = ⟨Σ⟩_≤k (not in the text).'],
    R5: ['Theorem 15 has no proof block; Lemma 14 is about all of ⟨Δ⟩; Claim 12 gives only a support bound', 'Lemma 13\'s parts first, in its order: Δ\', the IH, Claim 11 on a raised trap, Claim 12\'s N. Then ⟨Δ⟩ is listed by a saturation within N (Lemma 1), prepending generators and testing every new morphism for canonical action; Lemma 14\'s proof is applied to the first that fails. Claim 11\'s φ_1 and g are tested in Claim 11.'],
    R6: ['Claim 11: "some i", "π"', 'the least exit index i; π swaps supp_A(x) with the least unused atoms.'],
    R7: ['Lemma 14, Step 2: "π can be taken finitary"; "any g_B"', 'π closes each β-chain into a cycle; g_B renames g\'s atoms outside supp X ∪ supp Y to unused atoms.'],
    R8: ['Theorem 15\'s condition 2 is about all of ⟨Δ⟩', 'not tested as such: Claim 20 and Lemma 19 give it for Δ_X†. SEMI? is checked where Lemma 14\'s proof uses it, and is shown for the generators.'],
    R9: ['trap or leak?', 'the label of the step that produced it; the verdict also shows Definition 5\'s check of both clauses.'],
    R10: ['—', 'Theorem 24 nominalises even when all objects are already strong.'],
    R11: ['§7 "⟨Γ⟩ is orbit-finite", Theorem 27', '⟨Γ⟩ and ⟨Σ⟩ assembled by the proof\'s equations (Claim 26, Theorem 27) from explicit orbit lists with words.'],
    R12: ['Claim 12\'s pieces', 'only the bound N is used; the pieces of a composite are not computed.'],
  };
  // step kinds: [short label under the dot, title (a function of the step and its node)]
  const KIND = {
    input: ['input', () => 'Input'],
    measure: ['μ', (s, n) => 'The Morley\'s of ' + (n ? n.label : 'Σ')],
    base: ['base', () => 'Base case'],
    split: ['top/low', () => 'Top and low'],
    inclusion: ['⊆ Σ', s => 'A ' + certLabel(s.data && s.data.in, 'trap') + ' of ⟨Σ_top⟩'],
    gamma: ['Γ', () => 'Γ = Σ_low ∪ ⟨Σ_top⟩Σ_low'],
    'gamma-prime': ['Γ\'', () => 'Γ\': restrictions to images'],
    claim25: ['C25', () => 'Claim 25'],
    claim26: ['C26', () => 'Claim 26'],
    assemble: ['T27', () => 'Theorem 27: ⟨Σ⟩ assembled'],
    nominalise: ['Σ~', () => 'Σ~: nominalisation'],
    lemma23b: ['L23(b)', () => 'Lemma 23(b)'],
    forget: ['L23(c)', () => 'Lemma 23(c): tags forgotten'],
    dagger: ['X†', () => 'X† and f†'],
    round: ['round', s => 'Lemma 21, round ' + kOf(s)],
    reuse: ['reuse', () => 'Same input as an earlier round'],
    cut: ['cut', s => '⟨Σ⟩_≤' + (isNum(kOf(s)) ? kOf(s) + 1 : 'k+1')],
    'strong-closed': ['T22', () => 'Theorem 22'],
    subst: ['subst', s => 'A ' + certLabel(s.data && s.data.in, 'trap') + ' of ⟨Δ_X†⟩'],
    'gc-input': ['input', () => 'Theorem 15\'s input'],
    quotient: ['Δ\'', () => 'X/Z and Δ\''],
    claim11: ['C11', () => 'Claim 11'],
    claim12: ['C12', () => 'Claim 12: the bound N'],
    saturate: ['⟨Δ⟩', () => '⟨Δ⟩ within N'],
    lemma14: ['L14', () => 'Lemma 14'],
    verdict: ['verdict', () => 'Verdict'],
    verify: ['checks', () => 'Checks'],
    error: ['error', () => 'Internal check'],
  };
  const kOf = s => s && s.data && s.data.k !== undefined ? s.data.k : '?';
  const certLabel = (c, dflt) => c && c.label ? c.label : dflt;
  const PROC = { SOLVE: 'Theorem 7', BASE: '§3 base case', ALL: '§7, Theorem 27', TOP: '§6, Theorem 24', STRONG: '§5, Lemma 21', GC: '§4, Theorem 15',
    LIFT: '§4.1, Claim 11', LEMMA14: '§4.2, Lemma 14', CLAIM25: '§7, Claim 25', VERIFY: 'checks', LOAD: 'reading the definition' };
  const COUNT_ORDER = ['round', 'level', 'states', 'orbits', 'compositions', 'placements', 'tests', 'cuts', 'maxSupp'];
  const COUNT_LABEL = { round: 'round', level: 'level', states: 'states', orbits: 'orbits', compositions: 'compositions', placements: 'placements', tests: 'canonicity tests', cuts: 'cuts checked', maxSupp: 'largest |supp|' };

  // -------------------------------------------------------------- workers
  function workerSource() {
    if (FIXTURE_MODE) return $(FIXTURE_ID).textContent + '\nFixtureWorker.main(self);';
    return WORKER_IDS.map(id => { const el = $(id); if (!el) throw new Error('missing script block ' + id); return el.textContent; }).join('\n') + '\nSerial.workerMain(self);';
  }
  let workerURL = null;
  function newWorker(onmsg) {
    if (!workerURL) workerURL = URL.createObjectURL(new Blob([workerSource()], { type: 'text/javascript' }));
    const w = new Worker(workerURL);
    w.onmessage = e => onmsg(e.data);
    w.onerror = e => { e.preventDefault && e.preventDefault(); onmsg({ type: 'error', message: (e.message || 'the worker stopped') + ' (out of memory?)' }); };
    return w;
  }

  // ---------------------------------------------------------------- state
  const S = {
    gen: 0, w: null, info: null, loadedDsl: null, loaded: false,
    nodes: new Map(), order: [], kids: new Map(),
    steps: [], posOfI: new Map(), sel: -1, follow: true,
    busy: false, mode: null, paused: null, stopped: null, stopping: false, halted: false, done: false, verdict: null, error: null,
    progress: null, progressAt: 0, t0: 0, tStep: 0, nodesAtStart: 0, stepsAtStart: 0, budget: 20000,
    collapsed: new Map(), pendingDetails: new Map(), exampleId: null, plan: null, ranToEnd: false, stopTimer: null,
  };
  const budget = () => 1000 * Math.max(1, +$('o-time').value || 20);
  function resetRun() {
    Object.assign(S, { info: null, loaded: false, nodes: new Map(), order: [], kids: new Map(), steps: [], posOfI: new Map(), sel: -1, follow: true,
      busy: false, mode: null, paused: null, stopped: null, stopping: false, halted: false, done: false, verdict: null, error: null,
      progress: null, progressAt: 0, collapsed: new Map(), pendingDetails: new Map(), plan: null, ranToEnd: false });
    clearTimeout(S.stopTimer);
  }

  function load(dsl, plan) {
    if (S.w) S.w.terminate();
    S.gen++;
    resetRun();
    S.loadedDsl = dsl;
    S.plan = Object.assign({ steps: 1, end: false, sel: null }, plan || {});
    S.busy = true; S.mode = 'load'; S.t0 = S.tStep = Date.now(); S.nodesAtStart = 0; S.stepsAtStart = 0;
    const g = S.gen;
    try { S.w = newWorker(m => { if (g === S.gen) onMsg(m); }); }
    catch (e) { S.busy = false; S.error = 'the worker could not start: ' + (e.message || e); render(); return; }
    S.w.postMessage({ cmd: 'load', dsl });
    render();
  }
  const finished = () => S.done || !!S.error || S.halted;
  function compute(mode, b) {
    if (!S.w || finished() || S.busy) return;
    S.busy = true; S.mode = mode; S.paused = null; S.stopped = null; S.t0 = S.tStep = Date.now(); S.follow = true;
    S.nodesAtStart = S.order.length; S.stepsAtStart = S.steps.length;
    if (mode === 'run') S.ranToEnd = true;
    S.budget = mode === 'run' ? NO_BUDGET : (b || budget());
    S.w.postMessage({ cmd: mode === 'run' ? 'run' : 'next', budget: S.budget });
    render();
  }
  function cont() {
    if (!S.paused || !S.w) return;
    const b = 2 * S.paused.budget;
    S.paused = null; S.busy = true; S.mode = 'next'; S.budget = b; S.t0 = Date.now(); S.follow = true;
    S.w.postMessage({ cmd: 'continue', budget: b });
    render();
  }
  function stop() {
    if (S.paused) { S.stopped = { info: S.paused.info, step: S.steps.length + 1 }; S.paused = null; render(); return; }
    if (!S.busy || !S.w || S.stopping) return;
    if (S.mode === 'load') { hardStop(); return; }
    S.stopping = true;
    S.w.postMessage({ cmd: 'stop' });
    clearTimeout(S.stopTimer);
    S.stopTimer = setTimeout(() => { if (S.stopping) hardStop(); }, STOP_GRACE);
    render();
  }
  function hardStop() {
    if (S.w) S.w.terminate();
    S.w = null; S.busy = false; S.stopping = false; S.halted = true; S.plan = null;
    S.stopped = { info: S.progress, step: S.steps.length + 1, hard: true };
    render();
  }
  function onMsg(m) {
    switch (m.type) {
      case 'loaded':
        S.info = m.info || {}; S.loaded = true; S.busy = false; S.mode = null;
        if (S.info.stepSeconds) $('o-time').value = S.info.stepSeconds;
        runPlan(); render(); return;
      case 'node': upsertNode(m.node); schedule(); return;
      case 'step': {
        const st = m.step; const p = S.steps.length;
        S.steps.push(st); if (st.i !== undefined) S.posOfI.set(st.i, p);
        S.tStep = Date.now(); S.progress = null;   // a report belongs to the step being computed
        if (S.follow) S.sel = p;
        if (st.kind === 'verify' || (st.kind === 'verdict' && st.data && (st.data.verdict === 'open' || st.data.verdict === 'error'))) S.done = true;
        if (S.mode !== 'run' || S.done) { S.busy = false; }
        if (!S.busy) { runPlan(); render(); } else schedule();
        return;
      }
      case 'progress': S.progress = m.info || null; S.progressAt = Date.now(); scheduleLive(); return;
      case 'paused':
        clearTimeout(S.stopTimer);
        S.busy = false;
        if (m.info) { S.progress = m.info; S.progressAt = Date.now(); }
        if (S.stopping || m.stopped) { S.stopping = false; S.stopped = { info: m.info, step: S.steps.length + 1 }; S.plan = null; }
        else S.paused = { info: m.info, budget: m.budget || S.budget, step: S.steps.length + 1 };
        render(); return;
      case 'done': S.busy = false; S.done = true; S.stopping = false; clearTimeout(S.stopTimer); S.verdict = m.verdict || S.verdict; S.plan = null; render(); return;
      case 'detail': {
        const k = JSON.stringify(m.ref); const els = S.pendingDetails.get(k) || [];
        S.pendingDetails.delete(k); els.forEach(f => f(m.data)); return;
      }
      case 'error': S.busy = false; S.stopping = false; S.error = m.message || 'error'; S.plan = null; render(); return;
      default: return;
    }
  }
  function runPlan() {
    const P = S.plan; if (!P || S.busy || finished()) { if (P && finished()) finishPlan(); return; }
    if (P.end) { P.end = false; P.steps = 0; compute('run'); return; }
    if (S.steps.length < P.steps) { compute('next'); return; }
    finishPlan();
  }
  function finishPlan() {
    const P = S.plan; S.plan = null;
    if (P && isNum(P.sel) && P.sel >= 0 && P.sel < S.steps.length) { S.sel = P.sel; S.follow = P.sel === S.steps.length - 1; openPathTo(S.sel); }
  }

  // ---------------------------------------------------------------- nodes
  function upsertNode(n) {
    if (!n || n.id === undefined) return;
    if (!S.nodes.has(n.id)) {
      S.order.push(n.id);
      const p = n.parent === undefined ? null : n.parent;
      if (!S.kids.has(p)) S.kids.set(p, []);
      S.kids.get(p).push(n.id);
    }
    S.nodes.set(n.id, n);
  }
  const node = id => S.nodes.get(id);
  const kidsOf = id => S.kids.get(id) || [];
  function pathOf(id) { const p = []; let n = node(id), guard = 0; while (n && guard++ < 500) { p.unshift(n); n = n.parent === null || n.parent === undefined ? null : node(n.parent); } return p; }
  const depthOf = n => n.depth !== undefined ? n.depth : pathOf(n.id).length - 1;
  const nodeName = n => fmt(n.label) + (n.sub ? ' <span class="sub2">(' + fmt(n.sub) + ')</span>' : '');
  const pathHTML = id => pathOf(id).map(n => fmt(n.label) + (n.sub ? ' (' + fmt(n.sub) + ')' : '')).join(' › ');
  const roots = () => kidsOf(null).concat(S.order.filter(id => { const n = node(id); return n.parent !== null && n.parent !== undefined && !S.nodes.has(n.parent); }));
  function descCount(id) { let c = 0; for (const k of kidsOf(id)) c += 1 + descCount(k); return c; }
  function inSubtree(id, target) { let n = node(target), g = 0; while (n && g++ < 500) { if (n.id === id) return true; n = node(n.parent); } return false; }
  const ACTIVE = st => st === 'running' || st === 'paused';
  function curNode() {
    if (S.progress && S.progress.node !== undefined && S.nodes.has(S.progress.node) && (S.busy || S.paused || S.stopped) && ACTIVE(node(S.progress.node).status)) return S.progress.node;
    let cur = null;
    for (const r of kidsOf(null)) if (ACTIVE(node(r).status)) cur = r;
    let g = 0;
    while (cur !== null && g++ < 500) { const ks = kidsOf(cur).filter(k => ACTIVE(node(k).status)); if (!ks.length) break; cur = ks[ks.length - 1]; }
    return cur;
  }
  const stepNode = st => st && st.node !== undefined && st.node !== null && S.nodes.has(st.node) ? st.node : null;
  const ROOTKIND = { input: 'input', verdict: 'verdict', verify: 'verdict' };
  function openPathTo(p) {
    const st = S.steps[p]; const id = stepNode(st); if (id === null) return;
    for (const n of pathOf(id).slice(0, -1)) S.collapsed.set(n.id, false);
  }
  function isCollapsed(id) {
    if (S.collapsed.has(id)) return S.collapsed.get(id);
    const n = node(id);
    if (!(n.status === 'closed' || n.status === 'cached')) return false;
    if (depthOf(n) < AUTO_COLLAPSE_DEPTH || descCount(id) <= 3) return false;
    const sel = S.steps[S.sel]; const sn = stepNode(sel);
    if (sn !== null && sn !== id && inSubtree(id, sn)) return false;
    const c = curNode(); if (c !== null && c !== id && inSubtree(id, c)) return false;
    return true;
  }

  // ---------------------------------------------------------------- status and progress
  function countsHTML(info, withTotals) {
    const parts = [];
    const c = (info && info.counts) || {};
    const keys = COUNT_ORDER.filter(k => c[k] !== undefined).concat(Object.keys(c).filter(k => !COUNT_ORDER.includes(k)));
    for (const k of keys) parts.push('<span>' + esc(COUNT_LABEL[k] || k) + ' <b>' + N(c[k]) + '</b></span>');
    if (withTotals) {
      const ih = S.order.filter(id => node(id).kind === 'solve').length - 1;
      const dn = S.order.length - S.nodesAtStart;
      parts.push('<span>nodes <b>' + N(S.order.length) + '</b>' + (dn > 0 ? ' (+' + dn + ')' : '') + '</span>');
      if (ih > 0) parts.push('<span>IH calls <b>' + ih + '</b></span>');
      parts.push('<span>steps <b>' + N(S.steps.length) + '</b></span>');
    }
    return parts.join('');
  }
  function procHTML(info) {
    const id = info && info.node !== undefined && S.nodes.has(info.node) ? info.node : curNode();
    const n = id !== null ? node(id) : null;
    let h = n ? '<span class="chip">' + esc(n.sec || '§') + '</span> ' + pathHTML(id) : '';
    const pr = info && info.proc ? (PROC[info.proc] || info.proc) : n ? (n.thm || '') : '';
    if (pr) h += (h ? ' · ' : '') + esc(pr);
    return h;
  }
  function progText(info) { // one line, for the status and the bar
    const c = (info && info.counts) || {};
    const bits = [];
    if (info && info.what) bits.push(info.what);
    for (const k of COUNT_ORDER) if (c[k] !== undefined) bits.push((COUNT_LABEL[k] || k) + ' ' + (isNum(c[k]) ? c[k].toLocaleString('en-US') : c[k]));
    return bits.join(' · ');
  }
  function liveBlock() {
    const now = Date.now();
    const p = S.progress && S.progressAt >= S.t0 ? S.progress : null;
    const what = S.mode === 'run' ? 'Running to the end' : S.mode === 'load' ? 'Reading the definition' : 'Computing step ' + (S.steps.length + 1);
    let h = '<div class="prog running"><div class="bar" aria-hidden="true"></div><div class="p-head"><b>' + what + '</b><span class="p-time">' + secs(now - S.t0) +
      (S.mode === 'run' ? ' · step ' + (S.steps.length + 1) + ' for ' + secs(now - S.tStep) : '') + '</span>' + (S.stopping ? '<span class="p-stale">stopping…</span>' : '') + '</div>';
    const ph = procHTML(p); if (ph) h += '<div class="p-path">' + ph + '</div>';
    if (p && p.what) h += '<div>' + fmt(p.what) + '</div>';
    h += '<div class="p-counts">' + countsHTML(p, true) + '</div>';
    const last = Math.max(S.progressAt, S.tStep, S.t0);
    if (S.mode !== 'load' && now - last > STALE_MS) h += '<div class="p-stale">no report from the worker for ' + secs(now - last) + ' (one long computation; Stop is available)</div>';
    return h + '</div>';
  }
  function haltedBlock(cls, title, info, extra) {
    let h = '<div class="prog ' + cls + '"><div class="p-head"><b>' + title + '</b></div>';
    const ph = procHTML(info); if (ph) h += '<div class="p-path">' + ph + '</div>';
    if (info && info.what) h += '<div>' + fmt(info.what) + '</div>';
    h += '<div class="p-counts">' + countsHTML(info, true) + '</div>';
    return h + (extra ? '<div class="help">' + extra + '</div>' : '') + '</div>';
  }
  function renderStatus() {
    const st = $('status');
    st.className = 'status' + (S.error ? ' err' : '');
    let t = '';
    const now = Date.now();
    const p = S.progress && S.progressAt >= S.t0 ? S.progress : null;
    if (S.error) t = S.error;
    else if (S.stopping) t = 'stopping…';
    else if (S.busy && S.mode === 'load') t = 'reading the definition…';
    else if (S.busy) t = (S.mode === 'run' ? 'running to the end… ' + secs(now - S.t0) + ' · step ' + (S.steps.length + 1) : 'computing step ' + (S.steps.length + 1) + '… ' + secs(now - S.t0)) + (p ? ' · ' + progText(p) : '') + ' · ' + plural(S.order.length, 'node');
    else if (S.paused) t = 'paused: step ' + S.paused.step + ' ran past ' + secs(S.paused.budget) + '. Continue, or Stop.';
    else if (S.halted) t = 'stopped during step ' + S.stopped.step + '; the worker was ended. Load starts again.';
    else if (S.stopped) t = 'stopped during step ' + S.stopped.step + '. Next step or Run to the end resumes it.';
    else if (S.done) t = 'finished: ' + plural(S.steps.length, 'step') + '.';
    else if (S.steps.length) t = plural(S.steps.length, 'step') + ' computed. Next step computes the next one.';
    st.innerHTML = fmt(t);
    $('b-cont').hidden = !S.paused;
    if (S.paused) $('b-cont').textContent = 'Continue for ' + secs(2 * S.paused.budget);
    $('b-halt').hidden = !(S.busy || S.paused);
    $('b-halt').disabled = S.stopping;
    $('b-next').disabled = S.busy || !S.w || (finished() && S.sel >= S.steps.length - 1);
    $('b-all').disabled = S.busy || !S.w || finished();
    renderRunbar();
  }
  let controlsVisible = true;
  function renderRunbar() {
    const show = !!(S.busy || S.paused) && !controlsVisible;
    const rb = $('runbar');
    if (rb.hidden === show) { rb.hidden = !show; document.body.classList.toggle('has-runbar', show); }
    if (!show) return;
    rb.classList.toggle('paused', !!S.paused);
    const p = S.progress && S.progressAt >= S.t0 ? S.progress : null;
    $('rb-text').innerHTML = fmt(S.paused ? 'paused: step ' + S.paused.step + ' ran past ' + secs(S.paused.budget) + ' · Continue is beside the definition'
      : (S.mode === 'run' ? 'running to the end · ' : 'computing step ' + (S.steps.length + 1) + ' · ') + secs(Date.now() - S.t0) + ' · step ' + (S.steps.length + 1) + ' · ' + plural(S.order.length, 'node') + (p ? ' · ' + progText(p) : ''));
    $('rb-stop').textContent = S.paused ? 'Stop' : S.stopping ? 'Stopping…' : 'Stop';
    $('rb-stop').disabled = S.stopping;
  }
  if (typeof IntersectionObserver !== 'undefined') {
    new IntersectionObserver(es => { for (const e of es) controlsVisible = e.isIntersecting; renderRunbar(); }, { threshold: 0 }).observe($('controls-panel'));
  }
  setInterval(() => { if (S.busy || S.stopping) { renderStatus(); renderVPanel(); } }, 250);

  // ---------------------------------------------------------------- tracker
  function slotHTML(p) {
    const st = S.steps[p];
    const K = KIND[st.kind] || [st.kind, () => st.kind];
    let lbl = K[0];
    if ((st.kind === 'round' || st.kind === 'cut') && st.data && st.data.k !== undefined) lbl += ' ' + st.data.k;
    let cls = 'done';
    if (st.status === 'raise') cls = 'raise';
    else if (st.status === 'closed') cls = 'closed';
    else if (st.status === 'error') cls = 'err';
    if (p === S.sel) cls += ' sel';
    const title = '§ ' + (st.sec || '') + ' ' + (K[1](st, node(st.node)) || '') + (st.brief ? ': ' + st.brief : '');
    return '<button class="slot ' + cls + '" data-p="' + p + '" title="' + esc(title) + '" aria-label="Step ' + (p + 1) + ', ' + esc(lbl) + (st.brief ? ', ' + esc(st.brief) : '') + '"><span class="dot">' + (p + 1) + '</span><span class="lbl">' + fmt(lbl) + '</span><span class="res">' + fmt(st.brief || '') + '</span></button>';
  }
  function pendingSlot() {
    if (finished() || S.halted) return '';
    const cls = S.busy ? 'running' : S.paused ? 'paused' : '';
    const res = S.busy ? (S.stopping ? 'stopping…' : 'computing…') : S.paused ? 'paused' : S.stopped ? 'stopped' : 'next';
    return '<button class="slot pending ' + cls + '" disabled aria-label="Step ' + (S.steps.length + 1) + ', ' + res + '"><span class="dot">' + (S.steps.length + 1) + '</span><span class="lbl">' + res + '</span><span class="res"></span></button>';
  }
  function renderTree() {
    const html = [];
    const byNode = new Map(), input = [], fin = [];
    S.steps.forEach((st, p) => {
      if (ROOTKIND[st.kind] === 'input') input.push(p);
      else if (ROOTKIND[st.kind] === 'verdict') fin.push(p);
      else { const id = stepNode(st); if (id === null) input.push(p); else { if (!byNode.has(id)) byNode.set(id, []); byNode.get(id).push(p); } }
    });
    const cur = curNode();
    let pendingPlaced = false;
    const pend = () => { pendingPlaced = true; return pendingSlot(); };
    if (input.length || !S.order.length) {
      html.push('<div class="trow' + (input.includes(S.sel) ? ' hassel' : '') + '"><div class="line"><span class="tog none">▾</span><span class="lab">Input</span><span class="thm">the definition as read</span></div><div class="dots">' +
        input.map(slotHTML).join('') + (!S.order.length && cur === null && S.loaded && !fin.length ? pend() : '') + '</div></div>');
    }
    const visit = id => {
      const n = node(id); const d = depthOf(n); const ks = kidsOf(id); const col = ks.length && isCollapsed(id);
      const ps = byNode.get(id) || [];
      const isCur = id === cur;
      const cls = 'trow st-' + esc(n.status || 'running') + (isCur && !finished() ? ' cur' : '') + (ps.includes(S.sel) ? ' hassel' : '');
      const status = n.status === 'running' && isCur && S.paused ? 'paused' : (n.status || 'running');
      html.push('<div class="' + cls + '" role="treeitem" tabindex="0" data-node="' + esc(id) + '"' + (ks.length ? ' aria-expanded="' + !col + '"' : '') + ' style="margin-left:' + (12 * Math.min(d, 8)) + 'px">' +
        '<div class="line"><button class="tog' + (ks.length ? '' : ' none') + '" data-tog="' + esc(id) + '" aria-label="' + (col ? 'Expand' : 'Collapse') + '" tabindex="-1">' + (col ? '▸' : '▾') + '</button>' +
        '<span class="chip">' + esc(n.sec || '§') + '</span><span class="lab">' + nodeName(n) + '</span><span class="mu">' + (n.mu ? MU(n.mu) : '') + '</span>' +
        '<span class="pill ' + esc(status) + '">' + esc(status) + '</span>' + (n.brief && n.brief !== status ? '<span class="brief">' + fmt(n.brief) + '</span>' : '') +
        (d > 8 ? '<span class="depth">depth ' + d + '</span>' : '') +
        '<span class="thm">' + esc([n.thm, n.origin].filter(Boolean).join(' · ')) + (n.bot ? ' · ' + esc(n.bot) : '') + '</span>' +
        (n.reusedFrom !== undefined && S.nodes.has(n.reusedFrom) ? '<button class="steplink" data-node="' + esc(n.reusedFrom) + '">same input as ' + pathHTML(n.reusedFrom).split(' › ').pop() + '</button>' : '') +
        (col ? '<span class="inside">' + plural(descCount(id), 'call') + ' inside</span>' : '') + '</div>' +
        '<div class="dots">' + ps.map(slotHTML).join('') + (isCur ? pend() : '') + '</div></div>');
      if (!col) ks.forEach(visit);
    };
    roots().forEach(visit);
    if (fin.length || S.order.length) {
      html.push('<div class="trow' + (fin.includes(S.sel) ? ' hassel' : '') + '"><div class="line"><span class="tog none">▾</span><span class="lab">Verdict</span>' +
        (fin.length ? '' : '<span class="thm">pending</span>') + '</div><div class="dots">' + fin.map(slotHTML).join('') +
        (!pendingPlaced && S.order.length && (S.busy || S.paused || S.stopped || !finished()) && cur === null && !finished() ? pend() : '') + '</div></div>');
    }
    if (!S.steps.length && !S.busy && !S.loaded) html.push('<div class="empty">' + (S.error ? 'No steps.' : 'Load an example, or press Load.') + '</div>');
    const tree = $('tree');
    const h = html.join('');
    if (tree.__h !== h) { tree.innerHTML = h; tree.__h = h; }
    // ladder: μ along the IH calls on the path to the selected step (or the running node)
    const sn = S.follow && (S.busy || S.paused) && cur !== null ? cur : stepNode(S.steps[S.sel]);
    const path = sn !== null ? pathOf(sn).filter(n => n.kind === 'solve') : (S.order.length ? [node(S.order[0])] : []);
    $('ladder').innerHTML = path.length ? '<span>μ along the IH calls</span> ' + path.map(n => '<span class="rho' + (muZero(n.mu) ? ' zero' : '') + '">' + fmt(n.label) + (n.mu ? ' ' + MU(n.mu) : '') + '</span>').join(' <span aria-hidden="true">›</span> ') : '<span>no call yet</span>';
    $('where').textContent = S.sel >= 0 ? 'step ' + (S.sel + 1) + ' of ' + S.steps.length + (finished() ? '' : ' so far') : '';
    $('b-prev').disabled = S.sel <= 0;
    $('b-fwd').disabled = S.busy || !S.w || (finished() && S.sel >= S.steps.length - 1);
    // keep the selected step (or the running one) in view inside the tree, without moving the page
    const el = tree.querySelector('.slot.sel') || tree.querySelector('.slot.pending');
    if (el && S.follow) {
      const top = el.offsetTop, hh = el.offsetHeight;
      if (top < tree.scrollTop) tree.scrollTop = Math.max(0, top - 40);
      else if (top + hh > tree.scrollTop + tree.clientHeight) tree.scrollTop = top + hh - tree.clientHeight + 12;
    }
  }
  $('tree').addEventListener('pointerdown', e => {
    const b = e.target.closest('.slot[data-p]'); if (b) { e.preventDefault(); select(+b.dataset.p); return; }
    const t = e.target.closest('[data-tog]'); if (t) { e.preventDefault(); toggle(t.dataset.tog); }
  });
  $('tree').addEventListener('click', e => {
    if (e.detail !== 0) return; // keyboard activation only; the pointer is handled on pointerdown
    const b = e.target.closest('.slot[data-p]'); if (b) select(+b.dataset.p);
  });
  $('tree').addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const r = e.target.closest('.trow[data-node]'); if (!r || e.target.closest('.slot')) return;
    e.preventDefault(); toggle(r.dataset.node); const again = $('tree').querySelector('.trow[data-node="' + CSS.escape(r.dataset.node) + '"]'); if (again) again.focus();
  });
  function toggle(idStr) {
    const id = S.order.find(x => String(x) === String(idStr)); if (id === undefined) return;
    S.collapsed.set(id, !isCollapsed(id)); renderTree();
  }
  function select(p) {
    if (p < 0 || p >= S.steps.length) return;
    S.sel = p; S.follow = p === S.steps.length - 1; openPathTo(p); render();
  }

  // ---------------------------------------------------------------- pieces
  function rulesHTML(rows) {
    if (!rows || !rows.length) return '<p class="help">no rows</p>';
    return '<div class="rulesbox"><div class="rules">' + rows.map(r => '<div class="row' + (r.same ? ' same' : '') + (r.hl ? ' h' + r.hl : '') + '"><span class="k">' + esc(r.k) + '</span><span class="v"><span class="arrow">↦ </span>' + esc(r.v) + '</span></div>').join('') + '</div></div>';
  }
  function membersHTML(ms) {
    if (!ms || !ms.length) return '<span class="help">∅</span>';
    return '<div class="members">' + ms.map((m, i) => (i ? '<span class="sep">∪</span>' : '') + '<span>' + esc(m.m) + (m.c ? ' <span class="c">' + esc(m.c) + '</span>' : '') + '</span>').join('') + '</div>';
  }
  const kv = rows => '<div class="kv">' + rows.filter(r => r && r[1] !== undefined && r[1] !== null && r[1] !== '').map(r => '<span class="k">' + r[0] + '</span><span class="v">' + r[1] + '</span>').join('') + '</div>';
  const blk = (title, h) => h ? '<div class="block"><div class="eyebrow">' + title + '</div>' + h + '</div>' : '';
  const code = s => '<code>' + esc(s) + '</code>';
  const P = s => '<p>' + s + '</p>';
  const strongPill = b => b === true ? '<span class="pill ok">strong</span>' : b === false ? '<span class="pill bad">not strong</span>' : '';
  function objTable(objs, opts) {
    if (!objs || !objs.length) return '<p class="help">none</p>';
    opts = opts || {};
    let h = '<div class="tablewrap"><table><tr><th>object</th><th>points</th><th>supp</th><th>μ</th>' + (opts.strong !== false ? '<th>strong</th>' : '') + (opts.extra ? '<th>' + opts.extra[0] + '</th>' : '') + '</tr>';
    for (const o of objs) {
      h += '<tr><td class="mono">' + esc(o.name) + (o.tag ? '<div class="help">' + esc(o.tag) + '</div>' : '') + '</td><td>' + membersHTML(o.members) + '</td><td class="mono">' + setStr(o.supp) + '</td><td class="mono">' + MU(o.mu) + '</td>' +
        (opts.strong !== false ? '<td>' + okTxt(o.strong) + '</td>' : '') + (opts.extra ? '<td>' + opts.extra[1](o) + '</td>' : '') + '</tr>';
    }
    return h + '</table></div>' + (objs.truncated ? '<p class="help">first ' + objs.length + ' shown</p>' : '');
  }
  // words: head, length, Copy
  const copyTexts = new Map(); let copyN = 0;
  function wordHTML(w, ref) {
    if (!w) return '';
    if (typeof w === 'string') w = { len: undefined, head: w, full: w };
    const id = 'c' + (++copyN);
    copyTexts.set(id, { text: w.full !== undefined ? w.full : (w.len !== undefined && w.head && w.head.split(' ').length >= w.len ? w.head : null), ref: ref || null });
    const more = w.full === undefined && w.len !== undefined && w.len > 30;
    return '<span class="word"><code>' + esc(w.full !== undefined && w.full.length <= 400 ? w.full : w.head) + (more || (w.full && w.full.length > 400) ? ' …' : '') + '</code>' +
      (w.len !== undefined ? '<span class="len">' + plural(w.len, 'letter') + '</span>' : '') + '<button class="copy" data-copy="' + id + '">Copy</button></span>';
  }
  function morphSummary(m, extra) {
    const f = m.flags || {};
    return '<span class="mono">' + fmt(m.name || ('#' + m.id)) + '</span><span class="ty">' + esc(m.src) + ' → ' + esc(m.tgt) + '</span>' +
      (m.loop ? '<span class="pill loop">loop</span>' : '') +
      (f.top !== undefined ? (f.top ? '<span class="pill top">top</span>' : '<span class="pill low">low</span>') : '') +
      (f.canonical !== undefined ? '<span class="pill ' + (f.canonical ? 'ok' : 'pump') + '">' + (f.canonical ? 'canonical' : 'not canonical') + '</span>' : '') +
      (f.semi !== undefined ? '<span class="pill ' + (f.semi ? 'ok' : 'pump') + '">' + (f.semi ? 'semi-canonical' : 'not semi-canonical') + '</span>' : '') +
      (m.supp ? '<span class="pill">supp ' + esc(setStr(m.supp)) + '</span>' : '') +
      (m.word && m.word.len !== undefined ? '<span class="pill">length ' + m.word.len + '</span>' : '') +
      (m.word ? '<span class="w">' + esc(m.word.head) + (m.word.len > 30 ? ' …' : '') + '</span>' : '') + (extra || '');
  }
  function morphList(items, extra, open) {
    if (!items || !items.length) return '<p class="help">none</p>';
    return items.map(m => '<details class="rep"' + (m.rowsRef ? ' data-ref="' + esc(JSON.stringify(m.rowsRef)) + '"' : '') + (open ? ' open' : '') + '><summary>' + morphSummary(m, extra ? extra(m) : '') + '</summary><div class="body">' +
      (m.rows || m.rules ? rulesHTML(m.rows || m.rules) : m.rowsRef ? '<span class="help">loading…</span>' : '<span class="help">no rows</span>') + '</div></details>').join('') +
      (items.truncated ? '<p class="more">first ' + items.length + ' of ' + N(items.truncated) + '</p>' : '');
  }
  function listOf(d, key) { const l = d[key] || []; if (d.truncated && typeof d.truncated === 'object' && d.truncated[key]) l.truncated = d.truncated[key]; else if (key === 'reps' && isNum(d.truncated)) l.truncated = d.truncated; return l; }
  function wireDetails(root) {
    root.querySelectorAll('details.rep[data-ref]').forEach(d => d.addEventListener('toggle', () => {
      if (!d.open || d.dataset.loaded) return;
      d.dataset.loaded = '1';
      const ref = JSON.parse(d.dataset.ref);
      const body = d.querySelector('.body');
      if (!S.w) { body.innerHTML = '<span class="help">the worker was ended; Load again to open lists</span>'; return; }
      requestDetail(ref, data => fillDetail(body, data));
    }));
  }
  function requestDetail(ref, cb) {
    const k = JSON.stringify(ref);
    if (!S.pendingDetails.has(k)) { S.pendingDetails.set(k, []); S.w.postMessage({ cmd: 'detail', ref }); }
    S.pendingDetails.get(k).push(cb);
  }
  function fillDetail(b, data) {
    if (!data) { b.innerHTML = '<span class="help">not available</span>'; return; }
    b.innerHTML = kv([['type', data.src !== undefined ? esc(data.src) + ' → ' + esc(data.tgt) : null], ['supp', data.supp ? esc(setStr(data.supp)) : null],
      ['word over the input', data.word !== undefined ? wordHTML({ len: data.wordLen, head: String(data.word).slice(0, 400), full: data.word }) : null],
      ['image', data.image ? membersHTML(data.image) : null], ['points', data.members ? membersHTML(data.members) : null]]) + (data.rows ? rulesHTML(data.rows) : '');
  }
  document.addEventListener('click', e => {
    const c = e.target.closest('button.copy[data-copy]');
    if (c) { doCopy(c); return; }
    const l = e.target.closest('.steplink');
    if (l) {
      if (l.dataset.pos !== undefined) select(+l.dataset.pos);
      else if (l.dataset.node !== undefined) { const id = S.order.find(x => String(x) === l.dataset.node); const p = S.steps.findIndex(s => s.node === id); if (p >= 0) select(p); }
    }
  });
  function doCopy(btn) {
    const ent = copyTexts.get(btn.dataset.copy) || {};
    const fallback = text => {
      let ta = btn.parentElement.querySelector('textarea.copybox');
      if (!ta) { ta = document.createElement('textarea'); ta.className = 'copybox'; ta.readOnly = true; btn.parentElement.appendChild(ta); }
      ta.value = text; ta.focus(); ta.select(); btn.textContent = 'select and copy';
    };
    const write = text => {
      try {
        if (!navigator.clipboard || !navigator.clipboard.writeText) { fallback(text); return; }
        navigator.clipboard.writeText(text).then(() => { btn.textContent = 'Copied'; setTimeout(() => { btn.textContent = 'Copy'; }, 1500); }, () => fallback(text));
      } catch (e) { fallback(text); }
    };
    if (ent.text !== null && ent.text !== undefined) write(ent.text);
    else if (ent.ref && S.w) requestDetail(ent.ref, data => { const t = data && data.word !== undefined ? String(data.word) : 'not available'; ent.text = t; write(t); });
    else fallback('not available: the worker was ended');
  }
  const stepLink = i => { const p = S.posOfI.has(i) ? S.posOfI.get(i) : i; return isNum(p) && p >= 0 && p < S.steps.length ? '<button class="steplink" data-pos="' + p + '">step ' + (p + 1) + '</button>' : (i !== undefined ? 'step ' + esc(i) : ''); };
  const nodeLink = id => S.nodes.has(id) ? '<button class="steplink" data-node="' + esc(id) + '">' + pathHTML(id).split(' › ').pop() + '</button>' : esc(id);
  function certHTML(c, title, cls, top) {
    if (!c) return '';
    const m = c.morph || {};
    return '<div class="certbox ' + (cls || '') + '"><div class="eyebrow">' + (title || 'Certificate') + (top ? '' : ': ' + esc(c.label || '')) + '</div>' +
      kv([['morphism', m.name ? '<span class="mono">' + fmt(m.name) + '</span> ' : null], ['type', m.src !== undefined ? '<span class="mono">' + esc(m.src) + ' → ' + esc(m.tgt) + '</span>' : null],
        ['supp', m.supp ? esc(setStr(m.supp)) : null], ['witness x', c.x !== undefined ? code(c.x) : null], ['x f', c.xf !== undefined ? code(c.xf) : null], ['A', c.A ? esc(setStr(c.A)) : null],
        ['word here', c.wordLocal && !top ? wordHTML(c.wordLocal, m.rowsRef) : null], ['word over the input', c.wordInput ? wordHTML(c.wordInput, m.rowsRef) : null],
        ['found at', c.step !== undefined ? stepLink(c.step) : null]]) +
      (m.rowsRef || m.rows ? morphList([m]) : '') + '</div>';
  }
  const cmp = (l1, v1, l2, v2, eq) => '<div class="cmp">' + l1 + ' = ' + code(v1) + '; ' + l2 + ' = ' + code(v2) + (eq === undefined ? '' : eq ? ' <span class="eq">equal</span>' : ' <span class="ne">differ</span>') + '</div>';
  function checksList(items) {
    if (!items || !items.length) return '<p class="help">no items</p>';
    return '<ul class="clauses">' + items.map(it => '<li>' + ck(it.ok) + '<span>' + fmt(it.label) + (it.detail ? ' <span class="det">' + fmt(it.detail) + '</span>' : '') + '</span></li>').join('') + '</ul>';
  }
  function simpleTable(head, rows, cls) {
    return '<div class="tablewrap"><table class="' + (cls || 'compact') + '"><tr>' + head.map(h => '<th>' + h + '</th>').join('') + '</tr>' + rows.map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</table></div>';
  }
  const muCmp = (l1, m1, l2, m2, rel) => '<div class="cmp">' + l1 + ' = ' + code(MU(m1)) + ' compared with ' + l2 + ' = ' + code(MU(m2)) + (rel ? ': ' + rel : '') + '</div>';
  const muLess = (a, b) => { const r = x => !x ? [-Infinity, 0] : [x[0] === null ? -Infinity : x[0], x[1]]; a = r(a); b = r(b); return a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]); };

  // --------------------------------------------------------------- step renderers: {i: Inputs, c: Computed, o: Outcome}
  const R = {};
  R.input = d => ({
    i: (d.orbits ? simpleTable(['orbit', 'dim', 'group'], d.orbits.map(o => [code(o.name), o.dim, esc(o.group || 'triv')])) : '') +
      (d.objects ? '<div class="eyebrow" style="margin-top:6px">objects</div>' + objTable(d.objects) : ''),
    c: d.gens ? '<div class="eyebrow">generators, one per orbit</div>' + morphList(d.gens, null, d.gens.length <= 4) : '',
    o: (d.warnings && d.warnings.length ? '<ul class="clauses">' + d.warnings.map(w => '<li><span class="ck na">!</span><span>' + esc(w) + '</span></li>').join('') + '</ul>' : '') +
      (d.bots ? P('Reserved collapse points for §4.1: ' + code(Array.isArray(d.bots) ? d.bots.join(', ') : d.bots) + '.') : ''),
  });
  R.measure = (d, st, n) => ({
    i: P(fmt((d.set || (n && n.label) || 'Σ')) + ': ' + plural(d.ngens !== undefined ? d.ngens : 0, 'generator') + '.'),
    c: '<div class="eyebrow">objects of ⟨' + fmt(d.set || (n && n.label) || 'Σ') + '⟩ (sources and targets of generators), one per orbit</div>' + objTable(d.objects) +
      (d.unused && d.unused.length ? P('<span class="help">declared but unused: ' + d.unused.map(code).join(', ') + '</span>') : ''),
    o: P('μ(' + fmt(d.set || (n && n.label) || 'Σ') + ') = max = ' + code(MU(d.mu)) + '. ' + (d.base ? 'Compared with (1, 1): smaller, so the base case (§3).' : 'Compared with (1, 1): not smaller, so the inductive step, Theorem 27 (§7).')),
  });
  R.base = d => ({
    c: (d.levels ? simpleTable(['n', 'new orbits', 'largest |supp|'], d.levels.map(l => [l.n, N(l.new), l.maxSupp])) : '') +
      (d.inclusionOk !== undefined ? '<ul class="clauses"><li>' + ck(d.inclusionOk) + '<span>each supp(f) ⊆ supp X ∪ supp Y (§3), for f : X → Y</span></li></ul>' : '') +
      (d.reps ? '<div class="eyebrow">orbits</div>' + morphList(listOf(d, 'reps')) : ''),
    o: P(d.count === 0 ? '⟨∅⟩ = ∅.' : 'Closed: ' + plural(d.count, 'orbit') + '; largest |supp(f)| = ' + N(d.maxSupp) + (d.bound !== undefined ? ' ≤ max |supp X ∪ supp Y| = ' + N(d.bound && d.bound.value !== undefined ? d.bound.value : d.bound) : '') + '.'),
  });
  R.split = d => ({
    i: P('μ(Σ) = ' + code(MU(d.mu)) + '.'),
    c: d.gens ? simpleTable(['generator', 'μ(Xf)', 'compared with μ(Σ)', ''], d.gens.map(g => [code(g.name || g.label), code(MU(g.imgMu)), g.top ? '=' : '<', g.top ? '<span class="pill top">top</span>' : '<span class="pill low">low</span>'])) : '',
    o: P('Σ<sub>top</sub>: ' + plural(d.ntop, 'generator') + '; Σ<sub>low</sub>: ' + plural(d.nlow, 'generator') + '.' + (d.ntop === 0 ? ' Σ<sub>top</sub> = ∅, so ⟨Σ<sub>top</sub>⟩ = ∅.' : '')),
  });
  const inOut = (lead, tIn, tOut) => d => ({
    i: certHTML(d.in, tIn, 'raise'),
    c: P(lead),
    o: certHTML(d.out, tOut, 'raise'),
  });
  R.inclusion = inOut('⟨Σ<sub>top</sub>⟩ ⊆ ⟨Σ⟩: the same morphism and witness; the word is read over Σ.', 'Over Σ<sub>top</sub>', 'Over Σ');
  R.lemma23b = inOut('Tags forgotten: the same F, x and A; the objects become the inner ones.', 'Over Σ~', 'Over Σ<sub>top</sub>');
  R.subst = inOut('Each letter h σ of Δ<sub>X†</sub> is replaced by its word over Σ~ (Δ<sub>X†</sub> ⊆ ⟨Σ~⟩).', 'Over Δ<sub>X†</sub>', 'Over Σ~');
  R.gamma = d => ({
    c: P(plural(d.compositions || 0, 'composition') + ' t l, t ∈ ⟨Σ<sub>top</sub>⟩, l ∈ Σ<sub>low</sub>, over every placement.') + (d.reps ? morphList(listOf(d, 'reps')) : ''),
    o: P('Γ: ' + plural(d.count || 0, 'orbit') + '.'),
  });
  R['gamma-prime'] = d => ({
    c: '<div class="eyebrow">objects ⌜Xf⌝</div>' + objTable(d.objects, { strong: false }) + '<div class="eyebrow">generators ⌜id<sub>Xf</sub> g⌝</div>' +
      morphList(d.gens, g => g.from ? '<span class="help">from ' + esc(g.from.join(', ')) + '</span>' : ''),
    o: muCmp('μ(Γ\')', d.mu, 'μ(Σ)', d.muSigma, muLess(d.mu, d.muSigma) ? 'smaller ✓, so the IH applies to Γ\'' : 'not smaller ✗'),
  });
  R.claim25 = d => ({
    i: certHTML(d.in, 'Over Γ\'', 'raise'),
    c: '<div class="eyebrow">the path f<sub>1</sub>, …, f<sub>n</sub>, read off the tags</div>' + morphList(d.path),
    o: certHTML(d.out, 'Over Γ: f<sub>2</sub>⋯f<sub>n</sub> on X<sub>1</sub>, witness (y<sub>0</sub>, A)', 'raise'),
  });
  R.claim26 = d => ({
    c: kv([['identities', N(d.ids)], ['Γ', N(d.gamma)], ['f<sub>1</sub> · untag(h)', N(d.composites)]]) +
      (d.boundOk !== undefined ? '<ul class="clauses"><li>' + ck(d.boundOk) + '<span>each |supp| ≤ |supp f<sub>1</sub>| + |supp h|</span></li></ul>' : '') + (d.reps ? morphList(listOf(d, 'reps')) : ''),
    o: P('⟨Γ⟩: ' + plural(d.count || 0, 'orbit') + '.'),
  });
  R.assemble = d => ({
    c: kv([['⟨Σ<sub>top</sub>⟩', N(d.top)], ['⟨Γ⟩', N(d.gamma)], ['⟨Γ⟩⟨Σ<sub>top</sub>⟩', N(d.product)]]) + (d.reps ? morphList(listOf(d, 'reps')) : ''),
    o: P('Closed: ⟨Σ⟩ has ' + plural(d.count || 0, 'orbit') + (d.maxSupp !== undefined ? '; largest |supp(f)| = ' + N(d.maxSupp) : '') + '.'),
  });
  R.nominalise = d => ({
    i: d.objects ? simpleTable(['object', 'enumerations of supp', 'strong before'], d.objects.map(o => [code(o.from && o.from.name), N(o.copies), okTxt(o.strongBefore)])) +
      (d.nomBound !== undefined ? P('<span class="help">Σ |supp X|!·|supp Y|! = ' + N(d.nomBound) + ' (the limit is checked before Σ~ is built)</span>') : '') : '',
    c: '<div class="eyebrow">objects of Σ~</div>' + objTable(d.after) + P(plural(d.ngens || 0, 'generator orbit') + '; every object strong: ' + okTxt((d.after || []).every(o => o.strong !== false)) + '.') + (d.reps ? morphList(listOf(d, 'reps')) : ''),
    o: muCmp('μ(Σ~)', d.mu, 'μ(Σ)', d.muSigma || d.mu, 'equal (Lemma 23(a))'),
  });
  R.forget = d => ({
    c: P(plural(d.before || 0, 'orbit') + ' of ⟨Σ~⟩ become ' + plural(d.after || 0, 'orbit') + ' of ⟨Σ<sub>top</sub>⟩ once tags are forgotten.') + (d.reps ? morphList(listOf(d, 'reps')) : ''),
    o: P('Closed: ⟨Σ<sub>top</sub>⟩ has ' + plural(d.after || 0, 'orbit') + '.'),
  });
  R.dagger = d => ({
    c: (d.objects || []).map(o => '<div><span class="mono">' + esc(o.name) + '</span> <span class="help">r = ' + o.r + ', d = ' + o.d + '</span>: X† = {' + (o.elems || []).map(e => esc(e)).join('; ') + '} <span class="help">(' + plural((o.elems || []).length, 'element') + ')</span></div>').join('') +
      (d.gens ? '<div class="eyebrow" style="margin-top:6px">f†</div>' + simpleTable(['generator', 'f†'], d.gens.map(g => [code(g.name), esc(Array.isArray(g.map) ? '[' + g.map.join(', ') + ']' : g.map)])) : ''),
    o: (d.Kterms ? simpleTable(['X†', 'Y†', 'surj(|X†|, |Y†|)'], d.Kterms.map(t => [esc(t.from), esc(t.to), N(t.surj)])) : '') + P('K = ' + N(d.K) + ' (proof of Lemma 21).'),
  });
  // A Δ_X† entry without a node id is paired, in order, with the GC calls made from this STRONG node in round k (origin "Lemma 21, round k").
  function roundNodes(d, n) {
    const need = (d.deltas || []).filter(x => x.count && x.node == null && x.reusedFrom == null);
    if (!need.length || !n) return;
    const kids = kidsOf(n.id).map(node).filter(c => c && c.kind === 'gc' && (c.origin === 'Lemma 21, round ' + d.k || c.sub === 'k = ' + d.k));
    if (kids.length === need.length) need.forEach((x, j) => { x.node = kids[j].id; });
  }
  R.round = (d, st, n) => (roundNodes(d, n), {
    i: P('E<sub>' + d.k + '</sub> = ⟨Σ⟩<sub>≤' + d.k + '</sub>: ' + plural(d.E || 0, 'orbit') + '.'),
    c: P('E<sub>' + d.k + '</sub> · Σ: ' + plural(d.prod || 0, 'orbit') + '. Δ<sub>X†</sub>: those p with p† compared with id<sub>X†</sub>: equal.') +
      (d.deltas && d.deltas.length ? simpleTable(['X†', '|Δ<sub>X†</sub>|', 'Theorem 15'], d.deltas.map(x => [esc(x.type), N(x.count), x.reusedFrom != null ? 'same input as ' + nodeLink(x.reusedFrom) : x.node != null ? nodeLink(x.node) : (x.count ? '' : 'empty: no call')])) : P('Every Δ<sub>X†</sub> is empty: no call of Theorem 15.')) +
      (d.deltas ? d.deltas.filter(x => x.reps && x.reps.length).map(x => '<div class="eyebrow">Δ<sub>X†</sub> for ' + esc(x.type) + '</div>' + morphList(x.reps)).join('') : ''),
    o: P(plural((d.deltas || []).filter(x => x.count && x.reusedFrom == null).length, 'call') + ' of Theorem 15' + ((d.deltas || []).some(x => x.reusedFrom != null) ? ', ' + plural(d.deltas.filter(x => x.reusedFrom != null).length, 'reused result') : '') + '.'),
  });
  R.reuse = d => ({ c: P('Δ<sub>X†</sub> equals, as a set of orbits, the input of ' + nodeLink(d.from) + (d.round !== undefined ? ' (round ' + d.round + ')' : '') + '; its result is reused.') });
  R.cut = d => {
    const k = d.k;
    let o = '';
    if (d.stop === 'K') o = P('k + 1 = ' + (k + 1) + ' compared with K = ' + N(d.K) + ': equal, so ⟨Σ⟩<sub>≤K</sub> = ⟨Σ⟩ (the text\'s end); E<sub>K</sub> · Σ ⊆ E<sub>K</sub> ✓.');
    else if (d.stop === 'stable') o = P('E<sub>' + (k + 1) + '</sub> compared with E<sub>' + k + '</sub> as sets of orbit keys: equal. The rounds stop here (not in the text; see above).');
    else o = P('E<sub>' + (k + 1) + '</sub>: ' + plural(d.count || 0, 'orbit') + ' (' + N(d.added || 0) + ' new), compared with E<sub>' + k + '</sub>: grows; k + 1 = ' + (k + 1) + ' < K = ' + N(d.K) + '. The rounds go on.');
    const cuts = (d.cuts || []).map(c => [code(c.word), (c.blocks || []).map(b => code(b.word) + ' ' + okTxt(b.ok)).join(' · ') || '—', okTxt(c.product && c.product.ok), c.tail ? code(c.tail.word) + ' ' + okTxt(c.tail.ok) : '—']);
    return {
      c: P(plural(d.states || 0, 'state') + ' (h, S); E<sub>' + (k + 1) + '</sub> = ⟨Σ⟩<sub>≤' + (k + 1) + '</sub>: ' + plural(d.count || 0, 'orbit') + ', ' + N(d.added || 0) + ' new. Cuts checked: ' + N(d.checked || 0) + '.') +
        (cuts.length ? simpleTable(['word f<sub>1</sub>⋯f<sub>n</sub>', 'blocks ∈ Δ<sub>X<sub>1</sub>†</sub>', 'product ∈ ⟨Δ<sub>X<sub>1</sub>†</sub>⟩', 'tail ∈ E<sub>' + k + '</sub>'], cuts, '') + (d.checked > cuts.length ? '<p class="more">first ' + cuts.length + ' of ' + N(d.checked) + ' shown; all checked</p>' : '') : ''),
      o,
    };
  };
  R['strong-closed'] = d => ({
    c: kv([['rounds', N(d.rounds)], ['K', N(d.K)], ['stop', d.stop === 'K' ? 'k + 1 = K (the text)' : d.stop === 'stable' || d.stop === 'D1' ? 'E<sub>k+1</sub> = E<sub>k</sub> (not in the text)' : esc(d.stop)], ['largest |supp|', N(d.maxSupp)]]) + (d.reps ? morphList(listOf(d, 'reps')) : ''),
    o: P('Closed: ⟨Σ~⟩ has ' + plural(d.count || 0, 'orbit') + '.'),
  });
  R['gc-input'] = d => ({
    i: objTable(d.object ? [d.object] : []) + '<ul class="clauses"><li>' + ck(d.oneOrbit) + '<span>the objects form one orbit</span></li><li>' + ck(d.strong) + '<span>strong</span></li></ul>' +
      P('μ(Δ) = ' + code(MU(d.mu)) + '; collapse point ' + code(d.bot || '⊥') + '.'),
    c: '<div class="eyebrow">SEMI? per generator: x f compared with x<sup>X→Y</sup> on #<sub>supp f ∪ supp Y</sub> X</div>' +
      morphList(d.gens, g => g.semi !== undefined ? '<span class="pill ' + (g.semi ? 'ok' : 'pump') + '">SEMI? ' + okTxt(g.semi) + '</span>' : ''),
  });
  R.quotient = d => ({
    i: P('Collapse point ' + code(d.bot || '⊥') + '; ' + plural(d.nZ || 0, 'choice') + ' of Z per generator orbit.'),
    c: '<div class="eyebrow">objects X/Z</div>' + objTable(d.objects, { strong: false }) + '<div class="eyebrow">Δ\' = {f/Z}: ' + plural(d.ngens || 0, 'orbit') + '</div>' +
      morphList(listOf(d, 'reps'), m => m.preimage ? '<span class="help">f = ' + esc(m.preimage) + '</span>' : ''),
    o: muCmp('μ(Δ\')', d.mu, '(r, d)', d.muDelta, muLess(d.mu, d.muDelta) ? 'smaller ✓ (Claim 10), so the IH applies to Δ\'' : 'not smaller ✗'),
  });
  R.claim11 = d => {
    const tr = d.trace ? simpleTable(['t', 'x<sub>t</sub>', 'x<sub>t</sub> ∈ #<sub>supp Z</sub> X<sub>t</sub>?'], d.trace.map(t => [t.t, code(t.pt), okTxt(t.exits)]), 'compact trace') : '';
    const wd = m => m ? code(m.word ? m.word.head + (m.word.len > 30 ? ' …' : '') : m.name) : null;
    let c = kv([['(X<sub>0</sub>, Z), the tag of dom h', d.X0 && d.Z ? code('(' + d.X0.name + ', ' + d.Z.name + ')') : null], ['x, the underlying point', d.in && d.in.x ? code(d.in.x) : null], ['⌜x⌝ h', d.xh ? code(d.xh) : null]]) +
      '<div class="eyebrow">preimages f<sub>1</sub>, …, f<sub>n</sub></div>' + morphList(d.preimages) + tr;
    if (d.case === 'transfer') c += P('No t ≥ 1 has x<sub>t</sub> ∈ #<sub>supp Z</sub> X<sub>t</sub>: the Transfer Lemma applies.');
    else if (d.case === 'remaining') {
      c += kv([['i (least exit)', N(d.i)], ['supp<sub>A</sub>(x)', d.suppA ? esc(setStr(d.suppA)) : null], ['A<sub>+</sub>', d.Aplus ? esc(setStr(d.Aplus)) : null], ['π', d.pi ? code(d.pi) : null], ['f<sup>π</sup>', d.f_pi ? (typeof d.f_pi === 'string' ? code(d.f_pi) : wd(d.f_pi)) : null], ['z = x<sup>π</sup> f<sub>1</sub>⋯f<sub>i</sub>', d.z ? code(d.z) : null], ['z g', d.zg ? code(d.zg) : null]]);
      const can = (t, m) => m ? '<div class="cmp">' + t + ': CAN? ' + okTxt(m.canonical) + (m.failAt ? ' (fails at ' + code(m.failAt) + ')' : '') + '</div>' + morphList([m]) : '';
      c += can('φ<sub>1</sub>', d.phi1) + can('g', d.g);
      if (d.facts) c += '<ul class="clauses">' + d.facts.map(f => '<li>' + ck(f.ok) + '<span>' + fmt(f.text) + '</span></li>').join('') + '</ul>';
    }
    const failed = d.case === 'remaining' && ((d.phi1 && d.phi1.canonical === false) || (d.g && d.g.canonical === false));
    return {
      i: certHTML(d.in, 'Over Δ\'', 'raise'),
      c,
      o: d.out ? certHTML(d.out, d.case === 'transfer' ? 'Over Δ (Transfer Lemma)' : 'Over Δ (the remaining case)', 'raise') : failed ? P('A morphism is not canonical: Lemma 14\'s proof is applied to it (next step).') : '',
    };
  };
  R.claim12 = d => ({
    c: kv([['M\' = orbits of ⟨Δ\'⟩', N(d.Mp)], ['N\' = largest |supp| in ⟨Δ\'⟩', N(d.Np)], ['N<sub>Δ</sub> = largest |supp| in Δ', N(d.ND)]]) +
      P('N = 2N<sub>Δ</sub> + (M\' − 1)(2N\' + 4N<sub>Δ</sub>) + N\' + 2N<sub>Δ</sub>' + (isNum(d.Mp) ? ' = 2·' + d.ND + ' + ' + (d.Mp - 1) + '·(2·' + d.Np + ' + 4·' + d.ND + ') + ' + d.Np + ' + 2·' + d.ND : '') + ' = <b>' + N(d.N) + '</b>.'),
  });
  R.saturate = d => {
    const f = d.fail;
    return {
      c: (d.levels ? simpleTable(['n', 'new orbits', 'largest |supp|, compared with N', 'CAN?'], d.levels.map(l => [l.n, N(l.new), N(l.maxSupp) + (l.maxSupp <= d.N ? ' ≤ ' : ' > ') + N(d.N), okTxt(l.canonical)])) : '') +
        (d.reps ? '<div class="eyebrow">orbits of ⟨Δ⟩</div>' + morphList(listOf(d, 'reps')) : ''),
      o: f ? '<div class="certbox raise"><div class="eyebrow">not canonical</div>' + morphList([f.phi].filter(Boolean)) + cmp('x φ', f.xphi, 'x<sup>X→Y</sup>', f.rebased, false) + P('at x = ' + code(f.x) + '. Lemma 14\'s proof is applied to it.') + '</div>'
        : P('Closed: ⟨Δ⟩ has ' + plural(d.count || 0, 'orbit') + '; every new morphism canonical; largest |supp| = ' + N(d.maxSupp) + ' ≤ N = ' + N(d.N) + '.'),
    };
  };
  R.lemma14 = d => {
    let c = '';
    if (d.step === 2 || d.beta) {
      c += P('Step 2: φ : X → Y with X ≠ Y.') + kv([['β', d.beta ? code(d.beta) : null], ['π', d.pi ? code(d.pi) : null], ['e (order of π)', d.e !== undefined ? N(d.e) : null], ['g = φ<sup>π</sup>⋯φ<sup>π<sup>e−1</sup></sup>', d.gLen !== undefined ? plural(d.gLen, 'letter') : null],
        ['B = supp<sub>X</sub>(x)', d.B ? esc(setStr(d.B)) : null], ['g<sub>B</sub>', d.gB ? code(typeof d.gB === 'string' ? d.gB : d.gB.word ? d.gB.word.head + (d.gB.word.len > 30 ? ' …' : '') : d.gB.name) : null], ['y<sub>0</sub> = x<sup>X→Y</sup>', d.y0 ? code(d.y0) : null]]);
      if (d.y0gB !== undefined) c += cmp('y<sub>0</sub> g<sub>B</sub>', d.y0gB, 'x', d.x, d.y0gB === d.x);
      if (d.psi) c += '<div class="eyebrow">ψ = g<sub>B</sub> φ</div>' + morphList([d.psi]);
    } else c += P('Step 1: φ is an endomorphism; ψ = φ, x<sub>0</sub> = x.');
    if (d.semi && d.semi.length) c += '<div class="eyebrow">SEMI?, where the proof uses it</div><ul class="clauses">' + d.semi.map(s => '<li>' + ck(s.ok) + '<span>' + fmt(s.at) + '</span></li>').join('') + '</ul>';
    return {
      i: (d.phi ? morphList([d.phi]) : '') + (d.x ? P('x = ' + code(d.x) + ' (from CAN?)') : '') + (d.xphi !== undefined && d.rebased !== undefined ? cmp('x φ', d.xphi, 'x<sup>X→Y</sup>', d.rebased, d.xphi === d.rebased) : ''),
      c,
      o: P('Step 1 on ψ: x<sub>0</sub> ψ = ' + code(d.x0img) + ', compared with #<sub>∅</sub> dom ψ: ' + (d.generic ? 'in it, so a trap' : 'not in it, so a leak') + '.') +
        (d.both ? P('<span class="help">Definition 5 at (x<sub>0</sub>, supp(dom ψ)), both clauses: trap ' + okTxt(d.both.trap) + ', leak ' + okTxt(d.both.leak) + '; the label is Step 1\'s (R9).</span>') : '') + certHTML(d.out, 'Lemma 14 gives', 'raise'),
    };
  };
  R.error = d => ({ o: '<div class="panel verdict infinite"><h2>Internal check ' + esc(d.code || '') + ' failed</h2><p class="why">' + esc(d.message || '') + (d.where ? ' <span class="help">(' + esc(d.where) + ')</span>' : '') + '</p><p class="help">This is a bug in the page, not a verdict.</p></div>' });
  R.verdict = (d, st) => ({ o: verdictBox(d, S.steps.indexOf(st)) });
  R.verify = d => ({ o: checksHTML(d) });
  function genericData(d) {
    return '<details class="generic"><summary class="help">the step\'s data</summary><pre>' + esc(JSON.stringify(d, null, 1).slice(0, 20000)) + '</pre></details>';
  }

  // ---------------------------------------------------------------- detail
  function headHTML(st, p) {
    const n = node(stepNode(st));
    const path = stepNode(st) !== null ? pathHTML(st.node) : '';
    const K = KIND[st.kind] || [st.kind, () => st.kind];
    let h = '<div class="dhead"><div class="eyebrow">Step ' + (p + 1) + (st.sec ? ' · ' + esc(st.sec) : '') + (path ? ' · ' + path : '') + '</div><h2>' + fmt(K[1](st, n)) + '</h2>';
    const reads = (st.reads || []).filter(k => READS[k] || k);
    if (reads.length) {
      const r0 = READS[reads[0]];
      h += '<div class="reads"><div class="r1">' + (r0 ? '<b>' + fmt(r0[0]) + '.</b> ' + fmt(r0[1]) : '<b>' + fmt(reads[0]) + '</b>') + '</div>' +
        (reads.length > 1 ? '<div class="r2">also: ' + reads.slice(1).map(k => READS[k] ? fmt(READS[k][0]) : fmt(k)).join(', ') + '</div>' : '') + '</div>';
    }
    if (st.reading) { const r = READINGS[st.reading]; h += '<p class="readline"><b>Reading ' + esc(st.reading) + ':</b> ' + (r ? fmt(r[1]) : '') + '</p>'; }
    if (st.notInText) h += '<p class="nit">' + fmt(st.notInText) + '</p>';
    return h + '</div>';
  }
  function renderDetail() {
    const d = $('detail');
    const st = S.steps[S.sel];
    copyTexts.clear();
    if (!st) { d.innerHTML = '<p class="help">' + (S.error ? esc(S.error) : S.busy ? 'Computing the first step…' : 'Load an example, or press Load.') + '</p>'; return; }
    const n = node(stepNode(st));
    let body;
    try {
      const f = R[st.kind];
      const parts = f ? f(st.data || {}, st, n) : { c: genericData(st.data || {}) };
      body = '<div class="blocks">' + blk('Inputs', parts.i) + blk('Computed', parts.c) + blk('Outcome', parts.o) + '</div>';
    } catch (e) {
      body = '<p class="status err">This step could not be shown: ' + esc(e.message) + '</p>' + genericData(st.data || {});
    }
    d.innerHTML = headHTML(st, S.sel) + body;
    wireDetails(d);
  }

  // ---------------------------------------------------------------- verdict panel
  function verdictBox(d, p) {
    if (!d) return '';
    const v = d.verdict;
    let h = '';
    if (v === 'closed') {
      const c = d.closed || {};
      const b = c.bound && typeof c.bound === 'object' ? c.bound : (c.bound !== undefined && c.bound !== null ? { value: c.bound } : null);
      h = '<div class="panel verdict finite"><h2>⟨Σ⟩ is orbit-finite: ' + plural(c.count || 0, 'orbit') + '</h2><p class="why">largest |supp(f)| = ' + N(c.maxSupp) + '; bound: ' +
        (b && b.value !== undefined ? N(b.value) + (b.source ? ' (' + esc(b.source) + ')' : '') : 'none stated') + '.</p>' +
        (c.reps && c.reps.length ? '<details class="fold"><summary class="help">the orbits, with a word each</summary>' + morphList(c.reps) + '</details>' : '') + '</div>';
    } else if (v === 'trap' || v === 'leak') {
      const c = d.cert || {};
      h = '<div class="panel verdict infinite"><h2>⟨Σ⟩ is orbit-infinite (Lemma 6): a ' + esc(v) + '</h2>' + certHTML(c, 'Certificate', '', true) + '</div>';
    } else if (v === 'open') {
      h = '<div class="panel verdict open"><h2>Not finished within the limit</h2><p class="why">' + esc(d.reason || '') + '</p></div>';
    } else if (v === 'error') {
      h = '<div class="panel verdict infinite"><h2>Internal check failed</h2><p class="why">' + esc(d.reason || '') + '</p><p class="help">A bug in the page, not a verdict.</p></div>';
    }
    const s = d.stats;
    if (s) h += '<div class="stats"><span>nodes <b>' + N(s.nodes) + '</b></span><span>IH calls <b>' + N(s.ihCalls) + '</b></span><span>depth <b>' + N(s.maxDepth) + '</b></span><span>steps <b>' + N(s.steps) + '</b></span><span>time <b>' + (isNum(s.ms) ? secs(s.ms) : '—') + '</b></span></div>';
    return h;
  }
  function checksHTML(d, fold) {
    if (!d) return '';
    let h = '<div class="checks">';
    const items = c => !fold || c.ok === false ? checksList(c.items) : '<details class="fold"><summary class="help">' + plural((c.items || []).length, 'item') + (c.ok ? ', all ✓' : '') + '</summary>' + checksList(c.items) + '</details>';
    const one = (title, trust, c) => '<div class="check"><h3>' + title + (c ? (c.ok === false ? ' <span class="bad">check failed</span>' : c.ok === true ? ' <span class="pill ok">✓</span>' : '') : '') + '</h3><div class="trust">' + esc((c && c.trust) || trust) + '</div>' +
      (c ? items(c) : '') + (c && c.ok === false ? '<p class="help">A failed check is a bug in the page, never a verdict.</p>' : '') + '</div>';
    h += one('Re-check', 'shares Core and Canon2 with the engine', d.recheck);
    if (d.concrete) h += one('Concrete check', 'shares only the parser', d.concrete);
    else if (d.kind === 'of') h += '<div class="check"><h3>Concrete check</h3><div class="trust">shares only the parser; it runs for traps and leaks</div></div>';
    if (d.lemma6 && d.lemma6.length) h += '<div class="check"><h3>Lemma 6\'s growth</h3><div class="trust">F<sub>n</sub> = f<sub>1</sub>⋯f<sub>n</sub>, each f<sub>i</sub> a copy of f renamed outside A</div>' +
      simpleTable(['n'].concat(d.lemma6.map(r => String(r.n))), [['|supp(F<sub>n</sub>) ∖ A|'].concat(d.lemma6.map(r => N(r.supp)))]) + '</div>';
    return h + (isNum(d.ms) ? '<p class="help">checked in ' + (d.ms < 1000 ? d.ms + ' ms' : secs(d.ms)) + '</p>' : '') + '</div>';
  }
  function d1Lines() {
    const out = [];
    S.steps.forEach((st, p) => { if (st.kind === 'cut' && st.data && (st.data.stop === 'stable' || st.data.stop === 'D1' || st.notInText)) out.push('<p class="d1line">Lemma 21: stopped at round ' + esc(st.data.k) + ' (not in the text, see <button class="steplink" data-pos="' + p + '">step ' + (p + 1) + '</button>).</p>'); });
    return out.join('');
  }
  function renderVPanel() {
    const el = $('vpanel');
    if (!S.loadedDsl) { el.hidden = true; return; }
    el.hidden = false;
    let h = '';
    const vp = S.steps.findIndex(s => s.kind === 'verdict');
    const fp = S.steps.findIndex(s => s.kind === 'verify');
    if (S.error && !S.steps.length) h = '<div class="panel verdict infinite"><h2>The definition was not run</h2><p class="why mono">' + esc(S.error) + '</p></div>';
    else if (vp >= 0) {
      h = verdictBox(S.steps[vp].data, vp) + '<p class="help">The verdict is <button class="steplink" data-pos="' + vp + '">step ' + (vp + 1) + '</button>' + (fp >= 0 ? '; the checks are <button class="steplink" data-pos="' + fp + '">step ' + (fp + 1) + '</button>' : '') + '.</p>';
      const vd = S.steps[vp].data || {};
      h += fp >= 0 ? checksHTML(S.steps[fp].data, true) : vd.verdict === 'open' || vd.verdict === 'error' ? '<p class="help">No checks: there is no answer to check.</p>' : '<p class="help">Checks: not run yet (the next step runs them).</p>';
      h += d1Lines();
      if (S.busy) h += liveBlock();
    } else if (S.verdict && S.done) h = verdictBox(S.verdict, -1);
    else if (S.error) h = '<div class="panel verdict infinite"><h2>Stopped by an error</h2><p class="why">' + esc(S.error) + '</p></div>';
    else if (S.busy || S.stopping) h = liveBlock();
    else if (S.paused) h = haltedBlock('paused', 'Paused: step ' + S.paused.step + ' ran past ' + secs(S.paused.budget), S.paused.info, 'Continue gives it ' + secs(2 * S.paused.budget) + ' more; Stop keeps the steps so far.');
    else if (S.halted) h = haltedBlock('paused', 'Stopped during step ' + S.stopped.step, S.stopped.info, 'The worker did not answer, so it was ended. The steps so far stay; their lists can no longer be opened. Load starts again.');
    else if (S.stopped) h = haltedBlock('paused', 'Stopped during step ' + S.stopped.step, S.stopped.info, 'Next step or Run to the end resumes it.');
    else {
      const c = curNode();
      h = '<div class="prog"><div class="p-head"><b>No verdict yet</b><span class="p-time">' + plural(S.steps.length, 'step') + ', ' + plural(S.order.length, 'node') + '</span></div>' +
        (c !== null ? '<div class="p-path"><span class="chip">' + esc(node(c).sec || '§') + '</span> ' + pathHTML(c) + ' · ' + esc(node(c).thm || '') + ' · <span class="pill running">' + esc(node(c).status) + '</span></div>' : '') +
        '<div class="help">Next step computes step ' + (S.steps.length + 1) + '; Run to the end goes on to the verdict.</div></div>';
    }
    if (el.__h !== h) { el.innerHTML = h; el.__h = h; wireDetails(el); }
  }

  // ---------------------------------------------------------------- render
  let lastDetail = '', renderTimer = null, liveTimer = null;
  function render() {
    clearTimeout(renderTimer); renderTimer = null;
    renderStatus(); renderTree(); renderVPanel();
    const key = S.gen + ':' + S.sel + ':' + (S.steps[S.sel] ? 1 : 0) + (S.error ? 'e' : '') + (S.busy ? 'b' : '');
    if (key !== lastDetail) { renderDetail(); lastDetail = key; }
  }
  function schedule() { if (!renderTimer) renderTimer = setTimeout(render, 120); }
  function scheduleLive() { if (!liveTimer) liveTimer = setTimeout(() => { liveTimer = null; renderStatus(); renderVPanel(); renderTree(); }, 100); }

  // ------------------------------------------------------------ navigation
  function next() {
    if (S.sel < S.steps.length - 1) { select(S.sel + 1); return; }
    if (S.paused) { cont(); return; }
    if (!S.busy && !finished()) compute('next');
  }
  function prev() { if (S.sel > 0) { S.sel--; S.follow = false; openPathTo(S.sel); render(); } }
  $('b-next').addEventListener('click', next);
  $('b-fwd').addEventListener('click', next);
  $('b-prev').addEventListener('click', prev);
  $('b-all').addEventListener('click', () => compute('run'));
  $('b-cont').addEventListener('click', cont);
  $('b-halt').addEventListener('click', stop);
  $('rb-stop').addEventListener('click', stop);
  $('b-load').addEventListener('click', () => { S.exampleId = null; renderLib(); showNote(null); load($('dsl').value); });
  document.addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('textarea, input, select')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
  });

  // --------------------------------------------------------------- library
  const EXAMPLES = typeof Examples !== 'undefined' && Array.isArray(Examples) ? Examples : [];
  const exById = id => EXAMPLES.find(e => e.id === id) || null;
  function showNote(ex) {
    $('exnote-panel').hidden = !ex;
    if (!ex) return;
    $('ex-title').innerHTML = fmt(ex.title);
    $('ex-expect').innerHTML = fmt((ex.expect ? 'Expected: ' + ex.expect : '') + (ex.heavy ? ' · heavy' + (ex.time ? ': ' + ex.time : '') : ''));
    $('ex-path').innerHTML = ex.path ? 'Path: ' + fmt(ex.path) : '';
    $('ex-note').innerHTML = (ex.where ? fmt(ex.where) + '. ' : '') + fmt(ex.note || '');
  }
  function renderLib() {
    const groups = [];
    for (const ex of EXAMPLES) { let g = groups.find(x => x.name === ex.group); if (!g) groups.push(g = { name: ex.group, items: [] }); g.items.push(ex); }
    $('lib-list').innerHTML = groups.length ? groups.map(g => '<div class="lib-group"><div class="help" style="font-weight:600">' + fmt(g.name) + '</div>' + g.items.map(ex => '<button data-id="' + esc(ex.id) + '"' + (ex.id === S.exampleId ? ' class="active"' : '') + '><span class="t">' + fmt(ex.title) + '</span><span class="x">' + fmt(ex.expect || '') + (ex.heavy ? '<span class="heavy">heavy' + (ex.time ? ', ' + esc(ex.time) : '') + '</span>' : '') + '</span></button>').join('') + '</div>').join('')
      : '<p class="help">No library in this build.</p>';
  }
  $('lib-list').addEventListener('click', e => { const b = e.target.closest('button[data-id]'); if (b) openExample(b.dataset.id); });
  function openExample(id, plan) {
    const ex = exById(id); if (!ex) return false;
    S.exampleId = id; renderLib(); showNote(ex);
    $('dsl').value = ex.dsl;
    load(ex.dsl, plan);
    return true;
  }

  // ---------------------------------------------------------------- random
  const drawParams = () => ({ category: $('r-kind').value === 'cat', maxOrbits: +$('r-orbits').value, maxDim: +$('r-dim').value, minDim: Math.min(2, +$('r-dim').value),
    maxGens: +$('r-gens').value, maxSupport: +$('r-supp').value, pumpFreeGens: $('r-free').checked, tlFreeGens: $('r-free').checked });
  const hasRandom = () => typeof Random !== 'undefined' && Random && typeof Random.randomExample === 'function';
  if (!hasRandom()) { $('r-draw').disabled = true; $('r-msg').textContent = FIXTURE_MODE ? 'Random draws need the engine build (this is the fixture build).' : 'Random draws are not available in this build.'; }
  $('r-draw').addEventListener('click', () => {
    if (!hasRandom()) return;
    let seed = +$('r-seed').value, tries = 0, ex = null;
    const Pm = drawParams();
    while (tries < 400) { let e = null; try { e = Random.randomExample(seed, Pm); } catch (err) { e = null; } seed++; tries++; if (e && e.built && !e.trivial && !e.genPump && !e.genTL) { ex = e; break; } }
    if (!ex) { $('r-msg').textContent = 'No usable draw in 400 seeds; loosen the settings.'; return; }
    $('r-seed').value = seed;
    $('r-msg').textContent = 'Loaded seed ' + ex.seed + (tries > 1 ? ' (' + (tries - 1) + ' unusable seeds skipped)' : '') + '. The seed field moved on, so the next draw is new.';
    S.exampleId = null; renderLib();
    showNote({ title: 'Random ' + (Pm.category ? 'category' : 'monoid') + ', seed ' + ex.seed, expect: '', note: '' });
    $('dsl').value = ex.dsl;
    load(ex.dsl);
  });

  // ----------------------------------------------------------------- batch
  let BW = null; const brows = [];
  const resHTML = r => r.result === 'closed' ? '<span class="v-finite">closed · ' + N(r.count) + '</span>' : (r.result === 'trap' || r.result === 'leak') ? '<span class="v-infinite">' + esc(r.result) + (r.depth !== undefined ? ' · depth ' + r.depth : '') + '</span>'
    : r.result === 'open' ? '<span class="v-open">open</span>' : '<span class="v-infinite">error</span>';
  function renderBatch() {
    const t = $('b-table'); t.hidden = !brows.length;
    t.innerHTML = '<tr><th class="num">seed</th><th>result</th><th>μ</th><th class="num" title="IH calls">IH</th><th class="num">nodes</th><th class="num">s</th><th title="re-check, then concrete check">checks</th></tr>' + brows.map((r, i) =>
      '<tr class="pick" data-i="' + i + '" title="' + esc(r.err || r.where || '') + '"><td class="num mono">' + esc(r.seed) + '</td><td>' + resHTML(r) + '</td><td class="mono">' + (r.mu ? MU(r.mu) : '—') + '</td><td class="num">' + N(r.ih) + '</td><td class="num">' + N(r.nodes) + '</td><td class="num">' + (isNum(r.ms) ? (r.ms / 1000).toFixed(1) : '—') + '</td><td class="ck" title="re-check ' + okTxt(r.recheck) + ', concrete check ' + okTxt(r.concrete) + '">' + okTxt(r.recheck) + okTxt(r.concrete) + '</td></tr>').join('');
  }
  function batchSummary(total, done) {
    const c = { closed: 0, trap: 0, leak: 0, open: 0, error: 0 }; let fails = 0;
    for (const r of brows) { c[r.result in c ? r.result : 'error']++; if (r.recheck === false || r.concrete === false) fails++; }
    return brows.length + ' of ' + total + ': ' + c.closed + ' closed, ' + c.trap + ' trap, ' + c.leak + ' leak, ' + c.open + ' open, ' + c.error + ' error · check failures: ' + fails + (done ? '. Done.' : '');
  }
  $('b-table').addEventListener('click', e => {
    const tr = e.target.closest('tr.pick'); if (!tr) return;
    const r = brows[+tr.dataset.i]; if (!r || !r.dsl) return;
    S.exampleId = null; renderLib();
    showNote({ title: 'Random ' + ($('r-kind').value === 'cat' ? 'category' : 'monoid') + ', seed ' + r.seed, expect: 'batch result: ' + (r.result === 'closed' ? 'closed, ' + r.count + ' orbits' : r.result), note: r.where ? 'Open in the batch at: ' + r.where + '.' : '' });
    $('dsl').value = r.dsl; load(r.dsl);
  });
  $('b-run').addEventListener('click', () => {
    if (BW) BW.terminate();
    brows.length = 0; renderBatch();
    const count = Math.max(1, +$('b-count').value || 1);
    $('b-run').disabled = true; $('b-stop').disabled = false;
    $('b-msg').textContent = 'running…';
    try {
      BW = newWorker(m => {
        if (m.type === 'row') { brows.push(m.row); renderBatch(); $('b-msg').textContent = batchSummary(count, false); }
        else if (m.type === 'batchdone' || m.type === 'error') {
          $('b-run').disabled = false; $('b-stop').disabled = true;
          $('b-msg').textContent = m.type === 'error' ? 'error: ' + m.message : batchSummary(count, true);
          if (BW) BW.terminate(); BW = null;
        }
      });
      BW.postMessage({ cmd: 'batch', seed: +$('r-seed').value, count, budget: 1000 * Math.max(1, +$('b-time').value || 8), params: drawParams() });
    } catch (e) { $('b-msg').textContent = 'error: ' + (e.message || e); $('b-run').disabled = false; $('b-stop').disabled = true; }
  });
  $('b-stop').addEventListener('click', () => { if (BW) { BW.terminate(); BW = null; } $('b-run').disabled = false; $('b-stop').disabled = true; $('b-msg').textContent = batchSummary(+$('b-count').value || 0, false) + ' Stopped.'; });

  // ---------------------------------------------------------------- docs
  $('readings-table').innerHTML = '<tr><th></th><th>where the text is not effective</th><th>the page\'s reading</th></tr>' +
    Object.keys(READINGS).map(k => '<tr><td>' + k + '</td><td>' + fmt(READINGS[k][0]) + '</td><td>' + fmt(READINGS[k][1]) + '</td></tr>').join('');
  if (FIXTURE_MODE) $('fixture-banner').hidden = false;

  // ------------------------------------------------------------------ state across reloads
  function snapshot() {
    const f = {};
    for (const id of FIELDS) { const el = $(id); if (el) f[id] = el.type === 'checkbox' ? el.checked : el.value; }
    const text = $('dsl').value;
    return { v: 1, f, dsl: S.loadedDsl, text: text !== S.loadedDsl ? text : undefined, ex: S.exampleId, sel: S.sel, n: S.steps.length, end: S.done };
  }
  function start(d) {
    d = d || {};
    if (d.f) for (const id of FIELDS) { const el = $(id); if (el && d.f[id] !== undefined) { if (el.type === 'checkbox') el.checked = !!d.f[id]; else el.value = d.f[id]; } }
    if (innerWidth < 1020) for (const id of ['lib-panel', 'rand-panel', 'batch-panel']) $(id).open = false;
    renderLib();
    if (d.v === 1 && typeof d.dsl === 'string' && d.dsl) {
      S.exampleId = d.ex && exById(d.ex) ? d.ex : null; renderLib(); showNote(exById(S.exampleId));
      $('dsl').value = typeof d.text === 'string' ? d.text : d.dsl;
      // recompute the d.n steps the snapshot had, one Next at a time (each under the per-step budget), and no
      // more: a restore never starts Run to the end on its own, even if the run had reached its verdict
      load(d.dsl, { steps: Math.max(1, d.n | 0), end: false, sel: isNum(d.sel) ? d.sel : null });
    } else if (!openExample(DEFAULT_EX)) { if (EXAMPLES.length) openExample(EXAMPLES[0].id); else render(); }
  }
  try { window.claude && window.claude.hot && window.claude.hot.snapshot && window.claude.hot.snapshot(snapshot); } catch (e) { /* no host */ }
  const hot = window.claude && window.claude.hot;
  if (hot && typeof hot.ready === 'function') hot.ready(start);
  else start((hot && hot.data) || {});
})();
