// research/families.mjs — the long-trap families as DSL text.
//
//   L1(K, σ)   category (q2-q3-shortest-traps.md, L1).  The note's object O_c = {c} × ((𝔸 ∖ C) ⊔ {⊥})
//              is tagged by the ordered tuple c.  The DSL identifies an object with its set of points,
//              so the tag is carried by the path edges T(c_1, c_2), …, T(c_{K−1}, c_K), which pin the
//              order of c (the set is strong, its only automorphism fixes every c_i).  The objects form
//              one orbit with Morley's (1, 1); g_{c,b} : O_c → O_{c∘σ} maps the edges along, b ↦ ⊥.
//              The category is isomorphic to the note's (O_c ↔ O_c, the same morphisms).
//   L3(d, σ)   monoid on 𝔸^(d) ⊔ {⊥}: f_b permutes coordinates by σ, tuples containing b ↦ ⊥.
//   cycle(p)   the cycle of equivariant objects X_0 → ⋯ → X_{p−1} → X_0, copies of 𝔸 ⊔ {⊥}:
//              X_i = {i}-tagged by a 0-dimensional point z_i; g_{i,b} : X_i → X_{i+1}, b ↦ ⊥.
//   Pm(m)      the permutation machine P_m (trap-length-gap/scripts/1/perm_machine.py), Φ the
//              lexicographic path through Sym(m) ending at id.
//   N3(p, q)   report 3 §5 (trap-length-gap/3-dimension-one.md), as in scripts/3.
// σ is given as an array of 1-based images: sigma[i−1] = σ(i).

export function permOrder(sigma) {
  const n = sigma.length, seen = new Array(n).fill(false);
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  let o = 1;
  for (let i = 0; i < n; i++) {
    if (seen[i]) continue;
    let L = 0, j = i; while (!seen[j]) { seen[j] = true; j = sigma[j] - 1; L++; }
    o = o / gcd(o, L) * L;
  }
  return o;
}
// a permutation of {1..n} of the largest order (Landau's g(n)), as a product of cycles of
// prime-power lengths
export function landauPerm(n) {
  const primes = []; for (let p = 2; p <= n; p++) if (primes.every(q => p % q)) primes.push(p);
  let best = { o: 1, parts: [] };
  const rec = (i, left, o, parts) => {
    if (o > best.o) best = { o, parts: parts.slice() };
    for (let k = i; k < primes.length; k++) {
      let pp = primes[k];
      while (pp <= left) { parts.push(pp); rec(k + 1, left - pp, o * pp, parts); parts.pop(); pp *= primes[k]; }
    }
  };
  rec(0, n, 1, []);
  const sigma = []; let start = 1;
  for (const L of best.parts) { for (let j = 0; j < L; j++) sigma.push(start + (j + 1) % L); start += L; }
  while (sigma.length < n) { sigma.push(sigma.length + 1); }
  return { sigma, order: best.o, cycles: best.parts };
}

export function L3(d, sigma) {
  const xs = Array.from({ length: d }, (_, i) => 'x' + (i + 1));
  const img = sigma.map(s => xs[s - 1]);
  return [
    `# L3(${d}): f_b permutes the coordinates by σ = [${sigma.join(',')}] (order ${permOrder(sigma)}), tuples containing b go to ⊥`,
    `orbit D ${d}`, 'orbit ⊥ 0',
    'gen [b] f',
    `  D(${xs.join(', ')}) -> D(${img.join(', ')}) | ${xs.map(x => x + ' != b').join(', ')}`,
    `  D(${xs.join(', ')}) -> ⊥`,
    '  ⊥ -> ⊥', ''].join('\n');
}

export function L1(K, sigma) {
  const cs = Array.from({ length: K }, (_, i) => 'c' + (i + 1));
  const cs2 = sigma.map(s => cs[s - 1]);          // (c∘σ)_i = c_{σ(i)}
  const edges = (v) => v.slice(0, -1).map((a, i) => `T(${a}, ${v[i + 1]})`);
  const E = edges(cs), E2 = edges(cs2);
  return [
    `# L1(${K}): g_{c,b} : O_c -> O_{c∘σ}, σ = [${sigma.join(',')}] (order ${permOrder(sigma)}); the tag c is carried by the path edges`,
    'orbit T 2', 'orbit p 1', 'orbit ⊥ 0',
    `object O [${cs.join(' ')}]`,
    ...E.map(e => '  ' + e),
    `  p(x) | ${cs.map(c => 'x != ' + c).join(', ')}`,
    '  ⊥',
    `gen [${cs.join(' ')} b] g : O(${cs.join(', ')}) -> O(${cs2.join(', ')})`,
    ...E.map((e, i) => `  ${e} -> ${E2[i]}`),
    '  p(b) -> ⊥',
    '  p(x) -> p(x)',
    '  ⊥ -> ⊥', ''].join('\n');
}

export function cycle(p) {
  const L = ['# cycle(' + p + '): X_0 -> X_1 -> … -> X_{p-1} -> X_0, copies of 𝔸 ⊔ {⊥}, tagged by z_i', 'orbit p 1', 'orbit ⊥ 0'];
  for (let i = 0; i < p; i++) L.push('orbit z' + i + ' 0');
  for (let i = 0; i < p; i++) L.push(`object X${i}`, '  p(x)', '  ⊥', '  z' + i);
  for (let i = 0; i < p; i++) {
    const j = (i + 1) % p;
    L.push(`gen [b] g${i} : X${i} -> X${j}`, '  p(b) -> ⊥', '  p(x) -> p(x)', '  ⊥ -> ⊥', `  z${i} -> z${j}`);
  }
  return L.join('\n') + '\n';
}

// P_m with Φ the lexicographic path through Sym(m) ending at id (perm_machine.py lex_path)
function* permutations(a) { if (a.length <= 1) { yield a.slice(); return; } for (let i = 0; i < a.length; i++) for (const p of permutations(a.slice(0, i).concat(a.slice(i + 1)))) yield [a[i], ...p]; }
export function Pm(m) {
  const id = [...Array(m).keys()];
  const P = [...permutations(id)].filter(p => p.join() !== id.join());
  const path = P.concat([id]);
  const nxt = new Map(path.slice(0, -1).map((p, i) => [p.join(), path[i + 1]]));
  nxt.set(id.join(), id);
  const tau0 = path[0];
  const cs = Array.from({ length: m }, (_, i) => 'c' + (i + 1));
  const reg = rho => rho.map(i => cs[i]);
  const ys = Array.from({ length: m }, (_, i) => 'y' + (i + 1));
  const L = [`# P_${m}: the permutation machine, Φ = the lexicographic path through Sym(${m}) ending at id`,
    'orbit I 1', `orbit M ${m + 1}`,
    `gen [p ${cs.join(' ')}] f`,
    `  I(p) -> M(p, ${reg(tau0).join(', ')})`,
    '  I(x) -> I(x)'];
  for (const rho of permutations(id)) L.push(`  M(p, ${reg(rho).join(', ')}) -> M(p, ${reg(nxt.get(rho.join()) || tau0).join(', ')})`);
  L.push(`  M(x, ${cs.join(', ')}) -> M(x, ${cs.join(', ')})`);
  L.push(`  M(x, ${ys.join(', ')}) -> I(x)`);
  return L.join('\n') + '\n';
}

// N3(p, q) (report 3 §5.1): one orbit per label, P0…P(p−1), Q0…Q(q−1), and I (ι, p ≥ 2 only)
export function N3(p, q) {
  const P = k => 'P' + (((k % p) + p) % p), Qn = k => 'Q' + (((k % q) + q) % q);
  const L = [`# N3(${p}, ${q}): α rotates C_p and C_q, β_b checks the phase (report 3 §5.1)`];
  for (let k = 0; k < p; k++) L.push(`orbit ${P(k)} 1`);
  for (let k = 0; k < q; k++) L.push(`orbit ${Qn(k)} 1`);
  if (p >= 2) L.push('orbit I 1');
  L.push('gen [] alpha');
  for (let k = 0; k < p; k++) L.push(`  ${P(k)}(x) -> ${P(k + 1)}(x)`);
  for (let k = 0; k < q; k++) L.push(`  ${Qn(k)}(x) -> ${Qn(k + 1)}(x)`);
  if (p >= 2) L.push('  I(x) -> I(x)');
  L.push('gen [b] beta');
  L.push(`  ${P(0)}(b) -> ${Qn(2)}(b)`, `  ${P(0)}(x) -> ${P(1)}(x)`);
  for (let k = 1; k < p; k++) L.push(`  ${P(k)}(x) -> I(x)`);
  L.push(`  ${Qn(0)}(x) -> ${Qn(1)}(x)`);
  for (let k = 1; k < q; k++) L.push(`  ${Qn(k)}(b) -> ${Qn(k + 2)}(b)`, `  ${Qn(k)}(x) -> ${P(1)}(x)`);
  if (p >= 2) L.push('  I(x) -> I(x)');
  return L.join('\n') + '\n';
}

// the clock machine (report 1 §3, clock_machine.py, monoid version, with review-1's repair of C3):
// the cycle ψ_0 … ψ_{P−1} = the first P non-identity permutations of Sym(m) in lexicographic order
export function clock(m, Pn) {
  const id = [...Array(m).keys()];
  const cyc = [...permutations(id)].filter(s => s.join() !== id.join()).slice(0, Pn);
  const idx = new Map(cyc.map((s, k) => [s.join(), k]));
  const cs = Array.from({ length: m }, (_, i) => 'c' + (i + 1));
  const reg = s => s.map(i => cs[i]).join(', ');
  const ys = Array.from({ length: m }, (_, i) => 'y' + (i + 1)).join(', ');
  const L = [`# clock(m = ${m}, P = ${Pn}): report 1 §3, monoid version`, `orbit R ${m + 1}`, `orbit Cl ${m + 1}`, 'orbit D 1'];
  cyc.forEach((lam, li) => {
    L.push(`gen [p ${cs.join(' ')}] f${li}`, '  D(x) -> D(x)');
    if (li === 0) L.push(`  R(p, ${cs.join(', ')}) -> Cl(p, ${reg(cyc[2 % Pn])})`);
    L.push(`  R(x, ${cs.join(', ')}) -> R(x, ${cs.join(', ')})`, `  R(x, ${ys}) -> D(x)`);
    L.push(`  Cl(x, ${reg(lam)}) -> Cl(x, ${reg(cyc[(li + 1) % Pn])})`);
    for (const s of cyc) if (s.join() !== lam.join()) { const e = li === 0 ? 2 : 1; L.push(`  Cl(p, ${reg(s)}) -> Cl(p, ${reg(cyc[(idx.get(s.join()) + e) % Pn])})`); }
    for (const c of cs) L.push(`  Cl(${c}, ${ys}) -> D(${c})`);
    L.push(`  Cl(x, ${ys}) -> R(x, ${cs.join(', ')})`);
  });
  return L.join('\n') + '\n';
}
