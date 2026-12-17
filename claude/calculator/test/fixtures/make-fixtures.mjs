// make-fixtures.mjs — SUPERSEDED by record-fixtures.mjs (recorded engine streams, milestone "Joint").
// Kept for reference; it now writes to test/fixtures/handwritten/, which the build does not read.
// Originally: writes hand-written worker streams for del, se, tab and binom
// (design §4.2 NodeRecord, §4.3 StepRecord kinds, §5 expected paths). The values are
// written by hand from the design, not computed; they exist to drive the UI before the
// engine does. Each stream is a list of {dt, prog?, msg}: dt = simulated compute time
// in ms before msg is posted; prog = what the fake worker reports while it "computes".
// Usage: node test/fixtures/make-fixtures.mjs   (writes test/fixtures/<id>.json)
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));

class F {
  constructor(id) { this.id = id; this.events = []; this.details = {}; this.i = 0; this.nid = 0; this.mid = 0; this.nodes = new Map(); }
  node(rec, dt = 30) {
    const n = Object.assign({ id: this.nid++, parent: null, depth: 0, q: 0, status: 'running', brief: '', sub: '', steps: [], children: [] }, rec);
    if (n.parent !== null) this.nodes.get(n.parent).children.push(n.id);
    this.nodes.set(n.id, n);
    this.events.push({ dt, msg: { type: 'node', node: JSON.parse(JSON.stringify(n)) } });
    return n;
  }
  upd(n, patch, dt = 0) { Object.assign(n, patch); this.events.push({ dt, msg: { type: 'node', node: JSON.parse(JSON.stringify(n)) } }); }
  step(n, kind, o) {
    const st = { i: this.i++, node: n ? n.id : null, kind, sec: o.sec, reads: o.reads || [], status: o.status || 'ok', brief: o.brief || '', data: o.data || {} };
    if (o.reading) st.reading = o.reading;
    if (o.notInText) st.notInText = o.notInText;
    if (n) n.steps.push(st.i);
    this.events.push({ dt: o.dt === undefined ? 150 : o.dt, prog: o.prog, msg: { type: 'step', step: st } });
    return st;
  }
  // a MorphInfo whose rows are fetched lazily through detail
  m(node, list, o) {
    const id = this.mid++;
    const ref = { node: node === null ? null : node.id, list, id };
    const word = typeof o.word === 'string' ? W(o.word) : o.word;
    const mi = { id, name: o.name, src: o.src, tgt: o.tgt, supp: o.supp || [], n: word ? word.len : 1, word, loop: o.src === o.tgt, rowsRef: ref };
    if (o.flags) mi.flags = o.flags;
    this.details[JSON.stringify(ref)] = { rows: o.rows, src: o.src, tgt: o.tgt, supp: o.supp || [], word: (o.inputWord || word || { full: '' }).full, wordLen: (o.inputWord || word || {}).len, image: o.image };
    return mi;
  }
  write() {
    mkdirSync(join(here, 'handwritten'), { recursive: true });
    writeFileSync(join(here, 'handwritten', this.id + '.json'), JSON.stringify({ id: this.id, events: this.events, details: this.details }, null, 0));
    return this.events.length;
  }
}
const W = s => { const len = s.trim() ? s.trim().split(/\s+/).length : 0; return { len, head: s.trim().split(/\s+/).slice(0, 30).join(' '), full: s.trim() }; };
const r = (k, v, same) => ({ k, v, same: !!same });
const prog = (node, proc, what, counts) => ({ node: node.id, proc, what, counts });
const TRUST_RE = 'independent of the engine\'s recursion, tagged objects, placements and tests; shares Core, Canon2 and the DSL builder';
const TRUST_CO = 'shares only the parser';
const NOT_IN_TEXT = 'Not in the text: the rounds stop because ⟨Σ⟩_≤k+1 = ⟨Σ⟩_≤k (E_{k+1} compared with E_k as sets of orbit keys: equal), so ⟨Σ⟩_≤k = ⟨Σ⟩ = ⟨Σ⟩_≤K; the text runs to K.';

function solveNode(f, parent, label, origin, q, mu, ngens, nobjs, depth) {
  return f.node({ parent: parent ? parent.id : null, depth, q, kind: 'solve', sec: undefined, thm: 'Theorem 7', label, origin, mu, ngens, nobjs });
}
function verifyTL(f, label, x, xf, A, fwordFull) {
  const leak = label === 'leak';
  return {
    kind: 'tl', ms: 14,
    recheck: { ok: true, trust: TRUST_RE, items: [
      { label: 'the word composes: each letter an input generator renamed by its atoms; each target set compared with the next source set: equal', ok: true, detail: fwordFull },
      { label: 'an endomorphism: the source set compared with the target set: equal', ok: true },
      { label: 'the recomposed table compared with the certificate\'s table: equal', ok: true },
      { label: 'A = ' + (A.length ? '{' + A.join(', ') + '}' : '∅') + ' ⊇ supp X', ok: true },
      { label: 'x = ' + x + ' ∈ X', ok: true },
      { label: 'GF at x: one fresh point (R1), its image compared with it: equal', ok: true },
      { label: 'x f = ' + xf + ' compared with x = ' + x + ': differ', ok: true },
      { label: 'trap: GF at x f', ok: leak ? true : true },
      { label: 'leak: an atom of supp_A(x) missing from supp(x f)', ok: leak },
      { label: 'search over A ⊆ supp(f), independent of the witness: ' + (leak ? 'a trap and a leak' : 'a trap'), ok: true },
    ] },
    concrete: { ok: true, trust: TRUST_CO, items: [
      { label: 'each letter\'s source and target are instances of declared objects; consecutive letters compose (compared on all points over their parameters plus dim fresh atoms)', ok: true },
      { label: 'the first source instance compared with the last target instance: the same set', ok: true },
      { label: 'x lies in the source instance', ok: true },
      { label: 'A contains the least support of the source instance', ok: true },
      { label: 'GF at x: y = x renamed outside A to fresh atoms; y f compared with y: equal', ok: true },
      { label: 'x f compared with x: differ', ok: true },
      { label: 'trap: GF at x f', ok: true },
      { label: 'leak: an atom of atoms(x) ∖ A missing from atoms(x f)', ok: leak },
    ] },
    lemma6: [{ n: 1, supp: 1 }, { n: 2, supp: 2 }, { n: 3, supp: 3 }],
  };
}
function verifyOF(count, compositions) {
  return { kind: 'of', ms: 9, recheck: { ok: true, trust: TRUST_RE, items: [
    { label: 'M contains the identity of every source and target of a generator', ok: true },
    { label: 'M·Σ ⊆ M: ' + compositions + ' composites (every placement) each looked up in M: found', ok: true },
    { label: 'each word evaluated, compared with its morphism: equal', ok: true },
    { label: 'the ' + count + ' orbits are pairwise distinct', ok: true },
  ] } };
}

// ---------------------------------------------------------------- del
function makeDel() {
  const f = new F('del');
  const Q = { name: 'Q', shape: 'base', supp: [], mu: [1, 1], strong: true, members: [{ m: 'p(x)', c: '' }, { m: '⊥', c: '' }] };
  const delRows = [r('p(a)', '⊥'), r('p(x)', 'p(x)', true), r('⊥', '⊥', true)];
  const del0 = f.m(null, 'input', { name: 'del(a)', src: 'Q', tgt: 'Q', supp: ['a'], word: 'del(a)', rows: delRows });
  f.step(null, 'input', { sec: '', reads: [], brief: '1 generator, Q = p ⊔ ⊥', dt: 120,
    data: { orbits: [{ name: 'p', dim: 1, group: 'triv' }, { name: '⊥', dim: 0, group: 'triv' }], objects: [Q], gens: [Object.assign({}, del0, { label: 'del', rules: delRows })], warnings: [], bots: ['⊥₁'] } });
  const n0 = solveNode(f, null, 'Σ', 'input', 0, [1, 1], 1, 1, 0);
  f.step(n0, 'measure', { sec: '§3', reads: ['D3', 'T7'], brief: 'μ(Σ) = (1, 1): Theorem 27', dt: 90, data: { set: 'Σ', ngens: 1, objects: [Q], unused: [], mu: [1, 1], base: false } });
  f.upd(n0, { sec: '§7', thm: 'Theorem 27' });
  f.step(n0, 'split', { sec: '§7', reads: ['top', 'sec7', 'LemD3'], brief: '1 top, 0 low', dt: 80, data: { mu: [1, 1], gens: [Object.assign({}, del0, { imgMu: [1, 1], top: true })], ntop: 1, nlow: 0 } });
  const n1 = f.node({ parent: n0.id, depth: 1, kind: 'top', sec: '§6', thm: 'Theorem 24', label: 'Σ_top', origin: 'Theorem 27 on Σ_top', mu: [1, 1], ngens: 1, nobjs: 1 });
  const X = { name: '{()}×Q', shape: 'nom', supp: [], mu: [1, 1], strong: true, members: [{ m: 'p(x)', c: '' }, { m: '⊥', c: '' }], tag: '()' };
  const delT = () => f.m(n1, 'nom', { name: 'del~(a)', src: '{()}×Q', tgt: '{()}×Q', supp: ['a'], word: 'del(a)', rows: delRows });
  f.step(n1, 'nominalise', { sec: '§6', reads: ['L23a'], reading: 'R10', brief: '1 object orbit, strong', dt: 260,
    prog: prog(n1, 'TOP', 'building Σ~', { orbits: [0, 1] }),
    data: { objects: [{ from: Q, copies: 1, strongBefore: true }], after: [X], ngens: 1, reps: [delT()], mu: [1, 1], muSigma: [1, 1], nomBound: 1 } });
  const n2 = f.node({ parent: n1.id, depth: 2, kind: 'strong', sec: '§5', thm: 'Theorem 22', label: 'Σ~', origin: 'Theorem 24', mu: [1, 1], ngens: 1, nobjs: 1 });
  f.step(n2, 'dagger', { sec: '§5', reads: ['dag', 'C18', 'L19'], brief: '|X†| = 1; K = 1', dt: 160,
    data: { objects: [{ name: '{()}×Q', r: 1, d: 1, elems: ['orbit 1, order (x)'] }], gens: [{ name: 'del~(a)', map: [0] }], K: '1', Kterms: [{ from: '{()}×Q', to: '{()}×Q', surj: '1' }] } });
  const n3id = f.nid + 0;
  f.step(n2, 'round', { sec: '§5', reads: ['L21', 'C20'], reading: 'R4', brief: 'Δ_X†: 1 orbit; 1 call', dt: 300,
    prog: prog(n2, 'STRONG', 'E_0 · Σ and the sets Δ_X†', { round: 0, compositions: [0, 1] }),
    data: { k: 0, E: 1, prod: 1, deltas: [{ type: '{()}×Q', count: 1, reps: [delT()], node: n3id }] } });
  const n3 = f.node({ parent: n2.id, depth: 3, kind: 'gc', sec: '§4', thm: 'Theorem 15', label: 'Δ_X†', sub: 'k = 0', origin: 'Lemma 21, round 0', mu: [1, 1], ngens: 1, nobjs: 1, bot: '⊥₁' });
  f.step(n3, 'gc-input', { sec: '§4', reads: ['T15', 'can', 'semi', 'C20'], reading: 'R8', brief: 'one strong orbit; SEMI? ✓', dt: 140,
    data: { object: X, strong: true, oneOrbit: true, mu: [1, 1], bot: '⊥₁', gens: [Object.assign(delT(), { semi: true })] } });
  const XZ = { name: '{()}×Q/{()}×Q', shape: 'quot', supp: [], mu: [0, 2], strong: true, members: [{ m: '⌜⊥⌝', c: '' }, { m: '⊥₁', c: '' }], bot: '⊥₁' };
  const dq = f.m(n3, 'quot', { name: 'del~(a)/Z', src: 'X/X', tgt: 'X/X', supp: [], word: 'del(a)', rows: [r('⌜⊥⌝', '⌜⊥⌝', true), r('⊥₁', '⊥₁', true)] });
  f.step(n3, 'quotient', { sec: '§4.1', reads: ['sec41', 'C10'], brief: 'Δ\': 1 orbit; μ (0, 2)', dt: 320,
    prog: prog(n3, 'GC', 'building X/Z and f/Z', { orbits: [0, 1] }),
    data: { bot: '⊥₁', nZ: 1, objects: [XZ], ngens: 1, reps: [Object.assign(dq, { preimage: 'del~(a)' })], mu: [0, 2], muDelta: [1, 1] } });
  const n4 = solveNode(f, n3, 'Δ\'', 'IH (proof of Lemma 13)', 1, [0, 2], 1, 1, 4);
  f.step(n4, 'measure', { sec: '§3', reads: ['D3', 'T7'], brief: 'μ(Δ\') = (0, 2): base case', dt: 80, data: { set: 'Δ\'', ngens: 1, objects: [XZ], unused: [], mu: [0, 2], base: true } });
  f.upd(n4, { sec: '§3' });
  const idq = f.m(n4, 'base', { name: 'id', src: 'X/X', tgt: 'X/X', supp: [], word: '', rows: [r('⌜⊥⌝', '⌜⊥⌝', true), r('⊥₁', '⊥₁', true)] });
  f.step(n4, 'base', { sec: '§3', reads: ['base', 'L1'], reading: 'R3', status: 'closed', brief: '1 orbit', dt: 420,
    prog: prog(n4, 'BASE', 'saturating ⟨Δ\'⟩', { level: [0, 1], orbits: [1, 1], compositions: [0, 1] }),
    data: { levels: [{ n: 0, new: 1, maxSupp: 0 }, { n: 1, new: 0, maxSupp: 0 }], count: 1, reps: [idq], maxSupp: 0, bound: 0, inclusionOk: true } });
  f.upd(n4, { status: 'closed', brief: '1 orbit' });
  f.step(n3, 'claim12', { sec: '§4.1', reads: ['C12', 'L1'], reading: 'R12', brief: 'N = 4', dt: 60, data: { Mp: 1, Np: 0, ND: 1, N: 4 } });
  const idX = f.m(n3, 'sat', { name: 'id', src: '{()}×Q', tgt: '{()}×Q', supp: [], word: '', rows: [r('p(x)', 'p(x)', true), r('⊥', '⊥', true)] });
  const dS = f.m(n3, 'sat', { name: 'del~(a)', src: '{()}×Q', tgt: '{()}×Q', supp: ['a'], word: 'del(a)', rows: delRows, flags: { canonical: false } });
  f.step(n3, 'saturate', { sec: '§4', reads: ['L13', 'L1', 'can'], reading: 'R5', status: 'raise', brief: 'del~(a) not canonical at p(a)', dt: 1400,
    prog: prog(n3, 'GC', 'saturating ⟨Δ⟩ within N = 4', { level: [0, 1], orbits: [1, 2], compositions: [0, 1], tests: [0, 1] }),
    data: { levels: [{ n: 0, new: 1, maxSupp: 0, canonical: true }, { n: 1, new: 1, maxSupp: 1, canonical: false }], count: 2, N: 4, maxSupp: 1, reps: [idX, dS], fail: { phi: dS, x: 'p(a)', xphi: '⊥', rebased: 'p(a)' } } });
  const cert = (node, list, objName, step) => ({ label: 'leak', morph: f.m(node, list, { name: 'del(a)', src: objName, tgt: objName, supp: ['a'], word: 'del(a)', rows: delRows }), x: 'p(a)', xf: '⊥', A: [], wordLocal: W('del(a)'), wordInput: W('del(a)'), step });
  const l14 = f.step(n3, 'lemma14', { sec: '§4.2', reads: ['L14', 'D5'], reading: 'R7', status: 'raise', brief: 'Step 1: leak at (p(a), ∅)', dt: 260,
    prog: prog(n3, 'LEMMA14', 'Step 1 on del~(a)', { tests: [0, 2] }),
    data: { phi: dS, x: 'p(a)', step: 1, semi: [{ at: 'φ = del~(a), Step 1: generic fixing', ok: true }], x0: 'p(a)', x0img: '⊥', generic: false, label: 'leak', out: cert(n3, 'cert', '{()}×Q', 0) } });
  f.events[f.events.length - 1].msg.step.data.out.step = l14.i;
  f.upd(n3, { status: 'leak', brief: 'leak' });
  f.step(n2, 'subst', { sec: '§5', reads: ['L21', 'T22'], status: 'raise', brief: 'leak over Σ~', dt: 80, data: { in: cert(n2, 'cin', '{()}×Q', l14.i), out: cert(n2, 'cout', '{()}×Q', l14.i) } });
  f.upd(n2, { status: 'leak', brief: 'leak' });
  f.step(n1, 'lemma23b', { sec: '§6', reads: ['L23b', 'TrL'], status: 'raise', brief: 'leak over Σ_top', dt: 70, data: { in: cert(n1, 'cin', '{()}×Q', l14.i), out: cert(n1, 'cout', 'Q', l14.i) } });
  f.upd(n1, { status: 'leak', brief: 'leak' });
  f.step(n0, 'inclusion', { sec: '§7', reads: ['T27'], status: 'raise', brief: 'leak over Σ', dt: 60, data: { in: cert(n0, 'cin', 'Q', l14.i), out: cert(n0, 'cout', 'Q', l14.i) } });
  f.upd(n0, { status: 'leak', brief: 'leak' });
  const vd = { verdict: 'leak', cert: cert(n0, 'verdict', 'Q', l14.i), stats: { nodes: 5, ihCalls: 1, maxDepth: 4, steps: 18, ms: 3820 } };
  f.step(n0, 'verdict', { sec: '', reads: ['T7', 'L6'], reading: 'R9', status: 'raise', brief: 'leak', dt: 60, data: vd });
  f.step(n0, 'verify', { sec: '', reads: ['D5'], brief: 're-check ✓ · concrete ✓', dt: 600,
    prog: prog(n0, 'VERIFY', 're-checking the certificate', { compositions: [0, 3] }), data: verifyTL(f, 'leak', 'p(a)', '⊥', [], 'del(a)') });
  f.events.push({ dt: 0, msg: { type: 'done', verdict: vd } });
  return f.write();
}

// ---------------------------------------------------------------- se
function makeSe() {
  const f = new F('se');
  const Q = { name: 'Q', shape: 'base', supp: [], mu: [2, 1], strong: true, members: [{ m: 'D(x, y)', c: '' }, { m: '⊤', c: '' }] };
  const sRows = [r('D(x, y)', 'D(y, x)'), r('⊤', '⊤', true)];
  const eRows = [r('⊤', 'D(b, c)'), r('D(x, y)', 'D(x, y)', true)];
  const s0 = f.m(null, 'input', { name: 's', src: 'Q', tgt: 'Q', word: 's', rows: sRows });
  const e0 = f.m(null, 'input', { name: 'e(b,c)', src: 'Q', tgt: 'Q', supp: ['b', 'c'], word: 'e(b,c)', rows: eRows });
  f.step(null, 'input', { sec: '', brief: '2 generators, Q = D ⊔ ⊤', dt: 120,
    data: { orbits: [{ name: 'D', dim: 2, group: 'triv' }, { name: '⊤', dim: 0, group: 'triv' }], objects: [Q], gens: [Object.assign({}, s0, { label: 's', rules: sRows }), Object.assign({}, e0, { label: 'e', rules: eRows })], warnings: [], bots: ['⊥₁', '⊥₂'] } });
  const n0 = solveNode(f, null, 'Σ', 'input', 0, [2, 1], 2, 1, 0);
  f.step(n0, 'measure', { sec: '§3', reads: ['D3', 'T7'], brief: 'μ(Σ) = (2, 1): Theorem 27', dt: 90, data: { set: 'Σ', ngens: 2, objects: [Q], unused: [], mu: [2, 1], base: false } });
  f.upd(n0, { sec: '§7', thm: 'Theorem 27' });
  f.step(n0, 'split', { sec: '§7', reads: ['top', 'sec7', 'LemD3'], brief: '2 top, 0 low', dt: 80,
    data: { mu: [2, 1], gens: [Object.assign({}, s0, { imgMu: [2, 1], top: true }), Object.assign({}, e0, { imgMu: [2, 1], top: true })], ntop: 2, nlow: 0 } });
  const n1 = f.node({ parent: n0.id, depth: 1, kind: 'top', sec: '§6', thm: 'Theorem 24', label: 'Σ_top', origin: 'Theorem 27 on Σ_top', mu: [2, 1], ngens: 2, nobjs: 1 });
  const X = { name: '{()}×Q', shape: 'nom', supp: [], mu: [2, 1], strong: true, members: [{ m: 'D(x, y)', c: '' }, { m: '⊤', c: '' }], tag: '()' };
  const sT = nd => f.m(nd, 'gens', { name: 's~', src: '{()}×Q', tgt: '{()}×Q', word: 's', rows: sRows });
  const eT = nd => f.m(nd, 'gens', { name: 'e~(b,c)', src: '{()}×Q', tgt: '{()}×Q', supp: ['b', 'c'], word: 'e(b,c)', rows: eRows });
  f.step(n1, 'nominalise', { sec: '§6', reads: ['L23a'], reading: 'R10', brief: '1 object orbit, strong', dt: 280, prog: prog(n1, 'TOP', 'building Σ~', { orbits: [0, 2] }),
    data: { objects: [{ from: Q, copies: 1, strongBefore: true }], after: [X], ngens: 2, reps: [sT(n1), eT(n1)], mu: [2, 1], muSigma: [2, 1], nomBound: 2 } });
  const n2 = f.node({ parent: n1.id, depth: 2, kind: 'strong', sec: '§5', thm: 'Theorem 22', label: 'Σ~', origin: 'Theorem 24', mu: [2, 1], ngens: 2, nobjs: 1 });
  f.step(n2, 'dagger', { sec: '§5', reads: ['dag', 'C18', 'L19'], brief: '|X†| = 2; K = 2', dt: 180,
    data: { objects: [{ name: '{()}×Q', r: 2, d: 1, elems: ['orbit 1, order (x, y)', 'orbit 1, order (y, x)'] }], gens: [{ name: 's~', map: [1, 0] }, { name: 'e~(b,c)', map: [0, 1] }], K: '2', Kterms: [{ from: '{()}×Q', to: '{()}×Q', surj: '2' }] } });
  // round 0
  let gcId = f.nid;
  f.step(n2, 'round', { sec: '§5', reads: ['L21', 'C20'], reading: 'R4', brief: 'Δ_X†: 1 orbit; 1 call', dt: 300, prog: prog(n2, 'STRONG', 'E_0 · Σ and the sets Δ_X†', { round: 0, compositions: [0, 2] }),
    data: { k: 0, E: 1, prod: 2, deltas: [{ type: '{()}×Q', count: 1, reps: [eT(n2)], node: gcId }] } });
  const gcCall = (k, gens, firstIH) => {
    const g = f.node({ parent: n2.id, depth: 3, kind: 'gc', sec: '§4', thm: 'Theorem 15', label: 'Δ_X†', sub: 'k = ' + k, origin: 'Lemma 21, round ' + k, mu: [2, 1], ngens: gens.length, nobjs: 1, bot: '⊥₁' });
    f.step(g, 'gc-input', { sec: '§4', reads: ['T15', 'can', 'semi', 'C20'], reading: 'R8', brief: 'one strong orbit; SEMI? ✓', dt: 140,
      data: { object: X, strong: true, oneOrbit: true, mu: [2, 1], bot: '⊥₁', gens: gens.map(fn => Object.assign(fn(g), { semi: true })) } });
    const XZ = { name: '{()}×Q/{()}×Q', shape: 'quot', supp: [], mu: [0, 2], strong: true, members: [{ m: '⌜⊤⌝', c: '' }, { m: '⊥₁', c: '' }], bot: '⊥₁' };
    const eq = f.m(g, 'quot', { name: 'e~(b,c)/Z', src: 'X/X', tgt: 'X/X', word: 'e(b,c)', rows: [r('⌜⊤⌝', '⊥₁'), r('⊥₁', '⊥₁', true)] });
    const reps = [Object.assign(eq, { preimage: 'e~(b,c)' })];
    if (gens.length > 1) reps.unshift(Object.assign(f.m(g, 'quot', { name: 'id/Z', src: 'X/X', tgt: 'X/X', word: 's s', rows: [r('⌜⊤⌝', '⌜⊤⌝', true), r('⊥₁', '⊥₁', true)] }), { preimage: 's~ s~' }));
    f.step(g, 'quotient', { sec: '§4.1', reads: ['sec41', 'C10'], brief: 'Δ\': ' + reps.length + ' orbits; μ (0, 2)', dt: 360, prog: prog(g, 'GC', 'building X/Z and f/Z', { orbits: [0, reps.length] }),
      data: { bot: '⊥₁', nZ: 1, objects: [XZ], ngens: reps.length, reps, mu: [0, 2], muDelta: [2, 1] } });
    const s = solveNode(f, g, 'Δ\'', 'IH (proof of Lemma 13)', 1, [0, 2], reps.length, 1, 4);
    f.step(s, 'measure', { sec: '§3', reads: ['D3', 'T7'], brief: 'μ(Δ\') = (0, 2): base case', dt: 80, data: { set: 'Δ\'', ngens: reps.length, objects: [XZ], unused: [], mu: [0, 2], base: true } });
    f.upd(s, { sec: '§3' });
    f.step(s, 'base', { sec: '§3', reads: ['base', 'L1'], reading: 'R3', status: 'closed', brief: '2 orbits', dt: firstIH ? 900 : 500,
      prog: prog(s, 'BASE', 'saturating ⟨Δ\'⟩', { level: [0, 2], orbits: [1, 2], compositions: [0, 3] }),
      data: { levels: [{ n: 0, new: 1, maxSupp: 0 }, { n: 1, new: 1, maxSupp: 0 }, { n: 2, new: 0, maxSupp: 0 }], count: 2,
        reps: [f.m(s, 'base', { name: 'id', src: 'X/X', tgt: 'X/X', word: '', rows: [r('⌜⊤⌝', '⌜⊤⌝', true), r('⊥₁', '⊥₁', true)] }), eq], maxSupp: 0, bound: 0, inclusionOk: true } });
    f.upd(s, { status: 'closed', brief: '2 orbits' });
    f.step(g, 'claim12', { sec: '§4.1', reads: ['C12', 'L1'], reading: 'R12', brief: 'N = 16', dt: 60, data: { Mp: 2, Np: 0, ND: 2, N: 16 } });
    f.step(g, 'saturate', { sec: '§4', reads: ['L13', 'L1', 'can'], reading: 'R5', status: 'closed', brief: '2 orbits, all canonical', dt: 1300,
      prog: prog(g, 'GC', 'saturating ⟨Δ⟩ within N = 16', { level: [0, 2], orbits: [1, 2], compositions: [0, 6], tests: [0, 3] }),
      data: { levels: [{ n: 0, new: 1, maxSupp: 0, canonical: true }, { n: 1, new: 1, maxSupp: 2, canonical: true }, { n: 2, new: 0, maxSupp: 2, canonical: true }], count: 2, N: 16, maxSupp: 2,
        reps: [f.m(g, 'sat', { name: 'id', src: '{()}×Q', tgt: '{()}×Q', word: '', rows: [r('D(x, y)', 'D(x, y)', true), r('⊤', '⊤', true)] }), f.m(g, 'sat', { name: 'e~(b,c)', src: '{()}×Q', tgt: '{()}×Q', supp: ['b', 'c'], word: 'e(b,c)', rows: eRows, flags: { canonical: true } })] } });
    f.upd(g, { status: 'closed', brief: '2 orbits' });
    return g;
  };
  gcCall(0, [eT], true);
  const E1reps = () => [
    f.m(n2, 'E', { name: 'id', src: '{()}×Q', tgt: '{()}×Q', word: '', rows: [r('D(x, y)', 'D(x, y)', true), r('⊤', '⊤', true)] }),
    f.m(n2, 'E', { name: 's~', src: '{()}×Q', tgt: '{()}×Q', word: 's', rows: sRows }),
    f.m(n2, 'E', { name: 'e~(b,c)', src: '{()}×Q', tgt: '{()}×Q', supp: ['b', 'c'], word: 'e(b,c)', rows: eRows }),
    f.m(n2, 'E', { name: 'e~(b,c) s~', src: '{()}×Q', tgt: '{()}×Q', supp: ['b', 'c'], word: 'e(b,c) s', rows: [r('⊤', 'D(c, b)'), r('D(x, y)', 'D(y, x)')] }),
  ];
  f.step(n2, 'cut', { sec: '§5', reads: ['L21'], reading: 'R4', brief: 'E_1: 4 orbits (grows)', dt: 500, prog: prog(n2, 'STRONG', 'saturating states (h, S), |S| ≤ 1', { round: 0, states: [1, 5], orbits: [1, 4], compositions: [0, 8] }),
    data: { k: 0, states: 5, count: 4, added: 3, checked: 3, stop: null, K: '2', cuts: [
      { word: 's', f1: 's', blocks: [], product: { ok: true }, tail: { word: '', ok: true } },
      { word: 'e(b,c)', f1: 'e(b,c)', blocks: [], product: { ok: true }, tail: { word: '', ok: true } },
      { word: 'e(b,c) s', f1: 'e(b,c)', blocks: [], product: { ok: true }, tail: { word: 's', ok: true } }] } });
  gcId = f.nid;
  f.step(n2, 'round', { sec: '§5', reads: ['L21', 'C20'], reading: 'R4', brief: 'Δ_X†: 2 orbits; 1 call', dt: 420, prog: prog(n2, 'STRONG', 'E_1 · Σ and the sets Δ_X†', { round: 1, compositions: [0, 8] }),
    data: { k: 1, E: 4, prod: 4, deltas: [{ type: '{()}×Q', count: 2, reps: [f.m(n2, 'd1', { name: 'id (= s~ s~)', src: '{()}×Q', tgt: '{()}×Q', word: 's s', rows: [r('D(x, y)', 'D(x, y)', true), r('⊤', '⊤', true)] }), eT(n2)], node: gcId }] } });
  gcCall(1, [nd => f.m(nd, 'gens', { name: 's~ s~', src: '{()}×Q', tgt: '{()}×Q', word: 's s', rows: [r('D(x, y)', 'D(x, y)', true), r('⊤', '⊤', true)] }), eT], false);
  f.step(n2, 'cut', { sec: '§5', reads: ['L21'], reading: 'R4', status: 'closed', brief: 'k + 1 = K = 2: stop', dt: 450, prog: prog(n2, 'STRONG', 'saturating states (h, S), |S| ≤ 2', { round: 1, states: [5, 7], orbits: [4, 4], compositions: [0, 10] }),
    data: { k: 1, states: 7, count: 4, added: 0, checked: 0, stop: 'K', K: '2', cuts: [] } });
  f.step(n2, 'strong-closed', { sec: '§5', reads: ['T22', 'L21'], status: 'closed', brief: '4 orbits', dt: 60, data: { count: 4, rounds: 2, K: '2', stop: 'K', maxSupp: 2, reps: E1reps() } });
  f.upd(n2, { status: 'closed', brief: '4 orbits' });
  f.step(n1, 'forget', { sec: '§6', reads: ['L23c', 'T24'], status: 'closed', brief: '4 orbits', dt: 120, data: { before: 4, after: 4, reps: E1reps() } });
  f.upd(n1, { status: 'closed', brief: '4 orbits' });
  f.step(n0, 'gamma', { sec: '§7', reads: ['sec7'], brief: 'Γ = ∅', dt: 60, data: { count: 0, compositions: 0, reps: [] } });
  f.step(n0, 'gamma-prime', { sec: '§7', reads: ['sec7', 'LemD3'], brief: 'Γ\' = ∅', dt: 60, data: { objects: [], gens: [], mu: null, muSigma: [2, 1] } });
  const n7 = solveNode(f, n0, 'Γ\'', 'IH (proof of Theorem 27)', 0, null, 0, 0, 1);
  f.step(n7, 'measure', { sec: '§3', reads: ['D3', 'T7'], brief: 'Γ\' = ∅: base case', dt: 40, data: { set: 'Γ\'', ngens: 0, objects: [], unused: [], mu: null, base: true } });
  f.upd(n7, { sec: '§3' });
  f.step(n7, 'base', { sec: '§3', reads: ['base', 'L1'], reading: 'R3', status: 'closed', brief: '⟨∅⟩ = ∅', dt: 40, data: { levels: [], count: 0, reps: [], maxSupp: 0, bound: 0, inclusionOk: true } });
  f.upd(n7, { status: 'closed', brief: '∅' });
  f.step(n0, 'claim26', { sec: '§7', reads: ['C26'], brief: '⟨Γ⟩ = ∅', dt: 60, data: { ids: 0, gamma: 0, composites: 0, count: 0, reps: [], boundOk: true } });
  f.step(n0, 'assemble', { sec: '§7', reads: ['T27'], reading: 'R11', status: 'closed', brief: '4 orbits', dt: 120, data: { top: 4, gamma: 0, product: 0, count: 4, maxSupp: 2, reps: E1reps() } });
  f.upd(n0, { status: 'closed', brief: '4 orbits' });
  const vd = { verdict: 'closed', closed: { count: 4, maxSupp: 2, bound: null, reps: E1reps() }, stats: { nodes: 8, ihCalls: 3, maxDepth: 4, steps: 31, ms: 7400 } };
  f.step(n0, 'verdict', { sec: '', reads: ['T7', 'L6'], status: 'closed', brief: 'closed: 4 orbits', dt: 60, data: vd });
  f.step(n0, 'verify', { sec: '', reads: ['T7'], brief: 're-check ✓', dt: 700, prog: prog(n0, 'VERIFY', 're-checking the orbit list', { compositions: [0, 8] }), data: verifyOF(4, 8) });
  f.events.push({ dt: 0, msg: { type: 'done', verdict: vd } });
  return f.write();
}

// ---------------------------------------------------------------- tab
function makeTab() {
  const f = new F('tab');
  const A = { name: 'A(a)', shape: 'base', supp: ['a'], mu: [1, 1], strong: true, members: [{ m: 'p(x)', c: 'x ∉ {a}' }] };
  const tRows = [r('p(b)', 'p(a)'), r('p(x)', 'p(x)', true)];
  const t0 = f.m(null, 'input', { name: 't(a,b)', src: 'A(a)', tgt: 'A(b)', supp: ['a', 'b'], word: 't(a,b)', rows: tRows });
  f.step(null, 'input', { sec: '', brief: '1 generator, 1 object', dt: 120,
    data: { orbits: [{ name: 'p', dim: 1, group: 'triv' }], objects: [A], gens: [Object.assign({}, t0, { label: 't', rules: tRows })], warnings: [], bots: ['⊥₁'] } });
  const n0 = solveNode(f, null, 'Σ', 'input', 0, [1, 1], 1, 1, 0);
  f.step(n0, 'measure', { sec: '§3', reads: ['D3', 'T7'], brief: 'μ(Σ) = (1, 1): Theorem 27', dt: 90, data: { set: 'Σ', ngens: 1, objects: [A], unused: [], mu: [1, 1], base: false } });
  f.upd(n0, { sec: '§7', thm: 'Theorem 27' });
  f.step(n0, 'split', { sec: '§7', reads: ['top', 'sec7', 'LemD3'], brief: '1 top, 0 low', dt: 80, data: { mu: [1, 1], gens: [Object.assign({}, t0, { imgMu: [1, 1], top: true })], ntop: 1, nlow: 0 } });
  const n1 = f.node({ parent: n0.id, depth: 1, kind: 'top', sec: '§6', thm: 'Theorem 24', label: 'Σ_top', origin: 'Theorem 27 on Σ_top', mu: [1, 1], ngens: 1, nobjs: 1 });
  const X = { name: '{(a)}×A(a)', shape: 'nom', supp: ['a'], mu: [1, 1], strong: true, members: [{ m: 'p(x)', c: 'x ∉ {a}' }], tag: '(a)' };
  const tT = nd => f.m(nd, 'gens', { name: 't~(a,b)', src: '{(a)}×A(a)', tgt: '{(b)}×A(b)', supp: ['a', 'b'], word: 't(a,b)', rows: tRows });
  f.step(n1, 'nominalise', { sec: '§6', reads: ['L23a'], reading: 'R10', brief: '1 object orbit, strong', dt: 260, prog: prog(n1, 'TOP', 'building Σ~', { orbits: [0, 1] }),
    data: { objects: [{ from: A, copies: 1, strongBefore: true }], after: [X], ngens: 1, reps: [tT(n1)], mu: [1, 1], muSigma: [1, 1], nomBound: 1 } });
  const n2 = f.node({ parent: n1.id, depth: 2, kind: 'strong', sec: '§5', thm: 'Theorem 22', label: 'Σ~', origin: 'Theorem 24', mu: [1, 1], ngens: 1, nobjs: 1 });
  f.step(n2, 'dagger', { sec: '§5', reads: ['dag', 'C18', 'L19'], brief: '|X†| = 1; K = 1', dt: 160,
    data: { objects: [{ name: '{(a)}×A(a)', r: 1, d: 1, elems: ['orbit 1, order (x)'] }], gens: [{ name: 't~(a,b)', map: [0] }], K: '1', Kterms: [{ from: '{(a)}×A(a)', to: '{(a)}×A(a)', surj: '1' }] } });
  f.step(n2, 'round', { sec: '§5', reads: ['L21', 'C20'], reading: 'R4', brief: 'Δ_X†: 1 orbit; 1 call', dt: 300, prog: prog(n2, 'STRONG', 'E_0 · Σ and the sets Δ_X†', { round: 0, compositions: [0, 1] }),
    data: { k: 0, E: 1, prod: 1, deltas: [{ type: '{(a)}×A(a)', count: 1, reps: [tT(n2)], node: f.nid }] } });
  const n3 = f.node({ parent: n2.id, depth: 3, kind: 'gc', sec: '§4', thm: 'Theorem 15', label: 'Δ_X†', sub: 'k = 0', origin: 'Lemma 21, round 0', mu: [1, 1], ngens: 1, nobjs: 1, bot: '⊥₁' });
  f.step(n3, 'gc-input', { sec: '§4', reads: ['T15', 'can', 'semi', 'C20'], reading: 'R8', brief: 'one strong orbit; SEMI? ✓', dt: 140,
    data: { object: X, strong: true, oneOrbit: true, mu: [1, 1], bot: '⊥₁', gens: [Object.assign(tT(n3), { semi: true })] } });
  const XX = { name: 'X/X', shape: 'quot', supp: ['a'], mu: [0, 1], strong: true, members: [{ m: '⊥₁', c: '' }], bot: '⊥₁' };
  const XZ = { name: 'X/{(c)}×A(c)', shape: 'quot', supp: ['a', 'c'], mu: [0, 2], strong: true, members: [{ m: '⌜p(c)⌝', c: '' }, { m: '⊥₁', c: '' }], bot: '⊥₁' };
  f.step(n3, 'quotient', { sec: '§4.1', reads: ['sec41', 'C10'], brief: 'Δ\': 3 orbits; μ (0, 2)', dt: 380, prog: prog(n3, 'GC', 'building X/Z and f/Z', { orbits: [0, 3] }),
    data: { bot: '⊥₁', nZ: 3, objects: [XX, XZ], ngens: 3, reps: [
      Object.assign(f.m(n3, 'quot', { name: 't~/Z, Z = X', src: 'X/X', tgt: 'Y/X', supp: ['a', 'b'], word: 't(a,b)', rows: [r('⊥₁', '⊥₁', true)] }), { preimage: 't~(a,b)' }),
      Object.assign(f.m(n3, 'quot', { name: 't~/Z, Z = Y', src: 'X/Y', tgt: 'Y/Y', supp: ['a', 'b'], word: 't(a,b)', rows: [r('⌜p(b)⌝', '⊥₁'), r('⊥₁', '⊥₁', true)] }), { preimage: 't~(a,b)' }),
      Object.assign(f.m(n3, 'quot', { name: 't~/Z, Z fresh', src: 'X/Z', tgt: 'Y/Z', supp: ['a', 'b', 'c'], word: 't(a,b)', rows: [r('⌜p(c)⌝', '⌜p(c)⌝', true), r('⊥₁', '⊥₁', true)] }), { preimage: 't~(a,b)' })],
      mu: [0, 2], muDelta: [1, 1] } });
  const n4 = solveNode(f, n3, 'Δ\'', 'IH (proof of Lemma 13)', 1, [0, 2], 3, 2, 4);
  f.step(n4, 'measure', { sec: '§3', reads: ['D3', 'T7'], brief: 'μ(Δ\') = (0, 2): base case', dt: 80, data: { set: 'Δ\'', ngens: 3, objects: [XX, XZ], unused: [], mu: [0, 2], base: true } });
  f.upd(n4, { sec: '§3' });
  f.step(n4, 'base', { sec: '§3', reads: ['base', 'L1'], reading: 'R3', status: 'closed', brief: '6 orbits', dt: 900,
    prog: prog(n4, 'BASE', 'saturating ⟨Δ\'⟩', { level: [0, 3], orbits: [2, 6], compositions: [0, 22] }),
    data: { levels: [{ n: 0, new: 2, maxSupp: 1 }, { n: 1, new: 3, maxSupp: 3 }, { n: 2, new: 1, maxSupp: 3 }, { n: 3, new: 0, maxSupp: 3 }], count: 6, reps: [], maxSupp: 3, bound: 4, inclusionOk: true } });
  f.upd(n4, { status: 'closed', brief: '6 orbits' });
  f.step(n3, 'claim12', { sec: '§4.1', reads: ['C12', 'L1'], reading: 'R12', brief: 'N = 81', dt: 60, data: { Mp: 6, Np: 3, ND: 2, N: 81 } });
  const tS = f.m(n3, 'sat', { name: 't~(a,b)', src: '{(a)}×A(a)', tgt: '{(b)}×A(b)', supp: ['a', 'b'], word: 't(a,b)', rows: tRows, flags: { canonical: true } });
  const phiRows = [r('p(a)', 'p(b)'), r('p(b)', 'p(c)'), r('p(x)', 'p(x)', true)];
  const phi = f.m(n3, 'sat', { name: 't~(c,b) t~(b,a)', src: '{(c)}×A(c)', tgt: '{(a)}×A(a)', supp: ['a', 'b', 'c'], word: 't(c,b) t(b,a)', rows: phiRows, flags: { canonical: false } });
  f.step(n3, 'saturate', { sec: '§4', reads: ['L13', 'L1', 'can'], reading: 'R5', status: 'raise', brief: 't~(c,b) t~(b,a) not canonical at p(b)', dt: 1600,
    prog: prog(n3, 'GC', 'saturating ⟨Δ⟩ within N = 81', { level: [0, 2], orbits: [1, 3], compositions: [0, 5], tests: [0, 3] }),
    data: { levels: [{ n: 0, new: 1, maxSupp: 1, canonical: true }, { n: 1, new: 1, maxSupp: 2, canonical: true }, { n: 2, new: 1, maxSupp: 3, canonical: false }], count: 3, N: 81, maxSupp: 3,
      reps: [f.m(n3, 'sat', { name: 'id', src: '{(a)}×A(a)', tgt: '{(a)}×A(a)', supp: ['a'], word: '', rows: [r('p(x)', 'p(x)', true)] }), tS, phi], fail: { phi, x: 'p(b)', xphi: 'p(c)', rebased: 'p(b)' } } });
  const psiRows = [r('p(b)', 'p(c)'), r('p(c)', 'p(d)'), r('p(d)', 'p(b)'), r('p(x)', 'p(x)', true)];
  const psiW = 't(a,d) t(d,c) t(c,b) t(b,a)';
  const cert = (nd, list, src, step) => ({ label: 'trap', morph: f.m(nd, list, { name: 'ψ', src, tgt: src, supp: ['a', 'b', 'c', 'd'], word: psiW, rows: psiRows }), x: 'p(b)', xf: 'p(c)', A: ['a'], wordLocal: W(psiW), wordInput: W(psiW), step });
  const l14 = f.step(n3, 'lemma14', { sec: '§4.2', reads: ['L14', 'D5'], reading: 'R7', status: 'raise', brief: 'Step 2, then Step 1: trap at (p(b), {a})', dt: 420,
    prog: prog(n3, 'LEMMA14', 'Step 2: g_B and ψ', { compositions: [0, 6], tests: [0, 3] }),
    data: { phi, x: 'p(b)', step: 2, beta: 'c ↦ a', pi: '(a c)', e: 2, gLen: 2, B: ['b'], gB: { name: 't(a,d) t(d,c)' }, y0: 'p(b)', y0gB: 'p(b)',
      psi: f.m(n3, 'psi', { name: 'ψ = g_B φ', src: '{(a)}×A(a)', tgt: '{(a)}×A(a)', supp: ['a', 'b', 'c', 'd'], word: psiW, rows: psiRows }),
      semi: [{ at: 'g_B = t(a,d) t(d,c): y_0 g_B compared with x', ok: true }, { at: 'ψ, Step 1: generic fixing', ok: true }],
      x0: 'p(b)', x0img: 'p(c)', generic: true, label: 'trap', out: cert(n3, 'cert', '{(a)}×A(a)', 0) } });
  f.events[f.events.length - 1].msg.step.data.out.step = l14.i;
  f.upd(n3, { status: 'trap', brief: 'trap' });
  f.step(n2, 'subst', { sec: '§5', reads: ['L21', 'T22'], status: 'raise', brief: 'trap over Σ~', dt: 80, data: { in: cert(n2, 'cin', '{(a)}×A(a)', l14.i), out: cert(n2, 'cout', '{(a)}×A(a)', l14.i) } });
  f.upd(n2, { status: 'trap', brief: 'trap' });
  f.step(n1, 'lemma23b', { sec: '§6', reads: ['L23b', 'TrL'], status: 'raise', brief: 'trap over Σ_top', dt: 70, data: { in: cert(n1, 'cin', '{(a)}×A(a)', l14.i), out: cert(n1, 'cout', 'A(a)', l14.i) } });
  f.upd(n1, { status: 'trap', brief: 'trap' });
  f.step(n0, 'inclusion', { sec: '§7', reads: ['T27'], status: 'raise', brief: 'trap over Σ', dt: 60, data: { in: cert(n0, 'cin', 'A(a)', l14.i), out: cert(n0, 'cout', 'A(a)', l14.i) } });
  f.upd(n0, { status: 'trap', brief: 'trap' });
  const vd = { verdict: 'trap', cert: cert(n0, 'verdict', 'A(a)', l14.i), stats: { nodes: 5, ihCalls: 1, maxDepth: 4, steps: 18, ms: 5100 } };
  f.step(n0, 'verdict', { sec: '', reads: ['T7', 'L6'], reading: 'R9', status: 'raise', brief: 'trap', dt: 60, data: vd });
  const v = verifyTL(f, 'trap', 'p(b)', 'p(c)', ['a'], psiW);
  v.lemma6 = [{ n: 1, supp: 3 }, { n: 2, supp: 6 }, { n: 3, supp: 9 }];
  f.step(n0, 'verify', { sec: '', reads: ['D5'], brief: 're-check ✓ · concrete ✓', dt: 700, prog: prog(n0, 'VERIFY', 're-checking the certificate', { compositions: [0, 4] }), data: v });
  f.events.push({ dt: 0, msg: { type: 'done', verdict: vd } });
  return f.write();
}

// ---------------------------------------------------------------- binom
function makeBinom() {
  const f = new F('binom');
  const Xo = { name: 'X', shape: 'base', supp: [], mu: [2, 1], strong: true, members: [{ m: 'D(x, y)', c: '' }] };
  const Yo = { name: 'Y', shape: 'base', supp: [], mu: [2, 1], strong: true, members: [{ m: 'S{x, y}', c: '' }] };
  const fRows = [r('D(x, y)', 'S{x, y}')];
  const f0 = f.m(null, 'input', { name: 'f', src: 'X', tgt: 'Y', word: 'f', rows: fRows });
  f.step(null, 'input', { sec: '', brief: '1 generator, 2 objects', dt: 120,
    data: { orbits: [{ name: 'D', dim: 2, group: 'triv' }, { name: 'S', dim: 2, group: 'sym' }], objects: [Xo, Yo], gens: [Object.assign({}, f0, { label: 'f', rules: fRows })], warnings: [], bots: ['⊥₁', '⊥₂'] } });
  const n0 = solveNode(f, null, 'Σ', 'input', 0, [2, 1], 1, 2, 0);
  f.step(n0, 'measure', { sec: '§3', reads: ['D3', 'T7'], brief: 'μ(Σ) = (2, 1): Theorem 27', dt: 90, data: { set: 'Σ', ngens: 1, objects: [Xo, Yo], unused: [], mu: [2, 1], base: false } });
  f.upd(n0, { sec: '§7', thm: 'Theorem 27' });
  f.step(n0, 'split', { sec: '§7', reads: ['top', 'sec7', 'LemD3'], brief: '1 top, 0 low', dt: 80, data: { mu: [2, 1], gens: [Object.assign({}, f0, { imgMu: [2, 1], top: true })], ntop: 1, nlow: 0 } });
  const n1 = f.node({ parent: n0.id, depth: 1, kind: 'top', sec: '§6', thm: 'Theorem 24', label: 'Σ_top', origin: 'Theorem 27 on Σ_top', mu: [2, 1], ngens: 1, nobjs: 2 });
  const Xn = Object.assign({}, Xo, { name: '{()}×X', shape: 'nom', tag: '()' }), Yn = Object.assign({}, Yo, { name: '{()}×Y', shape: 'nom', tag: '()' });
  const fT = nd => f.m(nd, 'gens', { name: 'f~', src: '{()}×X', tgt: '{()}×Y', word: 'f', rows: fRows });
  f.step(n1, 'nominalise', { sec: '§6', reads: ['L23a'], reading: 'R10', brief: '2 object orbits, strong', dt: 260, prog: prog(n1, 'TOP', 'building Σ~', { orbits: [0, 1] }),
    data: { objects: [{ from: Xo, copies: 1, strongBefore: true }, { from: Yo, copies: 1, strongBefore: true }], after: [Xn, Yn], ngens: 1, reps: [fT(n1)], mu: [2, 1], muSigma: [2, 1], nomBound: 1 } });
  const n2 = f.node({ parent: n1.id, depth: 2, kind: 'strong', sec: '§5', thm: 'Theorem 22', label: 'Σ~', origin: 'Theorem 24', mu: [2, 1], ngens: 1, nobjs: 2 });
  f.step(n2, 'dagger', { sec: '§5', reads: ['dag', 'C18', 'L19'], brief: '|X†| = 2, |Y†| = 1; K = 4', dt: 180,
    data: { objects: [{ name: '{()}×X', r: 2, d: 1, elems: ['orbit 1, order (x, y)', 'orbit 1, order (y, x)'] }, { name: '{()}×Y', r: 2, d: 1, elems: ['orbit 1, order (x, y)'] }],
      gens: [{ name: 'f~', map: [0, 0] }], K: '4',
      Kterms: [{ from: '{()}×X', to: '{()}×X', surj: '2' }, { from: '{()}×X', to: '{()}×Y', surj: '1' }, { from: '{()}×Y', to: '{()}×X', surj: '0' }, { from: '{()}×Y', to: '{()}×Y', surj: '1' }] } });
  const E = (extra) => [f.m(n2, 'E', { name: 'id_X', src: '{()}×X', tgt: '{()}×X', word: '', rows: [r('D(x, y)', 'D(x, y)', true)] }), f.m(n2, 'E', { name: 'id_Y', src: '{()}×Y', tgt: '{()}×Y', word: '', rows: [r('S{x, y}', 'S{x, y}', true)] })].concat(extra ? [fT(n2)] : []);
  f.step(n2, 'round', { sec: '§5', reads: ['L21', 'C20'], reading: 'R4', brief: 'every Δ_X† empty', dt: 260, prog: prog(n2, 'STRONG', 'E_0 · Σ and the sets Δ_X†', { round: 0, compositions: [0, 1] }),
    data: { k: 0, E: 2, prod: 1, deltas: [{ type: '{()}×X', count: 0 }, { type: '{()}×Y', count: 0 }] } });
  f.step(n2, 'cut', { sec: '§5', reads: ['L21'], reading: 'R4', brief: 'E_1: 3 orbits (grows)', dt: 380, prog: prog(n2, 'STRONG', 'saturating states (h, S), |S| ≤ 1', { round: 0, states: [2, 3], orbits: [2, 3], compositions: [0, 2] }),
    data: { k: 0, states: 3, count: 3, added: 1, checked: 1, stop: null, K: '4', cuts: [{ word: 'f', f1: 'f', blocks: [], product: { ok: true }, tail: { word: '', ok: true } }] } });
  f.step(n2, 'round', { sec: '§5', reads: ['L21', 'C20'], reading: 'R4', brief: 'every Δ_X† empty', dt: 260, prog: prog(n2, 'STRONG', 'E_1 · Σ and the sets Δ_X†', { round: 1, compositions: [0, 1] }),
    data: { k: 1, E: 3, prod: 1, deltas: [{ type: '{()}×X', count: 0 }, { type: '{()}×Y', count: 0 }] } });
  f.step(n2, 'cut', { sec: '§5', reads: ['L21'], reading: 'R4', notInText: NOT_IN_TEXT, status: 'closed', brief: 'E_2 = E_1: stop (not in the text)', dt: 380,
    prog: prog(n2, 'STRONG', 'saturating states (h, S), |S| ≤ 2', { round: 1, states: [3, 3], orbits: [3, 3], compositions: [0, 2] }),
    data: { k: 1, states: 3, count: 3, added: 0, checked: 0, stop: 'stable', K: '4', cuts: [] } });
  f.step(n2, 'strong-closed', { sec: '§5', reads: ['T22', 'L21'], status: 'closed', brief: '3 orbits', dt: 60, data: { count: 3, rounds: 2, K: '4', stop: 'stable', maxSupp: 0, reps: E(true) } });
  f.upd(n2, { status: 'closed', brief: '3 orbits' });
  f.step(n1, 'forget', { sec: '§6', reads: ['L23c', 'T24'], status: 'closed', brief: '3 orbits', dt: 120, data: { before: 3, after: 3, reps: E(true) } });
  f.upd(n1, { status: 'closed', brief: '3 orbits' });
  f.step(n0, 'gamma', { sec: '§7', reads: ['sec7'], brief: 'Γ = ∅', dt: 60, data: { count: 0, compositions: 0, reps: [] } });
  f.step(n0, 'gamma-prime', { sec: '§7', reads: ['sec7', 'LemD3'], brief: 'Γ\' = ∅', dt: 60, data: { objects: [], gens: [], mu: null, muSigma: [2, 1] } });
  const n3 = solveNode(f, n0, 'Γ\'', 'IH (proof of Theorem 27)', 0, null, 0, 0, 1);
  f.step(n3, 'measure', { sec: '§3', reads: ['D3', 'T7'], brief: 'Γ\' = ∅: base case', dt: 40, data: { set: 'Γ\'', ngens: 0, objects: [], unused: [], mu: null, base: true } });
  f.upd(n3, { sec: '§3' });
  f.step(n3, 'base', { sec: '§3', reads: ['base', 'L1'], reading: 'R3', status: 'closed', brief: '⟨∅⟩ = ∅', dt: 40, data: { levels: [], count: 0, reps: [], maxSupp: 0, bound: 0, inclusionOk: true } });
  f.upd(n3, { status: 'closed', brief: '∅' });
  f.step(n0, 'claim26', { sec: '§7', reads: ['C26'], brief: '⟨Γ⟩ = ∅', dt: 60, data: { ids: 0, gamma: 0, composites: 0, count: 0, reps: [], boundOk: true } });
  f.step(n0, 'assemble', { sec: '§7', reads: ['T27'], reading: 'R11', status: 'closed', brief: '3 orbits', dt: 120, data: { top: 3, gamma: 0, product: 0, count: 3, maxSupp: 0, reps: E(true) } });
  f.upd(n0, { status: 'closed', brief: '3 orbits' });
  const vd = { verdict: 'closed', closed: { count: 3, maxSupp: 0, bound: null, reps: E(true) }, stats: { nodes: 4, ihCalls: 1, maxDepth: 2, steps: 19, ms: 3900 } };
  f.step(n0, 'verdict', { sec: '', reads: ['T7', 'L6'], status: 'closed', brief: 'closed: 3 orbits', dt: 60, data: vd });
  f.step(n0, 'verify', { sec: '', reads: ['T7'], brief: 're-check ✓', dt: 500, prog: prog(n0, 'VERIFY', 're-checking the orbit list', { compositions: [0, 3] }), data: verifyOF(3, 3) });
  f.events.push({ dt: 0, msg: { type: 'done', verdict: vd } });
  return f.write();
}

console.log('del', makeDel(), 'events; se', makeSe(), 'events; tab', makeTab(), 'events; binom', makeBinom(), 'events');
