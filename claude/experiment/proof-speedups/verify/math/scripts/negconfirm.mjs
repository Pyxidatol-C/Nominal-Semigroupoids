import { checkCertFast, setup, K } from '../fast/research/lib.mjs';
import { L1, L3, landauPerm } from '../fast/research/families.mjs';
const show = (name, r) => console.log(name.padEnd(58), 'ok', r.ok, 'trap', r.trap, 'leak', r.leak, '| failed:', r.items.filter(i => !i.ok).map(i => i.label).join('; '));
// L3(4): e = 4, generator f has one declared atom b; letters {gen:0, atoms:[b]}
{ const ctx = setup(L3(4, landauPerm(4).sigma)); const Cc = ctx.Cc;
  const w = n => Array.from({ length: n }, () => ({ gen: 0, atoms: [1] }));
  const xb = K.point(Cc, 'D', [2, 3, 4, 1]), xg = K.point(Cc, 'D', [2, 3, 4, 5]);
  show('L3(4) f^4, x ∋ b, A = ∅ (genuine)', checkCertFast(Cc, { word: w(4), x: xb, A: [] }));
  show('L3(4) f^3, x ∋ b, A = ∅ (length e−1)', checkCertFast(Cc, { word: w(3), x: xb, A: [] }));
  show('L3(4) f^4, x ∌ b, A = ∅ (x not moved)', checkCertFast(Cc, { word: w(4), x: xg, A: [] }));
  show('L3(4) f^8 with b,b′ mixed, x ∋ b, A = ∅', checkCertFast(Cc, { word: [...w(4), ...Array.from({ length: 4 }, () => ({ gen: 0, atoms: [9] }))], x: xb, A: [] }));
  show('L3(4) f^4, x ∋ b, A = {1,2,3,4} (orbit 0-dim)', checkCertFast(Cc, { word: w(4), x: xb, A: [1, 2, 3, 4] }));
}
// L1(3): generator atoms [c1 c2 c3 b]; σ = 3-cycle. word of length 3 from O(2,3,4)
{ const lp = landauPerm(3); const ctx = setup(L1(3, lp.sigma)); const Cc = ctx.Cc;
  const s = lp.sigma; let c = [2, 3, 4]; const word = [];
  for (let i = 0; i < 3; i++) { word.push({ gen: 0, atoms: [...c, 1] }); c = s.map(j => c[j - 1]); }
  const x = K.point(Cc, 'p', [1]);
  show('L1(3) g^3 kill b=1, (p(1), {2,3,4}) (genuine)', checkCertFast(Cc, { word, x, A: [2, 3, 4] }));
  show('L1(3) same, A = {2,3} (A ⊉ supp X)', checkCertFast(Cc, { word, x, A: [2, 3] }));
  show('L1(3) first two letters only (not endo)', checkCertFast(Cc, { word: word.slice(0, 2), x, A: [2, 3, 4] }));
  show('L1(3) same word, x = p(9) (not moved)', checkCertFast(Cc, { word, x: K.point(Cc, 'p', [9]), A: [2, 3, 4] }));
  show('L1(3) same word, A ∋ 1: Orbit_A(p(1)) = {p(1)}', checkCertFast(Cc, { word, x, A: [1, 2, 3, 4] }));
}
