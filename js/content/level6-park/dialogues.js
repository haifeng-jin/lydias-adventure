(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  const dialogues = {
    // ---- ACT 1: SATURDAY MORNING BEDROOM ----
    opening: [
      { speaker: 'lydia', text: '伸个大懒腰——哇，阳光照进来啦！今天是星期六，不用去上学哦！', voiceId: 'l6Open1' },
      { speaker: 'lydia', text: '太开心啦！快下楼去车库骑上我的粉色滑板车，去太空公园找番番和琳琳一起玩吧！', voiceId: 'l6Open2' }
    ],
    bedroomMomChat: [
      { speaker: 'mom', text: '周六早安呀 Lydia！粉色滑板车就在楼下车库停着呢，去太空公园找番番和琳琳玩要注意安全哦！', voiceId: 'l6BedroomMom' }
    ],
    inspectWindowSat: [
      { speaker: 'lydia', text: '周六的天空蓝蓝的，小鸟也在窗外唱歌，最适合去公园滑滑板车啦！', voiceId: 'l6InspectWindow' }
    ],
    inspectBedSat: [
      { speaker: 'lydia', text: '昨晚的梦境真好玩呀，今天周六我要在公园玩个痛快！', voiceId: 'l6InspectBed' }
    ],

    // ---- ACT 2: SATURDAY GARAGE -> PINK SCOOTER ----
    garageEnter: [
      { speaker: 'lydia', text: '哇，我的粉色滑板车正闪闪发光地等着我呢！快点击滑板车，出发去太空公园吧！', voiceId: 'l6GarageEnter' }
    ],
    rideScooterOut: [
      { speaker: 'lydia', text: '出发咯！咻咻咻——骑着粉色滑板车去太空公园找番番和琳琳啦！', voiceId: 'l6RideScooterOut' }
    ],
    inspectCarSat: [
      { speaker: 'lydia', text: '今天周六不坐小汽车，我要自己骑帅气的粉色滑板车去公园！', voiceId: 'l6InspectCarSat' }
    ],

    // ---- ACT 2.5: SCOOTER OBSTACLE ROAD (Home -> Space Park) ----
    scooterRoadStart: [
      { speaker: 'lydia', text: '出发去太空公园咯！路上有小水洼和小路锥，点一下屏幕就能骑着滑板车跳过去哦！', voiceId: 'l6ScooterRoadStart' }
    ],
    scooterRoadGood: [
      { speaker: 'lydia', text: '耶！跳得真高，轻松跨过去啦！', voiceId: 'l6ScooterRoadGood' }
    ],
    scooterRoadBump: [
      { speaker: 'lydia', text: '哎呀，差点压到小障碍啦！下次看到它早一点点屏幕起跳哦！', voiceId: 'l6ScooterRoadBump' }
    ],
    scooterRoadArrive: [
      { speaker: 'lydia', text: '太棒啦，所有障碍都跳过去啦！前面就是太空公园咯！', voiceId: 'l6ScooterRoadArrive' }
    ],

    // ---- ACT 3: SPACE PARK — ARRIVAL & FRIENDS ----
    parkArrive: [
      { speaker: 'lydia', text: '太空公园到啦！快停好粉色滑板车，去跟番番和琳琳打声招呼吧！', voiceId: 'l6ParkArrive' }
    ],
    greetFriends: [
      { speaker: 'fanfan', text: 'Lydia 你来啦！你的粉色滑板车好酷呀！', voiceId: 'l6GreetFanfan' },
      { speaker: 'linlin', text: '哈哈，Lydia 周六快乐！我们三个先在太空游乐场玩捉迷藏好不好？', voiceId: 'l6GreetLinlin' },
      { speaker: 'lydia', text: '好呀好呀！我数到三，番番和琳琳快去藏好咯——一、二、三，我来找你们啦！', voiceId: 'l6GreetLydia' }
    ],

    // ---- HIDE & SEEK ROUND 1 (Bubble Porthole + Charcoal Park Bench) ----
    foundFanfanR1: [
      { speaker: 'lydia', text: '哈哈！我看到透明泡泡窗里面有人眨眼睛啦——找到你咯，番番！', voiceId: 'l6FoundFanfanR1Lydia' },
      { speaker: 'fanfan', text: '哎呀，被你发现啦！这个太空泡泡窗太好认了，哈哈！', voiceId: 'l6FoundFanfanR1' }
    ],
    foundLinlinR1: [
      { speaker: 'lydia', text: '咯咯笑的声音是从灰色长椅后面传来的——找到你啦，琳琳！', voiceId: 'l6FoundLinlinR1Lydia' },
      { speaker: 'linlin', text: '嘻嘻，Lydia 的眼睛真尖呀！一下子就被你揪出来啦！', voiceId: 'l6FoundLinlinR1' }
    ],
    round1Complete: [
      { speaker: 'linlin', text: '第一轮都被 Lydia 找到啦！我们再来一轮更难的捉迷藏吧！', voiceId: 'l6Round1DoneLinlin' },
      { speaker: 'fanfan', text: '这次我们要藏在超级隐蔽的地方哦！Lydia 准备好了吗？一、二、三，来找我们吧！', voiceId: 'l6Round1DoneFanfan' }
    ],

    // ---- HIDE & SEEK ROUND 2 (White Rocket Fin + Left Park Bushes) ----
    foundFanfanR2: [
      { speaker: 'lydia', text: '白色火箭尾翼后面露出一只小袖子啦——番番，我又找到你咯！', voiceId: 'l6FoundFanfanR2Lydia' },
      { speaker: 'fanfan', text: '哇，连火箭后面都躲不过你的火眼金睛！Lydia 太厉害啦！', voiceId: 'l6FoundFanfanR2' }
    ],
    foundLinlinR2: [
      { speaker: 'lydia', text: '左边草丛在沙沙晃动，还有蝴蝶飞出来——琳琳，出来吧，找到你啦！', voiceId: 'l6FoundLinlinR2Lydia' },
      { speaker: 'linlin', text: '哈哈哈被发现啦！Lydia 是最棒的捉迷藏小冠军！', voiceId: 'l6FoundLinlinR2' }
    ],
    round2Complete: [
      { speaker: 'fanfan', text: '捉迷藏太好玩啦！接下来我们一起去转右下角的黄色太空齿轮，把太空火箭启动吧！', voiceId: 'l6Round2Done' }
    ],
    hideSpotEmpty: [
      { speaker: 'lydia', text: '这里没有人藏着呢，再仔细听听咯咯笑声，看看别的地方吧！', voiceId: 'l6HideEmpty' }
    ],

    // ---- SPACE PLAYGROUND ACTIVITIES (Gears -> Solar Jump -> Teal Slide) ----
    spinGearsDone: [
      { speaker: 'lydia', text: '咕噜咕噜转起来——哇！柱子顶上的大黄星星亮起来旋转啦！', voiceId: 'l6GearsLydia' },
      { speaker: 'fanfan', text: '三、二、一，太空火箭准备起飞！', voiceId: 'l6GearsFanfan' },
      { speaker: 'linlin', text: '好耶！接下来我们去中间的太阳系摸高板，比一比谁跳得最高吧！', voiceId: 'l6GearsLinlin' }
    ],
    jumpSolarDone: [
      { speaker: 'lydia', text: '嘿咻——我跳起来摸到土星的光环啦！', voiceId: 'l6JumpLydia' },
      { speaker: 'fanfan', text: '哇，我也摸到木星啦！跳高比赛太好玩了！', voiceId: 'l6JumpFanfan' },
      { speaker: 'linlin', text: '嘻嘻，最后一起去玩那条弯弯的青色太空大滑梯吧！', voiceId: 'l6JumpLinlin' }
    ],
    slidePlayDone: [
      { speaker: 'lydia', text: '哇呼——弯弯的青色滑梯滑下来凉风呼呼的，太刺激啦！', voiceId: 'l6SlideLydia' },
      { speaker: 'fanfan', text: '今天周六和 Lydia 一起玩得太开心啦！', voiceId: 'l6SlideFanfan' },
      { speaker: 'linlin', text: '天色慢慢暖起来啦，去骑你的粉色滑板车回家吧，下个周六我们再一起玩！', voiceId: 'l6SlideLinlin' }
    ],

    // ---- AMBIENT MISO & HONG KONG ACCENT OWNER (Always chat-able, never join kids' games!) ----
    misoChat1: [
      { speaker: 'miso', text: '汪汪！Lydia 你好呀！我叫 Miso，你看我今天穿的粉色小背心好不好看呀？汪汪！', voiceId: 'l6MisoChat1' }
    ],
    misoChat2: [
      { speaker: 'miso', text: '汪汪！你们玩捉迷藏好热闹呀，不过我要乖乖跟着主人散步，不能乱跑哦，汪！', voiceId: 'l6MisoChat2' }
    ],
    ownerChat1: [
      { speaker: 'misoOwner', text: '哈喽小朋友！这只白色拉布拉多叫 Miso 啦，它好乖的，看见你的粉色滑板车尾巴都摇不停呀！', voiceId: 'l6OwnerChat1' }
    ],
    ownerChat2: [
      { speaker: 'misoOwner', text: '周六天气这么好，我带 Miso 出来遛弯散散步啦。你们几个小朋友玩得开心点，不用管我们哦！', voiceId: 'l6OwnerChat2' }
    ],

    // ---- PLAYFUL CHAT WHEN CLICKING FRIENDS BETWEEN STEPS ----
    fanfanChat: [
      { speaker: 'fanfan', text: '哈哈，今天的太空公园真好玩！我们快去玩下一个项目吧！', voiceId: 'l6FanfanChat' }
    ],
    linlinChat: [
      { speaker: 'linlin', text: '嘻嘻，和 Lydia 还有番番在一起的周六最开心啦！', voiceId: 'l6LinlinChat' }
    ],

    // ---- GO HOME ENDING ON PINK SCOOTER ----
    scooterNotReady: [
      { speaker: 'lydia', text: '我的粉色滑板车好好停在这里呢！先和番番、琳琳把公园的游戏都玩完再骑回家吧！', voiceId: 'l6ScooterWait' }
    ],
    parkGoodbye: [
      { speaker: 'lydia', text: '番番、琳琳，还有 Miso 和叔叔再见啦！我骑着粉色滑板车回家咯！', voiceId: 'l6ByeLydia' },
      { speaker: 'fanfan', text: 'Lydia 拜拜！路上骑滑板车小心一点哦！', voiceId: 'l6ByeFanfan' },
      { speaker: 'misoOwner', text: '拜拜啦 Lydia！Miso 也跟你说再见呀，下周六公园见咯！', voiceId: 'l6ByeOwner' },
      { speaker: 'miso', text: '汪汪！拜拜 Lydia！', voiceId: 'l6ByeMiso' }
    ]
  };

  // Skin-magic Easter eggs for Level 6 new cast (Fanfan, Linlin, Miso, Miso Owner)
  const skinMagicBySpeaker = {
    fanfan: {
      rapunzel: [{ speaker: 'fanfan', text: '哇！Lydia 你的金色长发把我包成小毛毛虫啦，好痒哈哈！', voiceId: 'l6FanfanRapunzel' }],
      elsa: [{ speaker: 'fanfan', text: '啊呀好凉快！艾莎公主把我冻成太空小雪人啦！', voiceId: 'l6FanfanElsa' }],
      rainbow: [{ speaker: 'fanfan', text: '哇！彩虹公主的透视眼看到我口袋里的弹珠啦！', voiceId: 'l6FanfanRainbow' }],
      aurora: [{ speaker: 'fanfan', text: '呼噜——呼噜——睡美人的魔法好催眠……我还想玩捉迷藏呢……呼噜噜……', voiceId: 'l6FanfanAurora' }]
    },
    linlin: {
      rapunzel: [{ speaker: 'linlin', text: '嘻嘻，长发公主的金色大辫子软绵绵的，像大围巾一样！', voiceId: 'l6LinlinRapunzel' }],
      elsa: [{ speaker: 'linlin', text: '哇！亮晶晶的冰雪魔法把我变成晶莹剔透的小冰雕啦！', voiceId: 'l6LinlinElsa' }],
      rainbow: [{ speaker: 'linlin', text: '哈哈，彩虹公主的彩虹透视眼照得我全身亮晶晶的！', voiceId: 'l6LinlinRainbow' }],
      aurora: [{ speaker: 'linlin', text: '呼噜——呼噜——好温暖的睡美人魔法……琳琳也要打个小盹啦……呼噜噜……', voiceId: 'l6LinlinAurora' }]
    },
    miso: {
      rapunzel: [{ speaker: 'miso', text: '汪汪！金色长发挠得我背上好舒服呀，汪！', voiceId: 'l6MisoRapunzel' }],
      elsa: [{ speaker: 'miso', text: '汪呜！艾莎公主的冰晶雪花凉丝丝的好好玩呀！', voiceId: 'l6MisoElsa' }],
      rainbow: [{ speaker: 'miso', text: '汪汪！彩虹透视眼看到我肚子里刚吃的狗狗饼干啦！', voiceId: 'l6MisoRainbow' }],
      aurora: [{ speaker: 'miso', text: '呼噜——呼噜——汪……睡美人的魔法让我好想趴在草地上打呼噜……呼噜噜……', voiceId: 'l6MisoAurora' }]
    },
    misoOwner: {
      rapunzel: [{ speaker: 'misoOwner', text: '哎呀，长发公主的金色长发这么厉害呀，连我都缠住啦，哈哈！', voiceId: 'l6OwnerRapunzel' }],
      elsa: [{ speaker: 'misoOwner', text: '哇塞好凉爽呀！艾莎公主的冰雪魔法，大热天穿羽绒马甲都不热啦！', voiceId: 'l6OwnerElsa' }],
      rainbow: [{ speaker: 'misoOwner', text: '哇，彩虹公主的透视眼好犀利呀，看到我兜里装满 Miso 的零食啦！', voiceId: 'l6OwnerRainbow' }],
      aurora: [{ speaker: 'misoOwner', text: '呼噜——呼噜——睡美人的魔法真系好催眠呀……Miso 帮我看一下路……呼噜噜……', voiceId: 'l6OwnerAurora' }]
    }
  };

  const taskReminders = {
    l6_go_garage: [{ speaker: 'lydia', text: '点击右边的楼梯下楼去车库，骑上粉色滑板车出发吧！', voiceId: 'l6RemindGarage' }],
    l6_ride_scooter: [{ speaker: 'lydia', text: '点击车库里亮晶晶的粉色滑板车，骑着它去太空公园吧！', voiceId: 'l6RemindScooter' }],
    l6_greet_friends: [{ speaker: 'lydia', text: '点击公园里的番番或琳琳，和好朋友打招呼一起玩吧！', voiceId: 'l6RemindGreet' }],
    l6_hide_seek_1: [{ speaker: 'lydia', text: '第一轮捉迷藏开始啦！仔细找找太空泡泡窗和灰色长椅后面哦！', voiceId: 'l6RemindHide1' }],
    l6_hide_seek_2: [{ speaker: 'lydia', text: '第二轮捉迷藏啦！看看白色火箭尾翼后面和左边的草丛有没有人藏着！', voiceId: 'l6RemindHide2' }],
    l6_spin_gears: [{ speaker: 'lydia', text: '点击游乐场右下角的黄色太空齿轮，和番番、琳琳一起启动太空火箭吧！', voiceId: 'l6RemindGears' }],
    l6_jump_solar: [{ speaker: 'lydia', text: '点击游乐场中间的太阳系摸高板，比比谁跳得最高拍到星球吧！', voiceId: 'l6RemindJump' }],
    l6_slide_play: [{ speaker: 'lydia', text: '点击弯弯的青色太空大滑梯，痛快滑下来吧！', voiceId: 'l6RemindSlide' }],
    l6_go_home: [{ speaker: 'lydia', text: '点击停在左边的粉色滑板车，和番番、琳琳还有 Miso 告别回家吧！', voiceId: 'l6RemindHome' }]
  };

  // Kid-friendly voice prompts for Level 6 interactive minigames (zero reading required!)
  const minigameVoices = {
    gearsStart: { speaker: 'lydia', text: '快按住红色的摇柄，一圈一圈地转动黄色大齿轮，把三颗星星都点亮吧！', voiceId: 'l6MgGearsStart' },
    gearsStar1: { speaker: 'lydia', text: '哇，第一颗星星亮啦！继续转圈圈哦！', voiceId: 'l6MgGearsStar1' },
    gearsStar2: { speaker: 'lydia', text: '太棒啦，第二颗星星也亮了，还差最后一颗星星，加油！', voiceId: 'l6MgGearsStar2' },
    jumpStart: { speaker: 'lydia', text: '按住下面的大按钮蓄力，等能量升到星星的位置就松开，跳起来摸土星吧！', voiceId: 'l6MgJumpStart' },
    jumpLow: { speaker: 'lydia', text: '哎呀，力气差一点点哦！再多按住一会儿，等能量到星星的位置再松开试试！', voiceId: 'l6MgJumpLow' },
    jumpHigh: { speaker: 'lydia', text: '哇，用力太猛跳太高啦！能量刚到星星的位置就要快点松开哦！', voiceId: 'l6MgJumpHigh' },
    jumpWin: { speaker: 'lydia', text: '耶！刚好摸到土星啦，太棒啦！', voiceId: 'l6MgJumpWin' }
  };

  window.LydiaGame.Content.Level6ParkDialogues = {
    dialogues: dialogues,
    skinMagicBySpeaker: skinMagicBySpeaker,
    taskReminders: taskReminders,
    minigameVoices: minigameVoices
  };
})();
