# Raw reports: languages over other alphabets, with the referees' verdicts (2026-12-30)

Written by Claude agents; every language was checked by a second agent. Where a verdict (`** ... =>`) corrects a statement above it, the verdict counts. "claims.md" is the list of draft claims; its corrected content is in README.md.

## E (hitting sets over Sigma = (A choose r), r >= 1; matching number; contrast) => correct-but-proof-gap
HITTING SETS: correct, every step checked. Cov(empty word) = A^k and Cov(ww') = Cov(w) ∩ Cov(w'), so Cov is an equivariant homomorphism to (subsets of A^k, ∩). Cov(e) = OR over i <= k and a in e of T_i = a, i.e. a union of k·r flats, so it is a positive condition. {Cov(e)} is one orbit, so the Stabilising lemma applies with m = k. I re-checked that lemma too: a strictly smaller flat has smaller dimension, the tree has at most 1 + r' + ... + r'^m vertices, and a point in all chosen F descends to a leaf. The image of Cov is an equivariant submonoid of an orbit-finite family, hence an orbit-finite monoid. L = {Cov(w) nonempty}, which is equivariant. Tuples with repetitions stand for sets of 1..k atoms; for k = 0 the claim is trivial (only the empty word). Computer: for r=2 the image has 4 orbits (k=1) and 11 orbits (k=2), stable as the number of atoms grows, with supports of size at most 4 for k=2.

MATCHING NUMBER: the claim is true, but 'likewise' hides a step. There is no single Cov-like set, because a bad (k+1)-tuple may be split between w and its context in several ways. Proof in the repair field. Computer (k=2, r=2, contexts of at most 2 edges): syntactic supports of size at most 6 on 9 named graphs with up to 10 vertices and 60 random ones with up to 9.

CONTRAST: correct. Take w = {a,b_1}...{a,b_n}, n >= 2. Then w{b_i,b_j} has the triangle a b_i b_j. If b_i is replaced by a fresh z in w, then w'{b_i,b_j} has no triangle and the cover {a,b_j}. So every b_i is in the support of the state after w, and there is no DOFA. Checked by program for n = 2..6.
REPAIR: Matching number <= k. For j = 0..k let M_j(w) ⊆ (A^r)^j be the set of j-tuples (e_1..e_j) such that for all letters f_1..f_{k+1-j} of w, some two of e_1,..,e_j,f_1,..,f_{k+1-j} share an atom. For fixed f's this is a positive condition on A^{rj} mentioning the atoms of the f's (or it is always true, if two f's meet; repeating a position is harmless as r >= 1). These sets form an orbit-finite family, and M_j(w) is an intersection of members, so by Stabilising there are finitely many orbits of tuples (M_0(w),...,M_k(w)). Order of letters is irrelevant, so pwq is in L iff pq is in L and, for all j <= k, every j-tuple of letters from p,q lies in M_j(w). Hence the tuple determines the syntactic class of w, and L is good.

## F1 (hats: swap the hat in your hand with the hat on hook a; all hats back at the end, never more than k hooks with a wrong hat) => correct
The story matches the group exactly. State = bijection sigma from {*} ∪ A (hand and hooks) to hats; letter a gives sigma∘(* a), so G = Sym_fin(A ∪ {*}) with Aut(A) acting by conjugation and fixing *. Reading a twice undoes the move. supp(sigma) = {hooks a : sigma(a) ≠ a}: these atoms do support sigma, and if a is moved, conjugating by (a c) with c fresh changes sigma. So |supp| is the number of hooks with a wrong hat; the hand does not count. {|supp| <= k} is orbit-finite, so A applies.

I re-checked the proof of A line by line: Drop ⊆ F ∩ supp(g_1) ⊆ S; g_1^tau g_1^{-1} = (x^tau)^{-1} x is supported by I ∪ {t}; pi commutes with tau because it fixes s and t; and |F ∪ supp(g)| <= |F ∪ supp(g_1)|. All steps hold, and [EXILE] holds with n = 0.

Computer: the automaton agrees with a direct simulation on all 3280 words of length <= 7 over 3 hooks, for k = 1, 2, 3. For k = 1, 2, 3 an exhaustive pair search (all word lengths, at most 2-3 strangers) finds no loop x u_1 = x with x u ≠ x.
REPAIR: The draft has no bad twin for F1. One that works: 'the same, and you hold your own hat only at the very beginning and at the very end'. It is BAD for every k >= 2 (for k = 1 it is only {empty word} ∪ {aa}, which is good). Witness: p = c, w = b_1 b_1 b_2 b_2 ... b_n b_n, q = c. During w you hold the hat of c or of some b_i, with at most 2 hooks wrong, so the word is in. If b_i is replaced by c, the first of the two c's gives you your own hat back in the middle, so the word is out, although it stays in the good language. Checked for n = 1..5, k = 2, 3.

## F2 (swaps over (A choose 2)) => correct
G = Sym_fin(A), [{a,b}] = (a b), equivariant under conjugation. supp(g) = set of moved atoms = displaced atoms, so {|supp| <= k} is orbit-finite and claim A applies directly (A re-checked, see F1). Exhaustive pair search for k = 2, 3, 4 (all word lengths, 2-3 strangers): no loop x u_1 = x with x u ≠ x.
REPAIR: None

## F3 (CNOT circuits over A^(2)) => correct
G = GL_fin(A, F_2) (matrices equal to the identity outside finitely many entries), [(a,b)] = 'b := b XOR a', a ≠ b. Support: if M is fixed by all permutations fixing T, then the entries M(a,b) with a or b outside T are constant on infinite orbits, so they are 0 off the diagonal and 1 on it. Hence supp(M) = the atoms whose row OR column differs from the identity. There are finitely many invertible matrices on k wires, so {|supp| <= k} is orbit-finite and A applies.

Computer: the automaton agrees with a direct simulation on all words of length <= 6 over 3 wires (k = 2, 3). No loop x u_1 = x with x u ≠ x for k = 2 (3 strangers) and k = 3 (2 strangers).

WARNING on wording: 'at most k wires are touched' must mean wires whose content has changed OR that currently contribute to the content of another wire. If only wires with wrong content are counted, the claim is false (see repair).
REPAIR: Use the wording: 'a wire is involved if its content has changed, or if it is currently added into another wire; at most k wires are involved at any time'. Natural bad twin: 'at most k wires have a wrong content at any time' is not even recognised by a DOFA, for any k >= 1. Take w = (b_1,t)(b_2,t)...(b_n,t), q = w. Only wire t is ever wrong and wq = identity; if b_i is replaced by c in w only, then t ends as t+b_i+c, which is wrong. So all b_i are in the support of the state after w. Checked for n = 1..5.

## F4 (debts over A^(2)) => correct-but-proof-gap
True, with 'settled' meaning that every net balance is 0. Two gaps in the one-line proof.
(1) Claim A does not apply here: |supp| <= k is not orbit-finite in Z^(A), since balances are unbounded. The bound on the size is really needed.
(2) The lemma 'Walks in a group' in Zoo.tex is stated for the alphabet A only. Over A^(2), merging can send (a,b) to (c,c), which is not a letter, so its hypothesis 'for all sigma and all words w' does not make sense as stated.
Both are easily repaired. Computer: no loop x u_1 = x with x u ≠ x for k = 1 (3 strangers) and k = 2 (2 strangers).
REPAIR: G = Z^(A), [(a,b)] = e_a - e_b, size(g) = sum of the positive balances = (1/2) sum |g(a)| (balances always sum to 0). There are finitely many orbits of g with sum 0 and size <= k. Every sigma : A -> A induces a group homomorphism sigma_* : Z^(A) -> Z^(A), and size(sigma_* g) <= size(g) by the triangle inequality. Let x u_1 = x be alive and let sigma take the new atoms of u_1 back; sigma is the identity on supp(x). Then [u_1] = 0, so [u] = 0. For corresponding prefixes, x + [u'] = sigma_*(x + [u_1']), so its size is <= k. Hence x u = x, i.e. [EXILE] with n = 0. All letters of u are genuine letters, so merging never has to be applied to Sigma itself.

Alternative reading (debts netted only within each pair of people): also good by the same argument, with antisymmetric functions on A x A, where pairs mapped to (c,c) vanish. Checked by the loop search for k = 1, 2. Say in the text which reading is meant: a lends b, b lends c, c lends a is settled only in the first.

## F5 (XML, alphabet A + A) => correct
GOOD: states are stacks in A^{<=k} (repetitions allowed) and a dead state. Every sigma : A -> A acts letterwise. <a> is alive iff height < k, and </a> is alive iff a is on top; both are preserved by sigma, with (x s)^sigma = x^sigma s^sigma. All images of letters are letters. So D applies; I re-checked D's proof (new atoms are not in supp(x), so x^sigma = x). It also works if exactly one root element is required (add an empty 'finished' state). The automaton agrees with the definition on all 21845 words of length <= 7 over 2 names (k = 3). No loop x u_1 = x with x u ≠ x for k = 2, 3 with 3 strangers.

BAD TWIN, k >= 2: p = <c>, w = <b_1></b_1><b_2></b_2>...<b_n></b_n>, q = </c>. The word is in (depth 2). Replacing b_i by c gives <c>...<c></c>...</c>, so it is out, although it is still well nested. Checked for n = 1..5, k = 2, 3. The bound k >= 2 is sharp: for k = 1 nothing is nested, so the twin equals the good language.
REPAIR: None

## F6 (locks, alphabet A + A) => correct
GOOD (reentrant): states are multisets over A of total size <= k, and dead. sigma acts by pushing multisets forward, which keeps the total size. 'acquire a' is alive iff the size is < k; 'release a' is alive iff a is held, and then sigma(a) is held in x^sigma, with sigma_*(x - a) = sigma_*(x) - sigma(a). So D applies. The bound must count multiplicities, as stated: with 'at most k distinct locks, any multiplicity' the depth of one lock is an unbounded counter, so there is no DOFA. The automaton agrees with the definition on all 21845 words of length <= 7 over 2 locks (k = 3). No loop x u_1 = x with x u ≠ x for k = 2, 3 with 3 strangers.

BAD (not reentrant), k >= 2: write +a for 'acquire a' and -a for 'release a'. p = +c, w = +b_1 -b_1 +b_2 -b_2 ... +b_n -b_n, q = -c. The word is in, with at most 2 locks held. If b_i is replaced by c, a held lock is acquired again, so the word is out, although it is in the reentrant language. Checked for n = 1..5, k = 2, 3. For k = 1 the twin equals the good language.
REPAIR: None

## F7 (lambda terms: Closed_k, linear version, no-shadowing twin) => correct-but-proof-gap
PLAIN: correct by D. LINEAR: correct; the draft's direct argument is right in idea but only a sketch (full proof in the repair field). TWIN: bad only for k >= 3, and the draft gives no bound. For k <= 2 the twin is good: there, a binder pushed on top of another binder can never be popped again, and an exhaustive loop search for k = 2, plain and linear, finds no exile.

AUTOMATON. State (s, f): s = stack of the open binders and brackets, a word over {(} ∪ A of length <= k; f = 0 if no Atom of the current Term has been read yet, f = 1 otherwise. Start: (empty, 0). Missing moves are dead.
- λa. : needs f = 0 and |s| < k; goes to (s a, 0).
- ( : needs |s| < k; goes to (s (, 0).
- variable a : needs a in s; goes to (s, 1); it refers to the topmost a.
- ) : needs f = 1 and a bracket in s; pops everything above the topmost bracket, and that bracket; f = 1.
- Accept: f = 1 and no bracket in s.
The non-dead states are exactly these reachable pairs. One kind of non-dead state cannot be completed to a word of the language, namely f = 0, |s| = k and no binder in s; this does no harm to D.
Linear version: every binder in s also carries a mark 'unused/used'. A variable needs its topmost binder to be unused and marks it used; all binders popped by ) and all binders left at the end must be used.

D applies to the plain automaton: sigma acts on the names in s, repetitions are allowed, and 'a in s' is preserved by sigma. D fails for the linear one: λa.λb. a b is alive, but λa.λa. a a is not.

Computer: the automata (plain, linear, and both twins, for k = 2, 3) agree with an independent parser of the grammar on all 335923 words of length <= 7 over 2 names; for k = 4, plain and linear, on all words of length <= 9 over 1 name. No loop x u_1 = x with x u ≠ x, for k = 2, 3, 4 plain and k = 3, 4 linear (all word lengths, 2 strangers).

TWIN, k >= 3: p = λc. , w = (λb_1.b_1)(λb_2.b_2)...(λb_n.b_n), q = c. The term λc.(λb_1.b_1)...(λb_n.b_n) c is closed and even linear, with at most 3 open. Replacing b_i by c gives (λc.c) inside the scope of λc., so it is out only because of shadowing. The same words serve for the plain and the linear twin. Checked for n = 1..5, k = 3, 4.
REPAIR: State the twin for k >= 3 ('for k <= 2 it is good').

Proof for the linear version (it also covers the plain one). Let x u_1 = x be alive, and run u_1 and u from x in parallel. Claim: at every moment the two stacks have the same shape, the same marks and the same flag; the entries left over from x are identical; and an entry pushed by u_1 with name d corresponds to one pushed by u with name rho(d), where rho takes the new names back to the old ones and is injective on the names of u_1. Brackets and binders keep this true, as they only depend on the height and the flag. Variables:
(a) a new name e_1 is not in supp(x), so its topmost binder was pushed by u_1; that is the topmost entry with name e_1 among those pushed by u_1. In the run of u, the topmost entry pushed by u with name e = rho(e_1) is the same entry (rho is injective), and it lies above everything left over from x, even if e is also a name in x.
(b) a name d in S has the same topmost binder in both runs: rho(d) = d, no other name goes to d, and the entries left over from x are the same.
So the same binder is used in both runs, and u does not die. At the end, x u_1 = x; the entries of x u_1 that were pushed by u_1 carry names in supp(x), so not new ones, so names in S, which rho fixes. Hence x u = x, i.e. [EXILE] with n = 0.

## F8 (titles, alphabet A^(2)) => correct
States: the start, pairs (f, h) in A x A = (first holder, current holder), and dead. The first letter (a,b) leads to (a,a). In (f,h), a letter (a,b) with b = h leads to (f,a).

BAD version (all matches listed, those without the holder ignored): p = (c,d), w = (e,b_1)(e,b_2)...(e,b_n), q empty. In w the holder c never plays, so c is first and last holder: in. If b_i is replaced by c, then e beats c and takes the title; e wins all later matches, so the last holder is e ≠ c: out. (e,c) is a legal letter as e ≠ c. Checked for n = 1..5. This version does have a DOFA (the one above), so it is bad only for monoids.

GOOD version (a match without the current holder is an error): D applies with sigma(f,h) = (sigma f, sigma h). If (f,h) is alive under (a,b), then h = a (the holder stays) or h = b (the title moves to a). If sigma(a) ≠ sigma(b), exactly the same case applies to (sigma f, sigma h) and (sigma a, sigma b), with the expected result; the start state is fine too. D only needs this when the merged letter is again a letter, and in its proof every letter of u = u_1^sigma is one. The automata agree with the definition on all 55987 words of length <= 6 over 3 names. For the good version there is no loop x u_1 = x with x u ≠ x (3 strangers).

Minor: say whether the empty word counts (no holder); it does not affect good or bad.
REPAIR: None

## F9 (Euler, alphabet (A choose 2)) => correct
G = finite subsets of A with symmetric difference, [{a,b}] = {a,b}, supp(g) = g = set of vertices of odd degree so far. {|g| <= k} is orbit-finite, and claim A applies. Merging also works directly: vertices of odd degree do not become more under merging. No loop x u_1 = x with x u ≠ x for k = 2 (3 strangers) and k = 4 (2 strangers).

Caution about the name: 'Eulerian' usually also asks for a connected graph, which the language does not. The stated condition only says that every connected component has a closed Euler tour.
REPAIR: Either call it 'even degrees' or say 'every component has an Euler tour'. Do not add 'connected' silently: 'even degrees, at most k odd vertices at any time, and connected' (k >= 2) is not even recognised by a DOFA. After the cycle a b_1 b_2 ... b_n a, the closed triangle {b_i,x}{x,y}{y,b_i} with new x, y keeps the graph connected; if b_i is replaced by a fresh z in the cycle only, the triangle is a separate component. So all b_i are in the support of the state. (Checked by hand only.) This is a possible bad twin.


# Alphabet: A+A
NAME: 1. The lamplighter: a toggle switch against on/off switches (with an exact theorem: good iff the lamp is a group)
ALPHABET: A + {t}: one copy of A and one constant. The twin uses A + {on, off}, and the general theorem A + C for a finite set C of buttons.
GOOD_DEFINITION: Every atom is a lamp, and all lamps are off at the start. The letter a means 'walk to lamp a'; the letter t means 'press the button of the lamp where you stand', which toggles it (t before the first walk is not allowed). The language: at the end all lamps are off, and at any time at most k lamps are on.

GENERAL VERSION. A lamp is a finite DFA Q over a set C of buttons whose initial state 'rest' is its only accepting state. We take it minimal; a missing transition is death; every button occurs in some accepted word (other buttons always kill, so drop them). A lamp is 'on' if it is not at rest. L_k(Q) = at the end all lamps are at rest, and at any time at most k lamps are on.

THEOREM. For k >= 2, L_k(Q) is good iff the lamp is a finite group: Q = H with rest = 1, and every button acts by right multiplication with an element of H.
GOOD_PROOF: Let Q = H be a finite group, and for v in C* let [v] in H be the product of its buttons. States: (position z, function f : A -> H with f(e) != 1 for at most k atoms e), an initial state without position, and a dead state. This is a DOFA.

We check [EXILE] with n = 0. Let x u_1 = x, with x = (z, f) alive.
- If u has no walking letter, then it has no atoms, so u = u_1.
- Otherwise the last walking letter of u_1 is z. It lies in supp(x), so it is not a new atom, so z is in S, and z is also the last walking letter of u.
- For an atom e, let h_e be the product of the buttons pressed at e while reading u from x. (Buttons before the first walking letter are pressed at z, in u and in u_1 alike.)
- If e is not in S, then its copy e_1 is at rest in x, because e_1 is new, and u_1 multiplies it by h_e. So h_e = 1. If s is in S, then f(s) h_s = f(s), so h_s = 1.
- Hence x u = x, unless we die on the way.
- We do not die. After a prefix of u, let h'_e be the partial products. Lamp e is on only if f(e) h'_e != 1, so only if f(e) != 1 or h'_e != 1. For e not in S, the first says that lamp e is on after the same prefix of u_1, the second that lamp e_1 is on. Lamps of S are in the same state in both runs. So at most as many lamps are on as with u_1, hence at most k.

The initial state has only the empty loop. So the language is good for every k. The toggle is H = Z/2.

Checked by computer: definition against automaton on all words up to length 6 over 3 atoms; no exile for k = 1, 2 with u up to length 4. For k = 1 the transition monoid of the toggle version closes up with 49 orbits.
TWIN_DEFINITION: The same with two buttons 'on' and 'off' instead of the toggle; pressing 'on' at a lamp that is on changes nothing, and likewise 'off'. All lamps off at the end, at most k on at any time. A DOFA recognises it: remember the position and the set of at most k lamps that are on.

More generally, by the theorem, every lamp that is not a group gives a bad twin.
TWIN_PROOF: ON/OFF, for every k >= 1. Take p = c on, w = b_1 off b_2 off ... b_n off, q = empty.
- pwq is out: lamp c is still on at the end.
- Replace b_i by c: now lamp c is switched off, all lamps are dark, and the word is in.
So all b_1, ..., b_n are in the support of the class of w.

THE THEOREM, direction 'good => group', for k >= 2. Let K = {v in C* : rest v = rest}, and let U be the set of useful states, i.e. reachable ones from which rest can be reached.

Step 1: if some v in K moves some q in U, then L_k(Q) is bad. Say q = rest s and q v = q' != q, where q' may be dead. By minimality there is r in C* such that exactly one of q r and q' r is rest. Take
  p = c s,  w = b_1 v b_2 v ... b_n v,  q-context = c r.
Every b_i is at rest again after its v, and at most two lamps are ever on. So pwq is in iff q r = rest. If b_i is replaced by c, the word is in iff q' r = rest. So membership changes for every i, and L_k(Q) is bad.

Step 2: otherwise every v in K acts as the identity on U. Let c be a button; it occurs in a word s c r in K. As s c r is the identity on U, s is total and injective on U, so it is a permutation of the finite set U. Then c r is its inverse, so c is total and injective on U, so also a permutation. Hence the buttons generate a group T of permutations of U. It is transitive. An element of T that fixes rest is given by some v in K, so it is the identity. So T acts freely and transitively; identify t in T with the state rest t, and every button acts by right multiplication.

Checked by computer on all 411 different minimal lamps with at most 3 useful states and 2 buttons: for the 14 groups there is no exile (u up to length 4 or 5), and for the other 397 the words of Step 1 change membership at every position (n <= 4).
WHY_COOL: The good language is the lamplighter group (with the walker on the complete graph A), and the twin only changes the switch. The verdict is an algebraic characterisation, and it is subtle:
- a dial off -> dim -> bright -> off is good (Z/3);
- a dimmer with 'up' and 'down' that stops at the maximum is bad;
- 'every button is reversible' is not enough. Take three brightness levels with x = the cycle (off dim bright) and y = the swap (dim bright). Both buttons are permutations, but y fixes 'off' and moves 'dim', so the lamp is bad.

The theorem and its proof stay the same without walking, over C x A, i.e. |C| copies of A: every atom runs its own copy of Q, and at most k of them are away from rest. So non-reentrant locks (F6) and fermions (language 4) are special cases, and so are toggles.
NATURAL_OVER_A: This is a precise answer to 'does it all happen over A already?': NO for this dichotomy. Over plain A, every atom has only one button. A deterministic one-button machine that returns to its start is a cycle, i.e. the group Z/m. So over A the theorem only gives good languages ('every letter occurs a multiple of m times; at any time this fails for at most k letters'), and the bad half needs a second copy of A, or a second constant.

NAME: 2. Going home in the infinite-dimensional grid: Manhattan against Euclid
ALPHABET: A + A: letters +a and -a, a step forwards or backwards along the axis a in the grid Z^(A) (integer vectors with finitely many nonzero coordinates).
GOOD_DEFINITION: Closed walks from the origin that are never at Manhattan distance more than k from it: at the end x = 0, and sum |x_a| <= k at any time.

For real p > 0 and r >= 1, let W(p, r) be the closed walks that stay in the ball {x : sum |x_a|^p <= r^p}.

THEOREM.
(i) For p <= 1, W(p, r) is good for all r.
(ii) For p >= 1, W(p, r) is good iff r^p < floor(r) + 1, i.e. iff the l_p ball has the same grid points as the l_1 ball of radius floor(r).
So W(p, r) is good for all r iff p <= 1. For example, for r = 2 it is good iff p < log_2(3) = 1.58...
GOOD_PROOF: Call a set B of grid points SOLID if y is in B whenever x is in B and every y_a lies between 0 and x_a. Let B be equivariant, orbit-finite, solid, with 0 in B, and let W(B) be the closed walks from 0 that stay in B. A DOFA recognises it, with states B and a dead state. For sigma : A -> A let x^sigma have the coordinates x^sigma(b) = the sum of x(a) over all a with sigma(a) = b ('merging').

LEMMA. W(B) is good iff B is closed under merging two coordinates of the same sign (add x_b to x_a, and set x_b to 0).

Proof of <=. Merging two coordinates of opposite signs never leaves a solid B: the result has absolute value at most the larger one, with its sign, so up to the transposition (a b) it lies between 0 and x. So B is closed under all sigma. Now let x u_1 = x in B, and write [v] in Z^(A) for the sum of the steps of v. Then [u_1] = 0, so [u] = 0, so x u = x unless we leave B. Let sigma take the new atoms of u_1 back and fix all other atoms. For corresponding prefixes u' and u_1' we get x + [u'] = (x + [u_1'])^sigma, which is in B. So [EXILE] holds with n = 0.

Proof of =>: see the twin.

PROOF OF THE THEOREM. All these balls are solid and orbit-finite: at most r^p coordinates are nonzero, and each is bounded.
(i) For p <= 1 we have |s + t|^p <= |s|^p + |t|^p, so the ball is closed under merging, and W(p, r) is good.
(ii) Let p >= 1 and M = floor(r).
- If r^p < M + 1: for x in the ball, sum |x_a| <= sum |x_a|^p <= r^p < M + 1, as the x_a are integers. So sum |x_a| <= M. Conversely, sum |x_a| <= M implies that the l_p norm is <= M <= r. So the ball is the l_1 ball of radius M, which is closed under merging: good.
- If r^p >= M + 1: the vector e_1 + ... + e_{M+1} is in the ball, but merging everything gives (M+1) e_1, which is not. So some single merging step leaves the ball: bad.

Checked by computer: the criterion against closure under merging for 130 pairs (p, r); the exile search agrees on 7 pairs close to the threshold; definition against automaton on all words up to length 6. The monoid for Manhattan has 19 orbits for k = 1 and 836 for k = 2.
TWIN_DEFINITION: Closed walks from the origin that are never at EUCLIDEAN distance more than k from it: at the end x = 0, and sum x_a^2 <= k^2 at any time. Bad for all k >= 2. A DOFA recognises it, as the Euclidean ball has finitely many orbits of grid points.
TWIN_PROOF: IN THE LEMMA. Let x be in B, with x_a and x_b nonzero of the same sign, and suppose that adding x_b to x_a and setting x_b = 0 leaves B. Let y be x with x_b set to 0; it is in B, as B is solid. Let j = |x_b|, and let +- be the sign of x_b. Take
  p = a monotone walk from 0 to y,
  w = the product for i = 1..n of (+-b_i)^j (-+b_i)^j,
  q = the walk p backwards.
All points of pwq lie between 0 and a renaming of x, so pwq is in W(B). If b_i is replaced by a, wherever it occurs in w, then the walk passes through y +- j e_a, which is not in B. So the word is out, and W(B) is bad.

EXPLICITLY, FOR EUCLID AND k = 2:
  p = +c +d,  w = +b_1 -b_1 +b_2 -b_2 ... +b_n -b_n,  q = -d -c.
Inside w, the squared distance is at most 3 <= 4. If b_i is replaced by c, we come to 2 e_c + e_d, with 4 + 1 = 5 > 4.

FOR EUCLID AND GENERAL k >= 2. As k + 1 <= k^2, the vector with k + 1 ones is in the ball, but (k+1) e_c is not. Take the least j such that j e_c plus k + 1 - j ones on other axes is outside. Then j >= 2. Let p lead to (j-1) e_c plus k + 1 - j ones, take the same w, and let q be the way back. Inside w we are at (j-1) e_c plus k + 2 - j ones, which is still inside, by the choice of j; but replacing b_i by c leads outside.

Checked by computer for k = 2, n <= 6, at every position.
WHY_COOL: Everybody knows both distances, and the threshold is exactly p = 1. That is the classical threshold for |s + t|^p <= |s|^p + |t|^p, but here it is about monoids. The mechanism is visible: merging two axes never increases the Manhattan distance, but turns 1 + 1 into 4 for Euclid. It is a clearly better version of F4 (debts), which is the p = 1 case in other clothes.

The Manhattan half also generalises. For any set V of group laws (abelian, nilpotent of class c, exponent m, or no law at all), take the relatively free group of V over A, and the closed walks in its Cayley graph that stay at word distance <= k from 1. This is good for all V and k: the ball is orbit-finite, as its elements are products of at most k letters; and merging letters is an endomorphism that does not increase the word length, so the proof of the Lemma applies. Abelian groups give the Manhattan grid, and free groups give the tree of Cancel_k with letters a and a^{-1}. No solution of the word problem is needed.
NATURAL_OVER_A: Not really. Over A one can only walk in the hypercube (Z/2)^(A), where all coordinates are 0 or 1; so all the l_p balls are l_1 balls, and everything is good. One can simulate signs over A, by letting the letter at an odd position mean + and at an even position mean -, but this looks artificial. The difference between Manhattan and Euclid needs coordinates larger than 1, hence + and -.

NAME: 3. The back button of a browser
ALPHABET: A + {back}: one copy of A (pages) and one constant.
GOOD_DEFINITION: The letter a means: click on a link to page a. The letter 'back' is the back button. The browser remembers the last k pages, including the current one: every click adds an entry at the end of the history (if there are then k + 1 entries, the oldest is dropped), and 'back' removes the last entry (if there is only one, nothing happens). The language: at the end, we are on the page where we started, i.e. on the first page of w (and w has at least one page).
GOOD_PROOF: A state is empty, or a pair (f, h) of the first page f and the history h, a word of length 1 to k with repetitions allowed; it accepts iff the last letter of h is f. No transition ever compares two pages: a click appends a letter and perhaps drops the oldest one, and 'back' only looks at the length of h. So every function sigma : A -> A acts on the states, with (x s)^sigma = x^sigma s^sigma for all letters s; and there is no dead state.

Let x u_1 = x, and let sigma take the new atoms of u_1 back to those of u and fix all other atoms. As no new atom is in supp(x), x^sigma = x. So
  x u = x^sigma u_1^sigma = (x u_1)^sigma = x^sigma = x.
So [EXILE] holds with n = 0 (this is tool D), and the language is good for all k.

The same proof works with a 'forward' button, and for every other condition on the final state, e.g. 'the final history is a palindrome'.

Checked by computer: definition against automaton on all words up to length 7 over 3 pages for k = 3; no exile for k = 2, 3 with u up to length 4. For k = 2 the monoid closes up with 17 orbits.
TWIN_DEFINITION: The same, except that a click on a link to the page where we already are does not add an entry (it just reloads the page). Bad for all k >= 3. A DOFA recognises it, with the same states, but only those whose history has no two equal neighbours.
TWIN_PROOF: Let k >= 3, and take
  p = c a,  w = b_1 back b_2 back ... b_n back,  q = empty.
- pwq: every b_i is added and removed again. We end with the history c a, on page a != c. So pwq is out.
- Replace b_i by a: just before it, the history is c a. The click on a does nothing, and then 'back' takes us to c. The rest of w adds and removes b_j on top of c, so we end on c, the first page. So the word is in.
So all b_1, ..., b_n are in the support of the class of w, for every n.

Checked by computer for k = 3, n <= 6, at every position. (For k = 2 the search found no exile; I claim nothing there.)
WHY_COOL: Everyone has used this automaton. The convenient detail 'reloading does not count' is a hidden equality test between the new page and the current one, and it alone destroys finiteness. As far as I remember, real browsers behave like the bad twin (a link to the current URL replaces the entry), and they also keep only a bounded number of entries, e.g. 50; I did not look this up. The good version has no equality test in its transitions at all, only in the accepting condition; so it is good for the simplest possible reason.
NATURAL_OVER_A: No. The point is a pop that does not name what it pops. Over plain A, a pop has to name something, as in Cancel_k (an equal letter on top cancels) or NoCross_k. There the equality test is already part of the pop, so the harmless version without tests does not exist.

NAME: 4. Bosons and fermions
ALPHABET: A + A: for every mode a in A, a creation operator a+ and an annihilation operator a-.
GOOD_DEFINITION: Bosons: words w of creation and annihilation operators, applied from left to right to the vacuum |0>, with vacuum expectation value <0| w |0> != 0, such that there are never more than k particles.
Concretely: a+ adds a particle in mode a; a- removes one, and gives 0 if there is none; at the end no particle is left; at most k particles at any time.

IN GENERAL (Gentile statistics): at most m particles fit into one mode, and one more gives 0; m = infinity are bosons, and m = 1 are fermions.
THEOREM. For all k, m >= 1, the language is good iff m >= k.
GOOD_PROOF: For bosons, a+ takes the state with n particles in mode a to sqrt(n+1) times the one with n + 1, and a- takes it to sqrt(n) times the one with n - 1. So the value is nonzero iff no absent particle is ever annihilated and the vacuum is reached again. So the states are the vectors x in N^(A) with sum x_a <= k, and a dead state.

Let m >= k. Then the bound m is never felt, so this is the case of bosons. Let x u_1 = x be alive. The total change [u_1] in Z^(A) is 0, so [u] = 0, and x u = x unless we die. Let sigma take the new atoms back and fix all others. After corresponding prefixes, x + [u'] = (x + [u_1'])^sigma: coordinates that are >= 0 are added up, so they stay >= 0, and the sum stays the same, so it is <= k. So we do not die, x u = x, and [EXILE] holds with n = 0.

Checked by computer: definition against automaton on all words up to length 6 over 3 modes for k = 2; no exile for k = 2, 3; the criterion m >= k against the exile search for all k, m <= 3. For k = 2 the monoid closes up with 33 orbits.
TWIN_DEFINITION: Fermions: the same, but a+ gives 0 if mode a is already occupied (Pauli's exclusion principle). Bad for all k >= 2. A DOFA recognises it: remember the set of at most k occupied modes. (The sign does not matter for '!= 0'.)
TWIN_PROOF: FERMIONS, k >= 2. Take
  p = c+,  w = b_1+ b_1- b_2+ b_2- ... b_n+ b_n-,  q = c-.
Then <0| pwq |0> != 0, with at most 2 particles at any time. If b_i is replaced by c in both places, then the second c+ hits an occupied mode, and the value is 0. So all b_i are in the support of the class of w.

GENERAL m < k. Take p = (c+)^m and q = (c-)^m, with the same w. There are at most m + 1 <= k particles; and replacing b_i by c puts m + 1 particles into mode c, which gives 0.

Checked by computer for m = 1, k = 2, n <= 6, at every position.
WHY_COOL: Pauli's exclusion principle is exactly what makes the monoid infinite: a newcomer has to be compared with everyone who is already there. There is a sharp theorem in between (m >= k).

It also explains EvenCross_k from the Zoo. For fermions, put g_a = (a+) + (a-), a Majorana operator. Then g_a g_a = 1 and g_a g_b = - g_b g_a for a != b. So <0| g_{a_1} ... g_{a_n} |0> is 0 unless every letter occurs an even number of times, and then it is the sign (-1)^(number of crossings). So EvenCross_k is precisely 'the vacuum expectation value of w is +1, with at most k particles at any time', for words of Majorana operators. So the same physical system is good if we may only use g_a, and bad if we may use a+ and a- separately.

HONEST NOTE: as languages, bosons and fermions are the reentrant and the non-reentrant locks of F6. New are the interpretation, the threshold m >= k and the link to EvenCross_k. The case m = 1 is also a non-group lamp in the theorem of language 1.
NATURAL_OVER_A: Only for the good relative: over plain A we have Majorana operators, i.e. EvenCross_k, which is good. The comparison of bosons with fermions needs to distinguish creation from annihilation, so A + A.

NAME: 5. Sliding windows: cumulative against selective acknowledgements
ALPHABET: A + A: 'send a' and 'ack a', where a is the name (sequence number) of a message.
GOOD_DEFINITION: A sender may have at most k unacknowledged messages (the window), and may reuse a name, but not while it is unacknowledged. Acknowledgements are CUMULATIVE: 'ack a' acknowledges a and all messages that were sent before a. The language: all traces without errors in which everything is acknowledged at the end.
Errors are: to send a name that is still unacknowledged, to send when the window is full, and to acknowledge a name that is not in the window.
GOOD_PROOF: The states are lists of at most k distinct names, oldest first, and a dead state. 'send a' appends a; 'ack a' removes a and everything before it.

There are no careless loops (Zoo.tex, Lemma 'No careless loops'). Suppose that x v = x is alive, v names a stranger z, and v does not name some e in x.
- z is not in the window at the start, so an ack of z would be an error. So the first letter of v that names z is 'send z', which puts z behind e. (At this point e is still there: it cannot be sent again, as v does not name it, so it must never leave the list during v.)
- As z is not in x, it has to leave the list again. It leaves only when z itself or a younger message is acknowledged; but this also removes the older e. Contradiction.
So the language is good for all k.

The argument does not depend on the conventions. If sending an unacknowledged name again is a retransmission that leaves the window as it is, the same proof works; and it also works after taking the product with a finite automaton that reads the events, e.g. 'the number of retransmissions is even'.

Checked by computer: definition against automaton on all words up to length 6 over 3 names for k = 2; no exile for k = 2, 3. For k = 2 the monoid closes up with 55 orbits.
TWIN_DEFINITION: The same with SELECTIVE acknowledgements: 'ack a' acknowledges only a. Bad for all k >= 2. A DOFA recognises it: remember the set of at most k unacknowledged names.
TWIN_PROOF: Let k >= 2, and take
  p = send c,  w = send b_1 ack b_1 send b_2 ack b_2 ... send b_n ack b_n,  q = ack c.
- pwq is in, with at most 2 unacknowledged messages at any time.
- Replace b_i by c in both places: now c is sent while it is still unacknowledged. This is an error, so the word is out.

If retransmissions are allowed instead (sending an unacknowledged name changes nothing), the same p, w, q still work: after the replacement, 'ack c' inside w acknowledges the old c, and the final 'ack c' is an error.

Checked by computer for k = 2, n <= 6, at every position.
WHY_COOL: Both versions exist in practice: TCP has cumulative acknowledgements, and selective ones as an option. The verdict is the opposite of a first guess, as the cumulative version looks more complicated: one letter can remove many names. But this is why it is good. An old message that nobody mentions blocks everything behind it, so no stranger can come and go unnoticed; with selective acknowledgements, strangers come and go for ever while c waits.

Unlike languages 2 to 4, this one is not good because coincidences are harmless: merging two names does create errors. It is good because a loop has to name everybody in the window as soon as it names a stranger.
NATURAL_OVER_A: Partly. Over A, the queue NoNest_k (cars in a one-lane tunnel) is the version in which only the oldest message may be acknowledged; there the first occurrence of a name is a send and the second an ack. A cumulative ack, which removes several names at once, could be coded in the same way over A, as send and ack of a name alternate as long as nothing is dropped; but a name that was dropped by a younger ack would silently change the meaning of its next occurrence. With A + A the protocol can be written as it is, and retransmissions can be told apart from acknowledgements.

** 1 (good half). Lamplighter: if the lamp is a finite group H acting by right multiplication, L_k(H) is good for every k; in particular the toggle. => correct
Every step holds.
- The last walking letter of u_1 is z. It lies in supp(x), so it is not new, so z is in S. Hence button presses before the first walk hit the same lamp z in u and in u_1.
- For e not in S, lamp e_1 is at rest in x, so h_e = 1. For s in S, cancelling f(s) in the group gives h_s = 1.
- Death: after corresponding prefixes, lamp e (not in S) is on in the u-run only if f(e) != 1 or h'_e != 1. In the u_1-run these are the two different lamps e and e_1. So the count cannot increase.
- Dead and initial states are harmless.
My own program: the monoid of the toggle for k = 1 closes with 49 orbits. No exile for the toggle with k = 2 and |u| <= 6, nor for the 8 group lamps with at most 3 states and 2 used buttons (k = 2, |u| <= 4).
REPAIR: Statement and proof stand. Two remarks need rewording, see the side-claim entry for language 1.

** 1 (twin and theorem). ON/OFF is bad for every k >= 1; for k >= 2, L_k(Q) is good iff the lamp Q is a finite group acting by right multiplication. => correct
ON/OFF: the swap words work, at most one lamp is ever on, and I checked k = 1, 2 with n <= 6 at every position.

Step 1: with q = rest s, q v = q' != q and rest v = rest, only lamp c and one b_i are ever on, so k >= 2 is enough. If q' is dead, the swapped word is out and r can be chosen with q r = rest. c is not a letter of w, so [SWAPS] applies.

Step 2: s maps U into U, because c r and then a way home lead on from every q s. As s c r = id on U, s is a permutation of U, then c r is its inverse, and so c is a permutation too. The buttons then generate a finite group T, which is transitive on U. The stabiliser of rest is trivial, so T acts freely. All states lie in U, so Q = U.

The hypothesis k >= 2 is needed: the non-group lamp with acquire: rest -> held and release: held -> rest is good for k = 1 (its monoid closes with 39 orbits), while on/off is already bad for k = 1.

The three-level example is bad, with v = y (exile found with |u| = 3). The variant over C x A works by the same proof.
REPAIR: Correct the numbers of the computer check. With the normalisation in the text (both buttons occur in accepted words) there are 405 minimal lamps with at most 3 useful states: 8 groups and 397 non-groups. The numbers 411 and 14 also count 6 lamps in which one button always kills, i.e. one-button groups. I re-verified Step 1 on all 397 non-groups (k = 2, n = 3, every position).

** 2 (good half). Lemma: for B equivariant, orbit-finite and solid with 0 in B, W(B) is good if B is closed under merging two coordinates of the same sign. Theorem: W(p, r) is good for p <= 1; for p >= 1 it is good iff r^p < floor(r) + 1. => correct
- Merging opposite signs: the result has the sign of the larger coordinate and at most its absolute value, so up to a transposition it lies between 0 and x. Hence B is closed under every sigma.
- x^sigma = x, because the new atoms are not in supp(x). [u] = 0, as u is a renaming of u_1. Also x + [u'] = (x + [u_1'])^sigma is in B. So [EXILE] holds with n = 0.
- (i) is subadditivity of t^p. In (ii), |x_a| <= |x_a|^p for integers and p >= 1, so sum |x_a| <= r^p < M + 1; and the l_p norm is at most the l_1 norm.
- If r^p >= M + 1, the vector with M + 1 ones is inside and (M+1) e_1 is outside, as M + 1 > r. So some single merging step leaves the ball.
- For r = 2 the condition is 2^p < 3, as stated.
The generalisation to relatively free groups is also right: merging is an endomorphism that does not increase word length, and the ball of radius k consists of products of at most k letters.

Computer: 19 orbits for k = 1 and 836 for k = 2, as claimed. The exile search agrees with the criterion for (p, r) = (0.5,2), (0.5,3), (1,2.5), (1.5,2), (1.6,2), (2,1.4), (2,1.5), (3,1.2), (3,1.3).
REPAIR: Statement and proof stand. The remark 'natural_over_A' is false, see the side-claim entry for language 2.

** 2 (twin). Closed walks at Euclidean distance at most k are bad for all k >= 2; in general W(B) is bad if merging two coordinates of the same sign leaves B. => correct
Lemma: all points of pwq lie between 0 and a renaming of x, so they are in B by solidity. With b_i replaced by a, the walk visits y +- j e_a, which is x merged and not in B. The atom a is not in w, so [SWAPS] applies.

Euclid: k + 1 <= k^2 for k >= 2. The least j with j e_c plus k + 1 - j ones outside satisfies j >= 2. The point (j-1) e_c plus k + 2 - j ones is the vector for j - 1, so it is inside; after the replacement we reach the vector for j, which is outside.

The Euclidean ball has finitely many orbits of grid points, so the DOFA exists. For k = 1 the ball is the l_1 ball, so that case is good and k >= 2 is sharp.

Checked for k = 2, 3, 4 and n <= 6 at every position.
REPAIR: None

** 3 (good half). Browser history with a back button: at the end we are on the first page; good for all k. => correct
Clicks and 'back' never compare pages, so every sigma : A -> A acts on all states and commutes with the transitions. There is no dead state: 'back' on the empty state and on a history of length 1 does nothing. The new atoms are not in supp(x), so x^sigma = x and x u = x^sigma u_1^sigma = (x u_1)^sigma = x. The argument does not look at the accepting set, so any equivariant condition on the final state works, and so does a forward button (with a bounded history).

Computer: the monoid for k = 2 closes with 17 orbits; no exile for k = 3 with |u| <= 4.
REPAIR: Say explicitly that 'back' before the first click does nothing; the proof uses that there is no dead state.

'The harmless version without tests does not exist over A' can be made precise: over A, if all functions sigma act on the states of a DOFA and commute with the transitions, then merging all letters of w into one shows that every sigma-invariant part of the state, such as the length of the history, depends only on |w|. So the input can control pops only through equality tests. This is about automata of this shape; by the coding claim C, the coded language over A is of course good too.

** 3 (twin). If reloading the current page adds no entry, the language is bad for all k >= 3. => correct
The history c a with one more entry has length 3 <= k, so nothing is dropped. pwq ends on a != c, so it is out. With b_i replaced by a, the click does nothing and 'back' leads to c; every later b_j is pushed on c and popped again, so we end on c, the first page: in. a is not a letter of w.

The states whose history has no equal neighbours are closed under the transitions, so there is a DOFA.

Checked for k = 3, 4 and n <= 6 at every position; the exile search also finds x = (first page 0, history 1 2), u = (click 2)(back).
REPAIR: The open case can be settled: for k <= 2 the twin is GOOD, so k >= 3 is exact.

Proof for k = 2. Cut a word into blocks of clicks, separated by 'back', and delete repeated neighbours in each block. After the first 'back' the history has length 1. From then on, a block with at most one letter followed by 'back' acts as the identity on histories [h], and a block r_1 ... r_m with m >= 2 followed by 'back' sends every [h] to [r_{m-1}]. So the action of a word depends on at most: the first letter, the last two letters of the first block, one letter of the last inner block with m >= 2, and the last two letters of the final block. The supports are bounded, so the monoid is orbit-finite. For k = 1 the state is just (first page, current page).

Computer: the monoid closes with 13 orbits for k = 2 and 3 orbits for k = 1.

** 4 (good half). Bosons, and Gentile statistics with m >= k: nonzero vacuum expectation value with at most k particles at any time; good. => correct
The factors sqrt(n) are positive on the surviving path, so the value is nonzero iff no absent particle is annihilated and the vacuum is reached again. For m >= k the bound m is never felt.

[u_1] = 0 gives [u] = 0. After corresponding prefixes x + [u'] = (x + [u_1'])^sigma: sums of nonnegative coordinates are nonnegative, and the total is unchanged, so <= k. So [EXILE] holds with n = 0.

The link to EvenCross_k is also right. g_a = (a+) + (a-) satisfies g_a^2 = 1 and anticommutation. The occupied modes after a prefix are the letters that occurred an odd number of times, i.e. the open arcs, and the value is 0 or (-1)^(crossings). I compared signs computed from the operators with crossing numbers, on all words of even length up to 6 over 4 letters and of length 8 over 3 letters: no difference.

Computer: 33 orbits for k = 2; no exile when m >= k, for all k, m <= 3.
REPAIR: One remark to add: in the usual notation <0| w |0>, the RIGHTMOST operator acts first. The text applies w from left to right, which gives the reversed language. The verdicts do not change, as good languages are closed under reversal, and the number of crossings is the same.

** 4 (twin). Fermions are bad for all k >= 2; Gentile statistics are bad for all m < k. => correct
p = (c+)^m, w = the product of b_i+ b_i-, q = (c-)^m has at most m + 1 <= k particles and a nonzero value. With b_i replaced by c, mode c gets an (m+1)-st particle, which gives 0. c is not in w. The DOFA remembers at most k particles with multiplicities. The sign is irrelevant for '!= 0'. Together with the good half, the threshold 'good iff m >= k' is exact for all k, m >= 1.

Checked for (k, m) = (2,1), (3,1), (3,2), (4,2) with n <= 6 at every position. The exile search finds an exile exactly when m < k, for k, m <= 3.
REPAIR: None

** 5 (good half). Sliding window with cumulative acknowledgements is good for all k (with the errors as listed: duplicate send, full window, ack of a name not in the window). => correct
Let x v = x be alive, let v name a stranger z and not name e in x. v never sends e, so e must never leave the window. The first letter that names z must be 'send z', as 'ack z' would be an error; so z stands behind e. z must leave again, as it is not in x, and that needs an ack of z or of a younger name, which also removes e. Contradiction. The dead state has no friends, so its loops are not careless. So the lemma 'No careless loops' applies.

The proof also covers retransmissions that change nothing, and products with a finite automaton that reads the events, since a loop in the product projects to a loop of the window.

Computer: 55 orbits for k = 2; no exile for k = 3 with |u| <= 4, with or without retransmissions.
REPAIR: The definition and its proof stand, but the sentence 'The argument does not depend on the conventions' is false, see the side-claim entry for language 5.

** 5 (twin). Selective acknowledgements are bad for all k >= 2, also with harmless retransmissions. => correct
pwq has at most 2 unacknowledged names. With b_i replaced by c, 'send c' comes while c is unacknowledged: an error. If retransmissions change nothing, then 'ack c' inside w removes the old c, and the final 'ack c' is an error. c is not in w. The DOFA remembers a set of at most k names. For k = 1 the language is good (its monoid closes with 7 orbits), so k >= 2 is sharp.

Checked for k = 2 and n <= 6 at every position, in both conventions.
REPAIR: None

** Side claims of language 1: 'the good language is the lamplighter group', and 'a precise answer to "does it all happen over A already?": NO'. => wrong
(a) The syntactic monoid is not a group, and the language is not the word problem of one. The letter a means 'walk to a' whatever the old position was, so 'a b' and 'b' act in the same way: walking letters are resets (constant maps on positions), not invertible steps. Only the lamp part is a group.

(b) By the coding claim C (L is good iff L^flat over A is good), every such dichotomy also has a coded version over A. What is true is only that the family 'every atom runs its own copy of one lamp, with one button per atom' has no bad members over A, because a one-button lamp that returns to rest is a cycle Z/m.
REPAIR: (a) 'The good language is a cousin of the lamplighter group: its monoid is a k-bounded wreath product of H with the monoid of constant maps on A.'
(b) 'Within this family, one copy of A gives only good languages; the bad ones need a second button. (Up to coding, everything still happens over A.)'

** Side claim of language 2: 'Over A one can only walk in the hypercube, so all the l_p balls are l_1 balls, and everything is good.' => wrong
Over plain A one can also let the letter a be +1 on axis a modulo m, i.e. walk in (Z/m)^(A), with |v| = the distance from v to 0 on the circle Z/m. For m = 4 this distance can be 2, and the contrast between Manhattan and Euclid already appears.

Take m = 4 and Euclidean radius 3, i.e. sum |x_a|^2 <= 9:
  p = c^3 e^3 f^3,  w = the product over i of b_i^3 d_i^4 b_i,  q = f e c.
- pwq is in: after p the squared distance is 3; the maximum in w is 3 + 1 + 4 = 8, when b_i is at -1 and d_i is at 2.
- Replace b_i by c: now c itself moves from -1 to 2, and when d_i is at 2 the squared distance is 4 + 1 + 1 + 4 = 10 > 9. So the word is out.
So this Euclidean language over A is bad. The Manhattan version is good for all k and m, by the merging argument, as |s + t| <= |s| + |t| on the circle.

Checked for n <= 6 at every position. For m = 4 and radius 2 I found no exile up to |u| = 6.
REPAIR: Replace the remark by: 'It also happens over plain A, with clocks instead of axes: every letter occurs a multiple of 4 times, and the walk in (Z/4)^(A) stays in a ball. The Manhattan balls are good for all k; the Euclidean ball of radius 3 is bad.' The version over A + A is still the cleaner one.

** Side claim of language 5: 'The argument does not depend on the conventions.' => wrong
It covers the two variants listed there (harmless retransmissions, products with a finite automaton), but not other natural conventions.

(a) If an acknowledgement of a name that is not in the window is IGNORED instead of being an error (as I recall, this is how real TCP treats old duplicate acknowledgements; not looked up), the language becomes BAD for all k >= 1. Take p = send c, w = ack b_1 ... ack b_n, q = empty: c is never acknowledged, so the word is out; with b_i replaced by c it is in. The proof breaks at 'the first letter that names z is send z'.

(b) If 'send' on a full window is ignored, but a duplicate send is still an error, the language is also bad: p = send c_1 ... send c_k, w = send b_1 ... send b_n, q = ack c_k is in, and with b_i replaced by c_1 it is an error.

The exile search confirms (a) and (b) for k = 2.
REPAIR: Write: 'The proof only needs that strangers leave a mark: the first event that names a stranger must be a send that puts it into the window, or an error.' Then (a) is a second bad twin with the same cumulative acknowledgements.

A sharper remark on plain A: let the letter a mean 'ack a' if a is in the window, and 'send a' if not. The cumulative version is then good by the same proof (3117 orbits for k = 2), but the selective version becomes 'every letter occurs an even number of times, and at most k letters are odd at any time', which is good as well. So the contrast between cumulative and selective disappears over A in this form, and really uses the second copy of A.


# Alphabet: A^(2)
NAME: Tautologies versus evaluation (straight-line NAND programs)
ALPHABET: A^(3): the letter (a,b,c) is the instruction a := not(b and c). Atoms are one-bit registers, and a word is a straight-line program.
GOOD_DEFINITION: TAUT_k: the register written last ends up with 1, WHATEVER the registers contained at the start; and at any time at most k registers are busy. A register is idle if it holds its initial value and no other register's content depends on that value; otherwise it is busy. (Nonempty for k >= 4, e.g. x:=not(bc); y:=not(xb); x:=not(cy); b:=not(xc).)
GOOD_PROOF: This works for every instruction set, so I state it as a THEOREM. Let D be a finite set, and let every letter s stand equivariantly for a map D^A -> D^A that reads and writes only registers named in s. For a word w let f_w : D^A -> D^A be 'contents after w as a function of the contents before'. States: the maps f_w for which at most k registers were busy all along, and a dead state. This is a DOFA: a map with busy set F is given by a map D^F -> D^F, so there are finitely many per F. Claim: its transition monoid is orbit-finite. Hence every equivariant accepting condition on the final map f_w gives a good language, also together with the last (or first) letter of w. TAUT_k is the condition 'f_w is constantly 1 at the register written last'.

Proof, by [EXILE] with n = 0. Let x = f_p be alive and x u_1 = x. u arises from u_1 by replacing some new registers e_1 by e. Take an input y, let z = f_p(y), and let y^ be y with y^(e_1) := z(e) for all replaced e. The word p does not name any e_1, so f_p(y^) agrees with z outside the new registers and has z(e) at e_1. Write c^ = e_1 if c = e is replaced, and c^ = c otherwise. Running u' (a prefix of u) from z does the same as running the corresponding prefix u_1' from f_p(y^), up to renaming. So
(*) f_{pu'}(y)(c) = f_{pu_1'}(y^)(c^) for all registers c other than the new ones (which are idle after pu').

x u = x if we do not die: for the full words the right side is f_p(y^)(c^), as x u_1 = x, and this is z(c).

We do not die: I show that if c is busy after pu', then c or (if c is replaced) c_1 is busy after pu_1'. This gives an injection of busy sets, so there are at most k. Suppose that c, and c_1 if it exists, are idle after pu_1'.
(1) For a replaced e != c: u_1' does not name e, so the content of e after pu_1' is still z(e); as c is idle, z(e) does not depend on y(c).
(2) If c is replaced: the content of c after pu_1' is z(c), and c is idle, so z(c) = y(c).
So if we change y(c), then y^ changes only at c and (by (2)) at c_1, by (1) nowhere else. Both are idle after pu_1', so by (*) the content after pu' of every d != c does not change. And the content of c after pu' is y^(c^) = y(c), by (*) and idleness (and by (2) if c is replaced). So c is idle after pu'. QED
TWIN_DEFINITION: EVAL_k: the register written last ends up with 1 if ALL registers contain 1 at the start; and at any time at most k registers contain 0. DOFA: the set of the at most k registers that contain 0, and the register written last.
TWIN_PROOF: Bad for k >= 2. Swap b_i by c.
p = (c,a,a'), so c := 0.
w = product over i = 1..n of (e,b_i,f)(f,d,e).
q = empty.
Start with e = f = 1. (e,b_i,f) gives e = not(1 and 1) = 0, then (f,d,e) gives f = not(1 and 0) = 1. So after every round (e,f) = (0,1), and the last written register f contains 1: in EVAL_k; the zeros are at most c and e.
Replace one b_i by c, which contains 0: then e = not(0 and 1) = 1 and f = not(1 and 1) = 0. The pair e,f is a flip-flop: in all later rounds e = not(1 and 0) = 1 and f = not(1 and 1) = 0. So f contains 0 at the end: not in EVAL_k. So the class of w has all n atoms b_i in its support, for every n.
Checked by program for n <= 6; the theorem's two claims (busy sets do not grow, loops stay loops) checked on 24,000 random merges, among them 5,800 loops.
WHY_COOL: Without the memory bounds, 'is it a tautology' is coNP-complete and 'evaluate the circuit' is in P; here the verdict is the other way round: checking a program on ALL inputs is good, running it on ONE input is bad. The same theorem covers any finite instruction set. Instances:
(i) Reversible circuits of Toffoli gates (a,b,c): c := c xor (a and b). 'The circuit computes the identity, with at most k busy wires' is good (this strengthens the CNOT example F3). 'On input 111... it returns 111..., with at most k zeros' is bad: p = (a,a',c), w = (b_1,d,e)...(b_n,d,e) with n even, q = p.
(ii) Over A^(2), copy programs a := b.
Honest remark: the two bounds are different. With the bound of TAUT_k (at most k busy registers), EVAL is good too. What hurts is that the evaluating automaton forgets everything except one run. The same moral in miniature, for letters {a,b} = 'swap the cups a and b': 'all cups are back' (at most k displaced at any time) is good, 'the pea is back' is bad.
NATURAL_OVER_A: No. With one atom per letter, an instruction acts on one register only, and registers never interact. By the coding of claims.md C there is a version over A, but it is just this one spelled out in blocks of three.

NAME: k taxis go home: cul-de-sacs versus queues
ALPHABET: A^(2): the letter (a,b) is a taxi ride from a to b. Taxis never drive empty.
GOOD_DEFINITION: HomeLast_k: at most k taxis serve all rides, and at the end every taxi is where it started, if a ride from a is always done by the taxi that arrived at a LAST (every place is a cul-de-sac; if no taxi stands at a, a new one starts its work there). Without the story: at every vertex, match arrivals and departures like brackets; this cuts w into walks, and there are at most k of them, all closed.
GOOD_PROOF: States: the number m <= k of taxis so far, their starting places s_1,...,s_m, and at each place a stack of taxi numbers; or dead. Letter (a,b): pop the top of the stack at a and push it at b; if the stack at a is empty, taxi m+1 with s_{m+1} = a is pushed at b, or we die if m = k. At most 2k atoms, so this is a DOFA. Accept if every taxi t stands at s_t.
Let x be alive and x u_1 = x. The number m never decreases, so no new taxi starts during u_1; so every ride of u_1 pops a nonempty stack. Let u arise from u_1 by replacing new places e_1 by e. Claim, by induction on prefixes: when we read u from x, the stack at a replaced place e is the stack that e_1 has in the run of u_1, on top of the stack that e has in x; all other stacks are as in the run of u_1. Indeed u_1 does not name e, and each ride pops the same taxi, as the relevant upper part is nonempty. So we do not die. At the end the stack at e_1 is empty, as it is in x; so the stack at e is the one from x. Hence x u = x, and [EXILE] holds with n = 0.
The proof does not use the accepting condition. So e.g. 'the last ride is done by the taxi that did the first' is good, too.
TWIN_DEFINITION: HomeFirst_k: the same, but a ride from a is done by the taxi that arrived at a FIRST among those standing there, i.e. every place has a queue, like a real taxi rank. It has the same states, with queues for stacks.
TWIN_PROOF: Bad for k >= 2. Swap b_i by c.
p = (a',a)(c',c), w = (a,b_1)(b_1,a) ... (a,b_n)(b_n,a), q = (a,a')(c,c').
Original: taxi 1 goes from a' to a, makes n round trips, and goes home; taxi 2 goes from c' to c and home. In the language.
Replace one b_i by c: taxi 1 arrives at c, where taxi 2 has been waiting; so taxi 2 does the ride (c,a), and taxi 1 stays at c. From then on they are exchanged: q sends taxi 2 to a' and taxi 1 to c'. Not in the language. So the class of w has n atoms in its support.
(With cul-de-sacs, taxi 1 drives on at once, and the word stays in the language.) Checked by program: definition = automaton on 20,000 random words for each rule; 40,784 merged loops, none of which fails for cul-de-sacs, while 2,448 of 36,792 fail for queues.
WHY_COOL: It turns the first example of the Zoo upside down. Over A (Section 2, 'Arcs'), the queue (tunnel, NoNest) is good and the stack (cul-de-sac, NoCross) is bad. Over A^(2), where places are named instead of cars, stacks are good and queues are bad, and the only difference between the two languages is 'last' or 'first'. Unboundedly many places occur, and the taxis may meet in all of them. If moreover we may CHOOSE the taxi for each ride ('w is an interleaving of at most k closed walks'), then for k >= 2 there is not even a DOFA: after (a,b_1)(b_1,b_2)...(b_{n-1},b_n), the suffix (c,a)(b_n,c) leads into the language iff c is one of b_1,...,b_{n-1} (then cut the walk at c). For k = 1, all these versions say 'w is a closed walk'. If every place starts with an infinite stack of its own taxis, the letters (a,b) generate a group of Houghton type (eventually translations on the rays {a} x N); I mention this only as a pointer, it is not needed.
NATURAL_OVER_A: No. A letter has to take something from one place and put it to another. The closest relatives over A are NoNest_k / NoCross_k, where the verdicts are the other way round.

NAME: k walks
ALPHABET: A^(2): directed edges
GOOD_DEFINITION: Walks_k: w is an interleaving of at most k walks, i.e. the sequence of edges w can be split into at most k subsequences, each of which is a walk (a,b)(b,c)(c,d)...
Other readings: k taxis can serve all rides of w in this order without driving empty; or, if (a,b) says that a pays b one euro in cash, then k euros in the whole world are enough, if they are distributed well at the start.
GOOD_PROOF: Greedy: keep the multiset M of the current ends of the walks. On (a,b): if a is in M, replace one copy of a by b; if not, start a new walk, i.e. add b; die if there would be more than k.
Greedy is optimal: let out_p(v), in_p(v) count the edges of a prefix p that leave or enter v. In any splitting, at least out_p(v) - in_p(v) walks start at v within p. Greedy starts a new walk at v only if all earlier arrivals at v have been used, so it starts exactly max_p (out_p(v) - in_p(v)) walks at v (p = empty included). So the least number of walks is the sum over all v of max_p (out_p(v) - in_p(v)), and greedy attains it. Hence the DOFA with states M, |M| <= k, and dead recognises Walks_k.
Let x = M be alive and x u_1 = x. |M| never decreases, so no walk starts during u_1, and in every step (a,b) there is a walk standing at a. Let sigma take the new atoms e_1 back to e. By induction, the multiset after a prefix of u is sigma of the multiset after the same prefix of u_1: a walk stands at a, so one stands at sigma(a), and it moves to sigma(b). So we do not die, and x u = sigma(x u_1) = sigma(x) = x, as x contains no new atoms. [EXILE] holds with n = 0.
TWIN_DEFINITION: WalksApart_k: w is an interleaving of at most k walks such that no two walkers are ever at the same place at the same time (a walker appears with the first step, and stays where the walk ends). DOFA: the same, but M is a set, and we also die when b is already in M. (If a valid splitting has the set N of current ends, then M is always a subset of N, by induction; so greedy is still optimal.)
TWIN_PROOF: Bad for k >= 2. Swap b_i by c.
p = (a',a)(c',c), w = (a,b_1)(b_1,a)(a,b_2)(b_2,a) ... (a,b_n)(b_n,a), q = empty.
Original: one walker goes from a' to a and then back and forth, the other waits at c. In the language.
Replace one b_i by c: the walker at a would step onto c, which is occupied. Starting another walker for (a,c) does not help, as that one would end on c as well. So the word is not in the language, for any k. So the class of w has n atoms in its support.
Checked by program against all splittings: 6,000 random words of length <= 7, for the greedy automaton, the formula for the least number, and the twin's automaton.
WHY_COOL: It is the shortest definition of all, and there is no bound on the number of atoms or edges, nor a condition 'at any time' that has to be added: the bound k is on the number of walks in the splitting. There is a min-max formula, too: the least number of walks is the sum over the vertices of the largest deficit. The only detail that changes is whether two walkers may share a place: tokens that may pile up are good, tokens that need their own place are bad. It is a cash version of F4 (debts) which does not need a group or that debts are settled at the end. And the Zoo's caches fit well: paging is the k-server problem on a uniform space, and this is the k-taxi problem with no empty runs.
NATURAL_OVER_A: No. The analogue 'interleaving of at most k constant words' is just 'at most k distinct letters'. Over A, a word is one walk; a second walker needs letters that say who moves.

NAME: Vanishing bars (Tetris, or heaps of pieces)
ALPHABET: (A choose 2); A^(2) works in the same way. Columns are atoms, and the letter {a,b} is a bar that lies across the columns a and b.
GOOD_DEFINITION: Tetris_k: bars fall one after the other, each onto the highest bar in its two columns, or onto the floor. If a bar lands on an equal bar, i.e. {a,b} on {a,b} with nothing in between in column a or b, then both vanish. At the end nothing is left, and at any time there are at most k bars.
Equivalently: w can be cancelled completely if neighbouring letters may be swapped when they are disjoint and deleted when they are equal; and every prefix can be cancelled down to at most k letters.
GOOD_PROOF: Let G be the group generated by the bars with ss = 1 for all s, and st = ts if s, t are disjoint. Standard facts (partial commutation, right-angled Coxeter groups): every element has a reduced word, unique up to swapping disjoint neighbours; and a word is not reduced iff it contains s ... s such that all letters in between are disjoint from s. So the heap of w is the reduced form of [w]; let |g| be its number of bars. States: g in G with |g| <= k, and dead. They have finitely many orbits.
Lemma. Let P be a word such that x = x' P^-1 and g = P g' without cancellation (lengths add up). Then |xg| <= |x| + |g| - 2|P|, with equality if P is as long as possible. Indeed xg = x'g'. If x'g' is not reduced, there are two equal bars s with only disjoint ones in between; as x' and g' are reduced, one is in x', the other in g'. So s can be moved to the end of x' and to the start of g', and P s is a longer choice.
Now let x u_1 = x be alive. Then [u_1] = 1, so [u] = 1, as u is u_1 up to a permutation. So x u = x unless we die. Let g_1 be the value of a prefix of u_1, and g that of the same prefix of u; g is g_1 under a permutation pi that fixes S and takes the new atoms back. Choose P as long as possible for x and g_1. Its bars occur both in the reduced word of x (no new atoms) and in that of g_1 (whose atoms outside S are new). So all atoms of P are in S, and pi fixes P. So P also is a common part of x and g = P pi(g_1'), and
|xg| <= |x| + |g| - 2|P| = |x| + |g_1| - 2|P| = |x g_1| <= k.
So we do not die, and [EXILE] holds with n = 0.
The proof never uses what 'disjoint' means. So for EVERY orbit-finite alphabet and EVERY equivariant symmetric relation 'these two letters commute', the corresponding language is good.
TWIN_DEFINITION: The same, but the game is lost when a bar lands on a different bar. So bars may only lie on the floor, or vanish with an equal one; the board is empty at the end, and there are at most k bars at any time. (DOFA: a set of at most k pairwise disjoint bars.)
TWIN_PROOF: Bad for k >= 2. Swap b_i by c.
p = {a,c}, w = {b_1,d}{b_1,d}{b_2,d}{b_2,d} ... {b_n,d}{b_n,d}, q = {a,c}.
Original: {a,c} lies on the floor; each {b_i,d} falls on the floor beside it and vanishes with its copy; in the end {a,c} vanishes. In the language.
Replace one b_i by c: {c,d} lands on {a,c}, and the game is lost. (In Tetris_k this does not matter: {c,d} lies on {a,c} and vanishes with its copy, and the word stays in the language.) So the class of w has n atoms in its support.
Checked by program: heap rule = rewriting definition on 3,000 random words; the inequality on 300,000 random merges, among them 212,000 loops.
WHY_COOL: It shows a phenomenon that A cannot have. For two distinct letters a, b of A, an equivariant relation 'a and b commute' holds always or never. If always, we get 'every letter occurs an even number of times'; if never, the Zoo's Cancel_k. As soon as letters can overlap without being equal, there is something strictly between these extremes: partial commutation, i.e. concurrency (transactions on two accounts that are their own undo, and that commute if they share no account; heaps of pieces in Viennot's sense). And all of these languages are good. It is a different group for the 'walks in a group' method; merging letters, as in the Zoo's Lemma 'Walks in a group', does not work here, as merged letters commute less. The verdict is that a messy pile is easier than a tidy floor.
NATURAL_OVER_A: Only the two extremes: bars that cover one column give 'every letter an even number of times' (all letters commute) and, without gravity, Cancel_k (no letters commute).

NAME: Closed surfaces
ALPHABET: A^(3), read as triangles with corners a, b, c (the order does not matter, so (A choose 3) works in the same way)
GOOD_DEFINITION: Surface_k: glue the triangles of w along their sides: for all a, b, the first side ab that occurs is glued to the second, the third to the fourth, and so on (a on a, b on b). No side stays open, i.e. the result is a closed surface; and at any time at most k sides are open.
GOOD_PROOF: State: the set x of open sides, a finite set of pairs of atoms with |x| <= k; or dead. The triangle abc replaces x by the symmetric difference of x and {ab,bc,ca}. Accept if x is empty. (Gluing the sides of finitely many triangles in pairs always gives a closed surface.)
Let x be alive and x u_1 = x, and let sigma take the new atoms back and fix all others. For a set y of pairs let sigma(y) be its image modulo 2: pairs that become equal cancel in twos, and pairs that become degenerate (aa) are deleted. This is additive for symmetric difference, and it is compatible with triangles; and |sigma(y)| <= |y|. So for corresponding prefixes, the state after the prefix of u is sigma of the state after the prefix of u_1, and is not larger. So we do not die, and x u = sigma(x u_1) = sigma(x) = x. [EXILE] holds with n = 0.
TWIN_DEFINITION: The same, but the result is a closed CONNECTED surface. DOFA: the set of open sides, together with its partition according to the connected pieces of what has been glued so far; when a piece has no open sides left, it is finished, and then w has to end there, with no other piece open.
TWIN_PROOF: Bad for k >= 7. Swap b_i by d.
p = abc . ade, w = (a b b_1)(a b b_1)(a b b_2)(a b b_2) ... (a b b_n)(a b b_n), q = abc . ade (each block is one triangle).
Original: the triangles abc and all a b b_i are glued in a row along ab, and the two copies of ade form a separate sphere. So it is closed, but has 2 components. Not in the twin.
Replace one b_i by d: the first triangle abd is glued to an earlier triangle along ab, and to the first ade along ad. So everything is connected, and still closed. In the twin. At most 7 sides are open at any time: 6 after p, and ab is exchanged for a b_i and b b_i during w (after the replacement there are fewer).
So the class of w has n atoms in its support. Checked by program with a real gluing (union-find) for n <= 5, and the twin's automaton against the definition on 60,000 random words, of which 37,732 were accepted.
WHY_COOL: Languages about topology: words are triangulations, and the automaton sweeps over the surface with a boundary of bounded length. Being closed is good, being connected is bad: a new triangle may touch the open boundary of another piece by coincidence. Such a coincidence never hurts modulo 2, but it can join two pieces for good. The two definitions differ in one word. It is the two-dimensional case of a series, and the proof of the good side is the same in every dimension: for points (alphabet A), 'every letter occurs an even number of times'; for edges {a,b}, 'closed curves', which is F9 (Euler).
NATURAL_OVER_A: Only one half. The good language has the version 'every letter occurs an even number of times, with at most k open at any time' (points glued in pairs). The twin has no version over A: glued pairs of points are never connected to each other, so connectedness needs letters with at least two atoms. One closed curve instead of several already shows it over (A choose 2).

** 1 good: TAUT_k (NAND straight-line programs), and the general THEOREM for every finite D and every equivariant instruction set => correct
I checked every step. For c idle and d busy, f(d) does not depend on y(c). So f is given by a map D^F -> D^F; F is also exactly supp(f). Hence |F| <= k gives finitely many orbits, and the next state is computed from f. (*) holds because p and supp(x) do not name e_1, so f_p(y^) equals z off the new registers and z(e) at e_1, and u, u_1 differ by an injective renaming. x u = x follows. For not dying: (1) and (2) use that u_1' does not name a replaced e, and that 'idle' quantifies over all inputs y. Changing y(c) then changes y^ only at c and possibly c_1. New registers are idle after pu', because neither p nor u names them. The map 'c, if c is busy after pu_1', else c_1' is injective, as c is never new. The last (or first) letter can be added because the product of two DOFAs with orbit-finite transition monoids has one too. The example computes x = not(bc), y = (not b) or c, x = not c, b = 1 with at most 4 busy registers.

Program (7 registers, D = {0,1}, exact truth tables, k = 3,4,5): NAND alone, {Toffoli, CNOT, swap, Fredkin}, and a mixed set gave 9,916 loops with fresh atoms and 41,166 merges, of which 32,738 touch a friend of x. None fails with n = 0.

TAUT_k is EMPTY for k <= 3: exhaustive search over 6 registers, which is enough up to renaming. So 'nonempty for k >= 4' is sharp.
REPAIR: Only side remarks need changes.
(a) Say that D carries the trivial action.
(b) 'This strengthens the CNOT example F3' is not literally true: Toffoli circuits do not contain CNOT circuits, and the alphabets differ. Better: 'F3 is the instance D = F_2, (a,b): b := b + a, of the same theorem'.
(c) The pea remark is not well defined over {a,b}, since an unordered first letter does not say where the pea starts. Use A^(2): letter (a,b) swaps the cups a and b, and the pea starts under the first cup of the first letter. Then 'the pea is back' is bad: p = (a,c), w = (b_1,d)(b_2,d)...(b_n,d), q = (c,a); replacing a b_i by c moves the pea away for good (checked for n <= 6).
(d) You can say 'nonempty iff k >= 4'.

** 1 twin: EVAL_k is bad for k >= 2 (and the Toffoli version 'on input 111... it returns 111..., with at most k zeros') => correct
DOFA: the set of at most k zeros together with the last written register. The next set of zeros depends only on the present one.

Swap words, recomputed: after p, c = 0. Each round (e,b,f)(f,d,e) from e = f = 1 or from (e,f) = (0,1) gives (0,1), so the last written f is 1, with zeros in {c,e}. If b_i becomes c, then e = 1 and f = 0, and every later round keeps (1,0), so the word ends with f = 0 and is out. There are still only 2 zeros, so the failure is not caused by the bound. c occurs in p and not in w, and all letters have three distinct atoms. Program: n <= 8, with bounds 2 and 9 for the swapped words.

Toffoli: c := 0; e flips n times; for n even everything is 1 again after q = p. Replacing one b_i by c = 0 skips one flip, so e = 0 at the end. Checked: in for even n, and out after every single swap.

The remark that EVAL becomes good with the bound 'at most k busy registers' is right: it is an accepting condition on f_w plus the last letter.
REPAIR: State the bound k >= 2 for the Toffoli twin, too. Optional: EVAL_1 is good. The first letter (a,b,c) makes a the only zero, and afterwards every letter must contain a, or a second zero appears.

** 2 good: HomeLast_k (taxis, every place a cul-de-sac) => correct
States have at most 2k atoms: m starting places (repetitions allowed) and m positions. m never decreases, so a loop x u_1 = x starts no taxi, and every ride of u_1 pops a nonempty stack. The induction holds: u_1 never touches the stack at a replaced e; in the run of u the stack at e is (stack of e_1) on top of (stack of e in x); each ride pops from the upper part, which is nonempty exactly because u_1 popped a taxi there. At the end the stack at e_1 is empty, as in x. So x u = x with n = 0. The bracket description agrees with the automaton.

Program: definition = automaton on 40,000 random words (lengths up to 8, k up to 4). In the two runs, k = 1,2,3: 87,141 loops and 542,361 merges, 247,116 of them touching friends; no exile.

The remark on 'interleaving of at most k closed walks' is right. If c = b_i with i < n, cut into (a,b_1)...(b_{i-1},c)(c,a) and (c,b_{i+1})...(b_n,c). If c is a new atom, (c,a) has to be a walk of its own and is not closed, for any k. Checked for n <= 7.
REPAIR: One small addition. For 'the last ride is done by the taxi that did the first', the state must also store the number of the last taxi. The proof covers it, since corresponding rides of u and u_1 are done by the same taxi (tested, no exile). For k = 1 say 'w is empty or a closed walk'.

** 2 twin: HomeFirst_k (queues) is bad for k >= 2 => correct
It has a DOFA with the same states, with queues for stacks.

The original word is in: taxi 1 goes a' -> a, makes n round trips, and goes home; taxi 2 goes c' -> c -> c'. After b_i := c, the queue at c is (2,1), so ride (c,a) is done by taxi 2. The later rounds and (a,a') are then done by taxi 2, and (c,c') by taxi 1. They end at a' and c' exchanged, so the word is out, still with 2 taxis. c occurs in p and q, not in w.

Checked by the matching definition, not the automaton, for n <= 7. With 'last' instead of 'first', all swapped words stay in the language. The loop search finds exiles for k = 2 and k = 3, and none for k = 1, where both languages say 'w is a closed walk'. So k >= 2 is sharp.
REPAIR: None

** 3 good: Walks_k (interleaving of at most k walks) => correct
Lower bound: in any splitting, each departure from v within p that does not start a walk uses up its own earlier arrival at v. So at least out_p(v) - in_p(v) walks start at v. Greedy starts a walk at v only when all arrivals are used up. At its last start at v the difference equals the number of starts, so greedy attains the maximum at every v at once.

Loops: |M| never decreases, so in u_1 a walk always stands at the start of the edge. By induction the multiset after the prefix of u is sigma of the one after the prefix of u_1. No step dies, and x u = sigma(x) = x. [EXILE] holds with n = 0.

Program: greedy = min-max formula = brute force over all splittings on 40,000 random words. In the loop runs, k = 1,2,3, there are 123,252 loops and 774,711 merges; no exile.
REPAIR: None

** 3 twin: WalksApart_k is bad for k >= 2 => correct
DOFA: M is a set, and we die if b is in M. Greedy is still optimal. If N is the set of ends of some valid splitting, then M stays a subset of N in all cases (a in M or not; the splitting moves a walker or starts a new one). b is not in N, hence not in M, and |M| <= |N| <= k.

The story does not say whether a new walker may start at a place where another one stands. This does not matter: greedy never does it, and both readings gave the same language on 40,000 random words.

Swap: after p, M = {a,c}, and w goes back and forth between a and b_i. With b_i := c the letter (a,c) has c in M, so the word is out for every k. Checked by brute force over all splittings for n <= 7 and k = 2,3,5. All these words are in Walks_2, so only the 'apart' condition matters. For k = 1 it equals Walks_1 and is good; the loop search finds exiles exactly for k = 2, 3.
REPAIR: Optional precision: 'at any time, i.e. after every letter, the at most k walkers stand at distinct places'.

** 4 good: Tetris_k, for every orbit-finite alphabet and every equivariant symmetric commutation relation => correct
States |g| <= k in the right-angled Coxeter group are orbit-finite. The lemma is right: if x'g' is not reduced, there are two equal letters s with only commuting ones in between. They cannot both be in x' or both in g', so s moves to the end of x' and to the start of g', and P s is longer.

Main step: a letter occurring both in the reduced word of x and in that of g_1 has all its atoms non-new (the new atoms avoid the word p that leads to x) and in S or new. So its atoms lie in S and pi fixes it. Hence P is also a common part of x and g = pi(g_1), which gives |xg| <= |x| + |g_1| - 2|P| = |x g_1| <= k. Finally x[u_1] = x gives [u_1] = 1, so [u] = 1. The generalisation is right: disjointness is never used.

Program: heap automaton = rewriting definition on every prefix of 4,000 random words, and = a physical simulation with heights. For k = 1..4 there are 61,970 loops and 428,582 merges, 169,319 of them touching friends; no exile.

The remark that Zoo's lemma 'Walks in a group' does not apply is right: {a,b}{c,d}{a,b}{c,d} has value 1, but merging d with b gives a reduced word of length 4.
REPAIR: State the convention that bars are counted after an equal pair has vanished. Otherwise a pile with k bars could never be reduced, and it would not match the 'equivalently' clause.

** 4 twin: tidy floor (a bar may only land on the floor or on an equal bar) is bad for k >= 2 => correct
DOFA: sets of at most k pairwise disjoint bars.

Original: {a,c} lies on the floor, each pair {b_i,d}{b_i,d} falls beside it and vanishes, and at the end {a,c} vanishes. In, with at most 2 bars. With b_i := c, the bar {c,d} lands on the different bar {a,c}: lost for every k. In Tetris_2 the swapped word stays in the language. Checked for n <= 6 and k = 2,3,9.

The loop search finds exiles for k = 2,3,4 and none for k = 1, so k >= 2 is sharp.
REPAIR: None

** 5 good: Surface_k (closed surface, at most k open sides) => correct
A triangle has three different sides, so each letter adds its boundary modulo 2 to the set of open sides. The image under sigma modulo 2, with degenerate pairs deleted, is additive. It sends the boundary of each triangle of u_1 to that of the corresponding triangle of u, which is again a proper triangle, and it never increases the size. So the states along u are sigma of those along u_1; no step dies, and x u = sigma(x) = x with n = 0. The result of gluing is always a closed surface (possibly empty, disconnected or non-orientable). The same proof works in every dimension.

Program: union-find definition = automaton on 60,000 random words, for triangles and also for edges {a,b}. In the loop runs, k = 3..7 for triangles: 105,956 loops and 852,884 merges, no exile. For edges, k = 2..4, no exile either.
REPAIR: None

** 5 twin: closed CONNECTED surface with at most k open sides is bad for k >= 7 => correct
The DOFA is right, and the swap words work. Checked with a real gluing for n <= 6: the original is closed with 2 components and at most 7 open sides; after b_i := d it is closed with 1 component and at most 7 open sides. d occurs in p and q, not in w. The automaton agrees with the definition on 60,000 random words.

But the bound k >= 7 is not sharp, and the words are more complicated than necessary. My loop search finds exiles already for k = 4: x = {ab,bc,ca}, S = {a,b}. Then u_1 = (a b c_1)(a b c_1) returns to x, while u = (a b c)(a b c) first closes the surface and then starts a second one.

This also changes the explanation in 'why_cool'. The coincidence 'a triangle touches another piece' is not needed; the basic failure is that a coincidence closes the surface too early.
REPAIR: The twin is bad for all k >= 4, and good for k <= 3.
Swap b_i by c: p = abc, w = (a b b_1)(a b b_1)(a b b_2)(a b b_2)...(a b b_n)(a b b_n), q = abc.
Original: all triangles are glued in a row along ab, one closed connected surface with at most 4 open sides: IN.
Replace one b_i by c: the first abc of this pair closes the surface; the second abc starts a new one, which q closes. So there are 2 components, with at most 4 open sides: OUT. Checked by union-find for n <= 6.
k = 3: after abc only abc can follow, and then the word must end, so the language is {two copies of one triangle} up to the order of corners, which is good.

The same words one dimension lower: 'one closed curve' over (A choose 2) is bad for k >= 2, with p = q = {a,c}, w = {a,b_1}{a,b_1}...{a,b_n}{a,b_n}. This confirms the remark that connectedness already fails over (A choose 2).

Say by convention that the empty word is not in the twin. If you want to keep the picture 'a triangle joins two pieces for good', keep the k >= 7 words as a second example.


# Alphabet: sets
NAME: Closed surfaces (oriented is good, orientable is bad)
ALPHABET: (A choose 3), unoriented triangles; and A^(3)/C_3, oriented triangles (abc) = (bca) = (cab). Warm-up in dimension 1: (A choose 2), pieces of string.
GOOD_DEFINITION: Unoriented version. We glue triangles one after another. When a letter {a,b,c} is read, each of its three edges is glued to the free edge with the same two ends, if there is one, and is otherwise free itself. (So the 1st occurrence of an edge is glued to the 2nd, the 3rd to the 4th, and so on.) CLOSED_k: at the end no edge is free, i.e. we have built a closed surface, and at most k edges are free at any time. Equivalently, every edge lies in an even number of letters.

Oriented version. The letter (abc) is a triangle with directed edges ab, bc, ca. ORIENTED_k: at the end every directed edge ab has occurred as often as ba, i.e. the oriented triangles fit together to a closed oriented surface; and after every prefix the sum over all {a,b} of |#ab - #ba| is at most k.

Both are good for every k.
GOOD_PROOF: Unoriented: let G be the finite sets of edges with symmetric difference, and [{a,b,c}] = {ab,bc,ca}. States are g in G with |g| <= k, and a dead state. Oriented: let G be the finitely supported Z-chains on edges (with ba = -ab), and [(abc)] = ab+bc+ca; the size |g| is the sum of the absolute values of the coefficients. In both cases there are finitely many orbits of states.

Check [EXILE] with n = 0. Let x u_1 = x be alive. Then [u_1] = 0, so [u] = 0, since u is u_1 up to a permutation of A. So x u = x unless we die on the way. Let sigma take every new atom of u_1 back to the atom of u that it replaces, and fix all other atoms, in particular supp(x). It is injective on every letter of u_1, as the letters of u have three distinct atoms. Applying sigma to edges gives a homomorphism sigma_# : G -> G (an edge whose ends become equal goes to 0), and sigma_# commutes with taking the boundary of a triangle. So for corresponding prefixes u' of u and u_1' of u_1: x + [u'] = sigma_#(x + [u_1']). Merging edges never increases the size, as edges can only cancel. So |x + [u']| <= |x + [u_1']| <= k, we do not die, and x u = x. QED.

Tested: automaton against the global definition on 60000 random words, no mismatch; about 190000 random loops x u_1 = x for k = 5, 6, 8, 10, no violation of x u = x.
TWIN_DEFINITION: ORIENTABLE_k, over (A choose 3): the triangles close up to an ORIENTABLE surface (same gluing), with at most k free edges at any time. Bad for all k >= 8.

It has a DOFA. The state is the set of at most k free edges, partitioned according to the connected component of the surface on which they lie, with an orientation of the edges of each block, up to reversing a whole block. On reading a triangle, orient it, and reverse the blocks that it touches so that they fit; if two of its edges meet the same block and need different choices, the surface is not orientable, and we go to the dead state. Components without free edges never change again and are forgotten.

Warm-up twin in dimension 1, over (A choose 2): a letter {a,b} is a piece of string with ends a and b, and two loose ends with the same name are tied at once. 'No loose ends at the end, at most k at any time' is good for all k (every atom lies in an even number of letters). 'And it is one single loop' is bad for all k >= 2, with a DOFA whose states are matchings of at most k loose ends.
TWIN_PROOF: p = q = {c,d,e} {c,d',e}, and w = U(b_1) ... U(b_n), where U(b) = {b,d,f} {b,d,d'} {b,d',f} {d,d',f}. c does not occur in w.

Original: after p the free edges are cd, de, ed', d'c. U(b_i) is a tetrahedron; none of its six edges is free when it starts and each occurs exactly twice in it, so it closes up to a sphere of its own. p and q close up to one more sphere. So we get n+1 spheres: orientable. At most 4+4 = 8 edges are free at any time.

Replace one b_i by c. The word still closes up, and still has at most 8 free edges. But now cd and cd' are free when U(c) starts. Then T1 = {c,d,f} is glued along cd to T0 = {c,d,e}; T2 = {c,d,d'} is glued along cd' to T0' = {c,d',e}; T0 and T0' are glued along ce; T2 and T4 = {d,d',f} along dd'; and T4 and T1 along df. The ring T0, T0', T2, T4, T1 of five triangles is a Moebius band. Indeed, orient T0 as c->d->e->c. Then the gluings force T0' = c->e->d'->c, T2 = c->d'->d->c, T4 = d->d'->f->d, T1 = d->f->c->d. So T1 contains c->d, just as T0 does, although they are glued along cd: contradiction. So the word leaves the language, and by [SWAPS] all n letters b_i are in the support.

(Computed for n = 3: before, 4 components with total Euler characteristic 8; after, 3 components with total 5. So two spheres have become one PROJECTIVE PLANE. The same words therefore show that 'all components are spheres' and 'the Euler characteristic is even' are not recognised by an orbit-finite monoid either.)

For k <= 6 random tests found no exile, so the threshold may be below 8 or not; not settled.

Warm-up twin: p = q = {c,d}, w = {b_1,d}{b_1,d} ... {b_n,d}{b_n,d}. The loose ends are c,d, then c,b_1, then c,d, ..., so we get one loop, with 2 loose ends at any time. With b_i = c, the first {c,d} of the pair closes the loop, and there are two loops.

Tested: DOFA for 'orientable' and for 'one loop' against the global definition, no mismatch; all swaps confirmed.
WHY_COOL: The verdict turns on one word: a monoid can check that the triangles form a closed surface, and even a closed ORIENTED surface when the orientation is given with the letters, but not that the surface is ORIENTABLE. An orientation as structure is an equation in a group (boundary = 0), so coincidences of atoms are harmless. Orientability as a property depends on which triangles are glued to which, and one coincidence turns two spheres into a projective plane. The witness is the five-triangle Moebius band.
NATURAL_OVER_A: No. This is really about edges and triangles: the boundary map sends a letter to several smaller sets, and a letter that is a single atom has no such faces. The first case is (A choose 2) (closed curves; there the twin is 'connected', as every closed curve is orientable). Orientability first appears over (A choose 3).

NAME: Networks: a cable may fail, or a router may fail
ALPHABET: Two copies of (A choose 2), +{a,b} and -{a,b}, and one more letter ! (an inspection). The second pair below needs only the two copies of (A choose 2).
GOOD_DEFINITION: +{a,b} plugs in one more cable between routers a and b (parallel cables are allowed); -{a,b} unplugs one, and is an error if there is none. At most k cables are in place at any time. The network consists of the current cables and their ends.

CABLE_k: at every inspection !, the network stays connected if any ONE CABLE fails.

Second pair, without inspections. CONNECTED_k: the network is connected at all times.

Both are good for every k.
GOOD_PROOF: States: multigraphs without loops with at most k cables, and a dead state. This is orbit-finite.

Check [EXILE] with n = 0. Let x u_1 = x be alive, and let sigma take the new atoms of u_1 back to the atoms of u that they replace, and fix all other atoms, in particular supp(x). Let G_i be the network after i letters of u_1. All its cables come from x or were plugged in by u_1; so sigma maps no cable to a loop, since the letters of u have two distinct atoms. Let sigma(G_i) be the multigraph with the same cables and the routers merged by sigma. It has the same number of cables. Plugging in and unplugging commute with sigma: sigma(G + e) = sigma(G) + sigma(e), and if e is in G, then sigma(e) is in sigma(G) and sigma(G - e) = sigma(G) - sigma(e). So from x, the word u goes through sigma(G_0), sigma(G_1), ... and ends in sigma(x) = x, provided that it does not die. It does not: merging routers keeps a connected network connected; and if G - e is connected with all routers of G for every cable e, then so is sigma(G) - sigma(e) = sigma(G - e). So x u = x. QED.

In general: for every class P of multigraphs that is closed under merging routers that are not joined by a cable, 'the network is in P at every inspection' is good. E.g. m-edge-connected; diameter at most d; at most m routers; contains a cycle; not bipartite.

Tested: about 41000 random loops x u_1 = x for k = 3, 4, 5, 6, no violation. On the bad words below, the class of w has support 1 for CONNECTED_2, but n+1 for the twin ACYCLIC_2.
TWIN_DEFINITION: ROUTER_k: at every inspection !, the network stays connected if any ONE ROUTER fails (with its cables). Bad for all k >= 4.

Twin of the second pair. ACYCLIC_k: the network never contains a cycle (two parallel cables are a cycle). Bad for all k >= 2.

Both have DOFAs, with the same states as above and more transitions to the dead state.
TWIN_PROOF: ROUTER_k: p = +{c,d} +{c,e}; w is the product over i = 1..n of +{b_i,d} +{b_i,e} ! -{b_i,d} -{b_i,e}; q is empty. c does not occur in w. Original: at every inspection the network is the 4-cycle c - d - b_i - e - c, which survives the failure of any one router. So the word is in the language, with at most 4 cables. Replace one b_i by c: at that inspection there are two cables cd and two cables ce, and if c fails, then d and e are separated. So the word is out, and [SWAPS] applies. (No cable failure disconnects the merged network: that is why the first language does not notice.)

ACYCLIC_k: p = +{c,d}; w is the product of +{b_i,d} -{b_i,d}; q is empty. Original: a path c - d - b_i at most. Replace one b_i by c: two parallel cables cd, a cycle. If one does not want to count parallel cables as a cycle, take p = +{c,d} +{d,e} and the product of +{b_i,e} -{b_i,e}, for k >= 3; the swap gives the triangle c, d, e.

All swaps confirmed by program, and so is that the good languages keep the same swapped words.
WHY_COOL: Edge connectivity is good and vertex connectivity is bad: the two notions of 'survives one failure' that everybody learns together get opposite verdicts, for the reason that merging two vertices can create a cut vertex, but never a bridge. And a loop-free connected network is a tree: of the two halves of 'the network is always a tree', 'connected' is good and 'no cycle' is bad. The general criterion is one line (closed under merging vertices), so one can go through a textbook on graphs and sort: 'contains a cycle' good, 'acyclic' bad; 'not bipartite' good, 'bipartite' bad at inspections.
NATURAL_OVER_A: Only a shadow of it: over A + A (insert, delete) the states are multisets of at most k atoms, and the same criterion says that 'always at most j distinct atoms' is good, while 'never two copies of the same atom' is bad (the locks F6). There are no graph properties over A, since an atom has no inner structure; edges are needed.

NAME: Reverting commits (independent actions commute)
ALPHABET: (A choose 2); a letter {a,b} is an action that touches the two files a and b. It works in the same way over (A choose r), and for every equivariant conflict relation on an orbit-finite alphabet.
GOOD_DEFINITION: A letter is a commit that touches two files and is its own inverse: reading it again reverts it. Two commits that share no file may be reordered; two that share a file may not (Mazurkiewicz traces). So we delete two equal letters s ... s whenever no letter between them shares a file with s, as long as possible; what is left is the list of outstanding commits. REVERT_k: at the end nothing is outstanding, and after every prefix at most k commits are outstanding. Good for every k.
GOOD_PROOF: Let G be the group generated by (A choose 2) with ss = 1 for all s, and st = ts whenever s and t are disjoint (a right-angled Coxeter group). It is a standard fact (Tits) that the deletions above lead to a word of the least length |g| for its element g. States: g in G with |g| <= k, and a dead state; they are orbit-finite, as they are given by words of length <= k.

Check [EXILE] with n = 0. Let x u_1 = x be alive; then [u_1] = 1, so [u] = 1, as u = u_1^pi for a permutation pi that fixes S. So x u = x unless we die on the way. Let v be a reduced word for x; it leads from 1 to x, and we choose it as the word that the new atoms avoid. Let u_1' be a prefix of u_1 and u' the corresponding prefix of u. Take a sequence of deletions that reduces v u_1'. Claim: the deletions at the same positions are allowed in v u'. Consider a pair s ... s.
(i) Both in v: the letters between are in v, too, and unchanged.
(ii) Both in u_1': the two letters and all between them are in u_1'; apply pi to all of them, and disjointness is preserved.
(iii) The first in v, the second in u_1': then the atoms of s occur in v, so they are not new, so they are in S, and s^pi = s. The letters between them in v are unchanged. A letter t between them in u_1' becomes t^pi, and t is disjoint from s iff t^pi is disjoint from s^pi = s.
So |x [u']| <= |x [u_1']| <= k, we do not die, and x u = x. QED.

The proof only uses that the relation 'may be reordered' is equivariant. So the language is good for EVERY such relation, e.g. also if exactly those commits that share a file may be reordered.

Tested: about 164000 random loops for k = 2..5 and both relations, no violation. On the bad words below, the class of w has support 0 for this language and n+1 for the twin.
TWIN_DEFINITION: NOCONFLICT_k: the same, and in addition no two commits that are outstanding at the same time ever share a file (there is never a conflict). DOFA: the states are the sets of at most k pairwise disjoint 2-element sets, and a dead state. Bad for all k >= 2.
TWIN_PROOF: p = q = {c,d}, and w = {b_1,g}{b_1,g} {b_2,g}{b_2,g} ... {b_n,g}{b_n,g}. c does not occur in w. Original: {c,d} is outstanding all the time, together with at most one {b_i,g}, which is disjoint from it, and is reverted at once; at the end nothing is outstanding. So the word is in the language for k >= 2. Replace one b_i by c: now {c,g} is outstanding together with {c,d}, and they share the file c. So the word is out, and [SWAPS] applies. (In REVERT_k the swapped word stays: {c,g}{c,g} cancels on top of {c,d}.) Confirmed by program.
WHY_COOL: This is the textbook example of concurrency: actions on disjoint resources commute. The surprise is that a condition with a 'not' in it (they do NOT share a file) is harmless here, for every conflict relation whatsoever, while the innocent-looking policy 'never have two conflicting commits open' is not. A monoid can cope with conflicts, but it cannot forbid them. It also gives a whole family of groups: one right-angled Coxeter group for each equivariant graph on the alphabet, e.g. the Kneser graph (disjoint edges commute) or its opposite, the line graph (edges with a common vertex commute).
NATURAL_OVER_A: No, and one can say exactly why: two distinct atoms are either always allowed to commute or never. Never: this is Cancel_k in Zoo.tex. Always: this is 'every letter occurs an even number of times, at most k of them an odd number of times at any moment', the example after the Lemma on walks in a group. Over (A choose 2) there are two ways in which distinct letters can be related (disjoint, or one common atom), so there is something strictly between these two extremes. This is probably the cleanest example of something that A is too small to express.

NAME: The shell game: to follow the pea, watch all the cups
ALPHABET: (A choose 2) for the swaps, and A for one first letter that says where the pea is
GOOD_DEFINITION: The first letter a in A puts a pea under cup a. After that, every letter {b,c} in (A choose 2) swaps the cups that stand at places b and c. SHELL_k: at the end the pea is back at its place a, and at any time at most k cups are not at their own place. Good for every k.
GOOD_PROOF: States: pairs (a, g), where g is the permutation of A that takes each cup's own place to its present place, with at most k places moved; an initial state; and a dead state. This is orbit-finite. A letter s = {b,c} takes g to (g, then the transposition (b c)). Accept if g(a) = a.

Check [EXILE] with n = 0. The initial state has no loops with nonempty words. Let (a,g) u_1 = (a,g) be alive. Then the product [u_1] is the identity, so [u] is, too. So (a,g) u = (a,g) unless we die on the way. Let h_1 = [u_1'] for a prefix u_1' of u_1. Take the new atoms back to the old ones one at a time. One step: a new atom b, which g does not move, is renamed to e, where e does not occur in the current word, so h_1(e) = e. Then h_1 becomes h = tau h_1 tau with tau = (b e). If h_1 does not move b, then h = h_1. If it does, compare the cups moved by g followed by h_1 and by g followed by h:
- the cup of b: it was moved, as h_1(g(b)) = h_1(b) differs from b. It is not moved any more, as h(g(b)) = h(b) = b.
- a cup z other than b, e that was not moved, i.e. h_1(g(z)) = z: then g(z) is not b (as g(b) = b), and not e (otherwise z = h_1(e) = e). So h(g(z)) = tau(h_1(g(z))) = tau(z) = z, and it is still not moved.
So we lose b, and gain at most e: the number of moved cups does not go up. After all steps we reach the prefix u' of u, and at most k cups are moved. So we do not die, and (a,g) u = (a,g). QED.

Tested: about 61000 random loops for k = 2..5, no violation.
TWIN_DEFINITION: SHELL: just 'at the end the pea is back at its place a', with no condition on the other cups. DOFA: the state is (a, present place of the pea). Bad. So SHELL_k is exactly the intersection of SHELL with 'at any time at most k cups are not at their own place'.
TWIN_PROOF: p = c (one letter of A: the pea is under cup c), w = {b_1,d_1} {b_2,d_2} ... {b_n,d_n}, q empty. c does not occur in w. Original: the pea is never touched, so it is at its place: in. Replace one b_i by c: the pea moves to d_i and stays there: out. So [SWAPS] applies. Confirmed by program. (These words are not in SHELL_k for large n, as 2n cups are moved.)
WHY_COOL: The task gets easier for a monoid if it has to keep track of MORE. Following only the pea is impossible, although it takes one register: a monoid would have to remember every swap that might have touched the pea. If all the cups are watched and only boundedly many are out of place, then a loop of the automaton is a sequence of swaps whose product is the identity, and this stays true whatever the atoms are called. The good language is the bad one intersected with a bound, and the bound is natural.
NATURAL_OVER_A: Yes, the same phenomenon happens over A, only with a duller story: 'the first letter occurs an even number of times' is bad (Zoo.tex, section on Half), but together with 'at any time at most k letters have occurred an odd number of times' it is good, by the same proof with the group of finite sets and symmetric difference (state: the first letter and the set of odd letters). With A as the alphabet one could also use the parking lot F1 and ask whether the first car is at home. The swaps with (A choose 2) are the version that needs no explanation.

NAME: Sunflowers
ALPHABET: (A choose r) for r >= 2; already interesting for r = 2, the edges of a graph
GOOD_DEFINITION: A sunflower is a set of distinct letters such that any two of them have the same intersection. Fix m >= 3. NOFLOWER: no m letters of w form a sunflower. For r = 2 and m = 3 this says: the graph with the edges w has no three disjoint edges and no vertex of degree 3 or more. Good for all r and m.
GOOD_PROOF: Erdos and Rado: a family of more than r! (m-1)^r sets with r elements contains a sunflower with m petals. So the families without such a sunflower have boundedly many members, and form an orbit-finite set. Together with a zero they form a monoid under union (the union is zero if it contains a sunflower with m petals; this is associative, as a family that contains a sunflower still does so after adding more sets). The map from w to its set of letters, or to zero, is a homomorphism to this monoid, and it recognises NOFLOWER. QED.

(For r = 2, m = 3, the largest such graph has 6 edges, two disjoint triangles; checked by program on 6 vertices.)

Caveat: so in the end this language only allows boundedly many distinct letters. But this is the theorem of Erdos and Rado, not part of the definition.
TWIN_DEFINITION: FIRSTFLOWER: no m letters of w, ONE OF THEM THE FIRST LETTER of w, form a sunflower. Bad for all r >= 2 and m >= 3.

It has a DOFA. Remember the first letter e_1. For every proper subset K of e_1, look at the letters e with e intersected with e_1 equal to K: the condition says that among the sets e minus K no m-1 are pairwise disjoint. This is recognised by a DOFA (claims.md, section E), and we run one for each of the finitely many K. Explicitly for r = 2, m = 3 and e_1 = {c,d}: at most one other neighbour of c, at most one other neighbour of d, and the edges disjoint from e_1 pairwise meet, so they form a star, of which we remember only the centre once it has three edges, or a triangle.
TWIN_PROOF: For r = 2, m = 3: p = {c,d}, w = {b_1,g} {b_2,g} ... {b_n,g}, q = {c,x}. c does not occur in w. Original: a sunflower with three petals, one of them {c,d}, has kernel {}, {c} or {d}. Kernel {}: the other two petals would be two disjoint edges that avoid c and d; but all edges that avoid them contain g. Kernel {c}: only {c,x} is available, one petal too few. Kernel {d}: none. So the word is in the language. Replace one b_i by c: {c,d}, {c,g}, {c,x} is a sunflower with kernel {c}. So the word is out, and [SWAPS] applies.

For general r and m: add the same r-2 further atoms to every letter, and let q = {c,x_1} ... {c,x_{m-2}} (with the further atoms added).

The DOFA for r = 2, m = 3 was compared with the definition on 100000 random words over 6 atoms, no mismatch; the swaps are confirmed.
WHY_COOL: A language that is good because of a famous lemma in combinatorics; and the monoid is just 'the set of letters'. The twin asks for LESS (only sunflowers that contain the first letter) and becomes bad, since now unboundedly many letters are allowed (a large star that avoids the first letter), and each of them has to be compared with the first letter.
NATURAL_OVER_A: For r = 1 any m distinct letters form a sunflower, with empty kernel. So over A the good language is the usual example 'fewer than m distinct letters', of which this is the natural generalisation. But the twin is then the same language as the good one, so the contrast only appears for r >= 2.

** CLOSED_k over (A choose 3) is good for every k => correct
Every step holds. Pairwise gluing of triangle edges always gives a closed (possibly disconnected) surface, and 'free edge' = 'edge with an odd number of occurrences', so the state is a set of at most k edges. sigma fixes supp(x), and it is injective on each letter of u_1 because its image is a letter of u. sigma_# is a chain map over F_2 (degenerate edges go to 0) and cannot increase the number of odd edges. So x u survives and equals x, with n = 0. Tested by an exhaustive search over pairs (x u_1', x u') for loops of any length in a bounded pool of atoms, for k = 3, 4, 5, 6, 8: no violation. (Such a search is enough one new atom at a time: replace the new atoms by the old ones one after another.)
REPAIR: 

** ORIENTED_k over A^(3)/C_3 is good for every k => correct
Same proof with Z-chains. sum of |#ab - #ba| is the l^1-norm of the boundary chain; merging edges can only cancel coefficients, so the norm does not grow. There are finitely many orbits (at most k edges, coefficients at most k in absolute value). '#ab = #ba for all ab' does mean that the triangles can be glued to a closed oriented surface. Exhaustive search over pairs for k = 4, 5, 6 in a bounded pool: no violation.
REPAIR: 

** Twin ORIENTABLE_k over (A choose 3): has a DOFA, bad for all k >= 8 (threshold unsettled for smaller k) => correct
The DOFA is right: 60000 random words against a global definition (glue 1st-2nd, 3rd-4th occurrences, 2-colour the orientations), no mismatch. Witness checked by hand and by program from the global definition, for n = 4: the original has 5 spheres and at most 8 free edges; each swap has 4 components with Euler characteristics 1, 2, 2, 2, and is non-orientable. So one projective plane replaces two spheres. The Moebius ring T0, T0', T2, T4, T1 is correct, and c does not occur in w. The remark on 'all components are spheres' and 'even Euler characteristic' is also correct.

The open threshold can be settled: bad iff k >= 7.
REPAIR: Sharper statement: ORIENTABLE_k is good for k <= 6 and bad for k >= 7.

Bad for k >= 7: take p = q = {c,d,h}{d,g,h}, and w = U(b_1)...U(b_n) with U(b) = {b,d,f} {b,d,g} {b,g,f} {d,g,f}. After p the free edges are cd, dg, gh, hc. Now dg is an edge of this 4-cycle, not a diagonal as in the draft. U(b) starts and ends with the same 4 free edges and has at most 7 on the way. The original closes up to ONE sphere. Replacing one b_i by c gives ONE projective plane, still with at most 7 free edges. Moebius ring: T0 = {c,d,h}, T0' = {d,g,h}, T2 = {c,d,g}, T3 = {c,g,f}, T1 = {c,d,f}, glued along dh, dg, cg, cf, cd. Orient T0 as c->d->h->c; this forces T0' = h->d->g->h, T2 = g->d->c->g, T3 = g->c->f->g, T1 = f->c->d->f, and then T1 contains c->d just as T0 does. Checked from the global definition: before, 1 component with Euler characteristic 2; after, 1 component with Euler characteristic 1. This version is also nicer to tell: a sphere becomes a projective plane.

Good for k <= 5: all live states are the empty one or a single cycle of 3, 4 or 5 edges, and every closed word that stays within k is orientable, so ORIENTABLE_k = CLOSED_k.

Good for k = 6 (computer proof): an exhaustive search over all pairs (x u_1', x u') up to renaming, with no bound on the length of the loop and enough atoms for every step (3978 pairs, 8 orbits of states), finds no loop x u_1 = x with x u different from x. This case is not trivial: {1,2,3}{1,3,4}{1,4,5}{1,2,4}{1,3,4}{1,2,3}{1,2,4}{1,4,5} is a projective plane with at most 6 free edges, so it is in CLOSED_6 but not in ORIENTABLE_6.

Scripts: refnew/exact.py and refnew/glob.py

** Warm-up in dimension 1 over (A choose 2): 'no loose ends' is good for all k; 'one single loop' has a DOFA and is bad for all k >= 2 => correct
The good half is the dimension-1 case of the same proof. Twin: after p = {c,d} the loose ends are c, d; {b,d}{b,d} takes them to c, b and back to c, d; q closes one loop, with 2 loose ends at any time. With b_i = c the first {c,d} of the pair closes a loop, and at the end there are two. Confirmed by program for n = 4 (1 loop before, 2 after each swap).
REPAIR: Tiny: the DOFA needs one more state besides the matchings of at most k loose ends, namely 'one loop is closed and nothing is loose'; every further letter from there leads to the dead state, and so does closing a loop while other ends are loose.

** CABLE_k (2-edge-connected at every inspection) is good for every k => correct
sigma maps no cable to a loop, since letters of u have two distinct atoms; sigma commutes with plugging in and unplugging; sigma(G) - sigma(e) = sigma(G - e), with router set sigma(V(G)), is the image of a connected multigraph, so it is connected. At the end sigma(x) = x because supp(x) is fixed. Exhaustive search over pairs for k = 3, 4 in a bounded pool: no violation. CABLE_4 also keeps all swapped words of the ROUTER witness.
REPAIR: Say explicitly that all routers of the network remain when a cable fails: 'after the failure of any one cable, all routers are still connected to each other'. (The language is good under the other reading, too, but the sentence 'the network consists of the current cables and their ends' suggests that a router disappears with its last cable.)

** CONNECTED_k (connected at all times) is good for every k; general criterion: every class P closed under merging routers not joined by a cable gives a good language => correct
The proof for CABLE_k applies. For the general criterion: each fibre of sigma on V(G) is an independent set (no cable becomes a loop), so sigma(G) is reached from G by merging two routers not joined by a cable, one pair at a time, and stays in P. The examples are right: m-edge-connected, diameter at most d, at most m routers, contains a cycle, not bipartite are all closed under such mergers. 'Bipartite at every inspection' is indeed bad, already for k = 3: p = +{c,d}, w a product of +{b_i,e} +{d,e} ! -{b_i,e} -{d,e}; with b_i = c a triangle appears. The support of w is 1 for CONNECTED_2, as claimed. Exhaustive search over pairs: CONNECTED_2, _3, _4, 'contains a cycle' (k = 4), 'not bipartite' (k = 3), 'at most 3 routers' (k = 4): no violation.
REPAIR: Two provisos. (1) P must be invariant under renaming, and 'at most k cables at any time' must stay in the language. (2) 'Contains a cycle' is good only if two parallel cables count as a cycle, which is the convention of the twin. If they do not count, it is bad for k >= 4, by the ROUTER witness: +{c,d}+{c,e} and +{b,d}+{b,e} form a 4-cycle, and with b = c there are only parallel cables left. Also rephrase 'a loop-free connected network is a tree' as 'a connected network without cycles is a tree'.

** Twin ROUTER_k (survives the failure of any one router, at every inspection) is bad for all k >= 4 => correct-but-proof-gap
With the intended meaning, the witness is right: the 4-cycle c-d-b_i-e-c survives any router failure; with b_i = c there are two cables cd and two cables ce, and without c the routers d and e are separated. Confirmed by program.

The gap is in the definition. The text says 'the network consists of the current cables and their ends'. Read literally, when c fails with its four cables, no cable is left, so d and e are no longer part of the network, the rest is empty, and nothing is disconnected. Under this literal reading the swapped word stays in the language, and an exhaustive search over pairs for k = 4 (bounded pool) finds no violation at all, so ROUTER_4 would then most likely be good.
REPAIR: Define: 'if any one router fails (with all its cables), the OTHER routers of the network are still connected to each other', i.e. they stay in place even without cables. Then the statement and the witness are correct.

Sharper: ROUTER_k is bad iff k >= 4. For k <= 3 the only networks that pass an inspection are those with at most 2 routers and the triangle, and this class is closed under merging routers not joined by a cable, so the general criterion makes ROUTER_3 good (exhaustive search over pairs agrees).

If one prefers that routers vanish with their last cable, use a 6-cycle: p = +{c,d}+{d,d'}+{c,e}+{e,e'}, w a product of +{b_i,d'}+{b_i,e'} ! -{b_i,d'}-{b_i,e'}. With b_i = c there are two triangles that share only c. This needs k >= 6.

** Twin ACYCLIC_k (never a cycle, parallel cables are a cycle) is bad for all k >= 2 => correct
Path c-d-b_i before; two parallel cables cd after the swap; c does not occur in w. The variant without counting parallel cables (p = +{c,d}+{d,e}, triangle after the swap, k >= 3) is correct, too. Both confirmed by program. The thresholds are exact: ACYCLIC_1 is good, and with simple cycles only, k = 2 is good as no cycle can ever appear.
REPAIR: 

** REVERT_k (right-angled Coxeter group, at most k outstanding commits) is good for every k and for every equivariant conflict relation => correct
Tits' theorem gives that the deletions, in any order, lead to a word of least length, and reduced words of g differ only by commutations. So supp(x) is the set of atoms of the reduced word v, and new atoms avoid v automatically. The three cases are complete and right. In case (iii) every atom of u_1 is in S or new, so s, whose atoms occur in v, has all its atoms in S and is fixed by pi; the letters t of u_1' between them become t^pi, and t commutes with s iff t^pi commutes with s^pi = s. In case (ii) everything lies in u_1' and pi is a permutation. So the same positions can be deleted in v u', hence |x[u']| <= |x[u_1']|. Only equivariance and symmetry of the relation are used. Exhaustive search over pairs for k <= 4 (disjoint letters commute) and k <= 3 (letters that share a file commute) in a bounded pool: no violation.
REPAIR: State that the relation has to be symmetric as well as equivariant. A detail on 'the class of w has support 0': this holds for n >= 2. For n = 1, w = {b,g}{b,g} has support {b,g}: from a state with k outstanding commits it survives only if {b,g} can be removed first.

** Twin NOCONFLICT_k is bad for all k >= 2 => correct
DOFA: the live states are the sets of at most k pairwise disjoint 2-sets; a letter in the set is removed, a letter disjoint from all is added, all else is dead. This agrees with the definition, since outstanding commits always commute. Witness: {c,d} is outstanding while {b_i,g} comes and goes; with b_i = c, {c,g} shares c with {c,d}. The support n+1 (b_1..b_n and g) is right. Confirmed by program for k = 2; the threshold is exact, as NOCONFLICT_1 = REVERT_1 is good.
REPAIR: 

** SHELL_k is good for every k => correct
In a live loop from (a,g) no single-atom letter can occur, [u_1] is the identity, and so is [u]. The count of moved cups under one renaming b -> e is right: tau commutes past correctly because e does not occur in the current word, so h_1(e) = e; cup b becomes unmoved; any unmoved cup z other than b, e has g(z) not in {b, e} and stays unmoved; so at most e is gained and b is lost. This is also an instance of claim A (support of a permutation). Exhaustive search over pairs for k = 2, 3, 4, 5 in a bounded pool: no violation.
REPAIR: Say what happens with a second single-atom letter: it is not allowed (the format is one letter of A, then only letters of (A choose 2)). The draft proof uses this implicitly.

** Twin SHELL (only the pea must be back) is bad, and SHELL_k is SHELL intersected with the bound => correct
The state is (a, present place of the pea). With p = c and w = {b_1,d_1}...{b_n,d_n} the pea is never touched; with b_i = c it moves to d_i, which does not occur again, so it stays there. Confirmed by program. The intersection statement is immediate from the definitions. The shadow over A is right as well: 'the first letter occurs an even number of times' is bad, and with the bound on odd letters it is good, by the walk argument with states (first letter, set of odd letters).
REPAIR: 

** NOFLOWER (no m letters form a sunflower), r >= 1, m >= 3, is good => correct
Erdos-Rado in the form 'more than r!(m-1)^r sets of size r contain a sunflower with m petals' is the correct statement. Families without one have boundedly many members, so they are orbit-finite; union with a zero is an associative equivariant operation because containing a sunflower is preserved by adding sets; w -> set of letters (or zero) is a homomorphism that recognises the language. For r = 2, m = 3 the maximum is 6 edges, two disjoint triangles (checked over all graphs on 6 vertices), and 'no three disjoint edges and no vertex of degree 3' is the right translation (a triangle is not a sunflower).
REPAIR: Write 'no m DISTINCT letters of w form a sunflower', as letters may be repeated in w.

** Twin FIRSTFLOWER (no sunflower with m petals that contains the first letter) has a DOFA and is bad for all r >= 2, m >= 3 => correct
Witness: checked by hand for general r and m, and by program for r = 2, 3, 4 and m = 3, 4, 5: original in, all swaps out. With the r-2 extra atoms R: kernel R allows at most one petal {b_i,g}+R besides the first letter, as these share g; kernel R+{c} has the first letter and m-2 petals, one too few; the swap adds {c,g}+R. The reduction to 'for each proper subset K of e_1, no m-1 of the sets e minus K are pairwise disjoint' is right. The explicit DOFA for r = 2, m = 3 agrees with the definition on 60000 random words over 6 atoms.

Only the citation is thin: the existence of the DOFA for general r, m rests on the word 'likewise' in claims.md, section E. The fact is true; a proof is given in 'repair'.
REPAIR: Proof that 'no M pairwise disjoint letters' over (A choose s) is good, to be used with s = r - |K| and M = m-1. For j = 0..M let H_j(w) be the set of all T in A^(s(M-j)), repetitions allowed, that meet the union of every j pairwise disjoint letters of w. If H_j(w) = H_j(w') for all j, then w and w' are equivalent: wq contains M pairwise disjoint letters iff, for some j, q contains M-j pairwise disjoint letters with union T and w contains j pairwise disjoint letters that avoid T, i.e. T is not in H_j(w); and the language only depends on the set of letters, so right contexts are enough. Each H_j(w) is an intersection of sets of the form {T : T meets E} with |E| = sj, which form an orbit-finite family, so by the Lemma 'Stabilising' there are finitely many orbits of H_j(w). FIRSTFLOWER then has the DOFA with states (e_1, and one class for each proper subset K of e_1).

