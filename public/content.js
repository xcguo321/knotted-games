// All the questions in the game, English first and Chinese second.
// To add one, copy a line, change it, and keep the same order of fields.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.KNOT_CONTENT = make();
})(typeof self !== 'undefined' ? self : this, function () {

  const topics = {
    stem: ['Science and tech', '科学与科技'], history: ['History', '历史'], world: ['Around the world', '世界各地'],
    body: ['Mind and body', '人体与大脑'], nature: ['Nature and space', '自然与宇宙'], culture: ['Arts and play', '文化与娱乐'],
    people: ['What people say', '大家怎么说']
  };

  // [topic, kind, answer, question en, question zh, unit en, unit zh, fact en, fact zh]
  // kind: y = year, p = percent, n = any other number
  const raw = [
    ['stem', 'y', 1971, 'In what year was the first email sent between two computers?', '第一封在两台电脑之间传送的电子邮件是哪一年发出的？', '', '年', 'Ray Tomlinson sent it, and picked the @ sign for addresses.', '发件人是雷·汤姆林森，@ 符号也是他选的。'],
    ['stem', 'n', 118, 'How many elements are in the periodic table?', '元素周期表里一共有多少种元素？', 'elements', '种', 'The last four were officially named in 2016.', '最后四种元素在 2016 年才正式命名。'],
    ['stem', 'y', 1989, 'In what year did Tim Berners-Lee propose the World Wide Web?', '蒂姆·伯纳斯-李在哪一年提出了万维网的构想？', '', '年', 'He wrote the proposal while working at CERN.', '他当时在欧洲核子研究中心工作。'],
    ['stem', 'n', 299792, 'How many kilometres does light travel in one second?', '光一秒钟能走多少公里？', 'km', '公里', 'That is about seven and a half trips around the Earth.', '相当于绕地球七圈半。'],
    ['stem', 'y', 2007, 'In what year did the first iPhone go on sale?', '第一代 iPhone 是哪一年开售的？', '', '年', 'It had no App Store. That arrived a year later.', '当时还没有应用商店，一年后才推出。'],
    ['stem', 'n', 204, 'How many squares of every size are on a chessboard?', '一个国际象棋棋盘上，大大小小的正方形一共有多少个？', 'squares', '个', '64 small ones, plus every larger square you can draw around them.', '除了 64 个小格，还要算上所有更大的正方形。'],
    ['stem', 'y', 1998, 'In what year was Google founded?', '谷歌公司是哪一年成立的？', '', '年', 'Its first office was a rented garage in California.', '最早的办公室是加州一间租来的车库。'],
    ['stem', 'n', 273, 'How many degrees below 0°C is absolute zero?', '绝对零度比 0°C 低多少度？', 'degrees', '度', 'The full number is 273.15. Nothing can be colder.', '精确值是 273.15 度，没有比这更冷的了。'],
    ['stem', 'y', 2001, 'In what year did Wikipedia go online?', '维基百科是哪一年上线的？', '', '年', 'The Chinese edition began later the same year.', '中文版也在同一年稍后开始。'],
    ['stem', 'y', 1957, 'In what year was the first satellite, Sputnik, launched?', '第一颗人造卫星“斯普特尼克”是哪一年发射的？', '', '年', 'It was about the size of a beach ball.', '它只有沙滩球那么大。'],

    ['history', 'y', 1989, 'In what year did the Berlin Wall open?', '柏林墙是哪一年开放的？', '', '年', 'It had stood for 28 years.', '它矗立了 28 年。'],
    ['history', 'y', 1912, 'In what year did the Titanic sink?', '泰坦尼克号是哪一年沉没的？', '', '年', 'It was on its very first voyage.', '那是它的首航。'],
    ['history', 'y', 1666, 'In what year was the Great Fire of London?', '伦敦大火发生在哪一年？', '', '年', 'It started in a bakery on Pudding Lane.', '起火点是布丁巷的一家面包店。'],
    ['history', 'n', 116, 'How many years did the Hundred Years’ War last?', '英法百年战争实际打了多少年？', 'years', '年', 'It ran from 1337 to 1453, with long breaks.', '从 1337 年到 1453 年，中间有多次停战。'],
    ['history', 'n', 38, 'How many minutes did the shortest war in history last?', '历史上最短的战争大约打了多少分钟？', 'minutes', '分钟', 'Britain against Zanzibar in 1896. Counts run from 38 to 45 minutes.', '1896 年英国与桑给巴尔之战，各家记录在 38 到 45 分钟之间。'],
    ['history', 'n', 2, 'How old was Puyi when he became emperor of China?', '溥仪登基成为皇帝时几岁？', 'years old', '岁', 'He was two, and gave up the throne at six.', '他两岁登基，六岁退位。'],
    ['history', 'y', 1868, 'In what year did the Meiji era begin in Japan?', '日本明治时代从哪一年开始？', '', '年', 'Edo was renamed Tokyo in the same year.', '同一年，江户改名为东京。'],
    ['history', 'y', 1922, 'In what year was the tomb of Tutankhamun found?', '图坦卡蒙的陵墓是哪一年被发现的？', '', '年', 'It took about ten years to record everything inside.', '清点里面的物品花了大约十年。'],
    ['history', 'y', 1905, 'In what year were China’s imperial civil service exams abolished?', '中国的科举制度是哪一年废除的？', '', '年', 'They had shaped official careers for some 1,300 years.', '科举前后延续了约一千三百年。'],
    ['history', 'y', 1974, 'In what year did farmers digging a well find the Terracotta Army?', '农民打井时发现兵马俑，是哪一年？', '', '年', 'Most of the figures are still underground.', '大部分兵马俑至今仍埋在地下。'],
    ['history', 'y', 1889, 'In what year did the Eiffel Tower open?', '埃菲尔铁塔是哪一年开放的？', '', '年', 'It was meant to stand for only 20 years.', '原本只打算保留 20 年。'],

    ['world', 'n', 193, 'How many countries are members of the United Nations?', '联合国有多少个会员国？', 'countries', '个', 'South Sudan was the last to join, in 2011.', '最近加入的是 2011 年的南苏丹。'],
    ['world', 'n', 12, 'How many time zones does France use, counting its overseas lands?', '算上海外领土，法国一共用多少个时区？', 'time zones', '个', 'More than any other country.', '比任何国家都多。'],
    ['world', 'n', 54, 'How many UN member countries are in Africa?', '非洲有多少个联合国会员国？', 'countries', '个', 'That is more than a quarter of all the members.', '超过全部会员国的四分之一。'],
    ['world', 'n', 8849, 'How tall is Mount Everest, in metres?', '珠穆朗玛峰有多少米高？', 'm', '米', 'China and Nepal announced 8,848.86 metres together in 2020.', '2020 年中国和尼泊尔共同公布：8848.86 米。'],
    ['world', 'n', 14, 'How many countries share a land border with China?', '有多少个国家与中国陆地接壤？', 'countries', '个', 'Russia has 14 land neighbours too.', '俄罗斯的陆上邻国也是 14 个。'],
    ['world', 'n', 21196, 'How long are all the walls called the Great Wall, in kilometres?', '历代长城总长大约多少公里？', 'km', '公里', 'From the official survey published in 2012, counting every dynasty.', '出自 2012 年公布的官方测量，包括历代长城。'],
    ['world', 'n', 47, 'How many prefectures does Japan have?', '日本一共有多少个都道府县？', 'prefectures', '个', 'One 都, one 道, two 府 and forty-three 県.', '一都、一道、二府、四十三县。'],
    ['world', 'n', 27, 'How many stars are on the flag of Brazil?', '巴西国旗上有多少颗星？', 'stars', '颗', 'One for each state, plus one for the capital district.', '每个州一颗，再加上首都联邦区一颗。'],
    ['world', 'n', 12, 'How many official languages does South Africa have?', '南非有多少种官方语言？', 'languages', '种', 'South African Sign Language became the twelfth in 2023.', '2023 年，南非手语成为第十二种。'],
    ['world', 'n', 10935, 'How deep is the deepest part of the ocean, in metres?', '海洋最深处大约多少米？', 'm', '米', 'Everest would fit inside the Mariana Trench with room to spare.', '把珠峰放进马里亚纳海沟，山顶也露不出水面。'],

    ['body', 'n', 206, 'How many bones does an adult have?', '成年人有多少块骨头？', 'bones', '块', 'Babies have more. Some join together as they grow.', '婴儿的更多，长大后有些会连在一起。'],
    ['body', 'n', 32, 'How many teeth are in a full adult set, wisdom teeth included?', '算上智齿，成年人一副完整的牙有多少颗？', 'teeth', '颗', 'Children have 20.', '小朋友的乳牙是 20 颗。'],
    ['body', 'n', 46, 'How many chromosomes are in most human cells?', '人体大多数细胞里有多少条染色体？', 'chromosomes', '条', 'A potato has 48.', '土豆有 48 条。'],
    ['body', 'n', 100000, 'About how many times does your heart beat in a day?', '你的心脏一天大约跳多少下？', 'beats', '下', 'At 70 beats a minute it comes to just over 100,000.', '按每分钟 70 下算，刚好超过十万下。'],
    ['body', 'n', 264, 'Randy Gardner stayed awake for a 1960s experiment. For how many hours?', '兰迪·加德纳在六十年代的实验中连续多少小时没睡？', 'hours', '小时', 'Eleven days. Please do not try it.', '整整十一天，千万别学他。'],
    ['body', 'n', 122, 'How old was the oldest person on record?', '有可靠记录的最长寿的人活了多少岁？', 'years', '岁', 'Jeanne Calment of France, who died in 1997.', '法国人让娜·卡尔芒，1997 年去世。'],
    ['body', 'n', 27, 'How many bones are in one hand, wrist included?', '一只手（包括手腕）有多少块骨头？', 'bones', '块', 'Your two hands hold about a quarter of all your bones.', '两只手的骨头约占全身的四分之一。'],
    ['body', 'n', 68, 'For how many years did the longest attack of hiccups last?', '世界上最长的一次打嗝持续了多少年？', 'years', '年', 'Charles Osborne hiccuped from 1922 to 1990.', '查尔斯·奥斯本从 1922 年一直打到 1990 年。'],

    ['nature', 'n', 384400, 'How far away is the Moon, in kilometres?', '月球离地球大约多少公里？', 'km', '公里', 'All the other planets would fit in the gap, just about.', '其他行星排成一排，差不多刚好塞得下。'],
    ['nature', 'n', 274, 'How many moons did Saturn have, as counted in March 2025?', '截至 2025 年 3 月，土星有多少颗已确认的卫星？', 'moons', '颗', 'Astronomers added 128 of them in one go.', '天文学家一次就新增了 128 颗。'],
    ['nature', 'n', 3, 'How many hearts does an octopus have?', '章鱼有几颗心脏？', 'hearts', '颗', 'Two for the gills and one for the rest of the body.', '两颗负责鳃，一颗负责全身。'],
    ['nature', 'n', 7, 'How many bones are in a giraffe’s neck?', '长颈鹿的脖子里有几块骨头？', 'bones', '块', 'The same number as yours. They are just very long.', '和人一样多，只是每块都特别长。'],
    ['nature', 'n', 243, 'How many Earth days does Venus take to spin around once?', '金星自转一圈要多少个地球日？', 'days', '天', 'Its year is shorter, at 225 days.', '它公转一圈反而只要 225 天。'],
    ['nature', 'n', 22, 'For how many months is an elephant pregnant?', '大象怀孕要多少个月？', 'months', '个月', 'The longest of any land animal.', '是陆地动物中最长的。'],
    ['nature', 'n', 8, 'How many minutes does sunlight take to reach us?', '阳光照到地球要几分钟？', 'minutes', '分钟', 'A little over eight. You always see the Sun as it was.', '八分钟多一点，所以我们看到的总是过去的太阳。'],
    ['nature', 'y', 2061, 'In what year will Halley’s Comet come back?', '哈雷彗星下一次回来是哪一年？', '', '年', 'It was last here in 1986.', '上一次是 1986 年。'],
    ['nature', 'n', 5, 'How many eyes does a honeybee have?', '蜜蜂有几只眼睛？', 'eyes', '只', 'Two big ones and three tiny ones on top of the head.', '两只大复眼，头顶还有三只小单眼。'],
    ['nature', 'n', 5500, 'How hot is the surface of the Sun, in °C?', '太阳表面大约多少摄氏度？', '°C', '度', 'The core is about 15 million.', '核心大约有一千五百万度。'],

    ['culture', 'n', 88, 'How many keys does a full piano have?', '一架标准钢琴有多少个琴键？', 'keys', '个', '52 white and 36 black.', '52 个白键，36 个黑键。'],
    ['culture', 'y', 1896, 'In what year were the first modern Olympics held?', '第一届现代奥运会在哪一年举行？', '', '年', 'In Athens. Winners were given silver medals.', '在雅典举行，冠军得到的是银牌。'],
    ['culture', 'y', 1911, 'In what year was the Mona Lisa stolen from the Louvre?', '《蒙娜丽莎》在哪一年从卢浮宫被偷走？', '', '年', 'It was missing for two years.', '失踪了两年才找回来。'],
    ['culture', 'n', 42, 'How many dots are on a pair of dice in total?', '两颗骰子上一共有多少个点？', 'dots', '个', '21 on each one.', '每颗 21 个点。'],
    ['culture', 'y', 1997, 'In what year did the first Harry Potter book come out?', '第一本《哈利·波特》是哪一年出版的？', '', '年', 'The first hardback run was only 500 copies.', '精装版首印只有 500 本。'],
    ['culture', 'n', 154, 'How many sonnets are in Shakespeare’s 1609 collection?', '莎士比亚 1609 年的诗集里有多少首十四行诗？', 'sonnets', '首', 'Number 18 is the one about a summer’s day.', '最有名的“夏日”是第 18 首。'],
    ['culture', 'n', 144, 'How many tiles are in a full Chinese mahjong set, flowers included?', '一副完整的麻将（含花牌）有多少张？', 'tiles', '张', '136 without the eight flower and season tiles.', '去掉八张花牌是 136 张。'],
    ['culture', 'n', 42195, 'How long is a marathon, in metres?', '马拉松全程多少米？', 'm', '米', 'The odd length comes from the 1908 London Olympics.', '这个零头来自 1908 年伦敦奥运会。'],
    ['culture', 'n', 21, 'How many strings does a modern guzheng usually have?', '现代古筝通常有多少根弦？', 'strings', '根', 'Older ones often had 16 or fewer.', '早期的多为 16 弦或更少。'],
    ['culture', 'n', 54, 'How many coloured squares are on a Rubik’s Cube?', '一个三阶魔方上有多少个彩色方块？', 'squares', '个', 'Six faces with nine squares each.', '六个面，每面九个。'],
    ['culture', 'y', 1882, 'In what year did work start on the Sagrada Família in Barcelona?', '巴塞罗那圣家堂是哪一年动工的？', '', '年', 'Gaudí took over the following year.', '高迪在第二年接手。'],
    ['culture', 'y', 2005, 'In what year was the first video put on YouTube?', 'YouTube 上的第一个视频是哪一年上传的？', '', '年', 'It is 19 seconds long and set at a zoo.', '只有 19 秒，在动物园拍的。'],

    ['nature', 'p', 71, 'What percent of the Earth’s surface is covered by water?', '地球表面有百分之多少被水覆盖？', '%', '%', 'Most of it is one connected ocean.', '其中绝大部分是彼此相连的海洋。'],
    ['nature', 'p', 97, 'What percent of all the water on Earth is salty?', '地球上的水有百分之多少是咸水？', '%', '%', 'Most of the fresh water is frozen.', '而淡水大多是冰。'],
    ['nature', 'p', 59, 'Over time, what percent of the Moon’s surface can we see from Earth?', '长期观察，我们从地球能看到月球表面的百分之多少？', '%', '%', 'More than half, because the Moon wobbles a little.', '超过一半，因为月球会轻微晃动。'],
    ['nature', 'p', 90, 'About what percent of an iceberg is under the water?', '冰山大约有百分之多少在水面以下？', '%', '%', 'Ice is only slightly lighter than seawater.', '冰只比海水轻一点点。'],
    ['nature', 'p', 21, 'What percent of the air is oxygen?', '空气中氧气占百分之多少？', '%', '%', 'About 78 percent is nitrogen.', '氮气约占 78%。'],
    ['nature', 'p', 90, 'About what percent of the world’s ice is in Antarctica?', '全世界的冰大约有百分之多少在南极洲？', '%', '%', 'It is also the driest continent.', '它同时也是最干燥的大洲。'],
    ['body', 'p', 10, 'About what percent of people are left-handed?', '大约有百分之多少的人是左撇子？', '%', '%', 'A 2020 review of more than two million people found 10.6 percent.', '2020 年一项覆盖两百多万人的综述得出 10.6%。'],
    ['body', 'p', 51, 'What percent of your bones are in your hands and feet?', '全身的骨头有百分之多少在手和脚上？', '%', '%', '106 out of 206.', '206 块里占了 106 块。'],
    ['body', 'p', 20, 'What percent of your body’s energy does your brain use at rest?', '休息时，大脑消耗全身百分之多少的能量？', '%', '%', 'It is only about 2 percent of your weight.', '而它只占体重的约 2%。'],
    ['world', 'p', 59, 'About what percent of the world’s people live in Asia?', '全世界大约有百分之多少的人住在亚洲？', '%', '%', 'India and China alone make up about a third of the world.', '仅印度和中国就约占全球三分之一。'],
    ['nature', 'p', 95, 'What percent of a cucumber is water?', '黄瓜有百分之多少是水？', '%', '%', 'It is one of the most watery foods there is.', '它是含水量最高的食物之一。'],
    ['culture', 'p', 1, 'What percent of a Paris 2024 gold medal was gold?', '2024 年巴黎奥运会的金牌里，黄金占百分之多少？', '%', '%', 'About 6 grams out of 529. Most of it is silver.', '529 克里只有约 6 克，主要成分是银。'],

    ['people', 'p', 62, 'What percent of US adults own a pet?', '有百分之多少的美国成年人养宠物？', '%', '%', 'Pew Research Center, 2023.', '皮尤研究中心，2023 年。'],
    ['people', 'p', 97, 'What percent of US pet owners say their pet is part of the family?', '有百分之多少的美国宠物主人说宠物是家人？', '%', '%', 'Pew Research Center, 2023.', '皮尤研究中心，2023 年。'],
    ['people', 'p', 51, 'What percent of US pet owners say their pet is as much family as a human?', '有百分之多少的美国宠物主人说，宠物和人类家人一样重要？', '%', '%', 'Pew Research Center, 2023.', '皮尤研究中心，2023 年。'],
    ['people', 'p', 35, 'What percent of US adults have more than one pet?', '有百分之多少的美国成年人养了不止一只宠物？', '%', '%', 'Pew Research Center, 2023.', '皮尤研究中心，2023 年。'],
    ['people', 'p', 30, 'What percent of US adults use horoscopes, tarot or fortune tellers at least once a year?', '有百分之多少的美国成年人每年至少看一次星座、塔罗或算命？', '%', '%', 'Pew Research Center, 2024. Most said it was just for fun.', '皮尤研究中心，2024 年。多数人说只是图个乐。'],
    ['people', 'p', 27, 'What percent of US adults believe in astrology?', '有百分之多少的美国成年人相信占星？', '%', '%', 'Pew Research Center, 2024. It was 29 percent in 2017.', '皮尤研究中心，2024 年。2017 年是 29%。'],
    ['people', 'p', 48, 'What percent of Americans like or love pineapple on pizza?', '有百分之多少的美国人喜欢菠萝披萨？', '%', '%', 'YouGov, 2025. 44 percent dislike or hate it.', 'YouGov，2025 年。另有 44% 不喜欢。'],
    ['people', 'p', 57, 'What percent of Americans dislike or hate ketchup on eggs?', '有百分之多少的美国人讨厌鸡蛋配番茄酱？', '%', '%', 'YouGov, 2025. The Northeast was split down the middle.', 'YouGov，2025 年。东北部的人意见正好对半。'],
    ['people', 'p', 38, 'What percent of Americans say ghosts exist?', '有百分之多少的美国人说世上有鬼？', '%', '%', 'YouGov, 2025. Women were more likely than men to say so.', 'YouGov，2025 年。女性比男性更相信。'],
    ['people', 'p', 6, 'What percent of Americans say vampires exist?', '有百分之多少的美国人说吸血鬼存在？', '%', '%', 'YouGov, 2025. Werewolves got the same score.', 'YouGov，2025 年。狼人的得票一样。'],
    ['people', 'p', 30, 'What percent of Americans say they are afraid of snakes?', '有百分之多少的美国人说自己怕蛇？', '%', '%', 'YouGov, 2022. It came first out of about 30 fears.', 'YouGov，2022 年。在约 30 种恐惧里排第一。'],
    ['people', 'p', 23, 'What percent of Americans say they fear public speaking?', '有百分之多少的美国人说自己怕当众讲话？', '%', '%', 'YouGov, 2022. Spiders scored 24.', 'YouGov，2022 年。怕蜘蛛的是 24%。'],
    ['people', 'p', 75, 'What percent of US adults read all or part of a book in the past year?', '过去一年里，有百分之多少的美国成年人读过书（哪怕只读了一部分）？', '%', '%', 'Pew Research Center, October 2025.', '皮尤研究中心，2025 年 10 月。'],
    ['people', 'p', 46, 'What percent of US teens say they are online almost constantly?', '有百分之多少的美国青少年说自己几乎一直在上网？', '%', '%', 'Pew Research Center.', '皮尤研究中心。']
  ];
  const cards = raw.map((r, i) => ({ id: 'c' + i, t: r[0], k: r[1], a: r[2], q: [r[3], r[4]], u: [r[5], r[6]], f: [r[7], r[8]] }));

  // The first three items are the right ones. The game shuffles them.
  const top3 = [
    { q: ['Which 3 have the most moons?', '哪 3 个的卫星最多？'], f: ['Saturn 274, Jupiter 95 or more, Uranus 28 or more.', '土星 274 颗，木星 95 颗以上，天王星 28 颗以上。'], o: [['Saturn', '土星'], ['Jupiter', '木星'], ['Uranus', '天王星'], ['Neptune', '海王星'], ['Pluto', '冥王星'], ['Mars', '火星'], ['Earth', '地球'], ['Venus', '金星'], ['Mercury', '水星']] },
    { q: ['Which 3 elements make up most of your body weight?', '人体重量主要来自哪 3 种元素？'], f: ['Oxygen alone is about 65 percent, mostly as water.', '光是氧就约占 65%，大多在水里。'], o: [['Oxygen', '氧'], ['Carbon', '碳'], ['Hydrogen', '氢'], ['Nitrogen', '氮'], ['Calcium', '钙'], ['Phosphorus', '磷'], ['Potassium', '钾'], ['Iron', '铁'], ['Sodium', '钠']] },
    { q: ['Which 3 are the largest deserts, cold ones included?', '算上寒冷荒漠，哪 3 个最大？'], f: ['A desert is a place with very little rain or snow, hot or not.', '荒漠指降水极少的地方，不一定热。'], o: [['Antarctica', '南极洲'], ['The Arctic', '北极地区'], ['Sahara', '撒哈拉'], ['Gobi', '戈壁'], ['Arabian', '阿拉伯沙漠'], ['Kalahari', '卡拉哈里'], ['Great Victoria', '维多利亚大沙漠'], ['Patagonian', '巴塔哥尼亚'], ['Syrian', '叙利亚沙漠']] },
    { q: ['Which 3 are the tallest mountains above sea level?', '海拔最高的是哪 3 座山？'], f: ['All three are over 8,500 metres.', '三座都超过 8500 米。'], o: [['Everest', '珠穆朗玛峰'], ['K2', '乔戈里峰'], ['Kangchenjunga', '干城章嘉峰'], ['Makalu', '马卡鲁峰'], ['Denali', '迪纳利山'], ['Mont Blanc', '勃朗峰'], ['Fuji', '富士山'], ['Kilimanjaro', '乞力马扎罗山'], ['Elbrus', '厄尔布鲁士山']] },
    { q: ['Which 3 are the largest islands?', '面积最大的是哪 3 个岛？'], f: ['Australia is counted as a continent, not an island.', '澳大利亚算大洲，不算岛。'], o: [['Greenland', '格陵兰岛'], ['New Guinea', '新几内亚岛'], ['Borneo', '婆罗洲'], ['Madagascar', '马达加斯加'], ['Sumatra', '苏门答腊'], ['Honshu', '本州'], ['Great Britain', '大不列颠岛'], ['Iceland', '冰岛'], ['Cuba', '古巴']] },
    { q: ['Which 3 are the longest rivers?', '最长的是哪 3 条河？'], f: ['Nile, Amazon, Yangtze. People still argue about the top two.', '尼罗河、亚马孙河、长江。前两名至今仍有争论。'], o: [['Nile', '尼罗河'], ['Amazon', '亚马孙河'], ['Yangtze', '长江'], ['Congo', '刚果河'], ['Mekong', '湄公河'], ['Danube', '多瑙河'], ['Ganges', '恒河'], ['Rhine', '莱茵河'], ['Volga', '伏尔加河']] },
    { q: ['Which 3 Chinese provinces had the most people in the 2020 census?', '2020 年人口普查中，哪 3 个省人口最多？'], f: ['Guangdong had about 126 million people.', '广东约有 1.26 亿人。'], o: [['Guangdong', '广东'], ['Shandong', '山东'], ['Henan', '河南'], ['Jiangsu', '江苏'], ['Sichuan', '四川'], ['Zhejiang', '浙江'], ['Hunan', '湖南'], ['Hubei', '湖北'], ['Fujian', '福建']] },
    { q: ['Which 3 countries use the most time zones, overseas lands included?', '算上海外领土，哪 3 个国家用的时区最多？'], f: ['China uses just one, although it is wide enough for five.', '中国横跨约五个时区，却只用一个。'], o: [['France', '法国'], ['Russia', '俄罗斯'], ['United States', '美国'], ['Canada', '加拿大'], ['Brazil', '巴西'], ['Mexico', '墨西哥'], ['Indonesia', '印度尼西亚'], ['China', '中国'], ['India', '印度']] },
    { q: ['Which 3 elements are most common in the Earth’s crust?', '地壳里含量最多的是哪 3 种元素？'], f: ['Rock and sand are mostly oxygen and silicon.', '岩石和沙子主要由氧和硅组成。'], o: [['Oxygen', '氧'], ['Silicon', '硅'], ['Aluminium', '铝'], ['Iron', '铁'], ['Calcium', '钙'], ['Titanium', '钛'], ['Carbon', '碳'], ['Hydrogen', '氢'], ['Gold', '金']] },
    { q: ['Which 3 gases are most common in dry air?', '干燥空气中最多的是哪 3 种气体？'], f: ['Argon is third, at almost 1 percent. Carbon dioxide is far behind.', '氩气排第三，接近 1%，二氧化碳远远落后。'], o: [['Nitrogen', '氮气'], ['Oxygen', '氧气'], ['Argon', '氩气'], ['Carbon dioxide', '二氧化碳'], ['Neon', '氖气'], ['Helium', '氦气'], ['Methane', '甲烷'], ['Hydrogen', '氢气'], ['Ozone', '臭氧']] },
    { q: ['Which 3 lakes cover the largest area?', '面积最大的是哪 3 个湖？'], f: ['The Caspian Sea counts as a lake, and a salty one.', '里海其实是湖，而且是咸水湖。'], o: [['Caspian Sea', '里海'], ['Superior', '苏必利尔湖'], ['Victoria', '维多利亚湖'], ['Michigan', '密歇根湖'], ['Baikal', '贝加尔湖'], ['Tanganyika', '坦噶尼喀湖'], ['Great Bear', '大熊湖'], ['Titicaca', '的的喀喀湖'], ['Ontario', '安大略湖']] }
  ].map((x, i) => Object.assign({ id: 't' + i }, x));

  // Untangle. q is the real question, c the one that the faker can slip to somebody. Both are about the same thing and ask for the same kind of answer. Only one detail is different, so the answer still fits, but there is something to talk about.
  // p helps the bots answer like people.
  const yn = [
    ['Have you ever pretended not to see a message?', '你有没有假装没看到消息？', 'Have you ever pretended not to hear your phone ring?', '你有没有假装没听到电话响？', .9],
    ['Would you eat the same lunch every day for a month?', '你愿意连续一个月每天吃一样的午饭吗？', 'Would you eat the same breakfast every day for a month?', '你愿意连续一个月每天吃一样的早饭吗？', .3],
    ['Do you talk to yourself when you are alone?', '一个人的时候，你会自言自语吗？', 'Do you talk to your computer when you are alone?', '一个人的时候，你会对着电脑说话吗？', .75],
    ['Have you ever given away a present someone gave you?', '你有没有把收到的礼物转送给别人？', 'Have you ever sold a present someone gave you?', '你有没有把收到的礼物卖给别人？', .5],
    ['Can you fall asleep on a plane?', '你在飞机上睡得着吗？', 'Can you fall asleep on a bus?', '你在公交车上睡得着吗？', .55],
    ['Do you check your phone within five minutes of waking up?', '你醒来五分钟内就会看手机吗？', 'Do you check your phone in the last five minutes before you sleep?', '你睡前最后五分钟还会看手机吗？', .9],
    ['Would you eat hotpot alone in a restaurant?', '你会一个人去店里吃火锅吗？', 'Would you eat barbecue alone in a restaurant?', '你会一个人去店里吃烤肉吗？', .4],
    ['Have you ever laughed at the worst possible moment?', '你有没有在最不该笑的时候笑出来？', 'Have you ever yawned at the worst possible moment?', '你有没有在最不该打哈欠的时候打哈欠？', .85],
    ['Would you let a dog sleep on your bed?', '你愿意让狗睡在你床上吗？', 'Would you let a cat sleep on your bed?', '你愿意让猫睡在你床上吗？', .55],
    ['Have you ever claimed to have read a book you had not read?', '你有没有假装读过一本没读过的书？', 'Have you ever claimed to have seen a film you had not seen?', '你有没有假装看过一部没看过的电影？', .6]
  ].map(r => ({ k: 'yn', q: [r[0], r[1]], c: [r[2], r[3]], p: r[4] }));
  const num = [
    ['How good are you at cooking dinner?', '你做晚饭的水平有多好？', 'How good are you at baking cakes?', '你做蛋糕的水平有多好？', 5],
    ['How many hours do you sleep on a weekend night?', '周末晚上你睡几个小时？', 'How many hours do you sleep on the night before a trip?', '旅行前一晚你睡几个小时？', 7],
    ['How scared are you of cockroaches?', '你有多怕蟑螂？', 'How scared are you of spiders?', '你有多怕蜘蛛？', 7],
    ['How tidy is your desk right now?', '你的书桌现在有多整齐？', 'How tidy is your bedroom right now?', '你的卧室现在有多整齐？', 5],
    ['How good is your sense of direction?', '你的方向感有多好？', 'How good are you at reading a map?', '你看地图的水平有多好？', 6],
    ['How likely are you to be late for work or class?', '上班或上课，你有多容易迟到？', 'How likely are you to be late for dinner with friends?', '和朋友吃晚饭，你有多容易迟到？', 5],
    ['How well would you cope with a week without internet?', '一个星期没有网络，你能适应到什么程度？', 'How well would you cope with a week without your phone?', '一个星期没有手机，你能适应到什么程度？', 5],
    ['How much do you enjoy karaoke with friends?', '和朋友去唱 K，你有多喜欢？', 'How much do you enjoy a concert with friends?', '和朋友去听演唱会，你有多喜欢？', 7],
    ['How many alarms do you set for a normal morning?', '平常的早上，你会设几个闹钟？', 'How many alarms do you set for an early flight?', '要赶早班飞机的时候，你会设几个闹钟？', 3],
    ['How dramatic are you when you are hungry?', '你饿的时候有多夸张？', 'How dramatic are you when you are tired?', '你累的时候有多夸张？', 6]
  ].map(r => ({ k: 'num', q: [r[0], r[1]], c: [r[2], r[3]], p: r[4] }));
  const pt = [
    ['Who would get lost in their own neighborhood?', '谁会在自己家附近迷路？', 'Who would get lost in a shopping mall?', '谁会在商场里迷路？'],
    ['Who would last longest on a desert island?', '谁能在荒岛上坚持得最久？', 'Who would last longest on a rainy camping trip?', '下着雨露营，谁能坚持得最久？'],
    ['Who takes longest to choose from a menu?', '谁点菜最纠结？', 'Who takes longest to choose a movie for the evening?', '晚上选电影，谁最纠结？'],
    ['Who would laugh out loud in a serious meeting?', '谁会在严肃的会议上笑出声？', 'Who would laugh out loud in a quiet library?', '谁会在安静的图书馆里笑出声？'],
    ['Who would adopt ten cats?', '谁会收养十只猫？', 'Who would adopt ten dogs?', '谁会收养十只狗？'],
    ['Who would cry first at a sad movie?', '看悲伤的电影，谁会最先哭？', 'Who would cry first at a wedding?', '参加婚礼，谁会最先哭？'],
    ['Who gives the best advice about work?', '谁给的工作建议最好？', 'Who gives the best advice about love?', '谁给的恋爱建议最好？'],
    ['Who would sneak snacks into a movie theater?', '谁会偷偷带零食进电影院？', 'Who would sneak snacks into a lecture?', '谁会偷偷带零食去听讲座？'],
    ['Who says "on my way" while still in bed?', '谁会躺在床上说“我快到了”？', 'Who says "five more minutes" and needs an hour?', '谁会说“再等五分钟”，结果要一个小时？']
  ].map(r => ({ k: 'pt', q: [r[0], r[1]], c: [r[2], r[3]], p: 0 }));
  const abc = [ // both questions have the same three answers
    ['You find a banknote on the street. What do you do?', '你在路上捡到一张钞票，会怎么做？', [['Look for the owner', '找失主'], ['Keep it', '收下'], ['Buy everyone snacks', '请大家吃零食']], 'You find a banknote in a taxi. What do you do?', '你在出租车上捡到一张钞票，会怎么做？'],
    ['What is your perfect Sunday?', '你理想的星期天是？', [['Sleep', '睡觉'], ['Go out', '出门'], ['Clean the house', '打扫屋子']], 'What is your perfect first day of a long holiday?', '你理想的长假第一天是？'],
    ['Which could you give up for a year?', '哪一样你可以戒一年？', [['Tea and coffee', '茶和咖啡'], ['Sweets', '甜食'], ['Takeout', '外卖']], 'Which would you give up first to save money?', '想省钱的话，你会先戒掉哪一样？'],
    ['What is the worst thing a roommate can do?', '室友做什么最让人受不了？', [['Play loud music', '音乐开很大声'], ['Leave dirty dishes', '不洗碗'], ['Take very long showers', '洗澡洗很久']], 'What is the worst thing a guest at your home can do?', '来家里住的客人做什么最让人受不了？'],
    ['What is your midnight snack?', '半夜饿了，你会吃什么？', [['Noodles', '面条'], ['Fruit', '水果'], ['Nothing', '不吃']], 'What is your snack after a long trip home?', '坐了很久的车回到家，你会吃什么？'],
    ['Someone is wrong on the internet. What do you do?', '网上有人说错了，你会？', [['Scroll on', '划走'], ['Correct them', '纠正他'], ['Take a screenshot', '截图']], 'Someone is wrong in your family group chat. What do you do?', '家庭群里有人说错了，你会？'],
    ['Which job would you try for one day?', '你最想体验哪份工作一天？', [['Chef', '厨师'], ['Pilot', '飞行员'], ['Zookeeper', '动物园饲养员']], 'Which job did you dream of as a child?', '小时候你最想做哪份工作？']
  ].map(r => ({ k: 'abc', q: [r[0], r[1]], o: r[2], c: [r[3], r[4]], co: r[2], p: 0 }));
  const prompts = yn.concat(num, pt, abc).map((x, i) => Object.assign({ id: 'u' + i }, x));

  return { topics, cards, top3, prompts };
});
