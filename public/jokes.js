// Punchline Duel, Plot Twist and Sounds Legit: three games about funny sentences. Nobody learns who wrote what before the votes are in.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./social.js')); else root.KNOT = make(root.KNOT);
})(typeof self !== 'undefined' ? self : this, function (K) {
  const { rnd, pick, shuffle, go, give, here, clock, LATE, line, hush, tongue } = K, B = K.bank, P = (s, id) => s.players.find(p => p.id === id), han = c => c >= '一' && c <= '龥', more = n => x => (x || 0) + n;
  const missing = (s, ids, has) => ids.filter(i => !has(i) && here(s, i)), ids = s => K.live(s).slice(0, 10).map(p => p.id);

  // ---------- is this the same text? ----------
  // Only spaces, punctuation, capital letters, traditional characters, an article or a plural differ: that is the same.
  const LEAD = new Set('a an the it its is was were are they their his her some'.split(' ')), ZH = /^(这是|那是|是)?(一[个只条张把头匹台颗位件杯碗块片本双根种些群])?/, KIND = '黑白花黄灰橘红大小老肥胖野家';
  const bare = K.bare = x => { const t = K.tidy(x), z = t.split(' ').join(''); if (!z) return String(x).split(' ').join(''); if ([...z].some(han)) return z.replace(ZH, '') || z; const w = t.split(' ').filter(Boolean); while (w.length > 1 && LEAD.has(w[0])) w.shift(); return w.map(K.single).join(' '); };
  const alike = (a, b) => bare(a) === bare(b), letters = x => [...x].sort().join('');
  // Is a made-up answer really the true one? Also when it is written a little differently, contains the answer, or is only a part of it. Short Chinese answers are compared as a whole, because one character is part of many other words.
  K.isTrue = (f, text) => {
    const x = bare(text), z = [...x].some(han), all = [...f.a, ...f.also].map(bare); if (all.includes(x)) return true; const j = x.split(' ').join('');
    if (z) return (x.length === 2 && KIND.includes(x[0]) && all.includes(x[1])) || all.some(a => a.length > 1 && [...a].some(han) && (x.includes(a) || (x.length > 1 && a.includes(x)))); const w = x.split(' '), main = bare(f.a[0]).split(' ');
    if ((' ' + x + ' ').includes(' ' + main.join(' ') + ' ') || (j.length > 3 && w.every(q => main.includes(q)))) return true;
    return all.filter(a => ![...a].some(han)).some(a => { const b = a.split(' ').join(''), n = Math.max(b.length, j.length); return b === j || (j.length > 3 && b.length > 4 && b.startsWith(j)) || (Math.min(b.length, j.length) > 3 && K.edits(b, j) === 1 && (n > 5 || letters(b) === letters(j))); });
  };

  // ---------- Punchline Duel ----------
  // Everyone sits in a circle, and each pair of neighbors gets the same prompt. That makes two duels for everyone.
  const VOTE = 25000, LOOK = 8000;
  function circle(s, l) { // plans all rounds that are left, so that the fewest people meet again, and returns the seats for this one
    const key = (a, b) => a < b ? a + ' ' + b : b + ' ' + a, ring = (o, f) => o.forEach((a, i) => f(key(a, o[(i + 1) % o.length]))); let best = null;
    for (let i = 0; i < 60 && (!best || best[0]); i++) {
      const met = { ...s.duel.met }, plan = []; let sum = 0; for (let r = s.n; r <= s.set.rounds; r++) { let b = null; for (let j = 0; j < 300 && (!b || b[0]); j++) { const o = shuffle(l); let c = 0; ring(o, k => { c += (met[k] || 0) ** 2; }); if (!b || c < b[0]) b = [c, o]; } sum += b[0]; plan.push(b[1]); ring(b[1], k => { met[k] = (met[k] || 0) + 1; }); }
      if (!best || sum < best[0]) best = [sum, plan[0]];
    }
    ring(best[1], k => { s.duel.met[k] = (s.duel.met[k] || 0) + 1; }); return best[1];
  }
  function write(s, now) {
    s.n++; const all = ids(s); if (s.n > s.set.rounds || all.length < 3) return K.endGame(s, now); const seat = circle(s, all), taken = [];
    const duels = seat.map((a, i) => { const q = K.deal(s, B.DUELS.filter(d => d.r === Math.min(3, s.n) && !taken.includes(d.id))), h = shuffle(q.jokes); taken.push(q.id); return { q, by: shuffle([a, seat[(i + 1) % seat.length]]), help: [h.slice(0, 2), h.slice(2)], x: [null, null], votes: {}, n: null }; }); // the two get different suggestions
    s.R = { ids: all, duels: shuffle(duels), i: -1, k: 0, pts: {}, bt: {} }; go(s, 'pwrite', now, clock(s));
  }
  const mine = (s, id) => s.R.duels.flatMap(d => d.by.includes(id) ? [[d, d.by.indexOf(id)]] : []), owes = (s, id) => mine(s, id).some(([d, k]) => d.x[k] == null);
  function joke(s, id, i, text) {
    const m = mine(s, id)[i], bot = P(s, id).bot, x = line(text, 90); if (!m || m[0].x[m[1]] != null) return { err: 'no' }; if (!x) return { err: 'words' }; if (!bot && K.foreign(s, x)) return { err: 'lang' };
    const o = m[0].x[1 - m[1]]; if (o != null && alike(o, x)) return { err: 'twin' }; m[0].x[m[1]] = x; return { ok: true };
  }
  function curtain(s, now) { // whoever was too slow gets one of their own suggestions
    const z = tongue(s); for (const d of s.R.duels) for (const k of [0, 1]) if (d.x[k] == null) d.x[k] = (d.help[k].find(h => d.x[1 - k] == null || !alike(h[z], d.x[1 - k])) || d.help[k][0])[z]; duel(s, now);
  }
  function duel(s, now) { const R = s.R; R.i++; R.k++; R.pts = {}; R.i < R.duels.length ? go(s, 'pduel', now, s.set.timer ? VOTE : 0) : write(s, now); }
  const jury = s => missing(s, K.live(s).map(p => p.id).filter(i => !s.R.duels[s.R.i].by.includes(i)), i => s.R.duels[s.R.i].votes[i] != null);
  function verdict(s, now) {
    const d = s.R.duels[s.R.i], n = d.n = [0, 1].map(k => Object.values(d.votes).filter(v => v === k).length); if (n[0] !== n[1]) give(s, d.by[n[0] > n[1] ? 0 : 1], 'joke', 2); else if (n[0]) d.by.forEach(i => give(s, i, 'jtie', 1));
    go(s, 'pshow', now); if (s.set.timer) s.dl = now + (s.span = LOOK);
  }
  K.plug('punch', {
    min: 3, rounds: [3], times: [0, 45, 60, 90], def: s => [3, s.local ? 0 : 60], start(s, now) { s.duel = { met: {} }; write(s, now); },
    pending: s => s.phase === 'pwrite' ? s.R.ids.filter(i => owes(s, i) && here(s, i)) : s.phase === 'pduel' ? jury(s) : [],
    act(s, id, a, now, boss) {
      const R = s.R, ph = s.phase;
      if (a.t === 'joke' && ph === 'pwrite' && P(s, id)) { const r = joke(s, id, a.i, a.x); if (r.ok && !K.pending(s).length) curtain(s, now); return r; }
      if (a.t === 'laugh' && ph === 'pduel' && (a.v === 0 || a.v === 1) && jury(s).includes(id)) { R.duels[R.i].votes[id] = a.v; if (!jury(s).length) verdict(s, now); return { ok: true }; }
      if (a.t === 'next' && boss) { ph === 'pwrite' ? curtain(s, now) : ph === 'pduel' ? verdict(s, now) : duel(s, now); return { ok: true }; }
    },
    tick(s, now) {
      const R = s.R, ph = s.phase, z = tongue(s); if (ph === 'pshow') { if (s.dl && now >= s.dl) { duel(s, now); return true; } return false; }
      if (K.bots(s, now, () => ph === 'pwrite' ? 5000 + rnd(16000) : 2500 + rnd(5000), p => { if (ph === 'pduel') return { t: 'laugh', v: rnd(2) }; const say = i => { const [d, k] = mine(s, p.id)[i]; return pick(d.help[k])[z]; }; joke(s, p.id, 0, say(0)); return { t: 'joke', i: 1, x: say(1) }; })) return true;
      if (!K.pending(s).length || (s.dl && now >= s.dl + LATE)) { ph === 'pwrite' ? curtain(s, now) : verdict(s, now); return true; } return false;
    },
    view(s, me, now, v) { // the authors, the votes and the score of this duel only come after the vote
      const R = s.R, ph = s.phase, z = tongue(s), o = { r: Math.min(3, s.n), i: R.i, of: R.duels.length }; v.total = s.set.rounds;
      if (ph === 'pwrite') { hush(v, me); if (me) o.mine = mine(s, me).map(([d, k]) => ({ q: d.q.x, help: d.help[k].map(h => h[z]), x: d.x[k] })); return o; }
      const d = R.duels[R.i]; o.q = d.q.x; o.two = d.x; if (ph === 'pduel') { hush(v, me); if (me) { o.own = d.by.includes(me); o.mine = d.votes[me]; } } else { o.by = d.by; o.n = d.n; o.pts = R.pts; } return o;
    }
  });

  // ---------- Plot Twist ----------
  // Every phrase is always in exactly one place: in a hand, in the pile, in the discards, or held as part of the last winning sentence.
  const HAND = 7, PHRASE = Object.fromEntries(B.ANSWERS.map(a => [a.id, a])), card = id => ({ id, x: PHRASE[id].x });
  function top(T) { if (!T.deck.length) { T.deck = shuffle(T.out); T.out = []; } return T.deck.pop(); }
  function refill(s) {
    const T = s.plot; for (const id in T.hands) if (!P(s, id)) { T.out.push(...T.hands[id]); delete T.hands[id]; }
    for (const id of ids(s)) { const h = T.hands[id] = T.hands[id] || []; while (h.length < HAND) { const c = top(T); if (!c) break; h.push(c); } }
  }
  function setup(s, now, why, same) { // a new sentence, usually for the next judge. When too few people had an answer, the judge stays and everyone keeps their cards
    const tries = same ? s.R.tries + 1 : 0; if (!same) { const a = K.live(s).length < 3 ? null : K.giver(s); if (!a) return K.endGame(s, now); s.R = { g: a.id }; } refill(s);
    s.R = { g: s.R.g, q: K.deal(s, B.SETUPS), ids: ids(s).filter(i => i !== s.R.g), in: {}, order: [], win: null, tries, why: why || null, k: tries, pts: {}, bt: {} }; go(s, 'tpick', now, clock(s));
  }
  function read(s, now) { // the sentences come in a new order, without a name on them
    const R = s.R, l = Object.keys(R.in); if (l.length < 2) return setup(s, now, 'few', R.tries < 2); R.order = shuffle(l); go(s, 'tjudge', now, s.set.timer ? 30000 + l.length * 8000 : 0);
  }
  function favorite(s, i, now) {
    const R = s.R, T = s.plot, who = R.order[i], won = R.in[who].v, was = T.last || []; R.win = i; give(s, who, 'fave', 1);
    for (const [id, e] of Object.entries(R.in)) { if (e.enc) T.spent[id] = true; for (const c of e.v) { const h = T.hands[id] || [], j = h.indexOf(c); if (j >= 0) { h.splice(j, 1); if (!won.includes(c)) T.out.push(c); } } } // an encore phrase never was in the hand, so nothing is taken for it
    T.out.push(...was.filter(c => !won.includes(c))); T.last = won.slice(); refill(s); go(s, 'tshow', now);
  }
  K.plug('plot', {
    min: 4, rounds: [1], times: [0, 40, 60, 90], def: s => [1, s.local ? 0 : 40],
    start(s, now) { const T = s.plot, rest = T ? T.deck : [], seen = B.ANSWERS.map(a => a.id).filter(i => !rest.includes(i)); s.plot = { deck: shuffle(seen).concat(rest), out: [], hands: {}, last: null, spent: {} }; setup(s, now); }, // cards nobody has seen yet come first
    pending: s => s.phase === 'tpick' ? missing(s, s.R.ids, i => s.R.in[i]) : s.phase === 'tjudge' && here(s, s.R.g) ? [s.R.g] : [],
    act(s, id, a, now, boss) {
      const R = s.R, T = s.plot, ph = s.phase;
      if (a.t === 'entry' && ph === 'tpick' && R.ids.includes(id) && !R.in[id]) {
        const v = Array.isArray(a.v) ? a.v : [], h = T.hands[id] || [], extra = v.filter(c => !h.includes(c)); if (v.length !== R.q.n || new Set(v).size !== v.length) return { err: 'no' };
        if (extra.length > 1 || extra.some(c => T.spent[id] || !T.last || !T.last.includes(c))) return { err: 'no' }; R.in[id] = { v: v.slice(), enc: extra.length > 0 }; if (!K.pending(s).length) read(s, now); return { ok: true };
      }
      if (a.t === 'fave' && ph === 'tjudge' && id === R.g && Number.isInteger(a.i) && R.order[a.i]) { favorite(s, a.i, now); return { ok: true }; }
      if (a.t === 'next' && boss) { ph === 'tpick' ? read(s, now) : setup(s, now, ph === 'tjudge' ? 'judge' : null); return { ok: true }; }
    },
    tick(s, now) {
      const R = s.R, T = s.plot, ph = s.phase; if (ph === 'tshow') return false; if (K.gone(s, now)) { setup(s, now, 'judge'); return true; } // without a judge the round does not count
      if (K.bots(s, now, () => ph === 'tpick' ? 3500 + rnd(9000) : 4000 + rnd(3500), p => { if (ph === 'tjudge') return { t: 'fave', i: rnd(R.order.length) }; const v = shuffle(T.hands[p.id]).slice(0, R.q.n); if (T.last && !T.spent[p.id] && Math.random() < .25) v[rnd(v.length)] = pick(T.last); return { t: 'entry', v }; })) return true;
      if (ph === 'tpick' && (!K.pending(s).length || (s.dl && now >= s.dl + LATE))) { read(s, now); return true; } if (ph === 'tjudge' && s.dl && now >= s.dl + LATE) { setup(s, now, 'judge'); return true; } return false;
    },
    view(s, me, now, v) {
      const R = s.R, T = s.plot, ph = s.phase, o = { g: R.g, q: { id: R.q.id, x: R.q.x, n: R.q.n }, why: R.why }; v.total = K.total(s);
      if (ph === 'tpick') { hush(v, me); if (me && R.ids.includes(me)) { o.hand = (T.hands[me] || []).map(card); o.mine = R.in[me] ? R.in[me].v.map(card) : null; o.enc = T.last && !T.spent[me] ? T.last.map(card) : null; } return o; }
      o.list = R.order.map(i => R.in[i].v.map(card)); if (ph === 'tshow') { o.win = R.win; o.by = R.order; o.pts = R.pts; } return o;
    }
  });
  K.PHRASE = PHRASE;

  // ---------- Sounds Legit ----------
  // The questions and the true answers are in a file that only the server has. It puts them into K.facts, so this game needs a phone for everyone.
  const SIMP = K.SIMP; [...'個个們们這这來来會会為为說说對对還还後后沒没麼么點点見见現现開开關关問问間间門门東东區区進进從从兩两種种體体樣样經经當当無无實实業业應应義义產产與与數数據据處处隊队邊边內内讓让認认識识語语讀读寫写詞词請请謝谢課课題题難难歡欢樂乐買买賣卖錢钱價价貴贵費费貝贝負负財财質质責责資资賓宾賠赔賞赏贈赠贏赢輸输軍军軟软輕轻較较載载輛辆辦办農农運运連连選选適适遲迟遺遗鄰邻鄉乡醬酱釀酿銀银銅铜錫锡錯错鎖锁鍵键鑽钻闊阔聞闻闖闯陣阵陰阴陸陆險险隨随隱隐隻只雜杂離离霧雾靜静響响頁页頂顶項项順顺須须預预領领頓顿顆颗額额顏颜願愿類类顧顾顯显養养餓饿餘余騎骑騙骗驗验驚惊鬆松鬥斗鮮鲜黃黄黨党齊齐齒齿亞亚亂乱僅仅優优億亿傳传傷伤備备側侧債债傾倾偉伟儲储兇凶冊册凍冻剛刚創创劃划劇剧劑剂勁劲勝胜勞劳勢势勵励勸劝匯汇協协卻却厭厌參参叢丛吳吴嗎吗嘆叹嘗尝嚇吓嚴严圍围園园圓圆執执堅坚報报塊块塵尘墊垫墳坟壓压壞坏壯壮夠够夥伙奪夺奮奋奧奥婦妇媽妈嬌娇審审寬宽導导尋寻層层屬属峽峡幣币幹干乾干幾几庫库廠厂廣广廟庙彈弹彎弯徑径徹彻恆恒恥耻悅悦惡恶惱恼態态慣惯慶庆憂忧憐怜憶忆懷怀懶懒戀恋戰战戲戏戶户拋抛捨舍掛挂採采換换揮挥損损搖摇搶抢撥拨撲扑擁拥擇择擊击擋挡擔担擠挤擬拟擺摆擾扰攝摄敗败敵敌斷断於于曉晓暈晕暫暂曬晒棄弃棗枣棟栋棧栈楊杨極极構构槍枪標标橢椭檔档檢检櫃柜欄栏權权歐欧歲岁歷历歸归殘残殺杀殼壳毀毁決决況况涼凉淚泪淨净淺浅渦涡測测湊凑溫温溝沟滾滚滿满漁渔漲涨漸渐漿浆潔洁潑泼潤润澀涩澆浇濃浓濕湿濟济濤涛濱滨灑洒災灾煉炼煩烦熒荧營营爐炉爛烂爭争牆墙狀状狹狭獨独獲获獵猎獸兽獻献瑪玛環环畝亩畢毕畫画異异疊叠瘋疯療疗癢痒癮瘾皺皱盡尽監监盤盘瞇眯矯矫碼码磚砖礦矿礙碍禍祸禪禅稅税稱称穩稳窮穷窩窝窯窑竄窜競竞筍笋範范築筑簡简簽签簾帘籌筹籤签糧粮糾纠紀纪約约納纳紋纹純纯紗纱紙纸級级紛纷細细組组絕绝絡络給给絨绒統统絲丝綁绑維维綱纲網网緊紧緒绪線线緣缘編编緩缓練练縣县縫缝縮缩總总績绩織织繞绕繡绣繪绘繼继續续罈坛罰罚罵骂罷罢羅罗習习翹翘聯联聰聪聲声聽听職职肅肃脅胁脹胀腎肾腦脑腫肿腸肠膚肤膠胶膩腻膽胆臉脸臟脏臘腊臺台興兴舉举舊旧艙舱艦舰艱艰艷艳莊庄莖茎華华萊莱蒼苍蓋盖蔣蒋蔥葱蕭萧薑姜薦荐藍蓝藝艺藥药蘇苏虛虚蟲虫蝦虾螞蚂蟻蚁蠅蝇蠍蝎蠻蛮衛卫補补裝装褲裤襯衬覽览觀观觸触訂订計计討讨訓训記记訪访設设許许訴诉診诊詐诈評评試试詩诗詳详誇夸誠诚誤误誰谁調调談谈論论諷讽諾诺謀谋謊谎謎谜講讲譯译議议譜谱讚赞貢贡販贩貪贪貧贫購购貸贷貼贴賀贺賊贼賤贱賦赋賬账賴赖趕赶趙赵跡迹踐践蹤踪躍跃軌轨軸轴輔辅輝辉輩辈轟轰轉转辭辞辯辩遞递遷迁郵邮鄭郑醃腌釋释鈔钞鈴铃鉤钩銳锐銷销鋪铺鋒锋鋸锯錄录錘锤鍛锻鏟铲鏈链鑑鉴鑼锣閉闭閒闲閣阁閱阅闆板陳陈隸隶雖虽鞏巩韓韩頌颂頑顽頗颇頻频顫颤飄飘飲饮飼饲飽饱飾饰餵喂饑饥饒饶騷骚驅驱驕骄驢驴驟骤髒脏鯉鲤鰻鳗鱗鳞鳴鸣鴉鸦鴿鸽鶴鹤鸚鹦鹽盐鹹咸黴霉鼴鼹羣群峯峰獎奖蘭兰鹼碱礫砾轎轿纖纤'].forEach((c, i, l) => { if (i % 2) SIMP[l[i - 1]] = c; });
  const neat = x => x.replace(/^["'“”‘’«»「」 ]+|["'“”‘’«»「」.,;:!?。，！？；：… ]+$/g, ''), shown = (s, x) => tongue(s) ? [...x].map(c => SIMP[c] || c).join('') : x.toUpperCase(); // all answers look alike, whoever wrote them
  function ask(s, now, again) {
    const L = s.legit; if (!again) { s.n++; L.void = 0; } const all = ids(s); if (s.n > s.set.rounds || all.length < 3) return bow(s, now);
    const left = K.facts.filter(f => !s.used.includes(f.id)), other = left.filter(f => !L.kinds.includes(f.kind[0])), f = K.deal(s, other.length ? other : left.length ? left : K.facts); L.kinds.push(f.kind[0]);
    s.R = { f, ids: all, lies: {}, skip: [], more: false, again: !!again, opts: null, votes: {}, acts: [], step: 0, k: 0, pts: {}, bt: {} }; go(s, 'lwrite', now, clock(s));
  }
  const liars = s => missing(s, s.R.ids, i => s.R.lies[i] || s.R.skip.includes(i)), judges = s => missing(s, s.R.voters, i => s.R.votes[i] != null), fell = (R, i) => R.voters.filter(v => R.votes[v] === i);
  function shut(s, now) { // with fewer than two made-up answers the truth would stand out. First there is a little more time, then another question
    const R = s.R, n = Object.keys(R.lies).length; R.k++; if (n < 2) { if (!R.more && s.set.timer) { R.more = true; return go(s, 'lwrite', now, 15000); } return ++s.legit.void > 2 ? bow(s, now) : ask(s, now, true); }
    R.voters = K.live(s).map(p => p.id); R.opts = shuffle([{ x: R.f.a[tongue(s)], by: null }, ...Object.entries(R.lies).map(([by, x]) => ({ x, by }))]); go(s, 'lvote', now, s.set.timer ? 20000 : 0);
  }
  function unveil(s, now) { // first the lies nobody believed, then the others, the best one last, and then the truth
    const R = s.R, l = shuffle(R.opts.map((o, i) => i).filter(i => R.opts[i].by)).sort((a, b) => fell(R, a).length - fell(R, b).length), none = l.filter(i => !fell(R, i).length); R.acts = (none.length ? [none] : []).concat(l.filter(i => fell(R, i).length).map(i => [i]), [[R.opts.findIndex(o => !o.by)]]); R.step = -1; go(s, 'lshow', now); step(s, now);
  }
  const last = R => R.step >= R.acts.length - 1;
  function step(s, now) { const R = s.R; R.step++; s.dl = 0; if (last(R)) pay(s); else if (s.set.timer) s.dl = now + 4200; }
  function pay(s) { // 2 for the truth, 1 for everyone you fooled, and 2 more when the whole table fell for it
    const R = s.R, L = s.legit, t = R.acts[R.acts.length - 1][0], add = (id, k, n) => { const o = L.sum[id] = L.sum[id] || { t: 0, f: 0, b: 0 }; o[k] += n; }; if (R.paid) return; R.paid = true; for (const id of fell(R, t)) { give(s, id, 'truth', 2); add(id, 't', 1); }
    R.opts.forEach((o, i) => { const f = o.by ? fell(R, i) : [], n = f.length, line = { by: o.by, x: shown(s, o.x), a: R.f.a, q: R.f.q, n }; if (!n) return; give(s, o.by, 'fooled', n); add(o.by, 'f', n);
      if (R.voters.length > 2 && R.voters.every(v => v === o.by || R.votes[v] === i)) { give(s, o.by, 'table', 2); add(o.by, 'b', 1); R.full = i; K.stat(s, o.by, 'perfect', more(1)); K.stat(s, o.by, 'line', () => [line.x, line.a]); } if (!L.best || n > L.best.n) L.best = line; });
  }
  function bow(s, now) { if (s.R && s.phase === 'lshow') pay(s); s.last = { g: 'legit', sum: s.legit.sum, best: s.legit.best }; K.endGame(s, now); }
  K.plug('legit', {
    min: 3, rounds: [5], times: [0, 45, 60, 90], def: () => [5, 45], start(s, now) { s.legit = { kinds: [], void: 0, sum: {}, best: null }; ask(s, now); }, stop: bow,
    pending: s => s.phase === 'lwrite' ? liars(s) : s.phase === 'lvote' ? judges(s) : [],
    act(s, id, a, now, boss) {
      const R = s.R, ph = s.phase;
      if (a.t === 'lie' && ph === 'lwrite' && R.ids.includes(id) && !R.lies[id]) { // the answer to a retry never says what was wrong with it
        const x = neat(line(a.x, 40)); if (!x) return { err: 'words' }; if (!P(s, id).bot && K.foreign(s, x)) return { err: 'lang' }; if (K.isTrue(R.f, x) || Object.values(R.lies).some(l => alike(l, x))) return { err: 'retry' }; R.lies[id] = x; if (!liars(s).length) shut(s, now); return { ok: true };
      }
      if (a.t === 'opt' && ph === 'lvote' && R.voters.includes(id) && R.votes[id] == null && Number.isInteger(a.i) && R.opts[a.i]) { if (R.opts[a.i].by === id) return { err: 'own' }; R.votes[id] = a.i; if (!judges(s).length) unveil(s, now); return { ok: true }; }
      if (a.t === 'next' && boss) { ph === 'lwrite' ? shut(s, now) : ph === 'lvote' ? unveil(s, now) : last(R) ? ask(s, now) : step(s, now); return { ok: true }; }
    },
    tick(s, now) {
      const R = s.R, ph = s.phase, z = tongue(s); if (ph === 'lshow') { if (s.dl && now >= s.dl) { step(s, now); return true; } return false; }
      if (K.bots(s, now, () => ph === 'lwrite' ? 4000 + rnd(12000) : 3000 + rnd(7000), p => {
        if (ph === 'lwrite') { const l = R.f.fake.map(x => x[z]).filter(x => !Object.values(R.lies).some(y => alike(x, y))); if (l.length) return { t: 'lie', x: pick(l) }; R.skip.push(p.id); return null; }
        const l = R.opts.map((o, i) => i).filter(i => R.opts[i].by !== p.id), t = l.find(i => !R.opts[i].by); return { t: 'opt', i: Math.random() < .35 ? t : pick(l) };
      })) return true;
      if (!K.pending(s).length || (s.dl && now >= s.dl + LATE)) { ph === 'lwrite' ? shut(s, now) : unveil(s, now); return true; } return false;
    },
    view(s, me, now, v) { // until the reveal, a phone gets the question, the kind of answer, and later the answers without any mark
      const R = s.R, f = R.f, ph = s.phase, o = { q: f.q, kind: f.kind }; v.total = s.set.rounds;
      if (ph === 'lwrite') { hush(v, me); o.again = R.again; o.in = !!me && R.ids.includes(me); o.mine = me && R.lies[me] || null; if (R.more) { if (o.in && !o.mine) o.more = true; else v.left = v.span = 0; } return o; }
      if (ph === 'lvote') { hush(v, me); o.opts = R.opts.map(x => ({ x: shown(s, x.x) })); if (me) { o.own = R.opts.findIndex(x => x.by === me); o.mine = R.votes[me]; } return o; }
      const open = R.acts.slice(0, R.step + 1).flat(), end = last(R); o.opts = R.opts.map((x, i) => open.includes(i) && x.by ? { x: shown(s, x.x), by: x.by, got: fell(R, i) } : { x: shown(s, x.x) }); o.now = R.acts[R.step]; const f0 = o.now[0], who = R.opts[f0].by; if (who && R.voters.length > 2 && R.voters.every(x => x === who || R.votes[x] === f0)) o.table = true;
      if (end) { const t = R.acts[R.step][0]; Object.assign(o, { truth: t, found: fell(R, t), a: f.a, note: f.note, source: f.source, url: f.url, full: R.full, pts: R.pts }); } return o;
    }
  });
  Object.assign(K.GAMES.legit, { rooms: true }); return K;
});
