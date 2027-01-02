(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  const dialogues = {
    // ---- ROOM 1: SFO CHECK-IN HALL ----
    opening: [
      { speaker: 'mom', text: 'Lydia 快看，我们到旧金山国际机场啦！今天要坐大飞机飞去北京，再回吉林老家过暑假咯！', voiceId: 'l7OpenMom' },
      { speaker: 'lydia', text: '哇，好大的机场呀！爸爸妈妈，快去前面柜台托运行李拿登机牌吧！', voiceId: 'l7OpenLydia' }
    ],
    agentAskLuggage: [
      { speaker: 'airportAgent', text: '小朋友你好呀！先把大行李箱贴好贴纸托运，阿姨就给你打印去北京的 A20 登机牌哦！', voiceId: 'l7AgentAskLuggage' }
    ],
    needBoardingPass: [
      { speaker: 'airportAgent', text: '行李托运好啦！快来柜台找阿姨领取去北京的 A20 登机牌吧！', voiceId: 'l7NeedBoardingPass' }
    ],
    checkinDone: [
      { speaker: 'airportAgent', text: '这是你们去北京的 A20 登机牌，请拿好哦！祝小朋友旅途愉快，快去右边过安检吧！', voiceId: 'l7CheckinDone' }
    ],

    // ---- ROOM 2: SFO SECURITY CHECKPOINT ----
    securityEnter: [
      { speaker: 'securityOfficer', text: '小朋友你好呀！请把小书包、水壶和爸爸的钥匙都放进蓝色安检筐里过 X 光机哦！', voiceId: 'l7SecurityEnter' }
    ],
    securityDone: [
      { speaker: 'securityOfficer', text: '东西全都安全通过 X 光机啦！现在大家一个一个走过安检门吧！', voiceId: 'l7SecurityDone' }
    ],
    archBeep: [
      { speaker: 'dad', text: '嘀嘀嘀——哎呀黄灯响啦！哈哈，是我兜里的小硬币忘记拿出来了，再走一次！', voiceId: 'l7ArchBeep' }
    ],
    archPass: [
      { speaker: 'lydia', text: '叮咚，绿灯亮啦！爸爸、妈妈还有我都通过安检咯，快去右边候机厅找 A20 登机口吧！', voiceId: 'l7ArchPass' }
    ],

    // ---- ROOM 3: SFO INTERNATIONAL GATE HALL ----
    windowPlane: [
      { speaker: 'lydia', text: '哇，窗外停着一架好大的蓝白大飞机！拖车在给它送行李，还有一架飞上蓝天啦！', voiceId: 'l7WindowPlane' }
    ],
    needWater: [
      { speaker: 'mom', text: '登机前先去蓝色饮水机把小水壶接满吧，长途飞北京就能随时喝水咯！', voiceId: 'l7NeedWater' }
    ],
    fillWater: [
      { speaker: 'lydia', text: '咕噜咕噜——蓝色饮水机帮我把水壶接满啦！现在快去找 A20 登机口吧！', voiceId: 'l7FillWater' }
    ],
    wrongGate: [
      { speaker: 'lydia', text: '登机牌上写的是 A20 登机口哦，再往旁边找找金色小飞机标志的 A20 吧！', voiceId: 'l7WrongGate' }
    ],
    boardSuccess: [
      { speaker: 'airportAgent', text: '嘀——绿灯亮！A20 登机牌刷好啦，欢迎登机，Lydia 一家北京见咯！', voiceId: 'l7BoardSuccess' }
    ],

    // ---- FAMILY CHAT & RAINBOW X-RAY EASTER EGG ----
    dadChat: [
      { speaker: 'dad', text: '哈哈，护照和登机牌爸爸都收好啦，Lydia 表现真棒，就像小小旅行家一样！', voiceId: 'l7DadChat' }
    ],
    rainbowXrayEgg: [
      { speaker: 'lydia', text: '哇！我的彩虹公主透视眼不用 X 光机也能看到筐里的东西亮晶晶的，好神奇呀！', voiceId: 'l7RainbowXrayEgg' }
    ]
  };

  // Pure voice guidance for Level 7 minigames (zero canvas text, zero reading required!)
  const minigameVoices = {
    tagStart: { speaker: 'lydia', text: '快点一点或者拖一拖，把小飞机和大熊猫贴纸贴到发光的行李箱框框里吧！', voiceId: 'l7MgTagStart' },
    tagOne: { speaker: 'lydia', text: '贴好一张啦！再把另一张贴纸也贴上去吧！', voiceId: 'l7MgTagOne' },
    tagWin: { speaker: 'lydia', text: '哇，两张贴纸都贴好啦！行李箱顺着传送带出发去飞机肚子咯！', voiceId: 'l7MgTagWin' },
    secStart: { speaker: 'lydia', text: '点一点或者拖一拖，把小书包、水壶和爸爸的车钥匙都放进蓝色安检筐吧！', voiceId: 'l7MgSecStart' },
    secItem: { speaker: 'lydia', text: '放好一个啦！继续把剩下的东西也放进蓝筐里吧！', voiceId: 'l7MgSecItem' },
    secWin: { speaker: 'lydia', text: '嘀——彩色 X 光机扫描完成！所有东西都干干净净安全过关啦！', voiceId: 'l7MgSecWin' }
  };

  // Unique fun Mandarin skin-magic reactions for Level 7 airport staff (8 lines)
  const skinMagicBySpeaker = {
    airportAgent: {
      rapunzel: [{ speaker: 'airportAgent', text: '哎呀，长发公主的金色长发像金色丝带一样把我绕起来啦，差点发不了登机牌咯！', voiceId: 'l7AgentRapunzel' }],
      elsa: [{ speaker: 'airportAgent', text: '哇，好清凉的冰雪魔法！把旧金山机场的夏天变得凉爽极啦！', voiceId: 'l7AgentElsa' }],
      rainbow: [{ speaker: 'airportAgent', text: '哇塞，彩虹公主的透视眼亮晶晶的，连我的登机牌打印纸都照出七彩光芒啦！', voiceId: 'l7AgentRainbow' }],
      aurora: [{ speaker: 'airportAgent', text: '呼噜——呼噜——睡美人的魔法好催眠……登机广播让我先打个小盹……呼噜噜……', voiceId: 'l7AgentAurora' }]
    },
    securityOfficer: {
      rapunzel: [{ speaker: 'securityOfficer', text: '哈哈，金色长发把我捆成大粽子啦！这可是最可爱的一次机场安检！', voiceId: 'l7OfficerRapunzel' }],
      elsa: [{ speaker: 'securityOfficer', text: '嘶——好凉快呀！艾莎公主把我冻成安检口亮晶晶的冰雕警官啦！', voiceId: 'l7OfficerElsa' }],
      rainbow: [{ speaker: 'securityOfficer', text: '哇！彩虹公主自带透视眼，比我们的 X 光安检机还要厉害呀！', voiceId: 'l7OfficerRainbow' }],
      aurora: [{ speaker: 'securityOfficer', text: '呼噜——呼噜——安检灯都是绿灯……警官叔叔先眯一小会儿……呼噜噜……', voiceId: 'l7OfficerAurora' }]
    }
  };

  // Main-task voice reminders reusing exact canonical dialogue entries (zero voice bloat!)
  const taskReminders = {
    l7_tag_luggage: [dialogues.opening[1]],
    l7_get_boarding_pass: dialogues.needBoardingPass,
    l7_go_security: dialogues.checkinDone,
    l7_security_scan: dialogues.securityEnter,
    l7_security_arch: dialogues.securityDone,
    l7_go_gate: dialogues.archPass,
    l7_fill_water: dialogues.needWater,
    l7_board_a20: dialogues.wrongGate
  };

  window.LydiaGame.Content.Level7AirportDialogues = {
    dialogues: dialogues,
    skinMagicBySpeaker: skinMagicBySpeaker,
    taskReminders: taskReminders,
    minigameVoices: minigameVoices
  };
})();
