// ---------- the chat: one list of messages for the room, as comments that float by or as a panel beside the game ----------
Object.assign(T, {
  chat_: ['Chat', '聊天'], say_: ['Say something', '说点什么'], onlyemoji: ['Only reactions until the round is over', '这一轮结束前只能发表情'], floaton: ['Hide the floating comments', '隐藏飘过的评论'], floatoff: ['Show the floating comments', '显示飘过的评论'], newer: ['New messages', '有新消息'], nochat: ['Nobody has said anything yet', '还没有人说话'], slower: ['Not so fast', '慢一点'], onlyme_: ['“{x}” is very close', '“{x}”非常接近'], onlyyou_: ['Only you can see this', '只有你能看到'], guess_: ['guess', '猜'], closec: ['Close the chat', '关闭聊天'], emoji_: ['Reaction {e}', '表情 {e}']
});
Object.assign(ICON, { chat: '<path d="M4 5h16v11H10l-5 4v-4H4Z"/>', eye: '<path d="M2.500 12q9.500-13 19 0-9.500 13-19 0Z"/><circle cx="12" cy="12" r="2.800" fill="currentColor"/>', eyeoff: '<path d="M2.500 12q9.500-13 19 0-9.500 13-19 0ZM4 4l16 16"/>', down_: '<path d="M12 5v13M6 12l6 6 6-6"/>' });
Object.assign(SFX, { msg: () => { ping(0, 740, .07, .1); ping(.05, 988, .06, .12); }, wrong_: () => pluck(196, 0, .2), point: () => { ping(0, 1175, .07, .1); ping(.06, 1568, .07, .16); } });
const TALK = { log: [], last: 0, seen: 0, open: false, float: mem.get('kg_float') !== false, free: [], pinged: 0, h: 0, w: 0, room: '', to: 'team', held: false, draft: { all: '', team: '', guess: '' }, field: null }, lanes = $('#lanes'), panel = $('#chat');
const chatty = () => U.mode === 'net', social = m => ['c', 'e', 'p', 'g', 'ok'].includes(m.t), meId = () => U.mode === 'net' ? U.v && U.v.me : U.actor, unread = () => TALK.log.some(m => m.k > TALK.seen && social(m) && m.id !== meId());
const chatBtn = () => chatty() ? `<button class="ib chat_" data-a="chat" aria-label="${t('chat_')}" aria-expanded="${TALK.open}">${ico('chat', 1.55)}${!TALK.open && unread() ? '<i class="dot"></i>' : ''}</button>${micBtn()}` : '';
// Every draft belongs to the people it was written for. What is for the team never turns up in the field for everybody.
const draftOf = v => v.voice === 'guess' ? 'guess' : v.side == null ? 'all' : TALK.to, tag = m => m.a ? `<em class="tag_ ${m.a}">[${t('tag_' + m.a)}]</em> ` : '';
const eyeBtn = () => ib('eye', TALK.float ? 'eye' : 'eyeoff', t(TALK.float ? 'floaton' : 'floatoff'), `aria-pressed="${TALK.float}"`);
const emojiRow = () => chatty() ? `<div class="emojis">${K.EMOJI.map((e, i) => `<button data-a="emoji" data-v="${i}" aria-label="${t('emoji_', { e })}">${e}</button>`).join('')}</div>` : '';
const words_ = m => m.t === 'p' ? T.rx[li()][m.e] || '' : m.t === 'e' ? K.EMOJI[m.e] || '' : Array.isArray(m.x) ? tr(m.x) : m.x || '';

function chatIn(l, all) { // all: everything there is, after coming in or coming back
  if (all) { const was = TALK.last; TALK.log = l; lanes.querySelectorAll('.fly').forEach(e => { if (!l.some(m => m.k === +e.dataset.k)) e.remove(); }); if (!was) { TALK.seen = TALK.last = l.length ? l[l.length - 1].k : 0; return chatDraw(); } l = l.filter(m => m.k > was); } else TALK.log = TALK.log.concat(l).slice(-160);
  for (const m of l) { TALK.last = Math.max(TALK.last, m.k); arrive(m); } chatDraw(); if (l.length && $('.chat_', app)) render();
}
function arrive(m) {
  if (!social(m)) return; const v = U.mode === 'local' ? L && L.s : U.v, p = v && v.players.find(x => x.id === m.id); if (!p) return; const own = m.id === meId(); if (TALK.open) TALK.seen = Math.max(TALK.seen, m.k); if (TALK.float) floatBy(m, p);
  if (own || performance.now() - TALK.pinged < 350) return; TALK.pinged = performance.now(); if (m.t === 'g') play('brush', 2); else if (m.t !== 'ok') { play('msg'); if (!TALK.open) buzz(6); }
}
// Every comment gets a lane of its own and starts when the one before it has made room, so they never cover each other. They never take a touch.
function floatBy(m, p) {
  if (!v_on() || document.hidden) return; const W = lanes.offsetWidth, e = document.createElement('div'), n = U.mode === 'tv' ? 5 : 4, now_ = performance.now(), speed = Math.max(70, W / 5.5), still = matchMedia('(prefers-reduced-motion:reduce)').matches; if (!W) return;
  e.className = 'fly ' + m.t; e.dataset.k = m.k; e.innerHTML = `${pic(p.av, 1.7)}${m.t === 'ok' ? `${ico('check', 1.05)}<span>${t('someok', { n: esc(p.name) })}</span><b>+${m.n}</b>` : `<span>${tag(m)}${esc(words_(m))}</span>`}`; lanes.append(e); const w = e.offsetWidth; let k = 0; for (let i = 1; i < n; i++) if ((TALK.free[i] || 0) < (TALK.free[k] || 0)) k = i;
  if (still) { e.style.cssText = `left:50%;top:${k * 2.5}rem;transform:translateX(-50%)`; TALK.free[k] = now_ + 2600; return void setTimeout(() => e.remove(), 2600); } const wait = Math.max(0, (TALK.free[k] || 0) - now_); if (wait > 5000) return e.remove(); // too many at once: the rest can be read in the panel
  TALK.free[k] = now_ + wait + (w + 26) / speed * 1000; e.style.cssText = `top:${k * 2.5}rem;left:${W}px`; const a = e.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-W - w - 10}px)` }], { duration: (W + w + 10) / speed * 1000, delay: wait, fill: 'both' }); a.onfinish = () => e.remove();
}
// When the drawing is over, the guesses that are still on their way fade out.
const lanesOff = () => lanes.querySelectorAll('.g,.ok').forEach(e => { e.style.transition = 'opacity .35s'; e.style.opacity = 0; setTimeout(() => e.remove(), 380); });
const v_on = () => U.mode === 'net' || U.mode === 'tv' || (U.mode === 'local' && L && L.s.set.game === 'draw' && L.s.phase === 'draw');

const line_ = (v, m) => { const p = v.players.find(x => x.id === m.id), a = p ? pic(p.av, 1.8) : '', n = p ? esc(p.name) : ''; return m.t === 'ok' ? `<div class="msg_ ok">${a}<span>${ico('check', .95)} ${t('someok', { n })} +${m.n}</span></div>` : m.t === 'mine' ? '' : m.t === 'near' ? `<div class="msg_ near">${a}<span>${t('onlyme_', { x: esc(m.x) })}<small>${t('onlyyou_')}</small></span></div>` : `<div class="msg_ ${m.t} ${m.id === v.me ? 'me' : ''}">${a}<span><small>${n}${m.t === 'g' ? (li() ? '，' : ', ') + t('guess_') : ''}</small>${tag(m)}${esc(words_(m))}</span></div>`; };
// The panel takes a part of the screen for itself, and the game uses the rest. So you can play while it is open.
function chatDraw() {
  const v = U.v, on = chatty() && TALK.open && !!v; if (panel.hidden === on) { panel.hidden = !on; fit(); } if (!on) { if (panel.firstChild) panel.innerHTML = ''; return; } TALK.seen = TALK.last;
  const k = draftOf(v), lone = k === 'team' && !v.mates.length, hint = k === 'guess' ? 'type_' : lone ? v.side ? 'c_alone' : 'c_noteam' : v.side == null ? 'say_' : 'c_' + k, list = $('.talk', panel), low = !list || list.scrollTop + list.clientHeight > list.scrollHeight - 48, was = list ? +list.dataset.k : 0, form = v.voice === 'emoji' || v.voice === 'none' ? `<p class="note">${t(v.voice === 'none' ? 'paused_' : 'onlyemoji')}</p>` : v.voice === 'guess' && $('form[data-say]', app) ? '' : `<div class="held_" ${TALK.held && k === 'team' ? '' : 'hidden'}><p>${t('heldn')}</p>${txt('keepd', t('keep_'), 'data-hold')}${txt('dropd', t('drop__'), 'data-hold')}</div><form class="sayit" data-chat>${v.side == null || k === 'guess' ? '' : flipBtn('tto', 'x_', TALK.to)}<input id="ct" maxlength="140" data-k="${k}" placeholder="${t(hint)}" aria-label="${t(hint)}" autocomplete="off" enterkeyhint="send" ${lone ? 'disabled' : ''}><button aria-label="${t('send2')}" ${v.voice === 'guess' ? 'data-cool' : ''} ${lone ? 'disabled' : ''}>${ico('send', 1.3)}</button></form>`;
  const d = document.createElement('div'); d.innerHTML = `<div class="talkbox"><header><b>${t('chat_')}</b><span class="sp"></span>${eyeBtn()}${ib('chat', 'down_', t('closec'))}</header><div class="talk" role="log" aria-live="polite" tabindex="0" data-k="${low ? TALK.last : was}">${TALK.log.map(m => line_(v, m)).join('') || `<p class="note">${t('nochat')}</p>`}</div><button class="newer" data-a="newest" ${low || was >= TALK.last ? 'hidden' : ''}>${t('newer')}${ico('down_', .95)}</button>${v.voice === 'none' ? '<div hidden></div>' : emojiRow()}${form}</div>`; // the parts are always in the same places, so the field you type in is never replaced
  if (panel.firstChild) morph(panel.firstChild, d.firstChild); else panel.append(d.firstChild); if (low) { const l = $('.talk', panel); l.scrollTop = l.scrollHeight; }
  const i = $('#ct', panel); if (i && (i !== TALK.field || TALK.for !== k)) i.value = TALK.draft[k]; TALK.field = i; TALK.for = k; // what was not sent yet is still there when the chat comes back
}
panel.addEventListener('scroll', e => { const l = e.target; if (l.className === 'talk' && +l.dataset.k < TALK.last && l.scrollTop + l.clientHeight > l.scrollHeight - 48) chatDraw(); }, true); // back at the newest message
panel.addEventListener('input', e => { if (e.target.id === 'ct') TALK.draft[e.target.dataset.k] = e.target.value; });
const chatReset = () => { Object.assign(TALK, { log: [], last: 0, seen: 0, open: false, free: [], to: 'team', held: false, draft: { all: '', team: '', guess: '' } }); lanes.innerHTML = ''; voiceReset(); chatDraw(); };
// In a team game every message says who it is for, and which stay on the team it was written in. The server does not give it to anybody else.
const tell_ = m => { if (!chatty()) return; const v = U.v, x = { t: 'chat', q: NET.id + '.' + ++NET.n, ...m, ...(v.side == null ? {} : { a: TALK.to, m: v.mem }) }; NET.out.push({ m: x, at: now() }); wire(x); };
document.addEventListener('submit', e => { const f = e.target; if (f.dataset.chat == null) return; e.preventDefault(); const i = $('#ct', f), x = i.value.trim(); if (!x) return; if ((U.v.voice === 'guess' && coolLeft()) || (TALK.held && i.dataset.k === 'team')) { play('close'); return shake(f); } i.value = ''; TALK.draft[i.dataset.k] = ''; play('step'); tell_({ x }); });
// A message that was refused goes back to the field it came from, so nothing is lost and nothing goes to the wrong people.
function unsent(x, why) { const k = x.a || 'all', i = $('#ct', panel); if (x.x == null || TALK.draft[k].trim()) return; TALK.draft[k] = x.x; if (why === 'newteam') TALK.held = true; if (i && i.dataset.k === k) i.value = x.x; chatDraw(); }
// Bots on one phone also guess out loud.
setInterval(() => { if (U.mode !== 'local' || !L) return; const l = K.log(L.s, U.actor, TALK.last); if (l.length) chatIn(l); }, 250);
