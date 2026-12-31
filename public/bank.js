// The question decks that came with the request: Hidden Ranks (10 topics, 100 questions) and Plot Twist (20 setups, 90 answers). The order gives every entry its ID, so nothing may be moved.
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./bank2.js')); else root.KNOT_BANK = make(root.KNOT_BANK2);
})(typeof self !== 'undefined' ? self : this, function (B) {
  const topics = `
聚会开场|House Party
吃喝大事|Food & Drink
社死现场|Awkward Moments
朋友之间|Between Friends
心动信号|Dating & Romance
上学上班|School & Work
出门在外|Out & About
动物奇遇|Animal Encounters
古今中外|Past & Present
异想天开|Wild What-Ifs
`;
  // Topic, then the question, the low end (A) and the high end (K), first in Chinese and then in English.
  const ranks = `
C01|主人说“随便带点来”，你带了什么？|随手拿的|排场拉满|The host says, “Just bring something.” What do you show up with?|Grabbed it on the way|Went all out
C01|你刚坐下，主人就请你帮个什么忙？|举手之劳|像来打了一天工|You’ve barely sat down when the host asks for a favor. What is it?|Takes a second|Feels like a full shift
C01|门铃响了，你去开门。外面站着谁？|早知道会来|做梦也想不到|The doorbell rings. Who’s standing outside?|Right on cue|Last person I’d expect
C01|轮到你点歌了，你点了哪一首？|只有我会唱|全场大合唱|Which song do you put on at karaoke?|Only I know it|Everyone sings along
C01|游戏输了，大家让你接受什么惩罚？|我还想再来一次|求你们换一个|You lose a party game. What do your friends dare you to do?|I’d do it again|Anything but that
C01|朋友说“我给大家露一手”，然后表演了什么？|我也会|我愿意买票看|A friend says, “Watch this.” What’s their party trick?|I can do that too|I’d pay to see it
C01|你想提前溜走，找了个什么借口？|谁信啊|大家催我快走|You want to leave early. What excuse do you give?|Nobody buys it|They rush me out the door
C01|聚会快结束了，有人提议再去哪儿玩？|我先回家了|困得不行也要去|As the party winds down, where does someone suggest going next?|I’ll just go home|I’d go even half asleep
C01|聚会交换礼物，你拆出了什么？|想偷偷送走|谁来换都不换|You unwrap a mystery gift at a gift exchange. What’s inside?|I’d quietly regift it|I’d never trade it
C01|第二天房东来检查，客厅里多了什么？|顺手就能收拾|押金没了|Your landlord stops by the next day. What’s new in the living room?|A quick cleanup|Goodbye, deposit
C02|火锅快吃完了，你从锅底捞出什么？|捞了也不想吃|全桌都来抢|What do you fish out of the hot pot at the end of the meal?|I’ll pass|Everyone wants it
C02|朋友给你点了奶茶，里面加了什么料？|天生一对|这杯你自己喝吧|A friend adds an extra topping to your bubble tea. What is it?|A perfect match|You can keep it
C02|半夜刷到什么吃的，会让你想点外卖？|划走就忘|立刻下单|What food pops up on your feed at midnight and tempts you to order in?|Scroll right past|Order it now
C02|今天轮到你给大家做饭。你做哪道菜？|闭眼都能做|得请大厨救场|It’s your turn to cook for everyone. What’s on the menu?|I can make it in my sleep|Call in a chef
C02|电梯里有人拎着外卖，点的是什么？|几乎闻不到|人走了味还在|Someone brings takeout into the elevator. What did they order?|Barely any smell|The smell outlasts them
C02|披萨端上桌，你看到了什么配料？|全桌都同意|能吵上一整晚|The pizza arrives. What topping do you spot?|Unanimous approval|An all-night debate
C02|第一次见对象的爸妈，你点了什么菜？|吃得很优雅|吃相彻底失控|You’re meeting your partner’s parents. What dish do you order?|Easy to eat neatly|A spectacular mess
C02|接下来一个月，你每天吃同一种早餐。吃什么？|第二天就腻|再吃一个月也行|You’ll have the same breakfast every day for a month. What is it?|Sick of it by day two|I’d go another month
C02|机场有免费试吃，你尝到了什么？|尝一口就够|愿意腾出半个箱子装|You try a free sample at the airport. What is it?|One bite is plenty|I’d clear half my suitcase
C02|大厨端上一道迷你家常菜，一口就吃完了。什么菜？|这么吃挺合适|给我来一大盆|A chef serves a tiny fine-dining version of a home-style dish. Which dish?|Perfect bite size|I want a whole bowl
C03|鸦雀无声的大教室里，你弄出了什么动静？|没人注意|想当场转学|What sound do you make in a perfectly silent lecture hall?|Nobody notices|I’d transfer schools
C03|你把私聊发到了家族群。发了什么？|不用撤回|想退出家族群|You send a private message to the family group chat by mistake. What does it say?|It can stay|Time to leave the chat
C03|开会共享屏幕时，弹出了什么通知？|无须解释|老板约我单聊|A notification pops up while you’re sharing your screen at work. What does it say?|No explanation needed|Meeting with the boss
C03|上台领奖时，你对着话筒说错了什么？|没人听出来|明天全网都知道|You slip up during an acceptance speech. What do you say into the mic?|Nobody catches it|Viral by tomorrow
C03|第一次去朋友家，你把什么东西弄坏了？|赔一个就好|道歉一辈子|It’s your first visit to a friend’s home. What do you accidentally break?|Easy to replace|A lifetime of apologies
C03|出门大半天才发现，你穿错了什么？|根本看不出来|路人都在回头|Halfway through the day, you realize you’re wearing the wrong thing. What is it?|Nobody can tell|Heads are turning
C03|正要吹蜡烛，你发现蛋糕上写着什么？|能晒朋友圈|赶紧把字刮掉|Just before you blow out the candles, what do you notice written on the cake?|I’d post a photo|Scrape it off now
C03|你把陌生人当成熟人，拍了拍对方说了什么？|道个歉就行|解释越多越尴尬|You tap a stranger on the shoulder, thinking it’s a friend. What do you say?|A quick apology works|Explaining makes it worse
C03|蓝牙突然连上全场音响，你的手机放出了什么？|正好当背景音乐|冲过去拔电源|Your phone connects to the venue’s speakers. What starts playing?|Great background music|I’d pull the plug
C03|婚礼致辞时，你提起了新人的哪段往事？|长辈都在微笑|主持人抢走话筒|What story about the newlyweds do you tell during your toast?|Even Grandma smiles|The host grabs the mic
C04|搬家那天，朋友来帮你做了什么？|聊胜于无|省了整个搬家队|What does a friend do to help on moving day?|Better than nothing|Who needs movers?
C04|朋友出门旅游，给你带回了什么纪念品？|像在机场随手买的|只有懂我的人才会选|What souvenir does a friend bring you from a trip?|Last-minute airport buy|They really get me
C04|朋友帮你拍了张游客照，成片像什么？|赶紧删了|直接当头像|You ask a friend for a vacation photo. What does the result look like?|Delete it now|New profile picture
C04|你把家门钥匙交给朋友，回来发现家里变了什么？|完全可以接受|以后钥匙不借了|You leave a friend your keys. What has changed at home when you return?|Totally fine|Never lending my keys again
C04|你们打算一起做点小生意。卖什么？|撑不过周末|能开连锁店|You and a friend start a side business. What do you sell?|Won’t last the weekend|Future franchise
C04|朋友发来一句什么话，让你觉得他有事相求？|就是打个招呼|肯定是个大忙|What opening text makes you suspect a friend wants a favor?|Just saying hi|This is going to be huge
C04|你曾经随口说过一件小事，朋友却记住了。是什么？|记得也不稀奇|感动得想哭|What little detail does a friend remember from a passing remark?|No surprise there|I’m tearing up
C04|你们要合租，室友提出了哪条家规？|举双手赞成|我还是自己住吧|You’re moving in with a friend. What house rule do they propose?|Works for me|I’ll live alone
C04|外面下着大雨，你请朋友送什么过来？|举手之劳|没这交情不敢开口|It’s pouring. What do you ask a friend to bring you?|An easy favor|Only my best friend
C04|多年没联系的老朋友一开口说了什么？|礼貌回个表情|能聊到天亮|An old friend gets in touch after years. What’s their opening line?|Polite emoji reply|We’ll talk till dawn
C05|第一次约会，对方约你去哪里？|只想找借口拒绝|立刻空出周末|Where does someone suggest going on a first date?|I’d find an excuse|I’d clear my weekend
C05|喜欢的人发来什么消息，让你觉得有戏了？|纯属客气|就差表白了|What text from your crush makes you wonder if they like you back?|Just being polite|Practically a confession
C05|约会吃饭时，对方做了什么小动作？|好感全无|瞬间心动|What little thing does your date do at dinner?|Instant turnoff|Instant butterflies
C05|你打开交友软件，对方的自我介绍写了什么？|立刻划走|想马上打个招呼|What line do you see in someone’s dating profile?|Instant pass|I’d message right away
C05|在对方的手机里，你的备注名是什么？|像普通同事|甜到不敢给人看|What name does your partner save you under in their contacts?|Could be a coworker|Too sweet to show anyone
C05|纪念日到了，对方亲手做了什么礼物？|一顿饭的工夫|得偷偷准备半年|What does your partner make you for your anniversary?|Made over lunch|Months of secret work
C05|第一次见家长，对方的爸妈问了你什么？|张口就能答|想申请场外求助|You meet your partner’s parents for the first time. What do they ask you?|Easy small talk|I need a lifeline
C05|一对情侣争了半天，争的是哪件小事？|听完只想笑|我也要加入争论|What small thing does a couple argue about for hours?|I can only laugh|I’m taking sides
C05|你手滑发错了消息。喜欢的人收到了什么？|能顺势聊下去|想换个手机号|What do you accidentally send your crush?|An easy conversation starter|Time for a new number
C05|婚礼开始了，新人怎么入场？|低调得差点错过|像奥运会开幕式|How do the newlyweds make their entrance?|Blink and you’ll miss it|Olympic opening ceremony
C06|老师说今天换个方式上课。怎么上？|立刻犯困|下课都不想走|Your teacher decides to teach differently today. What’s the plan?|I’m falling asleep|I’d stay after the bell
C06|上班迟到了，你跟老板说路上出了什么事？|听着就像编的|换我也得迟到|You’re late for work. What do you tell your boss happened on the way?|Sounds made up|I’d be late too
C06|做小组作业时，你负责哪一部分？|轻松躺赢|一个人扛全组|Which part of the group project do you take on?|Easy ride|Carrying the whole team
C06|公司新增的福利是什么？|可有可无|为了它也不跳槽|Your company adds one employee perk. What is it?|Take it or leave it|I’d stay for that alone
C06|期末考试能带一样东西，你带什么进考场？|纯属心理安慰|稳拿满分|You can bring one item into a final exam. What do you bring?|Just for moral support|Guaranteed full marks
C06|你在工位上摆了什么东西？|没人多看一眼|隔壁部门都来围观|What do you put on your desk at work?|Nobody looks twice|Other teams come to see it
C06|同事请假，你要替他干什么？|顺手就做完|想跟着请假|A coworker is out. What do you have to cover for them?|Done in a flash|I’m calling in sick too
C06|周五快下班了，老板突然说了什么？|安心过周末|周末泡汤了|It’s almost quitting time on Friday. What does your boss announce?|Weekend is safe|There goes my weekend
C06|学校开了一门什么选修课？|凑学分都不选|愿意早起去抢课|What new elective does your school offer?|Not even for easy credit|I’d set an alarm to enroll
C06|公司团建要求大家一起参加什么活动？|宁愿回去上班|愿意自费再来|What activity is on the company retreat agenda?|I’d rather be at work|I’d pay to do it again
C07|到了机场才发现，你把什么忘在家里了？|有点不方便|这趟去不成了|You get to the airport and realize you left something at home. What is it?|Minor inconvenience|Trip canceled
C07|订酒店时写着“窗外有景”，拉开窗帘你看到了什么？|想把窗帘拉回去|光这景就值房费|Your hotel promised a view. What do you see when you open the curtains?|Close the curtains|Worth the room rate
C07|长途航班上，邻座的人在做什么？|毫不影响我|想换到货舱去|What’s the person next to you doing on a long flight?|Doesn’t bother me|I’d rather sit in cargo
C07|自驾游途中，你愿意为了什么绕路？|顺路才去|专程开车去|What would you take a detour for on a road trip?|Only if it’s on the way|Worth a trip of its own
C07|第一次露营，你带了哪件装备？|纯粹占地方|全营地都来借|What gear do you bring on your first camping trip?|Dead weight|Everyone wants to borrow it
C07|旅伴说“我来安排行程”，第一站是哪儿？|我想回去补觉|天没亮就能出发|Your travel buddy plans the day. Where’s the first stop?|Back to bed|I’d leave before sunrise
C07|去海边玩，你从沙子里挖出了什么？|看完就埋回去|值得上当地新闻|What do you dig up in the sand at the beach?|Bury it again|Local headline material
C07|住进民宿后，你发现房东定了什么规矩？|挺合理的|像在参加生存挑战|What’s one rule at your vacation rental?|Fair enough|A survival challenge
C07|司机单曲循环了一路。放的是哪首歌？|听一遍就想下车|到站还想听|What song does the driver play on repeat for the whole trip?|Let me out|Play it one more time
C07|回家拆行李时，什么东西洒在了箱子里？|擦一下就好|连箱子都得扔|You unpack and find a spill in your suitcase. What leaked?|Wipe it up|Toss the whole suitcase
C08|你家狗从院子里叼回了什么？|想拍照留念|尖叫着跑开|What does your dog bring you from the backyard?|Too cute not to photograph|Run away screaming
C08|如果要和一种动物合租，你选什么？|毫无存在感|它住主卧我搬走|Name an animal you might share an apartment with.|I’d barely notice it|It gets the place, I’m out
C08|给一种动物穿上西装。你挑哪种动物？|像来实习的|像刚收购了公司|Put a tiny suit on an animal. Which animal is it?|Looks like an intern|Just bought the company
C08|宠物突然会说话了。它当着客人的面说了什么？|给我长脸|把我的底全揭了|Your pet can suddenly talk. What does it say in front of your guests?|Makes me look great|Spills all my secrets
C08|你在帐篷外听到动静。拉开拉链，看见什么动物？|想凑近看看|连帐篷都不要了|Something rustles outside your tent. What animal do you see when you unzip it?|I’d take a closer look|I’m leaving the tent behind
C08|球队缺个守门员，你请哪种动物来守门？|跟没守门一样|一球也别想进|Which animal do you recruit as your soccer goalkeeper?|Might as well leave it empty|Nothing gets past it
C08|你要给猫安排一份工作。让它干什么？|第一天就被辞退|天生干这行的|You get a cat a job. What does it do?|Fired on day one|Born for the job
C08|用动物叫声当闹铃，你选哪种动物？|翻个身接着睡|直接从床上弹起来|Which animal sound would you use as an alarm?|I’d sleep right through it|I’d leap out of bed
C08|你的宠物瞒着你在网上买了什么？|零花钱就够|得把房子抵押了|What does your pet order online behind your back?|Pocket change|Time for a second mortgage
C08|你带宠物参加才艺大赛，它表演了什么？|哄了半天才肯动|评委全体起立|You enter your pet in a talent show. What does it do?|Barely moves|Standing ovation
C09|说一位历史人物。你觉得此人对中国的影响有多大？|影响有限|改变历史走向|Name a historical figure based on how much influence you think they had on China.|Limited influence|Changed the course of history
C09|说一项发明。如果它明天消失，你会有多不习惯？|随时能替代|生活彻底乱套|Name an invention that disappears tomorrow. How much would you miss it?|Easy to replace|Life grinds to a halt
C09|古人第一次逛现代超市，会在哪件商品前停下？|古代也常见|以为见到了法术|A time traveler from ancient times visits a supermarket. What item catches their eye?|Common in their day|Must be magic
C09|你要穿越回古代，能带一样现代物品。带什么？|毫无用处|能靠它发家|What modern object do you take back to ancient times?|Completely useless|I’d make a fortune
C09|你要参加辩论赛，请哪位历史人物当搭档？|我得替他圆场|对手想当场认输|Which historical figure do you pick as your debate partner?|I’d have to cover for them|Our rivals would concede
C09|博物馆要展出一件日用品，代表我们这个时代。选什么？|哪个年代都差不多|一眼认出这个时代|What everyday object does a museum choose to represent our era?|Could be any era|Unmistakably our time
C09|给一位古代诗人一部手机，他会用它干什么？|偶尔用一次|从此不写诗了|Give an ancient poet a smartphone. What do they use it for?|Once in a while|Never writes poetry again
C09|你可以亲临一个历史现场。你选哪一个？|看看就走|愿意等上一辈子|Which historical event do you get to witness in person?|A quick look is enough|Worth a lifetime’s wait
C09|你要给朋友当一天导游。带他们逛哪座城市？|出了车站就迷路|小巷典故都能讲|You’re giving friends a tour for the day. Which city do you show them around?|Lost outside the station|I know every alley’s story
C09|只能留一道菜给后人尝，你提名哪一道？|大概只有我投它|全球都能接受|Humanity can save one dish for future generations to taste. What do you nominate?|I’d be its only vote|A worldwide hit
C10|你获得了一项超能力，但只能在家里用。是什么？|有等于没有|从此不想出门|You get a superpower that only works at home. What is it?|Practically useless|I’d never leave home
C10|外星人第一次来地球，你带他们体验什么？|立刻飞回母星|想全家移民地球|Aliens visit Earth for the first time. What do you take them to do?|Straight back to space|Moving the whole family here
C10|仙女答应实现你的愿望，却附带什么条件？|毫不犹豫答应|这愿望不要了|A fairy grants you a wish. What’s the catch?|Deal|Keep the wish
C10|你的影子有了自己的想法。它做了什么？|还挺可爱|从此不敢开灯|Your shadow has a mind of its own. What does it do?|Kind of cute|Never turning the lights on
C10|末日求生只有一个队友，你希望对方是什么职业？|我得保护对方|活下来全靠对方|You get one teammate for the apocalypse. What do they do for a living?|I’d protect them|They’d keep me alive
C10|给现实生活加个游戏按钮。按下去会怎样？|几乎用不上|每天按到掉漆|You get one video game button in real life. What happens when you press it?|I’d rarely use it|I’d wear it out
C10|冰箱成精了，第一次开口对你说了什么？|听完心里一暖|听完想拔插头|Your fridge comes to life. What’s the first thing it says to you?|That made my day|I’m unplugging it
C10|你被困在时间循环里，每天都得重复什么安排？|想尽办法逃出去|永远循环也行|You’re stuck reliving the same day. What’s on the schedule?|Get me out of here|I could do this forever
C10|你发现衣柜深处有一扇门。推开通往哪里？|看一眼就关上|进去就不想回来|There’s a door at the back of your closet. Where does it lead?|One peek is enough|I’d never come back
C10|你当上地球总统，第一条新规定是什么？|没人理我|全人类起立鼓掌|You’re elected President of Earth. What’s your first new rule?|Everyone ignores it|The whole planet cheers
`;
  // Chinese, then English. The first twelve setups have one blank, the others have two.
  const setups = `
我们公司取消了年终奖，改发{1}。|Instead of a year-end bonus, we got {1}.
这家酒店的总统套房，贵就贵在{1}。|What makes the presidential suite so expensive? It’s {1}.
气氛最浪漫的时候，服务员端来了{1}。|Just as things got romantic, the waiter brought out {1}.
爸妈说给我留了传家宝。打开一看，竟然是{1}。|I finally unwrapped the family heirloom. It was {1}.
外星人研究了地球这么久，只带走了{1}。|After studying Earth for years, the aliens took home just one thing. It was {1}.
下次再有人问我成功的秘诀，我就说是{1}。|The next time someone asks for the secret to my success, I’m going with {1}.
博物馆最贵的展品失窃了，现场只剩下{1}。|The museum’s most valuable exhibit vanished. All that remained was {1}.
我在交友软件上最吸引人的照片里有{1}。|The star of my best dating profile photo is {1}.
这家健身房唯一的退卡理由是{1}。|The only way to get out of this gym membership is to show proof of {1}.
我愿意签保密协议，前提是能得到{1}。|I’ll sign the nondisclosure agreement in exchange for {1}.
医生让我少看手机，我决定试试{1}。|To cut my screen time, I’m trying {1}.
我家狗当上小区保安以后，首先查获了{1}。|My dog’s first big find as a security guard was {1}.
本来以为盲盒里是{1}，结果打开一看是{2}。|I ordered a mystery box hoping for {1}. I got {2}.
我们分手是因为{1}，复合是因为{2}。|We broke up over {1} and got back together because of {2}.
带去荒岛的是{1}，回来时多了{2}。|I took {1} to a desert island and came back with {2}.
订婚宴上，大家都在聊{1}，直到有人拿出了{2}。|Everyone at the engagement party was talking about {1} until someone brought out {2}.
爸妈以为我花钱买了{1}。其实我投资了{2}。|My parents think I spent my savings on {1}. I actually invested in {2}.
昨天热搜第一是{1}，今天已经被{2}挤下去了。|Yesterday, {1} went viral. Today, the internet has moved on to {2}.
我拿{1}去当铺，老板只肯给我{2}。|I took {1} to a pawnshop. The best they could offer was {2}.
这家航空公司取消了{1}，免费提供{2}作为补偿。|Our airline discontinued {1}. Please accept {2} as compensation.
`;
  const answers = `
一封来自前任的推荐信|a letter of recommendation from my ex
一把只在室内能用的雨伞|an indoor-only umbrella
一段长达半小时的语音|a half-hour voice message
一张取消团建的通知|a notice canceling the company retreat
一只戴着假发的鹅|a goose in a wig
一份周一请假攻略|a guide to calling in sick on Mondays
一张写着“尽力了”的奖状|a certificate for trying
一只自带律师的猫|a cat with its own lawyer
一套给盆栽买的学区房|a condo in a good school district for my houseplant
三斤没有灵魂的西兰花|three pounds of soulless broccoli
一只负责催婚的鹦鹉|a parrot that keeps asking when I’ll get married
一本会自己写差评的日记|a diary that writes its own bad reviews
一道已经过期的赦免令|an expired royal pardon
一套只剩安装说明的家具|a furniture box containing only the instructions
一顿要提前一周排队的火锅|a hot pot with a weeklong waitlist
一袋按颗计费的空气|a bag of air sold by the molecule
一只比我会存钱的仓鼠|a hamster with better savings than mine
一场本来发条消息就能解决的会议|a meeting that could have been a text
一块写着“请勿阅读”的牌子|a sign that says “Do not read”
一个能帮你已读不回的机器人|a robot that leaves people on read for you
一段没关麦的真心话|a hot-mic confession
一套给蚊子做的牙套|braces for a mosquito
一位按笑声收费的观众|an audience member who charges by the laugh
一份外婆亲笔签名的身高预测|Grandma’s signed prediction of my adult height
一只正在准备考研的柴犬|a dog studying for grad school
一缸不会游泳的橡皮鸭|a tank of rubber ducks that can’t swim
一张亲戚关系流程图|a flowchart of my extended family
一条有独立卧室的锦鲤|a koi fish with its own bedroom
一盘还在冒烟的沙拉|a smoking salad
一套面向猫咪的房贷方案|a mortgage plan for cats
一张健身房的永久请假条|a lifetime excuse to skip the gym
一瓶标注产地的自来水|a bottle of single-origin tap water
一份上厕所也要打卡的作息表|a bathroom break time sheet
一辆刚考到驾照的购物车|a shopping cart with a fresh driver’s license
一只只回“收到”的海豚|a dolphin that only says “Noted”
一张只有我睁着眼的全家福|a family portrait where only I have my eyes open
一套反向降噪耳机|a pair of noise-amplifying headphones
一支给剩菜拍广告的团队|an advertising agency for leftovers
一份来自楼下邻居的脚步声报告|the downstairs neighbor’s report on my footsteps
一块带定位功能的肥皂|a GPS-enabled bar of soap
一只主修哲学的鸽子|a pigeon with a philosophy degree
一杯加了珍珠的热水|a cup of hot water with boba
一条只盖得住膝盖的加大号毯子|a king-size blanket that only covers my knees
一台需要鼓励才能工作的打印机|a printer that runs on compliments
一张我小时候写的欠条|an IOU from my childhood
一场没有新人的婚礼彩排|a wedding rehearsal without the couple
一位专门替人砍价的大爷|a retired guy who haggles for a living
一个只剩边角的生日蛋糕|the corners of a birthday cake
一双能自动绕开老板的鞋|shoes that automatically dodge my boss
一张不许截屏的聊天截图|a screenshot of a message saying “No screenshots”
一封扫地机器人写的辞职信|a resignation letter from the robot vacuum
一包假装自己是蔬菜的薯片|a bag of chips posing as vegetables
一只准点下班的看门狗|a guard dog that clocks out on time
一碗自称零卡的红烧肉|braised pork belly claiming to be calorie-free
一张自助餐黑名单|an all-you-can-eat buffet blacklist
一台只能拍别人后脑勺的相机|a camera that only photographs the backs of heads
一台替我叹气的咖啡机|a coffee machine that sighs for me
一根有自己经纪人的香蕉|a banana with a talent agent
一条神秘消失的裤腰带|a belt that vanished under mysterious circumstances
一份离职三年后才发的工牌|an employee badge issued three years after I quit
一把只能剪开自己包装的剪刀|scissors that only cut through their own packaging
一张前排围观邻居吵架的门票|a front-row ticket to the neighbors’ argument
一盒只剩牙签的水果拼盘|a fruit platter picked clean except for the toothpicks
一只想当独角兽的驴|a donkey with dreams of being a unicorn
一张可转让的发言机会券|a transferable coupon for a turn to speak
一包来自沙漠的进口沙子|a bag of imported desert sand
一条会念出搜索记录的围巾|a scarf that reads my search history aloud
一条全村共享的充电线|one charging cable for the entire village
一份标注了最佳躲人路线的地图|a map of the best routes for avoiding people
一只睡眠质量比我好的闹钟|an alarm clock that sleeps better than I do
一张没中奖但非常上镜的彩票|a losing lottery ticket with great cheekbones
一瓶新车味香水|a bottle of new-car perfume
一队给我打气的退休阿姨|a cheering squad of retired aunties
一个需要会员才能按的电梯按钮|a members-only elevator button
一把永远开不到正确那扇门的钥匙|a key to every door except the right one
一只正在试用期的招财猫|a lucky cat on probation
一张跟老板互换一天身份的体验券|a voucher to swap jobs with my boss for a day
一份只写了“再议”的年度计划|an annual plan that just says “Let’s revisit this”
一段由前任配音的导航|GPS directions voiced by my ex
一盆拒绝光合作用的绿植|a houseplant on a photosynthesis strike
一条比正片还长的预告片|a trailer longer than the movie
一份给泡面写的品鉴笔记|tasting notes for instant noodles
一台只会随机播放语音消息的音箱|a speaker that shuffles my voice messages
一枚专门表彰准时下班的勋章|a medal for leaving work on time
一位不肯透露魔术原理的会计|an accountant who won’t reveal the trick
一块需要排队预约的停车位|a parking spot with a waiting list
一份发给全公司的分手声明|a breakup announcement sent to the entire company
一个专门收纳其他盒子的盒子|a box for storing other boxes
一张由我妈填写的择偶标准表|a dating checklist filled out by my mom
一名给金鱼上游泳课的私教|a private swim coach for goldfish
`;

  const pad = (p, n, w) => p + String(n).padStart(w, '0'), rows = (a, b) => B.lines(a).concat(B.lines(b)), two = ([zh, en]) => [en, zh];
  const TOPICS = Object.fromEntries(B.lines(topics).map((t, i) => [pad('C', i + 1, 2), two(t)]));
  const QUESTIONS = rows(ranks, B.ranks).map((q, i) => ({ id: pad('HR', i + 1, 3), topic: q[0], q: [q[4], q[1]], lo: [q[5], q[2]], hi: [q[6], q[3]], hints: null }));
  for (const [id, ...l] of B.lines(B.hints)) QUESTIONS.find(q => q.id === id).hints = l.map(x => x.split('~'));
  const SETUPS = rows(setups, B.setups).map((s, i) => ({ id: pad('S', i + 1, 2), x: two(s), n: s[1].includes('{2}') ? 2 : 1 })), ANSWERS = rows(answers, B.answers).map((a, i) => ({ id: pad('P', i + 1, 2), x: two(a) }));
  const pair = l => l.map(([en, zh]) => [en, zh]), hands = B.lines(B.hands).map(([p, en, zh]) => ({ x: [en, zh], p: +p / 10 })), points = pair(B.lines(B.points)).map(x => ({ x }));
  const faces = B.lines(B.looks).map(([en, zh, f]) => ({ x: [en, zh], f: f.split('~').map(Number) })), fingers = B.lines(B.fingers).map(([en, zh, n]) => ({ x: [en, zh], n: +n })), says = s => s ? s.split('~').map(x => x.split('^')) : null;
  const texts = B.lines(B.pairs).map(([en, zh, en2, zh2, a, b]) => ({ x: [en, zh], alt: [en2, zh2], a: says(a), b: says(b) })), tag = (l, p) => l.map((t, i) => ({ id: p + i, ...t }));
  const TASKS = { hand: tag(hands, 'ha'), point: tag(points, 'po'), face: tag(faces, 'fa'), finger: tag(fingers, 'fi'), text: tag(texts, 'te') };
  const DUELS = B.lines(B.duels).map(([r, en, zh, a, b], i) => ({ id: 'pd' + i, r: +r, x: [en, zh], jokes: a.split('~').map((j, k) => [j, b.split('~')[k]]) }));

  // Nothing may be missing. A deck that was cut off stops the server right away instead of in the middle of a party.
  const count = { topics: [Object.keys(TOPICS).length, 10], questions: [QUESTIONS.length, 140], setups: [SETUPS.length, 36], answers: [ANSWERS.length, 140], hands: [TASKS.hand.length, 16], points: [TASKS.point.length, 16], faces: [TASKS.face.length, 16], fingers: [TASKS.finger.length, 16], texts: [TASKS.text.length, 22], duels: [DUELS.length, 39] };
  for (const k in count) if (count[k][0] !== count[k][1]) throw new Error(`The deck "${k}" has ${count[k][0]} entries instead of ${count[k][1]}`);
  return { TOPICS, QUESTIONS, SETUPS, ANSWERS, TASKS, DUELS };
});
