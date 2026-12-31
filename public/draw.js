// ---------- drawings ----------
const INK = '#1D1A1C', COL = ['#E9722F', '#F4F1EA', '#4FA85B', '#6A6FA8', '#D9568F', '#A8683A', '#93A3B0', '#F6C637', '#F3B6C2', '#3E8AC2'];
const eye = (x, y, r = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}" stroke="none"/><circle cx="${x + 1}" cy="${y - 1}" r="${r / 3}" fill="#fff" stroke="none"/>`;
const FACE = [
  c => `<path d="M9 7 27 17 11 31ZM55 7 37 17 53 31Z" fill="${c}"/><path d="M32 59C15 53 7 37 11 22Q32 9 53 22C57 37 49 53 32 59Z" fill="${c}"/><path d="M32 58C19 53 12 43 11 32Q25 33 32 47 39 33 53 32C52 43 45 53 32 58Z" fill="#fff" stroke="none"/>${eye(22, 31)}${eye(42, 31)}<ellipse cx="32" cy="50" rx="4.5" ry="3.5" fill="${INK}"/>`,
  c => `<circle cx="14" cy="14" r="9" fill="${INK}"/><circle cx="50" cy="14" r="9" fill="${INK}"/><circle cx="32" cy="34" r="24" fill="${c}"/><ellipse cx="21" cy="32" rx="7" ry="9" transform="rotate(25 21 32)" fill="${INK}"/><ellipse cx="43" cy="32" rx="7" ry="9" transform="rotate(-25 43 32)" fill="${INK}"/><circle cx="22" cy="31" r="2.6" fill="#fff" stroke="none"/><circle cx="42" cy="31" r="2.6" fill="#fff" stroke="none"/><ellipse cx="32" cy="43" rx="4" ry="3" fill="${INK}"/><path d="M26 48Q32 53 38 48" fill="none"/>`,
  c => `<circle cx="17" cy="17" r="11" fill="${c}"/><circle cx="47" cy="17" r="11" fill="${c}"/><ellipse cx="32" cy="38" rx="28" ry="21" fill="${c}"/><circle cx="17" cy="17" r="6.5" fill="#fff"/><circle cx="47" cy="17" r="6.5" fill="#fff"/>${eye(18, 18)}${eye(46, 18)}<path d="M14 40Q32 55 50 40" fill="none"/><circle cx="12" cy="36" r="3.5" fill="#F59A9A" stroke="none"/><circle cx="52" cy="36" r="3.5" fill="#F59A9A" stroke="none"/>`,
  c => `<path d="M9 5 27 15 9 31ZM55 5 37 15 55 31Z" fill="${c}"/><circle cx="32" cy="35" r="24" fill="${c}"/><ellipse cx="22" cy="32" rx="6" ry="7" fill="#F6E27A"/><ellipse cx="42" cy="32" rx="6" ry="7" fill="#F6E27A"/><ellipse cx="22" cy="32" rx="1.8" ry="5.5" fill="${INK}" stroke="none"/><ellipse cx="42" cy="32" rx="1.8" ry="5.5" fill="${INK}" stroke="none"/><path d="M29 43h6l-3 3.5Z" fill="#F3A1AE"/><path d="M32 47q-4 5-8 1M32 47q4 5 8 1M12 42 2 40M12 47 3 50M52 42 62 40M52 47 61 50" fill="none"/>`,
  c => `<path d="M9 34C9 14 21 6 32 6S55 14 55 34V46Q55 57 48 57 42 57 41 50 38 59 32 59 26 59 23 50 22 57 16 57 9 57 9 46Z" fill="${c}"/><circle cx="23" cy="29" r="7" fill="#fff"/><circle cx="41" cy="29" r="7" fill="#fff"/>${eye(24, 30)}${eye(40, 30)}<path d="M27 41q5 5 10 0" fill="none"/><circle cx="16" cy="38" r="3" fill="#ffffff80" stroke="none"/><circle cx="48" cy="38" r="3" fill="#ffffff80" stroke="none"/>`,
  c => `<path d="M9 7Q32 19 55 7C60 34 54 58 32 58 10 58 4 34 9 7Z" fill="${c}"/><circle cx="21" cy="30" r="11.5" fill="#FBEBCB"/><circle cx="43" cy="30" r="11.5" fill="#FBEBCB"/>${eye(22, 30, 5)}${eye(42, 30, 5)}<path d="M27 37h10l-5 9Z" fill="#F2A22C"/><path d="M22 51q3 3 6 0M36 51q3 3 6 0" fill="none"/>`,
  c => `<circle cx="13" cy="15" r="9" fill="${c}"/><circle cx="51" cy="15" r="9" fill="${c}"/><circle cx="32" cy="35" r="24" fill="${c}"/><path d="M9 32Q21 20 32 30 43 20 55 32 50 45 38 39L32 35 26 39Q14 45 9 32Z" fill="#2F3640"/><circle cx="22" cy="32" r="4.5" fill="#fff" stroke="none"/><circle cx="42" cy="32" r="4.5" fill="#fff" stroke="none"/>${eye(23, 32, 2.6)}${eye(41, 32, 2.6)}<ellipse cx="32" cy="48" rx="10" ry="7.5" fill="#fff"/><ellipse cx="32" cy="45" rx="3.6" ry="2.8" fill="${INK}"/>`,
  c => `<path d="M30 9Q26 0 35 2 32 5 36 9" fill="${c}"/><circle cx="32" cy="32" r="24" fill="${c}"/>${eye(22, 27, 3.4)}${eye(42, 27, 3.4)}<path d="M15 41Q32 29 49 41 47 53 32 53 17 53 15 41Z" fill="#F08A24"/><path d="M17 43Q32 48 47 43" fill="none"/>`,
  c => `<path d="M17 24C9 6 13-2 19 1 26 4 27 15 26 22ZM47 24C55 6 51-2 45 1 38 4 37 15 38 22Z" fill="${c}"/><circle cx="32" cy="38" r="21" fill="${c}"/>${eye(24, 35)}${eye(40, 35)}<path d="M29 42h6l-3 3.5Z" fill="#C9506B"/><path d="M29 47h6v6h-6zM32 47v6" fill="#fff"/><circle cx="18" cy="43" r="3.5" fill="#E98499" stroke="none"/><circle cx="46" cy="43" r="3.5" fill="#E98499" stroke="none"/>`,
  c => `<path d="M32 5C51 5 57 21 57 35S47 59 32 59 7 49 7 35 13 5 32 5Z" fill="${c}"/><path d="M32 25C38 14 52 20 50 36 48 50 41 55 32 55S16 50 14 36C12 20 26 14 32 25Z" fill="#fff"/>${eye(23, 32)}${eye(41, 32)}<path d="M26 40h12l-6 7Z" fill="#F2A22C"/>`
];
const face = i => FACE[i](COL[i]);
const av = (i, r = 2.6) => `<svg viewBox="0 -2 64 64" style="width:${r}rem;height:${r}rem" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${face(i)}</svg>`;
const ICON = {
  bet: '<path d="M8 3v18M8 3 4 8M8 3l4 5M17 21V3M17 21l-4-5M17 21l4-5"/>', closest: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  survey: '<path d="M19 5 5 19"/><circle cx="7" cy="7" r="3"/><circle cx="17" cy="17" r="3"/>', untangle: '<path d="M2 15c5 0 4-9 9-9s5 12 0 12-3-9 2-9 5 7 9 5"/>', math: '<path d="M4 7h7M7.5 3.5v7M14 7h6M4.5 15l5 5M9.500 15l-5 5M14 17.5h6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', snd: '<path d="M4 9v6h4l5 4V5L8 9ZM17 9q2 3 0 6M20 6q4 6 0 12"/>', mute: '<path d="M4 9v6h4l5 4V5L8 9ZM17 9l5 6M22 9l-5 6"/>'
};
const ico = (k, r = 1.5) => `<svg viewBox="0 0 24 24" style="width:${r}rem;height:${r}rem" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
const GC = { bet: ['#C9301F', '#fff'], closest: ['#1D5BA3', '#fff'], survey: ['#0C5A66', '#fff'], untangle: ['#C98E52', '#1D1A1C'], math: ['#F0AC22', '#1D1A1C'] };

// A cord in the player's colour. Every 5 points is a big knot, the rest are small ones.
function cord(p, min, big, fresh, z = 1) {
  const score = Math.max(0, Math.round(p.score)), B = Math.floor(score / 5), S = score % 5, c = COL[p.av]; let y = 14, k = '', i = 0;
  const tie = (rx, ry) => { k += `<g class="${fresh ? 'k' : ''}" style="animation-delay:${.25 + i++ * .07}s"><ellipse cx="18" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${INK}" stroke-width="2.2"/><path d="M${18 - rx * .6} ${y - ry * .3}Q18 ${y + ry * .7} ${18 + rx * .6} ${y - ry * .3}" fill="none" stroke="${INK}" stroke-width="1.8"/></g>`; };
  for (let j = 0; j < B; j++) { y += 4; tie(10.5, 7.5); y += 15; } for (let j = 0; j < S; j++) { tie(6.5, 4.6); y += 11.5; }
  const h = Math.max(min, y + 8);
  return `<div class="cord"><svg viewBox="0 0 36 ${h}" style="width:${2.25 * z}rem;height:${h * z / 16}rem" aria-hidden="true"><path d="M18 0V${h}" stroke="${INK}" stroke-width="7.5"/><path d="M18 0V${h}" stroke="${c}" stroke-width="3.6"/>${k}</svg>${av(p.av, big)}${p.name ? `<b class="disp">${p.score}</b><span>${esc(p.name)}</span>` : ''}</div>`;
}

const cnum = (n, k) => k === 'y' ? String(n) : Number(n).toLocaleString('en-US');
const withUnit = (n, c) => cnum(n, c.k) + (c.k === 'p' ? '%' : c.k === 'y' ? (li() ? '年' : '') : `<em>${esc(tr(c.u))}</em>`);
const plainUnit = (n, c) => cnum(n, c.k) + (c.k === 'p' ? '%' : c.k === 'y' ? (li() ? '年' : '') : (li() ? '' : ' ') + esc(tr(c.u)));
const aid = n => n >= 1e4 && li() ? '约 ' + (n >= 1e8 ? +(n / 1e8).toFixed(2) + ' 亿' : +(n / 1e4).toFixed(2) + ' 万') : n >= 1e6 && !li() ? +(n / 1e6).toFixed(2) + ' million' : '';

// All guesses hang from one rope, and the gold ring slides to the real answer.
function ropeChart(marks, ans, card) {
  const vs = marks.map(m => m.v).concat(ans), pc = card.k === 'p'; let lo = pc ? 0 : Math.min(...vs), hi = pc ? 100 : Math.max(...vs);
  if (lo === hi) { lo -= Math.max(1, lo * .1); hi += Math.max(1, hi * .1); }
  const log = card.k === 'n' && lo > 0 && hi / lo > 20, f = log ? Math.log : x => x, X = v => 26 + (f(v) - f(lo)) / (f(hi) - f(lo)) * 288;
  const lev = []; let deep = 0;
  const pins = marks.slice().sort((a, b) => a.v - b.v).map((m, i) => {
    const x = X(m.v); let l = 0; while (lev[l] != null && x - lev[l] < 31) l++; lev[l] = x; deep = Math.max(deep, l); const y = 26 + 14 + l * 27;
    return [l, `<g class="pin" style="animation-delay:${i * .07}s"><path d="M${x} 26V${y}" stroke="${INK}" stroke-width="5"/><path d="M${x} 26V${y}" stroke="${COL[m.av]}" stroke-width="2.4"/><g transform="translate(${x - 15} ${y - 3}) scale(.47)" stroke="${INK}" stroke-width="4" stroke-linejoin="round" fill="none">${face(m.av)}</g></g>`];
  }).sort((a, b) => b[0] - a[0]).map(x => x[1]).join('');
  const H = 26 + 14 + deep * 27 + 32, ax = X(ans);
  return `<svg class="rope" viewBox="0 0 340 ${H + 4}" role="img" aria-label="${esc(cnum(ans, card.k))}"><rect x="4" y="19" width="332" height="14" rx="7" fill="url(#rp)" stroke="${INK}" stroke-width="2.6"/>${pins}<g class="ring" style="--from:${26 - ax}px"><circle cx="${ax}" cy="26" r="14.5" fill="none" stroke="${INK}" stroke-width="10.5"/><circle cx="${ax}" cy="26" r="14.5" fill="none" stroke="#F7BC33" stroke-width="5.5"/></g></svg>`;
}

// ---------- sound ----------
let ac; const note = (f, at, d = .12, type = 'triangle', g = .12) => { const o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.value = f; v.gain.setValueAtTime(g, ac.currentTime + at); v.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + at + d); o.connect(v).connect(ac.destination); o.start(ac.currentTime + at); o.stop(ac.currentTime + at + d); };
const SFX = { tap: [[420, 0, .06]], lock: [[330, 0], [495, .08]], pass: [[262, 0], [330, .1], [392, .2]], reveal: [...Array(12)].map((_, i) => [150 + i * 9, i * .11, .07, 'square', .04]).concat([[523, 1.5, .3], [659, 1.58, .3], [784, 1.66, .5]]), win: [[392, 0], [523, .13], [659, .26], [784, .39, .5]], sus: [[196, 0, .3], [185, .28, .3], [174, .56, .5]] };
const play = k => { if (U.mute) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); SFX[k].forEach(n => note(...n)); } catch (e) { } };
