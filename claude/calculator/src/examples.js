// ============================================================================
//  examples.js — the chips of the tab "Exiles": the examples of Exiles.tex ("Which automata are monoids? Those that exile
//  no one") in the order of the text.  The languages of the zoo are in src/zoo.js; MT26's examples, which the engine's
//  tests use, are in test/mt26-examples.js.
//  Fields: id, label (the chip's text), hover (the chip's title: what it is, and the expected answer), verdict ('closed'
//  or 'exile') and count or level (the expected answer: the number of orbits, or the length of the first exile), dsl.
// ============================================================================
const Examples = [
  { id: 'const', label: 'const_a', hover: 'Introduction: const_a sends every state to a. Orbit-finite, 2 orbits.', verdict: 'closed', count: 2,
    dsl: `orbit Atom 1     # 𝔸
orbit ⊥ 0
generator const_{a} : Q -> Q =
  Atom(x) -> Atom(a)
  ⊥ -> Atom(a)
` },
  { id: 'del', label: 'del_a', hover: 'Introduction: del_a sends a to ⊥. An exile: a.', verdict: 'exile', level: 1,
    dsl: `orbit Atom 1     # 𝔸
orbit ⊥ 0
generator del_{a} : Q -> Q =
  Atom(a) -> ⊥
` },
  { id: 'swap', label: '(a b)', hover: '§2: the transpositions of 𝔸. An exile: a.', verdict: 'exile', level: 1,
    dsl: `orbit Atom 1
generator t_{a, b} : Q -> Q =
  Atom(a) -> Atom(b)
  Atom(b) -> Atom(a)
` },
  { id: 'rho', label: 'ρ_ab', hover: '§2: ρ_ab sends a to (a, b), but the next copy brings it back. Orbit-finite, 5 orbits.', verdict: 'closed', count: 5,
    dsl: `orbit Atom 1
orbit Pair 2     # 𝔸^(2)
generator ρ_{a, b} : Q -> Q =
  Atom(a) -> Pair(a, b)
  Pair(x, y) -> Atom(x)
` },
  { id: 'go', label: '[a := b]', hover: '§2, the running example. In the memory (a, x), a is free, x holds 1, and all others hold 0. An exile at length 3: [a := b][b := c][c := a] swaps the values of b and c.', verdict: 'exile', level: 3,
    dsl: `orbit Memory 2     # (a, x): a is free, x holds 1
orbit ⊥ 0          # crashed
generator move_{a, b} : Q -> Q =     # [a := b]
  Memory(a, b) -> Memory(b, a)
  Memory(a, x) -> Memory(b, x)
  Memory(x, y) -> ⊥
` },
  { id: 'goI', label: 'I_a → I_b', hover: '§3, the running example: [a := b] restricted to the memories where a is free, and ⊥. An exile at length 3.', verdict: 'exile', level: 3,
    dsl: `orbit Memory 2
orbit ⊥ 0
object I_{a} =     # a is free, or crashed
  Memory(a, x)
  | ⊥
generator move_{a, b} : I_{a} -> I_{b} =     # [a := b]
  Memory(a, b) -> Memory(b, a)
  Memory(a, x) -> Memory(b, x)
` },
  { id: 'theta', label: 'θ_ab', hover: '§5: θ_ab sends a to (a, b), and flips all pairs. An exile: a.', verdict: 'exile', level: 1,
    dsl: `orbit Atom 1
orbit Pair 2
generator θ_{a, b} : Q -> Q =
  Atom(a) -> Pair(a, b)
  Pair(x, y) -> Pair(y, x)
` },
  { id: 'thetaJ', label: 'J_a → J_c', hover: '§5: θ_cb restricted to the image J_a of θ_ab. An exile at length 2.', verdict: 'exile', level: 2,
    dsl: `orbit Atom 1
orbit Pair 2
object J_{a} =
  Atom(x) | x != a
  | Pair(x, y)
generator θ_{a, b, c} : J_{a} -> J_{c} =
  Atom(c) -> Pair(c, b)
  Pair(x, y) -> Pair(y, x)
` },
];
if (typeof module !== 'undefined') module.exports = Examples;
