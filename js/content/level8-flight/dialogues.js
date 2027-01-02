(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  const dialogues = {
    // ---- ACT 1: BOARDING & SEATBELT (SFO -> Beijing) ----
    opening: [
      {
        speaker: 'captain',
        text: '各位乘客大家好，欢迎搭乘暑期跨太平洋航班，从旧金山飞往北京！请系好安全带，准备起飞！',
        voiceId: 'l8FlOpen1'
      },
      {
        speaker: 'lydia',
        text: '太棒啦！我们要坐大飞机回中国过暑假咯！快点击我的靠窗座位，把安全带扣好吧！',
        voiceId: 'l8FlOpen2'
      }
    ],

    // ---- ACT 2: TAKEOFF & GOLDEN GATE BRIDGE ----
    seatbeltDone: [
      {
        speaker: 'lydia',
        text: '咔哒！安全带系得稳稳当当！大飞机起飞啦——呜呼，我们飞上蓝天咯！',
        voiceId: 'l8FlCaptainTakeoff'
      },
      {
        speaker: 'mom',
        text: '快看窗外呀 Lydia，下面就是旧金山湾和红红的金门大桥呢！点击亮晶晶的窗户看看云朵吧！',
        voiceId: 'l8FlMomWindow'
      }
    ],

    // ---- ACT 3: MAGICAL CLOUDS & AIRPLANE MEAL CART ----
    cloudsDone: [
      {
        speaker: 'lydia',
        text: '哇哈哈！天上的棉花糖云朵变成了小兔子、小恐龙和大彩虹，太神奇啦！',
        voiceId: 'l8FlCloudsDone'
      },
      {
        speaker: 'flightAttendant',
        text: '小朋友你好呀！美味的飞机餐推车来咯，快点击餐车一起吃香喷喷的空中大餐吧！',
        voiceId: 'l8FlAttendantMeal'
      }
    ],

    mealEnjoy: [
      {
        speaker: 'lydia',
        text: '嗯——热乎乎的米饭、面条还有甜甜的苹果汁，在云朵上面吃飞机餐太幸福啦！',
        voiceId: 'l8FlMealYum'
      },
      {
        speaker: 'dad',
        text: '吃饱啦！Lydia 快点一点椅背上的航线小地图，看看我们的飞机飞到太平洋哪里了！',
        voiceId: 'l8FlDadMap'
      }
    ],

    // ---- ACT 4: PACIFIC ROUTE MAP & STARRY NIGHT NAP ----
    routeMapView: [
      {
        speaker: 'lydia',
        text: '哇！小飞机正飞过蓝蓝的太平洋，马上就要飞向北京啦！',
        voiceId: 'l8FlMapLydia'
      },
      {
        speaker: 'mom',
        text: '天色慢慢黑下来咯，快点击粉色的飞机小毛毯，盖好被子在星空下美美睡一觉吧！',
        voiceId: 'l8FlMomSleep'
      }
    ],

    nightNap: [
      {
        speaker: 'lydia',
        text: '舱顶的小星星亮起来啦……晚安，太平洋上的月亮……呼噜噜……',
        voiceId: 'l8FlNapLydia'
      }
    ],

    sunriseArrive: [
      {
        speaker: 'captain',
        text: '各位乘客早上好，北京到了！欢迎来到北京！请带好随身物品下机领取行李。',
        voiceId: 'l8FlCaptainArrive'
      }
    ],

    // ---- ACT 5: BEIJING ARRIVAL BAGGAGE HALL ----
    baggageArrive: [
      {
        speaker: 'dad',
        text: '北京机场到达大厅到咯！快点击转动的行李转盘，帮我们找到贴着金色星星和粉色小兔子贴纸的大行李箱吧！',
        voiceId: 'l8FlBaggageIntro'
      }
    ],

    baggageFound: [
      {
        speaker: 'lydia',
        text: '耶！找到贴着金色星星和粉色小兔子贴纸的大行李箱啦！',
        voiceId: 'l8FlBaggageWinLydia'
      },
      {
        speaker: 'mom',
        text: 'Lydia 真厉害！咱们平安抵达北京啦，接下来准备坐复兴号高铁回吉林咯！',
        voiceId: 'l8FlBaggageWinMom'
      }
    ],

    // ---- AMBIENT FAMILY & CREW CHATS ----
    momCabinChat: [
      {
        speaker: 'mom',
        text: '暑假坐大飞机回北京真开心，Lydia 坐稳了好好看窗外的风景哦！',
        voiceId: 'l8FlMomChat'
      }
    ],
    dadCabinChat: [
      {
        speaker: 'dad',
        text: '等会儿到了北京拿上行李，我们就能坐复兴号高铁回吉林啦！',
        voiceId: 'l8FlDadChat'
      }
    ],
    attendantChat: [
      {
        speaker: 'flightAttendant',
        text: '欢迎乘机呀 Lydia！需要苹果汁或者小毛毯随时叫阿姨哦！',
        voiceId: 'l8FlAttendantChat'
      }
    ]
  };

  // Skin-magic Easter eggs for Flight Attendant (Mom reuses Level1Dialogues; Dad reuses Level2Dialogues)
  const skinMagicBySpeaker = {
    flightAttendant: {
      rapunzel: [
        {
          speaker: 'flightAttendant',
          text: '哇呀！长发公主的金色长发像闪亮的丝带，把阿姨轻轻缠住啦，好神奇！',
          voiceId: 'l8FlAttRapunzel'
        }
      ],
      elsa: [
        {
          speaker: 'flightAttendant',
          text: '哎呀好凉爽！艾莎公主的冰雪魔法让客舱里飘起亮晶晶的小雪花啦！',
          voiceId: 'l8FlAttElsa'
        }
      ],
      rainbow: [
        {
          speaker: 'flightAttendant',
          text: '哇塞！彩虹公主的透视眼看到阿姨口袋里藏着的飞机贴纸礼物啦！',
          voiceId: 'l8FlAttRainbow'
        }
      ],
      aurora: [
        {
          speaker: 'flightAttendant',
          text: '呼噜——呼噜——睡美人的魔法好温柔……阿姨也要在云朵里打个小盹啦……呼噜噜……',
          voiceId: 'l8FlAttAurora'
        }
      ]
    }
  };

  // Kid-friendly voice guidance for Level 8 minigames (zero reading required!)
  const minigameVoices = {
    beltStart: {
      speaker: 'lydia',
      text: '快点一点或者拉一拉金属插片，把飞机安全带咔哒一声扣紧吧！',
      voiceId: 'l8FlMgBeltStart'
    },
    beltWin: {
      speaker: 'lydia',
      text: '咔哒！安全带扣好啦，大飞机准备起飞咯！',
      voiceId: 'l8FlMgBeltWin'
    },
    cloudStart: {
      speaker: 'lydia',
      text: '快点一点窗外飘过的三朵大云朵，看看它们会变出什么惊喜吧！',
      voiceId: 'l8FlMgCloudStart'
    },
    cloudPop: {
      speaker: 'lydia',
      text: '哇，云朵变身啦！快再点下一朵云吧！',
      voiceId: 'l8FlMgCloudPop'
    },
    cloudWin: {
      speaker: 'lydia',
      text: '太棒啦！小兔子、小恐龙和大彩虹全都变出来啦！',
      voiceId: 'l8FlMgCloudWin'
    },
    bagStart: {
      speaker: 'lydia',
      text: '睁大眼睛看转盘哦，快点一下贴着金色星星和粉色小兔子贴纸的行李箱吧！',
      voiceId: 'l8FlMgBagStart'
    },
    bagWrong: {
      speaker: 'lydia',
      text: '哎呀，这不是我们家的哦，再找找贴着金色星星和粉色小兔子贴纸的箱子吧！',
      voiceId: 'l8FlMgBagWrong'
    },
    bagWin: {
      speaker: 'lydia',
      text: '太好啦，一下子就找到我们家的大行李箱啦！',
      voiceId: 'l8FlMgBagWin'
    }
  };

  // Reuse guiding lines cleanly for global task reminders (zero duplicate voice clips!)
  const taskReminders = {
    l8_seatbelt: [dialogues.opening[1]],
    l8_clouds: [dialogues.seatbeltDone[1]],
    l8_meal: [dialogues.cloudsDone[1]],
    l8_map: [dialogues.mealEnjoy[1]],
    l8_nap: [dialogues.routeMapView[1]],
    l8_baggage: [dialogues.baggageArrive[0]]
  };

  window.LydiaGame.Content.Level8FlightDialogues = {
    dialogues: dialogues,
    skinMagicBySpeaker: skinMagicBySpeaker,
    minigameVoices: minigameVoices,
    taskReminders: taskReminders
  };
})();
