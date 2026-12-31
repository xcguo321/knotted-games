// Drawing Relay: a word becomes a drawing, the drawing becomes a guess, the guess becomes a drawing, and so on around the table. Nobody wins.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./holdem.js')); else root.KNOT = make(root.KNOT);
})(typeof self !== 'undefined' ? self : this, function (K) {
  const { rnd, pick } = K, P = (s, id) => s.players.find(p => p.id === id), W = K.words, old = { canvas: K.canvas, picture: K.picture };
  // What is left on the board after every undo and clear.
  const inked = pad => { let n = []; for (const o of pad ? pad.ops : []) { if (o[0] === 's') n.push(o[1]); else if (o[0] === 'u') n.pop(); else if (o[0] === 'x') n = []; } return n.some(c => c !== 6); };
  // A chain is a list of links: a text (x), a drawing (pad), or nothing, when someone ran out of time. The next player always gets the last thing that can be used.
  const last = chain => chain.slice().reverse().find(l => !l.miss), textOf = x => Array.isArray(x) ? x[0] : x, known = x => W.list.find(w => K.match(w, textOf(x)) === 2);
  function start(s, now) {
    const ids = K.live(s).map(p => p.id); s.R = { ids, step: -1, chains: ids.map(i => { const w = K.deal(s, W.list.filter(w => w.lv < 3 && (!P(s, i).bot || W.doodles[w.en[0]]))); return [{ x: [w.en[0], w.zh[0]] }]; }), job: {}, done: [], show: null, pts: {}, bt: {} }; step(s, now);
  }
  function step(s, now) { // everyone hands their work to the next player at the same moment
    const R = s.R, n = R.ids.length; R.step++; if (R.step >= n) { R.show = { c: 0, n: 1 }; R.job = {}; return K.go(s, 'rshow', now); } s.n = R.step + 1; R.done = []; R.bt = {}; R.job = {};
    R.ids.forEach((id, i) => { const c = (i - R.step + n) % n, draw = !last(R.chains[c]).pad; R.job[id] = { c, draw, pad: draw ? K.pad(now) : null, x: null }; });
    const all = s.set.timer * 1000; K.go(s, 'link', now, Object.values(R.job).some(j => j.draw) ? all : Math.max(all && 25000, all / 2));
  }
  const open = s => s.R.ids.filter(i => !s.R.done.includes(i) && K.here(s, i));
  function collect(s, now) { // a drawing that is not finished still counts
    const R = s.R; for (const id of R.ids) { const j = R.job[id]; R.chains[j.c].push(j.draw && inked(j.pad) ? { id, pad: j.pad } : j.x ? { id, x: j.x } : { id, miss: true }); } step(s, now);
  }
  function bot(s, id) {
    const R = s.R, j = R.job[id], chain = R.chains[j.c], all = Object.keys(W.doodles);
    if (j.draw) { const w = known(last(chain).x), like = w && all.filter(d => { const o = W.list.find(x => x.en[0] === d); return o && o.kind === w.kind; }); K.doodle(j.pad, w && W.doodles[w.en[0]] ? w.en[0] : pick(like && like.length ? like : all)); }
    else { const t = chain.slice().reverse().find(l => l.x), w = known(t.x); if (Math.random() < .55) j.x = t.x; else { const o = pick(W.list.filter(x => x !== w && x.lv < 3 && (!w || x.kind === w.kind))); j.x = [o.en[0], o.zh[0]]; } }
    R.done.push(id);
  }
  K.plug('relay', {
    min: 3, rounds: [1], times: [0, 45, 60, 90], def: s => [1, s.local ? 0 : 60], start, pending: s => s.phase === 'link' ? open(s) : [],
    act(s, id, a, now, boss) {
      const R = s.R, j = R.job[id], mine = s.phase === 'link' && j && !R.done.includes(id);
      if (a.t === 'finish' && mine && j.draw) { if (!inked(j.pad)) return { err: 'empty' }; R.done.push(id); }
      else if (a.t === 'write' && mine && !j.draw) { const x = String(a.x == null ? '' : a.x).split(' ').filter(Boolean).join(' ').slice(0, 40); if (!x) return { err: 'empty' }; j.x = x; R.done.push(id); }
      else if (a.t === 'next' && boss) { if (s.phase === 'link') { collect(s, now); return { ok: true }; } const h = R.show; if (h.n < R.chains[h.c].length) h.n++; else if (h.c + 1 < R.chains.length) { h.c++; h.n = 1; } else K.endGame(s, now); return { ok: true }; } else return;
      if (!open(s).length) collect(s, now); return { ok: true };
    },
    tick(s, now) {
      const R = s.R; if (s.phase !== 'link') return false; let ch = false;
      for (const i of open(s)) if (P(s, i).bot) { if (!R.bt[i]) R.bt[i] = now + (R.job[i].draw ? 4500 + rnd(5000) : 3000 + rnd(3500)); else if (now >= R.bt[i]) { bot(s, i); ch = true; } }
      if (!open(s).length || (s.dl && now >= s.dl + K.LATE)) { collect(s, now); return true; } return ch;
    },
    view(s, me, now, v) { // you only ever see the one thing that was passed to you
      const R = s.R; v.total = R.ids.length; if (s.phase === 'link') { const j = me && R.job[me], o = { step: R.step, done: R.done, ids: R.ids, r: key(s, me) }; if (j) { o.draw = j.draw; o.mine = R.done.includes(me); if (j.draw) o.clue = last(R.chains[j.c]).x; } return o; }
      const h = R.show; v.n = h.c + 1; return { c: h.c, by: R.ids[h.c], links: R.chains[h.c].slice(0, h.n).map((l, i) => l.pad ? { id: l.id, pic: h.c + '.' + i } : { id: l.id, x: l.x, miss: l.miss }), end: h.n >= R.chains[h.c].length, final: h.c + 1 >= R.chains.length && h.n >= R.chains[h.c].length };
    }
  });
  const key = (s, id) => s.games + 'r' + s.R.step + '.' + (s.R.job[id] ? s.R.job[id].c : 'x'), on = s => s.set.game === 'relay' && s.R && s.phase === 'link';
  K.canvas = (s, id) => { if (!on(s)) return old.canvas(s, id); const R = s.R, j = R.job[id]; return !j || R.done.includes(id) ? null : { r: key(s, id), pad: j.draw ? j.pad : last(R.chains[j.c]).pad, mine: j.draw }; };
  K.picture = (s, id, k) => { if (s.set.game !== 'relay' || s.phase !== 'rshow') return old.picture(s, id, k); const [c, i] = String(k).split('.').map(Number), h = s.R.show, l = (s.R.chains[c] || [])[i]; return l && l.pad && (c < h.c || (c === h.c && i < h.n)) ? l.pad.ops : null; };
  K.inked = inked; return K;
});
