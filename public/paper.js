// ---------- drawings as flat pictures, and playing a drawing back ----------
const INKS = ['#2A2330', '#D93A2B', '#F0A91B', '#3E9A4B', '#2E6EC6', '#8A5733', '#FFF9EC'], WIDTHS = [6, 12, 21, 38, 64], ERASER = 6, PAPER = INKS[ERASER]; // the board is 1000 wide. Color 6 rubs out
// The steps of a drawing without the packing: s starts a line, m goes on, u undoes one, x clears the board.
const each = ops => ops.flatMap(o => o[0] === 'm' ? Array.from({ length: (o.length - 2) / 2 }, (_, i) => ['m', o[1 + i * 2], o[2 + i * 2]]) : o[0] === 'n' ? [] : [o]);
// Only what is still on the board.
const squash = ops => { let l = []; for (const o of ops) { if (o[0] === 's') l.push([o]); else if (o[0] === 'm') { if (l.length) l[l.length - 1].push(o); } else if (o[0] === 'u') l.pop(); else if (o[0] === 'x') l = []; } return l.flat(); };

// A flat drawing on a canvas, for the gallery, the relay, and phones without 3D.
class Flat {
  constructor(canvas, px = 1000) { this.c = canvas; canvas.width = canvas.height = px; this.x = canvas.getContext('2d'); this.x.scale(px / 1000, px / 1000); this.x.lineCap = this.x.lineJoin = 'round'; this.l = []; }
  dab(l, from) { // the end of one line, from the point before
    const x = this.x, p = l.p, n = p.length; x.strokeStyle = INKS[l.c] || INKS[0]; x.lineWidth = WIDTHS[l.w] || WIDTHS[2]; x.beginPath(); if (n < 2) { x.moveTo(p[0][0], p[0][1]); x.lineTo(p[0][0] + .1, p[0][1]); return x.stroke(); }
    const i = Math.max(0, from); if (i < 2) x.moveTo(p[0][0], p[0][1]); else x.moveTo((p[i - 2][0] + p[i - 1][0]) / 2, (p[i - 2][1] + p[i - 1][1]) / 2); for (let k = Math.max(1, i - 1); k < n - 1; k++) x.quadraticCurveTo(p[k][0], p[k][1], (p[k][0] + p[k + 1][0]) / 2, (p[k][1] + p[k + 1][1]) / 2); x.lineTo(p[n - 1][0], p[n - 1][1]); x.stroke();
  }
  // Painted again in one go when a line is finished or the pen rests, so the corners are smooth and every phone shows the same.
  paint() { this.x.clearRect(0, 0, 1000, 1000); this.l.forEach(l => this.dab(l, 0)); }
  start(c, x, y, w) { const l = { c, w, p: [[x, y]] }; this.l.push(l); this.dab(l, 0); }
  add(x, y) { const l = this.l[this.l.length - 1]; if (!l) return; l.p.push([x, y]); this.dab(l, l.p.length - 1); clearTimeout(this.z); this.z = setTimeout(() => this.paint(), 250); }
  end() { this.paint(); } undo() { this.l.pop(); this.paint(); } clear() { this.l = []; this.paint(); } wipe() { this.clear(); }
  run(o) { o[0] === 's' ? this.start(o[1], o[2], o[3], o[4]) : o[0] === 'm' ? this.add(o[1], o[2]) : o[0] === 'u' ? this.undo() : this.clear(); } feed(l) { l.forEach(o => this.run(o)); }
}

// The whole drawing as events with a time, exactly in the order it was made. Long pauses are cut, and all of it runs fast enough to enjoy.
function film(ops) {
  const ev = []; let was = 0, at = 0; for (const o of ops) { if (o[0] === 'n') continue; const t = Math.max(was, o[o.length - 1] || 0), gap = Math.min(t - was, o[0] === 'm' ? 200 : 320); was = t; const l = each([o]); l.forEach((e, i) => ev.push([at + gap * (i + 1) / l.length, e])); at += gap; }
  const len = Math.max(1600, Math.min(9000, at / 4)), k = at ? len / at : 0; return { ev: ev.map(([t, e]) => [t * k, e]), len: at ? len : 0 };
}
// One drawing plays at a time. KEY is 'board' for the big board, otherwise the number of a picture.
const REEL = { key: null, on: false, t: 0, i: 0, film: null, to: null, done: false };
function reelStop() { if (REEL.key == null) return; const { key, to, film: f, i } = REEL; REEL.key = null; REEL.on = false; if (key === 'board') redraw(); else if (to && f && i < f.ev.length) { to.wipe(); to.feed(squash(f.ev.map(e => e[1]))); to.end(); } }
function reelPlay(key, ops, to) {
  if (REEL.key !== key) { reelStop(); Object.assign(REEL, { key, film: film(ops), to, i: 0, t: 0, done: false }); to.wipe(); } else if (REEL.done) { REEL.i = 0; REEL.t = 0; REEL.done = false; to.wipe(); }
  REEL.on = true; REEL.at = performance.now(); requestAnimationFrame(reelStep);
}
function reelStep(n) {
  const R = REEL; if (!R.on || !R.film) return; R.t += Math.min(80, Math.max(0, n - R.at)); R.at = n; const l = []; while (R.i < R.film.ev.length && R.film.ev[R.i][0] <= R.t) l.push(R.film.ev[R.i++][1]); if (l.length) R.to.feed(l, true);
  const bar = $(`[data-reel="${R.key}"] i`, app); if (bar) bar.style.width = Math.min(100, R.t / Math.max(1, R.film.len) * 100) + '%'; if (R.i >= R.film.ev.length) { R.on = false; R.done = true; R.to.end(); return render(); } requestAnimationFrame(reelStep);
}
// Play or pause, start again, and how far it is.
const reelBar = key => { const me = REEL.key === key, on = me && REEL.on; return `<span class="reel" data-reel="${key}"><button data-a="reel" data-v="${key}" aria-label="${t(on ? 'pause' : 'replay')}">${ico(on ? 'pause' : 'play', 1.25)}</button>${me ? `<button data-a="rewind" data-v="${key}" aria-label="${t('restart_')}">${ico('again', 1.2)}</button><em data-keep="reel${key}"><i></i></em>` : ''}</span>`; };
const reelOps = key => key === 'board' ? [INK.ops, easel()] : [ART.ops[key], ART.at[key]];
function reelTap(key) { const [ops, to] = reelOps(key); if (!ops || !to) return; if (REEL.key === key && REEL.on) { REEL.on = false; return; } reelPlay(key, ops, to); }
function reelAgain(key) { const [ops, to] = reelOps(key); if (!ops || !to) return; REEL.key = REEL.key === key ? key : null; REEL.done = true; if (REEL.key === key) REEL.film = film(ops); reelPlay(key, ops, to); }

// Pictures that are kept on the server and fetched when they are needed.
const ART = { r: '', ops: {}, asked: {}, at: {} }, artKey = v => v && ['gallery', 'voted', 'rshow'].includes(v.phase) ? v.games + (v.phase === 'rshow' ? 'r' : 'g') : '';
const shot = (v, i, more = '') => `<div class="shot"><div class="paper" data-pic="${i}" data-keep="pic${artKey(v)}${i}" role="img" aria-label="${t('boardl')}"></div>${reelBar(i)}${more}</div>`;
function artSync(v) { // called after every screen: fill the empty frames
  const r = artKey(v); if (REEL.key != null && REEL.key !== 'board' && !app.querySelector(`[data-pic="${REEL.key}"]`)) { REEL.key = null; REEL.on = false; } if (ART.r !== r) Object.assign(ART, { r, ops: {}, asked: {}, at: {} }); if (!r) return;
  app.querySelectorAll('[data-pic]').forEach(e => {
    const i = e.dataset.pic; if (!e.firstChild) { const c = document.createElement('canvas'); e.append(c); ART.at[i] = new Flat(c, 640); if (REEL.key === i) REEL.key = null; if (ART.ops[i]) { ART.at[i].feed(each(squash(ART.ops[i]))); ART.at[i].end(); } }
    if (ART.ops[i]) return; if (U.mode === 'local') { const o = K.picture(L.s, null, i); if (o) artIn({ i, o }); } else if (!(performance.now() - ART.asked[i] < 3000)) { ART.asked[i] = performance.now(); wire({ t: 'art', i }); }
  });
}
function artIn(m) { ART.ops[m.i] = m.o; const f = ART.at[m.i]; if (f) { f.wipe(); f.feed(each(squash(m.o))); f.end(); } }
