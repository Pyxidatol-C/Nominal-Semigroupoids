// ============================================================================
//  ui.js — the page (design-minimal.md, round2.md): example chips, the dice, Clear
//  and the lined definition box; a worker that runs the proof of Theorem 7 one step
//  at a time; a sticky run bar (the arrow buttons ◂ ▸ ■, the verdict chip », one
//  progress line); the recursion tree of calls with its step pills; the selected
//  step (Outcome, then collapsed Inputs and Computed); under the definition, the two
//  naive panels (Saturation, Traps and leaks), run by » in their own worker.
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
  // digit runs of 4 or more inside engine text (briefs, reasons) grouped as N() groups numbers: 5398 → 5,398
  const grp = s => String(s == null ? '' : s).replace(/(?<![\w.,])\d{4,}(?![\w,])/g, m => m.replace(/\B(?=(\d{3})+(?!\d))/g, ','));
  // an open verdict's reason without the engine's own "not finished within the limit: " (the page says "not finished" once)
  const openReason = r => grp(String(r || '').replace(/^not finished within the limit:\s*/i, ''));
  const MU = m => !m ? '(−∞, 0)' : '(' + (m[0] === null || m[0] === undefined || m[0] === -Infinity ? '−∞' : m[0]) + ', ' + m[1] + ')';
  const plural = (n, w, ws) => N(n) + ' ' + (n === 1 ? w : (ws || w + 's'));
  const pl = (n, w) => (isNum(n) ? n.toLocaleString('en-US') : String(n)) + ' ' + (n === 1 ? w : w + 's');   // plain text, for titles
  const setStr = A => !A || !A.length ? '∅' : '{' + A.join(', ') + '}';
  const secs = ms => (ms / 1000).toFixed(ms < 10000 ? 1 : 0) + ' s';
  const secs1 = ms => (Math.max(0, ms) / 1000).toFixed(1) + ' s';           // while computing: always one decimal
  const dur = ms => ms < 1000 ? Math.round(ms) + ' ms' : secs(ms);
  const runTime = ms => ms < 100 ? Math.round(ms) + ' ms' : secs(ms);             // a whole run: 0.6 s, but 12 ms, not 0.0 s
  const norm = s => String(s == null ? '' : s).split('\n').map(l => l.trim()).filter(Boolean).join('\n');   // the model's
  const ck = b => b === true ? '<span class="ck">✓</span>' : b === false ? '<span class="ck no">✗</span>' : '<span class="ck na">–</span>';
  const okTxt = b => b === true ? '✓' : b === false ? '✗' : '–';

  // ------------------------------------------------------------ constants
  // The worker is built from these script blocks, in this order (build.mjs asserts the same list).
  const WORKER_IDS = ['src-core', 'src-canon2', 'src-dsl', 'src-random', 'src-objects', 'src-nominal', 'src-engine', 'src-concrete', 'src-verify', 'src-serial', 'src-naive'];
  const FIXTURE_ID = 'src-fixtures';
  const FIXTURE_MODE = !!$(FIXTURE_ID);
  const HAS_NAIVE = !FIXTURE_MODE && !!$('src-naive');   // the naive panels need the engine build
  const NO_BUDGET = 1e13;            // run to the end: no pause (the user's decision); Stop ends it
  const STOP_GRACE = 1200;           // ms to wait for the worker to answer Stop before ending it
  const STALE_MS = 2000;             // a progress report older than this is flagged
  const STOP_DELAY = 300;            // Stop and the live progress line appear after this many ms of computing
  const DEFAULT_EX = 'se';
  const AUTO_COLLAPSE_DEPTH = 3;     // closed subtrees with > 3 calls collapse on their own from this depth on
  const SUB_MAX = 28;                // a node's sub longer than this is cut in the tree (the full text is in the title)
  const LADDER_MAX = 4;
  const FIELDS = ['r-kind', 'r-seed', 'r-orbits', 'r-dim', 'r-gens', 'r-supp', 'r-free', 'b-count', 'b-time', 'o-time'];
  const COMPUTING = new Set(['load', 'busy', 'run', 'stopping']);
  const NV_COMPUTING = new Set(['start', 'run', 'stopping']);
  // the controls' icons (round2.md §4.1), 16 × 16
  const ICON = {
    prev: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5L5.5 8l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5L10.5 8 6 12.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    run: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3.5L7.5 8 3 12.5M8.5 3.5L13 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    stop: '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><rect x="4" y="4" width="8" height="8" rx="1.5" fill="currentColor"/></svg>',
  };

  // Appendix B: key → [name, statement]; the names are the refs of a step, the statements their titles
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
  // §1.12: [where the text is not effective, the page's reading]; shown as the titles of the R-number refs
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
  // R1 and R2 are on no engine step: these display-only extras keep them reachable
  const EXTRA_READINGS = { claim11: ['R1'], lemma14: ['R1'], verify: ['R1'], 'gc-input': ['R2'], saturate: ['R2'] };
  // steps the text does not have, decided from the kind (display only); D1's cut step carries st.notInText from the engine
  const NIT = {
    reuse: 'Not in the text: Δ_X† equals the input of an earlier call of Theorem 15, whose result is reused rather than computed again.',
    verify: 'Not in the text: the page\'s own checks of its answer, a re-check and, for traps and leaks, a concrete check.',
  };
  const DEF5 = 'With A ⊇ supp X and x ∈ X, an endomorphism f of X is a trap if it generically fixes Orbit_A(x) and Orbit_A(xf), and xf ≠ x; a leak if it generically fixes Orbit_A(x) and xf misses an atom of supp_A(x).';
  // step kinds: [short label on the pill, title (a function of the step and its node)]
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
  // the counts serial.js sends (progressData), in this order
  const COUNT_ORDER = ['round', 'level', 'states', 'orbits', 'compositions', 'tests', 'cuts'];
  const COUNT_WORD = { states: 'state', orbits: 'orbit', compositions: 'composition', tests: 'canonicity test', cuts: 'cut' };

  // -------------------------------------------------------------- workers
  // the proof's worker and the batch end with Serial.workerMain, the naive panels' worker with Naive.workerMain
  const ENTRY = { proof: '\nSerial.workerMain(self);', naive: '\nNaive.workerMain(self);' };
  function workerSource(entry) {
    if (FIXTURE_MODE) return $(FIXTURE_ID).textContent + '\nFixtureWorker.main(self);';
    return WORKER_IDS.map(id => { const el = $(id); if (!el) throw new Error('missing script block ' + id); return el.textContent; }).join('\n') + entry;
  }
  const workerURLs = {};   // one blob URL per entry, each made once
  function newWorker(onmsg, entry) {
    entry = entry || ENTRY.proof;
    if (!workerURLs[entry]) workerURLs[entry] = URL.createObjectURL(new Blob([workerSource(entry)], { type: 'text/javascript' }));
    const w = new Worker(workerURLs[entry]);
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
    progress: null, progressAt: 0, t0: 0, tStep: 0, waitAt: 0, budget: 20000, lastStepMs: null, computeMs: 0, stopEarly: false,
    collapsed: new Map(), pendingDetails: new Map(), exampleId: null, plan: null, ranToEnd: false, stopTimer: null, drawMsg: null,
    userTime: null,   // the user's seconds per step while a definition's max-time N is in the field
  };
  const budget = () => 1000 * Math.max(1, +$('o-time').value || 20);
  function resetRun() {
    Object.assign(S, { info: null, loaded: false, nodes: new Map(), order: [], kids: new Map(), steps: [], posOfI: new Map(), sel: -1, follow: true,
      busy: false, mode: null, paused: null, stopped: null, stopping: false, halted: false, done: false, verdict: null, error: null,
      progress: null, progressAt: 0, waitAt: 0, collapsed: new Map(), pendingDetails: new Map(), plan: null, ranToEnd: false, lastStepMs: null, computeMs: 0, stopEarly: false });
    clearTimeout(S.stopTimer);
  }
  // a step that paused or was stopped and then goes on: the wait does not count as its compute time
  function resumeClock() { const now = Date.now(); S.tStep = S.waitAt ? S.tStep + (now - S.waitAt) : now; S.waitAt = 0; }
  // Stop and the live progress line wait STOP_DELAY ms; look again then
  const laterBar = () => setTimeout(() => { if (S.busy) renderBar(); }, STOP_DELAY + 10);

  function load(dsl, plan) {
    if (S.w) S.w.terminate();
    S.gen++;
    resetRun(); naiveReset();
    S.loadedDsl = dsl; S.drawMsg = null;
    S.plan = Object.assign({ steps: 1, end: false, sel: null, naive: false }, plan || {});
    S.busy = true; S.mode = 'load'; S.t0 = S.tStep = Date.now();
    const g = S.gen;
    try { S.w = newWorker(m => { if (g === S.gen) onMsg(m); }); }
    catch (e) { S.busy = false; S.error = 'the worker could not start: ' + (e.message || e); render(); return; }
    S.w.postMessage({ cmd: 'load', dsl });
    render(); laterBar();
  }
  const finished = () => S.done || !!S.error || S.halted;
  function compute(mode, b) {
    if (!S.w || finished() || S.busy) return;
    S.busy = true; S.mode = mode; S.paused = null; S.stopped = null; S.t0 = Date.now(); resumeClock(); S.follow = true; S.stopEarly = false; S.drawMsg = null;
    if (mode === 'run') S.ranToEnd = true;
    S.budget = mode === 'run' ? NO_BUDGET : (b || budget());
    S.w.postMessage({ cmd: mode === 'run' ? 'run' : 'next', budget: S.budget });
    render(); laterBar();
  }
  function cont() {
    if (!S.paused || !S.w) return;
    const b = 2 * S.paused.budget;
    S.paused = null; S.busy = true; S.mode = 'next'; S.budget = b; S.t0 = Date.now(); resumeClock(); S.follow = true; S.stopEarly = true; S.drawMsg = null;   // Stop was on screen: it stays
    S.w.postMessage({ cmd: 'continue', budget: b });
    render(); laterBar();
  }
  function stop() {
    S.drawMsg = null;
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
  // ■: the proof (when busy or paused) and the naive worker (when it computes)
  function stopAll() { naiveStop(); stop(); renderBar(); }

  // ---------------------------------------------------------------- the naive panels' worker (round2.md §5)
  // state: idle, start (reading the definition), run, stopping, stopped, halted (ended by the grace timer), done, error.
  // The time shown while computing is base + (now − t0): base adds the computed span at every pause.
  const NV = { w: null, gen: 0, dsl: null, state: 'idle', p: null, pAt: 0, t0: 0, goAt: 0, base: 0, levels: [], res: null, err: null, stopTimer: null };
  const nvComputing = () => NV_COMPUTING.has(NV.state);
  const keepCopy = new Map();   // the Copy texts of the naive certificate (the step detail clears its own on every render)
  function naiveReset() {
    if (NV.w) NV.w.terminate();
    clearTimeout(NV.stopTimer);
    NV.gen++;
    Object.assign(NV, { w: null, dsl: null, state: 'idle', p: null, pAt: 0, t0: 0, goAt: 0, base: 0, levels: [], res: null, err: null, stopTimer: null });
    keepCopy.clear();
    if (HAS_NAIVE) for (const id of ['satMore', 'tlMore']) $(id).open = false;
  }
  // » (either): a new worker on the loaded definition (idle, halted), or go on (stopped); otherwise nothing
  function naiveGo() {
    if (!HAS_NAIVE) return;
    if (NV.state === 'stopped' && NV.w) { NV.state = 'run'; NV.t0 = NV.goAt = Date.now(); NV.w.postMessage({ cmd: 'resume' }); renderBar(); return; }
    if (NV.state !== 'idle' && NV.state !== 'halted') return;
    if (!S.loaded || !S.loadedDsl) return;
    naiveReset();
    NV.dsl = S.loadedDsl; NV.state = 'start'; NV.t0 = NV.goAt = Date.now();
    const g = NV.gen;
    try { NV.w = newWorker(m => { if (g === NV.gen) onNaive(m); }, ENTRY.naive); }
    catch (e) { NV.w = null; NV.state = 'error'; NV.err = 'the worker could not start: ' + (e.message || e); renderBar(); return; }
    NV.w.postMessage({ cmd: 'start', dsl: NV.dsl });
    renderBar();
  }
  function naiveStop() {
    if (NV.state === 'start') { naiveReset(); return; }   // nothing computed yet: back to idle
    if (NV.state !== 'run' || !NV.w) return;
    NV.state = 'stopping';
    NV.w.postMessage({ cmd: 'stop' });
    clearTimeout(NV.stopTimer);
    NV.stopTimer = setTimeout(() => {
      if (NV.state !== 'stopping') return;
      if (NV.w) NV.w.terminate();
      NV.w = null; NV.gen++; NV.base += Date.now() - NV.t0; NV.state = 'halted';
      renderBar();
    }, STOP_GRACE);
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
        if (NV.w) NV.w.terminate();   // the posted result is all the page needs: free the store at once
        NV.w = null;
        break;
      case 'error':
        clearTimeout(NV.stopTimer);
        NV.err = m.message || 'error'; NV.state = 'error';
        if (NV.w) NV.w.terminate();
        NV.w = null;
        break;
      default: return;
    }
    scheduleNaive();
  }
  let naiveTimer = null;
  function scheduleNaive() { if (!naiveTimer) naiveTimer = setTimeout(() => { naiveTimer = null; renderBar(); }, 100); }
  function onMsg(m) {
    switch (m.type) {
      case 'loaded':
        S.info = m.info || {}; S.loaded = true; S.busy = false; S.mode = null;
        // a definition's max-time N is its own: the field shows N while it is loaded, then the user's value again
        if (S.info.stepSeconds) { if (S.userTime === null) S.userTime = $('o-time').value; $('o-time').value = S.info.stepSeconds; }
        else if (S.userTime !== null) { $('o-time').value = S.userTime; S.userTime = null; }
        runPlan(); render(); return;
      case 'node': upsertNode(m.node); schedule(); return;
      case 'step': {
        const st = m.step; const p = S.steps.length;
        S.steps.push(st); if (st.i !== undefined) S.posOfI.set(st.i, p);
        const now = Date.now();
        S.lastStepMs = now - S.tStep; S.computeMs += S.lastStepMs; S.tStep = now; S.progress = null;   // a report belongs to the step being computed
        if (S.follow) S.sel = p;
        if (st.kind === 'verify' || (st.kind === 'verdict' && st.data && (st.data.verdict === 'open' || st.data.verdict === 'error'))) S.done = true;
        if (S.mode !== 'run' || S.done) { S.busy = false; }
        if (!S.busy) { runPlan(); render(); } else schedule();
        return;
      }
      case 'progress': S.progress = m.info || null; S.progressAt = Date.now(); scheduleLive(); return;
      case 'paused':
        clearTimeout(S.stopTimer);
        S.busy = false; S.waitAt = Date.now();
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
    if (P.naive) { P.naive = false; naiveGo(); }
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
  const nodeName = n => fmt(n.label) + (n.sub ? ' (' + fmt(n.sub) + ')' : '');
  const plainPath = id => pathOf(id).map(n => n.label + (n.sub ? ' (' + n.sub + ')' : '')).join(' › ');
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
  // a step the text does not have: the explanation (the not-in-the-text tag's title), or null
  const nitOf = st => st ? (st.notInText || NIT[st.kind] || null) : null;
  const d1Step = () => S.steps.find(st => st.kind === 'cut' && (st.notInText || (st.data && (st.data.stop === 'stable' || st.data.stop === 'D1'))));

  // ---------------------------------------------------------------- the run bar: state, Next, Stop, the verdict chip, progress
  const EXAMPLES = typeof Examples !== 'undefined' && Array.isArray(Examples) ? Examples : [];
  const exById = id => EXAMPLES.find(e => e.id === id) || null;
  const exampleOf = text => { const t = norm(text); return t ? EXAMPLES.find(e => norm(e.dsl) === t) || null : null; };
  function runState() {
    if (S.error) return 'error';
    if (S.stopping) return 'stopping';
    if (S.busy) return S.mode === 'load' ? 'load' : S.mode === 'run' ? 'run' : 'busy';
    if (S.paused) return 'paused';
    if (S.halted) return 'halted';
    if (S.stopped) return 'stopped';
    if (S.done) return 'done';
    if (S.w && S.loaded) return 'idle';
    return 'empty';
  }
  const textStaleOf = txt => norm(txt) !== norm(S.loadedDsl);
  const isStale = () => textStaleOf($('dsl').value) || !S.w;
  function countsText(info) {
    const c = (info && info.counts) || {}, what = (info && info.what) || '';
    const parts = [];
    for (const k of COUNT_ORDER) {
      const v = c[k];
      if (v === undefined || v === null) continue;
      if (k === 'round') { if (!/\bround\b/.test(what)) parts.push('round ' + N(v)); continue; }
      if (k === 'level') { parts.push('level ' + N(v)); continue; }
      if (v === 0 || v === '0') continue;   // run totals, present (often 0) in every report
      parts.push(plural(v, COUNT_WORD[k] || k));
    }
    return parts.join(' · ');
  }
  function liveTitle(p) {
    const id = p && p.node !== undefined && S.nodes.has(p.node) ? p.node : curNode();
    const n = id !== null ? node(id) : null;
    const ih = Math.max(0, S.order.filter(x => node(x).kind === 'solve').length - 1);
    return [n ? plainPath(id) : '', p && p.proc ? (PROC[p.proc] || p.proc) : n ? (n.thm || '') : '', pl(S.order.length, 'node') + ', ' + pl(ih, 'IH call')].filter(Boolean).join(' · ');
  }
  const verdictStep = () => S.steps.find(s => s.kind === 'verdict') || null;
  // the line says the steps and the time (the page's: the steps' compute time, without the pauses between Next
  // clicks; the engine's stats.ms runs from the load, pauses included, and its stats.steps stops before the verdict)
  function statsTitle(s) {
    if (!s) return '';
    return [pl(s.nodes, 'node'), pl(s.ihCalls, 'IH call'), 'depth ' + s.maxDepth].join(' · ');
  }
  // the progress line: {html, cls, title, dock}, or null to keep what is on screen (the first STOP_DELAY ms of a
  // computation). dock: the same parts for the dock, the ones that change first (its line is cut at narrow widths)
  function progressOf(state, textStale, empty) {
    const now = Date.now();
    if (COMPUTING.has(state)) {
      if (state === 'stopping') return { html: 'stopping…' };
      const el = now - S.t0;
      if (el < STOP_DELAY) return null;
      if (state === 'load') return { html: 'reading the definition… ' + secs1(el) };
      const p = S.progress && S.progressAt >= S.t0 ? S.progress : null;
      const step = 'step ' + (S.steps.length + 1), what = p && p.what ? fmt(p.what) : '', c = countsText(p), t = secs1(el);
      const last = Math.max(S.progressAt, S.tStep, S.t0);
      const late = now - last > STALE_MS ? 'no report for ' + secs1(now - last) : '';
      const h = [step, what, c, t].filter(Boolean).join(' · ') + (late ? '<span class="late"> · ' + late + '</span>' : '');
      const dock = [step, t, late ? '<span class="late">' + late + '</span>' : '', c, what].filter(Boolean).join(' · ');
      return { html: h, title: liveTitle(p), dock };
    }
    if (S.drawMsg) return { html: '<span class="late">' + esc(S.drawMsg) + '</span>' };
    if (textStale || empty) return { html: '' };
    if (S.error) return { html: esc(S.error), cls: 'err' };
    if (S.paused) { const c = countsText(S.paused.info); return { html: 'paused: step ' + S.paused.step + ' ran past ' + secs(S.paused.budget) + (c ? ' · ' + c : ''), title: liveTitle(S.paused.info) }; }
    if (S.halted) return { html: 'stopped in step ' + S.stopped.step + ' · worker ended' };
    if (S.stopped) { const c = countsText(S.stopped.info); return { html: 'stopped in step ' + S.stopped.step + (c ? ' · ' + c : ''), title: liveTitle(S.stopped.info) }; }
    if (S.done) {
      const vs = verdictStep(); const st = (vs && vs.data && vs.data.stats) || (S.verdict && S.verdict.stats) || null;
      return { html: plural(S.steps.length, 'step') + ' · ' + runTime(S.computeMs), title: statsTitle(st) };
    }
    if (S.steps.length) return { html: 'step ' + S.steps.length + (isNum(S.lastStepMs) ? ' · ' + dur(S.lastStepMs) : '') };
    return { html: '' };
  }
  function boundOf(c) { return c && c.bound && typeof c.bound === 'object' ? c.bound : (c && c.bound !== undefined && c.bound !== null ? { value: c.bound } : null); }
  function checksLines() {
    const f = S.steps.find(s => s.kind === 'verify');
    if (!f) return { line: 'checks: next step', failed: false };
    const d = f.data || {}, fail = [];
    const parts = [];
    if (d.recheck) { parts.push('re-check ' + okTxt(d.recheck.ok)); if (d.recheck.ok === false) fail.push('re-check'); }
    if (d.concrete) { parts.push('concrete check ' + okTxt(d.concrete.ok)); if (d.concrete.ok === false) fail.push('concrete check'); }
    if (fail.length) return { line: 'check failed: ' + fail.join(', ') + '; a bug in the page, not a verdict', failed: true };
    return { line: parts.join(' · ') || 'checks: none', failed: false };
  }
  // the verdict chip: {v, label, cls, title, act, dis}
  function verdictChipOf(state, stale, empty) {
    const txt = $('dsl').value;
    const ex = stale ? exampleOf(txt) : (exById(S.exampleId) || exampleOf(txt));
    const runTitle = HAS_NAIVE ? 'Run to the end, with the naive saturation and trap search: until the verdicts, or Stop' + (ex && ex.heavy && ex.time ? ' (the proof: ' + ex.time + ')' : '')
      : 'Run to the end: until the verdict, or Stop' + (ex && ex.heavy && ex.time ? ' (' + ex.time + ')' : '');
    if (stale) return { v: '?', label: '?', title: runTitle, act: 'load-run', dis: empty };
    if (S.error) return { v: 'error', label: '!', cls: 'err', title: S.error, act: '' };
    const vs = verdictStep();
    const d = vs ? vs.data : (S.done && S.verdict ? S.verdict : null);
    if (d && d.verdict) {
      const v = d.verdict, chk = checksLines(), d1 = d1Step();
      const d1line = d1 ? 'Lemma 21 stopped at round ' + kOf(d1) + ': not in the text.' : '';
      if (v === 'closed') {
        const c = d.closed || {}, b = boundOf(c);
        const t1 = '⟨Σ⟩ is orbit-finite: ' + pl(c.count || 0, 'orbit') + ', largest |supp f| = ' + c.maxSupp + (b && b.value !== undefined && b.value !== null ? ' (bound ' + b.value + (b.source ? ', ' + b.source : '') + ')' : '') + '.';
        return { v, label: pl(c.count || 0, 'orbit') + (chk.failed ? ' !' : ''), cls: 'yes', title: [t1, chk.line, d1line].filter(Boolean).join('\n'), act: 'select' };
      }
      if (v === 'trap' || v === 'leak') {
        const c = d.cert || {};
        const w = c.wordInput ? c.wordInput.head + (c.wordInput.len > 30 ? ' …' : '') : (c.morph && c.morph.name) || 'f';
        const t1 = '⟨Σ⟩ is orbit-infinite (Lemma 6): a ' + v + ', f = ' + w + (c.x !== undefined ? ' at x = ' + c.x : '') + (c.A ? ', A = ' + setStr(c.A) : '') + '.';
        return { v, label: v + (chk.failed ? ' !' : ''), cls: 'no', title: [t1, chk.line, 'Definition 5. ' + DEF5, d1line].filter(Boolean).join('\n'), act: 'select' };
      }
      if (v === 'open') return { v, label: 'open', cls: 'unk', title: 'Not finished: ' + openReason(d.reason) + '.', act: 'select' };
      return { v: 'error', label: '!', cls: 'err', title: 'internal check failed: ' + (d.reason || '') + '\na bug in the page, not a verdict', act: 'select' };
    }
    if (state === 'run' || (state === 'stopping' && S.mode === 'run')) return { v: 'run', label: '…', title: 'Running to the end; Stop stops it', dis: true };
    if (COMPUTING.has(state) || state === 'empty') return { v: '?', label: '?', title: runTitle, dis: true };
    return { v: '?', label: '?', title: runTitle, act: 'run' };
  }
  let lastProg = null;
  function renderBar() {
    const txt = $('dsl').value, empty = !txt.trim();
    const textStale = textStaleOf(txt), stale = textStale || !S.w;
    const st0 = runState(), computing = COMPUTING.has(st0);
    const state = !computing && empty ? 'empty' : st0;
    const panel = $('runPanel');
    if (panel.dataset.state !== state) panel.dataset.state = state;
    panel.classList.toggle('stale', textStale && S.loadedDsl !== null);
    // ▸: one icon; data-act, title, aria-label and disabled by state (round2.md §4.3)
    const nb = $('b-next'), last = S.sel >= S.steps.length - 1;
    let act = 'step', dis = false, title = 'Next step: compute it (→)', aria = 'Next step';
    if (empty) { act = 'load'; dis = true; title = 'Load the definition (→)'; aria = 'Load the definition'; }
    else if (stale || state === 'error') { act = 'load'; title = 'Load the definition: step 1 (→)'; aria = 'Load the definition'; }
    else if (state === 'load') { act = 'load'; dis = true; title = 'Reading the definition'; aria = 'Load the definition'; }
    else if (!last) { act = 'select'; title = 'Next step (→)'; }
    else if (state === 'paused') { act = 'continue'; title = 'Continue for ' + secs(2 * S.paused.budget) + ' (→)'; aria = 'Continue'; }
    else if (computing) { dis = true; title = 'Computing step ' + (S.steps.length + 1); }
    else if (state === 'stopped') title = 'Go on with step ' + S.stopped.step + ' (→)';
    else if (state === 'done') { dis = true; title = 'Last step'; }
    if (nb.dataset.act !== act) nb.dataset.act = act;
    nb.disabled = dis; nb.title = title;
    if (nb.getAttribute('aria-label') !== aria) nb.setAttribute('aria-label', aria);
    // ■: the proof after STOP_DELAY ms of computing (at once while paused); the naive worker after STOP_DELAY ms
    const hb = $('b-halt');
    const nvRun = NV.state === 'start' || NV.state === 'run';
    const nvShow = (nvRun && Date.now() - NV.goAt >= STOP_DELAY) || NV.state === 'stopping';
    hb.hidden = !(S.paused || S.stopping || (S.busy && (S.stopEarly || Date.now() - S.t0 >= STOP_DELAY)) || nvShow);
    hb.disabled = !((S.busy && !S.stopping) || S.paused || nvRun);
    hb.title = S.paused ? 'Stop here: the steps so far stay' : nvRun ? 'Stop: the steps and levels so far stay' : 'Stop: the steps so far stay';
    // the verdict chip: » (no verdict yet), …, or the verdict
    const vc = $('verdict'), V = verdictChipOf(state, stale, empty);
    if (vc.dataset.v !== V.v) vc.dataset.v = V.v;
    if (V.v === '?') { if (!vc.querySelector('svg')) vc.innerHTML = ICON.run; }
    else if (vc.textContent !== V.label || vc.querySelector('svg')) vc.textContent = V.label;
    vc.className = 'vchip' + (V.cls ? ' ' + V.cls : '');
    vc.title = V.title || ''; vc.disabled = !!V.dis; vc.dataset.act = V.act || '';
    vc.setAttribute('aria-label', V.v === '?' ? 'Run to the end' : V.v === 'run' ? 'Running to the end' : 'Verdict: ' + V.label);
    // where: n / m
    const w = $('where');
    w.textContent = S.sel >= 0 ? (S.sel + 1) + ' / ' + S.steps.length : '';
    w.title = S.sel >= 0 ? 'step ' + (S.sel + 1) + ' of ' + S.steps.length + (finished() ? '' : ' so far') : '';
    w.dataset.sel = S.sel >= 0 ? S.sel + 1 : 0; w.dataset.n = S.steps.length;
    $('b-prev').disabled = S.sel <= 0;
    // the progress line
    const pr = progressOf(st0, textStale, empty);
    if (pr) {
      const el = $('progress');
      if (!lastProg || lastProg.html !== pr.html) el.innerHTML = pr.html;
      el.className = 'progress' + (pr.cls ? ' ' + pr.cls : '');
      el.title = pr.title || '';
      lastProg = pr;
    }
    renderNaive();
    renderDock();
  }
  // the dock: the progress line (and Stop, while computing) at the bottom of the viewport while the run bar is out
  // of view; also a failed draw or an error, which would otherwise be off screen
  let runbarVisible = true;
  function renderDock() {
    const st = runState();
    const live = COMPUTING.has(st) || st === 'paused';
    const nvLive = HAS_NAIVE && nvComputing();   // only the naive worker computes: its Saturation line, with ■
    const msg = !live && !nvLive && !!(S.drawMsg || S.error) && !!(lastProg && lastProg.html);
    const show = (live || nvLive || msg) && !runbarVisible;
    const dk = $('dock');
    if (dk.hidden === show) { dk.hidden = !show; document.body.classList.toggle('has-dock', show); }
    if (!show) return;
    const h = live ? (lastProg ? (lastProg.dock || lastProg.html) : '') : nvLive ? 'saturation · ' + $('satStat').innerHTML : (lastProg ? (lastProg.dock || lastProg.html) : '');
    const t = $('dock-text');
    if (t.innerHTML !== h) t.innerHTML = h;
    t.className = 't' + (!live && !nvLive && lastProg && lastProg.cls === 'err' ? ' err' : '');
    t.title = live ? $('progress').title : '';
    $('dock-next').hidden = !S.paused;
    if (S.paused) $('dock-next').title = 'Continue for ' + secs(2 * S.paused.budget);
    $('dock-stop').hidden = !(live || nvLive);
    $('dock-stop').disabled = !((S.busy && !S.stopping) || S.paused || NV.state === 'start' || NV.state === 'run');
  }
  if (typeof IntersectionObserver !== 'undefined') {
    new IntersectionObserver(es => {
      for (const e of es) runbarVisible = e.isIntersecting && e.intersectionRect.height >= e.boundingClientRect.height - 2;
      renderDock();
    }, { threshold: [0, 0.25, 0.5, 0.75, 0.98, 1] }).observe($('runbar'));
  }
  setInterval(() => { if (S.busy || S.stopping || nvComputing()) renderBar(); }, 250);

  // ---------------------------------------------------------------- the naive panels (round2.md §5.2)
  const nvNow = () => NV.base + (Date.now() - NV.t0);
  // the level being computed (the one after the last complete level), the orbits and the tests so far
  function nvCur() {
    const last = NV.levels.length ? NV.levels[NV.levels.length - 1] : null, p = NV.p;
    const level = Math.max(p && isNum(p.level) ? p.level : 0, last ? last.n + 1 : 0);
    const orbits = Math.max(p && isNum(p.orbits) ? p.orbits : 0, last ? last.orbits : 0);
    const tests = p && isNum(p.tests) ? p.tests : NV.levels.reduce((a, r) => a + (r.tests || 0), 0);
    return { level, orbits, tests };
  }
  // the proof's verdict, for the comparison line: {fin, count} or {fin: false, label}, or null (none yet, open, error)
  function proofVerdict() {
    const vs = verdictStep(), d = vs ? vs.data : null;
    if (!d) return null;
    if (d.verdict === 'closed') return { fin: true, count: (d.closed || {}).count || 0 };
    if (d.verdict === 'trap' || d.verdict === 'leak') return { fin: false, label: d.verdict };
    return null;
  }
  function compareLine(res) {
    const pv = proofVerdict(); if (!pv) return { line: '', bad: false };
    const agree = res.kind === 'closed' ? pv.fin && pv.count === res.orbits : !pv.fin;
    const what = pv.fin ? pl(pv.count, 'orbit') : 'a ' + pv.label;
    return agree ? { line: 'The proof\'s run: ' + what + '.', bad: false } : { line: 'Differs from the proof\'s run (' + what + '): a bug in the page, not a verdict.', bad: true };
  }
  function nvChecks(res) {
    const c = res.checks || {}, fail = [];
    const rc = c.recheck ? c.recheck.ok : null, cc = c.concrete ? c.concrete.ok : null;
    if (rc === false) fail.push('re-check');
    if (cc === false) fail.push('concrete check');
    const short = 're-check ' + okTxt(rc) + ' · concrete check ' + okTxt(cc);
    return { short, failed: fail.length > 0, line: fail.length ? 'check failed: ' + fail.join(', ') + '; a bug in the page, not a verdict' : short };
  }
  // the two chips and status lines: {sat, tl}, each {v, icon | label, cls, title, dis, stat, statCls, aria}
  function naiveViews(textStale) {
    const st = NV.state, both = x => ({ sat: Object.assign({}, x), tl: Object.assign({}, x) });
    const canRun = S.loaded && !!S.loadedDsl && !textStale;
    // not runnable: the box differs from the loaded text (or nothing is loaded), the loaded text has an error, or it is being read
    const firstT = textStale || !S.loadedDsl ? 'Load the definition first (▸)' : S.error && !S.loaded ? 'Fix the definition first'
      : runState() === 'load' ? 'Reading the definition' : 'Load the definition first (▸)';
    const runT = 'Run the naive saturation and trap search (» in the run bar also runs the proof)';
    if (st === 'idle') return both({ v: 'idle', icon: true, title: canRun ? runT : firstT, dis: !canRun, stat: '', aria: 'Run the naive searches' });
    if (st === 'start') return both({ v: 'run', label: '…', title: 'Reading the definition', dis: true, stat: 'reading the definition… ' + secs1(Date.now() - NV.t0), aria: 'Reading the definition' });
    if (st === 'stopping') return both({ v: 'run', label: '…', title: 'Stopping', dis: true, stat: 'stopping…', aria: 'Stopping' });
    if (st === 'run') {
      const c = nvCur(), t = secs1(nvNow()), now = Date.now(), lastAt = Math.max(NV.pAt, NV.t0);
      const late = now - lastAt > STALE_MS ? '<span class="late"> · no report for ' + secs1(now - lastAt) + '</span>' : '';
      const x = { v: 'run', label: '…', title: 'Running; Stop stops it', dis: true, aria: 'Running the naive searches' };
      return { sat: Object.assign({}, x, { stat: 'level ' + N(c.level) + ' · ' + plural(c.orbits, 'orbit') + ' · ' + t + late }),
        tl: Object.assign({}, x, { stat: 'level ' + N(c.level) + ' · ' + plural(c.tests, 'endomorphism') + ' tested · ' + t }) };
    }
    if (st === 'stopped' || st === 'halted') {
      const c = nvCur(), h = st === 'halted', end = h ? ' · worker ended' : '';
      const x = { v: 'idle', icon: true, title: textStale ? firstT : h ? 'Start again' : 'Go on from level ' + c.level, dis: textStale, aria: h ? 'Run the naive searches again' : 'Go on with the naive searches' };
      return { sat: Object.assign({}, x, { stat: 'stopped at level ' + N(c.level) + ' · ' + plural(c.orbits, 'orbit') + ' · ' + secs1(NV.base) + end }),
        tl: Object.assign({}, x, { stat: 'stopped at level ' + N(c.level) + ' · ' + plural(c.tests, 'endomorphism') + ' tested' + end }) };
    }
    const r = NV.res || {}, k = st === 'error' ? 'error' : r.kind;
    if (k === 'error' || !['closed', 'trap', 'leak', 'open'].includes(k)) {
      const msg = st === 'error' ? NV.err : (r.reason || 'no result');
      return both({ v: 'error', label: '!', cls: 'err', title: msg + '\na bug in the page, not a verdict', stat: esc(msg), statCls: 'err', aria: 'Error' });
    }
    const time = runTime(r.ms || 0), lines = a => a.filter(Boolean).join('\n');
    if (k === 'closed') {
      const cmp = compareLine(r), lastN = r.levels && r.levels.length ? r.levels[r.levels.length - 1].n : r.level, L = lastN - 1;
      const by = L <= 0 ? 'by the identities alone' : 'by words of up to ' + pl(L, 'letter');
      const none = r.tests === 0 ? 'No trap or leak: ⟨Σ⟩ has no endomorphism other than the identities, and the saturation closed.'
        : r.tests === 1 ? 'No trap or leak: the one endomorphism orbit of ⟨Σ⟩ other than the identities is not one (Definition 5), and the saturation closed.'
        : 'No trap or leak: none of the ' + pl(r.tests, 'endomorphism orbit') + ' of ⟨Σ⟩ other than the identities is one (Definition 5), and the saturation closed.';
      const bang = cmp.bad ? ' !' : '';
      return {
        sat: { v: 'closed', label: pl(r.orbits, 'orbit') + bang, cls: 'yes', title: lines(['⟨Σ⟩ is orbit-finite: ' + pl(r.orbits, 'orbit') + ', ' + by + ' (level ' + lastN + ' adds nothing).', cmp.line, time + ', of which ' + runTime(r.testMs || 0) + ' in Definition 5 tests.']),
          stat: 'closed at level ' + N(lastN) + ' · ' + time, aria: 'Saturation: ' + pl(r.orbits, 'orbit') },
        tl: { v: 'none', label: 'none' + bang, cls: 'yes', title: lines([none, cmp.line]), stat: 'none in ' + plural(r.orbits, 'orbit') + ' · ' + plural(r.tests, 'endomorphism') + ' tested · ' + time, aria: 'Traps and leaks: none' },
      };
    }
    if (k === 'trap' || k === 'leak') {
      const cmp = compareLine(r), chk = nvChecks(r), bang = cmp.bad || chk.failed ? ' !' : '';
      const c = r.cert || {}, w = c.wordInput ? c.wordInput.head + (c.wordInput.len > 30 ? ' …' : '') : 'f';
      return {
        sat: { v: 'inf', label: '∞' + bang, cls: 'no', title: lines(['⟨Σ⟩ is orbit-infinite: a ' + k + ' at level ' + r.level + ' (Traps and leaks), so the saturation would not end (Lemma 6).', 'Stopped with ' + pl(r.orbits, 'orbit') + '.', chk.failed ? chk.line : '', cmp.line]),
          stat: 'stopped at level ' + N(r.level) + ' · ' + plural(r.orbits, 'orbit') + ' · ' + time, aria: 'Saturation: orbit-infinite' },
        tl: { v: k, label: k + bang, cls: 'no', title: lines(['⟨Σ⟩ is orbit-infinite (Lemma 6): a ' + k + ', f = ' + w + (c.x !== undefined ? ' at x = ' + c.x : '') + (c.A ? ', A = ' + setStr(c.A) : '') + ', found at level ' + r.level + '.',
          chk.line, r.also ? 'Also a leak at x = ' + r.also.x + ', A = ' + setStr(r.also.A) + '.' : '', cmp.line, 'Definition 5. ' + DEF5]),
          stat: 'level ' + N(r.level) + ' · ' + plural(r.tests, 'endomorphism') + ' tested · ' + time, aria: 'Traps and leaks: a ' + k },
      };
    }
    const why = 'Not finished: ' + openReason(r.reason) + '.';
    return {
      sat: { v: 'open', label: 'open', cls: 'unk', title: why, stat: 'level ' + N(r.level) + ' · ' + plural(r.orbits, 'orbit') + ' · ' + time, aria: 'Saturation: not finished' },
      tl: { v: 'open', label: 'open', cls: 'unk', title: why + ' No trap or leak among the ' + pl(r.tests, 'endomorphism') + ' tested.', stat: 'none in ' + plural(r.orbits, 'orbit') + ' · ' + plural(r.tests, 'endomorphism') + ' tested', aria: 'Traps and leaks: not finished' },
    };
  }
  function levelsTable(rows) {
    if (!rows.length) return '';
    return '<div class="tablewrap"><table class="compact"><tr><th class="num">level</th><th class="num">new</th><th class="num">orbits</th><th class="num">endomorphisms tested</th></tr>' +
      rows.map(r => '<tr><td class="num">' + N(r.n) + '</td><td class="num">' + N(r.new) + '</td><td class="num">' + N(r.orbits) + '</td><td class="num">' + N(r.tests) + '</td></tr>').join('') + '</table></div>';
  }
  let satBodyKey = null, tlBodyKey = null;
  function renderNaive() {
    if (!HAS_NAIVE) return;
    const textStale = textStaleOf($('dsl').value);
    const V = naiveViews(textStale);
    for (const [pid, cid, sid, X] of [['satPanel', 'satChip', 'satStat', V.sat], ['tlPanel', 'tlChip', 'tlStat', V.tl]]) {
      const panel = $(pid), chip = $(cid), stat = $(sid);
      const ds = NV.state === 'done' || NV.state === 'error' ? X.v : NV.state;
      if (panel.dataset.state !== ds) panel.dataset.state = ds;
      panel.classList.toggle('stale', textStale && S.loadedDsl !== null);
      if (chip.dataset.v !== X.v) chip.dataset.v = X.v;
      if (X.icon) { if (!chip.querySelector('svg')) chip.innerHTML = ICON.run; }
      else if (chip.textContent !== X.label || chip.querySelector('svg')) chip.textContent = X.label;
      const cls = 'vchip' + (X.cls ? ' ' + X.cls : '');
      if (chip.className !== cls) chip.className = cls;
      if (chip.title !== X.title) chip.title = X.title;
      chip.disabled = !!X.dis;
      if (chip.getAttribute('aria-label') !== X.aria) chip.setAttribute('aria-label', X.aria);
      if (stat.__h !== X.stat) { stat.innerHTML = X.stat; stat.__h = X.stat; }
      const scls = 'nstat' + (X.statCls ? ' ' + X.statCls : '');
      if (stat.className !== scls) stat.className = scls;
    }
    // the live region: the changes of state only (running, stopped, the verdicts), never the ticking status lines
    if (NV.state !== 'stopping') {
      const ann = NV.state === 'start' || NV.state === 'run' ? 'Running the naive searches'
        : NV.state === 'stopped' || NV.state === 'halted' ? 'Naive searches stopped at level ' + nvCur().level
        : NV.state === 'idle' ? '' : V.sat.v === 'error' ? 'Naive searches: error' : V.sat.aria + '. ' + V.tl.aria + '.';
      if ($('nvLive').textContent !== ann) $('nvLive').textContent = ann;
    }
    // the details: the levels once level 0 is in; the certificate of a trap or leak
    $('satMore').hidden = !NV.levels.length;
    const k1 = NV.gen + ':' + NV.levels.length;
    if (k1 !== satBodyKey) { satBodyKey = k1; $('satBody').innerHTML = levelsTable(NV.levels); }
    const r = NV.res, hasCert = NV.state === 'done' && !!r && (r.kind === 'trap' || r.kind === 'leak') && !!r.cert;
    $('tlMore').hidden = !hasCert;
    const k2 = NV.gen + ':' + hasCert;
    if (k2 !== tlBodyKey) {
      tlBodyKey = k2;
      if (!hasCert) $('tlBody').innerHTML = '';
      else {
        const n0 = copyN;
        $('tlBody').innerHTML = certHTML(r.cert, '', true) + '<p class="small">level ' + N(r.level) + ' · ' + nvChecks(r).short + '</p>';
        for (let i = n0 + 1; i <= copyN; i++) { const id = 'c' + i; if (copyTexts.has(id)) { keepCopy.set(id, copyTexts.get(id)); copyTexts.delete(id); } }
      }
    }
  }
  // a naive chip: » runs the naive searches (not the proof); a verdict opens its panel's details
  function naiveChipClick(which) {
    const v = $(which + 'Chip').dataset.v;
    if (v === 'idle') { naiveGo(); return; }
    if (v === 'run') return;
    const d = $(which + 'More');
    if (!d.hidden) { d.open = true; d.scrollIntoView({ block: 'nearest' }); }
  }
  if (HAS_NAIVE) { $('satChip').addEventListener('click', () => naiveChipClick('sat')); $('tlChip').addEventListener('click', () => naiveChipClick('tl')); }
  else { $('satPanel').hidden = true; $('tlPanel').hidden = true; }

  // ---------------------------------------------------------------- the tree of calls
  function pillHTML(p) {
    const st = S.steps[p];
    const K = KIND[st.kind] || [st.kind, () => st.kind];
    let lbl = K[0];
    if ((st.kind === 'round' || st.kind === 'cut') && st.data && st.data.k !== undefined) lbl += ' ' + st.data.k;
    const nit = nitOf(st);
    let cls = 'sp';
    if (st.status === 'raise') cls += ' raise';
    else if (st.status === 'closed') cls += ' closed';
    else if (st.status === 'error') cls += ' err';
    if (nit) cls += ' nit';
    if (p === S.sel) cls += ' sel';
    const sec = st.sec && /^§/.test(st.sec) ? st.sec + ' ' : '';
    const brief = grp(st.brief);
    const title = 'Step ' + (p + 1) + ' · ' + sec + (K[1](st, node(st.node)) || '') + (brief ? ' · ' + brief : '') + (nit ? ' · not in the text' : '');
    const aria = 'Step ' + (p + 1) + ', ' + lbl + (brief ? ', ' + brief : '') + (nit ? ', not in the text' : '');
    return '<button class="' + cls + '" data-p="' + p + '" title="' + esc(title) + '" aria-label="' + esc(aria) + '"><span class="n">' + (p + 1) + '</span>' + fmt(lbl) + '</button>';
  }
  function pendingPill() {
    if (finished() || S.halted) return '';
    const cls = S.busy ? ' running' : S.paused ? ' paused' : '';
    const res = S.busy ? '…' : S.paused ? 'paused' : S.stopped ? 'stopped' : 'next';
    const aria = S.busy ? (S.stopping ? 'stopping' : 'computing') : res;
    return '<button class="sp pending' + cls + '" disabled aria-label="Step ' + (S.steps.length + 1) + ', ' + aria + '"><span class="n">' + (S.steps.length + 1) + '</span>' + res + '</button>';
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
    const pend = () => { pendingPlaced = true; return pendingPill(); };
    const noNodePending = !S.order.length && cur === null && S.loaded && !fin.length;
    if (input.length || noNodePending) {
      html.push('<div class="trow"><span class="tog none" aria-hidden="true">▾</span><span class="lab">Input</span>' + input.map(pillHTML).join('') + (noNodePending ? pend() : '') + '</div>');
    }
    const visit = id => {
      const n = node(id); const d = depthOf(n); const ks = kidsOf(id); const col = ks.length && isCollapsed(id);
      const ps = byNode.get(id) || [];
      const isCur = id === cur;
      // an open call says what the run is doing: running while computing, paused, stopped, else no word
      let status = n.status || 'running';
      if (ACTIVE(status)) status = S.busy ? 'running' : S.paused ? 'paused' : (S.stopped || S.halted) ? 'stopped' : '';
      const brief = grp(n.brief);
      const meta = [status, brief !== status ? brief : '', col ? pl(descCount(id), 'call') : ''].filter(Boolean).join(' · ');
      const sub = n.sub || '', cut = sub.length > SUB_MAX;
      const subShown = cut ? sub.slice(0, SUB_MAX - 1) + '…' : sub;
      const labTitle = [cut ? n.label + ' (' + sub + ')' : '', n.thm, n.origin, n.bot, 'depth ' + d].filter(Boolean).join(' · ');
      const reused = n.reusedFrom !== undefined && n.reusedFrom !== null && S.nodes.has(n.reusedFrom);
      html.push('<div class="trow' + (isCur && !finished() ? ' cur' : '') + '" role="treeitem" tabindex="0" data-node="' + esc(id) + '"' + (ks.length ? ' aria-expanded="' + !col + '"' : '') + ' style="margin-left:' + (14 * Math.min(d, 8)) + 'px">' +
        '<button class="tog' + (ks.length ? '' : ' none') + '" data-tog="' + esc(id) + '" aria-label="' + (col ? 'Expand' : 'Collapse') + '" tabindex="-1">' + (col ? '▸' : '▾') + '</button>' +
        (n.sec ? '<span class="sec">' + esc(n.sec) + '</span>' : '') +
        '<span class="lab" title="' + esc(labTitle) + '">' + fmt(n.label) + (subShown ? ' <span class="sub2">(' + fmt(subShown) + ')</span>' : '') + '</span>' +
        (n.mu ? '<span class="mu">' + MU(n.mu) + '</span>' : '') +
        (meta ? '<span class="meta' + (status ? ' ' + esc(status) : '') + '">' + fmt(meta) + '</span>' : '') +
        (reused ? '<button class="steplink" data-node="' + esc(n.reusedFrom) + '" title="' + esc('same input as ' + plainPath(n.reusedFrom)) + '">reused</button>' : '') +
        ps.map(pillHTML).join('') + (isCur ? pend() : '') + '</div>');
      if (!col) ks.forEach(visit);
    };
    roots().forEach(visit);
    if (S.order.length) {
      html.push('<div class="trow"><span class="tog none" aria-hidden="true">▾</span><span class="lab">Verdict</span>' + fin.map(pillHTML).join('') +
        (!pendingPlaced && cur === null && !finished() ? pend() : '') + '</div>');
    }
    const tree = $('tree');
    const h = html.join('');
    if (tree.__h !== h) { tree.innerHTML = h; tree.__h = h; }
    // the ladder: μ along the IH calls on the path to the selected step (or the running node)
    const sn = S.follow && (S.busy || S.paused) && cur !== null ? cur : stepNode(S.steps[S.sel]);
    const path = sn !== null ? pathOf(sn).filter(n => n.kind === 'solve') : (S.order.length ? [node(S.order[0])] : []);
    let items = path.map(n => fmt(n.label) + (n.mu ? ' ' + MU(n.mu) : ''));
    if (items.length > LADDER_MAX) items = ['…'].concat(items.slice(-LADDER_MAX));
    const lh = items.join(' › ');
    if ($('ladder').innerHTML !== lh) $('ladder').innerHTML = lh;
    // keep the selected step (while computing and following: the pending one, just after it) in view inside the
    // tree, without moving the page
    const el = (S.follow && (S.busy || S.paused) && tree.querySelector('.sp.pending')) || tree.querySelector('.sp.sel') || tree.querySelector('.sp.pending');
    if (el && S.follow) {
      const top = el.offsetTop, hh = el.offsetHeight;
      if (top < tree.scrollTop) tree.scrollTop = Math.max(0, top - 40);
      else if (top + hh > tree.scrollTop + tree.clientHeight) tree.scrollTop = top + hh - tree.clientHeight + 12;
    }
  }
  $('tree').addEventListener('pointerdown', e => {
    const b = e.target.closest('.sp[data-p]'); if (b) { e.preventDefault(); select(+b.dataset.p); return; }
    const t = e.target.closest('[data-tog]'); if (t) { e.preventDefault(); toggle(t.dataset.tog); }
  });
  $('tree').addEventListener('click', e => {
    if (e.detail !== 0) return; // keyboard activation only; the pointer is handled on pointerdown
    const b = e.target.closest('.sp[data-p]'); if (b) select(+b.dataset.p);
  });
  $('tree').addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const r = e.target.closest('.trow[data-node]'); if (!r || e.target.closest('.sp, .steplink')) return;
    e.preventDefault(); toggle(r.dataset.node); const again = $('tree').querySelector('.trow[data-node="' + CSS.escape(r.dataset.node) + '"]'); if (again) again.focus();
  });
  function toggle(idStr) {
    const id = S.order.find(x => String(x) === String(idStr)); if (id === undefined) return;
    S.collapsed.set(id, !isCollapsed(id)); renderTree();
  }
  function select(p) {
    if (p < 0 || p >= S.steps.length) return;
    S.drawMsg = null; S.sel = p; S.follow = p === S.steps.length - 1; openPathTo(p); render();
  }

  // ---------------------------------------------------------------- pieces
  const refSpan = (name, title) => '<span class="ref" tabindex="0" title="' + esc(title) + '">' + fmt(name) + '</span>';
  const readingTitle = r => 'Reading ' + r + '. ' + (READINGS[r][0] === '—' ? '' : READINGS[r][0] + ' — the page reads it as: ') + READINGS[r][1];
  const readingRef = r => '<span class="ref" tabindex="0" title="' + esc(readingTitle(r)) + '">' + r + '</span>';
  // an engine label through fmt, with its R-numbers made hoverable
  const rfmt = s => fmt(s).replace(/\bR\d{1,2}\b/g, m => READINGS[m] ? readingRef(m) : m);
  const sl = t => '<div class="sl">' + t + '</div>';
  const out = (...lines) => lines.filter(Boolean).map(l => '<div>' + l + '</div>').join('');
  const clause = (ok, text) => '<ul class="clauses"><li>' + ck(ok) + '<span>' + text + '</span></li></ul>';
  const cnt = l => !l ? '' : l.truncated ? N(l.length) + ' of ' + plural(l.truncated, 'orbit') : plural(l.length, 'orbit');
  function rulesHTML(rows) {
    if (!rows || !rows.length) return '<p class="small">∅</p>';
    return '<div class="rulesbox"><div class="rules">' + rows.map(r => '<div class="row' + (r.same ? ' same' : '') + (r.hl ? ' h' + r.hl : '') + '"><span class="k">' + esc(r.k) + '</span><span class="v"><span class="arrow">↦ </span>' + esc(r.v) + '</span></div>').join('') + '</div></div>';
  }
  function membersHTML(ms) {
    if (!ms || !ms.length) return '<span class="small">∅</span>';
    return '<div class="members">' + ms.map((m, i) => (i ? '<span class="sep">∪</span>' : '') + '<span>' + esc(m.m) + (m.c ? ' <span class="c">' + esc(m.c) + '</span>' : '') + '</span>').join('') + '</div>';
  }
  // rows [label, value, title?]
  const kv = rows => '<div class="kv">' + rows.filter(r => r && r[1] !== undefined && r[1] !== null && r[1] !== '').map(r => '<span class="k"' + (r[2] ? ' title="' + esc(r[2]) + '"' : '') + '>' + r[0] + '</span><span class="v">' + r[1] + '</span>').join('') + '</div>';
  const code = s => '<code>' + esc(s) + '</code>';
  function objTable(objs, opts) {
    if (!objs || !objs.length) return '<p class="small">∅</p>';
    opts = opts || {};
    let h = '<div class="tablewrap"><table><tr><th>object</th><th>points</th><th>supp</th><th>μ</th>' + (opts.strong !== false ? '<th>strong</th>' : '') + '</tr>';
    for (const o of objs) {
      h += '<tr><td class="mono">' + esc(o.name) + (o.tag ? '<div class="small">' + esc(o.tag) + '</div>' : '') + '</td><td>' + membersHTML(o.members) + '</td><td class="mono">' + setStr(o.supp) + '</td><td class="mono">' + MU(o.mu) + '</td>' +
        (opts.strong !== false ? '<td>' + okTxt(o.strong) + '</td>' : '') + '</tr>';
    }
    return h + '</table></div>' + (objs.truncated ? '<p class="small">first ' + objs.length + '</p>' : '');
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
    const name = m.name || ('#' + m.id);
    const head = m.word && m.word.head ? m.word.head + (m.word.len > 30 ? ' …' : '') : '';
    return '<span><span class="w">' + fmt(name) + '</span>' + (m.src !== undefined ? '<span class="ty"> : ' + esc(m.src) + ' → ' + esc(m.tgt) + '</span>' : '') + '</span>' +
      (f.top !== undefined ? (f.top ? '<span class="pill top">top</span>' : '<span class="pill low">low</span>') : '') +
      (f.canonical !== undefined ? '<span class="pill ' + (f.canonical ? 'ok' : 'pump') + '">' + (f.canonical ? 'canonical' : 'not canonical') + '</span>' : '') +
      (f.semi !== undefined ? '<span class="pill ' + (f.semi ? 'ok' : 'pump') + '">' + (f.semi ? 'semi-canonical' : 'not semi-canonical') + '</span>' : '') +
      (m.supp ? '<span class="small">supp ' + esc(setStr(m.supp)) + '</span>' : '') +
      (head && head !== m.name ? '<span class="ty wd">' + esc(head) + '</span>' : '') + (extra || '');
  }
  function morphList(items, extra, open) {
    if (!items || !items.length) return '<p class="small">∅</p>';
    return items.map(m => '<details class="rep"' + (m.rowsRef ? ' data-ref="' + esc(JSON.stringify(m.rowsRef)) + '"' : '') + (open ? ' open' : '') + '><summary' + (m.loop ? ' title="loop"' : '') + '>' + morphSummary(m, extra ? extra(m) : '') + '</summary><div class="body">' +
      (m.rows || m.rules ? rulesHTML(m.rows || m.rules) : m.rowsRef ? '<span class="small loading">…</span>' : '<span class="small">∅</span>') + '</div></details>').join('') +
      (items.truncated ? '<p class="small">first ' + items.length + ' of ' + N(items.truncated) + '</p>' : '');
  }
  // "first n of N" under a plain table whose list was truncated
  const moreOf = (d, key) => d && d.truncated && typeof d.truncated === 'object' && d.truncated[key] ? '<p class="small">first ' + (d[key] || []).length + ' of ' + N(d.truncated[key]) + '</p>' : '';
  function listOf(d, key) { const l = d[key] || []; if (d.truncated && typeof d.truncated === 'object' && d.truncated[key]) l.truncated = d.truncated[key]; else if (key === 'reps' && isNum(d.truncated)) l.truncated = d.truncated; return l; }
  function wireDetails(root) {
    root.querySelectorAll('details.rep[data-ref]').forEach(d => d.addEventListener('toggle', () => {
      if (!d.open || d.dataset.loaded) return;
      d.dataset.loaded = '1';
      const ref = JSON.parse(d.dataset.ref);
      const body = d.querySelector('.body');
      if (!S.w) { body.innerHTML = '<span class="small">worker ended</span>'; return; }
      requestDetail(ref, data => fillDetail(body, data));
    }));
  }
  function requestDetail(ref, cb) {
    const k = JSON.stringify(ref);
    if (!S.pendingDetails.has(k)) { S.pendingDetails.set(k, []); S.w.postMessage({ cmd: 'detail', ref }); }
    S.pendingDetails.get(k).push(cb);
  }
  function fillDetail(b, data) {
    if (!data) { b.innerHTML = '<span class="small">not available</span>'; return; }
    b.innerHTML = kv([['word over the input', data.word !== undefined ? wordHTML({ len: data.wordLen, head: String(data.word).slice(0, 400), full: data.word }) : null],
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
    const ent = copyTexts.get(btn.dataset.copy) || keepCopy.get(btn.dataset.copy) || {};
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
    else fallback(S.w ? 'not available' : 'not available: worker ended');
  }
  const stepLink = i => { const p = S.posOfI.has(i) ? S.posOfI.get(i) : i; return isNum(p) && p >= 0 && p < S.steps.length ? '<button class="steplink" data-pos="' + p + '">step ' + (p + 1) + '</button>' : (i !== undefined ? 'step ' + esc(i) : ''); };
  const nodeLink = id => S.nodes.has(id) ? '<button class="steplink" data-node="' + esc(id) + '">' + nodeName(node(id)) + '</button>' : esc(id);
  // a certificate in 3–4 lines: the label and title; f, x, x f, A, supp f; the word over the input (and the local one); found at
  function certHTML(c, title, top, tip) {
    if (!c) return '';
    const m = c.morph || {};
    const parts = [];
    if (m.src !== undefined) parts.push('f : ' + esc(m.src) + ' → ' + esc(m.tgt));
    if (c.x !== undefined) parts.push('x = ' + esc(c.x));
    if (c.xf !== undefined) parts.push('x f = ' + esc(c.xf));
    if (c.A) parts.push('A = ' + esc(setStr(c.A)));
    if (m.supp) parts.push('supp f = ' + esc(setStr(m.supp)));
    const wk = w => w ? (w.full !== undefined ? w.full : w.head) + ':' + w.len : '';
    const local = !top && c.wordLocal && wk(c.wordLocal) !== wk(c.wordInput);
    return '<div class="cert"><div><span class="lbl">' + esc(c.label || 'trap') + '</span>' + (title ? ' <span class="small"' + (tip ? ' title="' + esc(tip) + '"' : '') + '>' + title + '</span>' : '') + '</div>' +
      (parts.length ? '<div class="pts">' + parts.map(x => '<span>' + x + '</span>').join(' · ') + '</div>' : '') +
      (c.wordInput ? wordHTML(c.wordInput, m.rowsRef) : '') +
      (local ? '<div class="here"><span class="small">here:</span>' + wordHTML(c.wordLocal, null) + '</div>' : '') +
      (c.step !== undefined ? '<div class="small">found at ' + stepLink(c.step) + '</div>' : '') +
      (m.rowsRef || m.rows ? morphList([Object.assign({}, m, { name: 'f', word: null })]) : '') + '</div>';
  }
  // the checks' items (verify.js, concrete.js) as short status lines; the full label and its detail go in the title
  const CHECK_SHORT = [
    [/^the word composes\b/, 'the word composes'], [/^the letters compose\b/, 'the letters compose'], [/^an endomorphism\b/, 'an endomorphism'],
    [/^the recomposed table\b/, 'the word gives f'], [/^A ⊇ supp X\b/, 'A ⊇ supp X'], [/^x (∈|lies in) X\b/, 'x ∈ X'], [/^GF at x\b(?! f)/, 'GF at x'],
    [/^x f (=.*compared with x: differ|≠ x)/, 'x f ≠ x'], [/^trap: GF at x f\b/, 'trap: GF at x f'], [/^leak: /, 'leak: an atom of supp_A(x) lost'],
    [/^Definition 5: a (trap|leak) at \(x, A\)/, m => 'Definition 5: a ' + m[1] + ' at (x, A)'], [/^search over .*: ([^:]+)$/, m => 'search: ' + m[1]],
    [/^the identity of every source and target/, 'identities in M'], [/^M · Σ ⊆ M\b/, 'M · Σ ⊆ M'],
    [/^each word evaluates to its morphism/, 'each word gives its orbit'], [/^the orbits are pairwise distinct/, 'the orbits are distinct'],
  ];
  function checkShort(label) {
    const m = String(label || '').match(/^(\d+\.\s*)?([\s\S]*)$/), num = m[1] || '', s = m[2];
    for (const [re, sh] of CHECK_SHORT) { const r = s.match(re); if (r) return num + (typeof sh === 'function' ? sh(r) : sh); }
    return num + s.split(': ')[0].replace(/\s*\([^)]*\)/g, '');
  }
  function checksList(items, checkFailed) {
    if (!items || !items.length) return '<p class="small">∅</p>';
    return '<ul class="clauses">' + items.map(it => {
      const tip = it.label + (it.detail ? ' — ' + it.detail : '');
      const failed = checkFailed && it.ok === false && !it.info;   // only a failed check shows its items' details
      return '<li title="' + esc(tip) + '">' + ck(it.ok) + '<span>' + fmt(checkShort(it.label)) + (failed && it.detail ? ' <span class="det">' + fmt(it.detail) + '</span>' : '') + '</span></li>';
    }).join('') + '</ul>';
  }
  function simpleTable(head, rows, cls) {
    return '<div class="tablewrap"><table class="' + (cls === undefined ? 'compact' : cls) + '"><tr>' + head.map(h => '<th>' + h + '</th>').join('') + '</tr>' + rows.map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</table></div>';
  }
  const muLess = (a, b) => { const r = x => !x ? [-Infinity, 0] : [x[0] === null ? -Infinity : x[0], x[1]]; a = r(a); b = r(b); return a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]); };
  const semiPill = g => g.semi !== undefined ? '<span class="pill ' + (g.semi ? 'ok' : 'pump') + '">SEMI? ' + okTxt(g.semi) + '</span>' : '';

  // --------------------------------------------------------------- step renderers: {o: Outcome, i: Inputs, c: Computed, ni, nc: the counts}
  const R = {};
  R.input = d => {
    const gens = d.gens ? listOf(d, 'gens') : null;
    return {
      o: d.warnings && d.warnings.length ? '<ul class="clauses">' + d.warnings.map(w => '<li><span class="ck na">!</span><span>' + esc(w) + '</span></li>').join('') + '</ul>' : '',
      i: (d.orbits ? simpleTable(['orbit', 'dim', 'group'], d.orbits.map(o => [code(o.name), o.dim, esc(o.group || 'triv')])) : '') +
        (d.objects ? sl('objects') + objTable(d.objects) : '') +
        (d.bots && d.bots.length ? '<p class="small" title="the collapse points of §4.1">reserved: ' + esc(Array.isArray(d.bots) ? d.bots.join(', ') : d.bots) + '</p>' : ''),
      c: gens ? sl('generators') + morphList(gens) : '',
      nc: gens ? cnt(gens) : '',
    };
  };
  R.measure = (d, st, n) => {
    const set = fmt(d.set || (n && n.label) || 'Σ');
    return {
      o: out('μ(' + set + ') = ' + MU(d.mu) + (d.base ? ' &lt; (1, 1): base case (§3)' : ' ≮ (1, 1): Theorem 27 (§7)')),
      c: sl('objects of ⟨' + set + '⟩') + objTable(d.objects) + (d.unused && d.unused.length ? '<p class="small">unused: ' + d.unused.map(esc).join(', ') + '</p>' : ''),
    };
  };
  R.base = d => {
    const b = d.bound !== undefined && d.bound !== null ? (typeof d.bound === 'object' ? d.bound.value : d.bound) : undefined;
    const reps = d.reps ? listOf(d, 'reps') : null;
    return {
      o: out(d.count === 0 ? '⟨∅⟩ = ∅' : 'closed: ' + plural(d.count || 0, 'orbit') + ' · max |supp f| = ' + N(d.maxSupp) +
        (b !== undefined && b !== null ? (d.maxSupp <= b ? ' ≤ ' : ' &gt; ') + N(b) + ' = max |supp X ∪ supp Y|' : '')),
      c: (d.levels ? simpleTable(['n', 'new orbits', 'max |supp|'], d.levels.map(l => [l.n, N(l.new), l.maxSupp])) : '') +
        (d.inclusionOk !== undefined ? clause(d.inclusionOk, 'supp(f) ⊆ supp X ∪ supp Y for each f : X → Y') : '') +
        (reps ? sl('orbits') + morphList(reps) : ''),
      nc: reps ? cnt(reps) : '',
    };
  };
  R.split = d => {
    const gens = d.gens ? listOf(d, 'gens') : null;
    return {
      o: out('Σ<sub>top</sub>: ' + plural(d.ntop || 0, 'generator') + ' · Σ<sub>low</sub>: ' + N(d.nlow || 0) + (d.ntop === 0 ? ' · ⟨Σ<sub>top</sub>⟩ = ∅' : '')),
      c: gens ? simpleTable(['generator', 'μ(Xf)', ''], gens.map(g => [code(g.name || g.label), '<code>' + esc(MU(g.imgMu)) + (g.top ? ' = ' : ' &lt; ') + 'μ(Σ)</code>',
        g.top ? '<span class="pill top">top</span>' : '<span class="pill low">low</span>'])) + moreOf(d, 'gens') : '',
      nc: gens ? cnt(gens) : '',
    };
  };
  const inOut = (lead, leadTip, tIn, tOut) => d => ({
    i: certHTML(d.in, tIn),
    c: '<p title="' + esc(leadTip) + '">' + lead + '</p>',
    o: certHTML(d.out, tOut),
  });
  R.inclusion = inOut('⟨Σ<sub>top</sub>⟩ ⊆ ⟨Σ⟩', '⟨Σ_top⟩ ⊆ ⟨Σ⟩: the same morphism and witness; the word is read over Σ.', 'over Σ<sub>top</sub>', 'over Σ');
  R.lemma23b = inOut('⟨Σ~⟩ → ⟨Σ<sub>top</sub>⟩: tags forgotten', 'Tags forgotten: the same F, x and A; the objects become the inner ones.', 'over Σ~', 'over Σ<sub>top</sub>');
  R.subst = inOut('Δ<sub>X†</sub> ⊆ ⟨Σ~⟩', 'Each letter h σ of Δ_X† is replaced by its word over Σ~ (Δ_X† ⊆ ⟨Σ~⟩).', 'over Δ<sub>X†</sub>', 'over Σ~');
  R.gamma = d => {
    const reps = d.reps ? listOf(d, 'reps') : null;
    return {
      o: out('Γ: ' + plural(d.count || 0, 'orbit')),
      c: '<p>' + plural(d.compositions || 0, 'composition') + ' t l · t ∈ ⟨Σ<sub>top</sub>⟩, l ∈ Σ<sub>low</sub></p>' + (reps ? morphList(reps) : ''),
      nc: reps ? cnt(reps) : '',
    };
  };
  R['gamma-prime'] = d => {
    const less = muLess(d.mu, d.muSigma), gens = d.gens ? listOf(d, 'gens') : null;
    return {
      o: out('μ(Γ\') = ' + MU(d.mu) + (less ? ' &lt; ' : ' ≮ ') + MU(d.muSigma) + ' = μ(Σ)' + (less ? ': IH on Γ\'' : ' ✗')),
      c: sl('objects ⌜Xf⌝') + objTable(d.objects, { strong: false }) + sl('generators ⌜id<sub>Xf</sub> g⌝') +
        morphList(gens, g => g.from ? '<span class="small">from ' + esc(g.from.join(', ')) + '</span>' : ''),
      nc: gens ? cnt(gens) : '',
    };
  };
  R.claim25 = d => ({
    i: certHTML(d.in, 'over Γ\''),
    c: sl('f<sub>1</sub>, …, f<sub>n</sub> from the tags') + morphList(d.path),
    o: certHTML(d.out, 'over Γ'),
  });
  R.claim26 = d => {
    const reps = d.reps ? listOf(d, 'reps') : null;
    return {
      o: out('⟨Γ⟩: ' + plural(d.count || 0, 'orbit')),
      c: kv([['identities', N(d.ids)], ['Γ', N(d.gamma)], ['f<sub>1</sub> · untag(h)', N(d.composites)]]) +
        (d.boundOk !== undefined ? clause(d.boundOk, '|supp| ≤ |supp f<sub>1</sub>| + |supp h|') : '') + (reps ? morphList(reps) : ''),
      nc: reps ? cnt(reps) : '',
    };
  };
  R.assemble = d => {
    const reps = d.reps ? listOf(d, 'reps') : null;
    return {
      o: out('⟨Σ⟩: ' + plural(d.count || 0, 'orbit') + (d.maxSupp !== undefined ? ' · max |supp f| = ' + N(d.maxSupp) : '')),
      c: kv([['⟨Σ<sub>top</sub>⟩', N(d.top)], ['⟨Γ⟩', N(d.gamma)], ['⟨Γ⟩⟨Σ<sub>top</sub>⟩', N(d.product)]]) + (reps ? morphList(reps) : ''),
      nc: reps ? cnt(reps) : '',
    };
  };
  R.nominalise = d => {
    const reps = d.reps ? listOf(d, 'reps') : null;
    const same = !d.muSigma || MU(d.muSigma) === MU(d.mu);
    return {
      o: out(same ? 'μ(Σ~) = μ(Σ) = ' + MU(d.mu) + ' (Lemma 23(a))' : 'μ(Σ~) = ' + MU(d.mu) + ' ≠ ' + MU(d.muSigma) + ' = μ(Σ) ✗'),
      i: d.objects ? simpleTable(['object', 'enumerations of supp', 'strong before'], d.objects.map(o => [code(o.from && o.from.name), N(o.copies), okTxt(o.strongBefore)])) +
        (d.nomBound !== undefined ? '<p class="small">Σ |supp X|!·|supp Y|! = ' + N(d.nomBound) + '</p>' : '') : '',
      c: sl('objects of Σ~') + objTable(d.after) + '<p>' + plural(d.ngens || 0, 'generator orbit') + ' · all strong ' + okTxt((d.after || []).every(o => o.strong !== false)) + '</p>' + (reps ? morphList(reps) : ''),
      nc: reps ? cnt(reps) : '',
    };
  };
  R.forget = d => {
    const reps = d.reps ? listOf(d, 'reps') : null;
    return {
      o: out('⟨Σ<sub>top</sub>⟩: ' + plural(d.after || 0, 'orbit')),
      c: '<p>⟨Σ~⟩: ' + plural(d.before || 0, 'orbit') + ' ↦ ⟨Σ<sub>top</sub>⟩: ' + plural(d.after || 0, 'orbit') + '</p>' + (reps ? morphList(reps) : ''),
      nc: reps ? cnt(reps) : '',
    };
  };
  R.dagger = d => ({
    o: out('K = ' + N(d.K) + ' (Lemma 21)'),
    c: (d.objects || []).map(o => '<div class="mono">' + esc(o.name) + ' · (r, d) = (' + esc(o.r) + ', ' + esc(o.d) + ') · X† = {' + (o.elems || []).map(e => esc(e)).join('; ') + '}</div>').join('') + moreOf(d, 'objects') +
      (d.gens ? sl('f†') + simpleTable(['generator', 'f†'], d.gens.map(g => [code(g.name), esc(Array.isArray(g.map) ? '[' + g.map.join(', ') + ']' : g.map)])) + moreOf(d, 'gens') : '') +
      (d.Kterms ? simpleTable(['X†', 'Y†', 'surj(|X†|, |Y†|)'], d.Kterms.map(t => [esc(t.from), esc(t.to), N(t.surj)])) + moreOf(d, 'Kterms') : ''),
  });
  // A Δ_X† entry without a node id is paired, in order, with the GC calls made from this STRONG node in round k (origin "Lemma 21, round k").
  function roundNodes(d, n) {
    const need = (d.deltas || []).filter(x => x.count && x.node == null && x.reusedFrom == null);
    if (!need.length || !n) return;
    const kids = kidsOf(n.id).map(node).filter(c => c && c.kind === 'gc' && (c.origin === 'Lemma 21, round ' + d.k || c.sub === 'k = ' + d.k));
    if (kids.length === need.length) need.forEach((x, j) => { x.node = kids[j].id; });
  }
  R.round = (d, st, n) => {
    roundNodes(d, n);
    const deltas = d.deltas || [];
    const calls = deltas.filter(x => x.count && x.reusedFrom == null).length, reused = deltas.filter(x => x.reusedFrom != null).length;
    const k = esc(d.k);
    return {
      o: out(plural(calls, 'call') + ' of Theorem 15' + (reused ? ' · ' + N(reused) + ' reused' : '')),
      i: '<p>E<sub>' + k + '</sub> = ⟨Σ⟩<sub>≤' + k + '</sub>: ' + plural(d.E || 0, 'orbit') + '</p>',
      c: '<p>E<sub>' + k + '</sub> · Σ: ' + plural(d.prod || 0, 'orbit') + ' · Δ<sub>X†</sub> = {p : p† = id<sub>X†</sub>}</p>' +
        (deltas.length ? simpleTable(['X†', '|Δ<sub>X†</sub>|', 'Theorem 15'], deltas.map(x => [esc(x.type), N(x.count), x.reusedFrom != null ? '= ' + nodeLink(x.reusedFrom) : x.node != null ? nodeLink(x.node) : (x.count ? '' : '—')]))
          : '<p>Δ<sub>X†</sub> = ∅ for every X†</p>') +
        deltas.filter(x => x.reps && x.reps.length).map(x => sl('Δ<sub>X†</sub> for ' + esc(x.type)) + morphList(x.reps)).join(''),
    };
  };
  R.reuse = d => ({ o: out('result of ' + nodeLink(d.from) + ' reused' + (d.round !== undefined ? ' (round ' + esc(d.round) + ')' : '')) });
  R.cut = (d, st) => {
    const k = d.k, k1 = isNum(k) ? k + 1 : 'k+1';
    let o;
    if (d.stop === 'K') o = 'k + 1 = K = ' + N(d.K) + ': ⟨Σ⟩<sub>≤K</sub> = ⟨Σ⟩ ✓';
    else if (d.stop === 'stable' || d.stop === 'D1' || st.notInText) o = 'E<sub>' + k1 + '</sub> = E<sub>' + esc(k) + '</sub>: stop';
    else o = 'E<sub>' + k1 + '</sub>: ' + plural(d.count || 0, 'orbit') + ' (+' + N(d.added || 0) + ') · k + 1 = ' + k1 + ' &lt; K = ' + N(d.K);
    const cuts = (d.cuts || []).map(c => [code(c.word), (c.blocks || []).map(b => code(b.word) + ' ' + okTxt(b.ok)).join(' · ') || '—', okTxt(c.product && c.product.ok), c.tail ? code(c.tail.word) + ' ' + okTxt(c.tail.ok) : '—']);
    return {
      o: out(o),
      c: '<p>' + plural(d.states || 0, 'state') + ' (h, S) · E<sub>' + k1 + '</sub> = ⟨Σ⟩<sub>≤' + k1 + '</sub>: ' + plural(d.count || 0, 'orbit') + ' · ' + plural(d.checked || 0, 'cut') + ' checked</p>' +
        (cuts.length ? simpleTable(['word f<sub>1</sub>⋯f<sub>n</sub>', 'blocks ∈ Δ<sub>X<sub>1</sub>†</sub>', 'product ∈ ⟨Δ<sub>X<sub>1</sub>†</sub>⟩', 'tail ∈ E<sub>' + esc(k) + '</sub>'], cuts, '') +
          (d.checked > cuts.length ? '<p class="small">first ' + cuts.length + ' of ' + N(d.checked) + '; all checked</p>' : '') : ''),
    };
  };
  R['strong-closed'] = d => {
    const reps = d.reps ? listOf(d, 'reps') : null;
    return {
      o: out('⟨Σ~⟩: ' + plural(d.count || 0, 'orbit')),
      c: kv([['rounds', N(d.rounds)], ['K', N(d.K)], ['stop', d.stop === 'K' ? 'k + 1 = K' : d.stop === 'stable' || d.stop === 'D1' ? 'E<sub>k+1</sub> = E<sub>k</sub> (not in the text)' : esc(d.stop)], ['max |supp|', N(d.maxSupp)]]) + (reps ? morphList(reps) : ''),
      nc: reps ? cnt(reps) : '',
    };
  };
  R['gc-input'] = d => {
    const gens = d.gens ? listOf(d, 'gens') : [];
    const known = gens.filter(g => g.semi !== undefined), bad = known.filter(g => g.semi === false).length;
    return {
      o: out('one orbit ' + okTxt(d.oneOrbit) + ' · strong ' + okTxt(d.strong) + (known.length ? ' · SEMI? ' + (bad ? '✗ on ' + N(bad) + ' of ' + N(gens.length) : '✓ on ' + plural(gens.length, 'generator')) : '')),
      i: objTable(d.object ? [d.object] : []) + '<p>μ(Δ) = ' + MU(d.mu) + ' · ' + esc(d.bot || '⊥') + '</p>',
      c: sl('SEMI?: x f = x<sup>X→Y</sup> on #<sub>supp f ∪ supp Y</sub> X') + morphList(gens, semiPill),
      nc: gens.length ? cnt(gens) : '',
    };
  };
  R.quotient = d => {
    const less = muLess(d.mu, d.muDelta), reps = listOf(d, 'reps');
    return {
      o: out('μ(Δ\') = ' + MU(d.mu) + (less ? ' &lt; ' : ' ≮ ') + MU(d.muDelta) + (less ? ' (Claim 10): IH on Δ\'' : ' ✗')),
      i: '<p>' + esc(d.bot || '⊥') + ' · ' + plural(d.nZ || 0, 'choice') + ' of Z</p>',
      c: sl('objects X/Z') + objTable(d.objects, { strong: false }) + sl('Δ\' = {f/Z}: ' + plural(d.ngens || 0, 'orbit')) +
        morphList(reps, m => m.preimage ? '<span class="small">f = ' + esc(m.preimage) + '</span>' : ''),
      nc: reps.length ? cnt(reps) : '',
    };
  };
  R.claim11 = d => {
    const tr = d.trace ? simpleTable(['t', 'x<sub>t</sub>', 'x<sub>t</sub> ∈ #<sub>supp Z</sub> X<sub>t</sub>'], d.trace.map(t => [t.t, code(t.pt), okTxt(t.exits)]), 'compact trace') : '';
    const wd = m => m ? code(m.word ? m.word.head + (m.word.len > 30 ? ' …' : '') : m.name) : null;
    let c = kv([['(X<sub>0</sub>, Z)', d.X0 && d.Z ? code('(' + d.X0.name + ', ' + d.Z.name + ')') : null, 'the tag of dom h'], ['x', d.in && d.in.x ? code(d.in.x) : null, 'the underlying point'], ['⌜x⌝ h', d.xh ? code(d.xh) : null]]) +
      sl('f<sub>1</sub>, …, f<sub>n</sub>') + morphList(d.preimages) + tr;
    if (d.case === 'transfer') c += '<p>x<sub>t</sub> ∉ #<sub>supp Z</sub> X<sub>t</sub> for all t ≥ 1: Transfer Lemma</p>';
    else if (d.case === 'remaining') {
      c += kv([['i', N(d.i), 'the least exit index'], ['supp<sub>A</sub>(x)', d.suppA ? esc(setStr(d.suppA)) : null], ['A<sub>+</sub>', d.Aplus ? esc(setStr(d.Aplus)) : null], ['π', d.pi ? code(d.pi) : null],
        ['f<sup>π</sup>', d.f_pi ? (typeof d.f_pi === 'string' ? code(d.f_pi) : wd(d.f_pi)) : null], ['z = x<sup>π</sup> f<sub>1</sub>⋯f<sub>i</sub>', d.z ? code(d.z) : null], ['z g', d.zg ? code(d.zg) : null]]);
      const can = (t, m) => m ? '<div class="cmp">' + t + ': CAN? ' + okTxt(m.canonical) + (m.failAt ? ' at ' + code(m.failAt) : '') + '</div>' + morphList([m]) : '';
      c += can('φ<sub>1</sub>', d.phi1) + can('g', d.g);
      if (d.facts) c += '<ul class="clauses">' + d.facts.map(f => '<li>' + ck(f.ok) + '<span>' + rfmt(f.text) + '</span></li>').join('') + '</ul>';
    }
    const failPhi = d.phi1 && d.phi1.canonical === false, failG = d.g && d.g.canonical === false;
    const failed = d.case === 'remaining' && (failPhi || failG);
    return {
      i: certHTML(d.in, 'over Δ\''),
      c,
      o: d.out ? certHTML(d.out, 'over Δ', false, d.case === 'transfer' ? 'Transfer Lemma' : 'the remaining case') : failed ? out((failPhi ? 'φ<sub>1</sub>' : 'g') + ' not canonical: Lemma 14') : '',
    };
  };
  R.claim12 = d => ({
    o: out('N = ' + N(d.N)),
    c: kv([['M\'', N(d.Mp), 'orbits of ⟨Δ\'⟩'], ['N\'', N(d.Np), 'largest |supp| in ⟨Δ\'⟩'], ['N<sub>Δ</sub>', N(d.ND), 'largest |supp| in Δ']]) +
      '<p>N = 2N<sub>Δ</sub> + (M\' − 1)(2N\' + 4N<sub>Δ</sub>) + N\' + 2N<sub>Δ</sub>' + (isNum(d.Mp) ? ' = 2·' + esc(d.ND) + ' + ' + (d.Mp - 1) + '·(2·' + esc(d.Np) + ' + 4·' + esc(d.ND) + ') + ' + esc(d.Np) + ' + 2·' + esc(d.ND) : '') + ' = ' + N(d.N) + '</p>',
  });
  R.saturate = d => {
    const f = d.fail, reps = d.reps ? listOf(d, 'reps') : null;
    return {
      o: f ? '<div class="cert"><div><span class="lbl">not canonical</span></div><div class="pts"><span>x φ = ' + esc(f.xphi) + ' ≠ ' + esc(f.rebased) + ' = x<sup>X→Y</sup></span> <span>at x = ' + esc(f.x) + ': Lemma 14</span></div>' +
          morphList([f.phi].filter(Boolean)) + '</div>'
        : out('⟨Δ⟩: ' + plural(d.count || 0, 'orbit') + ' · all canonical · max |supp| = ' + N(d.maxSupp) + ' ≤ N = ' + N(d.N)),
      c: (d.levels ? simpleTable(['n', 'new orbits', 'max |supp| vs N', 'CAN?'], d.levels.map(l => [l.n, N(l.new), N(l.maxSupp) + (l.maxSupp <= d.N ? ' ≤ ' : ' &gt; ') + N(d.N), okTxt(l.canonical)])) : '') +
        (reps ? sl('orbits of ⟨Δ⟩') + morphList(reps) : ''),
      nc: reps ? cnt(reps) : '',
    };
  };
  R.lemma14 = d => {
    let c = '';
    if (d.step === 2 || d.beta) {
      c += '<p>Step 2: φ : X → Y, X ≠ Y</p>' + kv([['β', d.beta ? code(d.beta) : null], ['π', d.pi ? code(d.pi) : null], ['e', d.e !== undefined ? N(d.e) : null, 'the order of π'],
        ['g = φ<sup>π</sup>⋯φ<sup>π<sup>e−1</sup></sup>', d.gLen !== undefined ? plural(d.gLen, 'letter') : null], ['B = supp<sub>X</sub>(x)', d.B ? esc(setStr(d.B)) : null],
        ['g<sub>B</sub>', d.gB ? code(typeof d.gB === 'string' ? d.gB : d.gB.word ? d.gB.word.head + (d.gB.word.len > 30 ? ' …' : '') : d.gB.name) : null], ['y<sub>0</sub> = x<sup>X→Y</sup>', d.y0 ? code(d.y0) : null]]);
      if (d.y0gB !== undefined) c += '<p>y<sub>0</sub> g<sub>B</sub> = ' + code(d.y0gB) + (d.y0gB === d.x ? ' = x ✓' : ' ≠ ' + code(d.x) + ' = x ✗') + '</p>';
      if (d.psi) c += sl('ψ = g<sub>B</sub> φ') + morphList([d.psi]);
    } else c += '<p>Step 1: φ an endomorphism · ψ = φ, x<sub>0</sub> = x</p>';
    if (d.semi && d.semi.length) c += sl('SEMI?') + '<ul class="clauses">' + d.semi.map(s => '<li>' + ck(s.ok) + '<span>' + rfmt(s.at) + '</span></li>').join('') + '</ul>';
    return {
      i: (d.phi ? morphList([d.phi]) : '') + (d.x ? '<p>x = ' + code(d.x) + ' (CAN?)</p>' : '') +
        (d.xphi !== undefined && d.rebased !== undefined ? '<p>x φ = ' + code(d.xphi) + (d.xphi === d.rebased ? ' = ' : ' ≠ ') + code(d.rebased) + ' = x<sup>X→Y</sup></p>' : ''),
      c,
      o: out('Step 1: x<sub>0</sub>ψ = ' + code(d.x0img) + (d.generic ? ' ∈ ' : ' ∉ ') + '#<sub>∅</sub> dom ψ: ' + (d.generic ? 'trap' : 'leak'),
        d.both ? '<span title="' + esc(readingTitle('R9')) + '">Definition 5 at (x<sub>0</sub>, supp dom ψ): trap ' + okTxt(d.both.trap) + ' leak ' + okTxt(d.both.leak) + '</span>' : '') + certHTML(d.out, ''),
    };
  };
  R.error = d => ({ o: '<div class="err" title="a bug in the page, not a verdict">internal check ' + esc(d.code || '') + ' failed: ' + esc(d.message || '') + (d.path || d.where !== undefined ? ' (' + esc(d.path || d.where) + ')' : '') + '</div>' });
  R.verdict = d => {
    const v = d.verdict;
    if (v === 'closed') {
      const c = d.closed || {}, b = boundOf(c), reps = listOf(c, 'reps');
      return {
        o: out('⟨Σ⟩ is orbit-finite: ' + plural(c.count || 0, 'orbit') + ' · max |supp f| = ' + N(c.maxSupp) +
          (b && b.value !== undefined && b.value !== null ? ' ≤ <span' + (b.source ? ' title="' + esc(b.source) + '"' : '') + '>' + N(b.value) + '</span>' : '')),
        c: reps.length ? sl('orbits') + morphList(reps) : '',
        nc: reps.length ? cnt(reps) : '',
      };
    }
    if (v === 'trap' || v === 'leak') return { o: out('⟨Σ⟩ is orbit-infinite (Lemma 6): a ' + esc(v)) + certHTML(d.cert || {}, '', true) };
    if (v === 'open') return { o: out('not finished: ' + esc(openReason(d.reason))) };
    if (v === 'error') return { o: '<div class="err" title="a bug in the page, not a verdict">internal check failed: ' + esc(d.reason || '') + '</div>' };
    return { o: '' };
  };
  R.verify = d => {
    const parts = [], fail = [];
    if (d.recheck) { parts.push('re-check ' + okTxt(d.recheck.ok)); if (d.recheck.ok === false) fail.push(1); }
    if (d.concrete) { parts.push('concrete check ' + okTxt(d.concrete.ok)); if (d.concrete.ok === false) fail.push(1); }
    const ms = isNum(d.ms) ? 'checked in ' + dur(d.ms) : '';
    const tip = fail.length ? 'a bug in the page, never a verdict' : [ms, d.kind === 'of' ? 'the concrete check runs for traps and leaks only' : ''].filter(Boolean).join('; ');
    const o = '<div' + (fail.length ? ' class="err"' : '') + (tip ? ' title="' + esc(tip) + '"' : '') + '>' + parts.join(' · ') + (fail.length ? ' check failed' : '') + '</div>';
    const one = (title, c) => c ? '<div class="ckh" title="' + esc(c.trust || '') + '">' + title + ' ' + (c.ok === false ? '<span class="no">✗</span>' : c.ok === true ? '✓' : '') + '</div>' + checksList(c.items, c.ok === false) : '';
    let c = one('Re-check', d.recheck) + one('Concrete check', d.concrete);
    if (d.lemma6 && d.lemma6.length) c += '<div class="ckh" title="F_n = f_1⋯f_n, each f_i a copy of f renamed outside A">Lemma 6\'s growth</div>' +
      simpleTable(['n'].concat(d.lemma6.map(r => String(r.n))), [['|supp(F<sub>n</sub>) ∖ A|'].concat(d.lemma6.map(r => N(r.supp)))]);
    return { o, c };
  };
  const genericData = d => '<details class="generic"><summary>data</summary><pre>' + esc(JSON.stringify(d, null, 1).slice(0, 20000)) + '</pre></details>';

  // ---------------------------------------------------------------- the selected step
  const sectionOpen = {};   // by title, across steps and examples: once opened, a section stays open until closed
  function refsLine(st) {
    const names = (st.reads || []).map(k => READS[k] ? READS[k] : [k, '']);
    const parts = [];
    if (st.sec && /^§/.test(st.sec) && !names.some(([nm]) => nm === st.sec || nm.startsWith(st.sec + ' '))) parts.push(esc(st.sec));
    for (const [nm, stmt] of names) parts.push(refSpan(nm, stmt));
    const rs = [st.reading].concat(EXTRA_READINGS[st.kind] || []).filter((r, i, a) => r && READINGS[r] && a.indexOf(r) === i);
    for (const r of rs) parts.push(readingRef(r));
    return parts.join(' · ');
  }
  function headHTML(st, p, n, hasOut) {
    const K = KIND[st.kind] || [st.kind, () => st.kind];
    const path = stepNode(st) !== null ? plainPath(st.node) : '';
    const nit = nitOf(st);
    const refs = refsLine(st);
    return '<div class="dh"><h3' + (path ? ' title="' + esc(path) + '"' : '') + '>' + (p + 1) + ' · ' + fmt(K[1](st, n)) + '</h3>' +
      (st.brief && !hasOut ? '<span class="meta">' + fmt(grp(st.brief)) + '</span>' : '') +
      (nit ? '<span class="tag nit" tabindex="0" title="' + esc(nit) + '">not in the text</span>' : '') + '</div>' +
      (refs ? '<p class="refs">' + refs + '</p>' : '');
  }
  function renderDetail() {
    const d = $('detail');
    const st = S.steps[S.sel];
    copyTexts.clear();
    if (!st) { d.innerHTML = ''; return; }
    const n = node(stepNode(st));
    let parts;
    try {
      const f = R[st.kind];
      parts = f ? f(st.data || {}, st, n) : { c: genericData(st.data || {}) };
    } catch (e) {
      parts = { o: '<div class="err">could not show this step: ' + esc(e.message) + '</div>', c: genericData(st.data || {}) };
    }
    const o = parts.o || '';
    const sec = (title, h, meta, dflt) => {
      if (!h) return '';
      const open = sectionOpen[title] !== undefined ? sectionOpen[title] : !!dflt;
      return '<details class="sec" data-sec="' + title + '"' + (open ? ' open' : '') + '><summary>' + title + (meta ? '<span class="meta">' + meta + '</span>' : '') + '</summary><div class="body">' + h + '</div></details>';
    };
    d.innerHTML = headHTML(st, S.sel, n, !!o) + (o ? '<div class="out">' + o + '</div>' : '') + sec('Inputs', parts.i, parts.ni) + sec('Computed', parts.c, parts.nc, !o);
    wireDetails(d);
  }
  // the user's choice of open sections, remembered by title (a click on the summary; the default opening is not recorded)
  $('detail').addEventListener('click', e => {
    const s = e.target.closest('details.sec > summary'); if (!s) return;
    const det = s.parentElement; sectionOpen[det.dataset.sec] = !det.open;
  });

  // ---------------------------------------------------------------- render
  let lastDetail = '', renderTimer = null, liveTimer = null;
  function render() {
    clearTimeout(renderTimer); renderTimer = null;
    renderBar(); renderTree();
    const key = S.gen + ':' + S.sel + ':' + (S.steps[S.sel] ? 1 : 0) + (S.error ? 'e' : '') + (S.busy ? 'b' : '');
    if (key !== lastDetail) { renderDetail(); lastDetail = key; }
  }
  function schedule() { if (!renderTimer) renderTimer = setTimeout(render, 120); }
  function scheduleLive() { if (!liveTimer) liveTimer = setTimeout(() => { liveTimer = null; renderBar(); renderTree(); }, 100); }

  // ------------------------------------------------------------ navigation
  function next() {
    if (S.sel < S.steps.length - 1) { select(S.sel + 1); return; }
    if (S.paused) { cont(); return; }
    if (!S.busy && !finished()) compute('next');
  }
  function prev() { if (S.sel > 0) { S.drawMsg = null; S.sel--; S.follow = false; openPathTo(S.sel); render(); } }
  // load the definition in the box (step 1 only, or on to the end with plan.end)
  function loadBox(plan) {
    const txt = $('dsl').value; if (!txt.trim()) return;
    const ex = exampleOf(txt); S.exampleId = ex ? ex.id : null;
    load(txt, plan); syncChips();
  }
  // Next decides at click time: a stale text (or an error) loads; otherwise it steps
  function nextClick() {
    if (!$('dsl').value.trim()) return;
    if (isStale() || S.error) { loadBox(); return; }
    next();
  }
  $('b-next').addEventListener('click', nextClick);
  $('b-prev').addEventListener('click', prev);
  $('b-halt').addEventListener('click', stopAll);
  $('dock-stop').addEventListener('click', stopAll);
  $('dock-next').addEventListener('click', cont);
  $('verdict').addEventListener('click', () => {
    const act = $('verdict').dataset.act;
    if (act === 'load-run') loadBox({ steps: 1, end: true, naive: true });   // the naive worker starts when the definition is loaded
    else if (act === 'run') { compute('run'); naiveGo(); }
    else if (act === 'select') { const p = S.steps.findIndex(s => s.kind === 'verdict'); if (p >= 0) select(p); }
  });
  document.addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('textarea, input, select')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); if (!$('b-next').disabled) nextClick(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
  });

  // --------------------------------------------------------------- the definition box (the model's lined textarea)
  function syncGutter(pad = false) {
    const ta = $('dsl');
    if (pad && ta.value && !ta.value.endsWith('\n')) ta.value += '\n';
    const lines = ta.value.split('\n'); if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop();
    const n = Math.max(1, lines.length);
    // the gutter first: with the old line count it would stretch the grid row, and the box would keep its old height
    $('gutter').textContent = [...Array.from({ length: n }, (_, i) => i + 1), '…'].join('\n');
    if (pad) ta.parentElement.scrollTop = 0;   // a new text from the page starts at its first line
    ta.rows = n + 1;
    ta.style.height = '';
    const bar = ta.offsetHeight - ta.clientHeight; // a horizontal scrollbar, if long lines need one
    if (bar > 0) ta.style.height = (ta.offsetHeight + bar) + 'px';
    ta.scrollTop = 0;
  }
  // the chip whose example is in the box (the model's syncChips)
  function syncChips() {
    const t = norm($('dsl').value);
    for (const b of document.querySelectorAll('#examples .chip')) {
      const ex = exById(b.dataset.id); const on = !!ex && t !== '' && norm(ex.dsl) === t;
      b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on);
    }
  }
  $('dsl').addEventListener('input', () => { S.drawMsg = null; syncGutter(); syncChips(); renderBar(); });
  $('dsl').addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); if (!$('b-next').disabled) nextClick(); } });
  window.addEventListener('resize', () => syncGutter());
  $('o-time').addEventListener('input', () => { S.userTime = null; });   // the user's own value replaces a definition's max-time

  // --------------------------------------------------------------- the example chips
  // one even row of chips, as in the model, in the order of the notes
  function renderChips() {
    $('examples').innerHTML = EXAMPLES.map(ex => '<button class="chip' + (ex.heavy ? ' heavy' : '') + '" type="button" data-id="' + esc(ex.id) + '" title="' +
      esc(ex.hover || ex.title || '') + '" aria-pressed="false">' + fmt(ex.label || ex.title || ex.id) + '</button>').join('');
  }
  $('examples').addEventListener('click', e => { const b = e.target.closest('.chip[data-id]'); if (b) openExample(b.dataset.id); });
  function openExample(id, plan) {
    const ex = exById(id); if (!ex) return false;
    S.exampleId = id;
    $('dsl').value = ex.dsl; syncGutter(true);
    load(ex.dsl, plan); syncChips();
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
    if (!ex) { S.drawMsg = 'no usable draw in 400 seeds'; renderBar(); return; }
    $('r-seed').value = seed; diceTitle();
    S.exampleId = null;
    $('dsl').value = ex.dsl; syncGutter(true);
    load(ex.dsl); syncChips();
  });
  $('b-clear').addEventListener('click', () => {
    $('dsl').value = ''; syncGutter();
    if (S.w) S.w.terminate();
    S.w = null; S.gen++;
    resetRun(); naiveReset(); S.loadedDsl = null; S.exampleId = null; S.drawMsg = null;
    syncChips(); render();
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
  function batchSummary(total) {
    const c = { closed: 0, trap: 0, leak: 0, open: 0, error: 0 }; let fails = 0;
    for (const r of brows) { c[r.result in c ? r.result : 'error']++; if (r.recheck === false || r.concrete === false) fails++; }
    return brows.length + ' of ' + total + ': ' + c.closed + ' closed, ' + c.trap + ' trap, ' + c.leak + ' leak, ' + c.open + ' open, ' + c.error + ' error · check failures: ' + fails;
  }
  $('b-table').addEventListener('click', e => {
    const tr = e.target.closest('tr.pick'); if (!tr) return;
    const r = brows[+tr.dataset.i]; if (!r || !r.dsl) return;
    S.exampleId = null;
    $('dsl').value = r.dsl; syncGutter(true);
    load(r.dsl); syncChips();
  });
  $('b-run').addEventListener('click', () => {
    if (BW) BW.terminate();
    brows.length = 0; renderBatch();
    const count = Math.max(1, +$('b-count').value || 1);
    $('b-run').disabled = true; $('b-stop').disabled = false;
    $('b-msg').textContent = 'running…';
    try {
      BW = newWorker(m => {
        if (m.type === 'row') { brows.push(m.row); renderBatch(); $('b-msg').textContent = batchSummary(count); }
        else if (m.type === 'batchdone' || m.type === 'error') {
          $('b-run').disabled = false; $('b-stop').disabled = true;
          $('b-msg').textContent = m.type === 'error' ? 'error: ' + m.message : batchSummary(count) + ' · done';
          if (BW) BW.terminate(); BW = null;
        }
      });
      BW.postMessage({ cmd: 'batch', seed: +$('r-seed').value, count, budget: 1000 * Math.max(1, +$('b-time').value || 8), params: drawParams() });
    } catch (e) { $('b-msg').textContent = 'error: ' + (e.message || e); $('b-run').disabled = false; $('b-stop').disabled = true; }
  });
  $('b-stop').addEventListener('click', () => { if (BW) { BW.terminate(); BW = null; } $('b-run').disabled = false; $('b-stop').disabled = true; $('b-msg').textContent = batchSummary(+$('b-count').value || 0) + ' · stopped'; });

  // ------------------------------------------------------------------ state across reloads
  function snapshot() {
    const f = {};
    for (const id of FIELDS) { const el = $(id); if (el) f[id] = el.type === 'checkbox' ? el.checked : el.value; }
    const text = $('dsl').value;
    return { v: 1, f, ut: S.userTime, dsl: S.loadedDsl, text: textStaleOf(text) || !S.loadedDsl ? text : undefined, ex: S.exampleId, sel: S.sel, n: S.steps.length, end: S.done };
  }
  function start(d) {
    d = d || {};
    if (d.f) for (const id of FIELDS) { const el = $(id); if (el && d.f[id] !== undefined) { if (el.type === 'checkbox') el.checked = !!d.f[id]; else el.value = d.f[id]; } }
    if (typeof d.ut === 'string') S.userTime = d.ut;
    renderChips(); diceTitle();
    if (FIXTURE_MODE) $('refs').insertAdjacentHTML('beforeend', ' <span class="tag" title="Fixture build: recorded engine streams replayed with stretched times, for testing the page; nothing is computed here.">fixture build</span>');
    if (d.v === 1 && typeof d.dsl === 'string' && d.dsl) {
      S.exampleId = d.ex && exById(d.ex) ? d.ex : null;
      $('dsl').value = typeof d.text === 'string' ? d.text : d.dsl; syncGutter(true);
      // recompute the d.n steps the snapshot had, one Next at a time (each under the per-step budget), and no
      // more: a restore never starts the run to the end on its own, even if the run had reached its verdict
      load(d.dsl, { steps: Math.max(1, d.n | 0), end: false, sel: isNum(d.sel) ? d.sel : null });
      syncChips();
    } else if (d.v === 1 && typeof d.text === 'string') {
      // nothing was loaded (after Clear): the box comes back as it was, typed text or empty, and nothing is loaded
      $('dsl').value = d.text; syncGutter(); syncChips(); render();
    } else if (!openExample(DEFAULT_EX)) { if (EXAMPLES.length) openExample(EXAMPLES[0].id); else { syncGutter(); render(); } }
  }
  try { window.claude && window.claude.hot && window.claude.hot.snapshot && window.claude.hot.snapshot(snapshot); } catch (e) { /* no host */ }
  const hot = window.claude && window.claude.hot;
  if (hot && typeof hot.ready === 'function') hot.ready(start);
  else start((hot && hot.data) || {});
})();
