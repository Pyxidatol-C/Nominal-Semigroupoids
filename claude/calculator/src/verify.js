// ============================================================================
//  verify.js — the re-check of an answer (design §3.1).
//
//  Trust base: independent of the engine's recursion, tagged objects, placements and tests;
//  shares Core, Canon2 and the DSL builder.  Nothing here reads objects.js, nominal.js or
//  engine.js: the generators are DSL.build's, renamed by a letter's atoms.
//
//  A letter is {gen: declaration index, atoms: one atom per declared atom of the generator,
//  in the declared order}.
//
//    trapLeak(built, cert, tick)   cert = {label, F, src, tgt, word, x, A}   (src, tgt: sets)
//    exile(built, cert, tick)      cert = {F, src, tgt, word, x, S}   (the page: Exiles.tex, Definition 4)
//    closed(built, orbits, tick)   orbits = [{F, src, tgt, word}]
//  All are generators (tick() yields the driver's progress/pause events) and return
//  {ok, trust, items: [{label, ok, detail}], …}.
// ============================================================================
const Verify = (() => {
  'use strict';
  const C = (typeof Core !== 'undefined') ? Core : require('./core.js');
  const K = (typeof Canon2 !== 'undefined') ? Canon2 : require('./canon2.js');

  const TRUST = "independent of the engine's recursion, tagged objects, placements and tests; shares Core, Canon2 and the DSL builder";
  const uniq = a => [...new Set(a)].sort((x, y) => x - y);
  const maxOf = a => { let m = 0; for (const x of a) if (x > m) m = x; return m; };
  function* noTick() {}

  // ------------------------------------------------------------ the letters
  function declIds(built, g) { return g.declared.map(n => built.atomNames.indexOf(n) + 1); }
  // the generator renamed by the letter: {F, src, tgt} (sets as Core functions)
  function letterMorph(built, l) {
    const g = built.gens[l.gen];
    if (!g) throw new Error('no generator with declaration index ' + l.gen);
    const ids = declIds(built, g);
    if (l.atoms.length !== ids.length) throw new Error('letter of ' + g.label + ': ' + l.atoms.length + ' atoms for ' + ids.length + ' declared atoms');
    if (new Set(l.atoms).size !== l.atoms.length) throw new Error('letter of ' + g.label + ': repeated atom');
    const mp = new Map(ids.map((a, i) => [a, l.atoms[i]]));
    const sp = built.space;
    return { F: C.renameFun(sp, g.m.f, mp), src: C.renameFun(sp, C.objLast(g.m.src), mp), tgt: C.renameFun(sp, C.objLast(g.m.tgt), mp), label: g.label };
  }
  // two sets compared on every key of either over the union of their supports
  function setEq(sp, W1, W2) {
    const U = uniq([...W1.supp, ...W2.supp]);
    for (const k of C.keysIn(sp, W1, U)) if (!C.setHas(sp, W2, k)) return { ok: false, at: k };
    for (const k of C.keysIn(sp, W2, U)) if (!C.setHas(sp, W1, k)) return { ok: false, at: k };
    return { ok: true };
  }
  // two functions compared on every key of the set W over the union of the supports
  function funEqOn(sp, F1, F2, W) {
    const U = uniq([...F1.supp, ...F2.supp, ...W.supp]);
    for (const k of C.keysIn(sp, W, U)) {
      const a = C.evalOrUndef(sp, F1, k.o, k.t), b = C.evalOrUndef(sp, F2, k.o, k.t);
      if (a.o === sp.UNDEF || b.o === sp.UNDEF || !C.patEq(sp, a, b)) return { ok: false, at: k, a, b };
    }
    return { ok: true };
  }
  // the least support of a set: a is in it iff swapping a with a fresh atom changes the set
  const leastSupp = (sp, W) => W.supp.filter(a => !C.supportedWithout(sp, W, a));
  // compose the word: {ok, F, src, tgt, failAt, items}
  function composeWord(built, w) {
    const sp = built.space;
    if (!w.length) return { ok: true, empty: true };
    let cur = letterMorph(built, w[0]);
    let F = cur.F; const src = cur.src;
    for (let i = 1; i < w.length; i++) {
      const nx = letterMorph(built, w[i]);
      const eq = setEq(sp, cur.tgt, nx.src);
      if (!eq.ok) return { ok: false, failAt: i, why: 'the target set of letter ' + i + ' (' + cur.label + ') differs from the source set of letter ' + (i + 1) + ' (' + nx.label + ') at ' + C.render(sp, eq.at, built.atomNames) };
      F = C.compose(sp, F, nx.F);
      cur = nx;
    }
    return { ok: true, F, src, tgt: cur.tgt };
  }
  const show = (built, p) => C.render(built.space, p, names(built, p));
  // atom names: declared names, then letters not declared
  function names(built, p) {
    const out = built.atomNames.slice(); const used = new Set(out);
    const need = p ? maxOf(p.t.filter(e => e > 0)) : 0;
    let c = 0;
    while (out.length < need) { const nm = c < 26 ? String.fromCharCode(97 + c) : String.fromCharCode(97 + c % 26) + Math.floor(c / 26); c++; if (!used.has(nm)) { used.add(nm); out.push(nm); } }
    return out;
  }

  // ------------------------------------------------------ Definition 5 here
  // GF at p (Fixing Lemma (a), one evaluation): p with its atoms outside A made fresh, compared with its value
  function gf(sp, F, p, A) {
    const y = C.genericize(sp, p.o, p.t, new Set(A));
    const v = C.evalOrUndef(sp, F, y.o, y.t);
    return { ok: v.o !== sp.UNDEF && C.patEq(sp, v, y), y, v };
  }
  function clauses(sp, F, W, p, A, suppX) {
    const As = new Set(A);
    const cl = { AcontainsSuppX: suppX.every(a => As.has(a)), inX: C.setHas(sp, W, p) };
    if (!cl.inX) return cl;
    const pf = C.evalAt(sp, F, p.o, p.t);
    cl.pf = pf;
    cl.gfX = gf(sp, F, p, A).ok;
    cl.moved = !C.patEq(sp, pf, p);
    cl.gfXf = gf(sp, F, pf, A).ok;
    const suppA = p.t.filter(e => e < 0 || !As.has(e));
    cl.lost = suppA.filter(e => !pf.t.includes(e));
    cl.trap = !!(cl.AcontainsSuppX && cl.inX && cl.gfX && cl.moved && cl.gfXf);
    cl.leak = !!(cl.AcontainsSuppX && cl.inX && cl.gfX && cl.moved && cl.lost.length > 0);
    return cl;
  }

  // ------------------------------------------------------------- trapLeak
  function* trapLeak(built, cert, tick) {
    tick = tick || noTick;
    const sp = built.space;
    const items = [];
    const item = (label, ok, detail) => { items.push({ label, ok: ok === null ? null : !!ok, detail: detail || '' }); return ok; };
    const out = { ok: false, trust: TRUST, items };
    // 1. the word composes
    const cw = composeWord(built, cert.word);
    if (!item('1. the word composes: the target set of each letter compared with the source set of the next: equal', cw.ok && !cw.empty, cw.empty ? 'the word is empty' : (cw.why || cert.word.length + (cert.word.length === 1 ? ' letter' : ' letters')))) return out;
    yield* tick();
    // 2. an endomorphism
    const e = setEq(sp, cw.src, cw.tgt);
    item('2. an endomorphism: the source set compared with the target set: equal', e.ok, e.ok ? '' : 'they differ at ' + show(built, e.at));
    // 3. the recomposed table compared with the certificate's
    const k1 = C.fnKey(sp, C.reduceSupport(sp, cw.F)), k2 = C.fnKey(sp, C.reduceSupport(sp, cert.F));
    const pw = funEqOn(sp, cw.F, cert.F, cw.src);
    const s3 = setEq(sp, cw.src, cert.src);
    item('3. the recomposed table compared with the certificate\'s (fnKey of the reduced tables; source sets): equal', k1 === k2 && s3.ok,
      k1 === k2 ? 'fnKey equal' : 'fnKey differs; pointwise on the source: ' + (pw.ok ? 'equal' : 'differs at ' + show(built, pw.at)));
    if (!e.ok || k1 !== k2 || !s3.ok) return out;
    yield* tick();
    // 4. Definition 5 at (x, A)
    const W = cw.src, F = cw.F, suppX = leastSupp(sp, W);
    const nm = a => names(built, { t: [a] })[a - 1];
    const cl = clauses(sp, F, W, cert.x, cert.A, suppX);
    const setS = xs => xs.length ? '{' + xs.map(nm).join(', ') + '}' : '∅';
    item('4. A ⊇ supp X: A = ' + setS(cert.A) + ' compared with the least support ' + setS(suppX), cl.AcontainsSuppX);
    item('4. x ∈ X: ' + show(built, cert.x), cl.inX);
    if (cl.inX) {
      item('4. GF at x (one fresh point, R1): y f compared with y, y = x with its atoms outside A fresh: equal', cl.gfX);
      item('4. x f = ' + show(built, cl.pf) + ' compared with x: differ', cl.moved);
      item('4. trap: GF at x f (as above): equal', cl.gfXf);
      if (cert.label !== 'trap') items[items.length - 1].info = true;
      item('4. leak: an atom of supp_A(x) missing from supp(x f)', cl.lost.length > 0, cl.lost.length ? 'lost: ' + cl.lost.map(nm).join(', ') : 'none lost');
      if (cert.label !== 'leak') items[items.length - 1].info = true;
    }
    const kindOk = cert.label === 'trap' ? cl.trap : cl.leak;
    item('4. Definition 5: a ' + cert.label + ' at (x, A)', kindOk, 'trap ' + (cl.trap ? '✓' : '✗') + ', leak ' + (cl.leak ? '✓' : '✗'));
    // 5. the search over A, independently of the witness
    const srch = yield* search(sp, F, W, suppX, tick);
    item('5. search over supp X ⊆ A ⊆ supp(f) and the keys of X: ' + (srch.capped ? 'stopped at the limit' : (srch.trap && srch.leak ? 'a trap and a leak' : srch.trap ? 'a trap' : srch.leak ? 'a leak' : 'neither')),
      srch.capped ? null : !!srch[cert.label], srch.evals + ' evaluations');
    out.search = { trap: srch.trap ? { x: show(built, srch.trap.x), A: srch.trap.A.map(nm) } : null, leak: srch.leak ? { x: show(built, srch.leak.x), A: srch.leak.A.map(nm) } : null, capped: srch.capped };
    // 6. Lemma 6's growth (display only)
    out.lemma6 = lemma6(sp, F, cert.A);
    // the clause of the other kind is shown (info) but not required
    out.ok = items.every(it => it.ok !== false || it.info);
    out.trap = cl.trap; out.leak = cl.leak;
    return out;
  }
  function* search(sp, F, W, suppX, tick) {
    const C0 = uniq([...F.supp, ...suppX]);
    const AX = new Set(suppX);
    const extra = C0.filter(a => !AX.has(a));
    const keys = C.keysIn(sp, W, uniq([...C0, ...W.supp]));
    let trap = null, leak = null, evals = 0;
    const LIMIT = 200000;
    for (const T of C.subsetsBySize(extra)) {
      const A = uniq([...suppX, ...T]);
      for (const k of keys) {
        if (++evals > LIMIT) return { trap, leak, evals, capped: true };
        if (evals % 500 === 0) yield* tick();
        const cl = clauses(sp, F, W, k, A, suppX);
        if (!trap && cl.trap) trap = { x: k, A };
        if (!leak && cl.leak) leak = { x: k, A };
        if (trap && leak) return { trap, leak, evals };
      }
    }
    return { trap, leak, evals };
  }
  // F_n = f_1 ⋯ f_n, f_i the copy of f with its atoms outside A renamed apart
  function lemma6(sp, F, A) {
    const As = new Set(A);
    const out = [];
    let next = maxOf([...F.supp, ...A]) + 1;
    let Fn = null;
    for (let n = 1; n <= 3; n++) {
      const mp = new Map(F.supp.map(a => [a, As.has(a) ? a : next++]));
      const Fi = C.renameFun(sp, F, mp);
      Fn = Fn ? C.compose(sp, Fn, Fi) : Fi;
      const R = C.reduceSupport(sp, Fn);
      out.push({ n, supp: R.supp.filter(a => !As.has(a)).length });
    }
    return out;
  }

  // --------------------------------------------------------------- exile (Exiles.tex, Definition 4 and Claim 7)
  // the copies are renamed as functions and applied one after another: f_i is F with its atoms outside S renamed to
  // atoms that nothing before it has
  function* exile(built, cert, tick) {
    tick = tick || noTick;
    const sp = built.space, items = [];
    const item = (label, ok, detail) => { items.push({ label, ok: !!ok, detail: detail || '' }); return ok; };
    const out = { ok: false, trust: TRUST, items };
    const cw = composeWord(built, cert.word);
    if (!item('1. the word composes', cw.ok && !cw.empty, cw.empty ? 'the word is empty' : cw.why)) return out;
    yield* tick();
    const e = setEq(sp, cw.src, cw.tgt), s3 = setEq(sp, cw.src, cert.src);
    item('2. an endomorphism: the source set compared with the target set: equal', e.ok, e.ok ? '' : 'they differ at ' + show(built, e.at));
    const same = C.fnKey(sp, C.reduceSupport(sp, cw.F)) === C.fnKey(sp, C.reduceSupport(sp, cert.F)) && s3.ok;
    item('3. the recomposed table compared with the certificate\'s: equal', same);
    if (!e.ok || !same) return out;
    yield* tick();
    const F = cw.F, W = cw.src, x = cert.x, S = new Set(cert.S), suppX = leastSupp(sp, W);
    const okS = item('4. S ⊇ supp X', suppX.every(a => S.has(a))), okx = item('4. x ∈ X, an x without variables', x.t.every(a => a > 0) && C.setHas(sp, W, x));
    if (!okS || !okx) return out;
    let next = maxOf([...F.supp, ...W.supp, ...S, ...x.t]) + 1;
    const copy = () => C.renameFun(sp, F, new Map(F.supp.map(a => [a, S.has(a) ? a : next++])));
    const at = y => C.evalAt(sp, copy(), y.o, y.t);
    item('5. x f₁ = x', C.patEq(sp, at(x), x));
    const k = C.keysIn(sp, W, uniq([...S, ...W.supp])).length;
    let y = C.evalAt(sp, F, x.o, x.t), back = C.patEq(sp, y, x);
    for (let n = 1; n < k && !back; n++) { y = at(y); back = C.patEq(sp, y, x); if (n % 50 === 0) yield* tick(); }
    item('6. x f f₁ ⋯ f_n ≠ x for all n < ' + k + ', the number of S-orbits of X', !back);
    out.ok = items.every(it => it.ok);
    return out;
  }

  // --------------------------------------------------------------- closed
  // f with its rows refined over U ⊇ supp f: a row's variables then stand for atoms outside U,
  // so that the rows of the three tables below are read against the same atoms (a table's
  // serialisation does not show its support)
  function overU(sp, f, U) {
    const extra = U.filter(a => !f.suppSet.has(a));
    if (!extra.length) return f;
    const table = new Map();
    for (const [k] of f.table) for (const r of C.refineKeys(sp, f.keyPat.get(k), extra)) table.set(r.key, C.evalAt(sp, f, r.o, r.t));
    return C.mkFun(sp, U, table);
  }
  // the orbit of a morphism: Canon2's key of (F, source set, target set), reduced, then all
  // three refined over the union U of their supports
  function keyOf(sp, F, Ws, Wt) {
    const f = C.reduceSupport(sp, F), s = C.reduceSupport(sp, Ws), t = C.reduceSupport(sp, Wt);
    const U = uniq([...f.supp, ...s.supp, ...t.supp]);
    return K.normalize(sp, U, [overU(sp, f, U), overU(sp, s, U), overU(sp, t, U)], []).key;
  }
  // all bijections ρ : S' → S with Y'^ρ = Y (search), then g's other atoms sent to unused atoms of
  // host or to fresh atoms, up to Aut(𝔸/host)
  function* placements(sp, gU, Yp, Y, host) {
    const Ypr = C.reduceSupport(sp, Yp);
    const Sp = Ypr.supp, S = leastSupp(sp, Y);
    if (Sp.length !== S.length) return;
    const base = maxOf([...host, ...gU]) + 1;
    const used = new Set();
    const rho = new Map();
    const bij = function* (i) {
      if (i === Sp.length) {
        // Y' renamed by ρ on its least support, compared with Y: the same set
        if (setEq(sp, C.renameFun(sp, Ypr, rho), Y).ok) yield new Map(rho);
        return;
      }
      for (const b of S) { if (used.has(b)) continue; used.add(b); rho.set(Sp[i], b); yield* bij(i + 1); rho.delete(Sp[i]); used.delete(b); }
    };
    for (const r of bij(0)) {
      const rest = gU.filter(a => !r.has(a));
      const taken = new Set(r.values());
      const free = host.filter(a => !taken.has(a));
      const choice = new Map(r);
      const rec = function* (i, nextFresh) {
        if (i === rest.length) { yield new Map(choice); return; }
        for (const a of free) { if (taken.has(a)) continue; taken.add(a); choice.set(rest[i], a); yield* rec(i + 1, nextFresh); taken.delete(a); }
        choice.set(rest[i], nextFresh); yield* rec(i + 1, nextFresh + 1); choice.delete(rest[i]);
      };
      yield* rec(0, base);
    }
  }
  function* closed(built, orbits, tick) {
    tick = tick || noTick;
    const sp = built.space;
    const items = [];
    const item = (label, ok, detail) => { items.push({ label, ok: ok === null ? null : !!ok, detail: detail || '' }); return ok; };
    const out = { ok: false, trust: TRUST, items };
    const keys = new Map();
    let dup = 0;
    orbits.forEach((o, i) => { const k = keyOf(sp, o.F, o.src, o.tgt); if (keys.has(k)) dup++; else keys.set(k, i); });
    // 1. identities
    const objs = [];
    for (const g of built.gens) for (const ob of [g.m.src, g.m.tgt]) objs.push(C.objLast(ob));
    let missingId = 0;
    for (const W of objs) if (!keys.has(keyOf(sp, W, W, W))) missingId++;
    item('1. the identity of every source and target of a generator: in M', missingId === 0, missingId ? missingId + ' missing' : objs.length + ' objects');
    yield* tick();
    // 2. M · Σ ⊆ M
    let comps = 0, outside = 0, firstOut = null;
    for (const o of orbits) {
      const host = uniq([...o.F.supp, ...o.src.supp, ...o.tgt.supp]);
      for (const g of built.gens) {
        const Yp = C.objLast(g.m.src);
        for (const rho of placements(sp, g.m.U, Yp, o.tgt, host)) {
          if (++comps % 200 === 0) yield* tick();
          const F = C.compose(sp, o.F, C.renameFun(sp, g.m.f, rho));
          const tgt = C.renameFun(sp, C.objLast(g.m.tgt), new Map(C.objLast(g.m.tgt).supp.map(a => [a, rho.get(a)])));
          if (!keys.has(keyOf(sp, F, o.src, tgt))) { outside++; if (!firstOut) firstOut = g.label; }
        }
      }
    }
    item('2. M · Σ ⊆ M: every composite with a generator, over all placements (own search): in M', outside === 0, comps + ' composites' + (outside ? '; ' + outside + ' outside M (first with ' + firstOut + ')' : ''));
    // 3. each word evaluates to its morphism
    let bad = 0, firstBad = null;
    for (const [i, o] of orbits.entries()) {
      if (i % 20 === 0) yield* tick();
      let ok;
      if (!o.word.length) ok = setEq(sp, o.src, o.tgt).ok && funEqOn(sp, o.F, o.src, o.src).ok;
      else {
        const cw = composeWord(built, o.word);
        ok = cw.ok && setEq(sp, cw.src, o.src).ok && setEq(sp, cw.tgt, o.tgt).ok && funEqOn(sp, cw.F, o.F, o.src).ok;
      }
      if (!ok) { bad++; if (firstBad === null) firstBad = i; }
    }
    item('3. each word evaluates to its morphism (table and source and target sets compared: equal)', bad === 0, bad ? bad + ' differ (first: orbit ' + (firstBad + 1) + ')' : orbits.length + ' words');
    // 4. distinct
    item('4. the orbits are pairwise distinct (Canon2 keys)', dup === 0, dup ? dup + ' repeated' : '');
    out.ok = items.every(it => it.ok);
    return out;
  }

  return { TRUST, trapLeak, exile, closed, letterMorph, composeWord, setEq, leastSupp, keyOf };
})();
if (typeof module !== 'undefined') module.exports = Verify;
