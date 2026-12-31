// Everything the stage is made of: cotton cord, ten lacquered animals, brass, and the title.
import * as THREE from './three.js';

// ---------- cord ----------
// One cotton cord. The title, the hanging toys, the knots and every drawing are made with it.

// The weave: three twisted strands, each made of fine fibres. Drawn once, then repeated along every cord.
function weave() {
  const W = 128, H = 128, h = new Float32Array(W * H), nm = new Uint8Array(W * H * 4), al = new Uint8Array(W * H * 4);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const grain = Array.from({ length: 24 }, () => [rnd(), rnd(), .4 + rnd() * .6]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, q = ((3 * v + u) % 1 + 1) % 1 * 2 - 1, round = Math.sqrt(Math.max(0, 1 - q * q));
    const f = Math.sin((q * 9 + u * 6 * Math.PI) + Math.sin(u * 2 * Math.PI) * .7) * .5 + .5, g = grain[Math.floor(((q + 1) / 2) * 23.99)][2];
    h[y * W + x] = round * .82 + f * .13 * round + g * .05;
  }
  const at = (x, y) => h[((y + H) % H) * W + (x + W) % W];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (at(x - 1, y) - at(x + 1, y)) * 3.2, dy = (at(x, y - 1) - at(x, y + 1)) * 3.2, l = Math.hypot(dx, dy, 1), i = (y * W + x) * 4, a = at(x, y);
    nm[i] = (dx / l * .5 + .5) * 255; nm[i + 1] = (dy / l * .5 + .5) * 255; nm[i + 2] = (1 / l * .5 + .5) * 255; nm[i + 3] = 255;
    al[i] = al[i + 1] = al[i + 2] = 255 * Math.min(1, .34 + a * .72); al[i + 3] = 255;
  }
  const tex = (d, s) => { const t = new THREE.DataTexture(d, W, H); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; if (s) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  return { normalMap: tex(nm), map: tex(al, true) };
}
let tex; const dyed = {};
export function cordMaterial(color) {
  tex = tex || weave();
  return dyed[color] = dyed[color] || new THREE.MeshPhysicalMaterial({ color, ...tex, normalScale: new THREE.Vector2(1.1, 1.1), roughness: .82, sheen: .5, sheenRoughness: .5, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#fff'), .5) });
}

const R = 10; // sides of the tube
// A tube that can grow. Points are [x, y, z]. The three strands are real bumps, so the edge is not a straight line.
export class Cord {
  constructor(max, radius, color, lay = 5.2) {
    this.max = max; this.r = radius; this.lay = lay * radius; this.n = 0;
    const g = this.geo = new THREE.BufferGeometry(), V = max * (R + 1), idx = new Uint32Array((max - 1) * R * 6);
    for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new THREE.BufferAttribute(new Float32Array(V * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); }
    for (let i = 0, o = 0; i < max - 1; i++) for (let j = 0; j < R; j++) { const a = i * (R + 1) + j, b = a + R + 1; idx[o++] = a; idx[o++] = a + 1; idx[o++] = b; idx[o++] = b; idx[o++] = a + 1; idx[o++] = b + 1; }
    g.setIndex(new THREE.BufferAttribute(idx, 1)); g.setDrawRange(0, 0);
    this.mesh = new THREE.Mesh(g, cordMaterial(color)); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
  }
  // Lay the cord along the points. from: the first ring that changed. taper: rings that get thinner at the tip.
  lay_(pts, from = 0, taper = 2) {
    const P = this.geo.attributes.position, N = this.geo.attributes.normal, U = this.geo.attributes.uv, n = Math.min(pts.length, this.max); this.n = n;
    let s = from ? this.len[from - 1] : 0; this.len = this.len || new Float32Array(this.max);
    for (let i = from; i < n; i++) {
      const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2]; const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
      if (i) s += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2]); this.len[i] = s;
      let bx = -tz * tx, by = -tz * ty, bz = 1 - tz * tz; const bl = Math.hypot(bx, by, bz) || 1; bx /= bl; by /= bl; bz /= bl;
      const nx = by * tz - bz * ty, ny = bz * tx - bx * tz, nz = bx * ty - by * tx, e = Math.min(i, n - 1 - i), k = e < taper ? Math.sqrt((e + .35) / (taper + .35)) : 1;
      for (let j = 0; j <= R; j++) {
        const th = j / R, c = Math.cos(th * 2 * Math.PI), d = Math.sin(th * 2 * Math.PI), q = ((3 * th + s / this.lay) % 1) * 2 - 1, r = this.r * k * (.84 + .2 * Math.sqrt(Math.max(0, 1 - q * q))), o = i * (R + 1) + j, x = nx * c + bx * d, y = ny * c + by * d, z = nz * c + bz * d;
        P.setXYZ(o, p[0] + x * r, p[1] + y * r, p[2] + z * r); N.setXYZ(o, x, y, z); U.setXY(o, s / this.lay, th);
      }
    }
    P.needsUpdate = N.needsUpdate = U.needsUpdate = true; this.show(0, n); return this;
  }
  show(a, b) { this.geo.setDrawRange(Math.max(0, Math.floor(a)) * R * 6, Math.max(0, Math.floor(b) - Math.floor(a) - 1) * R * 6); }
}

// A smooth curve through the points, cut into even steps.
export function smooth(p, step) {
  const c = new THREE.CatmullRomCurve3(p.map(a => new THREE.Vector3(a[0], a[1], a[2] || 0)), false, 'centripetal'); c.arcLengthDivisions = p.length * 24;
  const n = Math.max(2, Math.ceil(c.getLength() / step)); return c.getSpacedPoints(n).map(v => [v.x, v.y, v.z]);
}
// Where a cord crosses itself, one part goes over and the next goes under, like a real knot.
export function weaveOver(pts, r, first = 1) {
  const hits = [], n = pts.length;
  for (let i = 0; i < n - 1; i++) for (let j = i + 6; j < n - 1; j++) {
    const [a, b, c, d] = [pts[i], pts[i + 1], pts[j], pts[j + 1]], den = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]); if (!den) continue;
    const s = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / den, t = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / den; if (s >= 0 && s < 1 && t >= 0 && t < 1) hits.push([i, j]);
  }
  const ev = hits.flatMap(([i, j], h) => [[i, h], [j, h]]).sort((x, y) => x[0] - y[0]), sign = {}; let up = first;
  ev.forEach(e => { if (sign[e[1]] == null) { sign[e[1]] = up; e[2] = up; } else e[2] = -sign[e[1]]; up = -e[2]; });
  const w = 9; ev.forEach(([i, , s]) => { for (let k = -w; k <= w; k++) if (pts[i + k]) { const z = s * r * 1.05 * (.5 + .5 * Math.cos(k / w * Math.PI)); if (Math.abs(z) > Math.abs(pts[i + k][2])) pts[i + k][2] = z; } });
  return pts;
}

// ---------- animals ----------
// Ten painted, lacquered animals. Each one is an egg with a hand-painted face, plus ears or a beak.
export const COLORS = ['#E8702A', '#F3EBDD', '#58A84B', '#5B62B8', '#E86F8E', '#9A5F35', '#8896A5', '#F4BC2E', '#F0B9C0', '#2F79BD'];
const INK = '#1B1013', S = 512, sph = (r, a = 28, b = 20) => new THREE.SphereGeometry(r, a, b);

// ---------- paint ----------
// The face is painted flat, 512 by 512, and wrapped on the front of the egg. (0, 0) is the middle.
const P = c => ({
  c, el(x, y, rx, ry, f, a = 0) { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, 7); c.fill(); return this; },
  path(d, f, s, w) { const p = new Path2D(d); if (f) { c.fillStyle = f; c.fill(p); } if (s) { c.strokeStyle = s; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(p); } return this; },
  eye(x, y, r, dx = 0) { this.el(x, y, r, r * 1.12, INK).el(x + r * .32 + dx, y - r * .38, r * .34, r * .34, '#fff').el(x - r * .3 + dx, y + r * .42, r * .16, r * .16, '#ffffffb0'); return this; },
  eyes(x, y, r) { return this.eye(-x, y, r).eye(x, y, r); }, cheeks(x, y, f, r = 26) { return this.el(-x, y, r, r * .72, f).el(x, y, r, r * .72, f); },
  smile(y, w, d, s = 8) { return this.path(`M${-w} ${y}Q0 ${y + d} ${w} ${y}`, 0, INK, s); }
});
const PAINT = [
  p => p.path('M-230 -20Q-120 -60 0 60 120 -60 230 -20 210 240 0 250 -210 240 -230 -20Z', '#FFF3E2').eyes(82, -22, 25).el(0, 46, 24, 17, INK).path('M0 62V84M-34 84Q-14 106 0 84 14 106 34 84', 0, INK, 7).cheeks(140, 48, '#F6A67A90'),
  p => p.el(-86, -18, 50, 62, INK, .5).el(86, -18, 50, 62, INK, -.5).el(-76, -20, 20, 22, '#fff').el(76, -20, 20, 22, '#fff').el(-73, -18, 13, 15, INK).el(73, -18, 13, 15, INK).el(0, 40, 24, 16, INK).path('M0 56V74M-30 74Q-14 96 0 74 14 96 30 74', 0, INK, 7),
  p => p.el(0, 190, 160, 130, '#E9F3C4').path('M-130 40Q0 130 130 40', 0, '#24401F', 9).cheeks(150, 44, '#F2A07FA0').el(-20, 10, 6, 5, '#24401F').el(20, 10, 6, 5, '#24401F'),
  p => p.el(-84, -16, 38, 44, '#FFE27A').el(84, -16, 38, 44, '#FFE27A').el(-84, -16, 13, 36, INK).el(84, -16, 13, 36, INK).el(-76, -32, 8, 8, '#fff').el(92, -32, 8, 8, '#fff').path('M-15 36H15L0 54Z', '#F59DB0', '#F59DB0', 8).path('M0 58Q-14 84 -36 70M0 58Q14 84 36 70', 0, INK, 7).path('M-124 48-200 36M-124 64-198 74M124 48 200 36M124 64 198 74', 0, '#E7E8FF', 6).el(0, 220, 110, 90, '#E7E8FF'),
  p => p.eyes(96, -24, 23).el(0, 34, 60, 44, '#F9A3B8').el(-20, 34, 9, 15, '#A93A5C').el(20, 34, 9, 15, '#A93A5C').smile(96, 30, 20, 7).cheeks(152, 44, '#F0507A70'),
  p => p.el(-78, -20, 76, 78, '#FBE7C2').el(78, -20, 76, 78, '#FBE7C2').eyes(70, -18, 36).path('M-46 150q14 16 28 0M18 150q14 16 28 0M-76 186q14 16 28 0M-14 186q14 16 28 0M48 186q14 16 28 0M-46 222q14 16 28 0M18 222q14 16 28 0', 0, '#FBE7C2', 9),
  p => p.path('M-240 -60Q-120 -130 0 -34 120 -130 240 -60 214 80 78 40 0 30 -78 40 -214 80 -240 -60Z', '#2D333D').el(0, 78, 84, 62, '#FBF7F0').el(-86, -20, 30, 32, '#fff').el(86, -20, 30, 32, '#fff').eyes(84, -18, 20).el(0, 48, 24, 17, INK).path('M0 64V84M-26 84Q-12 102 0 84 12 102 26 84', 0, INK, 7),
  p => p.eyes(94, -26, 23).cheeks(150, 34, '#F0863A90', 28).el(0, 230, 130, 70, '#FFE38A'),
  p => p.eyes(88, -10, 23).path('M-14 34H14L0 50Z', '#C6476A', '#C6476A', 9).path('M0 54V70M-28 70Q-12 90 0 70 12 90 28 70', 0, '#7A2B40', 7).cheeks(140, 48, '#EF7F9890', 30).el(0, 226, 110, 76, '#FFF4F1'),
  p => p.path('M0 -40Q60 -150 150 -96 214 -50 186 70 150 250 0 250 -150 250 -186 70 -214 -50 -150 -96 -60 -150 0 -40Z', '#FBF7F0').eyes(82, -22, 24).cheeks(142, 36, '#F3A07E90')
];
function skin(i) {
  const k = document.createElement('canvas'); k.width = k.height = S; const c = k.getContext('2d'); c.fillStyle = COLORS[i]; c.fillRect(0, 0, S, S); c.translate(S / 2, S / 2); PAINT[i](P(c));
  const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// ---------- shapes ----------
// The egg is 1 tall. The front half takes the painted face, the back stays plain.
function egg() {
  const pts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI, y = -Math.cos(a), r = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(y), 2.35)), 1 / 2.35); pts.push(new THREE.Vector2(r * .445 * (1 - y * .1), y * .5)); }
  const g = new THREE.LatheGeometry(pts, 48), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) p.getZ(i) >= -.02 ? u.setXY(i, .5 + p.getX(i) * 1.02, .5 + p.getY(i) * 1.02) : u.setXY(i, .01, .99); g.computeVertexNormals();
  const n = g.attributes.normal, m = 41; for (let j = 0; j < m; j++) { const a = j, b = 48 * m + j, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); }
  return g;
}
// A soft pointed ear.
function ear(w, h, d = .5) { const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push(new THREE.Vector2(w * Math.pow(1 - t, .62) * (1 - .12 * t), h * (1 - Math.pow(1 - t, 1.5)))); } pts[14].x = 0; const g = new THREE.LatheGeometry(pts, 22); g.scale(1, 1, d); return g; }
const mats = {}; const lac = (c, o) => mats[c + JSON.stringify(o || '')] = mats[c + JSON.stringify(o || '')] || new THREE.MeshPhysicalMaterial({ color: c, roughness: .42, clearcoat: 1, clearcoatRoughness: .12, ...o });
export const brass = () => mats.brass = mats.brass || new THREE.MeshStandardMaterial({ color: '#E5B354', metalness: 1, roughness: .22 });
let EGG;
export function toy(i) {
  EGG = EGG || egg(); const g = new THREE.Group(), C = COLORS[i], body = new THREE.Mesh(EGG, new THREE.MeshPhysicalMaterial({ map: skin(i), roughness: .42, clearcoat: 1, clearcoatRoughness: .12 }));
  const put = (geo, mat, x, y, z, rz = 0, rx = 0, s) => { const m = new THREE.Mesh(geo, typeof mat === 'string' ? lac(mat) : mat); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); if (s) m.scale.set(...s); g.add(m); return m; }, two = (f) => { f(-1); f(1); };
  g.add(body);
  if (i === 0) two(s => { put(ear(.135, .27), C, s * .2, .33, 0, -s * .3); put(ear(.085, .17, .3), '#3A2019', s * .213, .36, .05, -s * .3); });
  if (i === 1) two(s => { put(sph(.115), INK, s * .255, .4, -.02, 0, 0, [1, 1, .7]); put(sph(.19), INK, s * .415, -.12, .03, s * .26, 0, [.36, 1.12, .7]); put(sph(.13), INK, s * .19, -.42, .15, 0, .5, [1.05, .62, 1]); });
  if (i === 2) two(s => { put(sph(.15), C, s * .21, .37, .04); put(sph(.105), '#FFFDF5', s * .215, .4, .115); put(sph(.062), INK, s * .212, .405, .185); put(sph(.018), '#fff', s * .212 + .025, .43, .24); });
  if (i === 3) two(s => { put(ear(.13, .24), C, s * .22, .33, 0, -s * .34); put(ear(.08, .15, .3), '#F2A6B8', s * .232, .355, .05, -s * .34); });
  if (i === 4) two(s => put(ear(.12, .19, .55), C, s * .235, .35, .05, -s * .75, .5));
  if (i === 5) { two(s => put(ear(.1, .17, .6), C, s * .27, .36, .03, -s * .62)); put(ear(.075, .15, .8), '#F0A02C', 0, .02, .395, 0, 2.5); two(s => put(sph(.2), '#7F4A26', s * .42, -.08, -.03, s * .2, 0, [.38, 1.25, .8])); }
  if (i === 6) two(s => { put(sph(.12), C, s * .26, .4, -.02, 0, 0, [1, 1, .6]); put(sph(.075), '#2D333D', s * .262, .4, .045, 0, 0, [1, 1, .5]); });
  if (i === 7) { put(sph(.125), '#F0802A', 0, .015, .42, 0, 0, [1.45, .52, .9]); put(sph(.03), C, 0, .53, 0, .5, 0, [.8, 2.2, .8]); put(sph(.026), C, .035, .51, 0, -.6, 0, [.8, 2, .8]); }
  if (i === 8) two(s => { put(sph(.1), C, s * .15, .62, -.01, -s * .14, 0, [.95, 2.7, .6]); put(sph(.06), '#E58398', s * .155, .62, .045, -s * .14, 0, [.8, 3, .3]); });
  if (i === 9) { put(ear(.07, .15, .8), '#F0A02C', 0, .03, .4, 0, 1.75); two(s => put(sph(.18), C, s * .43, -.06, 0, s * .34, 0, [.34, 1.3, .75])); }
  g.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); return g;
}
// The brass ring and cap that hold a toy on its cord.
export function ring(r = .062, t = .017) { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.TorusGeometry(r, t, 14, 36), brass()), b = new THREE.Mesh(new THREE.CylinderGeometry(.045, .06, .035, 24), brass()); a.position.y = .55; b.position.y = .497; g.add(a, b); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g; }

// ---------- the title ----------
// The word "knotted", written with a single cord. The x-height is 1. It comes down from the ceiling and ends under the word.
export const LOGO = [
  [.34, 9], [.34, 5], [.34, 2.2], [.33, 1.2], [.33, .35], [.36, .04], [.47, .06], [.55, .4], [.78, .86], [1.05, 1.02], [1.2, .84], [1.02, .6], [.62, .52], [.14, .56], [.05, .7], [.2, .78], [.5, .6], [.82, .3], [1.12, .03], [1.4, .1],
  [1.6, .5], [1.74, .92], [1.86, .94], [1.88, .6], [1.86, .16], [1.94, .02], [2.02, .3], [2.2, .8], [2.48, 1], [2.68, .78], [2.68, .3], [2.8, .03], [3.04, .1],
  [3.3, .5], [3.62, .98], [3.36, 1], [3.1, .52], [3.34, .02], [3.72, .2], [3.84, .66], [3.62, .98], [3.52, .86], [3.72, .78], [4, .9],
  [4.24, 1.4], [4.36, 1.86], [4.48, 1.86], [4.46, 1.2], [4.44, .3], [4.58, .02], [4.8, .1], [5, .7], [5.12, 1.5], [5.22, 1.88], [5.34, 1.8], [5.32, 1.1], [5.3, .3], [5.44, .02], [5.66, .1],
  [5.9, .4], [6.24, .68], [6.3, .94], [6.08, 1.02], [5.88, .74], [5.88, .3], [6.12, .02], [6.42, .1], [6.66, .5], [6.98, .94], [6.72, 1], [6.5, .58], [6.66, .06], [6.98, .2], [7.14, .9], [7.2, 1.6], [7.32, 2.08], [7.44, 1.98], [7.4, 1.2], [7.38, .4], [7.38, -.12],
  [7.06, -.46], [6.2, -.5], [4.9, -.46], [4.1, -.52], [3.76, -.78], [3.72, -1.05]
];
// A second cord ties the two t's together.
export const LOGO_BAR = [[3.86, 1.24, 0], [4.1, 1.3, 1.5], [4.46, 1.28, 1.9], [4.9, 1.24, .8], [5.3, 1.28, 1.9], [5.7, 1.34, 1.3], [5.96, 1.44, 0]];
