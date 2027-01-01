// The rules of every game. It has no screen code and no network code,
// so the same file runs in the browser (one phone) and on the server (many phones).
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./content.js'));
  else root.KNOT = make(root.KNOT_CONTENT);
})(typeof self !== 'undefined' ? self : this, function (C) {

  const GAMES = {
    bet: { min: 2, rounds: [5, 8, 12] }, closest: { min: 2, rounds: [5, 8, 12] },
    untangle: { min: 3, rounds: [1, 2, 3] }, math: { min: 2, rounds: [3, 5, 7] }
  };
  const TIMERS = [0, 20, 30, 45, 60], MAX = 13, AVATARS = 13;
  const BOTS = ['Rex', 'Cleo', 'Momo', 'Dot', 'Bao', 'Pip', 'Taro', 'Gus', 'Nori', 'Lulu', 'Ziggy', 'Mochi'];
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.6;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };

  const create = o => ({
    code: o.code || '', local: !!o.local, pass: false, phase: 'lobby', players: [], lead: null,
    set: { game: 'bet', rounds: 5, timer: o.local ? 0 : 30, topic: 'all', teams: false, talk: o.talk === 'zh' ? 'zh' : 'en', where: 'room', topic2: 'all', deck: 'quiz' },
    used: o.used || [], n: 0, games: 0, R: null, dl: 0, span: 0, ver: 3, log: [], logN: 0, stats: {}, plan: null, tour: null, squads: null, sqN: 0, memN: 0
  });
  const P = (s, id) => s.players.find(p => p.id === id);
  const live = s => s.players.filter(p => (p.bot || p.on) && !p.sit); // sit: only watching
  const humans = s => s.players.filter(p => !p.bot);

  // ---------- teams ----------
  // Guess & Bet and Closest Wins can have as many teams as you like, of any size. A team gives one answer in every round, so a team of three has exactly as many chances as a team of two. Who answers for it changes from round to round.
  const CREW = ['bet', 'closest'], crews = s => s.set.teams && CREW.includes(s.set.game) ? s.squads : null, Q = (s, id) => (s.squads || []).find(q => q.id === id);
  const unit = (s, id) => crews(s) ? (P(s, id) || {}).sq : id, crew = (s, q) => { const m = live(s).filter(p => p.sq === q.id), h = m.filter(p => !p.bot); return h.length ? h : m; }; // a bot only answers when nobody else of its team is here
  function cap(s, q) { const c = s.R.cap, m = crew(s, q); if (!m.some(p => p.id === c[q.id])) c[q.id] = m.length ? m[q.k[+(s.R.g === q.id)] % m.length].id : null; return c[q.id]; } // if that player is gone, someone else of the team takes over
  const units = s => crews(s) ? s.squads.map(q => [q.id, cap(s, q)]).filter(u => u[1]) : live(s).map(p => [p.id, p.id]); // who counts as one side, and who answers for it
  const addTeam = s => s.squads.push({ id: 'q' + ++s.sqN, c: [...Array(MAX).keys()].find(i => !s.squads.some(q => q.c === i)), score: 0, streak: 0, k: [0, 0] });
  const form = s => { if (s.phase !== 'lobby' || !s.set.teams || !CREW.includes(s.set.game) || s.squads) return; s.squads = []; s.sqN = s.sqN || 0; addTeam(s); addTeam(s); s.players.forEach(p => { p.sq = s.squads[p.team ? 1 : 0].id; }); }; // the first time: two teams, and everybody who is here is in one
  // What is still missing before the teams can start. null means that everything is fine.
  function block(s) {
    const q = crews(s), L = live(s); if (!q) return null; const o = L.filter(p => !Q(s, p.sq)), e = q.filter(x => !L.some(p => p.sq === x.id));
    return q.length < 2 ? ['two'] : o.length ? ['out', o.map(p => p.id)] : e.length ? ['empty', e.map(x => x.id)] : null;
  }
  // In Guess & Bet the teams take turns with the number, so the last turn is played to the end: every team has guessed equally often.
  const two = s => s.set.teams && !crews(s) && (!api.teamed || api.teamed(s.set.game)); // the older games have two teams at most, and some have none
  const total = s => { const q = crews(s), n = s.set.rounds; return q && s.set.game === 'bet' && !s.pile ? Math.ceil(n / q.length) * q.length : n; };

  function join(s, o) {
    if (s.players.length >= MAX) return { err: 'full' };
    const taken = s.players.map(p => p.av);
    let av = o.av;
    if (av == null || taken.includes(av)) av = [...Array(AVATARS).keys()].find(i => !taken.includes(i));
    let name = String(o.name || '').trim().slice(0, 14);
    if (!name) return { err: 'name' };
    const base = name; let k = 2;
    while (s.players.some(p => p.name === name)) name = base.slice(0, 11) + ' ' + k++;
    const red = s.players.filter(p => p.team === 0).length;
    const p = { id: o.id, name, av, bot: !!o.bot, on: true, team: red > s.players.length - red ? 1 : 0, score: 0, night: 0, wins: 0, streak: 0, sq: null };
    s.players.push(p); if (crews(s) && !['lobby', 'over'].includes(s.phase)) p.sit = true; // the teams are locked while they play
    if (!p.bot && !s.lead) s.lead = p.id;
    return { ok: true, p };
  }
  function addBot(s) {
    const free = BOTS.filter(b => !s.players.some(p => p.name === b));
    let id; do { id = 'b' + Date.now().toString(36) + rnd(1e6); } while (s.players.some(p => p.id === id)); return join(s, { id, name: free[0] || 'Bot', bot: true }); // two bots never share an id
  }
  function online(s, id, on) {
    const p = P(s, id); if (!p) return;
    p.on = on;
    if (!on && s.lead === id) { const h = humans(s).find(x => x.on); if (h) { s.own = P(s, s.own) ? s.own : id; s.lead = h.id; } } // someone else can go on until the host is back
    if (on && s.own === id) { s.lead = id; s.own = null; }
  }

  // Close enough to count as a direct hit, and near enough for a smaller prize.
  const tol = c => c.k === 'y' ? 3 : c.k === 'p' ? 2 : Math.floor(c.a * .04);
  const near = c => c.k === 'y' ? 10 : c.k === 'p' ? 6 : Math.max(1, Math.floor(c.a * .12));

  // In Guess & Bet everyone sees how close counts as the same before they bet. So it is measured on the guess. Measured on the answer, it would give the answer away.
  const same = (c, guess) => c.k === 'n' ? Math.floor(Math.abs(guess) * .04) : tol(c);
  // Higher is 1, Same is 0, Lower is -1. Did this bet win? `close` is how far off still counts as the same, so exactly one of the three always wins.
  const wins = (bet, was, is, close) => (Math.abs(is - was) <= close ? 0 : Math.sign(is - was)) === bet;
  // A playing card is a number: its rank (0 is a two, 12 an ace) times 4, plus its suit. Only the rank is compared, so two sevens are always the same.
  const rank = c => c >> 2;

  // Something that has not come up yet. When everything has, start again with what came up longest ago, so nothing is back right away.
  function deal(s, list) {
    let left = list.filter(c => !s.used.includes(c.id));
    if (!left.length) { const ids = new Set(list.map(c => c.id)), was = s.used.filter(u => ids.has(u)), keep = new Set(was.slice(Math.ceil(was.length / 2))); s.used = s.used.filter(u => !ids.has(u) || keep.has(u)); left = list.filter(c => !keep.has(c.id)); }
    const c = pick(left); s.used.push(c.id); return c;
  }
  // One list of messages for the whole room: chat, guesses and news. When there is a `to`, only those people get it.
  const note = (s, m) => { s.log.push({ k: ++s.logN, ...m }); if (s.log.length > 150) s.log.shift(); };
  const setClock = (s, now, x) => { s.span = s.set.timer * 1000 * (x || 1); s.dl = s.span ? now + s.span : 0; };
  function go(s, phase, now, x) { s.phase = phase; s.dl = 0; s.span = 0; if (s.R) s.R.bt = {}; if (x) setClock(s, now, x); }

  function start(s, now) {
    const g = s.set.game, q = crews(s); if (q && s.phase === 'over') { s.phase = 'lobby'; s.R = null; return { ok: true }; } // before the next match the teams are open again
    const b = block(s); if (b) return { err: 'teams', why: b }; if (live(s).length < GAMES[g].min) return { err: 'few', n: GAMES[g].min };
    s.pass = s.local && humans(s).length > 1;
    if (g === 'math' && s.pass) return { err: 'solo' };
    s.players.forEach(p => { p.score = 0; p.streak = 0; }); if (q) q.forEach(x => { x.score = x.streak = 0; x.k = [0, 0]; });
    s.n = 0; s.turn = rnd((q || live(s)).length); s.lastFaker = null; s.pile = g === 'bet' && s.set.deck === 'cards' ? shuffle([...Array(52).keys()]) : null; next(s, now); return { ok: true };
  }
  function next(s, now) {
    s.n++;
    if (s.n > total(s)) return over(s, now);
    const g = s.set.game, L = live(s), q = crews(s), shift = () => { if (q) { s.R.cap = {}; q.forEach(x => { x.k[+(s.R.g === x.id)]++; }); } };
    if (!L.length) return over(s, now);
    s.R = { bt: {}, pts: {} };
    if (g === 'untangle') {
      const opts = L.length > 1 ? L.filter(p => p.id !== s.lastFaker) : L;
      Object.assign(s.R, { faker: pick(opts).id, clue: 0, spent: false, yarnFirst: null });
      s.lastFaker = s.R.faker; return clue(s, now);
    }
    if (g === 'math') { s.R.steps = chain(s.n); s.R.in = {}; s.R.t0 = now; return go(s, 'guess', now, 1); }
    if (g === 'bet' && s.pile) { Object.assign(s.R, { i: s.n - 1, open: s.pile[s.n - 1], next: s.pile[s.n], bets: {} }); shift(); return go(s, 'bet', now, 1); } // the card that was turned over last is now the open one. Whatever comes next counts, a second seven too
    const pool = C.cards.filter(c => s.set.topic === 'all' || c.t === s.set.topic);
    s.R.card = deal(s, pool); s.R.in = {}; s.R.bets = {};
    if (g !== 'closest') s.R.g = (q || L)[(s.turn + s.n - 1) % (q || L).length].id; shift();
    go(s, 'guess', now, 1);
  }
  function clue(s, now) {
    const R = s.R; R.clue++; R.prompt = deal(s, C.prompts);
    R.ans = {}; R.votes = {}; R.yarn = {}; R.h = {}; R.tangled = null;
    go(s, s.pass ? 'clue' : 'hunch', now, 1);
  }
  function chain(level) {
    const n = 2 + Math.min(level, 4); let v = 3 + rnd(9); const out = [v];
    while (out.length <= n) {
      const op = pick(['+', '-', '×', '÷', '+', '×']); let x, r;
      if (op === '+') { x = 2 + rnd(18); r = v + x; }
      if (op === '-') { x = 2 + rnd(12); r = v - x; }
      if (op === '×') { x = 2 + rnd(4); r = v * x; }
      if (op === '÷') { x = 2 + rnd(4); r = v / x; }
      if (!Number.isInteger(r) || r < 1 || r > 160) continue;
      out.push([op, x, r]); v = r;
    }
    return out;
  }
  const chainAnswer = st => st[st.length - 1][2];

  function pending(s) {
    const R = s.R, ids = live(s).map(p => p.id);
    switch (s.phase) {
      case 'guess': return units(s).filter(([u]) => (!R.g || u === R.g) && R.in[u] == null).map(u => u[1]);
      case 'bet': return units(s).filter(([u]) => u !== R.g && R.bets[u] == null).map(u => u[1]);
      case 'hunch': return ids.filter(i => R.h[i] === undefined);
      case 'clue': return ids.filter(i => R.ans[i] === undefined);
      case 'vote': return s.pass ? [] : ids.filter(i => R.votes[i] === undefined);
    }
    return [];
  }

  // Everyone has answered, or time is up.
  function advance(s, now) {
    const R = s.R, g = s.set.game;
    if (s.phase === 'guess') {
      if (R.g) {
        if (R.in[R.g] == null) {
          R.house = true; const c = R.card;
          R.in[R.g] = c.k === 'p' ? clamp(Math.round(c.a + gauss() * 25), 0, 100) : c.k === 'y' ? c.a + Math.round(gauss() * 30) : Math.max(1, Math.round(c.a * Math.exp(gauss() * .6)));
        }
        return go(s, 'bet', now, 1);
      }
      return g === 'math' ? scoreMath(s) : scoreClosest(s);
    }
    if (s.phase === 'bet') return scoreBet(s);
    if (s.phase === 'hunch') {
      const w = R.h[R.faker];
      if (w && !R.spent && w !== R.faker) { R.tangled = w; R.spent = true; }
      return go(s, 'clue', now, 1);
    }
    if (s.phase === 'clue') return go(s, 'debate', now, 3);
    if (s.phase === 'debate') return go(s, 'vote', now, 1);
    if (s.phase === 'vote') return s.pass ? null : count(s);
  }
  function give(s, id, k, n) { if (!n) return; (s.R.pts[id] = s.R.pts[id] || []).push([k, n]); const q = Q(s, id), p = q || P(s, id); if (p) p.score += n; if (q) s.players.forEach(x => { if (x.sq === id) x.score = q.score; }); }

  function scoreBet(s) {
    const R = s.R, c = R.card, deck = !c, v = deck ? rank(R.open) : R.in[R.g], a = deck ? rank(R.next) : c.a, d = a - v, close = deck ? 0 : same(c, v);
    let fooled = 0; R.right = {};
    for (const [id, b] of Object.entries(R.bets)) {
      const p = Q(s, id) || P(s, id), won = R.right[id] = wins(b, v, a, close);
      if (won) { give(s, id, b ? 'side' : 'same', b ? 1 : deck ? 5 : 3); p.streak++; if (p.streak >= 3) give(s, id, 'streak', 1); } else { p.streak = 0; fooled++; }
    }
    if (!deck && !R.house) {
      const x = Math.abs(d);
      if (x <= close) give(s, R.g, 'spot', 3); else if (x <= near(c)) give(s, R.g, 'near', 2);
      give(s, R.g, 'fool', Math.min(3, fooled));
    }
    go(s, 'reveal');
  }
  function scoreClosest(s) {
    const R = s.R, a = R.card.a, list = Object.entries(R.in).map(([id, v]) => [id, Math.abs(v - a)]).sort((x, y) => x[1] - y[1]);
    if (list.length) {
      const best = list[0][1], rest = list.filter(x => x[1] > best), second = rest.length ? rest[0][1] : null;
      list.forEach(([id, d]) => {
        if (d === best) give(s, id, 'closest', 2); else if (d === second && (crews(s) || live(s)).length > 2) give(s, id, 'second', 1);
        if (d <= tol(R.card)) give(s, id, 'spoton', 1);
      });
    }
    go(s, 'reveal');
  }
  function scoreMath(s) {
    const R = s.R, a = chainAnswer(R.steps);
    Object.entries(R.in).filter(([, x]) => x.v === a).sort((x, y) => x[1].at - y[1].at).forEach(([id], i) => give(s, id, i ? 'right' : 'first', i ? 1 : 3));
    go(s, 'reveal');
  }
  function count(s) {
    const R = s.R, t = {}, ids = Object.keys(R.votes);
    ids.forEach(i => { if (R.votes[i]) t[R.votes[i]] = (t[R.votes[i]] || 0) + 1; });
    const top = Object.keys(t).sort((a, b) => t[b] - t[a])[0];
    settle(s, top && t[top] > ids.length / 2 ? top : null);
  }
  function settle(s, who) {
    const R = s.R, last = R.clue >= (s.pass ? 2 : 3);
    R.accused = who;
    if (who === R.faker) {
      s.players.forEach(p => { if (p.id !== R.faker && (s.pass || R.votes[p.id] === R.faker)) give(s, p.id, 'caught', 2); });
      if (R.yarnFirst) give(s, R.yarnFirst, 'yarn', 1);
      R.end = 'caught'; return go(s, 'caseres');
    }
    give(s, R.faker, 'slip', 1);
    if (last) { give(s, R.faker, 'escape', 2); R.end = 'escaped'; return go(s, 'caseres'); }
    go(s, 'slip');
  }
  function over(s, now) {
    s.phase = 'over'; s.dl = 0; s.span = 0; s.games++;
    const top = Math.max(0, ...s.players.map(p => p.score));
    s.players.forEach(p => { p.night += p.score; });
    const q = crews(s); if (q) { const t = Math.max(...q.map(x => x.score)), w = q.filter(x => x.score === t).map(x => x.id); if (t && w.length < q.length) s.players.forEach(p => { if (w.includes(p.sq)) p.wins++; }); }
    else if (two(s)) { const t = teams(s); if (t[0] !== t[1]) s.players.forEach(p => { if (p.team === (t[0] > t[1] ? 0 : 1)) p.wins++; }); }
    else if (top) s.players.forEach(p => { if (p.score === top) p.wins++; });
    if (api.after) api.after(s, now);
  }
  // Teams are ranked by points per person, so three against two is still fair.
  const teams = s => [0, 1].map(t => { const m = s.players.filter(p => p.team === t); return m.length ? Math.round(m.reduce((a, p) => a + p.score, 0) / m.length * 10) / 10 : 0; });

  function act(s, id, a, now) {
    const R = s.R, me = P(s, id), boss = id === 'table' || id === s.lead, waits = me && pending(s).includes(id), u = unit(s, id), open = s.phase === 'lobby' && crews(s);
    const num = v => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v < 1e12;
    switch (a.t) {
      case 'guess':
        if (s.phase !== 'guess' || !waits || !num(a.v)) return { err: 'no' };
        R.in[u] = R.steps ? { v: a.v, at: now } : (R.card.k === 'p' ? clamp(Math.round(a.v), 0, 100) : a.v); break;
      case 'bet':
        if (s.phase !== 'bet' || !waits || ![-1, 0, 1].includes(a.v)) return { err: 'no' };
        R.bets[u] = a.v; break;
      case 'hunch':
        if (s.phase !== 'hunch' || !waits || (a.who && (!P(s, a.who) || a.who === id))) return { err: 'no' };
        R.h[id] = a.who || null; break;
      case 'ans': {
        if (s.phase !== 'clue' || !waits) return { err: 'no' };
        const k = R.prompt.k, ok = k === 'yn' ? [0, 1].includes(a.v) : k === 'num' ? Number.isInteger(a.v) && a.v >= 1 && a.v <= 10 : k === 'abc' ? [0, 1, 2].includes(a.v) : !!P(s, a.v);
        if (!ok) return { err: 'no' }; R.ans[id] = a.v; break;
      }
      case 'yarn':
        if (s.phase !== 'debate' || !me || a.who === id || !P(s, a.who)) return { err: 'no' };
        if (R.yarn[id] === a.who) delete R.yarn[id]; else R.yarn[id] = a.who;
        if (a.who === R.faker && !R.yarnFirst && R.yarn[id]) R.yarnFirst = id;
        return { ok: true };
      case 'vote':
        if (s.phase !== 'vote' || !waits || a.who === id || (a.who && !P(s, a.who))) return { err: 'no' };
        R.votes[id] = a.who || null; break;
      case 'accuse':
        if (s.phase !== 'vote' || !s.pass || !boss || (a.who && !P(s, a.who))) return { err: 'no' };
        settle(s, a.who || null); return { ok: true };
      case 'next':
        if (!boss) return { err: 'no' };
        if (s.phase === 'slip') { clue(s, now); return { ok: true }; }
        if (['reveal', 'caseres'].includes(s.phase)) { next(s, now); return { ok: true }; }
        if (s.phase === 'debate' || pending(s).length) { advance(s, now); return { ok: true }; }
        return { err: 'no' };
      case 'set':
        if (!boss || s.phase !== 'lobby') return { err: 'no' };
        if (a.k === 'game' && GAMES[a.v]) { const o = GAMES[a.v].rounds; if (s.set.game !== a.v) { s.set.game = a.v; if (!o.includes(s.set.rounds)) s.set.rounds = o[a.v === 'untangle' ? 1 : 0]; } }
        else if (a.k === 'rounds' && GAMES[s.set.game].rounds.includes(a.v)) s.set.rounds = a.v;
        else if (a.k === 'timer' && TIMERS.includes(a.v)) s.set.timer = a.v;
        else if (a.k === 'topic' && (a.v === 'all' || C.topics[a.v])) s.set.topic = a.v;
        else if (a.k === 'teams') s.set.teams = !!a.v; else return { err: 'no' };
        form(s); return { ok: true };
      case 'addteam': if (!boss || !open || open.length >= MAX) return { err: 'no' }; addTeam(s); return { ok: true };
      case 'delteam': { // whoever was in it has no team for now, and everybody else stays where they are
        const q = open && Q(s, a.v), m = q ? s.players.filter(p => p.sq === q.id) : []; if (!boss || !q) return { err: 'no' }; if (m.length && !a.sure) return { err: 'full_' };
        m.forEach(p => { p.sq = null; }); s.squads = open.filter(x => x !== q); return { ok: true };
      }
      case 'team': { const p = P(s, a.who || id); if (!open || !p || !(boss || p.id === id) || (a.v && !Q(s, a.v))) return { err: 'no' }; p.sq = a.v || null; return { ok: true }; }
      case 'cap': { const c = crews(s) && ['guess', 'bet'].includes(s.phase) && me && !me.sit && Q(s, me.sq) && R.cap[me.sq]; if (!c || !pending(s).includes(c)) return { err: 'no' }; R.cap[me.sq] = id; return { ok: true }; } // someone else of the team answers this time
      case 'bot': return boss && s.phase === 'lobby' ? addBot(s) : { err: 'no' };
      case 'kick':
        if (!boss || s.phase !== 'lobby' || a.who === s.lead) return { err: 'no' };
        s.players = s.players.filter(p => p.id !== a.who); return { ok: true };
      case 'edit': {
        const p = P(s, a.who || id); if (!p || s.phase !== 'lobby' || !(boss || p.id === id)) return { err: 'no' };
        if (a.name != null) { const n = String(a.name).trim().slice(0, 14); if (n && !s.players.some(x => x !== p && x.name === n)) p.name = n; }
        if (Number.isInteger(a.av) && a.av >= 0 && a.av < AVATARS && !s.players.some(x => x !== p && x.av === a.av)) p.av = a.av;
        if (a.team === 0 || a.team === 1) p.team = a.team; return { ok: true };
      }
      case 'start': return boss && (s.phase === 'lobby' || s.phase === 'over') ? start(s, now) : { err: 'no' };
      case 'lobby': if (!boss || s.phase !== 'over') return { err: 'no' }; s.phase = 'lobby'; s.R = null; s.players.forEach(p => { p.sit = false; }); form(s); return { ok: true };
      case 'end': if (!boss || s.phase === 'lobby' || s.phase === 'over') return { err: 'no' }; over(s, now); return { ok: true };
      default: return { err: 'no' };
    }
    if (!pending(s).length) advance(s, now);
    return { ok: true };
  }

  function botMove(s, p, now) {
    const R = s.R, others = live(s).filter(x => x.id !== p.id).map(x => x.id);
    switch (s.phase) {
      case 'guess': {
        if (R.steps) { const a = chainAnswer(R.steps); return { t: 'guess', v: Math.random() < .72 ? a : Math.max(1, a + pick([-3, -2, -1, 1, 2, 4, 10])) }; }
        const c = R.card;
        return { t: 'guess', v: c.k === 'p' ? clamp(Math.round(c.a + gauss() * 20), 0, 100) : c.k === 'y' ? c.a + Math.round(gauss() * 22) : Math.max(1, Math.round(c.a * Math.exp(gauss() * .45))) };
      }
      case 'bet': {
        if (!R.card) { // a bot counts the cards that are still to come. It does not know the next one
          const gone = s.pile.slice(0, R.i + 1), left = [...Array(52).keys()].filter(c => !gone.includes(c)).map(rank), r = rank(R.open), up = left.filter(x => x > r).length, down = left.filter(x => x < r).length, x = Math.random(), best = up === down ? pick([1, -1]) : up > down ? 1 : -1;
          return { t: 'bet', v: x < .1 ? 0 : x < .2 ? -best : best };
        }
        const d = R.card.a - R.in[R.g], sure = Math.random() < .62, dir = (sure ? Math.sign(d) : -Math.sign(d)) || 1;
        return { t: 'bet', v: Math.random() < .14 ? 0 : dir };
      }
      case 'hunch': return { t: 'hunch', who: Math.random() < .5 ? pick(others) : null };
      case 'clue': {
        const q = R.prompt, blind = p.id === R.faker;
        if (q.k === 'yn') return { t: 'ans', v: Math.random() < (blind ? .5 : q.p) ? 1 : 0 };
        if (q.k === 'num') return { t: 'ans', v: blind ? 1 + rnd(10) : clamp(Math.round(q.p + gauss() * 2), 1, 10) };
        if (q.k === 'abc') return { t: 'ans', v: blind ? rnd(3) : pick([0, 0, 1, 1, 2]) };
        return { t: 'ans', v: pick(others) };
      }
      case 'vote': {
        const h = others.filter(i => i !== R.faker);
        if (p.id === R.faker) return { t: 'vote', who: pick(h) };
        return { t: 'vote', who: Math.random() < .3 + R.clue * .12 ? R.faker : pick(others) };
      }
    }
  }

  // Call this a few times a second. It returns true when something changed.
  function tick(s, now) {
    if (s.phase === 'lobby' || s.phase === 'over') return false;
    let ch = false; const R = s.R, ph = s.phase;
    if (ph === 'debate' && !s.pass) for (const p of s.players) if (p.bot) {
      if (!R.bt[p.id]) R.bt[p.id] = now + 1500 + rnd(9000);
      else if (now > R.bt[p.id] && R.bt[p.id] !== Infinity) { const o = live(s).filter(x => x.id !== p.id); if (o.length && !R.yarn[p.id]) act(s, p.id, { t: 'yarn', who: pick(o).id }, now); R.bt[p.id] = Infinity; ch = true; }
    }
    for (const id of pending(s)) {
      const p = P(s, id); if (!p.bot) continue;
      if (!R.bt[id]) R.bt[id] = now + (R.steps ? 5000 + rnd(9000) : (s.pass ? 300 : 1000) + rnd(s.pass ? 500 : 2600));
      else if (now >= R.bt[id]) { act(s, id, botMove(s, p, now), now); ch = true; if (s.phase !== ph || s.R !== R) return true; }
    }
    if (s.dl && now >= s.dl) { s.dl = 0; advance(s, now); return true; }
    if (['guess', 'bet', 'hunch', 'clue', 'vote'].includes(s.phase) && !(s.phase === 'vote' && s.pass) && !pending(s).length) { advance(s, now); return true; }
    return ch;
  }

  // What one person is allowed to see. Secrets are left out, never just hidden on screen.
  function view(s, id, now) {
    const R = s.R, ph = s.phase, me = P(s, id) ? id : null, q = crews(s), u = me && unit(s, me);
    const v = {
      code: s.code, local: s.local, pass: s.pass, phase: ph, set: s.set, me, lead: s.lead, n: s.n, games: s.games,
      left: s.dl ? Math.max(0, s.dl - now) : 0, span: s.span, pend: pending(s), teams: two(s) ? teams(s) : null,
      players: s.players.map(p => ({ id: p.id, name: p.name, av: p.av, bot: p.bot, on: p.on, team: p.team, score: p.score, night: p.night, wins: p.wins, streak: p.streak, sit: p.sit, sq: q ? p.sq : null }))
    }; if (q) { v.squads = q.map(x => ({ id: x.id, c: x.c, score: x.score, streak: x.streak, cap: R && R.cap ? R.cap[x.id] : null, ids: s.players.filter(p => p.sq === x.id).map(p => p.id) })); v.block = ph === 'lobby' ? block(s) : null; v.total = total(s); v.sq = u; }
    if (!R || ph === 'lobby' || ph === 'over') return v;
    const o = v.R = {}, open = ph === 'reveal';
    if (R.card) {
      const c = R.card; o.card = { t: c.t, k: c.k, q: c.q, u: c.u }; o.g = R.g; o.house = R.house; if (R.g && R.in[R.g] != null) o.card.tol = same(c, R.in[R.g]);
      if (open) { o.card.a = c.a; o.card.f = c.f; o.in = R.in; o.bets = R.bets; o.right = R.right; }
      else if (ph === 'bet') { o.guess = R.in[R.g]; o.mine = u ? R.bets[u] : null; } else o.mine = u ? R.in[u] : null;
    }
    if (R.open != null && s.set.game === 'bet') { o.deck = { open: R.open, past: s.pile.slice(0, R.i) }; if (open) { o.deck.next = R.next; o.in = {}; o.bets = R.bets; o.right = R.right; } else o.mine = u ? R.bets[u] : null; } // the next card stays secret until everyone has bet
    if (R.steps) { o.steps = open ? R.steps : R.steps.map((x, i) => i ? [x[0], x[1]] : x); if (open) { o.a = chainAnswer(R.steps); o.in = {}; for (const i in R.in) o.in[i] = { v: R.in[i].v, s: Math.round((R.in[i].at - R.t0) / 100) / 10 }; } else o.mine = me && R.in[me] ? R.in[me].v : null; }
    if (R.prompt) {
      const q = R.prompt, fake = me && me === R.faker; o.clue = R.clue; o.max = s.pass ? 2 : 3;
      if (me) o.faker = !!fake;
      if (ph === 'hunch') { o.can = !!fake && !R.spent; o.mine = me ? R.h[me] : undefined; }
      if (ph === 'clue') {
        o.k = q.k; o.mine = me ? R.ans[me] : undefined;
        if (me && !fake) { const t = me === R.tangled; o.q = t ? q.c : q.q; if (q.k === 'abc') o.o = t ? q.co : q.o; }
      }
      if (['debate', 'vote', 'slip', 'caseres'].includes(ph)) { o.k = q.k; o.q = q.q; o.o = q.o; o.ans = R.ans; o.yarn = R.yarn; }
      if (ph === 'vote') o.mine = me ? R.votes[me] : undefined;
      if (ph === 'slip') o.accused = R.accused;
      if (ph === 'caseres') Object.assign(o, { who: R.faker, tangled: R.tangled, decoy: q.c, votes: R.votes, end: R.end, accused: R.accused });
    }
    if (open || ph === 'caseres' || ph === 'slip') o.pts = ph === 'slip' ? null : R.pts;
    return v;
  }

  const api = { create, join, addBot, online, act, tick, view, pending, humans, live, teams, deal, note, wins, crews, block, form, total, GAMES, TIMERS, MAX, AVATARS, chainAnswer };
  return api;
});
