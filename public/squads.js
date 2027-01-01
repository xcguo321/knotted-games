// ---------- teams of any number and size: the lobby, who answers for a team, and the results ----------
Object.assign(T, {
  tmode: ['Team Mode', '组队模式'], r_team: ['In Team Mode, each team gives one answer in every round, whatever its size. Who answers changes from round to round, and the points go to the team.', '组队模式里，不管几个人，每支队伍每轮只回答一次。回答的人轮流换，得分算全队的。'], addteam_: ['Add Team', '添加队伍'], delteam_: ['Remove Team', '移除队伍'], teamsn: ['{n} teams', '{n} 支队伍'], noteam_: ['Not in a team yet', '还没入队'], inteam: ['Join', '加入'], outteam: ['Leave', '退出'], noone_: ['Nobody yet', '还没有人'], anyteam: ['No team', '不分队'],
  b_two: ['You need at least 2 teams', '至少要有 2 支队伍'], b_out: ['Not in a team yet: {n}', '还没入队：{n}'], b_empty: ['Still empty: {n}', '还没有人：{n}'], e_teams: ['The teams are not ready yet', '队伍还没分好'], e_full_: ['Somebody has just joined that team', '刚刚有人加入了这支队伍'],
  delask: ['Remove {n}?', '移除{n}？'], delwho: ['{n} will be without a team. Everyone else stays where they are.', '{n} 会回到未入队名单，其他人不受影响。'],
  capis: ['{n} answers for your team this time', '这一轮由 {n} 代表你们队回答'], capyou: ['You answer for your team this time', '这一轮由你代表全队回答'], capme_: ['Let me answer', '我来回答'], teamtie: ['{n} share the win', '{n}并列第一'], toteams: ['Back to the teams', '回到分队']
});
const CREWS = [['Red', '红队', '#B02E25'], ['Blue', '蓝队', '#235B8C'], ['Green', '绿队', '#3F7A33'], ['Yellow', '黄队', '#A87400'], ['Purple', '紫队', '#6E4A9E'], ['Orange', '橙队', '#C2570F'], ['Pink', '粉队', '#C2447A'], ['Teal', '青队', '#157A74'], ['Brown', '棕队', '#7A4A2B'], ['Gray', '灰队', '#5F6B75'], ['Black', '黑队', '#2E2622'], ['Olive', '橄榄队', '#6C7A12'], ['Navy', '藏青队', '#22356F']];
const crewName = q => CREWS[q.c][li()] + (li() ? '' : ' team'), crewOf = (v, id) => (v.squads || []).find(q => q.id === id), crewList = (v, l) => l.map(i => CREWS[crewOf(v, i).c][li()]).join(li() ? '、' : ', '), dye_ = c => `style="color:${CREWS[c][2]}"`;
// A team looks like a player to every screen: it has a name, points, and the animal of whoever answers for it.
const crewAs = (v, id) => { const q = crewOf(v, id); return q && { id, c: q.c, cap: q.cap, ids: q.ids, av: pl(v, q.cap || q.ids[0]).av, name: crewName(q), score: q.score }; };
const sides_ = v => v.squads ? v.squads.map(q => crewAs(v, q.id)) : v.players, crewWaits = v => v.squads.filter(q => v.phase === 'bet' ? q.id !== v.R.g : !v.R.g || q.id === v.R.g).map(q => q.cap).filter(Boolean);
const capLine = v => { const q = crewOf(v, v.sq); return !q || !q.cap || (v.phase === 'bet' ? q.id === v.R.g : v.R.g && q.id !== v.R.g) ? '' : q.cap === v.me ? `<p class="lead cap_">${t('capyou')}</p>` : v.pend.includes(q.cap) ? `<div class="cap_"><p class="lead">${t('capis', { n: nm(v, q.cap) })}</p>${U.mode === 'net' ? txt('capme', t('capme_')) : ''}</div>` : ''; };
const unready = v => { const b = v.block, f = freeSeats(v); return f ? `<p class="note why_">${t(f > 1 ? 'b_seats' : 'b_seats1', { n: f })}</p>` : !b ? '' : `<p class="note why_">${t('b_' + b[0], { n: b[0] === 'empty' ? crewList(v, b[1]) : b[0] === 'out' ? b[1].slice(0, 3).map(i => nm(v, i)).join(li() ? '、' : ', ') + (b[1].length > 3 ? '…' : '') : '' })}</p>`; };

// The lobby in Team Mode: every team is a patch in its own color. Whoever has no team yet hangs on the rope above.
function squadCast(v) {
  const b = boss(v), me = v.players.find(p => p.id === v.me), free = v.players.filter(p => !p.sq), wide = document.documentElement.classList.contains('wide') || U.mode === 'tv';
  const loose = free.length ? `<div class="loose_"><p>${t('noteam_')}</p>${hangs([free], (p, on) => `<button class="one ${p.on || p.bot ? '' : 'off'}" data-a="edit" data-v="${p.id}">${spot(p, on)}<span>${esc(p.name)}</span></button>`)}</div>` : '';
  const count = `<p class="count_">${t('teamsn', { n: v.squads.length })}</p>`, one = q => `<section class="squad" style="--c:${CREWS[q.c][2]}"><b>${CREWS[q.c][li()]}</b><div>${q.ids.map(i => pl(v, i)).map(p => `<button class="mem_ ${p.on || p.bot ? '' : 'off'}" data-a="edit" data-v="${p.id}">${pic(p.av, 2.3)}<span>${esc(p.name)}</span></button>`).join('') || `<i>${t('noone_')}</i>`}</div>${me ? me.sq === q.id ? txt('squad', t('outteam'), 'data-v=""') : `<button class="join_" data-a="squad" data-v="${q.id}">${t('inteam')}</button>` : ''}${b ? `<button class="ib" data-a="delsq" data-v="${q.id}" aria-label="${t('delteam_')}: ${crewName(q)}">${ico('clear', 1.15)}</button>` : ''}</section>`;
  return `<div class="squads">${loose}${b ? '' : count}<div class="list_ ${wide && v.squads.length > 2 ? 'cols2' : ''}">${v.squads.map(one).join('')}</div>${b ? `<div class="more_">${v.squads.length < K.MAX ? `<button data-a="addteam">${ico('plus', 1.1)}${t('addteam_')}</button>` : ''}${count}${v.players.length < K.MAX ? `<button data-a="add">${ico('plus', 1.1)}${t(v.local ? 'add' : 'addb')}</button>` : ''}</div>` : ''}</div>`;
}
const squadPick = (v, p) => `<div class="opt"><span>${t('team')}</span><div class="wrap teams_">${v.squads.map(q => `<button class="${q.id === p.sq ? 'on' : ''}" data-a="edsq" data-v="${q.id}" ${dye_(q.c)}>${CREWS[q.c][li()]}</button>`).join('')}<button class="${p.sq ? '' : 'on'}" data-a="edsq" data-v="">${t('anyteam')}</button></div></div>`;
SHEETS_.delsq = () => { const v = curView(), q = crewOf(v, U.sq); return q ? `<h2>${t('delask', { n: crewName(q) })}</h2>${q.ids.length ? `<p>${t('delwho', { n: andNames(v, q.ids) })}</p>` : ''}${btn('delsure', t('delteam_'))}${txt('close', t('close'))}` : txt('close', t('close')); };
Object.assign(MORE_, {
  squad: v => { play('join', 4); send({ t: 'team', v: v || null }); }, addteam: () => { play('step'); send({ t: 'addteam' }); }, edsq: (v, e) => { U.ed.sq = v || null; play('tap'); flip(e); }, capme: () => { play('step'); send({ t: 'cap' }); },
  delsq: v => { const q = crewOf(curView(), v); play('tap'); U.sq = v; if (q && !q.ids.length) return send({ t: 'delteam', v }); openSheet('delsq'); }, delsure: () => { closeSheet(); play('fall'); send({ t: 'delteam', v: U.sq, sure: true }); }
});
Object.assign(OOPS, { teams: 'e_teams', full_: 'e_full_' });

// The last screen: the winners on their cords, and below them how all the teams did.
function crewsOver(v) {
  const l = v.squads.slice().sort((a, b) => b.score - a.score), top = l[0].score, w = l.filter(q => q.score === top), all = !top || w.length === l.length, name = w.map(q => CREWS[q.c][li()]).join(li() ? '、' : ' & '), place = q => 1 + l.filter(x => x.score > q.score).length, ps = v.players.filter(p => all ? p.sq : w.some(q => q.id === p.sq));
  const table = `<div class="rows places_">${l.map(q => `<div class="row"><b class="no_">${place(q)}</b><div><b ${dye_(q.c)}>${crewName(q)}</b><span>${q.ids.map(i => pic(pl(v, i).av, 1.7)).join('')}</span></div><strong class="${q.score ? '' : 'nil'}">${q.score}</strong></div>`).join('')}</div>`;
  return finale(v, { ps, head: all ? t('tie') : t(w.length > 1 ? 'teamtie' : 'teamwin', { n: name }), val: () => top, show: () => '', knots: () => Math.min(30, top), best: () => !all, more: table, side: v.games > 1 ? txt('tonight', t('tonight')) : '', foot: lastFoot(v, 'toteams') });
}
