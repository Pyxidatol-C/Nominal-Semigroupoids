// ============================================================================
//  core.js — finitely supported sets and functions over the equality atoms.
//
//  Q is a list of orbits (d_i, G_i): injective d_i-tuples of atoms modulo
//  G_i ≤ Sym(d_i).  makeSpace appends D zero-dimensional orbits ⊥₁ … ⊥_D (the
//  collapse points of §4.1, one per GC call on a path) and the orbit "—".
//
//  Fn: a finitely supported PARTIAL function on Q, with least support `supp`
//  (the support of its graph), stored as a table indexed by the
//  Aut(A/supp)-orbits of its DOMAIN ("keys": canonical patterns whose entries
//  are atoms of supp (>0) or fresh variables (<0)).  A key outside the domain
//  has no row.  evalAt throws on a missing row; evalOrUndef returns "—".
//  Composition is diagrammatic: compose(f, g)(x) = g(f(x)).
//
//  Set W ⊆ Q: the Fn id_W (identity on W, no row elsewhere), at its least
//  support.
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
  const SUBDIGITS = '₀₁₂₃₄₅₆₇₈₉';
  const subscript = j => String(j).split('').map(c => SUBDIGITS[+c]).join('');
  const RESERVED = /^⊥[₀-₉]+$/;
  // orbits: the user's orbits; nbots: number of collapse points ⊥₁ … ⊥_nbots
  function makeSpace(orbits, nbots) {
    if (nbots === undefined) nbots = Math.max(1, maxOf(orbits, o => o.dim));
    const all = orbits.map((o, i) => ({ ...o, index: i }));
    const bots = [];
    for (let j = 1; j <= nbots; j++) { bots.push(all.length); all.push({ name: '⊥' + subscript(j), dim: 0, group: trivGroup(0), style: 'tuple', index: all.length, bot: j }); }
    all.push({ name: '—', dim: 0, group: trivGroup(0), style: 'tuple', index: all.length, undef: true });
    const space = { orbits: all, UNDEF: all.length - 1, bots, nbots, nuser: orbits.length };
    space.byName = new Map(all.filter(o => !o.undef && !o.bot).map(o => [o.name, o]));
    space.dim = maxOf(orbits, o => o.dim);
    space.keyCache = new Map();
    return space;
  }
  const UNDEFV = space => ({ o: space.UNDEF, t: [] });
  const botPoint = (space, j) => ({ o: space.bots[j - 1], t: [] });

  // --------------------------------------------------------------- patterns
  function lexLess(a, b) { for (let i = 0; i < a.length; i++) { if (a[i] !== b[i]) return a[i] < b[i]; } return false; }
  // canonical (G-permutation, variable renaming) form; map[k] = original variable of canonical variable -(k+1)
  function canon(orb, t) {
    const n = t.length;
    const G = orb.group;
    if (G.length === 1) {
      // fast path: trivial group (variables renamed in order of first occurrence)
      let map = null, q = t;
      for (let i = 0; i < n; i++) {
        const e = t[i];
        if (e < 0) {
          if (!map) { map = []; q = t.slice(); }
          let j = map.indexOf(e);
          if (j < 0) { j = map.length; map.push(e); }
          q[i] = -(j + 1);
        }
      }
      return { key: orb.index + '|' + q.join(','), map: map || [], t: q === t ? t.slice() : q };
    }
    let bestT = null, bestMap = null;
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
  function parseKey(key) {
    const i = key.indexOf('|');
    const o = +key.slice(0, i);
    const rest = key.slice(i + 1);
    return { o, t: rest ? rest.split(',').map(Number) : [] };
  }
  const atomsOf = p => p.t.filter(e => e > 0);
  const varsOf = p => p.t.filter(e => e < 0);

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
    if (keyCache.size > 4000) { keyCache.clear(); space.keyRows = 0; }
    keyCache.set(ck, r);
    space.keyRows = (space.keyRows || 0) + r.length + 1;        // the cached keys, for the engine's size estimate
    return r;
  }

  // the keys over V ∪ extra that refine the key kp over V (extra ∩ V = ∅):
  // each variable of kp stays a variable or becomes a distinct atom of extra.
  function refineKeys(space, kp, extra) {
    // memoised per (key, extra): the result depends on nothing else
    let cache = space.refineCache;
    if (!cache) cache = space.refineCache = new Map();
    const ck = kp.o + '|' + kp.t.join(',') + '/' + extra.join(',');
    const hit = cache.get(ck);
    if (hit) return hit;
    const res = refineKeysRaw(space, kp, extra);
    if (cache.size > 200000) { cache.clear(); space.refineRows = 0; }
    cache.set(ck, res);
    space.refineRows = (space.refineRows || 0) + res.length + 1;
    return res;
  }
  function refineKeysRaw(space, kp, extra) {
    const orb = space.orbits[kp.o];
    const vars = []; for (const e of kp.t) if (e < 0 && !vars.includes(e)) vars.push(e);
    if (!vars.length || !extra.length) return [{ key: canon(orb, kp.t).key, o: kp.o, t: canon(orb, kp.t).t }];
    const out = []; const seen = new Set();
    const asg = new Map(); const used = new Set();
    const rec = i => {
      if (i === vars.length) {
        const t = kp.t.map(e => e < 0 && asg.has(e) ? asg.get(e) : e);
        const c = canon(orb, t);
        if (!seen.has(c.key)) { seen.add(c.key); out.push({ key: c.key, o: kp.o, t: c.t }); }
        return;
      }
      rec(i + 1);
      for (const a of extra) {
        if (used.has(a)) continue;
        used.add(a); asg.set(vars[i], a); rec(i + 1); asg.delete(vars[i]); used.delete(a);
      }
    };
    rec(0);
    return out;
  }

  // ------------------------------------------------------------- functions
  // pats (optional): Map key -> its pattern {o, t}, when the caller has it (saves parsing the keys)
  function mkFun(space, supp, table, pats) {
    const f = { supp: supp.slice().sort((a, b) => a - b), table };
    f.suppSet = new Set(f.supp);
    f.keyPat = new Map();
    for (const [k, v] of table) {
      if (v.o === space.UNDEF) throw new Error('mkFun: a row with value — (absent rows are outside the domain)');
      f.keyPat.set(k, pats ? pats.get(k) : parseKey(k));
    }
    return f;
  }

  // the row of f a pattern (o,t) falls into, with the renaming back: {key, map, minVar, back}
  function lookupRow(space, f, o, t) {
    const orb = space.orbits[o];
    let minVar = 0; for (const e of t) if (e < minVar) minVar = e;
    let tmp = minVar;
    let back = null;
    let t2 = t;
    for (let i = 0; i < t.length; i++) {
      const e = t[i];
      if (e > 0 && !f.suppSet.has(e)) {
        if (!back) { back = new Map(); t2 = t.slice(); }
        let v = back.get(e);
        if (v === undefined) { tmp--; v = tmp; back.set(e, v); back.set(v, e); }
        t2[i] = v;
      }
    }
    const c = canon(orb, t2);
    return { c, minVar, back };
  }
  function valueOf(val, c, minVar, back) {
    const rt = new Array(val.t.length);
    for (let i = 0; i < val.t.length; i++) {
      const e = val.t[i];
      if (e >= 0) { rt[i] = e; continue; }
      const orig = c.map[-e - 1];
      rt[i] = (back && orig < minVar) ? back.get(orig) : orig;
    }
    return { o: val.o, t: rt };
  }
  // evaluate f at a pattern (o,t) whose atoms may lie outside supp(f); throws outside the domain
  function evalAt(space, f, o, t) {
    if (o === space.UNDEF) throw new Error('evalAt: no row for — (outside every domain)');
    const { c, minVar, back } = lookupRow(space, f, o, t);
    const val = f.table.get(c.key);
    if (!val) throw new Error('evalAt: no row ' + c.key + ' in the function with support [' + f.supp + '] (point outside its domain)');
    return valueOf(val, c, minVar, back);
  }
  // the same, returning — outside the domain (membership tests, display)
  function evalOrUndef(space, f, o, t) {
    if (o === space.UNDEF) return UNDEFV(space);
    const { c, minVar, back } = lookupRow(space, f, o, t);
    const val = f.table.get(c.key);
    if (!val) return UNDEFV(space);
    return valueOf(val, c, minVar, back);
  }
  function rowKeyOf(space, f, p) { return lookupRow(space, f, p.o, p.t).c.key; }
  const inDomain = (space, f, p) => p.o !== space.UNDEF && f.table.has(rowKeyOf(space, f, p));

  // composite x ↦ g(f(x)), tabulated over the refinements of f's rows; throws if a value of f is outside dom g
  function compose(space, f, g) {
    const W = f.supp.slice();
    for (const a of g.supp) if (!f.suppSet.has(a)) W.push(a);
    W.sort((a, b) => a - b);
    const extra = g.supp.filter(a => !f.suppSet.has(a));
    const table = new Map(), pats = new Map();
    for (const [k] of f.table) {
      const kp = f.keyPat.get(k);
      for (const r of refineKeys(space, kp, extra)) {
        const r1 = evalAt(space, f, r.o, r.t);
        const r2 = evalAt(space, g, r1.o, r1.t);
        table.set(r.key, r2); pats.set(r.key, { o: r.o, t: r.t });
      }
    }
    return reduceSupport(space, mkFun(space, W, table, pats));
  }

  // is f supported by supp(f) ∖ {a}?  Test f^(a c) = f for an atom c outside supp(f),
  // on every key over supp(f) ∪ {c} in the domain (both domains are then compared too).
  function supportedWithout(space, f, a) {
    if (!f.suppSet.has(a)) return true;
    const c = (f.supp.length ? f.supp[f.supp.length - 1] : 0) + 1;
    const sw = e => e === a ? c : e === c ? a : e;
    for (const [k] of f.table) {
      const kp = f.keyPat.get(k);
      for (const y of refineKeys(space, kp, [c])) {
        const v = evalAt(space, f, y.o, y.t);
        const ys = y.t.map(sw);
        const w = evalOrUndef(space, f, y.o, ys);
        if (w.o === space.UNDEF) return false;
        if (!patEq(space, { o: v.o, t: v.t.map(sw) }, w)) return false;
      }
    }
    return true;
  }
  function reduceSupport(space, f) {
    // an atom a that occurs in the value of a row whose key lacks a is in the least support:
    // that row has a point x without a and without a fresh c, and f(x) ≠ f(x)^(a c) (a shortcut
    // of supportedWithout, which would find the same)
    const essential = new Set();
    for (const [k, v] of f.table) {
      const kt = f.keyPat.get(k).t;
      for (const e of v.t) if (e > 0 && !essential.has(e) && !kt.includes(e)) essential.add(e);
    }
    const removable = f.supp.filter(a => !essential.has(a) && supportedWithout(space, f, a));
    if (removable.length === 0) return f;
    const rem = new Set(removable);
    const U = f.supp.filter(a => !rem.has(a));
    const table = new Map(), pats = new Map();
    for (const [k] of f.table) {
      const kp = f.keyPat.get(k);
      let minVar = 0; for (const e of kp.t) if (e < minVar) minVar = e;
      const ren = new Map();
      const t = kp.t.map(e => { if (e > 0 && rem.has(e)) { if (!ren.has(e)) ren.set(e, --minVar); return ren.get(e); } return e; });
      const c = canon(space.orbits[kp.o], t);
      if (table.has(c.key)) continue;
      table.set(c.key, evalAt(space, f, kp.o, c.t)); pats.set(c.key, { o: kp.o, t: c.t });
    }
    return mkFun(space, U, table, pats);
  }

  function isIdentityFn(space, f) {
    for (const [k, v] of f.table) { const kp = f.keyPat.get(k); if (!patEq(space, kp, v)) return false; }
    return true;
  }
  function isFiniteImage(space, f) {
    for (const v of f.table.values()) for (const e of v.t) if (e < 0) return false;
    return true;
  }

  function renameFun(space, f, mapping) {
    const supp = f.supp.map(a => mapping.get(a));
    const table = new Map(), pats = new Map();
    for (const [k, v] of f.table) {
      const kp = f.keyPat.get(k);
      const orb = space.orbits[kp.o];
      const tr = kp.t.map(e => e > 0 ? mapping.get(e) : e);
      const c = canon(orb, tr);
      const inv = new Map(); c.map.forEach((orig, i) => inv.set(orig, -(i + 1)));
      const vt = v.t.map(e => e > 0 ? mapping.get(e) : inv.get(e));
      table.set(c.key, { o: v.o, t: vt }); pats.set(c.key, { o: kp.o, t: c.t });
    }
    return mkFun(space, supp, table, pats);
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
  // equality of Fns (both at their least support)
  function fnKey(space, F) {
    const id = new Map(F.supp.map(a => [a, a]));
    return F.supp.join(',') + '#' + serialLines(space, F, id);
  }

  // ------------------------------------------------------------------ sets
  function setFromPred(space, U, pred) {
    const table = new Map();
    for (const k of enumKeys(space, U)) if (k.o !== space.UNDEF && pred(k)) table.set(k.key, { o: k.o, t: k.t.slice() });
    return reduceSupport(space, mkFun(space, U, table));
  }
  // the set of all points of the user's orbits (Q, without the collapse points)
  function setAll(space) { return setFromPred(space, [], k => !space.orbits[k.o].bot); }
  function setHas(space, W, p) { return p.o !== space.UNDEF && inDomain(space, W, p); }
  function setMembers(space, W) { const out = []; for (const k of W.table.keys()) out.push(W.keyPat.get(k)); return out; }
  function setKey(space, W) { return W.supp.join(',') + ':' + [...W.table.keys()].sort().join(';'); }
  // measure (dimension, degree) of a set over its least support; μ(∅) = (−∞, 0)
  function setMeasure(space, W) {
    let r = -Infinity, d = 0;
    for (const k of W.table.keys()) {
      const n = W.keyPat.get(k).t.filter(e => e < 0).length;
      if (n > r) { r = n; d = 1; } else if (n === r) d++;
    }
    return [r, d];
  }
  // the keys over U (⊇ supp W) that lie in W
  function keysIn(space, W, U) {
    const extra = U.filter(a => !W.suppSet.has(a));
    for (const a of W.supp) if (!U.includes(a)) throw new Error('keysIn: U must contain supp(W)');
    const out = []; const seen = new Set();
    for (const k of W.table.keys()) for (const r of refineKeys(space, W.keyPat.get(k), extra)) if (!seen.has(r.key)) { seen.add(r.key); out.push(r); }
    return out;
  }
  // (dimension, degree) of W computed over a finite U ⊇ supp(W) (Definition 3: any A ⊇ supp X)
  function measureOver(space, W, U) {
    let r = -Infinity, d = 0;
    for (const k of keysIn(space, W, U)) {
      let n = 0; for (const e of k.t) if (e < 0) n++;
      if (n > r) { r = n; d = 1; } else if (n === r) d++;
    }
    return [r, d];
  }
  function setEmpty(space, W) { return W.table.size === 0; }
  // image of f, as a set at its least support
  function imageSet(space, f) {
    const table = new Map();
    for (const v of f.table.values()) {
      const c = canon(space.orbits[v.o], v.t);
      if (!table.has(c.key)) table.set(c.key, { o: v.o, t: c.t });
    }
    return reduceSupport(space, mkFun(space, f.supp, table));
  }
  // restriction of f to the points of the set W (W ⊆ dom f)
  function restrictFun(space, W, f) { return compose(space, W, f); }
  const muLess = (a, b) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);
  const muEq = (a, b) => a[0] === b[0] && a[1] === b[1];
  function maxOf(xs, f) { let m = -Infinity; for (const x of xs) { const v = f ? f(x) : x; if (v > m) m = v; } return m; }

  // ------------------------------------------- objects and morphisms (DSL output only)
  function mkObj(space, chain) {
    const s = new Set(); for (const W of chain) for (const a of W.supp) s.add(a);
    return { chain, supp: [...s].sort((a, b) => a - b), key: chain.map(W => setKey(space, W)).join('‖') };
  }
  const objLast = A => A.chain[A.chain.length - 1];
  function renameObj(space, A, mapping) { return mkObj(space, A.chain.map(W => renameFun(space, W, mapping))); }
  function mkMorph(space, f, src, tgt) {
    const s = new Set([...f.supp, ...src.supp, ...tgt.supp]);
    return { f, src, tgt, U: [...s].sort((a, b) => a - b) };
  }
  const isLoop = m => m.src.key === m.tgt.key;
  function isIdentityMorph(space, m) { return isLoop(m) && isIdentityFn(space, m.f); }

  // ------------------------------------------------------- generic points
  // atoms outside S become fresh variables
  function genericize(space, o, t, S) {
    let minVar = 0; for (const e of t) if (e < minVar) minVar = e;
    const ren = new Map();
    const c = canon(space.orbits[o], t.map(e => { if (e > 0 && !S.has(e)) { if (!ren.has(e)) ren.set(e, --minVar); return ren.get(e); } return e; }));
    return { o, t: c.t };
  }
  function fixedAt(space, f, p) { const v = evalOrUndef(space, f, p.o, p.t); return v.o !== space.UNDEF && patEq(space, v, p); }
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
  // variables become concrete fresh atoms next, next+1, …; atoms stay
  function freshen(p, keep, next) {
    const map = new Map();
    const t = p.t.map(e => { if (e > 0) return e; if (!map.has(e)) map.set(e, next++); return map.get(e); });
    return { p: { o: p.o, t }, map, next };
  }

  // ------------------------------------------------------------------ hash
  function hash(str) { // cyrb53
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) { const ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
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
  // rows of a function (its domain only)
  function renderRows(space, f, names) {
    const rows = [];
    for (const [k, v] of f.table) {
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

  return { permClosure, symGroup, trivGroup, makeSpace, RESERVED, subscript, UNDEFV, botPoint, lexLess, canon, canonFixed, patEq, parseKey, atomsOf, varsOf,
    enumKeys, refineKeys, mkFun, evalAt, evalOrUndef, rowKeyOf, inDomain, compose, supportedWithout, reduceSupport, isIdentityFn, isFiniteImage,
    renameFun, serialLines, fnKey, setFromPred, setAll, setHas, setMembers, setKey, setMeasure, keysIn, measureOver, setEmpty, imageSet, restrictFun,
    muLess, muEq, maxOf, mkObj, objLast, renameObj, mkMorph, isLoop, isIdentityMorph, genericize, fixedAt, subsetsBySize, freshen, hash,
    atomName, varName, render, renderRows, renderSet };
})();
if (typeof module !== 'undefined') module.exports = Core;
