// ============================================================================
//  canon2.js — canonical forms of structures, for deciding when two
//  morphisms (or objects) lie in one Aut(A)-orbit.
//
//  A structure over a finite set U of atoms is a list of Fns (finitely
//  supported functions, sets as identities) and a list of references
//  {lab, args, aut, set}: an object given by its type (lab) and the tuple of
//  atoms its parameters go to, up to the type's automorphisms aut (lists of
//  positions), or a plain set of atoms (set: true).
//
//  normalize() refines atom classes from one pass over the rows (each row
//  serialized once for each atom it contains, rather than every row once for
//  every atom), orders atoms by class, searches the orderings inside classes
//  when they are not singletons, and returns an exact canonical key together
//  with the renaming to 1..m.  Nothing is renamed unless the caller asks.
// ============================================================================
const Canon2 = (() => {
  'use strict';
  const C = (typeof Core !== 'undefined') ? Core : require('./core.js');
  const BIG = 1000000;

  // one row (key kp ↦ value v) under a renaming mu of atoms (possibly not injective),
  // canonical over the key orbit's group
  function lineSerial(space, kp, v, mu) {
    const orb = space.orbits[kp.o]; const G = orb.group; const n = kp.t.length;
    const vorb = space.orbits[v.o];
    let best = null;
    for (let gi = 0; gi < G.length; gi++) {
      const g = G[gi];
      const ren = new Map(); let nv = 0; let s = '';
      for (let i = 0; i < n; i++) {
        const e = kp.t[g[i]];
        if (e < 0) { let r = ren.get(e); if (r === undefined) { r = --nv; ren.set(e, r); } s += r + ','; }
        else s += mu.get(e) + ',';
      }
      const vt = new Array(v.t.length);
      for (let j = 0; j < v.t.length; j++) { const e = v.t[j]; vt[j] = e < 0 ? ren.get(e) : mu.get(e); }
      s += '>' + C.canonFixed(vorb, vt);
      if (best === null || s < best) best = s;
    }
    return kp.o + '|' + best;
  }
  function refSerial(r, mu) {
    if (r.set) return r.lab + '{' + r.args.map(a => mu.get(a)).sort((x, y) => x - y).join(',') + '}';
    const perms = r.aut;
    if (!perms || perms.length <= 1) return r.lab + '(' + r.args.map(a => mu.get(a)).join(',') + ')';
    let best = null;
    for (const p of perms) { const s = p.map(i => mu.get(r.args[i])).join(','); if (best === null || s < best) best = s; }
    return r.lab + '(' + best + ')';
  }
  function fullSerial(space, fns, refs, mu) {
    let s = '';
    for (const f of fns) s += C.serialLines(space, f, mu) + '§';
    for (const r of refs) s += refSerial(r, mu) + '§';
    return s;
  }

  function rowsOf(fns) {
    const rows = [];
    fns.forEach((f, fi) => {
      for (const [k, v] of f.table) {
        const kp = f.keyPat.get(k);
        const at = [];
        for (const e of kp.t) if (e > 0 && !at.includes(e)) at.push(e);
        for (const e of v.t) if (e > 0 && !at.includes(e)) at.push(e);
        if (at.length) rows.push({ fi, kp, v, at });
      }
    });
    return rows;
  }

  // classes of atoms: Map atom -> class index (invariant under isomorphism)
  function refine(space, U, fns, refs) {
    let col = new Map(U.map(a => [a, 0]));
    let ncls = 1;
    if (U.length <= 1) return col;
    const rows = rowsOf(fns);
    for (let round = 0; round <= U.length; round++) {
      const sig = new Map(U.map(a => [a, []]));
      const mu = new Map();
      for (const [a, c] of col) mu.set(a, BIG + 1 + c);
      for (const row of rows) {
        for (const a of row.at) {
          mu.set(a, BIG);
          sig.get(a).push(row.fi + ':' + lineSerial(space, row.kp, row.v, mu));
          mu.set(a, BIG + 1 + col.get(a));
        }
      }
      refs.forEach((r, ri) => {
        for (const a of r.args) {
          mu.set(a, BIG);
          sig.get(a).push('R' + ri + ':' + refSerial(r, mu));
          mu.set(a, BIG + 1 + col.get(a));
        }
      });
      const strs = new Map();
      for (const a of U) strs.set(a, col.get(a) + '|' + C.hash(sig.get(a).sort().join(';')));
      const uniq = [...new Set(strs.values())].sort();
      const idx = new Map(uniq.map((s, i) => [s, i]));
      const next = new Map(U.map(a => [a, idx.get(strs.get(a))]));
      const k = uniq.length;
      col = next;
      if (k === ncls || k === U.length) break;
      ncls = k;
    }
    return col;
  }

  function* orderings(groups) { // all orderings that keep the class order: product of permutations of each class
    const perm = arr => { if (arr.length <= 1) return [arr.slice()]; const out = []; for (let i = 0; i < arr.length; i++) for (const p of perm(arr.slice(0, i).concat(arr.slice(i + 1)))) out.push([arr[i], ...p]); return out; };
    const choices = groups.map(perm);
    const idx = choices.map(() => 0);
    while (true) {
      yield choices.flatMap((c, i) => c[idx[i]]);
      let j = choices.length - 1;
      while (j >= 0 && idx[j] === choices[j].length - 1) { idx[j] = 0; j--; }
      if (j < 0) return;
      idx[j]++;
    }
  }
  const fact = n => n <= 1 ? 1 : n * fact(n - 1);

  // canonical form: {key, mp (atom -> 1..m), order}
  function normalize(space, U, fns, refs, cap) {
    cap = cap || 5040;
    const col = refine(space, U, fns, refs);
    const groupsM = new Map();
    for (const a of U) { const c = col.get(a); if (!groupsM.has(c)) groupsM.set(c, []); groupsM.get(c).push(a); }
    const groups = [...groupsM.keys()].sort((a, b) => a - b).map(c => groupsM.get(c).sort((x, y) => x - y));
    const count = groups.reduce((n, g) => n * fact(g.length), 1);
    const head = U.length + '#' + groups.map(g => g.length).join('.') + '#';
    if (count > cap) { // too symmetric for the search: fall back to a key that is canonical up to this choice
      const order = groups.flat();
      const mp = new Map(order.map((a, i) => [a, i + 1]));
      return { key: head + '~' + fullSerial(space, fns, refs, mp), mp, order, exact: false };
    }
    let best = null, bestOrder = null;
    for (const order of orderings(groups)) {
      const mp = new Map(order.map((a, i) => [a, i + 1]));
      const s = fullSerial(space, fns, refs, mp);
      if (best === null || s < best) { best = s; bestOrder = order; }
    }
    return { key: head + best, mp: new Map(bestOrder.map((a, i) => [a, i + 1])), order: bestOrder, exact: true };
  }

  // automorphisms of a structure on its own atoms 1..n (as position permutations p: rename i+1 -> p-th atom)
  function automorphisms(space, n, fns, refs) {
    const U = [...Array(n).keys()].map(i => i + 1);
    const col = refine(space, U, fns, refs);
    const groupsM = new Map();
    for (const a of U) { const c = col.get(a); if (!groupsM.has(c)) groupsM.set(c, []); groupsM.get(c).push(a); }
    const groups = [...groupsM.values()];
    const id = new Map(U.map(a => [a, a]));
    const base = fullSerial(space, fns, refs, id);
    const out = [];
    const count = groups.reduce((m, g) => m * fact(g.length), 1);
    if (count > 5040) return [U.map((_, i) => i)];
    // an automorphism: positions sorted by class; for each ordering, mapping a -> image
    const src = groups.flat();
    for (const order of orderings(groups.map(g => g.slice()))) {
      const mp = new Map(src.map((a, i) => [a, order[i]]));
      if (fullSerial(space, fns, refs, mp) === base) out.push(U.map(a => mp.get(a) - 1));
    }
    return out;
  }

  return { lineSerial, refSerial, fullSerial, refine, normalize, automorphisms };
})();
if (typeof module !== 'undefined') module.exports = Canon2;

