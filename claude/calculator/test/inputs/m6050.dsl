# random monoid, seed 6050
orbit p 2
orbit q 2
orbit r 2

generator g1_{a} =
  p(a, x) -> p(x, a)
  p(x, a) -> p(x, a)
  q(a, x) -> q(a, x)
  q(x, a) -> r(a, x)
  r(a, x) -> r(a, x)
  r(x, a) -> r(x, a)
  p(x, y) -> r(x, y)
  q(x, y) -> r(a, y)
  r(x, y) -> r(x, y)

generator g2_{a, b} =
  p(a, b) -> p(a, b)
  p(b, a) -> q(b, a)
  q(a, b) -> q(a, b)
  q(b, a) -> p(b, a)
  r(a, b) -> q(b, a)
  r(b, a) -> r(b, a)
  p(a, x) -> p(a, x)
  p(b, x) -> p(a, x)
  p(x, a) -> p(x, a)
  p(x, b) -> r(x, a)
  q(a, x) -> p(b, x)
  q(b, x) -> p(b, x)
  q(x, a) -> r(a, b)
  q(x, b) -> r(b, x)
  r(a, x) -> r(a, x)
  r(b, x) -> p(x, a)
  r(x, a) -> p(x, b)
  r(x, b) -> r(x, b)
  p(x, y) -> r(y, b)
  q(x, y) -> r(x, y)
  r(x, y) -> p(x, y)

