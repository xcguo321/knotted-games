// ---------- connection to the game: on this phone, or through a room ----------
const now = () => Date.now();
const saveLocal = () => { if (L) mem.set('kg_game', L.s.phase === 'over' ? null : { at: now(), s: L.s }); mem.set('kg_used', L ? L.s.used.slice(-400) : mem.get('kg_used')); };
const people = () => L ? K.humans(L.s) : [];
function openLocal(bots) {
  chatReset(); L = { s: K.create({ local: true, talk: U.lang, used: mem.get('kg_used') || [] }) }; const names = mem.get('kg_names') || [];
  for (let i = 0; i < (bots ? 1 : 3); i++) K.join(L.s, { id: 'h' + i, name: names[i] || t('player', { n: i + 1 }) });
  if (bots) for (let i = 0; i < 3; i++) K.addBot(L.s);
  U.mode = 'local'; U.who = null; U.d = {}; here_('one'); render();
}
// Remembers what this tab is playing, so a reload goes straight back in. A game on this phone also ends the search for a room.
const here_ = x => { if (x === 'one') halt(); try { x ? sessionStorage.setItem('kg_in', x) : sessionStorage.removeItem('kg_in'); } catch (e) { } };
const NET = { ws: null, tries: 0, want: null, plain: false, in: false, out: [], n: 0, id: Math.random().toString(36).slice(2, 10), off: null, marks: [], sat: false };
T.moved_ = ['You are playing in another tab now', '你正在另一个标签页里玩'];
const wire = m => { if (NET.in && NET.ws && NET.ws.readyState === 1) NET.ws.send(JSON.stringify(m)); };
// The server's clock and this phone's clock. A few messages there and back show the difference, and the fastest one is the most exact.
const clockOff = R => U.mode === 'local' ? Date.now() - performance.now() : NET.off == null ? R.t0 + R.t - performance.now() : NET.off;
const askClock = () => wire({ t: 'sync', c: performance.now() });
function clockIn(m) { const n = performance.now(), rtt = n - m.c; NET.marks.push([rtt, m.s + rtt / 2 - n]); if (NET.marks.length > 9) NET.marks.shift(); NET.off = NET.marks.reduce((a, b) => b[0] < a[0] ? b : a)[1]; }
setInterval(askClock, 9000);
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
  const w = NET.ws = NET.plain ? plainSocket() : new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws'); let heard = false; w.binaryType = 'arraybuffer';
  w.hello = () => JSON.stringify({ ...NET.want, tab: NET.id, again: NET.sat }); w.onopen = () => w.send(w.hello()); // again: this tab only wants its place back. It does not take it from another tab
  const slow = () => { if (w.readyState === 0) w.close(); }; // still no answer: this network blocks it, unless the whole server is asleep
  if (!NET.plain) setTimeout(() => { if (w.readyState === 0) fetch('/healthz', { cache: 'no-store' }).then(() => setTimeout(slow, 1500), slow); }, 4500);
  w.onmessage = e => {
    if (typeof e.data !== 'string') return soundIn(e.data); const m = JSON.parse(e.data); heard = true; NET.tries = 0;
    if (m.t === 'in') {
      if (TALK.room !== m.code) { chatReset(); TALK.room = m.code; } U.mode = m.tv ? 'tv' : 'net'; NET.want = { t: 'back', code: m.code, key: m.key }; mem.set('kg_room', { code: m.code, key: m.key }); here_('room'); closeSheet(); toastBox.textContent = ''; stayOn(); NET.in = NET.sat = true;
      NET.marks = []; [0, 160, 340, 700, 1500].forEach(d => setTimeout(askClock, d)); NET.out = NET.out.filter(x => now() - x.at < 9000); NET.out.forEach(x => wire(x.m)); // whatever was not confirmed is sent again. The server knows what it already has
    }
    if (m.t === 'view') { const was = U.v; U.v = m.v; sideSync(m.v); end = m.v.span ? performance.now() + m.v.left : 0; if (m.v.used) mem.set('kg_used', m.v.used); render(); freshSheet(); if (TALK.open) chatDraw(); if (was && was.code === m.v.code) m.v.players.forEach(p => { if (!was.players.some(x => x.id === p.id)) { play('join', p.av); if (p.sit && p.id === m.v.me) toast(t('watching_')); } }); else if (m.v.players.some(p => p.sit && p.id === m.v.me)) toast(t('watching_')); }
    if (m.t === 'ink') inkIn(m); if (m.t === 'inkat' && m.r === INK.r) INK.sent = m.n; if (m.t === 'log') chatIn(m.m, m.all); if (m.t === 'art') artIn(m); if (m.t === 'sync') clockIn(m); if (m.t === 'mic') micIn(m); if (m.t === 'hush') forget_(m.id); if (m.t === 'ack') answered(m); if (m.t === 'moved') { quit(); return toast(t('moved_')); }
    if (m.t === 'err') { toast(t('e_' + m.m)); if (m.m === 'room' && NET.want && NET.want.t === 'back') { mem.set('kg_room', null); quit(); } else if (!NET.in) halt(); }
  };
  w.onclose = () => { NET.in = false; if (!NET.want) return; micOff('w_gone'); for (const id of VOX.who.keys()) forget_(id); if (!heard) NET.plain = !NET.plain; toast(t(U.mode === 'net' || U.mode === 'tv' ? 'lost' : 'waking')); NET.t = setTimeout(() => connect(NET.want), Math.min(4000, 700 * 2 ** NET.tries++)); };
}
// The server has seen a message. Its answer is only for this phone, such as whether a guess was close.
function answered(m) {
  const i = NET.out.findIndex(x => x.m.q === m.q), x = i >= 0 ? NET.out.splice(i, 1)[0].m : null, r = m.r || {}; if (!x) return; const text = x.t === 'chat' ? x.x : x.a.t === 'say' ? x.a.x : null;
  if (text != null && (r.m != null || (x.t === 'act' && r.err))) return said_(text, r); if (x.t === 'chat' && r.err) { unsent(x, r.err); return toast(t({ slow: 'slower', cool: 'slower', rank: 'e_rank', task: 'e_task', pause: 'paused_', newteam: 'e_newteam', alone: 'c_alone', noteam: 'c_noteam' }[r.err] || 'onlyemoji')); } if (r.err) oops(r, x.a);
}
function halt() { NET.want = null; NET.in = NET.sat = false; NET.out = []; clearTimeout(NET.t); if (NET.ws) { NET.ws.onclose = null; NET.ws.close(); NET.ws = null; } }
function quit() { here_(0); halt(); chatReset(); TALK.room = ''; L = null; U.mode = 'home'; U.v = null; U.who = null; U.d = {}; closeSheet(); render(); }
function send(a, as) {
  if (U.mode === 'local') {
    const r = K.act(L.s, as || 'table', a, now()); if (r.err) oops(r, a);
    if (as) U.who = r.ok && K.pending(L.s).includes(as) ? as : null; saveLocal(); render(); return r; // the same person goes on, so the phone stays where it is
  }
  const m = { t: 'act', q: NET.id + '.' + ++NET.n, a }; NET.out.push({ m, at: now() }); wire(m); // without a connection it waits, and goes out as soon as there is one
}
const mine = a => { play('lock'); U.d = {}; send(a, U.mode === 'local' ? U.actor : null); };
