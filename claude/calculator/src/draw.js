// ============================================================================
//  draw.js — the pictures of the page, as SVG text: Draw.dofa(diagram) draws an automaton given by Zoo.diagram, as the
//  notes do: one box for each orbit of states, double boxes accept, "b / ba" on an arrow means: read b, then the state
//  holds ba.  The layout is automatic: the columns are the distances from the start; then the order in the columns, and
//  the bend of each arrow and the place of its label, are chosen by trying, with a penalty for whatever overlaps.
//  Nothing here touches the page: colours are the classes d-… in style.css.
// ============================================================================
const Draw = (() => {
  'use strict';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const CH = 7.8, LH = 17, r1 = x => Math.round(x * 10) / 10;       // IBM Plex Mono at 13 px
  const len = s => [...s].length;

  // ---------------------------------------------------------------- what is in a box
  // a small graph whose vertices are letters: {w, h, svg} around (0, 0)
  const RING = { 1: [[0, 0]], 2: [[-15, 0], [15, 0]], 3: [[-17, 10], [0, -10], [17, 10]], 4: [[-15, -12], [15, -12], [15, 12], [-15, 12]] };
  function graph(g) {
    const vs = [...new Set(g.star ? [g.centre, g.at].filter(Boolean) : [...g.graph.flat(), g.at].filter(Boolean))].sort();
    let P = new Map(), svg = '';
    if (g.star) {
      const c = g.centre || g.at;
      P.set(c, [g.centre ? -8 : 0, 0]); if (g.centre) P.set(g.at, [17, 0]);
      const [x, y] = P.get(c);
      for (const d of [60, 120, 180, 240, 300]) { const q = d * Math.PI / 180; svg += line(x + 8 * Math.cos(q), y + 8 * Math.sin(q), x + 17 * Math.cos(q), y + 17 * Math.sin(q), 'd-ray'); }
      if (!g.centre) svg += line(8, 0, 17, 0, 'd-ray');
    } else {
      // around a circle such that neighbours are close: the order with the least total length of edges
      const n = vs.length, ring = RING[n] || vs.map((_, i) => [24 * Math.cos(2 * Math.PI * i / n - 1.9), 20 * Math.sin(2 * Math.PI * i / n - 1.9)]);
      let best = Infinity;
      (function go(rest, sofar) {
        if (!rest.length) {
          const m = new Map(sofar.map((v, i) => [v, ring[i]])), l = g.graph.reduce((s, [a, b]) => s + Math.hypot(m.get(a)[0] - m.get(b)[0], m.get(a)[1] - m.get(b)[1]), 0);
          if (l < best - 1e-9) { best = l; P = m; }
          return;
        }
        for (const v of rest) go(rest.filter(x => x !== v), [...sofar, v]);
      })(n <= 6 ? vs : [], n <= 6 ? [] : vs);
    }
    // several edges between two vertices are bent apart
    const by = new Map();
    for (const [a, b] of g.star ? (g.centre ? [[g.centre, g.at]] : []) : g.graph) { const k = [a, b].sort().join(); by.set(k, (by.get(k) || 0) + 1); }
    for (const [k, n] of by) {
      const [a, b] = k.split(',').map(v => P.get(v)), d = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d;
      for (let i = 0; i < n; i++) {
        const w = (i - (n - 1) / 2) * 9, x1 = a[0] + 7 * ux, y1 = a[1] + 7 * uy, x2 = b[0] - 7 * ux, y2 = b[1] - 7 * uy;
        svg += '<path class="d-ge" d="M' + r1(x1) + ' ' + r1(y1) + 'Q' + r1((x1 + x2) / 2 - w * uy) + ' ' + r1((y1 + y2) / 2 + w * ux) + ' ' + r1(x2) + ' ' + r1(y2) + '"/>';
      }
    }
    const xs = [...P.values()].map(p => p[0]), ys = [...P.values()].map(p => p[1]);
    for (const [v, [x, y]] of P) svg += '<text class="d-v' + (v === g.at ? ' d-at' : '') + '" x="' + r1(x) + '" y="' + r1(y + 4) + '">' + esc(v) + '</text>';
    const pad = g.star ? 14 : 8;
    return { w: Math.max(...xs) - Math.min(...xs) + 2 * pad + (g.star ? 6 : 6), h: Math.max(...ys) - Math.min(...ys) + (g.star ? 40 : 24), svg, dx: -(Math.max(...xs) + Math.min(...xs)) / 2, dy: -(Math.max(...ys) + Math.min(...ys)) / 2 };
  }
  const line = (x1, y1, x2, y2, c) => '<path class="' + c + '" d="M' + r1(x1) + ' ' + r1(y1) + 'L' + r1(x2) + ' ' + r1(y2) + '"/>';
  function content(show) {
    if (show && typeof show === 'object' && !Array.isArray(show)) return graph(show);
    const ls = Array.isArray(show) ? show : [show], muted = show && show.two ? 1 : 0;   // (of two lines, the one in gray)
    const w = Math.max(...ls.map(len)) * CH, h = ls.length * LH;
    return { w, h: h + 2, dx: 0, dy: 0, svg: ls.map((l, i) => '<text class="d-s' + (ls.length > 1 && i === muted ? ' d-top' : '') + '" x="0" y="' + r1((i - (ls.length - 1) / 2) * LH + 4.5) + '">' + esc(l) + '</text>').join('') };
  }

  // ---------------------------------------------------------------- the layout
  const PADX = 11, PADY = 7, MINW = 32, MINH = 32, GAPY = 46, LAB = 11.5, LCH = 6.95;   // labels at 11.5 px
  const labelOf = a => a.labels.map(l => l.read + (l.holds ? ' / ' + l.holds : ''));
  // the lines of an arrow's label: at most 2 of them in a line
  function labelLines(a) { const t = labelOf(a), out = []; for (const x of t) { const l = out[out.length - 1]; if (l !== undefined && len(l) + len(x) < 13) out[out.length - 1] = l + ', ' + x; else out.push(x); } return out; }
  const box = (x, y, w, h) => ({ x1: x - w / 2, y1: y - h / 2, x2: x + w / 2, y2: y + h / 2 });
  const over = (p, q) => Math.max(0, Math.min(p.x2, q.x2) - Math.max(p.x1, q.x1)) * Math.max(0, Math.min(p.y2, q.y2) - Math.max(p.y1, q.y1));
  const cross = (a, b, c, d) => { const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };

  function columns(d) {
    if (d.nodes.every(n => n.place)) { const C = []; d.nodes.forEach((n, i) => { (C[n.place[0]] = C[n.place[0]] || []).push(i); }); return C; }
    const n = d.nodes.length, col = Array(n).fill(-1); col[0] = 0;
    for (let i = 0, q = [0]; i < q.length; i++) for (const a of d.arrows) if (a.from === q[i] && col[a.to] < 0) { col[a.to] = col[q[i]] + 1; q.push(a.to); }
    const C = []; col.forEach((c, i) => { (C[c] = C[c] || []).push(i); });
    return C;
  }
  // rows: the order in the columns with the fewest crossings of straight arrows and the shortest arrows
  function place(d, B) {
    const C = columns(d), row = [];
    const between = C.map((_, c) => {   // the widest label between column c and the next one
      let w = 0;
      for (const a of d.arrows) { const x = C.findIndex(l => l.includes(a.from)), y = C.findIndex(l => l.includes(a.to)); if (x !== y && Math.min(x, y) === c) w = Math.max(w, Math.max(...labelLines(a).map(len)) * LCH); }
      return w;
    });
    const xs = []; let x = 0;
    C.forEach((l, c) => { const w = Math.max(...l.map(i => B[i].w)); x += w / 2; xs[c] = x; x += w / 2 + Math.max(46, between[c] + 26); });
    const colOf = []; C.forEach((l, c) => l.forEach(i => { colOf[i] = c; }));
    const high = Math.max(...B.map(b => b.h));
    const pos = order => { const P = []; order.forEach((l, c) => l.forEach((i, j) => { P[i] = [xs[c], (j - (l.length - 1) / 2) * (high + GAPY)]; })); return P; };
    const cost = order => {
      const P = pos(order), A = d.arrows.filter(a => a.from !== a.to); let s = 0;
      for (const a of A) {
        const p = P[a.from], q = P[a.to]; s += Math.abs(p[1] - q[1]) * 0.6 + Math.max(0, Math.abs(colOf[a.from] - colOf[a.to]) - 1) * 40;
        for (let i = 0; i < P.length; i++) if (i !== a.from && i !== a.to) { const t = ((P[i][0] - p[0]) * (q[0] - p[0]) + (P[i][1] - p[1]) * (q[1] - p[1])) / ((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2); if (t > 0 && t < 1 && Math.hypot(p[0] + t * (q[0] - p[0]) - P[i][0], p[1] + t * (q[1] - p[1]) - P[i][1]) < 24) s += 130; }
        for (const b of A) if (a !== b && cross(p, q, P[b.from], P[b.to])) s += 45;
      }
      return s;
    };
    if (d.nodes.every(n => n.place)) { const R = d.nodes.map(n => n.place[1]), m = (Math.min(...R) + Math.max(...R)) / 2; return d.nodes.map((n, i) => [xs[n.place[0]], (R[i] - m) * (high + (d.gap || GAPY))]); }
    let order = C.map(l => l.slice()), best = cost(order);
    for (let round = 0; round < 6; round++) {
      let better = false;
      for (let c = 0; c < order.length; c++) {
        const l = order[c]; if (l.length < 2) continue;
        const tries = l.length <= 5 ? permutations(l) : l.flatMap((_, i) => l.slice(i + 1).map((_, j) => { const m = l.slice(); [m[i], m[i + j + 1]] = [m[i + j + 1], m[i]]; return m; }));
        for (const m of tries) { const o = order.slice(); o[c] = m; const s = cost(o); if (s < best - 1e-6) { best = s; order = o; better = true; } }
      }
      if (!better) break;
    }
    return pos(order);
  }
  function permutations(l) { return l.length < 2 ? [l] : l.flatMap((x, i) => permutations([...l.slice(0, i), ...l.slice(i + 1)]).map(r => [x, ...r])); }

  // the point where the ray from the middle of a box towards (x, y) leaves it
  function exit(P, b, x, y, m) {
    const dx = x - P[0], dy = y - P[1], w = b.w / 2 + m, h = b.h / 2 + m, t = Math.min(dx ? w / Math.abs(dx) : Infinity, dy ? h / Math.abs(dy) : Infinity);
    return [P[0] + dx * t, P[1] + dy * t];
  }
  const LOOPS = { top: [0, -1], bottom: [0, 1], right: [1, 0], left: [-1, 0] };
  const at = (c, t) => { const u = 1 - t; return c.length === 3 ? [u * u * c[0][0] + 2 * u * t * c[1][0] + t * t * c[2][0], u * u * c[0][1] + 2 * u * t * c[1][1] + t * t * c[2][1]]
    : [u ** 3 * c[0][0] + 3 * u * u * t * c[1][0] + 3 * u * t * t * c[2][0] + t ** 3 * c[3][0], u ** 3 * c[0][1] + 3 * u * u * t * c[1][1] + 3 * u * t * t * c[2][1] + t ** 3 * c[3][1]]; };
  // how near a curve comes to a label (0: it cuts it)
  function gap(l, fine) {
    let d = Infinity;
    for (const p of fine) { const x = Math.max(l.x1 + 1 - p[0], 0, p[0] - l.x2 + 1), y = Math.max(l.y1 + 2 - p[1], 0, p[1] - l.y2 + 2), e = x * x + y * y; if (e < d) d = e; }
    return d;
  }
  const astray = (q, r) => { const g = gap(q.lab, r.fine); return g === 0 ? 90 : g < q.near ? 40 : 0; };   // the label of q is cut by r, or nearer to r than to q
  // one way to draw an arrow: its curve, and the box of its label
  function route(a, P, B, L, o) {
    const p = P[a.from], q = P[a.to], b = B[a.from]; let c, lx, ly;
    if (a.from === a.to) {
      const [dx, dy] = LOOPS[o.side], hx = b.w / 2, hy = b.h / 2, s = Math.min(9, dy ? hx - 4 : hy - 4), g = 24;
      const e = m => dy ? [p[0] + m * s, p[1] + dy * hy] : [p[0] + dx * hx, p[1] + m * s], f = m => dy ? [p[0] + m * (s + 8), p[1] + dy * (hy + g)] : [p[0] + dx * (hx + g), p[1] + m * (s + 8)];
      c = [e(-1), f(-1), f(1), e(1)];
      lx = p[0] + dx * (hx + 0.75 * g + 6 + L.w / 2); ly = p[1] + dy * (hy + 0.75 * g + 4 + L.h / 2);
    } else {
      const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, d = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = (q[1] - p[1]) / d, ny = -(q[0] - p[0]) / d;   // the left of the arrow, on a page with y downwards
      const m = [mx + 2 * o.bend * nx, my + 2 * o.bend * ny];
      // both ends a little to the arrow's side, so that the two arrows between two boxes stay apart
      const k = Math.sign(o.bend) * Math.min(7, Math.abs(o.bend) / 2), s1 = [p[0] + k * nx, p[1] + k * ny], s2 = [q[0] + k * nx, q[1] + k * ny];
      const e1 = exit(s1, { w: b.w - 2 * Math.abs(k * nx), h: b.h - 2 * Math.abs(k * ny) }, m[0], m[1], 0), e2 = exit(s2, { w: B[a.to].w - 2 * Math.abs(k * nx), h: B[a.to].h - 2 * Math.abs(k * ny) }, m[0], m[1], 1.5);
      c = [e1, m, e2];
      if (o.port) {   // from side to side: out of the box on the side of the other one, and into it
        const dir = Math.sign(q[0] - p[0]), y = -dir * Math.sign(o.bend) * Math.min(6, Math.abs(o.bend) / 2), a1 = [p[0] + dir * b.w / 2, p[1] + y], a2 = [q[0] - dir * (B[a.to].w / 2 + 1.5), q[1] + y];
        c = [a1, [(a1[0] + a2[0]) / 2 + 2 * o.bend * nx * 0.8, (a1[1] + a2[1]) / 2 + 2 * o.bend * ny * 0.8], a2];
      }
      const [x, y] = at(c, o.t), z = o.sgn;
      lx = x + z * nx * (L.w / 2 + 3); ly = y + z * ny * (L.h / 2 + 2);
      if (Math.abs(nx) > 0.05 && Math.abs(ny) > 0.05) { lx = x + z * nx * (L.w / 2 * Math.abs(nx) + L.h / 2 * Math.abs(ny) + 4); ly = y + z * ny * (L.w / 2 * Math.abs(nx) + L.h / 2 * Math.abs(ny) + 4); }
    }
    const pts = [], fine = [], m = Math.max(40, Math.ceil(c.slice(1).reduce((s, x, i) => s + Math.hypot(x[0] - c[i][0], x[1] - c[i][1]), 0) / 3));   // (fine: a point every 3 px)
    for (let i = 0; i <= 14; i++) pts.push(at(c, i / 14)); for (let i = 1; i < m; i++) fine.push(at(c, i / m));
    const lab = box(lx, ly, L.w, L.h); return { c, pts, fine, lab, near: gap(lab, fine), lx, ly, o };
  }
  function options(a, d, P, B) {
    if (a.from === a.to) return ['top', 'bottom', 'right', 'left'].map((side, i) => ({ side, cost: i * 6 }));
    const back = d.arrows.some(b => b.from === a.to && b.to === a.from), out = [], apart = Math.abs(P[a.from][0] - P[a.to][0]) > (B[a.from].w + B[a.to].w) / 2 + 24;
    for (const bend of back ? [11, 18, 30, 46] : [0, 14, -14, 30, -30, 50, -50, 72, -72]) for (const t of [0.5, 0.38, 0.62, 0.28, 0.72]) for (const sgn of bend > 0 ? [1, -1] : bend < 0 ? [-1, 1] : [1, -1])
      for (const port of apart && Math.abs(bend) <= 30 ? [true, false] : [false])
        out.push({ bend, t, sgn, port, cost: Math.abs(bend) * 0.35 + Math.abs(t - 0.5) * 30 + (bend && sgn !== Math.sign(bend) ? 14 : 0) + (!bend && sgn < 0 ? 2 : 0) + (apart && !port && Math.abs(bend) <= 30 ? 10 : 0) });
    return out;
  }
  const inside = (p, b, m) => p[0] > b.x1 - m && p[0] < b.x2 + m && p[1] > b.y1 - m && p[1] < b.y2 + m;
  function penalty(r, i, R, N, d, best) {   // (best: more than this need not be known)
    const a = d.arrows[i]; let s = r.o.cost;
    N.forEach((b, j) => { s += over(r.lab, { x1: b.x1 - 3, y1: b.y1 - 3, x2: b.x2 + 3, y2: b.y2 + 3 }) * 3; r.pts.forEach((p, m) => { if (j !== a.from && j !== a.to ? inside(p, b, 5) : m > 1 && m < 13 && a.from !== a.to && inside(p, b, -1)) s += 80; }); });
    for (let j = 0; j < R.length && s < best; j++) {
      const q = R[j]; if (j === i || !q) continue;
      s += over(r.lab, { x1: q.lab.x1 - 3, y1: q.lab.y1 - 1, x2: q.lab.x2 + 3, y2: q.lab.y2 + 1 }) * 3;
      for (const p of q.pts) if (inside(p, r.lab, 1)) s += 18;
      for (const p of r.pts) if (inside(p, q.lab, 1)) s += 18;
      let n = 0; for (let x = 0; x < 14; x += 2) for (let y = 0; y < 14; y += 2) if (cross(r.pts[x], r.pts[x + 2], q.pts[y], q.pts[y + 2])) n++;
      s += n * (a.from === d.arrows[j].from ? 60 : 22) + astray(r, q) + astray(q, r);   // (arrows out of one box should not cross at all)
    }
    return s;
  }
  function layout(d) {
    const B = d.nodes.map(n => { const c = content(n.show); return { w: Math.max(MINW, c.w + 2 * PADX), h: Math.max(MINH, c.h + 2 * PADY - (typeof n.show === 'string' ? 2 : 6)), c }; });
    const P = place(d, B), N = d.nodes.map((_, i) => box(P[i][0], P[i][1], B[i].w, B[i].h));
    const S = d.into === 'none' ? [[N[0].x1, P[0][1]], [N[0].x1, P[0][1]]] : d.into === 'top' ? [[P[0][0], N[0].y1 - 26], [P[0][0], N[0].y1 - 1.5]] : [[N[0].x1 - 27, P[0][1]], [N[0].x1 - 1.5, P[0][1]]];   // the arrow into the start
    if (d.into === 'none') N.push(box(-1e4, 0, 1, 1)); else N.push({ x1: S[0][0] - (d.into === 'top' ? 6 : 0), x2: S[1][0] + (d.into === 'top' ? 6 : 0), y1: S[0][1] - (d.into === 'top' ? 0 : 6), y2: S[1][1] + (d.into === 'top' ? 0 : 6) });
    const L = d.arrows.map(a => { const t = labelLines(a); return { t, w: Math.max(...t.map(len)) * LCH, h: t.length * 14 }; });
    const O = d.arrows.map(a => options(a, d, P, B)), all = d.arrows.map((a, i) => O[i].map(o => route(a, P, B, L[i], o)));
    const R = d.arrows.map(() => null);
    for (let round = 0; round < 5; round++) {
      let moved = false;
      d.arrows.forEach((_, i) => { let best = Infinity, r = null; for (const x of all[i]) { const s = x.o.cost < best ? penalty(x, i, R, N, d, best) : best; if (s < best - 1e-6) { best = s; r = x; } } if (r !== R[i]) { R[i] = r; moved = true; } });
      if (!moved) break;
    }
    // a label that another arrow cuts, or that is nearer to it than to its own: both arrows are tried again, together
    const both = (i, j) => penalty(R[i], i, R, N, d, Infinity) + penalty(R[j], j, R, N, d, Infinity);
    for (let i = 0; i < R.length; i++) for (let j = 0; j < R.length; j++) if (i !== j && astray(R[i], R[j])) {
      let keep = [R[i], R[j]], best = both(i, j);
      for (const y of all[j]) {
        if (y.o.cost > 60) continue;
        let r = null, least = best; R[j] = y;
        for (const x of all[i]) { const s = x.o.cost < least ? penalty(x, i, R, N, d, least) : least; if (s < least - 1e-6) { least = s; r = x; } }
        if (r) { R[i] = r; const s = both(i, j); if (s < best - 1e-6) { best = s; keep = [r, y]; } R[i] = keep[0]; }
      }
      [R[i], R[j]] = keep;
    }
    return { B, P, N, L, R, S };
  }
  // not too large to be read
  const WIDE = 629;   // the widest drawing that is still legible in half of the page (503 px of it at 1280 px)
  const fits = d => d.nodes.length <= 14 && d.arrows.length <= 22;
  // changed: a set of indices of arrows (those in which a twin differs)
  // two: "odd" and "even" on a second line, for automata that are too wide otherwise
  const twoLines = d => ({ ...d, nodes: d.nodes.map(n => { const m = typeof n.show === 'string' && /^(.+), (odd|even)$/.exec(n.show); return m ? { ...n, show: Object.assign([m[1], m[2]], { two: true }) } : n; }) });
  function dofa(d, { changed = new Set(), label = 'automaton', two = false } = {}) {
    const { B, P, N, L, R, S } = layout(two ? twoLines(d) : d);
    let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    const grow = b => { x1 = Math.min(x1, b.x1); y1 = Math.min(y1, b.y1); x2 = Math.max(x2, b.x2); y2 = Math.max(y2, b.y2); };
    (d.into === 'none' ? N.slice(0, -1) : N).forEach(grow); R.forEach(r => { grow(r.lab); for (const p of r.pts) grow({ x1: p[0], y1: p[1], x2: p[0], y2: p[1] }); });
    x1 -= 5; y1 -= 5; x2 += 5; y2 += 5;
    let svg = d.into === 'none' ? '' : line(...S[0], ...S[1], 'd-e') + head(...S);
    d.arrows.forEach((a, i) => {
      const r = R[i], c = r.c, hot = changed.has(i) ? ' d-hot' : '', end = c[c.length - 1], before = at(c, 0.9);
      const l = a.labels.find(x => x.holds), says = l ? ' title="' + esc(l.read + ' / ' + l.holds + ': read ' + l.read + ', then the state holds ' + l.holds + '.') + '"' : '';
      svg += '<g class="d-a' + hot + (a.past ? ' d-past' : '') + '" data-a="' + (a.id === undefined ? i : a.id) + '"' + says + '>' + '<path class="d-t" d="' + D(c) + '"/>' + (hot ? '<path class="d-u" d="' + D(c) + '"/>' : '') + '<path class="d-e" d="' + D(c) + '"/>' + head(before, end) +
        L[i].t.map((t, j) => '<text class="d-l" x="' + r1(r.lx) + '" y="' + r1(r.ly + (j - (L[i].t.length - 1) / 2) * 14 + 4) + '">' + esc(t) + '</text>').join('') + '</g>';
    });
    d.nodes.forEach((n, i) => {
      const b = N[i], c = B[i].c;
      svg += '<g class="d-n' + (n.accept ? ' d-acc' : '') + '" data-n="' + (n.id === undefined ? i : n.id) + '">' + rect(b, 0, 'd-b') + (n.accept ? rect(b, 3, 'd-b2') : '') + '<g transform="translate(' + r1(P[i][0] + c.dx) + ' ' + r1(P[i][1] + c.dy) + ')">' + c.svg + '</g>' + tagAt(b, i, N, R) + '</g>';
    });
    const w = Math.ceil(x2 - x1), h = Math.ceil(y2 - y1);
    return { svg: '<svg class="dofa" viewBox="' + r1(x1) + ' ' + r1(y1) + ' ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="' + esc(label) + '">' + svg + '</svg>', w, h, boxes: N.slice(0, -1), labels: R.map(r => r.lab), view: { x1, y1, x2, y2 } };
  }
  // the place for a short name (x, x f) at a corner of box i, where it meets the fewest arrows, labels and boxes
  function tagAt(b, i, N, R) {
    const w = 46, h = 12, C = [[b.x1, b.y1 - 4, 0], [b.x1, b.y2 + h, 0], [b.x2 - 1, b.y1 - 3, 1], [b.x2 - 1, b.y2 + h, 1], [b.x1 - 4, b.y1 + 2, 1], [b.x1 - 4, b.y2 + 6, 1], [b.x2 + 4, b.y1 + 10, 0], [b.x2 + 4, b.y2 - 1, 0]];
    let best = C[0], least = Infinity;
    C.forEach((c, j) => {
      const t = { x1: c[0] - (c[2] ? w : 0), x2: c[0] + (c[2] ? 0 : w), y1: c[1] - h + 2, y2: c[1] + 2 };
      let s = j * 0.5; R.forEach(r => { const on = r.pts.filter(p => p[0] > t.x1 - 1 && p[0] < t.x2 + 1 && p[1] > t.y1 - 1 && p[1] < t.y2 + 1).length; s += (over(t, r.lab) ? 6 : 0) + (on ? 4 + on : 0); }); N.forEach((q, k) => { if (k !== i && over(t, q)) s += 20; });
      if (s < least) { least = s; best = c; }
    });
    return '<text class="d-tag' + (best[2] ? ' d-end' : '') + '" x="' + r1(best[0]) + '" y="' + r1(best[1]) + '"></text>';
  }
  const D = c => 'M' + r1(c[0][0]) + ' ' + r1(c[0][1]) + (c.length === 3 ? 'Q' : 'C') + c.slice(1).map(p => r1(p[0]) + ' ' + r1(p[1])).join(' ');
  const rect = (b, m, c) => '<rect class="' + c + '" x="' + r1(b.x1 + m) + '" y="' + r1(b.y1 + m) + '" width="' + r1(b.x2 - b.x1 - 2 * m) + '" height="' + r1(b.y2 - b.y1 - 2 * m) + '" rx="' + (7 - m) + '"/>';
  function head(p, q) {
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ux = (q[0] - p[0]) / d, uy = (q[1] - p[1]) / d, x = q[0], y = q[1];
    return '<path class="d-h" d="M' + r1(x) + ' ' + r1(y) + 'L' + r1(x - 7.5 * ux - 3.4 * uy) + ' ' + r1(y - 7.5 * uy + 3.4 * ux) + 'L' + r1(x - 5.5 * ux) + ' ' + r1(y - 5.5 * uy) + 'L' + r1(x - 7.5 * ux + 3.4 * uy) + ' ' + r1(y - 7.5 * uy - 3.4 * ux) + 'Z"/>';
  }
  // a part of an automaton that is too large: the box `at`, where its arrows go, and where we came from (the arrow `last`)
  function around(d, at, last) {
    const out = d.arrows.map((a, i) => [a, i]).filter(([a]) => a.from === at), ends = out.filter(([a]) => a.to !== at), m = (ends.length - 1) / 2;
    const from = last !== undefined && last >= 0 ? d.arrows[last] : null, col = from ? 1 : 0;
    const nodes = [{ ...d.nodes[at], id: at, place: [col, m] }], arrows = [];
    for (const [a, i] of out) { if (a.to === at) arrows.push({ ...a, from: 0, to: 0, id: i }); else { nodes.push({ ...d.nodes[a.to], id: a.to, place: [col + 1, nodes.length - 1] }); arrows.push({ ...a, from: 0, to: nodes.length - 1, id: i }); } }
    if (from) { nodes.push({ ...d.nodes[from.from], id: from.from, place: [0, m] }); arrows.push({ ...from, from: nodes.length - 1, to: 0, id: last, past: true }); }
    return { nodes, arrows, into: at === 0 && !from ? 'left' : 'none', gap: 16 };
  }
  // the automata of a language and of its twin (null: none), in the same style, with the arrows marked in which they
  // differ; svg null: too large to draw
  function pair(good, twin, labels = []) {
    const D = [good, twin], hot = [changes(twin, good), changes(good, twin)], both = hot[0] && hot[1], go = two => D.map((d, i) => d && fits(d) ? dofa(d, { changed: both ? hot[i] : new Set(), label: labels[i], two }) : null);
    const one = go(false);
    return one.some(p => p && p.w > WIDE) ? go(true) : one;
  }
  // the arrows of a twin that its good language does not have (null: none to compare, or two different automata); boxes
  // are the same if they look the same, and the start is the start
  function changes(good, twin) {
    if (!good || !twin) return null;
    const box = (d, i) => { const x = d.nodes[i].show; return !i ? 'start' : x && x.graph ? [x.graph, x.at] : x; };
    const key = (d, a) => l => JSON.stringify([box(d, a.from), box(d, a.to), l.read, l.holds]);
    const has = new Set(good.arrows.flatMap(a => a.labels.map(key(good, a)))), out = new Set();
    twin.arrows.forEach((a, i) => { if (a.labels.some(l => !has.has(key(twin, a)(l)))) out.add(i); });
    return out.size * 2 > twin.arrows.length ? null : out;
  }

  // ---------------------------------------------------------------- the sketches
  // Draw.sketch(id, good, k, word, run): a small picture of a word (letters {l, t}; run: Zoo.run's answer) in the spirit of
  // the margin of the notes: arcs, boxes and bold letters on the word itself, or what the word has built so far.  Red is
  // only what keeps the word out of the language; s-bold and s-hot are what matters
  const W = 17;                                                      // the width of a letter
  const T = (x, y, t, c = '') => '<text class="s-t ' + c + '" x="' + r1(x) + '" y="' + r1(y) + '">' + esc(t) + '</text>';
  const P2 = (d, c) => '<path class="' + c + '" d="' + d + '"/>';
  const wrap = (svg, x1, y1, x2, y2) => ({ w: Math.ceil(x2 - x1), h: Math.ceil(y2 - y1), svg: '<svg class="sketch" viewBox="' + r1(x1) + ' ' + r1(y1) + ' ' + Math.ceil(x2 - x1) + ' ' + Math.ceil(y2 - y1) + '" width="' + Math.ceil(x2 - x1) + '" height="' + Math.ceil(y2 - y1) + '" role="img" aria-label="sketch of the word">' + svg + '</svg>' });
  // a word: arcs [i, j, class], boxes [i, j, class], hot: the bold letters, bad: the red ones; from the letter `dead` on, the automaton is dead
  function wordRow(texts, { arcs = [], boxes = [], hot = new Set(), bad = new Set(), dead = -1, open = [] } = {}) {
    const xs = []; let x = 0;
    for (const t of texts) { const w = Math.max(W, len(t) * 8.2 + 7); xs.push(x + w / 2); x += w; }
    let svg = '', up = 0;
    const high = d => Math.min(44, 9 + 0.23 * d);
    for (const [i, j, c = ''] of boxes) svg += '<rect class="s-box ' + c + '" x="' + r1(xs[i] - (texts[i].length * 8.2 + 7) / 2 - 0.5) + '" y="-14" width="' + r1(xs[j] - xs[i] + ((texts[i].length + texts[j].length) * 8.2 + 14) / 2 + 1) + '" height="20" rx="4"/>';
    for (const [i, j, c = ''] of arcs) { const d = xs[j] - xs[i], h = high(d); up = Math.max(up, h); svg += P2('M' + r1(xs[i]) + ' -15C' + r1(xs[i] + d * 0.18) + ' ' + r1(-15 - h * 1.33) + ' ' + r1(xs[j] - d * 0.18) + ' ' + r1(-15 - h * 1.33) + ' ' + r1(xs[j]) + ' -15', 's-arc ' + c); }
    for (const i of open) { up = Math.max(up, 14); svg += P2('M' + r1(xs[i]) + ' -15q3 -12 14 -14', 's-arc s-open'); }
    texts.forEach((t, i) => { svg += T(xs[i], 0, t, (bad.has(i) ? 's-bad ' : hot.has(i) ? 's-hot ' : '') + (dead >= 0 && i >= dead ? 's-dead' : '')); });
    if (!texts.length) svg += T(8, 0, 'ε', 's-dim');
    return { svg, w: Math.max(16, x), up: 16 + up, xs };
  }
  const car = (x, y, t, c = '') => '<g class="s-car ' + c + '"><rect x="' + r1(x - 13) + '" y="' + r1(y - 19) + '" width="26" height="15" rx="4"/><circle cx="' + r1(x - 7) + '" cy="' + r1(y - 3) + '" r="2.6"/><circle cx="' + r1(x + 7) + '" cy="' + r1(y - 3) + '" r="2.6"/>' + T(x, y - 7.5, t) + '</g>';
  const hat = (x, y, t, c = '') => '<g class="s-hat ' + c + '"><rect x="' + r1(x - 8) + '" y="' + r1(y - 15) + '" width="16" height="15" rx="2.5"/><path d="M' + r1(x - 14) + ' ' + r1(y) + 'h28"/>' + T(x, y - 3.5, t) + '</g>';
  const flecha = (x1, y1, x2, y2, c = '') => line(x1, y1, x2, y2, 'd-e ' + c) + head([x1, y1], [x2, y2]);
  const ringOf = (n, r) => Array.from({ length: n }, (_, i) => [r * Math.cos(2 * Math.PI * i / n - Math.PI / 2), r * Math.sin(2 * Math.PI * i / n - Math.PI / 2)]);
  const letterPairs = l => { const o = {}, r = []; l.forEach((a, i) => { if (a in o) { r.push([o[a], i]); delete o[a]; } else o[a] = i; }); return { r, open: Object.values(o) }; };
  // a graph on a ring: edges [a, b, class], faces [a, b, c], hot: the vertices that matter
  function ring(edges, { faces = [], hot = [], at = null } = {}) {
    const vs = [...new Set([...faces.flat(), ...edges.flatMap(e => [e[0], e[1]]), ...(at ? [at] : [])])].sort(), n = vs.length;
    if (!n) return wrap(T(0, 0, '∅', 's-dim'), -14, -16, 14, 8);
    const P = new Map(vs.map((v, i) => [v, (n === 1 ? [[0, 0]] : n === 2 ? [[-26, 0], [26, 0]] : ringOf(n, n < 4 ? 30 : Math.max(36, 4.5 * n)))[i]])), by = new Map(); let svg = '';
    for (const f of faces) svg += P2('M' + f.map(v => P.get(v).map(r1).join(' ')).join('L') + 'Z', 's-face');
    edges.forEach(([a, b, c = '']) => {
      if (a === b) {   // a loop, away from the middle
        const [x, y] = P.get(a), t = n === 1 ? -Math.PI / 2 : Math.atan2(y, x), q = s => r1(x + 40 * Math.cos(t + s)) + ' ' + r1(y + 40 * Math.sin(t + s));
        svg += P2('M' + r1(x) + ' ' + r1(y) + 'C' + q(-0.6) + ' ' + q(0.6) + ' ' + r1(x) + ' ' + r1(y), 's-edge ' + c); return;
      }
      const k = [a, b].sort().join(), m = by.get(k) || 0; by.set(k, m + 1);
      const [p, q] = k.split(',').map(v => P.get(v)), all = edges.filter(e => [e[0], e[1]].sort().join() === k).length, d = Math.hypot(q[0] - p[0], q[1] - p[1]), w = (m - (all - 1) / 2) * 22;
      svg += P2('M' + p.map(r1).join(' ') + 'Q' + r1((p[0] + q[0]) / 2 - w * (q[1] - p[1]) / d) + ' ' + r1((p[1] + q[1]) / 2 + w * (q[0] - p[0]) / d) + ' ' + q.map(r1).join(' '), 's-edge ' + c);
    });
    for (const [v, [x, y]] of P) svg += '<circle class="s-node' + (hot.includes(v) ? ' s-own' : '') + '" cx="' + r1(x) + '" cy="' + r1(y) + '" r="9"/>' + T(x, y + 4, v, hot.includes(v) ? 's-hot' : '');
    const xs = [...P.values()].map(p => p[0]), ys = [...P.values()].map(p => p[1]);
    const m = edges.some(e => e[0] === e[1]) ? 27 : 13; return wrap(svg, Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m);
  }
  const row = r => wrap(r.svg, -3, -r.up - 2, r.w + 3, 8);
  function sketch(id, good, k, word, run) {
    const l = word.map(x => x.t[0]), dead = run ? run.dead : -1, has = i => dead < 0 || i < dead;   // the letters before the automaton dies
    const last = run && run.states ? run.states.filter(Boolean).pop() : null, set = (f) => new Set(l.map((_, i) => i).filter(f));
    switch (id) {
      case 'ends': {
        const n = l.length - 1, j = good ? n : l.indexOf(l[0], 1);
        return row(wordRow(l, { arcs: n > 0 && j > 0 && l[0] === l[j] ? [[0, j]] : [], hot: n >= 0 ? new Set(good ? [0, n] : [0]) : new Set() }));
      }
      case 'hats': {
        const all = [...new Set([...l, 'a', 'b', 'c'])].sort(), hooks = all.slice(0, 6), on = new Map(all.map(a => [a, a])); let hand = '*';   // (six hooks are drawn)
        for (const a of l) { const h = on.get(a); on.set(a, hand); hand = h; }
        let svg = line(-18, 0, hooks.length * 36 - 18, 0, 's-rail');
        hooks.forEach((a, i) => { const h = on.get(a), x = i * 36; svg += line(x, 0, x, 7, 's-rail') + T(x, -5, a, 's-dim') + hat(x, 25, h, h === '*' ? 's-own' : good ? (h === a ? 's-ok' : '') : 's-ok'); });
        svg += T(-4, 57, 'hand', 's-dim') + hat(36, 60, hand, hand === '*' ? 's-own' : good ? '' : 's-ok');
        return wrap(svg, -22, -18, hooks.length * 36 - 14, 66);
      }
      case 'crossings': {
        const { r, open } = letterPairs(l), hot = new Set();
        r.forEach((p, i) => r.forEach((q, j) => { if (p[0] < q[0] && q[0] < p[1] && (good ? p[1] < q[1] : q[1] < p[1])) { hot.add(i); hot.add(j); } }));
        return row(wordRow(l, { arcs: r.map((p, i) => [...p, hot.has(i) ? 's-bold' : '']), open, dead }));
      }
      case 'tunnel': {
        const q = last || [], n = Math.max(k, 1), w = n * 32 + 8; let svg = '<rect class="s-fill" x="0" y="-26" width="' + w + '" height="26"/>' + line(0, -26, w, -26, 's-wall') + line(-26, 0, good ? w + 26 : w, 0, 's-rail') + (good ? '' : line(w, -26, w, 0, 's-wall'));
        q.forEach((a, i) => { svg += car(w - 20 - i * 32, 0, a); });
        svg += good ? flecha(-26, -13, -4, -13) + flecha(w + 4, -13, w + 26, -13) : flecha(-26, -18, -4, -18) + flecha(-4, -8, -26, -8);
        return wrap(svg, -30, -30, w + (good ? 30 : 6), 4);
      }
      case 'cache': {
        // the misses are bold; below, the pages in the cache, the most recent one first
        let c = []; const miss = new Set();
        l.forEach((a, i) => { if (!c.includes(a)) { miss.add(i); if (c.length === k) c = good ? c.slice(0, -1) : c.slice(1); } c = [a, ...c.filter(x => x !== a)]; });
        const r = wordRow(l, { hot: miss }), go = good ? k - 1 : 0; let svg = '';
        for (let i = 0; i < k; i++) { const x = 13 + i * 26, out = i === go && c.length === k; svg += '<rect class="s-slot' + (out ? ' s-out' : '') + '" x="' + (x - 13) + '" y="16" width="26" height="24"/>' + (c[i] ? T(x, 32, c[i]) : ''); }
        return wrap(r.svg + svg, -3, -18, Math.max(r.w, k * 26) + 3, 44);
      }
      case 'lead': {
        // the factor in which a letter (for the twin: the first letter) is the most ahead
        let best = [0, 0, -1];
        for (let i = 0; i < l.length; i++) for (let j = i; j < l.length; j++) for (const a of good ? [l[i]] : [l[0]]) { const n = l.slice(i, j + 1).reduce((s, x) => s + (x === a ? 1 : -1), 0); if (n > best[2]) best = [i, j, n, a]; }
        return row(wordRow(l, { boxes: l.length ? [[best[0], best[1], best[2] > k ? 's-red' : '']] : [], hot: set(i => l.length && l[i] === best[3] && i >= best[0] && i <= best[1]), dead }));
      }
      case 'majority': {
        if (!good) return row(wordRow(l, { hot: set(i => l[i] === l[0]) }));
        const wait = [], arcs = []; l.forEach((a, i) => { const j = wait.findIndex(x => l[x] !== a); if (j < 0) wait.push(i); else arcs.push([wait.splice(j, 1)[0], i]); });
        return row(wordRow(l, { arcs, hot: new Set(wait), dead }));
      }
      case 'pieces': {
        if (!good) { const f = [...new Set(l)].slice(0, k); return row(wordRow(l, { hot: set(i => !f.includes(l[i])) })); }
        const boxes = []; let at = 0;
        l.forEach((_, i) => { if (new Set(l.slice(at, i + 1)).size > k) { boxes.push([at, i - 1]); at = i; } });
        if (l.length) boxes.push([at, l.length - 1]);
        return row(wordRow(l, { boxes }));
      }
      case 'cancel': {
        const st = [], arcs = []; l.forEach((a, i) => { if (st.length && l[st[st.length - 1]] === a) arcs.push([st.pop(), i]); else st.push(i); });
        return row(wordRow(l, { arcs: arcs.map(([i, j]) => [i, j, !good && i === 0 ? 's-bold' : '']), hot: new Set(good ? st : l.length ? [0] : []), dead }));
      }
      case 'meeting': {
        if (!good) { const seen = {}, arcs = []; l.forEach((a, i) => { if (a in seen) arcs.push([seen[a], i, 's-red']); seen[a] = i; }); return row(wordRow(l, { arcs })); }
        const E = new Map(); l.slice(1).forEach((b, i) => E.set([l[i], b].sort().join(), [l[i], b]));   // (aa is a loop)
        return ring([...E.values()], { at: l[l.length - 1] || null, hot: l.slice(-1) });
      }
      case 'klin': {
        const n = l.length - 1, dd = []; for (let i = 0; i < n; i++) if (l[i] === l[i + 1]) dd.push(i);
        const i = good ? dd[dd.length - 1] : dd.find(i => i > 0 && i + 1 < n && l[i - 1] === l[n]), ok = i > 0 && i + 1 < n && l[i - 1] === l[n];
        return row(wordRow(l, { boxes: i === undefined ? [] : [[i, i + 1]], arcs: ok ? [[i - 1, n, 's-bold']] : [], hot: new Set(n >= 0 ? [n] : []) }));
      }
      case 'stutters': {
        if (!good) return row(wordRow(l, { bad: set(i => i && l[i] === l[0]), dead }));
        // w, D(w), D²(w), …: each letter of D(w) stands below the one that it comes from
        let now = l.map((a, i) => i), svg = '', y = 0; const x = i => i * W + W / 2;
        for (let j = 0; j <= k && (now.length || !j); j++) { const next = now.filter((i, m) => m && l[now[m - 1]] === l[i]); for (const i of now) svg += T(x(i), y, l[i], (j === k ? 's-hot ' : next.includes(i) ? 's-hot' : '')); now = next; y += 19; }
        if (!l.length) svg = T(8, 0, 'ε', 's-dim');
        return wrap(svg, -3, -15, Math.max(16, l.length * W) + 3, y - 10);
      }
      case 'lambda': {
        const sc = [], arcs = [], bad = new Set(); word.forEach((x, i) => { if (x.l === 0) { if (!good && sc.some(y => y.a === x.t[0])) bad.add(i); sc.push({ a: x.t[0], i }); } else if (x.l === 2) sc.push({ a: '(', i }); else if (x.l === 3) { while (sc.length && sc.pop().a !== '('); } else { const b = sc.slice().reverse().find(y => y.a === x.t[0]); if (b) arcs.push([b.i, i]); } });
        return row(wordRow(word.map(x => ['λ' + x.t[0], x.t[0], '(', ')'][x.l]), { arcs, bad, dead }));
      }
      case 'surfaces': {
        const free = new Map(); word.forEach(x => { for (const e of [[0, 1], [0, 2], [1, 2]]) { const a = [x.t[e[0]], x.t[e[1]]].sort(), q = a.join(); if (free.get(q)) free.set(q, null); else free.set(q, a); } });
        return ring([...free].map(([q, a]) => [...q.split(','), a ? 's-red' : 's-dimmed']), { faces: word.map(x => x.t) });
      }
      case 'networks': return ring((last || []).map(e => [...e]));
      case 'grid': {
        // the axes: the letters in the order in which they come, a and b for want of others
        const ax = [...new Set(l)]; for (const a of 'ab') if (ax.length < 2 && !ax.includes(a)) ax.push(a);
        const U = 17, dir = a => [[1, 0], [0, -1], [-0.6, 0.5], [0.6, 0.5], [-0.7, -0.4], [0.7, -0.4]][ax.indexOf(a) % 6], pts = [[0, 0]];
        word.forEach(x => { const d = dir(x.t[0]), p = pts[pts.length - 1], s = x.l ? -1 : 1; pts.push([p[0] + s * d[0], p[1] + s * d[1]]); });
        const m = k + 1; let svg = ''; for (let i = -m; i <= m; i++) svg += line(i * U, -m * U, i * U, m * U, 's-grid') + line(-m * U, i * U, m * U, i * U, 's-grid');
        svg += good ? P2('M' + k * U + ' 0L0 ' + -k * U + 'L' + -k * U + ' 0L0 ' + k * U + 'Z', 's-ball') : '<circle class="s-ball" r="' + k * U + '"/>';
        const p = pts.slice(0, dead < 0 ? undefined : dead + 2), e = p[p.length - 1], out = dead < 0 ? '' : ' s-red', path = q => 'M' + q.map(x => r1(x[0] * U) + ' ' + r1(x[1] * U)).join('L');   // (the step out of the ball, also where the picture cannot show it: with three axes)
        svg += P2(path(p), 's-walk') + (out ? P2(path(p.slice(-2)), 's-walk s-red') : '') + '<circle class="s-dot" r="2.5"/><circle class="s-here' + out + '" cx="' + r1(e[0] * U) + '" cy="' + r1(e[1] * U) + '" r="4"/>';
        svg += T(m * U + 8, 4, ax[0], 's-dim') + T(0, -m * U - 4, ax[1], 's-dim');
        return wrap(svg, -m * U - 3, -m * U - 16, m * U + 16, m * U + 3);
      }
      case 'taxis': {
        const [, pl] = last || [[], []], all = [...new Set([...word.flatMap(x => x.t)])].sort(); let svg = '', x = 0;
        if (!all.length) return wrap(T(0, 0, '∅', 's-dim'), -14, -16, 14, 8);
        for (const a of all) { const q = (pl.find(p => p[0] === a) || [a, []])[1], w = Math.max(1, q.length) * 30 + 6; svg += line(x, 0, x + w, 0, 's-rail') + T(x + w / 2, 14, a, 's-dim'); q.forEach((t, i) => { svg += car(x + 18 + i * 30, 0, String(t + 1), i === (good ? q.length - 1 : 0) && q.length > 1 ? 's-next' : ''); }); x += w + 12; }
        return wrap(svg, -4, -24, x - 8, 19);
      }
      case 'covers': {
        const E = new Map(word.map(x => [x.t.slice().sort().join(), x.t]));
        if (good) return ring([...E.values()], { hot: last && last[0] && dead < 0 ? last[0] : [] });
        const es = [...E.values()]; return ring(es.map(e => [...e, word.filter(x => x.t.some(a => e.includes(a))).length > 1 ? 's-red' : '']));
      }
    }
    return null;
  }
  return { WIDE, fits, around, dofa, pair, changes, sketch };
})();
if (typeof module !== 'undefined') module.exports = Draw;
