// ---------- Draw & Guess: its screens, and the lines that travel between phones ----------
Object.assign(T, {
  pickw: ['Pick a word to draw', '选一个词来画'], choosing: ['{n} is picking a word', '{n} 正在选词'], type_: ['Type your guess', '输入你的答案'], gotit: ['got it', '猜对了'], got1: ['got it first', '最先猜对'], drew: ['good drawing', '画得好'], near_: ['So close!', '非常接近！'], yougot: ['You got it!', '你猜对了！'],
  some: ['Someone got it', '有人猜对了'], whogot: ['Who said it first?', '谁先说对的？'], peek: ['Hold to see the word', '按住看词'], itwas: ['It was', '答案是'], undo_: ['Undo', '撤销'], clear_: ['Clear', '清空'], color_: ['Color {n}', '颜色 {n}'], send2: ['Send', '发送'], boardl: ['Drawing', '画板']
});
const INKS = ['#2A2330', '#D93A2B', '#F0A91B', '#3E9A4B', '#2E6EC6', '#8A5733'];
const easelBox = mine => `<div class="board stay ${mine ? 'mine' : ''}" data-board data-keep="board" role="img" aria-label="${t('boardl')}"></div>`;
const two = w => `<span class="word">${esc(w[li()])}<small>${esc(w[1 - li()])}</small></span>`;
const blanks = h => `<span class="blanks">${(li() ? h.zh : h.en).map(c => c === ' ' ? '<i class="gap"></i>' : `<i class="${c === '_' ? '' : 'new'}">${c === '_' ? '' : esc(c)}</i>`).join('')}</span>${h.kind ? `<span class="kind">${tr(h.kind)}</span>` : ''}`;
const heard = x => esc(Array.isArray(x) ? tr(x) : x);

function word(v) {
  const R = v.R; if (!R.words) return page(v, `<div class="solo stay">${spot(pl(v, R.artist))}</div><h2 class="big" style="font-size:1.9rem">${t('choosing', { n: nm(v, R.artist) })}</h2>`, boss(v) && U.mode !== 'local' ? txt('next', t('skip')) : '');
  return page(v, `<h2 class="q">${t('pickw')}</h2><div class="opts">${R.words.map((w, i) => `<button data-a="word" data-v="${i}" style="justify-content:center;text-align:center;font-size:1.7rem"><span>${esc(w[li()])}<small>${esc(w[1 - li()])}</small></span></button>`).join('')}</div>`);
}
function draw(v) {
  const R = v.R, art = v.me === R.artist, got = v.me && R.got.includes(v.me), last_ = i => (R.say.slice().reverse().find(x => x.id === i) || {}).x;
  const mid = !R.word ? blanks(R.hint) : v.pass ? `<button class="txt" data-peek="${esc(tr(R.word))}" style="color:var(--cream);font-size:1.2rem">${t('peek')}</button>` : two(R.word);
  const folk = v.pass ? '' : `<div class="folk hidekb">${here(v).filter(p => p.id !== R.artist).map(p => `<div class="${R.got.includes(p.id) ? 'got' : ''}">${pic(p.av, 2.7)}<span>${R.got.includes(p.id) ? t('gotit') : last_(p.id) ? heard(last_(p.id)) : ''}</span></div>`).join('')}</div>`;
  const tools = `<div class="tools">${INKS.map((c, i) => `<button class="${i === INK.c ? 'on' : ''}" data-a="color" data-v="${i}" aria-label="${t('color_', { n: i + 1 })}" aria-pressed="${i === INK.c}"><i style="--c:${c}"></i></button>`).join('')}<button data-a="undo" aria-label="${t('undo_')}">${ico('undo', 1.7)}</button><button data-a="clear" aria-label="${t('clear_')}">${ico('clear', 1.6)}</button></div>`;
  const say = `<form class="sayit" data-say><input id="say" maxlength="30" placeholder="${t('type_')}" aria-label="${t('type_')}" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="send"><button aria-label="${t('send2')}">${ico('send', 1.6)}</button></form>`;
  return page(v, easelBox(art) + folk, art ? tools + (v.pass ? btn('some', t('some')) : '') : !v.me ? '' : got ? `<p class="note" style="color:var(--gold);font-size:1.3rem;min-height:3.5rem;line-height:2.5rem">${t('yougot')}</p>` : say, 'drawing', mid);
}
function drawn(v) {
  const R = v.R, sum = i => (R.pts[i] || []).reduce((a, x) => a + x[1], 0);
  return page(v, easelBox(false) + `<h2 class="big">${esc(R.word[li()])}<small>${esc(R.word[1 - li()])}</small></h2><div class="folk">${v.players.slice().sort((a, b) => sum(b.id) - sum(a.id)).map(p => { const n = sum(p.id); return `<div class="${n ? 'got' : ''}">${pic(p.av, 2.7)}<span>${n ? '+' + n : p.score}</span></div>`; }).join('')}</div>`, nextBtn(v), 'drawing shown');
}
Object.assign(SCREEN, { word, draw, drawn });

// ---------- lines ----------
const INK = { r: null, ops: [], sent: 0, c: 0, mine: false, got: [], close: 0, ph: '' };
// Used only when the phone cannot show the 3D stage.
const plainBoard = {
  l: [], on() { const b = $('[data-board]', app); if (!b) return null; let c = $('canvas', b); if (!c) { c = document.createElement('canvas'); c.width = c.height = 1000; b.append(c); } return c.getContext('2d'); },
  paint() { const x = this.on(); if (!x) return; x.clearRect(0, 0, 1000, 1000); x.lineWidth = 20; x.lineCap = x.lineJoin = 'round'; for (const [c, ...p] of this.l) { x.strokeStyle = INKS[c]; x.beginPath(); p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); if (p.length < 2) x.lineTo(p[0][0] + 1, p[0][1]); x.stroke(); } },
  start(c, x, y) { this.l.push([c, [x, y]]); this.paint(); }, add(x, y) { const l = this.l[this.l.length - 1]; if (l) l.push([x, y]); this.paint(); }, end() { }, undo() { this.l.pop(); this.paint(); }, clear() { this.l = []; this.paint(); }, wipe() { this.l = []; this.paint(); }, feed(e) { e.forEach(o => o[0] === 's' ? this.start(o[1], o[2], o[3]) : o[0] === 'm' ? this.add(o[1], o[2]) : o[0] === 'u' ? this.undo() : this.clear()); }
};
const easel = () => window.STAGE ? window.STAGE.board : plainBoard;
const each = ops => ops.flatMap(o => o[0] === 'm' ? Array.from({ length: (o.length - 1) / 2 }, (_, i) => ['m', o[1 + i * 2], o[2 + i * 2]]) : o[0] === 'n' ? [] : [o]);
const squash = ops => { let l = []; for (const o of ops) { if (o[0] === 's') l.push([o]); else if (o[0] === 'm') { if (l.length) l[l.length - 1].push(o); } else if (o[0] === 'u') l.pop(); else if (o[0] === 'x') l = []; } return l.flat(); };
const redraw = () => { easel().wipe(); easel().feed(each(squash(INK.ops)), true); };

// Called for every screen. Starts a clean board for a new turn, and notices who got the word.
function inkSync(v) {
  if (!v || !['draw', 'drawn'].includes(v.phase)) { INK.r = null; INK.mine = false; INK.ph = ''; return; }
  const R = v.R; if (INK.r !== R.r) { Object.assign(INK, { r: R.r, ops: [], sent: 0, c: 0, got: R.got.slice(), close: 0 }); easel().wipe(); }
  INK.mine = v.phase === 'draw' && v.me === R.artist; if (U.mode === 'local' && !INK.mine && L.s.R.ops) inkIn({ r: INK.r, n: 0, o: L.s.R.ops });
  if (v.phase === 'draw' || INK.ph === 'draw') for (const i of R.got) if (!INK.got.includes(i)) { if (i === v.me) { play('got'); buzz([20, 40, 60]); if (window.STAGE) STAGE.flash(.55); } else if (v.phase === 'draw') { play('other'); } } INK.got = R.got.slice();
  if (R.close && R.close !== INK.close) { INK.close = R.close; toast(t('near_')); play('close'); }
  if (v.phase === 'drawn' && INK.ph === 'draw') { play(R.got.length ? 'land' : 'sus'); if (window.STAGE) { STAGE.flash(.8); if (R.got.length) STAGE.burst(); } } INK.ph = v.phase;
}
function inkIn(m) {
  if (m.r !== INK.r) return; if (INK.mine && INK.ops.length >= m.n + m.o.length) { if (m.all) INK.sent = m.o.length; return; } // my copy is newer, so the rest is sent again
  if (m.n > INK.ops.length) return NET.ws.send('{"t":"inkall"}'); const add = m.o.slice(INK.ops.length - m.n), whole = m.all && !INK.ops.length; if (!add.length) return;
  INK.ops.push(...add); if (INK.mine) INK.sent = INK.ops.length; if (whole) redraw(); else easel().feed(each(add));
}
setInterval(() => {
  if (!INK.mine || INK.sent >= INK.ops.length) return; const n = INK.sent, o = INK.ops.slice(n, n + 120);
  if (U.mode === 'local') { if (K.ink(L.s, L.s.R.artist, n, o)) INK.sent += o.length; return; }
  if (!NET.in || NET.ws.readyState !== 1 || NET.ws.bufferedAmount > 20000) return; NET.ws.send(JSON.stringify({ t: 'ink', n, o })); INK.sent += o.length;
}, 60);

// ---------- drawing with a finger ----------
let pen = null, tip = [0, 0, 0];
const onBoard = e => { const r = $('[data-board]', app).getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height].map(n => Math.max(0, Math.min(1000, Math.round(n * 1000)))); };
document.addEventListener('pointerdown', e => {
  const b = e.target.closest && e.target.closest('[data-board]'); if (!b || !INK.mine || pen != null) return; e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { } pen = e.pointerId;
  const [x, y] = onBoard(e); tip = [x, y, e.timeStamp]; INK.ops.push(['s', INK.c, x, y]); easel().start(INK.c, x, y); if (!U.mute) audio();
});
document.addEventListener('pointermove', e => {
  if (e.pointerId !== pen || !INK.mine || !$('[data-board]', app)) return; const all = e.getCoalescedEvents ? e.getCoalescedEvents() : [], from = tip;
  for (const q of all.length ? all : [e]) { const [x, y] = onBoard(q), l = INK.ops[INK.ops.length - 1]; if (Math.hypot(x - tip[0], y - tip[1]) < 4) continue; tip = [x, y, e.timeStamp]; if (l[0] === 'm' && INK.ops.length > INK.sent && l.length < 80) l.push(x, y); else INK.ops.push(['m', x, y]); easel().add(x, y); }
  if (tip !== from) rubbing(Math.hypot(tip[0] - from[0], tip[1] - from[1]) / Math.max(4, tip[2] - from[2]));
});
for (const x of ['pointerup', 'pointercancel']) document.addEventListener(x, e => { if (e.pointerId !== pen) return; pen = null; easel().end(); rubbing(0); });
// Hold to look at your word on a shared phone.
document.addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('[data-peek]'); if (!b) return; const was = b.textContent; b.textContent = b.dataset.peek; const off = () => { b.textContent = was; removeEventListener('pointerup', off); removeEventListener('pointercancel', off); }; addEventListener('pointerup', off); addEventListener('pointercancel', off); });
document.addEventListener('contextmenu', e => { if (e.target.closest('[data-peek],[data-board]')) e.preventDefault(); });
// Tapping the send button must not close the keyboard.
document.addEventListener('mousedown', e => { if (e.target.closest('.sayit button')) e.preventDefault(); });
document.addEventListener('submit', e => {
  e.preventDefault(); const i = $('#say', app); if (!i) return; const x = i.value.trim(); if (!x) return; i.value = ''; play('step'); const f = i.parentNode; f.classList.remove('off'); void f.offsetWidth;
  const r = send({ t: 'say', x }, U.mode === 'local' ? U.actor : null); if (U.mode !== 'local' || (r && !r.m)) f.classList.add('off'); render();
});
