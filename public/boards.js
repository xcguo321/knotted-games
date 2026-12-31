// ---------- the screens of Color Clues, In Between, Gomoku and Reaction Race ----------
const SHEETS_ = {}; // sheets of the new games. taps.js opens them
Object.assign(T, {
  allgames: ['All {n} games', '全部 {n} 个游戏'], prev_: ['Previous game', '上一个游戏'], next_: ['Next game', '下一个游戏'], choose_: ['Choose a game', '选一个游戏'], surprise: ['Surprise me', '随便选一个'],
  g_hue: ['Color Clues', '颜色暗号'], d_hue: ['Two clues for one secret color', '两次提示，猜一个颜色'],
  r_hue: [['One player picks a secret color and gives a clue of one word. No color names.', 'Everyone else taps the color they think it is.', 'Then a second clue, two words this time, and a second tap. Your closer tap counts, up to 5 points.', 'Hold the phone sideways to see twice as many colors.'], ['一人选一个秘密颜色，用一个词来提示，不能说颜色名。', '其他人点自己觉得最像的颜色。', '再给一次两个词的提示，大家再点一次。离得近的那次算分，最多 5 分。', '把手机横过来，能看到多一倍的颜色。']],
  g_mid: ['In Between', '两极之间'], d_mid: ['One clue, somewhere between two opposites', '一条提示，猜它在两极间的位置'],
  r_mid: [['One player sees a spot between two opposites, such as cold and hot, and gives a clue for it.', 'Everyone else slides to where they think the spot is.', 'The closer you are, the more you get, up to 5. The clue giver gets the average.'], ['一人看到两个反义词之间的一个位置，例如冷和热，并给出一条提示。', '其他人滑到自己觉得的位置。', '越接近分越高，最多 5 分。出提示的人得大家的平均分。']],
  g_gomoku: ['Gomoku', '五子棋'], d_gomoku: ['Five stones in a row wins', '先连成五子的人赢'],
  r_gomoku: [['Black goes first. Then you take turns placing a stone.', 'Five in a row wins, in any direction.', 'With more than two players, you play as two sides and take turns.'], ['黑棋先下，双方轮流落子。', '任意方向先连成五子就赢。', '多于两人时分成两边，同一边的人轮流下。']],
  g_race: ['Reaction Race', '反应力竞赛'], d_race: ['Tap it the moment you see it', '一看到目标就点'],
  r_race: [['Remember the target. You see it for 3 seconds.', 'Things pop up one at a time. Tap when it is the target.', 'The fastest gets 1 point. Tap the wrong thing and you are out for the round.'], ['记住目标，你有 3 秒钟。', '东西一个一个冒出来，看到目标就点。', '最快的人得 1 分。点错了，这一轮就出局。']],
  r_race_pass: [['Lay the phone in the middle. Everyone has a button of their own.', 'Remember the target. Then things pop up one at a time.', 'First to press at the target gets 1 point. Press at the wrong thing and you are out for the round.'], ['把手机放在中间，每人有自己的按钮。', '记住目标，然后东西会一个一个冒出来。', '看到目标最先按的人得 1 分。按错了，这一轮就出局。']],
  goal: ['First to', '先得'], games_: ['Games', '局数'], firstto: ['First to {n}', '先得 {n} 分'],
  d5: ['right on it', '正中'], d4: ['very close', '非常近'], d3: ['close', '接近'], d2: ['not far', '不远'], d1: ['in the area', '沾边'], guide: ['good clue', '提示得好'], five: ['five in a row', '五子连珠'], quick: ['fastest', '最快'],
  pickc: ['Pick your secret color', '选一个秘密颜色'], pickingc: ['{n} is picking a color', '{n} 正在选颜色'], thinking: ['{n} is thinking of a clue', '{n} 正在想提示'], one_: ['Describe it in one word', '用一个词来形容'], two_: ['Now in two words', '现在用两个词'], nonames: ['No color names', '不能说颜色名'], yourfirst: ['Your first clue: “{c}”', '你的第一个提示：“{c}”'],
  says: ['{n} says', '{n} 说'], then_: ['First “{c}”, now', '先是“{c}”，现在是'], aword: ['One word', '一个词'], twowords: ['Two words', '两个词'], aclue: ['Your clue', '你的提示'], sideways: ['Turn sideways for more colors', '横过来看更多颜色'], upright: ['Turn back', '转回竖屏'], tapcolor: ['Tap the closest color', '点最接近的颜色'],
  b_long1: ['Just one word', '只能用一个词'], b_long2: ['Two words at most', '最多两个词'], b_short: ['Two words this time', '这次要两个词'], b_color: ['No color names', '不能说颜色名'],
  onlyyou: ['Only you can see the ring', '只有你能看到铜环的位置'], swap: ['Swap the card, {n} left', '换一张，还能换 {n} 次'], where_: ['Where is it?', '它在哪里？'],
  yourturn: ['Your turn', '轮到你'], turnof: ['{n} is thinking', '{n} 正在想'], turnis: ["{n}'s turn", '轮到 {n}'], put: ['Place it here', '就下这里'], putw: ['Tap a spot on the board', '在棋盘上点一个位置'], black: ['Black', '黑棋'], white: ['White', '白棋'], blackw: ['Black wins', '黑棋赢了'], whitew: ['White wins', '白棋赢了'], full: ['The board is full', '棋盘下满了'], nextgame: ['Next game', '下一局'], goban_: ['Gomoku board', '五子棋盘'],
  remember: ['Remember this', '记住它'], ready: ['Get ready', '准备'], now_: ['Tap when you see it', '看到就点'], press_: ['Press when you see it', '看到就按'], outr: ['Wrong one. You are out this round.', '点错了，这一轮出局。'], tapped: ['Tapped in {n} s', '{n} 秒点到'], nobody_: ['Nobody got it', '没人点到'], fastest_: ['Fastest', '最快'], wasit: ['{n} seconds', '{n} 秒'], goon: ['Keep playing', '继续']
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

// ---------- Color Clues ----------
// The colors are a quilt of six-sided patches. Upright it is 14 patches wide, sideways 28, so there are twice as many colors to choose from.
const ROW = 8.66, HR = 5.7735, sideOn = () => U.mode === 'tv' || document.documentElement.classList.contains('wide');
const hexa = (x, y, r) => 'M' + [0, 1, 2, 3, 4, 5].map(i => { const a = (i * 60 + 30) * Math.PI / 180; return (x + r * Math.cos(a)).toFixed(2) + ' ' + (y + r * Math.sin(a)).toFixed(2); }).join('L') + 'Z';
const board_ = n => ({ n, k: K.NX / n, w: n * 10 + 5, h: 11 * ROW + 2 * HR }), qx = (q, x) => 5 + (x - (q.k - 1) / 2) / q.k * 10, qy = y => HR + y * ROW, sewn = {};
const patches = n => sewn[n] = sewn[n] || (() => { const q = board_(n); let s = ''; for (let y = 0; y < K.NY; y++) for (let c = 0; c < n; c++) { const x = q.k * c + (q.k - 1) / 2 + (y % 2 ? q.k / 2 : 0); s += `<path d="${hexa(qx(q, x), qy(y), HR)}" fill="${K.shade(x, y)}"/>`; } return `<svg viewBox="0 0 ${q.w} ${q.h.toFixed(2)}" data-keep="q${n}" stroke="#FFF9EC" stroke-width=".6" stroke-linejoin="round" aria-hidden="true">${s}</svg>`; })();
// Animals stand next to the color they chose. If several chose the same place, they move apart.
function crowd(q, list, g) {
  const a = list.map(p => ({ ...p, cx: qx(q, p.at[0]), cy: qy(p.at[1]) })), W = list.some(p => p.n) ? 21 : 14.5, gx = g && qx(q, g[0]), gy = g && qy(g[1]); a.forEach((p, i) => { p.x = p.cx + (i % 2 ? .4 : -.4); p.y = p.cy - 11; });
  for (let n = 0; n < 90; n++) for (let i = 0; i < a.length; i++) { const p = a[i]; for (let j = i + 1; j < a.length; j++) { const o = a[j], dx = p.x - o.x, dy = p.y - o.y; if (Math.abs(dx) < W && Math.abs(dy) < 13) { const m = (W - Math.abs(dx)) / 2 * (dx < 0 ? -1 : 1) || .5; p.x += m * .5; o.x -= m * .5; } } if (g) { const dx = p.x - gx || .1, dy = p.y - gy, d = Math.hypot(dx, dy); if (d < 13.5) { p.x += dx / d * (13.5 - d) * .6; p.y += dy / d * (13.5 - d) * .6; } } p.x = Math.max(6, Math.min(q.w - 6, p.x)); p.y = Math.max(5, Math.min(q.h - 5, p.y)); }
  return a;
}
const loupe = (q, at) => `<i class="loupe" data-loupe style="left:${(qx(q, at[0]) / q.w * 100).toFixed(2)}%;top:${(qy(at[1]) / q.h * 100).toFixed(2)}%;--c:${K.shade(...at)}"></i>`;
const picked = (q, at) => `<path data-sel d="${hexa(qx(q, at[0]), qy(at[1]), HR * 1.3)}" fill="${K.shade(...at)}" stroke="#fff" stroke-width="1.6"/>`;
function quilt(v, o) {
  const q = board_(sideOn() ? 28 : 14), pins = crowd(q, o.pins || [], o.goal), px = x => (x / q.w * 100).toFixed(2) + '%', py = y => (y / q.h * 100).toFixed(2) + '%', g = o.goal, x = g && qx(q, g[0]), y = g && qy(g[1]), far = 280 / q.k;
  const rings = g ? [0, -far, far].map(d => [.8, 1.8, 3.1, 4.5, 6.2].map((r, i) => `<ellipse class="ripple" cx="${(x + d).toFixed(2)}" cy="${y}" rx="${r * 10 / q.k}" ry="${r * ROW}" style="animation-delay:${.25 + i * .12}s" opacity="${.95 - i * .15}"/>`).join('')).join('') + `<path d="${hexa(x, y, HR * 1.25)}" fill="${K.shade(...g)}" stroke="#fff" stroke-width="1.7"/>` : '';
  return `<div class="quilt stay" ${o.tap ? 'data-quilt role="application"' : ''} aria-label="${t('tapcolor')}" style="--ar:${(q.w / q.h).toFixed(3)}">${patches(q.n)}<svg class="over" viewBox="0 0 ${q.w} ${q.h.toFixed(2)}" fill="none" stroke="#fff" stroke-width=".9" aria-hidden="true">${rings}${o.mine ? picked(q, o.mine) : ''}${pins.map(p => `<path d="M${p.cx} ${p.cy}L${p.x.toFixed(2)} ${p.y.toFixed(2)}" stroke-width="1.4"/><circle cx="${p.cx}" cy="${p.cy}" r="1.9" fill="#fff" stroke="none"/>`).join('')}</svg>${pins.map(p => `<i class="pin" style="left:${px(p.x)};top:${py(p.y)}">${pic(p.av, 2)}${p.n ? `<b>+${p.n}</b>` : ''}</i>`).join('')}${o.mine && o.tap ? loupe(q, o.mine) : ''}</div>`;
}
const swatch = c => `<i class="sw" style="--c:${c}"></i>`;
const turnBtn = () => !U.side && (U.mode === 'tv' || sideOn() || !matchMedia('(pointer:coarse)').matches) ? '' : txt('side', ico(U.side ? 'left' : 'turn', 1.4) + `<span>${t(U.side ? 'upright' : 'sideways')}</span>`, 'style="display:flex;align-items:center;gap:.5rem;align-self:center;margin:0 auto"');
const lastClue = R => heard(R.clue[R.clue.length - 1]), clueTop = v => { const R = v.R; return R.clue.length > 1 ? t('then_', { c: heard(R.clue[0]) }) : t('says', { n: nm(v, R.g) }); };
const near2 = (v, id) => { const l = v.R.taps.map(x => x[id]).filter(Boolean); return l.length ? l.sort((a, b) => K.gap(a, v.R.at) - K.gap(b, v.R.at))[0] : null; };

function cpick(v) {
  if (!v.R.four) return thinks(v, v.R.g, 'pickingc');
  return page(v, `<h2 class="q">${t('pickc')}</h2><div class="comb">${v.R.four.map((c, i) => `<button data-a="take" data-v="${i}" style="--c:${K.shade(...c)}" aria-label="${t('color_', { n: i + 1 })}"></button>`).join('')}</div>`);
}
function cclue(v) {
  const R = v.R; if (v.me !== R.g) return thinks(v, R.g, 'thinking'); const c = K.shade(...R.at);
  const top = R.k === 1 ? `<div class="hexbig" style="--c:${c}"></div>` : `<div class="hidekb">${quilt(v, { goal: R.at, pins: tapsNow(v) })}</div>`;
  return page(v, top + `<div><h2 class="q">${t(R.k === 1 ? 'one_' : 'two_')}</h2><p class="lead">${R.k === 1 ? t('nonames') : t('yourfirst', { c: heard(R.clue[0]) })}</p></div>`, clueForm(R.k === 1 ? 'aword' : 'twowords', R.k, 1), 'hues');
}
const tapsNow = v => { const R = v.R; return v.players.filter(p => p.id !== R.g).map(p => ({ av: p.av, at: (R.taps[1] || {})[p.id] || (R.taps[0] || {})[p.id] })).filter(p => p.at); };
function ctap(v) {
  const R = v.R, me = v.pend.includes(v.me), at = me ? U.d.at : (R.mine || [])[R.k - 1] || (R.mine || [])[0], w = sideOn() && U.mode !== 'tv', strip = w ? `<span class="clue">${pic(pl(v, R.g).av, 2.2)}<b>${lastClue(R)}</b></span>` : '';
  const b = quilt(v, R.at ? { goal: R.at, pins: tapsNow(v) } : { mine: at, tap: me }), foot = me ? at ? btn('locktap', swatch(K.shade(...at)) + `<span>${t('lock')}</span>`) : `<p class="note wait_">${t('tapcolor')}</p>` : w ? '' : waits(v, here(v).filter(p => p.id !== R.g).map(p => p.id)) + waitFoot(v);
  return page(v, (w ? '' : says(v, R.g, clueTop(v), lastClue(R))) + b + (me || U.side ? turnBtn() : ''), foot, 'hues', strip);
}
function cshow(v) {
  const R = v.R, w = sideOn() && U.mode !== 'tv', g = sum(v, R.g), pins = v.players.filter(p => p.id !== R.g).map(p => ({ av: p.av, at: near2(v, p.id), n: w ? sum(v, p.id) : 0 })).filter(p => p.at);
  return page(v, (w ? '' : says(v, R.g, clueTop(v), lastClue(R))) + quilt(v, { goal: R.at, pins }) + (w ? (U.side ? turnBtn() : '') : gains(v)), nextBtn(v), 'hues', w ? `<span class="clue">${pic(pl(v, R.g).av, 2.2)}<b>${lastClue(R)}</b>${g ? `<em>+${g}</em>` : ''}</span>` : '');
}

// ---------- In Between ----------
const ends = R => `<div class="ends"><b>${tr(R.ends[0])}</b><b>${tr(R.ends[1])}</b></div>`;
const flatRope = l => `<div class="flatrope">${l.map(m => `<i style="left:${m.v * 100}%">${m.av == null ? '' : pic(m.av, 2.2)}</i>`).join('')}</div>`;
function wclue(v) {
  const R = v.R; if (v.me !== R.g) return thinks(v, R.g, 'thinking');
  return page(v, `<p class="lead hidekb">${t('onlyyou')}</p>${ends(R)}<div class="stay dual" style="position:relative;height:5rem;flex:none;margin:0 calc(var(--pad) * -1)"><div class="rope" style="top:2rem" data-rope='{"id":"w","ring":${R.at / 100},"size":60,"dye":1}'></div>${flatRope([{ v: R.at / 100 }])}</div>`, clueForm('aclue', 0, 0) + (R.left ? txt('swap', t('swap', { n: R.left }), 'class="txt hidekb"') : ''));
}
function wslide(v) {
  const R = v.R, me = v.pend.includes(v.me), top = says(v, R.g, t('says', { n: nm(v, R.g) }), heard(R.clue)) + ends(R), n = U.d.p == null ? 50 : U.d.p;
  if (me) return page(v, top + `<div class="pull" data-sl data-dye style="--p:${n}" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${n}" aria-label="${t('where_')}"><div class="rope" data-rope="${pullRope(v, n, 1)}"></div></div>`, btn('lockslide', t('lock')));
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

// ---------- Reaction Race ----------
// Every phone plays the same plan by its own clock and measures the time from the moment the picture is on the screen.
const RACE = { k: null, i: -1, seen: 0, sent: {}, key: '' };
function race(v) {
  const R = v.R, over_ = v.phase === 'raced', hs = v.players.filter(p => !p.bot), w = over_ && R.by && pl(v, R.by);
  const cup = `<div class="cup stay ${over_ ? 'done' : ''}" ${over_ || (v.pass || !v.me) ? '' : 'data-hit'} ${over_ ? '' : 'data-race data-keep="race"'}>${over_ ? (w ? `${pic(w.av, 7)}<b>${esc(w.name)}</b><small>${t('wasit', { n: (R.ms / 1000).toFixed(2) })}</small>` : `<span class="thing">${R.target}</span>`) : '<span></span>'}</div>`;
  const list = v.pass ? v.players.filter(p => p.bot) : v.players, pts = `<div class="folk">${list.slice().sort((a, b) => b.score - a.score).map(p => `<div class="${over_ && p.id === R.by ? 'got' : R.out.includes(p.id) ? 'dim' : ''}">${pic(p.av, 2.7)}<span>${p.score}</span></div>`).join('')}</div>`;
  const pads = l => `<div class="pads">${l.map(p => `<button class="${R.out.includes(p.id) ? 'dim' : ''} ${over_ && p.id === R.by ? 'on' : ''}" data-pad="${p.id}" style="--c:${COL[p.av]}">${pic(p.av, 3)}<b>${p.score}</b></button>`).join('')}</div>`, half = Math.ceil(hs.length / 2), foot = over_ && !v.span ? btn(boss(v) ? 'next' : 'awake', t('goon')) : '';
  const word_ = `<h2 class="q" ${over_ ? '' : 'data-word data-keep="word"'}>${over_ ? t(w ? 'fastest_' : 'nobody_') : '&nbsp;'}</h2>`;
  return v.pass ? page(v, `<div class="far">${pads(hs.slice(half))}</div>${cup}${list.length ? pts : ''}${pads(hs.slice(0, half))}`, foot, 'racing') : page(v, word_ + cup + pts, foot, 'racing');
}
function raceClock() {
  const e = $('[data-race]', app), v = U.mode === 'local' ? L && L.s : U.v; if (!e || !v || v.phase !== 'race') { RACE.run = false; return; } requestAnimationFrame(raceClock);
  const R = v.R, now_ = performance.now(), T_ = now_ - RACE.t0, i = R.seq.findIndex(q => T_ >= q[1] && T_ < q[1] + q[2]), n = Math.ceil((R.look + 3000 - T_) / 1000), out_ = R.out.includes(U.mode === 'local' ? K.humans(L.s)[0].id : v.me);
  const key = T_ < R.look ? 'look' : T_ < R.look + 3000 ? 'n' + n : i >= 0 ? 'i' + i : 'gap', say = T_ < R.look ? t('remember') : T_ < R.look + 3000 ? t('ready') : !v.pass && v.me !== null && out_ ? t('outr') : !v.pass && RACE.mine != null ? t('tapped', { n: (RACE.mine / 1000).toFixed(2) }) : t(v.pass ? 'press_' : 'now_');
  if (key !== RACE.key) { RACE.key = key; e.innerHTML = key === 'look' ? `<span class="thing big_">${R.target}</span>` : key[0] === 'n' ? `<span class="count">${n}</span>` : i >= 0 ? `<span class="thing">${R.seq[i][0]}</span>` : '<span></span>'; if (key === 'look') play('step'); else if (key[0] === 'n') play('beep', n); else if (i >= 0) play('blip'); RACE.i = i; RACE.seen = 0; if (i >= 0) requestAnimationFrame(x => { if (RACE.key === key) RACE.seen = x; }); }
  const w = $('[data-word]', app); if (w && w.textContent !== say) w.textContent = say;
}
function raceSync(v) {
  if (!v || v.phase !== 'race') { if (!v || v.phase !== 'raced') RACE.k = null; return; } if (RACE.k !== v.R.k) Object.assign(RACE, { k: v.R.k, t0: performance.now() - v.R.t, i: -1, key: '', sent: {}, mine: null }); if (!RACE.run) { RACE.run = true; requestAnimationFrame(raceClock); }
}
function hitRace(id, e) {
  if (RACE.i < 0 || !RACE.seen || RACE.sent[id]) return; const v = U.mode === 'local' ? L.s : U.v, i = RACE.i, ms = Math.max(41, Math.round(Math.min(performance.now(), e.timeStamp || 1e12) - RACE.seen)), right = v.R.seq[i][0] === v.R.target; if (v.R.out.includes(id)) return;
  RACE.sent[id] = true; play(right ? 'got' : 'wrong'); buzz(right ? [20, 40, 40] : 120); if (right && !v.pass) RACE.mine = ms; if (!right) { const c = $('[data-race]', app); c.classList.remove('off'); void c.offsetWidth; c.classList.add('off'); } send({ t: 'hit', i, ms }, U.mode === 'local' ? id : null);
}
Object.assign(SCREEN, { cpick, cclue, ctap, cshow, wclue, wslide, wshow, stone, five, race, raced: race }); SECRET.push('cpick', 'cclue', 'ctap', 'wclue', 'wslide', 'bets');

// ---------- fingers on the boards ----------
// Where on the board is the finger? It also works while the page is turned on its side.
const onBox = (e, b) => { const r = b.getBoundingClientRect(); return document.documentElement.classList.contains('turned') ? [(e.clientY - r.top) / r.height, (r.right - e.clientX) / r.width] : [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
let hand = null;
function pickColor(e, b) {
  const q = board_(sideOn() ? 28 : 14), [fx, fy] = onBox(e, b), y = Math.max(0, Math.min(K.NY - 1, Math.round((fy * q.h - HR) / ROW))), c = Math.max(0, Math.min(q.n - 1, Math.round((fx * q.w - 5 - (y % 2 ? 5 : 0)) / 10))), at = [q.k * c + (q.k - 1) / 2 + (y % 2 ? q.k / 2 : 0), y], was = U.d.at; if (was && was[0] === at[0] && was[1] === at[1]) return;
  U.d.at = at; play('brush', y); const s = $('.over', b); s.innerHTML = picked(q, at); let l = $('[data-loupe]', b); if (l) l.remove(); b.insertAdjacentHTML('beforeend', loupe(q, at)); $('[data-loupe]', b).classList.add('still');
}
function pickSpot(e, b) {
  const v = curView(), [fx, fy] = onBox(e, b), f = z => Math.max(0, Math.min(14, Math.round((z - G15.edge) / ((1 - G15.edge * 2) / 14)))), n = f(fy) * 15 + f(fx); if (n === U.d.g || v.R.mv.includes(n)) return;
  U.d.g = n; play('brush', 4); b.dataset.goban = JSON.stringify({ mv: v.R.mv, g: n, line: null }); if (window.STAGE) STAGE.sync(); else b.innerHTML = flatBoard(v.R.mv, n, null);
}
document.addEventListener('pointerdown', e => {
  const c = e.target.closest && e.target.closest.bind(e.target); if (!c) return; const p = c('[data-pad]'); if (p) return hitRace(p.dataset.pad, e); if (c('.racing .main') && $('[data-hit]', app)) return hitRace(U.mode === 'local' ? K.humans(L.s)[0].id : U.v.me, e);
  const q = c('[data-quilt]'), g = c('[data-put]'), b = q || g; if (!b || hand) return; e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { } hand = { id: e.pointerId, q: !!q, was: U.d.g }; (q ? pickColor : pickSpot)(e, b);
});
document.addEventListener('pointermove', e => { if (!hand || e.pointerId !== hand.id) return; const b = $(hand.q ? '[data-quilt]' : '[data-put]', app); if (b) (hand.q ? pickColor : pickSpot)(e, b); });
for (const x of ['pointerup', 'pointercancel']) document.addEventListener(x, e => { if (!hand || e.pointerId !== hand.id) return; const h = hand; hand = null; if (!h.q && x === 'pointerup' && h.was != null && h.was === U.d.g && $('[data-put]', app)) A.put(); render(); }); // a second tap on the same spot places the stone
document.addEventListener('submit', e => {
  const f = e.target; if (!f.dataset.clue) return; e.preventDefault(); const i = $('#cl', f), n = +f.dataset.clue, x = i.value.trim(), bad = K.clueBad(x, n, f.dataset.c === '1'); if (!x) return i.focus();
  if (bad) { play('close'); f.classList.remove('off'); void f.offsetWidth; f.classList.add('off'); return toast(t(bad === 'long' ? 'b_long' + n : 'b_' + bad)); } i.blur(); mine({ t: 'clue', x });
});
