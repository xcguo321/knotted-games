// What a whole evening shares: the chat, the tournament, the awards, and games that were saved on a phone.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./guandan.js')); else root.KNOT = make(root.KNOT);
})(typeof self !== 'undefined' ? self : this, function (K) {
  const P = (s, id) => s.players.find(p => p.id === id), plus = n => (n || 0) + 1, old = { act: K.act, tick: K.tick, view: K.view, pending: K.pending, create: K.create, join: K.join };
  K.create = o => Object.assign(old.create(o), { talk: {}, bust: {}, art: [] });

  // ---------- teams and channels ----------
  // In a team game everybody picks who gets their messages and who hears them: only the team, or all. side: the team someone is on. '' means no team, and null that this game has none.
  const side = K.side = (s, id) => { const g = K.PLUG[s.set.game]; return g && g.side ? g.side(s, id) : K.crews(s) ? (P(s, id) || {}).sq || '' : null; };
  K.sort = s => { const g = K.PLUG[s.set.game]; return g && g.side ? s.set.game : K.crews(s) ? 'teams' : null; }; // the sort of teams. A new sort starts again with the team channels and a closed microphone
  // Every stay on a team has a number of its own. It is over as soon as someone goes to another team, so whoever comes later never gets what was said before.
  const roll = K.roll = s => { for (const p of s.players) { const k = side(s, p.id) || ''; if (p.tk !== k) { p.tk = k; p.mem = s.memN = (s.memN || 0) + 1; } } return s; };
  const mates = K.mates = (s, id) => { const k = side(s, id); return k ? s.players.filter(p => p.id !== id && !p.bot && !p.left && side(s, p.id) === k).map(p => p.id) : []; };
  // Who gets it? m is the stay on the team that the sender had in mind. Either a list, or the reason why nobody gets it. Nothing that was meant for a team is ever given to all.
  const reach = K.reach = (s, id, a, m) => {
    const p = P(roll(s), id); if (!p) return 'no'; if (a !== 'team') return s.players.filter(x => x.id !== id && !x.bot && !x.left).map(x => x.id); if (m !== p.mem) return 'newteam'; if (!side(s, id)) return 'noteam'; const l = mates(s, id); return l.length ? l : 'alone';
  };
  // Sound needs far more data than all the rest, so the microphones only work while a result is on the screen. This is the name of that stretch of time, and '' while a round is being played and in the lobby.
  // Every result is a stretch of its own. It ends with the countdown of the result, or when the host goes on. Then all microphones go off, and for the next one everybody has to tap again.
  const RESULTS = ['reveal', 'slip', 'caseres', 'wshow', 'five', 'drawn', 'voted', 'cshow', 'raced', 'showdown', 'rshow', 'rflip', 'smiss', 'sres', 'pshow', 'tshow', 'lshow', 'gend', 'standing', 'champion', 'over'];
  K.mics = s => { const R = s.R || {}; return RESULTS.includes(s.phase) ? [s.games, s.n, R.k || R.clue || 0, s.phase].join('.') : ''; };
  K.ears = (s, id, a, m) => K.mics(s) && K.voice(s, id) === 'free' ? reach(s, id, a, m) : 'quiet';

  // ---------- chat ----------
  // What someone may say right now. free: anything. guess: every text is checked like a guess. emoji: only reactions, because this person knows a secret of the running round.
  // none: everybody is writing or voting in secret, and even a reaction could show who is done.
  const QUIET = ['stask', 'scue', 'svote', 'pwrite', 'tpick', 'lwrite'], REACT = ['pduel', 'lvote'];
  K.voice = (s, id) => {
    const R = s.R, ph = s.phase; if (!P(s, id) || QUIET.includes(ph)) return 'none'; if (!R) return 'free'; if (REACT.includes(ph)) return 'emoji'; if (ph === 'tjudge') return id === R.g ? 'free' : 'emoji';
    if (ph === 'draw') return R.elig.includes(id) && !R.got.some(g => g.id === id) ? 'guess' : 'emoji'; if (ph === 'word') return id === R.artist ? 'emoji' : 'free';
    if (['cpick', 'cclue', 'ctap', 'wclue', 'wslide'].includes(ph)) return id === R.g ? 'emoji' : 'free'; if (['link', 'hunch', 'clue'].includes(ph)) return 'emoji';
    return ph === 'guess' && R.steps && R.in[id] ? 'emoji' : 'free';
  };
  K.EMOJI = ['😂', '👏', '😮', '❤️', '🔥', '🤔', '🎉', '👀']; const LONG = 140, BURST = 6, SPAN = 5000;
  K.chat = (s, id, m, now) => {
    const voice = K.voice(s, id), text = typeof m.x === 'string'; if (voice === 'none') return { err: 'pause' }; if (text && voice === 'guess') return K.act(s, id, { t: 'say', x: m.x, q: m.q }, now);
    const x = text ? m.x.split(' ').filter(Boolean).join(' ').slice(0, LONG) : '', emoji = !text && Number.isInteger(m.e) && !!K.EMOJI[m.e], phrase = !text && Number.isInteger(m.p) && m.p >= 0 && m.p < 7;
    if (text ? !x : !emoji && !phrase) return { err: 'no' }; if (text && voice !== 'free') return { err: 'quiet' };
    if (text && ['rplace', 'rtalk'].includes(s.phase) && s.R.deal[id] && K.tellsRank(x)) return { err: 'rank' }; if (text && K.tellsTask(s, id, x)) return { err: 'task' }; // only the person who wrote it is told
    const to = reach(s, id, m.a, m.m); if (typeof to === 'string') return { err: to }; const team = m.a === 'team', who = side(s, id) == null ? {} : team ? { a: 'team', to: Object.fromEntries([id, ...to].map(i => [i, P(s, i).mem])) } : { a: 'all' };
    const g = s.talk[id] = s.talk[id] || { at: [], seen: [] }; if (m.q != null && g.seen.includes(m.q)) return { ok: true, again: true }; // the same message arrived twice
    g.at = g.at.filter(t => now - t < SPAN); if (g.at.length >= BURST) return { err: 'slow' }; g.at.push(now); if (m.q != null) { g.seen.push(m.q); if (g.seen.length > 30) g.seen.shift(); }
    K.note(s, { ...(text ? { t: 'c', id, x } : emoji ? { t: 'e', id, e: m.e } : { t: 'p', id, e: m.p }), ...who }); K.stat(s, id, 'chat', plus); return { ok: true };
  };
  // The messages this person may read. Private hints only go to the one they are for, and team messages to those who were on the team then and never left it.
  K.log = (s, id, after = 0) => { const p = P(roll(s), id); return s.log.filter(m => m.k > after && (!m.to || (!!p && (Array.isArray(m.to) ? m.to.includes(id) : m.to[id] === p.mem)))).map(({ to, ...m }) => m); };

  // ---------- tournament ----------
  const PRIZE = [10, 7, 5, 3], prize = place => PRIZE[place - 1] || 1, places = (ids, val) => Object.fromEntries(ids.map(i => [i, 1 + ids.filter(j => val(j) > val(i)).length])); // the same score is the same place, and the places after it are skipped
  const FUN = ['relay', 'rank']; Object.assign(K, { places, prize, FUN }); // these two are breaks: nobody gets tournament points for them
  K.fits = (g, n, sharing, local) => !!K.GAMES[g] && n >= K.GAMES[g].min && n <= K.most(g) && (g !== 'gomoku' || n === 2) && g !== 'guandan' && !(g === 'math' && sharing) && !(K.GAMES[g].rooms && local); // gomoku has two sides, so it only ranks two people. Guan Dan is a whole evening of its own
  const begin = (s, now) => {
    const ids = K.live(s).map(p => p.id); if (ids.length < 2) return { err: 'few', n: 2 }; s.stats = {}; const all = Object.fromEntries(ids.map(i => [i, 0]));
    s.tour = { ev: s.plan.slice(), i: -1, ids, pts: all, res: [], in: [], done: false, teams: s.set.teams }; s.set.teams = false; return event(s, now);
  };
  const away = s => s.players.forEach(p => { if (!p.bot) p.off = p.on ? 0 : 1; }); // nobody waits for a phone that was gone before the game began
  function event(s, now) { // the next game this group can play. One that does not fit is skipped
    const T = s.tour; away(s); while (++T.i < T.ev.length) {
      const g = T.ev[T.i]; s.phase = 'lobby'; s.R = null; if (s.set.game !== g) old.act(s, 'table', { t: 'set', k: 'game', v: g }, now); T.in = K.live(s).map(p => p.id);
      if (K.fits(g, T.in.length, s.local && K.humans(s).length > 1, s.local) && old.act(s, 'table', { t: 'start' }, now).ok && s.phase !== 'lobby') return { ok: true }; T.res.push({ g, skip: true });
    }
    return crown(s);
  }
  function crown(s) { const T = s.tour; T.done = true; T.i = Math.min(T.i, T.ev.length); T.place = places(T.ids, i => T.pts[i]); s.set.teams = T.teams; s.phase = 'champion'; s.R = null; s.dl = s.span = 0; return { ok: true }; }
  // A finished game is counted exactly once, right when it ends. Its own points stay apart from the tournament points.
  K.after = s => {
    const T = s.tour; if (!T || T.done || T.res.length > T.i) return; const g = T.ev[T.i], r = { g, mode: g === 'race' ? s.set.mode : g === 'bet' && s.pile ? 'cards' : null, score: {}, place: {}, got: {}, was: places(T.ids, i => T.pts[i]), now: {} };
    if (!FUN.includes(g)) {
      const field = T.ids.filter(i => P(s, i) && T.in.includes(i)), val = i => { const n = P(s, i).score; return g !== 'poker' ? n : n > 0 ? 1e6 + n : s.bust[i] || 0; }; r.place = places(field, val); // in poker, whoever ran out of chips later is ahead
      for (const i of field) { r.score[i] = P(s, i).score; r.got[i] = prize(r.place[i]); T.pts[i] += r.got[i]; }
    } else r.fun = true;
    r.now = places(T.ids, i => T.pts[i]); T.res.push(r); s.phase = 'standing'; s.dl = s.span = 0;
  };
  K.join = (s, o) => { const r = old.join(s, o); if (r.ok && ((s.tour && !s.tour.done) || (!['lobby', 'over'].includes(s.phase) && K.live(s).length > K.most(s.set.game)))) r.p.sit = true; return r; }; // the group stays the same until the end, so a late guest watches. The same goes for a table that is full

  // ---------- awards ----------
  // Only from what really happened. Several people can share one, and an award that nobody earned is left out.
  K.awards = s => {
    const ids = s.players.map(p => p.id), S = i => s.stats[i] || {}, T = s.tour && s.tour.done ? s.tour : null, out = [];
    const add = (k, val, low) => { const l = ids.map(i => [i, val(i)]).filter(x => x[1] != null && (low || x[1] > 0)); if (!l.length) return; const n = (low ? Math.min : Math.max)(...l.map(x => x[1])); out.push({ k, n, ids: l.filter(x => x[1] === n).map(x => x[0]) }); };
    if (T) add('mvp', i => T.pts[i]); add('reflex', i => S(i).react, true); add('artist', i => S(i).turns ? S(i).hits / S(i).turns : null); add('mind', i => S(i).first); add('color', i => S(i).center); add('lucky', i => S(i).hard, true);
    if (T) { const r = T.res.filter(x => x.place && !x.fun).slice(0, -1); add('comeback', i => T.place[i] ? Math.max(0, ...r.map(x => x.now[i] - T.place[i])) : null); }
    add('timing', i => S(i).close); add('bluff', i => S(i).bluff); add('perfect', i => S(i).perfect); const best = out.find(a => a.k === 'perfect'); if (best) best.line = best.ids.map(i => S(i).line); add('spam', i => S(i).chat); return out;
  };

  // ---------- connecting it to the engine ----------
  const EXTRA = ['standing', 'champion'];
  K.act = (s, id, a, now) => {
    if (!a || typeof a !== 'object') return { err: 'no' }; const boss = id === 'table' || id === s.lead, ph = s.phase;
    if (ph === 'standing') { if (!boss) return { err: 'no' }; return a.t === 'next' ? event(s, now) : a.t === 'end' ? crown(s) : { err: 'no' }; }
    if (ph === 'champion') { if (!boss || !['start', 'lobby'].includes(a.t)) return { err: 'no' }; s.players.forEach(p => { p.sit = false; }); s.tour = null; s.phase = 'lobby'; s.R = null; return a.t === 'start' ? begin(s, now) : { ok: true }; }
    if (a.t === 'tour') { if (!boss || ph !== 'lobby') return { err: 'no' }; const l = Array.isArray(a.v) ? [...new Set(a.v.filter(g => K.GAMES[g]))].slice(0, 16) : []; s.plan = l.length ? l : null; return { ok: true }; }
    if (a.t === 'start' && boss && ['lobby', 'over'].includes(ph)) { if (s.plan) return begin(s, now); if (ph === 'over') s.players.forEach(p => { p.sit = false; }); s.stats = {}; away(s); }
    if (a.t === 'set' && a.k === 'game' && boss && ph === 'lobby') s.plan = null; return old.act(s, id, a, now);
  };
  { const go = K.act; K.act = (s, id, a, now) => { const r = go(s, id, a, now); K.form(s); roll(s); return r; }; }
  K.pending = s => EXTRA.includes(s.phase) ? [] : old.pending(s);
  K.tick = (s, now) => { if (EXTRA.includes(s.phase)) return false; const T = s.tour; if (T && !T.done) for (const p of K.live(s)) if (!T.in.includes(p.id)) T.in.push(p.id); return old.tick(s, now); };
  K.view = (s, id, now) => {
    const ph = s.phase, T = s.tour; if (EXTRA.includes(ph)) s.phase = 'over'; const v = old.view(s, id, now); s.phase = v.phase = ph; if (EXTRA.includes(ph)) v.pend = []; v.voice = K.voice(s, id); v.mics = K.mics(s); const k = side(roll(s), id); if (k != null) Object.assign(v, { side: k, sort: K.sort(s), mem: (P(s, id) || {}).mem, mates: mates(s, id) }); if (s.plan) v.plan = s.plan;
    if (T) v.tour = { i: T.i, ev: T.ev, done: T.done, ids: T.ids, ...(EXTRA.includes(ph) ? { pts: T.pts, res: T.res, place: T.place } : {}) };
    if (ph === 'champion' || (ph === 'over' && !T)) v.awards = K.awards(s); if (['over', 'standing'].includes(ph) && s.last && s.last.g === s.set.game) v.last = s.last; return v;
  };

  // ---------- saved games ----------
  // A game saved on a phone goes on where it stopped: every clock moves on by the time that has passed. A game from an older version keeps its players, their points tonight and all settings.
  K.wake = (s, gap) => {
    if (!s.ver) {
      const fresh = K.create({ code: s.code, local: s.local }); for (const k of ['ver', 'log', 'logN', 'stats', 'plan', 'tour', 'talk', 'bust', 'art']) s[k] = fresh[k]; s.set = { ...fresh.set, ...s.set };
      if (['draw', 'hue', 'race'].includes(s.set.game) && s.phase !== 'over') { s.phase = 'lobby'; s.R = null; s.dl = 0; } // these games have new rules, so an unfinished one starts again
    }
    if (s.ver < 3) { // Spy Survey has new rules too, and there are a few more settings
      s.ver = 3; s.set = { ...K.create({ local: s.local }).set, ...s.set }; if (s.keep) delete s.keep.survey; if (s.set.game === 'survey') { [s.set.rounds, s.set.timer] = K.PLUG.survey.def(s); if (s.phase !== 'over') { if (s.tour && !s.tour.done) s.tour = null; s.phase = 'lobby'; s.R = null; s.dl = 0; } }
    }
    const R = s.R, move = (o, ...l) => { if (o) for (const k of l) if (typeof o[k] === 'number' && o[k] > 0) o[k] += gap; }; move(s, 'dl', 'clock'); if (!R) return s;
    move(R, 't0', 'close', 'at'); move(R.pad, 't0'); for (const j of Object.values(R.job || {})) move(j.pad, 't0'); for (const t of Object.values(R.try || {})) move(t, 'at', 'cool'); R.bt = {}; R.away = 0; return s;
  };
  return K;
});
