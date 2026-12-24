import { W, H, rng, P, polar, TAU, range, text, svg, curve } from "./lib.js";

const FRAG = `precision highp float; uniform vec2 res;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float cone(vec3 p,vec3 a,vec3 b,float r,float s){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return (length(q-d*h)-mix(r,s,h))*.9;}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cylz(vec3 p,float r,float h){vec2 d=abs(vec2(length(p.xy),p.z))-vec2(r,h)+.015;return min(max(d.x,d.y),0.)+length(max(d,0.))-.015;}
float plane(vec3 p){
  float d=cap(p,vec3(-.40,.03,0),vec3(.42,0,0),.085); d=smin(d,cone(p,vec3(-.3,.02,0),vec3(-.66,.07,0),.08,.02),.05);
  vec3 q=p; q.z=abs(q.z); vec3 w=q; w.x+=w.z*.55; w.y+=.03-w.z*.08;
  d=smin(d,box(w-vec3(.10,0,.33),vec3(.13-.09*clamp(w.z/.7,0.,1.),.022,.36),.02),.06);
  w=q; w.x+=w.z*.6; w.y-=w.z*.42; d=smin(d,box(w-vec3(-.55,.07,.12),vec3(.07,.016,.15),.014),.04);
  w=p; w.x+=w.y*.6; d=smin(d,box(w-vec3(-.47,.18,0),vec3(.075,.15,.016),.014),.04);
  return smin(d,cap(q,vec3(-.02,-.09,.27),vec3(.13,-.09,.27),.042),.03);}
float umb(vec3 p){
  float a=atan(p.z,p.x),l=length(p.xz); vec3 q=p; q.y*=1.18; float R=.60-.022*abs(sin(a*4.))*smoothstep(.1,.5,l);
  float d=abs(length(q)-R)-.014; d=max(d,.16+.07*abs(cos(a*4.))*-1.-p.y+.0)*.8;
  d=smin(d,cap(p,vec3(0,-.62,0),vec3(0,.60,0),.02),.03);
  vec3 h=p-vec3(.09,-.62,0); float t=length(vec2(length(h.xy)-.09,h.z))-.028; t=max(t,h.y); return smin(d,min(t,length(h-vec3(.09,0,0))-.028),.03);}
float loco(vec3 p){
  float d=cap(p.yxz,vec3(.33,-.18,0),vec3(.33,.40,0),.155);
  d=smin(d,box(p-vec3(-.30,.41,0),vec3(.17,.25,.19),.03),.03);
  d=max(d,-box(p-vec3(-.30,.50,0),vec3(.085,.075,.5),.02));
  d=smin(d,box(p-vec3(-.30,.68,0),vec3(.22,.026,.23),.02),.02);
  d=smin(d,box(p-vec3(.03,.16,0),vec3(.50,.045,.17),.02),.03);
  d=smin(d,cone(p,vec3(.36,.45,0),vec3(.36,.70,0),.045,.085),.03);
  d=smin(d,length(p-vec3(.08,.50,0))-.075,.03);
  d=smin(d,cap(p,vec3(.54,.13,-.1),vec3(.64,.05,-.1),.03),.04); d=smin(d,cap(p,vec3(.54,.13,.1),vec3(.64,.05,.1),.03),.04);
  vec3 q=p; q.z=abs(q.z)-.17; d=min(d,cylz(q-vec3(-.28,.13,0),.13,.03)); d=min(d,cylz(q-vec3(.03,.10,0),.10,.03)); return min(d,cylz(q-vec3(.30,.10,0),.10,.03));}
const vec3 C=vec3(.42,-.16,0.);
float map(vec3 p){
  float b=length(p-C)-1.0+.012*sin(p.x*4.+1.)*sin(p.y*3.4)*sin(p.z*3.+.6);
  vec3 q=p-vec3(2.10,1.02,.25); float g=length(q)-1.05,o;
  if(g<.35){q.xy=rot(-.50)*q.xy; q.yz=rot(-.95)*q.yz; o=plane(q);}else o=g;
  o=smin(o,cone(p,vec3(1.12,.42,.10),vec3(1.62,.76,.22),.075,.022),.10); b=smin(b,o,.34);
  q=p-vec3(-.62,1.02,.25); g=length(q)-.95; if(g<.35){q.xy=rot(.52)*q.xy; q.yz=rot(.16)*q.yz; o=umb(q);}else o=g; b=smin(b,cone(p,vec3(.0,.58,.22),vec3(-.115,.93,.36),.13,.075),.30); b=smin(b,o,.10);
  q=p-vec3(1.98,-1.20,.35); g=length(q-vec3(0,.3,0))-.95; if(g<.35){q.xz=rot(.42)*q.xz; o=loco(q);}else o=g; b=smin(b,o,.28);
  b=smin(b,cone(p,vec3(1.1,-.75,.2),vec3(1.72,-.86,.4),.24,.13),.22);
  b=min(b,length(p-vec3(-.76,.02,.35))-.115);
  b=min(b,length(p-vec3(-1.02,.16,.4))-.062); b=min(b,length(p-vec3(-1.20,.33,.3))-.030);
  b=min(b,length(p-vec3(1.52,.30,.5))-.050); b=min(b,length(p-vec3(1.26,1.16,.2))-.075); b=min(b,length(p-vec3(1.08,1.42,.1))-.035);
  return b;}
vec3 nrm(vec3 p){vec2 e=vec2(.002,-.002);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
const float FL=-1.20; const vec3 BASE=vec3(.672,.644,.604);
float sb(vec2 u,vec2 s,float f){vec2 d=abs(u)-s;return 1.-smoothstep(-f,f,max(d.x,d.y));}
vec3 env(vec3 d){
  vec3 c=mix(vec3(.05,.045,.04),vec3(.20,.185,.17),smoothstep(-.2,.9,d.y));
  if(d.y<0.)c=mix(c,BASE*.55,smoothstep(-.12,-.7,d.y));
  if(d.y>.02){vec2 u=d.xz/d.y; c+=vec3(1.,.97,.92)*13.*sb(u-vec2(-.85,.75),vec2(.62,.42),.05); c+=vec3(1.,.97,.92)*4.*sb(u-vec2(.75,.55),vec2(.10,.75),.05);}
  if(d.x>.05){vec2 u=vec2(d.y,d.z)/d.x; c+=vec3(1.,.36,.10)*7.*sb(u-vec2(.05,-.42),vec2(1.5,.30),.10)*smoothstep(-.62,-.08,d.y);}
  if(d.x<-.05){vec2 u=vec2(d.y,d.z)/-d.x; c+=vec3(1.,.55,.28)*2.6*sb(u-vec2(-.15,-.75),vec2(.9,.10),.05)*smoothstep(-.62,-.08,d.y);}
  return c;}
float march(vec3 o,vec3 d,float t,float m){for(int i=0;i<320;i++){float h=map(o+d*t);if(h<.0003*t)return t;t+=h*.6;if(t>m)break;}return -1.;}
float occ(vec3 p,vec3 n){float a=0.,s=1.;for(int i=1;i<6;i++){float h=.09*float(i);a+=(h-map(p+n*h))*s;s*=.72;}return clamp(1.-1.1*a,0.,1.);}
vec3 floorCol(vec3 p){
  vec3 L=normalize(vec3(-.45,1.,.35)); float s=1.,t=.03; for(int i=0;i<110;i++){float h=map(p+L*t);s=min(s,3.2*h/t);t+=clamp(h*.35,.012,.09);if(s<.01||t>4.)break;}
  s=clamp(s,0.,1.); s=s*s*(3.-2.*s); return BASE*mix(vec3(.50,.45,.41),vec3(1.),s)*mix(.45,1.,occ(p,vec3(0,1,0)));}
vec3 ink(vec3 p,vec3 d,vec3 n,vec3 r){float f=.065+.935*pow(1.-max(dot(n,-d),0.),5.);return vec3(.0025,.0022,.002)+r*f;}
vec3 shade(vec3 o,vec3 d){
  float t=march(o,d,3.,12.),f=(FL-o.y)/d.y; vec3 wall=BASE*(1.04-.05*dot(d.xy,d.xy)*4.);
  if(t<0.||(f>0.&&f<t)){ if(f<0.||f>12.)return wall; vec3 p=o+d*f,c=floorCol(p),r=reflect(d,vec3(0,1,0)); float h=march(p,r,.02,4.);
    if(h>0.){vec3 q=p+r*h,n=nrm(q);c=mix(c,ink(q,r,n,env(reflect(r,n))),.30*exp(-1.1*h));}
    return mix(c,wall,smoothstep(7.2,10.5,f)); }
  vec3 p=o+d*t,n=nrm(p),r=reflect(d,n),c=env(r); if(r.y<-.02){float g=(FL-p.y)/r.y; vec3 q=p+r*g; c=mix(c,floorCol(q),exp(-.18*g));}
  c*=mix(.30,1.,smoothstep(0.,.85,occ(p,n)));
  return ink(p,d,n,c);}
vec3 px(vec2 f){vec2 u=(f-.5*res)/res.y*3.75; vec3 o=vec3(0.,.55,7.2),c=shade(o,normalize(vec3(u.x,u.y-.55,-7.2))); c=c*(1.+c*.12)/(1.+c*.35); return pow(c*1.17,vec3(.4545));}
void main(){vec2 f=gl_FragCoord.xy; gl_FragColor=vec4((px(f+vec2(-.125,-.375))+px(f+vec2(.375,-.125))+px(f+vec2(.125,.375))+px(f+vec2(-.375,.125)))*.25,1.);}`;

// The app's black liquid ball, mid-thought: an umbrella, a plane and a train are being pulled out of it.
export async function tars() {
  const S = 2, c = Object.assign(document.createElement("canvas"), { width: W * S, height: H * S }), gl = c.getContext("webgl", { preserveDrawingBuffer: true, antialias: false });
  const pr = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"], [gl.FRAGMENT_SHADER, FRAG]]) {
    const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); gl.attachShader(pr, sh);
  }
  gl.linkProgram(pr); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "p"); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.uniform2f(gl.getUniformLocation(pr, "res"), c.width, c.height); gl.enable(gl.SCISSOR_TEST);
  // Small tiles keep each draw short enough for the software renderer's watchdog.
  for (let y = 0; y < c.height; y += 100) for (let x = 0; x < c.width; x += 200) { gl.scissor(x, y, 200, 100); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); }
  const d = document.createElement("div"); d.style.cssText = `position:relative;width:${W}px;height:${H}px`; c.style.cssText = `width:${W}px;height:${H}px`;
  d.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="position:absolute;inset:0">${text("TARS", 54, 690, 244, "Big Shoulders Display", "#17130f", 'font-weight="800" letter-spacing="-2"')}</svg>`;
  d.prepend(c); return d;
}

// Three waves leave the PC as an E and cross into a browser window unchanged: only the colour flips.
export function etherwave() {
  const O = "#ff5a0a", K = "#0b0908", x0 = 144, ys = [176, 304, 432], th = 68, wx = 660, r = rng(5);
  const wave = (y) => curve(Array.from({ length: 80 }, (_, i) => { const x = x0 + i * 14, t = Math.max(0, Math.min(1, (x - 330) / 240)), e = t * t * (3 - 2 * t); return [x, y + Math.sin((x - 330) / 49) * 40 * e]; }));
  const E = (c) => `<g fill="none" stroke="${c}" stroke-width="${th}"><path d="M${x0} ${ys[0] - th / 2}V${ys[2] + th / 2}" stroke-width="96"/>${ys.map((y) => `<path d="${wave(y)}"/>`).join("")}</g>`;
  // Every sample is drawn, none thrown away: the raw waveform runs edge to edge behind the mark.
  const bars = Array.from({ length: 121 }, (_, i) => { const a = 24 + 330 * Math.abs(Math.sin(i * 0.052 + 0.35)) ** 1.4 * (0.5 + 0.5 * Math.abs(Math.sin(i * 0.61))) * (0.75 + r() * 0.25); return `M${i * 10} ${(304 - a).toFixed(1)}V${(304 + a).toFixed(1)}`; }).join("");
  const pcm = (c) => `<path d="${bars}" stroke="${c}" stroke-width="4"/>`, win = `<path d="M${W + 10} 44H${wx + 36}a36 36 0 0 0 -36 36V556a36 36 0 0 0 36 36H${W + 10}Z"/>`;
  return svg(O, `${pcm("#ee4a00")}${E(K)}<g fill="${K}">${win}</g><g clip-path="url(#ew)">${pcm("#33160a")}${E(O)}<rect x="${wx}" y="44" width="560" height="46" fill="${K}"/><g fill="${O}">${range(3, (i) => `<circle cx="${wx + 40 + i * 28}" cy="68" r="8"/>`)}</g></g>
    ${text("EtherWave", 92, 698, 92, "Unbounded", K, 'font-weight="700" letter-spacing="-5"')}`, `<clipPath id="ew">${win}</clipPath>`);
}

// Ayn and A share one stroke: the bar of the A is the middle of the Arabic letter. Speech enters as sound on the right and leaves as script on the left.
function tarjuman() {
  const Y = "#ffd021", B = "#2340e6", R = "#ff4438", D = "#160f4d", w = 80, my = 326, ax = 806;
  const ayn = `M622 150C556 84 436 104 430 208C426 292 510 ${my} 600 ${my}H980M640 ${my}C476 ${my} 384 392 384 474C384 574 500 618 606 562`;
  const foot = (s) => ax + s * 142, A = `M${foot(-1)} 632L${ax} 96L${foot(1)} 632`, rx = (y) => ax + (142 * (y - 96)) / 536;
  const snd = range(15, (i) => { const a = 16 + 118 * Math.abs(Math.sin(i * 1.27 + 0.5)) * Math.min(1, 0.35 + i / 12); return `<path d="M${948 + i * 25} ${my - a}V${my + a}"/>`; });
  const left = `<circle cx="452" cy="${my + 24}" r="318"/><path d="M190 520L96 672L372 640L420 560Z"/>`, right = `<circle cx="826" cy="${my + 24}" r="318"/><path d="M1080 520L1160 672L906 640L858 560Z"/>`;
  return svg(Y, `<g fill="#fff0b8">${left}</g><g fill="#ffb3bd">${right}</g><g clip-path="url(#tl)"><g fill="#ff9a5c">${right}</g></g>
    <g clip-path="url(#tc)"><path d="${ayn}" fill="none" stroke="${B}" stroke-width="${w}"/></g><path d="${A}" fill="none" stroke="${R}" stroke-width="${w}" stroke-linejoin="bevel"/>
    <path d="${ayn}" fill="none" stroke="${D}" stroke-width="${w}" mask="url(#tm)"/><g stroke="${R}" stroke-width="12" stroke-linecap="round">${snd}</g>
    ${text("ترجمان", 54, my + 26, 128, "Reem Kufi", D, 'font-weight="700"')}${text("Tarjuman", 56, 698, 88, "Reem Kufi", D, 'font-weight="700"')}`,
    `<clipPath id="tl">${left}</clipPath><clipPath id="tc"><path d="M0 0H${ax}L${rx(H)} ${H}H0Z"/></clipPath><mask id="tm" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><path d="${A}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linejoin="bevel"/></mask>`);
}

// Sound rings close in on an ear drawn as a cochlea, with a lens at its centre. Outside it the audiogram is a blur; inside, it is sharp.
export function audiolens() {
  const cx = 776, cy = 350, bg = "#fbc9b0", K = "#4a1730", red = "#e0263c", blue = "#2456d6", R = 158;
  const f = (i) => cx - 846 + i * 94, right = [-226, -196, -204, -172, -160, -138, -112, -100, -82, -60, 4, 50, 92, 120, 168], left = [-122, -92, -100, -66, -58, -30, -12, -8, 4, 40, 96, 150, 190, 236, 262];
  const plot = (sharp) => {
    const L = (a, c, m, dash) => `<path d="${P(a.map((y, i) => [f(i), cy + y]), false)}" stroke="${c}" stroke-width="${sharp ? 7 : 22}" ${dash}/>${a.map((y, i) => m(f(i), cy + y)).join("")}`, s = sharp ? 20 : 34, bw = sharp ? 9 : 21;
    return `<g fill="none">${L(left, blue, (x, y) => `<path d="M${x - s} ${y - s}l${2 * s} ${2 * s}m0 ${-2 * s}l${-2 * s} ${2 * s}" stroke="${blue}" stroke-width="${bw}" stroke-linecap="round"/>`, sharp ? 'stroke-dasharray="15 10"' : "")}${L(right, red, (x, y) => `<circle cx="${x}" cy="${y}" r="${s}" stroke="${red}" stroke-width="${bw}" fill="${sharp ? "#fffaf4" : "none"}"/>`, "")}</g>`; };
  const grid = range(9, (i) => `<path d="M${f(5 + i)} 0V${H}M0 ${cy - 188 + i * 47}H${W}"/>`);
  const rings = range(7, (i) => `<circle cx="${cx}" cy="${cy}" r="${960 - i * 92}" fill="${i % 2 ? "#fbc9b0" : "#f8b99c"}"/>`);
  // Tapered spiral: thin at the apex, thick at the mouth, ending in the ear lobe.
  const N = 220, a1 = 2.05 + TAU * 2, a0 = a1 - TAU * 1.9, mid = (t) => [a0 + (a1 - a0) * t, R + 6 + 100 * t ** 1.25], wd = (t) => 4 + 21 * t;
  // The outer turn stretches into the tilted oval of an outer ear.
  const ear = (r, a, t) => { const k = 0.16 * t ** 1.5, x = r * Math.cos(a), y = r * Math.sin(a) * (1 + k), q = 0.24 * t; return [cx + x * Math.cos(q) - y * Math.sin(q), cy + x * Math.sin(q) + y * Math.cos(q)]; };
  const side = (s) => Array.from({ length: N + 1 }, (_, i) => { const [a, r] = mid(i / N); return ear(r + s * wd(i / N), a, i / N); }), [ea, er] = mid(1), [ex, ey] = ear(er, ea, 1);
  return svg(bg, `${rings}<g filter="url(#ab)" opacity=".85">${plot(false)}</g><path d="${curve(side(1).slice(-117), true)}" fill="#fde3d3"/><circle cx="${cx}" cy="${cy}" r="${R + 4}" fill="#fffaf4"/><g clip-path="url(#al)"><g stroke="#f0d6c5" stroke-width="2.5">${grid}</g>${plot(true)}</g>
    <path d="${curve(side(1))}${curve(side(-1).reverse()).replace("M", "L")}Z" fill="${K}"/><circle cx="${ex}" cy="${ey}" r="34" fill="${K}"/>
    ${text("AudioLens", 58, 692, 96, "Bricolage Grotesque", K, 'font-weight="800" letter-spacing="-4"')}`,
    `<clipPath id="al"><circle cx="${cx}" cy="${cy}" r="${R + 4}"/></clipPath><filter id="ab" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="13"/></filter>`);
}

export default { "tarjuman-live": tarjuman };
