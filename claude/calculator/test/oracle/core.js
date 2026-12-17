// ============================================================================
//  core.js — finitely supported sets and functions over the equality atoms,
//  and morphisms of categories over an orbit-finite ambient set Q.
//
//  Q is a list of orbits (d_i, G_i): injective d_i-tuples of atoms modulo
//  G_i ≤ Sym(d_i).  An extra 0-dimensional orbit UNDEF ("—") is appended, so
//  that a partial function X ⇀ Q is stored as a total function on Q + {—}.
//
//  Fn: a finitely supported total function on Q + {—}, with least support
//  `supp`, stored as a table indexed by the Aut(A/supp)-orbits of Q + {—}
//  ("keys": canonical patterns whose entries are atoms of supp (>0) or fresh
//  variables (<0)).  The value of a key is a pattern over the same atoms and
//  variables.  Composition is left to right: compose(f, g)(x) = g(f(x)).
//
//  Set W ⊆ Q: the Fn id_W (identity on W, — elsewhere), at its least support.
//  Object: {chain: [W_0, ..., W_k]}; its points are W_k, and the earlier sets
//  are tags that keep objects of restriction categories separated (Lemma 3.6
//  of the notes).  supp(object) = ∪ supp(W_i).
//  Morphism X → Y: {f, src, tgt, U}, f = — outside src's points, U the
//  support of the morphism, supp(f) ∪ supp(src) ∪ supp(tgt).
// ============================================================================
const Core = (() => {
  'use strict';

  // ----------------------------------------------------------------- groups
  function permClosure(dim, gens) {
    const id = [...Array(dim).keys()];
    const key = p => p.join(',');
    const seen = new Map([[key(id), id]]);
    const queue = [id];
    while (queue.length) {
      const p = queue.pop();
      for (const g of gens) {
        const q = p.map(i => g[i]);
        const k = key(q);
        if (!seen.has(k)) { seen.set(k, q); queue.push(q); }
      }
    }
    return [...seen.values()];
  }
  function symGroup(dim) {
    if (dim <= 1) return [[...Array(dim).keys()]];
    const swap = [...Array(dim).keys()]; swap[0] = 1; swap[1] = 0;
    const cyc = [...Array(dim).keys()].map(i => (i + 1) % dim);
    return permClosure(dim, [swap, cyc]);
  }
  function trivGroup(dim) { return [[...Array(dim).keys()]]; }

  // ------------------------------------------------------------------ space
  // bottom points for quotient categories (6.1), one per depth of nesting; never in an input object
  const NBOTS = 4;
  function makeSpace(orbits) {
    const all = orbits.map((o, i) => ({ ...o, index: i }));
    const bots = [];
    for (let j = 1; j <= NBOTS; j++) { bots.push(all.length); all.push({ name: '⊥' + '₁₂₃₄'[j - 1], dim: 0, group: trivGroup(0), style: 'tuple', index: all.length, bot: j }); }
    all.push({ name: '—', dim: 0, group: trivGroup(0), style: 'tuple', index: all.length, undef: true });
    const space = { orbits: all, UNDEF: all.length - 1, bots };
    space.byName = new Map(all.filter(o => !o.undef && !o.bot).map(o => [o.name, o]));
    space.dim = Math.max(0, ...orbits.map(o => o.dim));
    space.keyCache = new Map();
    return space;
  }
  const UNDEFV = space => ({ o: space.UNDEF, t: [] });

  // --------------------------------------------------------------- patterns
  function lexLess(a, b) { for (let i = 0; i < a.length; i++) { if (a[i] !== b[i]) return a[i] < b[i]; } return false; }
  // canonical (G-permutation, variable renaming) form; map[k] = original variable of canonical variable -(k+1)
  function canon(orb, t) {
    const n = t.length;
    let bestT = null, bestMap = null;
    const G = orb.group;
    for (let gi = 0; gi < G.length; gi++) {
      const g = G[gi];
      const map = []; const q = new Array(n);
      let ren = null;
      for (let i = 0; i < n; i++) {
        const e = t[g[i]];
        if (e < 0) {
          if (!ren) ren = new Map();
          let r = ren.get(e);
          if (r === undefined) { r = -(map.length + 1); ren.set(e, r); map.push(e); }
          q[i] = r;
        } else q[i] = e;
      }
      if (bestT === null || lexLess(q, bestT)) { bestT = q; bestMap = map; }
    }
    return { key: orb.index + '|' + bestT.join(','), map: bestMap, t: bestT };
  }
  function canonFixed(orb, t) {
    const G = orb.group; const n = t.length;
    if (G.length === 1) return orb.index + '|' + t.join(',');
    let bestT = null;
    for (let gi = 0; gi < G.length; gi++) {
      const g = G[gi]; const q = new Array(n);
      for (let i = 0; i < n; i++) q[i] = t[g[i]];
      if (bestT === null || lexLess(q, bestT)) bestT = q;
    }
    return orb.index + '|' + bestT.join(',');
  }
  function patEq(space, p, q) {
    if (p.o !== q.o) return false;
    return canonFixed(space.orbits[p.o], p.t) === canonFixed(space.orbits[q.o], q.t);
  }

  // all Aut(A/U)-orbits of Q + {—}, as canonical patterns
  function enumKeys(space, U) {
    const keyCache = space.keyCache;
    const ck = U.join(',');
    let r = keyCache.get(ck);
    if (r) return r;
    r = [];
    for (const orb of space.orbits) {
      const seen = new Set();
      const d = orb.dim;
      const t = new Array(d);
      const used = new Set();
      const rec = (pos, nextVar) => {
        if (pos === d) {
          const c = canon(orb, t);
          if (!seen.has(c.key)) { seen.add(c.key); r.push({ key: c.key, o: orb.index, t: c.t.slice() }); }
          return;
        }
        for (const a of U) {
          if (used.has(a)) continue;
          used.add(a); t[pos] = a; rec(pos + 1, nextVar); used.delete(a);
        }
        t[pos] = nextVar; rec(pos + 1, nextVar - 1);
      };
      rec(0, -1);
    }
    if (keyCache.size > 4000) keyCache.clear();
    keyCache.set(ck, r);
    return r;
  }

  // ------------------------------------------------------------- functions
  function mkFun(space, supp, table) {
    const f = { supp: supp.slice().sort((a, b) => a - b), table };
    f.suppSet = new Set(f.supp);
    f.keyPat = new Map();
    for (const k of enumKeys(space, f.supp)) f.keyPat.set(k.key, { o: k.o, t: k.t });
    return f;
  }

  // evaluate f at a pattern (o,t) whose atoms may lie outside supp(f)
  function evalAt(space, f, o, t) {
    const orb = space.orbits[o];
    let minVar = 0; for (const e of t) if (e < minVar) minVar = e;
    let tmp = minVar;
    const back = new Map();
    const t2 = new Array(t.length);
    for (let i = 0; i < t.length; i++) {
      const e = t[i];
      if (e > 0 && !f.suppSet.has(e)) {
        let v = back.get(e);
        if (v === undefined) { tmp--; v = tmp; back.set(e, v); back.set(v, e); }
        t2[i] = v;
      } else t2[i] = e;
    }
    const c = canon(orb, t2);
    const val = f.table.get(c.key);
    if (!val) throw new Error('evalAt: missing key ' + c.key + ' in function with support [' + f.supp + ']');
    const rt = val.t.map(e => {
      if (e >= 0) return e;
      const orig = c.map[-e - 1];
      return orig < minVar ? back.get(orig) : orig;
    });
    return { o: val.o, t: rt };
  }
  // the row (key of f's own table) that a pattern falls into
  function rowKeyOf(space, f, p) {
    let minVar = 0; for (const e of p.t) if (e < minVar) minVar = e;
    let tmp = minVar; const back = new Map();
    const t2 = p.t.map(e => { if (e > 0 && !f.suppSet.has(e)) { let v = back.get(e); if (v === undefined) { v = --tmp; back.set(e, v); } return v; } return e; });
    return canon(space.orbits[p.o], t2).key;
  }

  function compose(space, f, g) {
    const W = [...new Set([...f.supp, ...g.supp])].sort((a, b) => a - b);
    const table = new Map();
    for (const k of enumKeys(space, W)) {
      const r1 = evalAt(space, f, k.o, k.t);
      const r2 = evalAt(space, g, r1.o, r1.t);
      table.set(k.key, { o: r2.o, t: r2.t });
    }
    return reduceSupport(space, { supp: W, suppSet: new Set(W), table });
  }

  function supportedWithout(space, f, a) {
    const W2 = f.supp.filter(x => x !== a);
    for (const k of enumKeys(space, W2)) {
      const I1 = evalAt(space, f, k.o, k.t);
      if (I1.t.includes(a)) return false;
      const vars = k.t.filter(e => e < 0);
      for (const v of vars) {
        const t2 = k.t.map(e => e === v ? a : e);
        const I2 = evalAt(space, f, k.o, t2);
        const I1s = { o: I1.o, t: I1.t.map(e => e === v ? a : e) };
        if (!patEq(space, I2, I1s)) return false;
      }
    }
    return true;
  }
  function reduceSupport(space, f) {
    const removable = f.supp.filter(a => supportedWithout(space, f, a));
    if (removable.length === 0) return mkFun(space, f.supp, f.table);
    const U = f.supp.filter(a => !removable.includes(a));
    const table = new Map();
    for (const k of enumKeys(space, U)) table.set(k.key, evalAt(space, f, k.o, k.t));
    return mkFun(space, U, table);
  }

  function isIdentityFn(space, f) {
    for (const [k, v] of f.table) { const kp = f.keyPat.get(k); if (v.o !== space.UNDEF && !patEq(space, kp, v)) return false; }
    return true;
  }
  function isFiniteImage(space, f) {
    for (const v of f.table.values()) if (v.o !== space.UNDEF) for (const e of v.t) if (e < 0) return false;
    return true;
  }

  function renameFun(space, f, mapping) {
    const supp = f.supp.map(a => mapping.get(a));
    const table = new Map();
    for (const [k, v] of f.table) {
      const kp = f.keyPat.get(k);
      const orb = space.orbits[kp.o];
      const tr = kp.t.map(e => e > 0 ? mapping.get(e) : e);
      const c = canon(orb, tr);
      const inv = new Map(); c.map.forEach((orig, i) => inv.set(orig, -(i + 1)));
      const vt = v.t.map(e => e > 0 ? mapping.get(e) : inv.get(e));
      table.set(c.key, { o: v.o, t: vt });
    }
    return mkFun(space, supp, table);
  }

  // serialization (multiset of lines) under a possibly non-injective renaming of atoms
  function serialLines(space, f, mapping) {
    const lines = [];
    for (const [k, v] of f.table) {
      const kp = f.keyPat.get(k);
      const orb = space.orbits[kp.o];
      const tr = kp.t.map(e => e > 0 ? mapping.get(e) : e);
      const c = canon(orb, tr);
      const inv = new Map(); c.map.forEach((orig, i) => inv.set(orig, -(i + 1)));
      const vt = v.t.map(e => e > 0 ? mapping.get(e) : inv.get(e));
      lines.push(c.key + '>' + canonFixed(space.orbits[v.o], vt));
    }
    lines.sort();
    return lines.join(';');
  }

  // ------------------------------------------------------------------ sets
  function setFromPred(space, U, pred) {
    const table = new Map();
    for (const k of enumKeys(space, U)) table.set(k.key, (k.o !== space.UNDEF && pred(k)) ? { o: k.o, t: k.t.slice() } : UNDEFV(space));
    return reduceSupport(space, { supp: U.slice().sort((a, b) => a - b), suppSet: new Set(U), table });
  }
  function setAll(space) { return setFromPred(space, [], k => !space.orbits[k.o].bot); }
  function setHas(space, W, p) { return p.o !== space.UNDEF && evalAt(space, W, p.o, p.t).o !== space.UNDEF; }
  function setMembers(space, W) { const out = []; for (const [k, v] of W.table) if (v.o !== space.UNDEF) out.push(W.keyPat.get(k)); return out; }
  function setKey(space, W) { const ks = []; for (const [k, v] of W.table) if (v.o !== space.UNDEF) ks.push(k); return W.supp.join(',') + ':' + ks.sort().join(';'); }
  // measure (dimension, degree) of a set, computed over its least support
  function setMeasure(space, W) {
    let r = -1, d = 0;
    for (const [k, v] of W.table) {
      if (v.o === space.UNDEF) continue;
      const n = W.keyPat.get(k).t.filter(e => e < 0).length;
      if (n > r) { r = n; d = 1; } else if (n === r) d++;
    }
    return r < 0 ? [0, 0] : [r, d];
  }
  function setEmpty(space, W) { for (const v of W.table.values()) if (v.o !== space.UNDEF) return false; return true; }
  // image of f (values other than —), as a set at its least support
  function imageSet(space, f) {
    const keys = new Set();
    for (const v of f.table.values()) if (v.o !== space.UNDEF) keys.add(canon(space.orbits[v.o], v.t).key);
    return setFromPred(space, f.supp, k => keys.has(k.key));
  }
  const muLess = (a, b) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);
  const muEq = (a, b) => a[0] === b[0] && a[1] === b[1];

  // --------------------------------------------------------------- objects
  function mkObj(space, chain) {
    const s = new Set(); for (const W of chain) for (const a of W.supp) s.add(a);
    return { chain, supp: [...s].sort((a, b) => a - b), key: chain.map(W => setKey(space, W)).join('‖') };
  }
  const objLast = A => A.chain[A.chain.length - 1];
  function renameObj(space, A, mapping) { return mkObj(space, A.chain.map(W => renameFun(space, W, mapping))); }

  // -------------------------------------------------------------- morphisms
  function mkMorph(space, f, src, tgt) {
    const s = new Set([...f.supp, ...src.supp, ...tgt.supp]);
    return { f, src, tgt, U: [...s].sort((a, b) => a - b) };
  }
  const morphParts = m => [m.f, ...m.src.chain, ...m.tgt.chain];
  function renameMorph(space, m, mapping) {
    return mkMorph(space, renameFun(space, m.f, mapping), renameObj(space, m.src, mapping), renameObj(space, m.tgt, mapping));
  }
  function composeMorph(space, m1, m2) {
    if (m1.tgt.key !== m2.src.key) throw new Error('composeMorph: target and source differ');
    return mkMorph(space, compose(space, m1.f, m2.f), m1.src, m2.tgt);
  }
  const isLoop = m => m.src.key === m.tgt.key;
  function isIdentityMorph(space, m) { return isLoop(m) && isIdentityFn(space, m.f); }
  function identityOf(space, A) { return mkMorph(space, objLast(A), A, A); }
  // restriction of m to a subset W of its source's points, with source object S
  function restrictMorph(space, m, W, S, T) { return mkMorph(space, compose(space, W, m.f), S, T); }
  const morphMeasure = (space, m) => setMeasure(space, imageSet(space, m.f));

  // ------------------------------------------------ structures and orbits
  // A structure is a list of Fns over a common support U; two structures lie in
  // one Aut(A)-orbit iff some bijection of supports maps one to the other.
  function hash(str) { // cyrb53
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) { const ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }
  function serialParts(space, parts, mapping) { let s = ''; for (const p of parts) s += serialLines(space, p, mapping) + '§'; return s; }
  function refineClasses(space, U, parts) {
    const BIG = 1000000;
    let cls = new Map(U.map(a => [a, '']));
    let n = -1;
    for (let round = 0; round < U.length + 1; round++) {
      const idx = new Map();
      [...new Set(cls.values())].sort().forEach((c, i) => idx.set(c, i));
      const next = new Map();
      for (const a of U) {
        const mp = new Map(); for (const b of U) mp.set(b, b === a ? BIG : BIG + 1 + idx.get(cls.get(b)));
        next.set(a, idx.get(cls.get(a)) + ':' + hash(serialParts(space, parts, mp)));
      }
      cls = next;
      const k = new Set(cls.values()).size;
      if (k === n || k === U.length) break;
      n = k;
    }
    return cls;
  }
  // rename U to 1..m in class order; returns {parts, U, fp, cls, mp, ckey}.
  // Repeated parts (an object's tag chain appears in src and tgt) are kept once, with their
  // pattern of equalities in the fingerprint.  When refinement separates all atoms, the
  // renamed structure is canonical and ckey (its full serialization) decides isomorphism.
  function normalizeStruct(space, U, parts0) {
    const seen = new Map(), parts = [], pat = [];
    for (let i = 0; i < parts0.length; i++) {
      const p = parts0[i];
      const k = i === 0 ? '\u0000f' : setKey(space, p);
      if (seen.has(k)) pat.push(seen.get(k)); else { seen.set(k, parts.length); pat.push(parts.length); parts.push(p); }
    }
    const cls = refineClasses(space, U, parts);
    const order = U.slice().sort((a, b) => (cls.get(a) < cls.get(b) ? -1 : cls.get(a) > cls.get(b) ? 1 : a - b));
    const mp = new Map(); order.forEach((a, i) => mp.set(a, i + 1));
    const ncls = new Map(); for (const a of U) ncls.set(mp.get(a), cls.get(a));
    const BIG = 1000000; const z = new Map(U.map(a => [a, BIG]));
    const fp = U.length + '#' + pat.join('.') + '#' + hash([...cls.values()].sort().join('|') + '/' + serialParts(space, parts, z));
    const nparts = parts.map(p => renameFun(space, p, mp));
    const discrete = new Set(cls.values()).size === U.length;
    const ckey = discrete ? fp + '!' + serialParts(space, nparts, IDMAP2(U.length)) : null;
    return { parts: nparts, U: order.map((_, i) => i + 1), fp, cls: ncls, mp, ckey };
  }
  const IDMAP = p => new Map(p.supp.map(a => [a, a]));
  const IDMAPS = [];
  const IDMAP2 = m => IDMAPS[m] || (IDMAPS[m] = new Map([...Array(m).keys()].map(i => [i + 1, i + 1])));
  // isomorphism between normalized structures: Map from A's atoms to B's, or null
  function isoStruct(space, A, B) {
    if (A.fp !== B.fp || A.U.length !== B.U.length || A.parts.length !== B.parts.length) return null;
    if (A.ckey && B.ckey) return A.ckey === B.ckey ? new Map(A.U.map(a => [a, a])) : null;
    const m = A.U.length;
    if (m === 0) return serialParts(space, A.parts, new Map()) === serialParts(space, B.parts, new Map()) ? new Map() : null;
    const BIG = 1000000;
    const byClassB = new Map();
    for (const b of B.U) { const c = B.cls.get(b); if (!byClassB.has(c)) byClassB.set(c, []); byClassB.get(c).push(b); }
    const used = new Set(); const asg = new Map();
    const partialOK = () => {
      const ma = new Map(), mb = new Map();
      for (const a of A.U) ma.set(a, asg.has(a) ? asg.get(a)[1] : BIG);
      for (const b of B.U) mb.set(b, BIG);
      for (const [, [b, i]] of asg) mb.set(b, i);
      return serialParts(space, A.parts, ma) === serialParts(space, B.parts, mb);
    };
    const rec = k => {
      if (k === m) return true;
      const a = A.U[k];
      for (const b of byClassB.get(A.cls.get(a)) || []) {
        if (used.has(b)) continue;
        used.add(b); asg.set(a, [b, k + 1]);
        if (partialOK() && rec(k + 1)) return true;
        used.delete(b); asg.delete(a);
      }
      return false;
    };
    if (!rec(0)) return null;
    return new Map([...asg].map(([a, [b]]) => [a, b]));
  }
  function normalizeMorph(space, m) {
    const ns = normalizeStruct(space, m.U, morphParts(m));
    const nm = renameMorph(space, m, ns.mp);
    return { m: nm, fp: ns.fp, cls: ns.cls, mp: ns.mp, parts: ns.parts, U: nm.U, ckey: ns.ckey };
  }
  function normalizeObj(space, A) {
    const ns = normalizeStruct(space, A.supp, A.chain);
    const nA = renameObj(space, A, ns.mp);
    return { obj: nA, fp: ns.fp, cls: ns.cls, mp: ns.mp, parts: ns.parts, U: nA.supp, ckey: ns.ckey };
  }

  // all bijections σ: supp(A) → supp(B) with A^σ = B (as Maps)
  function objectMaps(space, A, B) {
    if (A.supp.length !== B.supp.length) return [];
    if (!space.omCache) space.omCache = new Map();
    const ck = A.key + '→' + B.key;
    const hit = space.omCache.get(ck); if (hit) return hit;
    const res = objectMapsRaw(space, A, B);
    if (space.omCache.size > 20000) space.omCache.clear();
    space.omCache.set(ck, res);
    return res;
  }
  function objectMapsRaw(space, A, B) {
    const out = [];
    const perm = (arr) => {
      if (arr.length <= 1) return [arr.slice()];
      const res = [];
      for (let i = 0; i < arr.length; i++) for (const p of perm(arr.slice(0, i).concat(arr.slice(i + 1)))) res.push([arr[i], ...p]);
      return res;
    };
    for (const p of perm(B.supp)) {
      const mp = new Map(A.supp.map((a, i) => [a, p[i]]));
      if (renameObj(space, A, mp).key === B.key) out.push(mp);
    }
    return out;
  }

  // placements of g after h: maps φ of g's atoms with src(g^φ) = tgt(h), up to Aut(A/supp h).
  // h's atoms are 1..m; fresh atoms are numbered from fresh0 on.
  function* placements(space, g, h, fresh0) {
    const m0 = Math.max(0, ...h.U);
    const base = fresh0 || (m0 + 1);
    for (const sigma of objectMaps(space, g.src, h.tgt)) {
      const rest = g.U.filter(a => !sigma.has(a));
      const usedT = new Set(sigma.values());
      const free = h.U.filter(a => !usedT.has(a));
      const choice = new Map(sigma);
      const used = new Set();
      function* rec(i, nextFresh) {
        if (i === rest.length) { yield new Map(choice); return; }
        for (const a of free) { if (used.has(a)) continue; used.add(a); choice.set(rest[i], a); yield* rec(i + 1, nextFresh); used.delete(a); }
        choice.set(rest[i], nextFresh); yield* rec(i + 1, nextFresh + 1);
        choice.delete(rest[i]);
      }
      yield* rec(0, base);
    }
  }

  // --------------------------------------------------------------- pumps
  // genericize: atoms outside S become fresh variables
  function genericize(space, o, t, S) {
    const c = canon(space.orbits[o], t.map(e => (e > 0 && !S.has(e)) ? -(100000 + e) : e));
    return { o, t: c.t };
  }
  function fixedAt(space, f, p) { const v = evalAt(space, f, p.o, p.t); return v.o !== space.UNDEF && patEq(space, v, p); }
  function* subsetsBySize(arr) {
    const n = arr.length;
    for (let size = 0; size <= n; size++) {
      const idx = [...Array(size).keys()];
      if (size === 0) { yield []; continue; }
      while (true) {
        yield idx.map(i => arr[i]);
        let i = size - 1;
        while (i >= 0 && idx[i] === n - size + i) i--;
        if (i < 0) break;
        idx[i]++;
        for (let j = i + 1; j < size; j++) idx[j] = idx[j - 1] + 1;
      }
    }
  }
  // Definition 2.2: a pump (M, α, S) at the object A = src = tgt, with supp(A) ⊆ S ⊆ supp(M)
  // (enough by Lemma 8.1).  Returns the first one found, with the smallest S for its α.
  function findPump(space, m) {
    if (!isLoop(m)) return null;
    const AS = new Set(m.src.supp);
    for (const k of enumKeys(space, m.U)) {
      if (k.o === space.UNDEF) continue;
      const v = evalAt(space, m.f, k.o, k.t);
      if (v.o === space.UNDEF || patEq(space, k, v)) continue;
      const free = [...new Set([...k.t, ...v.t].filter(e => e > 0 && !AS.has(e)))].sort((a, b) => a - b);
      for (const T of subsetsBySize(free)) {
        const S = new Set([...AS, ...T]);
        const r = checkPumpAt(space, m, k, S, v);
        if (r) return r;
      }
    }
    return null;
  }
  // the three clauses of Definition 2.2 at the point α = pattern k, for the set S
  function checkPumpAt(space, m, k, S, v) {
    v = v || evalAt(space, m.f, k.o, k.t);
    if (v.o === space.UNDEF || patEq(space, k, v)) return null;
    const rel = genericize(space, k.o, k.t, S);
    if (!fixedAt(space, m.f, rel)) return null;
    for (const e of k.t) {
      if (e > 0 && S.has(e)) continue;
      if (!v.t.includes(e)) return { kind: 'loss', alpha: { o: k.o, t: k.t.slice() }, Malpha: v, S: [...S].sort((a, b) => a - b), lost: e, rel };
    }
    const rel2 = genericize(space, v.o, v.t, S);
    if (fixedAt(space, m.f, rel2)) return { kind: 'trap', alpha: { o: k.o, t: k.t.slice() }, Malpha: v, S: [...S].sort((a, b) => a - b), rel, rel2 };
    return null;
  }

  // -------------------------------------------------------------- rendering
  const VARNAMES = ['x', 'y', 'z', 'w', 'u', 'v', 's', 't'];
  function atomName(id, names) {
    if (names && names[id - 1]) return names[id - 1];
    if (id <= 26) return String.fromCharCode(96 + id);
    return 'a' + (id - 26);
  }
  function varName(v) { const i = -v - 1; return VARNAMES[i] || ('x' + (i + 1)); }
  function render(space, p, names) {
    const orb = space.orbits[p.o];
    if (orb.dim === 0) return orb.name;
    const ent = p.t.map(e => e > 0 ? atomName(e, names) : varName(e));
    return orb.style === 'set' ? `${orb.name}{${ent.join(', ')}}` : `${orb.name}(${ent.join(', ')})`;
  }
  // rows of a morphism's function, on its source's points only
  function renderRows(space, f, names) {
    const rows = [];
    for (const [k, v] of f.table) {
      if (v.o === space.UNDEF) continue;
      const kp = f.keyPat.get(k);
      rows.push({ key: k, nconst: kp.t.filter(e => e > 0).length, o: kp.o, k: render(space, kp, names), v: render(space, v, names), same: patEq(space, kp, v) });
    }
    rows.sort((a, b) => a.o - b.o || a.nconst - b.nconst || (a.k < b.k ? -1 : 1));
    return rows;
  }
  function renderSet(space, W, names) {
    const ms = setMembers(space, W).map(p => ({ p, n: p.t.filter(e => e > 0).length }));
    ms.sort((a, b) => a.p.o - b.p.o || a.n - b.n);
    return ms.map(x => render(space, x.p, names));
  }

  return { permClosure, symGroup, trivGroup, makeSpace, canon, canonFixed, patEq, enumKeys, mkFun, evalAt, rowKeyOf, compose, reduceSupport,
    isIdentityFn, isFiniteImage, renameFun, serialLines, setFromPred, setAll, setHas, setMembers, setKey, setMeasure, setEmpty, imageSet, muLess, muEq,
    mkObj, objLast, renameObj, mkMorph, morphParts, renameMorph, composeMorph, isLoop, isIdentityMorph, identityOf, restrictMorph, morphMeasure,
    hash, normalizeStruct, isoStruct, normalizeMorph, normalizeObj, objectMaps, placements, genericize, fixedAt, findPump, checkPumpAt,
    atomName, varName, render, renderRows, renderSet, UNDEFV };
})();
if (typeof module !== 'undefined') module.exports = Core;

