// ---------- Hidden Ranks: the row of cards and how they are moved. Also what all five written games share ----------
const MORE_ = {}; // what a tap does, for the newer games
Object.assign(T, {
  upto: ['This game is for up to {n} players', '这个游戏最多 {n} 人'], folks: ['{n} players', '{n} 人'], rooms_: ['This one needs a phone for everyone. Open a room to play it.', '这个游戏每人要用一部手机，请开房间来玩。'], both_: ['Questions', '题目'], both1: ['One language', '一种语言'], both2: ['English + 中文', '中文 + English'],
  talk_: ['Written in', '用什么写'], paused_: ['The chat waits while everyone writes or votes', '大家写答案或投票时，聊天先暂停'], e_words: ['Write something first', '先写点什么'], e_en: ['This room writes in English', '这个房间用英文写'], e_zh: ['This room writes in Chinese', '这个房间用中文写'], e_retry: ['That one can’t be used. Try another.', '这个不能用，换一个吧。'], e_own: ['You can’t pick your own', '不能选自己写的'], e_twin: ['That one is taken. Try another.', '这句已经有了，换一句吧。'],
  waitall: ['Waiting for the rest of the table', '等其他人完成'], hurry: ['Go on now', '不等了，继续'], joinnext: ['You join in from the next round', '你从下一轮开始参加'],
  g_rank: ['Hidden Ranks', '脑洞量表'], d_rank: ['Sort secret cards with examples', '举例子，合力排好暗牌'],
  r_rank: [['Draw a secret card from A, the lowest, to K, the highest. Give an example that fits your place on the scale.', 'Put it into the row where you think it belongs. When everyone has done so, talk it over. You can only move your own card.', 'All cards are turned over. If they go up from left to right, the whole group gets the point.', 'Three rows out of five win the game for everyone. Do not say what your card is.'], ['每人抽一张暗牌，A 最低，K 最高。举一个例子，对应你的牌在量表上的位置。', '把它放进队列里你觉得合适的地方。大家都放好后一起讨论，只能移动自己的牌。', '所有牌翻开。从左到右一路变大，全队得 1 分。', '五轮排对三轮，大家一起赢。不能说出自己的牌是什么。']],
  yourcard: ['Your card', '你的牌'], holdcard: ['Hold to see your card', '按住看牌'], example: ['Your example', '举个例子'], saidloud: ['said out loud', '口头说的'], loud_: ['I will say it out loud', '我直接说出来'], typeit: ['I would rather write it', '还是写下来吧'],
  placeit: ['Place it here', '放在这里'], firstcard: ['Put it on the table', '放到桌上'], tapgap: ['Tap a gap or drag your card there', '点一个空位，或把牌拖过去'], writefirst: ['Write an example first', '先写一个例子'], isplacing: ['{n} is thinking of an example', '{n} 正在想例子'], before_: ['Put it before “{x}”', '放在“{x}”前面'], atend: ['Put it at the end', '放在最后'], empty_: ['The first card goes here', '第一张牌放在这里'],
  talkrow: ['Is the row in order? Talk it over. You can move your own card.', '顺序对吗？讨论一下。你可以移动自己的牌。'], talktv: ['Is the row in order? Talk it over.', '顺序对吗？讨论一下。'], moveit: ['Move it here', '移到这里'], leaveit: ['Leave it where it was', '放回原处'], ready_: ['Ready to turn them over', '准备好了，翻牌吧'], readyon: ['You are ready. Tap to take it back.', '你准备好了，点一下可取消'], flipnow: ['Turn the cards over now', '现在就翻牌'], joinrow: ['You can still put your card into the row.', '你还可以把牌放进队列。'], missing_: ['{n} did not place a card', '{n} 没有出牌'],
  inorder: ['In perfect order!', '顺序全对！'], notorder: ['Not quite in order', '顺序没对上'], shared1: ['1 point for the whole group', '全队得 1 分'], rowsok: ['{a} of {b} rows in order', '{b} 轮排对了 {a} 轮'], streak_: ['best streak {n}', '最长连对 {n} 轮'], rankwin: ['You did it together!', '你们一起赢了！'], ranklose: ['So close!', '就差一点！'], need3: ['It takes 3 to win.', '排对 3 轮才算赢。'],
  topic2: ['Topic', '主题'], mixed: ['Mixed', '混合'], e_rank: ['That gives your card away. Use an example.', '这样会暴露你的牌，换个例子吧。'], e_old: ['The row has just changed. Look again.', '队列刚刚变了，再看一眼。']
});
Object.assign(ICON, { rank: '<path d="M4 15h4v5H4ZM10 10h4v10h-4ZM16 4h4v16h-4Z"/>', dice: ICON.dice || '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.500 8.500h.01M15.500 15.500h.01M15.500 8.500h.01M8.500 15.500h.01"/>', gavel: '<path d="M9 5l7 7M6 8l7 7M12.500 8.500 5 19M4 21h9"/>' });
// Settings that belong to these games.
const SOCIAL_ = (g, s) => (g === 'rank' ? `<div class="opt"><span>${t('topic2')}</span><div class="seg"><button data-a="topics">${s.topic2 === 'all' ? t('mixed') : tr(K.bank.TOPICS[s.topic2])}</button></div></div>` : '') + (g === 'survey' && !curView().local ? `<div class="opt"><span>${t('where_')}</span>${seg('set', K.OPTS.where, s.where, x => t(x), 'data-k="where"')}</div>` : '') + (['survey', 'punch', 'legit'].includes(g) ? `<div class="opt"><span>${t('talk_')}</span>${seg('set', K.OPTS.talk, s.talk, x => x === 'en' ? 'English' : '中文', 'data-k="talk"')}</div>` : '');
SHEETS_.topics = () => { const c = curView().set.topic2; return `<h2>${t('topic2')}</h2><div class="wrap">${K.OPTS.topic2.map(k => `<button class="${k === c ? 'on' : ''}" data-a="settopics" data-v="${k}">${k === 'all' ? t('mixed') : tr(K.bank.TOPICS[k])}</button>`).join('')}</div>${txt('close', t('close'))}`; };
Object.assign(MORE_, { topics: () => { play('tap'); openSheet('topics'); }, settopics: v => { send({ t: 'set', k: 'topic2', v }); openSheet('setup'); } });

// The rules said no. What was typed is still there, so nothing has to be written again.
const OOPS = { words: 'e_words', rank: 'e_rank', twin: 'e_twin', retry: 'e_retry', own: 'e_own', old: 'e_old', taken: 'taken_', empty: 'emptyb', rooms: 'rooms_', solo: 'solo' };
function oops(r, a) {
  const v = curView(), k = r.err; if (k === 'few' || k === 'many') toast(t(k === 'few' ? 'few' : 'upto', { n: r.n })); else if (k === 'lang') toast(t(v.set.talk === 'zh' ? 'e_zh' : 'e_en')); else if (OOPS[k]) toast(t(OOPS[k])); else return;
  play('close'); shake($('form[data-form]', app)); if (a.t === 'place' && k !== 'old') { U.d = { x: a.x, gap: a.at, loud: a.loud }; setTimeout(render); }
}
const actor = () => U.mode === 'local' ? U.actor : U.v && U.v.me, now_ = (v, a) => { play('lock'); send(a, U.mode === 'local' ? U.actor : null); }; // the choice stays on the screen until the game has answered
const stillOn = v => `<p class="lead">${t('waitall')}</p>`, skipFoot = v => boss(v) && U.mode !== 'local' ? txt('next', t('hurry')) : ''; // nobody hears who is still writing
const entry = (kind, ph, max, more = '') => `<form class="sayit entry_" data-form="${kind}" ${more}><input id="en_" data-auto maxlength="${max}" placeholder="${ph}" aria-label="${ph}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><button aria-label="${t('send2')}">${ico('send', 1.6)}</button></form>`;
const strip = v => `<div class="folk ranks_" aria-label="${t('board_')}">${v.players.filter(p => !p.sit).slice().sort((a, b) => b.score - a.score).map((p, i, l) => `<div class="${p.score && p.score === l[0].score ? 'got' : ''}">${pic(p.av, 2.4)}<span>${p.score}</span></div>`).join('')}</div>`;

// ---------- the row ----------
const words2 = x => Array.isArray(x) ? tr(x) : x, exText = c => c.loud ? `<em>${ico('snd', 1.05)}${t('saidloud')}</em>` : esc(words2(c.x)), dots5 = R => `<span class="dots5" role="img" aria-label="${t('rowsok', { a: R.won, b: R.of })}">${[0, 1, 2, 3, 4].map(i => `<i class="${i < R.won ? 'on' : ''}"></i>`).join('')}</span>`;
const scale_ = q => `<div class="scale_"><div><i>A</i><span>${tr(q.lo)}${also(q.lo)}</span></div><div><span>${tr(q.hi)}${also(q.hi)}</span><i>K</i></div></div>`, topOf = R => `<p class="topic_">${tr(K.bank.TOPICS[R.q.topic])}</p>${ask(R.q.q)}${scale_(R.q)}`;
const cardFace = r => `<b>${K.RANKS[r]}</b>${suit(1)}`;
// One card: the same back for everyone, the face of the player who put it there, and the example under it.
const rcard = (v, c, i, cls, lift) => `<div class="rc ${cls}" data-card="${c.id}" style="--i:${i}" ${lift ? 'data-lift' : ''}><div class="flip_"><span class="back_">${pic(pl(v, c.id).av, 2.7)}</span>${c.r ? `<span class="face_">${cardFace(c.r)}</span>` : ''}</div><p>${exText(c)}</p><small>${nm(v, c.id)}</small></div>`;
// l: the cards on the table without your own. own and at: your card and its place, if there is one. live: the gaps can be tapped.
function row_(v, l, own, at, live) {
  const out = [], n = l.length, gap = i => live && i !== at ? `<button class="gap_" data-a="gap" data-v="${i}" aria-label="${i < n ? t('before_', { x: esc(l[i].loud ? nm(v, l[i].id) : words2(l[i].x)) }) : t('atend')}"><i></i></button>` : '', mine_ = i => own && i === at ? rcard(v, own, i, 'own', live) : '';
  for (let i = 0; i <= n; i++) { out.push(gap(i), mine_(i)); if (i < n) out.push(rcard(v, l[i], own && i >= at ? i + 1 : i, '', false)); } const size = n + (own ? 1 : 0); return `<div class="line_ ${live ? 'live' : ''}" data-row style="--n:${Math.max(1, size)}">${size || live ? out.join('') : `<p class="lead">${t('empty_')}</p>`}</div>`;
}
const myCard = (v, lift) => !v.R.mine ? '' : v.pass ? `<button class="mycard hold_" data-peek="${K.RANKS[v.R.mine]} ♥">${t('holdcard')}</button>` : `<div class="mycard" ${lift ? 'data-lift' : ''} aria-label="${t('yourcard')} ${K.RANKS[v.R.mine]}"><span>${cardFace(v.R.mine)}</span></div>`;
const RK = { k: '', v: -1 };
function rankPage(v) {
  const R = v.R, ph = v.phase, k = [v.games, v.n, ph, R.who, v.me].join(); if (RK.k !== k || RK.v !== R.v) { if (RK.k !== k || U.d.gap != null) U.d = {}; RK.k = k; RK.v = R.v; } // a place that was chosen for another row is forgotten
  if (ph === 'rflip') return rflip(v); const late = ph === 'rtalk' && !!v.me && R.late.includes(v.me); return late || (ph === 'rplace' && !!v.me && R.who === v.me) ? placing(v, late) : ph === 'rtalk' ? rtalk(v) : page(v, topOf(R) + row_(v, R.row, null) + `<div class="turn_">${pic(pl(v, R.who).av, 3)}<p>${t('isplacing', { n: nm(v, R.who) })}</p></div>`, (v.me && R.mine ? `<div class="hand_">${myCard(v)}<p>${t('yourcard')}</p></div>` : '') + skipFoot(v), 'ranking', dots5(R));
}
function placing(v, late) {
  const R = v.R, d = U.d, x = (d.x || '').trim(), n = R.row.length, at = n ? d.gap : 0, has = x || d.loud, own = at == null ? null : { id: v.me, x: x || '…', loud: d.loud }, go = has && at != null;
  const write = d.loud ? `<div class="loud_">${ico('snd', 1.3)}<b>${t('saidloud')}</b></div>` : `<form class="sayit plain_" data-form="rank"><input id="en_" data-auto data-live maxlength="40" placeholder="${t('example')}" aria-label="${t('example')}" autocomplete="off" autocorrect="off" enterkeyhint="done"></form>`;
  return page(v, topOf(R) + row_(v, R.row, own, at, n > 0) + `<div class="hand_">${myCard(v, n > 0)}<div>${write}${txt('loud', t(d.loud ? 'typeit' : 'loud_'), 'style="min-height:2.2rem"')}</div></div>`, (late ? `<p class="lead">${t('joinrow')}</p>` : '') + btn('place', t(!has ? 'writefirst' : at == null ? 'tapgap' : n ? 'placeit' : 'firstcard'), '', go ? '' : 'disabled'), 'ranking placing', dots5(R));
}
const readyRow = v => `<div class="turns" aria-label="${t('ready_')}">${v.R.row.map(c => `<span class="${v.R.ready.includes(c.id) ? 'ok' : ''}">${pic(pl(v, c.id).av, v.R.row.length > 9 ? 1.7 : 2.1)}</span>`).join('')}</div>`, lateNote = v => v.R.late.length ? `<p class="lead">${t('missing_', { n: andNames(v, v.R.late) })}</p>` : '';
function rtalk(v) {
  const R = v.R, i = v.me ? R.row.findIndex(c => c.id === v.me) : -1, own = i < 0 ? null : R.row[i], rest = R.row.filter(c => !own || c !== own), at = !own ? null : U.d.gap == null ? i : U.d.gap, moved = own && at !== i, on = own && R.ready.includes(v.me);
  return page(v, topOf(R) + row_(v, rest, own, at, !!own) + readyRow(v) + lateNote(v), (own ? `<div class="hand_">${myCard(v)}<p>${t('talkrow')}</p></div>` : `<p class="lead">${t('talktv')}</p>`) + (moved ? btn('moverow', t('moveit')) + txt('unmove', t('leaveit')) : own ? btn('readyrow', t(on ? 'readyon' : 'ready_'), on ? 'alt' : '') + (boss(v) && U.mode !== 'local' ? txt('next', t('flipnow')) : '') : boss(v) ? txt('next', t('flipnow')) : ''), 'ranking', dots5(R));
}
function rflip(v) {
  const R = v.R, n = R.row.length, cells = R.row.map((c, i) => (i && c.r < R.row[i - 1].r ? `<i class="drop_" style="--i:${i}" aria-hidden="true">${ico('dn', 1.1)}</i>` : i ? '<i class="step__"></i>' : '') + rcard(v, c, i, 'open_' + ((i && c.r < R.row[i - 1].r) || (R.row[i + 1] && R.row[i + 1].r < c.r) ? ' bad_' : ''))).join('');
  return page(v, topOf(R) + `<div class="line_ shown__" data-row style="--n:${Math.max(1, n)}">${cells || `<p class="lead">${t('noanswer')}</p>`}</div><div class="after_" style="--i:${n}"><h2 class="big">${t(R.ok ? 'inorder' : 'notorder')}</h2><p class="lead">${R.ok ? t('shared1') + (li() ? '，' : ', ') : ''}${t('rowsok', { a: R.won, b: R.of })}</p></div>${lateNote(v)}`, nextBtn(v), 'ranking', dots5(R));
}
const rankSum = z => `<p class="lead">${t('rowsok', { a: z.won, b: z.of })}${li() ? '，' : ', '}${t('streak_', { n: z.best })}${li() ? '。' : '.'}${z.win ? '' : (li() ? '' : ' ') + t('need3')}</p>`;
Object.assign(SCREEN, { rplace: rankPage, rtalk: rankPage, rflip: rankPage }); SECRET.push('rplace', 'rtalk');
HANDOFF.rplace = HANDOFF.rtalk = (v, id) => page(v, topOf(v.R) + row_(v, v.R.row, null) + `<div class="turn_">${pic(pl(v, id).av, 4.4)}<div><p class="lead">${t('passto')}</p><h2>${nm(v, id)}</h2></div></div><p class="lead">${t(v.phase === 'rtalk' ? 'talktv' : 'noPeek')}</p>`, btn('iam', t('iam', { n: nm(v, id) }), '', `data-v="${id}"`), 'ranking', dots5(v.R));
Object.assign(MORE_, {
  gap: v => { U.d.gap = +v; play('step'); buzz(8); }, loud: () => { U.d.loud = !U.d.loud; if (U.d.loud) U.d.x = ''; play('tap'); },
  place: () => { const v = seen_(), d = U.d, n = v.R.row.length; if (!((d.x || '').trim() || d.loud) || (n && d.gap == null)) return; now_(v, { t: 'place', x: (d.x || '').trim(), loud: !!d.loud, at: n ? d.gap : 0, k: v.R.v }); },
  moverow: () => { const v = seen_(); if (U.d.gap != null) now_(v, { t: 'move', at: U.d.gap, k: v.R.v }); }, unmove: () => { U.d = {}; play('swish'); }, readyrow: () => { const v = seen_(); now_(v, { t: 'ready', k: v.R.v, off: v.R.ready.includes(actor()) }); }
});
const seen_ = () => U.mode === 'local' ? K.view(L.s, U.actor, now()) : U.v; // the game as the person with the phone sees it
document.addEventListener('input', e => { if (e.target.dataset.live == null) return; U.d.x = e.target.value; render(); });

// Forms with one line of text. Enter sends it.
const FORMS = { rank: (x, f) => { $('input', f).blur(); if (x) MORE_.place(); render(); } };
document.addEventListener('submit', e => { const f = e.target, k = f.dataset.form; if (!k) return; e.preventDefault(); const i = $('input,textarea', f), x = i.value.trim(); if (!x && k !== 'rank') { play('close'); return shake(f); } FORMS[k](x, f); });

// ---------- dragging a card ----------
// The card follows the finger, and the row makes room where it would land. Near the ends the row scrolls by itself.
const LIFT = { el: null, on: false, x: 0, y: 0, id: 0, copy: null };
function aimRow() {
  const r = $('[data-row]', app); if (!r || !LIFT.on) return; const b = r.getBoundingClientRect(); if (LIFT.py < b.top - 70 || LIFT.py > b.bottom + 70) return; const n = [...r.querySelectorAll('[data-card]:not(.own)')].filter(c => { const q = c.getBoundingClientRect(); return q.left + q.width / 2 < LIFT.px; }).length; if (n !== U.d.gap) { U.d.gap = n; play('key', Math.min(9, n)); render(); }
}
function creep() {
  if (!LIFT.on) return; const r = $('[data-row]', app), b = r && r.getBoundingClientRect(); if (b && LIFT.py > b.top - 70 && LIFT.py < b.bottom + 70) { const d = LIFT.px < b.left + 48 ? -1 : LIFT.px > b.right - 48 ? 1 : 0; if (d) { r.scrollLeft += d * 7; aimRow(); } } requestAnimationFrame(creep);
}
document.addEventListener('pointerdown', e => { const c = e.target.closest && e.target.closest('[data-lift]'); if (c && e.isPrimary) Object.assign(LIFT, { el: c, on: false, x: e.clientX, y: e.clientY, id: e.pointerId }); });
document.addEventListener('pointermove', e => {
  if (!LIFT.el || e.pointerId !== LIFT.id || (!LIFT.on && Math.hypot(e.clientX - LIFT.x, e.clientY - LIFT.y) < 9)) return; LIFT.px = e.clientX; LIFT.py = e.clientY;
  if (!LIFT.on) { LIFT.on = pulled = true; const v = seen_(), c = document.createElement('div'); c.innerHTML = rcard(v, { id: v.me, x: (U.d.x || '').trim() || '…', loud: U.d.loud, ...(v.R.row.find(q => q.id === v.me) || {}) }, 0, 'fly_'); LIFT.copy = c.firstChild; document.body.append(LIFT.copy); document.documentElement.classList.add('lifting'); play('flick'); buzz(8); if (document.activeElement) document.activeElement.blur(); requestAnimationFrame(creep); }
  LIFT.copy.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -62%) rotate(-4deg)`; aimRow();
});
for (const x of ['pointerup', 'pointercancel']) document.addEventListener(x, e => { if (!LIFT.el || e.pointerId !== LIFT.id) return; if (LIFT.on) { LIFT.copy.remove(); LIFT.copy = null; document.documentElement.classList.remove('lifting'); play('step'); buzz(10); setTimeout(() => { pulled = false; }, 60); } LIFT.el = null; LIFT.on = false; });

// ---------- after every screen ----------
// A new card slides into view. At the end the cards turn over one after the other, each with its own note, and the row follows them.
const ROW = { k: '', ids: [], ph: '', t: [] }, STEP = 520, into = (r, c) => { if (c) r.scrollTo({ left: c.offsetLeft - (r.clientWidth - c.offsetWidth) / 2, behavior: 'smooth' }); };
AFTER.push((v, ph) => {
  const r = v && v.set.game === 'rank' && v.R && v.R.row && $('[data-row]', app), clear_ = () => { ROW.t.forEach(clearTimeout); ROW.t = []; }; if (!r) { clear_(); ROW.ph = ''; ROW.ids = []; return; }
  const R = v.R, k = v.games + '.' + v.n, ids = R.row.map(c => c.id), add = ROW.k === k ? ids.find(i => !ROW.ids.includes(i)) : null, was = ROW.ph; ROW.k = k; ROW.ids = ids; ROW.ph = ph; const at = i => r.querySelector(`[data-card="${ids[i]}"]`);
  if (add != null && ph !== 'rflip') { if (was) { play('stone', 1); buzz(10); } into(r, r.querySelector(`[data-card="${add}"]`)); } if (ph === 'rtalk' && was === 'rplace') setTimeout(() => play('swish'), 250); if (ph !== 'rflip') return clear_(); if (was === 'rflip') return;
  const fast = matchMedia('(prefers-reduced-motion:reduce)').matches; r.scrollTo({ left: 0 }); if (!fast) R.row.forEach((c, i) => ROW.t.push(setTimeout(() => { into(r, at(i)); const bad = i && c.r < R.row[i - 1].r; bad ? play('wrong_') : play('key', Math.min(9, c.r - 1)); buzz(bad ? 25 : 8); }, 500 + i * STEP)));
  ROW.t.push(setTimeout(() => { if (R.ok) { play('win'); buzz([30, 60, 90]); if (window.STAGE) STAGE.burst(); } else { play('land'); into(r, r.querySelector('.drop_')); } }, fast ? 100 : 700 + ids.length * STEP));
});
