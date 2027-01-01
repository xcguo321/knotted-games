// ---------- voices: the microphone, who hears you, and how loud the others are ----------
// While you speak, your phone sends small pieces of sound to the game's own server. It checks each one and passes it on to the people who may hear it. Nothing is recorded.
// That only works while the result of a round is on the screen. v.mics is the name of that time, and it is empty while a round is being played.
Object.assign(T, {
  mic_: ['Microphone', '麦克风'], mic_off: ['Muted', '已关闭麦克风'], mic_on: ['Live', '麦克风已开启'], mic_no: ['Unavailable', '暂不可用'], mic_ask: ['Starting the microphone', '正在打开麦克风'], mic_wait: ['Closed until the results', '公布结果时开放'],
  v_team: ['Team Voice', '队伍语音'], v_all: ['All Voice', '全体语音'], x_team: ['Team Chat', '队伍聊天'], x_all: ['All Chat', '全体聊天'], tag_team: ['Team', '队伍'], tag_all: ['All', '全体'], flipto: ['{a}. Tap for {b}.', '{a}，点一下换成{b}'],
  von_team: ['Live. Only your team hears you.', '麦克风已开启，只有队友能听到'], von_all: ['Live. Everyone hears you.', '麦克风已开启，所有人都能听到'], vto_team: ['Team Voice: only your team hears you', '队伍语音：只有队友能听到'], vto_all: ['All Voice: everyone hears you', '全体语音：所有人都能听到'],
  w_quiet: ['Voice opens when the results of a round are on the screen', '每轮公布结果时才能语音聊天'], w_done: ['The results are over, so your microphone is off', '结果已经看完，麦克风已关闭'], w_open: ['You can talk while the results are on the screen. Tap the microphone.', '公布结果时可以语音聊天，点一下麦克风就能说话。'], voicew: ['Voice is open while the results of a round are on the screen.', '每轮公布结果时可以语音聊天。'], w_alone: ['No teammate can hear you yet. Choose All Voice to talk to everyone.', '现在没有队友能听到。想跟所有人说话，请选“全体语音”。'], w_noteam: ['Join a team first, or choose All Voice', '请先加入队伍，或选“全体语音”'], w_newteam: ['Your team changed, so your microphone is off. Tap it to speak again.', '你的队伍变了，麦克风已关闭。再点一下就能说话。'], w_sort: ['The teams are new, so your microphone is off', '刚刚重新分队，麦克风已关闭'], w_gone: ['Your microphone is off now. Tap it to speak again.', '麦克风已关闭，再点一下就能说话。'],
  f_denied: ['The microphone is blocked for this page. Allow it in the settings of your browser, then try again.', '浏览器没有允许使用麦克风。请在浏览器设置里允许，然后再试一次。'], f_none: ['No microphone was found.', '没有找到麦克风。'], f_old: ['Voice does not work in this browser. Open the link in Safari or Chrome.', '这个浏览器不支持语音，请用 Safari 或 Chrome 打开链接。'], f_net: ['This network lets the game through, but no voices.', '当前网络可以玩游戏，但不能传语音。'], f_broken: ['The microphone did not start.', '麦克风没有启动。'], f_still: ['You can still type and listen.', '你仍然可以打字，也能听到别人说话。'], f_type: ['You can still type.', '你仍然可以打字。'], retry_: ['Try again', '再试一次'],
  volume_: ['Voice Volume', '语音音量'], hush_: ['Mute', '静音'], unhush: ['Unmute', '取消静音'], voices_: ['Players', '玩家'], voicesd: ['Tap someone to change how loud you hear them', '点一位玩家，调整你听到的音量'], edge_: ['Who is speaking', '说话提示'], left_e: ['Left edge', '左侧'], right_e: ['Right edge', '右侧'], speaks_: ['{n} is speaking', '{n} 正在说话'],
  c_team: ['Message your team', '发给队友'], c_all: ['Message everyone', '发给所有人'], c_alone: ['No teammate can read this yet', '还没有队友能看到'], c_noteam: ['Join a team to use this', '加入队伍后才能用'], heldn: ['Your team changed. Check this message before you send it.', '你的队伍变了，发送前请再看一遍。'], keep_: ['Keep it', '保留'], drop__: ['Delete', '删除'], e_newteam: ['Not sent, because your team changed', '队伍变了，消息没有发出']
});
Object.assign(ICON, {
  mic: '<rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11.500q0 6 6.500 6t6.500-6M12 17.500V21"/>', micoff: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500q0 6 6.500 6t6.500-6M12 17.500V21M4 3l16 18"/>', micno: '<rect x="7" y="3" width="6" height="11" rx="3"/><path d="M3.500 11.500q0 6 6.500 6M10 17.500V21M19 11v5M19 20v.1"/>',
  spk: '<path d="M4 9v6h4l5 4V5L8 9ZM17 9q2 3 0 6"/>', spkoff: '<path d="M4 9v6h4l5 4V5L8 9ZM3 4l18 16"/>'
});
const VOX = { on: false, busy: false, fail: '', a: 'team', r: 0, q: 0, n: 0, turn: 0, talk: 0, floor: .004, early: [], stream: null, parts: [], who: new Map(), left: mem.get('kg_edge') === 'left', sort: '', mem: null, ear: null, y: null, part: '', told: false }, badges = $('#voices');

// ---------- sound in four bits ----------
// Each number only says how far the sound moved, in steps that grow and shrink with it. So a voice takes a quarter of the room.
const STEPS = [7], TURNS = [-1, -1, -1, -1, 2, 4, 6, 8]; while (STEPS.length < 89) { const s = STEPS[STEPS.length - 1]; STEPS.push(Math.max(s + 1, Math.floor(s * 1.1))); }
const move4 = (s, c) => { const q = STEPS[s.i], d = (q >> 3) + (c & 4 ? q : 0) + (c & 2 ? q >> 1 : 0) + (c & 1 ? q >> 2 : 0); s.p = Math.max(-32768, Math.min(32767, s.p + (c & 8 ? -d : d))); s.i = Math.max(0, Math.min(88, s.i + TURNS[c & 7])); return s.p; }, code4 = { p: 0, i: 0 };
function pack4(x, r, n) { // 640 numbers become one piece: the way out it belongs to, its own number, where the sound starts, and then the steps
  const b = new Uint8Array(328), d = new DataView(b.buffer), s = code4; b[0] = 1; d.setUint16(1, r); d.setUint16(3, n & 65535); d.setInt16(5, s.p); b[7] = s.i;
  for (let k = 0; k < 640; k++) { const q = STEPS[s.i]; let e = Math.round(Math.max(-1, Math.min(1, x[k])) * 32767) - s.p, c = e < 0 ? 8 : 0; e = Math.abs(e); if (e >= q) { c |= 4; e -= q; } if (e >= q >> 1) { c |= 2; e -= q >> 1; } if (e >= q >> 2) c |= 1; move4(s, c); b[8 + (k >> 1)] |= k & 1 ? c << 4 : c; } return b;
}
const open4 = (b, at) => { const s = { p: new DataView(b.buffer, b.byteOffset).getInt16(at), i: Math.min(88, b[at + 2]) }, x = new Float32Array(640); for (let k = 0; k < 640; k++) x[k] = move4(s, k & 1 ? b[at + 3 + (k >> 1)] >> 4 : b[at + 3 + (k >> 1)] & 15) / 32768; return x; };

// ---------- the microphone ----------
const voiceTo = v => v.side == null ? 'all' : VOX.a, session = x => { try { if (navigator.audioSession && navigator.audioSession.type !== x) navigator.audioSession.type = x; } catch (e) { } }; // an iPhone needs to know whether it plays or also listens
const micState = v => !v.mics ? 'wait' : VOX.on ? 'on' : VOX.busy ? 'ask' : VOX.fail ? 'no' : 'off';
const flipBtn = (a, k, on, wide) => `<button type="button" class="who_ ${on}" data-a="${a}" data-hold aria-label="${t('flipto', { a: t(k + on), b: t(k + (on === 'team' ? 'all' : 'team')) })}">${t(k + on)}</button>`;
const others_ = v => v.players.some(p => hears(p.id)), note_ = (k, at = 'low') => { toastBox.querySelectorAll('[data-mic]').forEach(e => e.remove()); toast(t(k)); toastBox.lastChild.dataset.mic = at; }; // a low note lies below the microphone, not over it
const micBtn = () => { const v = U.v, s = v && micState(v); return s ? `<button class="ib mic_ ${s}${s === 'off' && VOX.part !== v.mics && others_(v) ? ' call_' : ''}" data-a="mic" aria-label="${t('mic_')}: ${t('mic_' + s)}" aria-pressed="${s === 'on'}">${ico({ on: 'mic', ask: 'mic', no: 'micno' }[s] || 'micoff', 1.5)}</button>${v.side == null ? '' : flipBtn('vto', 'v_', VOX.a)}` : ''; };
function micStop() { // everything about the own voice ends here: the way out, what was waiting, the badge, and the microphone itself
  VOX.turn++; VOX.on = VOX.busy = false; VOX.r = VOX.talk = 0; VOX.early = []; if (VOX.stream) VOX.stream.getTracks().forEach(x => { x.onended = null; x.stop(); }); VOX.stream = null;
  for (const x of VOX.parts) { if (x.port) { x.port.postMessage(0); x.port.onmessage = null; } x.disconnect(); } VOX.parts = []; if (U.v) forget_(U.v.me); session(VOX.heard ? 'playback' : 'auto');
}
const askMic = on => { VOX.r = 0; VOX.early = []; wire({ t: 'mic', on, a: voiceTo(U.v || {}), m: U.v && U.v.mem, q: ++VOX.q }); }; // until the server has answered, nothing goes out
const micOff = why => { if (!VOX.on && !VOX.busy) return; micStop(); askMic(false); if (why) note_(why, 'top'); render(); };
async function micOn() {
  micStop(); const v = U.v, turn = VOX.turn; if (!v.mics) { note_('w_quiet', 'top'); return render(); } VOX.part = v.mics; VOX.fail = ''; if (v.side != null && VOX.a === 'team' && !v.mates.length) { note_(v.side ? 'w_alone' : 'w_noteam'); return render(); } VOX.busy = true; render(); // nobody could hear it, so the phone is not even asked for the microphone
  try {
    if (NET.plain) throw 'net'; if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.AudioWorkletNode) throw 'old'; audio(); session('play-and-record');
    const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }); if (turn !== VOX.turn) return s.getTracks().forEach(x => x.stop()); VOX.stream = s;
    if (!VOX.ready) { await ac.audioWorklet.addModule('mic.js'); VOX.ready = true; } if (turn !== VOX.turn) return; const from = ac.createMediaStreamSource(s), low = ac.createBiquadFilter(), ear = new AudioWorkletNode(ac, 'mic', { channelCount: 1, channelCountMode: 'explicit' }), mute = ac.createGain();
    low.frequency.value = 7000; mute.gain.value = 0; from.connect(low).connect(ear).connect(mute).connect(ac.destination); VOX.parts = [from, low, ear, mute]; ear.port.onmessage = e => piece(e.data); s.getTracks()[0].onended = () => micOff('w_gone'); ac.onstatechange = () => setTimeout(() => { if (ac.state !== 'running') micOff('w_gone'); }, 1500); askMic(true); // a phone call takes the microphone away
  } catch (e) { if (turn !== VOX.turn) return; micStop(); VOX.fail = typeof e === 'string' ? e : /NotAllowed|Security/.test(e.name) ? 'denied' : /NotFound|Overconstrained/.test(e.name) ? 'none' : 'broken'; render(); openSheet('micno'); }
}
// The server opened a way out, or closed it.
function micIn(m) {
  if (m.q != null && m.q !== VOX.q) return; if (m.on) { if (!VOX.stream) return askMic(false); const was = VOX.on; VOX.r = m.r; VOX.on = true; VOX.busy = false; if (!was) { play('step'); note_('von_' + m.a); } }
  else if (VOX.on || VOX.busy) { micStop(); if (m.why) { play('close'); m.why === 'net' ? VOX.fail = 'net' : note_(T['w_' + m.why] ? 'w_' + m.why : 'w_quiet', 'top'); } } render();
}
// Is somebody speaking? It compares how loud this piece is with how loud the room usually is. The two pieces before a word go out as well, so that its beginning is not cut off.
function piece(x) {
  let e = 0; for (let i = 0; i < 640; i++) e += x[i] * x[i]; e = Math.sqrt(e / 640); const loud = e > Math.max(.006, VOX.floor * 2.6); VOX.floor += (e - VOX.floor) * (e < VOX.floor ? .3 : loud ? .002 : .02); if (loud) VOX.talk = 10; if (!VOX.r || !U.v) { VOX.early = []; return; }
  if (VOX.talk < 1) { VOX.early.push(x); if (VOX.early.length > 2) VOX.early.shift(); return; } VOX.talk--; if (NET.in && NET.ws.readyState === 1 && NET.ws.bufferedAmount < 9000) for (const y of [...VOX.early.splice(0), x]) NET.ws.send(pack4(y, VOX.r, ++VOX.n)); speaks(U.v.me);
}

// ---------- listening ----------
// How loud you hear someone is only yours. It is kept for this room and this player, so it is still there in the next hand and after coming back.
const earKey = () => U.v ? U.v.code + '.' + U.v.me : '', earsOf = () => VOX.ear && VOX.ear.k === earKey() ? VOX.ear.l : (VOX.ear = { k: earKey(), l: (mem.get('kg_vol') || {})[earKey()] || {} }).l, earOf = id => earsOf()[id] || { v: 100, m: false }, gainOf = e => e.m ? 0 : Math.pow(e.v / 100, 1.5);
function earSet(id, x) {
  const all = mem.get('kg_vol') || {}, k = earKey(), e = { ...earOf(id), ...x }, s = VOX.who.get(id); delete all[k]; all[k] = { ...earsOf(), [id]: e }; const ks = Object.keys(all); if (ks.length > 12) delete all[ks[0]]; mem.set('kg_vol', all); VOX.ear = null;
  if (s && s.gain) s.gain.gain.setTargetAtTime(gainOf(e), ac.currentTime, .015); if (e.m) forget_(id); document.querySelectorAll('[data-ear]').forEach(o => { const d = document.createElement('div'); d.innerHTML = earRow(o.dataset.ear); morph(o, d.firstChild); const i = $('input', o); if (i && +i.value !== (earOf(o.dataset.ear).m ? 0 : earOf(o.dataset.ear).v)) i.value = i.getAttribute('value'); });
}
const earRow = id => { const e = earOf(id), n = e.m ? 0 : e.v; return `<div class="ear_" data-ear="${id}"><p>${ico(e.m ? 'spkoff' : 'spk', 1.5)}<b>${t('volume_')}</b><span>${n}%</span></p><input type="range" min="0" max="100" value="${n}" data-vol="${id}" aria-label="${t('volume_')}">${btn('hushp', t(e.m ? 'unhush' : 'hush_'), 'alt', `data-v="${id}" aria-pressed="${e.m}"`)}</div>`; };
const hears = id => { const p = U.mode === 'net' && U.v && U.v.players.find(x => x.id === id); return p && !p.bot && id !== U.v.me ? p : null; }; // someone whose voice you could hear
const voiceList = v => { const l = v.players.filter(p => hears(p.id)); return l.length ? `<h3>${t('voices_')}</h3><p class="lead">${t('voicew')}${li() ? '' : ' '}${t('voicesd')}</p>${faces(l, 'ear', p => earOf(p.id).m ? ico('spkoff', 1.2) : earOf(p.id).v < 100 ? earOf(p.id).v + '%' : '')}<div class="opt"><span>${t('edge_')}</span>${seg('edge', ['left', 'right'], VOX.left ? 'left' : 'right', x => t(x + '_e'))}</div>` : ''; };
Object.assign(SHEETS_, {
  ear: () => { const p = pl(curView(), U.ear); return `<div class="eartop">${pic(p.av, 3.6)}<h2>${esc(p.name)}</h2></div>${earRow(U.ear)}${btn('close', t('done'))}`; },
  micno: () => `<h2>${t('mic_')}: ${t('mic_no')}</h2><p>${t('f_' + (VOX.fail || 'broken'))}</p><p>${t(VOX.fail === 'net' ? 'f_type' : 'f_still')}</p>${btn('micagain', t('retry_'))}${txt('close', t('close'))}`
});
function soundIn(data) {
  const b = new Uint8Array(data), v = U.v; if (b[0] !== 2 || !v) return; const n = b[1], id = String.fromCharCode(...b.subarray(2, 2 + n)); if (!hears(id)) return; const e = earOf(id); if (e.m) return; const s = speaks(id); if (!ac || ac.state !== 'running') return; // before the first tap, a browser lets no page make a sound
  if (!VOX.heard) { VOX.heard = true; if (!VOX.stream) session('playback'); } if (!VOX.out) { VOX.out = ac.createDynamicsCompressor(); VOX.out.connect(ac.destination); } if (!s.gain) { s.gain = ac.createGain(); s.gain.gain.value = gainOf(e); s.gain.connect(VOX.out); }
  const now_ = ac.currentTime; if (s.next < now_ + .012) { s.next = now_ + .05; s.end = 0; } if (s.next > now_ + .7) return; const x = open4(b, 4 + n), r = ac.sampleRate, len = Math.round(r * .04), o = ac.createBuffer(1, len, r), d = o.getChannelData(0), k = 640 / len; // too far behind: this piece is skipped
  for (let i = 0; i < len; i++) { const at = i * k, j = Math.floor(at), a = j ? x[j - 1] : s.end; d[i] = a + (x[j] - a) * (at - j); } s.end = x[639]; const src = ac.createBufferSource(); src.buffer = o; src.connect(s.gain); src.start(s.next); s.next += len / r; s.on.add(src); src.onended = () => s.on.delete(src);
}

// ---------- who is speaking ----------
const speaks = id => { let s = VOX.who.get(id); if (!s) VOX.who.set(id, s = { on: new Set(), next: 0, end: 0, seen: false, gain: null }); s.at = performance.now() + (id === U.v.me ? 0 : 90); if (!s.seen) { s.seen = true; badgesDraw(); } return s; };
function forget_(id) { const s = VOX.who.get(id); if (!s) return; s.on.forEach(x => { x.onended = null; try { x.stop(); } catch (e) { } }); s.on.clear(); s.next = 0; const e = badges.querySelector(`[data-v="${id}"]`); if (e) e.remove(); if (s.seen) { s.seen = false; badgesDraw(); } } // what was still waiting to be played is thrown away
setInterval(() => { const n = performance.now(); let ch = false; for (const s of VOX.who.values()) if (s.seen && n > s.at + 700) { s.seen = false; ch = true; } if (ch) badgesDraw(); else if (badges.firstChild && n > (VOX.look || 0)) { VOX.look = n + 400; badgesPlace(); } }, 80); // a result builds up bit by bit, so the badges check again that their place is still free
function badgesDraw() { // one badge for everyone who speaks, always in the order of the players
  const v = U.v, l = v && U.mode === 'net' ? v.players.filter(p => VOX.who.has(p.id) && VOX.who.get(p.id).seen) : []; for (const e of [...badges.children]) if (!l.some(p => p.id === e.dataset.v) && !e.classList.contains('out')) { e.classList.add('out'); setTimeout(() => e.remove(), 260); }
  l.forEach(p => { let e = badges.querySelector(`[data-v="${p.id}"]`); if (!e) { e = document.createElement('button'); e.dataset.v = p.id; } e.className = 'says_' + (p.id === v.me ? ' me' : ''); e.dataset.a = 'ear'; e.tabIndex = p.id === v.me ? -1 : 0; e.setAttribute('aria-label', t('speaks_', { n: p.name })); const h = `${pic(p.av, 2.3)}<span>${esc(p.name)}</span>`; if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; } badges.append(e); }); badgesPlace();
}
// The badges look for free places along the edge: where there are no words, no pictures and nothing to touch. With little room they get smaller, or part ways. So they do not lie on cards, tools, a timer or the comments.
function badgesPlace() {
  const l = badges.querySelectorAll('.says_:not(.out)'), n = l.length; if (!n) return; const r = app.getBoundingClientRect(), rem = parseFloat(getComputedStyle(document.documentElement).fontSize), top = r.top + 3.7 * rem, low = r.top + PAGE.gh - 4, mid = top + (low - top) * .42, hit = [[], [], []], put = (k, q) => { if (q.width > 2 && q.height > 2) hit[k].push(q); }, range = document.createRange(), walk = document.createTreeWalker(app, 4);
  if (TALK.float && lanes.firstChild) put(2, lanes.getBoundingClientRect()); app.querySelectorAll('button,input,.card,.gc,.rope,.fuse,[data-sl]').forEach(e => put(1, e.getBoundingClientRect())); app.querySelectorAll('.pic,.spot,canvas,.board,svg:not(.patches):not(.over)').forEach(e => put(0, e.getBoundingClientRect())); for (let e; e = walk.nextNode();) if (e.data.trim()) { range.selectNodeContents(e); for (const q of range.getClientRects()) put(2, q); }
  const gaps = (l, z) => { const x0 = VOX.left ? r.left : r.right - z - 4, g = []; let y = top; for (const q of l.filter(q => q.right > x0 + 3 && q.left < x0 + z + 1).sort((a, b) => a.top - b.top)) { if (q.top - 2 > y) g.push([y, Math.min(q.top - 2, low)]); y = Math.max(y, q.bottom + 2); } if (y < low) g.push([y, low]); return g.map(a => [...a, Math.floor((a[1] - a[0]) / z)]).filter(a => a[2] > 0); };
  const both = hit.flat(), far = a => Math.abs((a[0] + a[1]) / 2 - mid), same = a => VOX.y != null && VOX.y >= a[0] && VOX.y + n * size <= a[1]; let size, step, use = null;
  for (const [z, part] of [[3.5], [2.6], [1.9], [1.9, true]]) {
    size = step = z * rem; const f = gaps(both, size), one = f.filter(a => a[2] >= n); if (one.length) { use = [one.find(same) || one.sort((a, b) => far(a) - far(b))[0]]; break; }
    if (part && f.reduce((s, a) => s + a[2], 0) >= n) { let k = 0; use = f.sort((a, b) => Math.min(n, b[2]) - Math.min(n, a[2]) || far(a) - far(b)).filter(a => { const need = k < n; k += a[2]; return need; }).sort((a, b) => a[0] - b[0]); break; }
  }
  if (!use) { // no free place: where they hide the least, and closer together if they have to
    let best = 1e9; const x = VOX.left ? r.left : r.right - size; for (const f of [1, .5, .25]) { const h = size + (n - 1) * size * f; for (let y = top; y <= low - h || !use; y += 3) { let c = (1 - f) * (n - 1) * size * size * 1.5; hit.forEach((l, k) => { for (const q of l) { const w = Math.min(q.right, x + size) - Math.max(q.left, x), e = Math.min(q.bottom, y + h) - Math.max(q.top, y); if (w > 0 && e > 0) c += w * e * [1, 5, 3][k]; } }); if (c < best) { best = c; step = size * f; use = [[y, y + h, n]]; } } }
  }
  let i = 0; for (const a of use) { const k = Math.min(a[2], n - i), h = size + (k - 1) * step, y = use.length < 2 && same(a) ? VOX.y : Math.max(a[0], Math.min(a[1] - h, mid - h / 2)); if (!i) VOX.y = y; for (let j = 0; j < k; j++) l[i++].style.top = Math.round(y + j * step) + 'px'; }
  badges.style.cssText = `${VOX.left ? 'left:' + Math.round(r.left) : 'right:' + Math.round(innerWidth - r.right)}px;--bs:${Math.round(size)}px`; badges.className = (VOX.left ? 'left ' : '') + (size < 3 * rem ? 'small' : '');
}

// ---------- teams come, go and change ----------
function sideSync(v) {
  const k = v.sort ? v.code + v.sort : ''; if (k && k !== VOX.sort) { VOX.a = TALK.to = 'team'; } VOX.sort = k; // a new sort of team room: everyone begins with their own team, and with the microphone off
  if ((VOX.on || VOX.busy) && v.mics !== VOX.part) micOff('w_done'); // also a microphone that was only just starting
  if (v.mics && !VOX.told && others_(v) && (!v.span || v.left > 6000)) { VOX.told = true; note_('w_open'); } // said once in every room
  if (v.mem != null && v.mem !== VOX.mem) { if (VOX.mem != null && TALK.draft.team.trim()) TALK.held = true; VOX.mem = v.mem; } for (const id of [...VOX.who.keys()]) if (!v.players.some(p => p.id === id)) { forget_(id); VOX.who.delete(id); }
}
const voiceReset = () => { micStop(); for (const id of [...VOX.who.keys()]) forget_(id); VOX.who.clear(); badges.innerHTML = ''; Object.assign(VOX, { fail: '', a: 'team', sort: '', mem: null, ear: null, y: null, heard: false, part: '', told: false }); session('auto'); };
Object.assign(MORE_, {
  mic: () => { const v = U.v, s = micState(v); if (s === 'on' || s === 'ask') { play('close'); micOff(); return note_('mic_off'); } play('tap'); if (s === 'no') return openSheet('micno'); micOn(); }, micagain: () => { closeSheet(); micOn(); },
  vto: () => { VOX.a = VOX.a === 'team' ? 'all' : 'team'; play('tap'); note_('vto_' + VOX.a); if (!VOX.on) return; forget_(U.v.me); const v = U.v; if (VOX.a === 'team' && !v.mates.length) return micOff(v.side ? 'w_alone' : 'w_noteam'); askMic(true); }, tto: () => { TALK.to = TALK.to === 'team' ? 'all' : 'team'; play('tap'); chatDraw(); const i = $('#ct', panel); if (i && !i.disabled) i.focus({ preventScroll: true }); },
  ear: v => { if (!hears(v)) return; play('tap'); U.ear = v; openSheet('ear'); }, hushp: v => { const e = earOf(v); play('tap'); earSet(v, { m: !e.m }); }, edge: v => { VOX.left = JSON.parse(v) === 'left'; VOX.y = null; mem.set('kg_edge', VOX.left ? 'left' : 'right'); play('tap'); badgesPlace(); },
  keepd: () => { TALK.held = false; play('tap'); chatDraw(); }, dropd: () => { TALK.held = false; TALK.draft.team = ''; const i = $('#ct', panel); if (i && i.dataset.k === 'team') i.value = ''; play('swish'); chatDraw(); }
});
document.addEventListener('input', e => { const id = e.target.dataset && e.target.dataset.vol; if (!id) return; const n = +e.target.value; earSet(id, n ? { v: n, m: false } : { m: true }); });
document.addEventListener('mousedown', e => { if (e.target.closest('[data-hold]')) e.preventDefault(); }); // the keyboard stays open
document.addEventListener('click', () => { if (U.mode === 'net') try { audio(); } catch (e) { } }, true); // the first tap allows this page to make a sound
document.addEventListener('visibilitychange', () => { if (document.hidden) micOff('w_gone'); });
