// ---------- sheets ----------
let back; const openSheet = h => { back = document.activeElement; sheet.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${h}</div>`; sheet.hidden = false; const i = $('input:not([type=hidden])', sheet) || $('button', sheet); if (i) i.focus({ preventScroll: true }); };
const closeSheet = () => { sheet.hidden = true; sheet.innerHTML = ''; if (back && back.isConnected) back.focus({ preventScroll: true }); };
const curView = () => U.mode === 'local' ? K.view(L.s, null, now()) : U.v;
function menu() {
  const v = curView(), play_ = v && !['lobby', 'over'].includes(v.phase);
  openSheet(`<h2 class="disp">${t('menu')}</h2>${v.code ? `<div class="code qr"><b class="disp">${v.code}</b>${qr(v.code)}</div>${btn('invite', t('invite'), 'alt')}` : ''}<div class="opt">${seg()}<button class="chip" data-a="mute">${t('sound')}: ${t(U.mute ? 'offs' : 'on')}</button></div>${play_ ? `<ol style="margin:0;padding-left:1.3rem">${T[v.pass && v.set.game === 'untangle' ? 'r_untangle_pass' : 'r_' + v.set.game][li()].map(x => `<li>${x}</li>`).join('')}</ol>` : ''}
    ${play_ && boss(v) ? btn('end', t('endgame'), 'alt') : ''}${btn('leave', t('leave'), 'alt')}${btn('close', t('close'))}`);
}
const avGrid = (cur, taken) => `<div class="avs">${FACE.map((_, i) => `<button data-a="pickav" data-v="${i}" class="${i === cur ? 'on' : ''}" ${taken.includes(i) && i !== cur ? 'disabled' : ''} aria-label="${t('animal')} ${i + 1}">${av(i, 3)}</button>`).join('')}</div>`;
function edit(id) {
  const v = curView(), p = pl(v, id), b = boss(v); if (!b && id !== v.me) return; U.ed = { id, av: p.av, team: p.team };
  openSheet(`<label>${t('name')}<input id="nm" maxlength="14" value="${esc(p.name)}" autocomplete="off"></label>${avGrid(p.av, v.players.map(x => x.av))}${v.set.teams ? `<div class="opt"><span>${t('team')}</span>${[0, 1].map(i => `<button class="chip ${p.team === i ? 'on' : ''}" data-a="edteam" data-v="${i}">${t(i ? 'blue' : 'red')}</button>`).join('')}</div>` : ''}${btn('edsave', t('done'))}${b && v.players.length > 1 && id !== v.lead ? btn('kick', t('remove'), 'alt', `data-v="${id}"`) : ''}`);
}
function enter(kind, code) {
  const n = mem.get('kg_me') || {}; U.ed = { kind, av: n.av == null ? Math.floor(Math.random() * 10) : n.av };
  openSheet(`<h2 class="disp">${kind === 'join' && code ? t('joinroom', { c: esc(code) }) : t(kind === 'host' ? 'host' : 'joinb')}</h2>${kind === 'join' && code ? `<input id="cd" type="hidden" value="${esc(code)}">` : kind === 'join' ? `<label>${t('codew')}<input id="cd" maxlength="4" value="" autocapitalize="characters" autocomplete="off" style="text-transform:uppercase;letter-spacing:.3em;text-align:center;font-size:1.8rem"></label>` : ''}<label>${t('yourname')}<input id="nm" maxlength="14" value="${esc(n.name || '')}" autocomplete="off"></label>${avGrid(U.ed.av, [])}${btn('enter', t(kind === 'host' ? 'host' : 'joinb'))}<button class="quiet" data-a="close">${t('close')}</button>`);
}

// ---------- taps ----------
const A = {
  lang: v => { U.lang = v; mem.set('kg_lang', v); last = ''; if (!sheet.hidden) menu(); if (U.mode === 'net' && NET.ws) send({ t: 'edit' }); },
  mute: () => { U.mute = !U.mute; mem.set('kg_mute', U.mute); last = ''; if (!sheet.hidden) menu(); play('tap'); },
  one: () => openLocal(false), bots: () => openLocal(true),
  cont: () => { const g = mem.get('kg_game'); L = { s: g.s }; if (L.s.dl) L.s.dl = now() + L.s.span; if (L.s.R) L.s.R.bt = {}; U.mode = 'local'; },
  host: () => enter('host'), join: () => enter('join'), tv: () => { toast(t('waking')); connect({ t: 'host', tv: true }); }, rejoin: () => { const r = mem.get('kg_room'); toast(t('waking')); connect({ t: 'back', code: r.code, key: r.key }); },
  enter: () => { const name = $('#nm', sheet).value.trim(), k = U.ed.kind, code = k === 'join' ? $('#cd', sheet).value.trim().toUpperCase() : ''; if (k === 'join' && code.length !== 4) return toast(t('e_code')); if (!name) return toast(t('e_name')); mem.set('kg_me', { name, av: U.ed.av }); toast(t('waking')); connect({ t: k, code, name, av: U.ed.av }); },
  menu, close: closeSheet, leave: () => { if (U.mode === 'net' || U.mode === 'tv') mem.set('kg_room', null); if (NET.ws && NET.ws.readyState === 1) NET.ws.send('{"t":"leave"}'); quit(); }, end: () => { closeSheet(); U.who = null; send({ t: 'end' }); },
  edit, add: () => U.mode === 'local' ? openSheet(btn('addp', t('addp')) + btn('addb', t('addb'), 'alt') + `<button class="quiet" data-a="close">${t('close')}</button>`) : send({ t: 'bot' }),
  addp: () => { const r = K.join(L.s, { id: 'h' + now(), name: t('player', { n: people().length + 1 }) }); closeSheet(); render(); if (r.p) edit(r.p.id); }, addb: () => { closeSheet(); send({ t: 'bot' }); },
  pickav: (v, e) => { U.ed.av = +v; sheet.querySelectorAll('.avs .on').forEach(x => x.classList.remove('on')); e.classList.add('on'); }, edteam: (v, e) => { U.ed.team = +v; e.parentNode.querySelectorAll('.on').forEach(x => x.classList.remove('on')); e.classList.add('on'); },
  edsave: () => { const name = $('#nm', sheet).value, id = U.ed.id; closeSheet(); send({ t: 'edit', who: id, name, av: U.ed.av, team: U.ed.team }); if (L) mem.set('kg_names', people().map(p => p.name)); }, kick: v => { closeSheet(); if (L && L.s.lead === v) return; send({ t: 'kick', who: v }); },
  set: (v, e) => send({ t: 'set', k: e.dataset.k, v: JSON.parse(v) }), topic: () => { const c = curView().set.topic; openSheet(`<h2 class="disp">${t('topic')}</h2><div class="opt">${['all', ...Object.keys(C.topics)].map(k => `<button class="chip ${k === c ? 'on' : ''}" data-a="settopic" data-v="${k}">${k === 'all' ? t('all') : tr(C.topics[k])}</button>`).join('')}</div>${btn('close', t('close'), 'alt')}`); }, settopic: v => { closeSheet(); send({ t: 'set', k: 'topic', v }); },
  start: () => { U.d = {}; U.who = null; play('win'); send({ t: 'start' }); }, lobby: () => send({ t: 'lobby' }), next: () => { U.d = {}; U.who = null; send({ t: 'next' }); }, iam: v => { U.d = {}; U.who = v; },
  key: (v, e) => { let s = U.d.n || ''; s = v === '⌫' ? s.slice(0, -1) : s + v; s = s.replace(/^0+(?=[0-9])/, ''); if (s.length <= +e.dataset.m) U.d.n = s; },
  nudge: v => setP((U.d.p == null ? 50 : U.d.p) + +v),
  lockn: () => { const v = U.mode === 'local' ? K.view(L.s, U.actor, now()) : U.v; const pc = v.R.card && v.R.card.k === 'p'; if (!pc && !U.d.n) return; mine({ t: 'guess', v: pc ? (U.d.p == null ? 50 : U.d.p) : +U.d.n }); },
  bet: v => mine({ t: 'bet', v: +v }), tb: (v, e) => { U.d.tb = Object.assign({}, U.d.tb, { [e.dataset.w]: +v }); }, tblock: () => { const d = U.d.tb; U.d = {}; play('lock'); Object.keys(d).forEach(i => K.act(L.s, i, { t: 'bet', v: d[i] }, now())); saveLocal(); },
  pk: v => { const a = (U.d.pk || []).slice(), i = a.indexOf(+v); if (i >= 0) a.splice(i, 1); else { if (a.length === 3) a.shift(); a.push(+v); } U.d.pk = a; }, lockpk: () => mine({ t: 'pick', v: U.d.pk }),
  hunch: v => mine({ t: 'hunch', who: v || null }), ans: v => mine({ t: 'ans', v: +v }), anspt: v => mine({ t: 'ans', v }), yarn: v => send({ t: 'yarn', who: v }, U.mode === 'local' ? U.actor : null), vote: v => mine({ t: 'vote', who: v || null }), accuse: v => { play('lock'); send({ t: 'accuse', who: v || null }); },
  invite: async () => {
    const c = U.v.code, url = joinURL(c), text = t('invtext', { c });
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title: 'Knotted Games 结绳派对', text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(url); toast(t('copied')); } catch (e) { openSheet(`<h2 class="disp">${t('invite')}</h2><input id="lk" readonly value="${esc(url)}">${btn('close', t('close'))}`); $('#lk', sheet).select(); }
  },
  react: v => { if (NET.ws && NET.ws.readyState === 1) NET.ws.send(JSON.stringify({ t: 'react', e: +v })); }
};
document.addEventListener('click', e => {
  if (e.target === sheet) return closeSheet(); const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  if (!['lockn', 'bet', 'start', 'mute'].includes(b.dataset.a)) play('tap'); A[b.dataset.a](b.dataset.v, b); render();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !sheet.hidden) return closeSheet(); if (!sheet.hidden) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { const b = $('[data-a=enter],[data-a=edsave]', sheet); if (b) b.click(); } return; }
  if ($('[data-sl]', app) && /^Arrow/.test(e.key)) { e.preventDefault(); return setP((U.d.p == null ? 50 : U.d.p) + (/Right|Up/.test(e.key) ? 1 : -1)); }
  const k = /^[0-9]$/.test(e.key) ? e.key : e.key === 'Backspace' ? '⌫' : null, b = k && $(`.pad [data-v="${k}"]`, app); if (b) { e.preventDefault(); b.click(); } else if (e.key === 'Enter' && e.target === document.body) { const f = $('.foot .btn:not([disabled])', app); if (f) f.click(); }
});
// The percent rope is moved in place, so dragging stays smooth.
function setP(n) { n = Math.max(0, Math.min(100, Math.round(n))); U.d.p = n; const s = $('[data-sl]', app); if (!s) return; $('[data-pn]', app).textContent = n; $('[data-hand]', app).style.left = 6 + n * .88 + '%'; s.setAttribute('aria-valuenow', n); }
let drag = false; const at = e => { const r = $('[data-sl]', app).getBoundingClientRect(); setP(((e.clientX - r.left) / r.width * 100 - 6) / .88); };
document.addEventListener('pointerdown', e => { if (e.target.closest('[data-sl]')) { drag = true; at(e); } });
document.addEventListener('pointermove', e => { if (drag && $('[data-sl]', app)) at(e); }); for (const x of ['pointerup', 'pointercancel']) document.addEventListener(x, () => { drag = false; });
let away = 0, lock = null;
const stayOn = async () => { try { if (navigator.wakeLock && (!lock || lock.released)) lock = await navigator.wakeLock.request('screen'); } catch (e) { } };
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { away = now(); return; }
  if (NET.want && NET.want.t === 'back') { if (now() - away > 4000 || !NET.ws || NET.ws.readyState > 1) connect(NET.want); stayOn(); }
});
setInterval(() => { if (NET.ws && NET.ws.readyState === 1) NET.ws.send('{"t":"hi"}'); }, 60000);
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { last = ''; render(); }, 150); });

setInterval(() => { if (U.mode === 'local' && L) { if (sheet.hidden && K.tick(L.s, now())) { saveLocal(); render(); } } fuse(); }, 200);

function boot(d) {
  if (d && d.s) { L = { s: d.s }; U.mode = 'local'; U.who = null; if (d.lang) U.lang = d.lang; }
  render(); if (!ONLINE) return;
  const s = document.createElement('script'); s.src = 'qrcode.js'; s.onload = () => { last = ''; render(); }; document.head.append(s);
  const c = new URLSearchParams(location.search).get('room'), r = mem.get('kg_room'); if (c) { history.replaceState(null, '', location.pathname); if (r && r.code === c.toUpperCase()) A.rejoin(); else enter('join', c.toUpperCase().slice(0, 4)); }
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ s: L && L.s, lang: U.lang }));
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
