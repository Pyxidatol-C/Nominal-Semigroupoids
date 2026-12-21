// ============================================================================
//  objects.js — the registry of object orbits (with the tags of §4.1, §6 and
//  §7 in the object's identity), morphisms between objects, orbit stores,
//  placements, words and generating sets.
//
//  An object is a reference {T, args}: T an object orbit, whose representative
//  lives on atoms 1..n, and args[i] the atom that representative atom i+1 goes
//  to.  The support of the object is {args} (tags included), its points are
//  the UNDERLYING points (the tag is constant on the object), and its
//  underlying set W is T.W renamed by args.
//
//    shape  the paper's object   parts               W
//    base   declared object, Q   —                   its members
//    quot   X/Z (§4.1)           X, Z, j             (X ∖ #_{supp Z} X) ∪ {⊥_j}
//    nom    {u} × X (§6)         u, X                W_X
//    img    ⌜Xf⌝^(X,f,Y) (§7)    m = (X, f, Y)       the image of f
//
//  A morphism is {F, src, tgt, U, gsupp}: F an Fn on underlying points with
//  rows exactly on W_src, U = supp(F) ∪ supp(src) ∪ supp(tgt), and gsupp the
//  paper's supp(f) (graph support): supp(F) ∪ supp(src), plus supp(tgt) when
//  the target is tagged.
// ============================================================================
const Obj = (() => {
  'use strict';
  const C = (typeof Core !== 'undefined') ? Core : require('./core.js');
  const K = (typeof Canon2 !== 'undefined') ? Canon2 : require('./canon2.js');
  const sortN = a => a.sort((x, y) => x - y);
  const uniqSorted = a => sortN([...new Set(a)]);
  const lexLessArr = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i]; return false; };

  function makeRegistry(space, opts) {
    // rows: the table rows the registry keeps (object orbits, cached instances), for the engine's size estimate
    return { space, types: [], index: new Map(), instCache: new Map(), canonLimit: (opts && opts.canonLimit) || 2000000, normCount: 0, rows: { types: 0, inst: 0 } };
  }

  // ------------------------------------------------------------ object orbits
  const refOf = (lab, r) => ({ lab: lab + r.T.id, args: r.args, aut: r.T.aut });
  function canonArgs(ref) {
    const aut = ref.T.aut;
    if (aut.length <= 1) return ref.args.join(',');
    const blocks = K.symBlocks(aut);                 // n interchangeable atoms: sort within the blocks
    if (blocks) return K.sortBlocks(ref.args, blocks, (x, y) => x - y).join(',');
    let best = null;
    for (const p of aut) { const t = p.map(i => ref.args[i]); if (best === null || lexLessArr(t, best)) best = t; }
    return best.join(',');
  }
  const objKey = ref => ref.T.id + ':' + canonArgs(ref);
  const suppOf = ref => uniqSorted(ref.args.slice());
  const sameObj = (a, b) => a.T === b.T && objKey(a) === objKey(b);

  // the underlying set of X/Z: the points of X with fewer than dim(X) atoms outside supp X ∪ supp Z, and ⊥_j
  function quotSet(R, X, Z, j) {
    const sp = R.space;
    const U = uniqSorted([...X.args, ...Z.args]);
    const WX = instance(R, X).W;
    const r = X.T.mu[0];
    const table = new Map();
    for (const k of C.keysIn(sp, WX, U)) { let nv = 0; for (const e of k.t) if (e < 0) nv++; if (nv < r) table.set(k.key, { o: k.o, t: k.t }); }
    const bot = C.botPoint(sp, j);
    table.set(bot.o + '|', bot);
    return C.reduceSupport(sp, C.mkFun(sp, U, table));
  }

  // the orbit of a representative; returns the reference {T, args}
  // rep = {shape:'base', W, decl?} | {shape:'quot', X, Z, j} | {shape:'nom', u, X} | {shape:'img', m}
  function typeOf(R, rep) {
    const sp = R.space;
    let U, W, fns, refs;
    if (rep.shape === 'base') { W = rep.W; U = W.supp.slice(); fns = [W]; refs = []; }
    else if (rep.shape === 'quot') {
      U = uniqSorted([...rep.X.args, ...rep.Z.args]);
      W = quotSet(R, rep.X, rep.Z, rep.j);
      fns = []; refs = [refOf('qX' + rep.j + ':', rep.X), refOf('qZ:', rep.Z)];
    } else if (rep.shape === 'nom') {
      U = uniqSorted(rep.u.slice());
      W = instance(R, rep.X).W;
      fns = []; refs = [{ lab: 'nu', args: rep.u, aut: [rep.u.map((_, i) => i)] }, refOf('nX:', rep.X)];
    } else if (rep.shape === 'img') {
      const m = rep.m;
      U = m.U.slice();
      W = C.imageSet(sp, m.F);
      fns = [m.F]; refs = [refOf('iS:', m.src), refOf('iT:', m.tgt)];
    } else throw new Error('typeOf: unknown shape ' + rep.shape);
    R.normCount++;
    const cn = K.normalize(sp, U, fns, refs, R.canonLimit);
    const key = rep.shape + ':' + cn.key;
    let T = R.index.get(key);
    if (!T) {
      const mp = cn.mp;
      const n = U.length;
      const ren = r => ({ T: r.T, args: r.args.map(a => mp.get(a)) });
      const Wn = C.renameFun(sp, W, mp);
      let parts = {}, cfns, crefs;
      if (rep.shape === 'base') { cfns = [Wn]; crefs = []; }
      else if (rep.shape === 'quot') { parts = { X: ren(rep.X), Z: ren(rep.Z), j: rep.j }; cfns = []; crefs = [refOf('qX' + rep.j + ':', parts.X), refOf('qZ:', parts.Z)]; }
      else if (rep.shape === 'nom') { parts = { u: rep.u.map(a => mp.get(a)), X: ren(rep.X) }; cfns = []; crefs = [{ lab: 'nu', args: parts.u, aut: [parts.u.map((_, i) => i)] }, refOf('nX:', parts.X)]; }
      else { parts = { m: renameM(R, rep.m, mp) }; cfns = [parts.m.F]; crefs = [refOf('iS:', parts.m.src), refOf('iT:', parts.m.tgt)]; }
      const aut = K.automorphisms(sp, n, cfns, crefs, R.canonLimit);
      const all1n = [...Array(n).keys()].map(i => i + 1);
      T = { id: R.types.length, key, shape: rep.shape, n, W: Wn, parts, aut, strong: aut.length === 1, mu: C.measureOver(sp, Wn, all1n), name: null };
      if (rep.shape === 'base' && rep.decl) T.decl = { name: rep.decl.name, params: rep.decl.ids.map(a => mp.get(a)), paramNames: rep.decl.params };
      R.types.push(T); R.index.set(key, T);
      // in table rows: W, the tag morphism of an image object, the automorphisms, the key (about 64 characters a row)
      R.rows.types += 3 + Wn.table.size + (parts.m ? parts.m.F.table.size : 0) + aut.length + Math.ceil(key.length / 64);
    }
    return { T, args: cn.order.slice() };
  }
  // the representative renamed by args: {W, parts}
  function instance(R, ref) {
    const key = objKey(ref);
    let v = R.instCache.get(key);
    if (v) return v;
    const T = ref.T;
    const mp = new Map(ref.args.map((a, i) => [i + 1, a]));
    const ren = r => ({ T: r.T, args: r.args.map(a => mp.get(a)) });
    let parts = {};
    if (T.shape === 'quot') parts = { X: ren(T.parts.X), Z: ren(T.parts.Z), j: T.parts.j };
    else if (T.shape === 'nom') parts = { u: T.parts.u.map(a => mp.get(a)), X: ren(T.parts.X) };
    else if (T.shape === 'img') parts = { m: renameM(R, T.parts.m, mp) };
    v = { W: C.renameFun(R.space, T.W, mp), parts };
    if (R.instCache.size > 50000) { R.instCache.clear(); R.rows.inst = 0; }
    R.instCache.set(key, v);
    R.rows.inst += 2 + v.W.table.size + (parts.m ? parts.m.F.table.size : 0);
    return v;
  }
  // display name of an object (plain text; the page renders it again)
  function objName(R, ref, names) {
    const T = ref.T;
    const an = a => C.atomName(a, names);
    if (T.shape === 'base') {
      // as in the input, Name_{a,b}; a parameter outside the least support of the set (the set does not depend on it)
      // prints as ·, and with none inside it the name stands alone
      if (T.decl) { const ps = T.decl.params.map(i => i === undefined ? '·' : an(ref.args[i - 1])); return T.decl.name + (ps.some(p => p !== '·') ? '_{' + ps.join(',') + '}' : ''); }
      return 'O' + T.id + (ref.args.length ? '_{' + ref.args.map(an).join(',') + '}' : '');
    }
    const I = instance(R, ref).parts;
    if (T.shape === 'quot') return objName(R, I.X, names) + '/' + objName(R, I.Z, names);
    if (T.shape === 'nom') return '{(' + I.u.map(an).join(',') + ')}×' + objName(R, I.X, names);
    return '⌜' + objName(R, I.m.src, names) + '·f⌝';
  }

  // ------------------------------------------------------------- morphisms
  function mkRaw(F, src, tgt) {
    const U = uniqSorted([...F.supp, ...src.args, ...tgt.args]);
    const gsupp = uniqSorted([...F.supp, ...src.args, ...(tgt.T.shape !== 'base' ? tgt.args : [])]);
    return { F, src, tgt, U, gsupp };
  }
  // a morphism built from a table: F must have a row at every point of W_src, with value in W_tgt (E13)
  function mk(R, F, src, tgt) {
    const sp = R.space;
    const m = mkRaw(F, src, tgt);
    const Ws = instance(R, src).W, Wt = instance(R, tgt).W;
    const keys = C.keysIn(sp, Ws, uniqSorted([...m.U, ...Ws.supp]));
    let nDom = 0;
    for (const k of keys) {
      const v = C.evalOrUndef(sp, F, k.o, k.t);
      if (v.o === sp.UNDEF) { const e = new Error('E13: the table has no row at the point ' + C.render(sp, k) + ' of its source'); e.code = 'E13'; throw e; }
      if (!C.setHas(sp, Wt, v)) { const e = new Error('E13: the value ' + C.render(sp, v) + ' lies outside the target'); e.code = 'E13'; throw e; }
    }
    // no rows outside the source
    for (const k of F.table.keys()) { const kp = F.keyPat.get(k); for (const r of C.refineKeys(sp, kp, m.U.filter(a => !F.suppSet.has(a)))) { nDom++; if (!C.setHas(sp, Ws, r)) { const e = new Error('E13: the table has a row outside the source, at ' + C.render(sp, r)); e.code = 'E13'; throw e; } } }
    return m;
  }
  function normM(R, m) {
    R.normCount++;
    return K.normalize(R.space, m.U, [m.F], [refOf('s', m.src), refOf('t', m.tgt)], R.canonLimit);
  }
  function renameM(R, m, mp) {
    const F = C.renameFun(R.space, m.F, mp);
    return mkRaw(F, { T: m.src.T, args: m.src.args.map(a => mp.get(a)) }, { T: m.tgt.T, args: m.tgt.args.map(a => mp.get(a)) });
  }
  function composeM(R, m1, m2) {
    if (objKey(m1.tgt) !== objKey(m2.src)) return null;
    return mkRaw(C.compose(R.space, m1.F, m2.F), m1.src, m2.tgt);
  }
  const isLoop = m => objKey(m.src) === objKey(m.tgt);
  const isId = (R, m) => isLoop(m) && C.isIdentityFn(R.space, m.F);
  function identity(R, ref) { return mkRaw(instance(R, ref).W, ref, ref); }
  // Lemma 23: forget the nominalisation tags; F unchanged, src/tgt the inner objects
  function forgetTags(R, m) {
    const a = instance(R, m.src).parts.X, b = instance(R, m.tgt).parts.X;
    if (!a || !b) throw new Error('forgetTags: not a morphism between nominalised objects');
    return mkRaw(m.F, a, b);
  }

  // ---------------------------------------------------------------- stores
  function mkStore(label) { return { label: label || '', reps: [], index: new Map() }; }
  // add the orbit of m if new; returns the record (m renamed to atoms 1..k) or null
  function addIfNew(R, store, m, extra) {
    const cn = normM(R, m);
    if (store.index.has(cn.key)) return null;
    return addNormalized(R, store, m, cn, extra);
  }
  function addNormalized(R, store, m, cn, extra) {
    const mm = renameM(R, m, cn.mp);
    const rec = Object.assign({ id: store.reps.length, m: mm, key: cn.key, k: mm.U.length, gs: mm.gsupp.length, mp: cn.mp }, extra || {});
    store.index.set(cn.key, rec); store.reps.push(rec);
    return rec;
  }
  function lookup(R, store, m) {
    const cn = normM(R, m);
    const rec = store.index.get(cn.key);
    return rec ? { rec, mp: cn.mp, key: cn.key } : null;
  }

  // ------------------------------------------------------------- placements
  // every renaming φ of g's atoms with g.src^φ = at, g's other atoms sent to unused
  // host atoms or to fresh ones, up to Aut(A/host)
  function* placeEnd(g, end, at, host) {
    if (end.T !== at.T) return;
    const gargs = end.args, seen = new Set();
    let base = 0; for (const a of host) if (a > base) base = a; base++;
    for (const p of at.T.aut) {
      const sigma = new Map(gargs.map((a, i) => [a, at.args[p[i]]]));
      const sk = [...sigma].join(';'); if (seen.has(sk)) continue; seen.add(sk);
      const rest = g.U.filter(a => !sigma.has(a));
      const used = new Set(sigma.values());
      const free = host.filter(a => !used.has(a));
      const choice = new Map(sigma); const taken = new Set();
      function* rec(i, nextFresh) {
        if (i === rest.length) { yield new Map(choice); return; }
        for (const a of free) { if (taken.has(a)) continue; taken.add(a); choice.set(rest[i], a); yield* rec(i + 1, nextFresh); taken.delete(a); }
        choice.set(rest[i], nextFresh); yield* rec(i + 1, nextFresh + 1);
        choice.delete(rest[i]);
      }
      yield* rec(0, base);
    }
  }
  function* placementsAfter(R, g, at, host) { yield* placeEnd(g, g.src, at, host); }
  function* placementsBefore(R, g, at, host) { yield* placeEnd(g, g.tgt, at, host); }

  // ------------------------------------------------------------------ words
  // A letter {g, atoms} of a generating set is an instance of its generator g, with
  // the generator's atoms 1..k sent to atoms[0..k-1].  Atoms of a word beyond the
  // support of the morphism it stands for are dangling (fresh).
  const wordMax = w => { let m = 0; for (const l of w) for (const a of l.atoms) if (a > m) m = a; return m; };
  // wa (a word for a morphism on atoms ≤ ma) followed by wb renamed by phi; dangling atoms made fresh
  function joinWords(wa, ma, wb, phi) {
    let F = Math.max(ma, wordMax(wa), 0); for (const v of phi.values()) if (v > F) F = v; F++;
    const da = new Map(), db = new Map();
    const A = x => x <= ma ? x : (da.has(x) ? da.get(x) : (da.set(x, F++), da.get(x)));
    const B = x => phi.has(x) ? phi.get(x) : (db.has(x) ? db.get(x) : (db.set(x, F++), db.get(x)));
    return wa.map(l => ({ g: l.g, atoms: l.atoms.map(A) })).concat(wb.map(l => ({ g: l.g, atoms: l.atoms.map(B) })));
  }
  // the letter wa (atoms as given) followed by wb, whose atoms ≤ kb are kept and the others made fresh
  function prependWord(wa, wb, kb) {
    let F = Math.max(kb, wordMax(wa), 0) + 1;
    const db = new Map();
    const B = x => x <= kb ? x : (db.has(x) ? db.get(x) : (db.set(x, F++), db.get(x)));
    return wa.map(l => ({ g: l.g, atoms: l.atoms.slice() })).concat(wb.map(l => ({ g: l.g, atoms: l.atoms.map(B) })));
  }
  // rename a word by mp (atoms of the morphism); other atoms become fresh above k
  function renameWord(w, mp, k) {
    const ext = new Map(mp); let F = k + 1;
    for (const v of mp.values()) if (v >= F) F = v + 1;
    const R = x => ext.has(x) ? ext.get(x) : (ext.set(x, F++), ext.get(x));
    return w.map(l => ({ g: l.g, atoms: l.atoms.map(R) }));
  }
  const letterOf = gen => ({ g: gen.i, atoms: gen.m.U.slice() });
  const placedLetter = (gen, phi) => ({ g: gen.i, atoms: gen.m.U.map(a => phi.get(a)) });
  function letterMorph(R, G, l) { const g = G.gens[l.g]; return renameM(R, g.m, new Map(g.m.U.map((a, i) => [a, l.atoms[i]]))); }
  function composeWord(R, G, w) {
    let M = null;
    for (let i = 0; i < w.length; i++) {
      const L = letterMorph(R, G, w[i]);
      if (!M) { M = L; continue; }
      M = composeM(R, M, L);
      if (!M) return { ok: false, at: i };
    }
    return { ok: true, M };
  }
  // a word over G as a word over G.parent: each letter replaced by its origin, renamed; the
  // dangling atoms of the origins become fresh atoms from max(wordMax(w) + 1, fresh0) on
  function expand(G, w, fresh0) {
    let F = Math.max(wordMax(w) + 1, fresh0 || 0);
    const out = [];
    for (const l of w) {
      const g = G.gens[l.g];
      const ext = new Map(g.m.U.map((a, i) => [a, l.atoms[i]]));
      for (const ol of g.origin) out.push({ g: ol.g, atoms: ol.atoms.map(x => ext.has(x) ? ext.get(x) : (ext.set(x, F++), ext.get(x))) });
    }
    return out;
  }
  function toInput(G, w, fresh0) { let g = G, word = w; while (g.parent) { word = expand(g, word, fresh0); g = g.parent; } return word; }
  // rename a word: atoms in mp by mp, every other atom (dangling) to a fresh atom next, next+1, …
  function renameWordFresh(w, mp, next) {
    const ext = new Map(mp);
    const R = x => { if (!ext.has(x)) ext.set(x, next++); return ext.get(x); };
    const out = w.map(l => ({ g: l.g, atoms: l.atoms.map(R) }));
    return { w: out, next };
  }
  // a word over G as a word over the ancestor A of G
  function toAncestor(G, A, w) { let g = G, word = w; while (g !== A) { if (!g.parent) throw new Error('toAncestor: not an ancestor'); word = expand(g, word); g = g.parent; } return word; }

  let genSetCount = 0;
  function makeGenSet(label, gens, parent) { return { id: genSetCount++, label, gens, parent }; }

  return { makeRegistry, typeOf, instance, objName, objKey, canonArgs, suppOf, sameObj, refOf, quotSet,
    mkRaw, mk, normM, renameM, composeM, isLoop, isId, identity, forgetTags,
    mkStore, addIfNew, addNormalized, lookup, placementsAfter, placementsBefore,
    wordMax, joinWords, prependWord, renameWord, renameWordFresh, letterOf, placedLetter, letterMorph, composeWord, expand, toInput, toAncestor, makeGenSet, uniqSorted };
})();
if (typeof module !== 'undefined') module.exports = Obj;
