// ============================================================================
//  dsl.js — the input language (spec/round4.md): orbits of Q, objects (finitely
//  supported subsets of Q, the union of their members, which may meet), and
//  generators between objects, given by rules.
//
//    orbit Name dim [triv|sym|gens 1,0,2; …]   points of a sym orbit are shown as sets, others as tuples
//    object Name_{a, b} =                      the parameters _{…} may be left out
//      Pair(x, y) | x != a                     a member: x is a variable (any atom), | a condition
//      | Atom(a)                               further members start with |
//      | Pair{b, *}   | Atom                   * is any atom; an orbit name alone is the whole orbit
//    generator g_{a, b} : Name_{a, b} -> Name_{b} =
//      Pair(x, y) | x != a -> Pair(y, x)       a rule: the condition comes before ->; first match wins
//
//  The atoms _{…} of a generator may be left out (none). A point of the source
//  that no rule covers is fixed; it must lie in the target. Without a type a
//  generator is Q -> Q (then a warning if it fixes something), and without
//  object lines there is one object, Q. Q may always be named. An object that
//  does not depend on its parameters may be written without them in a type.
//  Names have no _ or - (write CamelCase); _ starts the atoms of a name.
//
//  A condition (after a pattern's "|"; spec/round2.md §1):
//    x = y   x != y   x ≠ y   (s1, …, sk) ~ (t1, …, tk) [mod {m1, …, mn}]
//  combined by not (¬), and (∧), or (∨) and parentheses; a comma is an and that
//  binds loosest.  "~ mod M": the tuples lie in one M-orbit of the equality atoms.
//
//  build() returns warnings {lineNo, text}: atoms declared beyond the least
//  support of an object or a generator, and an untyped generator that fixes
//  points. It reserves the collapse points ⊥₁ … ⊥_D of §4.1, D = max(1,
//  the largest dimension of an orbit), and stores every generator as a partial
//  table on its source (Core's partial tables).
// ============================================================================
const DSL = (() => {
  'use strict';
  const C = (typeof Core !== 'undefined') ? Core : require('./core.js');

  // ---------------------------------------------------------------- conditions
  //   conds   := disj (',' disj)*                  a comma: and, binding loosest
  //   disj    := conj (('or' | '∨') conj)*
  //   conj    := unary (('and' | '∧') unary)*
  //   unary   := ('not' | '¬') unary | primary
  //   primary := tuple '~' tuple ['mod' set]       when a tuple followed by '~' starts here
  //            | NAME ('=' | '!=' | '≠') NAME
  //            | '(' conds ')'
  //   tuple   := '(' NAME (',' NAME)* ')' | NAME
  //   set     := '{' [NAME (',' NAME)*] '}'
  // The AST: {op: 'eq'|'ne', a, b} | {op: 'sim', s: [names], t: [names], mod: [names]}
  //        | {op: 'not', c} | {op: 'and'|'or', cs: [conds]}   (a single operand is not wrapped)
  const KEYWORDS = new Set(['and', 'or', 'not', 'mod']);
  const TOK = /\s*(?:(!=|≠|=|~|\(|\)|\{|\}|,|¬|∧|∨)|([^\s(){},=!≠~¬∧∨|]+)|(\S))/y;
  function tokenize(s, lineNo) {
    const out = []; TOK.lastIndex = 0;
    for (;;) {
      const at = TOK.lastIndex;
      if (/^\s*$/.test(s.slice(at))) break;
      const m = TOK.exec(s);
      if (!m) break;
      if (m[3] === '|') throw new Error(`line ${lineNo}: write "or" inside a condition, not a second "|"`);
      if (m[3] !== undefined) throw new Error(`line ${lineNo}: cannot read the condition at "${s.slice(at).trim()}"`);
      if (m[1] !== undefined) out.push({ t: m[1], at });
      else out.push(KEYWORDS.has(m[2]) ? { t: m[2], at } : { t: 'NAME', v: m[2], at });
    }
    return out;
  }
  function parseCond(text, lineNo) {
    const src = String(text);
    if (!src.trim()) throw new Error(`line ${lineNo}: nothing after "|": write a condition, e.g. x != a`);
    const T = tokenize(src, lineNo);
    let i = 0;
    const peek = (k = 0) => T[i + k] ? T[i + k].t : null;
    const near = () => T[i] ? src.slice(T[i].at).trim() : 'the end';
    const fail = msg => { throw new Error(`line ${lineNo}: ${msg}`); };
    const early = () => fail('the condition ends too early');
    const name = () => {
      if (peek() === 'NAME') { const v = T[i++].v; if (v === '*') fail('* cannot appear in a condition; name the entry'); return checkName(v, lineNo); }
      if (!T[i]) early();
      fail(`expected a name at "${near()}"`);
    };
    // a tuple followed by ~ starts here?
    const tupleAhead = () => {
      if (peek() === 'NAME') return peek(1) === '~';
      if (peek() !== '(' || peek(1) !== 'NAME') return false;
      let k = 2;
      while (peek(k) === ',') { if (peek(k + 1) !== 'NAME') return false; k += 2; }
      return peek(k) === ')' && peek(k + 1) === '~';
    };
    const tuple = () => {   // after tupleAhead, or after '~'
      if (peek() === 'NAME') return [name()];
      if (peek() !== '(') { if (!T[i]) early(); fail(`expected a tuple after ~ at "${near()}"`); }
      i++; const out = [name()];
      while (peek() === ',') { i++; out.push(name()); }
      if (peek() !== ')') fail('a "(" is not closed in the condition');
      i++;
      return out;
    };
    const set = () => {
      if (peek() !== '{') fail('write the atoms after mod in braces, e.g. mod {a, b}');
      i++; const out = [];
      if (peek() !== '}') {
        out.push(name());
        for (;;) {
          if (peek() === ',') { i++; out.push(name()); continue; }
          if (peek() === 'NAME') fail('separate the atoms after mod with commas, e.g. mod {a, b}');
          break;
        }
      }
      if (peek() !== '}') fail('a "{" is not closed in the condition');
      i++;
      return out;
    };
    const conds = () => { const cs = [disj()]; while (peek() === ',') { i++; cs.push(disj()); } return cs.length === 1 ? cs[0] : { op: 'and', cs }; };
    const disj = () => { const cs = [conj()]; while (peek() === 'or' || peek() === '∨') { i++; cs.push(conj()); } return cs.length === 1 ? cs[0] : { op: 'or', cs }; };
    const conj = () => { const cs = [unary()]; while (peek() === 'and' || peek() === '∧') { i++; cs.push(unary()); } return cs.length === 1 ? cs[0] : { op: 'and', cs }; };
    const unary = () => { if (peek() === 'not' || peek() === '¬') { i++; return { op: 'not', c: unary() }; } return primary(); };
    const primary = () => {
      if (tupleAhead()) {
        const s = tuple(); i++;   // '~'
        const t = tuple();
        if (s.length !== t.length) fail(`(${s.join(', ')}) and (${t.join(', ')}) have different lengths`);
        let mod = [];
        if (peek() === 'mod') { i++; mod = set(); }
        return { op: 'sim', s, t, mod };
      }
      if (peek() === '(') {
        // "( NAME (, NAME)* )" with no ~ after it (tupleAhead said no): a tuple, never a condition
        let k = 1;
        if (peek(k) === 'NAME') {
          k++; while (peek(k) === ',' && peek(k + 1) === 'NAME') k += 2;
          if (peek(k) === ')') fail(`expected ~ after "${src.slice(T[i].at, T[i + k].at + 1).trim()}"`);
        }
        i++; const c = conds();
        if (peek() !== ')') fail(peek() === null ? 'a "(" is not closed in the condition' : `expected ")" at "${near()}"`);
        i++; return c;
      }
      if (peek() === 'NAME') {
        const a = name(); const op = peek();
        if (op !== '=' && op !== '!=' && op !== '≠') fail(`expected =, != or ~ after "${a}"`);
        i++; const b = name();
        return { op: op === '=' ? 'eq' : 'ne', a, b };
      }
      if (peek() === ')') fail('unexpected ")" in the condition');
      if (!T[i]) early();
      fail(`cannot read the condition at "${near()}"`);
    };
    const c = conds();
    if (i < T.length) fail(T[i].t === ')' ? 'unexpected ")" in the condition' : `unexpected "${near()}" after the condition`);
    return c;
  }
  // the names a condition uses
  function condNames(c, out = new Set()) {
    if (!c) return out;
    switch (c.op) {
      case 'eq': case 'ne': out.add(c.a); out.add(c.b); break;
      case 'sim': for (const n of [...c.s, ...c.t, ...c.mod]) out.add(n); break;
      case 'not': condNames(c.c, out); break;
      case 'and': case 'or': for (const d of c.cs) condNames(d, out); break;
    }
    return out;
  }
  // the truth of c under val: name -> atom id (equal ids are the same atom; null c is true).
  // (s) ~ (t) mod M: some automorphism fixing M pointwise sends each s_i to t_i, which holds iff
  // for all i, j and m in M: s_i = s_j ⇔ t_i = t_j, and s_i = m ⇔ t_i = m.
  function evalCond(c, val) {
    if (!c) return true;
    switch (c.op) {
      case 'eq': return val(c.a) === val(c.b);
      case 'ne': return val(c.a) !== val(c.b);
      case 'not': return !evalCond(c.c, val);
      case 'and': return c.cs.every(d => evalCond(d, val));
      case 'or': return c.cs.some(d => evalCond(d, val));
      case 'sim': {
        const s = c.s.map(val), t = c.t.map(val), M = c.mod.map(val);
        for (let i = 0; i < s.length; i++) {
          for (let j = 0; j < s.length; j++) if ((s[i] === s[j]) !== (t[i] === t[j])) return false;
          for (const m of M) if ((s[i] === m) !== (t[i] === m)) return false;
        }
        return true;
      }
    }
    throw new Error('evalCond: unknown op ' + c.op);
  }
  const reserved = (n, lineNo) => { if (KEYWORDS.has(n)) throw new Error(`line ${lineNo}: "${n}" is reserved (and, or, not and mod are words of conditions)`); };
  // a name: no white space, no _ or - (_ starts the atoms of a name, - starts ->), none of ( ) [ ] { } , : ; | = ! ≠ ~
  // ¬ ∧ ∨ # * \ < >, and not one of the words that start a line
  const NAME = /^[^\s()[\]{},:;|=!≠~¬∧∨#*\\<>_-]+$/u;
  const HEADS = new Set(['orbit', 'object', 'generator']);
  const camel = n => n.split(/[_-]+/).filter(Boolean).map((w, i) => i ? w[0].toUpperCase() + w.slice(1) : w).join('');
  function checkName(n, lineNo) {
    if (NAME.test(n) && !HEADS.has(n)) return n;
    if (HEADS.has(n)) throw new Error(`line ${lineNo}: "${n}" starts a line and cannot be a name`);
    if (/[_-]/.test(n) && /^[^\s()[\]{},:;|=!≠~¬∧∨#*\\<>]+$/u.test(n)) throw new Error(`line ${lineNo}: "${n}" is not a name: names have no _ or - (write CamelCase, e.g. ${camel(n)})`);
    if (/\\/.test(n)) throw new Error(`line ${lineNo}: "${n}": a LaTeX command is typed in the box, where \\bot then a space gives ⊥`);
    throw new Error(`line ${lineNo}: cannot read the name "${n}"`);
  }
  // Name or Name_{a, b, …}: {name, args} (args null without _{…})
  function parseNamed(s, lineNo, what) {
    s = s.trim();
    const m = s.match(/^([^\s_{}]+)\s*(?:_\s*\{([^{}]*)\})?$/);
    if (!m) {
      if (!s) throw new Error(`line ${lineNo}: ${what} needs a name`);
      if (/[[(]/.test(s)) throw new Error(`line ${lineNo}: write the atoms as ${s.replace(/\s*[[(].*$/, '')}_{a, b}, not in [ ] or ( )`);
      throw new Error(`line ${lineNo}: cannot read "${s}": write Name or Name_{a, b}`);
    }
    const args = m[2] === undefined ? null : m[2].split(/[\s,]+/).filter(Boolean);
    return { name: checkName(m[1], lineNo), args: args && args.map(a => checkName(a, lineNo)) };
  }

  function parse(text) {
    const lines = text.split(/\r?\n/);
    const orbits = [], objects = [], gens = [], warnings = [];
    let cur = null;
    // a pattern: Name(t, …), Name{t, …}, Name; t a name or *
    const parsePat = (s, lineNo) => {
      s = s.trim();
      const m = s.match(/^([^\s(){}]+)\s*(?:[({]\s*(.*?)\s*[)}])?$/);
      if (!m) throw new Error(s ? `line ${lineNo}: cannot read the pattern "${s}"` : `line ${lineNo}: a pattern is missing`);
      const args = m[2] ? m[2].split(',').map(x => x.trim()).filter(Boolean) : null;
      return { name: checkName(m[1], lineNo), args: args && args.map(a => a === '*' ? a : checkName(a, lineNo)) };
    };
    // a pattern and its condition after its first "|" (null: none)
    const splitBar = (line, lineNo) => {
      const k = line.indexOf('|');
      return k < 0 ? { head: line, cond: null } : { head: line.slice(0, k), cond: parseCond(line.slice(k + 1), lineNo) };
    };
    // the text of a header line before its final "=", or an error saying what to write
    const beforeEq = (rest, lineNo, kw) => {
      const r = rest.trim();
      if (r.endsWith('=')) return r.slice(0, -1).trim();
      if (r.includes('=')) throw new Error(`line ${lineNo}: end the ${kw} line with =, and put its ${kw === 'object' ? 'members' : 'rules'} on the lines below`);
      throw new Error(`line ${lineNo}: end the ${kw} line with =`);
    };
    lines.forEach((raw, i) => {
      const lineNo = i + 1;
      const line = raw.replace(/#.*$/, '').trim();
      if (!line) return;
      let m;
      if ((m = line.match(/^orbit(?=\s|$)\s*(.*)$/))) {
        const om = m[1].match(/^(\S+)\s+(\d+)(.*)$/);
        if (!om) throw new Error(`line ${lineNo}: write orbit Name dim, e.g. orbit Pair 2`);
        const name = checkName(om[1], lineNo), dim = +om[2]; const rest = om[3].trim();
        let group = null, style = 'tuple';
        if (!rest || rest === 'triv') group = C.trivGroup(dim);
        else if (rest === 'sym') { group = C.symGroup(dim); style = 'set'; }
        else if ((m = rest.match(/^gens\s+(.*)$/))) {
          const gs = m[1].split(';').map(s => s.trim().split(',').map(Number));
          for (const g of gs) if (g.length !== dim || new Set(g).size !== dim || g.some(x => !(x >= 0 && x < dim))) throw new Error(`line ${lineNo}: "${g.join(',')}" is not a permutation of 0…${dim - 1}`);
          group = C.permClosure(dim, gs);
        } else throw new Error(`line ${lineNo}: unknown group "${rest}" (use triv, sym or gens …)`);
        if (orbits.some(o => o.name === name)) throw new Error(`line ${lineNo}: orbit ${name} is declared twice`);
        orbits.push({ name, dim, group, style, lineNo });
        cur = null;
      } else if ((m = line.match(/^object(?=\s|_|\[|$)\s*(.*)$/))) {
        const old = m[1].match(/^(\S*?)\s*\[([^\]]*)\]/);
        if (old) throw new Error(`line ${lineNo}: write the parameters after _: object ${old[1] || 'A'}_{${old[2].trim().split(/[\s,]+/).filter(Boolean).join(', ')}} =`);
        const h = parseNamed(beforeEq(m[1], lineNo, 'object'), lineNo, 'an object');
        cur = { kind: 'object', name: h.name, params: h.args || [], members: [], lineNo };
        if (cur.name === 'Q') throw new Error(`line ${lineNo}: Q is the whole ambient set and cannot be redeclared`);
        objects.push(cur);
      } else if ((m = line.match(/^generator(?=\s|_|\[|:|=|$)\s*(.*)$/))) {
        if (/^\[/.test(m[1])) throw new Error(`line ${lineNo}: write the atoms after the name: generator Name_{a, b} : … =`);
        const rest = beforeEq(m[1], lineNo, 'generator');
        const ci = rest.indexOf(':');
        const head = ci >= 0 ? rest.slice(0, ci) : rest, typing = ci >= 0 ? rest.slice(ci + 1).trim() : null;
        if (!head.trim()) throw new Error(`line ${lineNo}: name the generator, e.g. generator g_{a} : … =`);
        const h = parseNamed(head, lineNo, 'a generator');
        let src = null, tgt = null;
        if (typing !== null) {
          const tm = typing.split('->');
          if (tm.length !== 2) throw new Error(`line ${lineNo}: write the type as ": Source_{a} -> Target_{b}"`);
          src = parseNamed(tm[0], lineNo, 'the source'); tgt = parseNamed(tm[1], lineNo, 'the target');
        }
        cur = { kind: 'gen', supp: h.args || [], label: h.name, src, tgt, rules: [], lineNo };
        gens.push(cur);
      } else if (/^gen(?=\s|\[|$)/.test(line)) {
        throw new Error(`line ${lineNo}: write generator Name_{a, b} : Source -> Target = (the old "gen [a b] Name" is gone)`);
      } else if (!cur) {
        throw new Error(`line ${lineNo}: cannot read "${line}": a member follows an object line, a rule a generator line`);
      } else if (cur.kind === 'object') {
        let s = line;
        if (s.startsWith('|')) s = s.slice(1).trim();
        else if (cur.members.length) throw new Error(`line ${lineNo}: start a further member with |, e.g. "| ${s}" (the object is the union of its members)`);
        if (!s) throw new Error(`line ${lineNo}: a member is missing after |`);
        if (s.includes('->')) throw new Error(`line ${lineNo}: a member has no ->; rules belong to a generator`);
        const { head, cond } = splitBar(s, lineNo);
        const p = head.trim() === '*' || head.trim() === 'all' ? { name: '*', args: null } : parsePat(head, lineNo);
        if (cond && p.args === null) throw new Error(`line ${lineNo}: name the entries to add a condition, e.g. "Pair(x, y) | x != a"`);
        cur.members.push({ pat: p, cond, lineNo, text: line });
      } else {
        if (line.startsWith('|')) throw new Error(`line ${lineNo}: a rule does not start with | (only further members of an object do)`);
        const ai = line.indexOf('->');
        if (ai < 0) throw new Error(`line ${lineNo}: a rule needs ->, e.g. Pair(x, y) | x != a -> Pair(y, x)`);
        const left = line.slice(0, ai), right = line.slice(ai + 2);
        if (right.includes('->')) throw new Error(`line ${lineNo}: one -> per rule`);
        if (right.includes('|')) throw new Error(`line ${lineNo}: put the condition before ->, e.g. "${left.trim()} | ${right.slice(right.indexOf('|') + 1).trim()} -> ${right.slice(0, right.indexOf('|')).trim()}"`);
        const { head, cond } = splitBar(left, lineNo);
        cur.rules.push({ lhs: parsePat(head, lineNo), rhs: parsePat(right, lineNo), cond, lineNo, text: line });
      }
    });
    if (!orbits.length) throw new Error('no orbit declared: start with a line such as "orbit Atom 1"');
    for (const o of orbits) if (C.RESERVED.test(o.name) || o.name === '—') throw new Error(`line ${o.lineNo}: the orbit name ${o.name} is reserved (collapse points ⊥₁, ⊥₂, … and —)`);
    return { orbits, objects, gens, opts: {}, warnings };
  }

  // match a pattern (names) against a key pattern k (ids/vars), under the orbit's group
  function* matches(orb, args, kt, isAtom, atomId) {
    for (const gp of orb.group) {
      const perm = kt.map((_, i) => kt[gp[i]]);
      const bind = new Map(); let ok = true;
      for (let i = 0; i < perm.length && ok; i++) {
        const a = args[i], e = perm[i];
        if (a === '*') continue;
        if (isAtom(a)) { if (e !== atomId(a)) ok = false; }
        else if (bind.has(a)) { if (bind.get(a) !== e) ok = false; }
        else bind.set(a, e);
      }
      if (ok) yield { perm, bind };
    }
  }

  function build(parsed) {
    const D = Math.max(1, C.maxOf(parsed.orbits, o => o.dim));
    const space = C.makeSpace(parsed.orbits, D);
    const atomIds = new Map(); const atomNames = [];
    const atomId = name => { if (!atomIds.has(name)) { atomIds.set(name, atomNames.length + 1); atomNames.push(name); } return atomIds.get(name); };
    const R = p => C.render(space, p, atomNames);

    // ---- objects
    const objDecls = new Map();
    objDecls.set('Q', { name: 'Q', params: [], members: [{ pat: { name: '*', args: null }, cond: null }], lineNo: 0, implicit: true });
    for (const o of parsed.objects) {
      if (objDecls.has(o.name)) throw new Error(`line ${o.lineNo}: object ${o.name} is declared twice`);
      if (new Set(o.params).size !== o.params.length) throw new Error(`line ${o.lineNo}: repeated parameter`);
      for (const p of o.params) reserved(p, o.lineNo);
      if (!o.members.length) throw new Error(`line ${o.lineNo}: object ${o.name} has no members; list them on the lines below, e.g. "Atom(x)"`);
      for (const mb of o.members) {
        if (mb.pat.name === '*') continue;
        const orb = space.byName.get(mb.pat.name);
        if (!orb) throw new Error(`line ${mb.lineNo}: unknown orbit "${mb.pat.name}"`);
        if (mb.pat.args === null) mb.pat.args = Array(orb.dim).fill('*');
        if (mb.pat.args.length !== orb.dim) throw new Error(`line ${mb.lineNo}: orbit ${orb.name} has dimension ${orb.dim}, got ${mb.pat.args.length} entries`);
        const vars = mb.pat.args.filter(a => a !== '*' && !o.params.includes(a));
        if (new Set(vars).size !== vars.length) throw new Error(`line ${mb.lineNo}: repeated variable`);
        for (const v of vars) reserved(v, mb.lineNo);
        for (const z of condNames(mb.cond)) if (!o.params.includes(z) && !vars.includes(z)) throw new Error(`line ${mb.lineNo}: unknown name "${z}" in the condition`);
      }
      objDecls.set(o.name, o);
    }
    // the set of points of the object `decl` with its parameters set to the atoms `ids`
    const instanceSet = (decl, ids) => {
      const pmap = new Map(decl.params.map((p, i) => [p, ids[i]]));
      const isAtom = n => pmap.has(n);
      return C.setFromPred(space, ids, k => {
        if (space.orbits[k.o].bot) return false;
        for (const mb of decl.members) {
          if (mb.pat.name === '*') return true;
          const orb = space.byName.get(mb.pat.name);
          if (orb.index !== k.o) continue;
          for (const { bind } of matches(orb, mb.pat.args, k.t, isAtom, n => pmap.get(n))) {
            const val = n => pmap.has(n) ? pmap.get(n) : bind.get(n);
            if (evalCond(mb.cond, val)) return true;
          }
        }
        return false;
      });
    };
    const objects = [], warnings = (parsed.warnings || []).slice();
    const warn = (lineNo, text) => warnings.push({ lineNo, text });
    for (const [name, decl] of objDecls) {
      if (decl.implicit && parsed.objects.length) continue; // added below if used
      const ids = decl.params.map(atomId);
      const W = instanceSet(decl, ids);
      if (C.setEmpty(space, W)) throw new Error(`line ${decl.lineNo}: object ${name} is empty`);
      // parameters beyond the least support of the set: allowed, with a warning; with none left the object may be
      // written without its parameters
      const unused = decl.params.filter((p, i) => !W.supp.includes(ids[i]));
      if (unused.length && !decl.implicit) warn(decl.lineNo, `${name} does not depend on ${unused.join(', ')}`);
      decl.indep = W.supp.length === 0;
      objects.push({ name, params: decl.params, ids, obj: C.mkObj(space, [W]) });
    }

    // ---- generators
    const named = (n, args) => n + (args.length ? '_{' + args.join(',') + '}' : '');
    const gens = parsed.gens.map((g, gi) => {
      const suppIds = g.supp.map(atomId);
      const label = g.label || ('g' + (gi + 1));
      if (new Set(suppIds).size !== suppIds.length) throw new Error(`line ${g.lineNo}: repeated atom in ${label}_{${g.supp.join(', ')}}`);
      for (const a of g.supp) reserved(a, g.lineNo);
      const suppSet = new Set(g.supp);
      // {decl, args, shown}: an object with parameters may be written without them when it does not depend on them
      const typ = p => {
        if (!p) {
          if (parsed.objects.length) throw new Error(`line ${g.lineNo}: objects are declared, so give ${label} a type, e.g. "generator ${label}_{a} : A_{a} -> A_{a} ="`);
          return { decl: objDecls.get('Q'), args: [], shown: 'Q' };
        }
        const decl = objDecls.get(p.name);
        if (!decl) throw new Error(`line ${g.lineNo}: unknown object "${p.name}"`);
        if (p.args === null && decl.params.length) {
          if (!decl.indep) throw new Error(`line ${g.lineNo}: ${p.name} depends on its parameters: write ${p.name}_{…} with atoms of ${label}`);
          return { decl, args: decl.params, shown: p.name };
        }
        const args = p.args || [];
        if (args.length !== decl.params.length) throw new Error(`line ${g.lineNo}: object ${p.name} has ${decl.params.length} parameter(s), got ${args.length}`);
        for (const a of args) if (!suppSet.has(a)) throw new Error(`line ${g.lineNo}: ${a} is not an atom of ${label}: declare it, as in ${label}_{${[...g.supp, a].join(', ')}}`);
        if (new Set(args).size !== args.length) throw new Error(`line ${g.lineNo}: the parameters of ${p.name} must be distinct atoms`);
        return { decl, args, shown: named(p.name, args) };
      };
      const st = typ(g.src), tt = typ(g.tgt);
      const srcW = instanceSet(st.decl, st.args.map(atomId)), tgtW = instanceSet(tt.decl, tt.args.map(atomId));
      for (const t of [st, tt]) if (t.decl.implicit && !objects.some(o => o.name === 'Q')) objects.push({ name: 'Q', params: [], ids: [], obj: C.mkObj(space, [instanceSet(t.decl, [])]) });
      const rules = g.rules.map(r => {
        const chk = (p, side) => {
          const orb = space.byName.get(p.name);
          if (!orb) throw new Error(`line ${r.lineNo}: unknown orbit "${p.name}"`);
          const args = p.args || [];
          if (args.length !== orb.dim) throw new Error(`line ${r.lineNo}: orbit ${p.name} has dimension ${orb.dim}, got ${args.length} entries (${side})`);
          return orb;
        };
        const lo = chk(r.lhs, 'left'), ro = chk(r.rhs, 'right');
        r.lhs.args = r.lhs.args || []; r.rhs.args = r.rhs.args || [];
        if (r.lhs.args.includes('*')) throw new Error(`line ${r.lineNo}: use a variable instead of * in rules`);
        const lvars = r.lhs.args.filter(a => !suppSet.has(a));
        if (new Set(lvars).size !== lvars.length) throw new Error(`line ${r.lineNo}: repeated variable on the left`);
        for (const v of lvars) reserved(v, r.lineNo);
        for (const a of r.rhs.args) if (!suppSet.has(a) && !lvars.includes(a)) throw new Error(`line ${r.lineNo}: "${a}" on the right is neither an atom of ${label} nor a variable of the left`);
        for (const z of condNames(r.cond)) if (!suppSet.has(z) && !lvars.includes(z)) throw new Error(`line ${r.lineNo}: unknown name "${z}" in the condition`);
        return { ...r, lo, ro };
      });
      const table = new Map();
      let fixed = 0;
      for (const k of C.enumKeys(space, suppIds)) {
        if (k.o === space.UNDEF || !C.setHas(space, srcW, k)) continue;   // outside the source: no row
        const orb = space.orbits[k.o];
        let chosen = null; const results = [];
        for (const r of rules) {
          if (r.lo.index !== k.o) continue;
          for (const { bind } of matches(orb, r.lhs.args, k.t, n => suppSet.has(n), n => atomIds.get(n))) {
            const val = n => suppSet.has(n) ? atomIds.get(n) : bind.get(n);
            if (!evalCond(r.cond, val)) continue;
            const rt = r.rhs.args.map(val);
            if (new Set(rt).size !== rt.length) throw new Error(`line ${r.lineNo}: the rule produces a repeated atom on ${R(k)}`);
            results.push({ o: r.ro.index, t: rt });
          }
          if (results.length) { chosen = r; break; }
        }
        // a point no rule covers is fixed; it must lie in the target
        if (!chosen) {
          if (!C.setHas(space, tgtW, k)) throw new Error(`line ${g.lineNo}: no rule of ${label} covers ${R(k)}, so it is fixed, but ${R(k)} is not in the target ${tt.shown}`);
          table.set(k.key, { o: k.o, t: k.t.slice() }); fixed++;
          continue;
        }
        const r0 = results[0];
        for (const r of results) if (!C.patEq(space, r, r0)) throw new Error(`line ${chosen.lineNo}: the rule is not well defined on ${R(k)} (gives ${R(r0)} and ${R(r)})`);
        for (const gp of orb.group) {
          const perm = k.t.map((_, i) => k.t[gp[i]]);
          const c = C.canon(orb, perm);
          if (c.key !== k.key) continue;
          const sigma = new Map(); c.map.forEach((orig, j) => sigma.set(orig, -(j + 1)));
          const rt = r0.t.map(e => e < 0 ? sigma.get(e) : e);
          if (!C.patEq(space, { o: r0.o, t: rt }, r0)) throw new Error(`line ${chosen.lineNo}: the value ${R(r0)} is not invariant under the symmetries of ${R(k)}, so this is not a function on the quotient`);
        }
        if (!C.setHas(space, tgtW, r0)) throw new Error(`line ${chosen.lineNo}: the value ${R(r0)} of ${R(k)} is not a point of the target ${tt.shown}`);
        table.set(k.key, r0);
      }
      const f = C.reduceSupport(space, C.mkFun(space, suppIds, table));
      const m = C.mkMorph(space, f, C.mkObj(space, [srcW]), C.mkObj(space, [tgtW]));
      const inU = new Set(m.U);
      const unused = g.supp.filter(a => !inU.has(atomIds.get(a)));
      if (unused.length) warn(g.lineNo, `${label} does not depend on ${unused.join(', ')}`);
      if (fixed && !g.src) warn(g.lineNo, `no type, so ${label} : Q -> Q: everything else in Q is implicitly fixed`);
      return { m, label, declOrder: suppIds.filter(a => inU.has(a)), declared: g.supp, src: st.shown, tgt: tt.shown, text: g.rules.map(r => r.text), lineNo: g.lineNo };
    });
    if (!gens.length) throw new Error('no generator: add a block starting with "generator g_{a} ="');
    return { space, atomNames, objects, gens, opts: parsed.opts || {}, warnings, D };
  }

  return { parse, build, parseCond, condNames, evalCond, KEYWORDS };
})();
if (typeof module !== 'undefined') module.exports = DSL;

