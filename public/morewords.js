// More words for the drawing game, other names that also count, and guesses that are close but not right.
// It is written like words.js. In NEAR, a guess on the right side gets the private hint "You are very close!".
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./words.js')); else root.KNOT_WORDS = make(root.KNOT_WORDS);
})(typeof self !== 'undefined' ? self : this, function (W) {
  const MORE = `
animal
1|horse/pony=马/小马;cow=牛/奶牛;sheep=羊/绵羊;mouse/rat=老鼠/耗子;monkey=猴子;lion=狮子;ant=蚂蚁;bear=熊
2|squirrel=松鼠;ladybug/ladybird=瓢虫;swan=天鹅;zebra=斑马;fox=狐狸;dolphin=海豚;lobster=龙虾;ostrich=鸵鸟;caterpillar=毛毛虫;parrot=鹦鹉
3|platypus=鸭嘴兽;sloth=树懒;unicorn=独角兽;phoenix=凤凰;anteater=食蚁兽;piranha=食人鱼
food
1|bread=面包;lemon=柠檬;orange=橙子/橘子;sandwich=三明治
2|pancake/pancakes=松饼/煎饼;french fries/fries/chips=薯条;hot dog=热狗;steak=牛排;peanut/peanuts=花生;garlic=大蒜/蒜;coconut=椰子;croissant=牛角包/可颂
3|fortune cookie=幸运饼干;stinky tofu=臭豆腐;pretzel=椒盐卷饼/椒盐脆饼;avocado=牛油果/鳄梨;soy sauce=酱油
thing
1|shoe/shoes=鞋子/鞋;spoon=勺子;table=桌子/桌;door=门;flag=旗子/国旗;ring=戒指;gift/present=礼物;computer/laptop=电脑/笔记本电脑
2|hammer=锤子/榔头;anchor=船锚/锚;wallet=钱包;vacuum cleaner/vacuum=吸尘器;watering can=洒水壶/浇水壶;trophy=奖杯;parachute=降落伞;mailbox=邮箱/信箱;calculator=计算器;stapler=订书机;thermometer=温度计/体温计;hammock=吊床;necklace=项链
3|stethoscope=听诊器;typewriter=打字机;escalator=扶梯/自动扶梯/手扶电梯;microscope=显微镜;metronome=节拍器;boomerang=回旋镖/回力镖;security camera=监控/摄像头
place
2|farm=农场;zoo=动物园;bank=银行;gas station/petrol station=加油站;playground=游乐场;movie theater/cinema=电影院;restaurant=餐厅/饭店/餐馆;church=教堂
3|Taj Mahal=泰姬陵;Leaning Tower of Pisa/Leaning Tower=比萨斜塔/斜塔;Stonehenge=巨石阵;haunted house=鬼屋;greenhouse=温室;space station=空间站;crossroads/intersection=十字路口
nature
1|river=河/小河/河流;grass=草/小草
2|iceberg=冰山;shooting star/falling star=流星;cave=山洞/洞穴
3|quicksand=流沙;avalanche=雪崩;coral reef/coral=珊瑚/珊瑚礁;eclipse/solar eclipse=日食;northern lights/aurora=极光;tsunami=海啸;mirage=海市蜃楼
travel
1|taxi/cab=出租车/的士
2|tractor=拖拉机;scooter=滑板车/踏板车;sailboat=帆船;spaceship=宇宙飞船/飞船
who
1|tooth/teeth=牙齿/牙;mouth/lips=嘴巴/嘴/嘴唇
2|police officer/policeman/police=警察;nurse=护士;queen=女王/王后;cowboy=牛仔;alien=外星人;wizard=巫师/魔法师;princess=公主;dentist=牙医;farmer=农民;mummy=木乃伊
3|conductor=指挥家/指挥;bodyguard=保镖;Cupid=丘比特;Medusa=美杜莎;werewolf=狼人
do
2|juggling/juggle=杂耍/抛球;camping=露营;hugging/hug=拥抱/抱抱;knitting=织毛衣/编织;reading/read=看书/读书;painting/paint=画画;boxing=拳击;tug of war=拔河
3|bungee jumping/bungee=蹦极;sleepwalking=梦游;hiccups/hiccup=打嗝;daydreaming/daydream=做白日梦/白日梦;proposing/proposal=求婚;whispering/whisper=说悄悄话/悄悄话;snoring/snore=打呼噜/打鼾;parkour=跑酷
fun
1|swing=秋千
2|arcade machine/arcade=街机/游戏机;roller skates/roller skating=溜冰鞋/轮滑;carousel/merry-go-round=旋转木马;puppet=木偶;magic wand/wand=魔法棒/魔杖;concert=演唱会/音乐会
3|escape room=密室逃脱;tic-tac-toe/noughts and crosses=井字棋;surprise party=惊喜派对;scavenger hunt=寻宝游戏;April Fools=愚人节;Mid-Autumn Festival=中秋节`;

  // Other names that are just as right.
  const ALSO = 'cherry=车厘子;cup=马克杯;headphones=earphones/headset;trash can=trash/rubbish bin/dustbin;washing machine=washer;vending machine=自动贩卖机/贩卖机;airport=飞机场;flower=花朵;fire=flame/火焰;lightning=lightning bolt;tornado=twister;astronaut=spaceman/太空人;mermaid=人鱼;beach=海边;kite=纸鸢;tortoise=龟;rocket=rocket ship;ghost=鬼魂;robot=机械人';

  const NEAR = `
dog=wolf/狼;fish=goldfish/tuna/salmon/金鱼;bird=sparrow/pigeon/麻雀/鸽子;snake=worm/eel/虫子/蚯蚓;rabbit=hare/野兔;pig=boar/hog/野猪;duck=goose/swan/鹅/天鹅;snail=slug/鼻涕虫;butterfly=moth/飞蛾/蛾子;spider=tarantula;bee=wasp/hornet/bumblebee/马蜂/黄蜂;elephant=mammoth/猛犸/猛犸象;giraffe=deer/鹿;penguin=puffin;octopus=squid/鱿鱼/乌贼;crab=lobster/shrimp/龙虾/虾;shark=whale/dolphin/鲸鱼/海豚;whale=shark/dolphin/orca/鲨鱼/海豚/虎鲸;owl=eagle/hawk/老鹰/鹰;frog=toad/tadpole/蟾蜍/癞蛤蟆;panda=bear/polar bear/熊/北极熊;crocodile=lizard/蜥蜴;bat=vampire/吸血鬼;camel=llama/alpaca/羊驼;kangaroo=wallaby/koala/考拉;dinosaur=t rex/godzilla/霸王龙/哥斯拉;jellyfish=squid/octopus/章鱼;peacock=turkey/pheasant/火鸡;seahorse=sea dragon/海龙;chameleon=lizard/gecko/iguana/蜥蜴/壁虎;flamingo=crane/stork/ostrich/鹤/仙鹤/鸵鸟;mosquito=fly/gnat/苍蝇;dragon=dinosaur/恐龙
apple=pear/tomato/梨/西红柿/番茄;banana=plantain;egg=easter egg/fried egg/彩蛋/煎蛋;ice cream=popsicle/gelato/冰棍/冰棒/圣代;cake=cupcake/pie/纸杯蛋糕/派;pizza=pie/饼;watermelon=melon/哈密瓜/瓜;carrot=radish/turnip/萝卜;mushroom=fungus/toadstool/香菇;cherry=berry/cranberry;corn=wheat/小麦;grapes=berries/blueberries/蓝莓;pineapple=pinecone/durian/榴莲;strawberry=raspberry/树莓/覆盆子;hamburger=sandwich/三明治;noodles=spaghetti/pasta/意面/意大利面/米粉;dumplings=wonton/gyoza/馄饨/云吞/包子;sushi=rice ball/onigiri/饭团;hot pot=soup/stew/麻辣烫/汤;bubble tea=tea/milkshake/coffee/茶/咖啡;popcorn=corn/玉米;cheese=butter/黄油;lollipop=candy/糖/糖果;donut=bagel/贝果;chili pepper=bell pepper/青椒/甜椒;fried chicken=chicken/drumstick/鸡/鸡腿/烤鸡;mooncake=cookie/饼干;tofu=豆干;barbecue=grill/steak/烤肉;candied hawthorn=skewer/糖果
umbrella=parasol/阳伞/太阳伞;key=lock/锁;clock=watch/手表;glasses=sunglasses/goggles/墨镜/太阳镜;cup=glass/bottle/玻璃杯/瓶子;book=notebook/magazine/笔记本/杂志;chair=stool/bench/sofa/凳子/沙发;bed=sofa/couch/沙发;scissors=knife/pliers/钳子;balloon=hot air balloon/热气球;candle=torch/火把;pencil=pen/crayon/钢笔/蜡笔/圆珠笔;phone=tablet/ipad/平板;light bulb=flashlight/手电筒;ladder=stairs/楼梯;toothbrush=toothpaste/hairbrush/牙膏/刷子;hat=cap/helmet/头盔;sock=shoe/stocking/鞋/袜裤;television=computer/monitor/电脑/显示器;camera=webcam/video camera/摄像机/摄像头;backpack=suitcase/purse/handbag/行李箱/手提包;piano=keyboard/organ/电子琴/键盘;guitar=violin/ukulele/bass/小提琴/尤克里里;fan=air conditioner/空调;mirror=window/窗户;toilet=bathroom/sink/洗手间/卫生间;broom=mop/拖把;lantern=lamp/light/灯;chopsticks=fork/spoon/叉子/勺子;teapot=kettle/水壶;envelope=email/postcard/明信片/邮件;crown=tiara/hat/头冠;headphones=earbuds/耳塞;microphone=speaker/音箱/喇叭;suitcase=backpack/briefcase/背包/公文包;fridge=freezer/冰柜/柜子;trash can=bucket/recycling bin/桶;remote control=controller/gamepad/手柄;washing machine=dryer/dishwasher/烘干机/洗碗机;fire extinguisher=fire hydrant/消防栓;vending machine=atm/取款机;magnifying glass=microscope/显微镜;compass=clock/watch/钟;telescope=binoculars/microscope/显微镜;hourglass=timer/计时器;credit card=debit card/id card/银行卡/身份证;power bank=battery/charger/电池/充电器
house=barn/cabin/小木屋;tent=teepee/yurt/蒙古包;bridge=tunnel/arch/隧道;castle=palace/tower/fortress/宫殿/塔;island=beach/沙滩;lighthouse=tower/塔;windmill=wind turbine/turbine/风力发电机;Eiffel Tower=tower/paris/tokyo tower/巴黎/塔/东京塔;Great Wall=wall/墙/城墙;pyramid=triangle/egypt/三角形/埃及;beach=sea/ocean/island/大海/海;hospital=clinic/诊所;school=classroom/university/教室/大学;swimming pool=lake/pond/湖/池塘;Ferris wheel=carousel/wheel/旋转木马;Statue of Liberty=statue/new york/雕像/纽约;airport=airplane/runway/飞机/跑道;museum=gallery/art gallery/美术馆/画廊;elevator=escalator/stairs/扶梯/楼梯;roller coaster=ferris wheel/摩天轮;library=bookstore/bookshelf/书店/书架;supermarket=grocery store/market/shop/商店/便利店
sun=sunrise/sunset/日出/日落;moon=crescent/half moon/月牙;star=starfish/shooting star/海星/流星;tree=bush/forest/森林/树林;flower=rose/tulip/玫瑰/郁金香;cloud=fog/smoke/雾/烟;rain=storm/snow/暴雨/下雪;mountain=hill/volcano/火山/山坡;cactus=succulent/aloe/多肉/芦荟;fire=campfire/bonfire/篝火;leaf=plant/草;lightning=thunder/storm/打雷/雷;snowflake=snow/雪;volcano=lava/mountain/岩浆/山;tornado=hurricane/storm/台风/飓风;waterfall=river/fountain/喷泉/河;bamboo=sugarcane/竹林/甘蔗;earth=planet/world map/星球/行星;sunflower=daisy/flower/雏菊/花;desert=beach/sand/沙滩/沙子;black hole=galaxy/hole/银河/洞;solar system=galaxy/planets/银河系/宇宙/行星;earthquake=landslide/山体滑坡;four-leaf clover=shamrock/三叶草
car=taxi/truck/出租车/卡车/跑车;bicycle=motorcycle/scooter/摩托车/三轮车;boat=sailboat/yacht/canoe/帆船/游艇;train=subway/tram/地铁/高铁;airplane=helicopter/jet/直升机;bus=van/truck/校车/面包车;rocket=missile/spaceship/导弹/飞船;helicopter=drone/airplane/无人机/飞机;truck=van/car/面包车/汽车;hot air balloon=balloon/parachute/气球/降落伞;motorcycle=bicycle/scooter/自行车/电动车;traffic light=street light/路灯;submarine=boat/ship/船;subway=train/火车;ambulance=fire truck/police car/消防车/警车;excavator=crane/bulldozer/吊车/推土机;UFO=spaceship/alien/外星人/飞船;cable car=ski lift;traffic jam=traffic/parking lot/停车场
hand=glove/finger/arm/手套/手指/胳膊;foot=shoe/leg/toe/鞋/腿;eye=eyebrow/眉毛;ear=earring/耳环;nose=face/脸;baby=child/kid/小孩/孩子;ghost=monster/spirit/怪物;robot=android/transformer/变形金刚;heart=love/爱;king=queen/prince/皇帝/女王/王子;pirate=captain/sailor/船长/水手;clown=joker/circus/马戏团;ninja=samurai/武士/刺客;witch=wizard/巫师/魔法师;astronaut=alien/外星人;beard=goatee/hair/头发;skeleton=skull/bones/bone/骨头/骷髅头;Santa Claus=christmas/elf/圣诞节;angel=fairy/cupid/仙女/丘比特;doctor=nurse/dentist/护士/牙医;chef=baker/waiter/面包师/服务员;zombie=mummy/monster/木乃伊/怪物;firefighter=police/policeman/警察;magician=wizard/witch/巫师;twins=brothers/sisters/siblings/兄弟/姐妹;detective=spy/police/间谍/警察;vampire=dracula/bat/蝙蝠/德古拉;Mona Lisa=painting/da vinci/油画/达芬奇;Monkey King=monkey/猴子/猴
sleeping=dreaming/nap/bed/做梦/床;running=jogging/walking/慢跑/走路;swimming=diving/潜水/跳水;crying=sad/tears/眼泪/伤心;singing=talking/karaoke/说话;dancing=ballet/芭蕾;fishing=fish/fishing rod/鱼竿/鱼;cooking=eating/吃饭;brushing teeth=teeth/toothbrush/牙齿/牙刷;selfie=photo/picture/照片/拍照;haircut=barber/hair salon/理发店/理发师;shower=bath/泡澡/浴缸;kiss=hug/love/拥抱/抱抱;sneeze=cough/cold/咳嗽/感冒;jump rope=rope/jumping/绳子;yoga=meditation/stretching/冥想/打坐
soccer=rugby/橄榄球;basketball=volleyball/排球;fireworks=firecrackers/鞭炮;chess=checkers/跳棋;ping-pong=tennis/badminton/网球/羽毛球;skateboard=snowboard/scooter/滑板车;skiing=snowboarding/skating/滑冰;surfing=sailing/帆船;bow and arrow=arrow/crossbow/箭;treasure chest=box/箱子;wedding=proposal/bride/求婚/新娘;karaoke=singing/concert/唱歌/演唱会;lion dance=dragon dance/舞龙;dragon boat=rowing/划船;marathon=running/race/跑步/赛跑;puzzle=lego/积木;Chinese New Year=christmas/圣诞节;Titanic=ship/iceberg/船/冰山
horse=donkey/zebra/驴/斑马;cow=bull/buffalo/水牛;sheep=goat/lamb/山羊;monkey=gorilla/ape/猩猩;lion=tiger/老虎;bear=panda/熊猫;zebra=horse/马;fox=wolf/狼;dolphin=whale/shark/鲸鱼/鲨鱼;lobster=crab/shrimp/螃蟹/虾;swan=goose/duck/鹅/鸭子;alien=ufo/飞碟;wizard=witch/magician/女巫/魔术师;queen=princess/king/公主/国王;princess=queen/女王;spoon=fork/ladle/叉子;ring=bracelet/手镯;necklace=bracelet/手链;escalator=elevator/stairs/电梯/楼梯;microscope=telescope/望远镜;spaceship=rocket/ufo/火箭/飞碟;sailboat=boat/ship/船;tooth=dentist/牙医;werewolf=wolf/狼;unicorn=horse/pony/马;phoenix=bird/peacock/鸟/孔雀;avalanche=landslide/snow/雪;eclipse=moon/sun/月亮/太阳;tsunami=wave/海浪;snoring=sleeping/睡觉;concert=singer/歌手;Mid-Autumn Festival=mooncake/月饼`;

  // More drawings the bots know, so they can also draw medium and hard words.
  const DOODLES = {
    penguin: '0o 50 52 25 34|0o 50 60 15 24|0d 43 32|0d 57 32|2p 45 40 55 40 50 47 45 40|0s 26 46 16 62 25 72|0s 74 46 84 62 75 72|2s 41 86 33 92 47 92 44 86|2s 56 86 53 92 67 92 59 86',
    crown: '2p 18 76 18 36 34 56 50 26 66 56 82 36 82 76 18 76|1o 50 66 5|4o 32 67 4|4o 68 67 4|1d 18 31|1d 50 20|1d 82 31',
    envelope: '0p 14 28 86 28 86 74 14 74 14 28|0p 14 28 50 55 86 28|0p 14 74 40 48|0p 86 74 60 48|1s 50 68 42 61 45 56 50 60 55 56 58 61 50 68',
    television: '0p 14 30 86 30 86 78 14 78 14 30|4p 20 36 68 36 68 72 20 72 20 36|0d 77 44|0d 77 54|0p 36 14 50 30 64 12|0p 28 78 24 90|0p 72 78 76 90',
    lighthouse: '0p 38 88 43 36 57 36 62 88 38 88|1p 42 50 58 50|1p 40 66 60 66|0p 42 36 42 25 58 25 58 36|1p 38 25 50 13 62 25 38 25|2p 63 28 90 18|2p 63 32 90 40|4s 8 93 22 89 36 94 52 89 68 94 90 89',
    volcano: '5p 8 88 37 38 63 38 92 88 8 88|1s 37 38 44 52 50 42 56 58 63 38|1s 46 34 40 20 28 18|1s 50 32 51 18 48 8|1s 55 34 62 20 74 16',
    sunflower: '5o 50 34 11|2s 45 23 42 12 50 4 58 12 55 23|2s 58 26 68 14 78 18 74 28 62 31|2s 62 36 76 34 80 42 70 47 59 42|2s 42 26 32 14 22 18 26 28 38 31|2s 38 36 24 34 20 42 30 47 41 42|2s 44 44 40 56 48 62 51 46|2s 56 44 62 56 53 62 50 46|3s 50 62 51 76 50 94|3s 51 82 64 68 78 70 66 82 52 86|3s 50 78 36 64 22 68 36 80 50 83',
    hamburger: '5s 16 46 22 24 50 15 78 24 84 46|5p 16 46 84 46|3s 12 53 24 50 34 57 44 50 54 57 64 50 76 57 88 52|5p 17 63 83 63 83 69 17 69 17 63|5s 17 75 24 88 76 88 83 75|5p 17 75 83 75|2d 38 30|2d 52 25|2d 65 32',
    lollipop: '1o 50 34 23|1s 50 34 57 32 57 42 44 45 37 32 48 19 63 24 67 40|0p 50 57 50 94',
    'hot air balloon': '1s 45 66 22 46 20 22 50 7 80 22 78 46 55 66|2s 50 8 38 22 39 46 47 65|2s 50 8 62 22 61 46 53 65|0p 44 66 44 78|0p 56 66 56 78|5p 41 78 59 78 57 92 43 92 41 78',
    'traffic light': '0p 35 8 65 8 65 70 35 70 35 8|1o 50 20 8|2o 50 39 8|3o 50 58 8|0p 46 70 46 94|0p 54 70 54 94',
    submarine: '2s 16 58 26 42 74 42 88 58 74 74 26 74 16 58|2p 40 43 42 28 58 28 60 43|0p 52 28 52 13 62 13|4o 34 58 6|4o 52 58 6|4o 70 58 6|0p 16 58 7 48|0p 16 58 7 68',
    windmill: '5p 36 92 43 44 57 44 64 92 36 92|1s 43 44 50 30 57 44|0p 50 42 20 22 28 12 50 42|0p 50 42 70 12 80 20 50 42|0p 50 42 80 62 72 72 50 42|0p 50 42 30 72 20 64 50 42|0p 45 92 45 78 55 78 55 92',
    snowflake: '4p 50 10 50 90|4p 15 30 85 70|4p 85 30 15 70|4p 42 16 50 26 58 16|4p 42 84 50 74 58 84|4p 17 42 29 38 26 26|4p 83 58 71 62 74 74|4p 83 42 71 38 74 26|4p 17 58 29 62 26 74',
    camera: '0p 12 32 34 32 40 20 60 20 66 32 88 32 88 80 12 80 12 32|0o 50 56 18|4o 50 56 10|0p 72 41 81 41|1d 21 41',
    owl: '5o 50 54 27 33|0o 39 42 10|0o 61 42 10|0d 39 42|0d 61 42|2p 46 50 54 50 50 58 46 50|5p 27 32 28 14 42 24|5p 73 32 72 14 58 24|5s 38 70 44 75 50 70 56 75 62 70|2p 41 87 38 93|2p 59 87 62 93',
    frog: '3s 20 60 24 44 50 40 76 44 80 60 70 78 30 78 20 60|3o 33 34 10|3o 67 34 10|0d 33 34|0d 67 34|0s 32 60 41 68 50 70 59 68 68 60|3s 24 70 10 82 20 90 34 80|3s 76 70 90 82 80 90 66 80',
    hourglass: '5p 26 10 74 10|5p 26 90 74 90|0s 31 10 33 32 48 50 33 68 31 90|0s 69 10 67 32 52 50 67 68 69 90|2p 37 32 63 32 50 48 37 32|2p 50 50 50 74|2s 34 89 42 78 50 73 58 78 66 89',
    'magnifying glass': '0o 42 40 27|4s 28 36 32 27 42 23|5p 60 61 86 88|5p 64 57 90 84|5p 86 88 90 84',
    compass: '0o 50 50 38|0o 50 50 32|1p 50 24 44 50 56 50 50 24|4p 50 76 44 50 56 50 50 76|0p 50 18 50 22|0p 82 50 78 50|0p 50 82 50 78|0p 18 50 22 50',
    'four-leaf clover': '3s 50 48 34 36 34 20 44 18 50 27 56 18 66 20 66 36 50 48|3s 50 48 64 32 80 34 82 44 73 50 82 56 80 66 64 64 50 48|3s 50 48 36 32 20 34 18 44 27 50 18 56 20 66 36 64 50 48|3s 50 48 36 62 36 76 45 78 50 69 55 78 64 76 64 62 50 48|3s 54 56 64 78 80 92',
    UFO: '0s 10 54 28 43 72 43 90 54 72 66 28 66 10 54|4s 31 44 34 27 50 21 66 27 69 44|2d 25 55|2d 42 59|2d 58 59|2d 75 55|2p 34 67 22 93|2p 66 67 78 93',
    'roller coaster': '1s 5 76 16 34 27 22 38 60 48 74 60 60 60 38 70 28 80 42 74 66 95 76|5p 16 36 16 90|5p 27 24 27 90|5p 38 60 38 90|5p 80 44 80 90|4p 20 24 30 14 36 21 26 31 20 24',
    'credit card': '4p 8 26 92 26 92 76 8 76 8 26|0p 8 36 92 36|0p 8 43 92 43|2p 16 52 32 52 32 63 16 63 16 52|0p 40 66 50 66|0p 56 66 66 66|0p 72 66 84 66',
    'solar system': '2o 14 50 13|0o 14 50 27 24 75 125|0o 14 50 46 36 75 125|0o 14 50 66 46 75 125|4o 38 38 4|1o 57 62 5|5o 77 40 7|5s 64 45 78 39 92 35',
    'washing machine': '0p 18 8 82 8 82 92 18 92 18 8|0p 18 24 82 24|0d 28 16|0d 37 16|4p 60 12 75 12 75 20 60 20 60 12|0o 50 58 25|4o 50 58 19|4s 32 60 41 53 50 62 59 53 68 60',
    telescope: '5p 16 54 64 22 75 38 27 70 16 54|0p 64 22 71 16 85 36 75 38|0p 47 57 28 93|0p 47 57 49 93|0p 47 57 70 93|2p 88 6 90 13 97 13 92 18 94 25 88 21 82 25 84 18 79 13 86 13 88 6',
    boomerang: '5s 16 82 34 42 44 22 54 16 62 26 86 68 80 78 70 74 52 46 46 48 32 86 22 90 16 82|1p 38 36 49 42|1p 65 34 55 41',
    mooncake: '5o 50 50 33|5o 50 50 25|1o 50 50 8|5s 36 34 45 40 36 47|5s 64 34 55 40 64 47|5s 36 66 45 60 36 53|5s 64 66 55 60 64 53',
    'tic-tac-toe': '0p 38 12 38 88|0p 62 12 62 88|0p 12 38 88 38|0p 12 62 88 62|1p 18 18 32 32|1p 32 18 18 32|4o 50 50 8|1p 68 68 82 82|1p 82 68 68 82|4o 75 25 8'
  };

  const by = {}, cut = s => s.split('=').map(x => x.split('/')), han = c => c >= '一' && c <= '龥', rows = s => s.trim().split(String.fromCharCode(10)); let kind = '';
  W.list.forEach(w => { by[w.en[0]] = w; });
  for (const l of rows(MORE)) { const [a, b] = l.split('|'); if (!b) { kind = a; continue; } for (const x of b.split(';')) { const [en, zh] = cut(x), w = { id: 'w:' + en[0], kind, lv: +a, en, zh }; if (by[en[0]]) continue; by[en[0]] = w; W.list.push(w); } }
  for (const x of ALSO.split(';')) { const [[n], l] = cut(x), w = by[n]; if (w) l.forEach(v => { const to = [...v].some(han) ? w.zh : w.en; if (!to.includes(v)) to.push(v); }); }
  for (const l of rows(NEAR)) for (const x of l.split(';')) { const [[n], c] = cut(x); if (by[n]) by[n].near = c; }
  Object.assign(W.doodles, DOODLES); return W;
});
