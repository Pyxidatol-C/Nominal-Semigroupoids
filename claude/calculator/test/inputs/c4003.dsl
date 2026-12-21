# random category, seed 4003
orbit p 2
orbit q 1
orbit r 1

object A =
  p(x, y)
  | r(x)
object B_{a} =
  p(a, x) | x != a
  | p(x, a) | x != a
  | q(x) | x != a
  | r(x) | x != a
object C_{a} =
  p(a, x) | x != a
  | q(a)
  | q(x) | x != a
  | r(a)
  | r(x) | x != a

generator g1_{a, b} : B_{a} -> B_{b} =
  p(a, b) -> q(a)
  p(b, a) -> r(a)
  p(a, x) -> q(x)
  p(x, a) -> r(x)
  q(b) -> p(a, b)
  r(b) -> r(a)
  q(x) -> q(x)
  r(x) -> p(a, b)

generator g2_{a, b, c} : B_{b} -> B_{b} =
  p(a, b) -> p(a, b)
  p(b, a) -> p(a, b)
  p(b, c) -> q(a)
  p(c, b) -> q(a)
  p(b, x) -> r(c)
  p(x, b) -> p(x, b)
  q(a) -> q(a)
  q(c) -> p(b, a)
  r(a) -> p(c, b)
  r(c) -> r(c)
  q(x) -> p(b, x)
  r(x) -> q(x)

generator g3_{a, b, c} : C_{a} -> C_{a} =
  p(a, b) -> p(a, b)
  p(a, c) -> p(a, c)
  p(a, x) -> q(x)
  q(a) -> q(c)
  q(b) -> q(a)
  q(c) -> r(a)
  r(a) -> q(c)
  r(b) -> p(a, c)
  r(c) -> p(a, c)
  q(x) -> r(b)
  r(x) -> r(x)

