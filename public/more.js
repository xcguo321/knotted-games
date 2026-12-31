// The rules of Color Clues, In Between, Gomoku and Reaction Race. Texas Hold'em is in holdem.js.
// Every game is a small set of functions in PLUG, and the wrappers at the end connect them to the engine.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./drawgame.js')); else root.KNOT = make(root.KNOT);
})(typeof self !== 'undefined' ? self : this, function (K) {
  // ---------- words: colors the bots can describe, the cards for In Between, and the objects for Reaction Race ----------
  const lines = s => s.trim().split(String.fromCharCode(10)).map(l => l.trim().split('|'));

  // Where the color is on the board (hue, depth), then one word, then two words.
  const COLORS = lines(`
    1,7|cherry|樱桃|ripe cherry|熟透的樱桃
    1,8|chili|辣椒|dried chili|干辣椒
    0,10|wine|葡萄酒|wine glass|一杯葡萄酒
    27,10|beetroot|甜菜|beetroot soup|甜菜汤
    27,2|blossom|樱花|spring blossom|春天的樱花
    1,3|piglet|小猪|sleepy piglet|打瞌睡的小猪
    0,6|lipstick|口红|bright lipstick|鲜亮的口红
    1,5|coral|珊瑚|coral reef|珊瑚礁
    2,4|salmon|三文鱼|sliced salmon|三文鱼刺身
    2,8|brick|砖头|old brick|老砖墙
    3,8|rust|铁锈|rusty nail|生锈的钉子
    3,5|carrot|胡萝卜|fresh carrot|刚拔的胡萝卜
    4,4|tangerine|橘子|peeled tangerine|剥好的橘子
    2,6|pumpkin|南瓜|carved pumpkin|万圣节南瓜
    3,2|peach|桃子|peach fuzz|桃子绒毛
    4,6|caramel|焦糖|caramel sauce|焦糖酱
    3,10|chocolate|巧克力|melted chocolate|融化的巧克力
    3,11|espresso|浓缩咖啡|strong coffee|很浓的咖啡
    5,5|camel|骆驼|desert camel|沙漠骆驼
    4,8|teddy|泰迪熊|teddy bear|旧泰迪熊
    4,9|walnut|核桃|walnut shell|核桃壳
    3,7|copper|铜|copper kettle|铜水壶
    4,2|biscuit|饼干|tea biscuit|下午茶饼干
    6,0|oatmeal|燕麦|warm oatmeal|热燕麦粥
    7,1|lemon|柠檬|lemon peel|柠檬皮
    7,1|banana|香蕉|ripe banana|熟香蕉
    6,2|duckling|小鸭子|rubber duck|橡皮鸭
    5,3|honey|蜂蜜|wild honey|野生蜂蜜
    7,0|butter|奶油|soft butter|软奶油
    6,0|vanilla|香草|vanilla pudding|香草布丁
    6,4|mustard|芥末|mustard jar|一罐芥末
    6,6|trophy|奖杯|dusty trophy|积灰的奖杯
    6,2|sunflower|向日葵|sunflower field|向日葵花田
    7,8|pickle|酸黄瓜|sour pickle|腌酸黄瓜
    8,2|lime|青柠|lime slice|青柠片
    9,1|cabbage|卷心菜|cabbage leaf|卷心菜叶
    10,5|grass|草地|mowed lawn|刚剪的草坪
    10,6|frog|青蛙|tree frog|小树蛙
    11,7|clover|三叶草|lucky clover|幸运四叶草
    11,9|cucumber|黄瓜|cucumber skin|黄瓜皮
    11,10|pine|松树|pine forest|松树林
    9,4|pistachio|开心果|pistachio gelato|开心果冰淇淋
    12,1|mint|薄荷|mint toothpaste|薄荷牙膏
    8,6|olive|橄榄|olive oil|橄榄油
    11,8|cactus|仙人掌|potted cactus|盆栽仙人掌
    12,5|jade|玉石|jade bracelet|玉手镯
    9,0|melon|哈密瓜|melon slice|一片哈密瓜
    9,7|avocado|牛油果|avocado skin|牛油果皮
    13,4|turquoise|绿松石|turquoise ring|绿松石戒指
    14,8|peacock|孔雀|peacock feather|孔雀羽毛
    14,6|lagoon|潟湖|tropical lagoon|热带潟湖
    14,0|ice|冰块|ice cube|小冰块
    15,10|lake|湖|deep lake|很深的湖
    18,3|sky|天空|clear sky|晴朗的天空
    17,1|bubble|泡泡|soap bubble|肥皂泡
    17,7|jeans|牛仔裤|washed jeans|洗旧的牛仔裤
    18,7|ocean|海洋|open ocean|辽阔的海洋
    20,9|uniform|制服|police uniform|警察制服
    18,11|midnight|午夜|midnight sky|午夜的天空
    20,9|sapphire|宝石|sapphire ring|宝石戒指
    19,9|blueberry|浆果|blueberry jam|浆果果酱
    16,4|pool|泳池|swimming pool|露天泳池
    19,11|ink|墨水|ink bottle|一瓶墨水
    20,4|hydrangea|绣球花|hydrangea bush|一丛绣球花
    22,4|lavender|薰衣草|lavender field|薰衣草花田
    22,3|lilac|丁香|lilac tree|丁香树
    23,8|grape|葡萄|grape juice|葡萄汁
    25,11|eggplant|茄子|roasted eggplant|烤茄子
    22,3|taro|芋头|taro pudding|芋泥布丁
    23,7|amethyst|水晶|amethyst stone|水晶石
    22,11|galaxy|银河|distant galaxy|遥远的星系
    22,9|wizard|巫师|wizard robe|巫师长袍
    27,4|flamingo|火烈鸟|flamingo feather|火烈鸟羽毛
    27,7|dragonfruit|火龙果|dragonfruit skin|火龙果皮
    26,5|bubblegum|泡泡糖|chewed bubblegum|嚼过的泡泡糖
    27,2|marshmallow|棉花糖|cotton candy|游乐园棉花糖
    27,8|raspberry|树莓|raspberry jam|树莓果酱
    27,10|cranberry|蔓越莓|cranberry sauce|蔓越莓酱
    0,1|ballet|芭蕾|ballet shoes|芭蕾舞鞋
    0,11|kidney|红豆|kidney bean|煮熟的红豆
    26,10|plum|李子|dried plum|李子干
    26,3|orchid|兰花|orchid petal|兰花花瓣
    25,7|violet|堇菜花|violet bouquet|一束堇菜花
    17,2|seafoam|海沫|sea foam|海浪泡沫
    19,4|raindrop|雨滴|rainy window|下雨的窗户
    13,10|seaweed|海带|wet seaweed|湿海带
    18,9|whale|鲸鱼|whale back|鲸鱼的背
    4,5|gingerbread|姜饼|gingerbread house|姜饼屋
    1,3|sunburn|晒伤|sunburnt shoulders|晒红的肩膀
    2,6|lobster|龙虾|boiled lobster|煮熟的龙虾
    6,1|apricot|杏子|apricot jam|杏子果酱
    8,5|asparagus|芦笋|grilled asparagus|烤芦笋
    17,7|dolphin|海豚|jumping dolphin|跃起的海豚
  `).map(([at, en, zh, en2, zh2]) => ({ at: at.split(',').map(Number), one: [en, zh], two: [en2, zh2] }));

  // The two ends of the rope. The first cards also have clues for the bots: a place from 0 to 100, then the words.
  const PAIRS = lines(`
    Cold|Hot|冷|热|4 Antarctica/南极;22 a fridge/冰箱;48 a spring morning/春天的早晨;72 bath water/洗澡水;96 lava/岩浆
    Quiet|Loud|安静|吵闹|3 falling snow/下雪;20 a library/图书馆;55 a busy café/热闹的咖啡馆;80 karaoke night/唱 K;97 a rocket launch/火箭发射
    Cheap|Expensive|便宜|贵|4 a paper clip/回形针;22 bubble tea/一杯奶茶;55 a new phone/新手机;78 a car/一辆车;97 a private island/私人小岛
    Slow|Fast|慢|快|3 a snail/蜗牛;18 a sleepy walk/边打瞌睡边走路;45 a bicycle/自行车;76 an express train/高铁;98 light/光
    Soft|Hard|软|硬|4 a cloud/云朵;25 sponge cake/海绵蛋糕;50 a rubber tire/轮胎;76 a wooden table/木桌;97 a diamond/钻石
    Tiny|Huge|很小|巨大|2 a grain of sand/一粒沙;26 a cat/一只猫;50 a sofa/沙发;76 a whale/鲸鱼;98 the sun/太阳
    Boring|Exciting|无聊|刺激|5 waiting in line/排队;28 folding laundry/叠衣服;55 board game night/桌游之夜;80 a roller coaster/过山车;95 skydiving/跳伞
    Easy to cook|Hard to cook|好做的菜|难做的菜|4 toast/烤吐司;16 instant noodles/泡面;45 fried rice/炒饭;70 homemade dumplings/自己包饺子;94 a wedding cake/婚礼蛋糕
    Not scary|Very scary|不可怕|很可怕|4 a kitten/小猫;30 thunder/打雷;55 a spider/蜘蛛;78 a haunted house/鬼屋;96 a shark behind you/身后有鲨鱼
    Bad gift|Great gift|糟糕的礼物|超棒的礼物|5 used socks/旧袜子;28 a wall calendar/挂历;52 a candle/香薰蜡烛;76 concert tickets/演唱会门票;96 a trip abroad/出国旅行
    Smells bad|Smells great|难闻|好闻|4 old gym shoes/旧球鞋;22 stinky tofu/臭豆腐;50 a new raincoat/新雨衣;78 fresh bread/刚出炉的面包;93 orange blossom/橙花
    For kids|For grown-ups|小孩的|大人的|4 building blocks/积木;25 blowing bubbles/吹泡泡;50 ice cream/冰淇淋;78 coffee/咖啡;96 tax forms/报税表
    Old-fashioned|Modern|老派|新潮|5 a quill pen/羽毛笔;25 a fax machine/传真机;50 a wristwatch/手表;75 an electric scooter/电动滑板车;96 a talking robot/会聊天的机器人
    Healthy|Unhealthy|健康|不健康|4 steamed broccoli/清蒸西兰花;22 an apple a day/每天一个苹果;52 creamy pasta/奶油意面;78 fried chicken/炸鸡;95 cake for breakfast/早餐吃蛋糕
    Indoors|Outdoors|室内|户外|4 an afternoon nap/睡午觉;25 baking cookies/烤饼干;52 yoga/瑜伽;76 a picnic/野餐;96 climbing a mountain/爬山
    Takes no skill|Takes great skill|毫无难度|难度极高|4 sleeping/睡觉;28 riding a bike/骑自行车;55 baking bread/烤面包;78 playing the violin/拉小提琴;97 brain surgery/脑外科手术
    Rare|Common|少见|常见|3 a blue lobster/蓝色的龙虾;24 a solar eclipse/日食;52 a rainbow/彩虹;78 a pigeon/鸽子;97 a cup/杯子
    Light|Heavy|轻|重|2 a feather/羽毛;25 a paperback/一本小说;50 a suitcase/行李箱;76 a piano/钢琴;97 a cruise ship/邮轮
    Dry|Wet|干|湿|4 the desert/沙漠;25 a cracker/苏打饼干;52 clean laundry/刚洗好的衣服;76 rain boots/雨靴;97 a goldfish/金鱼
    Happy to lend it|Would never lend it|愿意借人|绝不借人|5 a pen/一支笔;25 an umbrella/雨伞;50 my bike/我的自行车;75 my laptop/我的电脑;97 my toothbrush/我的牙刷
    Grandma approves|Grandma does not|奶奶赞成|奶奶反对|4 thick socks/穿厚袜子;22 a second helping/再添一碗饭;52 dyed hair/染头发;76 a neck tattoo/脖子上的纹身;95 skipping dinner/不吃晚饭
    A cat ignores it|A cat chases it|猫不理它|猫会追它|5 a textbook/课本;30 an empty bowl/空碗;55 a shoelace/鞋带;80 a laser dot/激光点;95 a mouse/老鼠
    Done in a second|Takes years|一秒搞定|要花好几年|2 a blink/眨眼;25 boiling an egg/煮鸡蛋;50 a road trip/自驾游;76 learning to drive well/把车开好;97 growing a forest/种出一片森林
    Bad first date|Great first date|糟糕的约会|完美的约会|4 a dentist visit/看牙医;28 buying groceries/一起买菜;52 a museum/逛博物馆;76 dinner by the sea/海边晚餐;94 stargazing/看星星
    Tastes mild|Tastes strong|味道清淡|味道很重|4 plain water/白开水;24 rice/白米饭;50 tomato soup/番茄汤;76 garlic/大蒜;96 blue cheese/蓝纹奶酪
    Bad for a road trip|Perfect for a road trip|不适合带去自驾|最适合带去自驾|4 a goldfish bowl/鱼缸;28 a thick novel/厚厚的小说;52 a pillow/枕头;78 snacks/零食;95 a good playlist/好听的歌单
    Worth waking up early|Not worth waking up early|值得早起|不值得早起
    Round|Pointy|圆的|尖的
    Useful on an island|Useless on an island|荒岛上有用|荒岛上没用
    Calm|Chaotic|平静|混乱
    Smells like summer|Smells like winter|夏天的味道|冬天的味道
    Everyone knows it|Nobody knows it|人人都知道|没人知道
    Easy to lose|Hard to lose|容易弄丢|很难弄丢
    Good pet|Terrible pet|好宠物|糟糕的宠物
    Say it out loud|Keep it to yourself|可以大声说|最好别说出口
    Breakfast|Midnight snack|早餐|夜宵
    Fun alone|Fun with friends|一个人好玩|一群人好玩
    Easy to spell|Hard to spell|好写的字|难写的字
    Underrated|Overrated|被低估|被高估
    Pure talent|Pure luck|全靠实力|全靠运气
    Fragile|Unbreakable|一碰就碎|怎么都不坏
    Polite|Rude|有礼貌|没礼貌
    Safe|Dangerous|安全|危险
    Made by nature|Made by people|天然的|人造的
    Snack|Full meal|零食|正餐
    Wear pajamas|Dress up|穿睡衣就行|要盛装打扮
    Rainy day|Sunny day|适合雨天|适合晴天
    Ugly|Cute|难看|可爱
    Slippery|Sticky|滑溜溜|黏糊糊
    Simple|Complicated|简单|复杂
    City life|Village life|城市生活|乡村生活
    Eat it every day|Never eat it|天天吃都行|绝对不吃
    Makes you sleepy|Wakes you up|让人犯困|让人清醒
    Easy to explain to a child|Impossible to explain|好跟小孩解释|没法解释
    Saves time|Wastes time|省时间|浪费时间
    Good at a wedding|Awkward at a wedding|婚礼上合适|婚礼上尴尬
  `).map(([a, b, c, d, w], i) => ({ id: 'i' + i, ends: [[a, c], [b, d]], bot: w ? w.split(';').map(x => { const n = parseInt(x, 10); return [n, x.slice(String(n).length + 1).split('/')]; }) : null }));

  // Objects that look a little alike are in the same row.
  const THINGS = ['🍎🍅🍒🍓🍑🎈', '🍊🥕🎃🏀🦊🧡', '🍋🍌🌻⭐🐤🌙', '🥝🥦🐸🥒🍏🌵', '🐶🐱🐻🐼🐯🦁', '⚽🏀🏐🎾⚾🏈', '🚗🚕🚌🚒🚲🚜', '🎁🎂🎉🧁🍭🍩', '🌸🌷🌹🌺🌻🌼', '🐟🐠🐡🐬🐳🐙', '🍵🥤🍺🥛🍯🍶', '🧦🧤🧣🎩👒👟', '🌙⭐🌈⚡🔥💧', '🍞🥐🥖🧀🥨🥞', '🔑🔔🔨🔍📎🔒', '🧶🧵🧸🎀🧩🎐'].map(r => [...r]);
  const Q = { COLORS, PAIRS, THINGS };

  const old = { act: K.act, tick: K.tick, view: K.view, pending: K.pending, timers: K.timers }, PLUG = K.PLUG = {}, AWAY = 12000, BLIP = 8000, LATE = 700; // a short drop in the connection costs nobody their turn, and a choice may arrive a little after the time is up
  const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)], P = (s, id) => s.players.find(p => p.id === id), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const gauss = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) * 1.73, shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const go = (s, phase, now, ms) => { s.phase = phase; s.span = ms || 0; s.dl = ms ? now + ms : 0; }, clock = (s, x = 1) => s.set.timer * 1000 * x;
  const give = (s, id, k, n) => { const p = P(s, id); if (!p) return; (s.R.pts[id] = s.R.pts[id] || []).push([k, n]); p.score += n; };
  const end = (s, now) => old.act(s, 'table', { t: 'end' }, now);
  Object.assign(K, { go, give, endGame: end, shuffle, gauss, clamp });

  // Whoever has given the fewest clues goes next. The game ends when everyone has had their turns.
  function giver(s) {
    const all = K.live(s), low = Math.min(...all.filter(p => p.turns != null).map(p => p.turns), 9); all.forEach(p => { if (p.turns == null) p.turns = low === 9 ? 0 : low; });
    const left = all.filter(p => p.turns < s.set.rounds); if (!left.length || all.length < 2) return null; const min = Math.min(...left.map(p => p.turns)), n = s.players.length, seat = p => (s.players.indexOf(p) - s.turn + n) % n;
    const a = left.filter(p => p.turns === min).sort((x, y) => seat(x) - seat(y))[0]; a.turns++; s.n++; return a;
  }
  const total = s => s.n + K.live(s).reduce((a, p) => a + Math.max(0, s.set.rounds - (p.turns || 0)), 0), rest = s => s.players.filter(p => p.id !== s.R.g && (p.bot || p.on || (p.off && s.clock - p.off < BLIP))).map(p => p.id);
  // Bots think for a moment, then move. True when something changed.
  function bots(s, now, wait, move) {
    const R = s.R, ph = s.phase; let ch = false;
    for (const id of K.pending(s)) {
      const p = P(s, id), k = ph + (R.k || '') + id; if (!p || !p.bot) continue; if (!R.bt[k]) { R.bt[k] = now + wait(p); continue; } if (now < R.bt[k]) continue;
      const a = move(p); R.bt[k] = Infinity; if (a) K.act(s, id, a, now); ch = true; if (s.phase !== ph || s.R !== R) return true;
    }
    return ch;
  }
  // The person giving the clue left: wait a little, then go on without them.
  const gone = (s, now) => { const a = P(s, s.R.g); if (a && (a.bot || a.on)) { s.R.away = 0; return false; } s.R.away = s.R.away || now; return !a || now - s.R.away > AWAY; };

  // ---------- clues ----------
  const han = c => c >= '一' && c <= '龥', clean = x => String(x == null ? '' : x).split(' ').filter(Boolean).join(' ').slice(0, 40);
  const NAMES = 'red orange yellow green blue purple violet pink brown black white gray grey teal cyan magenta beige maroon navy turquoise tan colour color'.split(' ');
  // '' when the clue is fine. n is how many words are allowed, 0 for a free clue.
  K.clueBad = (text, n, colors) => {
    const x = clean(text), z = [...x].filter(han).length, w = x.toLowerCase().split(/[ -]/).filter(Boolean); if (!x) return 'empty';
    if (n && (z ? z > n * 4 : w.length > n)) return 'long'; if (n === 2 && !z && w.length < 2) return 'short';
    if (colors && (w.some(a => NAMES.includes(a)) || /^[深浅大暗亮淡鲜]*[红橙黄绿蓝紫粉棕青褐灰黑白]色?$/.test(x.split(' ').join('')))) return 'color'; return '';
  };

  // ---------- the color board ----------
  const NX = 28, NY = 12, LIGHT = [.945, .905, .86, .81, .755, .7, .64, .58, .515, .45, .38, .31], SAT = [.62, .84, .96, 1, 1, 1, 1, 1, 1, 1, .96, .9], made = {};
  const mix = (L, C, h) => { const a = C * Math.cos(h), b = C * Math.sin(h), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; };
  // The color at a place on the board: x goes around the color wheel, y from pale to deep. The steps look even to the eye.
  function shade(x, y) {
    const key = x + ',' + y; if (made[key]) return made[key]; const i = Math.min(NY - 2, Math.floor(y)), f = y - i, L = LIGHT[i] + (LIGHT[i + 1] - LIGHT[i]) * f, q = SAT[i] + (SAT[i + 1] - SAT[i]) * f, h = (x / NX * 360 + 12) * Math.PI / 180; let lo = 0, hi = .34;
    for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; mix(L, m, h).every(v => v >= -.0005 && v <= 1.0005) ? lo = m : hi = m; }
    return made[key] = '#' + mix(L, Math.min(.168, lo * .86) * q, h).map(v => { v = clamp(v, 0, 1); return Math.round(255 * (v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055)).toString(16).padStart(2, '0'); }).join('');
  }
  const gap = (a, b) => { const d = Math.abs(a[0] - b[0]); return Math.hypot(Math.min(d, NX - d), a[1] - b[1]); };
  Object.assign(K, { NX, NY, shade, gap });

  // ---------- Color Clues ----------
  // One player sees a secret color and gives two clues. After each clue everyone else taps a color. The closer of the two taps counts.
  const hueScore = d => d < .8 ? 5 : d < 1.8 ? 4 : d < 3.1 ? 3 : d < 4.5 ? 2 : d < 6.2 ? 1 : 0, wordFor = at => Q.COLORS.reduce((a, b) => gap(a.at, at) <= gap(b.at, at) ? a : b);
  function hueNext(s, now) {
    const a = giver(s); if (!a) return end(s, now); const four = []; let tries = 0;
    while (four.length < 4) { const c = a.bot ? pick(Q.COLORS).at.slice() : [rnd(NX), 1 + rnd(NY - 1)]; if (four.every(f => gap(f, c) > 5) || tries++ > 80) four.push(c); }
    s.R = { g: a.id, four, at: null, k: 0, clue: [], taps: [{}, {}], pts: {}, bt: {} }; go(s, 'cpick', now, s.set.timer ? 25000 : 0);
  }
  const hueAsk = (s, now) => { s.R.k++; go(s, 'cclue', now, clock(s, 1.5)); }, hueTake = (s, i, now) => { s.R.at = s.R.four[i]; hueAsk(s, now); }, hueTell = (s, x, now) => { s.R.clue.push(x); go(s, 'ctap', now, clock(s)); };
  const hueHouse = s => { const w = wordFor(s.R.at); return s.R.k === 1 ? w.one : w.two; };
  function hueDone(s, now) {
    const R = s.R; if (R.k === 1) return hueAsk(s, now); let sum = 0, n = 0;
    for (const p of s.players) { const d = R.taps.map(t => t[p.id]).filter(Boolean).map(t => gap(t, R.at)); if (p.id === R.g || !d.length) continue; const x = hueScore(Math.min(...d)); n++; sum += x; if (x) give(s, p.id, 'd' + x, x); }
    if (n && Math.round(sum / n)) give(s, R.g, 'guide', Math.round(sum / n)); go(s, 'cshow');
  }
  function hueBot(s) {
    const R = s.R, said = R.clue.map(x => Array.isArray(x) ? x.join(' ') : x).join(' ').toLowerCase(), w = said.split(' '), hit = Q.COLORS.find(c => w.includes(c.one[0]) || said.includes(c.one[1])), c = hit ? hit.at : R.at, z = R.k === 1 ? 1 : .6;
    return [((Math.round(c[0] + gauss() * 3 * z) % NX) + NX) % NX, clamp(Math.round(c[1] + gauss() * 1.6 * z), 0, NY - 1)];
  }
  const cell = a => Array.isArray(a) && a.length === 2 && a[0] >= 0 && a[0] < NX && a[1] >= 0 && a[1] < NY && a.every(v => typeof v === 'number' && Number.isInteger(v * 2));
  PLUG.hue = {
    min: 2, rounds: [1, 2, 3], times: [0, 30, 60, 90], def: s => [1, s.local ? 0 : 60], start: hueNext,
    pending: s => s.phase === 'ctap' ? rest(s).filter(i => !s.R.taps[s.R.k - 1][i]) : s.phase === 'cshow' ? [] : K.live(s).filter(p => p.id === s.R.g).map(p => p.id),
    act(s, id, a, now, boss) {
      const R = s.R, ph = s.phase, mine = id === R.g;
      if (a.t === 'take' && ph === 'cpick' && mine && [0, 1, 2, 3].includes(a.v)) hueTake(s, a.v, now);
      else if (a.t === 'clue' && ph === 'cclue' && mine) { const x = Array.isArray(a.x) && P(s, id).bot ? a.x : clean(a.x); if (!Array.isArray(x) && K.clueBad(x, R.k, true)) return; hueTell(s, x, now); }
      else if (a.t === 'tap' && ph === 'ctap' && K.pending(s).includes(id) && cell(a.at)) { R.taps[R.k - 1][id] = a.at; if (!K.pending(s).length) hueDone(s, now); }
      else if (a.t === 'next' && boss) { if (ph === 'cpick') hueTake(s, rnd(4), now); else if (ph === 'cclue') hueTell(s, hueHouse(s), now); else if (ph === 'ctap') hueDone(s, now); else hueNext(s, now); } else return;
      return { ok: true };
    },
    tick(s, now) {
      const ph = s.phase, R = s.R; if (ph === 'cshow') return false; if (ph !== 'ctap' && gone(s, now)) { ph === 'cpick' ? hueNext(s, now) : hueTell(s, hueHouse(s), now); return true; }
      if (bots(s, now, () => ph === 'ctap' ? 2200 + rnd(5200) : 2400 + rnd(2600), () => ph === 'cpick' ? { t: 'take', v: rnd(4) } : ph === 'cclue' ? { t: 'clue', x: hueHouse(s) } : { t: 'tap', at: hueBot(s) })) return true;
      if ((s.dl && now >= s.dl + (ph === 'ctap' ? LATE : 0)) || (ph === 'ctap' && !K.pending(s).length)) { ph === 'cpick' ? hueTake(s, rnd(4), now) : ph === 'cclue' ? hueTell(s, hueHouse(s), now) : hueDone(s, now); return true; } return false;
    },
    view(s, me, now, v) {
      const R = s.R, open = s.phase === 'cshow', mine = me && me === R.g, o = { g: R.g, k: R.k, clue: R.clue }; v.total = total(s);
      if (mine && s.phase === 'cpick') o.four = R.four; if (mine || open) { o.at = R.at; o.taps = R.taps; } else o.mine = me ? R.taps.map(t => t[me] || null) : null; if (open) o.pts = R.pts; return o;
    }
  };

  // ---------- In Between ----------
  // One player sees a place on a rope between two opposites and gives a clue. The rest slide to where they think it is.
  const midScore = d => d <= 2 ? 5 : d <= 6 ? 4 : d <= 11 ? 3 : d <= 17 ? 2 : d <= 25 ? 1 : 0;
  function midCard(s, a, now) {
    const all = Q.PAIRS.filter(p => !a.bot || p.bot), f = all.filter(p => !s.used.includes(p.id)), c = pick(f.length ? f : all), w = a.bot ? pick(c.bot) : null; s.used.push(c.id);
    s.R = { g: a.id, c: c.id, w: w && w[1], at: w ? clamp(Math.round(w[0] + gauss() * 3), 1, 99) : 4 + rnd(93), clue: null, in: {}, left: s.R && s.R.g === a.id && s.phase === 'wclue' ? s.R.left - 1 : 2, pts: {}, bt: {} }; go(s, 'wclue', now, clock(s, 1.5));
  }
  const pair = R => Q.PAIRS.find(p => p.id === R.c), midNext = (s, now) => { const a = giver(s); a ? midCard(s, a, now) : end(s, now); }, midTell = (s, x, now) => { s.R.clue = x; go(s, 'wslide', now, clock(s)); };
  // Nobody gave a clue in time. If the card has a ready-made clue near the place, use it. Otherwise the turn is over.
  const midHouse = (s, now) => { const R = s.R, b = pair(R).bot; if (!b) return midNext(s, now); const w = b.reduce((a, c) => Math.abs(a[0] - R.at) <= Math.abs(c[0] - R.at) ? a : c); R.at = w[0]; midTell(s, w[1], now); };
  function midDone(s) {
    const R = s.R; let sum = 0, n = 0; for (const [id, v] of Object.entries(R.in)) { const x = midScore(Math.abs(v - R.at)); n++; sum += x; if (x) give(s, id, 'd' + x, x); }
    if (n && Math.round(sum / n)) give(s, R.g, 'guide', Math.round(sum / n)); go(s, 'wshow');
  }
  PLUG.mid = {
    min: 2, rounds: [1, 2, 3], times: [0, 30, 60, 90], def: s => [2, s.local ? 0 : 60], start: midNext,
    pending: s => s.phase === 'wslide' ? rest(s).filter(i => s.R.in[i] == null) : s.phase === 'wclue' ? K.live(s).filter(p => p.id === s.R.g).map(p => p.id) : [],
    act(s, id, a, now, boss) {
      const R = s.R, ph = s.phase, mine = id === R.g;
      if (a.t === 'clue' && ph === 'wclue' && mine) { const x = Array.isArray(a.x) && P(s, id).bot ? a.x : clean(a.x); if (!Array.isArray(x) && K.clueBad(x, 0)) return; midTell(s, x, now); }
      else if (a.t === 'swap' && ph === 'wclue' && mine && R.left > 0) midCard(s, P(s, id), now);
      else if (a.t === 'slide' && ph === 'wslide' && K.pending(s).includes(id) && typeof a.v === 'number' && a.v >= 0 && a.v <= 100) { R.in[id] = Math.round(a.v); if (!K.pending(s).length) midDone(s); }
      else if (a.t === 'next' && boss) { ph === 'wclue' ? midHouse(s, now) : ph === 'wslide' ? midDone(s) : midNext(s, now); } else return;
      return { ok: true };
    },
    tick(s, now) {
      const ph = s.phase; if (ph === 'wshow') return false; if (ph === 'wclue' && gone(s, now)) { midNext(s, now); return true; }
      if (bots(s, now, () => ph === 'wclue' ? 2800 + rnd(2600) : 2000 + rnd(5200), () => ph === 'wclue' ? { t: 'clue', x: s.R.w } : { t: 'slide', v: clamp(Math.round(s.R.at + gauss() * 11), 0, 100) })) return true;
      if ((s.dl && now >= s.dl + (ph === 'wslide' ? LATE : 0)) || (ph === 'wslide' && !K.pending(s).length)) { ph === 'wclue' ? midHouse(s, now) : midDone(s); return true; } return false;
    },
    view(s, me, now, v) { const R = s.R, open = s.phase === 'wshow', mine = me && me === R.g, o = { g: R.g, ends: pair(R).ends, clue: R.clue }; v.total = total(s); if (mine || open) o.at = R.at; if (mine) o.left = R.left; if (open) { o.in = R.in; o.pts = R.pts; } else o.mine = me ? R.in[me] : null; return o; }
  };

  // ---------- Gomoku ----------
  // Two sides, black first. With more than two people, the players on a side take turns placing its stones.
  const N = 15, DIRS = [[1, 0], [0, 1], [1, 1], [1, -1]], out = (x, y) => x < 0 || y < 0 || x >= N || y >= N;
  K.five = mv => { // the line of five or more through the last stone, or null
    const n = mv[mv.length - 1], mine = new Set(mv.filter((_, i) => i % 2 === (mv.length - 1) % 2)), x = n % N, y = Math.floor(n / N);
    for (const [dx, dy] of DIRS) { const run = [n]; for (const d of [1, -1]) for (let i = 1; !out(x + dx * i * d, y + dy * i * d) && mine.has((y + dy * i * d) * N + x + dx * i * d); i++) { const c = (y + dy * i * d) * N + x + dx * i * d; d > 0 ? run.push(c) : run.unshift(c); } if (run.length >= 5) return run; } return null;
  };
  // How good is a stone here? Looks at the nine places around it in each direction. x is a stone of that side, o is blocked.
  const SHAPES = [[/xxxxx/, 1e6], [/_xxxx_/, 6e4], [/xxxx_|_xxxx|xxx_x|x_xxx|xx_xx/, 5200], [/_xxx__|__xxx_|_xx_x_|_x_xx_/, 3600], [/xxx__|__xxx|_xxx_|xx_x_|_xx_x|x_xx_|_x_xx|xx__x|x__xx|x_x_x/, 330], [/__xx__|_x_x_|_xx__|__xx_/, 260], [/xx|x_x/, 40]];
  function worth(b, x, y, c) {
    let sum = 0, four = 0, three = 0; for (const [dx, dy] of DIRS) { let l = ''; for (let i = -4; i <= 4; i++) { const a = x + dx * i, d = y + dy * i; l += !i ? 'x' : out(a, d) ? 'o' : b[d * N + a] === 0 ? '_' : b[d * N + a] === c ? 'x' : 'o'; } const h = SHAPES.find(q => q[0].test(l)); if (h) { sum += h[1]; if (h[1] === 5200) four++; if (h[1] === 3600) three++; } }
    return sum + (four > 1 || (four && three) ? 4e4 : three > 1 ? 1.6e4 : 0);
  }
  K.think = (mv, slip = .12) => { // the bots' move. slip is how often they overlook something
    const b = new Array(N * N).fill(0); mv.forEach((n, i) => { b[n] = i % 2 + 1; }); if (!mv.length) return 7 * N + 7; const me = mv.length % 2 + 1, near = new Set();
    for (const n of mv) for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const x = n % N + i, y = Math.floor(n / N) + j; if (!out(x, y) && !b[y * N + x]) near.add(y * N + x); }
    const list = [...near].map(n => { const x = n % N, y = Math.floor(n / N), a = worth(b, x, y, me), d = worth(b, x, y, 3 - me); return [n, (a >= 1e6 ? 9e7 : a * 1.15) + (d >= 1e6 ? 2e7 : d) - (Math.abs(x - 7) + Math.abs(y - 7)) * 1.5 + Math.random() * 14]; }).sort((x, y) => y[1] - x[1]); if (!list.length) return b.indexOf(0);
    return list[0][1] < 5e4 && Math.random() < slip && list.length > 3 ? list[1 + rnd(2)][0] : list[0][0];
  };
  function gomokuNext(s, now) {
    const L = K.live(s); if (s.n >= s.set.rounds || L.length < 2) return end(s, now); s.n++;
    if (s.n === 1) { const l = shuffle(L), t = [0, 1].map(k => l.filter(p => p.team === k).map(p => p.id)); s.sides = s.set.teams && t[0].length && t[1].length ? t : [l.filter((_, i) => !(i % 2)).map(p => p.id), l.filter((_, i) => i % 2).map(p => p.id)]; } else s.sides = [s.sides[1], s.sides[0]];
    L.forEach(p => { if (!s.sides.some(x => x.includes(p.id))) (s.sides[0].length <= s.sides[1].length ? s.sides[0] : s.sides[1]).push(p.id); });
    s.R = { mv: [], side: s.sides.map(x => x.slice()), line: null, pts: {}, bt: {}, k: 1 }; go(s, 'stone', now, clock(s));
  }
  const turn = s => { const m = s.R.mv.length, l = s.R.side[m % 2].filter(i => { const p = P(s, i); return p && (p.bot || p.on); }); return l.length ? l[Math.floor(m / 2) % l.length] : null; };
  function stone(s, n, now) {
    const R = s.R; R.mv.push(n); R.k++; R.away = 0; R.line = K.five(R.mv); if (!R.line && R.mv.length < N * N) return go(s, 'stone', now, clock(s));
    if (R.line) R.side[(R.mv.length - 1) % 2].forEach(i => give(s, i, 'five', 1)); go(s, 'five');
  }
  PLUG.gomoku = {
    min: 2, rounds: [1, 3, 5], times: [0, 20, 30, 60], def: s => [1, s.local ? 0 : 30], start: (s, now) => gomokuNext(s, now), pending: s => s.phase === 'stone' && turn(s) ? [turn(s)] : [],
    act(s, id, a, now, boss) {
      if (a.t === 'stone' && s.phase === 'stone' && id === turn(s) && Number.isInteger(a.v) && a.v >= 0 && a.v < N * N && !s.R.mv.includes(a.v)) stone(s, a.v, now);
      else if (a.t === 'next' && boss) s.phase === 'five' ? gomokuNext(s, now) : stone(s, K.think(s.R.mv), now); else return; return { ok: true };
    },
    tick(s, now) {
      if (s.phase !== 'stone') return false; const R = s.R; if (!turn(s)) { R.away = R.away || now; if (now - R.away > 5000 && K.humans(s).some(p => p.on)) { stone(s, K.think(R.mv), now); return true; } return false; }
      if (bots(s, now, () => 800 + rnd(1300), () => ({ t: 'stone', v: K.think(R.mv) }))) return true; if (s.dl && now >= s.dl) { stone(s, K.think(R.mv, .5), now); return true; } return false; // out of time: a quick stone is placed for you
    },
    view: (s, me, now, v) => { v.total = s.set.rounds; const R = s.R, o = { mv: R.mv, side: R.side, who: s.phase === 'stone' ? turn(s) : null, line: R.line }; if (s.phase === 'five') { o.pts = R.pts; o.won = R.line ? (R.mv.length - 1) % 2 : null; } return o; }
  };

  // ---------- Reaction Race ----------
  // The whole round is planned at the start and sent to every phone, which plays it and measures its own reaction time. So a slow connection is no disadvantage.
  const LOOK = 3000, COUNT = 3000;
  function raceNext(s, now) {
    s.n++; const row = shuffle(pick(Q.THINGS)), target = row[0], seq = [], before = rnd(6) + (Math.random() < .3 ? rnd(4) : 0); const look = LOOK + (s.n === 1 ? 2100 : 0); let at = look + COUNT + 600 + rnd(1700), last = ''; // the first round waits until the name of the game is gone
    for (let i = 0; i <= before; i++) { let e = target; if (i < before) do { e = Math.random() < .62 ? pick(row) : pick(pick(Q.THINGS)); } while (e === target || e === last); const ms = i < before ? 750 + rnd(700) : 2800; seq.push([e, at, ms]); at += ms + 300 + rnd(1700); last = e; }
    const plan = {}; K.live(s).filter(p => p.bot).forEach(p => { plan[p.id] = { ms: Math.round(360 + Math.abs(gauss()) * 170 + rnd(140)), wrong: seq.findIndex((q, i) => i < before && row.includes(q[0]) && Math.random() < .05) }; });
    s.R = { k: s.n, target, seq, look, t0: now, out: [], taps: {}, by: null, ms: 0, close: 0, plan, pts: {}, bt: {} }; go(s, 'race', now);
  }
  function raceDone(s, now) {
    const R = s.R, q = R.seq[R.seq.length - 1]; if (now >= R.t0 + q[1]) for (const id in R.plan) if (!R.out.includes(id) && R.taps[id] == null && P(s, id) && now >= R.t0 + q[1] + R.plan[id].ms - 250) R.taps[id] = R.plan[id].ms;
    const l = Object.entries(R.taps).sort((a, b) => a[1] - b[1]); if (l.length) { R.by = l[0][0]; R.ms = l[0][1]; give(s, R.by, 'quick', 1); }
    const busy = K.humans(s).some(p => R.taps[p.id] != null || R.out.includes(p.id)); s.idle = busy ? 0 : (s.idle || 0) + 1; go(s, 'raced', now, s.idle > 4 ? 0 : 2900);
  }
  const raceOn = (s, now) => Math.max(...s.players.map(p => p.score)) >= s.set.rounds || K.live(s).length < 2 ? end(s, now) : raceNext(s, now), racing = s => K.live(s).filter(p => !s.R.out.includes(p.id));
  PLUG.race = {
    min: 2, rounds: [5, 10, 15], times: [0], def: () => [10, 0], start: (s, now) => { s.idle = 0; raceNext(s, now); }, pending: () => [],
    act(s, id, a, now, boss) {
      if (a.t === 'hit' && s.phase === 'raced' && P(s, id)) { s.idle = 0; if (!s.dl) raceOn(s, now); return { ok: true }; } // too late to win, but someone is still playing
      const R = s.R, q = a.t === 'hit' && s.phase === 'race' && P(s, id) && !R.out.includes(id) && R.taps[id] == null && R.seq[a.i];
      if (q && a.ms >= 40 && a.ms < 6000 && now >= R.t0 + q[1] - 600) { if (q[0] !== R.target) { R.out.push(id); if (!racing(s).length) raceDone(s, now); } else { R.taps[id] = Math.round(a.ms); if (s.local) raceDone(s, now); else if (!R.close) R.close = now + 450; } }
      else if (a.t === 'next' && boss) s.phase === 'raced' ? raceOn(s, now) : raceDone(s, now); else return; return { ok: true };
    },
    tick(s, now) {
      const R = s.R, t = now - R.t0; if (s.phase === 'raced') { if (s.dl && now >= s.dl && K.humans(s).some(p => p.on)) { raceOn(s, now); return true; } return false; } let ch = false;
      for (const id in R.plan) { const b = R.plan[id], p = P(s, id); if (!p || R.out.includes(id) || R.taps[id] != null) continue; if (b.wrong >= 0 && t >= R.seq[b.wrong][1] + 420) { K.act(s, id, { t: 'hit', i: b.wrong, ms: 420 }, now); ch = true; } else if (t >= R.seq[R.seq.length - 1][1] + b.ms) { K.act(s, id, { t: 'hit', i: R.seq.length - 1, ms: b.ms }, now); ch = true; } if (s.phase !== 'race') return true; }
      const q = R.seq[R.seq.length - 1]; if ((R.close && now >= R.close) || t > q[1] + q[2] + 700) { raceDone(s, now); return true; } return ch;
    },
    view: (s, me, now) => { const R = s.R, o = { k: R.k, target: R.target, seq: R.seq, look: R.look, t: now - R.t0, out: R.out }; if (s.phase === 'raced') Object.assign(o, { by: R.by, ms: R.ms, taps: R.taps, pts: R.pts }); return o; }
  };

  // ---------- connecting the games to the engine ----------
  const on = s => s.phase !== 'lobby' && s.phase !== 'over' && PLUG[s.set.game];
  K.plug = (name, g) => { PLUG[name] = g; K.GAMES[name] = { min: g.min, rounds: g.rounds }; }; for (const k in PLUG) K.plug(k, PLUG[k]);
  K.timers = g => PLUG[g] ? PLUG[g].times : old.timers(g); K.teamed = g => g !== 'race' && g !== 'poker';
  K.act = (s, id, a, now) => {
    const boss = id === 'table' || id === s.lead, g = on(s), name = s.set.game; if (!a || typeof a !== 'object') return { err: 'no' };
    if (g && a.t === 'end') { if (!boss) return { err: 'no' }; g.stop ? g.stop(s, now) : end(s, now); return { ok: true }; } if (g) return g.act(s, id, a, now, boss) || { err: 'no' };
    if (a.t === 'start' && PLUG[name]) {
      if (!boss) return { err: 'no' }; const p = PLUG[name]; if (K.live(s).length < p.min) return { err: 'few', n: p.min }; s.pass = s.local && K.humans(s).length > 1;
      s.players.forEach(x => { x.score = 0; x.streak = 0; x.turns = 0; }); s.n = 0; s.turn = rnd(s.players.length); s.R = null; p.start(s, now); return { ok: true };
    }
    if (a.t === 'set' && a.k === 'game' && K.GAMES[a.v] && a.v !== name && boss && s.phase === 'lobby') { // every game remembers its own settings
      const known = s.keep && s.keep[a.v], r = old.act(s, id, a, now); if (r.ok && !known) [s.set.rounds, s.set.timer] = PLUG[a.v] ? PLUG[a.v].def(s) : a.v === 'draw' ? [2, 60] : [K.GAMES[a.v].rounds[a.v === 'untangle' ? 1 : 0], s.local ? 0 : 30]; return r;
    }
    return old.act(s, id, a, now);
  };
  K.pending = s => { const g = on(s); return g ? g.pending(s) : old.pending(s); };
  K.tick = (s, now) => { const g = on(s); if (!g) return old.tick(s, now); s.clock = now; for (const p of s.players) if (!p.bot) p.off = p.on ? 0 : p.off || now; return g.tick(s, now); };
  K.view = (s, id, now) => { const v = old.view(s, id, now), g = on(s); if (g) { v.pend = g.pending(s); v.R = g.view(s, v.me, now, v); } return v; };
  return K;
});
