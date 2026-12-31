// Runs rooms for many phones. Start with: npm start
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), zlib = require('zlib');
const { WebSocketServer } = require('ws');
const C = require('./public/content.js'), K = require('./public/drawgame.js');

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
function push(R) { const now = Date.now(); for (const [k, x] of R.keys) if (x.w) tell(x.w, { t: 'view', v: K.view(R.s, x.id, now) }); }
function seat(w, R, k, x) {
  if (x.w && x.w !== w) { x.w.room = null; x.w.close(); }
  x.w = w; w.room = R; w.key = k; if (x.id) K.online(R.s, x.id, true);
  tell(w, { t: 'in', code: R.s.code, key: k, tv: !x.id }); push(R); lines(R, w);
}
// The drawing game. New lines go to everyone except the person who drew them. Someone who just came in gets the whole drawing.
function lines(R, w) { const q = R.s.R; if (q && q.ops && R.s.phase !== 'lobby') tell(w, { t: 'ink', r: K.inkKey(R.s), n: 0, o: q.ops, all: true }); }
function relay(R, from) {
  const q = R.s.R; if (!q || !q.ops) return; const r = K.inkKey(R.s); if (R.inkKey !== r) { R.inkKey = r; R.inkN = 0; } if (q.ops.length <= R.inkN) return;
  const m = { t: 'ink', r, n: R.inkN, o: q.ops.slice(R.inkN) }; R.inkN = q.ops.length; for (const x of R.keys.values()) if (x.w && x.w !== from) tell(x.w, m);
}

function hear(w, d) {
  const m = JSON.parse(d); if (!m || typeof m !== 'object') return; if (m.t === 'ink' ? ++w.k > 200 : ++w.n > 60) return;
  const now = Date.now(), av = Number.isInteger(m.av) && m.av >= 0 && m.av < K.AVATARS ? m.av : null;
  if (m.t === 'host') {
    if (rooms.size > 500) return tell(w, { t: 'err', m: 'full' });
    const R = { s: K.create({ code: newCode() }), keys: new Map(), at: now }, k = key(), x = { id: null };
    if (!m.tv) { x.id = 'p' + key().slice(0, 8); if (K.join(R.s, { id: x.id, name: m.name, av }).err) return tell(w, { t: 'err', m: 'name' }); }
    R.keys.set(k, x); rooms.set(R.s.code, R); return seat(w, R, k, x);
  }
  if (m.t === 'join') {
    const R = rooms.get(String(m.code).toUpperCase()); if (!R) return tell(w, { t: 'err', m: 'room' });
    const id = 'p' + key().slice(0, 8), j = K.join(R.s, { id, name: m.name, av }); if (j.err) return tell(w, { t: 'err', m: j.err });
    const k = key(), x = { id }; R.keys.set(k, x); return seat(w, R, k, x);
  }
  if (m.t === 'back') {
    const R = rooms.get(String(m.code)), x = R && R.keys.get(m.key); if (!x || (x.id && !R.s.players.some(p => p.id === x.id))) return tell(w, { t: 'err', m: 'room' });
    return seat(w, R, m.key, x);
  }
  const R = w.room; if (!R) return; const x = R.keys.get(w.key); if (!x) return; R.at = now;
  if (m.t === 'ink') { if (K.ink(R.s, x.id, m.n, m.o)) relay(R, w); else if (R.s.phase === 'draw' && R.s.R.artist === x.id) tell(w, { t: 'inkat', r: K.inkKey(R.s), n: R.s.R.ops.length }); return; }
  if (m.t === 'inkall') return lines(R, w);
  if (m.t === 'act' && m.a && typeof m.a === 'object') { if (m.a.t === 'accuse') return; if (K.act(R.s, x.id || 'table', m.a, now).ok) { for (const [k, y] of R.keys) if (y.id && !R.s.players.some(p => p.id === y.id)) { tell(y.w, { t: 'err', m: 'room' }); R.keys.delete(k); } push(R); } }
  if (m.t === 'react' && x.id && Number.isInteger(m.e) && m.e >= 0 && m.e < 6) for (const y of R.keys.values()) tell(y.w, { t: 'react', id: x.id, e: m.e });
  if (m.t === 'leave') { R.keys.delete(w.key); w.room = null; if (x.id) { K.online(R.s, x.id, false); if (R.s.phase === 'lobby') { R.s.players = R.s.players.filter(p => p.id !== x.id); if (R.s.lead === x.id) R.s.lead = (K.humans(R.s)[0] || {}).id || null; } } push(R); }
}
const listen = (w, d) => { try { hear(w, d); } catch (e) { console.log('Ignored a bad message:', e.message); } };
function gone(w) { const R = w.room, x = R && R.keys.get(w.key); if (x && x.w === w) { x.w = null; if (x.id) K.online(R.s, x.id, false); push(R); } }

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 16384 });
wss.on('connection', w => { w.alive = true; w.n = w.k = 0; w.on('pong', () => { w.alive = true; }); w.on('error', () => { }); w.on('message', d => listen(w, d)); w.on('close', () => gone(w)); });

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
  let b = ''; q.setEncoding('utf8'); q.on('data', d => { b += d; if (b.length > 24000) q.destroy(); });
  q.on('end', () => {
    r.setHeader('Content-Type', 'application/json'); r.setHeader('Cache-Control', 'no-store'); const no = c => { r.statusCode = c; r.end('[]'); };
    let m; try { m = JSON.parse(b); } catch (e) { return no(400); } if (!m || !/^[0-9a-f]{32}$/.test(m.s)) return no(400);
    const w = pipes.get(m.s) || (m.first && pipes.size < 1000 ? pipe(m.s) : null); if (!w) return no(410);
    w.at = Date.now(); if (m.m) { listen(w, m.m); return r.end('[]'); }
    if (w.res) w.flush(); w.res = r; r.on('close', () => { if (w.res === r) { w.res = null; w.at = Date.now(); } }); if (w.q.length) w.flush();
  });
}
setInterval(() => { const now = Date.now(); for (const w of [...pipes.values()]) { if (w.res && now - w.at > 15000) w.flush(); else if (!w.res && now - w.at > 12000) { w.close(); gone(w); } } }, 1000);

setInterval(() => { const now = Date.now(); for (const [c, R] of rooms) { try { if (K.tick(R.s, now)) push(R); relay(R); } catch (e) { console.log('Closed a broken room:', e.message); rooms.delete(c); } if (now - R.at > 3 * 3600e3 || (![...R.keys.values()].some(x => x.w) && now - R.at > 20 * 60e3)) rooms.delete(c); } }, 250);
setInterval(() => { for (const w of [...wss.clients, ...pipes.values()]) w.n = w.k = 0; }, 5000);
setInterval(() => { for (const w of wss.clients) { if (!w.alive) { w.terminate(); continue; } w.alive = false; w.ping(); } }, 25000);
server.listen(process.env.PORT || 3000, () => console.log('Knotted Games is on port ' + (process.env.PORT || 3000)));
