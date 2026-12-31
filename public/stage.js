// The stage behind every screen: a knitted blanket in window light, and whatever hangs from the cords.
// The page says what to show with empty boxes (data-toy, data-logo, data-rope, data-board, data-goban) and the stage fills them.
import * as THREE from './three.js';
import { Cord, Panel, Goban, round, smooth, weaveOver, cordMaterial, toy, ring, brass, felt, COLORS, LOGO, LOGO_BAR } from './toys.js';
import { swing, Bumps } from './bumps.js';

const canvas = document.getElementById('stage'), app = document.getElementById('app');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, CREAM = '#FFF6E4', BERRY = '#C2504A', want = (() => { try { return localStorage.getItem('kg_q'); } catch (e) { return ''; } })(), best = want === 'best' || want === 'low'; // for testing
const lerp = (a, b, t) => a + (b - a) * t, ease = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3), inOut = t => { t = Math.min(1, Math.max(0, t)); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

const gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1;
gl.shadowMap.enabled = want !== 'low'; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.shadowMap.autoUpdate = false;
const scene = new THREE.Scene(), FOV = 20, cam = new THREE.PerspectiveCamera(FOV, 1, 50, 9000);
let W = 0, H = 0, D = 0, dpr = 1, cap = want === 'low' ? .5 : 2, dirty = 3, T = 0;
const wx = x => x - W / 2, wy = y => H / 2 - y; // from the page's pixels to the stage

// ---------- light ----------
{ // a bright room, only seen as reflections
  const room = new THREE.Scene(); room.background = new THREE.Color('#d9b79a');
  const panel = (w, h, x, y, z, c, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
  panel(5, 6, -5, 6, 5, '#fff3e2', 4.6); panel(3, 7, 7, 1, 2, '#ffd9bd', 1.7); panel(9, 4, 0, -7, 2, '#e8b48f', .8); panel(7, 4, 0, 8, -3, '#ffffff', 1.6);
  const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(room, .05).texture; scene.environmentIntensity = .62; pm.dispose();
}
const key = new THREE.DirectionalLight('#fff0dc', 2.15), fill = new THREE.HemisphereLight('#fff8ee', '#e2a884', .85); key.castShadow = true; key.shadow.bias = -.0016; key.shadow.normalBias = 1.2; scene.add(key, key.target, fill);

// ---------- blanket ----------
// The same knitted blanket for every game. Only the colour of the wool changes.
const GEL = TINT; // the colours are in screens2.js
const U = { tint: { value: new THREE.Color(GEL.home) }, lamp: { value: new THREE.Vector3(0, 120, 520) }, power: { value: 1 }, time: { value: 0 }, hv: { value: new THREE.Vector2(1, 1) }, fs: { value: 90 }, st: { value: 22 }, map: { value: null }, mat: { value: new THREE.Matrix4() }, sh: { value: 0 } };
const wall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
  uniforms: U, depthWrite: false, toneMapped: false,
  vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
  fragmentShader: `
    #include <packing>
    uniform vec3 tint, lamp; uniform vec2 hv; uniform float power, time, sh, fs, st; uniform sampler2D map; uniform mat4 mat; varying vec3 w;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float drape(vec2 p){ float x = p.x / fs; return sin(x + sin(p.y * .0021 + 1.) * .9) * .62 + sin(x * 2.3 + p.y * .0016 + 2.) * .26 + sin(p.y / fs * .5 + x * .4) * .3; }
    // One stitch is a V made of two slanted strands.
    float knit(vec2 p){ float k = p.x / st * 2., c = floor(k), x = k - c - .5, m = mod(c, 2.) * 2. - 1., r = fract(p.y / st * 1.18 - x * m * 1.05) - .5; return sqrt(max(0., 1. - 3.9 * r * r)) * (1. - pow(abs(x) * 2., 3.) * .55); }
    // Sunlight through a window, very soft.
    float pane(vec2 q){ vec2 a = abs(q); float o = smoothstep(.62, .46, a.x) * smoothstep(.86, .66, a.y); return o * smoothstep(.0, .075, a.x) * smoothstep(.0, .075, abs(a.y - .27)); }
    void main(){
      vec2 p = w.xy; float d = drape(p); vec2 o = p + vec2(0., d * 7.); float k = knit(o);
      vec2 up = vec2(dFdx(d) / dFdx(p.x), dFdy(d) / dFdy(p.y)) * fs * .16 + (vec2(knit(o + vec2(1., 0.)), knit(o + vec2(0., 1.))) - k) * st * .115; vec3 n = normalize(vec3(-up, 1.));
      float lit = dot(n, vec3(-.42, .48, .77)) / .77, wool = hash(floor(p * 1.7)) * .05 + hash(floor(p * vec2(.6, 2.4))) * .03;
      float shade = 0.;
      if (sh > .5) { vec4 q = mat * vec4(w, 1.); vec3 c = q.xyz / q.w; float a = hash(gl_FragCoord.xy) * 6.283, s = 0.; vec2 v = vec2(cos(a), sin(a));
        for (int i = 0; i < 14; i++) { v = mat2(-.7374, .6755, -.6755, -.7374) * v; vec2 e = c.xy + v * sqrt((float(i) + .5) / 14.) * .015; if (e.x > 0. && e.x < 1. && e.y > 0. && e.y < 1.) s += 1. - step(unpackRGBAToDepth(texture2D(map, e)), c.z - .004); }
        shade = 1. - s / 14.; }
      vec2 q = (p - lamp.xy) / max(hv.x, hv.y * .62); q = vec2(q.x * .96 + q.y * .28, q.y * .96 - q.x * .16); float sun = pane(q * .8);
      vec3 col = tint * (.52 + .48 * lit) * mix(.875, 1.02, smoothstep(.0, .9, k)); col += (vec3(1., .96, .9) - col) * (.05 + wool) * smoothstep(.2, 1., k);
      col *= mix(vec3(.985, .962, .945), vec3(1.085, 1.068, 1.025), sun * (1. - shade * .6)) * (.8 + .2 * power); col *= mix(vec3(1.), vec3(.97, .93, .9), smoothstep(.6, 1.45, length(p / hv)));
      col *= mix(vec3(1.), vec3(.74, .61, .55), shade * .6); col += max(0., power - 1.) * vec3(.10, .085, .06) + (hash(gl_FragCoord.xy + fract(time)) - .5) * .008;
      gl_FragColor = vec4(clamp(col, 0., 1.), 1.);
      #include <colorspace_fragment>
    }` }));
wall.position.z = -170; wall.renderOrder = -5; scene.add(wall);
let gelTo = new THREE.Color(GEL.home), powerTo = 1, lampTo = [0, .14], flash = 0;

function size() {
  const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; if (w === W && h === H && dpr === Math.min(devicePixelRatio || 1, cap)) return false;
  W = w; H = h; dpr = Math.min(devicePixelRatio || 1, cap); if (W * H * dpr * dpr > 4.2e6) dpr = Math.sqrt(4.2e6 / W / H);
  gl.setPixelRatio(dpr); gl.setSize(W, H, false); D = H / 2 / Math.tan(FOV * Math.PI / 360); cam.aspect = W / H; cam.position.set(0, 0, D); cam.near = D * .4; cam.far = D * 2.2; cam.updateProjectionMatrix();
  const k = 1 + 170 / D + .04; wall.scale.set(W * k, H * k, 1); U.hv.value.set(W / 2 + 40, H / 2 + 40); U.fs.value = Math.max(74, Math.min(170, W * .2)); U.st.value = Math.max(19, Math.min(40, Math.min(W, H) * .052));
  key.position.set(-W * .32 - 120, H * .42 + 160, 760); const c = key.shadow.camera, m = 150; c.left = -W / 2 - m; c.right = W / 2 + m; c.top = H / 2 + m; c.bottom = -H / 2 - m; c.near = 100; c.far = 2600; c.updateProjectionMatrix();
  const s = Math.min(2048, gl.capabilities.maxTextureSize); if (key.shadow.mapSize.x !== s) { key.shadow.mapSize.set(s, s); }
  dirty = 3; return true;
}

// ---------- hanging toys ----------
const bodies = {}, body = i => { bodies[i] = bodies[i] || toy(i); return bodies[i].clone(); };
const KNOT = (() => { const p = []; for (let i = 0; i <= 90; i++) { const t = i / 90 * Math.PI * 2; p.push([(1.55 + .72 * Math.cos(3 * t)) * Math.cos(2 * t), (1.55 + .72 * Math.cos(3 * t)) * Math.sin(2 * t), .86 * Math.sin(3 * t)]); } const c = new Cord(91, .78, CREAM); c.lay_(p, 0, 0); return c.geo; })();
const spring = (o, x, v, to, k, c, dt) => { o[v] += ((to - o[x]) * k - o[v] * c) * dt; o[x] += o[v] * dt; };
const bend = (a, m, e, t) => (1 - t) * (1 - t) * a + 2 * t * (1 - t) * m + t * t * e;
const FAT = [.445, .485, .445, .445, .445, .495, .445, .445, .445, .505, .53, .445, .445]; let count = 0; // half as wide as each animal looks, with its arms or wings
class Hang {
  constructor(id, av, dye = CREAM) {
    this.id = id; this.av = av; this.g = new THREE.Group(); this.swing = new THREE.Group(); this.toy = body(av); this.toy.add(ring()); this.bow = new THREE.Mesh(KNOT, cordMaterial(dye)); this.dye = dye; this.bow.castShadow = true; this.swing.add(this.toy, this.bow); this.g.add(this.swing); scene.add(this.g);
    this.n = 30; this.cord = new Cord(this.n, 1, dye); scene.add(this.cord.mesh); this.knots = []; this.ph = Math.random() * 6.28;
    Object.assign(this, { x: 0, vx: 0, y: 0, vy: 0, len: 0, vl: 0, th: (Math.random() - .5) * .1, w: 0, yaw: (Math.random() - .5) * .9, wyaw: 0, s: 1, vs: 0, wait: 0, gone: false, rope: null, no: ++count, fat: FAT[av], loose: 0, front: 0, depth: 0 });
  }
  aim(o) { // x and y are the middle of the toy, top is where its cord is tied
    const first = !this.to; this.to = { ...this.to, ...o }; if (first) { this.x = o.x; this.y = o.top; this.s = o.s; this.len = calm ? o.top - o.y : 0; this.wait = calm ? 0 : o.wait || 0; }
  }
  step(dt) {
    if (this.wait > 0) { this.wait -= dt; this.g.visible = this.cord.mesh.visible = false; return; } this.g.visible = this.cord.mesh.visible = true;
    const o = this.to, L = this.gone ? -o.s : o.top - o.y, pv = this.vx, q = o.stiff || 1; spring(this, 'x', 'vx', o.x, 90 * q, 16 * Math.sqrt(q), dt); if (this.rope) { this.y = o.top; this.vy = 0; } else spring(this, 'y', 'vy', o.top, 90, 18, dt);
    spring(this, 'len', 'vl', L, this.gone ? 60 : 74 * Math.sqrt(q), this.gone ? 13 : 8.6 * Math.sqrt(q), dt); spring(this, 's', 'vs', o.s, 110, 15, dt); swing(this, dt, (calm ? 0 : Math.sin(T * 1.25 + this.ph) * .16 * dt) - (this.vx - pv) * .0052 / Math.sqrt(q));
    this.wyaw += (-6.2 * this.yaw - .62 * this.wyaw + (calm ? 0 : Math.sin(T * .8 + this.ph * 2) * .34)) * dt; this.yaw += this.wyaw * dt;
  }
  pose() {
    if (!this.g.visible) return; const o = this.to, s = this.s, r = o.r || Math.max(1.7, s * .031), L = Math.max(0, this.len - s * .6), c = Math.cos(this.th), n = Math.sin(this.th), z0 = o.z || 0, z = z0 + this.depth;
    this.g.position.set(this.x + n * (L + s * .6), this.y - c * (L + s * .6), z); this.swing.rotation.z = this.th * 1.12 + this.w * .02; this.toy.rotation.y = this.yaw; this.toy.scale.setScalar(s); this.bow.position.y = s * .612 + r * 1.5; this.bow.scale.setScalar(r * .82); this.bow.rotation.set(1.05, .6, 0);
    const ex = this.x + n * L, ey = this.y - c * L, mx = (this.x + ex) / 2 - c * this.w * L * .035, my = (this.y + ey) / 2 - n * this.w * L * .035, pts = []; this.cord.r = r; this.cord.lay = r * 5.2; this.thick = r * (this.knots.length ? 2.4 : 1);
    for (let i = 0; i < this.n; i++) { const t = i / (this.n - 1); pts.push([bend(this.x, mx, ex, t), bend(this.y, my, ey, t), lerp(z0, z, t)]); } this.cord.lay_(pts, 0, 0); if (!this.knots.length) return;
    const all = this.knots.reduce((a, k) => a + (k.big ? 9.6 : 4.7) * r, s * .1), fit = Math.min(1, (L - r * 5) / all); let up = s * .1 * fit;
    for (const k of this.knots) { if (k.go) k.t = Math.min(1, k.t + .05); const t = 1 - Math.min(1, up / Math.max(1, L)), e = k.t < 1 ? ease(k.t) * (1 + Math.sin(k.t * Math.PI) * .35) : 1; k.m.position.set(bend(this.x, mx, ex, t), bend(this.y, my, ey, t), lerp(z0, z, t)); k.m.rotation.set(1.05, k.a, this.th); k.m.scale.setScalar(Math.max(.001, r * (k.big ? 2.25 : .98) * e * Math.max(.5, fit))); k.m.visible = k.t > 0 && fit > .1; up += r * (k.big ? 9.6 : 4.7) * fit; }
  }
  tie(score) { // a big knot is 5, a small knot is 1
    const big = Math.floor(score / 5), n = big + score % 5; if (this.knots.length === n) return; while (this.knots.length > n) scene.remove(this.knots.pop().m);
    for (let i = this.knots.length; i < n; i++) { const m = new THREE.Mesh(KNOT, cordMaterial(COLORS[this.av])); m.castShadow = true; m.visible = false; scene.add(m); const k = { m, big: i < big, t: 0, a: i * 1.9, go: false }; this.knots.push(k); setTimeout(() => { k.go = true; this.w += .12 * (i % 2 ? 1 : -1); wake(); if (S.onknot) S.onknot(i, n); }, calm ? 0 : 700 + i * Math.min(90, 1600 / n)); }
  }
  drop() { scene.remove(this.g, this.cord.mesh); this.knots.forEach(k => scene.remove(k.m)); this.cord.geo.dispose(); }
}
const cast = new Map();
let knocked = 0; // toys knock on each other: both turn a little, and if someone is playing with them, you hear it
const bumps = new Bumps((a, b, v, nx) => { const k = Math.min(1, v / 620); for (const [t, d] of [[a, -nx], [b, nx]]) if (Math.abs(t.wyaw) < 2) t.wyaw += d * k * 1.2; if (a.loose > .05 && T - knocked > .03 && S.onbump) { knocked = T; S.onbump(k); } });

// ---------- the title ----------
const logo = { on: false, t: 0, g: new THREE.Group() }; scene.add(logo.g);
function layLogo(r) {
  const s = r.w / 7.55, X = x => wx(r.x) + (x + .06) * s, Y = y => wy(r.y + r.h) + (y + 1.05) * s, rad = Math.max(2.4, s * .098);
  if (logo.s === s && logo.y === r.y && logo.x === r.x) return; logo.s = s; logo.y = r.y; logo.x = r.x; logo.g.clear();
  const path = LOGO.map(p => [X(p[0]), Y(p[1]), 0]); path[0][1] = path[1][1] = H / 2 + 60; path[1][1] = lerp(path[0][1], path[2][1], .5);
  const pts = weaveOver(smooth(path, Math.max(2, rad * .62)), rad), bar = smooth(LOGO_BAR.map(p => [X(p[0]), Y(p[1]), p[2] * rad]), Math.max(2, rad * .6));
  logo.main = new Cord(pts.length, rad, BERRY); logo.main.lay_(pts, 0, 0); logo.bar = new Cord(bar.length, rad * .86, '#F2B23A'); logo.bar.lay_(bar); logo.end = pts[pts.length - 1]; logo.r = rad; logo.g.add(logo.main.mesh, logo.bar.mesh); dirty = 3;
}

// ---------- ropes across the stage ----------
// Toys hang from them. On an answer, a brass ring slides along to the right place.
const hoop = () => { const m = new THREE.Mesh(new THREE.TorusGeometry(15, 3.6, 18, 48), brass()); m.rotation.y = Math.PI / 2 - .5; m.castShadow = true; return m; };
class Rope {
  constructor(dye) { this.dye = !!dye; this.cord = new Cord(90, dye ? 6 : 5, CREAM, 5.2, dye ? ['#4F97C2', '#7FB6CC', '#F6E2B8', '#EBA070', '#D0503F'] : null); scene.add(this.cord.mesh); Object.assign(this, { t: 0, amp: 0, drop: calm ? 0 : 170, vd: 0, push: 0, x: -W, key: null, passed: new Set() }); }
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
// The board is 1000 by 1000, with (0, 0) in the top left corner, on every screen. The colours (INKS) and the five widths are in paper.js.
const R = 10.5, STEP = 5.5, CELL = 10, GRID = 100, CHUNK = 220, FLAT = [1, 1, 1, .7, .5]; // thick cords are a little flat, so nothing gets buried


// One line of the drawing. It only ever grows at the tip, so it stays quick however long it gets.
class Line {
  constructor(b, color, w = 2) { this.b = b; this.c = color; this.rub = color === ERASER; this.r = (WIDTHS[w] || WIDTHS[2]) / 2; this.flat = this.rub ? .02 : FLAT[w] || 1; this.step = Math.max(STEP, this.r * .35); this.late = Math.ceil(this.r * 2.4 / this.step) + 5; this.raw = []; this.pts = []; this.parts = []; this.fixed = 0; b.lines.push(this); }
  add(x, y) {
    const q = this.raw, l = q[q.length - 1]; if (l && Math.hypot(x - l[0], y - l[1]) < 2.5) return; q.push([x, y]); const n = q.length; this.pts.length = this.fixed;
    if (n === 1) { this.go(x - 3, y); this.go(x + 3, y); return this.lay(); }
    if (n === 2) this.pts.length = this.fixed = 0;
    const a = n > 2 ? [(q[n - 3][0] + q[n - 2][0]) / 2, (q[n - 3][1] + q[n - 2][1]) / 2] : q[0], m = [(q[n - 2][0] + x) / 2, (q[n - 2][1] + y) / 2], k = q[n - 2];
    const len = Math.hypot(k[0] - a[0], k[1] - a[1]) + Math.hypot(m[0] - k[0], m[1] - k[1]), c = Math.max(1, Math.round(len / this.step)); if (!this.pts.length) this.go(a[0], a[1]);
    for (let i = 1; i <= c; i++) { const t = i / c; this.go((1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * k[0] + t * t * m[0], (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * k[1] + t * t * m[1]); } this.fixed = this.pts.length;
    const e = Math.max(1, Math.round(Math.hypot(x - m[0], y - m[1]) / this.step)); for (let i = 1; i <= e; i++) this.go(m[0] + (x - m[0]) * i / e, m[1] + (y - m[1]) * i / e); this.lay();
  }
  go(x, y) { // lie on top of whatever is already there
    const n = this.pts.length, p = this.pts[n - 1], base = Math.min(this.b.top(x, y, this.r), 80), z = this.rub ? base + 9 : base + this.r * this.flat * .92; this.pts.push([x - 500, 500 - y, p ? p[2] + (z - p[2]) * .34 : z]); if (n > this.late) this.stamp(this.pts[n - this.late]);
  }
  stamp(p) { if (!this.rub) this.b.stamp(p, this.r * this.flat * .72, this.r); } // the eraser is a piece of the cushion's own cloth that covers what is below
  lay() {
    for (let k = 0; k * CHUNK < this.pts.length; k++) {
      let c = this.parts[k]; const s = k * CHUNK, seg = this.pts.slice(Math.max(0, s - 1), s + CHUNK); if (c && c.n === seg.length && c.done) continue;
      if (!c) { c = this.parts[k] = new Cord(CHUNK + 1, this.r, INKS[this.c]); c.flat = this.flat; if (this.rub) { c.mesh.material = this.b.cloth; c.mesh.castShadow = false; } this.b.g.add(c.mesh); } c.lay_(seg, 0, 0); c.done = seg.length === CHUNK + (s ? 1 : 0) && this.fixed > s + CHUNK;
    }
    while (this.parts.length * CHUNK >= this.pts.length + CHUNK) { const c = this.parts.pop(); this.b.g.remove(c.mesh); c.geo.dispose(); }
  }
  end() { this.pts.slice(-this.late).forEach(p => this.stamp(p)); }
  drop() { this.parts.forEach(c => { this.b.g.remove(c.mesh); c.geo.dispose(); }); this.parts = []; }
}

class Board extends Panel {
  constructor(scene, dirty) { super(scene, dirty); this.lines = []; this.dying = []; this.q = []; this.hm = new Float32Array(GRID * GRID); }
  build() {
    const geo = new THREE.ExtrudeGeometry(round(1000, 84), { depth: 30, bevelThickness: 16, bevelSize: 14, bevelSegments: 5, curveSegments: 14 }), pad = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#FFFFFF', emissive: '#FFF6E8', emissiveIntensity: .36, envMapIntensity: .35, roughness: 1, normalMap: felt(1 / 260), normalScale: new THREE.Vector2(.55, .55) })); this.cloth = new THREE.MeshStandardMaterial({ color: '#FFFFFF', emissive: '#FFF6E8', emissiveIntensity: .36, envMapIntensity: .35, roughness: 1 }); pad.position.z = -46; pad.receiveShadow = pad.castShadow = true; this.g.add(pad);
    const edge = round(1024, 96).getPoints(16).map(p => [p.x, p.y, -30]), e2 = []; for (let i = 0; i < edge.length; i++) { const a = edge[i], b = edge[(i + 1) % edge.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9)); for (let k = 0; k < n; k++) e2.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, -30]); } e2.push(e2[0]);
    const pipe = new Cord(e2.length, 11, '#C9862B'); pipe.lay_(e2, 0, 0); this.g.add(pipe.mesh);
    for (const s of [-1, 1]) { const pts = []; for (let i = 0; i < 60; i++) pts.push([s * 340, 510 + i * 55, -30]); const c = new Cord(60, 11, CREAM); c.lay_(pts, 0, 0); this.g.add(c.mesh); }
    this.built = true;
  }
  top(x, y, r = R) { let m = 0; const i = Math.round(x / CELL), j = Math.round(y / CELL), n = Math.max(1, Math.round(r / CELL)); for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) { const u = i + a, v = j + b; if (u >= 0 && v >= 0 && u < GRID && v < GRID) m = Math.max(m, this.hm[v * GRID + u]); } return m; }
  stamp(p, h, r) { const i = Math.round((p[0] + 500) / CELL), j = Math.round((500 - p[1]) / CELL), n = Math.max(0, Math.round((r - 7) / CELL)); for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) { const u = i + a, v = j + b; if (a * a + b * b <= n * n + 1 && u >= 0 && v >= 0 && u < GRID && v < GRID) { const k = v * GRID + u; this.hm[k] = Math.max(this.hm[k], p[2] + h); } } }
  // ---------- drawing ----------
  start(c, x, y, w) { if (this.cur) this.cur.end(); this.cur = new Line(this, c, w); this.cur.add(x, y); this.dirty(); }
  add(x, y) { if (this.cur) { this.cur.add(x, y); this.dirty(); } }
  end() { if (this.cur) this.cur.end(); this.cur = null; }
  undo() { this.end(); const l = this.lines.pop(); if (!l) return; this.dying.push({ l, t: 0, back: true }); this.hm.fill(0); this.lines.forEach(k => k.pts.forEach(p => k.stamp(p))); this.dirty(); }
  clear() { this.end(); this.lines.forEach((l, i) => this.dying.push({ l, t: -Math.random() * .12, vx: (Math.random() - .5) * 420, vy: 160 + Math.random() * 200, r: (Math.random() - .5) * 2.6 })); this.lines = []; this.hm.fill(0); this.dirty(); }
  gone() { if (!INK.r) this.wipe(); } // unless the next drawing is already on it
  wipe() { this.q = []; this.end(); this.lines.concat(this.dying.map(d => d.l)).forEach(l => l.drop()); this.lines = []; this.dying = []; this.hm.fill(0); this.dirty(); }
  // Someone else's lines come in small packets. Play them back evenly, so they flow.
  feed(ev, now) { if (now) ev.forEach(e => this.run(e)); else this.q.push(...ev); this.dirty(); }
  run(e) { e[0] === 's' ? this.start(e[1], e[2], e[3], e[4]) : e[0] === 'm' ? this.add(e[1], e[2]) : e[0] === 'e' ? this.end() : e[0] === 'u' ? this.undo() : this.clear(); }
  step(dt) {
    if (!this.built) return false; let busy = this.move(dt);
    if (this.q.length) { busy = true; this.debt = (this.debt || 0) + dt * Math.max(70, this.q.length / .14); while (this.debt >= 1 && this.q.length) { this.debt--; this.run(this.q.shift()); } } else this.debt = 0;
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
const board = new Board(scene, () => wake()), goban = new Goban(scene, () => wake());
function hang(id, av, o, seen) {
  seen.add(id); let a = cast.get(id); if (a && a.av !== av) { const b = new Hang(id, av, a.dye); Object.assign(b, { to: a.to, x: a.x, y: a.y, len: a.len, s: a.s, th: a.th, w: a.w, rope: a.rope, no: a.no, loose: a.loose, depth: a.depth, wyaw: 11 }); a.drop(); cast.set(id, a = b); }
  if (!a) cast.set(id, a = new Hang(id, av, o.dye)); if (a.to && (a.gone || a.rope !== (o.rope || null))) a.hop = true; a.gone = false; a.rope = o.rope || null; a.aim(o); return a;
}
let tiny = false; // a winner on a full page has no room for the toy, but still gets the confetti
function sync() { // while the name of a game is shown, the stage stays empty
  let few = false; size(); const root = document.documentElement.classList.contains('intro') ? new DocumentFragment() : app, seen = new Set(), used = new Set(), le = root.querySelector('[data-logo]'), be = root.querySelector('[data-board]'), ge = root.querySelector('[data-goban]');
  if (le) { const r = box(le); if (!logo.on) { logo.on = true; logo.t = calm ? 9 : 0; logo.out = 0; logo.g.position.y = 0; logo.s = 0; } layLogo(r); } else if (logo.on) { logo.on = false; logo.out = .001; }
  root.querySelectorAll('[data-rope]').forEach(e => {
    const d = JSON.parse(e.dataset.rope), r = box(e); used.add(d.id); let p = ropes.get(d.id); if (p && p.dye !== !!d.dye) { p.end(); p = null; } if (!p) ropes.set(d.id, p = new Rope(d.dye)); const X = p.set(r, d, e.dataset.rope), lev = [], z = d.size;
    if (d.marks) d.marks.slice().sort((a, b) => a.v - b.v).forEach((m, i) => { const x = X(m.v); let l = 0; while (lev[l] != null && x - lev[l] < z * .8) l++; lev[l] = x; hang('m' + m.id, m.av, { x, top: p.at(x), y: p.y - z * .98 - l * z * .92, s: z * .74, z: l * -8, wait: d.slide ? 0 : .12 + i * .06, stiff: d.slide ? 7 : 1, rope: p, r: d.slide ? 3 : 0 }, seen); });
  });
  root.querySelectorAll('[data-toy]').forEach((e, i) => {
    const r = box(e), d = e.dataset; if (!r.h) return; if (d.win != null && r.h < 64) { few = true; if (!tiny) { tiny = true; setTimeout(() => { if (!tiny) return; burst(0, H * .28); hit(.9); if (S.onwin) S.onwin(); }, calm ? 0 : 900); } return; } const tied = d.tied != null && logo.end, p = d.on ? ropes.get(d.on) : null, s = d.tied != null ? r.h * .74 : Math.min(r.h * .72, r.w * .86, 230), x = tied ? logo.end[0] : wx(r.cx);
    const a = hang(d.toy, +d.av, { x, y: d.tied != null ? wy(r.cy) - s * .02 : wy(r.y + r.h) + s * .54, top: tied ? logo.end[1] + 3 : p ? p.at(x) : H / 2 + 50, s, r: tied ? logo.r : d.knots != null ? Math.max(2.3, s * .04) : 0, wait: tied ? (logo.t < 1.6 ? 1.6 : .1) : i * .07, z: 0, stiff: 1, rope: p, dye: tied ? BERRY : CREAM }, seen); if (d.knots != null) a.tie(Math.min(80, +d.knots)); else if (a.knots.length) a.tie(0);
    if (d.win != null && !a.won) setTimeout(() => { if (!a.won || a.gone) return; a.wyaw += 13; a.vl -= 260; burst(a.x, a.y - a.len); hit(.9); if (S.onwin) S.onwin(); }, calm ? 0 : 900); a.won = d.win != null;
  });
  tiny = few; for (const [id, a] of cast) if (!seen.has(id) && !a.gone) { a.gone = true; if (a.rope) { a.rope = null; a.to.top = H / 2 + 80; } } for (const [id, p] of ropes) if (!used.has(id) && !p.gone) { p.gone = true; p.t = 0; }
  board.place(be ? { ...box(be), wx, wy } : null); goban.place(ge ? { ...box(ge), wx, wy } : null); if (ge) goban.show(JSON.parse(ge.dataset.goban)); wake();
}

// ---------- the clock ----------
// It only runs while something moves. Quiet swaying needs half the pictures, which saves battery.
let running = false, before = 0, slow = 0, frames = 0, skip = false, lazy = false;
const near = (a, b, e) => Math.abs(a - b) < e, hit = k => { flash = Math.max(flash, k); wake(); };
function frame(ms) {
  if (document.hidden) { running = false; return; } if (lazy && (skip = !skip)) return requestAnimationFrame(frame);
  const real = (ms - before) / 1000, dt = Math.min(.05, Math.max(.001, real)), steps = Math.ceil(dt / .0085), h = dt / steps; before = ms; T += dt; let busy = false;
  U.tint.value.lerp(gelTo, 1 - Math.exp(-dt * 4.2)); if (!near(U.tint.value.r, gelTo.r, .001) || !near(U.tint.value.g, gelTo.g, .001) || !near(U.tint.value.b, gelTo.b, .001)) busy = true;
  flash *= Math.exp(-dt * 3.6); if (flash < .004) flash = 0; const p = lerp(U.power.value - (U.fl || 0), powerTo, 1 - Math.exp(-dt * 3.4)); U.fl = flash * 1.1; if (!near(p, powerTo, .003) || flash) busy = true; U.power.value = p + U.fl; key.intensity = 2.15 * lerp(.7, 1, p) + flash * .9; scene.environmentIntensity = .62 * lerp(.8, 1, p);
  const l = U.lamp.value, lx = lampTo[0] * W, ly = lampTo[1] * H, q = 1 - Math.exp(-dt * 3); l.set(lerp(l.x, lx, q), lerp(l.y, ly, q), Math.max(W, H * .62) * .74); if (!near(l.x, lx, .5) || !near(l.y, ly, .5)) busy = true;
  if (logo.on && logo.main) { logo.t += dt; logo.main.show(0, inOut(logo.t / 1.75) * logo.main.n); logo.bar.show(0, ease((logo.t - 1.15) / .45) * logo.bar.n); logo.bar.mesh.visible = logo.t > 1.15; if (logo.t < 2) busy = true; }
  else if (logo.out) { logo.out += dt; logo.g.position.y += dt * 6200 * logo.out; busy = true; if (logo.out > .6) { logo.out = 0; logo.g.clear(); logo.main = logo.end = null; logo.s = 0; } }
  for (const [id, r] of ropes) { if (r.step(dt)) busy = true; if (r.gone && r.t > .5) { r.end(); ropes.delete(id); } }
  const all = [...cast.values()], fine = all.length > 1 && all.some(a => a.grab || Math.abs(a.w) > .5) ? 2 : 1; for (const a of all) if (a.rope) a.to.top = a.rope.at(a.x);
  for (let i = 0; i < steps * fine; i++) { for (const a of all) a.step(h / fine); bumps.run(all); }
  for (const [id, a] of cast) { a.depth = lerp(a.depth, a.front, 1 - Math.exp(-dt * 14)); a.pose(); if (Math.abs(a.depth - a.front) > .5 || a.gone || a.wait > 0 || a.grab || Math.abs(a.vl) > 3 || Math.abs(a.vx) > 3 || Math.abs(a.w) > .12 || Math.abs(a.wyaw) > .5 || a.knots.some(k => k.t < 1)) busy = true; if (a.gone && a.len < a.s * -.4) { a.drop(); cast.delete(id); } }
  if (party.t < 4) { party.t += dt; party.p.forEach((o, i) => { o.vx *= 1 - dt * 1.1; o.vy = o.vy * (1 - dt * 1.3) - 620 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a += o.s * dt; dummy.position.set(o.x, o.y, o.z); dummy.rotation.set(o.a, o.b, o.a * .7); dummy.scale.setScalar(o.r); dummy.updateMatrix(); party.m.setMatrixAt(i, dummy.matrix); }); party.m.instanceMatrix.needsUpdate = true; busy = true; if (party.t >= 4) party.m.visible = false; }
  if (board.step(dt)) busy = true; if (goban.step(dt)) busy = true; const sway = cast.size > 0 && !calm; if (busy) dirty = 2; lazy = !busy && dirty < 1;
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
  const n = 224, s = new THREE.Scene(), c = new THREE.PerspectiveCamera(16, 1, .1, 20), k = new THREE.DirectionalLight('#fff0dc', 2), out = [], k2 = document.createElement('canvas'), x = k2.getContext('2d'); k2.width = k2.height = n; k.position.set(-2, 3.4, 5); s.add(k, new THREE.HemisphereLight('#fff8ee', '#e2a884', .9)); s.environment = scene.environment; s.environmentIntensity = .7; gl.setPixelRatio(1); gl.setSize(n, n, false); gl.setClearColor(0, 0);
  const snap = o => { s.add(o); gl.render(s, c); s.remove(o); x.clearRect(0, 0, n, n); x.drawImage(canvas, 0, 0, n, n); return k2.toDataURL('image/png'); };
  for (let i = 0; i < COLORS.length; i++) { const o = new THREE.Group(), b = body(i); b.rotation.y = -.2; b.rotation.x = .04; o.add(b); const tall = i === 8, wide = i === 1 || i === 10; c.position.set(0, tall ? .19 : wide ? .01 : .05, tall ? 5.2 : i === 12 ? 4.5 : wide ? 4.35 : 4.05); c.lookAt(0, tall ? .2 : wide ? .02 : .06, 0); out.push(snap(o)); }
  W = H = 0; return out;
}

const S = window.STAGE = {
  sync, burst: (x, y) => burst(x, y), flash: hit, board, toys: cast, pictures: null,
  mood(name, power, lamp) { gelTo = new THREE.Color(GEL[name] || GEL.home); powerTo = power; lampTo = lamp; wake(); },
  poke(id, k = 1) { const a = cast.get(id); if (a) { a.w += k * 1.6; a.wyaw += k * 8; a.vl -= 60; a.loose = Math.max(a.loose, .6); wake(); } },
  pull(id, x, y) { const a = cast.get(id); if (!a) return; const r = canvas.getBoundingClientRect(); a.loose = 1; a.grab = x == null ? 0 : Math.max(-1, Math.min(1, Math.atan2(wx(x - r.left) - a.x, Math.max(20, a.y - wy(y - r.top))))) || .001; wake(); }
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
