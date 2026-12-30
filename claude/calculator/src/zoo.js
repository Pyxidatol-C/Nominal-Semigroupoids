// ============================================================================
//  zoo.js — the languages of Zoo.tex (experiment/good-languages), each with its bad twin and, where the language has
//  one, its bound k.  An automaton is given by its step function on concrete states; Zoo.compile explores the states
//  up to renaming atoms and writes the definition that the page runs: one orbit line for each orbit of states, with
//  its symmetry group, and one generator for each kind of letter.
//
//  A state is plain data (nested arrays) in which the strings are the atoms and nothing else is a string.
//  norm(state) brings its unordered parts into a fixed order, so that equal states are equal as data.
//  null is the dead state.
//  mark: the words in which the definitions of the language and its twin differ (null: none).
//  In the sentences, _…_ is what is set as letters and words are.
//  words: some words, in the notation of `read`; `examples` finds out which of them are in the language, and in its twin.
//  known: the answers for each k from the least one on, a number of orbits, or minus the length of the first exile; they
//  are measured (test/zoo-answers.test.mjs), and each takes the naive saturation less than about 3 s. No entry: longer.
// ============================================================================
const Zoo = (() => {
  'use strict';

  // ---------------------------------------------------------------- states up to renaming
  const isAtom = x => typeof x === 'string';
  const rename = (s, f) => isAtom(s) ? f(s) : Array.isArray(s) ? s.map(x => rename(x, f)) : s;
  function atomsOf(s, out = []) {
    if (isAtom(s)) { if (!out.includes(s)) out.push(s); } else if (Array.isArray(s)) for (const x of s) atomsOf(x, out);
    return out;
  }
  const V = Array.from({ length: 12 }, (_, i) => String.fromCharCode(65 + i));   // the atoms of a representative: A, B, …
  function* perms(n, used = [], at = 0) {
    if (at === n) { yield used.slice(); return; }
    for (let i = 0; i < n; i++) if (!used.includes(i)) { used[at] = i; yield* perms(n, used, at + 1); used.length = at; }
  }
  // the least representative of the orbit of s, and the atoms t with s = rep(V[i] -> t[i])
  function canon(A, s) {
    const at = atomsOf(s), d = at.length;
    if (d > 6) throw new Error('more than 6 atoms in a state');
    let best = null, bestT = null, bestS = null;
    for (const p of perms(d)) {               // the atom at[p[i]] becomes V[i]
      const m = new Map(p.map((j, i) => [at[j], V[i]]));
      const r = A.norm(rename(s, a => m.get(a))), key = JSON.stringify(r);
      if (best === null || key < best) { best = key; bestS = r; bestT = p.map(j => at[j]); }
    }
    return { key: best, rep: bestS, t: bestT };
  }
  // the permutations p of 0..d-1 with rep(V[i] -> V[p[i]]) = rep
  function symmetries(A, rep, d) {
    const key = JSON.stringify(rep), out = [];
    for (const p of perms(d)) if (JSON.stringify(A.norm(rename(rep, a => V[p[V.indexOf(a)]]))) === key) out.push(p);
    return out;
  }
  // a few permutations that generate the group
  function generators(group, d) {
    const id = [...Array(d).keys()], k = p => p.join(), has = new Set([k(id)]), gens = [];
    for (const g of group) {
      if (has.has(k(g))) continue;
      gens.push(g);
      const todo = [...has].map(x => x ? x.split(',').map(Number) : []);
      while (todo.length) { const x = todo.pop(); for (const h of gens) { const y = x.map(i => h[i]); if (!has.has(k(y))) { has.add(k(y)); todo.push(y); } } }
    }
    return gens;
  }

  // ---------------------------------------------------------------- from an automaton to a definition
  const LET = ['a', 'b', 'c'], VAR = ['x', 'y', 'z', 'u', 'v', 'w', 's', 't'];
  // the ways the letters' atoms can meet the d atoms of a state: at[i] is the index of the letter's atom at position i,
  // or -1; the ones with the most coincidences first
  function meetings(m, d) {
    const out = [];
    (function go(i, at, used) {
      if (i === d) { out.push(at.slice()); return; }
      for (let j = 0; j < m; j++) if (!used.has(j)) { used.add(j); at.push(j); go(i + 1, at, used); at.pop(); used.delete(j); }
      at.push(-1); go(i + 1, at, used); at.pop();
    })(0, [], new Set());
    const n = at => at.filter(x => x >= 0).length;
    return out.sort((x, y) => n(y) - n(x));
  }
  // A: {start, letters: [{name, arity}], step(state, letter index, atoms), norm, name(state)}
  // -> {orbits: [{name, dim, rep, group, dead}], edges: [{from, letter, at, to, t}], dsl}
  function compile(A, limit = 400) {   // (6 atoms at most: the symmetries are found by trying all permutations)
    const orbits = [], byKey = new Map(), edges = [];
    const add = s => {
      const c = s === null ? { key: 'dead', rep: null, t: [] } : canon(A, s);
      if (!byKey.has(c.key)) {
        if (orbits.length >= limit) throw new Error('more than ' + limit + ' orbits of states');
        const d = c.t.length;
        let name = s === null ? 'Dead' : A.name(c.rep);
        if (orbits.some(o => o.name === name)) { let i = 2; while (orbits.some(o => o.name === name + 'v' + i)) i++; name += 'v' + i; }
        byKey.set(c.key, orbits.length);
        orbits.push({ name, key: c.key, dim: d, rep: c.rep, group: s === null ? [[]] : symmetries(A, c.rep, d), dead: s === null, accept: s !== null && !!A.accept(c.rep) });
      }
      return { to: byKey.get(c.key), t: c.t };
    };
    add(A.norm(A.start));
    for (let i = 0; i < orbits.length; i++) {
      const o = orbits[i];
      if (o.dead) continue;
      A.letters.forEach((L, li) => {
        const seen = new Set();
        for (const at of meetings(L.arity, o.dim)) {
          // one of the meetings that the symmetries of the state exchange
          const least = o.group.map(p => p.map(j => at[j]).join()).sort()[0];
          if (seen.has(least)) continue;
          seen.add(least);
          const s = A.norm(rename(o.rep, a => { const j = V.indexOf(a); return at[j] >= 0 ? LET[at[j]] : VAR[j]; }));
          const y = A.step(s, li, LET.slice(0, L.arity)), r = add(y === null ? null : A.norm(y));
          edges.push({ from: i, letter: li, at, to: r.to, t: r.t });
        }
      });
    }
    // the dead state last
    const order = orbits.map((_, i) => i).sort((x, y) => orbits[x].dead - orbits[y].dead), pos = order.map((_, i) => order.indexOf(i));
    const O = order.map(i => orbits[i]);
    for (const e of edges) { e.from = pos[e.from]; e.to = pos[e.to]; }
    return { orbits: O, edges, dsl: write(A, O, edges) };
  }
  const pat = (o, t) => o.name + (t.length ? '(' + t.join(', ') + ')' : '');
  const same = (o, t, u) => o.group.some(p => p.every((j, i) => t[j] === u[i]));
  function write(A, orbits, edges) {
    const w = Math.max(...orbits.map(o => o.name.length));
    const lines = orbits.map(o => {
      const d = o.dim, full = o.group.length === [1, 1, 2, 6, 24, 120, 720][d];
      const g = o.group.length <= 1 ? '' : full ? ' sym' : ' gens ' + generators(o.group, d).map(p => p.join(',')).join('; ');
      const c = A.comment && !o.dead ? A.comment(A.norm(rename(o.rep, a => VAR[V.indexOf(a)]))) : '';
      return 'orbit ' + o.name + ' ' + d + g + (c ? '   # ' + c : '');
    });
    A.letters.forEach((L, li) => {
      lines.push('generator ' + L.name + (L.arity ? '_{' + LET.slice(0, L.arity).join(', ') + '}' : '') + ' : Q -> Q =');
      let any = false;
      orbits.forEach((o, i) => {
        const E = edges.filter(e => e.from === i && e.letter === li).map(e => ({ at: e.at, to: orbits[e.to], t: e.t, l: e.at.map((j, x) => j >= 0 ? LET[j] : VAR[x]), e }));
        // from the most general to the most special: a rule is needed if the more general ones say something else
        const keep = [];
        for (const e of E.slice().reverse()) {
          // what the rules kept so far do here: the first that applies is the last one kept.  A symmetric state may
          // match it in several ways; the rule e is only left out if all of them agree with it
          let said = null, by = null;
          for (const f of keep.slice().reverse()) {
            const ps = o.group.filter(p => f.at.every((j, x) => j < 0 || j === e.at[p[x]]));   // f's pattern on the point e.l
            if (!ps.length) continue;
            by = f; said = ps.map(p => { const m = new Map(f.l.map((v, x) => [v, e.l[p[x]]])); return { to: f.to, t: f.t.map(v => m.has(v) ? m.get(v) : v) }; });
            break;
          }
          if (!said) said = [{ to: o, t: e.l }];   // no rule: fixed
          if (said.every(r => r.to === e.to && new Set(r.t).size === r.t.length && same(e.to, e.t, r.t))) { e.by = by; continue; }
          keep.push(e);
        }
        for (const e of keep.reverse()) { any = true; e.line = lines.push('  ' + pat(o, e.l) + ' -> ' + pat(e.to, e.t)); }
        for (const e of E) e.e.line = e.line || (e.by ? e.by.line : 0);   // the line of the edge's rule (0: none, the point is fixed)
      });
      if (!any) lines.push('  ' + pat(orbits[0], VAR.slice(0, orbits[0].dim)) + ' -> ' + pat(orbits[0], VAR.slice(0, orbits[0].dim)));
    });
    return lines.join('\n') + '\n';
  }

  // ---------------------------------------------------------------- the languages
  const NUM = ['Empty', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'];
  const id = s => s, read = [{ name: 'read', arity: 1 }];
  const sorted = l => l.slice().sort((x, y) => JSON.stringify(x) < JSON.stringify(y) ? -1 : 1);
  const oddPerm = l => l.reduce((n, x, i) => n + l.slice(i + 1).filter(y => y < x).length, 0) % 2;
  const auto = o => Object.assign({ letters: read, norm: id, accept: () => true }, o);

  const stackName = (s, odd) => NUM[s.length] || 'S' + s.length;
  // equality pattern of a list of atoms, as letters: [x, y, x] -> Aba
  const shape = l => { const a = atomsOf(l), w = l.map(x => String.fromCharCode(97 + a.indexOf(x))).join(''); return w ? w[0].toUpperCase() + w.slice(1) : 'Empty'; };

  const cache = (k, lru) => auto({
    start: [0, []],
    step: ([odd, c], _, [a]) => {
      if (c.includes(a)) return [odd, [a, ...c.filter(x => x !== a)]];
      const rest = c.length < k ? c : lru ? c.slice(0, -1) : c.slice(1);
      return [1 - odd, [a, ...rest]];
    },
    accept: ([odd]) => !odd,
    name: ([odd, c]) => c.length === k ? (odd ? 'Odd' : 'Even') : NUM[c.length],
  });

  const L = [
    { id: 'ends', mark: ['the last', 'again'], n: 1, name: 'Both ends', known: { good: [3], bad: [-1] }, word: () => 'abac',
      text: 'The first letter equals the last.',
      twin: 'The first letter occurs again.',
      words: () => 'a, aba, abca, ab, abac, abcb',
      why: 'A monoid: the first and the last letter.',
      swaps: 'c · b₁ ⋯ bₙ',
      good: () => auto({ start: [], step: (s, _, [a]) => s.length ? [s[0], s[0] === a ? 1 : 0] : [a, 1], accept: s => s[1] === 1, name: s => s.length ? (s[1] ? 'Yes' : 'No') : 'Start' }),
      bad: () => auto({ start: [], step: (s, _, [a]) => !s.length ? [a] : s[0] === 1 || s[0] === a ? [1] : s, accept: s => s[0] === 1, name: s => !s.length ? 'Start' : s[0] === 1 ? 'Seen' : 'Wait' }) },
    { id: 'hats', mark: ['never more than', 'any number of'], n: 2, name: 'Hats', known: { good: [9, 119], bad: [-1] }, word: k => ['a', 'aba', 'abca', 'abcda'][k - 1], k: [1, 4, 2],
      text: k => `In my hand is a hat _*_, and on every hook _a_ hangs a hat _a_. The letter _a_ swaps the hat in my hand with the one on hook _a_. At the end, _*_ is in my hand again, and never more than ${k} hook${k > 1 ? 's have' : ' has'} a wrong hat (on hook _a_: any hat but _a_).`,
      twin: 'The same, but any number of hooks may have a wrong hat.',
      words: k => ['aa, aabb, a, ab, aba, abba', 'aa, aba, abba, ab, abab, abca', 'aba, abca, abcba, ab, abcb, abcda', 'abca, abcda, abcdcba, abc, abcdb, abcdea'][k - 1],
      why: 'The states are permutations: a DOFA without exiles.',
      swaps: 'c · b₁ ⋯ bₙ · c',
      good: k => auto({
        start: [0, []],                      // the hat in my hand (0: mine), and the wrong hats [hook, hat]
        norm: ([h, w]) => [h, sorted(w)],
        step: ([h, w], _, [a]) => {
          const on = w.find(x => x[0] === a), rest = w.filter(x => x[0] !== a), hat = on ? on[1] : a;
          const n = h === a ? rest : [...rest, [a, h]];
          return n.length > k ? null : [hat, n];
        },
        accept: ([h]) => h === 0,
        name: ([h, w]) => {
          let len = 0; const left = new Map(w);
          for (let x = [...left].find(e => e[1] === 0); x; x = [...left].find(e => e[1] === x[0])) { len++; left.delete(x[0]); }
          const cyc = [];
          while (left.size) { let n = 0; for (let x = [...left.keys()][0]; left.has(x);) { const y = left.get(x); left.delete(x); x = y; n++; } cyc.push(n); }
          return (len || !cyc.length ? (len ? 'Out' + len : 'Home') : 'Back') + cyc.sort().map(n => 'C' + n).join('');
        },
      }),
      bad: () => auto({ start: [], step: (s, _, [a]) => !s.length ? [a] : s[0] === a ? [] : s, accept: s => !s.length, name: s => s.length ? 'Hook' : 'Hand' }) },
    { id: 'crossings', mark: ['crossings (as in _abab_)', 'nested pairs of arcs (as in _abba_)'], n: 3, name: 'Even crossings', known: { good: [9, 148], bad: [9, -4, -2, -2] }, word: k => k < 2 ? 'aba' : 'abab', k: [1, 4, 2], badFrom: 2,
      text: k => `Every letter occurs an even number of times. Join its first occurrence to the second by an arc, the third to the fourth, and so on. The number of crossings (as in _abab_) is even, and never more than ${k} ${k > 1 ? 'arcs are' : 'arc is'} open.`,
      twin: 'The same, but the number of nested pairs of arcs (as in _abba_) is even.',
      words: k => ['aa, aabb, a, aba, abab, abba', 'aabb, abba, abacbc, ab, abab, abccba', 'abba, abacbc, abcacb, abc, abab, abcabc', 'abba, abccba, abcdabcd, abc, abab, abcabc'][k - 1],
      why: 'Multiply the letters, with aa = 1 and ab = −ba: a DOFA without exiles.',
      swaps: 'c · b₁b₁ ⋯ bₙbₙ · c',
      good: k => auto({
        start: [0, []],
        norm: ([s, l]) => l.length < 2 ? [s, l] : [(s + oddPerm(l)) % 2, l.slice().sort()],
        step: ([s, l], _, [a]) => {
          const i = l.indexOf(a);
          if (i < 0) return l.length === k ? null : [s, [...l, a]];
          return [(s + l.length - 1 - i) % 2, l.filter(x => x !== a)];
        },
        accept: ([s, l]) => !s && !l.length,
        name: ([s, l]) => (l.length < 2 ? (s ? 'Minus' : 'Plus') : '') + (l.length ? NUM[l.length] : ''),
      }),
      bad: k => auto({
        start: [0, []],
        step: ([s, l], _, [a]) => {
          const i = l.indexOf(a);
          if (i < 0) return l.length === k ? null : [s, [...l, a]];
          return [(s + i) % 2, l.filter(x => x !== a)];
        },
        accept: ([s, l]) => !s && !l.length,
        name: ([s, l]) => (s ? 'Odd' : 'Even') + (l.length ? NUM[l.length] : ''),
      }) },
    { id: 'tunnel', mark: ['in the order in which they came', 'the car that came last leaves first'], n: 4, name: 'Tunnel', known: { good: [9, 120], bad: [9, 39, -2, -2] }, word: k => 'abcd'.slice(0, k), k: [1, 4, 2], badFrom: 3,
      text: k => `A letter that occurs for the first, third, … time is a car that enters a tunnel; for the second, fourth, … time, it leaves. The cars leave in the order in which they came. At the end, all have left, and there ${k > 1 ? 'are' : 'is'} never more than ${k} inside.`,
      twin: 'The same, but the car that came last leaves first.',
      words: k => ['aa, aabb, a, aba, abab, abba', 'aa, abab, abacbc, ab, abba, abcabc', 'abab, abcabc, abacbc, ab, abba, abccba', 'abab, abcabc, abcdabcd, ab, abba, abcddcba'][k - 1],
      why: k => `Single-use, with ${k} cop${k > 1 ? 'ies' : 'y'} of every car inside.`,
      swaps: 'ca · b₁b₁ ⋯ bₙbₙ · ac',
      good: k => auto({ start: [], step: (q, _, [a]) => { const i = q.indexOf(a); return i === 0 ? q.slice(1) : i > 0 || q.length === k ? null : [...q, a]; }, accept: q => !q.length, name: stackName }),
      bad: k => auto({ start: [], step: (q, _, [a]) => { const i = q.indexOf(a); return i >= 0 ? (i === q.length - 1 ? q.slice(0, -1) : null) : q.length === k ? null : [...q, a]; }, accept: q => !q.length, name: stackName }) },
    { id: 'cache', mark: ['least', 'most'], n: 5, name: 'Cache', known: { good: [5, 16, 72], bad: [5, -4, -2, -2] }, word: k => ['aba', 'abcb', 'abcdb', 'abcdeb'][k - 1], k: [1, 4, 2], badFrom: 2,
      text: k => `A cache has room for ${k} letter${k > 1 ? 's' : ''}. If we read a letter that is not there, then this is a miss: if the cache is full, then the least recently read letter in it is thrown out, and then the new one is put in. The number of misses is even.`,
      twin: 'The same, but the most recently read letter in it is thrown out.',
      words: k => ['ab, aabb, abab, a, aba, abc', 'ab, abab, abca, abc, abcb, abcab', 'ab, abcd, abcdc, abc, abcda, abcabc', 'ab, abcd, abcdea, abc, abcde, abcded'][k - 1],
      why: 'Single-use: a request is compared with the pages in this order, the most recent one first.',
      swaps: 'ca · b₁d₁a ⋯ bₙdₙa · c for k = 2', good: k => cache(k, true), bad: k => cache(k, false) },
    { id: 'lead', mark: ['every letter _a_', 'only for the first letter _a_ of the word'], n: 6, name: 'No one dominates', known: { good: [4, 29, 131, 566], bad: [-2, -3, -4, -5] }, word: k => ['abac', 'aabac', 'aaabac', 'aaaabac'][k - 1], k: [1, 4, 2],
      text: k => `For every factor _u_ of the word and every letter _a_, the number of _a_ in _u_ is at most ${k} more than the number of all other letters in _u_.${k > 1 ? '' : ' (So no two neighbours are equal.)'}`,
      twin: 'The same, but only for the first letter _a_ of the word.',
      words: k => ['ab, aba, abcab, aa, abb, abba', 'aab, aabb, abba, aaa, aabaa, abbb', 'aaab, aabaa, abbb, aaaa, aaabaa, abbbb', 'aaaab, aaabaa, abbbb, aaaaa, aaaabaa, abbbbb'][k - 1],
      why: k => `Single-use, with ${k} cop${k > 1 ? 'ies' : 'y'} of every letter that is in the lead.`,
      swaps: 'c · b₁ᵏ⁺¹ ⋯ bₙᵏ⁺¹',
      good: k => auto({
        start: [], norm: l => l.slice().sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)),
        step: (l, _, [a]) => {
          const x = l.find(e => e[0] === a), n = (x ? x[1] : 0) + 1;
          return n > k ? null : [...l.filter(e => e[0] !== a && e[1] > 1).map(([b, m]) => [b, m - 1]), [a, n]];
        },
        name: l => l.length ? 'Lead' + l.map(e => e[1]).join('and') : 'Start',
      }),
      bad: k => auto({
        start: [],
        step: (s, _, [a]) => { if (!s.length) return [a, 1]; const n = a === s[0] ? s[1] + 1 : Math.max(0, s[1] - 1); return n > k ? null : [s[0], n]; },
        name: s => s.length ? 'Lead' + s[1] : 'Start',
      }) },
    { id: 'majority', n: 7, name: 'Majority', known: { good: [11, 186, 2964], bad: [-1] }, word: k => k < 2 ? 'abca' : 'aabcaa', k: [1, 5, 2],
      text: k => `Read the word with a heap of equal letters, which is empty at first. If the heap has a letter other than the one that we read, then take one away; otherwise, put the one that we read on the heap. At the end, the heap is empty, and it never has more than ${k} letter${k > 1 ? 's' : ''}.`,
      twin: 'The first letter occurs an even number of times.',
      words: k => ['ab, abca, abac, a, aba, aabb', 'ab, aabc, abba, aab, aba, aaabbb', 'ab, aabc, aaabbb, aab, aba, aaaabbbb', 'ab, aabc, aaaabbbb, aab, aba, aaabb', 'ab, aabc, aaaabbbb, aab, aba, aaabb'][k - 1],
      why: k => `Single-use, with ${k} cop${k > 1 ? 'ies' : 'y'} of the team that waits.`,
      swaps: 'c · b₁ ⋯ bₙ',
      good: k => auto({
        start: [], step: (s, _, [a]) => !s.length ? [a, 1] : a === s[0] ? (s[1] === k ? null : [a, s[1] + 1]) : s[1] === 1 ? [] : [s[0], s[1] - 1],
        accept: s => !s.length, name: s => s.length ? NUM[s[1]] : 'Empty',
      }),
      bad: () => auto({ start: [], step: (s, _, [a]) => !s.length ? [a, 1] : a === s[0] ? [a, 1 - s[1]] : s, accept: s => !s.length || !s[1], name: s => s.length ? (s[1] ? 'Odd' : 'Even') : 'Start' }) },
    { id: 'pieces', n: 8, name: 'Fewest pieces', known: { good: [5, 48], bad: [-2, -2, -2, -2] }, word: k => ['abbca', 'abaccdab', 'abacdadb', 'abacdbeea'][k - 1], k: [1, 4, 2],
      text: k => `Cut the word into as few pieces as possible, each with at most ${k} distinct letter${k > 1 ? 's' : ''}, as in _${['aa|b', 'aba|cd', 'abca|de', 'abcda|ef'][k - 1]}_. The number of pieces is even.`,
      twin: k => k === 1 ? 'The letters different from the first one, taken together, occur an even number of times.' : `Take the first ${k} distinct letters of the word. All other letters, taken together, occur an even number of times.`,
      words: k => ['ab, aabb, abab, aa, abc, aba', 'abc, abcc, abccd, aba, abcde, aabb', 'abcd, abcadd, abcde, abca, abcdefg, aab', 'abcde, abcdeef, aabcdee, abcda, abcd, abcdefghi'][k - 1],
      why: k => 'Single-use: make every piece as long as possible, from left to right.',
      swaps: 'ac · b₁ ⋯ bₙ for k = 2',
      good: k => auto({
        start: [0, []], norm: ([p, l]) => [p, l.slice().sort()],
        step: ([p, l], _, [a]) => !l.length ? [1, [a]] : l.includes(a) ? [p, l] : l.length < k ? [p, [...l, a]] : [1 - p, [a]],
        accept: ([p]) => !p, name: ([p, l]) => l.length ? (p ? 'Odd' : 'Even') + NUM[l.length] : 'Start',
      }),
      bad: k => auto({
        start: [0, []], norm: ([p, l]) => [p, l.slice().sort()],
        step: ([p, l], _, [a]) => l.includes(a) ? [p, l] : l.length < k ? [p, [...l, a]] : [1 - p, l],
        accept: ([p]) => !p, name: ([p, l]) => l.length < k ? NUM[l.length] : p ? 'Odd' : 'Even',
      }) },
    { id: 'cancel', n: 9, name: 'Cancellation', known: { good: [9, 39, 252], bad: [-2] }, word: k => k < 2 ? 'aab' : k < 3 ? 'abbcc' : 'abccbd', k: [1, 4, 3],
      text: k => `Delete two equal neighbours again and again, as in _abba → aa → ε_. This deletes the whole word, and all but at most ${k} letter${k > 1 ? 's' : ''} of any prefix.`,
      twin: 'All words _a b₁b₁ ⋯ bₙbₙ a_, where _n ≥ 0_ and _a ≠ b₁, …, bₙ_.',
      words: k => ['aa, aabb, a, aab, abab, abba', 'aabb, abba, abbcca, ab, abab, abccba', 'aabb, abba, abccba, ab, abab, abcddcba', 'abba, abccba, abcddcba, ab, abab, abcdeedcba'][k - 1],
      why: 'A monoid: the end, the centre and the diameter of a walk in a tree.',
      swaps: 'c · b₁b₁ ⋯ bₙbₙ · c',
      good: k => auto({ start: [], step: (s, _, [a]) => s.length && s[s.length - 1] === a ? s.slice(0, -1) : s.length === k ? null : [...s, a], accept: s => !s.length, name: s => shape(s) }),
      bad: () => auto({ start: [], step: (s, _, [a]) => !s.length ? [a] : s[0] === 1 ? null : s.length === 2 ? (a === s[1] ? [s[0]] : null) : a === s[0] ? [1] : [s[0], a], accept: s => s[0] === 1,
        name: s => !s.length ? 'Start' : s[0] === 1 ? 'Done' : s.length === 1 ? 'Wait' : 'Pair' }) },
    { id: 'meeting', n: 10, name: 'Meeting', known: { good: [16], bad: [] }, word: () => 'abbcba',
      text: 'Any two factors of length 2 have a letter in common, as _ab_ and _bc_.',
      twin: 'No letter occurs twice.',
      words: () => 'abc, abcab, abacad, abcd, abacdc, aabc',
      why: 'A monoid: the sets of at most two atoms that meet all these factors, and the first and the last letter.',
      swaps: 'c · b₁ ⋯ bₙ',
      member: w => new Set(w.map(x => x.t[0])).size === w.length,   // the twin has no automaton
      // [0]: start; [1, x]: only x so far, once; [2, x, y]: an edge, at y; [3, x, y, z]: a path, at z; [4, ...]: a triangle, at the first;
      // [5, x, y, z]: a path, at its middle x; [6, x]: a star, at its centre; [7, x, y]: a star with centre x, at the leaf y
      good: () => auto({
        start: [0], norm: s => s[0] === 4 || s[0] === 5 ? [s[0], s[1], ...s.slice(2).sort()] : s,
        step: (s, _, [a]) => {
          const [t, x, y, z] = s;
          if (t === 0) return [1, a];
          if (t === 1) return a === x ? [6, x] : [2, x, a];
          if (t === 2) return a === y ? [6, y] : a === x ? [2, y, x] : [3, x, y, a];
          if (t === 3) return a === y ? [5, y, x, z] : a === x ? [4, x, y, z] : null;
          if (t === 4) return a === y ? [4, y, x, z] : a === z ? [4, z, x, y] : null;
          if (t === 5) return a === x ? [6, x] : a === y ? [3, z, x, y] : a === z ? [3, y, x, z] : [7, x, a];
          if (t === 6) return a === x ? s : [7, x, a];
          return a === x ? [6, x] : null;
        },
        name: s => ['Start', 'Dot', 'Edge', 'Path', 'Triangle', 'Middle', 'Centre', 'Leaf'][s[0]],
      }) },
    { id: 'klin', mark: ['its last double letter', 'any of its double letters'], n: 11, name: 'Klin’s example', known: { good: [12], bad: [] }, word: () => 'abacca',
      text: 'The word is _v a bb u_, where _bb_ is its last double letter, and _u_ ends with _a_ (maybe _a = b_).',
      twin: 'The same, but _bb_ may be any of its double letters.',
      words: () => 'abba, abbca, ccabba, abb, abbc, abbcca',
      why: 'A monoid: the first letter, the last two, and where the letter before the last double letter comes from.',
      swaps: 'c · b₁dd ⋯ bₙdd · c',
      member: w => { const l = w.map(x => x.t[0]), e = l.length - 1; for (let i = 1; i + 1 < e; i++) if (l[i] === l[i + 1] && l[i - 1] === l[e]) return true; return false; },   // the twin has no automaton
      // the letter before the last double letter (0: none), whether the last two letters are equal, the last letter
      good: () => auto({
        start: [0, 0, 0, 0],                 // the letter before the last one, the last one, p, only one letter so far
        step: ([m, l, p], _, [a]) => l === 0 ? [0, a, 0] : a === l ? [a, a, m] : [l, a, p],
        accept: ([m, l, p]) => l !== 0 && m !== l && p === l,
        name: s => 'S' + atomsOf(s).length,
      }) },
    { id: 'stutters', n: 12, name: 'Stutters', known: { good: [4, 19, 222], bad: [-1] }, word: k => ['abab', 'aabcca', 'aaabbcc', 'aaaabb'][k - 1], k: [1, 4, 2],
      text: k => `_D(w)_ consists of the letters of _w_ that are equal to their left neighbours, as in _D(abbcccb) = bcc_. ${k > 1 ? `If we do this ${k} times, then nothing is left: _D${['', '', '²', '³', '⁴'][k]}(w) = ε_.` : 'It is empty: _D(w) = ε_. (So no two neighbours are equal.)'}`,
      twin: 'The first letter does not occur again.',
      words: k => ['ab, aba, abcab, aa, aab, abb', 'aa, aabb, abbcca, aaa, abbbc, aabbb', 'aaa, aabb, abbb, aaaa, abbbb, aaaab', 'aaaa, aabb, abbbb, aaaaa, abbbbb, aaaaab'][k - 1],
      why: 'A monoid, by induction on k: the first letter, the last one, and the same for D(w).',
      swaps: 'c · b₁ ⋯ bₙ',
      good: k => auto({ start: [], step: (l, _, [a]) => { const s = l.slice(); for (let i = 0; i < k; i++) { if (s[i] !== a) { s[i] = a; return s; } } return null; }, name: l => shape(l) }),
      bad: () => auto({ start: [], step: (s, _, [a]) => !s.length ? [a] : s[0] === a ? null : s, name: s => s.length ? 'First' : 'Start' }) },
    { id: 'lambda', mark: [null, 'bound again'], n: 13, name: 'Lambda terms', known: { good: [6, 50, 555], bad: [6, 48, -4, -4] }, word: k => k < 2 ? 'λa a a' : k < 3 ? 'λa (a a) a' : 'λa (λa a) a', k: [1, 4, 2], badFrom: 3,
      text: k => `A λ-term in which every variable is bound. (_λa_ binds the _a_ up to the end of the word, or of the brackets around it; as an argument, _λa a_ needs brackets; more brackets are fine.) Never more than ${k} binder${k > 1 ? 's and brackets are' : ' or bracket is'} open.`,
      twin: 'The same, but no name is bound again inside its own scope.',
      words: k => ['λa a, λa a a, a, λa b, λa λb a', 'λa a, λa λb a, λa (a a) a, λa λa a, λa b, λa (λb a)', 'λa λb a, λa (λb b), λa (λa a), a, λa b, λa (λb b) b', 'λa λb a, λa (λb b), λa (λa a), a, λa b, λa (λb b) b'][k - 1],
      why: 'The states are the stacks of open binders and brackets: a DOFA without exiles.',
      swaps: 'λc. · (λb₁.b₁) ⋯ (λbₙ.bₙ) · c',
      ...(() => {
        // the stack (0: a bracket, else a name), and whether something has been read that can be applied
        const lam = (k, shadow) => auto({
          letters: [{ name: 'lam', arity: 1 }, { name: 'var', arity: 1 }, { name: 'open', arity: 0 }, { name: 'close', arity: 0 }],
          start: [[], 0],
          step: ([s, f], l, [a]) => {
            if (l === 0) return f || s.length === k || (!shadow && s.includes(a)) ? null : [[...s, a], 0];
            if (l === 1) return s.includes(a) ? [s, 1] : null;
            if (l === 2) return s.length === k ? null : [[...s, 0], 0];
            const i = s.lastIndexOf(0); return !f || i < 0 ? null : [s.slice(0, i), 1];
          },
          accept: ([s, f]) => f === 1 && !s.includes(0),
          name: ([s, f]) => (s.length ? s.map(x => x === 0 ? 'O' : 'L').join('') : 'E') + (f ? 'Term' : ''),
        });
        return { good: k => lam(k, true), bad: k => lam(k, false) };
      })() },
    { id: 'surfaces', mark: [null, 'connected'], n: 14, name: 'Surfaces', known: { good: [11], bad: [4, -2, -2] }, word: k => k < 4 ? 'abc' : 'abd bcd', k: [3, 5, 4], badFrom: 4,
      text: k => `The letters are triangles _abc_: sets of three atoms. Every pair of atoms is a side of an even number of them. So we can glue the first side _ab_ to the second, the third to the fourth, and so on, and get a closed surface. There are never more than ${k} free sides.`,
      twin: 'The same, and the surface is connected.',
      words: k => ['abc abc, abc abc abd abd, abc, abc abd, abc abd acd bcd', 'abc abc, abc abd acd bcd, abc abc abd abd, abc, abc abd, abc def abc def', 'abc abc, abc abd acd bcd, abc abc abd abd, abc, abc abd, abc def abc def'][k - 3],
      why: 'The states are the sets of free sides: a DOFA without exiles.',
      swaps: 'abc · abb₁ abb₁ ⋯ abbₙ abbₙ · abc',
      ...(() => {
        const sides = ([a, b, c]) => [[a, b], [a, c], [b, c]].map(e => e.slice().sort());
        const has = (l, e) => l.some(f => f[0] === e[0] && f[1] === e[1]);
        const xor = (l, m) => [...l.filter(e => !has(m, e)), ...m.filter(e => !has(l, e))];
        const srt = l => sorted(l.map(e => e.slice().sort()));
        return {
          good: k => auto({ letters: [{ name: 'triangle', arity: 3 }], start: [], norm: srt, step: (l, _, t) => { const n = xor(l, sides(t)); return n.length > k ? null : n; }, accept: l => !l.length, name: l => l.length ? 'Sides' + l.length : 'Closed' }),
          // the twin: connected. [0] start; [1, parts]: the free sides, by component; [2]: done
          bad: k => auto({ letters: [{ name: 'triangle', arity: 3 }], start: [0], norm: s => s[0] === 1 ? [1, sorted(s[1].map(srt))] : s,
            step: (s, _, t) => {
              if (s[0] === 2) return null;
              const T = sides(t), parts = s[0] === 1 ? s[1] : [], hit = parts.filter(p => T.some(e => has(p, e))), miss = parts.filter(p => !hit.includes(p));
              const n = hit.reduce(xor, T);
              if (!n.length) return miss.length ? null : [2];
              const all = [...miss, n];
              return all.reduce((x, p) => x + p.length, 0) > k ? null : [1, all];
            }, accept: s => s[0] !== 1, name: s => s[0] === 0 ? 'Start' : s[0] === 2 ? 'Done' : 'Sides' + s[1].map(p => p.length).join('and') }),
        };
      })() },
    { id: 'networks', mark: ['cable is removed', 'router is removed'], n: 15, name: 'Networks', known: { good: [8], bad: [8] }, word: k => k < 2 ? '+ab' : k < 3 ? '+ab +ab !' : '+ab +bc +ac !', k: [1, 3, 2], badFrom: 4,
      text: k => `_+ab_ plugs in a cable between the routers _a_ and _b_, _−ab_ unplugs one (there has to be one), and _!_ is an inspection. At every inspection, the graph of the cables and their ends is connected (or empty), and it stays connected if any one cable is removed, but not its ends. There ${k > 1 ? 'are' : 'is'} never more than ${k} cable${k > 1 ? 's' : ''}.`,
      twin: 'The same, but instead, it stays connected if any one router is removed, with its cables, but not its neighbours. (For _k ≥ 4_: ∞ orbits.)',
      words: k => ['+ab, +ab −ab !, +ab !, −ab, +ab +ab !', '+ab +ab !, +ab −ab !, +ab !, −ab, +ab +bc !', '+ab +ab !, +ab +bc +ac !, +ab !, −ab, +ab +bc !'][k - 1],
      why: 'The states are the networks: a DOFA without exiles.',
      swaps: '+cd +ce · ⋯ +bᵢd +bᵢe ! −bᵢd −bᵢe ⋯',
      ...(() => {
        const conn = (vs, es) => { if (!vs.length) return true; const seen = new Set([vs[0]]); for (let n = 0; n < seen.size;) { n = seen.size; for (const [a, b] of es) if (vs.includes(a) && vs.includes(b) && (seen.has(a) || seen.has(b))) { seen.add(a); seen.add(b); } } return seen.size === vs.length; };
        const net = (k, ok) => auto({
          letters: [{ name: 'plug', arity: 2 }, { name: 'unplug', arity: 2 }, { name: 'inspect', arity: 0 }], start: [], norm: l => sorted(l.map(e => e.slice().sort())),
          step: (l, i, t) => {
            if (i === 0) return l.length === k ? null : [...l, t];
            if (i === 1) { const j = l.findIndex(e => e.includes(t[0]) && e.includes(t[1])); return j < 0 ? null : l.filter((_, x) => x !== j); }
            return ok(atomsOf(l), l) ? l : null;
          },
          name: l => l.length ? 'Net' + l.length : 'Empty',
        });
        return { good: k => net(k, (v, e) => conn(v, e) && e.every((_, i) => conn(v, e.filter((_, j) => j !== i)))), bad: k => net(k, (v, e) => conn(v, e) && v.every(r => conn(v.filter(x => x !== r), e))) };
      })() },
    { id: 'grid', mark: ['the sum of all _|n(a)|_ is', 'the sum of all _n(a)²_ is'], n: 16, name: 'Grid', known: { good: [19, 836], bad: [19, -2] }, word: k => k < 2 ? '+a −a +b' : '+a +b −a −b −a', k: [1, 2, 2], badFrom: 2,
      text: k => `Let _n(a)_ be the number of _+a_ minus the number of _−a_. At the end, every _n(a)_ is 0; and in every prefix, the sum of all _|n(a)|_ is at most ${k}. This is a walk in a grid with one axis for each atom, within Manhattan distance ${k} of its start.`,
      twin: k => `The same, but the sum of all _n(a)²_ is at most ${k > 1 ? k + '² = ' + k * k : 1}: Euclidean distance.`,
      words: k => ['+a −a, +a −a +b −b, +a, +a +a −a −a, +a +b −a −b', '+a −a, +a +b −a −b, +a, +a +b −a, +a +b +c −a −b −c'][k - 1],
      why: 'The states are the points within this distance: a DOFA without exiles.',
      swaps: '+c +c₂ +c₃ · +b₁ −b₁ ⋯ +bₙ −bₙ · −c₃ −c₂ −c for k = 2',
      ...(() => {
        const grid = ok => auto({
          letters: [{ name: 'plus', arity: 1 }, { name: 'minus', arity: 1 }], start: [], norm: l => l.slice().sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)),
          step: (l, i, [a]) => { const x = l.find(e => e[0] === a), n = (x ? x[1] : 0) + (i ? -1 : 1), r = [...l.filter(e => e[0] !== a), ...(n ? [[a, n]] : [])]; return ok(r.map(e => e[1])) ? r : null; },
          accept: l => !l.length, name: l => l.length ? l.map(e => (e[1] > 0 ? 'P' : 'M') + Math.abs(e[1])).join('') : 'Origin',
        });
        return { good: k => grid(v => v.reduce((s, x) => s + Math.abs(x), 0) <= k), bad: k => grid(v => v.reduce((s, x) => s + x * x, 0) <= k * k) };
      })() },
    { id: 'taxis', mark: ['the last taxi', 'the first taxi'], n: 17, name: 'Taxis', known: { good: [4, 24], bad: [4, -2] }, word: k => k < 2 ? 'ab bc' : 'ab cb', k: [1, 2, 1], badFrom: 2,
      text: k => `The letter _ab_ is a taxi ride from _a_ to _b_. It is taken by the last taxi that came to _a_ and is still there, or by a new one, if there is none. There ${k > 1 ? `are at most ${k} taxis` : 'is only one taxi'}, and at the end, ${k > 1 ? 'each of them' : 'it'} is back where it started.`,
      twin: 'The same, but by the first taxi that came to _a_ and is still there.',
      words: k => ['ab ba, ab bc ca, ab, ab bc, ab ba cd dc', 'ab ba, ab cb bc ba, ab, ab cb, ab cb ba bc'][k - 1],
      why: 'The states are the stacks of taxis at every place: a DOFA without exiles.',
      swaps: '(a′,a)(c′,c) · (a,b₁)(b₁,a) ⋯ (a,bₙ)(bₙ,a) · (a,a′)(c,c′)',
      ...(() => {
        // the starting places, by taxi; the places [place, the taxis there in the order of arrival]
        const taxi = (k, last) => auto({
          letters: [{ name: 'ride', arity: 2 }], start: [[], []], norm: ([s, p]) => [s, p.slice().sort((x, y) => x[1][0] - y[1][0])],
          step: ([s, p], _, [a, b]) => {
            const here = p.find(x => x[0] === a); let t, st = s;
            if (here) t = last ? here[1][here[1].length - 1] : here[1][0];
            else { if (s.length === k) return null; t = s.length; st = [...s, a]; }
            const q = p.map(([x, l]) => [x, l.filter(y => y !== t)]).filter(x => x[1].length), to = q.find(x => x[0] === b);
            return [st, to ? q.map(x => x[0] === b ? [b, [...x[1], t]] : x) : [...q, [b, [t]]]];
          },
          accept: ([s, p]) => s.every((x, t) => p.some(q => q[0] === x && q[1].includes(t))),
          name: ([s]) => NUM[s.length] === 'Empty' ? 'Start' : 'Taxis' + s.length,
        });
        return { good: k => taxi(k, true), bad: k => taxi(k, false) };
      })() },
    { id: 'covers', n: 18, name: 'Covers', known: { good: [4, 11], bad: [] }, word: k => k < 2 ? 'ab ac ad' : 'ab ac cd', k: [1, 2, 1],
      text: k => `The letters _ab_ are sets of two atoms: the edges of a graph. There ${k > 1 ? `are ${k} atoms such that every letter contains at least one of them` : 'is an atom that every letter contains'}.`,
      twin: 'No atom occurs twice.',
      words: k => ['ab, ab bc, ab ac ad, ab cd, ab bc ac', 'ab cd, ab ac ad, ab bc ac, ab cd ef, ab bc ac de'][k - 1],
      why: k => 'A monoid: all small sets of atoms that meet every edge.',
      swaps: '{c, c′} · {b₁, b₁′} ⋯ {bₙ, bₙ′}',
      member: w => w.every((x, i) => w.slice(0, i).every(y => !x.t.some(a => y.t.includes(a)))),   // the twin has no automaton
      // the least sets of at most k atoms that meet all edges
      good: k => auto({
        letters: [{ name: 'edge', arity: 2 }], start: [[]], norm: l => sorted(l.map(c => c.slice().sort())),
        step: (l, _, e) => {
          const n = [];
          for (const c of l) if (c.some(x => e.includes(x))) n.push(c); else if (c.length < k) for (const a of e) n.push([...c, a]);
          const key = c => c.slice().sort().join(), u = n.filter((c, i) => n.findIndex(d => key(d) === key(c)) === i);
          const m = u.filter(c => !u.some(d => d.length < c.length && d.every(x => c.includes(x))));
          return m.length ? m : null;
        },
        name: l => l[0].length ? 'Covers' + l.map(c => c.length).join('') : 'Start',
      }) },
  ];
  const byId = i => L.find(x => x.id === i) || null;

  // ---------------------------------------------------------------- how a state is shown, and how a letter is spelt
  // show(state, good): the lines of text in the box of a state; or {graph, at}: a small picture, the edges [a, b] and the marked vertex
  const SUP = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  const par = p => p ? ', odd' : ', even', word = l => l.join('') || 'ε', set = l => l.length > 1 ? '{' + l.join(',') + '}' : l.join('');
  const SHOW = {
    ends: (s, g) => !s.length ? '' : g ? (s[1] ? s[0] : s[0] + ', no') : s[0] === 1 ? 'again' : s[0],
    hats: (s, g) => {
      if (!g) return s.length ? 'hook ' + s[0] : 'hand';
      const [h, w] = s, top = ['*', ...w.map(x => x[0])], low = [h || '*', ...w.map(x => x[1] || '*')];
      return [top.join(' '), low.join(' ')];
    },
    crossings: ([s, l], g) => !g ? (l.length ? l.join('') + par(s) : s ? 'odd' : 'even') : !l.length ? (s ? '−1' : '+1') : l.length === 1 ? (s ? '−' : '+') + l[0] : (s ? [l[1], l[0], ...l.slice(2)] : l).join(''),
    tunnel: word, cancel: (s, g) => g ? word(s) : !s.length ? '' : s[0] === 1 ? 'done' : s.join(''),
    cache: ([odd, c]) => c.length ? c.join('') + par(odd) : 'empty',
    lead: (l, g) => g ? l.map(([a, n]) => a + (n > 1 ? SUP(n) : '')).join(' ') : l.length ? l[0] + SUP(l[1]) : '',
    majority: (s, g) => !s.length ? (g ? 'ε' : '') : g ? s[0].repeat(s[1]) : s[0] + par(s[1]),
    pieces: ([p, l], g, k) => !l.length ? '' : g || l.length >= k ? set(l) + par(p) : set(l),
    meeting: ([t, x, y, z]) => t === 0 ? '' : t === 1 ? { graph: [], at: x } : t === 2 ? { graph: [[x, y]], at: y } : t === 3 ? { graph: [[x, y], [y, z]], at: z } : t === 4 ? { graph: [[x, y], [y, z], [x, z]], at: x }
      : t === 5 ? { graph: [[y, x], [x, z]], at: x } : t === 6 ? { star: true, at: x } : { star: true, at: y, centre: x },
    klin: ([m, l, p]) => !l ? '' : (m || '') + l + (p ? ', ' + p : ''),
    stutters: (l, g) => l.join(' '),
    lambda: ([s, f]) => (s.map(x => x === 0 ? '(' : 'λ' + x).join(' ') + (f ? ' t' : '')).trim() || 'ε',
    surfaces: (l, g) => g ? (l.length ? { graph: l } : '∅') : l[0] === 0 ? '∅' : l[0] === 2 ? 'done' : { graph: l[1].flat(), parts: l[1].length },
    networks: l => l.length ? { graph: l } : '∅',
    grid: l => l.map(([a, n], i) => (n < 0 ? '−' : i ? '+' : '') + (Math.abs(n) > 1 ? Math.abs(n) : '') + a).join('') || '0',
    taxis: ([s, p]) => s.map((x, t) => { const q = p.find(q => q[1].includes(t)); return x + '→' + q[0] + (q[1].length > 1 ? SUP(q[1].indexOf(t) + 1) : ''); }).join(' ') || '∅',
    covers: l => l.map(c => c.join('')).join(' ') || '∅',
  };
  // what such a picture holds, as text: its edges; or its vertices, the marked one last
  const held = g => g.at ? [...new Set(g.star ? [g.centre || g.at] : g.graph.flat())].filter(x => x !== g.at).sort().join('') + g.at : g.graph.map(e => e.slice().sort().join('')).sort().join(' ');
  const SPELL = {
    lambda: (i, t) => ['λ' + t[0], t[0], '(', ')'][i], surfaces: (i, t) => t.slice().sort().join(''), networks: (i, t) => ['+', '−', '!'][i] + (i < 2 ? t.slice().sort().join('') : ''),
    grid: (i, t) => (i ? '−' : '+') + t[0], taxis: (i, t) => t.join('→'), covers: (i, t) => t.slice().sort().join(''),
  };
  const spell = (id, i, t) => (SPELL[id] || ((i, t) => t[0]))(i, t);

  // the languages whose definition says in comments what the states are, since the names of the orbits do not
  const NOTE = new Set(['taxis', 'covers', 'networks', 'surfaces', 'klin', 'grid']);

  // where the boxes go, [column, row], for the languages that look better so than in the automatic layout, or that are
  // too wide in it (null: the automatic one)
  const AT = {
    lead: { '': [0, 0], 1: [1, 0], 2: [2, 1], 3: [3, 1], 4: [3, 2], 11: [2, 0], 21: [3, 0], 31: [2, 2], 22: [1, 2], 111: [1, 1] },
    stutters: { '': [0, 0], A: [1, 0], AA: [1, 1], AB: [1, 2], AAA: [2, 1], ABB: [3, 0], AAB: [3, 1], ABA: [2, 2], ABC: [3, 2] },
    klin: { '': [0, 0], a: [1, 0], aa: [1, 1], ab: [2, 0], 'aa, a': [2, 2], 'aa, b': [2, 1], 'ab, a': [3, 2], 'ab, b': [3, 1], 'ab, c': [4, 0] },
  };
  const PLACE = {
    cache: ([odd, c], g, k) => { if (k < 3) return null; const p = c.length < k ? c.length : k + (odd === k % 2 ? 0 : 1), n = Math.ceil((k + 2) / 2); return p < n ? [p, 0] : [2 * n - 1 - p, 1]; },
    stutters: (s, g, k) => g && k === 3 ? AT.stutters[s.join('')] : null,
    klin: (s, g, k, show) => AT.klin[show],
    networks: (s, g, k, { graph }) => k !== 2 ? null : !graph ? [0, 0] : graph.length < 2 ? [1, 0] : [[2, 0], [2, 1], [1, 1]][new Set(graph.flat()).size - 2],
    crossings: ([s, l], g) => !g ? [l.length, s] : l.length < 2 ? [s ? 4 - l.length : l.length, 0] : [l.length > 2 ? l.length - 1 : 2, l.length > 2 ? 1 : 0],   // +1 +a ab −a −1, and below them abc, abcd
    pieces: ([p, l], g, k) => !g ? (k < 4 ? null : [[0, 0], [1, 0], [2, 0], [2, 1], [1, 1], [0, 1]][l.length + (l.length < k ? 0 : p)]) : !l.length ? [0, 0] : p ? [l.length, 0] : [k + 1 - l.length, 1],
    meeting: s => [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [3, 1], [1, 1], [2, 2]][s[0]],
    lead: (s, g, k) => g ? (k === 4 ? AT.lead[s.map(x => x[1]).join('')] : null) : s.length ? [s[1], 1] : [0, 0],
    grid: (l, g, k) => { const n = l.reduce((s, x) => s + x[1], 0); return g || k < 2 ? [n + k, n ? (l.length > 1 ? 1 : 0) : l.length ? 1 : 0] : null; },
  };

  // the automaton of a language (good or its twin) for the drawing: boxes, and arrows with labels as in the notes:
  // "b", or "b / ba" if the state then holds ba, and not what its box says; the dead state is left out
  function diagram(id, good, k) {
    const L = byId(id), make = good ? L.good : L.bad;
    if (!make) return null;
    const A = make(k);
    if (NOTE.has(id)) A.comment = rep => { const r = SHOW[id](rep, good, k); return typeof r === 'string' ? r : r.graph ? r.graph.map(e => e.join('')).join(' ') : ''; };
    const c = compile(A), low = x => x.toLowerCase(), text = s => SHOW[id](s, good, k);
    const flat = x => JSON.stringify(x).replace(/"(graph|at|star|centre|parts)"|true/g, '').replace(/[^a-l]/g, ''), inOrder = x => { const l = [...new Set(flat(x))]; return l.every((v, i) => !i || l[i - 1] < v); };
    const cut = x => typeof x === 'string' ? x.replace(/, (odd|even)$/, '') : x;
    // the names of a state's atoms: as they come when the state is first reached, if they are then in order; else a, b, …
    const names = c.orbits.map(() => null), at = (i, f) => text(A.norm(rename(c.orbits[i].rep, f)));
    names[0] = V.map(low);
    // the names of the atoms of an arrow's end: {read: the letter, t: the names of the target's atoms}
    const along = e => {
      const o = c.orbits[e.from], name = new Map(), used = names[e.from].slice(0, o.dim), letter = [];
      e.at.forEach((j, i) => name.set(j >= 0 ? LET[j] : VAR[i], names[e.from][i]));
      for (let j = 0; j < A.letters[e.letter].arity; j++) {
        if (!name.has(LET[j])) { const x = V.map(low).find(x => !used.includes(x)); used.push(x); name.set(LET[j], x); }
        letter.push(name.get(LET[j]));
      }
      return { letter, t: e.t.map(v => name.get(v)) };
    };
    for (const e of c.edges) {   // in the order of a breadth-first search
      if (names[e.to] || c.orbits[e.to].dead) continue;
      const { t } = along(e), abc = V.map(low);
      names[e.to] = inOrder(at(e.to, x => t[V.indexOf(x)])) && t.every(x => abc.indexOf(x) < t.length) ? [...t, ...abc.filter(x => !t.includes(x))] : abc;
    }
    const nodes = c.orbits.map((o, i) => {
      if (o.dead) return null;
      const show = at(i, x => names[i][V.indexOf(x)]);
      return { name: o.name, key: o.key, names: names[i].slice(0, o.dim), show, accept: o.accept, dim: o.dim, place: PLACE[id] ? PLACE[id](o.rep, good, k, show) : null };
    });
    const arrows = new Map();
    for (const e of c.edges) {
      if (c.orbits[e.to].dead) continue;
      const box = cut(nodes[e.to].show), key = e.from + '>' + e.to, G = c.orbits[e.from].group, seen = [];
      // of the letters that the symmetries of a state exchange, the first one; in a loop, all of them
      for (const p of G) {
        const { letter, t } = along(e), swap = new Map(G.length > 1 ? p.map((j, i) => [names[e.from][i], names[e.from][j]]) : []), go = x => swap.has(x) ? swap.get(x) : x;
        const then = cut(at(e.to, a => go(t[V.indexOf(a)])));
        const graph = typeof then === 'object' && !Array.isArray(then);
        const holds = JSON.stringify(then) === JSON.stringify(box) || (graph && held(then) === held(box)) ? '' : graph ? held(then) : Array.isArray(then) ? (then[0] === box[0] ? '' : then[0].replace(/ /g, '') + ':') + then[1].replace(/ /g, '') : then;
        seen.push({ read: spell(id, e.letter, letter.map(go)), holds, l: e.letter, t: letter.map(go) });
      }
      seen.sort((x, y) => (e.from !== e.to && x.holds.length - y.holds.length) || (x.read < y.read ? -1 : x.read > y.read ? 1 : x.holds.length - y.holds.length));
      if (!arrows.has(key)) arrows.set(key, { from: e.from, to: e.to, labels: [], lines: [] });
      if (e.line && !arrows.get(key).lines.includes(e.line)) arrows.get(key).lines.push(e.line);
      const l = arrows.get(key).labels;
      for (const x of e.from === e.to ? seen : seen.slice(0, 1)) if (!l.some(y => y.read === x.read)) l.push(x);
    }
    for (const a of arrows.values()) a.labels.sort((x, y) => x.read < y.read ? -1 : 1);
    while (nodes.length && !nodes[nodes.length - 1]) nodes.pop();   // the dead state comes last
    return { nodes, arrows: [...arrows.values()], orbits: c.orbits.length, dsl: c.dsl, into: id === 'grid' && (good || k < 2) ? 'top' : 'left' };
  }

  // ---------------------------------------------------------------- words
  // a word as it is typed: letters {l: the index of the generator, t: its atoms}
  const TOKEN = { lambda: /\s*(?:[λ\\]([a-z])\.?|([a-z])|(\()|(\)))/y, networks: /\s*(?:\+([a-z])([a-z])|[−-]([a-z])([a-z])|(!))/y, grid: /\s*(?:\+([a-z])|[−-]([a-z]))/y,
    surfaces: /\s*([a-z])([a-z])([a-z])/y, taxis: /\s*([a-z])(?:→|->)?([a-z])/y, covers: /\s*([a-z])([a-z])/y };
  const PICK = { lambda: [[1], [2], [3], [4]], networks: [[1, 2], [3, 4], [5]], grid: [[1], [2]], surfaces: [[1, 2, 3]], taxis: [[1, 2]], covers: [[1, 2]] };
  // what a letter looks like, for a word that cannot be read
  const FORM = { lambda: 'the letters are λa (or \\a), a, ( and )', networks: 'the letters are +ab, −ab and !', grid: 'the letters are +a and −a', surfaces: 'a letter is three different atoms, as abc', taxis: 'a letter is two different atoms, as ab', covers: 'a letter is two different atoms, as ab' };
  const form = id => FORM[id] || 'the letters are a, b, …, z';
  // the letters, and the place in the text where it stops being a word (-1: it is one)
  function read_(id, text) {
    const re = new RegExp((TOKEN[id] || /\s*([a-z])/y).source, 'y'), pick = PICK[id] || [[1]], out = [];
    let i = 0; const end = text.trimEnd().length;
    while (i < end) {
      re.lastIndex = i; const m = re.exec(text);
      if (!m) return { letters: out, bad: i };
      const l = pick.findIndex(p => m[p[0]] !== undefined), t = pick[l].map(j => m[j]).filter(isLetter);
      if (new Set(t).size < t.length) return { letters: out, bad: i };
      out.push({ l, t }); i = re.lastIndex;
    }
    return { letters: out, bad: -1 };
  }
  const isLetter = x => /^[a-z]$/.test(x);
  const write_ = (id, letters) => letters.map(x => id === 'taxis' || id === 'surfaces' || id === 'covers' ? x.t.join('') : spell(id, x.l, x.t)).join(TOKEN[id] ? ' ' : '').replace(/\( /g, '(').replace(/ \)/g, ')');
  // the run: the states after each letter (null: dead), whether the word is in the language
  function run(id, good, k, letters) {
    const L = byId(id), make = good ? L.good : L.bad;
    if (!make) return { states: null, member: L.member(letters), dead: -1, key: null };
    const A = make(k), states = [A.norm(A.start)];
    for (const x of letters) { const s = states[states.length - 1], n = s === null ? null : A.step(s, x.l, x.t); states.push(n === null ? null : A.norm(n)); }
    const s = states[states.length - 1], c = s === null ? null : canon(A, s);
    return { states, member: s !== null && !!A.accept(s), dead: states.indexOf(null) - 1, key: c && c.key, t: c && c.t };
  }
  // the letter that an arrow's label means in a concrete state: names, the letters in the state's box; t, its atoms now
  function concrete(label, names, t, taken) {
    const m = new Map(names.map((x, i) => [x, t[i]]));
    return { l: label.l, t: label.t.map(x => { if (!m.has(x)) { const y = V.map(v => v.toLowerCase()).find(y => ![...m.values()].includes(y) && !taken.includes(y)) || V.map(v => v.toLowerCase()).find(y => ![...m.values()].includes(y)); m.set(x, y); } return m.get(x); }) };
  }

  // the example words of a language: {text, good, bad}, whether each is in the language and in its twin
  function examples(id, k) {
    return byId(id).words(k).split(', ').map(text => { const w = read_(id, text).letters; return { text, good: run(id, true, k, w).member, bad: run(id, false, k, w).member }; });
  }

  // the known answer, and the definition for k as text
  function known(id, good, k) { const L = byId(id), a = L.known[good ? 'good' : 'bad'], i = L.k && (good ? L.good : L.bad || L.good).length ? k - L.k[0] : 0; return a[i] === undefined ? null : a[i]; }
  return { known, form, examples, read: read_, write: write_, run, concrete, languages: L, byId, compile, diagram, show: SHOW, canon, rename };
})();
if (typeof module !== 'undefined') module.exports = Zoo;
