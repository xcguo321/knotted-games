// Color Clues: the board with its 480 colors, whose turn it is, and the points.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./more.js')); else root.KNOT = make(root.KNOT);
})(typeof self !== 'undefined' ? self : this, function (K) {
  const NX = 30, NY = 16, { rnd, pick, clock } = K, P = (s, id) => s.players.find(p => p.id === id);
  // One table of colors for every phone and the TV: 30 across, around the color wheel, and 16 down, from pale to deep.
  const TABLE = K.lines(`
    fcdfe1fce0dcfce0d8fce1d3fce2ccfce3c1fce6a9fceb5ee3f55cc8fc74bdfca1b5fcb8affcc8a8fcd79ffce996fcfcbff1fccdedfcd5ebfcd9e9fcdce8fce0e7fce4e5fce9e3fceee1fcf4defcfcdbfbfcdcf2fcddebfcdee6
    fcced1fccfc9fcd0c2fcd1bbfcd2affcd49cfcd772f1df3fd7e845bbf061a1f67885fa8e6cfca658fcc047fade47f7f997ebfcb1e4fcbee0fcc5defccadcfcd0dafcd6d7fcded4fce6d1fcf0ccfcfcc7fafcc9ecfccbe1fcccd9
    fcbabffcbcb4fcbdaafcbf9ffcc08dfcc36ef7c831e3d131cadb32ade34d92e96874ed7f4ef09639f0b339ecd138e9eb5de3fc8fdafca3d5fcafd1fcb6cffcbeccfcc8c9fcd2c4fcddc0fcebb9fcfcaffafcb4e6fcb6d7fcb8cb
    fba6adfba89ffbaa91fbac82fbae67fbb12de8bb2dd5c42dbdcd2ea1d63d85db5a66e0723be38934e1a734dec434dadc34d7f268cffb88c9fb98c5fba2c2fbadbefbb9bafbc6b4fbd4aefbe5a4fbfb96fafb9ce1fba1cdfba4bd
    fa909bfa9388fa9577fa9761fa9a34eaa529d8af29c7b72ab0bf2a94c82a78ce4b58d26530d47e30d29c30cfb630cccd30c8e22fc4f96abdfa80b8fa8db4fa9cb0faabaafabba3facc9bfae08efaf185f0fa82dbfa89c2fa8daf
    fa7888fa7b71fa7e59fa8036eb8d25d99925c9a226b8a926a4b22689ba266bc03c48c4582cc5752cc2902cc0a92cbdbe2bbad22bb6e844b0f967aaf978a6f98aa1f99d9af9b091f9c387f9d57cf2e277e2ee73cff86fb8fa73a0
    f65f76f76259f5673aec7221d98221c98d22b99522aa9c2297a4227eab225eb22b37b64a28b66b28b38528b19c27aeb027acc226a8d625a2ef4b9cf86297f87991f88f89f8a57ff8b875f1c76fe3d46ad3df65c1e961abf15f93
    e6506ae8534ce6592bd8681dc7771eb8811eaa891e9c8f1e8a961e739d1f53a41f24a83c23a66223a47923a28f23a0a1239db2229ac42195dc268df74c88f76981f78377f7996feeab68e3b962d5c55cc5d057b3da539de15186
    d7425ed8453fd74a19c55e1ab56c1aa8751a9a7c1a8e821a7d881a698f1b4b951b1f99361f97591f966e1f94821f91931f8fa21e8cb31d87c91b80e43c7aec5c72ec7769e88c61e09d5ad4ab54c7b74fb7c24aa6cb4590d24279
    c83251c93532c24216b25516a461169769168b7016807517717b175e81174387171b8a2f1b894f1b87631b85751b83841b81921a7ea2197ab51773cf2f6cdd5064dd6b5cd98054d1904dc69e46b8a941a9b33b98bc3683c3336d
    b82045b92425ae3a12a04b12935612875e127d6413726813656e135373133b7813177c29177a46177958177768177576167383167191156da31467ba225ecf4557cf5f4ecb7346c2833fb79038aa9b329ca42c8bad2676b42260
    a5153ba8161b9a330e8e420e824b0f78520f6e580f655c0f59610f49650f336a0f126d23136c3d136a4d13695c136768126673126380116090105aa51450c03b49c05440bc6738b47630a9822a9c8d238e961b7d9e1569a21555
    911133931216872b0b7c380b71410b68470b604c0b57500b4d540b3f580c2b5c0c0e5f1e0f5e350f5c430f5b4f0e5a5a0e58640e56700d537e0c4e900844ae313ab14932ad5b29a569219b75198e7e118085106e8a105c8e1149
    7b112b7d121473250b69300b60370b593c0b51400b4a440b41470c364b0c254e0c0f511a0f502d0f4f390f4d430f4c4d0e4b550e495f0d476b0c437a093a93282d9f3f249c4f1b945c138a65127b6b116d71115e75104e78113e
    660f24681010601f0a57280a502e0a49320a43350a3d380a363b0a2c3e0a1f410b0d43150d42250d412f0d40380d3f400d3e470d3d4f0c3b590b376608307b20208e34168b42137e4c1172531066590f5a5e0f4e610f40640f33
    530d1c540d0d4d1807461f084024083b2808362a08312d082b2f082331081834080a36110b351d0b34250b332c0a32330a32390a303f0a2f47082c520626641814792912703510663d0e5c430d52480d484c0c3e4f0c33510c29
  `).map(r => r[0].match(/.{6}/g));
  const color = (x, y) => '#' + TABLE[y][x];

  // Colors the bots can describe: the place on the board, then one word, then two words.
  const COLORS = K.lines(`
    1,8|cherry|樱桃|ripe cherry|熟透的樱桃
    1,10|chili|辣椒|dried chili|干辣椒
    0,13|wine|葡萄酒|wine glass|一杯葡萄酒
    29,13|beetroot|甜菜|beetroot soup|甜菜汤
    29,2|blossom|樱花|spring blossom|春天的樱花
    1,3|piglet|小猪|sleepy piglet|打瞌睡的小猪
    0,7|lipstick|口红|bright lipstick|鲜亮的口红
    1,6|coral|珊瑚|coral reef|珊瑚礁
    2,4|salmon|三文鱼|sliced salmon|三文鱼刺身
    2,10|brick|砖头|old brick|老砖墙
    3,10|rust|铁锈|rusty nail|生锈的钉子
    3,6|carrot|胡萝卜|fresh carrot|刚拔的胡萝卜
    4,4|tangerine|橘子|peeled tangerine|剥好的橘子
    2,7|pumpkin|南瓜|carved pumpkin|万圣节南瓜
    3,2|peach|桃子|peach fuzz|桃子绒毛
    4,7|caramel|焦糖|caramel sauce|焦糖酱
    3,13|chocolate|巧克力|melted chocolate|融化的巧克力
    3,15|espresso|浓缩咖啡|strong coffee|很浓的咖啡
    5,6|camel|骆驼|desert camel|沙漠骆驼
    4,10|teddy|泰迪熊|teddy bear|旧泰迪熊
    4,11|walnut|核桃|walnut shell|核桃壳
    3,9|copper|铜|copper kettle|铜水壶
    4,2|biscuit|饼干|tea biscuit|下午茶饼干
    4,0|oatmeal|燕麦|warm oatmeal|热燕麦粥
    7,0|lemon|柠檬|lemon peel|柠檬皮
    7,0|banana|香蕉|ripe banana|熟香蕉
    6,2|duckling|小鸭子|rubber duck|橡皮鸭
    5,3|honey|蜂蜜|wild honey|野生蜂蜜
    6,0|butter|奶油|soft butter|软奶油
    4,0|vanilla|香草|vanilla pudding|香草布丁
    6,4|mustard|芥末|mustard jar|一罐芥末
    6,7|trophy|奖杯|dusty trophy|积灰的奖杯
    6,2|sunflower|向日葵|sunflower field|向日葵花田
    7,10|pickle|酸黄瓜|sour pickle|腌酸黄瓜
    8,2|lime|青柠|lime slice|青柠片
    10,0|cabbage|卷心菜|cabbage leaf|卷心菜叶
    10,6|grass|草地|mowed lawn|刚剪的草坪
    10,7|frog|青蛙|tree frog|小树蛙
    12,8|clover|三叶草|lucky clover|幸运四叶草
    12,11|cucumber|黄瓜|cucumber skin|黄瓜皮
    12,13|pine|松树|pine forest|松树林
    9,4|pistachio|开心果|pistachio gelato|开心果冰淇淋
    13,0|mint|薄荷|mint toothpaste|薄荷牙膏
    8,7|olive|橄榄|olive oil|橄榄油
    12,10|cactus|仙人掌|potted cactus|盆栽仙人掌
    13,6|jade|玉石|jade bracelet|玉手镯
    11,0|melon|哈密瓜|melon slice|一片哈密瓜
    9,9|avocado|牛油果|avocado skin|牛油果皮
    14,4|turquoise|绿松石|turquoise ring|绿松石戒指
    15,10|peacock|孔雀|peacock feather|孔雀羽毛
    15,7|lagoon|潟湖|tropical lagoon|热带潟湖
    16,0|ice|冰块|ice cube|小冰块
    15,13|lake|湖|deep lake|很深的湖
    18,3|sky|天空|clear sky|晴朗的天空
    18,1|bubble|泡泡|soap bubble|肥皂泡
    17,8|jeans|牛仔裤|washed jeans|洗旧的牛仔裤
    18,8|ocean|海洋|open ocean|辽阔的海洋
    21,11|uniform|制服|police uniform|警察制服
    18,15|midnight|午夜|midnight sky|午夜的天空
    21,11|sapphire|宝石|sapphire ring|宝石戒指
    19,11|blueberry|浆果|blueberry jam|浆果果酱
    16,4|pool|泳池|swimming pool|露天泳池
    19,15|ink|墨水|ink bottle|一瓶墨水
    21,4|hydrangea|绣球花|hydrangea bush|一丛绣球花
    23,4|lavender|薰衣草|lavender field|薰衣草花田
    23,3|lilac|丁香|lilac tree|丁香树
    24,10|grape|葡萄|grape juice|葡萄汁
    27,15|eggplant|茄子|roasted eggplant|烤茄子
    23,3|taro|芋头|taro pudding|芋泥布丁
    24,8|amethyst|水晶|amethyst stone|水晶石
    23,15|galaxy|银河|distant galaxy|遥远的星系
    23,11|wizard|巫师|wizard robe|巫师长袍
    29,4|flamingo|火烈鸟|flamingo feather|火烈鸟羽毛
    29,8|dragonfruit|火龙果|dragonfruit skin|火龙果皮
    28,6|bubblegum|泡泡糖|chewed bubblegum|嚼过的泡泡糖
    29,2|marshmallow|棉花糖|cotton candy|游乐园棉花糖
    29,10|raspberry|树莓|raspberry jam|树莓果酱
    29,13|cranberry|蔓越莓|cranberry sauce|蔓越莓酱
    0,1|ballet|芭蕾|ballet shoes|芭蕾舞鞋
    0,15|kidney|红豆|kidney bean|煮熟的红豆
    28,13|plum|李子|dried plum|李子干
    28,3|orchid|兰花|orchid petal|兰花花瓣
    27,8|violet|堇菜花|violet bouquet|一束堇菜花
    18,2|seafoam|海沫|sea foam|海浪泡沫
    19,4|raindrop|雨滴|rainy window|下雨的窗户
    14,13|seaweed|海带|wet seaweed|湿海带
    18,11|whale|鲸鱼|whale back|鲸鱼的背
    4,6|gingerbread|姜饼|gingerbread house|姜饼屋
    1,3|sunburn|晒伤|sunburnt shoulders|晒红的肩膀
    2,7|lobster|龙虾|boiled lobster|煮熟的龙虾
    6,0|apricot|杏子|apricot jam|杏子果酱
    8,6|asparagus|芦笋|grilled asparagus|烤芦笋
    17,8|dolphin|海豚|jumping dolphin|跃起的海豚
  `).map(([at, en, zh, en2, zh2]) => ({ at: at.split(',').map(Number), one: [en, zh], two: [en2, zh2] }));

  // One player sees a secret color and gives two clues. After each clue the others place one token each, one after the other.
  const far = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])), wordFor = at => COLORS.reduce((a, b) => Math.hypot(a.at[0] - at[0], a.at[1] - at[1]) <= Math.hypot(b.at[0] - at[0], b.at[1] - at[1]) ? a : b);
  function start(s, now) {
    const a = K.giver(s); if (!a) return K.endGame(s, now); const four = []; let tries = 0;
    while (four.length < 4) { const c = a.bot ? pick(COLORS).at.slice() : [rnd(NX), rnd(NY)]; if (four.every(f => far(f, c) > 4) || tries++ > 80) four.push(c); }
    s.R = { g: a.id, four, at: null, k: 0, clue: [], tok: [], line: [], i: -1, pts: {}, bt: {} }; K.go(s, 'cpick', now, s.set.timer ? 25000 : 0);
  }
  const ask = (s, now) => { s.R.k++; K.go(s, 'cclue', now, clock(s, 1.5)); }, take = (s, i, now) => { s.R.at = s.R.four[i]; ask(s, now); }, house = s => { const w = wordFor(s.R.at); return s.R.k === 1 ? w.one : w.two; };
  function tell(s, x, now) { // the turns go around the table. After the second clue they go the other way, so nobody is always last
    const R = s.R, l = s.players, i = l.findIndex(p => p.id === R.g), o = l.slice(i + 1).concat(l.slice(0, i)).filter(p => p.id !== R.g && K.here(s, p.id)).map(p => p.id); R.clue.push(x); R.line = R.k === 2 ? o.reverse() : o; R.i = -1; onward(s, now);
  }
  function onward(s, now) { // to the next player, then to the second clue, then to the answer
    const R = s.R; do R.i++; while (R.i < R.line.length && !K.here(s, R.line[R.i])); if (R.i < R.line.length) return K.go(s, 'ctap', now, clock(s)); R.k === 1 ? ask(s, now) : done(s, now);
  }
  // The frame is three by three around the color, and one more ring touches it. The board may cut it off at the edge, but the color stays in the middle.
  const zone = (a, b) => Math.max(0, 3 - far(a, b));
  function done(s, now) {
    const R = s.R; let inside = 0; for (const t of R.tok) { t.n = zone(t.at, R.at); if (t.n > 1) inside++; if (t.n) K.give(s, t.id, 'z' + t.n, t.n); if (t.n === 3) K.stat(s, t.id, 'center', x => (x || 0) + 1); }
    if (inside) K.give(s, R.g, 'guide', inside); K.go(s, 'cshow', now);
  }
  const turn = s => s.phase === 'ctap' ? s.R.line[s.R.i] : null, taken = (R, at) => R.tok.some(t => t.at[0] === at[0] && t.at[1] === at[1]), cell = a => Array.isArray(a) && a.length === 2 && a.every(Number.isInteger) && a[0] >= 0 && a[0] < NX && a[1] >= 0 && a[1] < NY;
  function guess(s) { // the bots know some words. For any other clue they have a feeling for the right corner of the board
    const R = s.R, said = R.clue.map(x => Array.isArray(x) ? x.join(' ') : x).join(' ').toLowerCase(), w = said.split(' '), hit = COLORS.find(c => w.includes(c.one[0]) || said.includes(c.one[1])), c = hit ? hit.at : R.at, z = R.k === 1 ? 1 : .6;
    const at = [K.clamp(Math.round(c[0] + K.gauss() * 2.6 * z), 0, NX - 1), K.clamp(Math.round(c[1] + K.gauss() * 1.7 * z), 0, NY - 1)]; let best = null, d = 99; if (!taken(R, at)) return at;
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const f = Math.hypot(x - at[0], y - at[1]); if (f < d && !taken(R, [x, y])) { d = f; best = [x, y]; } } return best;
  }
  K.plug('hue', {
    min: 2, rounds: [1, 2, 3], times: [0, 30, 60, 90], def: s => [1, s.local ? 0 : 60], start,
    pending: s => s.phase === 'ctap' ? (turn(s) ? [turn(s)] : []) : s.phase === 'cshow' ? [] : K.live(s).filter(p => p.id === s.R.g).map(p => p.id),
    act(s, id, a, now, boss) {
      const R = s.R, ph = s.phase, mine = id === R.g;
      if (a.t === 'take' && ph === 'cpick' && mine && [0, 1, 2, 3].includes(a.v)) take(s, a.v, now);
      else if (a.t === 'clue' && ph === 'cclue' && mine) { const x = Array.isArray(a.x) && P(s, id).bot ? a.x : K.clean(a.x); if (!Array.isArray(x) && K.clueBad(x, R.k, true)) return; tell(s, x, now); }
      else if (a.t === 'tap' && ph === 'ctap') { if (id !== turn(s)) return { err: 'turn' }; if (!cell(a.at)) return; if (taken(R, a.at)) return { err: 'taken' }; R.tok.push({ id, at: a.at.slice(), k: R.k }); onward(s, now); } // from now on this token stays where it is
      else if (a.t === 'next' && boss) { if (ph === 'cpick') take(s, rnd(4), now); else if (ph === 'cclue') tell(s, house(s), now); else if (ph === 'ctap') onward(s, now); else start(s, now); } else return;
      return { ok: true };
    },
    tick(s, now) {
      const ph = s.phase, R = s.R; if (ph === 'cshow') return false; if (ph !== 'ctap' && K.gone(s, now)) { ph === 'cpick' ? start(s, now) : tell(s, house(s), now); return true; }
      if (ph === 'ctap' && !K.here(s, turn(s))) { onward(s, now); return true; }
      if (K.bots(s, now, () => ph === 'ctap' ? 1500 + rnd(2600) : 2400 + rnd(2600), () => ph === 'cpick' ? { t: 'take', v: rnd(4) } : ph === 'cclue' ? { t: 'clue', x: house(s) } : { t: 'tap', at: guess(s) })) return true;
      if (s.dl && now >= s.dl + (ph === 'ctap' ? K.LATE : 0)) { ph === 'cpick' ? take(s, rnd(4), now) : ph === 'cclue' ? tell(s, house(s), now) : onward(s, now); return true; } return false; // no token without a confirmation, so a turn that runs out places nothing
    },
    view(s, me, now, v) {
      const R = s.R, open = s.phase === 'cshow', mine = me && me === R.g, o = { g: R.g, k: R.k, clue: R.clue, tok: R.tok, line: R.line, turn: turn(s) }; v.total = K.total(s);
      if (mine && s.phase === 'cpick') o.four = R.four; if (mine || open) o.at = R.at; if (open) o.pts = R.pts; return o;
    }
  });
  Object.assign(K, { NX, NY, color, zone, far }); return K;
});
