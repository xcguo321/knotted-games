// ---------- sheets ----------
let back = null; const curView = () => U.mode === 'local' ? K.view(L.s, null, now()) : U.v;
const rules = v => `<ol>${(sharing(v) && T['r_' + v.set.game + '_pass'] || (way(v.set) && T['r_' + v.set.game + '_' + way(v.set)]) || T['r_' + v.set.game])[li()].concat(v.squads ? t('r_team') : []).map(x => `<li>${x}</li>`).join('')}</ol>`;
const field = (label, input) => `<label><span class="sr">${label}</span>${input}</label>`;
const ROUNDS = { untangle: 'cases', gomoku: 'games_', race: 'goal', poker: 'hands_', guandan: 'hands_' };
const SHEETS = {
  ...SHEETS_, games: () => { const v = curView(), g = v.set.game; return `<h2>${t('choose_')}</h2>${tourCard()}<div class="shelf">${ORDER.map(x => `<button class="${x === g && !v.plan ? 'on' : ''}" data-a="game" data-v="${x}" style="--c:${TINT[x]}" aria-pressed="${x === g}">${ico(x, 1.9)}<span>${t('g_' + x)}<small>${range(x)}</small></span></button>`).join('')}<button data-a="surprise" style="--c:#FFFDF8">${ico('dice', 1.9)}<span>${t('surprise')}</span></button></div>${txt('close', t('close'))}`; },
  menu: () => { const v = curView(), on = v && !['lobby', 'over'].includes(v.phase), playing = on && !['standing', 'champion'].includes(v.phase); return `${v.code ? `<div class="code"><b>${v.code}</b></div>${btn('invite', t('invite'))}` : ''}${playing ? `<h2>${t('g_' + v.set.game)}</h2>${rules(v)}${v.set.game === 'poker' ? txt('ranks', t('rank_'), 'style="justify-self:start;padding:0;color:var(--berry)"') : ''}` : ''}<div class="opt"><span>${t('sound')}</span>${seg('mute', [false, true], U.mute, x => t(x ? 'offs' : 'on'))}</div><div class="opt"><span>${t('shakes')}</span>${navigator.vibrate ? seg('still', [false, true], U.still, x => t(x ? 'offs' : 'on')) : `<p class="lead" style="text-align:left">${t('noshake')}</p>`}</div><div class="opt"><span>${li() ? '语言' : 'Language'}</span>${seg('lang', ['en', 'zh'], U.lang, x => x === 'en' ? 'English' : '中文')}</div><div class="opt"><span>${t('both_')}</span>${seg('both', [false, true], !!U.both, x => t(x ? 'both2' : 'both1'))}</div>${v.code && U.mode === 'net' ? voiceList(v) : ''}${on && boss(v) && v.phase !== 'champion' ? btn('end', t(v.phase === 'standing' ? 'endtour' : 'endgame'), 'alt') : ''}${btn('leave', t('leave'), 'alt')}${txt('close', t('close'))}`; },
  setup: () => { const v = curView(), g = v.set.game, s = v.set; const modes = K.modes(g); return `<h2>${t('g_' + g)}</h2>${modes.length ? `<div class="opt modes"><span>${t('mode_')}</span>${seg('set', modes, s.mode, m => t('m_' + m), 'data-k="mode"')}</div>` : ''}${g === 'bet' ? `<div class="opt modes"><span>${t('mode_')}</span>${seg('set', K.OPTS.deck, s.deck || 'quiz', m => t('m_' + m), 'data-k="deck"')}</div>` : ''}${rules(v)}${K.GAMES[g].rounds.length < 2 || (modes.length && s.mode === 'sudden') ? '' : `<div class="opt"><span>${t(ROUNDS[g] || 'rounds')}</span>${seg('set', K.GAMES[g].rounds, s.rounds, x => x > 98 ? t(g === 'guandan' ? 'fullm' : 'toend') : x, 'data-k="rounds"')}</div>`}${K.timers(g).length < 2 ? '' : `<div class="opt"><span>${t('timer')}</span>${seg('set', K.timers(g), s.timer, x => x ? t('sec', { n: x }) : t('off'), 'data-k="timer"')}</div>`}${SOCIAL_(g, s)}${['bet', 'closest'].includes(g) && way(s) !== 'cards' ? `<div class="opt"><span>${t('topic')}</span><div class="seg"><button data-a="topic">${s.topic === 'all' ? t('all') : tr(C.topics[s.topic])}</button></div></div>` : ''}${K.teamed(g) ? `<div class="opt"><span>${t('teams')}</span>${seg('set', [false, true], s.teams, x => t(x ? ['bet', 'closest'].includes(g) ? 'tmode' : 'two' : 'solo_'), 'data-k="teams"')}</div>` : ''}${btn('close', t('done'))}`; },
  code: () => `<div class="code"><b>${U.v.code}</b></div>${qr(U.v.code)}<p class="lead">${t('scan', { u: esc(location.host) })}</p>${btn('invite', t('invite'))}${txt('close', t('close'))}`,
  more: () => { const g = mem.get('kg_game'); return `${g && g.s && now() - g.at < 2e7 ? btn('cont', t('cont')) : ''}${btn('one', t('one'), 'alt')}${btn('bots', t('bots'), 'alt')}${btn('tv', t('tvb'), 'alt')}<p class="lead" style="font-size:.95rem">${t('old')}</p>${txt('close', t('close'))}`; },
  topic: () => { const c = curView().set.topic; return `<h2>${t('topic')}</h2><div class="wrap">${['all', ...Object.keys(C.topics)].map(k => `<button class="${k === c ? 'on' : ''}" data-a="settopic" data-v="${k}">${k === 'all' ? t('all') : tr(C.topics[k])}</button>`).join('')}</div>${txt('close', t('close'))}`; },
  tonight: () => `<h2>${t('tonight')}</h2><table><tr><th></th><th>${t('points')}</th><th>${t('wins')}</th></tr>${curView().players.slice().sort((a, b) => b.night - a.night).map(p => `<tr><td>${esc(p.name)}</td><td>${p.night}</td><td>${p.wins}</td></tr>`).join('')}</table>${btn('close', t('done'))}`,
  add: () => btn('addp', t('addp')) + btn('addb', t('addb'), 'alt') + txt('close', t('close')),
  some: () => { const v = curView(); return `<h2>${t('whogot')}</h2>${faces(v.players.filter(p => p.id !== v.R.artist), 'got')}${txt('close', t('close'))}`; }
};
function openSheet(name, html) { if (sheet.hidden) back = document.activeElement; U.sheet = html ? '' : name; sheet.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" tabindex="-1">${html || SHEETS[name]()}</div>`; sheet.hidden = false; play('swish'); const i = $('input:not([type=hidden])', sheet); (i && !i.value ? i : sheet.firstChild).focus({ preventScroll: true }); }
function closeSheet() { if (sheet.hidden) return; sheet.hidden = true; sheet.innerHTML = ''; U.sheet = ''; if (back && back.isConnected) back.focus({ preventScroll: true }); }
function freshSheet() { if (sheet.hidden || !U.sheet) return; if (!curView() && U.sheet !== 'more') return closeSheet(); const d = document.createElement('div'); d.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" tabindex="-1">${SHEETS[U.sheet]()}</div>`; morph(sheet.firstChild, d.firstChild); }
const avGrid = (cur, taken) => `<div class="avs">${COL.map((_, i) => `<button data-a="pickav" data-v="${i}" class="${i === cur ? 'on' : ''}" ${taken.includes(i) && i !== cur ? 'disabled' : ''} aria-label="${t('animal')} ${i + 1}">${pic(i, 3.3)}</button>`).join('')}</div>`;
function edit(id) {
  const v = curView(), p = pl(v, id), b = boss(v); if (window.STAGE) STAGE.poke(id, Math.random() < .5 ? 1 : -1); if (!b && id !== v.me) return hears(id) ? MORE_.ear(id) : play('join', p.av); U.ed = { id, av: p.av, team: p.team, sq: p.sq, seat: v.seat ? v.seat.indexOf(id) : -1 };
  openSheet('', `${field(t('name'), `<input id="nm" maxlength="14" value="${esc(p.name)}" autocomplete="off">`)}${avGrid(p.av, v.players.map(x => x.av))}${v.seat && (b || id === v.me) ? seatPick(v, p) : v.squads ? squadPick(v, p) : v.set.teams && K.teamed(v.set.game) ? `<div class="opt"><span>${t('team')}</span>${seg('edteam', [0, 1], p.team, i => t(i ? 'blue' : 'red'))}</div>` : ''}${hears(id) ? earRow(id) : ''}${btn('edsave', t('done'))}${b && v.players.length > 1 && id !== v.lead ? txt('kick', t('remove'), `data-v="${id}"`) : ''}`);
}
function enter(kind, code) {
  const n = mem.get('kg_me') || {}; U.ed = { kind, av: n.av || 0 };
  openSheet('', `<h2>${kind === 'join' && code ? t('joinroom', { c: esc(code) }) : t(kind === 'host' ? 'host' : 'joinb')}</h2>${kind === 'join' && code ? `<input id="cd" type="hidden" value="${esc(code)}">` : kind === 'join' ? field(t('codew'), `<input id="cd" class="cd" maxlength="4" placeholder="${t('codew')}" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false">`) : ''}${field(t('yourname'), `<input id="nm" maxlength="14" placeholder="${t('yourname')}" value="${esc(n.name || '')}" autocomplete="off">`)}${avGrid(U.ed.av, [])}${btn('enter', t(kind === 'host' ? 'host' : 'joinb'))}`);
}

// ---------- taps ----------
const flip = e => { e.parentNode.querySelectorAll('.on').forEach(x => x.classList.remove('on')); e.classList.add('on'); };
const A = {
  lang: v => { U.lang = v.includes('zh') ? 'zh' : 'en'; mem.set('kg_lang', U.lang); }, mute: () => { U.mute = !U.mute; mem.set('kg_mute', U.mute); if (mem.get('kg_still') == null) mem.set('kg_still', U.still); play('tap'); }, both: () => { U.both = !U.both; mem.set('kg_both', U.both); play('tap'); }, still: () => { U.still = !U.still; mem.set('kg_still', U.still); play('tap'); buzz([20, 40, 20]); },
  hero: () => { const m = mem.get('kg_me') || {}; m.av = ((m.av || 0) + 1) % K.AVATARS; mem.set('kg_me', m); play('join', m.av); }, more: () => openSheet('more'), one: () => { closeSheet(); openLocal(false); }, bots: () => { closeSheet(); openLocal(true); },
  cont: () => { closeSheet(); const g = mem.get('kg_game'); chatReset(); L = { s: K.wake(g.s, Math.max(0, now() - g.at)) }; TALK.last = L.s.logN; U.mode = 'local'; here_('one'); },
  host: () => enter('host'), join: () => enter('join'), tv: () => { toast(t('waking')); connect({ t: 'host', tv: true, lang: U.lang, used: mem.get('kg_used') || [] }); }, rejoin: () => { const r = mem.get('kg_room'); toast(t('waking')); connect({ t: 'back', code: r.code, key: r.key }); },
  enter: () => { const name = $('#nm', sheet).value.trim(), k = U.ed.kind, code = k === 'join' ? $('#cd', sheet).value.trim().toUpperCase() : ''; if (k === 'join' && code.length !== 4) return toast(t('e_code')); if (!name) { $('#nm', sheet).focus(); return toast(t('e_name')); } mem.set('kg_me', { name, av: U.ed.av }); toast(t('waking')); connect({ t: k, code, name, av: U.ed.av, ...(k === 'host' ? { lang: U.lang, used: mem.get('kg_used') || [] } : {}) }); },
  menu: () => openSheet('menu'), setup: () => openSheet('setup'), code: () => openSheet('code'), tonight: () => openSheet('tonight'), close: closeSheet, leave: () => { if (U.mode === 'net' || U.mode === 'tv') mem.set('kg_room', null); if (NET.ws && NET.ws.readyState === 1) NET.ws.send('{"t":"leave"}'); quit(); }, end: () => { closeSheet(); U.who = null; send({ t: 'end' }); },
  edit, add: () => U.mode === 'local' ? openSheet('add') : send({ t: 'bot' }), addb: () => { closeSheet(); send({ t: 'bot' }); play('join', 3); },
  addp: () => { const r = K.join(L.s, { id: 'h' + now(), name: t('player', { n: people().length + 1 }) }); closeSheet(); render(); if (r.p) edit(r.p.id); },
  pickav: (v, e) => { U.ed.av = +v; flip(e); play('join', +v); }, edteam: (v, e) => { U.ed.team = +v; flip(e); },
  edsave: () => { const name = $('#nm', sheet).value, id = U.ed.id; closeSheet(); const v = curView(); send({ t: 'edit', who: id, name, av: U.ed.av, team: U.ed.team }); if (v.seat && U.ed.seat !== v.seat.indexOf(id) && !(U.ed.seat == null && !v.seat.includes(id))) send({ t: 'sit', who: id, v: U.ed.seat < 0 ? null : U.ed.seat }); if (v.squads && (pl(v, id).sq || null) !== (U.ed.sq || null)) send({ t: 'team', who: id, v: U.ed.sq || null }); if (L) mem.set('kg_names', people().map(p => p.name)); }, kick: v => { closeSheet(); if (L && L.s.lead === v) return; send({ t: 'kick', who: v }); },
  set: (v, e) => send({ t: 'set', k: e.dataset.k, v: JSON.parse(v) }), topic: () => openSheet('topic'), settopic: v => { send({ t: 'set', k: 'topic', v }); openSheet('setup'); },
  start: () => { U.d = {}; U.who = null; send({ t: 'start' }); }, lobby: () => send({ t: 'lobby' }), next: () => { const v = curView(), m = v && v.R && v.set.game === 'guandan' ? v.R.k : undefined; U.d = {}; U.who = null; send({ t: 'next', m }); }, iam: v => { U.d = {}; U.who = v; },
  key: (v, e) => { let s = U.d.n || ''; s = v === '⌫' ? s.slice(0, -1) : s + v; s = s.replace(/^0+(?=[0-9])/, ''); if (s.length <= +e.dataset.m) U.d.n = s; play('key', v === '⌫' ? 0 : +v || 0); },
  nudge: v => setP((U.d.p == null ? 50 : U.d.p) + +v),
  lockn: () => { const v = U.mode === 'local' ? K.view(L.s, U.actor, now()) : U.v, pc = v.R.card && v.R.card.k === 'p'; if (!pc && !U.d.n) return; mine({ t: 'guess', v: pc ? (U.d.p == null ? 50 : U.d.p) : +U.d.n }); },
  bet: v => mine({ t: 'bet', v: +v }), tb: (v, e) => { U.d.tb = Object.assign({}, U.d.tb, { [e.dataset.w]: +v }); }, tblock: () => { const d = U.d.tb; U.d = {}; play('lock'); Object.keys(d).forEach(i => K.act(L.s, i, { t: 'bet', v: d[i] }, now())); saveLocal(); },
  hunch: v => mine({ t: 'hunch', who: v || null }), ans: v => mine({ t: 'ans', v: +v }), anspt: v => mine({ t: 'ans', v }), yarn: v => send({ t: 'yarn', who: v }, U.mode === 'local' ? U.actor : null), vote: v => mine({ t: 'vote', who: v || null }), accuse: v => { play('lock'); send({ t: 'accuse', who: v || null }); },
  word: v => mine({ t: 'word', v: +v }), color: v => { INK.c = +v; play('key', +v); }, brush: v => { INK.w = +v; mem.set('kg_brush', INK.w); play('key', 9 - v * 2); }, undo: () => { if (!INK.mine || !INK.ops.length) return; INK.ops.push(['u', inkNow()]); easel().undo(); play('swish'); }, clear: () => { if (!INK.mine || !INK.ops.length) return; INK.ops.push(['x', inkNow()]); easel().clear(); play('fall'); }, some: () => openSheet('some'), got: v => { closeSheet(); send({ t: 'got', who: v }); },
  invite: async () => {
    const c = U.v.code, url = joinURL(c), text = t('invtext', { c });
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title: 'Knotted Games 结绳派对', text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(url); toast(t('copied')); } catch (e) { openSheet('', `<h2>${t('invite')}</h2><input id="lk" readonly value="${esc(url)}">${btn('close', t('close'))}`); $('#lk', sheet).select(); }
  },
  games: () => openSheet('games'), game: v => { closeSheet(); send({ t: 'set', k: 'game', v }); play('join', ORDER.indexOf(v)); }, surprise: () => { const n = curView().players.length, l = ORDER.filter(g => g !== curView().set.game && K.GAMES[g].min <= n && n <= K.most(g) && (g !== 'guandan' || n === 4) && !noway(curView(), g)); A.game(l[Math.floor(Math.random() * l.length)]); },
  step: v => { const g = ORDER[(ORDER.indexOf(curView().set.game) + +v + ORDER.length) % ORDER.length]; send({ t: 'set', k: 'game', v: g }); play('swish'); }, side: () => { U.side = !U.side; play('swish'); },
  take: v => mine({ t: 'take', v: +v }), cand: v => { U.d.at = v.split(',').map(Number); play('key', U.d.at[1]); }, uncand: () => { U.d = {}; play('swish'); }, confirm: () => { if (U.d.at) mine({ t: 'tap', at: U.d.at }); }, zoom: () => { const v = curView(), c = U.d.at || (v.R && v.R.at) || [Math.floor(BOARD.cx / 10), Math.floor(BOARD.cy / 10)], w = winNow(); play('swish'); BOARD.z > 1.15 ? glide(150, 80, 1, 420) : glide(c[0] * 10 + 5, c[1] * 10 + 5, Math.min(maxZ(w), 3.4 / fitS(w)), 420); },
  reel: v => reelTap(v), rewind: v => reelAgain(v), votefor: (v, e) => { const d = (U.d.bv || [null, null]).slice(), k = +e.dataset.k; d[k] = d[k] === +v ? null : +v; U.d.bv = d; play('key', k * 4 + 2); }, sendvotes: () => mine({ t: 'ballot', v: U.d.bv || [null, null] }), donedraw: () => { reelStop(); mine({ t: 'finish' }); },
  chat: () => { if (document.documentElement.classList.contains('aside')) return document.activeElement.blur(); TALK.open = !TALK.open; if (!TALK.open && panel.contains(document.activeElement)) document.activeElement.blur(); play('swish'); chatDraw(); }, eye: () => { TALK.float = !TALK.float; mem.set('kg_float', TALK.float); if (!TALK.float) lanes.innerHTML = ''; play('tap'); chatDraw(); }, emoji: v => tell_({ e: +v }), newest: () => { const l = $('.talk', panel); l.dataset.k = TALK.last; l.scrollTop = l.scrollHeight; chatDraw(); },
  tour: () => { U.tp = (curView().plan || []).slice(); openSheet('tour'); }, tourpick: v => { const d = (U.tp || []).slice(), i = d.indexOf(v); i < 0 ? d.push(v) : d.splice(i, 1); U.tp = d; play('key', d.length); }, tourset: () => { closeSheet(); send({ t: 'tour', v: U.tp }); play('join', 5); }, touroff: () => { closeSheet(); send({ t: 'tour', v: null }); }, tourres: () => openSheet('tourres'), lockslide: () => mine({ t: 'slide', v: U.d.p == null ? 50 : U.d.p }), swap: () => { play('flick'); send({ t: 'swap' }, U.mode === 'local' ? U.actor : null); },
  put: () => { const n = U.d.g; if (n == null) return; U.d = {}; send({ t: 'stone', v: n }, U.mode === 'local' ? U.actor : null); }, awake: () => send({ t: 'hit', i: 0, ms: 999 }),
  fold: () => mine({ t: 'bet', v: 'fold' }), callit: () => mine({ t: 'bet', v: 'call' }), raise: () => { const v = pokerView(), z = room(v); if (z.all <= v.R.cur + v.R.min) return mine({ t: 'bet', v: 'raise', to: z.all }); U.d.to = z.lo; }, back: () => { U.d = {}; }, to: v => { U.d.to = +v; }, more_: v => { const x = pokerView(), z = room(x); U.d.to = fit_(z, U.d.to + v * z.step); }, doraise: () => mine({ t: 'bet', v: 'raise', to: U.d.to }),
  who: v => { U.whois = v; openSheet('who'); }, ranks: () => openSheet('ranks'),
  react: v => tell_({ p: +v }), ...MORE_
};
let pulled = false; const pokerView = () => U.mode === 'local' ? K.view(L.s, U.actor, now()) : U.v, OWN = ['games', 'game', 'surprise', 'step', 'side', 'take', 'cand', 'uncand', 'confirm', 'zoom', 'reel', 'rewind', 'votefor', 'sendvotes', 'donedraw', 'brush', 'chat', 'eye', 'still', 'both', 'tour', 'tourpick', 'tourset', 'touroff', 'tourres', 'lockslide', 'swap', 'put', 'fold', 'callit', 'doraise', 'who', 'ranks', 'mute', 'hero', 'key', 'lockn', 'bet', 'pickav', 'color', 'undo', 'clear', 'word', 'edit', 'menu', 'setup', 'code', 'more', 'host', 'join', 'add', 'some', 'topic', 'tonight', 'ans', 'hunch', 'vote', 'accuse', 'start', ...Object.keys(MORE_)]; // these make their own sound
document.addEventListener('click', e => {
  if (pulled) { pulled = false; return; } if (e.target === sheet) return closeSheet(); const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  if (!OWN.includes(b.dataset.a)) play('tap'); buzz(6); A[b.dataset.a](b.dataset.v, b); render(); freshSheet();
});
document.addEventListener('keydown', e => {
  if (e.keyCode === 229) { if (e.key === 'Enter') e.preventDefault(); return; } // this key still belongs to a word that is being put together, in Pinyin for example, so it must not send anything
  if (e.key === 'Escape' && !sheet.hidden) return closeSheet(); if (!sheet.hidden) { if (e.key === 'Enter' && !e.repeat && (e.target.tagName === 'INPUT' || e.target === sheet.firstChild)) { const b = $('[data-a=enter],[data-a=edsave]', sheet); if (b) b.click(); } return; }
  if (e.target.tagName === 'INPUT') return; if ($('[data-sl]', app) && /^Arrow/.test(e.key)) { e.preventDefault(); return setP((U.d.p == null ? 50 : U.d.p) + (/Right|Up/.test(e.key) ? 1 : -1)); }
  const k = /^[0-9]$/.test(e.key) ? e.key : e.key === 'Backspace' ? '⌫' : null, b = k && $(`.keys [data-v="${k}"]`, app); if (b) { e.preventDefault(); b.click(); } else if (e.key === 'Enter' && e.target === document.body) { const f = $('.foot .btn:not([disabled])', app); if (f) f.click(); }
});

// ---------- dragging ----------
// The percent rope is moved in place, so it stays under your finger.
function setP(n) { n = Math.max(0, Math.min(100, Math.round(n))); if (n !== U.d.p && n % 5 === 0) play('tick'); U.d.p = n; const s = $('[data-sl]', app); if (!s) return; if ($('[data-pn]', app)) $('[data-pn]', app).textContent = n; s.setAttribute('aria-valuenow', n); s.style.setProperty('--p', n); const v = U.mode === 'local' ? K.view(L.s, U.actor, now()) : U.v; $('[data-rope]', s).dataset.rope = JSON.stringify({ id: 'p', slide: 1, size: 104, dye: s.dataset.dye == null ? undefined : 1, marks: [{ id: v.me, av: pl(v, v.me).av, v: n / 100 }] }); if (window.STAGE) STAGE.sync(); }
let drag = false, tug = null, swipe = null; const at = e => { const r = $('[data-sl]', app).getBoundingClientRect(); setP((e.clientX - r.left - 30) / (r.width - 60) * 100); };
document.addEventListener('pointerdown', e => {
  pulled = false; if (e.target.closest('[data-sl]')) { drag = true; at(e); } const o = e.target.closest('.one,.hero,.solo'), s = o && $('[data-toy]', o); if (s) tug = { id: s.dataset.toy, x: e.clientX, y: e.clientY, on: false }; if (e.target.closest('[data-swipe]')) swipe = e.clientX;
});
document.addEventListener('pointermove', e => { if (drag && $('[data-sl]', app)) at(e); if (tug && window.STAGE && (tug.on || Math.hypot(e.clientX - tug.x, e.clientY - tug.y) > 9)) { tug.on = pulled = true; STAGE.pull(tug.id, e.clientX, e.clientY); } });
for (const x of ['pointerup', 'pointercancel']) document.addEventListener(x, e => {
  drag = false; if (tug && tug.on) { STAGE.pull(tug.id); play('step'); } tug = null; const s = swipe; swipe = null;
  if (s != null && Math.abs(e.clientX - s) > 45 && x === 'pointerup') { const v = curView(); if (!boss(v)) return; pulled = true; A.step(e.clientX < s ? 1 : -1); render(); }
});

// ---------- the window ----------
// A keyboard takes height away from the page, never width. So the layout follows from the full height of the page, which is the height without the keyboard, and the keyboard only decides how much of it can be seen.
// Only the part with the text field makes way for the keyboard. While you type in the chat, the chat moves up and the game behind it stays exactly as it was. While you type in the game, the game gets the room, and the chat steps aside if there is not enough for both.
const vv = window.visualViewport, back_ = $('#stage'), PAGE = { w: 0, h: 0, full: 0, rest: 0, kb: false, by: null, gw: 0, gh: 0, sh: 0, top: 0 }, field_ = e => !!e && ['INPUT', 'TEXTAREA'].includes(e.tagName), typing = () => field_(document.activeElement);
const lying = low => PAGE.w > PAGE.full && PAGE.full < low, talkH = h => Math.round(Math.min(300, h * .4)); // lying: the phone is on its side, or the window is that low
function fit() {
  const root = document.documentElement, set = (k, n) => root.style.setProperty(k, n + 'px'), w = root.clientWidth, h = Math.round(vv ? vv.height * vv.scale : innerHeight), other = w !== PAGE.w, l = $('.talk', panel), was = l ? l.clientHeight : 0, low = !!l && l.scrollTop + was > l.scrollHeight - 48;
  if (other) PAGE.full = typing() && PAGE.w ? Math.max(h, PAGE.w * .8) : h; else if (h > PAGE.full || (h < PAGE.h && !typing())) PAGE.full = h; // turned while typing: the two sides of the screen swap
  const shut = PAGE.kb && PAGE.by === app; PAGE.w = w; PAGE.h = h; PAGE.kb = h < PAGE.full * .78; if (!PAGE.kb) PAGE.rest = h; else if (other) PAGE.rest = Math.round(PAGE.full);
  const open = !panel.hidden, side = open && lying(620), own = PAGE.kb && PAGE.by === app, up = PAGE.kb && open && PAGE.by === panel, all = own ? h : PAGE.rest, y = vv && (PAGE.kb || vv.scale < 1.01) ? vv.offsetTop : 0, rest = !open || side ? 0 : own ? (h < 450 ? 0 : Math.min(210, h - 330)) : talkH(all);
  TALK.w = side ? Math.round(Math.min(300, w * .34)) : 0; TALK.h = up && !side ? Math.round(Math.min(rest, Math.max(h * .62, Math.min(h, 200)))) : rest; PAGE.gw = w - TALK.w; PAGE.gh = all - rest;
  set('--vh', PAGE.gh); set('--u', all / 100); set('--ch', TALK.h); set('--ct', (up ? h : all) - TALK.h); set('--cw', TALK.w); set('--full', up || own ? h : all); set('--seen', h); set('--vy', y); set('--kb', Math.max(0, innerHeight - h - y));
  for (const [k, on] of [['kb', own], ['lift', up], ['tiny', up && (TALK.h || h) < 190], ['talking', open && !!(rest || side)], ['aside', open && !rest && !side], ['sidechat', side], ...[700, 690, 620, 335].map(n => ['h' + n, all <= n])]) root.classList.toggle(k, on);
  back_.style.height = PAGE.kb && PAGE.sh ? PAGE.sh + 'px' : ''; if (!PAGE.kb) PAGE.sh = back_.clientHeight; if (l) l.scrollTop = low ? l.scrollHeight : l.scrollTop + was - l.clientHeight; // the wall behind does not move, and the same message stays above the field
  const m = $('.main', app), f = document.activeElement; if (m && own && m.contains(f) && field_(f)) { const a = f.getBoundingClientRect(), b = m.getBoundingClientRect(); m.scrollTop += Math.max(0, a.bottom + 6 - b.bottom) - Math.max(0, b.top + 6 - a.top); } else if (m && shut && !PAGE.kb) m.scrollTop = PAGE.top; // the field you type in is always in sight
  turnPage(); tidy_(); if (winNow()) place(); if (window.STAGE) STAGE.sync();
}
if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); } addEventListener('resize', () => { fit(); clearTimeout(fit.t); fit.t = setTimeout(() => { last = ''; render(); }, 160); }); fit();
document.addEventListener('focusin', e => { if (field_(e.target)) { PAGE.by = [panel, sheet].find(x => x.contains(e.target)) || app; if (!PAGE.kb) PAGE.top = ($('.main', app) || PAGE).scrollTop || 0; fit(); } });
document.addEventListener('focusout', () => { clearTimeout(PAGE.t); PAGE.t = setTimeout(() => { if (typing()) return; PAGE.full = PAGE.h; scrollTo(0, 0); fit(); }, 1200); }); // nobody types any more, so what can be seen now is the full height
let away = 0, lock = null;
const stayOn = async () => { try { if (navigator.wakeLock && (!lock || lock.released)) lock = await navigator.wakeLock.request('screen'); } catch (e) { } };
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { away = now(); if (L) saveLocal(); return; }
  if (NET.want && NET.want.t === 'back') { if (now() - away > 4000 || !NET.ws || NET.ws.readyState > 1) connect(NET.want); stayOn(); }
});
addEventListener('pagehide', () => { if (L) saveLocal(); });
setInterval(() => { if (NET.ws && NET.ws.readyState === 1) NET.ws.send('{"t":"hi"}'); }, 60000);
setInterval(() => { if (U.mode === 'local' && L) { if (sheet.hidden && K.tick(L.s, now())) { saveLocal(); render(); } else if (L.s.R && L.s.R.plan && L.s.phase === 'draw') inkSync(K.view(L.s, U.actor, now())); } fuse(); }, 200);
// The stage loads after the page. From then on it draws everything that hangs.
addEventListener('stage', () => {
  const S = window.STAGE, s = document.createElement('style'); s.textContent = S.pictures.map((u, i) => `.p${i}{background-image:url(${u})}`).join(''); document.head.append(s); document.documentElement.classList.add('lit'); document.documentElement.classList.remove('flat');
  S.onknot = i => play('knot', i); S.onland = () => { play('land'); buzz(25); }; S.onwin = () => { play('win'); buzz([30, 60, 90]); }; S.onbump = k => { play('bump', k); if (k > .12) buzz(Math.round(4 + k * 10)); }; if (INK.r) redraw(); render();
});
// No 3D on this phone, or it did not arrive: show the simple look instead.
const plainLook = () => { if (!window.STAGE) document.documentElement.classList.add('flat'); };
if (!document.createElement('canvas').getContext('webgl2')) plainLook(); else setTimeout(plainLook, 7000);

if (!mem.get('kg_me')) mem.set('kg_me', { av: Math.floor(Math.random() * K.AVATARS) }); // the animal on the title is yours
const link = new URLSearchParams(location.search).get('room'); let was = ''; try { was = sessionStorage.getItem('kg_in'); } catch (e) { }
if (was === 'one' && !link && mem.get('kg_game')) A.cont(); render();
if (ONLINE) {
  const s = document.createElement('script'); s.src = 'qrcode.js'; s.onload = () => { last = ''; render(); }; document.head.append(s);
  const r = mem.get('kg_room'); if (link) { history.replaceState(null, '', location.pathname); if (r && r.code === link.toUpperCase()) A.rejoin(); else enter('join', link.toUpperCase().slice(0, 4)); }
  else if (was === 'room' && r) A.rejoin();
}
