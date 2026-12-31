// ---------- connection to the game: on this phone, or through a room ----------
const now = () => Date.now();
const saveLocal = () => { if (L) mem.set('kg_game', L.s.phase === 'over' ? null : { at: now(), s: L.s }); mem.set('kg_used', L ? L.s.used.slice(-160) : mem.get('kg_used')); };
const people = () => L ? K.humans(L.s) : [];
function openLocal(bots) {
  L = { s: K.create({ local: true, used: mem.get('kg_used') || [] }) }; const names = mem.get('kg_names') || [];
  for (let i = 0; i < (bots ? 1 : 3); i++) K.join(L.s, { id: 'h' + i, name: names[i] || t('player', { n: i + 1 }) });
  if (bots) for (let i = 0; i < 3; i++) K.addBot(L.s);
  U.mode = 'local'; U.who = null; U.d = {}; here_('one'); render();
}
// Remembers what this tab is playing, so a reload goes straight back in. A game on this phone also ends the search for a room.
const here_ = x => { if (x === 'one') halt(); try { x ? sessionStorage.setItem('kg_in', x) : sessionStorage.removeItem('kg_in'); } catch (e) { } };
const NET = { ws: null, tries: 0, want: null, plain: false, in: false, late: [] };
// Works like a WebSocket, but with plain requests, for networks that block the real thing.
function plainSocket() {
  const s = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''), w = { readyState: 0 }; let first = true;
  const post = m => { const f = first; first = false; return fetch('/pipe', { method: 'POST', body: JSON.stringify({ s, m, first: f }) }).then(r => r.ok ? r.json() : Promise.reject(r.status)); };
  const wait = () => post().then(a => { if (w.readyState !== 1) return; a.forEach(x => w.onmessage({ data: JSON.stringify(x) })); wait(); }).catch(() => w.close());
  w.close = () => { if (w.readyState === 3) return; w.readyState = 3; if (w.onclose) w.onclose(); };
  let line = Promise.resolve(); w.bufferedAmount = 0; // one at a time, so nothing arrives out of order
  w.send = m => { w.bufferedAmount += 1e5; line = line.then(() => post(m)).then(() => { w.bufferedAmount -= 1e5; }).catch(() => w.close()); };
  setTimeout(() => { if (w.readyState) return; w.readyState = 1; post(w.hello()).then(wait).catch(() => w.close()); });
  return w;
}
function connect(first) {
  NET.want = first; NET.in = false; clearTimeout(NET.t); if (NET.ws) { NET.ws.onclose = null; NET.ws.close(); }
  const w = NET.ws = NET.plain ? plainSocket() : new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws'); let heard = false;
  w.hello = () => JSON.stringify(NET.want); w.onopen = () => w.send(w.hello());
  const slow = () => { if (w.readyState === 0) w.close(); }; // still no answer: this network blocks it, unless the whole server is asleep
  if (!NET.plain) setTimeout(() => { if (w.readyState === 0) fetch('/healthz', { cache: 'no-store' }).then(() => setTimeout(slow, 1500), slow); }, 4500);
  w.onmessage = e => {
    const m = JSON.parse(e.data); heard = true; NET.tries = 0;
    if (m.t === 'in') { U.mode = m.tv ? 'tv' : 'net'; NET.want = { t: 'back', code: m.code, key: m.key }; mem.set('kg_room', { code: m.code, key: m.key }); here_('room'); closeSheet(); toastBox.textContent = ''; stayOn(); NET.in = true; const late = NET.late; NET.late = []; late.forEach(x => { if (now() - x[1] < 6000) send(x[0]); }); }
    if (m.t === 'view') { const was = U.v; U.v = m.v; end = m.v.span ? performance.now() + m.v.left : 0; render(); freshSheet(); if (was && was.code === m.v.code) m.v.players.forEach(p => { if (!was.players.some(x => x.id === p.id)) play('join', p.av); }); }
    if (m.t === 'ink') inkIn(m); if (m.t === 'inkat' && m.r === INK.r) INK.sent = m.n;
    if (m.t === 'react') { const p = U.v && U.v.players.find(x => x.id === m.id); if (p) toast(T.rx[li()][m.e], p.av); }
    if (m.t === 'err') { toast(t('e_' + m.m)); if (m.m === 'room' && NET.want && NET.want.t === 'back') { mem.set('kg_room', null); quit(); } else if (!NET.in) halt(); }
  };
  w.onclose = () => { NET.in = false; if (!NET.want) return; if (!heard) NET.plain = !NET.plain; toast(t(U.mode === 'net' || U.mode === 'tv' ? 'lost' : 'waking')); NET.t = setTimeout(() => connect(NET.want), Math.min(4000, 700 * 2 ** NET.tries++)); };
}
function halt() { NET.want = null; NET.in = false; NET.late = []; clearTimeout(NET.t); if (NET.ws) { NET.ws.onclose = null; NET.ws.close(); NET.ws = null; } }
function quit() { here_(0); halt(); L = null; U.mode = 'home'; U.v = null; U.who = null; U.d = {}; closeSheet(); render(); }
function send(a, as) {
  if (U.mode === 'local') {
    const r = K.act(L.s, as || 'table', a, now()); if (r.err === 'few') toast(t('few', { n: r.n })); if (r.err === 'solo') toast(t('solo'));
    if (as) U.who = r.ok && K.pending(L.s).includes(as) ? as : null; saveLocal(); render(); return r; // the same person goes on, so the phone stays where it is
  }
  if (NET.in && NET.ws.readyState === 1) NET.ws.send(JSON.stringify({ t: 'act', a })); else NET.late.push([a, now()]); // a tap made while reconnecting is sent right after
}
const mine = a => { play('lock'); U.d = {}; send(a, U.mode === 'local' ? U.actor : null); };
