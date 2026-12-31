// ---------- connection to the game: on this phone, or through a room ----------
const now = () => Date.now();
const saveLocal = () => { if (L) mem.set('kg_game', L.s.phase === 'over' ? null : { at: now(), s: L.s }); mem.set('kg_used', L ? L.s.used.slice(-160) : mem.get('kg_used')); };
const people = () => L ? K.humans(L.s) : [];
function openLocal(bots) {
  L = { s: K.create({ local: true, used: mem.get('kg_used') || [] }) }; const names = mem.get('kg_names') || [];
  for (let i = 0; i < (bots ? 1 : 3); i++) K.join(L.s, { id: 'h' + i, name: names[i] || t('player', { n: i + 1 }) });
  if (bots) for (let i = 0; i < 3; i++) K.addBot(L.s);
  U.mode = 'local'; U.who = null; U.d = {}; render();
}
const NET = { ws: null, tries: 0, want: null };
function connect(first) {
  NET.want = first; clearTimeout(NET.t); if (NET.ws) { NET.ws.onclose = null; NET.ws.close(); }
  const w = NET.ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws');
  w.onopen = () => { NET.tries = 0; w.send(JSON.stringify(NET.want)); };
  w.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.t === 'in') { U.mode = m.tv ? 'tv' : 'net'; NET.want = { t: 'back', code: m.code, key: m.key }; mem.set('kg_room', { code: m.code, key: m.key }); closeSheet(); toastBox.textContent = ''; stayOn(); }
    if (m.t === 'view') { U.v = m.v; end = m.v.span ? performance.now() + m.v.left : 0; render(); }
    if (m.t === 'react') { const p = U.v && U.v.players.find(x => x.id === m.id); if (p) toast(T.rx[li()][m.e], p.av); }
    if (m.t === 'err') { toast(t('e_' + m.m)); if (m.m === 'room' && NET.want && NET.want.t === 'back') { mem.set('kg_room', null); quit(); } }
  };
  w.onclose = () => { if (!NET.want) return; if (U.mode === 'net' || U.mode === 'tv') toast(t('lost')); NET.t = setTimeout(() => connect(NET.want), Math.min(8000, 700 * 2 ** NET.tries++)); };
}
function quit() { NET.want = null; clearTimeout(NET.t); if (NET.ws) { NET.ws.onclose = null; NET.ws.close(); NET.ws = null; } L = null; U.mode = 'home'; U.v = null; U.who = null; U.d = {}; closeSheet(); render(); }
function send(a, as) {
  if (U.mode === 'local') {
    const r = K.act(L.s, as || 'table', a, now()); if (r.err === 'few') toast(t('few', { n: r.n })); if (r.err === 'solo') toast(t('solo'));
    if (as) U.who = null; saveLocal(); render(); return r;
  }
  if (NET.ws && NET.ws.readyState === 1) NET.ws.send(JSON.stringify({ t: 'act', a }));
}
const mine = a => { play('lock'); U.d = {}; send(a, U.mode === 'local' ? U.actor : null); };
