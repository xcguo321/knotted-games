// Untangle
const others = v => v.players.filter(p => p.id !== v.me && (p.on || p.bot));
const people4 = (v, a, cur) => `<div class="pickone">${others(v).map(p => `<button data-a="${a}" data-v="${p.id}" class="${cur === p.id ? 'on' : ''}">${av(p.av, 2.6)}<span>${esc(p.name)}</span></button>`).join('')}</div>`;
const role = R => R.faker == null ? '' : `<div class="secret"><b>${t(R.faker ? 'fak' : 'det')}</b>${t(R.faker ? 'fakd' : 'detd')}</div>`;
function hunch(v) {
  const R = v.R; if (!v.pend.includes(v.me)) return page(v, `<h2 class="say">${t('clue', { a: R.clue, b: R.max })}</h2>` + role(R) + waits(v), waitFoot(v));
  return page(v, role(R) + `<p class="say">${t(R.can ? 'tangle' : R.faker ? 'tangleno' : 'hunch')}</p>` + people4(v, 'hunch') + btn('hunch', t(R.can ? 'save' : 'nobody'), 'alt') + `<p class="hint">${t('sameScreen')}</p>`);
}
function clue(v) {
  const R = v.R, h = `<p class="say">${t('clue', { a: R.clue, b: R.max })}</p>`;
  if (!v.pend.includes(v.me)) return page(v, h + (v.me ? role(R) : '') + waits(v), waitFoot(v));
  const q = `<div class="card"><p class="kick">${t(R.faker ? 'fak' : 'det')}</p><h2 class="q">${R.faker ? t('fk_' + R.k) : tr(R.q)}</h2></div>`; // same look for both, so a glance gives nothing away
  const input = R.k === 'yn' ? `<div class="big"><button class="up" data-a="ans" data-v="1">${t('yes')}</button><button class="dn" data-a="ans" data-v="0">${t('no')}</button></div>` : R.k === 'num' ? `<div class="ten">${[...Array(10)].map((_, i) => `<button data-a="ans" data-v="${i + 1}">${i + 1}</button>`).join('')}</div>`
    : R.k === 'abc' ? `<div class="big">${[0, 1, 2].map(i => `<button data-a="ans" data-v="${i}"><b class="disp">${'ABC'[i]}</b><span>${R.o ? tr(R.o[i]) : t('option')}</span></button>`).join('')}</div>` : people4(v, 'anspt');
  return page(v, h + q + input);
}
const ansText = (v, a) => { const R = v.R; if (a === undefined) return '…'; return R.k === 'yn' ? t(a ? 'yes' : 'no') : R.k === 'num' ? a : R.k === 'abc' ? 'ABC'[a] + (li() ? '：' : ': ') + tr(R.o[a]) : nm(v, a); };
function board(v, act, mark) {
  const R = v.R; return `<div class="board" data-board>${v.players.filter(p => R.ans[p.id] !== undefined).map(p => `<button class="pc ${p.id === v.me ? 'me' : ''} ${mark && mark.includes(p.id) ? 'mark1' : ''}" data-pc="${p.id}" ${act && p.id !== v.me ? `data-a="${act}" data-v="${p.id}"` : 'tabindex="-1" style="cursor:default"'}>${av(p.av, 2.6)}<small>${esc(p.name)}</small><b>${esc(ansText(v, R.ans[p.id]))}</b></button>`).join('')}<svg class="yarn" data-yarn aria-hidden="true"></svg></div>`;
}
const realQ = v => `<div class="card"><p class="kick">${t('realq')}</p><h2 class="q">${tr(v.R.q)}${U.mode === 'tv' ? `<small>${v.R.q[1 - li()]}</small>` : ''}</h2></div>`;
const debate = v => page(v, duo(realQ(v) + (U.mode === 'tv' ? `<p class="say">${t('passhint')}</p>` : ''), board(v, v.me ? 'yarn' : '')) + (U.mode === 'tv' ? '' : `<p class="hint">${t(v.me ? 'yarnhint' : 'passhint')}</p>`), reacts() + (boss(v) ? btn('next', t(v.pass ? 'point' : 'vote')) : ''));
function vote(v) {
  if (v.pass) return page(v, `<h2 class="say">${t('pointed')}</h2><div class="pickone">${v.players.map(p => `<button data-a="accuse" data-v="${p.id}">${av(p.av, 2.6)}<span>${esc(p.name)}</span></button>`).join('')}</div>` + btn('accuse', t('nomaj'), 'alt'));
  if (v.pend.includes(v.me)) return page(v, realQ(v) + `<h2 class="say">${t('votew')}</h2><div class="pickone">${others(v).map(p => `<button data-a="vote" data-v="${p.id}">${av(p.av, 2.6)}<span>${esc(p.name)}<br><b>${esc(ansText(v, v.R.ans[p.id]))}</b></span></button>`).join('')}</div>` + btn('vote', t('notsure'), 'alt'));
  return page(v, duo(realQ(v) + waits(v), board(v)), waitFoot(v));
}
const slip = v => page(v, duo(`<div class="card" style="text-align:center"><h2 class="disp" style="font-size:2rem">${t('slipt')}</h2><p class="fact" style="margin-top:.4rem">${v.R.accused ? t('slipwrong', { n: nm(v, v.R.accused) }) : t('slipno')}</p></div>` + realQ(v), board(v)), nextBtn(v, 'nextclue'));
function caseres(v) {
  const R = v.R, p = pl(v, R.who), c = R.end === 'caught';
  return page(v, duo(`<div class="card" style="text-align:center"><div style="display:grid;place-items:center">${av(p.av, 6)}</div><h2 class="disp" style="font-size:2.1rem;margin-top:.3rem">${t(c ? 'gotcha' : 'away', { n: esc(p.name) })}</h2><p class="fact" style="margin-top:.4rem">${t('wasfaker', { n: esc(p.name) })}</p>${R.tangled ? `<p class="fact" style="margin-top:.6rem">${t('wastangled', { n: nm(v, R.tangled) })}<br><b>${tr(R.decoy)}</b></p>` : ''}</div>`, rows(v, q => v.pass || !R.votes[q.id] ? '' : '→ ' + nm(v, R.votes[q.id]))), nextBtn(v, 'nextcase'));
}
function over(v) {
  const ps = v.players.slice().sort((a, b) => b.score - a.score), top = ps[0].score, w = ps.filter(p => p.score === top), tm = v.teams;
  const head = tm ? (tm[0] === tm[1] ? t('tie') : t('teamwin', { n: t(tm[0] > tm[1] ? 'red' : 'blue') })) : w.length > 1 ? t('tie') : t('winner', { n: esc(w[0].name) });
  return `<div class="col"><div class="bar"><button class="ico" data-a="menu" aria-label="${t('menu')}">${ico('menu')}</button><span class="sp"></span>${v.code ? `<span>${v.code}</span>` : ''}</div><div class="main"><h1 class="disp" style="font-size:3rem;text-align:center">${head}</h1>
    ${tm ? `<div class="tm">${[0, 1].map(i => `<div class="t${i}">${t(i ? 'blue' : 'red')}<b>${tm[i]}</b>${t('avg')}</div>`).join('')}</div>` : ''}
    ${duo(`<div class="score"><div class="beam" style="border-top:0"></div><div class="cords">${ps.map(p => ps.length > 6 ? cord(p, 40, 2.3, true) : cord(p, 60, 3.7, true, 1.45)).join('')}</div><p class="hint" style="margin-top:.6rem">${t('knots')}</p></div>`, v.games > 1 ? `<div class="card"><table><tr><th>${t('night')}</th><th>${t('points')}</th><th>${t('wins')}</th></tr>${v.players.slice().sort((a, b) => b.night - a.night).map(p => `<tr><td>${esc(p.name)}</td><td>${p.night}</td><td>${p.wins}</td></tr>`).join('')}</table></div>` : '')}</div>
    <div class="foot">${boss(v) ? `<div style="display:grid;gap:.6rem">${btn('start', t('again'))}${btn('lobby', t('change'), 'alt')}</div>` : `<p class="note">${t('wait_start', { n: nm(v, v.lead) })}</p>`}</div></div>`;
}
const passTo = (v, id) => page(v, `<div class="pass"><p class="say">${t('passto')}</p>${av(pl(v, id).av, 9)}<h2 class="disp">${nm(v, id)}</h2><p>${t('noPeek')}</p></div>`, btn('iam', t('iam', { n: nm(v, id) }), '', `data-v="${id}"`));

const SCREEN = { lobby, guess, bet, final, reveal, finalreveal: finalReveal, hunch, clue, debate, vote, slip, caseres, over };
const SECRET = ['guess', 'final', 'hunch', 'clue'];

// On a shared phone, decide whose turn it is to hold it.
function localView() {
  const s = L.s, hs = K.humans(s), one = hs.length === 1; U.actor = null;
  const see = id => { const v = K.view(s, id, now()); end = v.span ? performance.now() + v.left : 0; return v; };
  if (one) { U.actor = hs[0].id; const v = see(hs[0].id); return [v, SCREEN[s.phase](v), hs[0].id]; }
  const pend = K.pending(s).filter(i => hs.some(h => h.id === i));
  if (s.phase === 'bet' && pend.length) { const v = see(null); return [v, tableBet(v), 'table']; }
  if (SECRET.includes(s.phase) && pend.length) {
    if (pend.includes(U.who)) { U.actor = U.who; const v = see(U.who); return [v, SCREEN[s.phase](v), U.who]; }
    const v = see(null); return [v, passTo(v, pend[0]), 'pass' + pend[0]];
  }
  const v = see(null); return [v, SCREEN[s.phase](v), ''];
}

function render() {
  let v = null, html, who = '';
  if (U.mode === 'home') html = home();
  else if (U.mode === 'local') [v, html, who] = localView();
  else { v = U.v; if (!v) return; html = SCREEN[v.phase](v); }
  const key = v ? [U.mode, v.phase, v.n, v.R && v.R.clue, v.games, who].join() : 'home';
  document.documentElement.lang = li() ? 'zh' : 'en'; document.documentElement.classList.toggle('tv', U.mode === 'tv');
  app.className = v && v.phase !== 'lobby' ? v.set.game : '';
  if (html === last) return yarn(v);
  const fresh = key !== lastKey; app.innerHTML = html; last = html;
  if (fresh) {
    const m = $('.main', app); if (m) m.classList.add('in'); scrollTo(0, 0);
    if (v && lastKey) { if (['reveal', 'finalreveal'].includes(v.phase)) play('reveal'); else if (v.phase === 'over') play('win'); else if (v.phase === 'caseres' || v.phase === 'debate') play('sus'); else if (who.startsWith('pass') || (v.me && v.pend.includes(v.me))) play('pass'); }
    if (v && v.phase === 'reveal') countUp();
  } else if (U.mode !== 'home') app.querySelectorAll('.main *,.score *').forEach(e => { e.style.animation = 'none'; });
  lastKey = key; yarn(v); fuse();
}
function countUp() {
  const e = $('[data-count]', app); if (!e || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const a = +e.dataset.count, k = e.dataset.k, from = k === 'y' ? a - 60 : 0, t0 = performance.now(), txt = e.textContent;
  const step = n => { const x = Math.max(0, Math.min(1, (n - t0) / 1500)), z = 1 - (1 - x) ** 3; if (!e.isConnected) return; e.textContent = x < 1 ? cnum(Math.round(from + (a - from) * z), k) : txt; if (x < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
}
function yarn(v) {
  const b = $('[data-board]', app); if (!b || !v || !v.R || !v.R.yarn) return; const o = b.getBoundingClientRect(), at = {};
  b.querySelectorAll('[data-pc]').forEach(e => { const r = e.getBoundingClientRect(); at[e.dataset.pc] = [r.left - o.left + r.width / 2, r.top - o.top]; });
  $('[data-yarn]', b).innerHTML = Object.entries(v.R.yarn).filter(([a, z]) => at[a] && at[z]).map(([a, z]) => { const [x, y] = at[a], [p, q] = at[z], d = Math.abs(x - p) < 20 ? `M${x} ${y}Q${x - 150} ${(y + q) / 2} ${p} ${q}` : `M${x} ${y}Q${(x + p) / 2} ${Math.max(y, q) + 34} ${p} ${q}`; return `<path d="${d}" fill="none" stroke="#1D1A1C" stroke-width="5.5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#E8402D" stroke-width="3" stroke-linecap="round"/>`; }).join('');
}
function fuse() { const f = $('[data-fuse]', app), v = U.mode === 'local' ? L && L.s : U.v; if (f && v && v.span) f.style.width = Math.max(0, Math.min(1, (end - performance.now()) / v.span)) * 97 + '%'; }
function toast(m, a) { const e = document.createElement('div'); e.innerHTML = a != null ? av(a, 1.8) : ''; e.append(m); toastBox.append(e); while (toastBox.children.length > 3) toastBox.firstChild.remove(); setTimeout(() => e.remove(), 2600); }
