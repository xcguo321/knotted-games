// ---------- screens ----------
const seg = () => `<div class="seg" role="group" aria-label="Language"><button data-a="lang" data-v="en" class="${li() ? '' : 'on'}" aria-pressed="${!li()}">EN</button><button data-a="lang" data-v="zh" class="${li() ? 'on' : ''}" aria-pressed="${!!li()}">中文</button></div>`;
const btn = (a, label, cls = '', extra = '') => `<button class="btn ${cls}" data-a="${a}" ${extra}>${label}</button>`;
const nm = (v, id) => { const p = v.players.find(x => x.id === id); return p ? esc(p.name) : ''; };
const pl = (v, id) => v.players.find(x => x.id === id) || { av: 0, name: '' };

function home() {
  const n = innerWidth < 520 ? 5 : 9, room = Math.max(90, innerHeight - (ONLINE ? 560 : innerWidth < 520 ? 470 : 510) - (li() ? 0 : 20)), drop = [.42, .95, .2, .75, .5, 1, .3, .8, .55], sc = [7, 3, 11, 6, 8, 2, 12, 6, 9], g = mem.get('kg_game'), r = ONLINE && mem.get('kg_room');
  return `<section class="home" style="display:contents"><div class="top">${seg()}<button class="ico" data-a="mute" aria-label="${t('sound')}">${ico(U.mute ? 'mute' : 'snd')}</button></div>
    <h1 class="mark disp ${li() ? 'zh' : ''}">${li() ? '结绳派对' : '<b>KNOTTED</b><b>GAMES</b>'}</h1><div class="beam"></div>
    <div class="home" style="flex:1;display:flex"><div class="cords">${sc.slice(0, n).map((s, i) => cord({ av: i, score: s }, room * drop[i], 4.3)).join('')}</div></div>
    <div class="col" style="flex:none"><div class="acts">
    ${r ? btn('rejoin', t('rejoin', { c: esc(r.code) })) : ''}${g && g.s && now() - g.at < 2e7 ? btn('cont', t('cont')) : ''}
    ${ONLINE ? btn('host', t('host'), r ? 'alt' : '') + btn('join', t('joinb'), 'alt') + btn('one', t('one'), 'alt') + `<div class="nudge"><button class="quiet" data-a="bots">${t('bots')}</button><button class="quiet" data-a="tv">${t('tvb')}</button></div>` : btn('one', t('one')) + btn('bots', t('bots'), 'alt')}
    <p class="old">${t('old')}</p></div></div></section>`;
}

function lobby(v) {
  const boss = U.mode !== 'net' || v.me === v.lead, room = U.mode !== 'local', s = v.set, passing = v.local && v.players.filter(p => !p.bot).length > 1;
  const who = `<div class="who">${v.players.map(p => `<button class="pl ${p.on ? '' : 'off'}" data-a="edit" data-v="${p.id}">${av(p.av, 3.4)}<span>${esc(p.name)}</span>${s.teams ? `<i class="flag t${p.team}"></i>` : p.bot ? `<small>${t('bot')}</small>` : ''}</button>`).join('')}${boss && v.players.length < K.MAX ? `<button class="pl" data-a="add"><i class="plus" style="font-style:normal">+</i><span>${t('add')}</span></button>` : ''}</div>${U.mode === 'local' ? `<p class="hint" style="margin:-.5rem 0 .7rem">${t('tapname')}</p>` : ''}`;
  const chips = (k, list, cur, f) => list.map(x => `<button class="chip ${x === cur ? 'on' : ''}" data-a="set" data-k="${k}" data-v='${JSON.stringify(x)}' aria-pressed="${x === cur}">${f(x)}</button>`).join('');
  const games = Object.keys(K.GAMES).filter(g => boss || g === s.game).map(g => {
    const on = g === s.game, no = g === 'math' && passing, [gc, gt] = GC[g];
    return `<div class="gm ${on ? 'on' : ''} ${no ? 'no' : ''}" style="--gc:${gc};--gt:${gt}"><button data-a="set" data-k="game" data-v='"${g}"' aria-pressed="${on}"><i style="color:${on ? INK : gt}">${ico(g, 1.7)}</i><span><b>${t('g_' + g)}</b><small>${t(no ? 'solo' : 'd_' + g)}</small></span></button>
    ${on ? `<div class="more"><ol>${T[g === 'untangle' && passing ? 'r_untangle_pass' : 'r_' + g][li()].map(x => `<li>${x}</li>`).join('')}</ol>${boss ? `<div class="opt"><span>${t(g === 'untangle' ? 'cases' : 'rounds')}</span>${chips('rounds', K.GAMES[g].rounds, s.rounds, x => x)}</div>
    <div class="opt"><span>${t('timer')}</span>${chips('timer', K.TIMERS, s.timer, x => x ? t('sec', { n: x }) : t('off'))}</div>
    ${g === 'bet' || g === 'closest' ? `<div class="opt"><span>${t('topic')}</span><button class="chip" data-a="topic">${s.topic === 'all' ? t('all') : tr(C.topics[s.topic])} ▾</button></div>` : ''}
    <div class="opt"><span>${t('teams')}</span>${chips('teams', [false, true], s.teams, x => t(x ? 'two' : 'solo_'))}</div>` : ''}</div>` : ''}</div>`;
  }).join('');
  const code = room ? `<div class="code"><div><p class="say" style="text-align:left">${t('codew')}</p><b class="disp">${v.code}</b></div>${qr(v.code)}</div>${btn('invite', t('invite'), 'alt', 'style="margin-bottom:1rem"')}` : '';
  const need = K.GAMES[s.game].min, few = v.players.filter(p => p.on || p.bot).length < need, blocked = s.game === 'math' && passing;
  const foot = `<div class="foot">${boss ? (few ? `<p class="note">${t('few', { n: need })}</p>` : '') + btn('start', t('start'), '', few || blocked ? 'disabled' : '') : `<p class="note">${t('wait_start', { n: nm(v, v.lead) })}</p>`}</div>`;
  const top = `<div class="bar"><button class="ico" data-a="menu" aria-label="${t('menu')}">${ico('menu')}</button><span class="sp"></span>${seg()}</div>`;
  if (U.mode === 'tv') return `<div class="col">${top}<div class="two main"><div class="tvcode"><p class="say">${t('codew')}</p><b class="disp">${v.code}</b>${qr(v.code)}<p class="say">${t('scan', { u: esc(location.host) })}</p></div>
    <div>${who}<div class="card"><div class="tabs">${Object.keys(K.GAMES).map(g => `<button data-a="set" data-k="game" data-v='"${g}"' aria-label="${t('g_' + g)}" aria-pressed="${g === s.game}" class="${g === s.game ? 'on' : ''}" style="background:${GC[g][0]};color:${GC[g][1]}">${ico(g, 1.7)}</button>`).join('')}</div><h2 class="disp" style="font-size:1.9rem">${t('g_' + s.game)}</h2><ol style="margin:.4rem 0 0;padding-left:1.3rem">${T['r_' + s.game][li()].map(x => `<li>${x}</li>`).join('')}</ol></div></div></div>${foot}</div>`;
  return `<div class="col">${top}${code}${who}<div class="games">${games}</div>${foot}</div>`;
}
const joinURL = c => location.origin + '/?room=' + c;
function qr(c) { if (!window.qrcode) return ''; const q = window.qrcode(0, 'M'); q.addData(joinURL(c)); q.make(); return q.createSvgTag({ cellSize: 4, margin: 8, scalable: true }); }

const bar = v => `<div class="bar"><button class="ico" data-a="menu" aria-label="${t('menu')}">${ico('menu')}</button><span>${t('g_' + v.set.game)}</span><span class="sp"></span>${v.code ? `<span>${v.code}</span>` : ''}<span>${t('of', { a: v.n, b: v.set.rounds })}</span></div>${v.span ? '<div class="fuse"><i data-fuse></i></div>' : ''}`;
const qcard = (v, extra = '') => { const c = v.R.card; return `<div class="card"><p class="kick">${tr(C.topics[c.t])}</p><h2 class="q">${tr(c.q)}${U.mode === 'tv' ? `<small>${c.q[1 - li()]}</small>` : ''}</h2>${extra}</div>`; };
const page = (v, main, foot = '') => `<div class="col">${bar(v)}<div class="main">${main}</div>${foot ? `<div class="foot">${foot}</div>` : ''}</div>`;
const duo = (a, b) => U.mode === 'tv' && b ? `<div class="two"><div class="main" style="padding:0">${a}</div><div>${b}</div></div>` : a + b;
const boss = v => U.mode !== 'net' || v.me === v.lead;
const nextBtn = (v, k = 'next') => boss(v) ? btn('next', v.n >= v.set.rounds && k !== 'nextclue' ? t('results') : t(k)) : `<p class="note">${t('waiting')} ${nm(v, v.lead)}</p>`;
function waits(v, all) {
  const ids = all || v.players.filter(p => p.bot || p.on).map(p => p.id);
  return `<div class="card"><p class="say">${t('waiting')}</p><div class="waits" style="padding-top:.5rem">${ids.map(i => { const p = pl(v, i), w = v.pend.includes(i); return `<div class="pl ${w ? '' : 'done'}" style="min-height:0">${av(p.av, 2.8)}<span>${esc(p.name)}</span></div>`; }).join('')}</div></div>`;
}
const reacts = () => U.mode === 'net' ? `<div class="react">${T.rx[li()].map((x, i) => `<button data-a="react" data-v="${i}">${x}</button>`).join('')}</div>` : '';
const waitFoot = v => reacts() + (boss(v) && U.mode !== 'local' ? `<div class="nudge"><button class="quiet" data-a="next">${t('skip')}</button></div>` : '');

function pad(c) {
  const s = U.d.n || '', max = c && c.k === 'y' ? 4 : 9;
  return `<div class="num disp ${s ? '' : 'nil'}" aria-live="polite">${s ? (c && c.k !== 'n' ? withUnit(s, c) : c ? withUnit(+s, c) : s) : '?'}</div><p class="hint">${s ? aid(+s) : c && c.k === 'n' ? t('unit', { u: esc(tr(c.u)) }) : ''}</p>
    <div class="pad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', c && c.k === 'n' ? '000' : '', '0', '⌫'].map(k => k ? `<button data-a="key" data-v="${k}" data-m="${max}" ${k === '⌫' ? 'aria-label="Delete"' : ''}>${k}</button>` : '<span></span>').join('')}</div>`;
}
function slider(v) {
  const n = U.d.p == null ? 50 : U.d.p, x = 6 + n * .88;
  return `<div class="num disp"><span data-pn>${n}</span>%</div><div class="sl" data-sl role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${n}" aria-label="${t('your')}"><svg viewBox="0 0 340 60" preserveAspectRatio="none" style="height:3.6rem"><rect x="4" y="19" width="332" height="16" rx="8" fill="url(#rp)" stroke="${INK}" stroke-width="2.6"/>${[0, 25, 50, 75, 100].map(i => `<path d="M${20.4 + i * 2.992} 39v8" stroke="currentColor" stroke-width="2.6"/>`).join('')}</svg><div class="hand" data-hand style="left:${x}%">${cordHand(pl(v, v.me).av)}</div></div>
  <div class="nudge"><button class="btn sm alt" data-a="nudge" data-v="-1" aria-label="-1">−1</button><button class="btn sm alt" data-a="nudge" data-v="1" aria-label="+1">+1</button></div>`;
}
const cordHand = i => `<svg viewBox="0 0 64 110" style="width:4rem" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"><path d="M32 0V50" stroke-width="8"/><path d="M32 0V50" stroke="${COL[i]}" stroke-width="3.6"/><circle cx="32" cy="7" r="12" fill="none" stroke-width="9"/><circle cx="32" cy="7" r="12" stroke="#F7BC33" stroke-width="4.5"/><g transform="translate(0 44)">${face(i)}</g></svg>`;

function guess(v) {
  const R = v.R, me = v.pend.includes(v.me);
  if (R.steps) {
    const ch = `<div class="card"><p class="kick">${t('solve')}</p><h2 class="disp" style="font-size:2.1rem;line-height:1.3;text-align:center">${R.steps.map((x, i) => i ? `${x[0]}${x[1]}` : x).join(' → ')}</h2></div>`;
    return me ? page(v, ch + pad(null), btn('lockn', t('lock'), '', U.d.n ? '' : 'disabled')) : page(v, ch + (R.mine != null ? `<p class="say">${t('locked')}: ${R.mine}</p>` : '') + waits(v), waitFoot(v));
  }
  if (me) return page(v, qcard(v) + (R.card.k === 'p' ? slider(v) : pad(R.card)), btn('lockn', t('lock'), '', R.card.k === 'p' || U.d.n ? '' : 'disabled'));
  return page(v, qcard(v) + (R.mine != null ? `<p class="say">${t('locked')}: ${plainUnit(R.mine, R.card)}</p>` : '') + waits(v, R.g ? [R.g] : null), waitFoot(v));
}
const said = v => `<div class="row" style="padding:.5rem .8rem">${av(pl(v, v.R.g).av, 3)}<div>${v.R.house ? t('housed') : t('guessed', { n: nm(v, v.R.g) })}</div><b class="disp" style="font-size:1.8rem">${plainUnit(v.R.guess, v.R.card)}</b></div>`;
const BETS = s => s ? [[2, 'muchmore', 'by15', 'up', '▲▲'], [1, 'higher', 'p1', 'up', '▲'], [-1, 'lower', 'p1', 'dn', '▼'], [-2, 'muchless', 'by15b', 'dn', '▼▼']] : [[1, 'more', 'p1', 'up', '▲'], [0, 'same', 'p3', 'eq', '='], [-1, 'less', 'p1', 'dn', '▼']];
const betName = (b, s) => t(BETS(s).find(x => x[0] === b)[1]);
function bet(v) {
  const sv = v.set.game === 'survey', c = v.R.card, top = qcard(v) + said(v);
  if (v.pend.includes(v.me)) return page(v, top + `<p class="say low">${t('realis')}</p><div class="big">${BETS(sv).map(b => `<button class="${b[3]}" data-a="bet" data-v="${b[0]}"><span style="width:2rem;text-align:center">${b[4]}</span><span>${t(b[1])}<small>${t(b[2])}${b[0] === 0 ? (li() ? '，' : '. ') + (c.tol ? t('spotw', { n: cnum(c.tol, 'n') }) : t('exactw')) : ''}</small></span></button>`).join('')}</div>`);
  return page(v, top + (v.R.mine != null ? `<p class="say">${t('locked')}: ${betName(v.R.mine, sv)}</p>` : '') + waits(v, v.players.filter(p => (p.bot || p.on) && p.id !== v.R.g).map(p => p.id)), waitFoot(v));
}
function tableBet(v) {
  const sv = v.set.game === 'survey', d = U.d.tb || {}, hs = v.pend.filter(i => !pl(v, i).bot);
  return page(v, qcard(v) + said(v) + `<p class="say">${t('tablebet')}</p><div class="tb">${hs.map(i => `<div class="row">${av(pl(v, i).av, 2.5)}<div>${nm(v, i)}</div><div class="o">${BETS(sv).map(b => `<button class="chip ${d[i] === b[0] ? 'on' : ''}" data-a="tb" data-w="${i}" data-v="${b[0]}" aria-label="${t(b[1])}">${sv ? b[4] : t(b[1])}</button>`).join('')}</div></div>`).join('')}</div>${sv ? `<p class="hint">${t('by15t')}</p>` : ''}`, btn('tblock', t('lockbets'), '', hs.every(i => d[i] != null) ? '' : 'disabled'));
}
const why = (list) => (list || []).map(([k, n]) => t(k === 'same' ? 'samek' : k, { n })).join(li() ? '，' : ', ');
function rows(v, line) {
  const pts = v.R.pts || {}, sum = i => (pts[i] || []).reduce((a, x) => a + x[1], 0);
  return `<div class="rows late">${v.players.slice().sort((a, b) => sum(b.id) - sum(a.id) || b.score - a.score).map(p => { const n = sum(p.id), w = why(pts[p.id]); return `<div class="row">${av(p.av, 2.5)}<div>${esc(p.name)}<small>${[line(p), w].filter(Boolean).join(li() ? '，' : ', ')}</small></div><div style="flex:none;text-align:right"><strong class="${n ? '' : 'zero'}">+${n}</strong><small>${t('total', { n: p.score })}</small></div></div>`; }).join('')}</div>`;
}
function reveal(v) {
  const R = v.R;
  if (R.steps) return page(v, `<div class="card"><h2 class="disp" style="font-size:1.6rem;line-height:1.5;text-align:center">${R.steps.map((x, i) => i ? `${x[0]}${x[1]} <span style="color:#8b5a22">= ${x[2]}</span>` : x).join(' → ')}</h2><div class="ans disp" data-count="${R.a}" data-k="n">${R.a}</div></div>` + rows(v, p => R.in[p.id] ? `${R.in[p.id].v} (${t('sec', { n: R.in[p.id].s })})` : t('noanswer')), nextBtn(v));
  const c = R.card, marks = Object.keys(R.in).filter(i => !(R.house && i === R.g)).map(i => ({ v: R.in[i], av: pl(v, i).av })), sv = v.set.game === 'survey';
  const chart = `<div class="card">${`<p class="fact" style="font-weight:600;margin-bottom:.7rem">${tr(c.q)}</p>`}${ropeChart(marks, c.a, c)}<div class="ans disp" style="margin-top:.6rem"><span data-count="${c.a}" data-k="${c.k}">${cnum(c.a, c.k)}</span>${c.k === 'p' ? '%' : c.k === 'y' ? (li() ? '年' : '') : `<em>${esc(tr(c.u))}</em>`}</div><p class="fact late" style="margin-top:.6rem">${tr(c.f)}</p></div>`;
  const list = rows(v, p => R.in[p.id] != null && !(R.house && p.id === R.g) ? plainUnit(R.in[p.id], c) : R.bets[p.id] != null ? betName(R.bets[p.id], sv) : t('noanswer'));
  return page(v, duo(chart, list), nextBtn(v));
}
function final(v) {
  const o = v.R.top.o, me = v.pend.includes(v.me), d = U.d.pk || [], q = `<div class="card"><h2 class="q">${tr(v.R.top.q)}${U.mode === 'tv' ? `<small>${v.R.top.q[1 - li()]}</small>` : ''}</h2></div>`, sel = me ? d : v.R.mine || [];
  return page(v, q + `<div class="nine">${o.map((x, i) => me ? `<button class="${sel.includes(i) ? 'on' : ''}" data-a="pk" data-v="${i}" aria-pressed="${sel.includes(i)}">${tr(x[0])}</button>` : `<div class="${sel.includes(i) ? 'on' : ''}">${tr(x[0])}</div>`).join('')}</div>${me ? '' : waits(v)}`, me ? btn('lockpk', d.length < 3 ? t('picked', { n: d.length }) : t('lock'), '', d.length < 3 ? 'disabled' : '') : waitFoot(v));
}
function finalReveal(v) {
  const R = v.R;
  return page(v, duo(`<div class="card"><h2 class="q">${tr(R.top.q)}</h2><p class="fact" style="margin-top:.5rem;text-align:left">${tr(R.top.f)}</p></div><div class="nine">${R.top.o.map((x, i) => `<div class="${x[1] ? 'ok' : 'no'}">${tr(x[0])}<span class="mini">${v.players.filter(p => (R.picks[p.id] || []).includes(i)).map(p => av(p.av, 1.5)).join('')}</span></div>`).join('')}</div>`, rows(v, p => R.picks[p.id] ? '' : t('noanswer'))), nextBtn(v));
}
