// ============================================================================
//  mt26-examples.js — the examples of MT26, for the tests of the engine (the run of MT26's proof). They were the page's
//  library until 2026-12-30 (round5.md); the page's is now src/examples.js. Verdicts are MT26's: closed, trap, leak.
//  Every example of design Appendix A and §5.
//  Texts: design Appendix A (same rules). No header comment: the selected chip names the example, its title says where.
//  Fields: id, label (the chip's text), hover (the chip's title: where in the notes and the
//  expected answer), group (chips are grouped by it, without a heading), verdict and count? (the
//  expected answer, which the page compares with its own), naiveTime (only where the naive
//  saturation takes more than about 2 s: the time in words; the chip is dashed and the run chip's
//  title adds it), dsl. The page reads only these.
//  Data for the tests and the record of the proof's runs: title, expect, where (place in the notes),
//  note (remarks), path (the proof's expected path, one line), heavy (sec4, qabc, shifter: long runs
//  of the proof, D2; the engine's tests skip them), time (heavy ones: the proof's measured run time
//  in words; light ones: in ms), measured (what the E-4 runs in test/heavy-timings.txt found, heavy ones),
//  and for the engine's tests:
//    strong  the expected end of Lemma 21's rounds, where the notes or the
//            design give one: {K, stop: 'K' | 'D1', k?}
//    needs   the milestone whose procedures the run reaches (E-2: SOLVE, BASE,
//            ALL, TOP, STRONG, GC up to the saturation; E-3: Lemma 14, Claim 11,
//            Claim 25)
// ============================================================================
const Examples = [
  { id: 'del', label: "del_a", hover: "§1 running example, del_a on 𝔸 ⊔ {⊥}: a leak, del_a at (a, ∅).", strong: { K: 1 }, needs: 'E-3', group: '§1–§2: traps and leaks', title: 'del_a on 𝔸 ⊔ {⊥}', expect: 'leak del_a, (a, ∅)', verdict: 'leak',
    where: '§1 running example; margins of Definitions 4 and 5, §4.2',
    note: 'Lemma 14 labels it a leak; Definition 5\'s check finds that both clauses hold.',
    path: 'Σ (1,1) §7 → §6 → §5 (K = 1) → §4 (⊥₁): Δ\' on X/X (0,2) → §3; N = 4 → del_a not canonical at a → Lemma 14 Step 1 → leak', heavy: false, time: 2,
    dsl: `orbit Atom 1     # 𝔸
orbit ⊥ 0
generator del_{a} =
  Atom(a) -> ⊥
  Atom(x) -> Atom(x)
  ⊥ -> ⊥
` },
  { id: 'const', label: "const_a", hover: "§1, const_a on 𝔸 ⊔ {⊥}: orbit-finite, 2 orbits.", needs: 'E-2', group: '§1–§2: traps and leaks', title: 'const_a', expect: 'closed, 2 orbits', verdict: 'closed', count: 2, where: '§1', note: '',
    path: '§7: const low, Σ_top = ∅; Γ = Σ; Γ\' at (0,2) → §3: 2 orbits; Claim 26; Theorem 27', heavy: false, time: 3,
    dsl: `orbit Atom 1
orbit ⊥ 0
generator const_{a} =
  Atom(x) -> Atom(a)
  ⊥ -> ⊥
` },
  { id: 'h', label: "h_a", hover: "Margin of Definition 4, h_a on 𝔸 ⊔ {⊥}: orbit-finite, 3 orbits.", needs: 'E-2', group: '§1–§2: traps and leaks', title: 'h_a', expect: 'closed, 3 orbits', verdict: 'closed', count: 3, where: 'margin of Definition 4', note: 'The orbits: id, h_a, everything ↦ ⊥.',
    path: 'as const', heavy: false, time: 4,
    dsl: `orbit Atom 1
orbit ⊥ 0
generator h_{a} =
  Atom(a) -> Atom(a)
  Atom(x) -> ⊥
  ⊥ -> ⊥
` },
  { id: 'swap', label: "(a b)", hover: "Margin of Definition 5, the transpositions of 𝔸: a trap, (a b) at (a, ∅).", strong: { K: 1 }, needs: 'E-3', group: '§1–§2: traps and leaks', title: 'transpositions (a b)', expect: 'trap (a b), (a, ∅)', verdict: 'trap', where: 'margin of Definition 5', note: '',
    path: '§7 → §6 → §5 (K = 1) → §4: X/X = {⌜⊥₁⌝}, N = 8 → (a b) not canonical at a → Lemma 14 Step 1 → trap', heavy: false, time: 1,
    dsl: `orbit Atom 1
generator t_{a, b} =
  Atom(a) -> Atom(b)
  Atom(b) -> Atom(a)
  Atom(x) -> Atom(x)
` },
  { id: 'gabc', label: "g_abc", hover: "§3 margin, g_abc : {a, b} → {b, c}: orbit-finite, 5 orbits.", needs: 'E-2', group: '§3: the base case', title: 'g_abc : {a, b} → {b, c}', expect: 'closed, 5 orbits', verdict: 'closed', count: 5, where: '§3 margin', note: '',
    path: 'Σ (0,2): §3 base case only', heavy: false, time: 3,
    dsl: `orbit Atom 1
object P_{a, b} =
  Atom(a)
  | Atom(b)
generator g_{a, b, c} : P_{a, b} -> P_{b, c} =
  Atom(a) -> Atom(b)
  Atom(b) -> Atom(c)
` },
  { id: 'tab', label: "t_ab", hover: "§4.2 margin, t_ab : 𝔸 ∖ {a} → 𝔸 ∖ {b}: a trap at (b, {a}).", strong: { K: 1 }, needs: 'E-3', group: '§4: generically canonical', title: 't_ab : 𝔸 ∖ {a} → 𝔸 ∖ {b}', expect: 'trap, (b, {a})', verdict: 'trap', where: '§4.2 margin, cautionary remark',
    note: 'The page finds ψ = t(a,d) t(d,c) t(c,b) t(b,a), the 3-cycle b → c → d → b, not the margin\'s t_ab t_bc t_ca.',
    path: '§7 → §6 → §5 (K = 1) → §4 → §3; t canonical; t_cb t_ba not canonical at b → Lemma 14 Step 2, then Step 1 → trap', heavy: false, time: 1,
    dsl: `orbit Atom 1
object A_{a} =
  Atom(x) | x != a
generator t_{a, b} : A_{a} -> A_{b} =
  Atom(b) -> Atom(a)
  Atom(x) -> Atom(x)
` },
  { id: 'sec4', label: "§4", hover: "The §4 running example, the restrictions L_abc → L_a'b'c' of q_a'b'c' with a' = b (here b' = d, c' = e; one generator for each way d, e meet a, c): orbit-finite, 34 orbits.", strong: { K: 36, stop: 'D1', k: 1 }, gc0: { Mp: 5398, Np: 9, ND: 5, N: 205115 }, needs: 'E-2', group: '§4: generically canonical', title: 'the §4 running example', expect: 'closed, 34 orbits', verdict: 'closed', count: 34, where: '§4 running example (as input)',
    note: 'Restrictions L_abc → L_a\'b\'c\' of q_a\'b\'c\', a\' = b (7 generator orbits). ⟨Σ~⟩ has 34·36 = 1224 orbits (derived, not brute-forced).',
    path: '§7 → §6: 6 object orbits → §5: K = 36 → round 0: 6 calls of Theorem 15, the first with M\' = 5398, N = 205,115 → E_1: 1224 orbits → round 1: 6 calls, N = 226,707 → E_2 = E_1 at k = 1: stop (D1, not in the text) → Lemma 23(c): 34', heavy: true, time: 'about 3–4 min', measured: 'in the page (headless Chrome 158, Apple silicon, integration run): closed, 34 orbits in 169 s, re-check ✓. Engine E-4 (Node 24, one core): closed, 34 orbits in 217 s (28 nodes, 12 calls of Theorem 15, 6.5 M compositions, 87,530 records, peak heap 1.7 GB); stop E_2 = E_1 at k = 1 (D1); first GC call of round 0: M\' = 5398, N\' = 9, N_Δ = 5, N = 205,115 in about 4 s; re-check ✓ (44 ms)',
    dsl: `orbit Pair 2
object L_{a, b, c} =
  Pair(b, x) | x != b
  | Pair(a, c)
generator q_{a, b, c, d, e} : L_{a, b, c} -> L_{b, d, e} =
  Pair(b, d) -> Pair(b, e)
  Pair(b, x) -> Pair(d, x)
  Pair(a, c) -> Pair(d, b)
generator q_{a, b, c, e} : L_{a, b, c} -> L_{b, a, e} =
  Pair(b, a) -> Pair(b, e)
  Pair(b, x) -> Pair(a, x)
  Pair(a, c) -> Pair(a, b)
generator q_{a, b, c, e} : L_{a, b, c} -> L_{b, c, e} =
  Pair(b, c) -> Pair(b, e)
  Pair(b, x) -> Pair(c, x)
  Pair(a, c) -> Pair(c, b)
generator q_{a, b, c, d} : L_{a, b, c} -> L_{b, d, a} =
  Pair(b, d) -> Pair(b, a)
  Pair(b, x) -> Pair(d, x)
  Pair(a, c) -> Pair(d, b)
generator q_{a, b, c, d} : L_{a, b, c} -> L_{b, d, c} =
  Pair(b, d) -> Pair(b, c)
  Pair(b, x) -> Pair(d, x)
  Pair(a, c) -> Pair(d, b)
generator q_{a, b, c} : L_{a, b, c} -> L_{b, a, c} =
  Pair(b, a) -> Pair(b, c)
  Pair(b, x) -> Pair(a, x)
  Pair(a, c) -> Pair(a, b)
generator q_{a, b, c} : L_{a, b, c} -> L_{b, c, a} =
  Pair(b, c) -> Pair(b, a)
  Pair(b, x) -> Pair(c, x)
  Pair(a, c) -> Pair(c, b)
` },
  { id: 'delconst', label: "{del_a, const_a}", hover: "§5 margin, del_a top and const_a low: a leak, del_a at (a, ∅).", needs: 'E-3', group: '§5: strong objects', title: '{del_a, const_a}', expect: 'leak del_a, (a, ∅)', verdict: 'leak', where: '§5 margin', note: '',
    path: '§7: del top, const low → TOP raises as in del, before Γ is built', heavy: false, time: 1,
    dsl: `orbit Atom 1
orbit ⊥ 0
generator del_{a} =
  Atom(a) -> ⊥
  Atom(x) -> Atom(x)
  ⊥ -> ⊥
generator const_{a} =
  Atom(x) -> Atom(a)
  ⊥ -> ⊥
` },
  { id: 'se', label: "s, e_bc", hover: "§5 running example, s and e_bc on 𝔸^(2) ⊔ {⊤}: orbit-finite, 4 orbits.", strong: { K: 2, stop: 'K' }, gc0: { N: 16 }, needs: 'E-2', group: '§5: strong objects', title: 's and e_bc on 𝔸^(2) ⊔ {⊤}', expect: 'closed, 4 orbits', verdict: 'closed', count: 4, where: '§5 running example',
    note: 'The orbits: id, s, e_bc, e_bc s.',
    path: '§7 (all top) → §6 → §5: K = 2; round 0: Δ_X† = {e_bc} → §4 → §3, N = 16; round 1: Δ_X† = {id, e} → §4; k + 1 = K: stop', heavy: false, time: 11,
    dsl: `orbit Pair 2
orbit ⊤ 0
generator s =
  Pair(x, y) -> Pair(y, x)
  ⊤ -> ⊤
generator e_{b, c} =
  ⊤ -> Pair(b, c)
  Pair(x, y) -> Pair(x, y)
` },
  { id: 'binom', label: "(b,c) ↦ {b,c}", hover: "Margin of Lemma 19, 𝔸^(2) → (𝔸 choose 2): orbit-finite, 3 orbits.", strong: { K: 4, stop: 'D1', k: 1 }, needs: 'E-2', group: '§5: strong objects', title: '𝔸^(2) → (𝔸 choose 2)', expect: 'closed, 3 orbits', verdict: 'closed', count: 3, where: '§5, margin of Lemma 19', note: '',
    path: '§5: |X†| = 2, |Y†| = 1, f† constant, K = 4; every Δ_X† empty; E_2 = E_1 at k = 1: stop (not in the text)', heavy: false, time: 3,
    dsl: `orbit Pair 2
orbit UPair 2 sym
object X =
  Pair(x, y)
object Y =
  UPair{x, y}
generator f : X -> Y =
  Pair(x, y) -> UPair{x, y}
` },
  { id: 'nonstrong', label: "𝔸 ∖ {a,b}", hover: "§6 margin, the identities of 𝔸 ∖ {a, b}, which is not strong: orbit-finite, 1 orbit.", strong: { K: 1, stop: 'K' }, needs: 'E-2', group: '§6: nominalisation', title: '𝔸 ∖ {a, b}, not strong', expect: 'closed, 1 orbit', verdict: 'closed', count: 1, where: '§6 margin (the object); its identities as generators (not in the notes)', note: '',
    path: '§6: one object orbit {(a,b)}×X; Σ~ has 2 orbits → §5 (K = 1) → §4 → ⟨Σ~⟩ 2 orbits → Lemma 23(c): 1', heavy: false, time: 9,
    dsl: `orbit Atom 1
object N_{a, b} =
  Atom(x) | x != a, x != b
generator id_{a, b} : N_{a, b} -> N_{a, b} =
  Atom(x) -> Atom(x)
` },
  { id: 'qabc', label: "q_abc", hover: "§7 margin, q_abc on 𝔸^(2): orbit-finite, 100 orbits.", needs: 'E-2', group: '§7: low generators', title: 'q_abc on 𝔸^(2)', expect: 'closed, 100 orbits', verdict: 'closed', count: 100, where: '§7 margin', note: 'The count is by brute force on pools of 6, 7, 8; the notes give none. The page does not reach it: one level down, Γ\'\' has about 2.5 M generator orbits, so the run ends as open at the limit of 250,000 orbit records in one store.',
    path: 'Σ (2,1) §7: q low, Γ = Σ → Γ\' (1,1) → §7 again (contains sec4\'s computation) → Γ\'\' at dimension 0 → §3; Claim 26 twice', heavy: true, time: 'stops at a limit after about 3 min', measured: 'in the page (headless Chrome 158, Apple silicon, integration run): not finished within the limit after 170 s, "more than 250000 orbit records in one store (Γ\')", 28 nodes, 13 IH calls. Engine E-4 (test/heavy-timings.txt): not finished. Default limits: SOLVE(Γ\') → ALL → TOP (sec4\'s computation, 1224 → 34 orbits, stop at k = 1) → Γ = 530 orbits at 211 s; then Γ\'\' (the Γ\' of that level) passes the limit of 250,000 records in one store: open after 225 s, peak heap 1.9 GB. Limits ×40: Γ\'\' = 2,527,062 generator orbits, μ (0, 2), at 413 s; the base case\'s saturation of ⟨Γ\'\'⟩ had 3.4 M orbits when the 30 min budget ran out (peak heap 31 GB)',
    dsl: `orbit Pair 2
generator q_{a, b, c} =
  Pair(a, b) -> Pair(a, c)
  Pair(a, x) -> Pair(b, x)
  Pair(x, y) -> Pair(b, a)
` },
  { id: 'shifter', label: 'shifter',
    hover: '§7 margin, q_abc on (𝔸 choose 2), the shifter: {a, b} ↦ {a, c}, {a, x} ↦ {b, x} for x ≠ b, the rest ↦ {a, b}: orbit-finite, 551 orbits.',
    needs: 'E-2', group: '§7: low generators', title: 'the shifter: q_abc on (𝔸 choose 2)', expect: 'closed, 551 orbits', verdict: 'closed', count: 551,
    where: 'the (𝔸 choose 2) variant of the §7 margin\'s q_abc (called the shifter elsewhere)',
    note: 'The count is by brute force (Sym(n)-orbits of the concrete maps on pools of n = 8, 9, 10 atoms: 551 each; 549 on 7) and by test/slow.mjs (551); the notes give none. The proof\'s run does not reach it: one level down, Γ\'\' passes 250,000 orbit records in one store.',
    path: 'Σ (2,1) §7: q low, Γ = Σ → Γ\' (1,1), 34 generators → §7 again: 7 top (sec4\'s computation, 1224 → 34 orbits), 27 low → Γ of Γ\' 637 orbits → its Γ\' passes the store limit: open',
    heavy: true, time: 'stops at a limit after about 3–4 min', naiveTime: 'about 10 s',
    measured: 'Engine (Node 24, one core, memory limit lowered to 1000 MB for machine load; scratch/designer/shifter-engine.mjs): open after 233 s, "more than 250000 orbit records in one store (Γ\')" at Σ › Γ\', 28 nodes, peak heap 1.5 GB; the estimate was 601 MB there, so the default 2000 MB limit would not have stopped it first. Naive saturation (scratch/designer/naive-proto.mjs, the current modules): closed, 551 orbits, levels 1, 1, 16, 75, 191, 178, 77, 12, 0, in 11.9 s, of which 1.6 s in 550 Definition 5 tests; heap 32 MB.',
    dsl: `orbit UPair 2 sym # (𝔸 choose 2)
generator q_{a, b, c} =
  UPair(a, b) -> UPair(a, c)
  UPair(a, x) -> UPair(b, x)
  UPair(x, y) -> UPair(a, b)
` },
  { id: 'lift1', label: "d_a", hover: "Not in the notes, Claim 11's Transfer case: a leak, d_a at (a, ∅).", needs: 'E-3', group: 'Not in the notes: Claim 11', title: 'd_a: a ↦ ⊥ (Transfer case)', expect: 'leak d_a, (a, ∅)', verdict: 'leak', where: 'not in the notes; tests Claim 11, Transfer case', note: '',
    path: '§4 at (2,1) (⊥₁) → Δ\' (1,1) → nested §7 → §6 → §5 → §4 (⊥₂) → Lemma 14 → leak over Δ\' → Claim 11: Transfer case', heavy: false, time: 1,
    dsl: `orbit Pair 2
orbit Atom 1
orbit ⊥ 0
generator d_{a} =
  Atom(a) -> ⊥
  Atom(x) -> Atom(x)
  Pair(x, y) -> Pair(x, y)
  ⊥ -> ⊥
` },
  { id: 'lift2', label: "d_ab", hover: "Not in the notes, Claim 11's remaining case: a trap at (a', {a, b}).", needs: 'E-3', group: 'Not in the notes: Claim 11', title: 'd_ab: a ↦ (a, b) (remaining case)', expect: 'trap, (a\', {a, b})', verdict: 'trap', where: 'not in the notes; tests Claim 11, the remaining case', note: '',
    path: 'as lift1, but ⌜a⌝h = ⌜⊥₁⌝ → remaining case: i = n = 1, π = (a a\'); φ_1 and g canonical → trap', heavy: false, time: 2,
    dsl: `orbit Pair 2
orbit Atom 1
orbit ⊥ 0
generator d_{a, b} =
  Atom(a) -> Pair(a, b)
  Atom(x) -> Atom(x)
  Pair(x, y) -> Pair(x, y)
  ⊥ -> ⊥
` },
];
if (typeof module !== 'undefined') module.exports = Examples;
