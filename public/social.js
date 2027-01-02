// Hidden Ranks and Spy Survey: two games about the people at the table. Secrets stay with the server until they are shown to everyone.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./relay.js'), require('./bank.js')); else root.KNOT = make(root.KNOT, root.KNOT_BANK);
})(typeof self !== 'undefined' ? self : this, function (K, B) {
  const { rnd, pick, shuffle, gauss, clamp, go, give, here, clock, LATE } = K, P = (s, id) => s.players.find(p => p.id === id), han = c => c >= '一' && c <= '龥', all = n => [...Array(n).keys()];
  K.bank = B; const old = { act: K.act };

  // ---------- what the games with written answers share ----------
  // One line of text without anything odd in it.
  const line = K.line = (x, n) => [...String(x == null ? '' : x)].map(c => c < ' ' ? ' ' : c).join('').split(' ').filter(Boolean).join(' ').slice(0, n);
  // Everyone writes in the language the host picked, so an answer does not give away who wrote it. A few Latin letters are fine in Chinese, such as KTV.
  const tongue = K.tongue = s => s.set.talk === 'zh' ? 1 : 0;
  K.foreign = (s, x) => { const h = [...x].filter(han).length, l = [...x.toLowerCase()].filter(c => c >= 'a' && c <= 'z').length; return tongue(s) ? !h && l > 5 : h > 0; };
  // While people write or vote in secret, a phone only knows about its owner, not who is still busy.
  const hush = K.hush = (v, me) => { v.pend = v.pend.filter(i => i === me); };
  const missing = (s, ids, has) => ids.filter(i => !has(i) && here(s, i));
  // Settings that only some games have.
  const OPTS = { talk: ['en', 'zh'], where: ['room', 'apart'], topic2: ['all', ...Object.keys(B.TOPICS)], deck: ['quiz', 'cards'] };
  K.OPTS = OPTS; K.most = (g, s) => s && K.crews(s) ? K.MAX : (K.GAMES[g] || {}).max || 10;
  K.act = (s, id, a, now) => {
    const boss = id === 'table' || id === s.lead; if (!a || typeof a !== 'object') return { err: 'no' };
    if (a.t === 'set' && OPTS[a.k]) { if (!boss || s.phase !== 'lobby' || !OPTS[a.k].includes(a.v)) return { err: 'no' }; s.set[a.k] = a.v; return { ok: true }; }
    if (a.t === 'start' && boss && ['lobby', 'over'].includes(s.phase)) { const g = s.set.game, n = K.most(g, s); if (K.live(s).length > n) return { err: 'many', n }; if (K.GAMES[g].rooms && s.local) return { err: 'rooms' }; }
    return old.act(s, id, a, now);
  };

  // ---------- Hidden Ranks ----------
  // Everyone holds one card from A to K and gives an example that fits it. Together they try to get the row in order.
  K.RANKS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  // An answer may be anything except the card itself: no numbers, no card names, no percentages.
  const CARD = new Set('a j q k ace jack queen king one two three four five six seven eight nine ten eleven twelve thirteen lowest highest smallest biggest middle percent hundred'.split(' '));
  const TALK = new Set('my mine card is am are s the i m im have ve got rank number no about around roughly almost nearly out of it its like maybe level an at to say would give think d put just only exactly more less than or and over under'.split(' '));
  K.tellsRank = text => {
    const x = K.tidy(text), w = x.split(' ').filter(Boolean), z = w.join(''); if (!w.length) return false; if (/我的牌|牌面|点数/.test(z) || / my card /.test(' ' + w.join(' ') + ' ')) return true;
    if (/^(我是|我有|我拿的是|大概|大约|差不多|就是|是|第|倒数第)?(红桃|黑桃|方块|梅花|一张)?([0-9]{1,3}|[一二三四五六七八九十]{1,3}|[ajqk]|老k)(分|号|点|级|成|名|个点|左右|多)?$/.test(z) || /^(百分之.+|最大|最小|最高|最低|正中间|中间)$/.test(z)) return true;
    const is = c => CARD.has(c) || /^[0-9]{1,3}$/.test(c); return w.some(is) && w.every(c => is(c) || TALK.has(c));
  };
  const question = R => B.QUESTIONS.find(q => q.id === R.q);
  function draw(s) { // a new topic every round as long as there is one, and nothing twice until everything had its turn
    const bots = K.live(s).some(p => p.bot), pool = B.QUESTIONS.filter(q => (!bots || q.hints) && (s.set.topic2 === 'all' || !B.TOPICS[s.set.topic2] || q.topic === s.set.topic2)), left = pool.filter(q => !s.used.includes(q.id)), other = left.filter(q => !s.hr.topics.includes(q.topic));
    const q = K.deal(s, other.length ? other : left.length ? left : pool); s.hr.topics.push(q.topic); return q;
  }
  function deal(s, now) {
    s.n++; const L = K.live(s).slice(0, 13); if (s.n > s.set.rounds || L.length < 2) return done(s, now);
    const at = (s.turn + s.n - 1) % L.length, ids = L.slice(at).concat(L.slice(0, at)).map(p => p.id), cards = shuffle(all(13)), q = draw(s);
    s.R = { q: q.id, ids, i: 0, deal: Object.fromEntries(ids.map((id, i) => [id, cards[i] + 1])), row: [], ready: [], late: [], v: 0, k: 0, ok: null, pts: {}, bt: {} }; turn(s, now);
  }
  function turn(s, now) {
    const R = s.R; R.k++; while (R.i < R.ids.length && !here(s, R.ids[R.i])) R.late.push(R.ids[R.i++]);
    if (R.i < R.ids.length) return go(s, 'rplace', now, clock(s)); R.row.length > 1 || (R.row.length && R.late.some(i => here(s, i))) ? go(s, 'rtalk', now, clock(s, 1.5)) : flip(s, now);
  }
  function flip(s, now) { // only the cards count. Nobody judges whether an example was a good one
    const R = s.R, r = R.row.map(c => R.deal[c.id]), H = s.hr; R.ok = r.length > 1 && r.every((x, i) => !i || x > r[i - 1]); H.done++;
    if (R.ok) { H.won++; H.run++; H.best = Math.max(H.best, H.run); } else H.run = 0; go(s, 'rflip', now);
  }
  function done(s, now) { const H = s.hr; s.last = { g: 'rank', won: H.won, of: H.done, best: H.best, win: H.won >= 3 }; K.endGame(s, now); }
  // What a bot may know: its own card, the question, and the row that everyone can see. Nothing else is passed in here.
  K.rankBot = (rank, q, row) => {
    const LEVEL = [1, 4, 7, 10, 13], text = c => Array.isArray(c.x) ? c.x[0] : '', used = row.map(text), h = q.hints.map((x, i) => [Math.abs(LEVEL[i] - rank) + (used.includes(x[0]) ? 9 : 0) + Math.random() * .8, x]).sort((a, b) => a[0] - b[0])[0][1];
    const know = row.map(c => { const i = q.hints.findIndex(x => x[0] === text(c)); return i < 0 ? null : LEVEL[i]; }), guess = know.map((k, i) => { if (k != null) return k; const l = know.slice(0, i).reverse().find(x => x != null), r = know.slice(i + 1).find(x => x != null); return l != null && r != null ? (l + r) / 2 : l != null ? (l + 13) / 2 : r != null ? (r + 1) / 2 : 7; });
    const cost = all(row.length + 1).map(g => [guess.reduce((a, x, i) => a + Math.max(0, i < g ? x - rank : rank - x), Math.random() * .4), g]); return { t: 'place', x: h, at: cost.sort((a, b) => a[0] - b[0])[0][1] };
  };
  const holder = s => s.phase === 'rplace' ? s.R.ids[s.R.i] : null;
  K.plug('rank', {
    min: 2, rounds: [5], times: [0, 60, 90, 120], def: s => [5, s.local ? 0 : 90], start(s, now) { s.hr = { won: 0, run: 0, best: 0, done: 0, topics: [] }; deal(s, now); }, stop: done,
    pending: s => s.phase === 'rplace' ? [holder(s)] : s.phase === 'rtalk' ? missing(s, s.R.ids.filter(i => s.R.row.some(c => c.id === i)), i => s.R.ready.includes(i)) : [],
    act(s, id, a, now, boss) {
      const R = s.R, ph = s.phase, own = R.row.findIndex(c => c.id === id);
      const late = ph === 'rtalk' && R.late.includes(id); // too slow, or gone for a moment: the card can still join the row while the others talk
      if (a.t === 'place' && (late || (ph === 'rplace' && id === holder(s)))) {
        if (late && a.k !== R.v) return { err: 'old' };
        const bot = P(s, id).bot, x = bot && Array.isArray(a.x) ? a.x : line(a.x, 40), loud = !!a.loud && !x.length, at = R.row.length ? a.at : 0;
        if (!x.length && !loud) return { err: 'words' }; if (!bot && K.tellsRank(x)) return { err: 'rank' }; if (!Number.isInteger(at) || at < 0 || at > R.row.length) return { err: 'no' };
        R.row.splice(at, 0, { id, x, loud }); if (late) { R.late = R.late.filter(i => i !== id); R.v++; R.k++; R.ready = []; } else { R.i++; turn(s, now); } return { ok: true };
      }
      if (a.t === 'move' && ph === 'rtalk' && own >= 0) { // your own card only, and only in the row you are looking at
        if (a.k !== R.v) return { err: 'old' }; if (!Number.isInteger(a.at) || a.at < 0 || a.at >= R.row.length) return { err: 'no' }; if (a.at === own) return { ok: true };
        R.row.splice(a.at, 0, R.row.splice(own, 1)[0]); R.v++; R.k++; R.ready = []; return { ok: true };
      }
      if (a.t === 'ready' && ph === 'rtalk' && own >= 0) { if (a.k !== R.v) return { err: 'old' }; if (a.off) R.ready = R.ready.filter(i => i !== id); else if (!R.ready.includes(id)) R.ready.push(id); if (!K.pending(s).length) flip(s, now); return { ok: true }; }
      if (a.t === 'next' && boss) { if (ph === 'rplace') { R.late.push(R.ids[R.i++]); turn(s, now); } else ph === 'rtalk' ? flip(s, now) : deal(s, now); return { ok: true }; }
    },
    tick(s, now) {
      const R = s.R, ph = s.phase; if (ph === 'rflip') return false;
      if (K.bots(s, now, () => ph === 'rplace' ? 2600 + rnd(3000) : 2200 + rnd(3800), p => ph === 'rplace' ? K.rankBot(R.deal[p.id], question(R), R.row) : { t: 'ready', k: R.v })) return true;
      if (ph === 'rplace') { if (!here(s, holder(s)) || (s.dl && now >= s.dl + LATE)) { R.late.push(R.ids[R.i++]); turn(s, now); return true; } return false; }
      if (!K.pending(s).length || (s.dl && now >= s.dl)) { flip(s, now); return true; } return false;
    },
    view(s, me, now, v) {
      const R = s.R, open = s.phase === 'rflip', q = question(R), H = s.hr; v.total = s.set.rounds;
      const o = { q: { id: q.id, topic: q.topic, q: q.q, lo: q.lo, hi: q.hi }, ids: R.ids, who: holder(s), row: R.row.map(c => ({ id: c.id, x: c.x, loud: c.loud, ...(open ? { r: R.deal[c.id] } : {}) })), v: R.v, ready: R.ready, late: R.late, won: H.won, of: H.done, best: H.best };
      if (me && R.deal[me]) o.mine = R.deal[me]; if (open) o.ok = R.ok; return o;
    }
  });
  K.GAMES.rank.max = 13;

  // ---------- Spy Survey ----------
  // Everyone gets the same task, except the Faker. On "now", all react at once, and then the talking begins.
  const KINDS = ['hand', 'point', 'face', 'finger'], READ = 11000, CUE = 3300, HOLD = 5000, TRIES = 3;
  K.FACES = ['😀', '😂', '😱', '😡', '😭', '🤢', '😍', '🤨'];
  function round(s, now, again) {
    if (!again) s.n++; const L = K.live(s).slice(0, K.MAX); if (s.n > s.set.rounds || L.length < 3) return K.endGame(s, now);
    s.R = { ids: L.map(p => p.id), fake: pick(L).id, try: 0, k: 0, again: !!again, hist: [], pts: {}, bt: {} }; attempt(s, now);
  }
  function attempt(s, now) { // the same Faker, a fresh task. In rounds one and two the four kinds take turns, and round three is written
    const R = s.R, text = s.n >= s.set.rounds; R.try++; R.k++; R.kind = text ? 'text' : s.spy.kinds[s.spy.k++ % 4]; const q = K.deal(s, B.TASKS[R.kind]); R.task = text && rnd(2) ? { ...q, x: q.alt, alt: q.x, a: q.b, b: q.a } : q; // either one of the two questions can be the real one
    Object.assign(R, { ans: {}, votes: {}, at: 0, screen: s.apart || text }); go(s, 'stask', now, !s.set.timer ? 0 : text ? 45000 : R.screen ? 25000 : READ);
  }
  function cue(s, now) { s.R.at = now + CUE; go(s, 'scue', now); s.dl = s.R.at + (s.R.screen ? 0 : HOLD); }
  const catchers = s => s.R.ids.filter(i => i !== s.R.fake && here(s, i)), voters = s => missing(s, s.R.ids, i => s.R.votes[i] !== undefined);
  const enough = n => n - (n > 8 ? 2 : n > 5 ? 1 : 0); // right votes that catch the Faker when n others vote: all of them, but in a big group one of them may be wrong, and from ten players on two
  function count(s, now) { // What the Faker votes changes nothing
    const R = s.R, d = catchers(s); R.hist.push({ kind: R.kind, x: R.task.x, alt: R.kind === 'text' ? R.task.alt : null, ans: R.screen ? { ...R.ans } : null });
    if (d.length && d.filter(i => R.votes[i] === R.fake).length >= enough(d.length)) { d.forEach(i => give(s, i, 'caught', 1)); R.end = 'caught'; return go(s, 'sres', now); }
    if (R.try >= TRIES) { give(s, R.fake, 'escape', 2); R.end = 'away'; return go(s, 'sres', now); } go(s, 'smiss', now, s.set.timer ? 8000 : 0);
  }
  const valid = (s, v) => { const k = s.R.kind; return k === 'point' ? s.R.ids.includes(v) : Number.isInteger(v) && v >= 0 && v <= (k === 'hand' ? 1 : k === 'finger' ? 5 : 7); };
  // Most people point at the same person, so for the bots one name fits a task a little better than the others.
  const star = R => R.ids[[...R.task.id].reduce((a, c) => a + c.charCodeAt(0), R.ids.length) % R.ids.length];
  function react(s, p) {
    const R = s.R, q = R.task, blind = p.id === R.fake, k = R.kind, z = tongue(s); // in writing, a bot mostly says something that fits both questions
    if (k === 'text') { const own = (blind ? q.b : q.a) || [], both = q.both || q.a || [['No idea', '不知道']], l = (own.length && Math.random() < .3 ? own : both).map(x => x[z]), said = Object.values(R.ans), free = l.filter(x => !said.includes(x)), all_ = both.map(x => x[z]).filter(x => !said.includes(x)); return { t: 'do', v: pick(free.length ? free : all_.length ? all_ : l) }; } if (k === 'hand') return { t: 'do', v: Math.random() < (blind ? .5 : q.p > .5 ? q.p * .6 + .4 : q.p * .6) ? 1 : 0 };
    if (k === 'finger') return { t: 'do', v: blind ? rnd(6) : clamp(Math.round(q.n + gauss() * .8), 0, 5) }; if (k === 'face') return { t: 'do', v: blind ? rnd(8) : pick(q.f) }; return { t: 'do', v: !blind && Math.random() < .75 ? star(R) : pick(R.ids.filter(i => i !== p.id)) };
  }
  function suspect(s, p) { // a bot looks at what everyone did so far. All bots see it much the same way, or they would never agree
    const R = s.R, odd = i => R.hist.concat({ kind: R.kind, x: R.task.x, ans: R.ans }).reduce((a, h) => { const q = B.TASKS[h.kind].find(t => t.x[0] === h.x[0] || (t.alt && t.alt[0] === h.x[0])), v = (h.ans || {})[i], in_ = l => l.some(x => x.includes(v)), turned = q && h.kind === 'text' && q.x[0] !== h.x[0]; return a + (v == null || !q ? .6 : h.kind === 'hand' ? (v ? 1 - q.p : q.p) : h.kind === 'finger' ? Math.abs(v - q.n) / 3 : h.kind === 'face' ? (q.f.includes(v) ? 0 : 1) : h.kind === 'text' ? (in_(turned ? q.a : q.b) ? .9 : in_(turned ? q.b : q.a) ? .1 : in_(q.both) ? .3 : .35) : Object.values(h.ans).filter(x => x === v).length > 1 ? 0 : .6); }, 0);
    const l = R.ids.filter(i => i !== p.id); if (p.id === R.fake) return pick(l); return l.map(i => [odd(i) + (i.length * 7 + R.k * 3 + i.charCodeAt(i.length - 1)) % 5 * .06 + Math.random() * .08, i]).sort((a, b) => b[0] - a[0])[0][1];
  }
  const written = ['stask', 'scue', 'svote'];
  K.plug('survey', {
    min: 3, rounds: [3], times: [0, 45, 60, 90, 120], def: s => [3, s.local ? 0 : 60],
    start(s, now) { s.spy = { kinds: shuffle(KINDS), k: 0 }; s.apart = s.local || s.set.where === 'apart' || K.live(s).some(p => p.bot); round(s, now); },
    pending: s => s.phase === 'stask' && s.R.screen ? missing(s, s.R.ids, i => s.R.ans[i] !== undefined) : s.phase === 'svote' ? voters(s) : [],
    act(s, id, a, now, boss) {
      const R = s.R, ph = s.phase, waits = R.ids.includes(id) && K.pending(s).includes(id);
      if (a.t === 'do' && ph === 'stask' && waits) { let v = a.v; if (R.kind === 'text') { v = line(v, 60); if (!v) return { err: 'words' }; if (!P(s, id).bot && K.foreign(s, v)) return { err: 'lang' }; } else if (!valid(s, v)) return { err: 'no' }; R.ans[id] = v; if (!K.pending(s).length) cue(s, now); return { ok: true }; }
      if (a.t === 'vote' && ph === 'svote' && waits && R.ids.includes(a.who) && a.who !== id) { R.votes[id] = a.who; if (!voters(s).length) count(s, now); return { ok: true }; }
      if (a.t === 'next' && boss) { ph === 'stask' ? cue(s, now) : ph === 'scue' ? go(s, 'stalk', now, clock(s)) : ph === 'stalk' ? go(s, 'svote', now, s.set.timer ? 30000 : 0) : ph === 'svote' ? count(s, now) : ph === 'smiss' ? attempt(s, now) : round(s, now); return { ok: true }; }
    },
    tick(s, now) {
      const R = s.R, ph = s.phase; if (ph === 'sres') return false; const few = R.ids.filter(i => here(s, i)).length < 3;
      if (few || !here(s, R.fake)) { R.gone = R.gone || now; if (now - R.gone > 6000) { few ? K.endGame(s, now) : round(s, now, true); return true; } } else R.gone = 0; // without the Faker there is nothing to find out, so the round starts again
      if (written.includes(ph) && K.bots(s, now, () => ph === 'stask' ? 1800 + rnd(5200) : 1500 + rnd(4000), p => ph === 'stask' ? react(s, p) : { t: 'vote', who: suspect(s, p) })) return true;
      const late = s.dl && now >= s.dl + ((ph === 'stask' && R.screen) || ph === 'svote' ? LATE : 0); if (ph === 'stask' ? late || (R.screen && !K.pending(s).length) : ph === 'svote' ? late || !voters(s).length : late) { ph === 'stask' ? cue(s, now) : ph === 'scue' ? go(s, 'stalk', now, clock(s)) : ph === 'stalk' ? go(s, 'svote', now, 30000) : ph === 'svote' ? count(s, now) : attempt(s, now); return true; } return false;
    },
    view(s, me, now, v) { // the Faker learns what kind of task it is and nothing more. In the last round the Faker has a question too, just not the same one
      const R = s.R, ph = s.phase, inn = !!me && R.ids.includes(me), fake = inn && me === R.fake, o = { ids: R.ids, try: R.try, tries: TRIES, kind: R.kind, screen: R.screen, apart: !!s.apart, again: R.again && R.try === 1, need: enough(R.ids.length - 1) }; v.total = s.set.rounds;
      if (ph === 'sres') return Object.assign(o, { who: R.fake, end: R.end, hist: R.hist, pts: R.pts });
      if (inn && ph !== 'smiss') { o.fake = fake; const x = !fake ? R.task.x : R.kind === 'text' ? R.task.alt : null; if (x) o.task = x; }
      if (ph === 'stask' && inn) o.mine = R.ans[me]; if (ph === 'svote' && inn) o.mine = R.votes[me]; if (ph === 'scue') o.at = R.at; if (R.screen && ['stalk', 'svote', 'smiss'].includes(ph)) o.ans = R.ans; if (written.includes(ph)) hush(v, me); return o;
    }
  });
  K.GAMES.survey.max = K.MAX;
  // Someone who knows the task could give it away in the chat by accident. Only for them, such a message does not go out. The Faker is never told.
  K.tellsTask = (s, id, text) => { const R = s.R; if (s.set.game !== 'survey' || !R || !R.task || s.phase !== 'stalk' || id === R.fake || !R.ids.includes(id)) return false; const t = K.tidy(text), z = t.split(' ').join(''), w = t.split(' ').filter(Boolean); return R.task.x.some(x => { const a = K.tidy(x).split(' ').filter(Boolean).join(' '), b = a.split(' ').join(''); if ([...a].some(han)) return all(Math.max(0, z.length - 5)).some(i => [...z.slice(i, i + 6)].every(han) && b.includes(z.slice(i, i + 6))); return all(Math.max(0, w.length - 3)).some(i => (' ' + a + ' ').includes(' ' + w.slice(i, i + 4).join(' ') + ' ')); }); };
  return K;
});
