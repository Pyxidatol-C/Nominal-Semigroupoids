# Angle 3: keep X/Z, f/Z, Δ′ and shorten the proofs of Claims 11 and 12

## 1. Verdict

**Partial.**
- **Construction:** keep X/Z, f/Z and Δ′ exactly as they are; Claim 10 is unchanged.
  Every minimal variant I tried either breaks Claim 12 or leaves Claim 11 at least as hard (§2):
  forward-closed collapse, restricted generators, pair tags, conjugate tags.
- **Claim 11:** the hard case has a shorter and more natural proof.
  **The endomorphism e = f^π f of X_0 itself is a trap**, witnessed by (x^π, A ∪ supp(s) ∪ supp(X_i)).
  The new proof needs no A_+, no rotation to X_i, and neither Fixing Lemma (c) nor (d).
  Those two items are cited only here (checked by grep), so they can be deleted.
- **Splitting by (f/Z)(⌜x⌝) = ⌜⊥⌝** (observation O2) is correct but gains nothing, because the new argument covers both
  subcases at once. In the second subcase f alone is not enough: Example H (§4) is a brute-force-checked counterexample.
- **Claim 12:** I found no new argument. The exit-set proof is essentially minimal, but stating its three cases
  as one formula (§5) cuts it by about 30%.
- **Size** (text only, margin notes excluded):

  | | current | proposed |
  |---|---|---|
  | hard case + Fixing Lemma (c),(d) | 117 lines / ~920 words + 5 margin figures | 56 lines / 553 words, no figure needed |
  | Claim 12 | 71 lines / 654 words | 38 lines / 458 words |

  Both replacements compile in a scratch copy of v5.

## 2. Construction: what was checked, and the variants that fail

The construction is unchanged: X/Z = tagged (X ∖ #_{supp Z} X) ⊔ {⊥}, the map f/Z, and Δ′.
I checked the brief's observations against the definitions.
Below, D_j := #_{supp Z} X_j, and the **dichotomy** is the one stated in Claim 11.

- **O1 holds.** For a path with X_n = Z, take x ∉ D_0.
  - If the path of x never enters D, both sides give ⌜xf⌝.
  - If x_j := x f_1⋯f_j ∈ D_j, then xf = x_j^{X_j→Z} ∈ #_{supp X_j} Z ⊆ #_∅ Z = #_{supp Z} Z, by canonicity and
    Lemma 9(a). For j = n, use Lemma 9(b). So both sides give ⌜⊥⌝.
  - **Lax version:** for any path, (f_1/Z)⋯(f_n/Z)(⌜x⌝) ∈ {(f/Z)(⌜x⌝), ⌜⊥⌝}, by the dichotomy.
- **O2 holds.** It needs no assumption that h = f/Z, only that xf ∈ D_0:
  - f generically fixes Orbit_A(x) (step (∗) below);
  - xf ≠ x;
  - Orbit_A(xf) ⊆ D_0 ⊆ #_∅ X_0, and the canonical endomorphism f fixes every point there.
- **O3 holds**, with this concrete instance in the running example.
  Take L_{a₀b₀c₀} → L_{b₀bc} → L_{ba₀c′}, x = (b₀, a₀), and a₀, b ∉ supp Z.
  Then x ∉ D, and x f₁ = (b, a₀) ∈ D (collapsed).
  The next generator sends (b, a₀) to (b, c′), which is not generic.
  So (f₁/Z)(f₂/Z)⌜x⌝ = ⌜⊥⌝, whereas ((f₁f₂)/Z)⌜x⌝ = ⌜(b, c′)⌝.
- **O4 holds.** If x ∈ D_i and its free atoms avoid supp X_{i+1}, then x f_{i+1} = x^{X_i→X_{i+1}} ∈ D_{i+1} (Lemma 9(a)).
- **New facts about the hard case.** Write "⌜x⌝h = ⌜⊥⌝" for the hard case.
  - **H1.** As supp_A(⌜⊥⌝) = ∅, both "trap" and "leak" reduce to "h generically fixes Orbit_A(⌜x⌝)".
    This forces supp_A(x) ≠ ∅: otherwise the orbit is {⌜x⌝}, h would fix ⌜x⌝, and ⌜x⌝h = ⌜x⌝, not ⌜⊥⌝.
    So in the hard case, trap versus leak makes no difference, and we always produce a trap in ⟨Δ⟩.
  - **H2.** In the hard case, xf ≠ x and x ∉ #_∅ X_0, so 1 ≤ |supp_{X_0}(x)| < r. In particular r ≥ 2.
    The proof is in §3, after the replacement text.
    So the hard case **never occurs in the running example** (r = 1): the q_{abc} margin examples cannot illustrate it.

**Variants (each fails at the stated point).**

- **V1: forward-closed collapse.** Collapse K_Z(X) = {w g : w ∈ #_{supp Z} W, g ∈ ⟨Δ⟩(W, X)}.
  - What works: Claim 10 holds, since K_Z(X) ⊇ #_{supp Z} X and K_Z(X) is supported by supp X ∪ supp Z.
    f ↦ f/Z is strictly functorial.
  - Claim 12 goes through verbatim. Replace rebasing by x ↦ xk for any k : X → Z, which is well defined on K_Z(X).
  - **Failure point: Claim 11.**
    - The O2 step "canonical endomorphisms fix the collapsed set" is lost. A forward-closed collapse whose complement
      has dimension < r must contain non-generic points.
      Running example: if (b, b′) is collapsed in L_{abc}, then so is its image (a′, c′), which is not generic.
    - Collapsed points really can be moved by endomorphisms; see Example E below.
    - Entry points into K need not be generic (Example E: c₁). The hard-case argument needs a generic entry point
      in order to apply canonicity.
    - No proof found; Claim 11 does not become easier.
  - **Example E** (μ = (1,1); trapless, leakless, canonical):
    - Objects X_c = (A∖{c}) ⊔ {c₁, c₂}.
    - Generators g_{cd}, g′_{cd} : X_c → X_d. Each sends a ↦ a for a ∉ {c, d}, sends c₁, c₂ ↦ c,
      and sends d ↦ d₁ (for g_{cd}) or d ↦ d₂ (for g′_{cd}).
    - Every composite X_{e₀} → X_{e_m} is supported by {e₀, e_m}.
    - For c ≠ e, both c₁ and c₂ lie in K_{X_e}(X_c): they are the images of c ∈ #_{\{e\}} X_d.
    - The endomorphism g_{cd} g′_{dc} sends c₁ ↦ c ↦ c₂.
- **V2: restricted generators.** Allow f/Z only when supp Y ⊆ supp X ∪ supp Z.
  - What works: every collapsed point stays generic, so f/Z is functorial and Claim 11 is just the Transfer Lemma plus O2.
  - **Failure point: Claim 12.** A general composite does not lie in such a Δ′.
    Example: L_{abc} → L_{bb′c′} → L_{b′b″c″} with c′ fresh. Then f₁/X₂ is not a generator, as c′ ∉ supp X₀ ∪ supp X₂.
- **V3: pair tags (Z, W).** Collapse #_{supp Z ∪ supp W}.
  - Claim 12 is unchanged.
  - **Failure point: Claim 11.** The hard case still occurs whenever W ≠ X₀; take Example H with W = Z.
- **V4: conjugate tag Z^σ.**
  - If σ fixes every atom of supp(x), of the f_j and of the X_j, then the collapse along the path of x does not change.
  - Otherwise the conjugated loop no longer inherits h's generic fixing.
  - **Failure point:** neither case helps.
- **Rotation inside ⟨Δ′⟩.**
  - Rotating h to X_i/Z sends the witness to ⌜⊥⌝, so that is useless.
  - Rotating the old trap g = s f^π p from X_i back to X₀ gives exactly e = f^π f.
  - Rotation does not preserve traps in general. Here it does, by bullet 4 below.

## 3. Claim 11: new proof of the hard case

The proof start ("Suppose that we had a trap…", the basic considerations, the dichotomy, and the Transfer Lemma case)
stays as it is.
Replace lines 1189–1431, from `\paragraph{The remaining case.}` down to the last sentence before `\end{proof}`, by:

```latex
    \paragraph{The remaining case.}
    So suppose that $\ulcorner x \urcorner h = \ulcorner \bot \urcorner$.
    As $\supp_A(\ulcorner \bot \urcorner) = \varnothing$, a trap and a leak now both say only that $h$ generically fixes $\Orbit_A(\ulcorner x \urcorner)$.
    By the dichotomy, some $i \geqslant 1$ has $z = x f_1 \cdots f_i \in \Gen{\supp(Z)} X_i$.
    Put $p = f_1 \cdots f_i$ and $s = f_{i+1} \cdots f_n$ (the identity on $X_0$ if $i = n$),
    so that $X_0 \xrightarrow{p} X_i \xrightarrow{s} X_0$ and $f = p s$.

    First, the generic points of $\Orbit_A(x)$ never enter the collapsed region.
    Let $\sigma \in \Aut_A(\A)$ send $\supp_A(x)$ outside $\supp(h)$.
    Then $\ulcorner x^\sigma \urcorner = \ulcorner x \urcorner^\sigma$ lies in $\Gen{\supp(h)} \Orbit_A(\ulcorner x \urcorner)$,
    so $\ulcorner x^\sigma \urcorner h = \ulcorner x^\sigma \urcorner \neq \ulcorner \bot \urcorner$, and the dichotomy gives
    \[
        x^\sigma f = x^\sigma \qquad \text{and} \qquad x^\sigma p \notin \Gen{\supp(Z)} X_i. \tag{$*$}
    \]
    Taking $\sigma$ to send $\supp_A(x)$ outside $\supp(f)$ too, we see that $f$ generically fixes $\Orbit_A(x)$, by the \FixL~(a);
    by equivariance, so does $f^\pi$ for every $\pi \in \Aut_A(\A)$.

    Now let $B = A \cup \supp(x) \cup \supp(h) \cup \supp(p) \cup \supp(s) \cup \supp(X_i)$,
    and let $\pi \in \Aut_A(\A)$ swap the atoms of $\supp_A(x)$ with distinct atoms outside $B$, fixing all other atoms.
    We show that the endomorphism $e = f^\pi f$ of $X_0$ in $\gen{\Delta}$ is a trap (even if $h$ is a leak!)
    witnessed by $x^\pi$ and $A' = A \cup \supp(s) \cup \supp(X_i)$.
    The key point is $u = x^\pi f^\pi p \in X_i$.
    \begin{enumerate}
        \item $u \in \Gen{\supp(Z)} X_i$.

        \smallskip
        The atoms of $\supp_{X_i}(z)$ lie in $\supp(x) \cup \supp(p) \subseteq B$, but not in $\supp(X_i) \cup \supp(Z)$;
        $\pi$ fixes those outside $\supp_A(x)$ and sends the others outside $B$.
        So $\supp_{X_i^\pi}(z^\pi) = (\supp_{X_i}(z))^\pi$ still has $\dim(X_i^\pi)$ atoms, none in $\supp(X_i) \cup \supp(Z)$;
        that is, $z^\pi \in \Gen{\supp(X_i) \cup \supp(Z)} X_i^\pi$.
        As $X_i^\pi \xrightarrow{s^\pi p} X_i$ acts canonically,
        \[
            u = (x p s)^\pi p = z^\pi (s^\pi p) = (z^\pi)^{X_i^\pi \to X_i},
        \]
        which lies in $\Gen{\supp(Z)} X_i$ by Lemma~\ref{lem:rebasing}(a).

        \item $e$ generically fixes $\Orbit_{A'}(x^\pi)$.

        \smallskip
        By the \FixL~(b), $e = f^\pi f$ generically fixes $\Orbit_A(x)$, which contains $\Orbit_{A'}(x^\pi)$.
        Every point of $\Orbit_{A'}(x^\pi)$ has the same atoms outside $A'$ as outside $A$,
        as $(\supp_A(x))^\pi$ avoids $B \supseteq A'$;
        so $\Gen{\supp(e)} \Orbit_{A'}(x^\pi) \subseteq \Gen{\supp(e)} \Orbit_A(x)$, on which $e$ is the identity.

        \item $x^\pi e \neq x^\pi$.

        \smallskip
        We have $x^\pi e = (x^\pi f^\pi p) s = u s$.
        If $u s = x^\pi$, then $u = u (s p) = x^\pi p$,
        as the endomorphism $s p$ of $X_i$ acts canonically and so fixes $u \in \Gen{\varnothing} X_i$;
        but $x^\pi p \notin \Gen{\supp(Z)} X_i$ by~($*$) for $\sigma = \pi$.

        \item $e$ generically fixes $\Orbit_{A'}(x^\pi e)$ -- indeed, it fixes every point.

        \smallskip
        Let $\tau \in \Aut_{A'}(\A)$.
        As $\tau$ fixes $\supp(s) \cup \supp(X_i)$, we have $(x^\pi e)^\tau = (u s)^\tau = u^\tau s$ with $u^\tau \in \Gen{\varnothing} X_i$.
        The endomorphism $s f^\pi p$ of $X_i$ acts canonically and so fixes $u^\tau$; hence
        \(
            u^\tau s e = u^\tau (s f^\pi p) s = u^\tau s.
        \)
    \end{enumerate}
    So $e$ is a trap witnessed by $(x^\pi, A')$, where $A' \supseteq \supp(X_0)$.
    But by assumption $\gen{\Delta}$ is trapless,
    so $h$ cannot be a trap (respectively, a leak) -- and $\gen{\Delta'}$ is trapless and leakless.
```

**Points a referee may want spelled out.** I checked each against §1–§2 of the notes.

- **(∗).** σ ∈ Aut_A fixes supp X₀ ∪ supp Z, so ⌜x⌝^σ = ⌜x^σ⌝, and x^σ ∉ D₀ because D₀ is A-supported.
  supp_A(⌜x^σ⌝) = supp_A(x)^σ avoids supp h.
  By the single-orbit lemma, #_C Orbit_A(y) = {y′ ∈ Orbit_A(y) : supp_A(y′) ∩ C = ∅}, so ⌜x^σ⌝ is a generic point and h fixes it.
  The dichotomy then says that the path of x^σ never meets D, and ⌜x^σ f⌝ = ⌜x^σ⌝.
- **Bullet 1.**
  - supp(z) ⊆ supp(x) ∪ supp(p) is the standard fact about supports of images.
  - π fixes B ∖ supp_A(x) pointwise.
  - X₀^π = X₀, so s^π : X_i^π → X₀, and s^π ∈ ⟨Δ⟩ by equivariance.
  - Lemma 9(a) gives supp_{X_i}(u) = supp_{X_i^π}(z^π): it has r atoms and avoids supp Z.
- **Bullet 2.** Write x′ = x^{πτ} with τ ∈ Aut_{A′}.
  - Then supp(x′) ∖ A = supp_A(x)^{πτ}. This set avoids A′, since τ preserves the complement of A′.
  - So supp_{A′}(x′) = supp_A(x′), and the inclusion of generic parts follows from the single-orbit lemma.
  - This one line is all that is left of Fixing Lemma (c).
- **Bullets 3 and 4.** These use only that endomorphisms acting canonically fix #_∅, as stated after the definition
  of acting canonically. They also use that #_∅ X_i is supported by supp X_i ⊆ A′.
- **i = n works too.** Then s = id and u = z^π f = z^π = (xf)^π. So the O2 subcase needs no separate treatment.
- **No least i.** Any i given by the dichotomy will do.

**Proof of H2.** If xf = x, then u = (xf)^π p = x^π p ∉ D_i by (∗), contradicting bullet 1.
So xf ≠ x. A canonical endomorphism fixes #_∅ X₀, so x ∉ #_∅ X₀.
By H1, supp_A(x) ≠ ∅; hence 1 ≤ |supp_{X₀}(x)| < r.

**Why a second copy f^π is unavoidable** (informal). Generic copies of x are fixed by f, and so are their images under
every rotation of f.
To move a non-collapsed point into the collapsed region, one needs a copy of the loop for which x^π is special: that copy is f^π.
Example H shows that f alone, and f f, can both fail to be traps or leaks.
f f^π also works: it is the π-conjugate of e, witnessed by (x, A′^π).

## 4. Example H: a checked instance of the hard case (subcase (f/Z)⌜x⌝ ≠ ⌜⊥⌝)

All standing assumptions of §4.1 hold except traplessness and leaklessness; any instance of the hard case must have a trap.

- **Objects.** X_c = {c} × (A^{(2)} ⊔ A ⊔ A), with points (u,v), u★ and u◆.
  supp X_c = {c}, the objects form one orbit and are strong, and μ = (2,1).
- **Generators.** For distinct c, d, a:
  - P_{cda} : X_c → X_d fixes every (u,v) and every u★ with u ≠ a. It sends a★ ↦ (c,a), and u◆ ↦ (c,u) for u ≠ c.
  - S_{dca} : X_d → X_c fixes every (u,v) ≠ (c,a) and every u★. It sends (c,a) ↦ a◆, and u◆ ↦ (d,u) for u ≠ d.
  - Both kinds fix c◆ and d◆ respectively.
- **Every composite acts canonically.** On a path X_{e₀} → ⋯ → X_{e_m}, take a top point (u,v) with u, v ∉ {e₀, e_m}.
  - It is moved only by a step S_{·,u,v} into X_u, which turns it into v◆.
  - Since u ≠ e_m, a next step exists; it leaves X_u and restores (u,v).
  - So (u,v) ↦ (u,v), which is the rebasing.
  - Also checked exhaustively: 6 atoms, all paths of length ≤ 3. And on 20 000 random paths: 10 atoms, length ≤ 9.
- **The hard case.** Take f = P_{cda} S_{dca} on X_c, i = 1, Z = X_e, A = {c, e} and x = a★.
  - Then xp = (c,a) ∈ #_{\{e\}} X_d, while generic copies t★ stay out of the collapsed region and are fixed.
  - So h = (P/Z)(S/Z) is a trap and a leak of ⟨Δ′⟩, witnessed by (⌜a★⌝, A).
  - xf = a◆ ∉ #_{\{e\}} X_c, so this is the subcase where O2 does not apply.
- **Brute force over all witnesses.** By the remark after Lemma 6, it suffices to take (y, A′) with A′ ⊆ supp(f).
  - f is neither a trap nor a leak. Its generic copies t◆ of xf go to (c,t).
  - f f is neither a trap nor a leak.
  - e = f^π f is a trap witnessed by (x^π, A′), with x^π e = u s = (c, a′). The proof's B, u and A′ all check out.
  - The old g = s f^π p is also a trap.

So in the second subcase the proof cannot stop at f: some second copy f^π is needed.

## 5. Claim 12: tightened proof (same mathematics)

Replace the body of the proof, lines 1440–1561, by:

```latex
    By Lemma~\ref{lem:of-iff-bdd-supp}, there is a bound $N'$ on the supports of the morphisms of $\gen{\Delta'}$;
    let $M'$ be the number of their orbits.
    Let $N_\Delta$ be the maximal support size of a generator in $\Delta$,
    which also bounds $\sizeOf{\supp(X)}$ for any object $X$ of $\gen{\Delta}$, as the objects lie in a single orbit.

    Consider an arbitrary composite $X_0 \xrightarrow{f_1 \cdots f_n} X_n$ in $\gen{\Delta}$ of
    generators $(X_{j-1} \xrightarrow{f_j} X_j) \in \Delta$, where $n \geqslant 1$.
    Put $Z = X_n$ and $h_j = (f_1 / Z) \cdots (f_j / Z)$ for $0 \leqslant j \leqslant n$;
    for $x \in X_0$ put $x_j = x f_1 \cdots f_j$;
    and write $\ulcorner - \urcorner$ for $\ulcorner - \urcorner^{X_0}_Z$ and $\lfloor - \rfloor$ for the removal of tags.
    On $\Gen{\supp(Z)} X_0$ the composite acts canonically, by rebasing.
    On the rest, $L = X_0 \smallsetminus \Gen{\supp(Z)} X_0$, define the \emph{exit sets}
    \[
        Y_j = \{ x \in L : \ulcorner x \urcorner h_j = \ulcorner \bot \urcorner^{X_j}_Z \}.
    \]
    By the dichotomy in the proof of Claim~\ref{cl:quotient-trapless},
    $x \in L$ lies in $Y_j$ iff $x_k \in \Gen{\supp(Z)} X_k$ for some $k \leqslant j$, and otherwise $\ulcorner x \urcorner h_j = \ulcorner x_j \urcorner^{X_j}_Z$.
    So $\varnothing = Y_0 \subseteq Y_1 \subseteq \cdots \subseteq Y_n$.
    If $x \in Y_j \smallsetminus Y_{j-1}$, then $x_{j-1} = \lfloor \ulcorner x \urcorner h_{j-1} \rfloor$ and $x_j \in \Gen{\supp(Z)} X_j$;
    as $X_j \xrightarrow{f_{j+1} \cdots f_n} Z$ acts canonically (or by Lemma~\ref{lem:rebasing}(b) if $j = n$), $x f_1 \cdots f_n = x_j^{X_j \to Z}$.
    So, with $J = \{ j : Y_{j-1} \neq Y_j \}$,
    \[
        x f_1 \cdots f_n = \begin{cases}
            x^{X_0 \to Z} & \text{for $x \in \Gen{\supp(Z)} X_0$,} \\
            \lfloor \ulcorner x \urcorner h_n \rfloor & \text{for $x \in L \smallsetminus Y_n$,} \\
            (\lfloor \ulcorner x \urcorner h_{j-1} \rfloor f_j)^{X_j \to Z} & \text{for $x \in Y_j \smallsetminus Y_{j-1}$, where $j \in J$.}
        \end{cases}
    \]
    Each case, domain included, is defined from $X_0$, $Z$ and $h_n$, or from $X_0$, $Z$, $h_{j-1}$, $h_j$, $f_j$ and $X_j$.
    So $f_1 \cdots f_n$ is supported by a set of at most $2 N_\Delta + N' + \sizeOf{J} (2 N' + 2 N_\Delta)$ atoms.

    It remains to bound $\sizeOf{J}$.
    If $j < k$ and $h_k = h_j^\pi$ for some $\pi$, then $Y_k = Y_j^\pi$, which forces $Y_j = Y_k$:
    we may choose $\pi \in \Aut(\A)$ to be finitary, with $\pi^e = \id_\A$, and obtain
    \[
        Y_j \subseteq Y_k = Y_j^\pi \subseteq Y_j^{\pi^2} \subseteq \cdots \subseteq Y_j^{\pi^e} = Y_j.
    \]
            \marginnote{For model theorists, this is just because $(\A, =)$ has NSOP.}%
    So $h_n$ and the $h_{j-1}$ for $j \in J$ lie in distinct orbits, and $\sizeOf{J} \leqslant M' - 1$.
    The resulting bound does not depend on the composite (and an identity has support size at most $N_\Delta$);
    so $\gen{\Delta}$ is orbit-finite by Lemma~\ref{lem:of-iff-bdd-supp}.
```

**Checks.**
- **Support bound.** supp X_{j−1} ⊆ supp f_j, since X_{j−1} is the domain of f_j.
  Removing the tag of X_{j−1}/Z is supported by supp X_{j−1} ∪ supp Z.
  Y_j is defined from h_j, whose domain X₀/Z determines X₀ and Z.
- **Distinct orbits.** For j < k in J, Y_{j−1} ⊊ Y_j ⊆ Y_{k−1}. Also Y_{j−1} ⊊ Y_n.
- **The bound** is tighter than the current one, which has 4N_Δ per layer.

**What else I tried for Claim 12, without success.**
- **O1.** h_n = f/X_n is just the case j = n of the dichotomy plus canonicity. It shows Y_n = {x ∈ L : xf ∈ #_∅ X_n}.
  But h_n forgets where x was when it was collapsed (O3), so the intermediate h_{j−1} must be read off.
  Several exit layers really do occur: |J| = 3 on sampled running-example paths.
- **Proposed general chain lemma.** "A strictly increasing chain in an orbit-finite family of finitely supported sets
  is shorter than its number of orbits." This is true, and the finitary-permutation paragraph is its proof.
  Stating it separately is not shorter, because it is used once.
- **Using only the support bound N′.** Bounding |J| through the chain lemma on {(X, U) : |supp U| ≤ N′ + 2N_Δ} also works,
  but it is no shorter than using M′.
- **Collapsing to a lower-dimensional record** instead of to ⊥. Any injective record keeps the dimension, so μ would not drop.
- **Folding paths into a bounded set of atoms**, to use V2. I found no way to do it.

## 6. Comparison with the current proofs

| | current v5 | proposed |
|---|---|---|
| Claim 11: start and Transfer Lemma case | 31 lines | unchanged |
| Claim 11: hard case | 97 lines / 737 words, 4 margin figures + 1 comment | 56 lines / 553 words, figure optional |
| Fixing Lemma (c), (d) (used only in the hard case) | ~20 lines / ~185 words + zigzag figure | deleted |
| Claim 12 | 71 lines / 654 words, 1 figure | 38 lines / 458 words (figure can stay) |
| Tricks in the hard case | π, A_+, FL (a)(b)(c)(d), rotation, trap g on X_i, 3 support computations | π, B, FL (a)(b), canonicity 3×, trap f^π f on X₀, 1 support computation |
| What Claim 12 reuses | dichotomy, canonicity, finitary π | the same |

Counts strip margin notes and comments; the script is strip.py, listed in §7.
The trap is now an endomorphism of the same object X₀ as h, with witness the generic copy x^π.
The idea is: "x^π is fixed by f, f^π sends it to (xf)^π, and f carries (xf)^π through a generic point of X_i".

## 7. Verification log

Scripts are in /private/tmp/claude-501/s/889780027736/scratchpad. This folder is temporary.

- **runex.py, tests1.py** (running example, 16 atoms):
  - Composites depend only on their endpoints: 503 targets, no violation. Endomorphisms are identities.
  - O1: 16 061 points, no violation.
  - Lax O1: 16 323 points, no violation, and 979 strict non-functorial cases.
  - The O3 instance above.
- **tests2.py** (Claim 12, running example): the three-case formula holds on 48 000 points of 3 000 random paths.
  |J| takes the values 0, 1, 2 and 3.
- **exH.py, testH1–3.py** (Example H): canonicity, as listed in §4.
  The hard-case data, and the trap and leak status of f, f f, f^π f, f f^π and g, by exhaustive witness search on 9 atoms.
  - e = f^π f is a trap with witness (x^π, A′), A′ = {c, d, a, e}.
  - e fixes Orbit_{A′}(us) pointwise.
- **exE.py** (Example E): canonicity, and supports ⊆ {e₀, e_m}, on 20 000 random paths.
  The endomorphism g_{cd} g′_{dc} sends c₁ to c₂.
- **Compilation:** build/MT26.tex is v5 with both replacements spliced in.
  It compiles with latexmk without errors, and pages 13–15 were inspected visually.
  Fixing Lemma (c), (d) were left in that copy; deleting them is a separate edit.
- **Not done:**
  - I did not try to remove the single-orbit lemma (b), which is used by the old Fixing Lemma (c); it may also become unused.
  - I found no proof of Claim 11 for V1, and did not search further.
