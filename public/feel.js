// ---------- new labels, small pictures, icons and numbers ----------
Object.assign(T, {
  party: ['party games', '结绳派对'], more_: ['More ways to play', '更多玩法'], setup: ['Rules and settings', '规则和设置'], invite_: ['Tap for the QR code', '点这里看二维码'], send_: ['Invite', '邀请'], tonight: ['Scores tonight', '今晚总分'],
  g_draw: ['Draw & Guess', '你画我猜'], d_draw: ['One draws, the rest guess the word', '一人画，其他人猜词'],
  r_draw: [['One player picks a word and draws it.', 'Everyone else types guesses, in English or Chinese. Spelling has to be right.', 'The sooner you have it, the more you get. The artist gets points for everyone who has it.', 'Easy words count 1×, medium 1.5×, hard 2×. Everyone draws the same mix.'], ['一人选词，然后画出来。', '其他人打字猜，中文英文都可以。', '越早猜对分越高。每有一人猜对，画的人也得分。', '简单的词 ×1，中等 ×1.5，困难 ×2。每个人画的难度组合都一样。']],
  r_draw_pass: [['Pass the phone to the artist, who picks a word and draws it.', 'Everyone else shouts out guesses.', 'Whoever gets it first and the artist both get points. Harder words are worth more.'], ['把手机交给画的人，选词后开始画。', '其他人直接喊出答案。', '最先猜对的人和画的人都得分，词越难分越高。']]
});
const COL = ['#E8702A', '#EDE6DA', '#4FA94F', '#7A79B4', '#EE8FA9', '#A8683A', '#8FA0AF', '#F2BE33', '#F2B6C4', '#3E8AC2', '#A25BB5', '#2E9E8F', '#D2483C'];
const pic = (i, r = 2.6, c = '') => `<i class="pic p${i} ${c}" style="--r:${r}rem"></i>`;
const ICON = {
  menu: '<path d="M4 8h16M4 16h16"/>', snd: '<path d="M4 9v6h4l5 4V5L8 9ZM17 9q2 3 0 6M20 6q4 6 0 12"/>', mute: '<path d="M4 9v6h4l5 4V5L8 9ZM17 9l5 6M22 9l-5 6"/>', plus: '<path d="M12 4v16M4 12h16"/>',
  draw: '<path d="M4 20l1-5L16 4q2-1 3 1t1 3L9 19ZM13.500 6.500l4 4"/>', bet: '<path d="M8 3v18M8 3 4 8M8 3l4 5M17 21V3M17 21l-4-5M17 21l4-5"/>', closest: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.500"/>',
  untangle: '<path d="M2 15c5 0 4-9 9-9s5 12 0 12-3-9 2-9 5 7 9 5"/>', math: '<path d="M4 7h7M7.500 3.500v7M14 7h6M4.500 15l5 5M9.500 15l-5 5M14 17.500h6"/>',
  undo: '<path d="M8 5 3 10l5 5M3 10h11q7 0 7 6v3"/>', clear: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', send: '<path d="M12 20V5M5 12l7-7 7 7"/>', share: '<path d="M12 15V3M7 8l5-5 5 5M5 13v8h14v-8"/>', del: '<path d="M8 5h13v14H8l-6-7ZM12 9.500l5 5M17 9.500l-5 5"/>',
  up: '<path d="M12 20V5M5 12l7-7 7 7"/>', up2: '<path d="M5 12l7-7 7 7M5 19l7-7 7 7"/>', dn: '<path d="M12 4v15M5 12l7 7 7-7"/>', dn2: '<path d="M5 5l7 7 7-7M5 12l7 7 7-7"/>', eq: '<path d="M5 9h14M5 15h14"/>'
};
const ico = (k, r = 1.5) => `<svg viewBox="0 0 24 24" style="width:${r}rem;height:${r}rem" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
{ // plain emoji until the stage has taken its photographs
  const s = document.createElement('style'); s.textContent = ['🦊', '🐼', '🐸', '🐱', '🐷', '🦉', '🦝', '🦆', '🐰', '🐧', '🐙', '🦖', '🐞'].map((e, i) => `.p${i}::before,.flat [data-av="${i}"]::before{content:"${e}"}`).join(''); document.head.append(s);
}

const cnum = (n, k) => k === 'y' ? String(n) : Number(n).toLocaleString('en-US');
const tail = c => c.k === 'p' ? '%' : c.k === 'y' ? (li() ? '年' : '') : null;
const withUnit = (n, c) => cnum(n, c.k) + (tail(c) == null ? `<em>${esc(tr(c.u))}</em>` : tail(c));
const plainUnit = (n, c) => cnum(n, c.k) + (tail(c) == null ? (li() ? '' : ' ') + esc(tr(c.u)) : tail(c));
const aid = n => n >= 1e4 && li() ? '约 ' + (n >= 1e8 ? +(n / 1e8).toFixed(2) + ' 亿' : +(n / 1e4).toFixed(2) + ' 万') : n >= 1e6 && !li() ? +(n / 1e6).toFixed(2) + ' million' : '';

// Change only what is different, so typing, dragging and animations are never cut off.
function morph(a, b) {
  if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) return a.replaceWith(b); if (a.nodeType !== 1) { if (a.data !== b.data) a.data = b.data; return; } if (a.dataset && a.dataset.keep && a.dataset.keep === b.dataset.keep) return;
  for (const x of [...a.attributes]) if (!b.hasAttribute(x.name)) a.removeAttribute(x.name); for (const x of b.attributes) if (a.getAttribute(x.name) !== x.value) a.setAttribute(x.name, x.value);
  const A = [...a.childNodes], B = [...b.childNodes]; B.forEach((n, i) => A[i] ? morph(A[i], n) : a.append(n)); A.slice(B.length).forEach(n => n.remove());
}

// ---------- sound: plucked strings in a small theatre, all made here, no files ----------
let ac, out, rub; const strings = {};
function audio() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); const c = ac.createDynamicsCompressor(), v = ac.createConvolver(), w = ac.createGain(), n = ac.sampleRate * 1.9 | 0, b = ac.createBuffer(2, n, ac.sampleRate);
    for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let l = 0; for (let i = 0; i < n; i++) { l += ((Math.random() * 2 - 1) - l) * .38; d[i] = l * Math.pow(1 - i / n, 3.2); } }
    v.buffer = b; w.gain.value = .42; out.gain.value = 1.2; out.connect(c); out.connect(v).connect(w).connect(c); c.connect(ac.destination);
  }
  if (ac.state === 'suspended') ac.resume(); return ac.currentTime;
}
// One plucked string: a burst of noise that runs around a loop as long as the note.
function string(f) {
  if (strings[f]) return strings[f]; const r = ac.sampleRate, n = r * 1.5 | 0, b = ac.createBuffer(1, n, r), d = b.getChannelData(0), p = Math.round(r / f); let l = 0;
  for (let i = 0; i < p; i++) { l += ((Math.random() * 2 - 1) - l) * .55; d[i] = l; } for (let i = p; i < n; i++) d[i] = (d[i - p] * .52 + d[i - p + 1] * .48) * .9965; for (let i = 0; i < 900; i++) d[n - 1 - i] *= i / 900; return strings[f] = b;
}
function pluck(f, at = 0, g = .5) { const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = string(Math.round(f)); v.gain.value = g; s.connect(v).connect(out); s.start(ac.currentTime + at); }
function thump(at = 0, g = .8, f = 120, d = .32) { const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + at; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .36, t + d); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(v).connect(out); o.start(t); o.stop(t + d); }
function air(at, d, from, to, g, down) { // a breath of noise, for rises and swishes
  const n = ac.sampleRate * d | 0, b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
  const s = ac.createBufferSource(), q = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime + at; s.buffer = b; q.type = 'bandpass'; q.Q.value = 1.1; q.frequency.setValueAtTime(from, t); q.frequency.exponentialRampToValueAtTime(to, t + d);
  v.gain.setValueAtTime(down ? g : .0001, t); v.gain.exponentialRampToValueAtTime(down ? .0001 : g, t + d); s.connect(q).connect(v).connect(out); s.start(t);
}
const TUNE = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880], chord = (a, at = 0, gap = .06, g = .4) => a.forEach((f, i) => pluck(f, at + i * gap, g));
const SFX = {
  tap: () => pluck(523, 0, .2), key: n => pluck(TUNE[n % 10] || 392, 0, .22), lock: () => { thump(0, .7); pluck(196, .01, .5); }, pass: () => chord([262, 392], 0, .09, .34), swish: () => air(0, .3, 2600, 500, .5, true), step: () => pluck(330, 0, .26),
  rise: () => { air(0, 1.45, 260, 3600, .1); for (let i = 0; i < 9; i++) thump(i * .16, .1 + i * .02, 90 + i * 9, .1); }, land: () => { thump(0, 1, 110, .5); chord([262, 392, 523, 659], .01, .025, .42); }, card: () => { air(0, .28, 500, 3000, .07); thump(.2, .8, 96, .9); chord([131, 196, 262], .2, .02, .5); },
  win: () => { chord([392, 523, 659, 784], 0, .1, .46); chord([523, 659, 784, 1047], .5, .03, .4); thump(.5, .7); }, got: () => { chord([523, 659, 784], 0, .07, .42); }, other: () => chord([392, 523], 0, .07, .3), close: () => chord([466, 440], 0, .1, .34), sus: () => { chord([147, 139, 131], 0, .3, .55); thump(0, .6, 70, .9); }, join: n => { pluck(TUNE[n % 10], 0, .42); thump(.02, .25, 160, .12); }, knot: n => pluck(330 * Math.pow(1.0595, Math.min(24, n)), 0, .2), tick: () => thump(0, .5, 900, .05), bump: k => { thump(0, .07 + k * .42, 300 - k * 70, .1); air(0, .03, 1500, 700, .02 + k * .06, true); }, fall: () => { air(0, .5, 1800, 200, .12, true); thump(.28, .5, 100, .25); }
};
const play = (k, n) => { if (U.mute) return; try { audio(); SFX[k](n); } catch (e) { } };
const buzz = n => { try { const a = navigator.userActivation; if (!U.still && navigator.vibrate && (!a || a.hasBeenActive)) navigator.vibrate(n); } catch (e) { } }; // browsers refuse it before the first tap
// The soft sound of cord on felt while you draw.
function rubbing(speed) {
  if (U.mute || !ac) return; if (!rub) { const n = ac.sampleRate, b = ac.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), q = ac.createBiquadFilter(); rub = ac.createGain(); rub.gain.value = 0; q.type = 'bandpass'; q.frequency.value = 1500; q.Q.value = .8; s.buffer = b; s.loop = true; s.connect(q).connect(rub).connect(out); s.start(); }
  rub.gain.setTargetAtTime(Math.min(.05, speed * .02), ac.currentTime, .04);
}
