// ============================================================================
//  test/fixtures/examples.js — the library used by the fixture build when
//  src/examples.js does not exist yet. Texts: design Appendix A; metadata:
//  design §5. The engine side's src/examples.js replaces it (same fields).
//  Fields: id, group, title, expect (short, on the button), verdict, count?,
//  where (place in the notes), note (remarks), path (expected path, one line),
//  heavy, time (measured run time, null until known), dsl.
// ============================================================================
const Examples = [
  { id: 'del', group: '§1–§2: traps and leaks', title: 'del_a on 𝔸 ⊔ {⊥}', expect: 'leak del_a, (a, ∅)', verdict: 'leak',
    where: '§1 running example; margins of Definitions 4 and 5, §4.2',
    note: 'Lemma 14 labels it a leak; Definition 5\'s check finds that both clauses hold.',
    path: 'Σ (1,1) §7 → §6 → §5 (K = 1) → §4 (⊥₁): Δ\' on X/X (0,2) → §3; N = 4 → del_a not canonical at a → Lemma 14 Step 1 → leak', heavy: false, time: null,
    dsl: `# del: del_a on 𝔸 ⊔ {⊥} (§1 running example)
orbit p 1        # 𝔸
orbit ⊥ 0
gen [a] del
  p(a) -> ⊥
  p(x) -> p(x)
  ⊥ -> ⊥
` },
  { id: 'const', group: '§1–§2: traps and leaks', title: 'const_a', expect: 'closed, 2 orbits', verdict: 'closed', count: 2, where: '§1', note: '',
    path: '§7: const low, Σ_top = ∅; Γ = Σ; Γ\' at (0,2) → §3: 2 orbits; Claim 26; Theorem 27', heavy: false, time: null,
    dsl: `# const: const_a on 𝔸 ⊔ {⊥} (§1)
orbit p 1
orbit ⊥ 0
gen [a] const
  p(x) -> p(a)
  ⊥ -> ⊥
` },
  { id: 'h', group: '§1–§2: traps and leaks', title: 'h_a', expect: 'closed, 3 orbits', verdict: 'closed', count: 3, where: 'margin of Definition 4', note: 'The orbits: id, h_a, everything ↦ ⊥.',
    path: 'as const', heavy: false, time: null,
    dsl: `# h: h_a on 𝔸 ⊔ {⊥} (margin of Definition 4)
orbit p 1
orbit ⊥ 0
gen [a] h
  p(a) -> p(a)
  p(x) -> ⊥
  ⊥ -> ⊥
` },
  { id: 'swap', group: '§1–§2: traps and leaks', title: 'transpositions (a b)', expect: 'trap (a b), (a, ∅)', verdict: 'trap', where: 'margin of Definition 5', note: '',
    path: '§7 → §6 → §5 (K = 1) → §4: X/X = {⌜⊥₁⌝}, N = 8 → (a b) not canonical at a → Lemma 14 Step 1 → trap', heavy: false, time: null,
    dsl: `# swap: the transpositions (a b) of 𝔸 (margin of Definition 5)
orbit p 1
gen [a b] t
  p(a) -> p(b)
  p(b) -> p(a)
  p(x) -> p(x)
` },
  { id: 'gabc', group: '§3: the base case', title: 'g_abc : {a, b} → {b, c}', expect: 'closed, 5 orbits', verdict: 'closed', count: 5, where: '§3 margin', note: '',
    path: 'Σ (0,2): §3 base case only', heavy: false, time: null,
    dsl: `# gabc: g_abc : {a, b} -> {b, c} (§3, base case)
orbit p 1
object P [a b]
  p(a)
  p(b)
gen [a b c] g : P(a, b) -> P(b, c)
  p(a) -> p(b)
  p(b) -> p(c)
` },
  { id: 'tab', group: '§4: generically canonical', title: 't_ab : 𝔸 ∖ {a} → 𝔸 ∖ {b}', expect: 'trap, (b, {a})', verdict: 'trap', where: '§4.2 margin, cautionary remark',
    note: 'The page finds ψ = t(a,d) t(d,c) t(c,b) t(b,a), the 3-cycle b → c → d → b, not the margin\'s t_ab t_bc t_ca.',
    path: '§7 → §6 → §5 (K = 1) → §4 → §3; t canonical; t_cb t_ba not canonical at b → Lemma 14 Step 2, then Step 1 → trap', heavy: false, time: null,
    dsl: `# tab: t_ab : 𝔸 ∖ {a} -> 𝔸 ∖ {b}, b ↦ a (§4.2)
orbit p 1
object A [a]
  p(x) | x != a
gen [a b] t : A(a) -> A(b)
  p(b) -> p(a)
  p(x) -> p(x)
` },
  { id: 'sec4', group: '§4: generically canonical', title: 'the §4 running example', expect: 'closed, 34 orbits', verdict: 'closed', count: 34, where: '§4 running example (as input)',
    note: 'Restrictions L_abc → L_a\'b\'c\' of q_a\'b\'c\', a\' = b (7 generator orbits). ⟨Σ~⟩ has 34·36 = 1224 orbits (derived, not brute-forced).',
    path: '§7 → §6: 6 object orbits → §5: K = 36 → round 0: 6 calls of Theorem 15, the first with M\' = 5398, N = 205,115 → E stable by k = 6 (D1) → Lemma 23(c): 34', heavy: true, time: null,
    dsl: `# sec4: the §4 running example: restrictions L_abc -> L_a'b'c' of q_a'b'c', a' = b
orbit D 2
object L [a b c]
  D(b, x) | x != b
  D(a, c)
# b' = d, c' = e; one line per way d, e may meet a, c
gen [a b c d e] q : L(a, b, c) -> L(b, d, e)
  D(b, d) -> D(b, e)
  D(b, x) -> D(d, x)
  D(a, c) -> D(d, b)
gen [a b c e] q : L(a, b, c) -> L(b, a, e)
  D(b, a) -> D(b, e)
  D(b, x) -> D(a, x)
  D(a, c) -> D(a, b)
gen [a b c e] q : L(a, b, c) -> L(b, c, e)
  D(b, c) -> D(b, e)
  D(b, x) -> D(c, x)
  D(a, c) -> D(c, b)
gen [a b c d] q : L(a, b, c) -> L(b, d, a)
  D(b, d) -> D(b, a)
  D(b, x) -> D(d, x)
  D(a, c) -> D(d, b)
gen [a b c d] q : L(a, b, c) -> L(b, d, c)
  D(b, d) -> D(b, c)
  D(b, x) -> D(d, x)
  D(a, c) -> D(d, b)
gen [a b c] q : L(a, b, c) -> L(b, a, c)
  D(b, a) -> D(b, c)
  D(b, x) -> D(a, x)
  D(a, c) -> D(a, b)
gen [a b c] q : L(a, b, c) -> L(b, c, a)
  D(b, c) -> D(b, a)
  D(b, x) -> D(c, x)
  D(a, c) -> D(c, b)
` },
  { id: 'delconst', group: '§5: strong objects', title: '{del_a, const_a}', expect: 'leak del_a, (a, ∅)', verdict: 'leak', where: '§5 margin', note: '',
    path: '§7: del top, const low → TOP raises as in del, before Γ is built', heavy: false, time: null,
    dsl: `# delconst: {del_a, const_a} (§5, top and low)
orbit p 1
orbit ⊥ 0
gen [a] del
  p(a) -> ⊥
  p(x) -> p(x)
  ⊥ -> ⊥
gen [a] const
  p(x) -> p(a)
  ⊥ -> ⊥
` },
  { id: 'se', group: '§5: strong objects', title: 's and e_bc on 𝔸^(2) ⊔ {⊤}', expect: 'closed, 4 orbits', verdict: 'closed', count: 4, where: '§5 running example',
    note: 'The orbits: id, s, e_bc, e_bc s.',
    path: '§7 (all top) → §6 → §5: K = 2; round 0: Δ_X† = {e_bc} → §4 → §3, N = 16; round 1: Δ_X† = {id, e} → §4; k + 1 = K: stop', heavy: false, time: null,
    dsl: `# se: s and e_bc on 𝔸^(2) ⊔ {⊤} (§5 running example)
orbit D 2
orbit ⊤ 0
gen [] s
  D(x, y) -> D(y, x)
  ⊤ -> ⊤
gen [b c] e
  ⊤ -> D(b, c)
  D(x, y) -> D(x, y)
` },
  { id: 'binom', group: '§5: strong objects', title: '𝔸^(2) → (𝔸 choose 2)', expect: 'closed, 3 orbits', verdict: 'closed', count: 3, where: '§5, margin of Lemma 19', note: '',
    path: '§5: |X†| = 2, |Y†| = 1, f† constant, K = 4; every Δ_X† empty; E_2 = E_1 at k = 1: stop (not in the text)', heavy: false, time: null,
    dsl: `# binom: f : 𝔸^(2) -> (𝔸 choose 2), (b, c) ↦ {b, c} (§5, margin of Lemma 19)
orbit D 2
orbit S 2 sym
object X
  D(x, y)
object Y
  S{x, y}
gen [] f : X -> Y
  D(x, y) -> S{x, y}
` },
  { id: 'nonstrong', group: '§6: nominalisation', title: '𝔸 ∖ {a, b}, not strong', expect: 'closed, 1 orbit', verdict: 'closed', count: 1, where: '§6 margin (the object); its identities as generators (not in the notes)', note: '',
    path: '§6: one object orbit {(a,b)}×X; Σ~ has 2 orbits → §5 (K = 1) → §4 → ⟨Σ~⟩ 2 orbits → Lemma 23(c): 1', heavy: false, time: null,
    dsl: `# nonstrong: 𝔸 ∖ {a, b} is not strong (§6); its identities as generators
orbit p 1
object N [a b]
  p(x) | x != a, x != b
gen [a b] id : N(a, b) -> N(a, b)
  p(x) -> p(x)
` },
  { id: 'qabc', group: '§7: low generators', title: 'q_abc on 𝔸^(2)', expect: 'closed, 100 orbits', verdict: 'closed', count: 100, where: '§7 margin', note: 'The count is by brute force on pools of 6, 7, 8; the notes give none.',
    path: 'Σ (2,1) §7: q low, Γ = Σ → Γ\' (1,1) → §7 again (contains sec4\'s computation) → Γ\'\' at dimension 0 → §3; Claim 26 twice', heavy: true, time: null,
    dsl: `# qabc: q_abc on 𝔸^(2) (§7 example)
max-time 120
orbit D 2
gen [a b c] q
  D(a, b) -> D(a, c)
  D(a, x) -> D(b, x)
  D(x, y) -> D(b, a)
` },
  { id: 'lift1', group: 'Not in the notes: Claim 11', title: 'd_a: a ↦ ⊥ (Transfer case)', expect: 'leak d_a, (a, ∅)', verdict: 'leak', where: 'not in the notes; tests Claim 11, Transfer case', note: '',
    path: '§4 at (2,1) (⊥₁) → Δ\' (1,1) → nested §7 → §6 → §5 → §4 (⊥₂) → Lemma 14 → leak over Δ\' → Claim 11: Transfer case', heavy: false, time: null,
    dsl: `# lift1: d_a on 𝔸^(2) ⊔ 𝔸 ⊔ {⊥}: a ↦ ⊥ (not in the notes; Claim 11, Transfer case)
orbit D 2
orbit p 1
orbit ⊥ 0
gen [a] d
  p(a) -> ⊥
  p(x) -> p(x)
  D(x, y) -> D(x, y)
  ⊥ -> ⊥
` },
  { id: 'lift2', group: 'Not in the notes: Claim 11', title: 'd_ab: a ↦ (a, b) (remaining case)', expect: 'trap, (a\', {a, b})', verdict: 'trap', where: 'not in the notes; tests Claim 11, the remaining case', note: '',
    path: 'as lift1, but ⌜a⌝h = ⌜⊥₁⌝ → remaining case: i = n = 1, π = (a a\'); φ_1 and g canonical → trap', heavy: false, time: null,
    dsl: `# lift2: d_ab on 𝔸^(2) ⊔ 𝔸 ⊔ {⊥}: a ↦ (a, b) (not in the notes; Claim 11, remaining case)
orbit D 2
orbit p 1
orbit ⊥ 0
gen [a b] d
  p(a) -> D(a, b)
  p(x) -> p(x)
  D(x, y) -> D(x, y)
  ⊥ -> ⊥
` },
];
if (typeof module !== 'undefined') module.exports = Examples;
