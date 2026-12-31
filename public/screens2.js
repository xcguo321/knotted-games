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

const passTo = (v, id) => page(v, `<div class="solo stay" style="height:min(17rem,38vh)">${spot(pl(v, id))}</div><p class="lead">${t('passto')}</p><h2 class="big">${nm(v, id)}</h2><p class="lead">${t('noPeek')}</p>`, btn('iam', t('iam', { n: nm(v, id) }), '', `data-v="${id}"`));

const SCREEN = { lobby, guess, bet, reveal, hunch, clue, debate, vote, slip, caseres };
const SECRET = ['guess', 'hunch', 'clue', 'word'], HANDOFF = {}, AFTER = []; // phases for one person's eyes, screens for passing the phone on that show more than a name, and what happens after every screen

// On a shared phone, decide whose turn it is to hold it.
function localView() {
  const s = L.s, hs = K.humans(s), see = id => { const v = K.view(s, id, now()); end = v.span ? performance.now() + v.left : 0; return v; }; U.actor = null;
  if (hs.length === 1) { U.actor = hs[0].id; const v = see(hs[0].id); return [v, SCREEN[s.phase](v), hs[0].id]; }
  const pend = K.pending(s).filter(i => hs.some(h => h.id === i));
  if (s.phase === 'bet' && pend.length) { const v = see(null); return [v, tableBet(v), 'table']; }
  if (['stone', 'ctap', 'tjudge'].includes(s.phase)) { U.actor = pend[0] || null; const v = see(U.actor); return [v, SCREEN[s.phase](v), '']; } // everyone can see the board, so the phone is not passed around
  if (s.phase === 'draw') { const v = see(s.R.artist); return [v, SCREEN.draw(v), '']; }
  if (SECRET.includes(s.phase) && pend.length) {
    if (pend.includes(U.who)) { U.actor = U.who; const v = see(U.who); return [v, SCREEN[s.phase](v), U.who]; }
    const v = see(null); return [v, (HANDOFF[s.phase] || passTo)(v, pend[0]), 'pass' + pend[0]];
  }
  const v = see(null); return [v, SCREEN[s.phase](v), ''];
}

// ---------- putting a screen on the stage ----------
// The wool of every game. The blanket behind the game and its patch on the shelf have the same color.
const TINT = { home: '#F9D8B8', draw: '#FAE4AC', relay: '#F9D3C4', rank: '#BFE0D8', punch: '#FFCDA6', plot: '#F3C8D6', legit: '#CDDFF1', poker: '#C5DCB8', hue: '#F4E9D8', race: '#FBD48C', gomoku: '#D8E1B4', mid: '#F8CDBD', bet: '#F6C5B5', closest: '#C6DAE8', survey: '#CFDEBC', untangle: '#F7D798', math: '#E0D0E8' };
const LIGHT = { home: [1, .2], lobby: [1, .26], pass: [.94, .16], over: [1.06, .2], reveal: [1.03, .22], caseres: [1.03, .22] }; // how bright it is, and how high the window light falls
const SAME = { drawn: 'draw', five: 'stone', raced: 'race', showdown: 'bets', cshow: 'ctap', rtalk: 'rplace', rflip: 'rplace', pshow: 'pduel' };
const PART = { survey: R => R.try, punch: R => R.i, plot: R => R.q.id, legit: R => R.q[0] + (R.now || '') }; // what makes a new page within the same round // these follow in the same scene, so the board stays where it is
function make() {
  let v = null, html, who = ''; if (U.mode === 'home') html = home(); else if (U.mode === 'local') [v, html, who] = localView(); else { v = U.v; if (!v) return null; html = SCREEN[v.phase](v); }
  const ph = v ? v.phase : 'home', scene = SAME[ph] || ph, key = v ? [U.mode, scene, scene === 'race' ? '' : v.n, v.R && (PART[v.set.game] ? PART[v.set.game](v.R) : v.R.clue), v.games, ['draw', 'stone', 'ctap'].includes(scene) ? '' : who].join() : 'home'; return [v, html, who, ph, scene, key];
}
function render() {
  turnPage(); let m = make(); if (!m) return; if (m[5] !== lastKey && Object.keys(U.d).length) { U.d = {}; m = make(); } // a half-finished answer never slips into the next question
  const [v, html, who, ph, , key] = m, root = document.documentElement, mood = !v || ['standing', 'champion'].includes(ph) ? 'home' : v.set.game;
  root.lang = li() ? 'zh' : 'en'; root.classList.toggle('tv', U.mode === 'tv'); root.style.setProperty('--gel', TINT[mood]); inkSync(v); raceSync(v); stoneSync(v); pokerSync(v); hueSync(v); feelSync(v);
  if (html !== last) {
    last = html; const fresh = key !== lastKey, box = document.createElement('div'); box.innerHTML = html;
    if (fresh) {
      if (app.firstChild) { const g = document.createElement('div'); g.className = 'ghost'; g.append(...app.childNodes); g.querySelectorAll('[data-a],input').forEach(e => { e.removeAttribute('data-a'); e.tabIndex = -1; }); document.body.append(g); setTimeout(() => g.remove(), 240); }
      app.append(box.firstElementChild); const enter_ = () => { root.classList.remove('intro'); app.firstChild.classList.add('in'); clearTimeout(render.t); render.t = setTimeout(() => { const e = $('.in', app); if (e) e.classList.remove('in'); }, 2900); if (window.STAGE) STAGE.sync(); };
      if (hear(v, ph, who)) { root.classList.add('intro'); clearTimeout(render.i); render.i = setTimeout(enter_, 1550); } else enter_(); if (ph === 'reveal') countUp();
    } else { const n = box.firstElementChild, o = app.firstElementChild; if (o.classList.contains('in')) n.classList.add('in'); morph(o, n); }
    lastKey = key;
  }
  yarn(v); fuse(); quiltSync(v); artSync(v); fitBoard(v); for (const f of AFTER) f(v, ph, who); if (window.STAGE) { const l = LIGHT[who.startsWith('pass') ? 'pass' : ph] || [1, .24]; STAGE.mood(mood, l[0], [0, l[1]]); STAGE.sync(); }
}
// The right sound for a new screen, and the name of the game before its first round. NEWS: other moments that get a title of their own.
let lastPhase = ''; const NEWS = {};
function hear(v, ph, who) {
  const from = lastPhase; lastPhase = ph; if (!v || !from) return;
  const idle = x => ['lobby', 'over', 'standing', 'champion'].includes(x), g = v.set.game, card = v.n === 1 && idle(from) && !idle(ph) ? [t('g_' + g), g === 'race' && v.set.mode !== 'classic' ? t('m_' + v.set.mode) + (li() ? '：' : ': ') + t('d_race_' + v.set.mode) : t('d_' + g)] : NEWS[ph] && from !== ph ? NEWS[ph](v, from) : null;
  if (card) { const c = $('#card'); c.innerHTML = `<b>${card[0]}</b><span>${card[1]}</span>`; c.classList.remove('go'); void c.offsetWidth; c.classList.add('go'); play('card'); buzz(30); setTimeout(() => c.classList.remove('go'), 2100); return true; }
  if (['over', 'champion'].includes(ph) && !window.STAGE) play('win'); if (ph === 'reveal' || ph === 'wshow') play(ph === 'reveal' && v.R.steps ? 'land' : 'rise'); else if (ph === 'standing' || ph === 'voted') play('land'); else if (['bets', 'race'].includes(ph) && !who.startsWith('pass')) return; else if (ph === 'caseres') play('sus'); else if (['debate', 'stalk', 'smiss', 'sres'].includes(ph)) play('sus'); else if (['tshow', 'tjudge'].includes(ph)) play('land'); else if (['scue', 'lshow'].includes(ph)) return; else if (who.startsWith('pass') || (v.me && v.pend.includes(v.me) && ph !== 'draw')) play('pass'); else if (!['over', 'champion'].includes(ph)) play('swish');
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
  const s = Math.ceil(ms / 1000); if (ms > 0 && s <= 5 && s !== beat && v.phase !== 'showdown') { play('tick'); if (s <= 3) buzz(8); } beat = s;
  if (ms < 500 && ms > -650 && U.mode !== 'tv') { // time is up: what you had chosen still counts. A token in Color Clues is different: only its button places it
    const say = (v.phase === 'link' && $('#say', app)) || $('[data-auto]', app), b = say && say.value.trim() ? 'form' : U.d.bv ? 'sendvotes' : U.d.full ? 'handin' : U.d.p != null ? $('[data-a=lockslide]', app) ? 'lockslide' : 'lockn' : '', me = U.mode === 'local' ? U.actor : v.me; if (!b || !(b === 'lockn' || ms < 150) || !K_pend(v).includes(me)) return;
    if (b === 'form') say.form.requestSubmit(); else if ($(`[data-a=${b}]`, app)) { A[b](); render(); }
  }
}
// Sounds and small shakes for whatever happens on the color board.
const HUE = { n: -1, turn: null };
function hueSync(v) {
  if (!v || !['cclue', 'ctap', 'cshow'].includes(v.phase)) { HUE.n = -1; HUE.turn = null; return; } const R = v.R, n = R.tok.length, my = v.phase === 'ctap' && R.turn === v.me && !!v.me && !v.pass; if (HUE.n >= 0 && n > HUE.n) { play('stone', 1); buzz(10); }
  if (v.phase === 'cshow' && HUE.ph && HUE.ph !== 'cshow') setTimeout(() => { play('land'); buzz(25); if (R.tok.some(k => k.n === 3) && window.STAGE) STAGE.burst(); }, 1900); if (my && HUE.turn !== R.turn) { setTimeout(() => play('pass'), 220); buzz(30); } HUE.n = n; HUE.turn = R.turn; HUE.ph = v.phase;
}
// Your own points: a small sound whenever they go up in the middle of a round.
const SCORE = { id: null, n: 0 };
function feelSync(v) { const me = v && v.me && v.players.find(p => p.id === v.me), n = me ? me.score : 0; if (me && SCORE.id === v.me && n > SCORE.n && ['draw', 'race', 'raced', 'reveal', 'cshow', 'wshow', 'pshow', 'tshow', 'lshow', 'sres'].includes(v.phase)) setTimeout(() => { play('point'); buzz(8); }, v.phase === 'draw' ? 260 : 700); SCORE.id = me ? v.me : null; SCORE.n = n; }
// The dots of the brush sizes show the real size on this screen, so they need to know how wide the board is.
function fitBoard(v) { const b = $('.board', app), w = b ? b.offsetWidth : 0; if (b && INK.r && !window.STAGE) plainBoard.end(); // the simple look paints its board again when the frame around it is new
  if (b && Math.abs(w - INK.px) > 3) { INK.px = w; if (INK.mine) { last = ''; render(); } } if (v && v.phase === 'rshow') { const m = $('.main', app), n = v.n + '.' + v.R.links.length; if (m && m.dataset.n !== n) { m.dataset.n = n; const go = () => m.scrollTo({ top: m.scrollHeight, behavior: 'smooth' }); go(); setTimeout(go, 350); } } }
// The page can be turned on its side by hand, for phones that do not turn by themselves.
function turnPage() {
  const v = U.mode === 'local' ? L && L.s : U.v, c = document.documentElement.classList, flat_ = innerWidth > innerHeight && innerHeight < 520 && innerWidth > Math.min(screen.width, screen.height) * 1.2 && U.mode !== 'tv'; if (U.side && (!v || flat_ || v.set.game !== 'hue')) U.side = false; // an open keyboard also makes the window low, so the width decides
  const on = !!U.side && ['ctap', 'cshow'].includes(v.phase) && sheet.hidden && !TALK.open;
  c.toggle('turned', on); c.toggle('wide', on || flat_); const s = document.documentElement.style, h = vv ? vv.height : innerHeight; s.setProperty('--aw', (on ? h : innerWidth - TALK.w) + 'px'); s.setProperty('--ah', (on ? innerWidth : h - TALK.h) + 'px');
}
function toast(m, a) {
  const stays = m === t('waking') || m === t('lost'), same = a == null && [...toastBox.children].find(e => e.textContent === m); if (same) { if (stays) return; same.remove(); } // never the same message twice
  if (a == null) toastBox.querySelectorAll('.stays').forEach(e => e.remove()); const e = document.createElement('div'); e.innerHTML = a != null ? pic(a, 2.4) : ''; e.append(m); toastBox.append(e); while (toastBox.children.length > 3) toastBox.firstChild.remove();
  if (!stays) return void setTimeout(() => e.remove(), 2700); e.className = 'stays'; const k = setInterval(() => { if (NET.want && !NET.in) return; clearInterval(k); e.remove(); }, 200); // as long as the phone is trying to connect
}
