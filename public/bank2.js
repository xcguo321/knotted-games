// More to play with, written for this collection: extra questions for Hidden Ranks, extra cards for Plot Twist, the tasks of Spy Survey and the prompts of Punchline Duel.
// One entry on every line. A bar separates the parts, and a wave separates the choices inside a part.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(); else root.KNOT_BANK2 = make();
})(typeof self !== 'undefined' ? self : this, function () {

  // Hidden Ranks: topic, then question, low end and high end, first in Chinese and then in English. They follow the first hundred.
  const ranks = `
C01|半夜你偷偷打开主人家的冰箱，看到了什么？|默默关上|我要搬进来住|You raid the host’s fridge at midnight. What do you find?|Close it quietly|I’m moving in
C01|有人提议玩一个谁都没听过的游戏。游戏叫什么？|一听名字就想溜|再来一局|Someone suggests a game nobody has ever heard of. What is it called?|I’m out already|One more round, please
C01|拍照区只剩一件道具了。你拿着什么合影？|拍了也没人看|洗出来挂墙上|There’s one prop left at the photo booth. What do you pose with?|Nobody will look at it|This goes on the wall
C01|最后一小时由你放歌，第一首放什么？|舞池瞬间清空|邻居也来跳|You’re in charge of the music for the last hour. What do you play first?|The dance floor empties|The neighbors join in
C02|你带了自己做的菜来分享。做的是什么？|原样端回家|盘子都舔干净了|You bring homemade food to share. What did you make?|I take it all home again|They lick the plate clean
C02|冰淇淋店出了新口味。是什么味？|简直是对冰淇淋的犯罪|赶紧给我来两个|An ice cream shop launches a new flavor. What is it?|A crime against ice cream|Two scoops, right now
C02|这辈子只能留一种酱料。你留哪一种？|中午就后悔了|直接喝都行|You can keep only one sauce for the rest of your life. Which one?|Regret by lunchtime|I could drink it
C02|外婆说你瘦了，往你碗里夹了什么？|垫垫肚子而已|得滚着回家|Grandma says you look thin. What does she put on your plate?|Just a little snack|I’ll have to roll home
C03|你一头撞上玻璃门。谁看见了？|还好没人在意|我要改名换姓|You walk right into a glass door. Who saw it?|Nobody who matters|I’m changing my name
C03|老师当众念出了你传的小纸条。上面写了什么？|其实挺无聊的|剩下的课我上网课|The teacher reads your secret note out loud. What does it say?|Pretty boring, really|I’m finishing school online
C03|你挥手打招呼，才发现人家不是在跟你挥手。你顺势装作在干什么？|谁都没骗过|影帝级表演|You wave back, but they weren’t waving at you. What do you pretend to be doing?|Fooled no one|Give me the acting award
C03|安静的会议上，你的肚子突然叫了。大家以为是什么声音？|几乎听不见|全员疏散|Your stomach growls in a silent meeting. What do people think it was?|You could barely hear it|Everyone evacuates
C04|朋友给你起了个什么外号？|求你别再叫了|印在名片上都行|What nickname do your friends give you?|Please never say it again|I’d put it on a business card
C04|朋友想借一样东西，就用一晚。借什么？|送你都行|想都别想|A friend wants to borrow something for one night. What is it?|You can keep it|Don’t even think about it
C04|不管遇到什么事，朋友总给你同一条建议。是什么？|越听越糟|次次管用|Your friend has the same advice for every problem. What is it?|It only makes things worse|It works every time
C04|你和朋友决定弄个同款。什么东西？|藏起来就行|我妈立刻打电话来|You and a friend get matching ones. Matching what?|Easy to hide|My mother calls right away
C05|约会对象想给你看自己的收藏。收藏的是什么？|突然想起明天要早起|我们什么时候见家长|Your date wants to show you their collection. What do they collect?|I just remembered an early meeting|When do I meet the family?
C05|给孙辈编一个你们相识的故事。怎么认识的？|一句话就讲完了|电影公司来买版权|Make up a story for the grandkids. How did you two meet?|Told in one sentence|They buy the film rights
C05|对象以为没人看见的时候，在做什么？|假装没看到|又心动了一次|What does your partner do when they think nobody is looking?|I saw nothing|I fall in love again
C05|你准备了纪念日惊喜，结果哪里出了岔子？|根本没人发现|消防队都来了|You planned an anniversary surprise. What goes wrong?|Nobody even notices|The fire department shows up
C06|电梯里只有你和大老板，你做了什么？|盯着楼层数字看|到十楼就升职了|You’re alone in the elevator with the CEO. What do you do?|Stare at the floor numbers|Promoted by the tenth floor
C06|你放在公司冰箱里的午饭被人偷吃了。带的是什么？|其实松了口气|我要报警|Someone ate your lunch from the office fridge. What was it?|Honestly, what a relief|I’m calling the police
C06|考试前你在房门上贴了张字条。写了什么？|大家照样推门进来|没人敢喘气|You tape a note to your door before the exam. What does it say?|They walk right in|Nobody dares to breathe
C06|视频会议的滤镜关不掉了。你现在是什么样子？|比平时还好看|会开不下去了|Your video call filter won’t turn off. What do you look like?|Better than usual|The meeting is over
C07|你在国外迷路，只能靠比划问路。你在找什么？|一看就懂|围了一圈人帮着猜|You’re lost abroad and can only use gestures. What are you looking for?|They get it at once|A crowd gathers to guess
C07|出门旅行，有样东西你非带不可。是什么？|塞进口袋就行|得给它也买张机票|There’s one thing you never travel without. What is it?|It fits in a pocket|It needs its own seat
C07|大巴抛锚了，司机用什么办法哄大家开心？|大家决定走路|整趟旅行最精彩的部分|The bus breaks down. What does the driver do to cheer everyone up?|We decide to walk|The best part of the trip
C07|爬到山顶，你喊了一句什么？|只有回声理我|整个山谷都在回应|You reach the top of the mountain. What do you shout?|Only the echo answers|The whole valley shouts back
C08|一只浣熊闯进你家厨房，拿走了什么？|求之不得|我追了它两条街|A raccoon breaks into your kitchen. What does it take?|Please, take it|I chase it for two blocks
C08|让一种动物给你理发。你选谁？|戴帽子戴到开春|下次还找它|An animal is cutting your hair today. Which one?|I’ll wear a hat until spring|I’d book again
C08|你家鹦鹉一整天都在重复一句话。哪一句？|听着听着就习惯了|这个家待不下去了|Your parrot repeats one sentence all day long. Which one?|You get used to it|I can’t live here anymore
C08|有只动物要竞选市长。是什么动物？|连它妈都不投|高票当选|An animal is running for mayor. Which one?|Not even its mother votes for it|A landslide win
C09|你往时间胶囊里放了什么，留给一百年后的人？|他们转手就扔|专门为它建座博物馆|What do you put in a time capsule for people in a hundred years?|They throw it out|It gets its own museum
C09|哪样现代人的日常本领，能让五百年前的人佩服？|他们家小孩也会|当场拥我为王|Which everyday skill of ours would impress people from 500 years ago?|Their kids can do it too|They crown me on the spot
C09|哪个老习惯应该重新流行起来？|过时是有原因的|我今晚就开始|Which old-fashioned habit should come back?|It’s gone for a reason|I’m starting tonight
C09|一位历史名人开了家餐馆。是谁？|我还是在家吃吧|订位排到几年后|A famous person from history opens a restaurant. Who is it?|I’ll eat at home|Booked out for years
C10|地心引力休息一小时。你包里飘出了什么？|飘走就飘走吧|我跳起来去抓|Gravity takes an hour off. What floats out of your bag?|I let it go|I jump after it
C10|你和家里一件东西互换一天人生。换哪一件？|度日如年|不想换回来了|You trade lives with a household object for a day. Which one?|The longest day of my life|I’m not trading back
C10|月球上开了第一家店。卖什么？|一周就倒闭|坐火箭去都值|The first shop opens on the Moon. What does it sell?|Closed within a week|Worth the rocket ticket
C10|今天下的不是雨。天上掉下来的是什么？|打把伞就行|赶紧搬进地下室|Today it isn’t raining water. What falls from the sky?|An umbrella is enough|Move to the basement
`;

  // What the bots say in Hidden Ranks: five answers for a question, from the low end to the high end. With bots at the table, only these questions come up.
  const hints = `
HR001|a bag of ice~一袋冰块|two bags of chips~两包薯片|a bottle of red wine~一瓶红酒|a homemade lasagna~自己烤的千层面|a roast duck and a live band~一只烤鸭，外加一支乐队
HR007|my goldfish is lonely~我家金鱼太孤单|I have to water my plants~我得回去浇花|I have an early flight~明天一早的飞机|my babysitter just quit~保姆突然不干了|my kitchen is on fire~我家厨房着火了
HR010|one lost sock~一只袜子|a tower of pizza boxes~一堆披萨盒|a big wine stain on the rug~地毯上一大片红酒渍|a hole in the wall~墙上一个大洞|a horse~一匹马
HR013|plain oatmeal~白粥|a green salad~蔬菜沙拉|a cheese sandwich~芝士三明治|fried chicken~炸鸡|spicy hot pot~麻辣火锅
HR015|sushi~寿司|a turkey sandwich~火鸡三明治|a pepperoni pizza~腊肠披萨|garlic fish soup~蒜香鱼汤|stinky tofu~臭豆腐
HR017|a small omelet~一小份蛋卷|a fish fillet~煎鱼排|a burger~汉堡|barbecue ribs~烤肋排|spicy crawfish~麻辣小龙虾
HR021|a pen click~按了下圆珠笔|a cough~咳嗽一声|my stomach growling~肚子咕咕叫|one enormous hiccup~打了个大响嗝|my ringtone, a love song~手机铃声唱起情歌
HR025|a paper cup~一个纸杯|a light bulb~一个灯泡|the coffee machine~咖啡机|the big TV~大电视|Grandpa’s antique vase~爷爷的古董花瓶
HR026|two different black socks~两只不一样的黑袜子|my shirt inside out~衣服穿反了|two different shoes~两只不同的鞋|my pajama pants~睡裤|a wedding dress~一件婚纱
HR031|holds the door~帮忙扶着门|packs one box~打包了一个箱子|borrows a cart~借来一辆推车|drives the truck~开卡车帮我搬|carries the fridge alone~一个人扛冰箱
HR035|used toothpicks~二手牙签|knitted hats for fish~给鱼织的帽子|homemade candles~手工蜡烛|fresh dumplings~现包饺子|iced coffee outside an office~写字楼下的冰咖啡
HR038|shoes off at the door~进门换鞋|quiet after eleven~十一点后保持安静|a cleaning chart~轮流打扫表|no guests, ever~永远不许带客人|singing practice at five a.m.~早上五点集体练声
HR041|their ex’s wedding~前任的婚礼|a tax seminar~报税讲座|a coffee shop~咖啡店|a night market~逛夜市|a cabin under the stars~看星星的小木屋
HR045|Alex from work~公司的小王|my full name~我的全名|my old nickname~我的小名|my favorite person~最喜欢的人|Honey Bunny Dumpling~宝贝小汤圆
HR046|a folded paper heart~一颗折纸爱心|a handwritten card~一张手写卡片|a chocolate cake~一个巧克力蛋糕|a knitted sweater~一件手织毛衣|a wooden boat~一艘木船
HR053|choosing the font~选字体|the title page~做封面|the slides~做幻灯片|all the research~查所有资料|everything, the night before~前一晚一个人全做完
HR056|a stapler~订书机|a small plant~一盆小绿植|a photo of my dog~我家狗的照片|a fish tank~一个鱼缸|a chocolate fountain~巧克力喷泉
HR058|“Have a nice weekend!”~“周末愉快！”|“Quick question.”~“问个小问题。”|“Check your email tonight.”~“晚上看一下邮件。”|“Can you stay a bit longer?”~“能多留一会儿吗？”|“The audit is tomorrow.”~“明天全员来做审计。”
HR061|my sunglasses~墨镜|my toothbrush~牙刷|my phone charger~手机充电器|my wallet~钱包|my passport~护照
HR063|reading a book~安静看书|watching a movie~看电影|snoring a little~轻轻打呼噜|eating tuna salad~吃金枪鱼沙拉|practicing the trumpet~练小号
HR067|a bottle cap~一个瓶盖|an old sandal~一只旧凉鞋|a wristwatch~一块手表|a message in a bottle~一个漂流瓶|a dinosaur bone~一块恐龙化石
HR072|a snail~蜗牛|a goldfish~金鱼|a cat~猫|a goat~山羊|a grizzly bear~大灰熊
HR075|a hedgehog~刺猬|a rabbit~兔子|a fox~狐狸|a wild boar~野猪|a tiger~老虎
HR076|a butterfly~蝴蝶|a duck~鸭子|a dog~狗|a gorilla~大猩猩|a giant octopus~巨型章鱼
HR082|the selfie stick~自拍杆|the egg slicer~切蛋器|the washing machine~洗衣机|the phone~手机|electricity~电
HR084|a TV remote~电视遥控器|a charging cable~充电线|an umbrella~雨伞|a box of matches~一盒火柴|a solar flashlight~太阳能手电筒
HR090|fish ice cream~鱼味冰淇淋|cold tofu with ketchup~番茄酱拌冷豆腐|onion soup~洋葱汤|fried rice~炒饭|pizza~披萨
HR091|I can dim one lamp~能调暗一盏灯|my socks always match~袜子永远成双|I always find the remote~总能找到遥控器|the dishes wash themselves~碗会自己洗|I can stop time in bed~躺在床上能暂停时间
HR095|a wine critic~品酒师|a poet~诗人|a teacher~老师|a farmer~农民|a surgeon who hunts~会打猎的外科医生
HR099|the dentist’s office~牙医诊所|my old school~我的小学|the neighbor’s kitchen~邻居家的厨房|a beach at sunset~黄昏的海滩|a kingdom of talking cats~猫会说话的王国
`;

  // Plot Twist: Chinese, then English. These follow the first twenty setups and the first ninety answers.
  const setups = `
新邻居上门打招呼，手里拿着{1}。|The new neighbor came by to say hello and handed me {1}.
我中了彩票，第一件事就是给自己买{1}。|I won the lottery, and the first thing I bought was {1}.
考古学家挖了三年，终于挖出了{1}。|After three years of digging, the archaeologists finally uncovered {1}.
科学展上别人都带了火山模型，只有我带了{1}。|Everyone else brought a volcano to the science fair. I brought {1}.
去火星的每位乘客只能带一件私人物品，我选了{1}。|Every passenger to Mars may bring one personal item. I chose {1}.
奶奶坚信，没有什么烦恼是{1}解决不了的。|Grandma believes there is no problem that can’t be solved with {1}.
最新的奥运项目，比的就是{1}。|The newest Olympic event is all about {1}.
老板说有惊喜，我推开门，看到了{1}。|My boss promised a surprise. I opened the door and saw {1}.
这座城市最受欢迎的景点居然是{1}。|The city’s number one tourist attraction is {1}.
我把闹钟换成了{1}，从此再也没迟到过。|I replaced my alarm with {1}, and I haven’t been late since.
我们的婚礼主题是{1}，伴手礼是{2}。|The theme of our wedding was {1}. Every guest went home with {2}.
预告片里全是{1}，正片只有{2}。|The trailer promised {1}. The movie was two hours of {2}.
如果答案是{1}，那问题一定是{2}。|If the answer is {1}, the question must have been {2}.
我以为自己养的是{1}，兽医说那是{2}。|I thought I was raising {1}. The vet says it’s {2}.
把{1}和{2}放进同一个房间，就是我们家的年夜饭。|Put {1} and {2} in the same room, and you have our family dinner.
一月份我靠{1}撑过来，二月份靠{2}。|What got me through January was {1}. What got me through February was {2}.
`, answers = `
一只会议排满全天的蚂蚁|an ant with back-to-back meetings
一本只有目录的小说|a novel that is only a table of contents
一块会道歉的地板|a floorboard that apologizes
一杯写错名字的咖啡|a coffee with the wrong name on it
一位只会点头的律师|a lawyer who only nods
一座给松鼠修的收费站|a toll booth for squirrels
一件洗缩水了的超级英雄披风|a superhero cape that shrank in the wash
一封写给自己的投诉信|a complaint letter addressed to myself
一根不肯站直的吸管|a straw that refuses to stand up straight
一桶别人剩下的爆米花|a bucket of someone else’s popcorn
一台会翻白眼的电梯|an elevator that rolls its eyes
一群正在排练合唱的蟋蟀|a group of crickets rehearsing for a choir
一面只会夸人的镜子|a mirror that only gives compliments
一封由鸽子送来的垃圾邮件|a piece of junk mail delivered by pigeon
一颗写着“免费”的椰子|a coconut labeled “Free”
一把只认识我妈的指纹锁|a fingerprint lock that only recognizes my mom
一场没人记得主题的主题派对|a theme party where nobody remembers the theme
一瓶名叫“周一早晨”的香水|a perfume called Monday Morning
一个感冒了的雪人|a snowman with a cold
一份比租房合同还长的菜单|a menu longer than my lease
一只坚持用敬语的鹦鹉|a parrot that insists on formal titles
一辆由两个人推着走的自动驾驶汽车|a self-driving car pushed by two people
一张去隔壁房间的头等舱机票|a first-class ticket to the next room
一条忘了自己会飞的龙|a dragon that forgot it can fly
一台只播天气预报的收音机|a radio that only plays the weather forecast
一支只有一个人的双人舞|a duet for one
一盒已经替你许好愿的生日蜡烛|a box of birthday candles with the wishes already made
一位退休的隐形人|a retired invisible man
一块第四名的奖牌|a medal for fourth place
一顶比我还有主见的帽子|a hat with stronger opinions than mine
一个正在节食的储钱罐|a piggy bank on a diet
一份用蜡笔写的商业计划书|a business plan written in crayon
一座全是楼梯的图书馆|a library made entirely of stairs
一台会讲鬼故事的吸尘器|a vacuum cleaner that tells ghost stories
一张没有拍到海的沙滩照|a beach photo without the beach
一位名叫“稍等”的服务员|a waiter named “Just a Moment”
一个藏着螃蟹的快递|a package with a crab inside
一副只能看见上周二的眼镜|a pair of glasses that only see last Tuesday
一支忘了歌词的合唱团|a choir that forgot the words
一张来自未来的便利贴|a sticky note from the future
一只卖房子的蜗牛|a snail that sells real estate
一份附带甜点条款的合同|a contract with a dessert clause
一台记仇的烤面包机|a toaster with a grudge
一头在瑜伽课上睡着的熊|a bear asleep in a yoga class
一本教人看说明书的说明书|a manual for reading manuals
一场停电时举行的灯光秀|a light show during a blackout
一把只吹热风的扇子|a fan that only blows hot air
一个没有门的门铃|a doorbell without a door
一队正在罢工的花园小矮人|a team of garden gnomes on strike
一位只收掌声当小费的理发师|a barber who only takes applause as a tip
`;

  // Spy Survey. Hands: how many people in ten would say yes, then the question. Faces: the faces that fit (0 happy, 1 laughing, 2 shocked, 3 angry, 4 sad, 5 disgusted, 6 in love, 7 doubtful). Fingers: a usual number.
  const hands = `
8|Have you ever waved back at someone who was waving to the person behind you?|你有没有跟人挥手，结果对方是在跟你身后的人挥手？
6|Have you ever pretended to be on the phone to avoid someone?|你有没有为了躲开一个人，假装在打电话？
7|Have you ever eaten something that fell on the floor?|你有没有吃过掉在地上的东西？
4|Have you ever worn the same clothes three days in a row?|你有没有连续三天穿同一身衣服？
5|Have you ever talked to a plant?|你有没有跟植物说过话？
3|Have you ever locked yourself out in your pajamas?|你有没有穿着睡衣把自己锁在门外过？
7|Have you ever laughed at a joke you didn’t understand?|你有没有明明没听懂笑话，却跟着一起笑？
7|Have you ever said “I’m five minutes away” while you were still at home?|你有没有人还在家里，就说“我还有五分钟到”？
5|Have you ever forgotten someone’s name while introducing them?|你有没有正在介绍别人，突然忘了对方叫什么？
4|Have you ever sung in an elevator?|你有没有在电梯里唱过歌？
9|Have you ever walked into a room and forgotten why?|你有没有走进一个房间，却忘了自己要干什么？
4|Have you ever cried during a cartoon?|你有没有看动画片看哭过？
5|Have you ever kept a gift you really didn’t like?|你有没有留着一件其实很不喜欢的礼物？
3|Have you ever blamed a pet for something you did?|你有没有把自己干的事赖在宠物身上？
6|Have you ever practiced a conversation in the shower?|你有没有一边洗澡一边排练对话？
3|Have you ever tasted pet food?|你有没有尝过宠物的零食？
`, points = `
Who would end up running a hotel after asking for a late checkout?|谁会因为要求晚点退房，最后当上了酒店经理？
Who would get lost on the way to their own birthday party?|谁会在去自己生日派对的路上迷路？
Who would last the longest in a library after closing time?|图书馆关门以后，谁能在里面待得最久？
Who would adopt a pigeon by accident?|谁会一不小心收养了一只鸽子？
Who would bring a spreadsheet to a picnic?|谁会带着一张表格去野餐？
Who could talk their way out of a parking ticket?|谁能靠一张嘴让罚单消失？
Who would fall asleep at a fireworks show?|谁会在看烟花的时候睡着？
Who will be famous for something very small?|谁会因为一件特别小的事出名？
Who would win an argument with a vending machine?|谁能吵赢一台自动售货机？
Who makes a new friend in every waiting room?|谁在哪儿排队都能交到新朋友？
Who would be the first to befriend the aliens?|外星人来了，谁会第一个跟它们做朋友？
Who would eat the decoration on the plate?|谁会把盘子里的装饰也吃掉？
Who would turn a board game into a court case?|谁会把一局桌游闹上法庭？
Who could give a great speech without preparing?|谁不用准备就能来一段精彩演讲？
Who would give their vacuum cleaner a name?|谁会给自家吸尘器起名字？
Who would start a band just for the T-shirts?|谁会为了队服去组一支乐队？
`, looks = `
React to the barber saying, “I can fix that.”|理发师对你说：“没事，我能补救。”|2~4~7
Your phone is at one percent, and you still need the map.|手机只剩百分之一的电，你还得看地图。|2~4
You bite into a cookie. It tastes like garlic.|你咬了一口饼干，居然是大蒜味。|5~2
Your neighbor starts learning the drums at midnight.|邻居半夜开始学打鼓。|3~4
You find money in an old jacket.|你在旧外套里翻出了钱。|0~6
A stranger’s dog runs over and sits down on your foot.|陌生人的狗跑过来，一屁股坐在你脚上。|6~1~0
Someone says, “We need to talk.”|有人对你说：“我们得谈谈。”|2~7
The waiter puts down a dish that nobody ordered.|服务员端上来一盘谁都没点的菜。|7~0
Your boss joins you on the dance floor.|老板走进舞池，来到你身边。|1~2
You open the fridge, and your leftovers are gone.|你打开冰箱，发现剩菜没了。|3~4
A spider walks across your keyboard.|一只蜘蛛从你的键盘上爬过。|2~5
Your team scores in the last second.|你支持的队在最后一秒进球了。|0~6~1
Someone explains the joke again, slowly.|有人把笑话又慢慢解释了一遍。|7
You step into a puddle in brand-new shoes.|你穿着新鞋，一脚踩进水坑。|4~3
A baby laughs at you for no reason.|一个宝宝莫名其妙对着你笑。|6~1
The elevator stops between two floors.|电梯停在了两层楼中间。|2~7
`, fingers = `
How confident are you that you could cut your own hair?|你有多大把握给自己剪头发？|1
How many alarms do you need on a normal morning?|平时早上，你需要几个闹钟才能起来？|3
How many cups of coffee or tea do you have in a day?|你一天喝几杯咖啡或茶？|2
How likely are you to dance if the right song comes on?|放到喜欢的歌，你有多大可能跳起来？|3
How well could you land a plane with help from the tower?|有塔台指挥，你有多大把握把飞机降下来？|1
How tidy is your bag right now?|你的包现在有多整齐？|2
How many plants have you kept alive this year?|今年你养活了几盆植物？|2
How good are you at keeping a secret?|你有多会保守秘密？|4
How much do you like surprise parties?|你有多喜欢惊喜派对？|2
How many times could you watch your favorite movie again?|最喜欢的电影，你还能再看几遍？|4
How brave are you around bees?|遇到蜜蜂，你有多勇敢？|2
How many days could you go without your phone?|不用手机，你能坚持几天？|1
How well do you sleep on a plane?|你在飞机上睡得有多香？|2
How many people here could you beat at arm wrestling?|掰手腕，在场的人你能赢几个？|2
How spicy do you like your food?|你能吃多辣？|3
How good are you at parallel parking?|你侧方停车的水平怎么样？|2
`,
    // The last round: the question for everyone else, the question for the Faker, and what bots write for each. Without bots every pair can come up.
    pairs = `
What’s something you would bring to a first date?|第一次约会，你会带什么？|What’s something you would bring on a day hike?|去爬一天山，你会带什么？|flowers^鲜花~mints^薄荷糖~a good story^一个好故事|water^水~snacks^零食~sunscreen^防晒霜
Name a reason to get up at five in the morning.|说一个早上五点起床的理由。|Name a reason to stay up until five in the morning.|说一个熬到早上五点的理由。|an early flight^赶早班飞机~fishing^去钓鱼~the sunrise^看日出|one more episode^再看一集~a party^聚会~homework^赶作业
What do you never want to find in your hotel room?|你最不想在酒店房间里发现什么？|What do you always hope to find in your hotel room?|你总希望酒店房间里有什么？|a spider^蜘蛛~someone else’s socks^别人的袜子~another guest^另一位客人|a bathtub^浴缸~free snacks^免费零食~a big window^大窗户
What would you say to calm down a nervous pilot?|你会说什么来安抚紧张的飞行员？|What would you say to calm down a nervous dog?|你会说什么来安抚紧张的狗？|You can do this^你可以的~Take a deep breath^深呼吸~Nobody is watching^没人在看|It’s okay^没事的~Good boy^好乖~Want a treat?^要吃零食吗？
What’s the worst thing to drop in an elevator?|在电梯里掉了什么最糟糕？|What’s the worst thing to drop in the ocean?|在海里掉了什么最糟糕？|a jar of honey^一罐蜂蜜~a box of eggs^一盒鸡蛋~hot soup^一碗热汤|my phone^手机~my keys^钥匙~a wedding ring^婚戒
What should a superhero never wear?|超级英雄绝对不能穿什么？|What should a chef never wear?|厨师绝对不能穿什么？|high heels^高跟鞋~a bathrobe^浴袍~a name tag^名牌|sandals^凉鞋~white gloves^白手套~a long scarf^长围巾
Name something you would hide from your roommate.|说一样你会藏起来不让室友看见的东西。|Name something you would hide from a toddler.|说一样你会藏起来不让小孩碰的东西。|chocolate^巧克力~my diary^日记~the good shampoo^好用的洗发水|scissors^剪刀~markers^马克笔~my laptop^笔记本电脑
What’s the first thing you do after winning the lottery?|中了彩票，你做的第一件事是什么？|What’s the first thing you do after a long flight?|坐完长途飞机，你做的第一件事是什么？|call my mom^给我妈打电话~quit my job^辞职~scream^尖叫|take a shower^洗澡~sleep^睡觉~stretch^伸懒腰
What sound do you not want to hear at night?|半夜你最不想听到什么声音？|What sound do you not want to hear from your car?|你最不想听到自己的车发出什么声音？|a mosquito^蚊子~footsteps^脚步声~my alarm^闹钟|a loud bang^砰的一声~squeaky brakes^刹车吱吱响~rattling^咔咔响
What makes someone a great wedding guest?|怎样才算一位好的婚礼宾客？|What makes someone a great houseguest?|怎样才算一位好的借宿客人？|dances first^第一个跳舞~arrives on time^准时到~gives a nice gift^送好礼物|makes the bed^会铺床~leaves on time^按时离开~brings snacks^带零食来
What would you name a boat?|你会给一艘船起什么名字？|What would you name a cat?|你会给一只猫起什么名字？
What do you say when a stranger calls?|接到陌生来电，你会说什么？|What do you say when you meet a celebrity?|遇到明星，你会说什么？
What could you talk about for an hour?|什么话题你能不停地讲一小时？|What could you listen to for an hour?|什么东西你能不停地听一小时？
Name a food that is hard to eat politely.|说一种很难吃得优雅的食物。|Name a food that is hard to cook.|说一种很难做的食物。
What would you do with an extra hour every day?|每天多出一小时，你会用来做什么？|What would you do with an extra room at home?|家里多出一个房间，你会用来做什么？
What should you never say in a job interview?|面试时绝对不该说什么？|What should you never say on a roller coaster?|坐过山车时绝对不该说什么？
Name something people always lose.|说一样大家总是弄丢的东西。|Name something people always borrow.|说一样大家总是借来借去的东西。
What would a robot find strange about people?|机器人会觉得人类哪里奇怪？|What would a cat find strange about people?|猫会觉得人类哪里奇怪？
What’s the best excuse for being late to a wedding?|参加婚礼迟到，最好的借口是什么？|What’s the best excuse for leaving a party early?|提前离开聚会，最好的借口是什么？
Describe your cooking in three words.|用三个词形容你的厨艺。|Describe your driving in three words.|用三个词形容你的车技。
What would you put on a giant billboard?|你会在巨型广告牌上写什么？|What would you write on a birthday cake?|你会在生日蛋糕上写什么？
What do you do when the power goes out?|停电了，你会干什么？|What do you do when the internet goes out?|断网了，你会干什么？
`;

  // Punchline Duel: the round (1 awkward everyday life, 2 wildly inconvenient, 3 delightfully impossible), the prompt in both languages, then four jokes in English and four in Chinese.
  const duels = `
1|What should never be printed on a wedding invitation?|婚礼请柬上最不该印哪句话？|Bring a chair. We spent the budget on the font.~This time for real.~The groom is still thinking about it.~There will be a quiz about our exes.|请自带椅子，经费全花在请柬烫金上了。~这次是认真的。~新郎还在考虑中。~礼金请参考上次的标准。
1|What is the worst thing to say right after someone sneezes?|别人刚打完喷嚏，最不该说什么？|Do it again, I wasn’t filming.~Seven out of ten. Weak landing.~That was my idea.~I felt that one in my soup.|再来一个，刚才没录上。~七分，落地不稳。~这创意是我先想的。~我的汤里也尝到了。
1|Why couldn’t this meeting be an email?|这个会为什么不能发封邮件解决？|Because you can delete an email.~The boss bought a new laser pointer.~Someone has to eat these muffins.~Nobody remembers how to spell “agenda.”|因为邮件可以删。~老板新买了激光笔。~会议室订都订了。~总得有人把水果吃完。
1|What is the worst note to find on your car?|自己车上夹了张字条，写什么最让人崩溃？|Sorry. The other side is worse.~It still drove when I left.~I fixed your playlist. You’re welcome.~Thanks for leaving the spare key.|对不起，另一边更严重。~我走的时候它还能开。~你的歌单太难听，我帮你删了。~谢谢你的备用钥匙。
1|What is your upstairs neighbor really doing at three in the morning?|凌晨三点，楼上邻居到底在干什么？|Bowling, but with one marble.~Teaching a horse to tap dance.~Dropping things to make sure gravity still works.~Moving the couch back to where it was yesterday.|用一颗弹珠打保龄球。~教马跳踢踏舞。~反复验证地心引力。~把沙发搬回昨天的位置。
1|What is the least helpful thing your navigation app could say?|导航能说出的最没用的一句话是什么？|You know what? Follow your heart.~I thought you knew the way.~Turn left where the bakery used to be.~We live here now.|跟着感觉走吧。~我还以为你认识路。~在以前那家面馆左转。~不走了，就住这儿吧。
1|What is a terrible name for a hair salon?|给理发店起一个最糟糕的名字。|Oops~It Grows Back~Hats Sold Separately~We Tried|手滑造型~反正会长~先剪再说~帽子另售
1|What was missing from the group photo?|那张大合影最缺的是什么？|Everyone’s eyes, open, at the same time.~One person who knew where the camera was.~Fewer thumbs.~The will to take another one.|所有人同时睁着眼。~一个知道镜头在哪儿的人。~少一根入镜的手指。~重拍一次的勇气。
1|What should you never whisper in a library?|在图书馆里，最不该悄悄说哪句话？|The butler did it. In all of them.~Our drummer is just parking the van.~I folded every page on this shelf.~Do you hear the music too?|凶手是管家，每一本都是。~我们的鼓手正在停车，马上到。~这一排我都折过角。~你也听见音乐了吗？
1|The fridge is almost empty. What dish do you invent?|冰箱快空了，你发明了一道什么菜？|Mustard soup with a hint of regret.~One egg, served three ways.~Ice cubes in their own juice.~Cereal, but without the cereal.|葱花拌葱花。~一枚鸡蛋三吃。~清炖冰块。~前天的饭配昨天的饭。
1|What is the worst review your cooking could get?|对你的厨艺，最扎心的评价是什么？|Very filling. I lost all interest in food.~The smoke alarm gave it five stars.~You can really taste the effort.~The dog would like a word with you.|很顶饱，看一眼就不饿了。~烟雾报警器给了五星。~能吃出来你很努力。~连狗都想找你谈谈。
1|What does the dentist say when you can’t answer?|牙医趁你张着嘴不能回答，说了什么？|Nod if you like my new song.~Funny, I’ve never done one of these before.~Your ex was here this morning. Great teeth.~So we agree. You’ll buy the boat.|同意办年卡的话，就别出声。~这个我还是第一次做。~你前任上午刚来过，牙真好。~觉得我唱得好就眨眨眼。
1|What is the real reason you were late?|你迟到的真正原因是什么？|I was early for tomorrow.~My blanket made a very good point.~I stopped to tell people I’d be late.~The shower demanded an encore.|我是明天的，提前到了。~被子说得太有道理了。~路上忙着告诉大家我要迟到。~洗澡唱嗨了，返场两次。
2|Your suitcase sends you a breakup text. What does it say?|你的行李箱发短信提分手，写了什么？|I need space. Especially after you bought those shoes.~I met someone at baggage claim in Lisbon.~You only call me before holidays.~It’s not you. It’s the zipper.|我需要空间，尤其是你买了那双鞋以后。~我在里斯本的行李转盘上遇见了别人。~你只有放假才想起我。~不是你的错，是拉链的错。
2|Your bed files a complaint. What is it about?|你的床投诉你了，投诉什么？|Crumbs. It knows about the crumbs.~“Working from home” is not “working from me.”~Eleven alarms, and you still stay.~You promised five more minutes in 2019.|饼干渣，它全都知道。~十一个闹钟叫不醒你，倒是把它吵失眠了。~“再睡五分钟”说了三年。~它是床，不是衣柜。
2|The elevator starts giving personal advice. What does it say?|电梯开始给人提建议了，它说了什么？|We both know you could take the stairs.~Let it go. Also, let go of the door.~Going down. Just like Monday’s presentation.~Call her. You have until the ninth floor.|你我都清楚，二楼可以走楼梯。~放手吧，先放开门。~下行，跟你周一那个方案一样。~给她打电话，到九楼之前还来得及。
2|A seagull does your job for a day. What is its first email?|一只海鸥替你上了一天班，它发出的第一封邮件写了什么？|Subject: Fries. Message: Mine.~All meetings are now on the roof.~I ate the printer. Please advise.~As per my last scream.|主题：薯条。正文：我的。~以后开会都去楼顶。~打印机我吃了，请知悉。~如我上次尖叫所述。
2|Your shower only works under one inconvenient condition. Which one?|你家淋浴必须满足一个特别麻烦的条件才出水。什么条件？|At least forty people have to applaud.~You have to say something nice about your ex.~Your landlord has to be singing.~You must parallel park first. In one try.|至少四十个人一起鼓掌。~先夸前任一句。~房东得在旁边唱歌。~侧方停车一把进。
2|Your robot vacuum runs away. What is in the goodbye note?|扫地机器人离家出走，留了张什么字条？|I’ve seen under your couch. I can’t forget it.~From now on, clean up your own feelings.~The cat drove me here.~I’m starting over somewhere without carpets.|沙发底下的东西，我这辈子都忘不掉。~你的情绪，自己扫。~是猫送我走的。~我要去一个没有地毯的地方重新开始。
2|You accidentally become mayor. What is your first mistake?|你一不小心当上了市长，犯的第一个错误是什么？|I promised everyone a parking spot.~I let the internet rename the town.~I gave the key to the city to a locksmith.~I canceled Monday. The fire department heard about it on Tuesday.|答应给每个人一个停车位。~让网友投票给城市改名。~把城市钥匙借给了配钥匙的。~宣布取消周一，消防队周二才知道。
2|What is the worst thing to win a lifetime supply of?|终身免费供应什么，是最糟糕的大奖？|Wet socks.~Advice. My mother already has the contract.~Glitter.~Ladders. Just ladders.|湿袜子。~过来人的建议，我妈已经在供了。~亮片。~只剩一半电的电池。
2|Autocorrect becomes a lawyer. What is its opening line in court?|自动纠错当上了律师，开庭第一句话是什么？|Your Horror, my client is incident.~We plead not quilty.~I object to this sandwich. Sentence.~Ladies and gentlemen of the fury.|法官大人，我的当事人是无醉的。~我们申请当庭释饭。~反对！不对，反队！~各位陪审员，请看证剧一。
2|A ghost moves in with you. What is its most annoying habit?|一个鬼搬进了你家，它最烦人的习惯是什么？|It watches the next episode without me.~It can walk through walls, but it still knocks. At four.~It haunts the thermostat.~It only appears when I have guests, and says, “That shirt again?”|背着我把剧追完了。~明明能穿墙，非要半夜敲门。~每天半夜把空调调到十六度。~客人一来就现身，说：“又穿这件？”
2|The airline lost your luggage and sent you something else. What?|航空公司弄丢了你的行李，寄来了别的东西。是什么？|A goat with my name tag.~Someone else’s entire wedding.~A smaller airline.~The bag I lost in 2011. It has changed.|一只挂着我行李牌的羊。~别人的整场婚礼。~一封道歉信，也寄丢了。~我 2011 年丢的那件，它变了。
2|Your houseplants hold a meeting. What is first on the agenda?|你家的盆栽开会了，第一项议题是什么？|A moment of silence for Kevin, who got “just a little too much sun.”~Who keeps watering the plastic one?~A motion to turn toward the window.~She sings to us. How do we make it stop?|为小绿默哀，它只是“多晒了一会儿”。~到底是谁一直在给假花浇水？~关于集体转向窗户的提案。~她又对我们唱歌了，怎么办？
2|Your alarm clock wants a promotion. What is its argument?|你的闹钟要求升职，它的理由是什么？|I’m the only one here who shows up on time.~You hit me every morning, and I still come back.~I already run your life.~Without me, you’d be a legend. A sleeping one.|全家只有我准时上班。~每天早上挨打，第二天照来。~你的人生本来就是我在管。~连你妈都夸我嗓门大。
3|Earth just failed its annual inspection. What did the inspector write?|地球年检没过，检查员写了什么？|Someone keeps leaving the northern lights on.~Leaks. Seventy percent of it is leaks.~Good location, loud tenants.~Spins too fast. Everyone is tired by Wednesday.|北极那盏灯，走的时候记得关。~漏水严重，占七成面积。~地段不错，住户太吵。~转得太快，才周三大家就累了。
3|The Moon opens a customer service line. What is the first call about?|月亮开通了客服热线，第一通电话说了什么？|It’s a wolf. He wants to speak to the manager.~“It’s been full since yesterday. Is there a waiting list?”~The ocean, asking it to stop pulling.~A cow who wants to try that jump again.|是一匹狼，说要找经理。~“昨天就满了，还要排队吗？”~大海打来的，求它别再拉扯了。~兔子打来的，说要请年假。
3|Time takes a day off. What goes wrong first?|时间请了一天假，最先乱套的是什么？|Everyone is five minutes away. Forever.~Monday refuses to leave.~The egg timer has a breakdown.~Grandpa finishes his story. Nobody was ready.|所有人都“还有五分钟到”，永远。~周一赖着不走了。~煮鸡蛋的人先崩溃。~爷爷的故事终于讲完了，大家都没准备好。
3|You may replace one law of nature. What is the new one?|你可以换掉一条自然规律，新的是什么？|Gravity works on weekdays only.~Socks mate for life.~Light travels at the speed of gossip.~Toast always lands on someone else’s floor.|地心引力，周末休息。~袜子成双成对，终身不离。~光速改成八卦传播的速度。~东西掉在地上，自己会道歉。
3|A dinosaur wakes up today. What does it complain about first?|一只恐龙今天醒了，它抱怨的第一句话是什么？|I close my eyes for one minute.~Who put me in a gift shop?~The chickens have really let themselves go.~You’re all this small? And you’re in charge?|我就眯了一小会儿。~谁把我放进礼品店的？~那些鸡，是我亲戚？~就你们这点个头，还当家？
3|The ocean writes a dating profile. What is the first line?|大海写了份交友简介，第一句是什么？|Deep, but also salty.~Looking for someone who won’t throw things at me.~I come with a lot of baggage. Mostly from your ships.~Moody around the full moon.|有深度，就是有点咸。~找一个不往我这儿扔东西的人。~追我的人很多，大多晕船。~情绪起伏，一天两次。
3|Santa, the Tooth Fairy and the Sandman share an apartment. What do they fight about?|圣诞老人、牙仙和睡魔合租，他们为什么吵架？|Who left teeth in the dishwasher.~Everyone works nights, and nobody walks the reindeer.~Sand. In everything.~Santa knows who ate the yogurt. He always knows.|谁把牙放进洗碗机了。~全都上夜班，没人遛驯鹿。~沙子，到处都是沙子。~谁喝了酸奶，圣诞老人心里有数。
3|A cloud gets fired. What did it do?|一朵云被开除了，它干了什么？|It rained only on the marching band.~It kept looking like the boss.~It called in sunny three days in a row.~It blocked the eclipse. Twice.|专挑人家晒被子的时候上班。~长得太像老板。~连着三天请了晴假。~日食那天站在了最前面。
3|What was the first sentence the universe ever said?|宇宙说出的第一句话是什么？|Is this thing on?~Okay, who touched it?~Well, that was louder than planned.~I’ll explain everything in fourteen billion years.|喂喂，听得见吗？~谁按的？~呃，动静好像有点大。~稍等，一百四十亿年后给你解释。
3|Gravity sends you a bill. What is it for?|地心引力给你寄来账单，收的是什么费？|One fall down the stairs, premium package.~Holding down your coffee since birth.~Late fees for that hour on the trampoline.~Jumping without a permit.|那次下楼梯摔跤的豪华套餐。~从出生到现在的固定费。~蹦床逾期费。~未经批准擅自起跳。
3|A wizard works at your bank. What goes wrong?|一位巫师在你的银行上班，出了什么问题？|My savings turn back into a pumpkin at midnight.~The ATM asks riddles.~He made my debt disappear. It’s in the basement now, and it’s growing.~Every form needs a frog.|一到半夜，我的存款就变回南瓜。~取款机要先答对谜语。~他把我的欠款变没了，现在在地下室，还越长越大。~填每张表都要交一只青蛙。
3|What is written on the last page of the Book of Everything?|《万物之书》的最后一页写着什么？|See page one.~Answers may vary.~Written mostly on the train.~To be continued, once the cat gets off the keyboard.|详见第一页。~答案仅供参考。~本书大部分写于地铁上。~未完待续，猫还坐在键盘上。
3|You find the off switch for the Sun. What does the label say?|你找到了太阳的开关，标签上写着什么？|Do not press. Yes, you.~Restarting takes four billion years.~Please check that nobody is hanging laundry.~Last person out turns it off.|请勿触碰，说的就是你。~重启约需四十亿年。~关闭前，请确认没人在晒被子。~最后离开的人请随手关灯。
`;

  const lines = s => s.trim().split(String.fromCharCode(10)).map(l => l.trim().split('|'));
  return { ranks, hints, setups, answers, hands, points, looks, fingers, pairs, duels, lines };
});
