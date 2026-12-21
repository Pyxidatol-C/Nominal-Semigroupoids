orbit p 1
object P_{a, b, c, d, e, f, g, h} =
  p(a)
  | p(b)
  | p(c)
  | p(d)
  | p(e)
  | p(f)
  | p(g)
  | p(h)
generator t_{a, b, c, d, e, f, g, h} : P_{a, b, c, d, e, f, g, h} -> P_{a, b, c, d, e, f, g, h} =
  p(a) -> p(b)
  p(b) -> p(a)
  p(c) -> p(c)
  p(d) -> p(d)
  p(e) -> p(e)
  p(f) -> p(f)
  p(g) -> p(g)
  p(h) -> p(h)
