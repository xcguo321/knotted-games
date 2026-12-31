// The stage behind every screen: a velvet curtain, one warm lamp, and whatever hangs from the cords.
// The page says what to show with empty boxes (data-toy, data-logo, data-rope, data-board) and the stage fills them.
import * as THREE from './three.js';
import { Cord, smooth, weaveOver, cordMaterial, toy, ring, brass, COLORS, LOGO, LOGO_BAR } from './toys.js';

const canvas = document.getElementById('stage'), app = document.getElementById('app');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, CREAM = '#F6E9D2', want = (() => { try { return localStorage.getItem('kg_q'); } catch (e) { return ''; } })(), best = want === 'best' || want === 'low'; // for testing
const lerp = (a, b, t) => a + (b - a) * t, ease = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3), inOut = t => { t = Math.min(1, Math.max(0, t)); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

const gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.06;
gl.shadowMap.enabled = want !== 'low'; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.shadowMap.autoUpdate = false;
const scene = new THREE.Scene(), FOV = 20, cam = new THREE.PerspectiveCamera(FOV, 1, 50, 9000);
let W = 0, H = 0, D = 0, dpr = 1, cap = want === 'low' ? .5 : 2, dirty = 3, T = 0;
const wx = x => x - W / 2, wy = y => H / 2 - y; // from the page's pixels to the stage

// ---------- light ----------
{ // a small photo studio, only seen as reflections
  const room = new THREE.Scene(); room.background = new THREE.Color('#1c0709');
  const panel = (w, h, x, y, z, c, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
  panel(5, 5, -5, 6, 5, '#fff1dc', 9); panel(1.6, 7, 7, 1, 2, '#ffcab0', 5); panel(8, 2, 0, -7, 2, '#b2584a', 1.6); panel(6, 3, 0, 8, -3, '#ffffff', 2);
  const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(room, .04).texture; scene.environmentIntensity = .72; pm.dispose();
}
const key = new THREE.DirectionalLight('#fff0da', 2.5), fill = new THREE.HemisphereLight('#ffe9d6', '#4a1016', .55); key.castShadow = true; key.shadow.bias = -.0016; key.shadow.normalBias = 1.2; scene.add(key, key.target, fill);

// ---------- curtain ----------
// The same velvet for every game. Only the colour of the light changes.
const GEL = { home: '#7E1420', bet: '#7E1420', closest: '#123A86', survey: '#0A5A57', untangle: '#8A4A12', math: '#4B2A8C', draw: '#8F6410' };
const U = { tint: { value: new THREE.Color(GEL.home) }, lamp: { value: new THREE.Vector3(0, 120, 520) }, power: { value: 1 }, time: { value: 0 }, hv: { value: new THREE.Vector2(1, 1) }, fs: { value: 90 }, dots: { value: 1 }, map: { value: null }, mat: { value: new THREE.Matrix4() }, sh: { value: 0 } };
const wall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
  uniforms: U, depthWrite: false,
  vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
  fragmentShader: `
    #include <packing>
    uniform vec3 tint, lamp; uniform vec2 hv; uniform float power, time, sh, fs, dots; uniform sampler2D map; uniform mat4 mat; varying vec3 w;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float fold(vec2 p){ float y = p.y, x = p.x / fs + sin(y * .0017 + 1.3) * .16 + sin(y * .0053 + p.x * .008) * .05;
      float a = sin(x * 6.283 + sin(x * 2.1 + .6) * 1.5 + sin(y * .0011) * .8), b = sin(x * 13.9 + sin(x * 3.3 + y * .0012) * 1.7 + 1.1), c = sin(x * 2.4 - .7);
      return a * .62 + (1. - abs(a)) * .34 + b * .17 + c * .5; }
    void main(){
      vec2 p = w.xy; float h = fold(p), hx = dFdx(h) * dots, hy = dFdy(h) * dots;
      vec3 n = normalize(vec3(-hx * fs * .42, -hy * fs * .42, 1.)), l = normalize(vec3((lamp.xy - p) * .55 + vec2(-lamp.z * .34, lamp.z * .3), lamp.z * .8));
      float d = length((p - lamp.xy) * vec2(1., .82)) / lamp.z, spot = exp(-d * d * 1.15), lit = max(dot(n, l), 0.);
      float nap = hash(floor(p * 1.4)) * .10 + hash(floor(p * vec2(2.6, .22))) * .08;
      float shade = 1.;
      if (sh > .5) { vec4 q = mat * vec4(w, 1.); vec3 c = q.xyz / q.w; float a = hash(gl_FragCoord.xy) * 6.283, s = 0.; vec2 v = vec2(cos(a), sin(a));
        for (int i = 0; i < 14; i++) { v = mat2(-.7374, .6755, -.6755, -.7374) * v; vec2 o = c.xy + v * sqrt((float(i) + .5) / 14.) * .0115; if (o.x > 0. && o.x < 1. && o.y > 0. && o.y < 1.) s += step(unpackRGBAToDepth(texture2D(map, o)), c.z - .004); }
        shade = 1. - s / 14. * .62; }
      float deep = smoothstep(-1.25, .75, h), edge = pow(1. - n.z, 1.35);
      vec3 col = tint * (.035 + (lit * lit * 1.05 + nap * .8) * mix(.34, 1., deep) * spot * power * shade);
      col += (tint * 1.5 + vec3(.05, .025, .015)) * edge * lit * deep * .95 * spot * power * (shade * .7 + .3);
      col *= .55 + .45 * smoothstep(1.25, .35, length(p / hv)); col += (hash(gl_FragCoord.xy + fract(time)) - .5) * .012;
      gl_FragColor = vec4(max(col, 0.), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
wall.position.z = -170; wall.renderOrder = -5; scene.add(wall);
let gelTo = new THREE.Color(GEL.home), powerTo = 1, lampTo = [0, .14], flash = 0;

function size() {
  const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; if (w === W && h === H && dpr === Math.min(devicePixelRatio || 1, cap)) return false;
  W = w; H = h; dpr = Math.min(devicePixelRatio || 1, cap); if (W * H * dpr * dpr > 4.2e6) dpr = Math.sqrt(4.2e6 / W / H);
  gl.setPixelRatio(dpr); gl.setSize(W, H, false); U.dots.value = dpr; D = H / 2 / Math.tan(FOV * Math.PI / 360); cam.aspect = W / H; cam.position.set(0, 0, D); cam.near = D * .4; cam.far = D * 2.2; cam.updateProjectionMatrix();
  const k = 1 + 170 / D + .04; wall.scale.set(W * k, H * k, 1); U.hv.value.set(W / 2 + 40, H / 2 + 40); U.fs.value = Math.max(74, Math.min(170, W * .19));
  key.position.set(-W * .32 - 120, H * .42 + 160, 760); const c = key.shadow.camera, m = 150; c.left = -W / 2 - m; c.right = W / 2 + m; c.top = H / 2 + m; c.bottom = -H / 2 - m; c.near = 100; c.far = 2600; c.updateProjectionMatrix();
  const s = Math.min(2048, gl.capabilities.maxTextureSize); if (key.shadow.mapSize.x !== s) { key.shadow.mapSize.set(s, s); }
  dirty = 3; return true;
}

// ---------- hanging toys ----------
const bodies = {}, body = i => { bodies[i] = bodies[i] || toy(i); return bodies[i].clone(); };
const KNOT = (() => { const p = []; for (let i = 0; i <= 90; i++) { const t = i / 90 * Math.PI * 2; p.push([(1.55 + .72 * Math.cos(3 * t)) * Math.cos(2 * t), (1.55 + .72 * Math.cos(3 * t)) * Math.sin(2 * t), .86 * Math.sin(3 * t)]); } const c = new Cord(91, .78, CREAM); c.lay_(p, 0, 0); return c.geo; })();
const spring = (o, x, v, to, k, c, dt) => { o[v] += ((to - o[x]) * k - o[v] * c) * dt; o[x] += o[v] * dt; };
const bend = (a, m, e, t) => (1 - t) * (1 - t) * a + 2 * t * (1 - t) * m + t * t * e;
class Hang {
  constructor(id, av) {
    this.id = id; this.av = av; this.g = new THREE.Group(); this.swing = new THREE.Group(); this.toy = body(av); this.toy.add(ring()); this.bow = new THREE.Mesh(KNOT, cordMaterial(CREAM)); this.bow.castShadow = true; this.swing.add(this.toy, this.bow); this.g.add(this.swing); scene.add(this.g);
    this.n = 30; this.cord = new Cord(this.n, 1, CREAM); scene.add(this.cord.mesh); this.knots = []; this.ph = Math.random() * 6.28;
    Object.assign(this, { x: 0, vx: 0, y: 0, vy: 0, len: 0, vl: 0, th: (Math.random() - .5) * .1, w: 0, yaw: (Math.random() - .5) * .9, wyaw: 0, s: 1, vs: 0, wait: 0, gone: false, rope: null });
  }
  aim(o) { // x and y are the middle of the toy, top is where its cord is tied
    const first = !this.to; this.to = { ...this.to, ...o }; if (first) { this.x = o.x; this.y = o.top; this.s = o.s; this.len = calm ? o.top - o.y : 0; this.wait = calm ? 0 : o.wait || 0; }
  }
  step(dt) {
    if (this.wait > 0) { this.wait -= dt; this.g.visible = this.cord.mesh.visible = false; return; } this.g.visible = this.cord.mesh.visible = true;
    const o = this.to, L = this.gone ? -o.s : o.top - o.y, pv = this.vx, q = o.stiff || 1; spring(this, 'x', 'vx', o.x, 90 * q, 16 * Math.sqrt(q), dt); if (this.rope) { this.y = o.top; this.vy = 0; } else spring(this, 'y', 'vy', o.top, 90, 18, dt);
    spring(this, 'len', 'vl', L, this.gone ? 60 : 74 * Math.sqrt(q), this.gone ? 13 : 8.6 * Math.sqrt(q), dt); spring(this, 's', 'vs', o.s, 110, 15, dt); if (this.grab) this.w = (this.grab - this.th) * 14; else this.w += (-24 * Math.sin(this.th) - 1.35 * this.w - (this.vx - pv) / dt * .0052 / Math.sqrt(q) + (calm ? 0 : Math.sin(T * 1.25 + this.ph) * .16)) * dt;
    this.th = Math.max(-1.2, Math.min(1.2, this.th + this.w * dt)); this.wyaw += (-6.2 * this.yaw - .62 * this.wyaw + (calm ? 0 : Math.sin(T * .8 + this.ph * 2) * .34)) * dt; this.yaw += this.wyaw * dt;
  }
  pose() {
    if (!this.g.visible) return; const o = this.to, s = this.s, r = o.r || Math.max(1.7, s * .031), L = Math.max(0, this.len - s * .6), c = Math.cos(this.th), n = Math.sin(this.th), z = o.z || 0;
    this.g.position.set(this.x + n * (L + s * .6), this.y - c * (L + s * .6), z); this.swing.rotation.z = this.th * 1.12 + this.w * .02; this.toy.rotation.y = this.yaw; this.toy.scale.setScalar(s); this.bow.position.y = s * .612 + r * 1.5; this.bow.scale.setScalar(r * .82); this.bow.rotation.set(1.05, .6, 0);
    const ex = this.x + n * L, ey = this.y - c * L, mx = (this.x + ex) / 2 - c * this.w * L * .035, my = (this.y + ey) / 2 - n * this.w * L * .035, pts = []; this.cord.r = r; this.cord.lay = r * 5.2;
    for (let i = 0; i < this.n; i++) { const t = i / (this.n - 1); pts.push([bend(this.x, mx, ex, t), bend(this.y, my, ey, t), z]); } this.cord.lay_(pts, 0, 0); if (!this.knots.length) return;
    const all = this.knots.reduce((a, k) => a + (k.big ? 9.6 : 4.7) * r, s * .1), fit = Math.min(1, (L - r * 5) / all); let up = s * .1 * fit;
    for (const k of this.knots) { if (k.go) k.t = Math.min(1, k.t + .05); const t = 1 - Math.min(1, up / Math.max(1, L)), e = k.t < 1 ? ease(k.t) * (1 + Math.sin(k.t * Math.PI) * .35) : 1; k.m.position.set(bend(this.x, mx, ex, t), bend(this.y, my, ey, t), z); k.m.rotation.set(1.05, k.a, this.th); k.m.scale.setScalar(Math.max(.001, r * (k.big ? 2.25 : .98) * e * Math.max(.5, fit))); k.m.visible = k.t > 0 && fit > .1; up += r * (k.big ? 9.6 : 4.7) * fit; }
  }
  tie(score) { // a big knot is 5, a small knot is 1
    const big = Math.floor(score / 5), n = big + score % 5; if (this.knots.length === n) return; while (this.knots.length > n) scene.remove(this.knots.pop().m);
    for (let i = this.knots.length; i < n; i++) { const m = new THREE.Mesh(KNOT, cordMaterial(COLORS[this.av])); m.castShadow = true; m.visible = false; scene.add(m); const k = { m, big: i < big, t: 0, a: i * 1.9, go: false }; this.knots.push(k); setTimeout(() => { k.go = true; this.w += .12 * (i % 2 ? 1 : -1); wake(); if (S.onknot) S.onknot(i, n); }, calm ? 0 : 700 + i * Math.min(90, 1600 / n)); }
  }
  drop() { scene.remove(this.g, this.cord.mesh); this.knots.forEach(k => scene.remove(k.m)); this.cord.geo.dispose(); }
}
const cast = new Map();

// ---------- the title ----------
const logo = { on: false, t: 0, g: new THREE.Group() }; scene.add(logo.g);
function layLogo(r) {
  const s = r.w / 7.55, X = x => wx(r.x) + (x + .06) * s, Y = y => wy(r.y + r.h) + (y + 1.05) * s, rad = Math.max(2.4, s * .098);
  if (logo.s === s && logo.y === r.y && logo.x === r.x) return; logo.s = s; logo.y = r.y; logo.x = r.x; logo.g.clear();
  const path = LOGO.map(p => [X(p[0]), Y(p[1]), 0]); path[0][1] = path[1][1] = H / 2 + 60; path[1][1] = lerp(path[0][1], path[2][1], .5);
  const pts = weaveOver(smooth(path, Math.max(2, rad * .62)), rad), bar = smooth(LOGO_BAR.map(p => [X(p[0]), Y(p[1]), p[2] * rad]), Math.max(2, rad * .6));
  logo.main = new Cord(pts.length, rad, CREAM); logo.main.lay_(pts, 0, 0); logo.bar = new Cord(bar.length, rad * .86, '#E8702A'); logo.bar.lay_(bar); logo.end = pts[pts.length - 1]; logo.r = rad; logo.g.add(logo.main.mesh, logo.bar.mesh); dirty = 3;
}

// ---------- ropes across the stage ----------
// Toys hang from them. On an answer, a brass ring slides along to the right place.
const hoop = () => { const m = new THREE.Mesh(new THREE.TorusGeometry(15, 3.6, 18, 48), brass()); m.rotation.y = Math.PI / 2 - .5; m.castShadow = true; return m; };
class Rope {
  constructor() { this.cord = new Cord(90, 5, CREAM); scene.add(this.cord.mesh); Object.assign(this, { t: 0, amp: 0, drop: calm ? 0 : 170, vd: 0, push: 0, x: -W, key: null, passed: new Set() }); }
  at(x) { return this.y - Math.sin((x + W / 2 + 60) / (W + 120) * Math.PI) * 7 + this.drop; }
  set(r, d, key) {
    const X = v => wx(r.x + 30 + v * (r.w - 60)); this.y = wy(r.y); this.gone = false; if (d.slide) { this.x = X(d.marks[0].v); this.slide = true; }
    if (d.ring != null) { this.to = X(d.ring); if (this.key !== key) { this.from = -W / 2 - 40; this.t = calm ? 9 : 0; this.hit = calm; this.passed = new Set(); } }
    if (this.slide || d.ring != null) { if (!this.ring) { this.ring = hoop(); scene.add(this.ring); } } else if (this.ring) { scene.remove(this.ring); this.ring = null; } this.key = key; return X;
  }
  step(dt) { // true while something moves
    this.t += dt; this.amp *= Math.exp(-dt * 3.4); if (this.gone) this.drop += dt * 2400 * (.2 + this.t); else spring(this, 'drop', 'vd', 0, 90, 10, dt);
    if (this.ring && !this.slide) {
      const u = inOut((this.t - .35) / 1.15), was = this.x; this.x = lerp(this.from, this.to, u); this.push = 5 * Math.sin(Math.min(1, u) * Math.PI);
      for (const a of cast.values()) if (a.rope === this && !this.passed.has(a) && was < a.x && this.x >= a.x) { this.passed.add(a); a.w += .9 * Math.min(1, (this.x - was) / dt / 900); a.wyaw += 3; }
      if (u >= 1 && !this.hit) { this.hit = true; this.amp = 9; hit(.7); for (const a of cast.values()) if (a.rope === this) a.vl += 60 * Math.random(); if (S.onland) S.onland(); }
    }
    const n = 90, pts = []; for (let i = 0; i < n; i++) { const f = i / (n - 1), x = lerp(-W / 2 - 60, W / 2 + 60, f); pts.push([x, this.at(x) + Math.sin(f * Math.PI) * this.amp * Math.sin(T * 34) - Math.exp(-Math.pow((x - this.x) / 60, 2)) * this.push, 0]); } this.cord.lay_(pts, 0, 0);
    if (this.ring) { this.ring.position.set(this.x, this.at(this.x) - this.push, 0); this.ring.rotation.z = Math.sin(this.x * .03) * .2; } return this.gone || this.amp > .1 || Math.abs(this.drop) + Math.abs(this.vd) > .3 || (this.ring && !this.slide && this.t < 1.7);
  }
  end() { scene.remove(this.cord.mesh); this.cord.geo.dispose(); if (this.ring) scene.remove(this.ring); }
}
const ropes = new Map();

// ---------- threads in the air when someone wins ----------
const party = (() => { const n = 90, m = new THREE.InstancedMesh(new THREE.CapsuleGeometry(1.5, 13, 3, 6), new THREE.MeshStandardMaterial({ roughness: .7 }), n); m.visible = false; m.frustumCulled = false; const p = Array.from({ length: n }, (_, i) => { m.setColorAt(i, new THREE.Color(COLORS[i % 10])); return {}; }); scene.add(m); return { m, p, t: 9 }; })();
const dummy = new THREE.Object3D();
function burst(x = 0, y = H * .2, k = 1) { if (calm) return; party.t = 0; party.m.visible = true; party.p.forEach((q, i) => { const a = Math.random() * 6.28, v = (260 + Math.random() * 520) * k; Object.assign(q, { x: x + Math.cos(a) * 14, y: y + Math.sin(a) * 14, z: 40 + Math.random() * 120, vx: Math.cos(a) * v * .8, vy: Math.sin(a) * v * .75 + 320, a, b: Math.random() * 6, s: (Math.random() - .5) * 14, r: .7 + Math.random() * .7 }); }); wake(); }

// ---------- the drawing board ----------
// The drawing board: a felt cushion hung from two cords. Every line you draw is a real cord lying on it.
// The board is 1000 by 1000, with (0, 0) in the top left corner, on every screen. The colours (INKS) are in draw.js.
const R = 10.5, STEP = 5.5, CELL = 10, GRID = 100, CHUNK = 220;

function felt() {
  const n = 256, d = new Uint8Array(n * n * 4); let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, h = new Float32Array(n * n);
  for (let k = 0; k < 5200; k++) { let x = rnd() * n, y = rnd() * n, a = rnd() * 6.28; const v = rnd(); for (let i = 0; i < 16; i++) { h[((y | 0) & 255) * n + ((x | 0) & 255)] += .3 * v; a += (rnd() - .5) * .7; x += Math.cos(a) + n; y += Math.sin(a) + n; } }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const g = (i, j) => h[((j + n) & 255) * n + ((i + n) & 255)], dx = g(x - 1, y) - g(x + 1, y), dy = g(x, y - 1) - g(x, y + 1), l = Math.hypot(dx, dy, 1.6), i = (y * n + x) * 4; d[i] = (dx / l * .5 + .5) * 255; d[i + 1] = (dy / l * .5 + .5) * 255; d[i + 2] = (1.6 / l * .5 + .5) * 255; d[i + 3] = 255; }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.repeat.set(1 / 260, 1 / 260); t.needsUpdate = true; return t;
}
const round = (w, r) => { const s = new THREE.Shape(), a = w / 2; s.moveTo(-a + r, -a); s.lineTo(a - r, -a); s.quadraticCurveTo(a, -a, a, -a + r); s.lineTo(a, a - r); s.quadraticCurveTo(a, a, a - r, a); s.lineTo(-a + r, a); s.quadraticCurveTo(-a, a, -a, a - r); s.lineTo(-a, -a + r); s.quadraticCurveTo(-a, -a, -a + r, -a); return s; };

// One line of the drawing. It only ever grows at the tip, so it stays quick however long it gets.
class Line {
  constructor(b, color) { this.b = b; this.c = color; this.raw = []; this.pts = []; this.parts = []; this.fixed = 0; b.lines.push(this); }
  add(x, y) {
    const q = this.raw, l = q[q.length - 1]; if (l && Math.hypot(x - l[0], y - l[1]) < 2.5) return; q.push([x, y]); const n = q.length; this.pts.length = this.fixed;
    if (n === 1) { this.go(x - 3, y); this.go(x + 3, y); return this.lay(); }
    if (n === 2) this.pts.length = this.fixed = 0;
    const a = n > 2 ? [(q[n - 3][0] + q[n - 2][0]) / 2, (q[n - 3][1] + q[n - 2][1]) / 2] : q[0], m = [(q[n - 2][0] + x) / 2, (q[n - 2][1] + y) / 2], k = q[n - 2];
    const len = Math.hypot(k[0] - a[0], k[1] - a[1]) + Math.hypot(m[0] - k[0], m[1] - k[1]), c = Math.max(1, Math.round(len / STEP)); if (!this.pts.length) this.go(a[0], a[1]);
    for (let i = 1; i <= c; i++) { const t = i / c; this.go((1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * k[0] + t * t * m[0], (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * k[1] + t * t * m[1]); } this.fixed = this.pts.length;
    const e = Math.max(1, Math.round(Math.hypot(x - m[0], y - m[1]) / STEP)); for (let i = 1; i <= e; i++) this.go(m[0] + (x - m[0]) * i / e, m[1] + (y - m[1]) * i / e); this.lay();
  }
  go(x, y) { // lie on top of whatever is already there
    const n = this.pts.length, p = this.pts[n - 1], base = Math.min(this.b.top(x, y), R * 7), z = base + R * .92; this.pts.push([x - 500, 500 - y, p ? p[2] + (z - p[2]) * .34 : z]); if (n > 9) this.b.stamp(this.pts[n - 9]);
  }
  lay() {
    for (let k = 0; k * CHUNK < this.pts.length; k++) {
      let c = this.parts[k]; const s = k * CHUNK, seg = this.pts.slice(Math.max(0, s - 1), s + CHUNK); if (c && c.n === seg.length && c.done) continue;
      if (!c) { c = this.parts[k] = new Cord(CHUNK + 1, R, INKS[this.c]); this.b.g.add(c.mesh); } c.lay_(seg, 0, 0); c.done = seg.length === CHUNK + (s ? 1 : 0) && this.fixed > s + CHUNK;
    }
    while (this.parts.length * CHUNK >= this.pts.length + CHUNK) { const c = this.parts.pop(); this.b.g.remove(c.mesh); c.geo.dispose(); }
  }
  end() { this.pts.slice(-9).forEach(p => this.b.stamp(p)); }
  drop() { this.parts.forEach(c => { this.b.g.remove(c.mesh); c.geo.dispose(); }); this.parts = []; }
}

class Board {
  constructor(scene, dirty) {
    this.dirty = dirty; this.g = new THREE.Group(); this.g.visible = false; scene.add(this.g); this.lines = []; this.dying = []; this.q = []; this.hm = new Float32Array(GRID * GRID); this.y = 0; this.v = 0; this.tilt = 0; this.vt = 0; this.on = false;
  }
  build() {
    const geo = new THREE.ExtrudeGeometry(round(1000, 84), { depth: 30, bevelThickness: 16, bevelSize: 14, bevelSegments: 5, curveSegments: 14 }), pad = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#F3E8D3', roughness: 1, normalMap: felt(), normalScale: new THREE.Vector2(.55, .55) })); pad.position.z = -46; pad.receiveShadow = pad.castShadow = true; this.g.add(pad);
    const edge = round(1024, 96).getPoints(16).map(p => [p.x, p.y, -30]), e2 = []; for (let i = 0; i < edge.length; i++) { const a = edge[i], b = edge[(i + 1) % edge.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9)); for (let k = 0; k < n; k++) e2.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, -30]); } e2.push(e2[0]);
    const pipe = new Cord(e2.length, 11, '#C9862B'); pipe.lay_(e2, 0, 0); this.g.add(pipe.mesh);
    for (const s of [-1, 1]) { const pts = []; for (let i = 0; i < 60; i++) pts.push([s * 340, 510 + i * 55, -30]); const c = new Cord(60, 11, '#F6E9D2'); c.lay_(pts, 0, 0); this.g.add(c.mesh); }
    this.built = true;
  }
  place(r) { // r: the box on the page, or null when the board is not on this screen
    if (!r || !r.w) { if (this.on) { this.on = false; this.out = 0; } return; }
    if (!this.built) this.build(); this.size = r.w; this.x = r.wx(r.cx); this.to = r.wy(r.cy); if (!this.on) { this.on = true; if (!this.g.visible) { this.y = this.to + r.w * 1.6 + 200; this.v = 0; this.vt = .5; } this.g.visible = true; }
  }
  top(x, y) { let m = 0; const i = Math.round(x / CELL), j = Math.round(y / CELL); for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const u = i + a, v = j + b; if (u >= 0 && v >= 0 && u < GRID && v < GRID) m = Math.max(m, this.hm[v * GRID + u]); } return m; }
  stamp(p) { const i = Math.round((p[0] + 500) / CELL), j = Math.round((500 - p[1]) / CELL); if (i >= 0 && j >= 0 && i < GRID && j < GRID) { const k = j * GRID + i; this.hm[k] = Math.max(this.hm[k], p[2] + R * .72); } }
  // ---------- drawing ----------
  start(c, x, y) { if (this.cur) this.cur.end(); this.cur = new Line(this, c); this.cur.add(x, y); this.dirty(); }
  add(x, y) { if (this.cur) { this.cur.add(x, y); this.dirty(); } }
  end() { if (this.cur) this.cur.end(); this.cur = null; }
  undo() { this.end(); const l = this.lines.pop(); if (!l) return; this.dying.push({ l, t: 0, back: true }); this.hm.fill(0); this.lines.forEach(k => k.pts.forEach(p => this.stamp(p))); this.dirty(); }
  clear() { this.end(); this.lines.forEach((l, i) => this.dying.push({ l, t: -Math.random() * .12, vx: (Math.random() - .5) * 420, vy: 160 + Math.random() * 200, r: (Math.random() - .5) * 2.6 })); this.lines = []; this.hm.fill(0); this.dirty(); }
  wipe() { this.q = []; this.end(); this.lines.concat(this.dying.map(d => d.l)).forEach(l => l.drop()); this.lines = []; this.dying = []; this.hm.fill(0); this.dirty(); }
  // Someone else's lines come in small packets. Play them back evenly, so they flow.
  feed(ev, now) { if (now) ev.forEach(e => this.run(e)); else this.q.push(...ev); this.dirty(); }
  run(e) { e[0] === 's' ? this.start(e[1], e[2], e[3]) : e[0] === 'm' ? this.add(e[1], e[2]) : e[0] === 'e' ? this.end() : e[0] === 'u' ? this.undo() : this.clear(); }
  step(dt) {
    if (!this.built) return false; let busy = false; const s = this.size / 1000;
    if (this.q.length) { busy = true; this.debt = (this.debt || 0) + dt * Math.max(70, this.q.length / .14); while (this.debt >= 1 && this.q.length) { this.debt--; this.run(this.q.shift()); } } else this.debt = 0;
    if (this.on) { this.v += ((this.to - this.y) * 88 - this.v * 12.5) * dt; this.y += this.v * dt; this.vt += (-30 * this.tilt - 2.6 * this.vt) * dt; this.tilt += this.vt * dt; if (Math.abs(this.to - this.y) + Math.abs(this.v) > .08 || Math.abs(this.tilt) + Math.abs(this.vt) > .0006) busy = true; else { this.y = this.to; this.v = this.tilt = this.vt = 0; } }
    else if (this.g.visible) { this.out += dt; this.y += this.out * 5200 * dt; busy = true; if (this.out > .75) { this.g.visible = false; this.wipe(); } }
    this.g.position.set(this.x || 0, this.y, 0); this.g.scale.setScalar(s); this.g.rotation.z = this.tilt * .05; this.g.rotation.x = Math.max(-.3, Math.min(.3, -this.v * .00022));
    this.dying = this.dying.filter(d => {
      d.t += dt; busy = true; if (d.t < 0) return true;
      if (d.back) { const n = d.l.pts.length, k = 1 - Math.pow(d.t / .28, 1.6); d.l.parts.forEach((c, i) => { c.show(0, Math.max(0, Math.min(c.n, k * n - i * CHUNK))); c.mesh.position.z = 14 * (1 - k); }); if (d.t >= .28) { d.l.drop(); return false; } return true; }
      d.l.parts.forEach(c => { c.mesh.position.set(d.vx * d.t, d.vy * d.t - 1900 * d.t * d.t, 60 * d.t + 20); c.mesh.rotation.z = d.r * d.t; }); if (d.t > 1.1) { d.l.drop(); return false; } return true;
    });
    return busy;
  }
}

// ---------- reading the page ----------
// Measured from the layout, not from the screen, so an element that is still flying in counts as already there.
function box(e) { let x = 0, y = 0, n = e; const w = e.offsetWidth, h = e.offsetHeight; while (n && n !== app) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } for (n = e.parentElement; n && n !== app; n = n.parentElement) y -= n.scrollTop; return { x, y, w, h, cx: x + w / 2, cy: y + h / 2 }; }
const board = new Board(scene, () => wake());
function hang(id, av, o, seen) {
  seen.add(id); let a = cast.get(id); if (a && a.av !== av) { const b = new Hang(id, av); Object.assign(b, { to: a.to, x: a.x, y: a.y, len: a.len, s: a.s, th: a.th, w: a.w, rope: a.rope, wyaw: 11 }); a.drop(); cast.set(id, a = b); }
  if (!a) cast.set(id, a = new Hang(id, av)); a.gone = false; a.rope = o.rope || null; a.aim(o); return a;
}
function sync() { // while the name of a game is shown, the stage stays empty
  size(); const root = document.documentElement.classList.contains('intro') ? new DocumentFragment() : app, seen = new Set(), used = new Set(), le = root.querySelector('[data-logo]'), be = root.querySelector('[data-board]');
  if (le) { const r = box(le); if (!logo.on) { logo.on = true; logo.t = calm ? 9 : 0; logo.out = 0; logo.g.position.y = 0; logo.s = 0; } layLogo(r); } else if (logo.on) { logo.on = false; logo.out = .001; }
  root.querySelectorAll('[data-rope]').forEach(e => {
    const d = JSON.parse(e.dataset.rope), r = box(e); used.add(d.id); let p = ropes.get(d.id); if (!p) ropes.set(d.id, p = new Rope()); const X = p.set(r, d, e.dataset.rope), lev = [], z = d.size;
    if (d.marks) d.marks.slice().sort((a, b) => a.v - b.v).forEach((m, i) => { const x = X(m.v); let l = 0; while (lev[l] != null && x - lev[l] < z * .8) l++; lev[l] = x; hang('m' + m.id, m.av, { x, top: p.at(x), y: p.y - z * .98 - l * z * .92, s: z * .74, z: l * -8, wait: d.slide ? 0 : .12 + i * .06, stiff: d.slide ? 7 : 1, rope: p, r: d.slide ? 3 : 0 }, seen); });
  });
  root.querySelectorAll('[data-toy]').forEach((e, i) => {
    const r = box(e), d = e.dataset; if (!r.h) return; const tied = d.tied != null && logo.end, p = d.on ? ropes.get(d.on) : null, s = d.tied != null ? r.h * .74 : Math.min(r.h * .72, r.w * .86, 230), x = tied ? logo.end[0] : wx(r.cx);
    const a = hang(d.toy, +d.av, { x, y: d.tied != null ? wy(r.cy) - s * .02 : wy(r.y + r.h) + s * .54, top: tied ? logo.end[1] + 3 : p ? p.at(x) : H / 2 + 50, s, r: tied ? logo.r : d.knots != null ? Math.max(2.3, s * .04) : 0, wait: tied ? (logo.t < 1.6 ? 1.6 : .1) : i * .07, z: 0, stiff: 1, rope: p }, seen); if (d.knots != null) a.tie(Math.min(80, +d.knots)); else if (a.knots.length) a.tie(0);
    if (d.win != null && !a.won) setTimeout(() => { if (!a.won || a.gone) return; a.wyaw += 13; a.vl -= 260; burst(a.x, a.y - a.len); hit(.9); if (S.onwin) S.onwin(); }, calm ? 0 : 900); a.won = d.win != null;
  });
  for (const [id, a] of cast) if (!seen.has(id) && !a.gone) { a.gone = true; if (a.rope) { a.rope = null; a.to.top = H / 2 + 80; } } for (const [id, p] of ropes) if (!used.has(id) && !p.gone) { p.gone = true; p.t = 0; }
  board.place(be ? { ...box(be), wx, wy } : null); wake();
}

// ---------- the clock ----------
// It only runs while something moves. Quiet swaying needs half the pictures, which saves battery.
let running = false, before = 0, slow = 0, frames = 0, skip = false, lazy = false;
const near = (a, b, e) => Math.abs(a - b) < e, hit = k => { flash = Math.max(flash, k); wake(); };
function frame(ms) {
  if (document.hidden) { running = false; return; } if (lazy && (skip = !skip)) return requestAnimationFrame(frame);
  const real = (ms - before) / 1000, dt = Math.min(.05, Math.max(.001, real)), steps = Math.ceil(dt / .0085), h = dt / steps; before = ms; T += dt; let busy = false;
  U.tint.value.lerp(gelTo, 1 - Math.exp(-dt * 4.2)); if (!near(U.tint.value.r, gelTo.r, .001) || !near(U.tint.value.g, gelTo.g, .001) || !near(U.tint.value.b, gelTo.b, .001)) busy = true;
  flash *= Math.exp(-dt * 3.6); if (flash < .004) flash = 0; const p = lerp(U.power.value - (U.fl || 0), powerTo, 1 - Math.exp(-dt * 3.4)); U.fl = flash * 1.1; if (!near(p, powerTo, .003) || flash) busy = true; U.power.value = p + U.fl; key.intensity = 2.5 * lerp(.5, 1, p) + flash * 2.2; scene.environmentIntensity = .72 * lerp(.55, 1, p);
  const l = U.lamp.value, lx = lampTo[0] * W, ly = lampTo[1] * H, q = 1 - Math.exp(-dt * 3); l.set(lerp(l.x, lx, q), lerp(l.y, ly, q), Math.max(W, H * .62) * .74); if (!near(l.x, lx, .5) || !near(l.y, ly, .5)) busy = true;
  if (logo.on && logo.main) { logo.t += dt; logo.main.show(0, inOut(logo.t / 1.75) * logo.main.n); logo.bar.show(0, ease((logo.t - 1.15) / .45) * logo.bar.n); logo.bar.mesh.visible = logo.t > 1.15; if (logo.t < 2) busy = true; }
  else if (logo.out) { logo.out += dt; logo.g.position.y += dt * 6200 * logo.out; busy = true; if (logo.out > .6) { logo.out = 0; logo.g.clear(); logo.main = logo.end = null; logo.s = 0; } }
  for (const [id, r] of ropes) { if (r.step(dt)) busy = true; if (r.gone && r.t > .5) { r.end(); ropes.delete(id); } }
  for (const [id, a] of cast) { if (a.rope) a.to.top = a.rope.at(a.x); for (let i = 0; i < steps; i++) a.step(h); a.pose(); if (a.gone || a.wait > 0 || a.grab || Math.abs(a.vl) > 3 || Math.abs(a.vx) > 3 || Math.abs(a.w) > .12 || Math.abs(a.wyaw) > .5 || a.knots.some(k => k.t < 1)) busy = true; if (a.gone && a.len < a.s * -.4) { a.drop(); cast.delete(id); } }
  if (party.t < 4) { party.t += dt; party.p.forEach((o, i) => { o.vx *= 1 - dt * 1.1; o.vy = o.vy * (1 - dt * 1.3) - 620 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a += o.s * dt; dummy.position.set(o.x, o.y, o.z); dummy.rotation.set(o.a, o.b, o.a * .7); dummy.scale.setScalar(o.r); dummy.updateMatrix(); party.m.setMatrixAt(i, dummy.matrix); }); party.m.instanceMatrix.needsUpdate = true; busy = true; if (party.t >= 4) party.m.visible = false; }
  if (board.step(dt)) busy = true; const sway = cast.size > 0 && !calm; if (busy) dirty = 2; lazy = !busy && dirty < 1;
  if (dirty > 0 || sway) {
    dirty--; U.time.value = T % 10; gl.shadowMap.needsUpdate = true; gl.render(scene, cam); if (key.shadow.map && !U.sh.value && gl.shadowMap.enabled) { U.map.value = key.shadow.map.texture; U.mat.value = key.shadow.matrix; U.sh.value = 1; dirty = 2; }
    if (!best && busy && frames++ > 20) { // a phone that cannot keep up gets a slightly softer picture
      slow = lerp(slow, real > .1 ? .016 : real, .06); if (frames > 80 && slow > .0235) { frames = 0; slow = .016; if (cap > 1.5) cap = 1.5; else if (cap > 1.15) cap = 1.15; else if (gl.shadowMap.enabled) { gl.shadowMap.enabled = key.castShadow = false; U.sh.value = 0; } else cap = 1; size(); }
    } requestAnimationFrame(frame);
  } else running = false;
}
function wake() { dirty = 3; lazy = false; if (!running) { running = true; before = performance.now() - 16; requestAnimationFrame(frame); } }

// ---------- small pictures for lists and buttons ----------
function pictures() {
  const n = 224, s = new THREE.Scene(), c = new THREE.PerspectiveCamera(16, 1, .1, 20), k = new THREE.DirectionalLight('#fff0da', 2.3), out = [], k2 = document.createElement('canvas'), x = k2.getContext('2d'); k2.width = k2.height = n; k.position.set(-2, 3.4, 5); s.add(k, new THREE.HemisphereLight('#ffe9d6', '#5a1016', .7)); s.environment = scene.environment; s.environmentIntensity = .8; gl.setPixelRatio(1); gl.setSize(n, n, false); gl.setClearColor(0, 0);
  const snap = o => { s.add(o); gl.render(s, c); s.remove(o); x.clearRect(0, 0, n, n); x.drawImage(canvas, 0, 0, n, n); return k2.toDataURL('image/png'); };
  for (let i = 0; i < 10; i++) { const o = new THREE.Group(), b = body(i); b.rotation.y = -.2; b.rotation.x = .04; o.add(b); const tall = i === 8; c.position.set(0, tall ? .19 : .05, tall ? 5.2 : 4.05); c.lookAt(0, tall ? .2 : .06, 0); out.push(snap(o)); }
  W = H = 0; return out;
}

const S = window.STAGE = {
  sync, burst: (x, y) => burst(x, y), flash: hit, board, pictures: null,
  mood(name, power, lamp) { gelTo = new THREE.Color(GEL[name] || GEL.home); powerTo = power; lampTo = lamp; wake(); },
  poke(id, k = 1) { const a = cast.get(id); if (a) { a.w += k * 1.6; a.wyaw += k * 8; a.vl -= 60; wake(); } },
  pull(id, x, y) { const a = cast.get(id); if (!a) return; const r = canvas.getBoundingClientRect(); a.grab = x == null ? 0 : Math.max(-1, Math.min(1, Math.atan2(wx(x - r.left) - a.x, Math.max(20, a.y - wy(y - r.top))))) || .001; wake(); }
};
S.pictures = pictures(); size(); canvas.classList.add('on');
addEventListener('resize', () => { if (size()) sync(); }); app.addEventListener('scroll', () => sync(), { passive: true, capture: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
// Some phones take the graphics away while the game is in the background. Start again once. If it happens again, use the simple look.
canvas.addEventListener('webglcontextlost', e => {
  e.preventDefault(); let was = Date.now(); try { was = +sessionStorage.getItem('kg_lost') || 0; sessionStorage.setItem('kg_lost', Date.now()); } catch (x) { } if (Date.now() - was > 60000) return location.reload();
  const c = document.documentElement.classList; window.STAGE = null; c.remove('lit'); c.add('flat'); canvas.classList.remove('on'); dispatchEvent(new Event('resize'));
});
dispatchEvent(new Event('stage'));
