// ---------- the screens of In Between and Gomoku, and what the newer games share ----------
const SHEETS_ = {}; // sheets of the new games. taps.js opens them
Object.assign(T, {
  allgames: ['All {n} games', '全部 {n} 个游戏'], prev_: ['Previous game', '上一个游戏'], next_: ['Next game', '下一个游戏'], choose_: ['Choose a game', '选一个游戏'], surprise: ['Surprise me', '随便选一个'],
  g_mid: ['In Between', '两极之间'], d_mid: ['One clue, somewhere between two opposites', '一条提示，猜它在两极间的位置'],
  r_mid: [['One player sees a spot between two opposites, such as cold and hot, and gives a clue for it.', 'Everyone else slides to where they think the spot is.', 'The closer you are, the more you get, up to 5. The clue giver gets the average.'], ['一人看到两个反义词之间的一个位置，例如冷和热，并给出一条提示。', '其他人滑到自己觉得的位置。', '越接近分越高，最多 5 分。出提示的人得大家的平均分。']],
  g_gomoku: ['Gomoku', '五子棋'], d_gomoku: ['Five stones in a row wins', '先连成五子的人赢'],
  r_gomoku: [['Black goes first. Then you take turns placing a stone.', 'Five in a row wins, in any direction.', 'With more than two players, you play as two sides and take turns.'], ['黑棋先下，双方轮流落子。', '任意方向先连成五子就赢。', '多于两人时分成两边，同一边的人轮流下。']],
  games_: ['Games', '局数'],
  d5: ['right on it', '正中'], d4: ['very close', '非常近'], d3: ['close', '接近'], d2: ['not far', '不远'], d1: ['in the area', '沾边'], guide: ['good clue', '提示得好'], five: ['five in a row', '五子连珠'],
  says: ['{n} says', '{n} 说'], aword: ['One word', '一个词'], twowords: ['Two words', '两个词'], aclue: ['Your clue', '你的提示'],
  b_long1: ['Just one word', '只能用一个词'], b_long2: ['Two words at most', '最多两个词'], b_short: ['Two words this time', '这次要两个词'], b_color: ['No color names', '不能说颜色名'],
  onlyyou: ['Only you can see the ring', '只有你能看到铜环的位置'], swap: ['Swap the card, {n} left', '换一张，还能换 {n} 次'], whereis: ['Where is it?', '它在哪里？'],
  yourturn: ['Your turn', '轮到你'], turnof: ['{n} is thinking', '{n} 正在想'], turnis: ["{n}'s turn", '轮到 {n}'], put: ['Place it here', '就下这里'], putw: ['Tap a spot on the board', '在棋盘上点一个位置'], black: ['Black', '黑棋'], white: ['White', '白棋'], blackw: ['Black wins', '黑棋赢了'], whitew: ['White wins', '白棋赢了'], full: ['The board is full', '棋盘下满了'], nextgame: ['Next game', '下一局'], goban_: ['Gomoku board', '五子棋盘']
});
// Sounds of the board games: stones on wood, cards, chips, and the countdown.
function click_(at, f, g, d = .05) { const n = ac.sampleRate * d | 0, b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 6); const s = ac.createBufferSource(), q = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 2.2; v.gain.value = g; s.connect(q).connect(v).connect(out); s.start(ac.currentTime + at); }
function ping(at, f, g, d) { const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + at; o.type = 'triangle'; o.frequency.value = f; v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(v).connect(out); o.start(t); o.stop(t + d); }
Object.assign(SFX, {
  stone: w => { click_(0, w ? 2600 : 2100, 1.5); thump(0, .75, w ? 330 : 270, .09); thump(.004, .35, 140, .16); }, brush: n => click_(0, 1500 + (n || 0) * 90, .28, .03), flick: () => { air(0, .09, 3800, 1500, .3, true); click_(.06, 1900, .45, .03); },
  chips: () => { for (let i = 0; i < 4; i++) { const a = i * .045 + Math.random() * .012; ping(a, 3300 + Math.random() * 1500, .06, .07); click_(a, 4200, .35, .02); } }, beep: n => pluck(n > 1 ? 392 : 523, 0, .5), blip: () => { ping(0, 880, .12, .09); click_(0, 2400, .3, .02); }, wrong: () => { pluck(131, 0, .6); pluck(139, .02, .5); }
});
Object.assign(ICON, {
  hue: '<path d="M12 2.5l4.3 2.5v5L12 12.5 7.7 10V5ZM7.5 11.5l4.3 2.5v5l-4.3 2.5L3.2 19v-5ZM16.5 11.5l4.3 2.5v5l-4.3 2.5-4.3-2.5v-5Z" stroke-width="2"/>', mid: '<path d="M2 12h20M3 7v10M21 7v10"/><circle cx="14" cy="12" r="3.2" fill="currentColor"/>',
  gomoku: '<circle cx="8.5" cy="9" r="5.5" fill="currentColor"/><circle cx="16" cy="15.5" r="5.2"/>', race: '<path d="M13 2 5 13.5h6L10 22l9-12h-6.5Z"/>', poker: '<path d="M12 3C9.5 7 4 9.5 4 13.7a3.9 3.9 0 0 0 6.7 2.7L9 21h6l-1.7-4.6a3.9 3.9 0 0 0 6.7-2.7C20 9.5 14.5 7 12 3Z"/>',
  grid: '<path d="M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h6v6h-6Z"/>', left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>', dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9v.01M15 15v.01M15 9v.01M9 15v.01" stroke-width="3"/>', turn: '<rect x="3" y="10" width="18" height="10" rx="2.5"/><path d="M7 6q5-4 10 0M17.5 2v4.2h-4.2"/>', swap: '<path d="M4 8h15l-4-4M20 16H5l4 4"/>'
});
const says = (v, id, top, big) => `<div class="author">${pic(pl(v, id).av, 4)}<div>${top}<b>${big}</b></div></div>`;
const thinks = (v, id, k) => page(v, `<div class="solo stay">${spot(pl(v, id))}</div><h2 class="big" style="font-size:1.9rem">${t(k, { n: nm(v, id) })}</h2>`, waitFoot(v));
const clueForm = (ph, n, c) => `<form class="sayit" data-clue="${n}" data-c="${c}"><input id="cl" maxlength="40" placeholder="${t(ph)}" aria-label="${t(ph)}" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="send"><button aria-label="${t('send2')}">${ico('send', 1.6)}</button></form>`;
const sum = (v, id) => ((v.R.pts || {})[id] || []).reduce((a, x) => a + x[1], 0);
const gains = v => `<div class="folk">${v.players.slice().sort((a, b) => sum(v, b.id) - sum(v, a.id) || b.score - a.score).map(p => { const n = sum(v, p.id); return `<div class="${n ? 'got' : ''}">${pic(p.av, 2.7)}<span>${n ? '+' + n : p.score}</span></div>`; }).join('')}</div>`;

// ---------- In Between ----------
const ends = R => `<div class="ends"><b>${tr(R.ends[0])}</b><b>${tr(R.ends[1])}</b></div>`;
const flatRope = l => `<div class="flatrope">${l.map(m => `<i style="left:${m.v * 100}%">${m.av == null ? '' : pic(m.av, 2.2)}</i>`).join('')}</div>`;
function wclue(v) {
  const R = v.R; if (v.me !== R.g) return thinks(v, R.g, 'thinking');
  return page(v, `<p class="lead hidekb">${t('onlyyou')}</p>${ends(R)}<div class="stay dual" style="position:relative;height:5rem;flex:none;margin:0 calc(var(--pad) * -1)"><div class="rope" style="top:2rem" data-rope='{"id":"w","ring":${R.at / 100},"size":60,"dye":1}'></div>${flatRope([{ v: R.at / 100 }])}</div>`, clueForm('aclue', 0, 0) + (R.left ? txt('swap', t('swap', { n: R.left }), 'class="txt hidekb"') : ''));
}
function wslide(v) {
  const R = v.R, me = v.pend.includes(v.me), top = says(v, R.g, t('says', { n: nm(v, R.g) }), heard(R.clue)) + ends(R), n = U.d.p == null ? 50 : U.d.p;
  if (me) return page(v, top + `<div class="pull" data-sl data-dye style="--p:${n}" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${n}" aria-label="${t('whereis')}"><div class="rope" data-rope="${pullRope(v, n, 1)}"></div></div>`, btn('lockslide', t('lock')));
  const at = R.at != null ? `,"ring":${R.at / 100}` : '', m = R.mine != null ? [{ id: v.me, av: pl(v, v.me).av, v: R.mine / 100 }] : [];
  return page(v, top + `<div class="stay dual" style="position:relative;height:${m.length ? 8 : 5}rem;flex:none;margin:0 calc(var(--pad) * -1)"><div class="rope" style="top:2rem" data-rope="${esc(`{"id":"w"${at},"size":64,"dye":1,"marks":${JSON.stringify(m)}}`)}"></div>${flatRope(at ? [{ v: R.at / 100 }] : m)}</div>` + waits(v, here(v).filter(p => p.id !== R.g).map(p => p.id)), waitFoot(v));
}
function wshow(v) {
  const R = v.R, marks = Object.keys(R.in).map(i => ({ id: i, av: pl(v, i).av, v: R.in[i] / 100 }));
  return page(v, duo(says(v, R.g, t('says', { n: nm(v, R.g) }), heard(R.clue)) + ends(R) + hung(marks, R.at / 100, 1) + flatRope(marks.concat({ v: R.at / 100 })), rows(v, p => p.id === R.g ? '' : R.in[p.id] == null ? t('noanswer') : '')), nextBtn(v), 'stack');
}

// ---------- Gomoku ----------
const G15 = { n: 15, edge: .064, at: i => .064 + i * (1 - .128) / 14 };
const flatBoard = (mv, g, line) => { const p = i => (G15.at(i) * 1000).toFixed(1), c = n => `cx="${p(n % 15)}" cy="${p(Math.floor(n / 15))}"`; return `<svg viewBox="0 0 1000 1000">${[...Array(15)].map((_, i) => `<path d="M${p(i)} ${p(0)}V${p(14)}M${p(0)} ${p(i)}H${p(14)}" stroke="#7A4B2A" stroke-width="3"/>`).join('')}${mv.map((n, i) => `<circle ${c(n)} r="28" fill="${i % 2 ? '#FFFCF3' : '#35262A'}" stroke="rgba(71,41,29,.35)" stroke-width="2"/>`).join('')}${mv.length && !line ? `<circle ${c(mv[mv.length - 1])} r="8" fill="#C94A40"/>` : ''}${g != null ? `<circle ${c(g)} r="28" fill="${mv.length % 2 ? '#FFFCF3' : '#35262A'}" opacity=".6" stroke="#C94A40" stroke-width="6"/>` : ''}${line ? `<path d="M${p(line[0] % 15)} ${p(Math.floor(line[0] / 15))}L${p(line[line.length - 1] % 15)} ${p(Math.floor(line[line.length - 1] / 15))}" stroke="#C94A40" stroke-width="16" stroke-linecap="round"/>` : ''}</svg>`; };
const goban = (R, my) => { const g = my ? U.d.g : null; return `<div class="goban stay" data-goban='${JSON.stringify({ mv: R.mv, g: g == null ? null : g, line: R.line })}' ${my ? 'data-put' : ''} role="application" aria-label="${t('goban_')}">${window.STAGE ? '' : flatBoard(R.mv, g, R.line)}</div>`; };
const sides = (v, win) => `<div class="versus">${[0, 1].map(k => { const l = v.R.side[k].filter(i => v.players.some(p => p.id === i)), on = v.R.who ? v.R.mv.length % 2 === k : win === k; return `<div class="${on ? 'on' : ''}"><i class="stone${k}"></i>${l.map(i => `<span class="${on && l.length > 1 && v.R.who && i !== v.R.who ? 'dim' : ''}">${pic(pl(v, i).av, 2.5)}</span>`).join('')}${l.length === 1 ? `<b>${nm(v, l[0])}</b>` : ''}</div>`; }).join('')}</div>`;
function stone(v) {
  if (v.R.mv.includes(U.d.g)) U.d = {}; const R = v.R, my = R.who && R.who === v.me && !pl(v, v.me).bot, mid = !R.who ? '' : `<b style="font-size:1.25rem">${my ? (v.pass ? t('turnis', { n: nm(v, R.who) }) : t('yourturn')) : t('turnof', { n: nm(v, R.who) })}</b>`;
  return page(v, sides(v) + goban(R, my), U.mode === 'tv' ? '' : my && U.d.g != null ? btn('put', t('put')) : `<p class="note wait_">${my ? t('putw') : ''}</p>`, 'gobans', mid);
}
const five = v => page(v, sides(v, v.R.won) + goban(v.R, false), `<h2 class="big">${t(v.R.won == null ? 'full' : v.R.won ? 'whitew' : 'blackw')}</h2>` + nextBtn(v, 'nextgame'), 'gobans');

let laid = -1;
function stoneSync(v) { // the sound of a stone, and of a game that is over
  if (!v || !['stone', 'five'].includes(v.phase)) { laid = -1; return; } const n = v.R.mv.length, was = laid; laid = n; if (was >= 0 && n > was) { play('stone', n % 2); buzz(12); } if (v.phase === 'five' && was >= 0 && n > was) setTimeout(() => { play(v.R.won == null ? 'sus' : 'win'); if (window.STAGE && v.R.won != null) STAGE.burst(); }, 900);
}

Object.assign(SCREEN, { wclue, wslide, wshow, stone, five }); SECRET.push('wclue', 'wslide', 'bets');

// ---------- fingers on the boards ----------
let hand = null;
function pickSpot(e, b) {
  const v = curView(), [fx, fy] = onBox(e, b), f = z => Math.max(0, Math.min(14, Math.round((z - G15.edge) / ((1 - G15.edge * 2) / 14)))), n = f(fy) * 15 + f(fx); if (n === U.d.g || v.R.mv.includes(n)) return;
  U.d.g = n; play('brush', 4); b.dataset.goban = JSON.stringify({ mv: v.R.mv, g: n, line: null }); if (window.STAGE) STAGE.sync(); else b.innerHTML = flatBoard(v.R.mv, n, null);
}
document.addEventListener('pointerdown', e => {
  const b = e.target.closest && e.target.closest('[data-put]'); if (!b || hand) return; e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { } hand = { id: e.pointerId, was: U.d.g }; pickSpot(e, b);
});
document.addEventListener('pointermove', e => { if (!hand || e.pointerId !== hand.id) return; const b = $('[data-put]', app); if (b) pickSpot(e, b); });
for (const x of ['pointerup', 'pointercancel']) document.addEventListener(x, e => { if (!hand || e.pointerId !== hand.id) return; const h = hand; hand = null; if (x === 'pointerup' && h.was != null && h.was === U.d.g && $('[data-put]', app)) A.put(); render(); }); // a second tap on the same spot places the stone
document.addEventListener('submit', e => {
  const f = e.target; if (!f.dataset.clue) return; e.preventDefault(); const i = $('#cl', f), n = +f.dataset.clue, x = i.value.trim(), bad = K.clueBad(x, n, f.dataset.c === '1'); if (!x) return i.focus();
  if (bad) { play('close'); f.classList.remove('off'); void f.offsetWidth; f.classList.add('off'); return toast(t(bad === 'long' ? 'b_long' + n : 'b_' + bad)); } i.blur(); mine({ t: 'clue', x });
});
