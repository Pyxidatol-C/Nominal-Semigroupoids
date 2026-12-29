# Open suggestions for `MT26-s4-F.tex` (2026-12-29)

From the reviews by Claude agents (correctness, style and simplification, structure) on 2026-12-29.
Everything here changes text, proofs, definitions or examples that were there before, so none of it is applied.
Each suggestion was judged a second time, and its mathematics was checked. Most were also compiled in a scratch copy, but not all.
The suggestions keep their old numbers. No longer listed: 1, 2, 4, 5 and 34 (applied at the user's request; 34 is the Transfer Lemma without a map); 13 (part of the new notation for independent copies);
3 and 16 (superseded by 4); 14 (superseded by 34); 25 (section 4 uses h_a again).
Claim and line numbers refer to `MT26-s4-F.tex` as of 2026-12-29, with the shorter Transfer Lemma (24 pages, last number Lemma 27); so do the numbers inside the LaTeX comments.


## Shorter proofs and definitions

### 6. Lemma 9 without Lemma 7

Looking at the last step before x comes back gives one argument instead of two cases. Lemma 7 is then not needed any more, and can shrink to a margin note (second text). Take both or neither.

Around line 857:

```latex
    Let $f$ fix every point of $\Gen{B} X$, and let $x \in \Gen{\varnothing} X$.
    Pick independent copies $(f_1, B_1), (f_2, B_2), \dots$ of $(f, B)$ over $\supp(X)$, also independent from $x$.
    Then each $f_n$ fixes every point of $\Gen{B_n} X$; in particular $x f_1 = x$.
    As $f$ does not exile $x$, there is a least $n \geqslant 0$ with $x f f_1 \cdots f_n = x$.

    Suppose that $n \geqslant 1$, and let $y = x f f_1 \cdots f_{n-1}$, so $y f_n = x$.
    As $f_n \ind_{\supp(X)} x$, every atom of $\supp_X(x)$ must come from $y$, i.e.~$\supp_X(x) \subseteq \supp_X(y)$.
    So $y$ is generic, as $x$ is; and it is independent from $B_n$ over $\supp(X)$, so $y \in \Gen{B_n} X$.
    Hence $x = y f_n = y$, contradicting that $n$ is least.
    Therefore $n = 0$, i.e.~$x f = x$.
```

Around line 585:

```latex
As $f_{n+1} \ind_A x f f_1 \cdots f_n$,
each orbit determines the next by the \IndL{}, in the same way for every $n$.
So it is enough
            \marginnote{Two shortcuts: if $x f_1 = x \neq x f$,
            then $f$ exiles $x$ as soon as $\Orbit_A(x f f_1) = \Orbit_A(x f)$,
            or some atom of $\supp_A(x)$ is missing from $\supp(x f)$.}%
to follow $x$ for boundedly many steps:
```

### 7. Move Lemma 7 to section 4

The alternative to 6: it is used only in the proof of Lemma 9.

Around line 587:

```latex
% section 2: replace everything from 'Sometimes the first steps are enough:' to '... (we only need this for decidability):' by
So it is enough to follow $x$ for boundedly many steps (we only need this for decidability):

% section 4: insert before 'The next lemma is the only step of the induction'
Sometimes the first steps of $x$ already show that it is exiled:
\begin{lemma}\label{lem:quick-exile}
    Let $X \xrightarrow{f} X$, $x$, $A$ and $f_1, f_2, \dots$ be as in Definition~\ref{def:exile},
    with $x f_1 = x$ but $x f \neq x$.
    % margin note, (a), (b) and proof unchanged; the proof still refers to (\ref{eq:run})
```

### 8. Merge Claims 17 and 18

They are always cited together. The "iff" of Claim 17 disappears.

Around line 1261:

```latex
\begin{claim}\label{cl:top-generic}
    Every $(X \xrightarrow{f} Y) \in \gen{\Sigma}$ is top,
    and $(\Gen{A} X) f = \Gen{A} Y$ for every finite $A \supseteq \supp(f) \cup \supp(Y)$.
\end{claim}
\begin{proof}
    First let $f$ be top.
    As $A$ supports $X$, $f$ and $Y$, and $\mu(X) = \mu(X f) = \mu(Y) = (r, d)$,
    each of $X$, $X f$ and $Y$ has exactly $d$ $A$-orbits of dimension $r$, and all its other $A$-orbits have smaller dimension.
    For $X$ and $Y$, these $d$ orbits form $\Gen{A} X$ and $\Gen{A} Y$;
    and as $X f \subseteq Y$, those of $X f$ are the same as those of $Y$.
    Now $f$ maps $A$-orbits onto $A$-orbits, and does not raise their dimension.
    So each of the $d$ orbits of $\Gen{A} Y$ is the image of one of the $d$ orbits of $\Gen{A} X$,
    and $(\Gen{A} X) f = \Gen{A} Y$.

    Identities are top, as every object has Morley's $(r, d)$.
    So let $f = f_1 \cdots f_n$ with $(X_{i-1} \xrightarrow{f_i} X_i) \in \Sigma$ and $n \geqslant 1$,
    and let $A = \supp(f_1) \cup \cdots \cup \supp(f_n) \cup \supp(X_n)$, which contains every $\supp(X_i)$.
    By the first part,
    \[
        (\Gen{A} X_0) f_1 f_2 \cdots f_n = (\Gen{A} X_1) f_2 \cdots f_n = \cdots = \Gen{A} X_n.
    \]
    So $\mu(X_0 f) \geqslant \mu(\Gen{A} X_n) = \mu(X_n) = (r, d)$, i.e.~$f$ is top, too.
\end{proof}
% line 1337:
    For~(b) and~(c), recall from Claim~\ref{cl:top-generic} that $(\Gen{A} X) f = \Gen{A} Y$
```

### 9. Claim 17 by counting orbits

The alternative to 8: the claim stays, and the second half of its proof becomes half as long.

Around line 1270:

```latex
    Conversely, suppose that $f$ is top, so $\mu(X) = \mu(X f) = \mu(Y) = (r, d)$.
    As $A$ supports $X$, $X f$ and $Y$, each of them has exactly $d$ $A$-orbits of dimension $r$, and none of larger dimension;
    those of $X$ make up $\Gen{A} X$, and those of $Y$ make up $\Gen{A} Y$.
    As $X f \subseteq Y$, the $d$ orbits of $Y$ are those of $X f$.
    Each of them is the image of an $A$-orbit of $X$, which has dimension $r$, too, as $f$ does not raise dimensions.
    So $f$ maps the $d$ orbits of $X$ onto the $d$ orbits of $Y$, i.e.~$(\Gen{A} X) f = \Gen{A} Y$.
```

### 10. Define f / X through the collapsing map h

No cases any more, and functoriality is immediate. The definition of f / Z in section 7 would keep its cases. (The proof of Claim 10 stays as it is.)

Around line 886:

```latex
% replaces l. 886--903
So we can collapse $\Gen{\varnothing} X$ to a point.
Let $\bot \notin X$ be equivariant, and let the equivariant function
\[
    X \xrightarrow{h} X / X = (X \smallsetminus \Gen{\varnothing} X) \sqcup \{\bot\}
\]
send $\Gen{\varnothing} X$ to $\bot$, and fix all other points.
As $h$ is onto, and every $f \in \gen{\Sigma}$ maps $\Gen{\varnothing} X$ into itself,
there is a unique function $X / X \xrightarrow{f / X} X / X$ with
\[
    f h = h (f / X); \qquad \text{and hence} \qquad (f / X) (g / X) = (f g) / X.
\]
```

### 11. Claim 11: count the exit sets directly

There are at most M' distinct exit sets, so no indices i_1 < ... < i_t are needed.

Around line 976:

```latex
    So distinct exit sets come from $h_i$'s in distinct orbits;
            \marginnote{For model theorists, this is just because $(\A, =)$ has \emph{NSOP}.}%
    hence there are at most $M'$ of them, and $Y_i \subsetneq Y_{i+1}$ happens for at most $M' - 1$ indices $i$.
```

### 12. Exit sets that contain the generic points

Then Y_i says "x has arrived after i steps". Saves about five lines in both proofs together.

Around line 939:

```latex
% warm-up, lines 954-958
    Define the \emph{exit sets}
    \[
        Y_i = \{ x \in X : x f_1 \cdots f_i \in \Gen{\varnothing} X \} = \Gen{\varnothing} X \cup \{ x \in X : x h_i = \bot \}.
    \]
    Then $\Gen{\varnothing} X = Y_0 \subseteq Y_1 \subseteq \cdots \subseteq Y_n$, and $Y_i$ is supported by $\supp(h_i)$.

% margin, line 952
$\A^{(2)} \subsetneq {\A^{(2)} \sqcup (\A \smallsetminus \{a\})} \subsetneq \nobreak X$:\par\smallskip

% last case, line 989
        \item On the rest, $X \smallsetminus Y_n$, it is $h_n$.

% section 7, lines 1864-1870
    \[
        Y_i = \{ x \in X_0 : x f_1 \cdots f_i \in \GenTo{X_n} X_i \}
        = \GenTo{X_n} X_0 \cup \{ x \in X_0 : \ulcorner x \urcorner h_i = \ulcorner \bot \urcorner \}.
    \]
    As in Claim~\ref{cl:monoid-of}, we have $\GenTo{X_n} X_0 = Y_0 \subseteq Y_1 \subseteq \cdots \subseteq Y_n$,
```

### 15. Claim 24 as running text

As in the warm-up; it is never cited. If it stays a claim, its proof could cite Claim 23(a) for the inclusion (second text).

Around line 1733:

```latex
$\Delta'$ is defined equivariantly from $\Delta$ and the objects of $\gen{\Delta}$, so it is equivariant and orbit-finite.
And every object $X / Z$ has dimension less than $r$:
by Claim~\ref{cl:unique}~(a), a point $x \in X \smallsetminus \GenTo{Z} X$ is not $\supp(Z)$-generic,
so fewer than $r$ of its atoms lie outside $\supp(X) \cup \supp(Z) = \supp(X / Z)$;
and $\bot$ has no atoms.\marginnote{Model theorists will recognise this as a standard property of Morley rank.}
```

Around line 1739:

```latex
% l. 1739
    For $x \in X \smallsetminus \GenTo{Z} X \subseteq X \smallsetminus \Gen{\supp(Z)} X$ (Claim~\ref{cl:unique}~(a)),
```


## Structure and notation

### 17. Tag by tuples of generic points instead of germs

The notion of germ and Claim 19 go, which saves about a page. The note for model theorists goes, too, and there are infinitely many tagged copies (in orbit-finitely many orbits).

Around line 1304:

```latex
% replaces \paragraph{Germs.}, Claim cl:germs and the text of \paragraph{Tags.} up to Lemma lem:tagging
\paragraph{Tags.}
To make every endomorphism act semi-canonically,
the key is to track where a path sends the generic points.
Let a \emph{tag} of an object $Y$ be a tuple $\vec y = (y_1, \dots, y_d)$ of generic points of $Y$,
one from each $\supp(Y)$-orbit of dimension $r$.
For $y \in Y$ write $\ulcorner y \urcorner^{\vec y} = (\vec y, y)$,
and let $\ulcorner Y \urcorner^{\vec y} = \{ \ulcorner y \urcorner^{\vec y} : y \in Y \}$.
The generators move the tags, too: consider the set of tagged generators
\[
    \Stil = \left\{
        \ulcorner Y \urcorner^{\vec y} \xrightarrow{\ulcorner g \urcorner} \ulcorner Z \urcorner^{\vec y g}
        \quad\middle|\quad
        \begin{aligned}
            &(Y \xrightarrow{g} Z) \in \Sigma, \text{ $\vec y$ a tag of $Y$} \\
            &\text{with } y_1, \dots, y_d \in \Gen{\supp(g) \cup \supp(Z)} Y
        \end{aligned}
    \right\},
\]
where $\vec y g = (y_1 g, \dots, y_d g)$,
and $\ulcorner g \urcorner$ sends $\ulcorner y \urcorner^{\vec y}$ to $\ulcorner y g \urcorner^{\vec y g}$.
Here $\vec y g$ is a tag of $Z$: by Claim~\ref{cl:top-generic}, for finite $A \supseteq \supp(g) \cup \supp(Z)$,
$g$ maps the $d$ many $A$-orbits of $\Gen{A} Y$ onto those of $\Gen{A} Z$.
Every morphism of $\gen{\Stil}$ is likewise of the form
$\ulcorner Y \urcorner^{\vec y} \xrightarrow{\ulcorner g \urcorner} \ulcorner Z \urcorner^{\vec y g}$
with $(Y \xrightarrow{g} Z) \in \gen{\Sigma}$;
and if it is an endomorphism, then $Y = Z$ and $\vec y g = \vec y$.

% Lemma lem:tagging: statement unchanged; its proof:
\begin{proof}
    (a) $\Stil$ is the equivariant image of an equivariant set of pairs $(\vec y, g)$, so it is orbit-finite.
    As $y \mapsto \ulcorner y \urcorner^{\vec y}$ is an injection supported by $\supp(\vec y) \cup \supp(Y)$,
    we have $\dim(\ulcorner Y \urcorner^{\vec y}) = \dim(Y) = r$.

    Now let $\ulcorner g \urcorner = \ulcorner g_1 \urcorner \cdots \ulcorner g_n \urcorner$
    be an endomorphism of $\ulcorner Y \urcorner^{\vec y}$, with $(Y_{i-1} \xrightarrow{g_i} Y_i) \in \Sigma$.
    Take one of the $y_j$, and put $B = \supp_Y(y_j)$.
    These $r$ atoms avoid $A = \supp(g_1) \cup \supp(Y_1)$.
    By Claim~\ref{cl:top-generic}, $y_j g_1 \in \Gen{A} Y_1$ has $r$ atoms outside $A$, too;
    as $\supp(y_j g_1) \subseteq \supp(y_j) \cup \supp(g_1)$, they are again the atoms of $B$.
    Going on like this, $B$ avoids every $\supp(g_i)$, and hence $\supp(g)$.
    So $y_j \in \Gen{\supp(g)} Y$, and $y_j g = y_j$;
    by the \IndL{} over $\supp(Y)$,
    $g$ then fixes every point of $\Gen{\supp(g)} Y$ in the $\supp(Y)$-orbit of $y_j$.
    As $j$ was arbitrary, $g$ fixes every point of $\Gen{\supp(g)} Y$.
    If $\ulcorner y \urcorner^{\vec y}$ is $\supp(g)$-generic,
    then it has $r$ atoms outside $\supp(g) \cup \supp(\vec y) \cup \supp(Y)$, all from $y$;
    so $y \in \Gen{\supp(g)} Y$, and $y g = y$.
    Therefore $\ulcorner g \urcorner$ acts semi-canonically.

    % (b) unchanged, with $\vec y$ for $[f]$

    (c) Forgetting the tags, $\ulcorner g \urcorner \mapsto g$,
    is an equivariant map from the morphisms of $\gen{\Stil}$ to those of $\gen{\Sigma}$.
    It is onto: given $(X_{i-1} \xrightarrow{f_i} X_i) \in \Sigma$ for $i = 1, \dots, n$,
    let $A$ contain the supports of all $f_i$ and $X_i$,
    and let $\vec x$ consist of one point from each of the $d$ many $A$-orbits of $\Gen{A} X_0$.
    As above, $\vec x f_1 \cdots f_i$ then consists of one point from each $A$-orbit of $\Gen{A} X_i$.
    So the generators
    \[
        \ulcorner X_{i-1} \urcorner^{\vec x f_1 \cdots f_{i-1}}
        \xrightarrow{\ulcorner f_i \urcorner}
        \ulcorner X_i \urcorner^{\vec x f_1 \cdots f_i}
    \]
    lie in $\Stil$; and they compose to $\ulcorner f_1 \cdots f_n \urcorner$, which is sent to $f_1 \cdots f_n$
    (and the identity on a tagged copy of $X$ is sent to $\id_X$).
    Therefore $\gen{\Sigma}$ is orbit-finite whenever $\gen{\Stil}$ is.
\end{proof}
```

### 18. Replace Lemma 22 by a closing sentence

It only packages the two lemmas before it.

Around line 1522:

```latex
% replaces 'Altogether:', Lemma lem:top and its proof
Altogether, let $\gen{\Sigma}$ have no exiles,
and take $\Delta \subseteq \Stil$ as in Lemma~\ref{lem:ways-back}, for $\Sigma' = \Stil$.
Then by Lemma~\ref{lem:tagging}, every object of $\gen{\Delta}$ has dimension $r$,
and $\gen{\Delta} \subseteq \gen{\Stil}$ is semi-canonical, weakly reversible, and has no exiles;
and if $\gen{\Delta}$ is orbit-finite, then so is $\gen{\Stil}$, and hence so is $\gen{\Sigma}$.

% and in the proof of the theorem:
    Take $\Delta$ as at the end of~\S\ref{sec:top}, with $\Stop$ for $\Sigma$;
```

### 19. "Connected" objects in section 7

One new word, and the five side conditions "with some Y -> Z" go.

Around line 1586:

```latex
% replaces 'So let $X$ and $Z$ be objects with some morphism ..., and put'
Call two objects \emph{connected} if $\gen{\Delta}$ has a morphism from one to the other.
As $\gen{\Delta}$ is weakly reversible, there are then morphisms both ways, and this is an equivalence relation.
For connected $X$ and $Z$, put

% Claim cl:unique, first line and (b):
    Let $X$ and $Z$ be connected.
        \item if $(X \xrightarrow{f} Y) \in \gen{\Delta}$, then $x f \in \GenTo{Z} Y$ for all $x \in \GenTo{Z} X$;

% definition of $f / Z$:
For $(X \xrightarrow{f} Y) \in \gen{\Delta}$ and $Z$ connected to them, let

% functoriality:
for $X \xrightarrow{f} Y \xrightarrow{g} Y'$ in $\gen{\Delta}$ and $Z$ connected to them.
Finally, let
\[
    \Delta' = \{ X / Z \xrightarrow{f / Z} Y / Z : (X \xrightarrow{f} Y) \in \Delta, \text{ $Z$ connected to $X$ and $Y$} \}.
\]

% Claim cl:quotient-of, instead of 'Each $X_i$ has a morphism to $X_n$;':
    All $X_i$ are connected;
```

### 20. Drop "generic" in the definition of #^{->Z} X

The definition becomes one line. The price: for X = Z it no longer collapses exactly the generic points, and the figure of q / Z is lost.

Around line 1588:

```latex
Instead, we now fix a target $Z$, and collapse those points of $X$
that every morphism $X \to Z$ sends to the same point of $Z$.
So let $X$ and $Z$ be objects with some morphism $X \to Z$ in $\gen{\Delta}$, and put
\[
    \GenTo{Z} X = \{ x \in X : x h = x h' \text{ for all $h, h' : X \to Z$ in $\gen{\Delta}$} \};
\]
for $x \in \GenTo{Z} X$ we write $x^{X \to Z}$ for this point $x h$ of $Z$.

% delete 'As there is some such $h$, this $z_x$ is unique.' (keep its margin note)
% and 'From now on we write ...'; write $x^{X \to Z}$ for $z_x$ in the claim and its proof; then:
For $X = Z$, these are the points that all endomorphisms of $X$ fix;
by~(a), they include $\Gen{\varnothing} X$, which is what we collapsed in the warm-up.
```

### 21. Write x^{X -> Z} from the start

Then z_x is not needed.

Around line 1590:

```latex
% l. 1590
        &\text{some $z \in \Gen{\varnothing} Z$ satisfies $x h = z$} \\
% l. 1597
this $z$ is unique; we write $x^{X \to Z}$ for it.
% l. 1649
    Therefore $x \in \GenTo{Z} X$, with $x^{X \to Z} = x h$.
% l. 1652
    so $(x f) h = x (f h) = x^{X \to Z}$ does not depend on $h$.
% l. 1665: delete
```

### 22. Move dimension, generic points and the Morley's from section 1 to section 3

Nothing uses them before.

Around line 228:

```latex
\section{The induction}\label{sec:induction}
It remains to show that $\gen{\Sigma}$ is orbit-finite if it has no exiles.
We prove this by induction on the Morley's, which we define first
(the basic facts are in~\S\ref{subsec:dim-n-gen} and~\S\ref{subsec:morley}).

% here: lines 228--272 (\paragraph{Dimension and generic points.} up to ``So $\mu(\varnothing) = \dots$''), unchanged

The \emph{Morley's} of $\Sigma$ are
\[
    \mu(\Sigma) = \max_{X \in \text{objects of $\gen{\Sigma}$}} \mu(X),
\]
```

### 23. Mention decidability on the first page

At present it is only in the margin at Theorem 5.

Around line 169:

```latex
We will show that there are, unless someone is \emph{exiled}; and that this is decidable (Theorem~\ref{thm:main}).
```

### 24. Identities in <Delta'>

The equation <Delta'> = {f / Z} is true, but its short proof does not cover identities. If X is only the domain of a generator X -> Y, then X / Z is an object because of X -> Y -> X -> Z. Nothing later uses this, so it can stay as it is.

### 35. The short form #_f X everywhere

New today: #_{x, y} X stands for #_{supp(x, y)} X. The older passages still write #_{supp(f)} X, #_{supp(Z)} X and so on (Claims 19 and 23 and around them); they could use the short form, too.


## Examples, figures and wording

### 26. delta_a as the running example of section 6

Instead of s and e_bc, so one example fewer. It continues the warm-up: there, the generators are delta_a delta_b, because delta_a itself does not act semi-canonically. The loss: e_bc, a generator that does act semi-canonically.

Around line 1216:

```latex
% lines 1237-1264 (this also drops the comments in the source on the old example)
\marginnote{\emph{RUNNING example} (for this section).
On the $X = \A \sqcup \A^{(2)}$ of~\S\ref{sec:one-object}, now let $\Sigma = \{\delta_a : a \in \A\}$,
where $\delta_a$ flips all pairs, sends $c \mapsto (c, a)$ for $c \neq a$, and fixes $a$.
Everything is top, and nothing is exiled;
but $\delta_a$ does not act semi-canonically.}%

% line 1309 (the rest of this note stays)
In the running example, $[\delta_a] = [\delta_b]$ and $[\delta_a \delta_b] = [\id_X]$ for all $a, b$.

% lines 1383-1393
\marginnote{In the running example, there are two tagged copies of $X$:\par\smallskip
\begin{tikzpicture}[x=1cm,y=1cm,font=\footnotesize,>=stealth]
\node (i) at (0,0) {$\ulcorner X \urcorner^{[\id_X]}$};
\node (d) at (2.6,0) {$\ulcorner X \urcorner^{[\delta_a]}$};
\draw[->,sketchpoint,thick] (i) to[bend left=18] node[above] {$\ulcorner \delta_b \urcorner$} (d);
\draw[->,sketchpoint,thick] (d) to[bend left=18] node[below] {$\ulcorner \delta_b \urcorner$} (i);
\end{tikzpicture}\par\smallskip
An endomorphism is a composite of evenly many generators, so it fixes all pairs.}%
```

### 27. "No way back" from the running example of section 6

As it is now, with s and e_bc.

Around line 1425:

```latex
\marginnote{Add to the running example the function $p : X \to \binom{\A}{2} \sqcup \{\top\}$
that sends $(b, c) \mapsto \{b, c\}$ and fixes $\top$.
It is onto, and $\mu(\binom{\A}{2} \sqcup \{\top\}) = (2, 1) = \mu(X)$, so it is top, too;
but there is no way back.}%
```

### 28. Section 7: say where Delta comes from

It is the part of Gamma' that was top in the example of section 5.

Around line 1549:

```latex
Let $\Delta$ consist of the restrictions $L_{abc} \xrightarrow{q_{a'b'c'}} L_{a'b'c'}$ that were top in $\Gamma'$, i.e.~those with $a' = b$, sending:
```

### 29. Section 5: the Morley's of the example

They are defined for sets, not for single morphisms.

Around line 1084:

```latex
Every object of $\gen{\Gamma'}$ is some $L_{abc}$, so $\mu(\Gamma') = (1, 1) < (2, 1) = \mu(\Gamma)$.
```

### 30. Colours in the large figure of Claim 26

The same as in the display of the three stages.

Around line 1796:

```latex
% l. 1796
                tag/.style={sketch,dashed,semithick},
% l. 1798
                ren/.style={black,semithick,decorate,decoration={snake,amplitude=0.55pt,segment length=2.6pt,post length=1.5pt}},
```

### 31. The sentence before Claim 17

In section 6 there are no low morphisms to tell apart.

Around line 1260:

```latex
Being top means mapping generic points onto generic points:
```

### 32. Delete an unused remark in the appendix

"In fact, at least one containment is an equality".

Around line 1946:

```latex
% delete l. 1946--1947; the item ends with its display:
    \item In particular, we have 
    \[
        A \cap \supp(x) \subseteq \supp(\Orbit_A(x)) \subseteq A.
    \]
```

### 33. Unused notation in section 1

The tuples and the hat are used nowhere.

Around line 173:

```latex
Throughout, $a, b, c$ are atoms,
and $A, B, C$ finite sets of atoms;
% and in line 181:
Decorated letters, such as $X'$ or $X_i$, follow the same pattern.
```
