// Guan Dan: four players, two fixed partnerships, two decks. What may be played, what beats what, tribute, levels, and the players that the computer runs.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./jokes.js')); else root.KNOT = make(root.KNOT);
})(typeof self !== 'undefined' ? self : this, function (K) {
  const P = (s, id) => s.players.find(p => p.id === id), rnd = n => Math.floor(Math.random() * n), all = n => [...Array(n).keys()], mate = i => (i + 2) % 4;

  // ---------- cards ----------
  // Every one of the 108 cards has its own number. c % 54 is its face: the rank (0 is a two, 12 an ace) times 4 plus the suit (1 is hearts), then the small and the big joker. Two cards with the same face come from different decks.
  const face = c => c % 54, rank = c => face(c) < 52 ? face(c) >> 2 : face(c) - 39, suit = c => face(c) & 3; // rank 13 is the small joker, 14 the big one
  const wild = (c, lv) => face(c) === lv * 4 + 1, order = (r, lv) => r > 12 ? r + 1 : r === lv ? 13 : r; // outside a sequence: 2 ... ace, the level of this hand, the small joker, the big joker

  // Everything that these cards can be. A wild card stands for whatever is missing, so there can be several answers. k is the kind:
  // s one card, p a pair, t three, f three and a pair, x a straight, d three pairs in a row, g two triples in a row. Bombs: b four to ten of a kind, y a straight flush, j all four jokers.
  // v is what counts when two of the same kind are compared, o the cards in the order in which they are shown, and as says what each wild card stands for.
  function reads(cs, lv) {
    const n = cs.length, W = cs.filter(c => wild(c, lv)), N = cs.filter(c => !wild(c, lv)), w = W.length, by = {}, out = []; for (const c of N) (by[rank(c)] = by[rank(c)] || []).push(c); const rs = Object.keys(by).map(Number);
    const fit = (k, v, need, q) => { // need: which ranks, and how many of each. All cards have to find a place
      const o = [], as = {}, left = W.slice(); let used = 0;
      for (const [r, m] of need) { const h = by[r] || []; if (h.length > m || (h.length < m && r > 12)) return; used += h.length; o.push(...h); for (let i = h.length; i < m; i++) { const c = left.pop(); if (c == null) return; if (r !== lv || (q != null && q !== 1)) as[c] = [r, q == null ? -1 : q]; o.push(c); } } if (used === N.length) out.push({ k, n, v, o, as });
    };
    const runs = (len, m) => { const l = []; for (let h = len - 2; h < 13; h++) l.push([h, all(len).map(i => [h - len + 1 + i < 0 ? 12 : h - len + 1 + i, m])]); return l; }; // rows of ranks. An ace may stand below the two, but a row never goes on past it
    if (n === 4 && N.length === 4 && rs.length === 2 && rs.every(r => r > 12 && by[r].length === 2)) return [{ k: 'j', n, v: 0, o: N, as: {} }]; if (!n || n > 10 || (n > 1 && !rs.length && n !== 2)) return out;
    const r = rs.length ? rs[0] : lv; if (rs.length < 2) { if (n === 1) fit('s', order(r, lv), [[r, 1]]); else if (n === 2) fit('p', order(r, lv), [[r, 2]]); else if (r < 13) fit(n === 3 ? 't' : 'b', order(r, lv), [[r, n]]); }
    if (n === 5) {
      for (const [a, b] of rs.length === 2 ? [[rs[0], rs[1]], [rs[1], rs[0]]] : rs.length === 1 && w === 2 && r !== lv ? [[r, lv]] : []) if (a < 13) fit('f', order(a, lv), [[a, 3], [b, 2]]); // two wild cards together are a pair of the level
      if (rs.every(r => r < 13)) { const q = N.every(c => suit(c) === suit(N[0])) ? suit(N[0]) : null; for (const [h, need] of runs(5, 1)) { if (q != null) fit('y', h, need, q); if (q == null || w) fit('x', h, need); } }
    }
    if (n === 6 && rs.every(r => r < 13)) { for (const [h, need] of runs(3, 2)) fit('d', h, need); for (const [h, need] of runs(2, 3)) fit('g', h, need); } return out.sort((a, b) => power(b) - power(a) || b.v - a.v);
  }
  const power = r => r.k === 'j' ? 12 : r.k === 'y' ? 6 : r.k === 'b' ? r.n > 5 ? r.n + 1 : r.n : 0; // how strong a bomb is: four, five, a straight flush, six to ten, the jokers
  const beats = (a, b) => { if (!b) return true; const p = power(a), q = power(b); return p || q ? p > q || (p === q && a.v > b.v) : a.k === b.k && a.n === b.n && a.v > b.v; };

  // ---------- finding moves ----------
  // A hand as a list of things to play, in as few turns as possible. Bombs stay whole. It looks at the own cards only.
  function plan(hand, lv) {
    const by = all(15).map(() => []), W = [], out = [], take = (k, ids) => { out.push({ k, c: ids }); }; for (const c of hand) wild(c, lv) ? W.push(c) : by[rank(c)].push(c); if (by[13].length === 2 && by[14].length === 2) take('j', by[13].splice(0).concat(by[14].splice(0)));
    for (let r = 0; r < 13; r++) if (by[r].length > 3) take('b', by[r].splice(0)); const seq = []; // straight flushes, straights, pairs and triples in a row
    for (let q = 0; q < 4; q++) for (let h = 3; h < 13; h++) { const ids = all(5).map(i => by[h - 4 + i < 0 ? 12 : h - 4 + i].find(c => suit(c) === q)); if (ids.every(c => c != null)) seq.push({ k: 'y', ids, h, gain: .8 }); }
    for (const [k, len, m, gain] of [['g', 2, 3, 0], ['d', 3, 2, 0], ['x', 5, 1, 0]]) for (let h = len - 2; h < 13; h++) { const rs = all(len).map(i => h - len + 1 + i < 0 ? 12 : h - len + 1 + i); if (rs.every(r => by[r].length >= m)) seq.push({ k, rs, m, h, gain: gain - h * .012 }); }
    const turns = c => { let one = 0, two = 0, three = 0, high = 0; for (let r = 0; r < 15; r++) { const n = c[r]; if (n === 1) { one++; if (r > 11 || r === lv) high++; } else if (n === 2) two++; else if (n === 3) three++; } return one + three + Math.max(0, two - three) - high * .3; }; let best = { t: turns(by.map(l => l.length)), use: [] }, looks = 0;
    const look = (c, gone, use, from, plus) => { for (let i = from; i < seq.length && looks < 1500; i++) { const q = seq[i], d = c.slice(), g = gone; looks++; if (q.ids) { if (q.ids.some(x => g.includes(x))) continue; q.ids.forEach(x => { d[rank(x)]--; }); } else q.rs.forEach(r => { d[r] -= q.m; }); if (d.some(n => n < 0)) continue; const u = use.concat(q), p = plus + 1 - q.gain, t = turns(d) + p; if (t < best.t - .01) best = { t, use: u }; if (u.length < 3) look(d, q.ids ? g.concat(q.ids) : g, u, i, p); } }; look(by.map(l => l.length), [], [], 0, 0);
    const drop = ids => ids.forEach(c => { const l = by[rank(c)]; l.splice(l.indexOf(c), 1); }); best.use.filter(q => q.ids).forEach(q => { drop(q.ids); take('y', q.ids); }); best.use.filter(q => q.rs).forEach(q => { const ids = q.rs.flatMap(r => by[r].slice(0, q.m)); drop(ids); take(q.k, ids); });
    const three = [], two = [], one = []; by.forEach(l => { if (l.length) (l.length === 3 ? three : l.length === 2 ? two : one).push(l); }); const val = l => order(rank(l[0]), lv);
    if (W.length && three.length) { three.sort((a, b) => val(b) - val(a)); take('b', three.shift().concat(W.pop())); } if (W.length === 2 && two.length > 2) { const i = two.findIndex(l => rank(l[0]) < 13); if (i >= 0) take('b', two.splice(i, 1)[0].concat(W.splice(0))); } // a wild card is worth most in a bomb
    three.sort((a, b) => val(a) - val(b)); two.sort((a, b) => val(a) - val(b)); for (const l of three) { const p = two.length && val(two[0]) < 12 ? two.shift() : null; take(p ? 'f' : 't', p ? l.concat(p) : l); } two.forEach(l => take('p', l)); one.forEach(l => take('s', l)); if (W.length) take(W.length > 1 ? 'p' : 's', W);
    for (const g of out) { const l = reads(g.c, lv); g.r = l.find(r => r.k === g.k) || l[0]; } return out;
  }
  // Every sensible way to beat what lies on the table, or to open when top is empty. The cheapest comes first: what does not tear the hand apart, and does not waste high cards or bombs.
  function moves(hand, lv, top) {
    const pl = plan(hand, lv), at = new Map(); pl.forEach((g, i) => g.c.forEach(c => at.set(c, i))); const W = hand.filter(c => wild(c, lv)), by = all(15).map(() => []), out = [], seen = new Set(); for (const c of hand) if (!wild(c, lv)) by[rank(c)].push(c);
    by.forEach(l => l.sort((a, b) => pl[at.get(a)].c.length - pl[at.get(b)].c.length)); // the cards that are free come first
    const add = ids => { const key = ids.map(face).sort((a, b) => a - b).join(); if (seen.has(key)) return; seen.add(key); for (const r of reads(ids, lv)) if (beats(r, top)) { const g = new Set(ids.map(c => at.get(c))), whole = [...g].every(i => pl[i].c.every(c => ids.includes(c))), b = power(r); let cost = b ? 9 + b * .7 + r.v * .05 : r.k === 's' || r.k === 'p' ? Math.max(0, r.v - 6) * .55 + r.v * .1 : r.v * .2; if (!whole) for (const i of g) cost += power(pl[i].r) ? 7 : pl[i].c.length > 1 ? 2.2 : 0; if (!b) cost += ids.filter(c => wild(c, lv)).length * 3.5; out.push({ c: r.o, r, cost, whole }); if (top) break; } };
    const grab = (r, m) => { const l = by[r] || []; if (r > 12 && l.length < m) return null; const k = Math.max(0, m - l.length); return k <= W.length ? l.slice(0, m).concat(W.slice(0, k)) : null; }, row = (len, m, h) => { let free = W.slice(); const ids = []; for (let i = 0; i < len; i++) { const l = by[h - len + 1 + i < 0 ? 12 : h - len + 1 + i], g = l.slice(0, m); while (g.length < m && free.length) g.push(free.pop()); if (g.length < m) return null; ids.push(...g); } return ids; };
    pl.forEach(g => add(g.c)); const k = top ? top.k : '';
    for (let r = 0; r < 15; r++) { for (const m of k === 's' ? [1] : k === 'p' ? [2] : k === 't' ? [3] : []) { const g = grab(r, m); if (g && (by[r].length || m < 3)) add(g); } if (k === 'f' && r < 13) { const a = grab(r, 3); if (a && by[r].length) for (let b = 0; b < 15; b++) if (b !== r && by[b].length >= 2) add(a.concat(by[b].slice(0, 2))); } }
    if (k === 's') W.slice(0, 1).forEach(c => add([c])); if (k === 'p' && W.length === 2) add(W); for (const [x, len, m] of [['x', 5, 1], ['d', 3, 2], ['g', 2, 3]]) if (k === x) for (let h = len - 2; h < 13; h++) { const g = row(len, m, h); if (g) add(g); }
    if (top) { for (let r = 0; r < 13; r++) { const l = by[r]; for (let w = 0; w <= W.length; w++) if (l.length + w > 3 && l.length) add(l.concat(W.slice(0, w))); if (l.length > 4) add(l.slice(0, 4)); } if (by[13].length === 2 && by[14].length === 2) add(by[13].concat(by[14])); for (let q = 0; q < 4; q++) for (let h = 3; h < 13; h++) { const ids = [], free = W.slice(); for (let i = 0; i < 5; i++) { const c = by[h - 4 + i < 0 ? 12 : h - 4 + i].find(c => suit(c) === q); if (c != null) ids.push(c); else if (free.length) ids.push(free.pop()); } if (ids.length === 5) add(ids); } }
    return top ? out.sort((a, b) => a.cost - b.cost) : out.filter(m => m.whole).sort((a, b) => lead(a) - lead(b));
  }
  const lead = m => power(m.r) ? 40 + power(m.r) : m.r.v - m.c.length * .9 + (m.r.k === 's' && m.r.v > 10 ? 4 : 0); // what to open with: low cards, and many at once

  // What a computer player does. It knows its own cards and what everybody can see: how many cards the others hold, who played last, and who is out.
  function think(hand, lv, o) { // o: top (what lies there), by (who played it), me, left (how many cards each seat holds)
    const foe = Math.min(...[(o.me + 1) % 4, (o.me + 3) % 4].map(i => o.left[i] || 99)), pal = o.left[mate(o.me)], l = moves(hand, lv, o.top), out = l.find(m => m.c.length === hand.length); if (!l.length) return null; if (out) return out;
    if (!o.top) { // it may open
      const rest = l.filter(m => !power(m.r)), safe = rest.filter(m => foe !== m.c.length || m.r.v > 12); if (l.length === 2 && rest.length === 1) return l.find(m => power(m.r)) || l[0]; if (pal && pal < 3) { const g = rest.find(m => m.c.length === pal && m.r.v < 9); if (g) return g; } // a low card for a partner who is almost done
      return safe[0] || rest[rest.length - 1] || l[0];
    }
    const m = l[0], groups = plan(hand, lv).length, friend = o.by === mate(o.me), near = foe < 3 ? 13 : foe < 8 ? 10 : foe < 13 ? 8 : foe < 18 ? 4 : 0, room = 4.4 + near + (groups < 4 ? 4 : 0) + Math.random() * 1.2;
    if (friend) return !power(o.top) && o.top.v < 9 && !power(m.r) && m.whole && m.r.v < 12 && pal > 4 ? m : null; return m.cost <= room ? m : null; // a strong card of the partner is left alone
  }

  // ---------- one hand ----------
  // Seats 0 and 2 play against 1 and 3. The next player is always the next seat, which is on your right: counterclockwise.
  const at = (s, id) => s.seat ? s.seat.indexOf(id) : -1, sort_ = (s, l) => l.sort((a, b) => order(rank(b), s.R.lv) - order(rank(a), s.R.lv) || suit(a) - suit(b) || a - b);
  // In the lobby everyone gets a seat as long as there is one. The first two sit opposite each other, so they are partners.
  function seats(s) {
    if (s.phase !== 'lobby' && s.seat) return s.seat; s.seat = (s.seat || [null, null, null, null]).map(i => P(s, i) ? i : null);
    for (const p of s.players) if (!p.stand && at(s, p.id) < 0) { const f = [0, 2, 1, 3].find(i => s.seat[i] == null); if (f != null) s.seat[f] = p.id; } return s.seat;
  }
  const tops = (s, i) => { const l = s.R.cards[i].filter(c => !wild(c, s.R.lv)), m = Math.max(...l.map(c => order(rank(c), s.R.lv))); return l.filter(c => order(rank(c), s.R.lv) === m); }; // what a payer may give: the highest card that is not wild
  const backs = (s, i, got) => { const l = s.R.cards[i].filter(c => c !== got), g = l.filter(c => rank(c) < 9 && rank(c) !== s.R.lv), low = Math.min(...l.map(c => order(rank(c), s.R.lv))); return g.length ? g : l.filter(c => order(rank(c), s.R.lv) === low); }; // what may come back: another card from 2 to 10 that is not the level, or the lowest one
  const only = l => l.length && l.every(c => face(c) === face(l[0])) ? l[0] : null; // no real choice, so nobody has to make it
  function deal(s, now) {
    s.n++; const g = s.gd, d = K.shuffle(all(108)), R = s.R = { lv: g.own == null ? 0 : g.lvl[g.own], own: g.own, cards: all(4).map(i => d.slice(i * 27, i * 27 + 27)), turn: null, top: null, pass: 0, did: [null, null, null, null], out: [], tri: null, k: 0, bt: {}, away: {}, pts: {} }; R.cards.forEach(l => sort_(s, l)); if (!g.prev) return open(s, rnd(4), now);
    const [a, b, c, e] = g.prev, dbl = mate(a) === b, pay = dbl ? [c, e] : [e], big = pay.reduce((n, i) => n + R.cards[i].filter(c => rank(c) === 14).length, 0); if (big === 2) { R.tri = { dbl, anti: pay }; return open(s, a, now); } // both big jokers on the paying side: no tribute
    R.tri = { dbl, first: a, second: dbl ? b : null, pay: pay.map(i => ({ from: i, to: null, c: only(tops(s, i)), back: null })) }; R.tri.pay.every(x => x.c != null) ? give(s, now) : K.go(s, 'gpay', now, s.set.timer * 1000);
  }
  function move(s, c, from, to) { const R = s.R; R.cards[from] = R.cards[from].filter(x => x !== c); R.cards[to].push(c); sort_(s, R.cards[to]); }
  function give(s, now) { // the cards are shown together and change hands
    const R = s.R, T = R.tri, v = x => order(rank(x.c), R.lv), [x, y] = T.pay; if (!T.dbl) x.to = T.first; else if (v(x) === v(y)) { x.to = (x.from + 3) % 4; y.to = (y.from + 3) % 4; } else { const hi = v(x) > v(y) ? x : y, lo = hi === x ? y : x; hi.to = T.first; lo.to = T.second; } // the same height: everyone gives to the next winner clockwise
    T.pay.forEach(p => { move(s, p.c, p.from, p.to); p.back = only(backs(s, p.to, p.c)); }); R.bt = {}; T.pay.every(p => p.back != null) ? settle(s, now) : K.go(s, 'gback', now, s.set.timer * 1000);
  }
  function settle(s, now) { const R = s.R, T = R.tri; T.pay.forEach(p => move(s, p.back, p.to, p.from)); if (R.cards.some(l => l.length !== 27)) throw new Error('a hand is not complete'); open(s, T.pay.find(p => p.to === T.first).from, now); }
  const open = (s, i, now) => { const R = s.R; R.turn = R.lead = i; R.k++; R.bt = {}; K.go(s, 'gplay', now, s.set.timer * 1000); }, on = (s, i) => s.R.cards[i].length > 0;
  function after(s, now) { // whose turn is it now?
    const R = s.R, t = R.top; R.k++; if (t && R.pass >= all(4).filter(i => i !== t.seat && on(s, i)).length) { const next = on(s, t.seat) ? t.seat : mate(t.seat); R.wind = next !== t.seat; R.top = null; R.pass = 0; R.did = [null, null, null, null]; R.turn = next; } // everybody passed. If the last player is out, the partner goes on
    else do R.turn = (R.turn + 1) % 4; while (!on(s, R.turn)); R.bt = {}; R.did[R.turn] = null; K.go(s, 'gplay', now, s.set.timer * 1000);
  }
  function play(s, i, r, now) {
    const R = s.R; R.cards[i] = R.cards[i].filter(c => !r.o.includes(c)); R.top = { seat: i, r }; R.pass = 0; R.wind = false; R.did = R.did.map(() => null); R.did[i] = { r }; if (!on(s, i)) R.out.push(i);
    const o = R.out; if ((o.length === 2 && mate(o[0]) === o[1]) || o.length === 3) return finish(s, now); after(s, now); // partners in first and second place, or three are out
  }
  function finish(s, now) {
    const R = s.R, g = s.gd; R.out.push(...all(4).filter(i => !R.out.includes(i)).sort((a, b) => R.cards[a].length - R.cards[b].length)); const t = R.out[0] % 2, place = R.out.indexOf(mate(R.out[0])), was = g.lvl.slice();
    const won = R.own === t && R.lv === 12 && place < 3; if (!won) g.lvl[t] = Math.min(12, g.lvl[t] + [0, 3, 2, 1][place]); g.own = t; g.prev = R.out.slice(); if (won) g.won = t; // the match is only won on the own hand of aces, and not with a partner who came last
    R.end = { order: R.out.slice(), team: t, place, up: g.lvl[t] - was[t], was, now: g.lvl.slice(), won }; R.turn = null; R.k++; score(s); K.go(s, 'gend', now, s.pass ? 0 : 25000);
  }
  const score = s => s.seat.forEach((id, i) => { const p = P(s, id); if (p) p.score = s.gd.lvl[i % 2] + (s.gd.won === i % 2 ? 1 : 0); }), done = s => s.gd.won != null || (s.set.rounds < 99 && s.n >= s.set.rounds), next = (s, now) => done(s) ? K.endGame(s, now) : deal(s, now);

  const waits = s => { const R = s.R, T = R.tri; return s.phase === 'gplay' ? [R.turn] : s.phase === 'gpay' ? T.pay.filter(p => p.c == null).map(p => p.from) : s.phase === 'gback' ? T.pay.filter(p => p.back == null).map(p => p.to) : []; };
  function act(s, id, a, now, boss) {
    const R = s.R, i = at(s, id), my = i >= 0 && waits(s).includes(i); if (a.m != null && a.m !== R.k) return { err: 'late' }; // m: the move this player was looking at. A second tap never becomes a second move
    if (a.t === 'next' && boss) { if (s.phase === 'gend') next(s, now); else { const l = waits(s).filter(x => { const p = P(s, s.seat[x]); return !s.set.timer || !p || !p.on; }); if (!l.length) return { err: 'no' }; l.forEach(x => auto(s, x, now, true)); } return { ok: true }; } if (!my) return { err: 'late' };
    if (s.phase === 'gpay' && a.t === 'gpay') { if (!tops(s, i).includes(a.c)) return { err: 'no' }; R.tri.pay.find(p => p.from === i).c = a.c; R.tri.pay.every(p => p.c != null) && give(s, now); return { ok: true }; }
    if (s.phase === 'gback' && a.t === 'gback') { const p = R.tri.pay.find(p => p.to === i); if (!backs(s, i, p.c).includes(a.c)) return { err: 'no' }; p.back = a.c; R.tri.pay.every(p => p.back != null) && settle(s, now); return { ok: true }; }
    if (s.phase !== 'gplay') return { err: 'no' }; if (a.t === 'gpass') { if (!R.top) return { err: 'mustlead' }; R.did[i] = { pass: true }; R.pass++; after(s, now); return { ok: true }; }
    if (a.t !== 'gplay' || !Array.isArray(a.c) || !a.c.length || a.c.length > 10 || new Set(a.c).size !== a.c.length || a.c.some(c => !R.cards[i].includes(c))) return { err: 'no' };
    const l = reads(a.c, R.lv), r = a.k ? l.find(x => x.k === a.k && x.v === a.v) : l.length === 1 ? l[0] : null; if (!r) return { err: l.length ? 'which' : 'nokind' }; if (!beats(r, R.top && R.top.r)) return { err: 'weak' }; play(s, i, r, now); return { ok: true };
  }
  // The computer moves for its own players, for someone who is gone, and for someone whose time is up.
  function auto(s, i, now, late) {
    const R = s.R, id = s.seat[i], go = a => act(s, id, a, now); if (s.phase === 'gpay') return go({ t: 'gpay', c: tops(s, i)[0] }); if (s.phase === 'gback') { const p = R.tri.pay.find(p => p.to === i), l = backs(s, i, p.c), pl = plan(R.cards[i], R.lv), size = c => pl.find(g => g.c.includes(c)).c.length; return go({ t: 'gback', c: l.slice().sort((a, b) => size(a) - size(b) || rank(a) - rank(b))[0] }); }
    const m = late && R.top ? null : think(R.cards[i], R.lv, { top: R.top && R.top.r, by: R.top && R.top.seat, me: i, left: R.cards.map(l => l.length) }); return m ? go({ t: 'gplay', c: m.c, k: m.r.k, v: m.r.v }) : go({ t: 'gpass' });
  }
  function tick(s, now) {
    const R = s.R, h = K.humans(s).filter(p => p.on); if (!h.length) return false; if (s.phase === 'gend') { if (s.dl && now >= s.dl) { next(s, now); return true; } return false; } const k = R.k + s.phase, up = s.dl && now >= s.dl + K.LATE;
    for (const i of waits(s)) { const p = P(s, s.seat[i]); if (p && p.on && !p.bot) { R.away[i] = 0; if (up) { auto(s, i, now, true); return true; } continue; } R.away[i] = R.away[i] || now; if (p && !p.bot && now - R.away[i] < 6000) continue; const b = k + i; if (!R.bt[b]) { R.bt[b] = now + (s.phase === 'gplay' ? 900 + rnd(1300) : 1400); continue; } if (now >= R.bt[b]) { auto(s, i, now); return true; } } return false;
  }
  K.plug('guandan', {
    min: 1, rounds: [99, 3, 5], times: [0, 30, 45, 60, 90], def: s => [99, s.local ? 0 : 60], pending: s => waits(s).map(i => s.seat[i]), act, tick, side: (s, id) => { const i = seats(s).indexOf(id); return i < 0 ? '' : 'g' + i % 2; },
    start(s, now) { s.gd = { lvl: [0, 0], own: null, prev: null, won: null }; s.players.forEach(p => { p.sit = at(s, p.id) < 0; }); score(s); deal(s, now); }, stop: (s, now) => { score(s); K.endGame(s, now); },
    view(s, me, now, v) {
      const R = s.R, i = at(s, me), T = R.tri, end = s.phase === 'gend', o = { lv: R.lv, own: R.own, lvl: s.gd.lvl, seat: s.seat, turn: R.turn, lead: R.lead, top: R.top, did: R.did, left: R.cards.map(l => l.length), out: R.out, k: R.k, wind: R.wind }; v.total = s.set.rounds; if (i >= 0) o.mine = R.cards[i]; if (end) o.end = R.end;
      if (T) { const open = s.phase !== 'gpay'; o.tri = T.anti ? T : { dbl: T.dbl, first: T.first, second: T.second, pay: T.pay.map(p => ({ from: p.from, to: p.to, c: open || p.from === i ? p.c : p.c != null, back: p.back != null && s.phase !== 'gback' && (p.from === i || p.to === i) ? p.back : p.back != null })) }; if (s.phase === 'gpay' && waits(s).includes(i)) o.opts = tops(s, i); if (s.phase === 'gback' && waits(s).includes(i)) o.opts = backs(s, i, T.pay.find(p => p.to === i).c); } return o; // what comes back is only known to the two who swap
    }
  });
  K.GAMES.guandan.max = K.MAX; const old = { act: K.act, view: K.view, join: K.join, teamed: K.teamed }; K.teamed = g => g !== 'guandan' && old.teamed(g);
  K.act = (s, id, a, now) => {
    if (s.set.game !== 'guandan' || !a || !['lobby', 'over'].includes(s.phase)) return old.act(s, id, a, now); const boss = id === 'table' || id === s.lead, lob = s.phase === 'lobby'; seats(s);
    if (a.t === 'sit' && lob) { // v: a seat, or null to only watch. The host may move everybody, and swap two people
      const who = a.who || id, p = P(s, who), from = at(s, who); if (!p || !(boss || who === id) || !(a.v === null || [0, 1, 2, 3].includes(a.v))) return { err: 'no' }; const there = a.v === null ? null : s.seat[a.v]; if (there && !boss) return { err: 'seat' }; if (from >= 0) s.seat[from] = there && there !== who ? there : null; else if (there) P(s, there).stand = true; if (a.v !== null) s.seat[a.v] = who; p.stand = a.v === null; return { ok: true };
    }
    if (a.t === 'fill' && lob && boss) { while (s.seat.includes(null) && s.players.length < K.MAX) { K.addBot(s); seats(s); } return { ok: true }; } // computer players for the seats that are still free
    if (a.t === 'start' && boss && !s.plan) { if (s.local && K.humans(s).length > 1) return { err: 'rooms' }; const n = s.seat.filter(i => { const p = P(s, i); return p && (p.bot || p.on); }).length; if (n < 4) { if (!lob) { s.phase = 'lobby'; s.R = null; s.players.forEach(p => { p.sit = false; }); } return lob ? { err: 'seats', n: 4 - n } : { ok: true }; } } return old.act(s, id, a, now);
  };
  K.join = (s, o) => { const r = old.join(s, o); if (r.ok && s.set.game === 'guandan' && !['lobby', 'over'].includes(s.phase)) r.p.sit = true; return r; };
  K.view = (s, id, now) => { const v = old.view(s, id, now); if (s.set.game === 'guandan') { v.seat = seats(s); if (s.gd && s.phase === 'over') v.gd = s.gd; } return v; };
  K.gd = { face, rank, suit, wild, order, reads, beats, power, plan, moves, think, tops, backs, deal, give, mate }; return K;
});
