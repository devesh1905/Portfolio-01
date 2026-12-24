"use client";

import { useEffect, useRef } from "react";

// The name, half under live water. The <h1> is real text; once WebGL is running, the canvas
// draws the same letters on top of it so the part below the waterline can bend.
//
// - Waterline: 64 springs coupled to their neighbours, pushed by the cursor and by scrolling.
// - Ripples: a small height field (wave equation). Its slope refracts the submerged letters.
// - The water rises as the page scrolls, so the name goes under before the work appears.

const COLS = 64;
const GW = 128;
const STEP = 1 / 120;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uText; uniform sampler2D uRip;
uniform vec2 uRes; uniform float uDpr, uTime, uL[${COLS}];
uniform vec3 uAir, uTop, uDeep, uInk;
out vec4 o;
float line(float x) { float f = clamp(x / uRes.x, 0., 1.) * ${COLS - 1}.; int i = int(f); return mix(uL[i], uL[min(i + 1, ${COLS - 1})], smoothstep(0., 1., fract(f))); }
float ink(vec2 p) { return texture(uText, p / uRes).a; }
// Light focused by the surface: a warped lattice whose thin bright seams read as a caustic net.
float net(vec2 p, float t) {
  vec2 w = p; float c = 1.;
  for (int i = 0; i < 4; i++) {
    float k = t * (1. - .28 * float(i + 1));
    w = p + vec2(cos(k - w.x) + sin(k + w.y), sin(k - w.y) + cos(k + w.x));
    c += 1. / length(vec2(p.x / (sin(w.x + k) * 200.), p.y / (cos(w.y + k) * 200.)) + 1e-4);
  }
  return pow(abs(1.17 - pow(c / 4., 1.4)), 8.);
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  float y = line(p.x), d = p.y - y;
  vec3 air = mix(uAir, uInk, ink(p));
  // Slope of the surface: simulated ripples plus slow swells that never stop.
  vec2 e = vec2(uRes.x / ${GW}., 0.), t = p / uRes;
  vec2 g = vec2(texture(uRip, (p + e.xy) / uRes).r - texture(uRip, (p - e.xy) / uRes).r, texture(uRip, (p + e.yx) / uRes).r - texture(uRip, (p - e.yx) / uRes).r);
  float s = uRes.x / 1440. + .35;
  for (int i = 0; i < 4; i++) {
    float a = float(i) * 1.9 + .5, k = (.011 + float(i) * .0065) / s;
    vec2 dir = vec2(cos(a), sin(a) * 1.7); float ph = dot(dir, p) * k - uTime * (.55 + float(i) * .23);
    g += dir * cos(ph) * .11;
  }
  float in_ = smoothstep(0., 70. * s, d);
  vec2 off = -g * 58. * s * (.25 + .75 * in_);
  off.x += sin(p.y * .05 / s - uTime * 1.1 + sin(p.x * .005 + uTime * .3) * 2.) * 8. * s * in_;
  vec2 q = vec2(p.x, y + d * .84) + off; q.y = max(q.y, y - 6.);
  float depth = clamp(d / (uRes.y - y + 1.), 0., 1.);
  vec3 body = mix(uTop, uDeep, smoothstep(0., .8, depth));
  // Perspective: the net stretches sideways and tightens towards the surface.
  vec2 cp = mod(vec2(p.x * .0052, (p.y - y) * .0115 + 3.) / s + g * .5, 6.2832) - 250.;
  body += vec3(.6, .9, .78) * min(net(cp, uTime * .42 + 20.), 1.) * .42 * smoothstep(0., .1, depth) * (1. - smoothstep(.12, .62, depth));
  vec3 letters = vec3(ink(q), ink(q + off * .07 + vec2(1., 0.)), ink(q + off * .14 + vec2(2., 0.)));
  vec3 under = mix(body, mix(uInk, uTop, .28 + depth * .7), letters * .92);
  under += vec3(.7, .95, .86) * exp(-max(d, 0.) / 14.) * .13;
  vec3 col = mix(air, under, smoothstep(-.7, .7, d));
  col += (uInk - col) * exp(-d * d / 3.2) * .95 + uInk * exp(-abs(d) / 16.) * .05;
  col = mix(col, uDeep, smoothstep(.86, 1., t.y));
  o = vec4(col, 1.);
}`;

function cssColor(name: string) {
  const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  c.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  c.fillRect(0, 0, 1, 1);
  return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255);
}

function mount(canvas: HTMLCanvasElement, h1: HTMLElement, mark: HTMLElement) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, "#version 300 es\nin vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }"],
    [gl.FRAGMENT_SHADER, FRAG],
  ] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(program, sh);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(program, n);
  const uni = { res: u("uRes"), dpr: u("uDpr"), time: u("uTime"), line: u("uL") };
  const texture = (unit: number) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  };
  texture(0);
  texture(1);
  gl.uniform1i(u("uText"), 0);
  gl.uniform1i(u("uRip"), 1);
  for (const [n, v] of [["uAir", "--color-air"], ["uTop", "--color-shallow"], ["uDeep", "--color-bg"], ["uInk", "--color-ink"]])
    gl.uniform3fv(u(n), cssColor(v));

  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const y = new Float32Array(COLS), v = new Float32Array(COLS), out = new Float32Array(COLS);
  let W = 0, H = 0, dpr = 1, GH = 64, base = 0, cell = 1;
  let h = new Float32Array(0), hv = new Float32Array(0);

  // Draw the heading into a texture at exactly the place the browser laid it out.
  const layout = () => {
    const box = canvas.getBoundingClientRect(), r = h1.getBoundingClientRect(), m = mark.getBoundingClientRect();
    if (!box.width) return;
    W = box.width;
    H = box.height;
    dpr = Math.min(window.devicePixelRatio || 1, W < 700 ? 1.75 : 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    cell = W / GW;
    GH = Math.max(24, Math.round(H / cell));
    h = new Float32Array(GW * GH);
    hv = new Float32Array(GW * GH);
    const t = document.createElement("canvas"), c = t.getContext("2d")!, css = getComputedStyle(h1);
    t.width = canvas.width;
    t.height = canvas.height;
    const size = parseFloat(css.fontSize), text = h1.dataset.text!;
    c.font = `${css.fontWeight} ${size * dpr}px ${css.fontFamily}`;
    if ("letterSpacing" in c) c.letterSpacing = `${parseFloat(css.letterSpacing) * dpr}px`;
    const baseline = (m.bottom - box.top) * dpr, width = m.left - r.left;
    c.translate((r.left - box.left) * dpr, baseline);
    c.scale((width * dpr) / c.measureText(text).width, 1);
    c.fillText(text, 0, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t);
    base = m.bottom - box.top - size * 0.2; // through the lower part of the small letters
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uni.res, W, H);
    gl.uniform1f(uni.dpr, dpr);
  };

  const step = (dt: number) => {
    for (let i = 0; i < COLS; i++) {
      const l = y[Math.max(i - 1, 0)], r = y[Math.min(i + 1, COLS - 1)];
      v[i] += (900 * (l + r - 2 * y[i]) - 16 * y[i] - 1.3 * v[i]) * dt;
    }
    for (let i = 0; i < COLS; i++) y[i] = Math.max(-70, Math.min(70, y[i] + v[i] * dt));
    const c2 = 34 * 34;
    for (let j = 1; j < GH - 1; j++)
      for (let i = 1; i < GW - 1; i++) {
        const k = j * GW + i;
        hv[k] += (c2 * (h[k - 1] + h[k + 1] + h[k - GW] + h[k + GW] - 4 * h[k]) - 1.1 * hv[k]) * dt;
      }
    for (let k = 0; k < h.length; k++) h[k] += hv[k] * dt;
  };

  let level = 0, time = 0;
  const draw = () => {
    for (let i = 0; i < COLS; i++) {
      const x = i / (COLS - 1);
      out[i] = base + level + y[i] + Math.sin(x * 9 + time * 0.8) * 4 + Math.sin(x * 21 - time * 1.25) * 2.2;
    }
    gl.uniform1fv(uni.line, out);
    gl.uniform1f(uni.time, time);
    gl.activeTexture(gl.TEXTURE1);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, GW, GH, 0, gl.RED, gl.FLOAT, h);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  let raf = 0, last = 0, acc = 0, seen = true, lastScroll = window.scrollY;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, 1 / 20);
    last = now;
    time += dt;
    // Scrolling lifts the water over the name and gives the surface a shove.
    const sy = window.scrollY, moved = sy - lastScroll;
    lastScroll = sy;
    level += (-sy * 0.62 - level) * Math.min(1, dt * 9);
    if (moved) for (let i = 0; i < COLS; i++) v[i] -= moved * (0.6 + 0.9 * Math.sin(i * 0.42 + time * 2));
    acc += dt;
    for (let n = 0; acc >= STEP && n < 6; n++, acc -= STEP) step(STEP);
    draw();
  };
  const sync = () => {
    cancelAnimationFrame(raf);
    if (still.matches) return draw();
    if (seen && !document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };

  // The cursor drags through the water; crossing the surface lifts or pushes it.
  let prev: { x: number; y: number } | null = null;
  const poke = (x: number, py: number, amount: number, radius: number) => {
    const cx = x / cell, cy = py / cell, r = radius / cell, R = Math.ceil(r * 2.4);
    for (let j = Math.max(1, Math.floor(cy - R)); j <= Math.min(GH - 2, cy + R); j++)
      for (let i = Math.max(1, Math.floor(cx - R)); i <= Math.min(GW - 2, cx + R); i++)
        hv[j * GW + i] -= amount * Math.exp(-((i - cx) ** 2 + (j - cy) ** 2) / (r * r));
  };
  const press = (x: number, py: number, amount: number, width: number) => {
    const near = Math.exp(-(((py - base - level) / 90) ** 2)), c = (x / W) * (COLS - 1), w = (width / W) * COLS;
    for (let i = 0; i < COLS; i++) v[i] += amount * near * Math.exp(-(((i - c) / w) ** 2));
  };
  const move = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect(), p = { x: e.clientX - b.left, y: e.clientY - b.top };
    if (prev && p.y > 0 && p.y < H) {
      const dx = p.x - prev.x, dy = p.y - prev.y, dist = Math.min(Math.hypot(dx, dy), 80);
      if (p.y > base + level - 10) poke(p.x, p.y, dist * 0.55, 34);
      press(p.x, p.y, Math.max(-60, Math.min(60, dy)) * 5 + dist * 1.6, 46);
    }
    prev = p;
  };
  const down = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect(), x = e.clientX - b.left, py = e.clientY - b.top;
    if (py < 0 || py > H) return;
    poke(x, Math.max(py, base + level + 12), 90, 30);
    press(x, base + level, 520, 40);
  };
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("pointerdown", down, { passive: true });
  document.addEventListener("visibilitychange", sync);
  still.addEventListener("change", sync);
  const io = new IntersectionObserver(([e]) => ((seen = e.isIntersecting), sync()));
  io.observe(canvas);
  const ro = new ResizeObserver(() => (layout(), draw()));
  ro.observe(canvas);
  ro.observe(h1);
  layout();
  sync();
  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerdown", down);
    document.removeEventListener("visibilitychange", sync);
    still.removeEventListener("change", sync);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}

export default function WaterName({ text }: { text: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const h1 = useRef<HTMLHeadingElement>(null);
  const mark = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let stop: (() => void) | null = null, gone = false;
    const root = h1.current!.closest<HTMLElement>("[data-water]")!;
    document.fonts.load(`400 100px ${getComputedStyle(h1.current!).fontFamily}`, text).finally(() => {
      if (gone || !canvas.current || !h1.current || !mark.current) return;
      stop = mount(canvas.current, h1.current, mark.current);
      if (stop) root.dataset.water = "live";
    });
    return () => {
      gone = true;
      stop?.();
    };
  }, [text]);

  return (
    <>
      <canvas ref={canvas} aria-hidden="true" className="water-canvas absolute inset-0 h-full w-full" />
      <h1 ref={h1} data-text={text} className="water-name relative w-max whitespace-nowrap font-serif">
        {text}
        {/* Zero-size marker: its box gives the text's width and baseline. */}
        <span ref={mark} className="inline-block size-0" />
      </h1>
    </>
  );
}
