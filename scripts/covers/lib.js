// Shared helpers for the project covers. Every cover draws into a 1200x750 stage.
export const W = 1200, H = 750;
export const rng = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
export const P = (pts, close = true) => "M" + pts.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L") + (close ? "Z" : "");
export const polar = (cx, cy, r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
export const TAU = Math.PI * 2;
export const range = (n, f) => Array.from({ length: n }, (_, i) => f(i, n)).join("");
export const text = (s, x, y, size, font, fill, extra = "") =>
  `<text x="${x}" y="${y}" font-size="${size}" font-family="${font}" fill="${fill}" ${extra}>${s}</text>`;
export const svg = (bg, body, defs = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${defs}</defs><rect width="${W}" height="${H}" fill="${bg}"/>${body}</svg>`;
// Smooth value noise with octaves, 0..1.
export function noise2(seed) {
  const r = rng(seed), g = Array.from({ length: 4096 }, r), at = (x, y) => g[((y & 63) << 6) | (x & 63)];
  const one = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), s = (t) => t * t * (3 - 2 * t), u = s(x - xi), v = s(y - yi);
    return (at(xi, yi) * (1 - u) + at(xi + 1, yi) * u) * (1 - v) + (at(xi, yi + 1) * (1 - u) + at(xi + 1, yi + 1) * u) * v;
  };
  return (x, y, oct = 3) => { let a = 0, w = 0.5, t = 0; for (let i = 0; i < oct; i++) { a += one(x, y) * w; t += w; w /= 2; x *= 2; y *= 2; } return a / t; };
}
// A closed or open Catmull-Rom curve through points, as an SVG path.
export function curve(p, closed = false) {
  const n = p.length, g = (i) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    d += `C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map((v) => v.toFixed(1)).join(" ")}`;
  }
  return d + (closed ? "Z" : "");
}
