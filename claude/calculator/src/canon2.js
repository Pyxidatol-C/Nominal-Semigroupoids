// ============================================================================
//  canon2.js — exact canonical forms of structures, for deciding when two
//  morphisms (or objects) lie in one Aut(A)-orbit.
//
//  A structure over a finite set U of atoms is a list of Fns (finitely
//  supported partial functions, sets as identities) and a list of references
//  {lab, args, aut, set}: an object given by its orbit (lab) and the tuple of
//  atoms its representative's atoms go to, up to the orbit's automorphisms aut
//  (lists of positions), or a plain set of atoms (set: true).
//
//  normalize() refines atom classes (each row serialized once for each atom
//  it contains), then minimises the full serialization over the orderings
//  that respect the classes: by trying them all when there are few, otherwise
//  by individualisation and refinement with backtracking.  Both searches are
//  exact: equal keys iff one Aut(A)-orbit.  Past `limit` serializations the
//  search throws an error named CanonLimit (the run then ends as open).
// ============================================================================
const Canon2 = (() => {
  'use strict';
  const C = (typeof Core !== 'undefined') ? Core : require('./core.js');
  const BIG = 1000000;
  const BRUTE = 24;            // try all orderings when there are at most this many
  let defaultLimit = 2000000;  // serializations per call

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
  // the blocks (orbits of positions) of a group of position permutations when it is the full product of
  // the symmetric groups on them (as for n interchangeable atoms), else null; memoised per group
  const blocksMemo = new WeakMap();
  const factN = n => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; };
  function symBlocks(perms) {
    if (!perms || perms.length <= 1) return null;
    let b = blocksMemo.get(perms);
    if (b !== undefined) return b;
    const n = perms[0].length, up = [...Array(n).keys()];
    const find = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
    for (const p of perms) for (let i = 0; i < n; i++) { const x = find(i), y = find(p[i]); if (x !== y) up[x] = y; }
    const by = new Map();
    for (let i = 0; i < n; i++) { const r = find(i); if (!by.has(r)) by.set(r, []); by.get(r).push(i); }
    b = [...by.values()];
    if (b.reduce((m, B) => m * factN(B.length), 1) !== perms.length) b = null;
    blocksMemo.set(perms, b);
    return b;
  }
  // the least of the tuples args∘p (p in the group), in the order `less`, for a product of symmetric
  // groups: each block's values sorted, in the block's positions (the greedy choice is the least)
  function sortBlocks(vals, blocks, cmp) {
    const out = vals.slice();
    for (const B of blocks) { const v = B.map(i => vals[i]).sort(cmp); B.forEach((i, j) => { out[i] = v[j]; }); }
    return out;
  }
  // a value as Array.prototype.join writes it; the strings v + ',' are prefix-free, so comparing tuples of
  // them token by token is comparing their joined strings
  const tok = v => (v === undefined || v === null) ? '' : String(v);
  const strCmp = (x, y) => (x < y ? -1 : x > y ? 1 : 0);
  let refWork = 0;                 // permutations tried by refSerial (counted against the limit)
  function refSerial(r, mu) {
    if (r.set) return r.lab + '{' + r.args.map(a => mu.get(a)).sort((x, y) => x - y).join(',') + '}';
    const perms = r.aut;
    if (!perms || perms.length <= 1) return r.lab + '(' + r.args.map(a => mu.get(a)).join(',') + ')';
    const blocks = symBlocks(perms);
    if (blocks) return r.lab + '(' + sortBlocks(r.args.map(a => tok(mu.get(a))), blocks, strCmp).join(',') + ')';
    refWork += perms.length;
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

  // Refine an ordered partition (cells: arrays of atoms, in order) until stable.
  // Every cell splits into sub-cells ordered by an isomorphism-invariant signature;
  // the relative order of the old cells is kept.
  function refineCells(space, cells, rows, refs) {
    let cur = cells;
    while (true) {
      const cellOf = new Map();
      cur.forEach((cell, i) => { for (const a of cell) cellOf.set(a, i); });
      if (cur.every(c => c.length === 1)) return cur;
      const mu = new Map();
      for (const [a, c] of cellOf) mu.set(a, BIG + 1 + c);
      const sig = new Map(); for (const a of cellOf.keys()) sig.set(a, []);
      for (const row of rows) {
        for (const a of row.at) {
          if (cur[cellOf.get(a)].length === 1) continue;     // singleton cells cannot split
          mu.set(a, BIG);
          sig.get(a).push(row.fi + ':' + lineSerial(space, row.kp, row.v, mu));
          mu.set(a, BIG + 1 + cellOf.get(a));
        }
      }
      refs.forEach((r, ri) => {
        for (const a of r.args) {
          if (!cellOf.has(a) || cur[cellOf.get(a)].length === 1) continue;
          mu.set(a, BIG);
          sig.get(a).push('R' + ri + ':' + refSerial(r, mu));
          mu.set(a, BIG + 1 + cellOf.get(a));
        }
      });
      const next = [];
      let changed = false;
      for (const cell of cur) {
        if (cell.length === 1) { next.push(cell); continue; }
        const groups = new Map();
        for (const a of cell) {
          const s = sig.get(a).sort().join(';');           // the signature itself (no hash: no collisions)
          if (!groups.has(s)) groups.set(s, []);
          groups.get(s).push(a);
        }
        if (groups.size === 1) { next.push(cell); continue; }
        changed = true;
        for (const s of [...groups.keys()].sort()) next.push(groups.get(s));
      }
      cur = next;
      if (!changed) return cur;
    }
  }
  // classes of atoms: Map atom -> class index (isomorphism-invariant), as in the first version
  function refine(space, U, fns, refs) {
    const cells = refineCells(space, [U.slice()], rowsOf(fns), refs);
    const col = new Map();
    cells.forEach((cell, i) => { for (const a of cell) col.set(a, i); });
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
  function limitError(limit) { const e = new Error('canonical form: more than ' + limit + ' serializations'); e.name = 'CanonLimit'; return e; }

  // Visit the leaves (orderings) of the search: all orderings within the classes when
  // there are at most BRUTE of them, otherwise individualisation-refinement.
  function visitLeaves(space, U, fns, refs, limit, visit) {
    const rows = rowsOf(fns);
    // refine by the references first (cheap: one serial per atom), then by the rows; each stage is
    // isomorphism-invariant, so the ordered partition is too, and atoms the references already
    // separate are skipped by the row stage
    const byRefs = refs.length ? refineCells(space, [U.slice().sort((a, b) => a - b)], [], refs) : [U.slice().sort((a, b) => a - b)];
    const cells0 = refineCells(space, byRefs, rows, refs).map(c => c.slice().sort((a, b) => a - b));
    const count = cells0.reduce((n, g) => n * fact(g.length), 1);
    let nser = 0;
    refWork = 0;
    const leaf = order => {
      if (++nser > limit || refWork > 16 * limit) throw limitError(limit);
      visit(order);
    };
    if (count <= BRUTE) { for (const order of orderings(cells0)) leaf(order); return cells0; }
    const rec = cells => {
      const i = cells.findIndex(c => c.length > 1);
      if (i < 0) { leaf(cells.map(c => c[0])); return; }
      for (const a of cells[i]) {
        const nc = cells.slice(0, i).concat([[a], cells[i].filter(b => b !== a)], cells.slice(i + 1));
        rec(refineCells(space, nc, rows, refs));
      }
    };
    rec(cells0);
    return cells0;
  }

  // canonical form: {key, mp (atom -> 1..m), order}
  function normalize(space, U, fns, refs, limit) {
    limit = limit || defaultLimit;
    let best = null, bestOrder = null;
    const cells0 = visitLeaves(space, U, fns, refs, limit, order => {
      const mp = new Map(order.map((a, i) => [a, i + 1]));
      const s = fullSerial(space, fns, refs, mp);
      if (best === null || s < best) { best = s; bestOrder = order; }
    });
    if (bestOrder === null) { bestOrder = []; best = fullSerial(space, fns, refs, new Map()); }
    const head = U.length + '#' + cells0.map(g => g.length).join('.') + '#';
    return { key: head + best, mp: new Map(bestOrder.map((a, i) => [a, i + 1])), order: bestOrder, exact: true };
  }

  // automorphisms of a structure on its own atoms 1..n, as position permutations p
  // (rename atom i+1 to atom p[i]+1); exact
  function automorphisms(space, n, fns, refs, limit) {
    limit = limit || defaultLimit;
    const U = [...Array(n).keys()].map(i => i + 1);
    if (n === 0) return [[]];
    const id = new Map(U.map(a => [a, a]));
    const base = fullSerial(space, fns, refs, id);
    const out = [];
    let first = null, firstSer = null;
    // a leaf ordering L gives the renaming L[i] -> i+1; two leaves with equal serial differ by an automorphism
    visitLeaves(space, U, fns, refs, limit, order => {
      const mp = new Map(order.map((a, i) => [a, i + 1]));
      const s = fullSerial(space, fns, refs, mp);
      if (first === null) { first = order; firstSer = s; }
      if (s === firstSer) {
        // σ: first[i] -> order[i] is an automorphism
        const sigma = new Map(first.map((a, i) => [a, order[i]]));
        out.push(U.map(a => sigma.get(a) - 1));
      }
    });
    // sanity: each is an automorphism
    for (const p of out) {
      const mp = new Map(U.map((a, i) => [a, p[i] + 1]));
      if (fullSerial(space, fns, refs, mp) !== base) throw new Error('automorphisms: internal error');
    }
    return out;
  }

  function setLimit(n) { defaultLimit = n; }

  return { lineSerial, refSerial, fullSerial, refine, refineCells, normalize, automorphisms, orderings, setLimit, symBlocks, sortBlocks };
})();
if (typeof module !== 'undefined') module.exports = Canon2;
