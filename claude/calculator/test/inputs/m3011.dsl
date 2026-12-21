# random monoid, seed 3011
orbit p 2
orbit q 2 sym
orbit r 2 sym

generator g1_{a, b} =
  p(a, b) -> p(b, a)
  p(b, a) -> q{a, b}
  q{a, b} -> q{a, b}
  r{a, b} -> p(a, b)
  p(a, x) -> p(x, a)
  p(b, x) -> p(b, x)
  p(x, a) -> p(x, a)
  p(x, b) -> p(x, b)
  q{x, a} -> p(a, x)
  q{x, b} -> q{x, b}
  r{x, a} -> r{x, a}
  r{x, b} -> q{a, x}
  p(x, y) -> r{b, x}
  q{x, y} -> q{x, y}
  r{x, y} -> r{x, y}

