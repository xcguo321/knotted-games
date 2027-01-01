// ---------- shared parts ----------
const btn = (a, label, cls = '', extra = '') => `<button class="btn ${cls}" data-a="${a}" ${extra}>${label}</button>`;
const txt = (a, label, extra = '') => `<button class="txt" data-a="${a}" ${extra}>${label}</button>`;
const ib = (a, icon, label, extra = '') => `<button class="ib" data-a="${a}" ${extra} aria-label="${label}">${ico(icon, 1.6)}</button>`;
const pl = (v, id) => v.players.find(x => x.id === id) || crewAs(v, id) || { av: 0, name: '' };
const nm = (v, id) => esc(pl(v, id).name);
const boss = v => U.mode !== 'net' || v.me === v.lead;
const here = v => v.players.filter(p => (p.bot || p.on) && !p.sit);
const sharing = v => v.local && v.players.filter(p => !p.bot).length > 1;
const spot = (p, more = '') => `<i class="spot" data-toy="${p.id}" data-av="${p.av}" ${more}></i>`;
const step_ = v => v.phase === 'draw' ? '' : v.phase === 'standing' ? t('of', { a: v.tour.res.length, b: v.tour.ev.length }) : v.set.game === 'race' ? v.R && v.R.mode === 'sudden' ? t('left_', { n: v.R.alive.length }) : t('firstto', { n: v.set.rounds }) : v.set.game === 'guandan' ? t('handg', { n: v.n }) : v.set.rounds > 98 ? t('handn', { n: v.n }) : v.set.game === 'gomoku' && v.set.rounds === 1 ? '' : t('of', { a: v.n, b: v.total || v.set.rounds });
const bar = (v, mid = '') => `<header class="bar">${ib('menu', 'menu', t('menu'))}${chatBtn()}<div class="mid">${mid}</div>${v.phase === 'draw' ? eyeBtn() : `<span class="step">${step_(v)}</span>`}${v.span ? `<div class="fuse ${['raced', 'showdown', 'gend', 'smiss', 'pshow'].includes(v.phase) ? 'calm' : ''}" data-keep="${['raced', 'showdown', 'gend', 'smiss', 'pshow'].includes(v.phase) ? 'calm' : 'fuse'}"><i data-fuse></i></div>` : ''}</header>`;
const page = (v, main, foot = '', cls = '', mid = '') => `<div class="col ${cls}">${bar(v, mid)}<div class="main">${main}</div>${foot ? `<div class="foot">${foot}</div>` : ''}</div>`;
const duo = (a, b) => U.mode === 'tv' && b ? `<div class="duo"><div>${a}</div><div>${b}</div></div>` : a + b;
const nextBtn = (v, k = 'next') => boss(v) ? btn('next', v.n >= (v.total || v.set.rounds) && k !== 'nextclue' ? t('results') : t(k)) : `<p class="note">${t('waiting')} ${nm(v, v.lead)}</p>`;
// Everyone we are waiting for is bright. The rest have already answered.
const waits = (v, ids) => `<div class="faces">${(ids || here(v).map(p => p.id)).map(i => `<div class="${v.pend.includes(i) ? '' : 'dim'}">${pic(pl(v, i).av, 3.4)}<span>${nm(v, i)}</span>${v.squads ? `<b ${dye_(crewOf(v, pl(v, i).sq).c)}>${CREWS[crewOf(v, pl(v, i).sq).c][li()]}</b>` : ''}</div>`).join('')}</div>`;
const SHOUTS = g => g === 'bet' ? [0, 6, 1, 2, 3, 4, 5] : g === 'closest' ? [0, 1, 2, 3, 4, 5] : [2, 3, 4, 5]; // Higher, Same and Lower only where somebody bets on them
const waitFoot = v => (U.mode === 'net' ? `<div class="shouts">${SHOUTS(v.set.game).map(i => txt('react', T.rx[li()][i], `data-v="${i}"`)).join('')}</div>` : '') + (boss(v) && U.mode !== 'local' ? txt('next', t('skip')) : '');
const wait = (v, top, ids) => page(v, top + `<p class="lead">${t('waiting')}</p>` + waits(v, v.squads ? crewWaits(v) : ids), waitFoot(v));
const twin = () => U.mode === 'tv' || U.both, also = q => twin() ? `<small>${q[1 - li()]}</small>` : ''; // questions in both languages: always on the TV, and on every phone that asks for it
const ask = (q, sm) => `<h2 class="q ${sm ? 'sm' : ''}">${tr(q)}${also(q)}</h2>`;
const seg = (a, list, cur, f, more = '') => `<div class="seg" role="group">${list.map(x => `<button class="${x === cur ? 'on' : ''}" data-a="${a}" ${more} data-v='${JSON.stringify(x)}' aria-pressed="${x === cur}">${f(x)}</button>`).join('')}</div>`;

// ---------- home ----------
function home() {
  const g = mem.get('kg_game'), r = ONLINE && mem.get('kg_room'), saved = g && g.s && now() - g.at < 2e7, me = mem.get('kg_me') || {};
  return `<div class="col home"><header class="bar"><span class="sp"></span>${txt('lang', li() ? 'English' : '中文', `data-v="${li() ? 'en' : 'zh'}"`)}${ib('mute', U.mute ? 'mute' : 'snd', t('sound'))}</header>
    <div class="main"><h1 class="logo" data-logo><span class="sr">Knotted Games</span><b class="${li() ? 'zh' : ''}">${t('party')}</b></h1><button class="hero" data-a="hero" aria-label="${t('animal')}"><i class="spot" data-toy="hero" data-av="${me.av == null ? 0 : me.av}" data-tied></i></button></div>
    <div class="foot">${r ? btn('rejoin', t('rejoin', { c: esc(r.code) })) : ''}${ONLINE ? btn('host', t('host'), r ? 'alt' : '') + btn('join', t('joinb'), 'alt') : btn('one', t('one')) + btn('bots', t('bots'), 'alt')}${ONLINE || saved ? txt('more', t('more_')) : ''}</div></div>`;
}

// ---------- lobby ----------
function hangs(rows, one, big) {
  return `<div class="cast r${rows.length}">${rows.map((r, i) => `<div class="hangs"><div class="rope" data-rope='{"id":"l${i}"}'></div>${r.map(p => one(p, `data-on="l${i}"`)).join('')}</div>`).join('')}</div>`;
}
const inRows = (l, max) => l.length <= max ? [l] : [l.slice(0, Math.ceil(l.length / 2)), l.slice(Math.ceil(l.length / 2))];
const cast = v => hangs(inRows(v.players.concat(boss(v) && v.players.length < K.MAX ? [null] : []), U.mode === 'tv' ? 6 : document.documentElement.classList.contains('wide') ? 7 : 4), (p, on) => p ? `<button class="one ${p.on || p.bot ? '' : 'off'} ${v.teams ? 't' + p.team : ''}" data-a="edit" data-v="${p.id}">${spot(p, on)}<span>${esc(p.name)}</span></button>` : `<button class="one" data-a="add"><i class="spot plus">${ico('plus', 3.4)}</i><span>${t('add')}</span></button>`);
const ORDER = ['draw', 'relay', 'rank', 'survey', 'punch', 'plot', 'legit', 'poker', 'hue', 'race', 'gomoku', 'mid', 'bet', 'closest', 'untangle', 'math'];
// How a game is played, when there is more than one way.
const way = s => s.game === 'race' && s.mode !== 'classic' ? s.mode : s.game === 'bet' && s.deck === 'cards' ? 'cards' : '';
const range = g => { const a = K.GAMES[g].min, b = K.most(g); return t('folks', { n: g === 'guandan' ? 4 : a + (li() ? ' 到 ' : ' to ') + b }); }, noway = (v, g) => (g === 'math' && sharing(v) && 'solo') || (K.GAMES[g].rooms && v.local && 'rooms_') || (g === 'guandan' && sharing(v) && 'rooms_') || ''; // how many can play, and why a game cannot be played on this phone
const picker = v => {
  if (v.plan) return `<div class="pick"><span></span><h2>${t('tour_')}</h2><span></span><p>${v.plan.map(g => t('g_' + g) + (K.FUN.includes(g) ? ` <i>(${t('tourfun')})</i>` : '')).join(li() ? '、' : ', ')}</p>${trail({ ev: v.plan })}${boss(v) ? txt('tour', ico('trophy', 1.3) + t('tourchange')) : ''}</div>`;
  const g = v.set.game, mode = way(v.set) && '_' + way(v.set); return `<div class="pick" data-swipe>${boss(v) ? ib('step', 'left', t('prev_'), 'data-v="-1"') : '<span></span>'}<h2>${t('g_' + g)}</h2>${boss(v) ? ib('step', 'right', t('next_'), 'data-v="1"') : ''}<p>${t(noway(v, g) || 'd_' + g + mode)}</p>${boss(v) ? txt('games', ico('grid', 1.2) + t('allgames', { n: ORDER.length })) : ''}</div>`;
};
const joinURL = c => location.origin + '/?room=' + c;
function qr(c) { if (!window.qrcode) return ''; const q = window.qrcode(0, 'M'); q.addData(joinURL(c)); q.make(); return `<div class="qr">${q.createSvgTag({ cellSize: 4, margin: 10, scalable: true })}</div>`; }
function lobby(v) {
  const g = v.set.game, n = here(v).length, need = v.plan ? 2 : K.GAMES[g].min, most = v.squads ? K.MAX : K.most(g), few = n < need, many = !v.plan && n > most, stop = !v.plan && (v.block || freeSeats(v)), who = v.plan ? cast : v.seat ? seatCast : v.squads ? squadCast : cast, no = !v.plan && noway(v, g), tv = U.mode === 'tv';
  const foot = (stop ? unready(v) : '') + (boss(v) ? btn('start', few ? t(v.plan ? 'tourmin' : 'few', { n: need }) : many ? t('upto', { n: most }) : t(v.plan ? 'tourstart' : 'start'), '', few || many || no || stop ? 'disabled' : '') + (v.plan ? '' : txt('setup', t('setup'))) : stop ? '' : `<p class="note">${t('wait_start', { n: nm(v, v.lead) })}</p>`), top = `<header class="bar">${ib('menu', 'menu', t('menu'))}${chatBtn()}<span class="sp"></span>`;
  if (tv) return `<div class="col">${top}</header><div class="main"><div class="tvlobby"><div class="tvcode"><div class="code"><b>${v.code}</b></div>${qr(v.code)}<p class="lead">${t('scan', { u: esc(location.host) })}</p></div><div>${who(v)}${picker(v)}<div class="foot">${foot}</div></div></div></div></div>`;
  return `<div class="col lobby">${top}${v.code ? `<button class="txt" data-a="invite" style="display:flex;align-items:center;gap:.45rem;color:var(--text);margin-right:-.6rem">${t('send_')}${ico('share', 1.35)}</button>` : txt('lang', li() ? 'English' : '中文', `data-v="${li() ? 'en' : 'zh'}"`)}</header>
    <div class="main">${v.code ? `<button class="code" data-a="code"><b>${v.code}</b><small>${t('invite_')}</small></button>` : `<p class="lead">${t('tapname')}</p>`}${who(v)}${picker(v)}</div><div class="foot">${foot}</div></div>`;
}

// ---------- guessing a number ----------
function pad(c) {
  const s = U.d.n || '', max = c && c.k === 'y' ? 4 : 9;
  return `<div class="num ${s ? '' : 'nil'}" aria-live="polite">${s ? (c && c.k !== 'n' ? withUnit(s, c) : c ? cnum(+s) : s) : '0'}</div><p class="unit">${c && c.k === 'n' ? esc(tr(c.u)) + (aid(+s) ? (li() ? '，' : ', ') + aid(+s) : '') : ''}</p>
    <div class="keys">${['1', '2', '3', '4', '5', '6', '7', '8', '9', c && c.k === 'n' ? '000' : '', '0', '⌫'].map(k => k ? `<button data-a="key" data-v="${k}" data-m="${max}" ${k === '⌫' ? 'aria-label="Delete"' : ''}>${k === '⌫' ? ico('del', 1.8) : k}</button>` : '<span></span>').join('')}</div>`;
}
const pullRope = (v, n, dye) => esc(JSON.stringify({ id: 'p', slide: 1, size: 104, dye, marks: [{ id: v.me, av: pl(v, v.me).av, v: n / 100 }] }));
function slider(v) {
  const n = U.d.p == null ? 50 : U.d.p;
  return `<div class="num"><span data-pn>${n}</span>%</div><div class="pull" data-sl style="--p:${n}" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${n}" aria-label="${t('your')}"><div class="rope" data-rope="${pullRope(v, n)}"></div></div>
    <div class="fine"><button data-a="nudge" data-v="-1" aria-label="-1">−</button><button data-a="nudge" data-v="1" aria-label="+1">+</button></div>`;
}
const op = o => o === '-' ? '−' : o;
function guess(v) {
  const R = v.R, me = v.pend.includes(v.me);
  if (R.steps) {
    const ch = `<p class="lead">${t('solve')}</p><h2 class="chain">${R.steps.map((x, i) => `<span>${i ? op(x[0]) + ' ' + x[1] : x}</span>`).join('')}</h2>`;
    return me ? page(v, ch + pad(null), btn('lockn', t('lock'), '', U.d.n ? '' : 'disabled')) : wait(v, ch + (R.mine != null ? `<p class="say">${t('locked')}: ${R.mine}</p>` : ''));
  }
  if (me) return page(v, capLine(v) + ask(R.card.q) + (R.card.k === 'p' ? slider(v) : pad(R.card)), btn('lockn', t('lock'), '', R.card.k === 'p' || U.d.n ? '' : 'disabled'));
  return wait(v, capLine(v) + ask(R.card.q) + (R.mine != null ? `<p class="say">${t('locked')}: ${plainUnit(R.mine, R.card)}</p>` : ''), R.g ? [R.g] : null);
}

// ---------- betting ----------
const said = v => `<div class="author">${pic(pl(v, v.R.g).av, 4.2)}<div>${v.R.house ? t('housed') : t('guessed', { n: nm(v, v.R.g) })}<b>${plainUnit(v.R.guess, v.R.card)}</b></div></div>`;
const BETS = [[1, 'more', 'up'], [0, 'same', 'eq'], [-1, 'less', 'dn']];
const betName = b => t(BETS.find(x => x[0] === b)[1]);
// With playing cards: the open card, the next one beside it, and above them what came before.
const pair_ = (v, done) => { const d = v.R.deck; return `${d.past.length ? `<div class="past_">${d.past.slice(-9).map(c => card(c)).join('')}</div>` : ''}<div class="next_ stay"><span role="img" aria-label="${t('opencard')}: ${RANK[d.open >> 2]}">${card(d.open)}</span><span role="img" aria-label="${t('nextcard')}${done ? ': ' + RANK[d.next >> 2] : ''}">${done ? card(d.next, 'turned_') : card()}</span></div>`; };
const betTop = (v, sm) => v.R.deck ? pair_(v) : ask(v.R.card.q, sm) + said(v), betNote = R => R.deck ? t('onlyrank') : R.card.tol ? t('spotw', { n: cnum(R.card.tol, 'n') }) : t('exactw'), says_ = R => t(R.deck ? 'nextis' : 'realis');
function bet(v) {
  const R = v.R; if (v.pend.includes(v.me)) return page(v, capLine(v) + betTop(v) + `<p class="say">${says_(R)}</p><div class="opts three_">${BETS.map(b => `<button data-a="bet" data-v="${b[0]}">${ico(b[2], 2)}<b>${t(b[1])}</b><small>${t(b[0] ? 'p1' : R.deck ? 'p5' : 'p3')}</small></button>`).join('')}</div><p class="lead near_">${betNote(R)}</p>`, '', 'betting');
  return wait(v, capLine(v) + betTop(v) + (R.mine != null ? `<p class="say">${t('locked')}: ${betName(R.mine)}</p>` : ''), here(v).filter(p => p.id !== R.g).map(p => p.id));
}
function tableBet(v) {
  const d = U.d.tb || {}, hs = v.pend.filter(i => !pl(v, i).bot);
  return page(v, betTop(v, true) + `<p class="say">${t('tablebet')}</p><div class="rows">${hs.map(i => `<div class="row">${pic(pl(v, i).av, 2.4)}<div>${nm(v, i)}${v.squads ? `<small ${dye_(crewOf(v, pl(v, i).sq).c)}>${crewName(crewOf(v, pl(v, i).sq))}</small>` : ''}</div><div class="seg bets_">${BETS.map(b => `<button class="${d[i] === b[0] ? 'on' : ''}" data-a="tb" data-w="${i}" data-v="${b[0]}" aria-pressed="${d[i] === b[0]}" aria-label="${t(b[1])}">${ico(b[2], 1.3)}<span>${t(b[1])}</span></button>`).join('')}</div></div>`).join('')}</div><p class="lead near_">${betNote(v.R)}</p>`, btn('tblock', t('lockbets'), '', hs.every(i => d[i] != null) ? '' : 'disabled'), 'betting');
}

// ---------- the answer ----------
const why = list => { const m = new Map(); for (const [k, n] of list || []) { const x = t(k === 'same' ? 'samek' : k, { n }); m.set(x, (m.get(x) || 0) + 1); } return [...m].map(([x, n]) => n > 1 ? x + ' ×' + n : x).join(li() ? '，' : ', '); };
function rows(v, line, cls = 'later') {
  const pts = v.R.pts || {}, sum = i => (pts[i] || []).reduce((a, x) => a + x[1], 0);
  return `<div class="rows ${cls}">${sides_(v).slice().sort((a, b) => sum(b.id) - sum(a.id) || b.score - a.score).map(p => { const n = sum(p.id), w = why(pts[p.id]); return `<div class="row">${pic(p.av, 2.5)}<div>${p.ids ? `<b ${dye_(p.c)}>${p.name}</b>` : esc(p.name)}<small>${[p.cap ? nm(v, p.cap) : '', line(p), w].filter(Boolean).join(li() ? '，' : ', ')}</small></div><strong class="${n ? '' : 'nil'}">${n ? '+' + n : p.score}</strong></div>`; }).join('')}</div>`;
}
// Everyone's guess hangs from one rope, and the brass ring slides to the real answer. Places are from 0 to 1.
function hung(marks, ring, dye) {
  const W = Math.min(innerWidth, U.mode === 'tv' ? 1180 : 512) - 60, size = U.mode === 'tv' ? 84 : marks.length > 6 ? 46 : 58, lev = []; let deep = 0;
  marks.map(m => m.v * W).sort((a, b) => a - b).forEach(x => { let l = 0; while (lev[l] != null && x - lev[l] < size * .8) l++; lev[l] = x; deep = Math.max(deep, l); });
  return `<div class="stay" style="position:relative;flex:none;margin:0 calc(var(--pad) * -1);height:${size * (1.75 + deep * .92)}px"><div class="rope" style="top:1.6rem" data-rope="${esc(JSON.stringify({ id: 'r', ring, size, dye, marks }))}"></div></div>`;
}
function measure(marks, ans, c) {
  const vs = marks.map(m => m.v).concat(ans), pc = c.k === 'p'; let lo = pc ? 0 : Math.min(...vs), hi = pc ? 100 : Math.max(...vs);
  const log = c.k === 'n' && lo > 0 && hi / lo > 20, room = Math.max(c.k === 'y' ? 24 : Math.max(4, ans * .3), (hi - lo) * 1.12) - (hi - lo); if (log) { lo /= 1.3; hi *= 1.3; } else if (!pc) { lo -= room / 2; hi += room / 2; }
  const f = log ? Math.log : x => x, at = v => Math.round((f(v) - f(lo)) / (f(hi) - f(lo)) * 1000) / 1000;
  return hung(marks.map(m => ({ id: m.id, av: m.av, v: at(m.v) })), at(ans));
}
function reveal(v) {
  const R = v.R;
  if (R.steps) return page(v, duo(`<h2 class="chain" style="font-size:1.35rem">${R.steps.map((x, i) => `<span>${i ? `${op(x[0])} ${x[1]} <i>= ${x[2]}</i>` : x}</span>`).join('')}</h2><div class="ans" data-count="${R.a}" data-k="n">${R.a}</div>`, rows(v, p => R.in[p.id] ? `${R.in[p.id].v} (${t('sec', { n: R.in[p.id].s })})` : t('noanswer'))), nextBtn(v));
  const bet_ = p => R.bets[p.id] != null ? betName(R.bets[p.id]) : t('noanswer');
  if (R.deck) return page(v, duo(pair_(v, true) + `<h2 class="big fell_">${betName(Math.sign((R.deck.next >> 2) - (R.deck.open >> 2)))}</h2>`, rows(v, bet_)), nextBtn(v, 'nextc'), 'stack betting');
  const c = R.card, marks = Object.keys(R.in).filter(i => !(R.house && i === R.g)).map(i => ({ id: i, v: R.in[i], av: pl(v, i).av }));
  const a = ask(c.q, true) + measure(marks, c.a, c) + `<div class="ans"><span data-count="${c.a}" data-k="${c.k}">${cnum(c.a, c.k)}</span>${tail(c) == null ? `<em>${esc(tr(c.u))}</em>` : tail(c)}</div><p class="fact late">${tr(c.f)}</p>`;
  return page(v, duo(a, rows(v, p => R.in[p.id] != null && !(R.house && p.id === R.g) ? plainUnit(R.in[p.id], c) : bet_(p))), nextBtn(v), 'stack');
}
