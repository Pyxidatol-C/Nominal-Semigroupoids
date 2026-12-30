// ============================================================================
//  random.js — seeded random examples, emitted as definitions in the input
//  language.  Monoid mode: one object Q, generators Q → Q.  Category mode:
//  one or two orbits of objects, each a random union of Aut(A/params)-orbits
//  of Q with 0 or 1 parameter, and generators between them.
//
//  Values are group-aware: for a key with a nontrivial stabiliser only values
//  invariant under it are accepted (up to 10 tries), then the identity if it
//  lands in the target.  "Skip generators that exile a point" tests each
//  generator with Nom.isExileSearch (tlFreeGens, for the engine's tests: with
//  Nom.isTrapSearch).  Defaults: dimension ≤ 2, supports of at most 2 atoms.
// ============================================================================
const Random = (() => {
  'use strict';
  const C = (typeof Core !== 'undefined') ? Core : require('./core.js');
  const D = (typeof DSL !== 'undefined') ? DSL : require('./dsl.js');
  // loaded lazily: only the options that skip generators need them
  const lazy = () => ({
    O: (typeof Obj !== 'undefined') ? Obj : require('./objects.js'),
    N: (typeof Nom !== 'undefined') ? Nom : require('./nominal.js'),
  });

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const pick = (rnd, arr) => arr[Math.floor(rnd() * arr.length)];
  const weighted = (rnd, pairs) => {
    const tot = pairs.reduce((s, p) => s + p[1], 0); let r = rnd() * tot;
    for (const [v, w] of pairs) { r -= w; if (r <= 0) return v; }
    return pairs[pairs.length - 1][0];
  };
  const shuffle = (rnd, arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const ORBIT_NAMES = ['p', 'q', 'r', 's', 't', 'u'];
  const ATOM_NAMES = ['a', 'b', 'c', 'd', 'e'];
  const OBJ_NAMES = ['A', 'B', 'C'];
  const GROUPS = {
    1: [['triv', 'triv']],
    2: [['triv', 'triv'], ['sym', 'sym']],
    3: [['triv', 'triv'], ['sym', 'sym'], ['cyc', 'gens 1,2,0'], ['swap01', 'gens 1,0,2']],
  };

  function randomSpaceSpec(rnd, P) {
    const n = 1 + Math.floor(rnd() * P.maxOrbits);
    const orbits = [];
    for (let i = 0; i < n; i++) {
      const dim = weighted(rnd, [[0, 1], [1, 2], [2, P.maxDim >= 2 ? 3 : 0], [3, P.maxDim >= 3 ? 1.5 : 0]]);
      orbits.push({ name: ORBIT_NAMES[i], dim, group: dim ? pick(rnd, GROUPS[dim]) : ['triv', 'triv'] });
    }
    if (!orbits.some(o => o.dim >= P.minDim)) {
      const o = pick(rnd, orbits); o.dim = Math.min(P.maxDim, P.minDim + (rnd() < 0.3 ? 1 : 0)); o.group = pick(rnd, GROUPS[o.dim]);
    }
    return orbits;
  }
  const spaceDSL = orbits => orbits.map(o => `orbit ${o.name} ${o.dim}${o.dim && o.group[1] !== 'triv' ? ' ' + o.group[1] : ''}`).join('\n');
  const toSpace = orbits => C.makeSpace(orbits.map(o => ({ name: o.name, dim: o.dim, style: o.group[0] === 'sym' ? 'set' : 'tuple',
    group: o.group[1] === 'triv' ? C.trivGroup(o.dim) : o.group[1] === 'sym' ? C.symGroup(o.dim) : C.permClosure(o.dim, o.group[1].slice(5).split(';').map(s => s.split(',').map(Number))) })));
  const nconst = p => p.t.filter(e => e > 0).length;

  // the variable renamings that fix the key k (its stabiliser in the orbit's group), as in DSL.build
  function stabiliser(space, k) {
    const orb = space.orbits[k.o], out = [];
    for (const gp of orb.group) {
      const perm = k.t.map((_, i) => k.t[gp[i]]);
      const c = C.canon(orb, perm);
      if (c.key !== k.key) continue;
      const sigma = new Map(); c.map.forEach((orig, j) => sigma.set(orig, -(j + 1)));
      if ([...sigma].some(([a, b]) => a !== b)) out.push(sigma);
    }
    return out;
  }
  const invariant = (space, val, stab) => stab.every(sg => C.patEq(space, { o: val.o, t: val.t.map(e => e < 0 ? sg.get(e) : e) }, val));

  // a member or rule line for the key k: variables get conditions against the declared atoms when exact = true
  function patLine(space, k, names, ids, exact) {
    const s = C.render(space, k, names);
    if (!exact) return s;
    const vars = k.t.filter(e => e < 0);
    const conds = []; for (const v of vars) for (const a of ids) conds.push(C.varName(v) + ' != ' + names[a - 1]);
    return conds.length ? s + ' | ' + conds.join(', ') : s;
  }

  // all points of W expressible with the atoms ids and the variables vars
  function candidates(space, W, ids, vars) {
    const pool = ids.concat(vars); const out = []; const seen = new Set();
    for (const orb of space.orbits) {
      if (orb.undef || orb.bot || orb.dim > pool.length) continue;
      const t = []; const used = new Set();
      const rec = () => {
        if (t.length === orb.dim) {
          const key = C.canonFixed(orb, t); if (seen.has(key)) return; seen.add(key);
          const p = { o: orb.index, t: t.slice() };
          if (C.setHas(space, W, p)) out.push(p);
          return;
        }
        for (const e of pool) { if (used.has(e)) continue; used.add(e); t.push(e); rec(); t.pop(); used.delete(e); }
      };
      rec();
    }
    return out;
  }

  function randomGenerator(rnd, space, P, src, tgt, label) {
    // src/tgt: {name, nparams, set (over params 1..n)} ; choose atoms and parameters
    const need = Math.max(src.nparams, tgt.nparams);
    const nU = Math.max(need, 1 + Math.floor(rnd() * P.maxSupport));
    const ids = [...Array(nU).keys()].map(i => i + 1);
    const sArgs = shuffle(rnd, ids).slice(0, src.nparams), tArgs = shuffle(rnd, ids).slice(0, tgt.nparams);
    const S = C.renameFun(space, src.set, new Map(sArgs.map((a, i) => [i + 1, a])));
    const T = C.renameFun(space, tgt.set, new Map(tArgs.map((a, i) => [i + 1, a])));
    const pId = weighted(rnd, [[0.75, 2], [0.5, 2], [0.25, 1], [0, 1]]);
    const pKeep = weighted(rnd, [[0.8, 2], [0.5, 2], [0.2, 1]]);
    const lines = [];
    for (const k of C.enumKeys(space, ids)) {
      if (k.o === space.UNDEF || !C.setHas(space, S, k)) continue;
      const vars = k.t.filter(e => e < 0);
      let val = null;
      const stab = stabiliser(space, k);
      if (C.setHas(space, T, k) && rnd() < pId) val = k;
      else {
        const cands = candidates(space, T, ids, vars);
        if (!cands.length) return null;
        const keep = cands.filter(c => vars.every(v => c.t.includes(v)));
        for (let tries = 0; tries < 10 && val === null; tries++) {
          const v = (keep.length && rnd() < pKeep) ? pick(rnd, keep) : pick(rnd, cands);
          if (invariant(space, v, stab)) val = v;
        }
        if (val === null) { if (C.setHas(space, T, k)) val = k; else return null; }
      }
      lines.push({ n: nconst(k), s: '  ' + C.render(space, k, ATOM_NAMES) + ' -> ' + C.render(space, val, ATOM_NAMES) });
    }
    lines.sort((a, b) => b.n - a.n); // the more specific rules first: a variable matches any atom
    const sub = as => as.length ? '_{' + as.map(a => ATOM_NAMES[a - 1]).join(', ') + '}' : '';
    const head = `generator ${label}${sub(ids)}` + (P.category ? ` : ${src.name}${sub(sArgs)} -> ${tgt.name}${sub(tArgs)}` : '') + ' =';
    return head + '\n' + lines.map(l => l.s).join('\n');
  }

  function randomExample(seed, params) {
    const P = Object.assign({ maxOrbits: 3, minDim: 2, maxDim: 2, maxGens: 2, maxSupport: 2, category: false, maxObjects: 2, tlFreeGens: true }, params || {});
    if (params && params.pumpFreeGens !== undefined && params.tlFreeGens === undefined) P.tlFreeGens = params.pumpFreeGens;
    P.minDim = Math.min(P.minDim, P.maxDim);
    const rnd = mulberry32(seed);
    const orbits = randomSpaceSpec(rnd, P);
    const space = toSpace(orbits);
    let objs, objText = '';
    if (!P.category) objs = [{ name: 'Q', nparams: 0, set: C.setAll(space) }];
    else {
      objs = [];
      const nObj = 1 + Math.floor(rnd() * P.maxObjects);
      for (let i = 0; i < nObj; i++) {
        const np = rnd() < 0.55 ? 1 : 0;
        const pids = [...Array(np).keys()].map(j => j + 1);
        const keys = C.enumKeys(space, pids).filter(k => k.o !== space.UNDEF && !space.orbits[k.o].bot);
        let chosen = keys.filter(() => rnd() < 0.7);
        if (!chosen.some(k => k.t.some(e => e < 0))) { const big = keys.filter(k => k.t.some(e => e < 0)); if (big.length) chosen.push(pick(rnd, big)); }
        if (!chosen.length) chosen = [pick(rnd, keys)];
        const ks = new Set(chosen.map(k => k.key));
        const set = C.setFromPred(space, pids, k => ks.has(k.key));
        const pnames = ['a'];
        objText += `object ${OBJ_NAMES[i]}${np ? '_{a}' : ''} =\n` + chosen.map((k, j) => '  ' + (j ? '| ' : '') + patLine(space, k, pnames, pids, true)).join('\n') + '\n';
        objs.push({ name: OBJ_NAMES[i], nparams: np, set });
      }
    }
    const nGens = 1 + Math.floor(rnd() * P.maxGens);
    const gens = [];
    for (let i = 0; i < nGens; i++) {
      const src = pick(rnd, objs), tgt = P.category && rnd() < 0.5 ? pick(rnd, objs) : src;
      const g = randomGenerator(rnd, space, P, src, tgt, 'g' + (i + 1));
      if (!g) return { seed, error: 'no admissible value in the target' };
      gens.push(g);
    }
    const dsl = `# random ${P.category ? 'category' : 'monoid'}, seed ${seed}\n` + spaceDSL(orbits) + '\n' + (objText ? '\n' + objText : '') + '\n' + gens.join('\n\n') + '\n';
    let built;
    try { built = D.build(D.parse(dsl)); } catch (e) { return { seed, dsl, error: String(e.message || e) }; }
    const trivial = built.gens.every(g => C.isFiniteImage(built.space, g.m.f) || C.isIdentityMorph(built.space, g.m));
    let genTL = false, genExile = false;
    if (P.tlFreeGens || P.exileFreeGens) {
      // each generator that is an endomorphism
      const { O, N } = lazy();
      const R = O.makeRegistry(built.space);
      for (const g of built.gens) {
        const src = O.typeOf(R, { shape: 'base', W: C.objLast(g.m.src) }), tgt = O.typeOf(R, { shape: 'base', W: C.objLast(g.m.tgt) });
        const m = O.mk(R, g.m.f, src, tgt);
        if (!O.isLoop(m)) continue;
        if (P.exileFreeGens && N.isExileSearch(R, m)) genExile = true;
        if (P.tlFreeGens) { const r = N.isTrapSearch(R, m); if (r.trap || r.leak) genTL = true; }
        if (genTL || genExile) break;
      }
    }
    return { seed, dsl, built, trivial, genTL, genPump: genTL, genExile };
  }

  return { mulberry32, randomExample };
})();
if (typeof module !== 'undefined') module.exports = Random;

