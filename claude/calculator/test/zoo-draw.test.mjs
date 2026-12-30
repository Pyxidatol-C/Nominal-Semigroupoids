// test/zoo-draw.test.mjs — the pictures: src/draw.js on every automaton that the page draws, and Zoo.diagram, whose arrows
// are followed on concrete words and compared with the automaton itself.   node --test test/zoo-draw.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tryRequire } from './load.mjs';
const Zoo = tryRequire('zoo.js'), Draw = tryRequire('draw.js');
const rnd = (s => () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648)(5), pick = a => a[Math.floor(rnd() * a.length)];
const cases = []; for (const L of Zoo.languages) for (let k = L.k ? L.k[0] : 0; k <= (L.k ? L.k[1] : 0); k++) for (const good of [true, false]) if (good ? L.good : L.bad) cases.push({ L, k, good, say: L.id + (good ? ' good ' : ' twin ') + (k || '') });
const over = (p, q, m = 0) => Math.min(p.x2, q.x2) - Math.max(p.x1, q.x1) > m && Math.min(p.y2, q.y2) - Math.max(p.y1, q.y1) > m;

test('the boxes and labels do not overlap, and all is inside the picture', () => {
  let drawn = 0, worst = 0; const near = [];
  for (const { L, k, good, say } of cases) {
    const d = Zoo.diagram(L.id, good, k);
    if (!Draw.fits(d)) continue;
    const t = Date.now(), x = Draw.dofa(d); drawn++; worst = Math.max(worst, Date.now() - t);
    assert.ok(!/NaN|undefined|null/.test(x.svg), say + ': ' + (x.svg.match(/.{40}(NaN|undefined|null).{20}/) || [''])[0]);
    x.boxes.forEach((b, i) => { x.boxes.forEach((c, j) => assert.ok(i >= j || !over(b, c), say + ': boxes ' + i + ' and ' + j)); assert.ok(b.x1 >= x.view.x1 && b.x2 <= x.view.x2 && b.y1 >= x.view.y1 && b.y2 <= x.view.y2, say + ': box ' + i + ' is cut off'); });
    x.labels.forEach((l, i) => {
      x.boxes.forEach((b, j) => assert.ok(!over(l, b, 2), say + ': the label ' + JSON.stringify(d.arrows[i].labels) + ' is on box ' + j));
      x.labels.forEach((m, j) => { if (i < j && over(l, m, 3)) near.push(say + ' ' + d.arrows[i].labels.map(y => y.read) + ' | ' + d.arrows[j].labels.map(y => y.read)); });
      assert.ok(l.x1 >= x.view.x1 && l.x2 <= x.view.x2 && l.y1 >= x.view.y1 && l.y2 <= x.view.y2, say + ': a label is cut off');
    });
  }
  console.log('# ' + drawn + ' of ' + cases.length + ' automata drawn, at most ' + worst + ' ms each; labels that overlap: ' + (near.join('; ') || 'none'));
  assert.equal(near.length, 0);
});

test('the good automaton and its twin are drawn in one style, and never too wide to be read', () => {
  const marked = [];
  for (const L of Zoo.languages) for (let k = L.k ? L.k[0] : 0; k <= (L.k ? L.k[1] : 0); k++) {
    const D = [true, false].map(g => Zoo.diagram(L.id, g, k)), P = Draw.pair(...D);
    P.forEach((p, i) => { if (!D[i] || !Draw.fits(D[i])) return assert.equal(p, null); assert.ok(p.w <= Draw.WIDE, L.id + (i ? ' twin ' : ' good ') + k + ': ' + p.w + ' px wide');
      p.boxes.forEach((b, x) => p.labels.forEach(l => assert.ok(!over(l, b, 2), L.id + ' ' + k + ': a label is on box ' + x))); });
    const hot = P.map(p => p ? (p.svg.match(/d-a d-hot/g) || []).length : 0); if (hot[0] + hot[1]) marked.push(L.id + ' ' + k + ' (' + hot + ')');
  }
  console.log('# differences marked: ' + marked.join(', '));
  for (const w of ['tunnel 2 (1,1)', 'cache 2 (2,2)', 'networks 2 (0,1)']) assert.ok(marked.includes(w), w);
});

test('the arrows: following them gives the states and answers of the automaton', () => {
  let steps = 0;
  for (const { L, k, good, say } of cases) {
    const d = Zoo.diagram(L.id, good, k), A = (good ? L.good : L.bad)(k), byKey = new Map(d.nodes.map((n, i) => [n.key, i]));
    for (let r = 0; r < 30; r++) {
      let word = [], i = 0;
      for (let n = 0; n < 7; n++) {
        const out = d.arrows.filter(a => a.from === i); if (!out.length) break;
        const now = Zoo.run(L.id, good, k, word), a = pick(out), x = Zoo.concrete(pick(a.labels), d.nodes[i].names, now.t, word.flatMap(y => y.t));
        word = [...word, x]; const then = Zoo.run(L.id, good, k, word), w = say + ': ' + Zoo.write(L.id, word);
        assert.equal(byKey.get(then.key), a.to, w + ' does not arrive in the box of the arrow');
        assert.equal(then.member, d.nodes[a.to].accept, w); i = a.to; steps++;
      }
      // what is written is read back
      const back = Zoo.read(L.id, Zoo.write(L.id, word)); assert.equal(back.bad, -1); assert.deepEqual(back.letters.map(x => A.letters[x.l].name + (SETS.has(L.id) ? x.t.slice().sort() : x.t)), word.map(x => A.letters[x.l].name + (SETS.has(L.id) ? x.t.slice().sort() : x.t)), say);
    }
    // a letter without an arrow is dead
    for (let r = 0; r < 60; r++) {
      let word = []; const all = 'abcd'.split('');
      for (let n = 0; n < 6; n++) { const l = Math.floor(rnd() * A.letters.length), t = []; while (t.length < A.letters[l].arity) { const a = pick(all); if (!t.includes(a)) t.push(a); } word.push({ l, t }); }
      const run = Zoo.run(L.id, good, k, word); let i = 0;
      for (let n = 0; n < word.length; n++) { const s = run.states[n + 1], j = s === null ? null : byKey.get(Zoo.canon(A, s).key); if (s === null) break; assert.ok(d.arrows.some(a => a.from === i && a.to === j), say + ': no arrow for letter ' + (n + 1) + ' of ' + Zoo.write(L.id, word)); i = j; }
    }
  }
  console.log('# ' + steps + ' steps');
});
const SETS = new Set(['surfaces', 'networks', 'covers']);

test('the example words and the sketches', () => {
  for (const L of Zoo.languages) for (let k = L.k ? L.k[0] : 0; k <= (L.k ? L.k[1] : 0); k++) for (const good of [true, false]) {
    const say = L.id + ' ' + k + ' ' + good, w = Zoo.read(L.id, L.word(k)); assert.equal(w.bad, -1, say);
    if (good) assert.ok(Zoo.run(L.id, true, k, w.letters).dead < 0 || k === (L.k || [0])[0], say + ': the example is dead');
    for (let n = 0; n <= w.letters.length; n++) { const v = w.letters.slice(0, n), x = Draw.sketch(L.id, good, k, v, Zoo.run(L.id, good, k, v)); assert.ok(x && x.w > 0 && x.h > 0 && !/NaN|undefined|null/.test(x.svg), say + ' ' + n + ': ' + (x && x.svg.match(/.{40}(NaN|undefined|null).{20}/) || [''])[0]); }
  }
  for (const [id, text, at] of [['ends', 'ab1', 2], ['networks', '+ab +aa', 3], ['networks', '+ab x', 3], ['lambda', 'λa a )(', -1], ['surfaces', 'abc ab', 3], ['taxis', 'a→b bc', -1], ['grid', '+a -a −b', -1], ['lambda', '\\a.a', -1], ['ends', ' a b ', -1], ['ends', '', -1]]) assert.equal(Zoo.read(id, text).bad, at, id + ' ' + text);
});

test('what a twin changes', () => {
  const ch = (id, k) => { const g = Zoo.diagram(id, true, k), b = Zoo.diagram(id, false, k); return [...Draw.changes(g, b)].map(i => b.arrows[i].from + '>' + b.arrows[i].to).sort().join(' '); };
  assert.equal(ch('tunnel', 3), '2>1 3>2'); assert.equal(ch('tunnel', 1), ''); assert.equal(ch('cache', 2), '2>3 3>2'); assert.equal(ch('cache', 1), ''); assert.equal(ch('networks', 1), '1>1');
});

test('the example words: in one notation, on both sides of each language and of its twin, and some tell the twins apart', () => {
  const alike = [];
  for (const L of Zoo.languages) for (let k = L.k ? L.k[0] : 0; k <= (L.k ? L.k[1] : 0); k++) {
    const E = Zoo.examples(L.id, k), say = L.id + ' ' + k, n = (v, is) => E.filter(e => e[v] === is).length;
    for (const { text } of E) { const w = Zoo.read(L.id, text); assert.ok(w.bad < 0 && Zoo.write(L.id, w.letters) === text, say + ': ' + text); }
    assert.equal(new Set(E.map(e => e.text)).size, E.length, say + ': a word twice');
    assert.ok(n('good', true) >= 2 && n('good', false) >= 2 && n('bad', true) >= 1 && n('bad', false) >= 1, say + ': ' + JSON.stringify(E));
    if (!E.some(e => e.good !== e.bad)) alike.push(say);
  }
  // for these k, the two languages are the same (with one arc, car, page, step or taxi, nothing can differ), or no short word tells them apart
  assert.deepEqual(alike, ['crossings 1', 'tunnel 1', 'cache 1', 'lambda 1', 'grid 1', 'taxis 1']);
});
test('the words in which a language and its twin differ are in both sentences, once, for every k', () => {
  const say = (x, k) => typeof x === 'function' ? x(k) : x;
  for (const L of Zoo.languages) for (let k = L.k ? L.k[0] : 0; k <= (L.k ? L.k[1] : 0); k++) for (const [i, text] of [say(L.text, k), say(L.twin, k)].entries()) {
    assert.ok(text && !/undefined|NaN|=>/.test(text), L.id + ' ' + k);
    if (L.mark && L.mark[i]) assert.equal(text.split(L.mark[i]).length, 2, L.id + ' ' + k + ': ' + L.mark[i]);
  }
});

test('the arrows: "b" where the box is right about what the state then holds, else "b / …"', () => {
  // what a state holds, as the drawing says it: the lines of its box without the parity, or its edges and the marked vertex
  const V = 'ABCDEFGHIJKL', cut = x => typeof x === 'string' ? x.replace(/, (odd|even)$/, '') : x;
  const plain = s => { const x = cut(s); return typeof x !== 'object' || Array.isArray(x) ? JSON.stringify(x) : JSON.stringify([x.star ? ['star', x.centre || x.at] : (x.graph || []).map(e => e.slice().sort().join('')).sort(), typeof x.at === 'string' ? x.at : '']); };
  let same = 0, other = 0;
  for (const { L, k, good, say } of cases) {
    const d = Zoo.diagram(L.id, good, k), A = (good ? L.good : L.bad)(k);
    for (const a of d.arrows) for (const l of a.labels) {
      const from = d.nodes[a.from], s = Zoo.rename(JSON.parse(from.key), x => from.names[V.indexOf(x)]), then = Zoo.show[L.id](A.norm(A.step(A.norm(s), l.l, l.t)), good, k), w = say + ': ' + JSON.stringify(from.show) + ' ' + l.read + (l.holds ? ' / ' + l.holds : '') + ' → ' + JSON.stringify(then);
      assert.equal(plain(then) === plain(d.nodes[a.to].show), !l.holds, w);
      if (l.holds) { other++; const at = x => [...new Set(String(x).match(/[a-l]/g) || [])].sort().join(''); assert.equal(at(l.holds.replace(/^.*:/, '')).length > 0, true, w); if (typeof then.at === 'string') assert.equal(l.holds.slice(-1), then.at, w); } else same++;
    }
  }
  console.log('# ' + same + ' labels without what the state holds, ' + other + ' with it');
});

test('the arrows that differ, one by one', () => {
  const says = (id, k) => [[false, true], [true, false]].map(([a, b]) => { const d = Zoo.diagram(id, b, k); return [...Draw.changes(Zoo.diagram(id, a, k), d) || ['none']].map(i => i === 'none' ? i : d.arrows[i].from + ' ' + d.arrows[i].labels.map(l => l.read).join() + ' ' + d.arrows[i].to).join('; '); });
  assert.deepEqual(says('cancel', 2).map(x => x.split('; ').length), [1, 1], says('cancel', 2).join(' | '));   // a, back to ε or to done
  for (const k of [3, 4, 5]) assert.deepEqual(says('surfaces', k).map(x => x.split('; ').map(y => y.split(' ')[0])), [['1'], ['1']], k + ': ' + says('surfaces', k).join(' | '));   // the last triangle closes the surface
});

test('hardly any label is cut by another arrow', () => {
  const at = (c, t) => { const u = 1 - t; return c.length === 3 ? [0, 1].map(i => u * u * c[0][i] + 2 * u * t * c[1][i] + t * t * c[2][i]) : [0, 1].map(i => u * u * u * c[0][i] + 3 * u * u * t * c[1][i] + 3 * u * t * t * c[2][i] + t * t * t * c[3][i]); };
  const cut = [];
  for (const { L, k, good, say } of cases) {
    const d = Zoo.diagram(L.id, good, k); if (!Draw.fits(d)) continue;
    const x = Draw.dofa(d), P = [...x.svg.matchAll(/<path class="d-t" d="M([^"]+)"/g)].map(m => { const n = m[1].match(/-?[\d.]+/g).map(Number), c = []; for (let i = 0; i < n.length; i += 2) c.push([n[i], n[i + 1]]); return c; });
    x.labels.forEach((l, i) => P.forEach((c, j) => { if (i === j) return; const step = 3 / c.slice(1).reduce((s, q, m) => s + Math.hypot(q[0] - c[m][0], q[1] - c[m][1]), 0); for (let t = step; t < 1; t += step) { const [a, b] = at(c, t); if (a > l.x1 + 3 && a < l.x2 - 3 && b > l.y1 + 4 && b < l.y2 - 4) { cut.push(say + ' ' + d.arrows[i].labels.map(y => y.read)); return; } } }));
  }
  console.log('# labels that another arrow cuts: ' + (cut.join('; ') || 'none'));
  assert.ok(cut.length <= 3, cut.join('; '));
});

test('sketches: any letters, also more of them than there is room for', () => {
  for (const L of Zoo.languages) for (const good of [true, false]) {
    const word = { taxis: 'ab cd ef gh xy', covers: 'ab cd ef xy', surfaces: 'abc cde xyz', networks: '+xy +yz !', grid: '+x +y −x +z', lambda: 'λx λy (x y)' }[L.id] || 'abcdefghxyz', w = Zoo.read(L.id, word), k = L.k ? L.k[1] : 0;
    assert.equal(w.bad, -1, L.id + ': ' + word);
    const x = Draw.sketch(L.id, good, k, w.letters, Zoo.run(L.id, good, k, w.letters));
    assert.ok(x && !/NaN|undefined|null/.test(x.svg), L.id + ' ' + good);
    assert.match(Zoo.form(L.id), /^(the letters are|a letter is) /);
  }
});

test('sketches: a word in the language and one outside it do not look the same', () => {
  const sk = (id, good, k, text) => { const w = Zoo.read(id, text); assert.equal(w.bad, -1); return Draw.sketch(id, good, k, w.letters, Zoo.run(id, good, k, w.letters)).svg; };
  assert.notEqual(sk('meeting', true, 0, 'abc'), sk('meeting', true, 0, 'aabc'));   // aa is a factor
  assert.match(sk('covers', false, 2, 'ab ab'), /s-red/); assert.doesNotMatch(sk('covers', false, 2, 'ab cd'), /s-red/);
  assert.match(sk('grid', true, 2, '+a +b +c'), /s-here s-red/); assert.doesNotMatch(sk('grid', false, 2, '+a +b +c'), /s-red/);   // out of the ball in one distance only
  const c = [...sk('meeting', true, 0, 'abcdefghijklmnopqrstuvwxyz').matchAll(/<circle[^>]* cx="([^"]+)" cy="([^"]+)"/g)].map(m => [+m[1], +m[2]]);
  assert.equal(c.length, 26); c.forEach((p, i) => c.forEach((q, j) => assert.ok(i >= j || Math.hypot(p[0] - q[0], p[1] - q[1]) > 24)));
});
