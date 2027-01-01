// ---------- Draw & Guess and Drawing Relay: their screens, and the lines that travel between phones ----------
Object.assign(T, {
  pickw: ['Pick a word to draw', '选一个词来画'], choosing: ['{n} is picking a word', '{n} 正在选词'], type_: ['Type your guess', '输入你的答案'], gotit: ['got it', '猜对了'], near_: ["You're very close!", '非常接近！'], yougot: ['You got it! +{n}', '你猜对了！+{n}'], someok: ['{n} guessed correctly!', '{n} 猜对了！'],
  some: ['Someone got it', '有人猜对了'], whogot: ['Who said it first?', '谁先说对的？'], peek: ['Hold to see the word', '按住看词'], itwas: ['It was', '答案是'], undo_: ['Undo', '撤销'], clear_: ['Clear', '清空'], color_: ['Color {n}', '颜色 {n}'], eraser: ['Eraser', '橡皮'], brush_: ['Brush size {n} of 5', '笔刷 {n} / 5'], send2: ['Send', '发送'], boardl: ['Drawing', '画板'],
  lv1: ['Easy', '简单'], lv2: ['Medium', '中等'], lv3: ['Hard', '困难'], worth: ['{l}, {m}× points', '{l}，分数 ×{m}'], fastone: ['Fastest', '最快'], notyet: ['not this time', '没猜到'], allgot: ['{n} right', '{n} 人猜对'], replay: ['Play the drawing', '播放作画过程'], pause: ['Pause', '暂停'], restart_: ['Start again', '重新播放'], slow_: ['One guess a second', '每秒只能猜一次'], board_: ['Leaderboard', '排行榜'],
  gallery_: ['The gallery', '画廊'], vote_: ['Tap one drawing for each. You can also skip.', '每项选一幅，也可以不选。'], best_: ['Best', '最佳'], fun_: ['Funniest', '最搞笑'], own_: ['Yours', '你画的'], sendv: ['Send my votes', '投票'], skipv: ['Skip voting', '不投票'], voted_: ['Your votes are in', '已投票'], closev: ['Close the voting', '结束投票'], bestd: ['Best drawing', '最佳画作'], fund: ['Funniest drawing', '最搞笑画作'], votes_: ['{n} votes', '{n} 票'], vote1: ['1 vote', '1 票'], novotes: ['No votes', '没有投票'],
  g_relay: ['Drawing Relay', '传画接力'], d_relay: ['Draw it, guess it, pass it on', '画一画，猜一猜，传下去'],
  r_relay: [['Everyone gets a secret word and draws it.', 'Then every drawing goes to the next player, who writes down what they see. The next one draws that, and so on.', 'At the end you see how each word changed. No points, just laughs.'], ['每人拿到一个秘密词语，把它画出来。', '然后画传给下一个人，写下看到的是什么；再下一个人照着文字画，依次传下去。', '最后看看每个词变成了什么。不计分，好玩就行。']],
  drawthis: ['Draw this', '画出来'], whatis: ['What is this?', '这是什么？'], writeit: ['Write what you see', '写下你看到的'], donee: ['Done', '完成'], emptyb: ['Draw something first', '先画点什么'], chainof: ["{n}'s word", '{n} 的词语'], drew_: ['{n} drew', '{n} 画的'], wrote: ['{n} wrote', '{n} 写的'], ranout: ['{n} ran out of time', '{n} 没来得及'], nextstep: ['Next step', '下一步'], nextchain: ['Next word', '下一个词'], finish_: ['Finish', '结束'], relayend: ['All drawings are home', '所有画都回来了'], relayend2: ['No winners here. Play it again to see what happens.', '没有输赢，再玩一次看看会发生什么。'], passing: ['Everyone else is still busy', '其他人还没完成']
});
Object.assign(ICON, {
  erase: '<path d="M8 20h12M5 14l8-9 7 6-8 9H9ZM9 9.500l7 6"/>', play: '<path d="M8 5v14l11-7Z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>', again: '<path d="M5 12a7.500 7.500 0 1 0 2.500-5.500L5 9M5 4v5h5"/>', check: '<path d="M5 13l5 5L20 7"/>', relay: '<path d="M3 5h8v7H3ZM13 12h8v7h-8ZM14 5h4v3M10 19H6v-3"/>', star_: '<path d="M12 3l2.700 6 6.300.6-4.800 4.300 1.500 6.300-5.700-3.400-5.700 3.400 1.500-6.300L3 9.600 9.300 9Z"/>', laugh: '<circle cx="12" cy="12" r="9"/><path d="M7.500 13q4.500 7 9 0ZM8 9h.01M16 9h.01"/>'
});
const easelBox = (mine, more = '') => `<div class="board stay ${mine ? 'mine' : ''}" data-board data-keep="board" role="img" aria-label="${t('boardl')}"></div>${more}`;
const two = w => `<span class="word">${esc(w[li()])}<small>${esc(w[1 - li()])}</small></span>`;
const blanks = h => `<span class="blanks">${(li() ? h.zh : h.en).map(c => c === ' ' ? '<i class="gap"></i>' : `<i class="${c === '_' ? '' : 'new'}">${c === '_' ? '' : esc(c)}</i>`).join('')}</span>${h.kind ? `<span class="kind">${tr(h.kind)}</span>` : ''}`;
const heard = x => esc(Array.isArray(x) ? tr(x) : x), levelChip = R => `<span class="chip_ l${R.lv}">${t('worth', { l: t('lv' + R.lv), m: R.m })}</span>`, secs = ms => (ms / 1000).toFixed(1);

function word(v) {
  const R = v.R; if (!R.words) return page(v, `<div class="solo stay">${spot(pl(v, R.artist))}</div><h2 class="big" style="font-size:1.9rem">${t('choosing', { n: nm(v, R.artist) })}</h2>${levelChip(R)}`, boss(v) && U.mode !== 'local' ? txt('next', t('skip')) : '');
  return page(v, `<h2 class="q">${t('pickw')}</h2>${levelChip(R)}<div class="opts">${R.words.map((w, i) => `<button data-a="word" data-v="${i}" style="justify-content:center;text-align:center;font-size:1.7rem"><span>${esc(w[li()])}<small>${esc(w[1 - li()])}</small></span></button>`).join('')}</div>`);
}
// Colors, the eraser, and five brush sizes. Every dot is as big as the line it makes on this screen.
const tools = () => {
  const px = (INK.px || 330) / 1000; return `<div class="tools sizes">${WIDTHS.map((w, i) => `<button class="${i === INK.w ? 'on' : ''}" data-a="brush" data-v="${i}" aria-label="${t('brush_', { n: i + 1 })}" aria-pressed="${i === INK.w}"><i style="--c:${INKS[INK.c]};--d:${Math.max(2.5, w * px).toFixed(1)}px" class="${INK.c === ERASER ? 'rub' : ''}"></i></button>`).join('')}<button data-a="undo" aria-label="${t('undo_')}">${ico('undo', 1.6)}</button><button data-a="clear" aria-label="${t('clear_')}">${ico('clear', 1.5)}</button></div>
    <div class="tools">${INKS.slice(0, 6).map((c, i) => `<button class="${i === INK.c ? 'on' : ''}" data-a="color" data-v="${i}" aria-label="${t('color_', { n: i + 1 })}" aria-pressed="${i === INK.c}"><i style="--c:${c}"></i></button>`).join('')}<button class="rubber ${INK.c === ERASER ? 'on' : ''}" data-a="color" data-v="${ERASER}" aria-label="${t('eraser')}" aria-pressed="${INK.c === ERASER}">${ico('erase', 1.7)}</button></div>`;
};
const guessForm = ph => `<form class="sayit" data-say><input id="say" maxlength="40" placeholder="${ph}" aria-label="${ph}" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="send"><button aria-label="${t('send2')}" data-cool>${coolLeft() || ico('send', 1.6)}</button></form>`;
const coolLeft = () => Math.max(0, Math.ceil((INK.cool - performance.now()) / 1000));
function draw(v) {
  const R = v.R, art = v.me === R.artist, solved = i => R.got.find(g => g.id === i), got = v.me && solved(v.me), live = v.me && R.elig.includes(v.me);
  const mid = !R.word ? blanks(R.hint) : v.pass ? `<button class="txt" data-peek="${esc(tr(R.word))}" style="color:var(--cream);font-size:1.2rem">${t('peek')}</button>` : two(R.word);
  const folk = v.pass ? '' : `<div class="folk hidekb"><div class="${R.got.length ? 'got' : ''}">${pic(pl(v, R.artist).av, 2.5)}<span>${R.got.length ? `<em class="up_" data-n="${R.got.length}">+${Math.round(R.base * R.m) * R.got.length}</em>` : ico('draw', .95)}</span></div>${R.elig.map(i => { const g = solved(i); return `<div class="${g ? 'got' : ''}">${pic(pl(v, i).av, 2.5)}<span>${g ? `<em class="up_">+${g.n}</em>` : nm(v, i)}</span></div>`; }).join('')}</div>`;
  const foot = art ? tools() + (v.pass ? btn('some', t('some')) : '') : !v.me ? '' : got ? `<p class="note yes_">${t('yougot', { n: got.n })}</p>${emojiRow()}` : live ? guessForm(t('type_')) : emojiRow();
  return page(v, easelBox(art) + folk, foot, 'drawing' + (art ? ' artist' : ''), mid);
}
// The end of a turn: the answer, who had it when, how the points came about, and where everyone stands.
function drawn(v) {
  const R = v.R, each_ = Math.round(R.base * R.m), rest_ = R.elig.filter(i => !R.got.some(g => g.id === i)), f = v.pass ? 1 : R.got.length, table = v.players.slice().sort((a, b) => b.score - a.score);
  const row = (n, id, small, pts, cls = '') => `<div class="row ${cls}"><b class="no_">${n}</b>${pic(pl(v, id).av, 2.3)}<div>${nm(v, id)}<small>${small}</small></div><strong class="${pts ? '' : 'nil'}">${pts ? '+' + pts : 0}</strong></div>`;
  const list = R.got.map((g, i) => row(i + 1, g.id, `${v.pass ? '' : t('sec', { n: secs(g.ms) }) + (i ? '' : (li() ? '，' : ', ') + t('fastone')) + (li() ? '，' : ', ')}${R.elig.length - i} × ${R.base} × ${R.m}`, g.n, i ? '' : 'first_')).join('') + row(ico('draw', 1), R.artist, `${t('allgot', { n: f })} × ${R.base} × ${R.m}`, each_ * f) + rest_.map(i => row('', i, t('notyet'), 0, 'dim_')).join('');
  return page(v, `<div class="stage_">${easelBox(false, reelBar('board'))}</div><h2 class="big">${esc(R.word[li()])}<small>${esc(R.word[1 - li()])}</small></h2>${levelChip(R)}<div class="rows tight">${list}</div><div class="folk ranks_" aria-label="${t('board_')}">${table.map(p => `<div class="${p.score && p.score === table[0].score ? 'got' : ''}">${pic(p.av, 2.4)}<span>${p.score}</span></div>`).join('')}</div>`, nextBtn(v), 'drawing shown');
}

// ---------- the gallery ----------
const VOTES = [['best_', 'star_'], ['fun_', 'laugh']];
// On a TV nobody can scroll, so there are as many columns as it takes to show everything at once.
const columns = n => { const r = Math.max(16, Math.min(34, innerWidth * .015)), W = Math.min(innerWidth, 76 * r) - 5 * r, H = innerHeight - 13 * r; let c = 3; while (c < 12 && Math.ceil(n / c) * ((W - (c - 1) * .8 * r) / c + 2.6 * r) > H) c++; return c; };
function gallery(v) {
  const R = v.R, my = v.pend.includes(v.me), d = my ? U.d.bv || [null, null] : R.mine || [null, null], left = v.players.filter(p => !p.bot && (p.on || U.mode === 'local')).map(p => p.id);
  const cards = `<div class="gallery" ${U.mode === 'tv' ? `style="--cols:${columns(R.arts.length)}"` : ''}>${R.arts.map((a, i) => `<div class="card_">${shot(v, i, `<b>${esc(a.w[li()])}</b>`)}${my ? a.own ? `<p>${t('own_')}</p>` : `<p>${VOTES.map((x, k) => `<button class="${d[k] === i ? 'on' : ''}" data-a="votefor" data-k="${k}" data-v="${i}" aria-pressed="${d[k] === i}">${ico(x[1], 1.1)}${t(x[0])}</button>`).join('')}</p>` : a.own ? `<p>${t('own_')}</p>` : ''}</div>`).join('')}</div>`;
  return page(v, `<div><h2 class="big">${t('gallery_')}</h2><p class="lead">${t(my || !v.me ? 'vote_' : 'voted_')}</p></div>${cards}${my || U.mode === 'tv' ? '' : waits(v, left)}`, U.mode === 'tv' ? `<div class="turns">${left.map(i => `<span class="${v.pend.includes(i) ? '' : 'ok'}">${pic(pl(v, i).av, 2.3)}</span>`).join('')}</div>${txt('next', t('closev'))}` : my ? btn('sendvotes', t(d.some(x => x != null) ? 'sendv' : 'skipv'), d.some(x => x != null) ? '' : 'alt') : boss(v) && U.mode !== 'local' ? txt('next', t('closev')) : '', 'top_');
}
function voted(v) {
  const R = v.R, win = k => { const w = R.win[k]; return `<div class="winner"><h2>${ico(VOTES[k][1], 1.5)}${t(k ? 'fund' : 'bestd')}</h2>${w ? `<div class="gallery ${w.who.length < 2 ? 'one_' : ''}">${w.who.map(i => `<div class="card_">${shot(v, i, `<b>${esc(R.arts[i].w[li()])}</b>`)}<p class="by_">${pic(pl(v, R.arts[i].by).av, 1.9)}${nm(v, R.arts[i].by)}<small>${w.n === 1 ? t('vote1') : t('votes_', { n: w.n })}</small></p></div>`).join('')}</div>` : `<p class="lead">${t('novotes')}</p>`}</div>`; };
  const same = R.win[0] && R.win[1] ? R.win[1].who.filter(i => R.win[0].who.includes(i)) : [], second = same.length ? { ...R, win: [R.win[0], R.win[1]] } : R, shown = new Set([...(R.win[0] ? R.win[0].who : []), ...(R.win[1] ? R.win[1].who : [])]);
  const twice = same.length ? `<div class="winner"><h2>${ico(VOTES[1][1], 1.5)}${t('fund')}</h2>${second.win[1].who.map(i => `<p class="by_">${pic(pl(v, R.arts[i].by).av, 1.9)}${nm(v, R.arts[i].by)}, ${esc(R.arts[i].w[li()])}<small>${second.win[1].n === 1 ? t('vote1') : t('votes_', { n: second.win[1].n })}</small></p>`).join('')}</div>` : win(1); // the same picture is not shown twice
  const others_ = R.arts.map((a, i) => i).filter(i => !shown.has(i)); return page(v, win(0) + twice + (others_.length ? `<div class="gallery small_">${others_.map(i => `<div class="card_">${shot(v, i, `<b>${esc(R.arts[i].w[li()])}</b>`)}<p class="by_">${pic(pl(v, R.arts[i].by).av, 1.6)}${nm(v, R.arts[i].by)}</p></div>`).join('')}</div>` : ''), boss(v) ? btn('next', t('results')) : `<p class="note">${t('waiting')} ${nm(v, v.lead)}</p>`, 'top_');
}

// ---------- Drawing Relay ----------
function link_(v) {
  const R = v.R; if (R.draw == null || R.mine) return page(v, `<h2 class="big" style="font-size:1.9rem">${t('g_relay')}</h2><p class="lead">${t('passing')}</p>${waits(v, R.ids)}`, waitFoot(v));
  if (R.draw) return page(v, easelBox(true), tools() + btn('donedraw', t('donee')), 'drawing artist relay', `<span class="word"><small>${t('drawthis')}</small>${esc(Array.isArray(R.clue) ? tr(R.clue) : R.clue)}</span>`);
  return page(v, easelBox(false), guessForm(t('writeit')), 'drawing relay', `<span class="word">${t('whatis')}</span>`);
}
function rshow(v) {
  const R = v.R, who = i => pic(pl(v, i).av, 2.2), list = R.links.map((l, i) => !i ? `<div class="step_ word_"><b>${heard(l.x)}</b></div>` : l.pic ? `<div class="step_">${who(l.id)}<div><small>${t('drew_', { n: nm(v, l.id) })}</small>${shot(v, l.pic)}</div></div>` : `<div class="step_">${who(l.id)}<div><small>${t(l.miss ? 'ranout' : 'wrote', { n: nm(v, l.id) })}</small>${l.miss ? '' : `<b class="said_">${heard(l.x)}</b>`}</div></div>`).join('');
  return page(v, `<h2 class="q">${t('chainof', { n: nm(v, R.by) })}</h2><div class="chain_">${list}</div>`, boss(v) ? btn('next', t(R.final ? 'finish_' : R.end ? 'nextchain' : 'nextstep')) : `<p class="note">${t('waiting')} ${nm(v, v.lead)}</p>`, 'top_');
}
Object.assign(SCREEN, { word, draw, drawn, gallery, voted, link: link_, rshow }); SECRET.push('gallery', 'link');

// ---------- lines ----------
const INK = { r: null, ops: [], sent: 0, c: 0, w: Math.max(0, Math.min(4, mem.get('kg_brush') == null ? 2 : +mem.get('kg_brush') || 0)), mine: false, got: 0, ph: '', t0: 0, cool: 0, px: 0 };
let flat_ = null; // used only when the phone cannot show the 3D stage
const plainBoard = new Proxy({}, { get: (_, k) => (...a) => { const b = $('[data-board]', app), c = b && $('canvas', b); if (!flat_ || (b && !c)) { const e = document.createElement('canvas'), was = flat_ && flat_.r === INK.r ? flat_.f.l : []; if (b) b.append(e); flat_ = { r: INK.r, f: new Flat(e) }; flat_.f.l = was; flat_.f.paint(); } if (flat_ && flat_.r !== INK.r) { flat_.r = INK.r; flat_.f.wipe(); } if (flat_) flat_.f[k](...a); } });
const easel = () => window.STAGE ? window.STAGE.board : plainBoard;
const redraw = () => { easel().wipe(); easel().feed(each(squash(INK.ops)), true); }, inkNow = () => Math.max(0, Math.round(performance.now() - INK.t0));

// Called for every screen. Starts a clean board for a new turn, and notices who got the word.
function inkSync(v) {
  const on = v && (['draw', 'drawn'].includes(v.phase) || (v.phase === 'link' && v.R.draw != null && !v.R.mine)); if (!on) { if (INK.r) lanesOff(); if (INK.r && REEL.key === 'board') reelStop(); INK.r = null; INK.mine = false; INK.ph = ''; return; }
  const R = v.R, got = R.got || []; if (INK.r !== R.r) { if (REEL.key === 'board') REEL.key = null; REEL.on = false; Object.assign(INK, { r: R.r, ops: [], sent: 0, c: 0, got: got.length, cool: 0, t0: performance.now() - (v.phase === 'draw' && v.span ? v.span - v.left : 0) }); easel().wipe(); }
  INK.mine = v.phase === 'link' ? R.draw : v.phase === 'draw' && !!v.me && v.me === R.artist; if (R.cool) INK.cool = Math.max(INK.cool, performance.now() + R.cool);
  if (U.mode === 'local') { const c = K.canvas(L.s, v.me); if (c && c.r === INK.r) inkIn({ r: INK.r, n: 0, o: c.pad.ops }); }
  if (v.phase === 'draw' && got.length > INK.got) { const g = got[got.length - 1]; if (g.id === v.me) { play('got'); buzz([20, 40, 60]); if (window.STAGE) STAGE.flash(.55); } else play('other'); } INK.got = got.length;
  if (v.phase === 'drawn' && INK.ph === 'draw') { lanesOff(); play(got.length ? 'land' : 'sus'); buzz(got.length ? 25 : 10); if (window.STAGE) { STAGE.flash(.8); if (got.length) STAGE.burst(); } } INK.ph = v.phase;
}
function inkIn(m) {
  if (m.r !== INK.r) return; if (INK.mine && INK.ops.length >= m.n + m.o.length) { if (m.all) INK.sent = m.o.length; return; } // my copy is newer, so the rest is sent again
  if (m.n > INK.ops.length) return wire({ t: 'inkall' }); const add = m.o.slice(INK.ops.length - m.n), whole = m.all && !INK.ops.length; if (!add.length) return;
  INK.ops.push(...add); if (INK.mine) { INK.sent = INK.ops.length; const l = add[add.length - 1]; INK.t0 = Math.min(INK.t0, performance.now() - (l.length > 1 ? l[l.length - 1] : 0)); } if (REEL.key === 'board') return; if (whole) redraw(); else easel().feed(each(add));
}
setInterval(() => {
  if (!INK.mine || INK.sent >= INK.ops.length) return; const n = INK.sent; let k = 0, size = 0; while (n + k < INK.ops.length && k < 120 && size < 9000) size += INK.ops[n + k++].length * 4; const o = INK.ops.slice(n, n + k);
  if (U.mode === 'local') { const c = K.canvas(L.s, U.actor || (L.s.R && L.s.R.artist)); if (c && K.ink(L.s, U.actor || L.s.R.artist, n, o, now())) INK.sent += o.length; return; }
  if (!NET.in || NET.ws.readyState !== 1 || NET.ws.bufferedAmount > 40000) return; wire({ t: 'ink', n, o }); INK.sent += o.length;
}, 60);
// The pause after five wrong guesses, counted down on the send button. You can already type the next guess.
setInterval(() => { const b = $('[data-cool]', app); if (!b) return; const n = coolLeft(), s = b.dataset.n || '0'; if (String(n) === s) return; b.dataset.n = n; b.classList.toggle('cool', n > 0); b.innerHTML = n || ico('send', 1.6); if (n) play('tick'); }, 100);

// ---------- drawing with a finger ----------
let pen = null, tip = [0, 0, 0];
const onBoard = e => { const r = $('[data-board]', app).getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height].map(n => Math.max(0, Math.min(1000, Math.round(n * 1000)))); };
document.addEventListener('pointerdown', e => {
  const b = e.target.closest && e.target.closest('[data-board]'); if (!b || !INK.mine || pen != null) return; e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { } pen = e.pointerId;
  const [x, y] = onBoard(e); tip = [x, y, e.timeStamp]; INK.ops.push(['s', INK.c, x, y, INK.w, inkNow()]); easel().start(INK.c, x, y, INK.w); if (!U.mute) audio();
});
document.addEventListener('pointermove', e => {
  if (e.pointerId !== pen || !INK.mine || !$('[data-board]', app)) return; const all = e.getCoalescedEvents ? e.getCoalescedEvents() : [], from = tip;
  for (const q of all.length ? all : [e]) { const [x, y] = onBoard(q), l = INK.ops[INK.ops.length - 1]; if (Math.hypot(x - tip[0], y - tip[1]) < 4) continue; tip = [x, y, e.timeStamp]; if (l[0] === 'm' && INK.ops.length > INK.sent && l.length < 80) l.splice(-1, 1, x, y, inkNow()); else INK.ops.push(['m', x, y, inkNow()]); easel().add(x, y); }
  if (tip !== from) rubbing(Math.hypot(tip[0] - from[0], tip[1] - from[1]) / Math.max(4, tip[2] - from[2]));
});
for (const x of ['pointerup', 'pointercancel']) document.addEventListener(x, e => { if (e.pointerId !== pen) return; pen = null; easel().end(); rubbing(0); });
// Hold to look at your word on a shared phone.
document.addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('[data-peek]'); if (!b) return; const was = b.textContent; b.textContent = b.dataset.peek; const off = () => { b.textContent = was; removeEventListener('pointerup', off); removeEventListener('pointercancel', off); }; addEventListener('pointerup', off); addEventListener('pointercancel', off); });
document.addEventListener('contextmenu', e => { if (e.target.closest('[data-peek],[data-board],[data-quilt]')) e.preventDefault(); });
// Tapping the send button must not close the keyboard.
document.addEventListener('mousedown', e => { if (e.target.closest('.sayit button, .emojis button')) e.preventDefault(); });
const shake = f => { if (!f) return; f.classList.remove('off'); void f.offsetWidth; f.classList.add('off'); };
document.addEventListener('submit', e => {
  const f = e.target; if (f.dataset.say == null) return; e.preventDefault(); const i = $('#say', f), x = i.value.trim(), v = curView(); if (!x) return;
  if (v.phase === 'link') { i.blur(); return mine({ t: 'write', x }); } if (coolLeft()) { play('close'); return shake(f); } i.value = ''; play('step'); const r = send({ t: 'say', x }, U.mode === 'local' ? U.actor : null); if (U.mode === 'local') { said_(x, r); render(); }
});
// What came of a guess. Wrong ones only shake. A guess that was sent too fast comes back, so nothing has to be typed again.
function said_(x, r) {
  if (!r) return; const f = $('form[data-say]', app); if (r.err === 'slow' || r.err === 'cool') { const i = f && $('#say', f); if (i && !i.value) i.value = x; if (r.left) INK.cool = Math.max(INK.cool, performance.now() + r.left); shake(f); if (r.err === 'slow') toast(t('slow_')); return play('close'); }
  if (r.cool) INK.cool = performance.now() + r.cool; if (r.m === 1) { toast(t('near_')); play('close'); buzz([12, 40, 12]); } else if (r.m === 0) { play('wrong_'); buzz(12); } if (r.m !== 2) shake(f); else toastBox.textContent = '';
}
