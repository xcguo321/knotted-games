// The drawing game: one player draws a secret word, the rest type guesses. It is added to the rules engine here.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./engine.js'), require('./morewords.js'));
  else root.KNOT = make(root.KNOT, root.KNOT_WORDS);
})(typeof self !== 'undefined' ? self : this, function (K, W) {
  const old = { act: K.act, tick: K.tick, view: K.view, pending: K.pending }, TIMES = [0, 45, 60, 90], AWAY = 12000, MAXPTS = 7000;
  // The points of a round are places × base × multiplier. A server can change the base with the environment variable DRAW_BASE.
  const BASE = (typeof process === 'object' && process.env && +process.env.DRAW_BASE) || 10, MULT = [0, 1, 1.5, 2], GAP = 1000, MISSES = 5, PAUSE = 3000;
  K.GAMES.draw = { min: 2, rounds: [1, 2, 3] }; K.MULT = MULT;
  K.timers = g => g === 'draw' ? TIMES : K.TIMERS;
  const create = K.create; K.create = o => { const s = create(o); Object.assign(s.set, { game: 'draw', rounds: 2, timer: 60, base: BASE, mode: 'classic' }); return s; };
  const rnd = n => Math.floor(Math.random() * n), P = (s, id) => s.players.find(p => p.id === id), PHASES = ['word', 'draw', 'drawn', 'gallery', 'voted'];
  const drawing = s => s.set.game === 'draw' && PHASES.includes(s.phase);
  // What people did, for the awards at the end.
  K.stat = (s, id, k, f) => { const o = s.stats[id] = s.stats[id] || {}; o[k] = f(o[k]); }; const more = n => x => (x || 0) + n, least = n => x => x == null ? n : Math.min(x, n);

  // ---------- is this the word? ----------
  const SIMP = {}; for (let i = 0; i + 1 < W.trad.length; i += 2) SIMP[W.trad[i]] = W.trad[i + 1];
  const han = c => c >= '一' && c <= '龥', letter = c => (c >= 'a' && c <= 'z') || (c >= '0' && c <= '9');
  // Lower case, no accents, no punctuation, simplified characters.
  const tidy = s => [...String(s).toLowerCase().normalize('NFKD')].filter(c => { const n = c.codePointAt(0); return n < 768 || n > 879; }).map(c => han(c) ? SIMP[c] || c : letter(c) ? c : ' ').join('').trim();
  const one = w => w.length > 4 && /ies?$/.test(w) ? w.replace(/ies?$/, 'y') : w.length > 3 && /(s|x|z|ch|sh)es?$/.test(w) ? w.replace(/es?$/, '') : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w; // horse and horses, box and boxes, cookie and cookies
  const parts = s => s.split(' ').filter(Boolean).map(w => one(one(w)));
  const plain = x => parts(tidy(x)).join(''), joined = x => tidy(x).split(' ').join(''), OTHERS = new Set(W.list.flatMap(w => w.en.map(plain).concat(w.zh.map(joined))));
  const FILL = new Set(parts('a an the is it its i am think this that maybe my some big small little one of he she they are you drawing picture')), SMALL = new Set(['a', 'an', 'the', 'of', 'and', 'in', 'on', 'at', 'to']);
  // One or many of the same thing: horse and horses, box and boxes, puppy and puppies.
  const same = (a, b) => a === b || [[a, b], [b, a]].some(([x, y]) => x + 's' === y || x + 'es' === y || (x.endsWith('y') && x.slice(0, -1) + 'ies' === y)), words = x => tidy(x).split(' ').filter(Boolean), row = (a, b) => a.length === b.length && a.every((w, i) => same(w, b[i]));
  // The words that matter, in their short form, so "walk a dog" is the same as "walking the dog".
  const stem = w => { const x = w.length > 4 && w.endsWith('ing') ? w.slice(0, -3) : w.replace(/e$/, ''), n = x.length; return n > 2 && x[n - 1] === x[n - 2] ? x.slice(0, -1) : x; }, stems = l => l.filter(w => !SMALL.has(w)).map(stem), soft = x => x.length > 4 ? x.replace(/s$/, '') : x;
  function far(a, b) { // how many letters are different. Two swapped neighbors count as one
    const d = [...Array(a.length + 1)].map((_, i) => [i]); for (let j = 0; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { const c = a[i - 1] === b[j - 1] ? 0 : 1; d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); }
    return d[a.length][b.length];
  }
  const sorted = x => [...x].sort().join('');
  function slip(a, b) { // a small typing mistake. In a short word a different letter makes a different word, so that is not close
    const n = b.length; if (n < 4 || Math.abs(a.length - n) > 2) return false; const d = far(a, b); return d <= (n > 7 ? 2 : 1) && (n > 4 || a.length !== n || sorted(a) === sorted(b));
  }
  function match(word, text) { // 2 right, 1 very close, 0 no. The right answers are always checked first
    const g = tidy(text), raw = joined(text), near = word.near || []; if (!g) return 0;
    if ([...g].some(han)) {
      const all = g.split(' ').join(''), z = all.replace(/^(这是|是)?(一[个只条张把辆座棵朵头匹件台部架艘杯碗块片本双根颗位家])?/, '') || all, right = word.zh.map(joined);
      if (right.includes(z) || right.includes(all)) return 2; if (near.some(n => joined(n) === z)) return 1;
      if (OTHERS.has(z)) return 0; const long = z.length > 1; // an answer inside a longer guess is close too, and that way it stays private
      return right.some(a => z.includes(a) || (long && a.length > 1 && (a.includes(z) || (a.length > 2 && a.length === z.length && far(a, z) === 1)))) || word.en.some(e => plain(e).length > 2 && all.includes(plain(e))) ? 1 : 0;
    }
    const said = words(text), mine = parts(g), tail = said.slice(Math.max(0, mine.findIndex(w => !FILL.has(w)))).join(' '), bare = joined(tail), all = mine.join(''), core = stems(mine).join(' '), bits = stems(parts(tail)); // tail: without "is it a" in front
    const is = x => { const a = words(x), n = said.length - a.length; return same(raw, joined(x)) || row(said, a) || (a.length > 1 && stems(parts(tidy(x))).join(' ') === core) || (n > 0 && row(said.slice(n), a) && mine.slice(0, n).every(w => FILL.has(w))); };
    const part = e => { const a = parts(tidy(e)), l = stems(a); return a.length > 1 && bare.length > 3 && bits.length > 0 && bits.every(w => l.includes(w)); }; // only some of the words, or all of them in another order
    if (word.en.some(is) || word.zh.some(x => joined(x) === all)) return 2; if (near.some(is) || word.en.some(part)) return 1; const o = parts(tail).join(''); if (OTHERS.has(o) && !word.en.some(e => plain(e) === o)) return 0; // another word is a normal guess, even when it is spelled almost the same
    const inside = e => (' ' + mine.join(' ') + ' ').includes(' ' + parts(tidy(e)).join(' ') + ' ') || (joined(e).length > 3 && raw.includes(joined(e))), cut = e => { const a = joined(e); return (bare.length > 4 && a.startsWith(bare) && bare.length >= a.length * .65) || (bits.length === 1 && bits[0].length > 2 && bits[0] === stem(plain(e))); };
    return word.en.some(e => slip(bare, joined(e)) || slip(soft(bare), soft(joined(e))) || inside(e) || cut(e)) ? 1 : 0; // an answer inside a longer guess, or the beginning of the answer, stays private too
  }

  // Does this text give the answer away to someone who reads it? Then nobody else gets to see it, even when it is just a wrong guess.
  const tells = (word, text) => { const a = joined(text); return word.zh.some(z => a.includes(joined(z))) || word.en.some(e => { const x = joined(e), r = x.replace(/e?s$/, ''); return x.length > 2 && a.includes(r.length > 3 ? r : x); }); };

  // ---------- rounds ----------
  const go = (s, phase, now, ms) => { s.phase = phase; s.span = ms || 0; s.dl = ms ? now + ms : 0; }, key = s => s.games + '.' + s.n;
  const near_ = (s, i) => { const p = P(s, i); return p && !p.sit && (p.bot || p.on || !p.off || s.clock - p.off < AWAY); }; // a short drop in the connection does not end your turn
  const waiting = s => s.R.elig.filter(i => !s.R.got.some(g => g.id === i) && near_(s, i));
  const give = (s, id, n) => { const p = P(s, id); if (p) p.score += n; };
  function start(s, now) {
    if (K.live(s).length < 2) return { err: 'few', n: 2 };
    s.pass = s.local && K.humans(s).length > 1; s.players.forEach((p, i) => { p.score = 0; p.streak = 0; p.turns = 0; p.nth = i; }); s.art = [];
    s.n = 0; s.turn = rnd(s.players.length); next(s, now); return { ok: true };
  }
  // Every artist gets the same mix of levels in a game, in a different order, so nobody's words are worth more than anyone else's.
  const MIX = { 1: [[2], [3], [1]], 2: [[1, 3], [2, 3], [1, 2]], 3: [[1, 2, 3]] };
  function next(s, now) {
    const all = K.live(s), low = Math.min(...all.filter(p => p.turns != null).map(p => p.turns), 9);
    all.forEach(p => { if (p.turns == null) { p.turns = low === 9 ? 0 : low; p.nth = s.players.indexOf(p); } }); // someone who joined late
    const left = all.filter(p => p.turns < s.set.rounds); if (!left.length || all.length < 2) return show(s, now);
    const min = Math.min(...left.map(p => p.turns)), n = s.players.length, seat = p => (s.players.indexOf(p) - s.turn + n) % n;
    const a = left.filter(p => p.turns === min).sort((x, y) => seat(x) - seat(y))[0], mixes = MIX[s.set.rounds] || MIX[3], mix = mixes[s.games % mixes.length], lv = mix[(a.turns + a.nth) % mix.length]; a.turns++; s.n++;
    const list = W.list.filter(w => w.lv === lv && (!a.bot || W.doodles[w.en[0]]));
    s.R = { artist: a.id, lv, m: MULT[lv], three: [0, 0, 0].map(() => K.deal(s, list)), word: null, pad: null, elig: [], got: [], art: 0, try: {}, bt: {}, pts: {}, hint: 0 };
    go(s, 'word', now, s.set.timer ? 15000 : 0);
  }
  K.pad = now => ({ ops: [], size: 0, t0: now, last: 0 });
  function choose(s, i, now) { // the clock starts. From here on it is fixed who can guess and what the word is worth
    const R = s.R; R.word = R.three[i]; R.t0 = now; R.pad = K.pad(now); R.elig = K.live(s).filter(p => p.id !== R.artist).map(p => p.id); go(s, 'draw', now, s.set.timer * 1000);
    if (P(s, R.artist).bot) R.plan = sketch(R.word.en[0]);
  }
  // Someone has the word. Nobody else gets to see what they typed, only that they were right.
  function solve(s, id, now) {
    const R = s.R, n = Math.round((R.elig.length - R.got.length) * s.set.base * R.m), a = Math.round(s.set.base * R.m), ms = now - R.t0; R.got.push({ id, ms, n }); R.art += a; give(s, id, n); give(s, R.artist, a);
    K.note(s, { t: 'ok', id, n }); K.note(s, { t: 'mine', id, n, to: [id] });
    if (R.got.length === 1) K.stat(s, id, 'first', more(1)); if (R.lv === 3) K.stat(s, id, 'hard', least(ms)); if (s.dl && s.dl - now <= 1000) K.stat(s, id, 'close', more(1)); return n;
  }
  function finish(s, now) {
    const R = s.R; K.stat(s, R.artist, 'turns', more(1)); K.stat(s, R.artist, 'hits', more(R.got.length)); go(s, 'drawn', now);
    if (R.pad && R.pad.ops.some(o => o[0] === 's')) { s.art = s.art || []; s.art.push({ by: R.artist, w: [R.word.en[0], R.word.zh[0]], ops: R.pad.ops }); }
  }
  function say(s, id, a, now) {
    const R = s.R, x = typeof a.x === 'string' ? a.x.trim().slice(0, 40) : '', g = R.try[id] = R.try[id] || { at: -1e9, miss: 0, cool: 0, seen: [] }; if (!x) return { err: 'no' };
    if (a.q != null && g.seen.includes(a.q)) return { ok: true, again: true }; // the same message arrived twice
    if (now < g.cool) return { err: 'cool', left: g.cool - now }; if (now - g.at < GAP) return { err: 'slow' }; // too fast: nothing is counted and no pause gets longer
    if (g.cool) g.cool = g.miss = 0; g.at = now; if (a.q != null) { g.seen.push(a.q); if (g.seen.length > 20) g.seen.shift(); }
    const m = match(R.word, x); if (m === 2) { const n = solve(s, id, now); if (!waiting(s).length) finish(s, now); return { ok: true, m, n }; }
    if (++g.miss >= MISSES) { g.cool = now + PAUSE; g.miss = 0; } K.note(s, m ? { t: 'near', id, x, to: [id] } : { t: 'g', id, x, r: key(s), ...(tells(R.word, x) ? { to: [id] } : {}) }); return { ok: true, m, cool: g.cool > now ? PAUSE : 0 };
  }

  // ---------- the gallery ----------
  // All drawings, without names, in a new order. Everyone picks the best and the funniest one, but never their own.
  function show(s, now) {
    const l = s.art || []; if (l.length < 2 || !K.humans(s).some(p => p.on)) return old.act(s, 'table', { t: 'end' }, now);
    const i = l.map((_, k) => k); for (let k = i.length - 1; k > 0; k--) { const j = rnd(k + 1); [i[k], i[j]] = [i[j], i[k]]; } s.R = { order: i, ballot: {}, win: null, bt: {}, pts: {} }; go(s, 'gallery', now, s.set.timer ? 75000 : 0);
  }
  const pic = (s, i) => s.art[s.R.order[i]], voters = s => K.live(s).filter(p => !p.bot && !s.R.ballot[p.id] && s.art.some(a => a.by !== p.id)).map(p => p.id);
  function count(s, now) { // no votes, no winner. The same number of votes: they share it
    const R = s.R, b = Object.values(R.ballot); R.win = [0, 1].map(k => { const c = R.order.map((_, i) => b.filter(x => x[k] === i).length), n = Math.max(0, ...c); return n ? { n, who: c.map((x, i) => x === n ? i : -1).filter(i => i >= 0) } : null; }); go(s, 'voted', now);
  }
  const vote_ = (s, id, v) => v === null || (Number.isInteger(v) && v >= 0 && v < s.art.length && pic(s, v).by !== id);
  // The steps of one drawing, for the gallery.
  K.picture = (s, id, k) => ['gallery', 'voted'].includes(s.phase) && drawing(s) && s.art[s.R.order[k]] ? pic(s, k).ops : null;

  function act(s, id, a, now) {
    const R = s.R, boss = id === 'table' || id === s.lead, me = P(s, id);
    switch (a.t) {
      case 'word': if (s.phase !== 'word' || id !== R.artist || ![0, 1, 2].includes(a.v)) break; choose(s, a.v, now); return { ok: true };
      case 'say': if (s.phase !== 'draw' || !R.elig.includes(id) || R.got.some(g => g.id === id)) break; return say(s, id, a, now);
      case 'got': if (s.phase !== 'draw' || !s.pass || !boss || !R.elig.includes(a.who)) break; solve(s, a.who, now); finish(s, now); return { ok: true };
      case 'ballot': if (s.phase !== 'gallery' || !me || me.sit || R.ballot[id] || !Array.isArray(a.v) || a.v.length !== 2 || !a.v.every(v => vote_(s, id, v))) break; R.ballot[id] = a.v.slice(); if (!voters(s).length) count(s, now); return { ok: true };
      case 'next': if (!boss) break; if (s.phase === 'drawn') next(s, now); else if (s.phase === 'word') choose(s, rnd(3), now); else if (s.phase === 'gallery') count(s, now); else if (s.phase === 'voted') old.act(s, 'table', { t: 'end' }, now); else finish(s, now); return { ok: true };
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
  K.pending = s => !drawing(s) ? old.pending(s) : s.phase === 'word' ? K.live(s).filter(p => p.id === s.R.artist).map(p => p.id) : s.phase === 'draw' && !s.pass ? waiting(s) : s.phase === 'gallery' ? voters(s) : [];

  // ---------- lines ----------
  // A drawing is a list of small steps: s starts a line (color, place, width, time), m moves on (places, time), u undoes a line, x clears the board.
  // Color 6 is the eraser. The time is in ms since the drawing began, so the drawing can be played back later.
  const ok = v => Number.isInteger(v) && v >= 0 && v <= 1000;
  K.lay = (pad, list, now) => {
    const at = t => pad.last = Math.max(pad.last, Math.min(Number.isInteger(t) && t >= 0 ? t : pad.last, Math.max(0, Math.round(now - pad.t0 + 1500))));
    for (const o of list.slice(0, 200)) {
      const k = Array.isArray(o) ? o[0] : '', full = pad.size > MAXPTS;
      if (k === 's' && ok(o[2]) && ok(o[3])) { pad.ops.push(full ? ['n'] : ['s', [0, 1, 2, 3, 4, 5, 6].includes(o[1]) ? o[1] : 0, o[2], o[3], [0, 1, 2, 3, 4].includes(o[4]) ? o[4] : 2, at(o[5])]); pad.size++; }
      else if (k === 'm' && o.length > 3 && o.length < 400 && o.length % 2 === 0 && o.slice(1, -1).every(ok)) { pad.ops.push(full ? ['n'] : ['m', ...o.slice(1, -1), at(o[o.length - 1])]); pad.size += o.length / 2 - 1; }
      else pad.ops.push(k === 'u' || k === 'x' ? [k, at(o[1])] : ['n']);
    }
  };
  // The board this person sees right now, and whether they are the one drawing on it.
  K.canvas = (s, id) => s.set.game === 'draw' && ['draw', 'drawn'].includes(s.phase) ? { r: key(s), pad: s.R.pad, mine: s.phase === 'draw' && !!id && id === s.R.artist } : null;
  K.ink = (s, id, n, list, now) => { const c = K.canvas(s, id); if (!c || !c.mine || n !== c.pad.ops.length || !Array.isArray(list)) return false; K.lay(c.pad, list, now); return true; };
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
  // Put the next steps of a doodle on the board. Moves that belong together become one step.
  const lay = (pad, list) => { let fresh = true; for (const [at, o] of list) { const l = pad.ops[pad.ops.length - 1], t = pad.last = Math.round(at); pad.size++; if (o[0] === 's') pad.ops.push(['s', o[1], o[2], o[3], 2, t]); else if (!fresh && l && l[0] === 'm' && l.length < 80) l.splice(-1, 1, o[1], o[2], t); else pad.ops.push(['m', o[1], o[2], t]); fresh = false; } };
  K.doodle = (pad, name) => lay(pad, sketch(name));

  // ---------- the clock, and the bots ----------
  K.tick = (s, now) => {
    if (!drawing(s)) return old.tick(s, now); s.clock = now; for (const p of s.players) if (!p.bot) p.off = p.on ? 0 : p.off || now; if (s.phase === 'drawn' || s.phase === 'voted') return false;
    if (s.phase === 'gallery') { if ((s.dl && now >= s.dl + K.LATE) || !voters(s).length) { count(s, now); return true; } return false; }
    const R = s.R, a = P(s, R.artist); let ch = false;
    if (!a || (!a.bot && !a.on)) { R.away = R.away || now; if (!a || now - R.away > AWAY) { if (s.phase === 'word') next(s, now); else finish(s, now); return true; } } else R.away = 0;
    if (s.phase === 'word') { if (a.bot) { R.bt.w = R.bt.w || now + 1900; if (now > R.bt.w) { choose(s, rnd(3), now); return true; } } if (s.dl && now >= s.dl) { choose(s, rnd(3), now); return true; } return false; }
    const t = now - R.t0;
    if (R.plan) { let n = 0; while (n < R.plan.length && R.plan[n][0] <= t) n++; if (n) lay(R.pad, R.plan.splice(0, n)); }
    for (const id of waiting(s)) {
      if (!P(s, id).bot) continue; const b = R.bt[id] = R.bt[id] || { at: now + 6000 + rnd(7000), sure: 15000 + rnd(26000), left: 2 + rnd(3) }; if (now < b.at) continue; b.at = now + 3500 + rnd(6000); if (R.pad.size < 40) continue;
      if (t > b.sure) solve(s, id, now); else if (b.left-- > 0) { const l = W.list.filter(x => x !== R.word && (Math.random() < .4 || x.kind === R.word.kind) && x.lv < 3), w = l[rnd(l.length)]; if (!match(R.word, w.en[0]) && !match(R.word, w.zh[0])) K.note(s, { t: 'g', id, x: [w.en[0], w.zh[0]], r: key(s) }); } else continue; ch = true;
    }
    const f = t / (s.span || 75000), h = f > .8 ? 3 : f > .6 ? 2 : f > .35 ? 1 : 0; if (h !== R.hint) { R.hint = h; ch = true; }
    if ((s.dl && now >= s.dl) || (!s.pass && !waiting(s).length)) { finish(s, now); return true; }
    return ch;
  };

  // Blanks for each letter, then the kind of word, then a letter or two.
  function hint(R) {
    const e = R.word.en[0], z = R.word.zh[0], mid = Math.floor(e.length * .6), show = i => (R.hint > 1 && i === 0) || (R.hint > 2 && e.length > 4 && i === mid);
    return { en: [...e].map((c, i) => c === ' ' || c === '-' ? c : show(i) ? c : '_'), zh: [...z].map((c, i) => R.hint > 2 && z.length > 1 && i === 0 ? c : '_'), kind: R.hint ? W.kinds[R.word.kind] : null };
  }
  K.view = (s, id, now) => {
    const v = old.view(s, id, now); if (!drawing(s)) return v; const R = s.R; v.pend = K.pending(s);
    if (s.phase === 'gallery' || s.phase === 'voted') { // who drew what stays a secret until the votes are counted. Only your own drawings are marked
      const open = s.phase === 'voted'; v.R = { r: key(s) + 'g', arts: R.order.map((_, i) => { const a = pic(s, i); return { w: a.w, own: !!v.me && a.by === v.me, ...(open ? { by: a.by } : {}) }; }), done: Object.keys(R.ballot), mine: v.me ? R.ballot[v.me] || null : null, ...(open ? { win: R.win } : {}) }; v.total = v.n = s.n; return v;
    }
    const mine = !!v.me && v.me === R.artist, o = v.R = { artist: R.artist, r: key(s), lv: R.lv, m: R.m, base: s.set.base, elig: R.elig, got: R.got }, g = v.me && R.try[v.me];
    v.total = s.n + K.live(s).reduce((a, p) => a + Math.max(0, s.set.rounds - (p.turns || 0)), 0);
    if (s.phase === 'word') { if (mine) o.words = R.three.map(w => [w.en[0], w.zh[0], w.kind]); return v; }
    if (s.phase === 'drawn' || mine) o.word = [R.word.en[0], R.word.zh[0]]; else o.hint = hint(R); if (g && g.cool > now) o.cool = g.cool - now; if (s.phase === 'drawn') o.art = R.art; return v;
  };
  Object.assign(K, { match, words: W, tidy, SIMP, edits: far, single: w => one(one(w)) }); return K;
});
