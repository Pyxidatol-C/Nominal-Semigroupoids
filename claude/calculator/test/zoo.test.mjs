// test/zoo.test.mjs — the languages of src/zoo.js.  Every automaton is compared with a literal definition of its
// language, written here without looking at states, on all short words and on random longer ones; and the definition
// that Zoo.compile writes is compared with the automaton, state by state (src/concrete.js evaluates it).
//   node --test test/zoo.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DSL, Concrete as K, tryRequire } from './load.mjs';
const Zoo = tryRequire('zoo.js');

// ---------------------------------------------------------------- literal definitions
// a word: a list of letters {l: the index of the generator, t: its atoms}
const str = w => w.map(x => x.t[0]).join('');                 // over the alphabet 𝔸: a string
const pre = w => Array.from({ length: w.length + 1 }, (_, i) => w.slice(0, i));
const count = (w, a) => w.split(a).length - 1;
const arcs = w => { const r = [], o = {}; [...w].forEach((a, i) => { if (a in o) { r.push([o[a], i]); delete o[a]; } else o[a] = i; }); return { r, open: Object.keys(o).length }; };
const mostOpen = w => Math.max(...pre(w).map(p => arcs(p).open));
const pairs = (r, f) => r.flatMap(p => r.filter(q => p[0] < q[0] && f(p, q))).length;
const cross = (p, q) => q[0] < p[1] && p[1] < q[1], nest = (p, q) => q[1] < p[1];
const hats = w => { const hook = {}; let hand = '*', most = 0; for (const a of w) { const h = a in hook ? hook[a] : a; hook[a] = hand; hand = h; most = Math.max(most, Object.keys(hook).filter(x => hook[x] !== x).length); } return { hand, most }; };
const cancelled = w => { for (;;) { const v = w.replace(/(.)\1/, ''); if (v === w) return w; w = v; } };
// misses, from the times of the last requests (and not from a list as in zoo.js)
const misses = (w, k, lru) => { const at = new Map(); let n = 0; [...w].forEach((a, i) => { if (!at.has(a)) { n++; if (at.size === k) { const by = [...at].sort((x, y) => x[1] - y[1]); at.delete((lru ? by[0] : by[by.length - 1])[0]); } } at.set(a, i); }); return n; };
const factors = w => { const f = []; for (let i = 0; i < w.length; i++) for (let j = i + 1; j <= w.length; j++) f.push(w.slice(i, j)); return f; };
const ahead = (u, a) => 2 * count(u, a) - u.length;
const club = w => { const wait = []; let most = 0; for (const a of w) { const i = wait.findIndex(b => b !== a); if (i < 0) wait.push(a); else wait.splice(i, 1); most = Math.max(most, wait.length); } return { left: wait.length, most }; };
const fewest = (w, k) => { const best = [0]; for (let j = 1; j <= w.length; j++) best[j] = Math.min(...Array.from({ length: j }, (_, i) => new Set(w.slice(i, j)).size <= k ? best[i] + 1 : Infinity)); return best[w.length]; };
const D = w => [...w].filter((a, i) => i && w[i - 1] === a).join('');
const klin = w => {   // w = v a b b u with u nonempty, u ends with a, and b u without equal neighbours
  for (let i = 1; i + 2 < w.length; i++) { const u = w.slice(i + 2); if (w[i] === w[i + 1] && u[u.length - 1] === w[i - 1] && D(w[i] + u) === '') return true; }
  return false;
};
// T ::= λa. T | A A … A, and A ::= a | (T); every name in the scope of a binder; the most binders and brackets open at once
function term(w, twin) {
  let i = 0, most = 0; const bad = () => { throw 0; };
  const T = (scope, open) => {
    most = Math.max(most, open);
    if (i < w.length && w[i].l === 0) { const a = w[i++].t[0]; if (twin && scope.includes(a)) bad(); T([...scope, a], open + 1); return; }
    let n = 0;
    for (; i < w.length; n++) {
      if (w[i].l === 1) { if (!scope.includes(w[i++].t[0])) bad(); }
      else if (w[i].l === 2) { i++; T(scope, open + 1); if (i >= w.length || w[i].l !== 3) bad(); i++; }
      else break;
    }
    if (!n) bad();
  };
  try { T([], 0); return i === w.length ? most : Infinity; } catch (e) { return Infinity; }
}
const sidesOf = t => [[t[0], t[1]], [t[0], t[2]], [t[1], t[2]]].map(e => e.slice().sort().join(''));
function surface(w) {   // the free sides at the end and at most, and the number of pieces
  const free = new Map(), up = w.map((_, i) => i), find = i => up[i] === i ? i : find(up[i]); let most = 0;
  w.forEach((x, i) => { for (const e of sidesOf(x.t)) if (free.has(e)) { up[find(i)] = find(free.get(e)); free.delete(e); } else free.set(e, i); most = Math.max(most, free.size); });
  return { left: free.size, most, pieces: new Set(w.map((_, i) => find(i))).size };
}
const connected = (V, E) => { if (!V.length) return true; const seen = [V[0]]; for (const v of seen) for (const e of E) if (e.includes(v)) for (const u of e) if (V.includes(u) && !seen.includes(u)) seen.push(u); return seen.length === V.length; };
function network(w, k, router) {
  let E = [];
  for (const x of w) {
    if (x.l === 0) E.push(x.t);
    else if (x.l === 1) { const i = E.findIndex(e => x.t.every(a => e.includes(a))); if (i < 0) return false; E.splice(i, 1); }
    else {
      const Vx = [...new Set(E.flat())];
      if (!connected(Vx, E)) return false;
      if (router ? !Vx.every(r => connected(Vx.filter(v => v !== r), E.filter(e => !e.includes(r)))) : !E.every((_, i) => connected(Vx, E.filter((_, j) => j !== i)))) return false;
    }
    if (E.length > k) return false;
  }
  return true;
}
const place = w => { const p = {}; for (const x of w) p[x.t[0]] = (p[x.t[0]] || 0) + (x.l ? -1 : 1); return Object.values(p).filter(Boolean); };
function taxis(w, k, last) {   // every taxi: where it started, where it is, when it arrived there
  const all = [];
  w.forEach((x, i) => {
    const [a, b] = x.t, here = all.filter(t => t.at === a).sort((s, t) => s.since - t.since);
    let t = last ? here[here.length - 1] : here[0];
    if (!t) { t = { home: a }; all.push(t); }
    t.at = b; t.since = i;
  });
  return all.length <= k && all.every(t => t.at === t.home);
}
const cover = (w, k) => { const V = [...new Set(w.flatMap(x => x.t))]; const go = (S, i) => w.every(x => x.t.some(a => S.includes(a))) || (S.length < k && V.slice(i).some((v, j) => go([...S, v], i + j + 1))); return go([], 0); };
const LIT = {
  ends: { good: w => w !== '' && w[0] === w[w.length - 1], bad: w => w.slice(1).includes(w[0]) },
  hats: { good: (w, k) => hats(w).hand === '*' && hats(w).most <= k, bad: w => hats(w).hand === '*' },
  crossings: { good: (w, k) => !arcs(w).open && mostOpen(w) <= k && pairs(arcs(w).r, cross) % 2 === 0, bad: (w, k) => !arcs(w).open && mostOpen(w) <= k && pairs(arcs(w).r, nest) % 2 === 0 },
  tunnel: { good: (w, k) => !arcs(w).open && mostOpen(w) <= k && !pairs(arcs(w).r, nest), bad: (w, k) => !arcs(w).open && mostOpen(w) <= k && !pairs(arcs(w).r, cross) },
  cache: { good: (w, k) => misses(w, k, true) % 2 === 0, bad: (w, k) => misses(w, k, false) % 2 === 0 },
  lead: { good: (w, k) => factors(w).every(u => [...u].every(a => ahead(u, a) <= k)), bad: (w, k) => factors(w).every(u => ahead(u, w[0]) <= k) },
  majority: { good: (w, k) => club(w).left === 0 && club(w).most <= k, bad: w => w === '' || count(w, w[0]) % 2 === 0 },
  pieces: { good: (w, k) => fewest(w, k) % 2 === 0, bad: (w, k) => { const f = [...new Set(w)].slice(0, k); return [...w].filter(a => !f.includes(a)).length % 2 === 0; } },
  cancel: { good: (w, k) => cancelled(w) === '' && pre(w).every(p => cancelled(p).length <= k), bad: w => /^(.)((.)\3)*\1$/.test(w) && !w.slice(1, -1).includes(w[0]) },
  meeting: { good: w => { const f = factors(w).filter(u => u.length === 2); return f.every(u => f.every(v => [...u].some(a => v.includes(a)))); } },
  klin: { good: klin },
  stutters: { good: (w, k) => { for (let i = 0; i < k; i++) w = D(w); return w === ''; }, bad: w => w === '' || !w.slice(1).includes(w[0]) },
  lambda: { good: (w, k) => term(w, false) <= k, bad: (w, k) => term(w, true) <= k },
  surfaces: { good: (w, k) => { const s = surface(w); return !s.left && s.most <= k; }, bad: (w, k) => { const s = surface(w); return !s.left && s.most <= k && s.pieces <= 1; } },
  networks: { good: (w, k) => network(w, k, false), bad: (w, k) => network(w, k, true) },
  grid: { good: (w, k) => !place(w).length && pre(w).every(p => place(p).reduce((s, x) => s + Math.abs(x), 0) <= k), bad: (w, k) => !place(w).length && pre(w).every(p => Math.hypot(...place(p)) <= k + 1e-9) },
  taxis: { good: (w, k) => taxis(w, k, true), bad: (w, k) => taxis(w, k, false) },
  covers: { good: cover },
};

// ---------------------------------------------------------------- the comparison
const rnd = (s => () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648)(11);
const MAXK = { surfaces: 4, grid: 3, taxis: 2, covers: 2 };
for (const L of Zoo.languages) test(L.n + '. ' + L.name, () => {
  const plain = L.good(L.k ? L.k[0] : 0).letters.length === 1 && L.good(L.k ? L.k[0] : 0).letters[0].arity === 1, notes = [];
  assert.deepEqual(Object.keys(LIT[L.id]), ['good', 'bad'].filter(v => L[v]), L.id + ': a definition for each automaton');
  for (const v of ['good', 'bad']) {
    if (!L[v]) continue;
    const ks = L.k && L[v].length ? Array.from({ length: L.k[1] - L.k[0] + 1 }, (_, i) => L.k[0] + i) : [L.k ? L.k[2] : 0];
    for (const k of ks) {
      const A = L[v](k), inL = LIT[L.id][v], at = 'abcdef';
      // the definition as the page runs it (left out where there are too many orbits of states)
      let C = null, orbit = new Map();
      if (k <= (MAXK[L.id] || 9)) try { const c = Zoo.compile(A, 400); C = K.load(DSL.parse(c.dsl)); c.orbits.forEach(o => orbit.set(o.key, o)); } catch (e) { if (!/more than/.test(e.message)) throw e; }
      const num = a => a.charCodeAt(0) - 96;
      const pt = s => { const c = s === null ? { key: 'dead', t: [] } : Zoo.canon(A, s), o = orbit.get(c.key); return K.ptKey(K.point(C, o.name, c.t.map(num))); };
      let words = 0, members = 0;
      const look = (w, s, y) => {
        const want = !!inL(plain ? str(w) : w, k), got = s !== null && !!A.accept(s);
        words++; if (want) members++;
        const say = L.id + ' ' + v + ' ' + k + ': ' + (w.map(x => A.letters[x.l].name + ' ' + x.t.join('')).join(', ') || 'ε');
        assert.equal(got, want, say + ' is ' + (want ? '' : 'not ') + 'in the language; the state is ' + JSON.stringify(s));
        if (y) assert.equal(K.ptKey(y), pt(s), say + ': the definition goes elsewhere');
      };
      const step = (s, x) => { const n = s === null ? null : A.step(s, x.l, x.t); return n === null ? null : A.norm(n); };
      const go1 = (y, x) => y && K.evalLetter(C, { gen: x.l, atoms: x.t.map(num) }, y);
      const y0 = C && K.point(C, orbit.get(Zoo.canon(A, A.norm(A.start)).key).name, []);
      // all letters over the first n atoms
      const letters = n => A.letters.flatMap((l, li) => { let r = [[]]; for (let i = 0; i < l.arity; i++) r = r.flatMap(t => [...at.slice(0, n)].filter(a => !t.includes(a)).map(a => [...t, a])); return r.map(t => ({ l: li, t })); });
      const S = letters(plain ? 4 : A.letters[0].arity === 3 ? 4 : 3), depth = Math.floor(Math.log(plain ? 6000 : 3000) / Math.log(S.length));
      (function all(w, s, y) { look(w, s, y); if (w.length < depth) for (const x of S) all([...w, x], step(s, x), go1(y, x)); })([], A.norm(A.start), y0);
      // random words, which prefer letters that do not lead to the dead state
      const S5 = letters(plain ? 5 : L.id === 'covers' ? 6 : 4);
      for (let i = 0; i < 250; i++) {
        let w = [], s = A.norm(A.start), y = y0;
        const care = rnd() < 0.8 ? 6 : 1;
        for (let n = 4 + Math.floor(rnd() * 9); n > 0; n--) {
          let x; for (let t = 0; t < care; t++) { x = S5[Math.floor(rnd() * S5.length)]; if (step(s, x) !== null) break; }
          w = [...w, x]; s = step(s, x); y = go1(y, x); look(w, s, y);
        }
      }
      assert.ok(members > 1 && members < words, L.id + ' ' + v + ' ' + k + ': ' + members + ' members of ' + words);
      notes.push(v + (L.k && L[v].length ? k : '') + ' ' + members + '/' + words + (C ? '' : ' (automaton only)'));
    }
  }
  console.log('# ' + L.id + ': ' + notes.join(', '));
});
