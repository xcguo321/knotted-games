// ---------- Untangle ----------
const others = v => here(v).filter(p => p.id !== v.me);
const faces = (list, a, more) => `<div class="faces ${list.length < 5 ? 'few' : ''}">${list.map(p => `<button data-a="${a}" data-v="${p.id}">${pic(p.av, 4)}<span>${esc(p.name)}</span>${more ? `<b>${more(p)}</b>` : ''}</button>`).join('')}</div>`;
const role = R => R.faker == null ? '' : `<div class="role"><b>${t(R.faker ? 'fak' : 'det')}</b>${t(R.faker ? 'fakd' : 'detd')}</div>`;
const clueNo = R => `<p class="lead">${t('clue', { a: R.clue, b: R.max })}</p>`;
function hunch(v) {
  const R = v.R; if (!v.pend.includes(v.me)) return wait(v, clueNo(R) + role(R));
  return page(v, role(R) + `<p class="say">${t(R.can ? 'tangle' : R.faker ? 'tangleno' : 'hunch')}</p>` + faces(others(v), 'hunch') + `<p class="lead">${t('sameScreen')}</p>`, btn('hunch', t(R.can ? 'save' : 'nobody'), 'alt'));
}
function clue(v) {
  const R = v.R; if (!v.pend.includes(v.me)) return wait(v, clueNo(R) + (v.me ? role(R) : ''));
  const q = `<p class="lead">${t(R.faker ? 'fak' : 'det')}</p><h2 class="q">${R.faker ? t('fk_' + R.k) : tr(R.q)}</h2>`; // same look for both, so a glance gives nothing away
  const input = R.k === 'yn' ? `<div class="opts"><button data-a="ans" data-v="1" style="justify-content:center">${t('yes')}</button><button data-a="ans" data-v="0" style="justify-content:center">${t('no')}</button></div>` : R.k === 'num' ? `<div class="ten">${[...Array(10)].map((_, i) => `<button data-a="ans" data-v="${i + 1}">${i + 1}</button>`).join('')}</div>`
    : R.k === 'abc' ? `<div class="opts">${[0, 1, 2].map(i => `<button data-a="ans" data-v="${i}"><span style="opacity:.6">${'ABC'[i]}</span><span>${R.o ? tr(R.o[i]) : t('option')}</span></button>`).join('')}</div>` : faces(others(v), 'anspt');
  return page(v, q + input);
}
const ansText = (v, a) => { const R = v.R; if (a === undefined) return '…'; return R.k === 'yn' ? t(a ? 'yes' : 'no') : R.k === 'num' ? a : R.k === 'abc' ? tr(R.o[a]) : pl(v, a).name; };
const wall = (v, act, odd) => `<div class="wall" data-wall>${v.players.filter(p => v.R.ans[p.id] !== undefined).map(p => `<button class="${p.id === odd ? 'odd' : ''}" data-pc="${p.id}" ${act && p.id !== v.me ? `data-a="${act}" data-v="${p.id}"` : 'tabindex="-1" style="cursor:default"'}>${pic(p.av, 2.9)}<span><small>${esc(p.name)}</small><b>${esc(ansText(v, v.R.ans[p.id]))}</b></span></button>`).join('')}<svg class="yarn" data-yarn aria-hidden="true"></svg></div>`;
const debate = v => page(v, duo(ask(v.R.q), wall(v, v.me ? 'yarn' : '')) + `<p class="lead">${t(v.me ? 'yarnhint' : 'passhint')}</p>`, boss(v) ? btn('next', t(v.pass ? 'point' : 'vote')) : '');
function vote(v) {
  if (v.pass) return page(v, `<h2 class="q">${t('pointed')}</h2>` + faces(v.players, 'accuse'), btn('accuse', t('nomaj'), 'alt'));
  if (v.pend.includes(v.me)) return page(v, ask(v.R.q, true) + `<h2 class="q">${t('votew')}</h2>` + faces(others(v), 'vote', p => esc(ansText(v, v.R.ans[p.id]))), btn('vote', t('notsure'), 'alt'));
  return wait(v, duo(ask(v.R.q, true), wall(v)));
}
const slip = v => page(v, duo(`<h2 class="big">${t('slipt')}</h2><p class="lead">${v.R.accused ? t('slipwrong', { n: nm(v, v.R.accused) }) : t('slipno')}</p>` + ask(v.R.q, true), wall(v, '', v.R.accused)), nextBtn(v, 'nextclue'));
function caseres(v) {
  const R = v.R, p = pl(v, R.who), c = R.end === 'caught';
  return page(v, duo(`<div class="solo stay">${spot({ id: 'who', av: p.av }, 'data-win')}</div><h2 class="big">${t(c ? 'gotcha' : 'away', { n: esc(p.name) })}</h2><p class="lead">${t('wasfaker', { n: esc(p.name) })}${R.tangled ? ` ${t('wastangled', { n: nm(v, R.tangled) })} ${tr(R.decoy)}` : ''}</p>`, rows(v, q => v.pass || !R.votes[q.id] ? '' : '→ ' + nm(v, R.votes[q.id]))), nextBtn(v, 'nextcase'));
}

// ---------- the end ----------
function over(v) {
  const ps = v.players.slice().sort((a, b) => b.score - a.score), top = ps[0].score, w = ps.filter(p => p.score === top), tm = v.teams, sep = li() ? '、' : ' & ', chips = v.set.game === 'poker';
  const head = tm ? (tm[0] === tm[1] ? t('tie') : t('teamwin', { n: t(tm[0] > tm[1] ? 'red' : 'blue') })) : (w.length > 1 && w.length === ps.length) || (w.length > 3 && v.set.game !== 'gomoku') || !top ? t('tie') : t('winner', { n: w.map(p => esc(p.name)).join(sep) }).replace(w.length > 1 && !li() ? 'wins' : '#', 'win');
  const best = p => top && (tm ? tm[0] !== tm[1] && p.team === (tm[0] > tm[1] ? 0 : 1) : p.score === top);
  return `<div class="col end"><header class="bar">${ib('menu', 'menu', t('menu'))}<span class="sp"></span>${v.games > 1 ? txt('tonight', t('tonight')) : ''}</header><div class="main"><h1 class="big">${head}</h1>${tm ? `<div class="sides">${[0, 1].map(i => `<div><b>${tm[i]}</b>${t(i ? 'blue' : 'red')}</div>`).join('')}</div>` : ''}
    ${hangs(inRows(ps, U.mode === 'tv' ? 10 : 5), (p, on) => `<div class="one ${best(p) ? 'win' : ''}" style="--d:${top ? Math.round(p.score / top * 100) / 100 : 0}">${spot(p, `${on} data-knots="${chips ? Math.round(p.score / 200) : p.score}" ${best(p) ? 'data-win' : ''}`)}<b>${chips ? amount(p.score) : p.score}</b><span>${esc(p.name)}</span></div>`)}</div>
    <div class="foot">${boss(v) ? btn('start', t('again')) + btn('lobby', t('change'), 'alt') : `<p class="note">${t('wait_start', { n: nm(v, v.lead) })}</p>`}</div></div>`;
}
const passTo = (v, id) => page(v, `<div class="solo stay" style="height:min(17rem,38vh)">${spot(pl(v, id))}</div><p class="lead">${t('passto')}</p><h2 class="big">${nm(v, id)}</h2><p class="lead">${t('noPeek')}</p>`, btn('iam', t('iam', { n: nm(v, id) }), '', `data-v="${id}"`));

const SCREEN = { lobby, guess, bet, final, reveal, finalreveal: finalReveal, hunch, clue, debate, vote, slip, caseres, over };
const SECRET = ['guess', 'final', 'hunch', 'clue', 'word'];

// On a shared phone, decide whose turn it is to hold it.
function localView() {
  const s = L.s, hs = K.humans(s), see = id => { const v = K.view(s, id, now()); end = v.span ? performance.now() + v.left : 0; return v; }; U.actor = null;
  if (hs.length === 1) { U.actor = hs[0].id; const v = see(hs[0].id); return [v, SCREEN[s.phase](v), hs[0].id]; }
  const pend = K.pending(s).filter(i => hs.some(h => h.id === i));
  if (s.phase === 'bet' && pend.length) { const v = see(null); return [v, tableBet(v), 'table']; }
  if (s.phase === 'stone') { U.actor = pend[0] || null; const v = see(U.actor); return [v, SCREEN.stone(v), '']; } // everyone can see the board, so the phone is not passed around
  if (s.phase === 'draw') { const v = see(s.R.artist); return [v, SCREEN.draw(v), '']; }
  if (SECRET.includes(s.phase) && pend.length) {
    if (pend.includes(U.who)) { U.actor = U.who; const v = see(U.who); return [v, SCREEN[s.phase](v), U.who]; }
    const v = see(null); return [v, passTo(v, pend[0]), 'pass' + pend[0]];
  }
  const v = see(null); return [v, SCREEN[s.phase](v), ''];
}

// ---------- putting a screen on the stage ----------
// The wool of every game. The blanket behind the game and its patch on the shelf have the same color.
const TINT = { home: '#F9D8B8', draw: '#FAE4AC', poker: '#C5DCB8', hue: '#F4E9D8', race: '#FBD48C', gomoku: '#D8E1B4', mid: '#F8CDBD', bet: '#F6C5B5', closest: '#C6DAE8', survey: '#CFDEBC', untangle: '#F7D798', math: '#E0D0E8' };
const LIGHT = { home: [1, .2], lobby: [1, .26], pass: [.94, .16], over: [1.06, .2], reveal: [1.03, .22], caseres: [1.03, .22] }; // how bright it is, and how high the window light falls
const SAME = { drawn: 'draw', five: 'stone', raced: 'race', showdown: 'bets' }; // these follow in the same scene, so the board stays where it is
function make() {
  let v = null, html, who = ''; if (U.mode === 'home') html = home(); else if (U.mode === 'local') [v, html, who] = localView(); else { v = U.v; if (!v) return null; html = SCREEN[v.phase](v); }
  const ph = v ? v.phase : 'home', scene = SAME[ph] || ph, key = v ? [U.mode, scene, scene === 'race' ? '' : v.n, v.R && v.R.clue, v.games, ['draw', 'stone'].includes(scene) ? '' : who].join() : 'home'; return [v, html, who, ph, scene, key];
}
function render() {
  turnPage(); let m = make(); if (!m) return; if (m[5] !== lastKey && Object.keys(U.d).length) { U.d = {}; m = make(); } // a half-finished answer never slips into the next question
  const [v, html, who, ph, , key] = m, root = document.documentElement, mood = v ? v.set.game : 'home';
  root.lang = li() ? 'zh' : 'en'; root.classList.toggle('tv', U.mode === 'tv'); root.style.setProperty('--gel', TINT[mood]); inkSync(v); raceSync(v); stoneSync(v); pokerSync(v);
  if (html !== last) {
    last = html; const fresh = key !== lastKey, box = document.createElement('div'); box.innerHTML = html;
    if (fresh) {
      if (app.firstChild) { const g = document.createElement('div'); g.className = 'ghost'; g.append(...app.childNodes); g.querySelectorAll('[data-a],input').forEach(e => { e.removeAttribute('data-a'); e.tabIndex = -1; }); document.body.append(g); setTimeout(() => g.remove(), 240); }
      app.append(box.firstElementChild); const enter_ = () => { root.classList.remove('intro'); app.firstChild.classList.add('in'); clearTimeout(render.t); render.t = setTimeout(() => { const e = $('.in', app); if (e) e.classList.remove('in'); }, 2900); if (window.STAGE) STAGE.sync(); };
      if (hear(v, ph, who)) { root.classList.add('intro'); clearTimeout(render.i); render.i = setTimeout(enter_, 1550); } else enter_(); if (ph === 'reveal') countUp();
    } else { const n = box.firstElementChild, o = app.firstElementChild; if (o.classList.contains('in')) n.classList.add('in'); morph(o, n); }
    lastKey = key;
  }
  yarn(v); fuse(); if (window.STAGE) { const l = LIGHT[who.startsWith('pass') ? 'pass' : ph] || [1, .24]; STAGE.mood(mood, l[0], [0, l[1]]); STAGE.sync(); }
}
// The right sound for a new screen, and the name of the game before its first round.
let lastPhase = '';
function hear(v, ph, who) {
  const from = lastPhase; lastPhase = ph; if (!v || !from) return;
  if (v.n === 1 && ['lobby', 'over'].includes(from) && !['lobby', 'over'].includes(ph)) { const c = $('#card'); c.innerHTML = `<b>${t('g_' + v.set.game)}</b><span>${t('d_' + v.set.game)}</span>`; c.classList.remove('go'); void c.offsetWidth; c.classList.add('go'); play('card'); buzz(30); setTimeout(() => c.classList.remove('go'), 2100); return true; }
  if (ph === 'reveal' || ph === 'wshow') play(ph === 'reveal' && v.R.steps ? 'land' : 'rise'); else if (ph === 'cshow') play('land'); else if (['bets', 'race'].includes(ph) && !who.startsWith('pass')) return; else if (ph === 'caseres') play('sus'); else if (ph === 'finalreveal') play('land'); else if (ph === 'debate') play('sus'); else if (who.startsWith('pass') || (v.me && v.pend.includes(v.me) && ph !== 'draw')) play('pass'); else if (ph !== 'over') play('swish');
}
function countUp() {
  const e = $('[data-count]', app); if (!e || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const a = +e.dataset.count, k = e.dataset.k, from = k === 'y' ? a - 60 : 0, t0 = performance.now(), full = e.textContent;
  const step = n => { const x = Math.max(0, Math.min(1, (n - t0) / 1500)), z = 1 - (1 - x) ** 3; if (!e.isConnected) return; e.textContent = x < 1 ? cnum(Math.round(from + (a - from) * z), k) : full; if (x < 1) requestAnimationFrame(step); else e.classList.add('pop'); }; requestAnimationFrame(step);
}
function yarn(v) {
  const b = $('[data-wall]', app); if (!b || !v || !v.R || !v.R.yarn) return; const at = {}; b.querySelectorAll('[data-pc]').forEach(e => { at[e.dataset.pc] = [e.offsetLeft + e.offsetWidth / 2, e.offsetTop + 8]; });
  const h = Object.entries(v.R.yarn).filter(([a, z]) => at[a] && at[z]).map(([a, z]) => { const [x, y] = at[a], [p, q] = at[z], d = Math.abs(x - p) < 20 ? `M${x} ${y}Q${x - 120} ${(y + q) / 2} ${p} ${q}` : `M${x} ${y}Q${(x + p) / 2} ${Math.max(y, q) + 40} ${p} ${q}`; return `<path d="${d}" fill="none" stroke="#C22A22" stroke-width="5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#F2766A" stroke-width="1.500" stroke-dasharray="5 4"/>`; }).join('');
  const s = $('[data-yarn]', b); if (s.dataset.h !== h) { s.innerHTML = h; s.dataset.h = h; }
}
const K_pend = v => U.mode === 'local' ? K.pending(L.s) : v.pend;
let beat = 0;
function fuse() {
  const f = $('[data-fuse]', app), v = U.mode === 'local' ? L && L.s : U.v; if (!f || !v || !v.span) return; const ms = end - performance.now(); f.style.width = Math.max(0, Math.min(1, ms / v.span)) * 100 + '%'; f.parentNode.classList.toggle('end', ms < 6000);
  const s = Math.ceil(ms / 1000); if (ms > 0 && s <= 5 && s !== beat && v.phase !== 'showdown') play('tick'); beat = s;
  if (ms < 500 && ms > -650 && U.mode !== 'tv') { const b = U.d.at ? 'locktap' : U.d.p != null ? $('[data-a=lockslide]', app) ? 'lockslide' : 'lockn' : '', me = U.mode === 'local' ? U.actor : v.me; if (b && (b === 'lockn' || ms < 150) && $(`[data-a=${b}]`, app) && K_pend(v).includes(me)) { A[b](); render(); } } // time is up: what you had chosen still counts
}
// The page can be turned on its side by hand, for phones that do not turn by themselves.
function turnPage() {
  const v = U.mode === 'local' ? L && L.s : U.v, c = document.documentElement.classList, flat_ = innerWidth > innerHeight && innerHeight < 520 && innerWidth > Math.min(screen.width, screen.height) * 1.2 && U.mode !== 'tv'; if (U.side && (!v || flat_ || v.set.game !== 'hue')) U.side = false; // an open keyboard also makes the window low, so the width decides
  const on = !!U.side && ['ctap', 'cshow'].includes(v.phase) && sheet.hidden && !(U.mode === 'local' && v.phase === 'ctap' && people().length > 1 && !K.pending(L.s).includes(U.who)); // the screen for passing the phone is upright
  c.toggle('turned', on); c.toggle('wide', on || flat_); const s = document.documentElement.style, h = vv ? vv.height : innerHeight; s.setProperty('--aw', (on ? h : innerWidth) + 'px'); s.setProperty('--ah', (on ? innerWidth : h) + 'px');
}
function toast(m, a) {
  const stays = m === t('waking') || m === t('lost'), same = a == null && [...toastBox.children].find(e => e.textContent === m); if (same) { if (stays) return; same.remove(); } // never the same message twice
  if (a == null) toastBox.querySelectorAll('.stays').forEach(e => e.remove()); const e = document.createElement('div'); e.innerHTML = a != null ? pic(a, 2.4) : ''; e.append(m); toastBox.append(e); while (toastBox.children.length > 3) toastBox.firstChild.remove();
  if (!stays) return void setTimeout(() => e.remove(), 2700); e.className = 'stays'; const k = setInterval(() => { if (NET.want && !NET.in) return; clearInterval(k); e.remove(); }, 200); // as long as the phone is trying to connect
}
