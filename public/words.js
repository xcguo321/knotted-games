(function () {
// Words for the drawing game. Each line is a level (1 easy, 3 hard). Other names that also count come after a slash.
// To add a word, write it as english=中文 and put a ; between words.
const WORDS = `
animal|Animal|动物
1|cat/kitty/kitten=猫/小猫/猫咪;dog/puppy=狗/小狗/狗狗;fish=鱼/小鱼;bird=鸟/小鸟;snake=蛇;rabbit/bunny=兔子/小兔子/兔;pig=猪/小猪;duck=鸭子/小鸭子/鸭;snail=蜗牛;butterfly=蝴蝶;spider=蜘蛛;turtle/tortoise=乌龟/海龟;bee=蜜蜂;elephant=大象/象
2|giraffe=长颈鹿;penguin=企鹅;octopus=章鱼/八爪鱼;crab=螃蟹;shark=鲨鱼;whale=鲸鱼/鲸;owl=猫头鹰;frog=青蛙;panda=熊猫/大熊猫;crocodile/alligator=鳄鱼;hedgehog/porcupine=刺猬;bat=蝙蝠;camel=骆驼;kangaroo=袋鼠;dinosaur=恐龙;jellyfish=水母
3|peacock=孔雀;seahorse=海马;chameleon=变色龙;flamingo=火烈鸟;mosquito=蚊子;dragon=龙
food|Food|食物
1|apple=苹果;banana=香蕉;egg=鸡蛋/蛋;ice cream=冰淇淋/冰激凌/雪糕;cake/birthday cake=蛋糕/生日蛋糕;pizza=披萨/比萨;watermelon=西瓜;carrot=胡萝卜/红萝卜;mushroom=蘑菇;cherry=樱桃;corn=玉米;grapes/grape=葡萄;pineapple=菠萝/凤梨;strawberry=草莓
2|hamburger/burger=汉堡/汉堡包;noodles/ramen=面条/拉面/面;dumplings/dumpling=饺子;sushi=寿司;hot pot=火锅;bubble tea/boba/milk tea=奶茶/珍珠奶茶;popcorn=爆米花;cheese=奶酪/芝士;lollipop=棒棒糖;donut/doughnut=甜甜圈;chili pepper/chili/pepper=辣椒;fried chicken=炸鸡
3|mooncake=月饼;tofu=豆腐;barbecue/bbq/kebab=烧烤/烤串;candied hawthorn/tanghulu=糖葫芦/冰糖葫芦;zongzi/rice dumpling=粽子
thing|Thing|物品
1|umbrella=雨伞/伞;key=钥匙;clock/alarm clock=时钟/钟/闹钟;glasses=眼镜;cup/mug=杯子;book=书;chair=椅子;bed=床;scissors=剪刀;balloon=气球;candle=蜡烛;pencil=铅笔;phone/cell phone/mobile phone/smartphone=手机/电话;light bulb/bulb/lamp=灯泡/灯;ladder=梯子;toothbrush=牙刷;hat=帽子;sock/socks=袜子
2|television/tv=电视/电视机;camera=相机/照相机;backpack/bag=背包/书包;piano=钢琴;guitar=吉他;fan=风扇/电风扇/扇子;mirror=镜子;toilet=马桶/厕所;broom=扫帚/扫把;lantern=灯笼;chopsticks=筷子;teapot=茶壶;envelope/letter=信封/信;crown=皇冠/王冠;headphones=耳机;microphone=话筒/麦克风;suitcase=行李箱;fridge/refrigerator=冰箱;trash can/garbage can=垃圾桶/垃圾箱
3|remote control/remote=遥控器;washing machine=洗衣机;fire extinguisher=灭火器;vending machine=自动售货机;magnifying glass=放大镜;compass=指南针;telescope=望远镜;hourglass=沙漏;credit card=信用卡;power bank=充电宝
place|Place|地点
1|house/home=房子/家;tent=帐篷;bridge=桥;castle=城堡;island=小岛/岛
2|lighthouse=灯塔;windmill=风车;Eiffel Tower=埃菲尔铁塔/铁塔;Great Wall=长城/万里长城;pyramid=金字塔;beach=海滩/沙滩;hospital=医院;school=学校;swimming pool/pool=游泳池;Ferris wheel=摩天轮
3|Statue of Liberty=自由女神像/自由女神;airport=机场;museum=博物馆;elevator/lift=电梯;roller coaster=过山车;library=图书馆;supermarket=超市
nature|Nature|自然
1|sun=太阳;moon=月亮;star=星星;tree=树/大树;flower=花;cloud=云/云朵;rain=下雨/雨;mountain=山/大山;rainbow=彩虹;cactus=仙人掌;fire=火;leaf=树叶/叶子
2|lightning=闪电;snowflake=雪花;volcano=火山;tornado=龙卷风;waterfall=瀑布;bamboo=竹子;earth/globe=地球;sunflower=向日葵
3|desert=沙漠;black hole=黑洞;solar system=太阳系;earthquake=地震;four-leaf clover/clover=四叶草
travel|Travel|交通
1|car=汽车/车/小汽车;bicycle/bike=自行车/单车/脚踏车;boat/ship=船/小船;train=火车;airplane/plane=飞机;bus=公交车/公共汽车/巴士;rocket=火箭
2|helicopter=直升机/直升飞机;truck=卡车/货车;hot air balloon=热气球;motorcycle/motorbike=摩托车;traffic light=红绿灯/交通灯;submarine=潜水艇/潜艇;subway/metro=地铁
3|ambulance=救护车;excavator/digger=挖掘机;UFO/flying saucer=飞碟/不明飞行物;cable car=缆车;traffic jam=堵车/塞车
who|Person or body|人物和身体
1|hand=手;foot=脚;eye=眼睛;ear=耳朵;nose=鼻子;baby=宝宝/婴儿;snowman=雪人;ghost=幽灵/鬼;robot=机器人;heart=爱心/心
2|king=国王;pirate=海盗;clown=小丑;mermaid=美人鱼;ninja=忍者;witch=女巫;astronaut=宇航员/航天员;beard/moustache/mustache=胡子;skeleton=骷髅/骨架;Santa Claus/Santa=圣诞老人;angel=天使;doctor=医生;chef/cook=厨师
3|zombie=僵尸;firefighter/fireman=消防员;magician=魔术师;twins=双胞胎;detective=侦探;vampire=吸血鬼;Mona Lisa=蒙娜丽莎;Monkey King/Sun Wukong=孙悟空/美猴王
do|Action|动作
1|sleeping/sleep=睡觉;running/run=跑步/跑;swimming/swim=游泳;crying/cry=哭;singing/sing=唱歌;dancing/dance=跳舞
2|fishing=钓鱼;cooking/cook=做饭/做菜/炒菜;brushing teeth/brush teeth=刷牙;selfie/taking a selfie=自拍;climbing/climb/hiking=爬山/攀岩;haircut=理发/剪头发;shower/taking a shower=洗澡/淋浴;kiss/kissing=亲吻/亲亲/接吻;sneeze/sneezing=打喷嚏;jump rope/skipping=跳绳;yoga=瑜伽
3|hide and seek=捉迷藏;tug of war=拔河;working late/overtime=加班;daydreaming/daydream=发呆/做白日梦;snoring/snore=打呼噜/打鼾;walking the dog/dog walking=遛狗;moving house/moving=搬家;sleepwalking=梦游
fun|Fun|娱乐
1|soccer/football=足球/踢足球;basketball=篮球/打篮球;kite=风筝/放风筝;dice/die=骰子/色子;fireworks/firework=烟花/烟火/放烟花
2|chess=国际象棋/象棋/下棋;mahjong=麻将/打麻将;ping-pong/table tennis=乒乓球/打乒乓球;bowling=保龄球;skateboard/skateboarding=滑板;skiing/ski=滑雪;surfing/surf=冲浪;bow and arrow/archery=弓箭/射箭;treasure chest/treasure=宝箱/宝藏;wedding=婚礼/结婚
3|karaoke=卡拉OK/KTV/唱K;lion dance=舞狮;dragon boat=龙舟/赛龙舟;marathon=马拉松;puzzle/jigsaw=拼图;Halloween=万圣节;Chinese New Year/Lunar New Year/Spring Festival/new year=春节/过年/新年;Titanic=泰坦尼克号`;
// Traditional characters and their simplified partners, so both count.
const TRAD = '偵侦傘伞兒儿動动員员單单噴喷嚕噜國国圖图場场壺壶壽寿夢梦嬰婴孫孙學学寶宝將将屍尸島岛巖岩師师帳帐廁厕廚厨愛爱捲卷掃扫揹背時时書书條条樹树橋桥機机櫻樱殭僵氣气滅灭漢汉潛潜灘滩烏乌煙烟熱热燈灯燒烧燭烛爾尔牀床獅狮發发盜盗禮礼筆笔箏筝節节籃篮籠笼糉粽紅红結结綠绿繩绳纜缆聖圣腳脚萬万葉叶蔔卜薩萨蘆芦蘋苹蘿萝號号蝟猬蝸蜗蠟蜡術术衝冲裏里裡里襪袜視视親亲覺觉託托話话誕诞護护變变豬猪貓猫貨货賽赛車车輪轮遊游過过遙遥遠远醜丑醫医針针釣钓鉛铅鋼钢鍋锅鍾钟鏡镜鐘钟鐵铁鑰钥長长閃闪陽阳際际雙双雞鸡雲云電电靈灵頭头頸颈風风飛飞飯饭餃饺餅饼館馆馬马駝驼駱骆髏髅髮发鬍胡鬧闹魚鱼鯊鲨鯨鲸鱷鳄鳥鸟鳳凤鴨鸭鵝鹅鷹鹰麗丽麥麦麪面麵面齡龄龍龙龜龟';

// What the bots can draw. Each line of a drawing: a colour (0 ink, 1 red, 2 yellow, 3 green, 4 blue, 5 brown),
// then p for straight lines, s for a curve, o for a circle or oval, d for a dot, then points from 0 to 100.
const DOODLES = {
  sun: '2o 50 50 17|2p 50 24 50 10|2p 50 76 50 90|2p 24 50 10 50|2p 76 50 90 50|2p 31 31 21 21|2p 69 31 79 21|2p 31 69 21 79|2p 69 69 79 79|0d 44 47|0d 56 47|0s 43 55 50 60 57 55',
  house: '0p 26 48 26 82 74 82 74 48|1p 18 52 50 22 82 52|5p 44 82 44 62 56 62 56 82|4p 60 52 68 52 68 60 60 60 60 52|1p 64 34 64 22 71 22 71 40',
  tree: '5p 45 88 46 64|5p 55 88 54 64|3s 46 62 30 64 22 52 30 42 28 28 42 26 50 14 60 26 74 28 70 42 80 52 70 64 54 62|1d 40 45|1d 58 38|1d 60 54',
  cat: '0o 50 54 26 22|0p 28 42 28 20 42 33|0p 72 42 72 20 58 33|0d 40 50|0d 60 50|1p 47 58 53 58 50 61 47 58|0s 42 65 46 67 50 62 54 67 58 65|0p 32 57 12 53|0p 32 62 12 64|0p 68 57 88 53|0p 68 62 88 64',
  fish: '4s 18 50 34 32 56 32 72 50 56 68 34 68 18 50|4p 72 50 88 34 88 66 72 50|0d 32 46|4s 44 40 50 50 44 60|4s 56 40 62 50 56 60',
  flower: '2o 50 36 8|1s 45 29 40 14 50 10 60 14 55 29|1s 58 32 72 26 78 36 72 46 58 41|1s 54 44 62 56 50 62 38 56 46 44|1s 42 41 28 46 22 36 28 26 42 32|3s 50 63 51 76 50 92|3s 52 82 62 68 74 70 66 82 52 83',
  car: '1p 12 64 12 52 28 48 38 34 64 34 74 48 88 52 88 64 80 64|1p 12 64 20 64|1p 40 64 60 64|0o 30 66 8|0o 70 66 8|4p 35 47 42 39 50 39 50 47 35 47|4p 54 47 54 39 62 39 68 47 54 47',
  boat: '5p 16 62 84 62 72 78 28 78 16 62|5p 50 62 50 14|1p 53 18 78 55 53 55 53 18|2p 47 26 26 55 47 55 47 26|4s 6 88 16 82 26 88 36 82 46 88 56 82 66 88 76 82 92 88',
  umbrella: '1s 14 50 20 28 50 16 80 28 86 50|1s 14 50 23 44 32 50 41 44 50 50 59 44 68 50 77 44 86 50|5s 50 52 50 70 50 82 56 88 62 82|0p 50 15 50 8',
  snowman: '0o 50 70 20|0o 50 38 13|0p 35 26 65 26|0p 42 25 42 12 58 12 58 25|0d 45 36|0d 55 36|1p 50 40 61 43 50 45|0d 50 62|0d 50 70|0d 50 78|5p 32 64 14 52|5p 68 64 86 52',
  star: '2p 50 12 61 40 90 41 67 59 75 87 50 71 25 87 33 59 10 41 39 40 50 12',
  heart: '1s 50 84 22 60 12 40 20 22 38 20 50 36 62 20 80 22 88 40 78 60 50 84',
  moon: '2s 62 14 34 22 26 50 36 78 64 86|2s 62 14 48 32 46 50 50 70 64 86|2p 80 24 80 38|2p 73 31 87 31',
  'ice cream': '5p 32 50 50 92 68 50|5p 40 66 60 54|5p 46 79 65 60|1s 34 50 26 38 34 26 50 24 66 26 74 38 66 50 50 52 34 50|2s 38 24 36 12 50 6 64 12 62 24|1d 50 6',
  apple: '1s 50 34 36 26 22 36 22 58 36 82 50 78 64 82 78 58 78 36 64 26 50 34|5s 50 32 50 22 56 12|3s 55 24 66 12 78 16 68 26 55 24',
  key: '2o 28 50 14|2o 28 50 5|2p 43 50 88 50 88 63|2p 77 52 77 62|2p 66 52 66 59',
  glasses: '0o 28 52 16|0o 72 52 16|0s 45 50 50 45 55 50|0s 12 50 6 40 10 34|0s 88 50 94 40 90 34',
  balloon: '1s 50 12 30 20 26 42 40 60 50 64 60 60 74 42 70 20 50 12|1p 50 65 45 71 55 71 50 65|0s 50 73 45 80 55 87 50 95',
  mountain: '0p 6 80 34 30 50 58|0p 42 46 62 20 94 80 6 80|4p 25 46 31 50 36 44 42 48|4p 53 32 59 38 65 32 70 36|2o 20 18 8',
  cup: '4p 26 38 30 80 64 80 68 38|4o 47 36 21 6|4s 68 46 84 44 82 64 66 68|0s 38 25 34 18 40 12 36 5|0s 54 25 50 18 56 12 52 5',
  mushroom: '1s 14 52 22 24 50 14 78 24 86 52|1p 14 52 86 52|5s 40 54 42 70 36 86 50 88 64 86 58 70 60 54|0o 34 36 5|0o 54 28 6|0o 68 41 4',
  rainbow: '1o 50 76 42 52 50 100|2o 50 76 35 44 50 100|3o 50 76 28 36 50 100|4o 50 76 21 28 50 100',
  kite: '1p 50 8 72 34 50 64 28 34 50 8|0p 50 11 50 61|0p 31 34 69 34|4s 50 66 60 74 44 82 56 94|2p 56 70 66 66|2p 48 82 38 78',
  butterfly: '1s 48 40 30 14 12 26 22 48 48 48|1s 52 40 70 14 88 26 78 48 52 48|2s 48 52 28 54 24 74 40 78 48 62|2s 52 52 72 54 76 74 60 78 52 62|0s 50 32 50 50 50 74|0s 50 30 44 18 36 16|0s 50 30 56 18 64 16',
  lightning: '2p 56 8 30 52 48 52 40 92 72 42 54 42 68 8 56 8',
  candle: '1p 40 44 40 86 60 86 60 44 40 44|0p 50 43 50 36|2s 50 35 41 26 50 8 59 26 50 35|5p 26 88 74 88',
  bicycle: '0o 26 66 17|0o 74 66 17|1p 26 66 40 42 64 42 50 66 26 66|1p 38 36 50 66|1p 74 66 62 32|0p 54 32 66 29|0p 31 35 45 35',
  snail: '5s 10 79 30 81 60 81 82 79 89 62 82 54 75 62 72 76|1s 54 60 48 54 42 60 46 70 58 70 64 56 54 42 38 44 30 60 36 76|5p 81 53 77 42|5p 86 55 90 44|0d 83 62',
  rocket: '0s 50 8 36 28 36 68|0s 50 8 64 28 64 68|0p 36 68 64 68|4o 50 36 7|1p 34 50 20 74 34 70|1p 66 50 80 74 66 70|2s 41 72 44 86 50 95 56 86 59 72|1p 47 73 50 82 53 73',
  clock: '0o 50 50 36|0p 50 50 50 26|1p 50 50 66 59|0p 50 17 50 21|0p 83 50 79 50|0p 50 83 50 79|0p 17 50 21 50',
  ladder: '5p 34 8 34 92|5p 66 8 66 92|5p 36 24 64 24|5p 36 38 64 38|5p 36 52 64 52|5p 36 66 64 66|5p 36 80 64 80',
  eye: '0s 10 50 30 30 50 24 70 30 90 50 70 70 50 76 30 70 10 50|4o 50 50 17|0o 50 50 6|0p 24 27 18 17|0p 42 19 40 8|0p 60 19 62 8|0p 77 27 83 17',
  cactus: '3s 42 88 42 40 44 16 50 11 56 16 58 40 58 88|3s 40 64 26 62 24 50 24 36|3s 60 56 74 54 76 44 76 30|5p 28 90 72 90|1d 50 8'
};

const KINDS = {}, LIST = []; let kind = '';
for (const line of WORDS.trim().split(String.fromCharCode(10))) {
  const [a, b, c] = line.split('|'); if (c) { kind = a; KINDS[a] = [b, c]; continue; }
  for (const w of b.split(';')) { const [en, zh] = w.split('=').map(x => x.split('/')); LIST.push({ id: 'w:' + en[0], kind, lv: +a, en, zh }); }
}
const WORDPACK = { list: LIST, kinds: KINDS, trad: TRAD, doodles: DOODLES };
if (typeof module === 'object' && module.exports) module.exports = WORDPACK; else window.KNOT_WORDS = WORDPACK;
})();
