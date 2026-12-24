import { W, H, rng, P, polar, TAU, range, text, svg, noise2, curve } from "./lib.js";

// 310 red lines, one per attack run, stop dead at the gem. One trusted line passes through.
export function blackonyx() {
  const cx = 770, cy = 350, R = 196, r = rng(7), oct = (rad, o = 0) => Array.from({ length: 8 }, (_, i) => polar(cx, cy, rad, (i / 8) * TAU + TAU / 16 + o));
  const o = oct(R), t = oct(R * 0.52), c = oct(R * 0.8, TAU / 16);
  const shade = ["#3b3d46", "#23242b", "#17181d", "#0f1013", "#1b1c22", "#2b2d35", "#50535f", "#7d818f"];
  const attacks = range(310, (i, n) => {
    const y0 = -40 + (i / (n - 1)) * 830, a = Math.PI + ((i / (n - 1)) - 0.5) * -2.5, [x, y] = polar(cx, cy, R + 14 + r() * 26, a);
    return `<path d="M-10 ${y0.toFixed(1)}C${260 + r() * 80} ${y0.toFixed(1)} ${x - 260} ${(y * 0.75 + y0 * 0.25).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}" stroke-opacity="${(0.25 + r() * 0.6).toFixed(2)}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1 + r() * 1.6).toFixed(1)}" fill="#ff5a63" stroke="none"/>`;
  });
  const facets = range(8, (i) => {
    const j = (i + 1) % 8, red = i === 5;
    return `<path d="${P([o[i], c[i], o[j], ])}" fill="${red ? "url(#r1)" : shade[(i + 2) % 8]}"/><path d="${P([o[i], t[i], c[i]])}" fill="${red ? "#c4202f" : shade[(i + 1) % 8]}"/><path d="${P([c[i], t[i], t[j]])}" fill="${red ? "#ff4b57" : shade[i]}"/><path d="${P([c[i], t[j], o[j]])}" fill="${red ? "#8d1220" : shade[(i + 3) % 8]}"/>`;
  });
  return svg("#0a0a0c", `<g fill="none" stroke="#e23341" stroke-width="0.9">${attacks}</g>
    <path d="M-10 ${cy}H${W + 10}" stroke="#f4efe6" stroke-width="3"/>
    <g stroke="#0a0a0c" stroke-width="1.6" stroke-linejoin="round">${facets}<path d="${P(t)}" fill="url(#tb)"/></g>
    <path d="${P([t[3], t[4], t[5], t[1]])}" fill="#fff" opacity=".07"/>
    <path d="M${cx + R - 6} ${cy}H${W + 10}" stroke="#f4efe6" stroke-width="3"/><circle cx="${W - 70}" cy="${cy}" r="8" fill="#f4efe6"/>
    ${text("BLACK ONYX", W - 62, 678, 58, "Michroma", "#f4efe6", 'text-anchor="end" letter-spacing="5"')}`,
    `<linearGradient id="r1" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ff7b83"/><stop offset="1" stop-color="#c81f2f"/></linearGradient><linearGradient id="tb" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#4a4d59"/><stop offset=".45" stop-color="#15161a"/><stop offset="1" stop-color="#050506"/></linearGradient>`);
}

// The framed sunset from the app icon, hung on a wall that is half under water.
export function quiet() {
  const wl = 432, r = rng(3), bands = ["#2b1a2e", "#4d2436", "#7f3440", "#b54f43", "#dc7a4b", "#f0a868"];
  const scene = `<rect x="352" y="70" width="496" height="496" fill="#3a2a1c"/><rect x="352" y="70" width="496" height="496" fill="none" stroke="#8a6a45" stroke-width="5"/><rect x="376" y="94" width="448" height="448" fill="#efe3cd"/>
    <g clip-path="url(#pic)">${bands.map((c, i) => `<rect x="406" y="${124 + i * 44}" width="388" height="46" fill="${c}"/>`).join("")}<circle cx="636" cy="388" r="96" fill="#ffd9a0"/><rect x="406" y="388" width="388" height="130" fill="#1d1a2a"/>
    ${range(9, (i) => `<rect x="${636 - (92 - i * 9) + r() * 14}" y="${398 + i * 13}" width="${2 * (92 - i * 9)}" height="4.5" rx="2" fill="#ffb877" opacity="${0.95 - i * 0.09}"/>`)}</g>`;
  const wave = curve(Array.from({ length: 49 }, (_, i) => [i * 25, wl + Math.sin(i * 0.62) * 5 + Math.sin(i * 0.27 + 1) * 6]));
  const rings = range(6, (i) => `<ellipse cx="985" cy="600" rx="${34 + i * 44}" ry="${7 + i * 9}" fill="none" stroke="#f3e2c4" stroke-opacity="${0.5 - i * 0.075}" stroke-width="2"/>`);
  return svg("#15110d", `<rect width="${W}" height="${H}" fill="url(#wall)"/><path d="M600 20l-120 44h240z" fill="#c79a5b" opacity=".0"/>
    <rect x="500" y="34" width="200" height="9" rx="4.5" fill="#d9ae6a"/><path d="M600 0v36" stroke="#d9ae6a" stroke-width="5"/>
    <g>${scene}</g>
    <g clip-path="url(#under)"><rect width="${W}" height="${H}" fill="#0b1413"/><g filter="url(#refr)">${scene}</g><rect y="${wl - 20}" width="${W}" height="${H}" fill="url(#deep)"/>${rings}</g>
    <path d="${wave}" fill="none" stroke="#fff3da" stroke-width="3.5"/><path d="${wave}" fill="none" stroke="#fff3da" stroke-width="16" opacity=".12" transform="translate(0 9)"/>
    ${text("Quiet", 62, 676, 128, "Fraunces", "#f5ead6", 'font-weight="300" letter-spacing="-4"')}`,
    `<radialGradient id="wall" cx=".5" cy=".12" r=".7"><stop stop-color="#4a3826"/><stop offset="1" stop-color="#15110d"/></radialGradient><linearGradient id="deep" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#123b3a" stop-opacity=".35"/><stop offset="1" stop-color="#04100f" stop-opacity=".96"/></linearGradient>
    <clipPath id="pic"><rect x="406" y="124" width="388" height="388"/></clipPath><clipPath id="under"><path d="${wave}L${W} ${H}L0 ${H}Z"/></clipPath>
    <filter id="refr" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".006 .034" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="62" xChannelSelector="R" yChannelSelector="G"/></filter>`);
}

// A forest drawn as a spectrogram: every tree is a sound. One call matches nothing known.
export function canopy() {
  const n = noise2(11), layers = [["#123524", 300, 210], ["#1b5a38", 400, 190], ["#2f8a4d", 500, 170], ["#8ccf5b", 600, 130]];
  const forest = layers.map(([c, base, amp], k) => `<g stroke="${c}" stroke-width="7" stroke-linecap="round">${range(110, (i) => {
    const x = 6 + i * 11 + (k % 2) * 5, h = n(i * 0.09 + k * 9, k * 5) * amp * 1.5 + Math.abs(Math.sin(i * 0.35 + k * 2)) * amp * 0.35, top = base - h + 60;
    let y = top, s = ""; const lim = H + 20;
    while (y < lim) { const l = 10 + n(i * 0.7, y * 0.02 + k) * 74; s += `M${x} ${y.toFixed(0)}V${(y + l).toFixed(0)}`; y += l + 13; }
    return `<path d="${s}"/>`;
  })}</g>`).join("");
  const lx = 838, ly = 300, bars = range(19, (i) => {
    const u = (i - 9) / 9.6, span = Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 1.7)) * 208, k = 0.4 + 0.6 * Math.abs(Math.sin(i * 1.37 + 0.6)), odd = i === 12;
    return `<path d="M${lx + u * 122} ${ly - span * k}V${ly + span * k}" stroke="${odd ? "#ff8a1f" : "#f3ffe2"}" stroke-width="${odd ? 11 : 8}" stroke-linecap="round"/>`;
  });
  const leaf = `M${lx} ${ly - 236}C${lx + 190} ${ly - 120} ${lx + 190} ${ly + 120} ${lx} ${ly + 236}C${lx - 190} ${ly + 120} ${lx - 190} ${ly - 120} ${lx} ${ly - 236}Z`;
  return svg("#07130d", `<rect width="${W}" height="${H}" fill="url(#sky)"/><circle cx="250" cy="170" r="74" fill="#f6f1c8"/>${forest}
    <g transform="rotate(24 ${lx} ${ly})"><path d="${leaf}" fill="#07180f" stroke="#f3ffe2" stroke-width="7"/>${bars}<path d="M${lx} ${ly + 236}v64" stroke="#f3ffe2" stroke-width="8" stroke-linecap="round"/></g>
    <rect y="540" width="${W}" height="210" fill="url(#fg)"/>${text("Beyond", 60, 610, 88, "Young Serif", "#f8ffe9")}${text("the Canopy", 60, 694, 88, "Young Serif", "#f8ffe9")}`,
    `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0c2a20"/><stop offset=".55" stop-color="#2f6b4a"/><stop offset="1" stop-color="#0c2418"/></linearGradient><linearGradient id="fg" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#07130d" stop-opacity="0"/><stop offset=".55" stop-color="#07130d" stop-opacity=".82"/><stop offset="1" stop-color="#07130d"/></linearGradient>`);
}

// A contour map where the water has risen: low ground is blue, and the pin marks the line.
export function floodline() {
  const n = noise2(29), S = 6, cols = W / S + 2, rows = H / S + 2, f = (x, y) => n(x * 0.0046, y * 0.0052, 3) + (x / W) * 0.34 - 0.1 + (0.5 - y / H) * 0.12;
  const g = Array.from({ length: rows }, (_, j) => Array.from({ length: cols }, (_, i) => f(i * S, j * S))), line = 0.5;
  const iso = (lv) => { let d = ""; for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
    const a = g[j][i], b = g[j][i + 1], c = g[j + 1][i + 1], e = g[j + 1][i], x = i * S, y = j * S, q = [], m = (u, v) => (lv - u) / (v - u);
    if (a < lv !== b < lv) q.push([x + S * m(a, b), y]); if (b < lv !== c < lv) q.push([x + S, y + S * m(b, c)]); if (e < lv !== c < lv) q.push([x + S * m(e, c), y + S]); if (a < lv !== e < lv) q.push([x, y + S * m(a, e)]);
    for (let k = 0; k + 1 < q.length; k += 2) d += P([q[k], q[k + 1]], false); } return d; };
  const blues = ["#0a3d5c", "#0f5479", "#176f99", "#2a8db7", "#57aecb"];
  let fill = ""; for (let j = 0; j < rows; j++) { let i = 0; while (i < cols) { const b = g[j][i] < line ? Math.max(0, Math.min(4, 4 - Math.floor((line - g[j][i]) / 0.045))) : -1; let k = i; while (k < cols && (g[j][k] < line ? Math.max(0, Math.min(4, 4 - Math.floor((line - g[j][k]) / 0.045))) : -1) === b) k++; if (b >= 0) fill += `<rect x="${i * S - 3}" y="${j * S - 3}" width="${(k - i) * S + 0.6}" height="${S + 0.6}" fill="${blues[b]}"/>`; i = k; } }
  const land = range(9, (i) => `<path d="${iso(line + 0.03 + i * 0.035)}" stroke="#b98a5a" stroke-width="${i % 3 === 2 ? 2.6 : 1.3}"/>`), sea = range(5, (i) => `<path d="${iso(line - 0.045 * (i + 1))}" stroke="#bfe6f0" stroke-opacity=".45" stroke-width="1.4"/>`);
  const px = 742, py = 318;
  return svg("#f1e7d3", `${fill}<g fill="none">${land}${sea}<path d="${iso(line)}" stroke="#fff" stroke-width="9"/><path d="${iso(line)}" stroke="#ff5a2b" stroke-width="4.5"/></g>
    <ellipse cx="${px}" cy="${py + 232}" rx="64" ry="13" fill="#3a2a18" opacity=".28"/>
    <path id="pin" d="M${px} ${py + 230}C${px - 40} ${py + 130} ${px - 150} ${py + 80} ${px - 150} ${py - 30}A150 150 0 0 1 ${px + 150} ${py - 30}C${px + 150} ${py + 80} ${px + 40} ${py + 130} ${px} ${py + 230}Z" fill="#ff5a2b"/>
    <circle cx="${px}" cy="${py - 30}" r="102" fill="#fff8ea"/><g clip-path="url(#eye)"><path d="M${px - 110} ${py - 22}q27 -30 55 0t55 0t55 0t55 0V${py + 90}H${px - 110}Z" fill="#2a8db7"/><path d="M${px - 130} ${py + 16}q27 -26 55 0t55 0t55 0t55 0t55 0V${py + 90}H${px - 130}Z" fill="#0a3d5c"/></g>
    ${text("FloodLine", 56, 690, 104, "Archivo", "#0a2f47", 'font-weight="800" letter-spacing="-4" stroke="#f1e7d3" stroke-width="16" stroke-linejoin="round" paint-order="stroke"')}`,
    `<clipPath id="eye"><circle cx="${px}" cy="${py - 30}" r="102"/></clipPath>`);
}

// 161 ticks, one per tool. The 26 long ones are the tools that always ask first.
export function jarvis() {
  const cx = 600, cy = 320, step = 161 / 26, long = new Set(Array.from({ length: 26 }, (_, i) => Math.round(i * step)));
  const ticks = range(161, (i) => { const a = (i / 161) * TAU - Math.PI / 2, L = long.has(i), [x1, y1] = polar(cx, cy, 214, a), [x2, y2] = polar(cx, cy, L ? 292 : 236, a), [x3, y3] = polar(cx, cy, 306, a);
    return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${L ? "#ff8b3d" : "#7a5a40"}" stroke-width="${L ? 5 : 3}"/>${L ? `<circle cx="${x3}" cy="${y3}" r="5" fill="#ffd9a8"/>` : ""}`; });
  const wires = range(26, (i) => { const a = (Math.round(i * step) / 161) * TAU - Math.PI / 2, [x, y] = polar(cx, cy, 311, a), s = Math.cos(a) >= 0 ? 1 : -1, ex = x + s * (30 + (i % 4) * 26); return `<path d="M${x} ${y}L${ex} ${y}L${ex + s * 40} ${y + Math.sign(y - cy) * 40}H${s > 0 ? W + 10 : -10}"/>`; });
  const arc = (r, w, c, dash, o = 1, rot = 0) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}" stroke-opacity="${o}" transform="rotate(${rot} ${cx} ${cy})"/>`;
  const core = arc(178, 12, "#ffe9cf", "118 21.8") + arc(140, 9, "#ff9d52", "74 14", 1, 20) + arc(104, 7, "#ffcf9a", "92 16.9", 1, 8) + arc(70, 6, "#ff8b3d", "36 7.98", 1, 40);
  return svg("#0d0907", `<g fill="none" stroke="#c86a2e" stroke-opacity=".34" stroke-width="2">${wires}</g><circle cx="${cx}" cy="${cy}" r="300" fill="url(#halo)"/>${ticks}<circle cx="${cx}" cy="${cy}" r="200" fill="#150d08"/>
    <g filter="url(#blur)" opacity=".85">${core}</g>${core}<circle cx="${cx}" cy="${cy}" r="62" fill="url(#sun)"/>
    ${text("JARVIS", cx + 14, 706, 74, "Saira Condensed", "#ffe9cf", 'text-anchor="middle" font-weight="600" letter-spacing="28"')}`,
    `<radialGradient id="halo"><stop stop-color="#ff7a24" stop-opacity=".5"/><stop offset="1" stop-color="#ff7a24" stop-opacity="0"/></radialGradient><radialGradient id="sun"><stop stop-color="#fffdf5"/><stop offset=".45" stop-color="#ffdf9e"/><stop offset="1" stop-color="#ff8b3d" stop-opacity="0"/></radialGradient><filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="13"/></filter>`);
}

// One thread runs from the first enquiry to the last payment and ties the knot on the way.
export function knotos() {
  const cx = 600, cy = 372, m = "#7d1a2b", pts = (from, to, n) => Array.from({ length: n + 1 }, (_, i) => { const t = from + ((to - from) * i) / n, k = 1 + Math.sin(t) ** 2; return [cx + (322 * Math.cos(t)) / k, cy + (322 * 1.32 * Math.sin(t) * Math.cos(t)) / k]; });
  const strand = (d, w) => `<path d="${d}" stroke="#fbf4e4" stroke-width="${w + 16}"/><path d="${d}" stroke="${m}" stroke-width="${w}"/><path d="${d}" stroke="#e7a93c" stroke-width="5"/>`;
  const whole = curve(pts(0, TAU, 80), true), over = curve(pts(1.18, 1.96, 16)), overWide = curve(pts(1.04, 2.1, 18));
  const flower = (x, y, r, c) => `<g transform="translate(${x} ${y})">${[1, 0.76, 0.52, 0.28].map((k, j) => range(12, (i) => `<ellipse cx="0" cy="${-r * k * 0.7}" rx="${r * k * 0.27}" ry="${r * k * 0.36}" fill="${c[j % 2]}" transform="rotate(${i * 30 + j * 15})"/>`)).join("")}<circle r="${r * 0.12}" fill="#b85a12"/></g>`;
  const O = ["#f08a1d", "#f7a937"], Y = ["#f4bd2c", "#ffd662"];
  const garland = [[-60, 420], [420, 780], [780, 1260]].map(([a, b], k) => range(13, (i) => { const t = i / 12, x = a + (b - a) * t, y = -6 + Math.sin(t * Math.PI) * (k === 1 ? 70 : 158); return flower(x, y, 30, (i + k) % 2 ? O : Y); })).join("");
  const drops = [420, 780].map((x) => range(4, (i) => flower(x, 34 + i * 38, 26 - i * 3, i % 2 ? O : Y))).join("");
  return svg("#fbf4e4", `<g opacity=".5" fill="none" stroke="#e2cfa6" stroke-width="2">${range(12, (i) => `<circle cx="${cx}" cy="${cy}" r="${120 + i * 46}" stroke-dasharray="${3 + (i % 3) * 5} 11"/>`)}</g>
    <g fill="none" stroke-linecap="round">${strand(`M-20 560C120 610 210 520 ${cx - 322} ${cy}`, 26)}${strand(`M${W + 20} 560C1080 610 990 520 ${cx + 322} ${cy}`, 26)}${strand(whole, 34)}</g><g fill="none"><path d="${over}" stroke="#fbf4e4" stroke-width="54"/><path d="${overWide}" stroke="${m}" stroke-width="34"/><path d="${overWide}" stroke="#e7a93c" stroke-width="5"/></g>
    <path d="M${cx} ${cy - 226}C${cx + 78} ${cy - 128} ${cx + 56} ${cy - 62} ${cx} ${cy - 48}C${cx - 56} ${cy - 62} ${cx - 78} ${cy - 128} ${cx} ${cy - 226}Z" fill="#f08a1d"/><path d="M${cx} ${cy - 158}C${cx + 38} ${cy - 108} ${cx + 28} ${cy - 72} ${cx} ${cy - 62}C${cx - 28} ${cy - 72} ${cx - 38} ${cy - 108} ${cx} ${cy - 158}Z" fill="#ffe08a"/>
    ${garland}${drops}${text("KnotOS", cx, 700, 112, "Yeseva One", m, 'text-anchor="middle" letter-spacing="-1"')}`);
}
