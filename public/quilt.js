// ---------- Color Clues: its screens, and looking closely at the board ----------
Object.assign(T, {
  g_hue: ['Color Clues', '颜色暗号'], d_hue: ['Two clues for one secret color', '两次提示，猜一个颜色'],
  r_hue: [['One player picks a secret color and gives a clue of one word. No color names.', 'Then everyone places a token on the color they think it is, one after the other. No two tokens on the same color.', 'After a second clue, two words this time, everyone places one more.', 'Right on the color is 3 points, next to it 2, one step further 1. The clue giver gets 1 for every token in the 3 by 3 frame.'], ['一人选一个秘密颜色，用一个词来提示，不能说颜色名。', '其他人轮流放一个标记，放在自己觉得最像的颜色上。同一格不能放两个。', '再给一次两个词的提示，每人再放一个。', '正中得 3 分，紧挨着得 2 分，再外一圈得 1 分。3×3 框里每有一个标记，出提示的人得 1 分。']],
  z3: ['right on it', '正中'], z2: ['in the frame', '框内'], z1: ['next to the frame', '框外一圈'], z0: ['too far', '太远'], inframe: ['{n} in the frame', '框内 {n} 个'],
  pickc: ['Pick your secret color', '选一个秘密颜色'], pickingc: ['{n} is picking a color', '{n} 正在选颜色'], thinking: ['{n} is thinking of a clue', '{n} 正在想提示'], one_: ['Describe it in one word', '用一个词来形容'], two_: ['Now in two words', '现在用两个词'], nonames: ['No color names', '不能说颜色名'], yourfirst: ['Your first clue: “{c}”', '你的第一个提示：“{c}”'],
  then_: ['First “{c}”, now', '先是“{c}”，现在是'], sideways: ['Turn sideways for a bigger board', '横过来，色板更大'], upright: ['Turn back', '转回竖屏'], colorb: ['Color board', '色板'], holdit: ['Hold a finger on the board to look closer', '手指按住色板，可以放大看'], confirm: ['Place it here', '就放这里'], cancel: ['Cancel', '取消'], nudge_: ['Not quite? Tap a color next to it.', '还差一点？点旁边的颜色。'], taken_: ['That color is taken', '这个颜色已经有标记了'], zoomin: ['Zoom in', '放大'], zoomout: ['Whole board', '看整个色板'], turnof2: ['{n} is choosing', '{n} 正在选']
});
Object.assign(ICON, { zoomin: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500 21 21M7.500 10.500h6M10.500 7.500v6"/>', zoomout: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500 21 21M7.500 10.500h6"/>' });
const BW = 304, BH = 164, VIEW = `viewBox="-2 -2 ${BW} ${BH}"`, at_ = p => `left:${((p[0] * 10 + 7) / BW * 100).toFixed(3)}%;top:${((p[1] * 10 + 7) / BH * 100).toFixed(3)}%`; // one color is 10 by 10, and there is a small seam around the board
const sideOn = () => U.mode === 'tv' || document.documentElement.classList.contains('wide'), swatch = c => `<i class="sw" style="--c:${c}"></i>`, same_ = (a, b) => !!a && !!b && a[0] === b[0] && a[1] === b[1];
let patches_ = ''; const patches = () => patches_ = patches_ || '<g id="qp">' + Array.from({ length: K.NX * K.NY }, (_, i) => { const x = i % K.NX, y = Math.floor(i / K.NX); return `<rect x="${x * 10 + .35}" y="${y * 10 + .35}" width="9.3" height="9.3" rx="1.700" fill="${K.color(x, y)}"/>`; }).join('') + '</g>';
// A square of colors around a place. The edge of the board cuts it off, and the place itself never moves.
const area = (p, d) => { const x = Math.max(0, p[0] - d), y = Math.max(0, p[1] - d), X = Math.min(K.NX - 1, p[0] + d), Y = Math.min(K.NY - 1, p[1] + d); return { x: x * 10, y: y * 10, w: (X - x + 1) * 10, h: (Y - y + 1) * 10 }; };
const box_ = (a, cls, r = 2.2) => ['', ' in_'].map(k => `<rect class="${cls}${k}" x="${a.x}" y="${a.y}" width="${a.w}" height="${a.h}" rx="${r}"/>`).join(''); // a dark line with a light one on it, so it shows on every color
function zones(p) { // the frame, the ring around it, and what each place is worth
  const o = area(p, 2); let n = ''; for (let y = p[1] - 2; y <= p[1] + 2; y++) for (let x = p[0] - 2; x <= p[0] + 2; x++) if (x >= 0 && y >= 0 && x < K.NX && y < K.NY) n += `<text x="${x * 10 + 5}" y="${y * 10 + 6.7}">${K.zone([x, y], p)}</text>`;
  return `<path class="veil" fill-rule="evenodd" d="M-2-2h${BW}v${BH}h-${BW}ZM${o.x} ${o.y}h${o.w}v${o.h}h-${o.w}Z"/><g class="worth_">${n}</g>${box_(o, 'ring_')}${box_(area(p, 1), 'frame_')}${box_(area(p, 0), 'goal_')}`;
}
function quilt(v, o) {
  const R = v.R, token = (k, i) => `<i class="token" style="${at_(k.at)};--c:${COL[pl(v, k.id).av]};--i:${i}">${pic(pl(v, k.id).av, 2)}${o.open ? `<b class="${k.n ? '' : 'nil'}">+${k.n}</b>` : ''}</i>`;
  return `<div class="window stay ${o.open ? 'open' : ''}" data-window ${o.pick ? 'data-pick' : ''} role="application" aria-label="${t('colorb')}"><div class="glass_"><div class="field" data-field><svg class="patches" ${VIEW} data-keep="patches" aria-hidden="true"></svg><svg class="over" ${VIEW} aria-hidden="true">${o.goal ? o.open ? zones(o.goal) : box_(area(o.goal, 1), 'ring_') + box_(area(o.goal, 0), 'goal_') : ''}${o.at ? box_(area(o.at, 0), 'cand_', 1.7) : ''}</svg>${R.tok.map(token).join('')}</div></div><button class="zoom_" data-a="zoom" aria-label="${t(BOARD.z > 1.15 ? 'zoomout' : 'zoomin')}">${ico(BOARD.z > 1.15 ? 'zoomout' : 'zoomin', 1.35)}</button></div>`;
}
const turnBtn = () => !U.side && (U.mode === 'tv' || sideOn() || !matchMedia('(pointer:coarse)').matches) ? '' : `<button class="txt side_" data-a="side">${ico(U.side ? 'left' : 'turn', 1.4)}<span>${t(U.side ? 'upright' : 'sideways')}</span></button>`;
const lastClue = R => heard(R.clue[R.clue.length - 1]), clueTop = v => { const R = v.R; return R.clue.length > 1 ? t('then_', { c: heard(R.clue[0]) }) : t('says', { n: nm(v, R.g) }); };
// Whose turn it is. Whoever has placed a token in this round of turns has a check mark.
const turns = v => `<div class="turns">${v.R.line.map(i => `<span class="${i === v.R.turn ? 'on' : v.R.tok.some(k => k.id === i && k.k === v.R.k) ? 'ok' : ''}">${pic(pl(v, i).av, 2.1)}</span>`).join('')}</div>`;

function cpick(v) {
  if (!v.R.four) return thinks(v, v.R.g, 'pickingc');
  return page(v, `<h2 class="q">${t('pickc')}</h2><div class="four">${v.R.four.map((c, i) => `<button data-a="take" data-v="${i}" style="--c:${K.color(...c)}" aria-label="${t('color_', { n: i + 1 })}"></button>`).join('')}</div>`);
}
function cclue(v) {
  const R = v.R; if (v.me !== R.g) return R.k === 2 ? page(v, `<h2 class="q">${t('thinking', { n: nm(v, R.g) })}</h2><p class="lead">${t('says', { n: nm(v, R.g) })} “${heard(R.clue[0])}”</p>${quilt(v, {})}`, waitFoot(v), 'hues wait__') : thinks(v, R.g, 'thinking');
  return page(v, (R.k === 1 ? `<div class="patchbig" style="--c:${K.color(...R.at)}"></div>` : quilt(v, { goal: R.at })) + `<div><h2 class="q">${t(R.k === 1 ? 'one_' : 'two_')}</h2><p class="lead">${R.k === 1 ? t('nonames') : t('yourfirst', { c: heard(R.clue[0]) })}</p></div>`, clueForm(R.k === 1 ? 'aword' : 'twowords', R.k, 1), 'hues giving');
}
const isTurn = v => v.phase === 'ctap' && !!v.R.turn && v.R.turn === v.me && !pl(v, v.me).bot;
// The chosen color with its neighbors, big enough to correct the choice by one step.
const closer = (v, p) => `<div class="closer"><div>${[-1, 0, 1].map(y => [-2, -1, 0, 1, 2].map(x => { const q = [p[0] + x, p[1] + y], in_ = q[0] >= 0 && q[1] >= 0 && q[0] < K.NX && q[1] < K.NY, who = in_ && v.R.tok.find(k => same_(k.at, q)); return !in_ ? '<span></span>' : `<button class="${x || y ? '' : 'on'}" data-a="cand" data-v="${q.join()}" style="--c:${K.color(...q)}" ${who ? 'disabled' : ''} aria-label="${q[0] + 1}, ${q[1] + 1}">${who ? pic(pl(v, who.id).av, 1.8) : ''}</button>`; }).join('')).join('')}</div><p class="lead">${t('nudge_')}</p></div>`;
function ctap(v) {
  const R = v.R, my = isTurn(v), at = my ? U.d.at : null, name = R.turn ? nm(v, R.turn) : ''; if (at && R.tok.some(k => same_(k.at, at))) U.d = {};
  const strip = `<b class="whose ${my ? 'on' : ''}">${my ? (v.pass ? t('turnis', { n: name }) : t('yourturn')) : t('turnof2', { n: name })}</b>`, foot = my ? at ? `<div class="acts">${btn('confirm', swatch(K.color(...at)) + `<span>${t('confirm')}</span>`, 'wide_')}${btn('uncand', t('cancel'), 'alt')}</div>` : `<p class="note wait_">${t('holdit')}</p>` : waitFoot(v);
  return page(v, says(v, R.g, clueTop(v), lastClue(R)) + turns(v) + quilt(v, { pick: my, at, goal: R.at }) + (at ? closer(v, at) : turnBtn()), foot, 'hues' + (at ? ' chosen' : ''), strip);
}
function cshow(v) {
  const R = v.R, line = i => { const l = R.tok.filter(k => k.id === i); return i === R.g ? t('inframe', { n: sum(v, i) }) : l.length ? l.map(k => k.n).join(' + ') : t('noanswer'); }, list = v.players.slice().sort((a, b) => b.score - a.score);
  return page(v, says(v, R.g, R.clue.length > 1 ? `“${heard(R.clue[0])}”` : t('says', { n: nm(v, R.g) }), lastClue(R)) + quilt(v, { goal: R.at, open: true }) + `<div class="rows tight totals">${list.map((p, i) => { const n = sum(v, p.id); return `<div class="row"><b class="no_">${i + 1}</b>${pic(p.av, 2.2)}<div>${esc(p.name)}<small>${line(p.id)}</small></div><strong class="${n ? '' : 'nil'}">+${n}</strong><strong class="sum_">${p.score}</strong></div>`; }).join('')}</div>` + (U.side ? turnBtn() : ''), nextBtn(v), 'hues shown_');
}
Object.assign(SCREEN, { cpick, cclue, ctap, cshow }); SECRET.push('cpick', 'cclue');

// ---------- zoom, moving around, and the magnifier ----------
// z is how much bigger than the whole board, cx and cy the place in the middle of the window. Everything on the board has its place in percent, so it stays on its color at every size.
const BOARD = { z: 1, cx: 150, cy: 80, s: 1, x: 0, y: 0, key: '', go: 0 }, BIG = 62;
const winNow = () => $('.col:not(.ghost) [data-window]', app), fitS = w => Math.min(w.offsetWidth / BW, w.offsetHeight / BH), maxZ = w => Math.max(1, BIG / 10 / fitS(w));
function place() {
  const w = winNow(), f = w && $('[data-field]', w), W = w && w.offsetWidth, H = w && w.offsetHeight; if (!W || !H) return; const B = BOARD; B.z = Math.max(1, Math.min(maxZ(w), B.z)); const s = B.s = fitS(w) * B.z, fw = BW * s, fh = BH * s, m = B.key.endsWith('show') ? 20 : 0; // at the answer there is room for the points above the first row
  const x = fw <= W + 1 ? (W - fw) / 2 : Math.max(W - fw - m, Math.min(m, W / 2 - (B.cx + 2) * s)), y = fh <= H + 1 ? (H - fh) / 2 : Math.max(H - fh - m, Math.min(m, H / 2 - (B.cy + 2) * s)); B.x = x; B.y = y; B.cx = (W / 2 - x) / s - 2; B.cy = (H / 2 - y) / s - 2;
  const c = 10 * s; f.style.cssText = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${fw.toFixed(1)}px;height:${fh.toFixed(1)}px;--tk:${(c < 21 ? Math.max(15, c * 1.25) : Math.min(54, c * .92)).toFixed(1)}px`;
}
function glide(cx, cy, z, ms = 800) { // move the view there smoothly
  const a = { ...BOARD }, id = ++BOARD.go, t0 = performance.now(); if (matchMedia('(prefers-reduced-motion:reduce)').matches) ms = 1; const step = n => { if (BOARD.go !== id || !winNow()) return; const q = Math.min(1, (n - t0) / ms), e = q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2; BOARD.z = a.z * Math.pow(z / a.z, e); BOARD.cx = a.cx + (cx - a.cx) * e; BOARD.cy = a.cy + (cy - a.cy) * e; place(); if (q < 1) requestAnimationFrame(step); else render(); }; requestAnimationFrame(step);
}
const zoomAt = (px, py, z) => { const w = winNow(), B = BOARD, ux = (px - B.x) / B.s - 2, uy = (py - B.y) / B.s - 2; B.go++; B.z = Math.max(1, Math.min(maxZ(w), z)); const s = fitS(w) * B.z; B.cx = ux - (px - w.offsetWidth / 2) / s; B.cy = uy - (py - w.offsetHeight / 2) / s; place(); };
function quiltSync(v) {
  const w = winNow(); if (!w) { BOARD.key = ''; return; } const p = $('.patches', w); if (!p.firstChild) p.innerHTML = patches(); const round_ = v.games + '.' + v.n, key = round_ + (v.phase === 'cshow' ? 'show' : '');
  if (BOARD.key !== key) { const fresh = !BOARD.key.startsWith(round_); BOARD.key = key; BOARD.go++; if (fresh || v.phase === 'cshow') { BOARD.z = 1; BOARD.cx = 150; BOARD.cy = 80; } if (v.phase === 'cshow') { const [x, y] = v.R.at; setTimeout(() => { const n = winNow(); if (n && BOARD.key === key) glide(x * 10 + 5, y * 10 + 5, Math.min(n.offsetWidth / 80, n.offsetHeight / 62) / fitS(n), 1000); }, 1100); } } place();
}
// Where the finger is inside the window, also while the page is turned on its side.
const onBox = (e, b) => { const r = b.getBoundingClientRect(); return document.documentElement.classList.contains('turned') ? [(e.clientY - r.top) / r.height, (r.right - e.clientX) / r.width] : [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
const TOUCH = { at: new Map(), mode: '', timer: 0 }, local_ = (e, w) => { const [x, y] = onBox(e, w); return [x * w.offsetWidth, y * w.offsetHeight]; }, unit = p => [(p[0] - BOARD.x) / BOARD.s - 2, (p[1] - BOARD.y) / BOARD.s - 2], cellAt = p => { const [x, y] = unit(p); return [Math.max(0, Math.min(K.NX - 1, Math.floor(x / 10))), Math.max(0, Math.min(K.NY - 1, Math.floor(y / 10)))]; };
function lens(w, p) { // the magnifier above the finger. The color you would choose has a frame
  const v = curView(), c = cellAt(p), [x, y] = unit(p), S = Math.min(168, w.offsetWidth * .46), r = 26, W = w.offsetWidth; let l = $('[data-lens]', w); if (!l) { l = document.createElement('div'); l.dataset.lens = ''; l.className = 'lens'; w.append(l); play('brush', 6); }
  let gap = 0; for (let n = w; n && n !== app; n = n.offsetParent) gap += n.offsetTop; const up = p[1] - S * .5 - 74, side_ = up - S * .5 < 4 - gap, X = Math.max(S * .4, Math.min(W - S * .4, side_ ? p[0] + (p[0] < W / 2 ? 1 : -1) * (S * .5 + 46) : p[0])), Y = side_ ? Math.max(S * .5 + 6 - gap, p[1] - 24) : up; l.style.cssText = `width:${S}px;height:${S}px;left:${X}px;top:${Y}px`;
  l.innerHTML = `<svg viewBox="${x - r} ${y - r} ${r * 2} ${r * 2}"><rect x="-60" y="-60" width="420" height="280" fill="#FFF9EC"/><use href="#qp"/>${v.R.tok.map(k => `<circle cx="${k.at[0] * 10 + 5}" cy="${k.at[1] * 10 + 5}" r="3.6" fill="${COL[pl(v, k.id).av]}" stroke="#fff" stroke-width="1.200"/>`).join('')}${box_(area(c, 0), 'cand_', 1.7)}</svg>`; if (!same_(TOUCH.c, c)) { if (TOUCH.c) { play('brush', c[1]); buzz(4); } TOUCH.c = c; }
}
const lensOff = () => { const l = $('[data-lens]', app); if (l) l.remove(); TOUCH.c = null; }, pickAt = p => { const c = cellAt(p), v = curView(); if (v.R.tok.some(k => same_(k.at, c))) { toast(t('taken_')); play('close'); return; } U.d.at = c; play('key', c[1]); };
document.addEventListener('pointerdown', e => {
  const w = e.target.closest && e.target.closest('[data-window]'); if (!w || e.target.closest('button') || (e.button && e.pointerType === 'mouse')) return; e.preventDefault(); try { w.setPointerCapture(e.pointerId); } catch (x) { } const M = TOUCH, p = local_(e, w), can = w.dataset.pick != null; BOARD.go++; M.at.set(e.pointerId, p); clearTimeout(M.timer);
  if (M.at.size > 1) { lensOff(); const [a, b] = [...M.at.values()]; M.mode = 'pinch'; M.d = Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])); M.z = BOARD.z; M.u = unit([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); return; } // two fingers never choose a color
  M.mode = 'wait'; M.from = p; M.c = null; if (can) M.timer = setTimeout(() => { if (M.mode !== 'wait' || !w.isConnected) return; M.mode = 'lens'; buzz(12); lens(w, M.at.get(e.pointerId) || p); }, 230);
});
document.addEventListener('pointermove', e => {
  const M = TOUCH, was = M.at.get(e.pointerId), w = was && winNow(); if (!w) return; const p = local_(e, w); M.at.set(e.pointerId, p);
  if (M.mode === 'pinch') { const [a, b] = [...M.at.values()]; if (!b) return; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], B = BOARD; B.z = Math.max(1, Math.min(maxZ(w), M.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / M.d)); const s = fitS(w) * B.z; B.cx = M.u[0] - (m[0] - w.offsetWidth / 2) / s; B.cy = M.u[1] - (m[1] - w.offsetHeight / 2) / s; return place(); }
  if (M.mode === 'wait' && Math.hypot(p[0] - M.from[0], p[1] - M.from[1]) > 9) { clearTimeout(M.timer); M.mode = BOARD.z > 1.02 ? 'pan' : w.dataset.pick != null ? 'lens' : ''; } // while the whole board is visible there is nothing to move, so a finger looks closer right away
  if (M.mode === 'pan') { BOARD.cx -= (p[0] - was[0]) / BOARD.s; BOARD.cy -= (p[1] - was[1]) / BOARD.s; place(); } else if (M.mode === 'lens') lens(w, p);
});
for (const x of ['pointerup', 'pointercancel']) document.addEventListener(x, e => {
  const M = TOUCH, p = M.at.get(e.pointerId); if (!p) return; M.at.delete(e.pointerId); clearTimeout(M.timer); const w = winNow(), mode = M.mode; if (mode === 'pinch') { if (M.at.size === 1) M.mode = 'pan'; else { M.mode = ''; render(); } return; } M.mode = ''; lensOff();
  if (x === 'pointerup' && w && w.dataset.pick != null && (mode === 'lens' || mode === 'wait')) pickAt(p); if (mode) render(); // lifting the finger only opens the preview. The token is placed by the button
});
document.addEventListener('wheel', e => { const w = e.target.closest && e.target.closest('[data-window]'); if (!w) return; e.preventDefault(); const [x, y] = local_(e, w), was = BOARD.z > 1.15; zoomAt(x, y, BOARD.z * Math.pow(1.0025, -e.deltaY)); if (was !== BOARD.z > 1.15) render(); }, { passive: false });
document.addEventListener('keydown', e => { const v = U.mode === 'home' ? null : curView(), d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d || !v || !sheet.hidden || e.target.tagName === 'INPUT' || !$('[data-pick]', app)) return; e.preventDefault(); const c = U.d.at || [15, 8]; U.d.at = [Math.max(0, Math.min(K.NX - 1, c[0] + d[0])), Math.max(0, Math.min(K.NY - 1, c[1] + d[1]))]; play('key', U.d.at[1]); render(); });
