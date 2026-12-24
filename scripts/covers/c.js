import { W, H, P, polar, TAU, range, text, svg, noise2, curve } from "./lib.js";

const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");

// One unbroken sikku kolam line loops every dot, then comes down and loops the black keys: tradition becomes the lesson.
export function isai() {
  const rows = [1, 2, 3, 2, 1], cx = 790, u = 96, top = 96, v = 84, keyY = 484, n = noise2(5);
  // Traced from the mirror-curve rule, so it is a true kolam: a line crosses at every open gap and turns back at every wall.
  const walls = new Set(["h0,0", "h-1,0", "h0,4", "h-1,4", "v1,1", "v-1,1", "v1,2", "v-1,2"]);
  const D = [[0, -1], [1, 0], [0, 1], [-1, 0]], has = (x, y) => y in rows && Math.abs(x) <= rows[y];
  const gap = (x, y, d) => [`v${x},${y - 1}`, `h${x},${y}`, `v${x},${y}`, `h${x - 1},${y}`][d];
  const shut = (x, y, d) => !has(x + D[d][0], y + D[d][1]) || walls.has(gap(x, y, d));
  const at = (x, y) => [cx + x * u, y <= 3.5 ? top + y * v : top + 3.5 * v + (y - 3.5) * 288];
  const arc = (x, y, f, t) => {
    const p = [x + D[f][0] / 2, y + D[f][1] / 2], q = [x + D[t][0] / 2, y + D[t][1] / 2], d = [q[0] - p[0], q[1] - p[1]];
    const pull = (s) => (!shut(x, y, s) ? [d[0] * 0.3, d[1] * 0.3] : D[s][0] ? [0, Math.sign(d[1]) * 0.29] : [Math.sign(d[0]) * 0.29, 0]), a = pull(f), b = pull(t);
    return [p, [p[0] + a[0], p[1] + a[1]], [q[0] - b[0], q[1] - b[1]], q].map(([i, j]) => at(i, j));
  };
  const line = []; let x = 0, y = 0, f = 0, s = 1;
  do {
    const t = (f + s + 4) % 4, [a, b, c, e] = arc(x, y, f, t);
    for (let i = 0; i < 16; i++) { const k = i / 16, m = 1 - k; line.push([0, 1].map((o) => m * m * m * a[o] + 3 * m * m * k * b[o] + 3 * m * k * k * c[o] + k * k * k * e[o])); }
    if (shut(x, y, t)) f = t; else { x += D[t][0]; y += D[t][1]; f = (t + 2) % 4; s = -s; }
  } while (!(x === 0 && y === 0 && f === 0 && s === 1));
  const chalk = line.map((p, i) => { const q = line[(i + 1) % line.length]; return `<path d="${P([p, q], false)}" stroke-width="${(9.4 + n(i * 0.06, 2) * 5.5).toFixed(1)}"/>`; }).join("");
  // Rice-powder colour in the diamonds between four dots.
  const d3 = (c) => `C${c.slice(1).flat().map((k) => k.toFixed(1)).join(" ")}`;
  let powder = "";
  for (let j = 0; j < 3; j++) for (let i = -3; i < 3; i++) if (has(i, j) && has(i + 1, j) && has(i, j + 1) && has(i + 1, j + 1)) {
    const A = arc(i + 1, j, 3, 2);
    powder += `<path d="M${A[0].join(" ")}${d3(A)}${d3(arc(i + 1, j + 1, 0, 3))}${d3(arc(i, j + 1, 1, 0))}${d3(arc(i, j, 2, 1))}Z" fill="${(i + j + 8) % 2 ? "#ffb71f" : "#a81c46"}"/>`;
  }
  const dots = rows.slice(0, 4).map((r, j) => range(2 * r + 1, (i) => { const [a, b] = at(i - r, j); return `<circle cx="${a}" cy="${b}" r="7.5" fill="#fff6e2"/>`; })).join("");
  // The dots laid out and waiting across the rest of the floor.
  const floor = range(14 * 5, (q) => { const i = (q % 14) - 9, j = Math.floor(q / 14); return has(i, j) || i < -3 && j < 3 ? "" : `<circle cx="${cx + i * u}" cy="${top + j * v}" r="4" fill="#8fc4b8" opacity=".42"/>`; });
  const keys = range(15, (i) => { const k = i - 9, a = cx + k * u; return `<rect x="${a + 1.5}" y="${keyY - 10}" width="${u - 3}" height="${H - keyY - 14}" rx="9" fill="${k === 0 ? "#ffb71f" : "#fbf5e8"}"/><rect x="${a + 1.5}" y="${H - 33}" width="${u - 3}" height="9" rx="4" fill="${k === 0 ? "#d98a00" : "#d9cfba"}"/>`; });
  const blacks = range(15, (i) => { const k = i - 9, a = cx + k * u; return [2, 5].includes(((k % 7) + 7) % 7) ? "" : `<rect x="${a - 27}" y="${keyY - 10}" width="54" height="162" rx="7" fill="#072524"/><rect x="${a - 19}" y="${keyY - 10}" width="38" height="146" rx="5" fill="#174b49"/>`; });
  const temple = range(27, (i) => { const a = i * 48 - 26; return `<path d="M${a - 24} 447L${a} 392L${a + 24} 447Z" fill="#7a1533"/><path d="M${a - 11} 447L${a} 421L${a + 11} 447Z" fill="#ffb71f"/>`; });
  return svg("#0b3f3f", `<rect width="${W}" height="${H}" fill="url(#isF)"/><rect width="${W}" height="${H}" filter="url(#isG)" opacity=".22"/>${floor}
    <rect y="${keyY - 10}" width="${W}" height="300" fill="#052222"/>${keys}${blacks}
    ${temple}<rect y="446" width="${W}" height="40" fill="#7a1533"/><path d="M0 453H${W}M0 479H${W}" stroke="#ffb71f" stroke-width="3.5"/>${range(51, (i) => `<circle cx="${i * 24 - 2}" cy="466" r="4" fill="#ffb71f"/>`)}<rect y="486" width="${W}" height="12" fill="#000" opacity=".22"/>
    <g filter="url(#isC)">${powder}</g>${dots}
    <g stroke-linecap="round"><g stroke="#fffaf0" clip-path="url(#isU)" filter="url(#isC)">${chalk}</g><g stroke="#a81c46" clip-path="url(#isL)">${chalk}</g></g>
    ${text("இசை", 62, 206, 122, "Arima", "#ffb71f", 'font-weight="700"')}${text("Isai", 62, 338, 138, "Arima", "#fffaf0", 'font-weight="700"')}`,
    `<radialGradient id="isF" cx=".66" cy=".3" r=".75"><stop stop-color="#12605c"/><stop offset="1" stop-color="#083232"/></radialGradient><clipPath id="isU"><rect width="${W}" height="486"/></clipPath><clipPath id="isL"><rect y="486" width="${W}" height="300"/></clipPath>
    <filter id="isC"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="3" result="t"/><feColorMatrix in="t" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -4 3.35" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>
    <filter id="isG"><feTurbulence type="fractalNoise" baseFrequency=".02 .03" numOctaves="4" seed="8"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 .1 0 0 0 0 .1 0 0 0 3 -1.3"/></filter>`);
}

// Nine stations of care on one road that cradles the liver, crosses it as a pulse, and closes where the doctor sees the outcome.
export function liv2care() {
  const body = "M40 252C6 118 108 20 252 22C322 23 352 56 408 62C474 69 566 52 640 104C676 130 664 166 620 180C558 200 502 216 452 250C418 273 398 302 356 312C318 322 292 344 254 382C196 438 92 424 62 352C50 322 46 290 40 252Z";
  const road = "M-70 206H150C168 206 172 198 178 184L212 100C218 86 230 86 235 102L292 296C297 312 308 312 314 298L346 222C351 210 358 206 372 206H690C850 206 866 330 760 404C660 474 480 492 300 492C160 492 40 500 -70 470C-230 426 -230 206 -70 206Z";
  const el = document.createElementNS("http://www.w3.org/2000/svg", "path"); el.setAttribute("d", road);
  const L = el.getTotalLength(), from = 0.475, st = Array.from({ length: 9 }, (_, i) => el.getPointAtLength(L * (from + ((1 - from) * i) / 8)));
  const T = 'transform="translate(300 74)"';
  const bands = range(9, (i) => { const k = 8 - i; return `<path d="${body}" stroke="${mix("#fffaf0", "#ff9a66", (k / 8) ** 0.8)}" stroke-width="${2 * (46 + k * 64)}"/>`; });
  const depth = (c) => c.slice(1).map((f, i) => `<path d="${body}" fill="none" stroke="${f}" stroke-width="${[168, 108, 48][i]}"/>`).join("");
  const stations = st.map((p, i) => i === 8 ? `<circle cx="${p.x}" cy="${p.y}" r="42" fill="#fff"/><circle cx="${p.x}" cy="${p.y}" r="31" fill="#f0442e"/><circle cx="${p.x}" cy="${p.y}" r="11" fill="#fff"/>` : `<circle cx="${p.x}" cy="${p.y}" r="18" fill="#fff" stroke="#0a3f7a" stroke-width="9"/>`).join("");
  return svg("#ff9a66", `<g ${T}><g fill="none" stroke-linejoin="round">${bands}</g>
    <path d="${body}" fill="#2f8be0"/><g clip-path="url(#lvB)" stroke-linejoin="round">${depth(["", "#1f7ad2", "#126cc4", "#0b5cad"])}
    <g clip-path="url(#lvL)"><path d="${body}" fill="#8cc8f7"/>${depth(["", "#74b9f1", "#5aa8e8", "#4096dc"])}</g><path d="M408 40C446 110 420 210 366 330" fill="none" stroke="#fff" stroke-width="10"/></g>
    <g fill="none" stroke-linejoin="round"><path d="${road}" stroke="#fff" stroke-width="36"/><path d="${road}" stroke="#0a3f7a" stroke-width="12"/></g>${stations}</g>
    ${text("Liv2care", 58, 692, 108, "Manrope", "#0a3f7a", 'font-weight="800" letter-spacing="-5"')}`,
    `<clipPath id="lvB"><path d="${body}"/></clipPath><clipPath id="lvL"><path d="M408 0C446 90 420 200 366 340H700V0Z"/></clipPath>`);
}

// A shadow box cut from coloured paper: the star is the bell, with a lip across its feet and a clapper between them.
export function starbell() {
  const n = noise2(17);
  const hole = (rx, ry, k) => curve(Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * TAU, w = 1 + (i % 2 ? 0.075 : -0.03) + (n(i * 0.8, k * 7) - 0.5) * 0.12; return [560 + Math.cos(a) * rx * w, 300 + Math.sin(a) * ry * w]; }), true);
  const sky = [["#8fdcea", 420, 300], ["#4dbfdc", 520, 365], ["#1f9cc6", 625, 430], ["#0f76a8", 730, 500]].map(([c, a, b], i) => `<path d="M-40 -40H1240V790H-40Z${hole(a, b, i)}" fill="${c}" fill-rule="evenodd" filter="url(#sbS)"/>`).join("");
  const sheet = (d, c, f = "sbS") => `<path d="${d}" fill="${c}" filter="url(#${f})"/>`;
  const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#sbS)"><path d="M-84 30a34 34 0 0 1 6 -66a46 46 0 0 1 82 -18a38 38 0 0 1 62 22a32 32 0 0 1 12 62Z" fill="#fffdf6"/></g>`;
  const hill = (y, a, p, c) => sheet(curve(Array.from({ length: 13 }, (_, i) => [i * 110 - 60, y + Math.sin(i * 0.62 + p) * a])) + "V800H-60Z", c);
  const cx = 480, cy = 292, star = (R, k = 0.55) => P(Array.from({ length: 10 }, (_, i) => polar(cx, cy, i % 2 ? R * k : R, -TAU / 4 + (i / 10) * TAU)));
  const soft = (R, c, w, f) => `<path d="${star(R)}" fill="${c}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" filter="url(#${f})"/>`;
  const bell = (g) => `M${cx} ${96 - g}C${cx + 104 + g} ${96 - g} ${cx + 122 + g} 190 ${cx + 130 + g} 290C${cx + 136 + g} 356 ${cx + 160 + g} 384 ${cx + 190 + g} 410Q${cx + 206 + g} ${446 + g} ${cx + 168 + g} ${448 + g}Q${cx} ${476 + g} ${cx - 168 - g} ${448 + g}Q${cx - 206 - g} ${446 + g} ${cx - 190 - g} 410C${cx - 160 - g} 384 ${cx - 136 - g} 356 ${cx - 130 - g} 290C${cx - 122 - g} 190 ${cx - 104 - g} ${96 - g} ${cx} ${96 - g}Z`;
  const ring = (R, a, c) => `<path d="${[a, a + Math.PI].map((m) => { const [p, q] = [polar(cx, 330, R, m - 0.3), polar(cx, 330, R, m + 0.3)]; return `M${p.join(" ")}A${R} ${R} 0 0 1 ${q.join(" ")}`; }).join("")}" fill="none" stroke="${c}" stroke-width="20" stroke-linecap="round" filter="url(#sbS)"/>`;
  const block = (x, y, s, c, face, c2, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})"><g filter="url(#sbS)"><rect x="${-s / 2}" y="${-s}" width="${s}" height="${s}" rx="10" fill="${c}"/></g><g filter="url(#sbT)" fill="${c2}" transform="translate(0 ${-s / 2})">${face}</g></g>`;
  const tri = '<path d="M0 -30L32 25H-32Z" stroke-linejoin="round"/>', dot = '<circle r="28"/>', sq = '<rect x="-25" y="-25" width="50" height="50" rx="5"/>', half = '<path d="M-32 16A32 32 0 0 1 32 16Z"/>';
  return svg("#fff1c4", `<circle cx="${cx}" cy="${cy}" r="345" fill="#ffe392" filter="url(#sbS)"/><circle cx="${cx}" cy="${cy}" r="286" fill="#fff1c4" filter="url(#sbS)"/>
    ${sky}${cloud(150, 190, 1.05)}${cloud(1075, 150, 0.95)}
    ${hill(560, 34, 0.4, "#a9d65b")}
    <g><path d="M836 572V356q0 -12 12 -12H1058q12 0 12 12V572H1016V462a63 63 0 0 0 -126 0V572Z" fill="#7a4fc0" filter="url(#sbS)"/>
    ${block(897, 345, 100, "#1f9cc6", tri, "#fff1c4", -3)}${block(1010, 345, 100, "#ff8a2b", dot, "#fff1c4", 2)}${block(950, 244, 94, "#ff7fa6", sq, "#fff8e8", 5)}
    ${block(1128, 590, 92, "#ffc62b", half, "#d8432f", 5)}${block(772, 584, 92, "#2fa866", dot, "#ffe392", -4)}</g>
    <path d="M${cx} -20V46" stroke="#1f8250" stroke-width="12" filter="url(#sbS)"/>
    <g transform="rotate(-8 ${cx} 60)">${ring(262, 0, "#ff8a2b")}<circle cx="${cx}" cy="70" r="27" fill="none" stroke="#f59a14" stroke-width="17" filter="url(#sbS)"/><circle cx="${cx}" cy="480" r="45" fill="#f59a14" filter="url(#sbS)"/>
    <path d="${bell(0)}" fill="#e8432f" filter="url(#sbS)"/><path d="M${cx - 158} 398Q${cx} 436 ${cx + 158} 398" fill="none" stroke="#ffb3a0" stroke-width="13" stroke-linecap="round" filter="url(#sbT)"/>
    ${soft(142, "#f59a14", 54, "sbS")}${soft(136, "#ffcb2e", 30, "sbS")}${soft(82, "#ffe27a", 22, "sbT")}</g>
    ${hill(612, 22, 2.6, "#4fae55")}${hill(668, 16, 5, "#1f8250")}
    <g filter="url(#sbS)">${text("Star Bell", 60, 706, 128, "Baloo 2", "#fff8e8", `font-weight="800" letter-spacing="-1" style="font-family:'Baloo 2'"`)}</g>`,
    `<filter id="sbS" filterUnits="userSpaceOnUse" x="-1300" y="-900" width="2700" height="1800"><feTurbulence type="fractalNoise" baseFrequency=".35" numOctaves="3" seed="6" result="n"/><feDiffuseLighting in="n" surfaceScale=".55" lighting-color="#fff" result="l"><feDistantLight azimuth="235" elevation="62"/></feDiffuseLighting><feComposite in="SourceGraphic" in2="l" operator="arithmetic" k1="1.12" k2="0" k3="0" k4="0" result="p"/><feComposite in="p" in2="SourceGraphic" operator="in" result="c"/><feDropShadow in="SourceGraphic" dx="5" dy="11" stdDeviation="9" flood-color="#0a2a3a" flood-opacity=".42" result="s"/><feDropShadow in="SourceGraphic" dx="1" dy="2" stdDeviation="1.5" flood-color="#0a2a3a" flood-opacity=".35" result="s2"/><feMerge><feMergeNode in="s"/><feMergeNode in="s2"/><feMergeNode in="c"/></feMerge></filter>
    <filter id="sbT" filterUnits="userSpaceOnUse" x="-1300" y="-900" width="2700" height="1800"><feDropShadow dx="2" dy="4" stdDeviation="3" flood-color="#3a1a0a" flood-opacity=".38"/></filter>`);
}

// Six "<" signs lock together into a real six-blade iris; the photo it takes is a flower whose petals are pairs of ( ).
export function fotocode() {
  const cx = 806, cy = 372, R = 212, rad = (d) => (d * Math.PI) / 180, V = (k) => polar(cx, cy, R, rad(-150 + 60 * k)), go = ([x, y], d, l) => [x + Math.cos(rad(d)) * l, y + Math.sin(rad(d)) * l];
  const tone = ["#ffd21a", "#ffc800", "#ffdc45", "#ffd21a", "#ffc800", "#ffdc45"];
  const wedge = (k) => { const v = V(k + 1), d = -30 + 60 * k; return P([v, go(v, d, 1800), go(v, d + 60, 1800)]); };
  const chev = (k, dist, len) => { const d = -30 + 60 * k, a = go(V(k + 1), d + 30, dist * 2); return P([go(a, d, len), a, go(a, d + 60, len)], false); };
  const blades = range(6, (k) => `<path d="${wedge(k)}" fill="${tone[k]}"/>${range(5, (i) => `<path d="${chev(k, 142 + i * 62, 1700)}" fill="none" stroke="#f0ae00" stroke-width="16"/>`)}`);
  const seams = range(6, (k) => `<path d="${P([V(k), go(V(k), -30 + 60 * k, 1800)], false)}" stroke="#141210" stroke-width="7"/>`);
  const signs = range(6, (k) => `<path d="${chev(k, 46, 166)}" fill="none" stroke="#141210" stroke-width="56" stroke-miterlimit="10"/>`);
  const hex = P(Array.from({ length: 6 }, (_, k) => V(k)));
  const petal = (a) => `<g transform="rotate(${a} ${cx} ${cy})"><path d="M${cx} ${cy - 66}Q${cx - 44} ${cy - 114} ${cx} ${cy - 168}Q${cx + 44} ${cy - 114} ${cx} ${cy - 66}Z" fill="#ff4a26"/><path d="M${cx - 13} ${cy - 62}Q${cx - 72} ${cy - 112} ${cx - 13} ${cy - 168}M${cx + 13} ${cy - 62}Q${cx + 72} ${cy - 112} ${cx + 13} ${cy - 168}" fill="none" stroke="#fff4e0" stroke-width="17"/></g>`;
  const leaf = (a) => `<path d="M${cx - 30} ${cy - 128}L${cx} ${cy - 158}L${cx + 30} ${cy - 128}" fill="none" stroke="#22d38a" stroke-width="17" transform="rotate(${a} ${cx} ${cy})"/>`;
  return svg("#ffd21a", `${blades}${seams}<path d="${hex}" fill="#1746d1"/>${range(6, (i) => leaf(i * 60 + 30))}${range(6, (i) => petal(i * 60))}<circle cx="${cx}" cy="${cy}" r="45" fill="#ffd21a"/><circle cx="${cx}" cy="${cy}" r="19" fill="#141210"/>
    <path d="${hex}" fill="none" stroke="#141210" stroke-width="7" stroke-linejoin="round"/>${signs}
    ${text("Fotocode", 54, 692, 92, "JetBrains Mono", "#141210", 'font-weight="800" letter-spacing="-5"')}`);
}
