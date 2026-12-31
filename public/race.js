// Reaction Race: Classic, Reverse and Sudden Death.
// Every round is planned on the server. Each phone plays the same plan by a shared clock and measures the time from the moment the object is on its own screen,
// so a slow connection is no disadvantage. The server checks that the time it is told is possible.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./colors.js')); else root.KNOT = make(root.KNOT);
})(typeof self !== 'undefined' ? self : this, function (K) {
  const { rnd, pick } = K, P = (s, id) => s.players.find(p => p.id === id), least = n => x => x == null ? n : Math.min(x, n);
  // Objects in one row look alike on purpose. Their pictures are in things.js, the same on every phone.
  const SETS = ['apple green_apple tomato cherries strawberry peach', 'orange orange_slice lemon lime pumpkin', 'soccer basketball tennis baseball beach_ball', 'red_yarn blue_yarn green_yarn red_button blue_button',
    'heart pink_heart star red_balloon blue_balloon', 'daisy sunflower blossom tulip rose', 'sun moon cloud rain_cloud lightning', 'tea mug juice milk bubble_tea', 'pink_donut brown_donut cupcake cake ice_cream', 'bread croissant bagel pretzel cookie',
    'bear koala mouse lion tiger', 'orange_fish blue_fish pufferfish whale crab', 'red_mitten blue_mitten sock hat scarf', 'red_car blue_car taxi bus truck', 'key lock bell bulb clock', 'ladybug bee butterfly snail spider', 'green_leaf red_leaf cactus mushroom tree'
  ].map((x, i) => ({ id: 'r' + i, l: x.split(' ') }));
  const LOOK = 3000, COUNT = 3000, EARLY = 100, AHEAD = 1200; // nobody can react in less than a tenth of a second

  function heat(s, now, who, tie) {
    s.n++; const mode = s.set.mode, row = K.shuffle(K.deal(s, SETS).l), target = row[0], look = LOOK + (s.n === 1 ? 2100 : 0), seq = [], pace = 1 - .36 * Math.min(1, (s.n - 1) / 14); // the first round waits until the name of the game is gone
    let at = look + COUNT + 450 + rnd(1500), quick = pace; const add = (e, ms) => { seq.push([e, Math.round(at), Math.round(ms)]); at += ms + (170 + rnd(900)) * quick; quick *= .95; }, show = () => Math.max(430, (620 + rnd(420)) * quick); // faster and faster, but always long enough to see what it is
    if (mode === 'reverse') { for (let n = 1 + rnd(5); n--;) add(target, show()); add(Math.random() < .8 ? row[1] : pick(SETS.filter(x => !x.l.includes(target))).l[0], 2200); }
    else { let last = ''; for (let n = rnd(6) + (Math.random() < .3 ? rnd(4) : 0); n--;) { let e; do e = Math.random() < .72 ? pick(row) : pick(pick(SETS).l); while (e === target || e === last); add(e, show()); last = e; } add(target, 2300); }
    const go = seq.length - 1, plan = {}; who = who || K.live(s).map(p => p.id);
    who.filter(i => P(s, i).bot).forEach(i => { plan[i] = { ms: Math.round(350 + Math.abs(K.gauss()) * 170 + rnd(150)), wrong: seq.findIndex((q, k) => k < go && (mode === 'reverse' ? k > 0 : row.includes(q[0])) && Math.random() < .05) }; });
    s.R = { k: s.n, mode, target, seq, go, look, t0: now, who, tie: !!tie, out: [], why: {}, taps: {}, by: null, ms: 0, gone: [], again: null, close: 0, sent: 0, plan, pts: {}, bt: {} }; K.go(s, 'race', now);
  }
  const wrong = (R, id, why) => { R.out.push(id); R.why[id] = why; };
  // Who won the round, or who has to leave. If two people have exactly the same time, only they play again. Everything else stays as it is.
  function judge(s, now) {
    const R = s.R, q = R.seq[R.go]; if (now >= R.t0 + q[1]) for (const i in R.plan) if (!R.out.includes(i) && R.taps[i] == null && P(s, i) && now >= R.t0 + q[1] + R.plan[i].ms - 250) R.taps[i] = R.plan[i].ms;
    const good = R.who.filter(i => R.taps[i] != null && P(s, i)).sort((a, b) => R.taps[a] - R.taps[b]), same = ms => good.filter(i => R.taps[i] === ms); good.forEach(i => K.stat(s, i, 'react', least(R.taps[i]))); if (good.length) { R.by = good[0]; R.ms = R.taps[good[0]]; }
    if (R.mode === 'sudden') {
      const bad = R.who.filter(i => !good.includes(i)); if (bad.length === R.who.length) R.again = R.who.slice(); // the round would remove everyone, so it does not count
      else if (bad.length) R.gone = bad; else { const slow = same(R.taps[good[good.length - 1]]); if (slow.length > 1) R.again = slow; else R.gone = slow; }
      s.alive = s.alive.filter(i => !R.gone.includes(i) && P(s, i)); R.gone.forEach(i => { const p = P(s, i); if (p) p.score = s.field - s.alive.length - R.gone.length; }); s.alive.forEach(i => { P(s, i).score = s.field - s.alive.length; }); // your score is the number of players you outlasted
    } else if (good.length) { const top = same(R.ms); if (top.length > 1) { R.again = top; R.by = null; } else K.give(s, R.by, 'quick', 1); }
    const busy = R.who.some(i => P(s, i) && !P(s, i).bot && (R.taps[i] != null || R.out.includes(i))); s.idle = busy ? 0 : (s.idle || 0) + 1; K.go(s, 'raced', now, s.idle > 4 ? 0 : R.again || R.gone.length ? 3400 : 2900);
  }
  function onward(s, now) {
    const R = s.R, here = i => { const p = P(s, i); return p && !p.sit && (p.bot || p.on); }, again = R.again && R.again.filter(here); if (K.live(s).length < 2) return K.endGame(s, now);
    if (R.mode === 'sudden') return s.alive.length < 2 ? K.endGame(s, now) : heat(s, now, again && again.length > 1 ? again : s.alive.slice(), again && again.length > 1 && again.length < s.alive.length);
    if (again && again.length > 1) return heat(s, now, again, true); if (again && again.length === 1) K.give(s, again[0], 'quick', 1); // the other one is gone
    Math.max(...s.players.map(p => p.score)) >= s.set.rounds ? K.endGame(s, now) : heat(s, now);
  }
  const racing = s => s.R.who.filter(i => !s.R.out.includes(i) && P(s, i) && (P(s, i).bot || P(s, i).on));
  function hit(s, id, a, now) {
    const R = s.R, t = now - R.t0, me = P(s, id); if (!me || !R.who.includes(id) || R.out.includes(id) || R.taps[id] != null || t < R.look + COUNT - 200) return { err: 'no' };
    const q = R.seq[a.i]; if (!q || a.i < 0) wrong(R, id, 'early'); // nothing was on the screen
    else {
      const since = t - q[1]; if (since < -300) return { err: 'no' }; // this object has not been shown yet
      if (a.i !== R.go) wrong(R, id, 'wrong');
      else { let ms = Number.isFinite(a.ms) ? Math.round(a.ms) : since; if (!me.bot && !s.local) ms = Math.max(ms, since - (a.lag || 1200)); if (ms < EARLY) wrong(R, id, 'early'); else if (ms > q[2] + 200) return { err: 'no' }; else R.taps[id] = ms; }
    }
    if (R.taps[id] != null && R.mode !== 'sudden' && !R.close) R.close = s.local ? now : now + Math.max(350, Math.min(1200, (a.lag || 0) + 200)); // a faster tap may still be on its way
    if (!racing(s).some(i => R.taps[i] == null)) R.close = R.close || now; return { ok: true };
  }
  K.plug('race', {
    min: 2, rounds: [5, 10, 15], times: [0], modes: ['classic', 'reverse', 'sudden'], def: () => [10, 0], start: (s, now) => { s.idle = 0; s.alive = K.live(s).map(p => p.id); s.field = s.alive.length; heat(s, now); }, pending: () => [],
    act(s, id, a, now, boss) {
      if (a.t === 'hit' && s.phase === 'raced' && P(s, id)) { s.idle = 0; if (!s.dl) onward(s, now); return { ok: true }; } // too late to count, but someone is still playing
      if (a.t === 'hit') { const r = hit(s, id, a, now); if (r.ok && s.R.close && now >= s.R.close) judge(s, now); return r; }
      if (a.t === 'next' && boss) { s.phase === 'raced' ? onward(s, now) : judge(s, now); return { ok: true }; }
    },
    tick(s, now) {
      const R = s.R, t = now - R.t0; if (s.phase === 'raced') { if (s.dl && now >= s.dl && K.humans(s).some(p => p.on)) { onward(s, now); return true; } return false; } let ch = false;
      for (const i in R.plan) { const b = R.plan[i]; if (!P(s, i) || R.out.includes(i) || R.taps[i] != null) continue; const k = b.wrong >= 0 && t >= R.seq[b.wrong][1] + 420 ? b.wrong : t >= R.seq[R.go][1] + b.ms ? R.go : -1; if (k >= 0) { K.act(s, i, { t: 'hit', i: k, ms: k === R.go ? b.ms : 420 }, now); ch = true; } if (s.phase !== 'race') return true; }
      const q = R.seq[R.go]; if ((R.close && now >= R.close) || t > q[1] + q[2] + 700) { judge(s, now); return true; }
      const n = R.seq.filter(x => t >= x[1] - AHEAD).length; if (n !== R.sent) { R.sent = n; ch = true; } return ch;
    },
    view(s, me, now) { // the next object is sent about a second before it appears, never the whole plan
      const R = s.R, done = s.phase === 'raced', t = now - R.t0, o = { k: R.k, mode: R.mode, target: R.target, seq: done ? R.seq : R.seq.filter(x => t >= x[1] - AHEAD), look: R.look, t, t0: R.t0, who: R.who, tie: R.tie, out: R.out, why: R.why }; if (R.mode === 'sudden') o.alive = s.alive;
      return done ? Object.assign(o, { by: R.by, ms: R.ms, taps: R.taps, pts: R.pts, gone: R.gone, again: R.again, go: R.go }) : o;
    }
  });
  Object.assign(K, { SETS, race: { heat, judge } }); return K;
});
