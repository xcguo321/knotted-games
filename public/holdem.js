// Texas Hold'em: dealing, blinds, betting, side pots, hand rankings, and five kinds of bot.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./race.js')); else root.KNOT = make(root.KNOT);
})(typeof self !== 'undefined' ? self : this, function (K) {
  const rnd = n => Math.floor(Math.random() * n), P = (s, id) => s.players.find(p => p.id === id);
  // Everyone starts with the same play chips. The blinds go up every five hands.
  const CHIPS = 1000, EVERY = 5, LEVELS = [[5, 10], [10, 20], [15, 30], [25, 50], [50, 100], [75, 150], [100, 200], [150, 300], [200, 400], [300, 600], [500, 1000]];

  // ---------- hands ----------
  // A card is a number: its rank (0 is a two, 12 an ace) times 4, plus its suit.
  const B = 13 ** 5, run = m => { for (let h = 12; h > 3; h--) if ((m >> (h - 4) & 31) === 31) return h; return (m & 4111) === 4111 ? 3 : -1; }; // the top of a straight. 4111 is A 2 3 4 5
  const highs = (m, k) => { let v = 0; for (let r = 12; r >= 0 && k; r--) if (m >> r & 1) { v = v * 13 + r; k--; } return v; };
  // The value of the best five out of up to seven cards. Bigger is better. Divided by B it is the kind: 0 high card ... 8 straight flush.
  function value(c) {
    const n = new Uint8Array(13), s = [0, 0, 0, 0], k = [0, 0, 0, 0]; let m = 0, four = -1, t0 = -1, t1 = -1, p0 = -1, p1 = -1;
    for (const x of c) { const r = x >> 2, q = x & 3; n[r]++; s[q] |= 1 << r; k[q]++; m |= 1 << r; } const f = k.findIndex(x => x > 4); if (f >= 0) { const h = run(s[f]); if (h >= 0) return 8 * B + h; }
    for (let r = 12; r >= 0; r--) { if (n[r] === 4) four = r; else if (n[r] === 3) t0 < 0 ? t0 = r : t1 = r; else if (n[r] === 2) p0 < 0 ? p0 = r : p1 < 0 ? p1 = r : 0; }
    if (four >= 0) return 7 * B + four * 13 + highs(m & ~(1 << four), 1); if (t0 >= 0 && (t1 >= 0 || p0 >= 0)) return 6 * B + t0 * 13 + Math.max(t1, p0); if (f >= 0) return 5 * B + highs(s[f], 5); const h = run(m); if (h >= 0) return 4 * B + h;
    if (t0 >= 0) return 3 * B + t0 * 169 + highs(m & ~(1 << t0), 2); if (p1 >= 0) return 2 * B + p0 * 169 + p1 * 13 + highs(m & ~(1 << p0 | 1 << p1), 1); return p0 >= 0 ? B + p0 * 2197 + highs(m & ~(1 << p0), 3) : highs(m, 5);
  }
  const kind = v => Math.floor(v / B);
  function best(c) { let b = c, v = -1; if (c.length < 6) return c; for (let i = 0; i < c.length; i++) for (let j = i + (c.length === 7 ? 1 : 0); j < (c.length === 7 ? c.length : i + 1); j++) { const h = c.filter((_, k) => k !== i && k !== j), x = value(h); if (x > v) { v = x; b = h; } } return b; }

  // ---------- one hand ----------
  const inHand = s => s.R.seats.filter(i => !s.R.fold.includes(i)), able = s => inHand(s).filter(i => P(s, i).score > 0), after = (s, id) => { const l = s.R.seats, i = l.indexOf(id); return l.slice(i + 1).concat(l.slice(0, i + 1)); };
  const pay = (s, id, n) => { const p = P(s, id), x = Math.max(0, Math.min(n, p.score)); p.score -= x; s.R.bet[id] += x; s.R.put[id] += x; return x; }, pot = s => Object.values(s.R.put).reduce((a, b) => a + b, 0);
  function finish(s, now) { K.endGame(s, now); s.players.forEach(p => { p.night += Math.round(p.score / 100) - p.score; }); } // tonight's table counts a hundred chips as one point
  function hand(s, now) {
    const L = s.players.filter(p => p.score > 0).map(p => p.id); if (L.length < 2 || !K.humans(s).some(p => p.score > 0) || (s.set.rounds < 99 && s.n >= s.set.rounds)) return finish(s, now); s.n++;
    const all = s.players.map(p => p.id), i = all.indexOf(s.btn); s.btn = all.slice(i + 1).concat(all.slice(0, i + 1)).find(x => L.includes(x)); const blind = LEVELS[Math.min(LEVELS.length - 1, Math.floor((s.n - 1) / EVERY))], d = K.shuffle([...Array(52).keys()]);
    const R = s.R = { seats: L, btn: s.btn, blind, deck: d, hole: {}, board: [], bet: {}, put: {}, fold: [], did: {}, can: {}, last: {}, cur: blind[1], min: blind[1], street: 0, ups: 0, turn: null, run: false, show: [], pots: [], win: {}, best: {}, bt: {}, pts: {}, k: 0 };
    for (const x of L) { R.bet[x] = R.put[x] = 0; R.can[x] = true; R.hole[x] = [d.pop(), d.pop()]; } const o = after(s, s.btn), small = L.length === 2 ? s.btn : o[0], big = L.length === 2 ? o[0] : o[1]; R.small = small; R.big = big; R.last[small] = ['sb', pay(s, small, blind[0])]; R.last[big] = ['bb', pay(s, big, blind[1])]; step(s, big, now);
  }
  // Does this player still have a decision to make in this round of betting?
  function need(s, i) { const R = s.R; if (R.fold.includes(i) || !P(s, i).score) return false; const o = inHand(s).filter(x => x !== i); return o.some(x => P(s, x).score > 0) ? R.bet[i] < R.cur || !R.did[i] : R.bet[i] < Math.max(...o.map(x => R.bet[x])); }
  function step(s, from, now) {
    const R = s.R; R.k++; if (inHand(s).length < 2) return award(s, now); const next = after(s, from).find(i => need(s, i)); if (!next) return close(s, now);
    R.turn = next; R.away = 0; K.go(s, 'bets', now, s.set.timer * 1000);
  }
  function close(s, now) { // the betting for these cards is over
    const R = s.R; if (R.street === 3) return award(s, now); for (const i of R.seats) { R.bet[i] = 0; R.can[i] = true; if (R.last[i] && !['fold', 'allin'].includes(R.last[i][0])) delete R.last[i]; } R.did = {}; R.cur = R.ups = 0; R.min = R.blind[1];
    if (able(s).length < 2) { R.run = true; R.turn = null; R.show = inHand(s); K.go(s, 'bets', now); s.dl = now + 1600; } else open(s, now); // nobody left to bet, so the rest of the cards are turned over one by one
  }
  function open(s, now) {
    const R = s.R; if (R.street === 3) return award(s, now); R.street++; for (let i = R.street === 1 ? 3 : 1; i--;) R.board.push(R.deck.pop()); R.k++;
    if (R.run) { K.go(s, 'bets', now); s.dl = now + (R.street === 3 ? 1700 : 1500); } else step(s, R.btn, now);
  }
  function bet(s, id, a, now) {
    const R = s.R, me = P(s, id), call = R.cur - R.bet[id], all = me.score + R.bet[id];
    if (a.v === 'fold') { R.fold.push(id); R.last[id] = ['fold']; } else if (a.v === 'call') { const x = pay(s, id, call); R.last[id] = call > 0 ? [me.score ? 'call' : 'allin', x] : ['check']; }
    else { // to: the size of the whole bet after raising
      const to = Math.min(Math.round(a.to), all), up = to - R.cur; if (!R.can[id] || up <= 0 || (up < R.min && to < all)) return false; const first = !R.cur; pay(s, id, to - R.bet[id]);
      R.push = { id, street: R.street, folds: R.fold.length }; if (up >= R.min) { R.min = up; for (const i of R.seats) R.can[i] = true; } R.cur = to; R.ups++; R.last[id] = [me.score ? first ? 'bet' : 'raise' : 'allin', to]; // a short all-in does not let the others raise again
    }
    R.did[id] = true; R.can[id] = false; step(s, id, now); return true;
  }
  const quick = (s, id, now) => bet(s, id, { v: s.R.cur > s.R.bet[id] ? 'fold' : 'call' }, now);
  // A bluff that worked: a bet or raise after the last card made everyone fold, and at least one of them had the better hand. Only the count is kept, never the cards.
  function bluffed(s, id) { const R = s.R, w = R.push, v = i => value(R.hole[i].concat(R.board)); return !!w && w.id === id && w.street === 3 && R.fold.slice(w.folds).some(i => v(i) > v(id)); }
  function award(s, now) {
    const R = s.R, live = inHand(s), was = { ...R.put }; if (live.length === 1 && bluffed(s, live[0])) K.stat(s, live[0], 'bluff', n => (n || 0) + 1); const top = R.seats.slice().sort((a, b) => R.put[b] - R.put[a]), over = R.put[top[0]] - R.put[top[1]]; if (over > 0) { P(s, top[0]).score += over; R.put[top[0]] -= over; } // the part of a bet that nobody matched goes back
    if (live.length > 1) { R.show = live; live.forEach(i => { R.best[i] = value(R.hole[i].concat(R.board)); }); } let low = 0, left = pot(s);
    for (const lv of [...new Set(live.map(i => R.put[i]))].sort((a, b) => a - b)) { // the main pot first, then the side pots
      const sum = R.seats.reduce((a, i) => a + Math.min(R.put[i], lv) - Math.min(R.put[i], low), 0), who = live.filter(i => R.put[i] >= lv), hi = Math.max(...who.map(i => R.best[i] || 0)), w = after(s, R.btn).filter(i => who.includes(i) && (R.best[i] || 0) === hi), each = Math.floor(sum / w.length); low = lv; if (!sum) continue;
      w.forEach((i, k) => { const x = each + (k < sum - each * w.length ? 1 : 0); R.win[i] = (R.win[i] || 0) + x; P(s, i).score += x; }); left -= sum; const p = R.pots[R.pots.length - 1]; if (p && p.who.join() === w.join()) p.n += sum; else R.pots.push({ n: sum, who: w });
    }
    if (left > 0) { const i = R.pots.length ? R.pots[R.pots.length - 1].who[0] : live[0]; P(s, i).score += left; R.win[i] = (R.win[i] || 0) + left; }
    R.turn = null; R.k++; R.out = R.seats.filter(i => !P(s, i).score); R.out.forEach(i => { s.bust[i] = s.n + was[i] / 1e7; }); K.go(s, 'showdown', now, s.pass ? 0 : live.length > 1 ? 9000 : 3600);
  }

  // ---------- the bots ----------
  // stay: how good a hand must be to stay in. up: how good to raise. bluff: how often it raises with nothing. love: how much it likes to call. An average hand is 1.
  const STYLES = { careful: { stay: 1.22, up: 1.8, bluff: .02, love: -.05 }, curious: { stay: .8, up: 1.75, bluff: .06, love: .07 }, bold: { stay: .95, up: 1.34, bluff: .2, love: .02 }, stubborn: { stay: .86, up: 2.2, bluff: .01, love: .14 }, steady: { stay: 1.02, up: 1.55, bluff: .07, love: 0 } };
  function chance(s, id, n, tries = 200) { // play the hand out many times against unknown cards
    const mine = s.R.hole[id], board = s.R.board, d = []; for (let i = 0; i < 52; i++) if (!mine.includes(i) && !board.includes(i)) d.push(i); let won = 0;
    for (let t = 0; t < tries; t++) { const k = 5 - board.length + n * 2; for (let i = 0; i < k; i++) { const j = i + rnd(d.length - i), x = d[i]; d[i] = d[j]; d[j] = x; } const b = board.concat(d.slice(0, 5 - board.length)), v = value(mine.concat(b)); let same = 1, lost = false; for (let o = 0; o < n && !lost; o++) { const q = 5 - board.length + o * 2, w = value([d[q], d[q + 1]].concat(b)); if (w > v) lost = true; else if (w === v) same++; } if (!lost) won += 1 / same; }
    return won / tries;
  }
  function mind(s, id) {
    const R = s.R, z = STYLES[s.style[id]] || STYLES.steady, n = Math.min(4, inHand(s).length - 1), me = P(s, id), call = Math.min(me.score, R.cur - R.bet[id]), all = me.score + R.bet[id], p = pot(s), big = R.blind[1], r = Math.random(), risk = call / me.score;
    const e = chance(s, id, n) - (R.street ? .13 : .05) * Math.min(1, call / Math.max(1, p - call)), rel = e * (n + 1), strong = rel > z.up + R.ups * .22, bluff = Math.random() < z.bluff && risk < .15 && R.ups < 2;
    if (R.can[id] && all > R.cur && ((strong && r < .8) || bluff)) { let to = R.cur + Math.max(R.min, Math.round((.45 + Math.random() * .5) * (p + call) / 5) * 5); if (to > all * .72) to = strong ? all : Math.min(all, R.cur + R.min); return { v: 'raise', to }; }
    if (call <= 0) return { v: 'call' }; const odds = call / (p + call); return e > odds + risk * .13 - z.love && (R.street || rel > z.stay - (call < big ? .15 : 0)) ? { v: 'call' } : { v: 'fold' };
  }

  K.plug('poker', {
    min: 2, rounds: [10, 20, 99], times: [0, 20, 30, 45], def: s => [20, s.local ? 0 : 30],
    start(s, now) { const L = K.live(s); s.bust = {}; L.forEach(p => { p.score = CHIPS; }); s.btn = L[rnd(L.length)].id; s.style = {}; const k = K.shuffle(Object.keys(STYLES)); L.filter(p => p.bot).forEach((p, i) => { s.style[p.id] = k[i % k.length]; }); hand(s, now); },
    pending: s => s.phase === 'bets' && s.R.turn ? [s.R.turn] : [],
    act(s, id, a, now, boss) {
      if (a.t === 'bet' && s.phase === 'bets' && id === s.R.turn && ['fold', 'call', 'raise'].includes(a.v)) return (a.v !== 'raise' || Number.isFinite(a.to)) && bet(s, id, a, now) ? { ok: true } : null;
      if (a.t === 'next' && boss) { if (s.phase === 'showdown') hand(s, now); else if (s.R.run) open(s, now); else quick(s, s.R.turn, now); return { ok: true }; } return null;
    },
    stop(s, now) { if (s.phase === 'bets') for (const i of s.R.seats) P(s, i).score += s.R.put[i]; finish(s, now); }, // stopping in the middle of a hand gives the bets back
    tick(s, now) {
      const R = s.R; if (!K.humans(s).some(p => p.on)) return false; if (s.phase === 'showdown') { if (s.dl && now >= s.dl) { hand(s, now); return true; } return false; } if (R.run) { if (now >= s.dl) { open(s, now); return true; } return false; }
      const p = P(s, R.turn); if (p.bot) { if (R.bt.k !== R.k) R.bt = { k: R.k, at: now + 800 + rnd(1700) }; else if (now >= R.bt.at) { bet(s, p.id, mind(s, p.id), now) || quick(s, p.id, now); return true; } return false; }
      if (p.on) R.away = 0; else R.away = R.away || now; if ((s.dl && now >= s.dl) || (R.away && now - R.away > 4000)) { quick(s, p.id, now); return true; } return false; // out of time: check if that is free, otherwise fold
    },
    view(s, me, now, v) {
      const R = s.R, done = s.phase === 'showdown', o = { seats: R.seats, btn: R.btn, small: R.small, big: R.big, blind: R.blind, rise: EVERY - (s.n - 1) % EVERY, board: R.board, bet: R.bet, fold: R.fold, last: R.last, turn: R.turn, cur: R.cur, min: R.min, street: R.street, pot: pot(s), run: R.run, style: s.style, show: {} };
      if (me && R.hole[me]) { o.mine = R.hole[me]; o.can = R.can[me]; o.kind = kind(value(R.hole[me].concat(R.board))); } for (const i of R.show) o.show[i] = R.hole[i];
      if (done) { o.win = R.win; o.pots = R.pots; o.out = R.out; o.kinds = {}; o.five = {}; for (const i in R.best) { o.kinds[i] = kind(R.best[i]); o.five[i] = best(R.hole[i].concat(R.board)); } } v.total = s.set.rounds; return o;
    }
  });
  Object.assign(K, { value, kind, best, holdem: { hand, bet, award, mind, chance, STYLES, CHIPS, LEVELS } }); return K;
});
