// test/unit-conditions.test.mjs — the conditions after "|" (spec/round2.md §1.8) and the syntax help (§2.3).
//   1. the grammar: text → parsed form (one canonical print), and every error message of §1.6;
//   2. the meaning: random conditions (=, !=, ≠, ~ with and without mod; not, and, or, ∧, ∨, ¬, the
//      comma) on a rule and on a member line, against a brute-force evaluator written here (it decides ~
//      by searching permutations), compared with concrete.js and with DSL.build's tables;
//   3. old definitions keep their tables: every library example and the random draws of seeds 1–20
//      (monoid and category, the UI's default settings) against test/fixtures/dsl/dsl-tables.json,
//      recorded from the DSL before this change (scratch/dsl/record-tables.mjs);
//   4. the syntax help of src/page.html (round 3b): the grammar (its lines, placeholders, optional parts and keywords),
//      every form of it parsing as its remarks say, and its example (it parses and gives 8 orbits).
// Run: NODE_OPTIONS=--max-old-space-size=2048 node --test test/unit-conditions.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Core as C, DSL, Concrete as Conc, Random, Examples, Engine, tryRequire } from './load.mjs';
const Naive = tryRequire('naive.js');

const here = path.dirname(fileURLToPath(import.meta.url));

// ---------------------------------------------------------------- helpers
const show = c => c.op === 'eq' ? c.a + '=' + c.b : c.op === 'ne' ? c.a + '≠' + c.b : c.op === 'not' ? '¬' + show(c.c)
  : c.op === 'sim' ? '(' + c.s.join(',') + ')~(' + c.t.join(',') + ')' + (c.mod.length ? '/{' + c.mod.join(',') + '}' : '')
  : c.op + '[' + c.cs.map(show).join(' ; ') + ']';
const P = s => show(DSL.parseCond(s, 1));

// the brute force: ~ by a search over the permutations of the atoms it names (a permutation of that
// finite set fixing the mod atoms and sending each s_i to t_i; one exists iff an automorphism of 𝔸 does)
function* perms(a) { if (a.length <= 1) { yield a.slice(); return; } for (let i = 0; i < a.length; i++) for (const p of perms(a.slice(0, i).concat(a.slice(i + 1)))) yield [a[i], ...p]; }
function brute(c, val) {
  switch (c.op) {
    case 'eq': return val(c.a) === val(c.b);
    case 'ne': return val(c.a) !== val(c.b);
    case 'not': return !brute(c.c, val);
    case 'and': return c.cs.every(d => brute(d, val));
    case 'or': return c.cs.some(d => brute(d, val));
    case 'sim': {
      const s = c.s.map(val), t = c.t.map(val), M = c.mod.map(val);
      const F = [...new Set([...s, ...t, ...M])];
      for (const p of perms(F)) {
        const pi = new Map(F.map((x, i) => [x, p[i]]));
        if (M.every(m => pi.get(m) === m) && s.every((x, i) => pi.get(x) === t[i])) return true;
      }
      return false;
    }
  }
  throw new Error('brute: ' + c.op);
}

// xorshift; a fixed seed
function rng(seed) { let x = seed >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
// a random condition with explicit parentheses (so each one tests the meaning; precedence is test 1's)
function randomCond(r, names, depth, seen) {
  const pick = a => a[Math.floor(r() * a.length)];
  const leaf = () => {
    if (r() < 0.4) { const op = pick(['=', '!=', '≠']); seen.add(op); return `${pick(names)} ${op} ${pick(names)}`; }
    const n = 1 + Math.floor(r() * 3);
    const tup = () => { const xs = Array.from({ length: n }, () => pick(names)); return n === 1 && r() < 0.5 ? xs[0] : '(' + xs.join(', ') + ')'; };
    const k = r();
    const mod = k < 0.3 ? '' : k < 0.4 ? ' mod {}' : ' mod {' + names.filter(() => r() < 0.4).join(', ') + '}';
    seen.add(mod ? '~ mod' : '~');
    return `${tup()} ~ ${tup()}${mod}`;
  };
  if (depth <= 0 || r() < 0.3) return leaf();
  if (r() < 0.2) { const op = pick(['not', '¬']); seen.add(op); return `${op} (${randomCond(r, names, depth - 1, seen)})`; }
  const op = pick(['and', '∧', 'or', '∨', ',']); seen.add(op);
  return `(${randomCond(r, names, depth - 1, seen)})${op === ',' ? ', ' : ' ' + op + ' '}(${randomCond(r, names, depth - 1, seen)})`;
}

// a built definition's tables, as test/fixtures/dsl/dsl-tables.json records them (the same as scratch/dsl/record-tables.mjs)
const fun = f => ({ supp: f.supp.slice(), rows: [...f.table].map(([k, v]) => [k, v.o, v.t.slice()]) });
function tablesOf(built) {
  return {
    atomNames: built.atomNames.slice(),
    objects: built.objects.map(o => ({ name: o.name, ids: o.ids.slice(), key: o.obj.key, sets: o.obj.chain.map(fun) })),
    gens: built.gens.map(g => ({ label: g.label, src: g.src, tgt: g.tgt, declOrder: g.declOrder.slice(), srcKey: g.m.src.key, tgtKey: g.m.tgt.key, f: fun(g.m.f) })),
  };
}
const build = text => DSL.build(DSL.parse(text));
const err = (text, re) => assert.throws(() => build(text), re, text);

// ---------------------------------------------------------------- 1. the grammar
test('grammar: the parsed form, precedence and the Unicode synonyms', () => {
  const eqs = [
    ['x != a, x != b', 'and[x≠a ; x≠b]'],
    ['x = a or x = b, y != a', 'and[or[x=a ; x=b] ; y≠a]'],
    ['x = a or x = b and y != a', 'or[x=a ; and[x=b ; y≠a]]'],
    ['not x = a and y = b', 'and[¬x=a ; y=b]'],
    ['not (x = a and y = b)', '¬and[x=a ; y=b]'],
    ['(x, y) ~ (a, b) mod {a}', '(x,y)~(a,b)/{a}'],
    ['not (x, y) ~ (a, b)', '¬(x,y)~(a,b)'],
    ['x ~ a mod {a, b}', '(x)~(a)/{a,b}'],
    ['(x = a, y = b) or z = c', 'or[and[x=a ; y=b] ; z=c]'],
    ['x≠a∧y≠b∨¬x=y', 'or[and[x≠a ; y≠b] ; ¬x=y]'],
    ['x!=a', 'x≠a'],
    ['(x) ~ (y) mod {}', '(x)~(y)'],
    // more: nesting, not not, a ~ inside parentheses, ~ inside an or, and the comma inside a group
    ['not not x = a', '¬¬x=a'],
    ['((x, y) ~ (y, x)) or x = a', 'or[(x,y)~(y,x) ; x=a]'],
    ['x ~ y mod {a, b} or (x, a) ~ (y, b)', 'or[(x)~(y)/{a,b} ; (x,a)~(y,b)]'],
    ['x = a, (y = b or y = a), x != y', 'and[x=a ; or[y=b ; y=a] ; x≠y]'],
    ['x = a and y = b or x = b and y = a', 'or[and[x=a ; y=b] ; and[x=b ; y=a]]'],
  ];
  for (const [s, want] of eqs) assert.equal(P(s), want, s);
  // evalCond on a hand example: (x, y) ~ (a, b) mod {a} is x = a and y ≠ a (the entries of a point differ)
  const c = DSL.parseCond('(x, y) ~ (a, b) mod {a}', 1);
  const at = (x, y) => DSL.evalCond(c, n => ({ x, y, a: 1, b: 2 })[n]);
  assert.equal(at(1, 5), true); assert.equal(at(1, 2), true); assert.equal(at(5, 1), false); assert.equal(at(5, 6), false);
  assert.equal(DSL.evalCond(null, () => 0), true, 'no condition holds');
});

test('grammar: the error messages of §1.6', () => {
  const errs = [
    ['', 'nothing after "|": write a condition, e.g. x != a'],
    ['   ', 'nothing after "|": write a condition, e.g. x != a'],
    ['x', 'expected =, != or ~ after "x"'],
    ['x =', 'the condition ends too early'],
    ['x = a or', 'the condition ends too early'],
    ['(x = a', 'a "(" is not closed in the condition'],
    ['((x = a)', 'a "(" is not closed in the condition'],
    ['x = a)', 'unexpected ")" in the condition'],
    ['x = a b', 'unexpected "b" after the condition'],
    ['(x, y)', 'expected ~ after "(x, y)"'],
    ['(x, y) ~ (a)', '(x, y) and (a) have different lengths'],
    ['x ~ a mod a', 'write the atoms after mod in braces, e.g. mod {a, b}'],
    ['x ~ a mod {a', 'a "{" is not closed in the condition'],
    ['x ~ a mod {a b}', 'separate the atoms after mod with commas, e.g. mod {a, b}'],
    ['x = *', '* cannot appear in a condition; name the entry'],
    ['x = a | x = b', 'write "or" inside a condition, not a second "|"'],
    ['x = a || x = b', 'write "or" inside a condition, not a second "|"'],
    ['x ! a', 'cannot read the condition at "! a"'],
  ];
  for (const [s, msg] of errs) assert.throws(() => DSL.parseCond(s, 7), e => e.message === 'line 7: ' + msg, JSON.stringify(s));
  // the same through DSL.parse: the line is split at its first "|" only
  const mem = cond => `orbit p 1\nobject A [a]\n  p(x) | ${cond}\ngen [a] g : A(a) -> A(a)\n  p(x) -> p(x)\n`;
  assert.throws(() => DSL.parse(mem('x = a | x = b')), /^Error: line 3: write "or" inside a condition, not a second "\|"$/);
  assert.throws(() => DSL.parse(mem('x = a || x = b')), /^Error: line 3: write "or" inside a condition, not a second "\|"$/);
  assert.throws(() => DSL.parse('orbit p 1\ngen [a] g\n  p(x) -> p(x) | x = a | x = b\n'), /^Error: line 3: write "or" inside a condition, not a second "\|"$/);
  assert.throws(() => DSL.parse('orbit p 1\ngen [a] g\n  p(x) -> p(x) |\n'), /^Error: line 3: nothing after "\|"/);
  // names out of scope, on members (new) and on rules
  err(mem('z != a'), /^Error: line 3: unknown name "z" in the condition$/);
  err('orbit p 1\ngen [a] g\n  p(x) -> p(x) | x ~ z mod {a}\n', /^Error: line 3: unknown name "z" in the condition$/);
  err('orbit D 2\nobject A [a]\n  D(x, *) | y != a\ngen [a] g : A(a) -> A(a)\n  D(x, y) -> D(x, y)\n', /unknown name "y" in the condition/);
  // no condition on * or on an orbit name alone
  for (const m of ['*', 'all', 'p']) assert.throws(() => DSL.parse(`orbit p 1\nobject A [a]\n  ${m} | a != a\n`), /^Error: line 3: name the entries to add a condition, e\.g\. "D\(x, y\) \| x != a"$/, m);
  // the reserved words, as parameters, generator atoms and variables
  for (const w of ['and', 'or', 'not', 'mod']) {
    const re = new RegExp(`^Error: line \\d: "${w}" is reserved \\(and, or, not and mod are words of conditions\\)$`);
    err(`orbit p 1\nobject A [${w}]\n  p(x)\ngen [${w}] g : A(${w}) -> A(${w})\n  p(x) -> p(x)\n`, re);
    err(`orbit p 1\ngen [${w}] g\n  p(x) -> p(x)\n`, re);
    err(`orbit p 1\nobject A [a]\n  p(${w})\ngen [a] g : A(a) -> A(a)\n  p(x) -> p(x)\n`, re);
    err(`orbit p 1\ngen [a] g\n  p(${w}) -> p(${w})\n`, re);
  }
  // a name that only contains a keyword is a name
  assert.equal(P('order = andy'), 'order=andy');
});

// ---------------------------------------------------------------- 2. the meaning
test('meaning: 300 random conditions on a rule and on a member, against a brute force', () => {
  const r = rng(20261217), names = ['x', 'y', 'a', 'b'];
  const seen = new Set();
  const pts = []; for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) if (x !== y) pts.push([x, y]);
  let checks = 0, held = 0;
  const atomOf = e => e > 0 ? e : 100 - e;   // the declared atoms a, b are the ids 1, 2; variables -1, -2 are 101, 102
  for (let n = 0; n < 300; n++) {
    const text = randomCond(r, names, 3, seen);
    const cond = DSL.parseCond(text, 1);
    const truth = (x, y) => brute(cond, nm => ({ x, y, a: 1, b: 2 })[nm]);
    // the direct evaluators
    for (const [x, y] of pts) {
      const val = nm => ({ x, y, a: 1, b: 2 })[nm];
      const want = truth(x, y);
      assert.equal(DSL.evalCond(cond, val), want, `DSL.evalCond ${text} at ${x},${y}`);
      assert.equal(Conc.holds(cond, val), want, `Conc.holds ${text} at ${x},${y}`);
      if (want) held++;
    }
    // a rule
    const ruleText = `orbit D 2\norbit E 2\ngen [a b] g\n  D(x, y) -> E(x, y) | ${text}\n  D(x, y) -> D(x, y)\n  E(x, y) -> E(x, y)\n`;
    const Rb = build(ruleText), RK = Conc.load(DSL.parse(ruleText));
    assert.deepEqual(Rb.atomNames, ['a', 'b']);
    const sp = Rb.space, oD = sp.byName.get('D').index, oE = sp.byName.get('E').index;
    for (const [x, y] of pts) {
      const got = Conc.evalLetter(RK, { gen: 0, atoms: [1, 2] }, Conc.point(RK, 'D', [x, y]));
      assert.equal(Conc.ptKey(got), Conc.ptKey(Conc.point(RK, truth(x, y) ? 'E' : 'D', [x, y])), `rule (concrete) ${text} at ${x},${y}`);
      checks++;
    }
    for (const k of C.enumKeys(sp, [1, 2])) {
      if (k.o !== oD && k.o !== oE) continue;
      const v = C.evalOrUndef(sp, Rb.gens[0].m.f, k.o, k.t);
      const [x, y] = k.t.map(atomOf);
      const wantO = k.o === oE || truth(x, y) ? oE : oD;
      assert.equal(v.o, wantO, `rule (table) ${text} at key ${k.key}`);
      assert.deepEqual(v.t.map(atomOf), [x, y], `rule (table) ${text} at key ${k.key}`);
      checks++;
    }
    // a member
    const memText = `orbit D 2\norbit E 2\nobject A [a b]\n  D(x, y) | ${text}\n  E(x, y)\ngen [a b] i : A(a, b) -> A(a, b)\n  D(x, y) -> D(x, y)\n  E(x, y) -> E(x, y)\n`;
    const Mb = build(memText), MK = Conc.load(DSL.parse(memText));
    assert.deepEqual(Mb.atomNames, ['a', 'b']);
    const ms = Mb.space, mD = ms.byName.get('D').index, mE = ms.byName.get('E').index;
    for (const [x, y] of pts) {
      assert.equal(Conc.has(MK, 'A', [1, 2], Conc.point(MK, 'D', [x, y])), truth(x, y), `member (concrete) ${text} at ${x},${y}`);
      assert.equal(Conc.has(MK, 'A', [1, 2], Conc.point(MK, 'E', [x, y])), true);
      checks++;
    }
    const W = Mb.objects.find(o => o.name === 'A').obj.chain[0];
    const members = new Set(C.keysIn(ms, W, [1, 2]).map(k => k.key));
    for (const k of C.enumKeys(ms, [1, 2])) {
      if (k.o !== mD && k.o !== mE) continue;
      const [x, y] = k.t.map(atomOf);
      const want = k.o === mE || truth(x, y);
      assert.equal(C.setHas(ms, W, k), want, `member (table) ${text} at key ${k.key}`);
      assert.equal(members.has(k.key), want, `member (keysIn) ${text} at key ${k.key}`);
      checks++;
    }
  }
  // every construct came up, and the conditions are not all trivially true or false
  for (const k of ['=', '!=', '≠', '~', '~ mod', 'not', '¬', 'and', '∧', 'or', '∨', ',']) assert.ok(seen.has(k), 'the random conditions use ' + k);
  assert.ok(held > 300 * 30 * 0.2 && held < 300 * 30 * 0.8, 'the conditions hold on ' + held + ' of 9000 points');
  assert.ok(checks > 300 * 60);
});

test('meaning: a condition on a sym orbit, and the help\'s ~ mod {a, b} against its old-syntax equivalent', () => {
  // on (𝔸 choose 2) the entries match in either order: {x, y} | x ~ a mod {} is "some matching": always
  let K = Conc.load(DSL.parse('orbit S 2 sym\nobject A [a]\n  S(x, y) | x = a\ngen [a] i : A(a) -> A(a)\n  S(x, y) -> S(x, y)\n'));
  assert.equal(Conc.has(K, 'A', [1], Conc.point(K, 'S', [5, 1])), true);
  assert.equal(Conc.has(K, 'A', [1], Conc.point(K, 'S', [5, 6])), false);
  const b = build('orbit S 2 sym\nobject A [a]\n  S(x, y) | x = a\ngen [a] i : A(a) -> A(a)\n  S(x, y) -> S(x, y)\n');
  const ks = C.keysIn(b.space, b.objects[0].obj.chain[0], [1]);
  assert.equal(ks.length, 1, 'one orbit: the sets {a, x}');
  assert.deepEqual(ks[0].t.slice().sort((u, v) => u - v), [-1, 1]);
  // the {a, b}-orbit swap of the help: D(x, y) -> D(y, x) | x ~ y mod {a, b} swaps exactly the pairs off {a, b}
  const t = 'orbit D 2\ngen [a b] s\n  D(x, y) -> D(y, x) | x ~ y mod {a, b}\n  D(x, y) -> D(x, y)\n';
  K = Conc.load(DSL.parse(t));
  const ev = (x, y) => Conc.ptKey(Conc.evalLetter(K, { gen: 0, atoms: [1, 2] }, Conc.point(K, 'D', [x, y])));
  assert.equal(ev(5, 6), 'D(6,5)'); assert.equal(ev(1, 6), 'D(1,6)'); assert.equal(ev(1, 2), 'D(1,2)'); assert.equal(ev(6, 2), 'D(6,2)');
  const old = 'orbit D 2\ngen [a b] s\n  D(x, y) -> D(y, x) | x != a, x != b, y != a, y != b\n  D(x, y) -> D(x, y)\n';
  assert.deepEqual(tablesOf(build(t)), tablesOf(build(old)), 'x ~ y mod {a, b} on D is the old x, y ∉ {a, b}');
});

// ---------------------------------------------------------------- 3. old definitions keep their tables
test('the old syntax keeps its meaning: library examples and random draws build to the recorded tables', () => {
  const fx = JSON.parse(fs.readFileSync(path.join(here, 'fixtures', 'dsl', 'dsl-tables.json'), 'utf8'));
  const UI = { maxOrbits: 3, maxDim: 2, minDim: 2, maxGens: 2, maxSupport: 2, pumpFreeGens: true, tlFreeGens: true };
  assert.equal(fx.cases.length, Examples.length + 40, 'every library example (the shifter included) and 40 draws');
  for (const e of Examples) assert.ok(fx.cases.some(c => c.id === 'ex:' + e.id), 'recorded: ' + e.id);
  for (const c of fx.cases) {
    let dsl;
    if (c.id.startsWith('ex:')) dsl = Examples.find(e => e.id === c.id.slice(3)).dsl;
    else { const [kind, seed] = c.id.split(':'); dsl = Random.randomExample(+seed, Object.assign({ category: kind === 'cat' }, UI)).dsl; }
    assert.equal(dsl, c.dsl, c.id + ': the same text as recorded');
    assert.deepEqual(tablesOf(build(dsl)), c.tables, c.id + ': the same tables');
  }
});

// ---------------------------------------------------------------- 4. the syntax help
// round 3b (spec/round3.md): a BNF-like grammar, dl.bnf, one production per dt (its lines .ln) and a remark per dd;
// literal text upright, placeholders <var>, optional parts gray (.opt, title "optional", "(optional)" for screen
// readers), … more of the same; then the example block (pre.syntax), unchanged
const decH = s => s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\u00a0/g, ' ');
// the spans of class cls in h (nested spans balanced): {attrs, inner}
function spansOf(h, cls) {
  const out = [], re = new RegExp('<span class="' + cls + '(?: [^"]*)?"([^>]*)>', 'g');
  for (let m; (m = re.exec(h));) {
    const tag = /<(\/?)span\b[^>]*>/g; tag.lastIndex = re.lastIndex;
    let depth = 1, t;
    while (depth && (t = tag.exec(h))) depth += t[1] ? -1 : 1;
    out.push({ attrs: m[1], inner: h.slice(re.lastIndex, t.index) });
  }
  return out;
}
const noSr = h => h.replace(/<span class="sr">[\s\S]*?<\/span>/g, '');
const syntaxHelp = () => {
  const page = fs.readFileSync(path.join(here, '..', 'src', 'page.html'), 'utf8');
  const sx = page.match(/<details id="syntax">([\s\S]*?)<\/details>/);
  assert.ok(sx, '#syntax is in the page');
  return { page, sx: sx[1] };
};

test('the syntax help: a BNF-like grammar, its optional parts marked, every keyword in it', () => {
  const { page, sx } = syntaxHelp();
  assert.ok(!/<details id="syntax"[^>]*\sopen/.test(page), '#syntax is closed by default');
  assert.ok(!/max-time/.test(sx), 'no max-time in the help (round 3)');
  assert.ok(!/<ul class="syn">/.test(sx), 'the bullets are gone');
  // the legend, above the grammar: gray = optional, italic = fill in, … = more of the same
  const key = sx.match(/<p class="key">([\s\S]*?)<\/p>/);
  assert.ok(key && sx.indexOf('<p class="key">') < sx.indexOf('<dl class="bnf">'), 'the legend line comes first');
  assert.equal(decH(key[1]), 'gray = optional, italic = fill in, … = more of the same');
  assert.match(key[1], /<span class="opt">gray<\/span>/); assert.match(key[1], /<var>italic<\/var>/);
  // seven productions, each with its remark; their lines exactly (placeholders as their names)
  const dl = sx.match(/<dl class="bnf">([\s\S]*?)<\/dl>/)[1];
  const dts = [...dl.matchAll(/<dt>([\s\S]*?)<\/dt>/g)].map(m => m[1]), dds = [...dl.matchAll(/<dd>([\s\S]*?)<\/dd>/g)].map(m => m[1]);
  assert.equal(dts.length, 7); assert.equal(dds.length, 7);
  assert.ok(sx.indexOf('</dl>') < sx.indexOf('<pre class="syntax">'), 'the example block comes after the grammar');
  const lines = dts.map(d => spansOf(d, 'ln').map(x => decH(noSr(x.inner)).trim()));
  assert.deepEqual(lines, [
    ['orbit name dim group'],
    ['object name [a b …]', 'member', '…'],
    ['gen [a b …] label : object(a, …) -> object(b, …)', 'rule', '…'],
    ['member:', 'orbit(t, …) | cond', 'orbit', '*'],
    ['rule:', 'orbit(t, …) -> orbit(t, …) | cond'],
    ['cond:', 't = t', 't != t', '(t, …) ~ (t, …) mod {a, …}', 'not cond', 'cond and cond', 'cond or cond', '(cond)', 'cond, cond'],
    ['# comment']]);
  // the placeholders are <var>: the literal text of the productions, placeholders left out
  const lit = dts.map(d => decH(noSr(d).replace(/<var\b[^>]*>[\s\S]*?<\/var>/g, ' '))).join('\n');
  const vars = new Set(dts.flatMap(d => [...d.matchAll(/<var\b[^>]*>([\s\S]*?)<\/var>/g)].map(m => m[1])));
  assert.deepEqual([...vars].sort(), ['a', 'b', 'comment', 'cond', 'dim', 'group', 'label', 'member', 'name', 'object', 'orbit', 'rule', 't'].sort());
  // every keyword is in the grammar, as literal text (a production, or code in a remark)
  const literal = lit + '\n' + dds.flatMap(d => [...d.matchAll(/<code>([\s\S]*?)<\/code>/g)].map(m => decH(m[1]))).join('\n');
  for (const k of ['orbit', 'object', 'gen', 'mod', 'not', 'and', 'or', 'triv', 'sym', 'gens'])
    assert.match(literal, new RegExp('(^|[^\\w])' + k + '($|[^\\w])'), 'the keyword ' + k + ' is in the grammar');
  // the optional parts: gray, titled, with "(optional)" for screen readers
  const opts = dts.flatMap(d => spansOf(d, 'opt'));
  for (const o of opts) {
    assert.match(o.attrs, /title="optional"/, 'titled optional: ' + o.inner);
    assert.ok(o.inner.startsWith('<span class="sr">(optional) </span>'), '"(optional)" for screen readers: ' + o.inner);
  }
  assert.deepEqual(opts.map(o => decH(noSr(o.inner))), ['group', '[a b …]', 'label', ': object(a, …) -> object(b, …)', '| cond', '| cond', 'mod {a, …}']);
  // no meta [ ] or |: the brackets of object and gen and the two "| cond" are literal, and every | is in an optional part
  assert.equal((lit.match(/\|/g) || []).length, 2);
  assert.equal(opts.filter(o => /\|/.test(decH(noSr(o.inner)))).length, 2);
  assert.equal((lit.match(/\[/g) || []).length, 2);
  // one colour per field (2026-12-19): every placeholder of the grammar has the class of its field (a and b share
  // one); in a remark, the optional fields of the production are gray (v-opt)
  for (const [w, c] of [...dl.matchAll(/<var class="([^"]+)">([^<]+)<\/var>/g)].map(m => [m[2], m[1]]))
    assert.ok(c === 'v-' + (w === 'b' ? 'a' : w) || c === 'v-opt', 'the class of ' + w + ': ' + c);
  assert.ok(!/<var>/.test(dl), 'no placeholder without its field');
  // the remarks are short (words as the page's notes check counts them)
  for (const d of dds) assert.ok(decH(d).split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length <= 70, 'a remark of at most 70 words: ' + decH(d).slice(0, 60));
});

test('the syntax help: every form of the grammar parses, with and without its optional parts', () => {
  const ok = t => assert.doesNotThrow(() => build(t), t);
  const no = (t, re) => assert.throws(() => build(t), re, t);
  // orbit name dim group: with or without the group; gens with ";"; points shown as sets on sym orbits, else tuples;
  // no "as set" or "as tuple" (removed 2026-12-19)
  const idRule = d => d === 0 ? 'p -> p' : 'D(' + 'xyz'.slice(0, d).split('').join(', ') + ') -> D(' + 'xyz'.slice(0, d).split('').join(', ') + ')';
  for (const t of ['orbit D 2 as set', 'orbit D 2 sym as tuple']) no(t + '\ngen [] g\n  D(x, y) -> D(x, y)\n', /unknown group/);
  for (const [o, style] of [['orbit D 2', 'tuple'], ['orbit D 2 triv', 'tuple'], ['orbit D 2 sym', 'set'], ['orbit D 3 gens 1,2,0', 'tuple'], ['orbit D 3 gens 1,2,0; 1,0,2', 'tuple']]) {
    assert.equal(DSL.parse(o).orbits[0].style, style, o);
    ok(o + '\ngen [] g\n  ' + idRule(+o.split(' ')[2]) + '\n');
  }
  // dim 0: one point, written without parentheses in a rule
  ok('orbit p 0\ngen []\n  p -> p\n');
  // object name [a b …] with its members; no object lines: Q, every generator Q → Q, the label g1, g2, … by default
  const b0 = build('orbit p 1\ngen [a]\n  p(x) -> p(x)\ngen [] f\n  p(x) -> p(x)\n');
  assert.deepEqual(b0.gens.map(g => g.label), ['g1', 'f']); assert.deepEqual(b0.objects.map(o => o.name), ['Q']);
  ok('orbit p 1\norbit D 2\nobject A\n  D(x, y)\ngen [] g : A -> A\n  D(x, y) -> D(y, x)\n');
  ok('orbit p 1\norbit D 2\nobject A [a b]\n  p(a)\n  D(a, *)\n  D{b, x} | x != a\ngen [a b] : A(a, b) -> A(a, b)\n  p(x) -> p(x)\n  D(x, y) -> D(x, y)\n');
  ok('orbit p 1\norbit D 2\nobject A [a]\n  D\n  p\ngen [a] g : A(a) -> Q\n  p(x) -> p(x)\n  D(x, y) -> D(x, y)\n');
  ok('orbit p 1\nobject A\n  *\ngen [] g : A -> A\n  p(x) -> p(x)\n');
  no('orbit p 1\nobject A [a]\n  p(a)\ngen [a] g\n  p(x) -> p(x)\n', /give its type/);
  no('orbit p 1\nobject A [a]\n  p(a)\ngen [a b] g : A(c) -> A(a)\n  p(x) -> p(x)\n', /must be one of the generator's atoms/);
  // member: orbit(t, …) | cond, orbit or *; neither of the last two takes a condition; each variable once
  no('orbit D 2\nobject A\n  D | x != y\n', /name the entries/);
  no('orbit D 2\nobject A\n  * | x != y\n', /name the entries/);
  no('orbit D 2\nobject A\n  D(x, x)\ngen [] g : A -> A\n  D(x, y) -> D(x, y)\n', /repeated variable/);
  // rule: no * and no variable twice on the left; the right from the atoms and the left's variables
  no('orbit D 2\ngen [a]\n  D(*, x) -> D(x, a)\n', /instead of \*/);
  no('orbit D 2\ngen [a]\n  D(x, x) -> D(x, a)\n', /repeated variable/);
  no('orbit D 2\ngen [a]\n  D(x, y) -> D(x, z)\n', /neither an atom of the generator nor a variable/);
  ok('orbit D 2\ngen [a]\n  D(a, y) -> D(y, a) | y != a\n  D(x, y) -> D(x, y)\n');
  // the first rule that applies wins; the rules cover the source and land in the target
  no('orbit D 2\ngen [a]\n  D(a, y) -> D(y, a)\n', /no rule covers/);
  // cond: each form, the Unicode signs, ~ without mod and with one name, mod {}; precedence: not, and, or, the comma
  for (const c of ['x = a', 'x != a', '(x, y) ~ (a, b) mod {a}', '(x, y) ~ (a, b)', 'x ~ y mod {a, b}', 'x ~ y mod {}', 'not x = a', 'x = a and y = b',
    'x = a or y = b', '(x = a)', 'x = a, y = b', 'x ≠ a', '¬ x = a', 'x = a ∧ y = b', 'x = a ∨ y = b']) assert.doesNotThrow(() => DSL.parseCond(c, 1), c);
  assert.equal(P('not x = a and y = b or z = c, u = v'), 'and[or[and[¬x=a ; y=b] ; z=c] ; u=v]');
  assert.throws(() => DSL.parseCond('x = a | y = b', 1), /write "or"/);
  no('orbit D 2\nobject A [a]\n  D(x, y) | z = a\n', /unknown name "z"/);
  // # comment; indentation is free; reserved: Q, ⊥₁, ⊥₂, …, — and the words and, or, not, mod
  ok('# c\norbit D 2   # pairs\ngen [a]\nD(x, y) -> D(y, x)   # swap\n');
  no('orbit ⊥₁ 1\ngen []\n  ⊥₁(x) -> ⊥₁(x)\n', /reserved/);
  no('orbit — 1\ngen []\n  —(x) -> —(x)\n', /reserved/);
  no('orbit p 1\nobject Q\n  p(x)\n', /cannot be redeclared/);
  for (const w of ['and', 'or', 'not', 'mod']) no('orbit p 1\ngen [' + w + ']\n  p(x) -> p(x)\n', /reserved/);
});

test('the syntax help\'s example parses, means what its comments say and gives 8 orbits', () => {
  const { sx } = syntaxHelp();
  const pre = decH(sx.match(/<pre class="syntax">([\s\S]*?)<\/pre>/)[1]);
  // fixer round 2 (F2): every line of the example fits the box at 400 px: 39 characters of 7.5 px in its 297 px
  // (ui-smoke measures it)
  for (const l of pre.split('\n')) assert.ok([...l].length <= 39, 'an example line of at most 39 characters: ' + l);
  // the pre block builds; its object is {p(a), p(b)} ∪ {D(a, y) : y ≠ a}, as in the old syntax
  const b = build(pre);
  const oldPre = pre.replace('p(x) | x = a or x = b', 'p(a)\n  p(b)').replace('D(x, y) | (x, y) ~ (a, b) mod {a}', 'D(a, y)');
  assert.notEqual(oldPre, pre);
  assert.deepEqual(tablesOf(b), tablesOf(build(oldPre)), 'the help\'s example means what its comments say');
  // the commented lines under "more conditions", in the template of §2.3
  const more = pre.split('\n').slice(pre.split('\n').findIndex(l => /^# more conditions/.test(l)) + 1).filter(l => /^#\s+\S/.test(l)).map(l => l.replace(/^#\s+/, ''));
  assert.equal(more.length, 3);
  for (const line of more) {
    const t = line.includes('->')
      ? `orbit D 2\nobject A [a b]\n  D(x, y)\ngen [a b] t : A(a, b) -> A(a, b)\n  ${line}\n  D(x, y) -> D(x, y)\n`
      : `orbit D 2\nobject A [a b]\n  ${line}\n  D(x, y)\ngen [a b] t : A(a, b) -> A(a, b)\n  D(x, y) -> D(x, y)\n`;
    assert.doesNotThrow(() => build(t), line);
  }
  // the page's naive saturation closes it with 8 orbits
  const ctx = Engine.makeCtx(b, { dsl: pre, limits: { memory: 200 } });
  const it = Naive.run(ctx, ctx.input, { ms: 20000, limits: { memory: 200 } });
  let x; for (;;) { x = it.next(); if (x.done) break; }
  assert.equal(x.value.kind, 'closed'); assert.equal(x.value.orbits, 8);
  // the parser still reads max-time N (old definitions load; the page ignores it)
  assert.equal(build('max-time 60\norbit D 2 sym\ngen [] g\n  D(x, y) -> D(x, y)\n').opts.stepSeconds, 60);
});
