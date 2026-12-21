orbit p 1
object N_{a, b, c, d, e, f, g, h} =
  p(x) | x != a, x != b, x != c, x != d, x != e, x != f, x != g, x != h
generator id_{a, b, c, d, e, f, g, h} : N_{a, b, c, d, e, f, g, h} -> N_{a, b, c, d, e, f, g, h} =
  p(x) -> p(x)
