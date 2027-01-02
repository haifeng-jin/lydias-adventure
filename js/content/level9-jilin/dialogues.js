(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  const dialogues = {
    // ---- ACT 1: BEIJING HSR STATION PLATFORM (HOT SUMMER VACATION) ----
    opening: [
      { speaker: 'mom', text: '暑假来啦！今天爸爸妈妈带 Lydia 坐银红相间的复兴号高铁，从北京回美丽的夏日吉林市看爷爷奶奶和姥爷姥姥咯！', voiceId: 'l9OpenMom' },
      { speaker: 'dad', text: '复兴号跑起来每小时能到三百五十公里，又快又稳！Lydia，我们先去检票机嘀一下车票吧！', voiceId: 'l9OpenDad' },
      { speaker: 'lydia', text: '耶！坐复兴号回夏日吉林市大团圆啦！我这就去检票机嘀车票！', voiceId: 'l9OpenLydia' }
    ],
    gateScan: [
      { speaker: 'lydia', text: '嘀——绿灯通过！检票成功啦！快点击前面银红色复兴号列车的车门上车吧！', voiceId: 'l9GateScan' }
    ],
    needGateFirst: [
      { speaker: 'lydia', text: '先去左边的检票机嘀一下车票，亮起绿灯再上复兴号列车哦！', voiceId: 'l9NeedGate' }
    ],
    boardTrain: [
      { speaker: 'lydia', text: '复兴号出发咯！呜——银红色的子弹头高铁加速冲向夏日吉林市啦！', voiceId: 'l9BoardTrain' }
    ],
    conductorStationChat: [
      { speaker: 'conductor', text: '小朋友你好呀，欢迎乘坐北京开往吉林的复兴号高铁！检完票亮起绿灯就可以从车门上车啦！', voiceId: 'l9ConductorStation' }
    ],
    momStationChat: [
      { speaker: 'mom', text: '暑假旅行箱妈妈和爸爸都拉好啦，Lydia 嘀完车票我们就一起上复兴号咯！', voiceId: 'l9MomStation' }
    ],
    dadStationChat: [
      { speaker: 'dad', text: '看这列流线型的银红色复兴号多酷呀，检完票点击车门就能上车出发啦！', voiceId: 'l9DadStation' }
    ],
    inspectBoard: [
      { speaker: 'lydia', text: '大屏幕写着北京到吉林，复兴号准点发车！夏天去松花江畔玩一定超级开心！', voiceId: 'l9InspectBoard' }
    ],

    // ---- ACT 2: FUXING HSR CABIN (350 KM/H SUMMER JOURNEY) ----
    cabinArrive: [
      { speaker: 'dad', text: '哇，头顶的速度表已经冲到三百五十公里每小时啦！Lydia，快点一点窗台上的金币，试试高铁立硬币挑战吧！', voiceId: 'l9CabinArriveDad' },
      { speaker: 'lydia', text: '哇塞，窗外绿油油的夏天田野飞得像闪电一样！我这就来试试在窗台上把大金币稳稳立起来！', voiceId: 'l9CabinArriveLydia' }
    ],
    coinChallengeDone: [
      { speaker: 'lydia', text: '哇——大金币稳稳地立在窗台上，一点儿都没晃倒！复兴号跑得这么快还这么稳呀！', voiceId: 'l9CoinDoneLydia' },
      { speaker: 'mom', text: 'Lydia 真棒！快点桌上的夏日小零食和冰镇西瓜汁，我们一边吃一边看窗外的松花江大桥吧！', voiceId: 'l9CoinDoneMom' }
    ],
    needCoinFirst: [
      { speaker: 'lydia', text: '先点击窗台上闪闪发光的金币，完成三百五十公里立硬币挑战，再来吃小零食和冰西瓜汁吧！', voiceId: 'l9NeedCoin' }
    ],
    trainSnacks: [
      { speaker: 'lydia', text: '咕咚咕咚，冰冰甜甜的西瓜汁和脆脆小零食真好吃！哇，窗外看到宽宽的蓝色松花江和绿色垂柳啦！', voiceId: 'l9TrainSnacks' },
      { speaker: 'conductor', text: '各位旅客，前方到站——吉林站！请带好随身行李下车，祝您夏日旅途愉快！', voiceId: 'l9ConductorArrive' },
      { speaker: 'dad', text: '美丽的夏日吉林市到啦！爷爷奶奶、姥爷姥姥都在松花江畔的小院里等着我们呢，快下车吧！', voiceId: 'l9DadArrive' }
    ],
    conductorCabinChat: [
      { speaker: 'conductor', text: '小旅客旅途愉快呀！复兴号正在以每小时三百五十公里平稳飞驰，快试试窗台立金币和桌上的夏日冰西瓜汁吧！', voiceId: 'l9ConductorCabin' }
    ],
    momCabinChat: [
      { speaker: 'mom', text: '夏天坐复兴号吹着凉爽的空调真舒服呀！先玩窗台立金币，再一起喝冰西瓜汁吃零食吧！', voiceId: 'l9MomCabin' }
    ],
    dadCabinChat: [
      { speaker: 'dad', text: '快看大车窗外面，青翠的夏日山坡和蓝晶晶的松花江越来越近啦！', voiceId: 'l9DadCabin' }
    ],

    // ---- ACT 3: SUMMER JILIN CITY SONGHUA RIVER REUNION COURTYARD ----
    jilinArrive: [
      { speaker: 'lydia', text: '哇！夏天的吉林市好美呀，绿绿的垂柳、粉色的荷花，还有闪闪发光的松花江！快去跟爷爷奶奶、姥爷姥姥打招呼吧！', voiceId: 'l9JilinArrive' }
    ],
    reunionGreet: [
      { speaker: 'grandpa', text: '哎哟，我们的乖孙女 Lydia 回来过暑假啦！快让爷爷好好看看，又长高啦！', voiceId: 'l9ReunionGreet' },
      { speaker: 'grandma', text: 'Lydia 宝贝可算盼到你啦！奶奶早就给你做好了香喷喷的锅包肉和大饺子，还冰了大红西瓜呢！', voiceId: 'l9GreetGrandma' },
      { speaker: 'waigong', text: '哈哈，Lydia 坐复兴号回来开心吗？夏天的松花江风吹着可凉快啦！', voiceId: 'l9GreetWaigong' },
      { speaker: 'waipo', text: '乖宝快进来歇歇！姥姥听说你还带了小礼物给我们呢，是不是呀？', voiceId: 'l9GreetWaipo' },
      { speaker: 'lydia', text: '爷爷、奶奶、姥爷、姥姥，我好想你们呀！我特意带了满满一篮子礼物，快点地上闪闪发光的礼物篮送给大家吧！', voiceId: 'l9GreetLydia' }
    ],
    giftsSharedDone: [
      { speaker: 'lydia', text: '太阳花画、小星星徽章、加州大甜橙和全家福照片全部送给大家啦！', voiceId: 'l9GiftsDoneLydia' },
      { speaker: 'grandma', text: '哈哈，大家都喜欢极了！快点击中间摆满美食的团圆大餐桌，全家一起吃锅包肉、饺子和冰西瓜庆祝吧！', voiceId: 'l9GiftsDoneGrandma' }
    ],
    needGreetFirst: [
      { speaker: 'lydia', text: '先去跟院子里的爷爷、奶奶、姥爷、姥姥开心打个招呼抱一抱吧！', voiceId: 'l9NeedGreet' }
    ],
    needGiftsFirst: [
      { speaker: 'lydia', text: '先把小礼物篮里的四份礼物送给爷爷奶奶和姥爷姥姥，再一起开动夏日团圆大餐吧！', voiceId: 'l9NeedGifts' }
    ],
    grandpaChat: [
      { speaker: 'grandpa', text: '爷爷最喜欢陪 Lydia 在夏天的松花江边看垂柳、散散步啦！', voiceId: 'l9GrandpaChat' }
    ],
    grandmaChat: [
      { speaker: 'grandma', text: '乖孙女多吃点锅包肉和冰镇大红西瓜，暑假在吉林市玩个痛快！', voiceId: 'l9GrandmaChat' }
    ],
    waigongChat: [
      { speaker: 'waigong', text: '哈哈，Lydia 在三百五十公里的复兴号上把硬币立住了，真厉害！', voiceId: 'l9WaigongChat' }
    ],
    waipoChat: [
      { speaker: 'waipo', text: '看到 Lydia 和爸爸妈妈回来一起过暑假，姥姥心里像吃了甜西瓜一样美！', voiceId: 'l9WaipoChat' }
    ],
    momJilinChat: [
      { speaker: 'mom', text: '回到夏天的吉林市，和爷爷奶奶、姥爷姥姥团聚在一起真幸福呀！', voiceId: 'l9MomJilinChat' }
    ],
    dadJilinChat: [
      { speaker: 'dad', text: '闻到锅包肉、饺子和冰西瓜的香味啦，快点击团圆大餐桌全家一起庆祝吧！', voiceId: 'l9DadJilinChat' }
    ],
    inspectRiver: [
      { speaker: 'lydia', text: '夏天的松花江蓝晶晶的，荷花开得粉嘟嘟的，绿绿的垂柳随风摆动，真凉爽呀！', voiceId: 'l9InspectRiver' }
    ],
    feastCelebrate: [
      { speaker: 'lydia', text: '哇，金黄酥脆的锅包肉、热腾腾的大饺子、冰甜的大红西瓜，还有酸甜的糖葫芦！太香啦！', voiceId: 'l9FeastCelebrate' },
      { speaker: 'grandpa', text: '来来来，全家一起干杯！欢迎我们的 Lydia 回到美丽的夏日吉林市！', voiceId: 'l9FeastGrandpa' },
      { speaker: 'waipo', text: '全家大团圆，祝我们的宝贝 Lydia 暑假天天开心，快快乐乐长大！', voiceId: 'l9FeastWaipo' },
      { speaker: 'mom', text: '干杯——夏日吉林市全家大团圆，最幸福的暑假开始咯！', voiceId: 'l9FeastAll' }
    ]
  };

  // Skin-magic Easter eggs for Level 9 new cast (conductor, grandpa, grandma, waigong, waipo)
  const skinMagicBySpeaker = {
    conductor: {
      rapunzel: [{ speaker: 'conductor', text: '哇呀，长发公主的金色长发像金色丝带一样把我卷住啦，比复兴号还神奇！', voiceId: 'l9ConductorRapunzel' }],
      elsa: [{ speaker: 'conductor', text: '哇塞好清凉呀！艾莎公主的冰雪魔法，大热天连高铁空调都省啦！', voiceId: 'l9ConductorElsa' }],
      rainbow: [{ speaker: 'conductor', text: '哈哈，彩虹公主的透视眼看到我兜里备好的儿童贴纸啦！', voiceId: 'l9ConductorRainbow' }],
      aurora: [{ speaker: 'conductor', text: '呼噜——呼噜——睡美人的魔法好温柔呀……下一站……吉林站……呼噜噜……', voiceId: 'l9ConductorAurora' }]
    },
    grandpa: {
      rapunzel: [{ speaker: 'grandpa', text: '哈哈哈哈，爷爷被 Lydia 的金色长发包成大粽子啦，好暖和呀！', voiceId: 'l9GrandpaRapunzel' }],
      elsa: [{ speaker: 'grandpa', text: '哎哟好凉快！大夏天艾莎公主给爷爷送来天然小冰雕，眼镜片都清凉啦！', voiceId: 'l9GrandpaElsa' }],
      rainbow: [{ speaker: 'grandpa', text: '哇塞，彩虹公主的透视眼看到爷爷刚偷吃的半块甜西瓜啦！', voiceId: 'l9GrandpaRainbow' }],
      aurora: [{ speaker: 'grandpa', text: '呼噜——呼噜——这睡美人魔法真灵……爷爷在柳树下打个夏盹……呼噜噜……', voiceId: 'l9GrandpaAurora' }]
    },
    grandma: {
      rapunzel: [{ speaker: 'grandma', text: '嘻嘻，乖孙女的金色大辫子软乎乎的，把奶奶缠得像份大礼物！', voiceId: 'l9GrandmaRapunzel' }],
      elsa: [{ speaker: 'grandma', text: '哇，亮晶晶的雪花魔法真凉爽，夏天做完锅包肉一下子就解暑啦！', voiceId: 'l9GrandmaElsa' }],
      rainbow: [{ speaker: 'grandma', text: '哈哈，七彩彩虹光照得奶奶闪闪发亮，像穿上魔法裙子一样！', voiceId: 'l9GrandmaRainbow' }],
      aurora: [{ speaker: 'grandma', text: '呼噜——呼噜——好甜的睡美人魔法……锅包肉留给乖宝吃……呼噜噜……', voiceId: 'l9GrandmaAurora' }]
    },
    waigong: {
      rapunzel: [{ speaker: 'waigong', text: '哇哈哈，长发公主力气真大，把姥爷捆得动弹不得啦！', voiceId: 'l9WaigongRapunzel' }],
      elsa: [{ speaker: 'waigong', text: '嘶——好爽快！艾莎公主的冰霜魔法比松花江的夏日江风还凉快！', voiceId: 'l9WaigongElsa' }],
      rainbow: [{ speaker: 'waigong', text: '哎呀不得了，彩虹透视眼照出姥爷兜里给 Lydia 藏的小零食啦！', voiceId: 'l9WaigongRainbow' }],
      aurora: [{ speaker: 'waigong', text: '呼噜——呼噜——睡美人魔法太催眠啦……姥爷先眯一会儿……呼噜噜……', voiceId: 'l9WaigongAurora' }]
    },
    waipo: {
      rapunzel: [{ speaker: 'waipo', text: '哎哟乖宝，你的金色长发像暖融融的金线一样把姥姥绕起来啦！', voiceId: 'l9WaipoRapunzel' }],
      elsa: [{ speaker: 'waipo', text: '哇，艾莎公主的冰雪魔法凉丝丝的，正好帮我们把大西瓜冰得更甜！', voiceId: 'l9WaipoElsa' }],
      rainbow: [{ speaker: 'waipo', text: '嘻嘻，彩虹公主的七彩魔法照得姥姥心里亮堂堂的，好漂亮呀！', voiceId: 'l9WaipoRainbow' }],
      aurora: [{ speaker: 'waipo', text: '呼噜——呼噜——睡美人宝贝的魔法好舒服……姥姥也打个小盹……呼噜噜……', voiceId: 'l9WaipoAurora' }]
    }
  };

  const taskReminders = {
    l9_scan_gate: [{ speaker: 'lydia', text: '点击北京高铁站台左边的检票机，嘀一下车票亮起绿灯吧！', voiceId: 'l9RemindGate' }],
    l9_board_train: [{ speaker: 'lydia', text: '检票通过啦！快点击银红色复兴号列车的车门上车出发吧！', voiceId: 'l9RemindBoard' }],
    l9_coin_balance: [{ speaker: 'lydia', text: '点击复兴号窗台上闪闪发光的大金币，挑战三百五十公里立硬币吧！', voiceId: 'l9RemindCoin' }],
    l9_train_snacks: [{ speaker: 'lydia', text: '点击小桌板上的夏日零食和冰西瓜汁，一边吃一边迎接吉林站到站吧！', voiceId: 'l9RemindSnacks' }],
    l9_greet_family: [{ speaker: 'lydia', text: '点击院子里的爷爷、奶奶、姥爷或姥姥，开心打个招呼吧！', voiceId: 'l9RemindGreet' }],
    l9_share_gifts: [{ speaker: 'lydia', text: '点击地上闪闪发光的礼物篮，把四份礼物送给爷爷奶奶和姥爷姥姥吧！', voiceId: 'l9RemindGifts' }],
    l9_reunion_feast: [{ speaker: 'lydia', text: '点击中间摆满锅包肉、饺子和冰西瓜的团圆餐桌，全家一起庆祝大团圆吧！', voiceId: 'l9RemindFeast' }]
  };

  // Pure voice guidance for Level 9 minigames (ZERO canvas text!)
  const minigameVoices = {
    coinStart: { speaker: 'lydia', text: '复兴号加速到三百五十公里啦！轻轻点一点窗台上的大金币，帮它稳稳立起来吧！', voiceId: 'l9MgCoinStart' },
    coinStep: { speaker: 'lydia', text: '哇，越来越稳啦！再轻轻点一下大金币，加油！', voiceId: 'l9MgCoinStep' },
    coinWin: { speaker: 'lydia', text: '耶！大金币在三百五十公里的复兴号上稳稳立住啦，一点儿都没倒！', voiceId: 'l9MgCoinWin' },
    giftStart: { speaker: 'lydia', text: '我给爷爷、奶奶、姥爷和姥姥准备了四份礼物！快点一点礼物或者头像，一份一份送给大家吧！', voiceId: 'l9MgGiftStart' },
    giftOne: { speaker: 'lydia', text: '太棒啦，收到礼物笑得真开心！再点下一份礼物送出去吧！', voiceId: 'l9MgGiftOne' },
    giftWin: { speaker: 'lydia', text: '四份礼物全部送完啦！爷爷奶奶和姥爷姥姥都超级开心！', voiceId: 'l9MgGiftWin' }
  };

  window.LydiaGame.Content.Level9JilinDialogues = {
    dialogues: dialogues,
    skinMagicBySpeaker: skinMagicBySpeaker,
    taskReminders: taskReminders,
    minigameVoices: minigameVoices
  };
})();
