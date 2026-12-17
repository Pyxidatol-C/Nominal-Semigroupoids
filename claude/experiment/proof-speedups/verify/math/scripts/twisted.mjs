import { setup, piOf, twisted, O, C } from '../fast/research/lib.mjs';
import fs from 'node:fs';
const src = fs.readFileSync('./tp.mjs', 'utf8');
function dsl(K) {
  const cs = Array.from({ length: K }, (_, i) => 'c' + (i + 1)), cs2 = cs.map((_, i) => cs[(i + 1) % K]);
  const E = v => v.slice(0, -1).map((a, i) => `T(${a}, ${v[i + 1]})`);
  const nc = v => cs.map(c => `${v} != ${c}`).join(', ');
  return ['orbit T 2', 'orbit D 2', 'orbit ⊥ 0', `object O [${cs.join(' ')}]`, ...E(cs).map(e => '  ' + e), `  D(x, y) | ${nc('x')}, ${nc('y')}`, '  ⊥',
    `gen [${cs.join(' ')} b] g : O(${cs.join(', ')}) -> O(${cs2.join(', ')})`, ...E(cs).map((e, i) => `  ${e} -> ${E(cs2)[i]}`),
    '  D(x, y) -> D(y, x) | x != b, y != b', '  D(x, y) -> ⊥', '  ⊥ -> ⊥', ''].join('\n');
}
const ctx = setup(dsl(5)); const R = ctx.R; const m = ctx.input.gens[0].m;
const { pi, e } = piOf(m.src, m.tgt);
const ren = (mm, p) => O.renameM(R, mm, new Map(mm.U.map(a => [a, p.has(a) ? p.get(a) : a])));
const pow = (p, s) => { const o = new Map(); for (const a of p.keys()) { let b = a; for (let i = 0; i < s; i++) b = p.get(b); o.set(a, b); } return o; };
let seq = m, bad = 0, worst = 0;
for (let k = 1; k <= 64; k++) {
  if (k > 1) seq = O.composeM(R, seq, ren(m, pow(pi, k - 1)));
  const st = { compositions: 0 };
  const tw = twisted(R, m, [], pi, k, st).h;
  const same = O.objKey(tw.src) === O.objKey(seq.src) && O.objKey(tw.tgt) === O.objKey(seq.tgt) && C.fnKey(R.space, tw.F) === C.fnKey(R.space, seq.F);
  const bound = 2 * Math.floor(Math.log2(k));
  if (!same) bad++; if (st.compositions > bound) worst++;
  if (k <= 8 || k === 63 || k === 64) console.log('k', k, 'same as sequential', same, 'compositions', st.compositions, 'bound', bound, 'U', tw.U.length, 'vs f', m.U.length);
}
console.log('e =', e, 'mismatches', bad, 'over bound', worst);
