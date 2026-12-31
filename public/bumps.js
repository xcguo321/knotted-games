// Everything that hangs can bump into its neighbors. A toy is a ball on a cord, and when two of them touch they pass their swing on, like the steel balls on a desk.
// What a toy has: x and y (where its cord is tied, moving with vx and vy), len (from there to the middle of the ball, changing with vl), th (its angle, changing with w),
// s (its height), fat (half its width when it is 1 high), to (where it belongs), grab (the angle at which a finger holds it), loose (how freely it swings, from 0 to 1), thick (how thick its cord is), no (its number).
const BOUNCE = .96, GENTLE = 45, TOP = 1.25, G = 24, TIGHT = .3; // GENTLE: below this speed, in pixels a second, toys lean on each other and do not bounce. TIGHT: how little a cord gives way, 1 would be a rubber band

// One small step of a swing. push: what a moving rope or a breath of air adds to it.
export function swing(a, dt, push = 0) {
  if (a.grab) { const m = Math.min(14, 1500 / Math.max(a.len, a.s * .6)); a.w = Math.max(-m, Math.min(m, (a.grab - a.th) * 14)); }
  else {
    a.w += (-G * Math.sin(a.th) - (.15 + 1.2 * (1 - a.loose) ** 2) * a.w) * dt + push; a.loose = Math.max(0, a.loose - dt * .1); // someone who plays with them gets ten lively seconds
    if (a.w * a.th > 0) { const m = Math.sqrt(2 * G * Math.max(0, Math.cos(a.th) - Math.cos(TOP))); a.w = Math.max(-m, Math.min(m, a.w)); } // no knock is hard enough to throw a toy over its rope
  }
  a.th = Math.max(-TOP, Math.min(TOP, a.th + a.w * dt));
}

// Where the ball is now, and how fast it goes.
export function feel(a) {
  const far = a.len > a.s * .6, d = a.d = far ? a.len : a.s * .6, c = a.cs = Math.cos(a.th), n = a.sn = Math.sin(a.th), v = far ? a.vl : 0;
  a.px = a.x + n * d; a.py = a.y - c * d; a.ux = a.vx + a.w * d * c + v * n; a.uy = a.vy + a.w * d * n - v * c;
}
// A push across the cord makes the toy swing. Along the cord it hardly moves.
const kick = (a, x, y) => { const t = x * a.cs + y * a.sn, r = (x * a.sn - y * a.cs) * TIGHT; a.w += t / a.d; a.vl += r; a.ux += t * a.cs + r * a.sn; a.uy += t * a.sn - r * a.cs; };
const nudge = (a, x, y) => { const t = x * a.cs + y * a.sn, r = (x * a.sn - y * a.cs) * TIGHT; a.th += t / a.d; a.len += r; a.px += t * a.cs + r * a.sn; a.py += t * a.sn - r * a.cs; };
// An animal is an egg: a little longer than it is wide. How far it reaches from its middle in this direction.
const half = (a, x, y) => a.s * Math.pow(Math.pow(a.fat * Math.abs(x * a.cs + y * a.sn), 1.74) + Math.pow(.5 * Math.abs(x * a.sn - y * a.cs), 1.74), 1 / 1.74);
// How easily a toy gives way in this direction. A finger is stronger than any toy.
const gives = (a, x, y) => { if (a.grab) return 0; const t = x * a.cs + y * a.sn; return (t * t + (1 - t * t) * TIGHT) / (a.s * a.s); };
const turn = (a, x, y) => (a.px - a.x) * (y - a.y) - (a.py - a.y) * (x - a.x), crossed = (a, b) => turn(b, a.x, a.y) * turn(b, a.px, a.py) < 0 && turn(a, b.x, b.y) * turn(a, b.px, b.py) < 0;

export class Bumps {
  constructor(hit) { this.hit = hit; this.free = new Map(); } // free: the pairs that may pass each other right now, and which of the two is in front
  run(all) {
    const l = all.filter(a => !(a.wait > 0) && !a.gone); for (const a of l) { feel(a); a.front = 0; }
    const free = new Map(); this.each(l, (a, b, k) => { const f = this.passing(a, b, k); if (f) { free.set(k, f); f.front = Math.max(f.front, .95 * Math.max(a.s, b.s)); } }); this.free = free; for (const a of l) a.hop = false;
    for (let i = 0; i < 6; i++) { let more = false; this.each(l, (a, b, k) => { if (free.has(k)) return; const t = this.touch(a, b), c = this.cord(a, b), d = this.cord(b, a); if (t || c || d) more = true; }); if (!more) break; }
  }
  each(l, f) { for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) f(l[i], l[j], l[i].no < l[j].no ? l[i].no * 1e6 + l[j].no : l[j].no * 1e6 + l[i].no); }
  // Two toys never touch where they belong, so a row at rest stays exactly in place.
  reach(a, b, x, y) { return Math.min(half(a, x, y) + half(b, x, y), Math.hypot(a.to.x - b.to.x, a.to.y - b.to.y) * .97); }
  // With crossed cords, or on the way to new places, two toys would get stuck on each other. One passes in front of the other until both hang free again.
  passing(a, b, k) {
    const f = this.free.get(k), side = Math.abs(a.to.x - b.to.x) > Math.max(a.fat * a.s, b.fat * b.s) * 1.02; // side by side, not one below the other
    if (a.hop || b.hop || (side && ((a.x - b.x) * (a.to.x - b.to.x) < 0 || crossed(a, b)))) return f || (a.grab || (!b.grab && Math.abs(a.th) >= Math.abs(b.th)) ? a : b);
    if (!f) return null; const x = b.px - a.px, y = b.py - a.py, d = Math.hypot(x, y) || 1; return d < this.reach(a, b, x / d, y / d) ? f : null;
  }
  touch(a, b) {
    const dx = b.px - a.px, dy = b.py - a.py, d = Math.hypot(dx, dy); if (d > (a.s + b.s) * .56) return false; const nx = d ? dx / d : 1, ny = d ? dy / d : 0, R = this.reach(a, b, nx, ny); if (d >= R) return false;
    const sum = gives(a, nx, ny) + gives(b, nx, ny), wa = a.grab ? 0 : 1 / (a.s * a.s), wb = b.grab ? 0 : 1 / (b.s * b.s); if (!sum) return false;
    const v = (b.ux - a.ux) * nx + (b.uy - a.uy) * ny; // less than 0 while they come closer
    if (v < 0) {
      const j = -(1 + (v < -GENTLE ? BOUNCE : 0)) * v / sum; kick(a, -j * wa * nx, -j * wa * ny); kick(b, j * wb * nx, j * wb * ny);
      if (v < -GENTLE) { a.loose = b.loose = Math.max(a.loose, b.loose); if (this.hit) this.hit(a, b, -v, nx); }
    }
    const p = (R - d) * .8 / sum; nudge(a, -p * wa * nx, -p * wa * ny); nudge(b, p * wb * nx, p * wb * ny); return true;
  }
  // Toy a against the cord of toy b, so nobody slips past a neighbor. The cord turns around the place where it is tied, with its own toy at the end. Where a cord hangs behind a toy anyway, they ignore each other.
  cord(a, b) {
    const x = a.px - b.x, y = a.py - b.y, far = x * b.sn - y * b.cs, off = x * b.cs + y * b.sn; if (Math.abs(off) > a.s || far < b.d * .08 || far > b.d) return false; const thick = b.thick || 0;
    if (Math.abs(a.to.x - b.to.x) < a.fat * a.s * 1.02 + thick) return false; const R = half(a, b.cs, b.sn) + thick; if (Math.abs(off) >= R) return false; const g = off > 0 ? -1 : 1, nx = g * b.cs, ny = g * b.sn, wa = a.grab ? 0 : 1 / (a.s * a.s), wb = b.grab ? 0 : far / (b.s * b.s * b.d * b.d), sum = gives(a, nx, ny) + wb * far; if (!sum) return false;
    const v = (b.vx - a.ux) * nx + (b.vy - a.uy) * ny + b.w * far * g, spin = n => { b.w += n; b.ux += n * b.d * b.cs; b.uy += n * b.d * b.sn; };
    if (v < 0) { const j = -(1 + (v < -GENTLE ? BOUNCE * .5 : 0)) * v / sum; kick(a, -j * wa * nx, -j * wa * ny); spin(j * wb * g); if (v < -GENTLE) { a.loose = b.loose = Math.max(a.loose, b.loose); if (this.hit) this.hit(a, b, -v * .4, nx); } }
    const p = (R - Math.abs(off)) * .8 / sum, t = p * wb * g; nudge(a, -p * wa * nx, -p * wa * ny); b.th += t; b.px += t * b.d * b.cs; b.py += t * b.d * b.sn; return true;
  }
}
