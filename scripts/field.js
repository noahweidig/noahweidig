// Animated take on the noahweidig.com hero swirl (Aizawa attractor in a wireframe
// sphere; fixed camera), ported from noahweidig.github.io src/client/hero-field.ts.
const unit = (v) => v.map((n) => n / Math.hypot(...v));
const sub = (a, b) => a.map((n, i) => n - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

module.exports = function field(W, H, N = 100, LEN = 780) {
  const eye = [-1.6, 1.45, -2.6];
  const fw = unit(sub([0.15, -0.1, 0.85], eye));
  const rt = unit(cross(fw, [0, 1, 0]));
  const up = cross(rt, fw);
  const f = Math.max(W, H) * 0.62;
  const project = (p) => {
    const d = sub(p, eye);
    const z = dot(d, fw);
    return { z, s: `${(W / 2 + (dot(d, rt) / z) * f).toFixed(1)} ${(H / 2 - (dot(d, up) / z) * f).toFixed(1)}` };
  };
  const path = (pts) => {
    let d = '', pen = false;
    for (const p of pts) {
      if (p.z >= 0.25) d += (pen ? 'L' : 'M') + p.s;
      pen = p.z >= 0.25;
    }
    return d;
  };

  // Icosphere wireframe, radius 6.
  const t = (1 + Math.sqrt(5)) / 2;
  const V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(unit);
  let faces = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2],
    [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11],
    [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const mid = new Map();
  const half = (a, b) => {
    const k = a < b ? `${a},${b}` : `${b},${a}`;
    if (!mid.has(k)) mid.set(k, V.push(unit(V[a].map((n, i) => n + V[b][i]))) - 1);
    return mid.get(k);
  };
  for (let s = 0; s < 3; s++) {
    faces = faces.flatMap(([a, b, c]) => {
      const x = half(a, b), y = half(b, c), z = half(c, a);
      return [[a, x, z], [b, y, x], [c, z, y], [x, y, z]];
    });
  }
  const edges = new Set(faces.flatMap(([a, b, c]) => [[a, b], [b, c], [c, a]].map((e) => e.sort((m, n) => m - n).join())));
  const ball = V.map((v) => project(v.map((n) => n * 6)));
  const mesh = [...edges].map((e) => e.split(',').map((i) => ball[i]))
    .filter(([a, b]) => a.z > 0.3 && b.z > 0.3)
    .map(([a, b]) => `M${a.s}L${b.s}`).join('');

  let seed = 5;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let defs = '';
  let out = `<path class="mesh" d="${mesh}"/>`;
  for (let i = 0; i < N; i++) {
    const v = 0.85 + rnd() * 0.3;
    const a = 0.3 + rnd() * 0.5;
    let q = [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5];
    const step = () => {
      const [x, y, z] = q, h = 0.0125 * v;
      const n = [
        x + h * ((z - 0.2) * x - 3.5 * y),
        y + h * (3.5 * x + (z - 0.2) * y),
        z + h * (0.7 + 0.95 * z - z ** 3 / 3 - (x * x + y * y) * (1 + 0.0625 * z) + 0.1 * z * x ** 3),
      ];
      q = Math.hypot(...n) < 4.5 ? n : [0.1, 0, 0];
    };
    for (let n = 0; n < (i / N) * 3000; n++) step();
    const pts = [];
    for (let n = 0; n < LEN; n++) {
      step();
      if (n % 3 === 0) pts.push(q);
    }
    const d = path(pts.map(project));
    if (!d) continue;
    // Comet: three dashes sharing one head give the fading tail.
    const time = `animation-duration:${(13 / v).toFixed(1)}s;animation-delay:-${(rnd() * 13).toFixed(1)}s`;
    defs += `<path id="p${i}" pathLength="100" d="${d}"/>`;
    for (const len of [33, 20, 8]) {
      out += `<use href="#p${i}" class="t f${(i % 6) + 1}" stroke-opacity="${(a * 0.65).toFixed(2)}" `
        + `stroke-dasharray="0 ${100 - len} ${len}" style="${time}"/>`;
    }
  }
  return `<defs>${defs}</defs>${out}`;
};
