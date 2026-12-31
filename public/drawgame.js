// The drawing game: one player draws a secret word, the rest type guesses. It is added to the rules engine here.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./engine.js'), require('./words.js'));
  else root.KNOT = make(root.KNOT, root.KNOT_WORDS);
})(typeof self !== 'undefined' ? self : this, function (K, W) {
  const old = { act: K.act, tick: K.tick, view: K.view, pending: K.pending }, TIMES = [0, 45, 60, 90], AWAY = 12000, MAXPTS = 7000;
  K.GAMES.draw = { min: 2, rounds: [1, 2, 3] };
  K.timers = g => g === 'draw' ? TIMES : K.TIMERS;
  const create = K.create; K.create = o => { const s = create(o); Object.assign(s.set, { game: 'draw', rounds: 2, timer: 60 }); return s; };
  const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)], P = (s, id) => s.players.find(p => p.id === id);
  const drawing = s => s.set.game === 'draw' && ['word', 'draw', 'drawn'].includes(s.phase);

  // ---------- is this the word? ----------
  const SIMP = {}; for (let i = 0; i + 1 < W.trad.length; i += 2) SIMP[W.trad[i]] = W.trad[i + 1];
  const han = c => c >= '一' && c <= '龥', letter = c => (c >= 'a' && c <= 'z') || (c >= '0' && c <= '9');
  // Lower case, no accents, no punctuation, simplified characters.
  const tidy = s => [...String(s).toLowerCase().normalize('NFKD')].filter(c => { const n = c.codePointAt(0); return n < 768 || n > 879; }).map(c => han(c) ? SIMP[c] || c : letter(c) ? c : ' ').join('').trim();
  const one = w => w.length > 4 && w.endsWith('ies') ? w.slice(0, -3) + 'y' : w.length > 4 && /(s|x|ch|sh)es$/.test(w) ? w.slice(0, -2) : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w;
  const parts = s => s.split(' ').filter(Boolean).map(w => one(one(w)));
  function far(a, b) { // how many letters are different
    let row = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(n[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); row = n; }
    return row[b.length];
  }
  function match(word, text) { // 2 right, 1 very close, 0 no
    const g = tidy(text); if (!g) return 0; let near = 0;
    if ([...g].some(han)) {
      const z = g.split(' ').join('').replace(/^(这是|是)?(一[个只条张把辆座棵朵头匹件台部架艘杯碗块片本双根颗位家])?/, '') || g;
      for (const a of word.zh.map(x => tidy(x).split(' ').join(''))) { if (z === a) return 2; if (a.length > 1 && z.length > 1 && (z.includes(a) || a.includes(z) || (a.length > 2 && a.length === z.length && far(a, z) === 1))) near = 1; }
      return near;
    }
    const mine = parts(g), all = mine.join(''), said = ' ' + mine.join(' ');
    for (const e of word.en) {
      const a = parts(tidy(e)), j = a.join(''); if (all === j || (mine.length <= a.length + 4 && said.endsWith(' ' + a.join(' ')))) return 2;
      if ((j.length > 3 && far(all, j) <= (j.length > 7 ? 2 : 1)) || (a.length > 1 && all.length > 3 && a.includes(all))) near = 1;
    }
    return word.zh.some(x => tidy(x).split(' ').join('') === all) ? 2 : near;
  }

  // ---------- rounds ----------
  function go(s, phase, now, ms) { s.phase = phase; s.span = ms || 0; s.dl = ms ? now + ms : 0; }
  const guessers = s => K.live(s).filter(p => p.id !== s.R.artist).map(p => p.id);
  const waiting = s => guessers(s).filter(i => !s.R.got.includes(i));
  function start(s, now) {
    if (K.live(s).length < 2) return { err: 'few', n: 2 };
    s.pass = s.local && K.humans(s).length > 1; s.players.forEach(p => { p.score = 0; p.streak = 0; p.turns = 0; });
    s.n = 0; s.turn = rnd(s.players.length); next(s, now); return { ok: true };
  }
  function next(s, now) {
    const all = K.live(s), low = Math.min(...all.filter(p => p.turns != null).map(p => p.turns), 9);
    all.forEach(p => { if (p.turns == null) p.turns = low === 9 ? 0 : low; }); // someone who joined late
    const left = all.filter(p => p.turns < s.set.rounds); if (!left.length || all.length < 2) return old.act(s, 'table', { t: 'end' }, now);
    const min = Math.min(...left.map(p => p.turns)), n = s.players.length, seat = p => (s.players.indexOf(p) - s.turn + n) % n;
    const a = left.filter(p => p.turns === min).sort((x, y) => seat(x) - seat(y))[0]; a.turns++; s.n++;
    const deal = lv => { let l = W.list.filter(w => w.lv === lv && !s.used.includes(w.id)); if (!l.length) { s.used = s.used.filter(u => !W.list.some(w => w.id === u && w.lv === lv)); l = W.list.filter(w => w.lv === lv); } if (a.bot) { const d = W.list.filter(w => W.doodles[w.en[0]]), f = d.filter(w => !s.used.includes(w.id)); l = f.length ? f : d; } const w = pick(l); s.used.push(w.id); return w; };
    s.R = { artist: a.id, three: [deal(1), deal(2), deal(3)], word: null, ops: [], size: 0, got: [], say: [], k: 0, close: {}, bt: {}, pts: {}, hint: 0 };
    go(s, 'word', now, s.set.timer ? 15000 : 0);
  }
  function choose(s, i, now) {
    const R = s.R; R.word = R.three[i]; R.t0 = now; go(s, 'draw', now, s.set.timer * 1000);
    if (P(s, R.artist).bot) R.plan = sketch(R.word.en[0]);
  }
  function finish(s) {
    const R = s.R, give = (id, k, n) => { const p = P(s, id); if (p && n) { (R.pts[id] = R.pts[id] || []).push([k, n]); p.score += n; } };
    R.got.forEach((id, i) => give(id, i ? 'gotit' : 'got1', s.pass ? 2 : Math.max(1, 3 - i))); if (R.got.length) give(R.artist, 'drew', s.pass ? 2 : Math.min(3, R.got.length)); go(s, 'drawn');
  }
  const key = s => s.games + '.' + s.n;

  function act(s, id, a, now) {
    const R = s.R, boss = id === 'table' || id === s.lead;
    switch (a.t) {
      case 'word': if (s.phase !== 'word' || id !== R.artist || ![0, 1, 2].includes(a.v)) break; choose(s, a.v, now); return { ok: true };
      case 'say': {
        if (s.phase !== 'draw' || !waiting(s).includes(id) || typeof a.x !== 'string') break; const x = a.x.trim().slice(0, 30); if (!x) break;
        const m = match(R.word, x); if (m === 2) R.got.push(id); else { R.say.push({ k: ++R.k, id, x }); if (R.say.length > 30) R.say.shift(); if (m) R.close[id] = R.k; }
        if (!waiting(s).length) finish(s); return { ok: true, m };
      }
      case 'got': if (s.phase !== 'draw' || !s.pass || !boss || a.who === R.artist || !P(s, a.who)) break; R.got = [a.who]; finish(s); return { ok: true };
      case 'next': if (!boss) break; if (s.phase === 'drawn') next(s, now); else if (s.phase === 'word') choose(s, rnd(3), now); else finish(s); return { ok: true };
      case 'end': return old.act(s, id, a, now);
    }
    return { err: 'no' };
  }
  K.act = (s, id, a, now) => {
    if (drawing(s)) return act(s, id, a, now); const boss = id === 'table' || id === s.lead;
    if (a.t === 'start' && s.set.game === 'draw') return boss && (s.phase === 'lobby' || s.phase === 'over') ? start(s, now) : { err: 'no' };
    if (a.t === 'set' && a.k === 'timer' && boss && s.phase === 'lobby' && K.timers(s.set.game).includes(a.v)) { s.set.timer = a.v; return { ok: true }; }
    if (a.t === 'set' && a.k === 'game' && a.v !== s.set.game) { // every game remembers its own settings
      const was = s.set.game, mine = [s.set.rounds, s.set.timer], r = old.act(s, id, a, now); if (r.err) return r; s.keep = s.keep || {}; s.keep[was] = mine;
      [s.set.rounds, s.set.timer] = s.keep[a.v] || (a.v === 'draw' ? [2, 60] : [s.set.rounds, was === 'draw' ? (s.local ? 0 : 30) : s.set.timer]); return r;
    }
    return old.act(s, id, a, now);
  };
  K.pending = s => !drawing(s) ? old.pending(s) : s.phase === 'word' ? K.live(s).filter(p => p.id === s.R.artist).map(p => p.id) : s.phase === 'draw' && !s.pass ? waiting(s) : [];

  // ---------- lines ----------
  // The drawing is a list of small steps: s starts a line, m moves on, u undoes a line, x clears the board.
  const ok = v => Number.isInteger(v) && v >= 0 && v <= 1000;
  K.ink = (s, id, n, list) => {
    const R = s.R; if (!drawing(s) || s.phase !== 'draw' || id !== R.artist || n !== R.ops.length || !Array.isArray(list)) return false;
    for (const o of list.slice(0, 200)) {
      const k = Array.isArray(o) ? o[0] : '', full = R.size > MAXPTS;
      if (k === 's' && ok(o[2]) && ok(o[3])) { R.ops.push(full ? ['n'] : ['s', [0, 1, 2, 3, 4, 5].includes(o[1]) ? o[1] : 0, o[2], o[3]]); R.size++; }
      else if (k === 'm' && o.length < 400 && o.length % 2 && o.slice(1).every(ok)) { R.ops.push(full ? ['n'] : o); R.size += o.length / 2 | 0; } else R.ops.push(k === 'u' || k === 'x' ? [k] : ['n']);
    }
    return true;
  };
  K.inkKey = key;
  // Turn a doodle into moves with the times to make them, drawn by a slightly shaky hand.
  function sketch(name) {
    const out = [], z = .88 + Math.random() * .08, dx = 50 + rnd(20) - 10, dy = 50 + rnd(16) - 8, tilt = (Math.random() - .5) * .09, f = Math.random() * 9; let at = 700;
    const put = (x, y) => { const a = (x - 50) * z * 10, b = (y - 50) * z * 10, w = Math.sin(a * .021 + f) * 3.4 + Math.sin(b * .034 + f * 2) * 2.6; return [Math.round(dx * 10 + a * Math.cos(tilt) - b * Math.sin(tilt) + w), Math.round(dy * 10 + a * Math.sin(tilt) + b * Math.cos(tilt) + w)].map(v => Math.max(0, Math.min(1000, v))); };
    for (const l of W.doodles[name].split('|')) {
      const [h, ...n] = l.split(' '), v = n.map(Number), c = +h[0], k = h[1]; let p = [];
      if (k === 'o') { const [x, y, rx, ry = rx, a = 0, b = 100] = v, m = Math.ceil((rx + ry) * .75); for (let i = 0; i <= m; i++) { const t = (a + (b - a) * i / m) / 50 * Math.PI; p.push([x + Math.cos(t) * rx, y + Math.sin(t) * ry]); } }
      else if (k === 'd') p = [[v[0], v[1]]];
      else for (let i = 0; i + 1 < v.length; i += 2) {
        const q = j => [v[Math.max(0, Math.min(v.length - 2, j))], v[Math.max(1, Math.min(v.length - 1, j + 1))]], a = q(i), b = q(i + 2); if (i + 3 >= v.length) { p.push(a); break; }
        const o = q(i - 2), d = q(i + 4), m = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.6));
        for (let j = 0; j < m; j++) { const t = j / m, g = e => k === 'p' ? a[e] + (b[e] - a[e]) * t : .5 * (2 * a[e] + (b[e] - o[e]) * t + (2 * o[e] - 5 * a[e] + 4 * b[e] - d[e]) * t * t + (3 * a[e] - o[e] - 3 * b[e] + d[e]) * t * t * t); p.push([g(0), g(1)]); }
      }
      p = p.map(q => put(...q)); out.push([at, ['s', c, ...p[0]]]); for (let i = 1; i < p.length; i++) { at += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) * 3.3; out.push([at, ['m', ...p[i]]]); } at += 560;
    }
    return out;
  }
  K.sketch = sketch;

  // ---------- the clock, and the bots ----------
  K.tick = (s, now) => {
    if (!drawing(s)) return old.tick(s, now); if (s.phase === 'drawn') return false;
    const R = s.R, a = P(s, R.artist); let ch = false;
    if (!a || (!a.bot && !a.on)) { R.away = R.away || now; if (!a || now - R.away > AWAY) { if (s.phase === 'word') next(s, now); else finish(s); return true; } } else R.away = 0;
    if (s.phase === 'word') { if (a.bot) { R.bt.w = R.bt.w || now + 1600; if (now > R.bt.w) { choose(s, rnd(3), now); return true; } } if (s.dl && now >= s.dl) { choose(s, rnd(3), now); return true; } return false; }
    const t = now - R.t0;
    if (R.plan) { let n = 0; while (n < R.plan.length && R.plan[n][0] <= t) { const o = R.plan[n++][1], l = R.ops[R.ops.length - 1]; R.size++; if (o[0] === 'm' && n > 1 && l && l[0] === 'm') l.push(o[1], o[2]); else R.ops.push(o.slice()); } R.plan.splice(0, n); }
    for (const id of waiting(s)) {
      if (!P(s, id).bot) continue; const b = R.bt[id] = R.bt[id] || { at: now + 6000 + rnd(7000), sure: 15000 + rnd(26000), left: 2 + rnd(3) }; if (now < b.at) continue; b.at = now + 3500 + rnd(6000); if (R.size < 40) continue;
      if (t > b.sure) R.got.push(id); else if (b.left-- > 0) { const w = pick(W.list.filter(x => x !== R.word && (Math.random() < .4 || x.kind === R.word.kind) && x.lv < 3)); R.say.push({ k: ++R.k, id, x: [w.en[0], w.zh[0]] }); } else continue; ch = true;
    }
    const f = t / (s.span || 75000), h = f > .8 ? 3 : f > .6 ? 2 : f > .35 ? 1 : 0; if (h !== R.hint) { R.hint = h; ch = true; }
    if ((s.dl && now >= s.dl) || (!s.pass && !waiting(s).length)) { finish(s); return true; }
    return ch;
  };

  // Blanks for each letter, then the kind of word, then a letter or two.
  function hint(R) {
    const e = R.word.en[0], z = R.word.zh[0], mid = Math.floor(e.length * .6), show = i => (R.hint > 1 && i === 0) || (R.hint > 2 && e.length > 4 && i === mid);
    return { en: [...e].map((c, i) => c === ' ' || c === '-' ? c : show(i) ? c : '_'), zh: [...z].map((c, i) => R.hint > 2 && z.length > 1 && i === 0 ? c : '_'), kind: R.hint ? W.kinds[R.word.kind] : null };
  }
  K.view = (s, id, now) => {
    const v = old.view(s, id, now); if (!drawing(s)) return v; const R = s.R, o = v.R = { artist: R.artist, r: key(s), got: R.got, say: R.say.slice(-14) }, mine = v.me === R.artist;
    v.pend = K.pending(s); v.total = s.n + K.live(s).reduce((a, p) => a + Math.max(0, s.set.rounds - (p.turns || 0)), 0);
    if (s.phase === 'word') { if (mine) o.words = R.three.map(w => [w.en[0], w.zh[0], w.kind]); return v; }
    if (s.phase === 'drawn' || mine) o.word = [R.word.en[0], R.word.zh[0]]; else o.hint = hint(R); if (v.me && R.close[v.me]) o.close = R.close[v.me]; if (s.phase === 'drawn') o.pts = R.pts; return v;
  };
  K.match = match; K.words = W; return K;
});
