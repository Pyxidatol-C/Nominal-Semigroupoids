// ============================================================================
//  concrete.js — the DSL's semantics on concrete atoms (design §3.2).
//
//  Trust base: shares only the parser.  It reads the output of DSL.parse
//  (orbits with their groups, objects with members and conditions,
//  generators with their rules) and nothing else: no Core, no Canon2, no
//  DSL.build, no engine.
//
//  Atoms are positive integers.  A point is {o: orbit name, t: [atoms]}, the
//  tuple normalised under the orbit's group (the least of the tuples t∘g).
//  A letter is {gen: declaration index, atoms: [one atom per declared atom of
//  the generator, in the declared order]}.
// ============================================================================
const Conc = (() => {
  'use strict';

  // a condition's parsed form (DSL.parse; spec/round2.md §1.3) is plain data
  const copyCond = c => c ? JSON.parse(JSON.stringify(c)) : null;
  // the truth of a condition under val: name -> atom (null: no condition, true).  Written apart from
  // dsl.js's evaluator: (s1..sk) ~ (t1..tk) mod M holds iff the pairs (s_i, t_i) and (m, m) for m in M
  // form a partial injection (one image per atom, one preimage per atom), which then extends to a
  // permutation of the atoms fixing M and sending each s_i to t_i.
  function holds(c, val) {
    if (c === null || c === undefined) return true;
    if (c.op === 'eq') return val(c.a) === val(c.b);
    if (c.op === 'ne') return val(c.a) !== val(c.b);
    if (c.op === 'not') return !holds(c.c, val);
    if (c.op === 'and') { for (const d of c.cs) if (!holds(d, val)) return false; return true; }
    if (c.op === 'or') { for (const d of c.cs) if (holds(d, val)) return true; return false; }
    if (c.op === 'sim') {
      const fwd = new Map(), bwd = new Map();
      const pair = (x, y) => {
        if (fwd.has(x) && fwd.get(x) !== y) return false;
        if (bwd.has(y) && bwd.get(y) !== x) return false;
        fwd.set(x, y); bwd.set(y, x); return true;
      };
      for (const m of c.mod) if (!pair(val(m), val(m))) return false;
      for (let i = 0; i < c.s.length; i++) if (!pair(val(c.s[i]), val(c.t[i]))) return false;
      return true;
    }
    throw new Error('concrete: unknown condition ' + c.op);
  }

  function load(parsed) {
    const orbits = new Map();
    for (const o of parsed.orbits) orbits.set(o.name, { name: o.name, dim: o.dim, group: o.group.map(g => g.slice()) });
    const objects = new Map();
    objects.set('Q', { name: 'Q', params: [], members: [{ pat: { name: '*', args: null }, cond: null }] });
    for (const o of parsed.objects) objects.set(o.name, { name: o.name, params: o.params.slice(), members: o.members.map(m => ({ pat: { name: m.pat.name, args: m.pat.args ? m.pat.args.slice() : null }, cond: copyCond(m.cond) })) });
    const gens = parsed.gens.map((g, i) => ({
      i, label: g.label || ('g' + (i + 1)), supp: g.supp.slice(),
      // args null: an object written without its parameters, which it does not depend on (DSL.build checks this)
      src: g.src ? { name: g.src.name, args: g.src.args ? g.src.args.slice() : null } : { name: 'Q', args: [] },
      tgt: g.tgt ? { name: g.tgt.name, args: g.tgt.args ? g.tgt.args.slice() : null } : { name: 'Q', args: [] },
      rules: g.rules.map(r => ({ lhs: { name: r.lhs.name, args: r.lhs.args ? r.lhs.args.slice() : [] }, rhs: { name: r.rhs.name, args: r.rhs.args ? r.rhs.args.slice() : [] }, cond: copyCond(r.cond) })),
    }));
    const maxDim = Math.max(0, ...[...orbits.values()].map(o => o.dim));
    return { orbits, objects, gens, maxDim };
  }

  const less = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i]; return false; };
  // the point of `orbit` with entries `atoms` (distinct), normalised under the orbit's group
  function point(C, orbit, atoms) {
    const o = C.orbits.get(orbit);
    if (!o) throw new Error('concrete: unknown orbit ' + orbit);
    if (atoms.length !== o.dim) throw new Error('concrete: orbit ' + orbit + ' has dimension ' + o.dim);
    if (new Set(atoms).size !== atoms.length) throw new Error('concrete: repeated atom in a point of ' + orbit);
    let best = null;
    for (const g of o.group) { const t = atoms.map((_, i) => atoms[g[i]]); if (best === null || less(t, best)) best = t; }
    return { o: orbit, t: best };
  }
  const ptKey = p => p.o + '(' + p.t.join(',') + ')';
  const samePt = (p, q) => ptKey(p) === ptKey(q);
  const atomsOf = p => p.t.slice();

  // the ways the tuple t (up to the group) matches the pattern `args`: names in `fixed`
  // must be their atoms; other names bind atoms, one atom per name, consistently
  function* matchPat(o, args, t, fixed) {
    for (const g of o.group) {
      const perm = t.map((_, i) => t[g[i]]);
      const bind = new Map(); let ok = true;
      for (let i = 0; i < perm.length && ok; i++) {
        const a = args[i], e = perm[i];
        if (a === '*') continue;
        if (fixed.has(a)) { if (fixed.get(a) !== e) ok = false; }
        else if (bind.has(a)) { if (bind.get(a) !== e) ok = false; }
        else bind.set(a, e);
      }
      if (ok) yield bind;
    }
  }

  // is p a point of the object `name` with its parameters set to the atoms `args`?
  function has(C, name, args, p) {
    const decl = C.objects.get(name);
    if (!decl) throw new Error('concrete: unknown object ' + name);
    const fixed = new Map(decl.params.map((q, i) => [q, args[i]]));
    for (const mb of decl.members) {
      if (mb.pat.name === '*') return true;
      if (mb.pat.name !== p.o) continue;
      const o = C.orbits.get(p.o);
      const pargs = mb.pat.args === null ? Array(o.dim).fill('*') : mb.pat.args;
      for (const bind of matchPat(o, pargs, p.t, fixed)) {
        const val = n => fixed.has(n) ? fixed.get(n) : bind.get(n);
        if (holds(mb.cond, val)) return true;
      }
    }
    return false;
  }

  // the source and target instances of a letter: {name, args}
  function letterEnds(C, letter) {
    const g = C.gens[letter.gen];
    const asg = new Map(g.supp.map((a, i) => [a, letter.atoms[i]]));
    // an object written without its parameters gets atoms -1, -2, … (no point has them: fresh), as it does not depend on them
    const inst = e => ({ name: e.name, args: e.args === null ? C.objects.get(e.name).params.map((_, i) => -(i + 1)) : e.args.map(a => asg.get(a)) });
    return { g, asg, src: inst(g.src), tgt: inst(g.tgt) };
  }
  // the value of a generator instance at p: first matching rule wins, and p is fixed when none does (throws outside the source)
  function evalLetter(C, letter, p) {
    const { g, asg, src } = letterEnds(C, letter);
    if (!has(C, src.name, src.args, p)) throw new Error('concrete: ' + ptKey(p) + ' is not in the source ' + src.name + '(' + src.args.join(',') + ') of ' + g.label);
    const o = C.orbits.get(p.o);
    for (const r of g.rules) {
      if (r.lhs.name !== p.o) continue;
      const results = [];
      for (const bind of matchPat(o, r.lhs.args, p.t, asg)) {
        const val = n => asg.has(n) ? asg.get(n) : bind.get(n);
        if (!holds(r.cond, val)) continue;
        results.push(point(C, r.rhs.name, r.rhs.args.map(val)));
      }
      if (results.length) {
        for (const q of results) if (!samePt(q, results[0])) throw new Error('concrete: rule of ' + g.label + ' not well defined at ' + ptKey(p));
        return results[0];
      }
    }
    return p;
  }
  function evalWord(C, word, p) { let q = p; for (const l of word) q = evalLetter(C, l, q); return q; }

  // every point with atoms from `pool` (distinct entries), one per normalised tuple
  function pointsOver(C, pool) {
    const out = [], seen = new Set();
    for (const o of C.orbits.values()) {
      const rec = (acc) => {
        if (acc.length === o.dim) { const p = point(C, o.name, acc); const k = ptKey(p); if (!seen.has(k)) { seen.add(k); out.push(p); } return; }
        for (const a of pool) if (!acc.includes(a)) rec(acc.concat([a]));
      };
      rec([]);
    }
    return out;
  }
  const freshAbove = (used, n) => { let m = 0; for (const a of used) if (a > m) m = a; return Array.from({ length: n }, (_, i) => m + 1 + i); };

  // the same set? compared on every point over both parameter lists plus maxDim fresh atoms
  function sameInstance(C, n1, a1, n2, a2) {
    const used = [...new Set([...a1, ...a2])];
    const pool = used.concat(freshAbove(used, C.maxDim));
    for (const p of pointsOver(C, pool)) if (has(C, n1, a1, p) !== has(C, n2, a2, p)) return false;
    return true;
  }
  // the least support of the instance: parameter a is in it iff swapping a with a fresh atom
  // changes the membership of some point over the parameters plus maxDim + 1 fresh atoms
  function leastParams(C, name, args) {
    const fr = freshAbove(args, C.maxDim + 1);
    const pool = [...new Set(args)].concat(fr);
    const pts = pointsOver(C, pool);
    const c = fr[fr.length - 1];
    const out = [];
    for (const a of [...new Set(args)]) {
      const sw = x => x === a ? c : x === c ? a : x;
      if (pts.some(p => has(C, name, args, p) !== has(C, name, args, point(C, p.o, p.t.map(sw))))) out.push(a);
    }
    return out.sort((x, y) => x - y);
  }

  // Definition 5 on a concrete certificate {word, x, A}: design §3.2's items, each with what it compares
  function checkCert(C, cert) {
    const items = [];
    const item = (label, ok, detail) => { items.push({ label, ok: !!ok, detail }); return ok; };
    const w = cert.word, x = cert.x, A = new Set(cert.A);
    const ends = w.map(l => letterEnds(C, l));
    const nm = e => e.name + '(' + e.args.join(',') + ')';
    let composes = true;
    for (let i = 0; i + 1 < ends.length; i++) if (!sameInstance(C, ends[i].tgt.name, ends[i].tgt.args, ends[i + 1].src.name, ends[i + 1].src.args)) composes = false;
    item('the letters compose', composes, 'the target instance of each letter compared with the source instance of the next, on all points over their parameters plus ' + C.maxDim + ' fresh atoms');
    const first = ends[0].src, last = ends[ends.length - 1].tgt;
    const endo = sameInstance(C, first.name, first.args, last.name, last.args);
    item('an endomorphism', endo, 'the first source instance ' + nm(first) + ' compared with the last target instance ' + nm(last));
    const inX = has(C, first.name, first.args, x);
    item('x lies in X', inX, ptKey(x) + ' in ' + nm(first));
    const lp = leastParams(C, first.name, first.args);
    item('A ⊇ supp X', lp.every(a => A.has(a)), 'supp X = {' + lp.join(',') + '} (least support) compared with A = {' + [...A].join(',') + '}');
    if (!composes || !endo || !inX) return { ok: false, items, trap: false, leak: false };
    const B = new Set(); for (const l of w) for (const a of l.atoms) B.add(a);
    // y: x with its atoms outside A renamed to fresh atoms outside A ∪ B ∪ atoms(x)
    const gfAt = p => {
      const used = [...A, ...B, ...p.t];
      const outside = p.t.filter(a => !A.has(a));
      const fr = freshAbove(used, outside.length);
      const ren = new Map(outside.map((a, i) => [a, fr[i]]));
      const y = point(C, p.o, p.t.map(a => ren.has(a) ? ren.get(a) : a));
      const yf = evalWord(C, w, y);
      return { y, yf, ok: samePt(y, yf) };
    };
    const g1 = gfAt(x);
    item('GF at x', g1.ok, 'y = ' + ptKey(g1.y) + ' (x with its atoms outside A made fresh) compared with y f = ' + ptKey(g1.yf));
    const xf = evalWord(C, w, x);
    const moves = !samePt(x, xf);
    item('x f ≠ x', moves, 'x f = ' + ptKey(xf) + ' compared with x = ' + ptKey(x));
    let g2 = null;
    try { g2 = gfAt(xf); } catch (e) { g2 = { ok: false, y: xf, yf: { o: '—', t: [] }, err: e.message }; }
    const trapOk = item('trap: GF at x f', g2.ok, 'y = ' + ptKey(g2.y) + ' compared with y f = ' + ptKey(g2.yf));
    const xs = new Set(xf.t);
    const missing = x.t.filter(a => !A.has(a) && !xs.has(a));
    const leakOk = item('leak: an atom of supp_A(x) missing from supp(x f)', missing.length > 0, 'atoms(x) ∖ A = {' + x.t.filter(a => !A.has(a)).join(',') + '} compared with atoms(x f) = {' + xf.t.join(',') + '}');
    const base = composes && endo && inX && lp.every(a => A.has(a)) && g1.ok && moves;
    return { ok: base && (trapOk || leakOk), items, trap: base && trapOk, leak: base && leakOk, xf };
  }

  // Exiles.tex, Definition 4 on a concrete certificate {word, x, S}: the copies f₁, f₂, … are the word with its atoms
  // outside S replaced by new ones. bound: at least the number of S-orbits of Q, so of X (Claim 7)
  function checkExile(C, cert) {
    const items = [];
    const item = (label, ok, detail) => { items.push({ label, ok: !!ok, detail }); return ok; };
    const w = cert.word, x = cert.x, S = new Set(cert.S), ends = w.map(l => letterEnds(C, l));
    const composes = w.length > 0 && ends.every((e, i) => !i || sameInstance(C, ends[i - 1].tgt.name, ends[i - 1].tgt.args, e.src.name, e.src.args));
    if (!item('the letters compose', composes)) return { ok: false, items };
    const first = ends[0].src, last = ends[ends.length - 1].tgt;
    const endo = item('an endomorphism', sameInstance(C, first.name, first.args, last.name, last.args));
    const inX = item('x lies in X', has(C, first.name, first.args, x), ptKey(x));
    const sup = item('S ⊇ supp X', leastParams(C, first.name, first.args).every(a => S.has(a)));
    if (!endo || !inX || !sup) return { ok: false, items };
    let next = Math.max(0, ...S, ...x.t, ...w.flatMap(l => l.atoms)) + 1;
    const copy = () => { const mp = new Map(); return w.map(l => Object.assign({}, l, { atoms: l.atoms.map(a => { if (S.has(a)) return a; if (!mp.has(a)) mp.set(a, next++); return mp.get(a); }) })); };
    const x1 = evalWord(C, copy(), x);
    item('x f₁ = x', samePt(x1, x), ptKey(x1));
    // each entry of a tuple is one of the atoms of S, or none of them
    let bound = 0;
    for (const o of C.orbits.values()) bound += (S.size + 1) ** o.dim;
    let y = evalWord(C, w, x), n = 0;
    const path = [y];
    for (; n < bound && !samePt(y, x); n++) { y = evalWord(C, copy(), y); if (path.length < 4) path.push(y); }
    item('x f f₁ ⋯ f_n ≠ x for all n ≤ ' + bound, !samePt(y, x), path.map(ptKey).join(' ↦ ') + ' …');
    return { ok: items.every(i => i.ok), items };
  }

  // tests only: instantiate every generator on the pool 1..n, then saturate the concrete maps
  // (identities on the object instances, then compose); maps are tables on the instance's points
  function poolClosure(C, n, limit) {
    limit = limit || 200000;
    const pool = Array.from({ length: n }, (_, i) => i + 1);
    const allPts = pointsOver(C, pool);
    const instKey = e => e.name + '(' + e.args.join(',') + ')';
    const sets = new Map();          // instance key -> {name, args, pts, setKey}
    const inst = e => {
      const k = instKey(e);
      let s = sets.get(k);
      if (!s) { const pts = allPts.filter(p => has(C, e.name, e.args, p)); s = { e, pts, setKey: pts.map(ptKey).join(' ') }; sets.set(k, s); }
      return s;
    };
    // generator instances: declared atoms to distinct pool atoms
    const letters = [];
    for (const g of C.gens) {
      const rec = acc => {
        if (acc.length === g.supp.length) { letters.push({ gen: g.i, atoms: acc.slice() }); return; }
        for (const a of pool) if (!acc.includes(a)) rec(acc.concat([a]));
      };
      rec([]);
    }
    // a map: {src: setKey, tgt: setKey, table: Map ptKey -> ptKey} keyed by src|tgt|table
    const maps = new Map();
    const mapKey = (s, t, tab) => s + '|' + t + '|' + [...tab].map(([a, b]) => a + '>' + b).join(';');
    const gensC = [];
    for (const l of letters) {
      const { src, tgt } = letterEnds(C, l);
      const S = inst(src), T = inst(tgt);
      const tab = new Map();
      let ok = true;
      for (const p of S.pts) {
        const q = evalLetter(C, l, p);
        if (!q.t.every(a => a <= n)) { ok = false; break; }
        tab.set(ptKey(p), ptKey(q));
      }
      if (ok) gensC.push({ src: S.setKey, tgt: T.setKey, tab });
    }
    const queue = [];
    const addMap = (s, t, tab) => { const k = mapKey(s, t, tab); if (maps.has(k)) return; const m = { s, t, tab, k }; maps.set(k, m); queue.push(m); };
    for (const S of sets.values()) if (gensC.some(g => g.src === S.setKey || g.tgt === S.setKey)) addMap(S.setKey, S.setKey, new Map(S.pts.map(p => [ptKey(p), ptKey(p)])));
    while (queue.length) {
      const m = queue.shift();
      if (maps.size > limit) return { count: null, maps: maps.size, skipped: true };
      for (const g of gensC) {
        if (g.src !== m.t) continue;
        const tab = new Map([...m.tab].map(([a, b]) => [a, g.tab.get(b)]));
        addMap(m.s, g.tgt, tab);
      }
    }
    return { count: maps.size, maps: [...maps.values()], pool, skipped: false };
  }

  return { load, holds, point, ptKey, samePt, atomsOf, has, evalLetter, evalWord, sameInstance, leastParams, checkCert, checkExile, poolClosure, pointsOver };
})();
if (typeof module !== 'undefined') module.exports = Conc;
