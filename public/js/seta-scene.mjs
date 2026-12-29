// SETA XXII · Memento Design Studio. The layout and the two renderers
// consume the same interpolated paths, with no external texture requests.
import {apertures, labels, slugs, corner, palettes} from './seta-forms.mjs';
import {typeface} from './seta-glyphs.mjs';
import {shaders} from './seta-shaders.mjs';

const flow = [
  [.12,.18,.09,.16], [.79,-.67,.76,-.88], [-.65,.96,-.66,.73],
  [.83,.23,-.52,.88], [-.5,-1,.78,-.31]
];
const moods=palettes.map((stops,i)=>[...stops,flow[i]]);

const { sin, cos, PI, hypot, floor, min, max, abs, round, sqrt, tanh, exp } = Math;
const circle = (x, y, r) => Array.from({ length: 48 }, (_, i) => [x + r * cos(PI * i / 24), y + r * sin(PI * i / 24)]);
function fillet(ring, amount) {
  let out = [], len = ring.length;
  for (let i = 0; i < len; i++) {
    let [x, y] = ring[i], p = ring[(i + len - 1) % len], q = ring[(i + 1) % len], towards = ([a2, b2]) => {
      let k = Math.min(0.48, amount / hypot(a2 - x, b2 - y));
      return [k * (a2 - x), k * (b2 - y)];
    }, [a, b] = towards(p), [c, d] = towards(q);
    for (let j = 0; j <= 5; j++) {
      let u = j / 5;
      out.push([x + (1 - u) ** 2 * a + u * u * c, y + (1 - u) ** 2 * b + u * u * d]);
    }
  }
  return out;
}
const sparkle = (x, y, r) => Array.from({ length: 96 }, (_, i) => {
  let a = PI * 0.5 * floor(i / 24), t = i % 24 / 24, u = r * ((1 - t) ** 1.85 * 0.94 + 0.06 * (1 - t)), v = r * (t ** 1.85 * 0.94 + 0.06 * t);
  return [x + u * cos(a) - v * sin(a), y + u * sin(a) + v * cos(a)];
}), cut = (ring) => fillet(ring, 0.012), icons = [
  // Give the shared sharp-edged mark only the original XV micro bevel.
  apertures[0].map(ring => [fillet(ring, 0.009)]),
  [
    [cut([[-0.634, -0.633], [-0.634, 0.632], [-0.169, 0.632], [-0.169, -0.633]]), circle(-0.401, -0.392, 0.083)],
    [cut([[-0.061, 0.204], [0.319, 0.584], [0.633, 0.271], [-0.061, -0.423]])],
    [cut([[0.281, -0.232], [0.664, -0.232], [0.664, -0.633], [-0.118, -0.633]])]
  ],
  [
    [cut([[-0.706, -0.334], [-0.706, 0.547], [-0.214, 0.547], [-0.043, 0.39], [0.58, 0.39], [0.58, 0.236], [-0.51, 0.236]])],
    [cut([[-0.658, -0.54], [-0.441, 0.122], [0.748, 0.122], [0.534, -0.54]])]
  ],
  [
    [
      cut([[-0.753, 0.226], [-0.487, 0.564], [0.487, 0.564], [0.753, 0.226], [0, -0.653]]),
      cut([[-0.504, 0.264], [-0.395, 0.416], [-0.183, 0.416], [-0.269, 0.264]]),
      cut([[0.504, 0.264], [0.395, 0.416], [0.183, 0.416], [0.269, 0.264]]),
      cut([[-0.109, 0.264], [0, 0.432], [0.109, 0.264]]),
      cut([[-0.504, 0.12], [-0.284, 0.12], [-0.143, -0.326]]),
      cut([[-0.134, 0.12], [0.134, 0.12], [0, -0.315]]),
      cut([[0.504, 0.12], [0.284, 0.12], [0.143, -0.326]])
    ]
  ],
  [[sparkle(-0.121, -0.086, 0.626)], [sparkle(0.455, 0.47, 0.282)]]
];

// Pair contours and advance their edges through the transition.
const CAP = typeface.cap, TRACK = -0.021, clamp = (x, a = 0, b = 1) => max(a, min(b, x)), smoother = (x) => (x = clamp(x), x * x * x * (x * (6 * x - 15) + 10));
function signedArea(r) {
  let a = 0;
  for (let i = 0, n = r.length; i < n; i++) {
    let [x, y] = r[i], [u, v] = r[(i + 1) % n];
    a += x * v - u * y;
  }
  return a / 2;
}
const ccw = (r) => signedArea(r) < 0 ? r.slice().reverse() : r;
function bounds(r) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let [x, y] of r)
    x0 = min(x0, x), x1 = max(x1, x), y0 = min(y0, y), y1 = max(y1, y);
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
}
function centroid(r) {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0, n = r.length; i < n; i++) {
    let [x, y] = r[i], [u, v] = r[(i + 1) % n], k = x * v - u * y;
    a += k, cx += (x + u) * k, cy += (y + v) * k;
  }
  return abs(a) < 1e-9 ? [bounds(r).cx, bounds(r).cy] : [cx / (3 * a), cy / (3 * a)];
}
function inside(r, x, y) {
  let c = !1;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    let [a, b] = r[i], [u, v] = r[j];
    b > y != v > y && x < (u - a) * (y - b) / (v - b) + a && (c = !c);
  }
  return c;
}
function piece(outer, holes = []) {
  return outer = ccw(outer), { outer, holes: holes.map(ccw), box: bounds(outer), mid: centroid(outer) };
}
const letterCache = new Map();
function letter(c) {
  if (letterCache.has(c)) return letterCache.get(c);
  let rings = typeface.glyphs[c].map((flat) => {
    let r = [];
    for (let i = 0; i < flat.length; i += 2) r.push([flat[i], flat[i + 1]]);
    return r;
  });
  // Set the rounded glyphs on the same contact plane as the flat stems.
  const metrics=bounds(rings.flat());
  const scaleY=(min(CAP,metrics.y1))/(metrics.y1-metrics.y0);
  // The bowls of u, d and a overshoot the baseline. Seat their flat
  // stems on the mirror too, with a tiny overlap for antialiasing.
  const drop='uda'.includes(c) ? -metrics.y0*scaleY+.001 : /[SoceUs]/.test(c) ? .005 : 0;
  for(const ring of rings)for(const pt of ring)pt[1]=(pt[1]-metrics.y0)*scaleY-drop;
  let outers = rings.filter((r) => signedArea(r) > 0), holes = rings.filter((r) => signedArea(r) < 0), pieces = outers.map((o) => piece(o, holes.filter((h) => inside(o, ...h[0])))), box = bounds(outers.flat()), print = new Uint8Array(252);
  for (let j = 0; j < 18; j++) for (let i = 0; i < 14; i++) {
    let x = box.cx + (i - 6.5) * 0.052, y = -0.2 + (j + 0.5) * 0.054, k = 0;
    for (let r of rings) inside(r, x, y) && (k ^= 1);
    print[j * 14 + i] = k;
  }
  let out = { c, pieces, box, print };
  return letterCache.set(c, out), out;
}
const wordCache = new Map();
function word(text) {
  if (wordCache.has(text)) return wordCache.get(text);
  let xs = typeface.words[text], letters = [...text].map((c, i) => ({ ...letter(c), x: xs[i] + i * TRACK })), left = letters[0].x + letters[0].box.x0, end = letters.at(-1), right = end.x + end.box.x1, mid = (left + right) / 2;
  for (let l of letters)
    l.x -= mid, l.at = l.x + l.box.cx;
  let out = { text, letters, width: right - left };
  return wordCache.set(text, out), out;
}
const symbols = icons.map((parts) => parts.map(([outer, ...holes]) => piece(outer, holes))), M = 88;
function profile(ring) {
  let n = ring.length, len = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) len[i + 1] = len[i] + hypot(ring[(i + 1) % n][0] - ring[i][0], ring[(i + 1) % n][1] - ring[i][1]);
  let L = len[n], u = Array.from(len, (l) => l / L), at = (t) => {
    t -= Math.floor(t);
    let lo = 0, hi = n;
    for (; hi - lo > 1; ) {
      let m = lo + hi >> 1;
      u[m] <= t ? lo = m : hi = m;
    }
    let k = (t - u[lo]) / (u[hi] - u[lo] || 1), a = ring[lo], b = ring[hi % n];
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  }, corners = [];
  for (let i = 0; i < n; i++) {
    let p = ring[(i + n - 1) % n], q = ring[i], r = ring[(i + 1) % n], a = Math.atan2(q[1] - p[1], q[0] - p[0]), d = Math.atan2(r[1] - q[1], r[0] - q[0]) - a;
    d -= 2 * PI * round(d / (2 * PI)), abs(d) > 0.6 && corners.push({ u: u[i], turn: d });
  }
  let box = bounds(ring), pts = [], tan = [], bend = [];
  for (let i = 0; i < M; i++) {
    pts.push(at(i / M));
    let a = at((i - 0.7) / M), b = at((i + 0.7) / M);
    tan.push(Math.atan2(b[1] - a[1], b[0] - a[0]));
  }
  for (let i = 0; i < M; i++) {
    let d = tan[(i + 1) % M] - tan[(i + M - 1) % M];
    bend.push(d - 2 * PI * round(d / (2 * PI)));
  }
  return { ring, u, at, corners, box, pts, tan, bend, length: L };
}
const profiles = new WeakMap(), profiled = (r) => (profiles.has(r) || profiles.set(r, profile(r)), profiles.get(r)), STEPS = [[1, 1], [1, 2], [2, 1], [2, 3], [3, 2], [1, 3], [3, 1]];
function correspond(A, B) {
  if (A === B) return A.map((p) => [p[0], p[1], p[0], p[1], p[0], p[1], p[0], p[1]]);
  let a = profiled(A), b = profiled(B), wx = (a.box.w + b.box.w) / 2, wy = (a.box.h + b.box.h) / 2, unit = max(wx, wy), nrm = (p, q) => q.pts.map(([x, y]) => [(x - q.box.cx) / (q.box.w || 1) * wx / unit, (y - q.box.cy) / (q.box.h || 1) * wy / unit]), pa = nrm(A, a), pb = nrm(B, b), cost = new Float64Array(M * M);
  for (let i2 = 0; i2 < M; i2++) for (let j2 = 0; j2 < M; j2++) {
    let dx = pa[i2][0] - pb[j2][0], dy = pa[i2][1] - pb[j2][1], dk = a.bend[i2] - b.bend[j2];
    cost[i2 * M + j2] = 5.2 * (dx * dx + dy * dy) + 0.34 * (1 - Math.cos(a.tan[i2] - b.tan[j2])) + 0.05 * dk * dk;
  }
  let starts = Array.from({ length: M }, (_, s) => {
    let c = 0;
    for (let i2 = 0; i2 < M; i2 += 2) c += cost[i2 * M + (i2 + s) % M];
    return [c, s];
  }).sort((x, y) => x[0] - y[0]), picked = [];
  for (let [, s] of starts)
    if (picked.every((q) => {
      let d = abs(q - s);
      return min(d, M - d) > 3;
    }) && picked.push(s), picked.length === 6) break;
  let best = null, D = new Float64Array((M + 1) * (M + 1)), from = new Int8Array((M + 1) * (M + 1)), W = M + 1, band = round(M * 0.3);
  for (let s of picked) {
    D.fill(1e9), D[0] = 0;
    for (let i2 = 1; i2 <= M; i2++) for (let j2 = max(1, i2 - band); j2 <= min(M, i2 + band); j2++) {
      let v = 1e9, k = 0, c = cost[i2 % M * M + (j2 + s) % M];
      for (let q = 0; q < STEPS.length; q++) {
        let [di, dj] = STEPS[q];
        if (di > i2 || dj > j2) continue;
        let w = D[(i2 - di) * W + j2 - dj] + c * (di + dj) / 2 + (di === dj ? 0 : 0.045 * abs(di - dj));
        w < v && (v = w, k = q);
      }
      D[i2 * W + j2] = v, from[i2 * W + j2] = k;
    }
    let total = D[M * W + M];
    (!best || total < best.total) && (best = { total, s, from: from.slice() });
  }
  let i = M, j = M, knots = [];
  for (; i > 0 || j > 0; ) {
    knots.push([i / M, (j + best.s) / M]);
    let [di, dj] = STEPS[best.from[i * W + j]];
    if (i -= di, j -= dj, i < 0 || j < 0) break;
  }
  knots.push([0, best.s / M]), knots.reverse();
  let map = (ks, x, a0, b0) => {
    let lo = 0, hi = ks.length - 1;
    for (; hi - lo > 1; ) {
      let m = lo + hi >> 1;
      ks[m][a0] <= x ? lo = m : hi = m;
    }
    let d = ks[hi][a0] - ks[lo][a0];
    return ks[lo][b0] + (d > 1e-9 ? (x - ks[lo][a0]) / d : 0) * (ks[hi][b0] - ks[lo][b0]);
  };
  {
    let off = Array.from({ length: 72 }, (_, k) => map(knots, k / 72, 0, 1) - k / 72);
    for (let pass = 0; pass < 3; pass++) off = off.map((_, k) => (off[(k + 72 - 2) % 72] + off[(k + 2) % 72] + 4 * (off[(k + 72 - 1) % 72] + off[(k + 1) % 72]) + 6 * off[k]) / 16);
    knots = Array.from({ length: 73 }, (_, k) => [k / 72, k / 72 + off[k % 72]]);
  }
  let v0 = knots[0][1], pins = [], taken = new Set();
  for (let c of a.corners) {
    let v = map(knots, c.u, 0, 1), hit = null, gap = 3.4 / M;
    for (let d of b.corners) {
      if (d.turn * c.turn < 0 || taken.has(d)) continue;
      let w = d.u;
      w += Math.ceil(v0 - w - 1e-9);
      for (let q of [w, w + 1]) q <= v0 + 1 && abs(q - v) < gap && (gap = abs(q - v), hit = [c.u, q, d]);
    }
    hit && (!pins.length || hit[1] > pins.at(-1)[1] + 1e-4) && (taken.add(hit[2]), pins.push(hit));
  }
  if (pins.length) {
    let e = 2.2 / M;
    knots = knots.filter(([x, y2], n) => n === 0 || n === knots.length - 1 ? !0 : pins.every((p) => abs(p[0] - x) > e && abs(p[1] - y2) > e && (x - p[0]) * (y2 - p[1]) > 0));
    let inner = pins.filter((p) => p[0] > 1e-6 && p[0] < 1 - 1e-6 && p[1] > v0 + 1e-6 && p[1] < v0 + 1 - 1e-6);
    knots = knots.concat(inner.map((p) => [p[0], p[1]])).sort((x, y2) => x[0] - y2[0]);
    let y = -1e9;
    knots = knots.filter((k) => k[1] > y ? (y = k[1], !0) : !1), knots.at(-1)[0] < 1 && knots.push([1, v0 + 1]);
  }
  let merged = [];
  for (let n = 0; n < A.length; n++) merged.push([a.u[n], map(knots, a.u[n], 0, 1), A[n], null]);
  for (let n = 0; n < B.length; n++) {
    let v = b.u[n];
    v += Math.ceil(v0 - v - 1e-9), v >= v0 + 1 && (v -= 1), merged.push([map(knots, v, 1, 0), v, null, B[n]]);
  }
  let extra = round(clamp((a.length + b.length) * 14, 22, 60));
  for (let n = 0; n < extra; n++) {
    let u = (n + 0.5) / extra;
    merged.push([u, map(knots, u, 0, 1), null, null]);
  }
  merged.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  let out = [];
  for (let [u, v, p, q] of merged) {
    let s = p || a.at(u), t = q || b.at(v), last = out.at(-1);
    last && hypot(last[0] - s[0], last[1] - s[1]) < 1e-5 && hypot(last[2] - t[0], last[3] - t[1]) < 1e-5 || out.push([s[0], s[1], t[0], t[1], 0, 0, 0, 0, (u + v - v0) / 2]);
  }
  return relax(out, unit * 0.105 / ((a.length + b.length) / 2));
}
function relax(rows, sigma) {
  let n = rows.length, w = rows.map((r, i) => {
    let p = rows[(i + n - 1) % n][8], q = rows[(i + 1) % n][8];
    return max(1e-6, ((q - p) % 1 + 1) % 1 / 2);
  });
  for (let i = 0; i < n; i++) {
    let sum = [0, 0, 0, 0], total = 0;
    for (let j = 0; j < n; j++) {
      let d = rows[j][8] - rows[i][8];
      if (d -= round(d), abs(d) > 3.2 * sigma) continue;
      let k = w[j] * Math.exp(-d * d / (2 * sigma * sigma));
      total += k;
      for (let c = 0; c < 4; c++) sum[c] += k * rows[j][c];
    }
    for (let c = 0; c < 4; c++) rows[i][4 + c] = total ? sum[c] / total : rows[i][c];
  }
  return rows;
}
const collapse = (ring) => {
  let [x, y] = centroid(ring);
  return ring.map((p) => [p[0], p[1], x, y, p[0], p[1], x, y]);
}, flip = (rows) => rows.map(([a, b, c, d]) => [c, d, a, b, c, d, a, b]);
function pairPieces(a, b) {
  if (a === b) return { rings: [a.outer, ...a.holes].map((r) => ({ rows: correspond(r, r), born: 0 })) };
  let rings = [{ rows: correspond(a.outer, b.outer), born: 0 }], left = a.holes.map((r) => [r, centroid(r)]), right = b.holes.map((r) => [r, centroid(r)]);
  for (; left.length && right.length; ) {
    let hit = [0, 0, 1e9];
    left.forEach(([, p], i) => right.forEach(([, q], j) => {
      let d = hypot((p[0] - a.box.cx) / a.box.w - (q[0] - b.box.cx) / b.box.w, (p[1] - a.box.cy) / a.box.h - (q[1] - b.box.cy) / b.box.h);
      d < hit[2] && (hit = [i, j, d]);
    })), rings.push({ rows: correspond(left[hit[0]][0], right[hit[1]][0]), born: 0 }), left.splice(hit[0], 1), right.splice(hit[1], 1);
  }
  for (let [r] of left) rings.push({ rows: collapse(r), born: -1 });
  for (let [r] of right) rings.push({ rows: flip(collapse(r)), born: 1 });
  return { rings };
}
function assign(as, bs) {
  if (as.length < bs.length) return assign(bs, as).map(([b, a]) => [a, b]);
  let best = null, n = as.length, m = bs.length, pick = new Array(n), score = (a, b) => hypot(a.mid[0] - b.mid[0], a.mid[1] - b.mid[1]) + 0.35 * abs(a.box.w - b.box.w) + 0.35 * abs(a.box.h - b.box.h);
  return (function go(i, sum) {
    if (!(best && sum >= best.sum)) {
      if (i === n) {
        new Set(pick).size === m && (best = { sum, pick: pick.slice() });
        return;
      }
      for (let j = 0; j < m; j++)
        pick[i] = j, go(i + 1, sum + score(as[i], bs[j]));
    }
  })(0, 0), as.map((a, i) => [a, bs[best.pick[i]]]);
}
const pairCache = new Map();
function pairLetters(a, b) {
  let key = a.c + b.c;
  return pairCache.has(key) || pairCache.set(key, assign(a.pieces, b.pieces).map(([p, q]) => pairPieces(p, q))), pairCache.get(key);
}
function unlike(a, b) {
  if (a.c === b.c) return -0.55;
  let i = 0, u = 0;
  for (let k = 0; k < a.print.length; k++)
    i += a.print[k] & b.print[k], u += a.print[k] | b.print[k];
  return 1 - i / u;
}
function alignWords(A, B) {
  let n = A.letters.length, m = B.letters.length, W = m + 1, D = new Float64Array((n + 1) * W).fill(1e9), how = new Int8Array((n + 1) * W);
  D[0] = 0;
  let c = (i2, j2) => unlike(A.letters[i2], B.letters[j2]) + 0.42 * abs(A.letters[i2].at - B.letters[j2].at);
  for (let i2 = 0; i2 <= n; i2++) for (let j2 = 0; j2 <= m; j2++) {
    if (!i2 && !j2) continue;
    let v = 1e9, k = 0;
    if (i2 && j2) {
      let w = D[(i2 - 1) * W + j2 - 1] + c(i2 - 1, j2 - 1);
      w < v && (v = w, k = 1);
    }
    if (i2 && j2 > 1) {
      let w = D[(i2 - 1) * W + j2 - 2] + 0.7 * (c(i2 - 1, j2 - 2) + c(i2 - 1, j2 - 1)) + 0.5;
      w < v && (v = w, k = 2);
    }
    if (i2 > 1 && j2) {
      let w = D[(i2 - 2) * W + j2 - 1] + 0.7 * (c(i2 - 2, j2 - 1) + c(i2 - 1, j2 - 1)) + 0.5;
      w < v && (v = w, k = 3);
    }
    D[i2 * W + j2] = v, how[i2 * W + j2] = k;
  }
  let out = [], i = n, j = m;
  for (; i > 0 && j > 0; ) {
    let k = how[i * W + j];
    k === 1 ? out.push([--i, --j]) : k === 2 ? (out.push([i - 1, j - 1], [i - 1, j - 2]), i--, j -= 2) : (out.push([i - 1, j - 1], [i - 2, j - 1]), i -= 2, j--);
  }
  return out.reverse();
}
const plans = new Map();
function planWord(a, b) {
  let key = a + ">" + b;
  if (plans.has(key)) return plans.get(key);
  let A = word(a), B = word(b), plan = [], pairs = a === b ? A.letters.map((_, i) => [i, i]) : alignWords(A, B), nl = new Map(), nr = new Map();
  for (let [i, j] of pairs)
    nl.set(i, (nl.get(i) || 0) + 1), nr.set(j, (nr.get(j) || 0) + 1);
  let span = max(A.width, B.width);
  for (let [i, j] of pairs) {
    let L = A.letters[i], R = B.letters[j];
    plan.push({
      i,
      j,
      from: L.x,
      to: R.x,
      wa: 1 / nl.get(i),
      wb: 1 / nr.get(j),
      same: L.c === R.c,
      lag: clamp(0.5 + (L.at + R.at) / 2 / span),
      pieces: pairLetters(L, R)
    });
  }
  return plans.set(key, plan), plan;
}
function planSymbol(a, b) {
  let key = a + "#" + b;
  if (plans.has(key)) return plans.get(key);
  let pairs = a === b ? symbols[a].map((p) => [p, p]) : assign(symbols[a], symbols[b]), left = pairs.map(([p]) => p), right = pairs.map(([, q]) => q), plan = pairs.map(([p, q], n) => ({
    from: 0,
    to: 0,
    same: p === q,
    lag: n / max(1, pairs.length - 1),
    wa: 1 / left.filter((x) => x === p).length,
    wb: 1 / right.filter((x) => x === q).length,
    pieces: [pairPieces(p, q)]
  }));
  return plans.set(key, plan), plan;
}
const LAG = 0.4, SPAN = 0.54, START = 0.03, localPhase = (lag, f, kind) => smoother(kind === "symbol" ? (f - 0.1 - 0.12 * lag) / 0.68 : (f - START - LAG * lag) / SPAN);
function thin(rows, kind) {
  let n = rows.length, tol = kind === "symbol" ? 26e-4 : 115e-5;
  if (n < 8) return rows;
  let views = rows.map((r) => [r[0], r[1], r[2], r[3], (r[0] + r[2]) / 2, (r[1] + r[3]) / 2, (r[4] + r[6]) / 2, (r[5] + r[7]) / 2]), off = (i, k, j) => {
    let worst = 0;
    for (let c = 0; c < 8; c += 2) {
      let a = views[i % n], b = views[j % n], p = views[k % n], dx = b[c] - a[c], dy = b[c + 1] - a[c + 1], t = clamp(((p[c] - a[c]) * dx + (p[c + 1] - a[c + 1]) * dy) / (dx * dx + dy * dy || 1));
      worst = max(worst, hypot(p[c] - a[c] - dx * t, p[c + 1] - a[c + 1] - dy * t));
    }
    return worst;
  }, keep = [0];
  for (let i = 0; i < n; ) {
    let j = i + 1;
    grow: for (; j < n && j - i < 24; ) {
      for (let k = i + 1; k <= j; k++) if (off(i, k, j + 1) > tol) break grow;
      j++;
    }
    j < n && keep.push(j), i = j;
  }
  return keep.map((k) => rows[k]);
}
function buildEdges(plan, f, kind, edges, fits = [[1, 0], [1, 0]]) {
  let [[ka, ya], [kb, yb]] = fits, list = [], n = 0, text = kind !== "symbol", reach = text ? 0.17 : 0.42;
  for (let item of plan) {
    let t = localPhase(item.lag, f, kind), arc = Math.sin(PI * t) ** 2, melt = item.same ? 0 : arc, soft = item.same ? 0 : 0.97 * Math.sin(PI * t) ** 0.55, xa = item.from * ka, dx = xa + (item.to * kb - xa) * t, dy = ya + (yb - ya) * t + (text && !item.same ? 0.018 * arc : 0), sa = ka * (1 - t), sb = kb * t, ss = sa + sb;
    for (let part of item.pieces) {
      let rings = [], bias = [], x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let ring of part.rings) {
        let { born } = ring, rows = f > 0 && f < 1 ? ring.lite ||= thin(ring.rows, kind) : ring.rows, c = born < 0 ? t : born > 0 ? 1 - t : 0;
        if (c > 0.9995) continue;
        let first = n, len = rows.length, px = 0, py = 0, fx = 0, fy = 0, have = !1;
        for (let k = 0; k <= len; k++) {
          let x, y;
          if (k < len) {
            let r = rows[k];
            x = r[0] * sa + r[2] * sb, y = r[1] * sa + r[3] * sb, soft && (x += (r[4] * sa + r[6] * sb - x) * soft, y += (r[5] * sa + r[7] * sb - y) * soft), x += dx, y += dy;
          } else
            x = fx, y = fy;
          if (!have) {
            have = !0, fx = px = x, fy = py = y;
            continue;
          }
          abs(x - px) + abs(y - py) < 1e-6 || (edges[4 * n] = px, edges[4 * n + 1] = py, edges[4 * n + 2] = x, edges[4 * n + 3] = y, n++, x < x0 && (x0 = x), x > x1 && (x1 = x), y < y0 && (y0 = y), y > y1 && (y1 = y), px = x, py = y);
        }
        n !== first && (rings.push(first, n - first), bias.push(c ? reach * ss * c ** 1.15 : 0));
      }
      list.push({ rings, bias, box: [x0, y0, x1, y1], weight: item.wa + (item.wb - item.wa) * t, melt });
    }
  }
  return { list, count: n };
}
function* prepareWord(a, b) {
  if (plans.has(a + ">" + b)) return;
  let A = word(a), B = word(b), pairs = a === b ? A.letters.map((_, i) => [i, i]) : alignWords(A, B);
  for (let [i, j] of pairs) {
    for (let { rings } of pairLetters(A.letters[i], B.letters[j])) for (let r of rings) r.lite ||= thin(r.rows, "type");
    yield;
  }
  planWord(a, b);
}

// Home geometry in CSS pixels. A single measured cap height and a single
// baseline keep the bottom of every word on the reflective surface.
const CORNER = corner, FOCAL = 11.5;
const clamp2 = clamp, mix = (a,b,t) => a+(b-a)*t;
const step = (a,b,x) => (x=clamp((x-a)/(b-a)), x*x*(3-2*x));
const longest = max(...labels.map(name => word(name).width));
function fitWord(text, em, cell) {
  const shape = word(text), k = em/cell, L = shape.letters, n = L.length;
  const gap = (a,b) => (a.x+a.box.x1+b.x+b.box.x0)*.5*k;
  return { em, width: em*shape.width, unit:[k,-CAP*.5*k], ends:[gap(L[0], L[1]),gap(L[n-2], L[n-1])] };
}
export function homeLayout(w,h,headerEnd,dockTop) {
  const portrait=step(1.14,.63,w/h), short=step(650,345,h);
  const ink=min(w*mix(.87,.914,portrait),h*1.8);
  const cap=min(ink*CAP/longest,h*mix(.295,.248,short),max(18,(dockTop-headerEnd-52)*.49));
  const headroom=headerEnd+clamp(.035*h,7,44);
  const centerY=min(h*mix(.602,.585,portrait),dockTop-max(51,min(.17*h,115))-cap*.5);
  const half=min(ink*(.173+.064*portrait),h*mix(.242,.211,short),max(5,(centerY-headroom)/2.19));
  const floor=centerY+cap*.5, gap=dockTop-floor;
  const arrowWidth=min(clamp(min(w*.134,h*.108),42,96),gap*.99);
  const cell=cap*longest/(3*CAP);
  // One common axis for WebGL and Canvas. Let the curves overlap the mirror
  // by a fraction of a stroke so there is no seam along the baseline.
  const mirrorY=floor-min(1.4,cap*.008), fadeHeight=min(cap*.96,gap*.54);
  return {ink,portrait,cap,cell,half,centerY,headroom,floor,gap,arrowWidth,mirrorY,fadeHeight,
    fits:labels.map(n=>fitWord(n,cap/CAP,cell)),
    arrowY:(floor+dockTop)/2,hitHeight:min(gap-2,max(44,arrowWidth*.5+22))};
}

// The lower projected vertex, not the object's origin, meets the word's
// midline. Project all twelve corners with exactly the cube shader's camera.
const faceCorners=[[-1,1-CORNER],[-1+CORNER,1],[1,1],[1,-1+CORNER],[1-CORNER,-1],[-1,-1]];
function cubeBounds(m) {
  let left=Infinity, right=-Infinity, low=Infinity, high=-Infinity;
  for(const [x,y] of faceCorners) for(let z=-1;z<=1;z+=2) {
    const k=(FOCAL-1)/(FOCAL-(m[2]*x+m[5]*y+m[8]*z));
    const u=(m[0]*x+m[3]*y+m[6]*z)*k, v=(m[1]*x+m[4]*y+m[7]*z)*k;
    low=min(low,v);high=max(high,v);left=min(left,u);right=max(right,u);
  }
  return {low,high,left,right};
}
function layout(frame) {
  const {w,h,t,mx,my,hover,entry,a,b,u,travel,twist,collapse,geometry:g}=frame;
  const {ink,portrait,half,cell,centerY,cap,floor,arrowWidth,arrowY}=g;
  frame.palette=moods[a].map((v,i)=>v.map((q,j)=>mix(q,moods[b][i][j],u)));
  // The target may be a different plate in the dock. Change the dye, leaving
  // the outgoing section's actual symbol, word and silk phase intact.
  if (collapse && frame.destination != null) {
    const dye=step(.02,.61,collapse);
    for(let i=0;i<3;i++)frame.palette[i]=frame.palette[i].map((c,j)=>mix(c,moods[frame.destination][i][j],dye));
  }
  const pull=step(.04,.71,collapse), squeeze=step(.18,.73,collapse);
  frame.direct=mix(a===2||a===3?0:1,b===2||b===3?0:1,u);
  frame.unit=min(w,1.93*h);
  frame.portrait=portrait;
  frame.torque=tanh(twist*1.08+mx*(.21+.17*hover));
  frame.amplitude=mix(.28,.69,portrait)*min(1.08,h/(.6*frame.unit));
  const yaw=1.48*twist+mx*(.26+.257*hover)+.83*pull;
  const rx=.139-.038*sin(t*.62)+my*(.115+.22*hover)-.32*travel+.17*frame.torque-.26*pull;
  const ry=-.147+.045*sin(t*.53+.21)+yaw+.482*travel;
  const rz=.025+.016*sin(t*.63+.51)-.039*mx-.148*travel-.056*frame.torque-.14*pull;
  frame.angles=[rx,ry,rz];
  frame.spin=rotation(frame.angles);
  const cube=cubeBounds(frame.spin);
  const compensate=1.055-.154*abs(sin(2*ry))-.084*abs(sin(2*rx));
  const ideal=half*(.857+.143*entry)*(1+.036*hover+.023*travel+.006*sin(t*.76))*compensate;
  const scale=min(ideal,(centerY-g.headroom)/(cube.high-cube.low))*(1-.48*squeeze);
  frame.bounds=cube;
  frame.size=scale;
  frame.cx=w*.5+scale*(-.5*(cube.left+cube.right)+.032*mx+.064*frame.torque);
  frame.cy=mix(h-centerY-cap*.06-scale*cube.low,h*.5,squeeze);

  const A=g.fits[a],B=g.fits[b];
  frame.fits=[A,B];frame.cell=cell;frame.half=half;
  frame.spread=(1+.035*travel+.07*(1-frame.open)**2);
  frame.wordWidth=mix(A.width,B.width,u);
  frame.textX=w/2-mx*ink*.006;
  frame.textY=floor-cap*frame.spread*.5;
  const reach=frame.wordWidth/cell/2;
  frame.lamp=[mix(.3*sin(t*.31),mx*reach*1.15,frame.grip),mix(.95,-my*.9,frame.grip),1,.5+.5*hover];
  const px=(1+frame.rx)*w*.5,py=(1+frame.ry)*h*.5;
  const strength=frame.grip*(1-travel)*(1-collapse);
  frame.poke=[(px-frame.textX)/(cell*frame.spread),(frame.textY-py)/(cell*frame.spread),strength];
  frame.arrowY=arrowY;frame.arrowWidth=arrowWidth;
  frame.arrowPoke=[(px-w*.5)*2/arrowWidth,(arrowY-py)*2/arrowWidth,strength];
  const speed=min(1,abs(frame.velocity||0)*.62),open=frame.open;
  frame.lens=1+.03*sin(t*.13)+.17*travel+.22*(1-open)**2;
  frame.exposure=step(0,.62,open)*(1-.1*travel);
  frame.focus=.85*(1-step(.12,.86,open));
  frame.whip=frame.still?0:speed*(1-collapse);
  frame.glass=1-step(.24,.675,collapse);
  frame.floor=floor;
  frame.gloss=.46*(1-step(.045,.41,collapse));
  frame.voice=1-step(.28,.65,collapse);
  frame.enter=.74+.26*entry;
  return frame;
}

// Render the existing tapered Memento chevron with the glyph material.
// Local coordinates run from -1 to 1, with positive Y pointing up.
const chevron=[[-1,.5],[0,-.5],[1,.5],[.70,.374],[0,-.222],[-.70,.374]];
const arrowPiece=piece(chevron);
const arrowPlan=[{from:0,to:0,same:true,lag:0,wa:1,wb:1,pieces:[pairPieces(arrowPiece,arrowPiece)]}];
const ARROW_BOX=[-1.24,-.74,2.48,1.48];

// WebGL 2 passes. Allocate intermediate targets only on size changes.
const mix2 = (a, b, t) => a + (b - a) * t, EDGE_ROWS = 16, WORD = { sharp: 30, margin: 0.24 }, SYMBOL = { sharp: 15, margin: 0.42, half: 1.06 }, TYPE_BOX = [-1.5 - WORD.margin, -0.57 - WORD.margin, 3 + 2 * WORD.margin, 1.14 + 2 * WORD.margin], ICON_BOX = [-SYMBOL.half, -SYMBOL.half, 2 * SYMBOL.half, 2 * SYMBOL.half];
function rotation([rx, ry, rz]) {
  let [a, b, c, d, e, f] = [cos(rx), sin(rx), cos(ry), sin(ry), cos(rz), sin(rz)];
  return [c * e, c * f, -d, b * d * e - a * f, b * d * f + a * e, b * c, a * d * e + b * f, a * d * f - b * e, a * c];
}
function optics(gl, host) {
  if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) throw Error("Render target a virgola mobile assente");
  let programs = [], buffers = [], textures = [];
  function shader(v, f2, ...extra) {
    let p = gl.createProgram();
    programs.push(p);
    for (let [kind, name] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f2]]) {
      let s = gl.createShader(kind), parts = [shaders.common, name === "filament" ? shaders.curves : "", name === "specks" ? shaders.field : "", kind === gl.FRAGMENT_SHADER ? extra.map((k) => shaders[k]).join("") : "", shaders[name]];
      if (gl.shaderSource(s, `#version 300 es
` + parts.join("")), gl.compileShader(s), !gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(name + " " + gl.getShaderInfoLog(s));
      gl.attachShader(p, s), gl.deleteShader(s);
    }
    if (gl.linkProgram(p), !gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(f2 + " " + gl.getProgramInfoLog(p));
    let loc = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      let { name } = gl.getActiveUniform(p, i);
      loc[name.replace("[0]", "")] = gl.getUniformLocation(p, name);
    }
    return { p, loc };
  }
  let air = shader("quad", "air"), silk = shader("filament", "thread"), specks = shader("specks", "dust"), blur = shader("quad", "glow"), haze = shader("quad", "haze"), copy = shader("quad", "copy"), edge = shader("patch", "edge"), type = shader("quad", "type", "field"), bokeh = shader("bokeh", "disc"), streak = shader("quad", "streak"), grade = shader("quad", "grade"), cube = shader("glassPatch", "cube", "field"), resolveGlass = shader("quad","resolveGlass"), TEX = gl.TEXTURE_2D, FB = gl.FRAMEBUFFER;
  function bind(unit, tex) {
    gl.activeTexture(gl.TEXTURE0 + unit), gl.bindTexture(TEX, tex);
  }
  function texture(filter = gl.LINEAR) {
    let t = gl.createTexture();
    textures.push(t), bind(0, t);
    for (let k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(TEX, k, filter);
    for (let k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(TEX, k, gl.CLAMP_TO_EDGE);
    return t;
  }
  let edgeData = new Float32Array(512 * EDGE_ROWS * 4), edgeTex = texture(gl.NEAREST);
  gl.texStorage2D(TEX, 1, gl.RGBA32F, 512, EDGE_ROWS);
  function target(float = !1) {
    let fb = gl.createFramebuffer();
    return buffers.push(fb), { fb, tex: texture(), w: 0, h: 0, float };
  }
  const arrowField=target(true), glassBuffer=target();
  let base = target(!0), mid = target(!0), near = target(!0), halo = target(!0), wide = target(!0), stage2 = target(), film = target(), soft1 = target(!0), soft2 = target(!0), soft3 = target(!0), flare = target(!0), flare2 = target(!0), letters = Object.assign(target(!0), { key: "" }), glyph = Object.assign(target(!0), { key: "" });
  function to(out, w, h) {
    if (gl.bindFramebuffer(FB, out ? out.fb : null), out && (w !== out.w || h !== out.h) && (out.w = w, out.h = h, out.key = "", bind(0, out.tex), out.float ? gl.texImage2D(TEX, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null) : gl.texImage2D(TEX, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null), gl.framebufferTexture2D(FB, gl.COLOR_ATTACHMENT0, TEX, out.tex, 0), gl.checkFramebufferStatus(FB) !== gl.FRAMEBUFFER_COMPLETE))
      throw Error("Frame incompleto");
    gl.viewport(0, 0, w, h);
  }
  let f, u, tw, th, px;
  function use(program, input) {
    u = program.loc, gl.useProgram(program.p), gl.uniform2f(u.res, tw, th), gl.uniform2f(u.pointer, f.mx, f.my), gl.uniform1f(u.time, f.t), gl.uniform1f(u.lens, f.lens), gl.uniform1f(u.progress, f.f), gl.uniform1f(u.torque, f.torque), gl.uniform1f(u.travel, f.travel), gl.uniform1f(u.enter, f.enter), gl.uniform1f(u.unit, f.unit * px), gl.uniform1f(u.span, f.wordWidth * px), gl.uniform1f(u.portrait, f.portrait), gl.uniform1f(u.amplitude, f.amplitude), gl.uniform1f(u.collapse,f.collapse), gl.uniform3fv(u.tint1, f.palette[0]), gl.uniform3fv(u.tint2, f.palette[1]), gl.uniform3fv(u.tint3, f.palette[2]), gl.uniform4fv(u.flow, f.palette[3]), input && (bind(0, input.tex), gl.uniform1i(u.background, 0));
  }
  function quad(x = 0, y = 0, w = tw, h = th) {
    let x0 = max(0, floor(x)), y0 = max(0, floor(y));
    gl.uniform4f(u.rect, x0, y0, min(tw, x + w) - x0, min(th, y + h) - y0), gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  let ringIds = new Int32Array(16), biasIds = new Float32Array(8);
  function shape(out, key, plan, kind, box, density, { sharp, margin }, fits) {
    let w = max(8, round(box[2] * density)), h = max(8, round(box[3] * density));
    if (out.key === key && out.w === w && out.h === h) return;
    let { list, count } = buildEdges(plan, f.f, kind, edgeData, fits);
    bind(5, edgeTex), gl.texSubImage2D(TEX, 0, 0, 0, 512, min(EDGE_ROWS, Math.ceil(count / 512)), gl.RGBA, gl.FLOAT, edgeData), to(out, w, h), gl.clearColor(0, 0, 0, -margin), gl.clear(gl.COLOR_BUFFER_BIT), gl.enable(gl.BLEND), gl.blendFunc(gl.ONE, gl.ONE), gl.blendEquationSeparate(gl.FUNC_ADD, gl.MAX), gl.useProgram(edge.p);
    let l = edge.loc;
    gl.uniform1i(l.edges, 5), gl.uniform4fv(l.world, box);
    for (let it of list) {
      let n = it.bias.length;
      n && (ringIds.fill(0), biasIds.fill(0), ringIds.set(it.rings), biasIds.set(it.bias), gl.uniform2iv(l.rings, ringIds), gl.uniform1fv(l.bias, biasIds), gl.uniform1i(l.count, n), gl.uniform4f(l.blend, it.weight, it.melt, sharp, margin), gl.uniform4f(l.tile, it.box[0] - margin, it.box[1] - margin, it.box[2] + margin, it.box[3] + margin), gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4));
    }
    gl.blendEquation(gl.FUNC_ADD), gl.disable(gl.BLEND), out.key = key;
  }
  function useField(tex, box, { sharp, margin }) {
    bind(3, tex.tex), gl.uniform1i(u.sheet, 3), gl.uniform4fv(u.world, box), gl.uniform2f(u.melt, sharp, margin);
  }
  function spill(dst, src, w, h, spread, first = 0) {
    [tw, th] = [max(1, round(w)), max(1, round(h))], to(dst, tw, th), use(blur, src), gl.uniform2f(u.offset, spread / src.w, spread / src.h), gl.uniform1f(u.first, first), quad();
  }
  function paint(frame) {
    f = frame;
    let W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, ratio = W / f.w, step2 = f.f.toFixed(5), same = f.f <= 0 || f.a === f.b, b = same ? f.a : f.b, cell = f.cell * ratio, density = same || f.f === 1 ? min(cell * 0.9, 640) : min(cell * 0.6, f.lite ? 170 : 240), fits = f.fits.map((k2) => k2.unit);
    shape(arrowField,"down",arrowPlan,"type",ARROW_BOX,116,WORD);
    shape(letters, [f.a, b, step2, fits.join()].join(), planWord(labels[f.a], labels[b]), "type", TYPE_BOX, density, WORD, fits), shape(glyph, [f.a, b, step2].join(), planSymbol(f.a, b), "symbol", ICON_BOX, min(same?412:240, max(150, f.half * ratio * (same?1.55:1.12))), SYMBOL);
    let k = min(1, sqrt((f.lite ? 52e4 : 115e4) / (W * H))), bw = round(W * k), bh = round(H * k);
    [tw, th, px] = [bw, bh, bw / f.w], to(base, bw, bh), use(air), quad(), gl.enable(gl.BLEND), gl.blendFunc(gl.ONE, gl.ONE), use(silk), gl.uniform1f(u.front, 0);
    let count = f.compact ? 64 : 96, steps = f.compact ? 140 : 200;
    gl.uniform1f(u.count, count), gl.uniform1f(u.steps, steps);
    for (let g = 0; g < 2; g++)
      gl.uniform1f(u.group, g), gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (steps + 1) * 2, count);
    use(specks);
    useField(letters, TYPE_BOX, WORD);
    gl.uniform3f(u.place, f.textX * px, (f.h - f.textY) * px, f.cell * f.spread * px);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, f.compact ? 76 : 260);
    gl.disable(gl.BLEND);
    spill(near, base, bw / 3, bh / 3, 1.1, 1);
    spill(halo, near, bw / 8, bh / 8, 1.55);
    spill(wide, halo, bw / 16, bh / 16, 2.1);
    [tw, th] = [bw, bh];
    to(mid, bw, bh);
    use(haze, base);
    bind(1, halo.tex);gl.uniform1i(u.bloom, 1);
    bind(2, wide.tex);gl.uniform1i(u.halo, 2);
    quad();

    // The cube refracts the silk. Its alpha records the exact silhouette
    // under the moving type, including every rotation and morph.
    [tw, th, px] = [W, H, ratio];
    to(stage2, W, H);
    use(copy, mid);quad();
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if(f.glass>0){
      const z=f.size*px, X=f.cx*px, Y=f.cy*px;
      const {left,right,low,high}=f.bounds;
      const x0=max(0,floor(X+left*z)-3), y0=max(0,floor(Y+low*z)-3);
      const width=min(W,Math.ceil(X+right*z)+3)-x0;
      const height=min(H,Math.ceil(Y+high*z)+3)-y0;
      // Oversample the glass only, never the entire screen or the silk.
      // Keep the allocation across rotations instead of resizing per frame.
      const factor=!f.lite && ratio<1.56 && width*height<540000 ? 2 : 1;
      const side=Math.ceil(max(width,height)*factor/128)*128;
      const size=max(glassBuffer.w,side);
      gl.disable(gl.BLEND);
      to(glassBuffer,size,size);
      gl.viewport(0,0,width*factor,height*factor);
      use(cube,mid);
      useField(glyph,ICON_BOX,SYMBOL);
      gl.uniform4f(u.rect,x0,y0,width,height);
      gl.uniform1f(u.sampleScale,factor);
      gl.uniform2f(u.center,X,Y);
      gl.uniform1f(u.zoom,z);
      gl.uniform1f(u.glass,f.glass);
      gl.uniformMatrix3fv(u.spin,false,f.spin);
      gl.uniform1f(u.cutCorner,CORNER);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      to(stage2,W,H);
      gl.enable(gl.BLEND);
      use(resolveGlass,glassBuffer);
      gl.uniform3f(u.patchScale,x0,y0,factor);
      quad(x0,y0,width,height);
    }

    // Composite the lettering last. A separate target lets its bevels
    // sample the glass underneath without a read/write feedback loop.
    to(film, W, H);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, stage2.fb);
    gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(FB, film.fb);
    if (f.ink > 0 && f.voice > 0) {
      use(type, stage2);
      bind(2, wide.tex);gl.uniform1i(u.halo, 2);
      useField(letters, TYPE_BOX, WORD);
      let size = f.cell * px * f.spread, tx = f.textX * px, ty = (f.h - f.textY) * px, [k0, k1] = f.fits, t0 = localPhase(0.06, f.f, "type"), t1 = localPhase(0.94, f.f, "type");
      // Same program, light, dispersion, silk, exposure and colour pass for
      // both objects. The smaller field only needs one upload per context.
      function glassType(x,y,scale,box,rise,height,left,right,poke,span,direct){
        gl.uniform3f(u.place,x,y,scale);
        gl.uniform2f(u.rise,rise,height);
        gl.uniform4fv(u.lamp,f.lamp);
        gl.uniform2f(u.ends,left,right);
        gl.uniform1f(u.voice,f.voice);
        gl.uniform1f(u.gather,f.gather);
        gl.uniform3fv(u.poke,poke);
        gl.uniform1f(u.span,span);
        gl.uniform1f(u.direct,direct);
        quad(x+box[0]*scale,y+box[1]*scale,box[2]*scale,box[3]*scale);
      }
      glassType(tx,ty,size,TYPE_BOX,mix2(fits[0][1],fits[1][1],f.u),CAP*mix2(fits[0][0],fits[1][0],f.u),
        mix2(k0.ends[0],k1.ends[0],t0),mix2(k0.ends[1],k1.ends[1],t1),f.poke,f.wordWidth*px,f.direct);
      useField(arrowField,ARROW_BOX,WORD);
      const aw=f.arrowWidth*px;
      glassType(W*.5,(f.h-f.arrowY)*px,aw*.5,ARROW_BOX,-.5,1,1.1,1.2,f.arrowPoke,aw,f.direct);
    }
    gl.blendFunc(gl.ONE, gl.ONE);
    if(f.collapse<.24){
      use(silk);
      gl.uniform1f(u.front,1);gl.uniform1f(u.count,9);
      gl.uniform1f(u.steps,90);gl.uniform1f(u.group,0);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,182,9);
    }
    use(bokeh), gl.uniform1f(u.ratio, ratio), gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, f.compact ? 14 : 26), gl.disable(gl.BLEND), spill(soft1, film, W / 4, H / 4, 1), spill(soft2, soft1, W / 10, H / 10, 1.7), spill(soft3, soft2, W / 28, H / 28, 2);
    for (let [out, src, reach, cut2] of [[flare, soft1, 0.11, 0.62], [flare2, flare, 0.24, 0]])
      [tw, th] = [max(16, round(W / 24)), max(16, round(H / 5))], to(out, tw, th), use(streak, src), gl.uniform1f(u.reach, reach), gl.uniform1f(u.cut, cut2), quad();
    [tw, th, px] = [W, H, ratio], to(null, W, H), use(grade, film), [soft1, soft2, soft3, flare2].forEach((t, i) => {
      bind(i + 1, t.tex), gl.uniform1i(u[["soft1", "soft2", "soft3", "streaks"][i]], i + 1);
    });
    const {mirrorY,fadeHeight}=f.geometry;
    gl.uniform4f(u.shot, f.exposure, f.whip, f.focus, (f.t * 24 | 0) % 97 * 1.37);
    gl.uniform4f(u.stagefloor, 1-mirrorY/f.h, f.gloss, fadeHeight/f.h, max(1,ratio*.8));
    gl.uniform2f(u.eye, f.cx / f.w, f.cy / f.h);

    quad();
  }
  function* warm(i) {
    for (let j of [i, (i + 1) % 5, (i + 4) % 5]) {
      let [a, b] = j === (i + 4) % 5 ? [j, i] : [i, j];
      yield* prepareWord(labels[a], labels[b]), planSymbol(a, b), yield;
    }
  }
  function dispose() {
    for (let h of programs) gl.deleteProgram(h);
    for (let h of buffers) gl.deleteFramebuffer(h);
    for (let h of textures) gl.deleteTexture(h);
  }
  return { paint, warm, dispose };
}

// Canvas 2D fallback, including loss of a running WebGL context.
const css = (c, a = 1) => `rgb(${c.map((v) => Math.round(255 * v)).join(" ")} / ${a})`;
function flatEdition(canvas) {
  let g = canvas.getContext("2d"), edges = new Float32Array(512 * 16 * 4);
  function trace(plan, f, kind, fits) {
    let { list } = buildEdges(plan, f, kind, edges, fits);
    return list.map((it) => {
      let p = new Path2D();
      for (let i = 0; i < it.bias.length; i++)
        if (!(it.bias[i] > 0.06)) {
          for (let k = 0; k < it.rings[2 * i + 1]; k++) {
            let n = 4 * (it.rings[2 * i] + k);
            k ? p.lineTo(edges[n], edges[n + 1]) : p.moveTo(edges[n], edges[n + 1]);
          }
          p.closePath();
        }
      return p;
    });
  }
  function paint(f) {
    const k=canvas.width/f.w, b=f.f>0?f.b:f.a, [c1,c2,c3]=f.palette;
    const cy=f.h-f.cy, span=f.cell*f.spread;
    const gradient=(x,y,u,v,a=1)=>{
      const fill=g.createLinearGradient(x,y,u,v);
      fill.addColorStop(0,css(c1,a));fill.addColorStop(.5,css(c2,a));fill.addColorStop(1,css(c3,a));
      return fill;
    };
    const path=points=>{
      const p=new Path2D();
      points.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));
      p.closePath();
      return p;
    };
    g.setTransform(k,0,0,k,0,0);
    g.clearRect(0,0,f.w,f.h);
    g.globalAlpha=f.glass;
    const glow=g.createRadialGradient(f.cx,cy,0,f.cx,cy,f.unit*.47);
    glow.addColorStop(0,css(c2,.23));glow.addColorStop(1,css(c2,0));
    g.fillStyle=glow;g.fillRect(0,0,f.w,f.h);
    g.save();
    // Retain the two native Béziers at rest. Only sample the threads during
    // departure, using the wavefront and convergence times of the GL pass.
    const q=f.collapse,mid=f.h*.5,amplitude=f.unit*f.amplitude;
    const gather=step(.59,1.02,q),fold=step(0,.24,q);
    const lift=min(.94*amplitude,.31*f.h);
    const phaseAt=x=>(q-.648+1.08*sqrt(x*x+.00045)-.072*x)/.216;
    const cubic=(a,b,c,d,s)=>{
      const r=1-s;
      return r*r*r*a+3*r*s*(r*b+s*c)+s*s*s*d;
    };
    g.globalAlpha=1;
    g.lineWidth=.85+.32*fold;
    let silkPaint=gradient(0,0,f.w,0,.068);
    if(q>0){
      const half=.5*f.w*(1-.95*gather);
      silkPaint=g.createLinearGradient(f.w*.5-half,0,f.w*.5+half,0);
      for(let i=0;i<=32;i++){
        const s=i/32,x=s-.5,phase=phaseAt(x),peak=fold*exp(-2.1*phase*phase);
        const hue=s<.5?c1.map((v,j)=>mix(v,c2[j],2*s)):c2.map((v,j)=>mix(v,c3[j],2*s-1));
        const trail=1-.91*fold*step(0,1.56,phase);
        const alpha=(.068*trail+.34*peak)*(1-.84*gather)*(1-step(.74,1,q+.28*abs(x)));
        silkPaint.addColorStop(s,css(hue,alpha));
      }
    }
    for(const dir of [-1,1]){
      const silk=new Path2D(),dy=amplitude*dir;
      const sway=sin(f.t*.27+dir+f.torque*1.35);
      for(let j=0;j<=28;j++){
        const t=j/28-.5,v=t*2;
        const a=.44+t*.17,b=-1.78+.48*sway+t*1.2,c=1.12-.45*sway-.84*t;
        const d=.09+.25*sway+t*.22,e=-1.24+.95*t,h=1.37-.88*t,l=.13+.14*sway;
        if(!q){
          silk.moveTo(-.06*f.w,mid+dy*a);
          silk.bezierCurveTo(f.w*.19,mid+dy*b,f.w*.29,mid+dy*c,f.w*.56,mid+dy*d);
          silk.bezierCurveTo(f.w*.84,mid+dy*e,f.w*.7,mid+dy*h,f.w*1.13,mid+dy*l);
          continue;
        }
        for(let i=0;i<=96;i++){
          const s=i<=48?i/48:i/48-1;
          const x=(i<=48?cubic(-.06,.19,.29,.56,s):cubic(.56,.84,.7,1.13,s))-.5;
          const y=dy*(i<=48?cubic(a,b,c,d,s):cubic(d,e,h,l,s));
          const phase=phaseAt(x)+.05*dir+.055*v,weight=fold*step(-1.32,.44,phase);
          const peak=exp(-1.24*phase*phase),angle=9*x+dir*(2.45*peak+2.35*gather)+sway;
          const curl=sin(phase*3.13+.73+.155*dir+1.8*x),waist=.22+.78*peak;
          const fx=x+.047*v*cos(angle)*waist+.024*dir*peak;
          const fy=lift*((dir*.63*curl+.25*sin(14*x+2.5*q-.8))*peak+.22*v*waist*sin(angle));
          const u=f.w*(.5+mix(x,fx,weight)*(1-.95*gather));
          const z=mid+mix(y,fy,weight)*(1-.94*gather);
          if(i)silk.lineTo(u,z);else silk.moveTo(u,z);
        }
      }
      g.strokeStyle=silkPaint;
      g.stroke(silk);
    }
    g.restore();
    if(!f.glass && !f.voice){g.globalAlpha=1;return}
    // Real projected vertices keep the lowermost corner on the text midline.
    const m=f.spin, project=([x,y],z)=>{
      const q=(FOCAL-1)*f.size/(FOCAL-(m[2]*x+m[5]*y+m[8]*z));
      return [f.cx+q*(m[0]*x+m[3]*y+m[6]*z),cy-q*(m[1]*x+m[4]*y+m[7]*z)];
    };
    const front=faceCorners.map(v=>project(v,1)),back=faceCorners.map(v=>project(v,-1));
    const faces=[front,back,...front.map((p,i)=>[p,front[(i+1)%6],back[(i+1)%6],back[i]])];
    const radius=f.size;
    const glass=gradient(f.cx-radius,cy-radius,f.cx+radius,cy+radius,.39);
    const fits=f.fits.map(shape=>shape.unit);
    const wordPaths=trace(planWord(labels[f.a],labels[b]),f.f,'type',fits);
    function print(paths,extent,scale,reflect=false) {
      const rail=gradient(-extent,0,extent,0);
      let body=gradient(-extent,0,extent,0,.43);
      if(reflect){
        const y0=-f.geometry.cap*.5/f.cell;
        body=g.createLinearGradient(0,y0,0,y0+f.geometry.fadeHeight/span);
        body.addColorStop(0,css(c2,.32));
        body.addColorStop(.45,css(c2,.11));
        body.addColorStop(1,css(c2,0));
      }
      g.lineJoin='round';
      g.lineWidth=max(1/scale,.013);
      for(const path of paths){
        if(!reflect){
          g.shadowColor=css(c2,.84);g.shadowBlur=min(24,scale*k*.10);
        }
        g.fillStyle=body;g.fill(path,'evenodd');
        g.shadowBlur=0;g.strokeStyle=reflect?body:rail;g.stroke(path);
        if(!reflect){
          g.lineWidth=max(.62/scale,.006);g.strokeStyle='rgba(255,255,255,.87)';g.stroke(path);
          g.lineWidth=max(1/scale,.013);
        }
      }
    }
    function drawTitle(reflected){
      g.save();
      // Screen the illuminated strokes over the existing glass in 2D too.
      if(!reflected)g.globalCompositeOperation='screen';
      g.translate(f.textX,reflected?2*f.geometry.mirrorY-f.textY:f.textY);
      g.scale(span,reflected?span:-span);
      print(wordPaths,f.wordWidth/(2*span),span,reflected);
      g.restore();
    }
    g.save();
    g.lineWidth=max(1,.011*radius);
    g.strokeStyle='rgba(255,255,255,.52)';
    g.fillStyle=glass;
    for(const face of faces){
      const shape=path(face);
      g.fill(shape);g.stroke(shape);
    }
    g.restore();
    g.save();
    g.translate(f.cx,cy);
    const size=f.size*.93;
    g.transform(size*m[0],-size*m[1],size*m[3],-size*m[4],0,0);
    g.fillStyle=gradient(-.55,.55,.55,-.55);
    g.shadowColor=css(c2,.94);g.lineWidth=.016;
    g.strokeStyle='rgba(255,255,255,.88)';
    for(const shape of trace(planSymbol(f.a,b),f.f,'symbol')){
      g.shadowBlur=size*.19*k;g.fill(shape,'evenodd');g.shadowBlur=0;g.stroke(shape);
    }
    g.restore();
    g.globalAlpha=f.voice;
    drawTitle(true);
    drawTitle(false);
    g.save();
    g.translate(f.w*.5,f.arrowY);g.scale(f.arrowWidth*.5,-f.arrowWidth*.5);
    print([path(chevron)],1,f.arrowWidth*.5);
    g.restore();g.globalAlpha=1;
  }
  return { paint, *warm() {
  }, dispose() {
  } };
}

// Frame clock, gesture interpolation, adaptive resolution and lifecycle.
const PACE = 1720, smooth2 = (x) => step(0, 1, x), fract = (x) => x - floor(x), cycle = (i) => (i % 5 + 5) % 5;
function pageNumber(value) {
  let n = typeof value == "number" ? value : slugs.indexOf(value);
  if (!Number.isInteger(n) || n < 0 || n >= slugs.length) throw new RangeError("Section must be an index from 0 to 4 or its slug.");
  return n;
}
function ease(x) {
  let t = clamp2(x), u = min(t, 1 - t) / 0.33, s = u < 1 ? 0.33 * u * u * u * (1 - 0.5 * u) : min(t, 1 - t) - 0.5 * 0.33;
  return t < 0.5 ? s / (1 - 0.33) : 1 - s / (1 - 0.33);
}
function between(a, b, f) {
  return { a: cycle(a), b: cycle(b), f, u: mix(f, smooth2(f), 0.6), travel: sin(f * PI) ** 2 };
}
export const phase = (p) => between(floor(p), floor(p) + 1, fract(p));
export function mountSeta(host, options = {}) {
  if (!host || host.nodeType !== 1) throw new TypeError("An element is required.");
  let canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true"), canvas.style.cssText = "position:absolute;inset:0;display:block;width:100%;height:100%;pointer-events:none", host.append(canvas);
  let reduced = matchMedia("(prefers-reduced-motion: reduce)"), gl = canvas.getContext("webgl2", { alpha: !0, antialias: !1, depth: !1, stencil: !1, premultipliedAlpha: !0, powerPreference: "high-performance" }), art, accelerated = !1;
  function simplified() {
    art && (art.dispose(), art = null);
    let paper = canvas.cloneNode(!1);
    canvas.replaceWith(paper), canvas = paper, accelerated = !1, art = flatEdition(canvas);
  }
  if (gl) try {
    art = optics(gl, host), accelerated = !0;
  } catch (err) {
    console.warn("Seta", err);
  }
  art || simplified();
  function onLoss(e) {
    e.preventDefault(), !(!alive || !accelerated) && (simplified(), dpr = 0, fit());
  }
  let original = canvas;
  accelerated && original.addEventListener("webglcontextlost", onLoss);
  let w, h, dpr, geometry, lastTop, lastDock, ready = !1, alive = !0, visible = !0, dirty = !0, raf = 0, stamp = 0, age = 0, time = options.time ?? 0.38, paused = !!options.paused, p = pageNumber(options.initial ?? 0), lastP = p, velocity = 0, transition = null, pending = null, twist = 0, aim = 0, held = !1, mx = 0, my = 0, tx = 0, ty = 0, want = 0, hover = 0, grip = 0, hold = 0, preloadId = 0, rx = 0, ry = 0, px = 0, py = 0, collapse = 0, leaving = null, tier = 0, beat = 0, beats = 0, follow = null, rate = 0, slow = 0, lowPower = navigator.connection?.saveData === !0;
  function request() {
    !raf && ready && visible && alive && !document.hidden && w > 0 && h > 0 && (raf = requestAnimationFrame(loop));
  }
  function repaint() {
    dirty = !0, request();
  }
  function fit() {
    let width = host.clientWidth, height = host.clientHeight, budget = accelerated ? lowPower ? 21e5 : [48e5, 32e5, 21e5][tier] : 21e5, scale = min(window.devicePixelRatio || 1, lowPower ? 1.6 : 2.5, sqrt(budget / max(1, width * height)), 4096 / max(1, width, height));
    const top=options.header?.getBoundingClientRect().bottom ?? 0;
    const bottom=options.dock?.getBoundingClientRect().top ?? height;
    if(!width||!height || (width===w&&height===h&&scale===dpr&&lastTop===top&&lastDock===bottom))return;
    w=width;h=height;dpr=scale;lastTop=top;lastDock=bottom;
    geometry=homeLayout(w,h,top,bottom);
    options.onLayout?.(geometry);
    canvas.width=max(1,round(w*dpr));canvas.height=max(1,round(h*dpr));
    repaint();
  }
  function settled() {
    typeof options.onSettle == "function" && options.onSettle(cycle(round(p)));
  }
  function setPosition(value) {
    !Number.isFinite(value) || !alive || (transition = pending = follow = null, rate = 0, value !== p && (p = value, repaint()));
  }
  function scrub(value) {
    if (!(!alive || !Number.isFinite(value) || transition?.jump)) {
      if (reduced.matches || paused) {
        setPosition(value);
        return;
      }
      transition = pending = null, follow = value, repaint();
    }
  }
  function travelTo(end, duration = PACE) {
    if (!alive || !Number.isFinite(end)) return;
    if (pending = follow = null, reduced.matches || paused || !duration || abs(end - p) < 1e-5) {
      transition = null, p = lastP = end, velocity = rate = 0, repaint(), settled();
      return;
    }
    let dir = Math.sign(end - p), length = abs(end - p), initial = clamp2(dir * rate * 1e-3 * duration, 0, length * 2.15);
    transition = { from: p, to: end, clock: 0, last: performance.now(), duration: max(1, duration), jump: !1, initial: dir * initial }, repaint();
  }
  function goTo(section, duration = PACE) {
    let i = pageNumber(section);
    if (transition) {
      pending = cycle(transition.to) === i ? null : [i, duration];
      return;
    }
    let base = round(p), dest = base + cycle(i - cycle(base) + 2) - 2;
    travelTo(dest, duration), transition && Number.isInteger(p) && abs(dest - p) > 1 && (transition.jump = !0);
  }
  function stepScene(dir) {
    if (transition) {
      if (transition.jump || Math.sign(transition.to - p) === dir) return;
      let dest = transition.to + dir;
      travelTo(dest, max(420, 0.82 * PACE * abs(dest - p)));
      return;
    }
    travelTo(round(p) + dir);
  }
  function reducedChanged() {
    reduced.matches && (mx = my = tx = ty = hover = want = grip = hold = velocity = rate = twist = aim = 0, follow = null, transition && travelTo(transition.to, 0)), repaint();
  }
  function loop(ms) {
    if (raf = 0, !alive || !visible || document.hidden || !ready || !w || !h) return;
    let delta = stamp ? max(0, ms - stamp) : 16.67, running = held || !!leaving || abs(aim - twist) > 1e-3 || !!transition || follow !== null || lastP !== p, still = reduced.matches || paused;
    if (!dirty && !running && delta < (age < 1.2 || abs(velocity) > 0.015 || abs(tx - mx) + abs(ty - my) + abs(hover - want) > 0.01 ? 12 : 29)) {
      request();
      return;
    }
    let dt = clamp2(delta * 1e-3, 1e-3, 0.08);
    !lowPower && !still && !running && accelerated && age > 1.3 && delta < 1200 && (slow = delta > 51 ? slow + 1 : max(0, slow - 1), slow >= 10 && (lowPower = !0, fit())), running && !still && delta < 250 && (beat += delta, beats++), stamp = ms, dirty = !1, still || (time += dt, age += delta * 1e-3);
    let pairs = null, done = !1;
    if (follow !== null) {
      let decay = exp(-52 * dt), rest = p - follow, j = rate + 52 * rest;
      p = follow + (rest + j * dt) * decay, rate = (rate - 52 * j * dt) * decay, abs(p - follow) < 2e-5 && abs(rate) < 2e-3 && (p = follow, rate = 0, follow = null);
    } else if (transition) {
      let { from, to, duration, jump, initial } = transition;
      // Preserve intermediate frames even when compiling a material or
      // resuming a tab delays the first paint after a trackpad gesture.
      transition.clock += min(160, duration*.2, max(0, ms - transition.last));
      transition.last = max(ms, transition.last);
      let f = clamp2(transition.clock / duration), q = ease(f), before = p;
      p = mix(from, to, q) + initial * f * (1 - f) ** 4, rate = (p - before) / dt, jump && f < 1 && (pairs = to > from ? between(from, to, q) : between(to, from, 1 - q)), f >= 1 && (p = to, rate = 0, transition = null, done = !0);
    }
    if (leaving) {
      leaving.clock += still ? leaving.duration : delta;
      let k = clamp2(leaving.clock / leaving.duration);
      // Individual vertices, letters and the lens have their own easing.
      collapse = k;
      if(k>.87)canvas.style.opacity = (1-step(.87,1,k)).toFixed(3);
      if (k >= 1) {
        let go = leaving.done;
        leaving=null;go();return;
      }
    }
    velocity = still ? 0 : mix(velocity, clamp2((p - lastP) / dt, -2, 2), 1 - exp(-dt * 8)), lastP = p, mx = mix(mx, tx, 1 - exp(-dt * 5)), my = mix(my, ty, 1 - exp(-dt * 5)), hover = mix(hover, want, 1 - exp(-dt * 4)), grip = mix(grip, hold, 1 - exp(-dt * 4)), rx = mix(rx, px, 1 - exp(-dt * 14)), ry = mix(ry, py, 1 - exp(-dt * 14)), twist = still ? aim : mix(twist, aim, 1 - exp(-dt * (held ? 22 : 4.85)));
    let position2 = reduced.matches ? round(p) : p, frame = {
      w,
      h,
      ink:geometry.ink,
      geometry,
      dpr,
      collapse,
      destination:leaving?.target,
      grip,
      rx,
      ry,
      open: still || options.intro === !1 ? 1 : clamp2(age / 2.6),
      gather: still || options.intro === !1 ? 1 : clamp2((age - 0.55) / 1.9),
      lite: lowPower,
      t: time,
      p: position2,
      ...pairs || phase(position2),
      velocity,
      mx,
      my,
      hover,
      twist,
      jump: !!pairs,
      entry: still || options.intro === !1 ? 1 : step(0, 1.25, age),
      compact: w < 650 || h < 520,
      still
    };
    accelerated && gl.isContextLost() && (simplified(), dpr = 0, fit());
    try {
      art.paint(layout(frame));
    } catch (err) {
      if (!accelerated) throw err;
      gl.isContextLost() || console.warn("Seta", err), simplified(), dpr = 0, fit(), art.paint(frame);
    }
    if (canvas.hasAttribute("data-ready") || (canvas.setAttribute("data-ready", ""), host.setAttribute("data-drawn", "")), done) {
      accelerated && beats > 14 && beat / beats > 23 && (tier < 2 ? tier++ : lowPower = !0, fit()), beat = beats = 0;
      let next = pending;
      pending = null, settled(), next && !transition && goTo(...next);
    }
    options.onDraw && options.onDraw(frame), (!still || transition || dirty) && request();
  }
  function setPointer(x, y) {
    reduced.matches || paused || !Number.isFinite(x) || !Number.isFinite(y) || (want = 1 - step(0.16, 0.76, sqrt(x * x + y * y)), tx = Math.tanh(x * (1.55 + 1.6 * want)), ty = Math.tanh(y * (1.14 + 1.1 * want)), grip < 0.05 && (rx = x, ry = y), px = x, py = y, hold = 1, repaint());
  }
  function clearPointer() {
    tx = ty = want = hold = 0, repaint();
  }
  function setTwist(q) {
    Number.isFinite(q) && (held = !0, aim = clamp2(q, -1.7, 1.7), repaint());
  }
  function releaseTwist() {
    held = !1, aim = 0, repaint();
  }
  function setPaused(v) {
    paused = !!v, paused && transition && travelTo(transition.to, 0), paused && (age = max(age, 1), follow = null, rate = 0), repaint();
  }
  function compress(done, duration = 760, target = null) {
    if (reduced.matches || paused || leaving) {
      leaving || done();
      return;
    }
    clearPointer();
    leaving = { clock: 0, duration, done, target }, stamp = performance.now(), repaint();
  }
  function surface() {
    leaving = null, collapse = 0, canvas.style.opacity = "", repaint();
  }
  function onShow() {
    document.hidden || (stamp = performance.now(), transition && (transition.last = stamp), repaint());
  }
  let resize = new ResizeObserver(fit);
  for(const target of [host,options.header,options.dock])if(target)resize.observe(target);
  let visibility = new IntersectionObserver((events) => {
    visible = events[events.length - 1].isIntersecting, visible && onShow();
  });
  visibility.observe(host), document.addEventListener("visibilitychange", onShow), reduced.addEventListener?.("change", reducedChanged), window.addEventListener("resize", fit, { passive: !0 }), fit();
  let queue = null, schedule = (fn) => window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 260 }) : setTimeout(fn, 40);
  function* everything() {
    for (let k of [0, 1, -1, 2, -2]) yield* art.warm(cycle(round(p) + k));
  }
  function warmup() {
    if (alive) {
      if (!leaving && !transition && follow === null) {
        queue ||= everything();
        let start = performance.now();
        for (; performance.now() - start < 7; ) if (queue.next().done) return;
      }
      preloadId = schedule(warmup);
    }
  }
  let loaded = Promise.resolve().then(() => {
    alive && (ready = !0, repaint(), preloadId = schedule(warmup));
  });
  function destroy() {
    alive = !1, transition = pending = follow = null, cancelAnimationFrame(raf), window.cancelIdleCallback ? cancelIdleCallback(preloadId) : clearTimeout(preloadId), resize.disconnect(), visibility.disconnect(), original.removeEventListener("webglcontextlost", onLoss), document.removeEventListener("visibilitychange", onShow), window.removeEventListener("resize", fit), reduced.removeEventListener?.("change", reducedChanged), canvas.remove(), host.removeAttribute("data-drawn"), art.dispose(), accelerated && gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return {
    get destination() {return transition?.to ?? round(p)},
    get position() {
      return p;
    },
    get active() {
      return cycle(round(p));
    },
    get moving() {
      return !!transition || follow !== null;
    },
    get jumping() {
      return !!transition?.jump;
    },
    ready: loaded,
    setPosition,
    scrub,
    goTo,
    next: () => stepScene(1),
    previous: () => stepScene(-1),
    setPointer,
    clearPointer,
    setTwist,
    releaseTwist,
    setPaused,
    compress,
    surface,
    get canvas() {
      return canvas;
    },
    destroy,
    settle: (value, duration) => travelTo(round(value), duration)
  };
}
