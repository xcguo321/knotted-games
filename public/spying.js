// ---------- Spy Survey: one task for everyone, one Faker, one moment to react ----------
Object.assign(T, {
  g_survey: ['Spy Survey', '谁在装懂'], d_survey: ['One of you never saw the task', '有一个人根本没看到题目'],
  r_survey: [['Everyone gets the same secret task, except the Faker.', 'On the count of three, everyone reacts at the same moment: with a raised hand, a pointing finger, a face or a number of fingers. The last round is in writing.', 'Talk it over, then vote in secret. The Faker is only caught when all the others pick the right person.', 'You have three attempts. If you catch the Faker, each of you gets 1 point. If not, the Faker gets 2.'], ['大家拿到同一个秘密题目，只有装懂的人看不到。', '倒数三声，所有人同时做出反应：举手、指人、做表情，或者伸手指。最后一轮用文字回答。', '讨论之后秘密投票。其他人全部指对，才算抓到。', '一共三次机会。抓到了，其他人各得 1 分；没抓到，装懂的人得 2 分。']],
  where_: ['You are', '大家'], room: ['in one room', '在一起'], apart: ['in different places', '不在一起'], roleD: ['You know the task', '你知道题目'], roleF: ['You are the Faker', '你是装懂的人'],
  k_hand: ['Raise your hand if it is true for you.', '符合你就举手。'], k_point: ['Point at one person.', '指一个人。'], k_face: ['Answer with a face.', '用表情回答。'], k_finger: ['Show 0 to 5 fingers.', '伸出 0 到 5 根手指。'], k_text: ['Answer in a few words.', '用几个字回答。'],
  f_hand: ['The others decide whether to raise a hand. Blend in.', '大家要决定举不举手，你也装一下。'], f_point: ['The others are about to point at someone. Blend in.', '大家马上要指一个人，你也装一下。'], f_face: ['The others are about to make a face. Blend in.', '大家马上要做一个表情，你也装一下。'], f_finger: ['The others are about to show 0 to 5 fingers. Blend in.', '大家马上要伸出 0 到 5 根手指，你也装一下。'], f_text: ['The others have a slightly different question.', '大家的题目和你的不太一样。'],
  onnow: ['Everyone moves at the same time when you see NOW.', '看到“现在”，所有人一起做。'], onpick: ['All answers show up at the same moment.', '所有答案会同时亮出来。'], now__: ['Now!', '现在！'], getset: ['Get ready', '准备'], up_h: ['Hand up', '举手'], dn_h: ['Hand down', '不举手'], spyin: ['Locked in', '已锁定'], everyone: ['Everyone is reading a secret message', '大家正在看秘密消息'], goahead: ['Everyone has read it', '大家都看完了'],
  spytalk: ['Who is making it up?', '谁在装懂？'], spytalk2: ['Ask each other why. The Faker may lie.', '互相问问理由。装懂的人可以撒谎。'], seetask: ['Hold to see your task again', '按住再看一眼题目'], spyvote: ['Who is the Faker?', '谁是装懂的人？'], votedin: ['Your vote is in', '你已投票'], novotein: ['Everyone votes in secret', '大家正在秘密投票'], attempt: ['Attempt {a} of {b}', '第 {a} 次，共 {b} 次'],
  missh: ['The Faker is still among you', '装懂的人还在你们中间'], missp: ['Not all of you had the right person. Here comes a new task.', '你们没有全部指对人，马上换一道新题。'], nexttask: ['New task', '下一题'], spycaught: ['You caught {n}!', '抓到 {n} 了！'], spyaway: ['{n} got away with it', '{n} 蒙混过关了'], tasks_: ['The tasks', '题目'], altwas: ['{n} was asked', '{n} 看到的是'], newfaker: ['The Faker left, so the round starts over with a new one.', '装懂的人离开了，这一轮换人重来。'], e_task: ['That gives the task away. Only you can see this.', '这样会泄露题目。只有你看得到这条提示。'],
  FACES_: [['happy', 'laughing', 'shocked', 'angry', 'crying', 'disgusted', 'in love', 'doubtful'], ['开心', '大笑', '震惊', '生气', '大哭', '嫌弃', '心动', '怀疑']], fingers_: ['{n} fingers', '{n} 根手指'], pointsat: ['points at {n}', '指向 {n}']
});
Object.assign(ICON, {
  survey: '<path d="M3 8q9-3.500 18 0 .5 9-5 9.500-2.700 0-4-3.500-1.300 3.500-4 3.500Q2.500 17 3 8Z"/><path d="M7 11.500q1.500-1.200 3 0M14 11.500q1.500-1.200 3 0"/>', hand: '<path d="M7 13V6.500a1.500 1.500 0 0 1 3 0V11M10 10.500V4.500a1.500 1.500 0 0 1 3 0V11M13 10.500V6a1.500 1.500 0 0 1 3 0v6M16 11.500V9a1.500 1.500 0 0 1 3 0v5.500Q19 21 13 21q-4 0-6-3.500L4.500 13.500a1.500 1.500 0 0 1 2.500-1.200Z"/>',
  point: '<path d="M3 9h12.500a1.700 1.700 0 0 1 0 3.400H10M10 12.400h2.500a1.500 1.500 0 0 1 0 3H9.500M9.500 15.400h2a1.500 1.500 0 0 1 0 3H8q-5 0-5-4.500"/>', face: '<circle cx="12" cy="12" r="9"/><path d="M8 9.500h.01M16 9.500h.01M8.500 15.500q3.500-3 7 0"/>', finger: '<path d="M8 13V5.500a1.500 1.500 0 0 1 3 0V12M11 11V4.500a1.500 1.500 0 0 1 3 0V12q3-1 3 2.500 0 6.500-6 6.500-3.500 0-5-3.500L5 14a1.500 1.500 0 0 1 3-1"/>', text: '<path d="M5 6h14M5 11h14M5 16h8"/>'
});
const tryNo = R => `<b>${t('attempt', { a: R.try, b: R.tries })}</b>`, kindIco = (k, r = 2.2) => `<span class="kind_">${ico(k, r)}</span>`;
// The task and the text for the Faker look alike, so a glance at someone's phone gives nothing away.
const orders = R => `<div class="secret_ ${R.fake ? 'fake_' : ''}"><p class="lead"><b>${t(R.fake ? 'roleF' : 'roleD')}</b></p><h2 class="q">${R.task ? tr(R.task) + also(R.task) : t('f_' + R.kind)}</h2><p class="how_">${kindIco(R.kind, 1.5)}${t(R.fake && R.kind === 'text' ? 'f_text' : 'k_' + R.kind)}</p></div>`;
const crew_ = (v, R) => R.ids.map(i => pl(v, i));
function stask(v) {
  const R = v.R, note = (R.again ? `<p class="fact">${t('newfaker')}</p>` : ''), inn = !!v.me && R.ids.includes(v.me); if (!inn) return page(v, note + `<div class="peeks">${crew_(v, R).map(p => pic(p.av, 3.6)).join('')}</div><h2 class="big" style="font-size:2rem">${t('everyone')}</h2><p class="how_">${kindIco(R.kind, 1.7)}${t('k_' + R.kind)}</p>`, boss(v) && U.mode !== 'local' ? txt('next', t(R.screen ? 'hurry' : 'goahead')) : '', 'spying', tryNo(R));
  if (!R.screen) return page(v, note + orders(R) + `<p class="lead">${t('onnow')}</p>`, boss(v) ? btn('next', t('goahead'), 'alt') : '', 'spying', tryNo(R));
  if (R.mine !== undefined) return page(v, note + `<div class="mine_"><p class="lead">${t('spyin')}</p>${answer_(v, R, R.mine, true)}</div><p class="lead">${t('onpick')}</p>${stillOn(v)}`, skipFoot(v), 'spying', tryNo(R));
  const pick_ = R.kind === 'hand' ? `<div class="opts two_">${[1, 0].map(x => `<button data-a="react_" data-v="${x}"><span class="hand__ ${x ? '' : 'low_'}">${ico('hand', 2.6)}</span><span>${t(x ? 'up_h' : 'dn_h')}</span></button>`).join('')}</div>` : R.kind === 'finger' ? `<div class="ten six_">${[0, 1, 2, 3, 4, 5].map(i => `<button data-a="react_" data-v="${i}" aria-label="${t('fingers_', { n: i })}">${i}</button>`).join('')}</div>`
    : R.kind === 'face' ? `<div class="moods">${K.FACES.map((f, i) => `<button data-a="react_" data-v="${i}" aria-label="${T.FACES_[li()][i]}">${f}</button>`).join('')}</div>` : R.kind === 'point' ? faces(crew_(v, R), 'reactat') : entry('spy', t('k_text'), 60);
  return page(v, note + orders(R) + pick_, `<p class="lead">${t('onpick')}</p>`, 'spying', tryNo(R));
}
// What someone showed: a hand, a person, a face, a number or a text.
function answer_(v, R, a, big) {
  if (a === undefined || a === null) return `<span class="none_">${t('noanswer')}</span>`; const k = R.kind, z = big ? 3.4 : 2;
  return k === 'hand' ? `<span class="hand__ ${a ? 'up__' : 'low_'}" role="img" aria-label="${t(a ? 'up_h' : 'dn_h')}">${ico('hand', z)}</span>${big ? `<b>${t(a ? 'up_h' : 'dn_h')}</b>` : ''}` : k === 'point' ? `<span class="at_" role="img" aria-label="${t('pointsat', { n: nm(v, a) })}">${ico('point', big ? 2.4 : 1.6)}${pic(pl(v, a).av, big ? 4 : 2.3)}</span>${big ? `<b>${nm(v, a)}</b>` : ''}` : k === 'face' ? `<span class="mood_" role="img" aria-label="${T.FACES_[li()][a]}">${K.FACES[a]}</span>` : k === 'finger' ? `<b class="nr__">${a}</b>` : `<b class="said_">${esc(a)}</b>`;
}
const wall_ = (v, R, ans, who) => `<div class="show_ ${R.kind === 'text' ? 'long_' : ''} n${R.ids.length}">${R.ids.map((i, k) => `<div class="${i === who ? 'odd' : ''}" style="--i:${k}">${pic(pl(v, i).av, 2.6)}<small>${nm(v, i)}</small><div>${answer_(v, R, ans[i])}</div></div>`).join('')}</div>`;
// 3, 2, 1, now. Every phone counts by the server's clock, so they all change at the same moment.
const CUE = { at: 0, n: -1 }, cueLeft = R => R.at - performance.now() - (U.mode === 'local' || NET.off == null ? Date.now() - performance.now() : NET.off), cueNow = R => Math.max(0, Math.ceil(cueLeft(R) / 1000 - .05));
const scue = v => { const n = Math.min(3, cueNow(v.R)); return page(v, `<div class="cue_ ${n ? '' : 'go_'}" aria-live="assertive"><b>${n || t('now__')}</b><p>${kindIco(v.R.kind, 2.4)}${t(n ? 'getset' : v.R.screen ? 'onpick' : 'k_' + v.R.kind)}</p></div>`, '', 'spying', tryNo(v.R)); };
setInterval(() => { const v = U.mode === 'local' ? L && L.s : U.v; if (!v || v.phase !== 'scue' || !v.R) { CUE.n = -1; return; } const n = Math.min(3, cueNow(v.R)); if (n === CUE.n) return; CUE.n = n; if (n) { play('tick'); buzz(12); } else { play('land'); buzz([40, 40, 80]); } render(); }, 40);
const peekTask = (v, R) => v.me && R.ids.includes(v.me) ? `<button class="hold_ task_" data-peek="${esc(R.task ? tr(R.task) : t('f_' + R.kind))}">${t('seetask')}</button>` : '';
function stalk(v) {
  const R = v.R; return page(v, duo(`<h2 class="big">${t('spytalk')}</h2><p class="lead">${t('spytalk2')}</p>` + (R.ans ? wall_(v, R, R.ans) : `<div class="faces few">${crew_(v, R).map(p => `<div>${pic(p.av, 4)}<span>${esc(p.name)}</span></div>`).join('')}</div>`), '') + peekTask(v, R), boss(v) ? btn('next', t('vote')) : '', 'spying', tryNo(R));
}
function svote(v) {
  const R = v.R, inn = !!v.me && R.ids.includes(v.me), small = R.ans ? wall_(v, R, R.ans) : ''; if (!inn || R.mine !== undefined) return page(v, `<h2 class="big">${t(inn ? 'votedin' : 'novotein')}</h2>${inn ? `<div class="mine_">${pic(pl(v, R.mine).av, 5)}<b>${nm(v, R.mine)}</b></div>` : ''}${small}${stillOn(v)}`, skipFoot(v), 'spying', tryNo(R));
  return page(v, `<h2 class="q">${t('spyvote')}</h2>` + faces(crew_(v, R).filter(p => p.id !== v.me), 'spyat') + small, '', 'spying', tryNo(R));
}
const smiss = v => page(v, `<div class="peeks shy_">${crew_(v, v.R).map(p => pic(p.av, 3.6)).join('')}</div><h2 class="big">${t('missh')}</h2><p class="lead">${t('missp')}</p>`, boss(v) ? btn('next', t('nexttask')) : '', 'spying', tryNo(v.R));
function sres(v) {
  const R = v.R, p = pl(v, R.who), won = R.end === 'caught', list = R.hist.map((h, i) => `<div>${kindIco(h.kind, 1.25)}<p>${tr(h.x)}${also(h.x)}${h.alt ? `<small>${t('altwas', { n: esc(p.name) })}${li() ? '：' : ': '}${tr(h.alt)}</small>` : ''}</p></div>`).join('');
  return page(v, duo(`<div class="solo stay">${spot({ id: 'who', av: p.av }, 'data-win')}</div><h2 class="big">${t(won ? 'spycaught' : 'spyaway', { n: esc(p.name) })}</h2><div class="tasks_"><h3>${t('tasks_')}</h3>${list}</div>`, rows(v, () => '')), nextBtn(v, 'nextround_'), 'spying top__');
}
Object.assign(T, { nextround_: ['Next round', '下一轮'], lastr: ['Last round', '最后一轮'], lastr2: ['This time you answer in writing', '这次用文字回答'] }); NEWS.stask = v => v.R.kind === 'text' && v.R.try === 1 ? [t('lastr'), t('lastr2')] : null;
Object.assign(SCREEN, { stask, scue, stalk, svote, smiss, sres }); SECRET.push('stask', 'svote');
Object.assign(MORE_, { react_: v => mine({ t: 'do', v: +v }), reactat: v => mine({ t: 'do', v }), spyat: v => mine({ t: 'vote', who: v }) }); FORMS.spy = x => { now_(null, { t: 'do', v: x }); render(); };
