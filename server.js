// Runs rooms for many phones. Start with: npm start
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), zlib = require('zlib');
const { WebSocketServer } = require('ws');
const C = require('./public/content.js'), K = require('./public/party.js');
K.facts = require('./facts.js'); // the answers of Sounds Legit stay here

// Optional: your older question file. Put it at data/cards.json and it is added to the pack.
const old = path.join(__dirname, 'data', 'cards.json');
if (fs.existsSync(old)) {
  const map = { stem_tech: 'stem', world_history: 'history', around_the_world: 'world', brain_body: 'body', nature_cosmos: 'nature', culture_inventions: 'culture' };
  const two = (o, names) => { for (const n of names) { const v = o[n]; if (v && typeof v === 'object') return [v.en || v.zh || '', v.zh || v.en || '']; const en = o[n + '_en'] || o[n + 'En'] || (typeof v === 'string' ? v : ''), zh = o[n + '_zh'] || o[n + 'Zh'] || en; if (en || zh) return [en || zh, zh]; } return ['', '']; };
  try {
    const raw = JSON.parse(fs.readFileSync(old, 'utf8')); let n = 0;
    for (const c of Array.isArray(raw) ? raw : raw.questions || raw.cards || []) {
      const a = Number(c.answer != null ? c.answer : c.value), q = two(c, ['question', 'prompt', 'text', 'title']), u = two(c, ['unit', 'units', 'answerLabel']);
      if (!Number.isFinite(a) || a < 0 || !q[0]) continue;
      const pc = /%|percent/i.test(u[0]) && a <= 100, yr = /year/i.test(String(c.type || c.qType || '')) || (/what year/i.test(q[0]) && a > 1000 && a < 2100);
      C.cards.push({ id: 'old' + n++, t: map[c.category] || 'world', k: pc ? 'p' : yr ? 'y' : 'n', a, q, u: pc ? ['%', '%'] : yr ? ['', '年'] : u, f: two(c, ['funFact', 'fun_fact', 'fact', 'explanation', 'trivia']) });
    }
    console.log(`Added ${n} questions from data/cards.json`);
  } catch (e) { console.log('Could not read data/cards.json:', e.message); }
}

const PUB = path.join(__dirname, 'public'), TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' };
const PARTS = { '/qrcode.js': 'qrcode-generator/dist/qrcode.js', '/three.js': 'three/build/three.module.min.js' }, kept = new Map();
// The card that shows up when someone pastes the link into a chat.
const card = () => {
  const og = (k, v) => `<meta property="og:${k}" content="${v}">`;
  return '<link rel="icon" href="icon.svg">' + og('title', 'Knotted Games 结绳派对') + og('description', 'Party games on everyone’s phone. Tap to join. 点开就能一起玩。') + og('type', 'website');
};
// Files are squeezed once and kept, and a phone that already has a file is not sent it again.
function load(p, done) {
  if (kept.has(p)) return done(kept.get(p));
  const f = PARTS[p] ? path.join(__dirname, 'node_modules', PARTS[p]) : path.join(PUB, path.normalize(p));
  if ((!PARTS[p] && !f.startsWith(PUB + path.sep)) || !TYPE[path.extname(f)]) return done(null);
  fs.readFile(f, (e, b) => {
    if (e) return done(null); if (p === '/index.html') b = Buffer.from(b.toString().replace('</title>', '</title>' + card()));
    const x = { b, z: zlib.gzipSync(b), tag: crypto.createHash('sha1').update(b).digest('hex').slice(0, 16), type: TYPE[path.extname(f)] }; if (process.env.RENDER) kept.set(p, x); done(x);
  });
}
const server = http.createServer((q, r) => {
  let p; try { p = decodeURIComponent(new URL(q.url, 'http://x').pathname); } catch (e) { r.statusCode = 400; return r.end('Bad address'); }
  if (p === '/healthz') return r.end('ok');
  if (p === '/pipe' && q.method === 'POST') return plain(q, r);
  if (p === '/config.js') { r.setHeader('Content-Type', TYPE['.js']); r.setHeader('Cache-Control', 'no-store'); return r.end('window.KNOT_ONLINE = true;'); }
  if (p === '/') p = '/index.html';
  load(p, x => {
    if (!x) { r.statusCode = 404; return r.end('Not found'); }
    r.setHeader('Content-Type', x.type); r.setHeader('ETag', '"' + x.tag + '"'); r.setHeader('Cache-Control', PARTS[p] ? 'public, max-age=604800' : 'no-cache'); r.setHeader('Vary', 'Accept-Encoding');
    if (String(q.headers['if-none-match']).includes(x.tag)) { r.statusCode = 304; return r.end(); }
    if (/gzip/.test(q.headers['accept-encoding'])) { r.setHeader('Content-Encoding', 'gzip'); return r.end(x.z); } r.end(x.b);
  });
});

const rooms = new Map(), key = () => crypto.randomBytes(12).toString('hex');
const newCode = () => { let c; do { c = Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[crypto.randomInt(24)]).join(''); } while (rooms.has(c)); return c; };
const tell = (w, m) => { if (w && w.readyState === 1) w.send(JSON.stringify(m)); };
const each = (R, f) => { for (const x of R.keys.values()) if (x.w) f(x); };
function push(R) {
  ears(R); const now = Date.now(), end = ['over', 'standing', 'champion'].includes(R.s.phase);
  each(R, x => { const v = K.view(R.s, x.id, now); if (end && x.id === R.s.lead) v.used = R.s.used.slice(-400); tell(x.w, { t: 'view', v }); news(R, x); }); // the host's phone remembers what came up, so the next room starts with something else
}
// New chat messages, guesses and private hints. Whoever just came in gets all that they are allowed to read.
function news(R, x) {
  const p = K.roll(R.s).players.find(p => p.id === x.id), mem = p ? p.mem : 0; if (x.mem !== mem) { x.mem = mem; x.read = null; } // on another team now: what the old team said has to go, so the phone gets its whole list again
  const all = x.read == null, m = K.log(R.s, x.id, x.read || 0); x.read = R.s.logN; if (all || m.length) tell(x.w, { t: 'log', all, m });
}
// New lines of the drawing this person may see. They are not sent back to the person who drew them, unless that phone just came back.
function paper(R, x) {
  const c = K.canvas(R.s, x.id); if (!c || !c.pad) { x.ink = null; return; } const fresh = !x.ink || x.ink.r !== c.r, l = c.pad.ops; if (fresh) x.ink = { r: c.r, n: 0 }; if (!fresh && l.length <= x.ink.n) return;
  if (fresh || !c.mine) tell(x.w, { t: 'ink', r: c.r, n: x.ink.n, o: l.slice(x.ink.n), all: fresh }); x.ink.n = l.length;
}
// ---------- voices ----------
// A phone sends short pieces of sound while its owner speaks. Each one is checked here, against the room as it is at that moment, before anybody gets it. Nothing is kept.
// A route is one way out of a microphone: to the team, or to all. Any change closes it, and the phone has to ask for a new one. Pieces that still carry an old number are thrown away.
// It is opened for the result that is on the screen and ends together with it. So while a round is played there is no route at all, and no sound leaves this server.
function shut(R, x, why) { const c = x.mic; if (!c) return; x.mic = null; for (const y of c.to) tell(y.w, { t: 'hush', id: x.id }); if (why) tell(x.w, { t: 'mic', on: false, why }); }
function route(R, x, w, m) {
  shut(R, x); const q = m.q; if (!m.on) return tell(w, { t: 'mic', on: false, q }); const a = m.a === 'team' ? 'team' : 'all', l = w.ping ? K.ears(R.s, x.id, a, m.m) : 'net'; if (typeof l === 'string') return tell(w, { t: 'mic', on: false, why: l, q });
  w.r = (w.r || 0) % 65000 + 1; x.mic = { a, m: m.m, r: w.r, sort: K.sort(R.s), part: K.mics(R.s), to: new Set() }; tell(w, { t: 'mic', on: true, a, r: w.r, q });
}
const hearers = (R, x) => x.mic.part === K.mics(R.s) ? K.ears(R.s, x.id, x.mic.a, x.mic.m) : 'done'; // who may hear this microphone now, or why nobody may
// After every change in the room: may everybody who speaks still do so, and may everybody who heard them still listen?
function ears(R) {
  each(R, x => {
    const c = x.mic; if (!c) return; const sort = K.sort(R.s), l = sort && sort !== c.sort ? 'sort' : hearers(R, x); c.sort = sort; if (typeof l === 'string') return shut(R, x, l);
    for (const y of c.to) if (!l.includes(y.id)) { c.to.delete(y); tell(y.w, { t: 'hush', id: x.id }); }
  });
}
function sound(w, b) {
  const R = w.room, x = R && R.keys.get(w.key), c = x && x.mic; if (!c || b.length !== 328 || b[0] !== 1 || b.readUInt16BE(1) !== c.r || ++w.s > 190) return;
  const l = hearers(R, x); if (typeof l === 'string') return shut(R, x, l); const out = Buffer.concat([Buffer.from([2, x.id.length]), Buffer.from(x.id), b.subarray(3)]); R.at = Date.now();
  for (const y of R.keys.values()) if (y.w && y.w.ping && l.includes(y.id) && y.w.readyState === 1 && y.w.bufferedAmount < 50000) { c.to.add(y); y.w.send(out); } // a phone that cannot keep up misses a piece, so the game itself never waits
}

// Someone sits down at their place. If they have the game open in two tabs, the newest one plays, and the other one is told so.
function seat(w, R, k, x, tab) {
  shut(R, x);   if (x.w && x.w !== w) { if (x.tab !== tab) tell(x.w, { t: 'moved' }); x.w.room = null; x.w.close(); }
  x.w = w; x.tab = tab; w.room = R; w.key = k; if (x.id) K.online(R.s, x.id, true); x.read = x.ink = null; probe(w);
  tell(w, { t: 'in', code: R.s.code, key: k, tv: !x.id }); push(R); paper(R, x);
}
// How long a message takes to a phone and back. Needed to judge a reaction time fairly.
function probe(w) { if (w.ping) { w.asked = Date.now(); w.ping(); } }

function hear(w, d) {
  const m = JSON.parse(d); if (!m || typeof m !== 'object') return; if (m.t === 'ink' ? ++w.k > 200 : ++w.n > 110) return;
  const now = Date.now(); if (m.t === 'sync') return tell(w, { t: 'sync', c: m.c, s: now }); const av = Number.isInteger(m.av) && m.av >= 0 && m.av < K.AVATARS ? m.av : null, tab = typeof m.tab === 'string' ? m.tab.slice(0, 12) : '';
  if (m.t === 'host') {
    if (rooms.size > 500) return tell(w, { t: 'err', m: 'full' });
    const used = Array.isArray(m.used) ? m.used.filter(u => typeof u === 'string' && u.length < 48).slice(-400) : [], R = { s: K.create({ code: newCode(), used, talk: m.lang }), keys: new Map(), at: now }, k = key(), x = { id: null };
    if (!m.tv) { x.id = 'p' + key().slice(0, 8); if (K.join(R.s, { id: x.id, name: m.name, av }).err) return tell(w, { t: 'err', m: 'name' }); }
    R.keys.set(k, x); rooms.set(R.s.code, R); return seat(w, R, k, x, tab);
  }
  if (m.t === 'join') {
    const R = rooms.get(String(m.code).toUpperCase()); if (!R) return tell(w, { t: 'err', m: 'room' });
    const id = 'p' + key().slice(0, 8), j = K.join(R.s, { id, name: m.name, av }); if (j.err) return tell(w, { t: 'err', m: j.err });
    const k = key(), x = { id }; R.keys.set(k, x); return seat(w, R, k, x, tab);
  }
  if (m.t === 'back') {
    const R = rooms.get(String(m.code)), x = R && R.keys.get(m.key); if (!x || (x.id && !R.s.players.some(p => p.id === x.id))) return tell(w, { t: 'err', m: 'room' });
    if (m.again && x.w && x.tab !== tab) return tell(w, { t: 'moved' }); return seat(w, R, m.key, x, tab);
  }
  const R = w.room; if (!R) return; const x = R.keys.get(w.key); if (!x) return; R.at = now;
  if (m.t === 'ink') { if (K.ink(R.s, x.id, m.n, m.o, now)) each(R, y => paper(R, y)); else { const c = K.canvas(R.s, x.id); if (c && c.mine) tell(w, { t: 'inkat', r: c.r, n: c.pad.ops.length }); } return; }
  if (m.t === 'inkall') { x.ink = null; return paper(R, x); }
  if (m.t === 'art') { const o = K.picture(R.s, x.id, m.i); if (o) tell(w, { t: 'art', i: m.i, o }); return; }
  if (m.t === 'act' || m.t === 'chat') { // every message has a number. One that arrives twice, because the phone was not sure, counts once
    const a = m.t === 'chat' ? m : m.a; if (!a || typeof a !== 'object' || a.t === 'accuse') return; const q = typeof m.q === 'string' ? m.q.slice(0, 40) : null, was = q && (x.done = x.done || []).find(d => d[0] === q); if (was) return tell(w, { t: 'ack', q, r: was[1] });
    const typed = m.t === 'chat' && K.voice(R.s, x.id) !== 'guess'; if (a.t === 'hit') a.lag = w.rtt == null ? 1200 : Math.min(1500, w.rtt + 350); a.q = q;
    const { ok, err, m: hit, n, cool, left } = m.t === 'chat' ? K.chat(R.s, x.id, a, now) : K.act(R.s, x.id || 'table', a, now), r = { ok, err, m: hit, n, cool, left }; if (q) { x.done.push([q, r]); if (x.done.length > 80) x.done.shift(); tell(w, { t: 'ack', q, r }); }
    if (!ok) return; if (typed) return each(R, y => news(R, y));
    for (const [k, y] of R.keys) if (y.id && !R.s.players.some(p => p.id === y.id)) { shut(R, y); tell(y.w, { t: 'err', m: 'room' }); R.keys.delete(k); } push(R);
  }
  if (m.t === 'mic') return route(R, x, w, m);
  if (m.t === 'leave') { shut(R, x); R.keys.delete(w.key); w.room = null; if (x.id) { K.online(R.s, x.id, false); const p = R.s.players.find(p => p.id === x.id); if (p) p.left = true; R.s.own = null; if (R.s.phase === 'lobby') { R.s.players = R.s.players.filter(p => p.id !== x.id); if (R.s.lead === x.id) R.s.lead = (K.humans(R.s)[0] || {}).id || null; } } push(R); }
}
const listen = (w, d) => { try { hear(w, d); } catch (e) { console.log('Ignored a bad message:', e.message); } };
function gone(w) { try { const R = w.room, x = R && R.keys.get(w.key); if (x && x.w === w) { shut(R, x); x.w = null; if (x.id) K.online(R.s, x.id, false); push(R); } } catch (e) { console.log('A phone left with a problem:', e.message); } } // one broken room never takes the others with it

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 65536 });
wss.on('connection', w => { w.alive = true; w.n = w.k = w.s = 0; w.on('pong', () => { w.alive = true; if (w.asked) { w.rtt = Date.now() - w.asked; w.asked = 0; } }); w.on('error', () => { }); w.on('message', (d, bin) => { try { bin ? sound(w, d) : listen(w, d); } catch (e) { console.log('Ignored a bad sound:', e.message); } }); w.on('close', () => gone(w)); });

// Some networks block WebSockets. Those phones send plain requests instead, and one request waits here for news.
const pipes = new Map();
function pipe(id) {
  const w = { n: 0, k: 0, readyState: 1, q: [], res: null, at: Date.now() };
  w.send = m => { w.q.push(m); w.flush(); };
  w.flush = () => { if (!w.res) return; const r = w.res; w.res = null; w.at = Date.now(); r.end('[' + w.q.splice(0).join(',') + ']'); };
  w.close = () => { w.readyState = 3; pipes.delete(id); w.flush(); };
  pipes.set(id, w); return w;
}
function plain(q, r) {
  let b = ''; q.setEncoding('utf8'); q.on('data', d => { b += d; if (b.length > 70000) q.destroy(); });
  q.on('end', () => {
    r.setHeader('Content-Type', 'application/json'); r.setHeader('Cache-Control', 'no-store'); const no = c => { r.statusCode = c; r.end('[]'); };
    let m; try { m = JSON.parse(b); } catch (e) { return no(400); } if (!m || !/^[0-9a-f]{32}$/.test(m.s)) return no(400);
    const w = pipes.get(m.s) || (m.first && pipes.size < 1000 ? pipe(m.s) : null); if (!w) return no(410);
    w.at = Date.now(); if (m.m) { listen(w, m.m); return r.end('[]'); }
    if (w.res) w.flush(); w.res = r; r.on('close', () => { if (w.res === r) { w.res = null; w.at = Date.now(); } }); if (w.q.length) w.flush();
  });
}
setInterval(() => { const now = Date.now(); for (const w of [...pipes.values()]) { if (w.res && now - w.at > 15000) w.flush(); else if (!w.res && now - w.at > 12000) { w.close(); gone(w); } } }, 1000);

setInterval(() => { const now = Date.now(); for (const [c, R] of rooms) { try { if (K.tick(R.s, now)) push(R); each(R, x => paper(R, x)); } catch (e) { console.log('Closed a broken room:', e.message); rooms.delete(c); } if (now - R.at > 3 * 3600e3 || (![...R.keys.values()].some(x => x.w) && now - R.at > 20 * 60e3)) rooms.delete(c); } }, 100);
setInterval(() => { for (const w of [...wss.clients, ...pipes.values()]) w.n = w.k = w.s = 0; }, 5000);
setInterval(() => { for (const w of wss.clients) { if (!w.alive) { w.terminate(); continue; } w.alive = false; probe(w); } }, 25000);
setInterval(() => { for (const R of rooms.values()) if (R.s.phase === 'race') each(R, x => { if (!x.w.asked) probe(x.w); }); }, 4000);
server.listen(process.env.PORT || 3000, () => console.log('Knotted Games is on port ' + (process.env.PORT || 3000)));
