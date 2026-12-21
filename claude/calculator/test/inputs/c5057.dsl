# random category, seed 5057
orbit p 2 sym
orbit q 2
orbit r 1

object A_{a} =
  p{x, y} | x != a, y != a
  | q(x, a) | x != a
  | q(x, y) | x != a, y != a
  | r(a)
  | r(x) | x != a
object B_{a} =
  p{x, y} | x != a, y != a
  | q(x, a) | x != a

generator g1_{a, b} : A_{a} -> A_{a} =
  q(b, a) -> q(b, a)
  p{x, b} -> q(x, b)
  q(b, x) -> q(b, x)
  q(x, a) -> r(a)
  q(x, b) -> q(x, b)
  r(a) -> r(a)
  r(b) -> r(b)
  p{x, y} -> p{x, y}
  q(x, y) -> p{b, x}
  r(x) -> r(x)

generator g2_{a} : B_{a} -> B_{a} =
  q(x, a) -> q(x, a)
  p{x, y} -> p{x, y}

