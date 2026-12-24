import { W, H, rng, P, TAU, range, text, svg } from "./lib.js";

// Loose lines of code, some flagged red, become one solid shield once the scan has passed over them.
export function codeguard() {
  const r = rng(41), cx = 372, T = 62, B = 694, HW = 262, pitch = 29, bh = 17;
  const half = (y) => { const t = (y - T) / (B - T); return t < 0 || t > 1 ? 0 : t < 0.4 ? HW : HW * (1 - ((t - 0.4) / 0.6) ** 2.1); };
  const scan = (y) => cx + (B + 6 - y) * 0.09, bar = (x, y, w, c, o = 1) => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(bh, w).toFixed(1)}" height="${bh}" rx="${bh / 2}" fill="${c}" opacity="${o}"/>`;
  // Break a span into word-like tokens.
  const tokens = (a, b, f) => { let x = a, s = ""; while (b - x > 14) { let w = 34 + r() * 100; if (b - x - w < 50) w = b - x; s += f(x, w); x += w + 11; } return s; };
  const side = Array.from({ length: 64 }, (_, i) => T + ((B - T) * i) / 63);
  const outline = `M${cx} ${T - 30}L${cx + HW} ${T}${side.map((y) => `L${(cx + half(y)).toFixed(1)} ${y.toFixed(1)}`).join("")}${side.slice().reverse().map((y) => `L${(cx - half(y)).toFixed(1)} ${y.toFixed(1)}`).join("")}Z`;
  let back = "", raw = "", fixed = "";
  for (let k = 0; k < 27; k++) {
    const y = -14 + k * pitch, m = y + bh / 2, hw = half(m > 30 && m < T ? T : m), s = scan(m), word = y > 318 && y < 420;
    const L = cx - hw - 40, R = cx + hw + 40;
    back += tokens(-30 + r() * 50, hw ? L : s - 20, (x, w) => bar(x, y, w, r() < 0.1 ? "#7a2733" : "#16302d"));
    if (!word) back += tokens(hw ? R + r() * 10 : s + 24, W - 40 - r() * 330 + (k % 5 === 0 ? 90 : 0), (x, w) => bar(x, y, w, "#0e4a41"));
    if (hw < 20 || m < T) continue;
    raw += tokens(cx - hw + 4 + (r() - 0.5) * 8, Math.min(cx + hw, s) - 18, (x, w) => r() < 0.27 ? bar(x, y, w, "#ff4d5e") : bar(x, y, w, "#8fb3ac"));
    const a = Math.max(cx - hw, s) + 26, indent = [0, 26, 52, 26][k % 4] * (hw > 150 ? 1 : 0);
    if (k > 2 && hw > 105) fixed += tokens(Math.min(a + indent, cx + hw - 100), cx + hw - 30 - r() * 90 * Math.max(0, hw / HW - 0.5), (x, w) => bar(x, y, w, "#0a7f69"));
  }
  return svg("#051513", `${back}${raw}<path d="M${scan(-10)} -10L${scan(-10) - 74} -10L${scan(760) - 74} 760L${scan(760)} 760Z" fill="url(#beam)"/>
    <g clip-path="url(#pass)"><path d="${outline}" fill="#3df2b9"/>${fixed}</g>
    <path d="M${scan(-10)} -10L${scan(760)} 760" stroke="#eafff7" stroke-width="7"/>
    ${text("CodeGuard", 700, 398, 84, "JetBrains Mono", "#eafff7", 'font-weight="800" letter-spacing="-3"')}`,
    `<clipPath id="pass"><path d="M${scan(-10)} -10H${W}V760H${scan(760)}Z"/></clipPath><linearGradient id="beam" gradientUnits="userSpaceOnUse" x1="331" y1="391" x2="404" y2="384"><stop stop-color="#3df2b9" stop-opacity="0"/><stop offset="1" stop-color="#3df2b9" stop-opacity=".34"/></linearGradient>`);
}

// The whole supply route is one giant tick: out of the warehouse, past the racks, to a signed certificate. 19 crates, one per report.
function erp() {
  const Y = "#ffc527", ink = "#17153b", blue = "#2747ff", u = 44, c = u * 0.866, s = u / 2;
  const I = (x, y, z = 0) => [462 + (x - y) * c, 580 + (x + y) * s - z * u];
  const F = (pts, f, e = "") => `<path d="${P(pts.map((p) => I(...p)))}" fill="${f}" ${e}/>`;
  const box = (x, y, z, w, d, h, [t, l, r]) => F([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], l) + F([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], r) + F([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], t);
  const WH = ["#ffffff", "#dfe3fb", "#b4bdf3"], IN = ["#3a3772", "#17153b", "#25225a"], BL = ["#6d83ff", "#2747ff", "#1a33c9"], YE = ["#ffe08a", "#e9a800", "#c98d00"];
  // A crate with a strap over it.
  const crate = (x, y, z, q, C, S = blue) => box(x, y, z, q, q, q, C) + F([[x + q, y + q * 0.4, z], [x + q, y + q * 0.6, z], [x + q, y + q * 0.6, z + q], [x + q, y + q * 0.4, z + q]], S) + F([[x, y + q * 0.4, z + q], [x + q, y + q * 0.4, z + q], [x + q, y + q * 0.6, z + q], [x, y + q * 0.6, z + q]], S);
  const line = (a, b, col, w, e = "") => `<path d="${P([I(...a), I(...b)], false)}" stroke="${col}" stroke-width="${w}" ${e}/>`;
  const grid = range(40, (i) => line([i * 2 - 40, -40], [i * 2 - 40, 40], "#f2b211", 2) + line([-40, i * 2 - 40], [40, i * 2 - 40], "#f2b211", 2));
  const w = 1.45, z = 0.55, E = -13.8, tick = [[-9, -w], [-w, -w], [-w, E], [w, E], [w, w], [-9, w]];
  const road = F([[-9, w], [w, w], [w, w, z], [-9, w, z]], ink) + F([[w, w], [w, E], [w, E, z], [w, w, z]], "#25225a") + F(tick.map((p) => [...p, z]), blue)
    + `<path d="${P([I(-9, 0, z), I(-1.1, 0, z)], false)}${P([I(0, -1.4, z), I(0, -12.4, z)], false)}" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="30 22"/>`;
  const shadow = (x, y, a, b) => F([[x, y], [x + a, y], [x + a, y + b], [x, y + b]], "#d99a00");
  // Rack: three shelves of five crates.
  const rx = -4.7, ry = -9.9, rl = 7.6, rd = 1.5, cols = [[WH, blue], [BL, "#fff"], [WH, ink], [YE, ink], [IN, "#ffc527"]];
  let rack = shadow(rx, ry, rd + 0.9, rl + 0.3);
  for (let k = 0; k < 3; k++) {
    const sz = 0.25 + k * 1.6; rack += box(rx, ry, sz, rd, rl, 0.2, IN);
    for (let i = 0; i < 5; i++) { const [C, S] = cols[(i * 2 + k * 3) % 5]; rack += crate(rx + 0.1, ry + 0.24 + i * 1.47, sz + 0.2, 1.14, C, S); }
  }
  for (let i = 0; i <= 5; i++) rack += box(rx + rd - 0.08, ry + i * (rl - 0.14) / 5, 0, 0.14, 0.14, 4.95, IN);
  // Truck driving away from us along the long stroke (towards -y).
  const wheel = (x, y, zz) => { const [a, b] = I(x, y, zz); return `<ellipse cx="${a}" cy="${b}" rx="13" ry="17" fill="${ink}" transform="rotate(-8 ${a} ${b})"/><ellipse cx="${a}" cy="${b}" rx="5" ry="7" fill="#fff" transform="rotate(-8 ${a} ${b})"/>`; };
  const truck = (y, C, S) => box(-0.75, y - 1.5, z + 0.25, 1.5, 1.35, 1.35, IN) + F([[0.75, y - 1.35, z + 0.9], [0.75, y - 0.55, z + 0.9], [0.75, y - 0.55, z + 1.4], [0.75, y - 1.35, z + 1.4]], "#fff") + box(-0.85, y, z + 0.25, 1.7, 3.1, 2, C) + F([[0.85, y + 1.2, z + 0.25], [0.85, y + 1.6, z + 0.25], [0.85, y + 1.6, z + 2.25], [0.85, y + 1.2, z + 2.25]], S) + wheel(0.85, y - 0.8, z + 0.25) + wheel(0.85, y + 0.6, z + 0.25) + wheel(0.85, y + 2.5, z + 0.25);
  const house = box(-14, -2.9, 0, 5, 5.8, 4.2, WH) + F([[-9, -1.75, 0.5], [-9, 1.75, 0.5], [-9, 1.75, 3], [-9, -1.75, 3]], ink) + range(4, (i) => F([[-9, -2.9 + i * 1.45, 3.5], [-9, -2.2 + i * 1.45, 3.5], [-9, -2.2 + i * 1.45, 3.9], [-9, -2.9 + i * 1.45, 3.9]], blue));
  // The certificate stands at the end of the line.
  const cy = -12.6, X = -2.4, v = (x, zz) => [X + x, cy, zz], bars = [[0.5, 3.3, 3.65], [0.5, 4.3, 3.1], [0.5, 3.9, 2.7], [0.5, 2.1, 2.3]];
  const [sx, sy] = I(X + 3.4, cy, 1.6);
  const cert = shadow(X, cy - 1.8, 5.2, 1.8) + box(X, cy - 0.3, 0, 4.8, 0.3, 4.4, ["#fff", "#ffffff", "#b4bdf3"]) + bars.map(([a, b, h], i) => F([v(a, h), v(b, h), v(b, h + (i ? 0.16 : 0.32)), v(a, h + (i ? 0.16 : 0.32))], i ? "#aab4ea" : ink)).join("")
    + `<g transform="matrix(.866 .5 0 1 ${sx} ${sy})"><path d="M-22 18l-6 46 28 -14 28 14 -6 -46z" fill="${ink}"/><circle r="36" fill="${blue}"/><path d="M-16 1l12 13 21 -26" fill="none" stroke="#fff" stroke-width="9"/></g>`;
  const loose = shadow(-5.4, 2.9, 2.6, 2.2) + crate(-5.4, 2.9, 0, 1.7, BL, "#fff") + shadow(-2.7, 3.3, 1.9, 1.4) + crate(-2.7, 3.3, 0, 1.3, WH, ink) + shadow(4.2, -9.6, 2.3, 1.8) + crate(4.2, -9.6, 0, 1.6, IN, Y) + crate(-1.1, -0.75, z, 1.5, WH, ink);
  return svg(Y, `${grid}${rack}${house}${road}${cert}${truck(-7.6, WH, ink)}${loose}
    ${text("Supply Chain", 1146, 622, 82, "Bricolage Grotesque", ink, 'text-anchor="end" font-weight="800" letter-spacing="-3"')}${text("ERP", 1146, 702, 82, "Bricolage Grotesque", ink, 'text-anchor="end" font-weight="800" letter-spacing="-2"')}`);
}

// Three ways to pay (a card stripe, transfer arrows, cut-up installments) become the tassel of one graduation cap, itself a bank card on a receipt.
async function payments() {
  await document.fonts.load('800 40px "Baloo 2"');
  const pink = "#ffb4dc", ink = "#22126b", cols = ["#ffffff", "#ff4a26", "#cdf62f"], bx = 770, by = 226, r = rng(12);
  // Centreline: in from the left, round the corner, up, then over the edge of the board to its button.
  const centre = (k) => {
    const y = 560 + k * 60, x = 1020 + k * 60, R = 60 + k * 60, p = [], ty = by + (1 - k) * 13, n = 26;
    for (let q = -30; q < x - R; q += 6) p.push([q, y, 26]);
    for (let i = 0; i <= n; i++) { const a = Math.PI / 2 - (i / n) * (Math.PI / 2); p.push([x - R + R * Math.cos(a), y - R + R * Math.sin(a), 26]); }
    const s = [x, y - R], h = [1080 + (k - 1) * 13, by + 54];
    for (let i = 1; i <= 50; i++) { const t = i / 50, e = t * t * (3 - 2 * t); p.push([s[0] + (h[0] - s[0]) * e, s[1] + (h[1] - s[1]) * t, 26 - 19.5 * e]); }
    const rr = 54 + (k - 1) * 13, ox = h[0] - rr;
    for (let i = 1; i <= n; i++) { const a = -(i / n) * (Math.PI / 2); p.push([ox + rr * Math.cos(a), h[1] + rr * Math.sin(a), 6.5]); }
    for (let q = ox - 6; q > bx; q -= 6) p.push([q, ty, 6.5]);
    return p;
  };
  const cut = (p, a, b, f = 1, off = 0) => { const L = [], M = []; for (let i = a; i <= b; i++) { const [x0, y0] = p[Math.max(0, i - 1)], [x1, y1] = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l, [x, y, w] = p[i]; L.push([x + nx * w * (f + off), y + ny * w * (f + off)]); M.unshift([x - nx * w * (f - off), y - ny * w * (f - off)]); } return P(L.concat(M)); };
  const streams = [2, 1, 0].map((k) => {
    const p = centre(k), c = cols[k], n = p.length - 1; let s = "", d = [0], e = 1.5; for (let i = 1; i <= n; i++) d.push(d[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    if (k === 2) { let a = 0; while (a < n) { let b = a; while (b < n && d[b] - d[a] < p[a][2] * 3.7) b++; s += `<path d="${cut(p, a, b)}" fill="${c}"/>`; a = b; while (a < n && d[a] - d[b] < p[b][2] * 0.42) a++; } return s; }
    s = `<path d="${cut(p, 0, n)}" fill="${c}"/>`;
    if (k === 0) return s + `<path d="${cut(p, 0, n, 0.3, 0.18)}" fill="${ink}"/>`;
    for (let i = 1; i < n - 5; i++) if ((e += (d[i] - d[i - 1]) / p[i][2]) >= 3) { e -= 3; const [x, y, w] = p[i], a = (Math.atan2(p[i + 1][1] - p[i - 1][1], p[i + 1][0] - p[i - 1][0]) * 180) / Math.PI; s += `<path d="M-.4 -.55L.3 0L-.4 .55" transform="translate(${x} ${y}) rotate(${a}) scale(${w})" fill="none" stroke="#fff" stroke-width=".32"/>`; }
    return s;
  }).join("");
  const S = 330, card = (e, dy = 0) => `<g transform="matrix(.866 .47 -.866 .47 ${bx} ${by + dy})">${e}</g>`, sq = (f) => `<rect x="${-S / 2}" y="${-S / 2}" width="${S}" height="${S}" rx="26" fill="${f}"/>`;
  const zig = range(12, (i) => `L${bx + 150 - (i + 0.5) * 25} ${470}L${bx + 150 - (i + 1) * 25} 492`);
  const receipt = `<path d="M${bx - 150} ${by}H${bx + 150}V492${zig}Z" fill="#fff"/><path d="M${bx - 150} ${by}H${bx + 150}V${by + 92}L${bx} ${by + 176}L${bx - 150} ${by + 92}Z" fill="#e8d3f4"/>
    <g fill="${ink}"><rect x="${bx - 122}" y="372" width="62" height="12" rx="6"/><rect x="${bx + 74}" y="372" width="48" height="12" rx="6"/><rect x="${bx - 122}" y="400" width="96" height="12" rx="6"/><rect x="${bx + 44}" y="400" width="78" height="12" rx="6"/><rect x="${bx - 122}" y="430" width="244" height="24" rx="6"/></g>`;
  const mini = (x, y, q, a) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${q})" fill="#ff8ccb"><path d="M0 -34L74 0L0 34L-74 0Z"/><path d="M-40 24V52Q0 76 40 52V24L0 43Z"/><path d="M66 2V50" stroke="#ff8ccb" stroke-width="7"/><circle cx="66" cy="54" r="9"/></g>`;
  return svg(pink, `${mini(470, 78, 0.8, -18)}${mini(1118, 88, 0.95, 20)}${mini(515, 432, 0.7, 14)}${mini(96, 84, 0.62, 16)}${mini(300, 455, 0.5, -22)}${mini(985, 34, 0.5, -12)}
    ${receipt}${card(sq("#120844"), 20)}${card(sq(ink) + `<rect x="${-S / 2}" y="${-S / 2 + 36}" width="${S}" height="56" fill="#ff4a26"/><rect x="${-S / 2 + 34}" y="28" width="66" height="54" rx="12" fill="#cdf62f"/><path d="M${-S / 2 + 34} 55h66M${-S / 2 + 67} 28v54" stroke="${ink}" stroke-width="5"/>`)}
    ${streams}<ellipse cx="${bx}" cy="${by}" rx="38" ry="25" fill="#120844"/><ellipse cx="${bx}" cy="${by - 8}" rx="38" ry="25" fill="#cdf62f"/>
    ${text("Course", 54, 262, 112, "'Baloo 2'", ink, 'font-weight="800" letter-spacing="-4"')}${text("Payments", 54, 358, 112, "'Baloo 2'", ink, 'font-weight="800" letter-spacing="-4"')}`);
}

// Every currency hangs on a string at its own price; the one that hangs lowest wins. The stroke of its currency sign falls into a down arrow.
function pricing() {
  const red = "#f2331d", blk = "#160706", pale = "#ffd3c9", deep = "#b81a0b";
  const tag = (x, bottom, w, h, rot, fill, inner, str = blk) => { const y = bottom - h, k = w * 0.26; return `<path d="M${x} -20V${y + 30}" stroke="${str}" stroke-width="5"/><g transform="rotate(${rot} ${x} ${y + 30})"><path d="M${x - w / 2 + k} ${y}H${x + w / 2 - k}L${x + w / 2} ${y + k}V${bottom}H${x - w / 2}V${y + k}Z" fill="${fill}" stroke-linejoin="round"/><circle cx="${x}" cy="${y + 30}" r="12" fill="${red}"/>${inner(x, y, w, h)}</g>`; };
  const g = (ch, size, c, font = "Archivo", w = 900) => (x, y, tw, h) => text(ch, x, y + h * 0.56 + size * 0.36, size, font, c, `text-anchor="middle" font-weight="${w}"`);
  const N = "Noto Sans", arrow = (x, y, w, h) => { const b = y + h - 26; return `<path d="M${x - 17} ${y + 62}h34V${b - 72}H${x + 62}L${x} ${b}L${x - 62} ${b - 72}H${x - 17}Z" fill="${red}"/>${text("S", x, b - 104, 318, "Archivo", red, 'text-anchor="middle" font-weight="900"')}`; };
  const back = [[60, 210, "₺", 3], [330, 170, "₩", -3], [590, 226, "₫", 2], [1010, 180, "¢", -2], [1180, 250, "₦", 3]].map(([x, b, ch, a]) => tag(x, b, 170, 230, a, deep, g(ch, 150, red, N, 800), deep)).join("");
  const front = tag(170, 352, 220, 290, -3, blk, g("₹", 215, pale, N, 800)) + tag(396, 424, 220, 290, 2, pale, g("€", 230, blk)) + tag(610, 330, 220, 290, -2, blk, g("£", 230, pale)) + tag(1076, 420, 220, 290, 3, blk, g("¥", 220, pale));
  return svg(red, `${back}${front}<path d="M714 366l72 -72h154l72 72v340H714Z" fill="${deep}" transform="translate(4 8)"/>${tag(845, 694, 310, 430, 0, "#fff", arrow)}
    ${text("PRICE", 52, 574, 150, "Big Shoulders Display", "#fff", 'font-weight="800"')}${text("COMPARE", 52, 706, 150, "Big Shoulders Display", "#fff", 'font-weight="800"')}`);
}

export default { "client-erp": erp, "client-payments": payments, "client-pricing": pricing };
