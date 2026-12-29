(function () {
  window.LydiaGame = window.LydiaGame || {};

  const WIDTH = 1280;
  const HEIGHT = 720;
  const WALK_Y = 598;
  const WALK_SPEED = 275;

  const speakerMeta = {
    lydia: { name: 'Lydia', cssClass: 'speaker-lydia' },
    mom: { name: '妈妈', cssClass: 'speaker-mom' },
    teacher: { name: '孟老师', cssClass: 'speaker-teacher' },
    friend: { name: '小伙伴', cssClass: 'speaker-friend' },
    sonali: { name: 'Ms. Sonali', cssClass: 'speaker-sonali' },
    yuanyuan: { name: 'Yuan Yuan', cssClass: 'speaker-yuanyuan' },
    joyce: { name: 'Joyce', cssClass: 'speaker-joyce' },
    hint: { name: '小提示', cssClass: 'speaker-hint' }
  };

  // Helper named lines referenced from game.js and room hotspots
  const dialogues = {
    opening: [
      {
        speaker: 'mom',
        text: 'Lydia，学校到啦！在学校要听孟老师的话，放学妈妈再来接你哦！',
        voiceId: 'l2MomDropoff'
      },
      {
        speaker: 'teacher',
        text: 'Lydia 早安！妈妈路上小心呀。Lydia，顺着校园路牌往里走，找到我们的 D8 教室吧！',
        voiceId: 'l2TeacherGreet'
      },
      {
        speaker: 'lydia',
        text: '好的孟老师！妈妈再见，我去找 D8 教室啦！',
        voiceId: 'l2LydiaDropoff'
      }
    ],
    teacherWelcomeD8: [
      {
        speaker: 'teacher',
        text: '太棒啦 Lydia，你顺利找到 D8 教室了！先把小书包放进你的储物格，再把午饭放到午饭架上吧！',
        voiceId: 'l2TeacherWelcomeD8'
      }
    ],
    putBackpack: [
      {
        speaker: 'lydia',
        text: '把小书包整齐放进写着我名字的储物格里啦！',
        voiceId: 'l2PutBackpack'
      }
    ],
    putLunch: [
      {
        speaker: 'lydia',
        text: '把午饭便当放到午饭架上啦，中午再吃！',
        voiceId: 'l2PutLunch'
      }
    ],
    needPutAway: [
      {
        speaker: 'lydia',
        text: '得先把书包和午饭放好，再开始上课哦！',
        voiceId: 'l2NeedPutAway'
      }
    ],
    teacherStartArt: [
      {
        speaker: 'teacher',
        text: '书包和午饭都放好啦，真乖！现在上美术课，请你拿一张画纸和彩色蜡笔，在课桌上画一朵太阳花交给我吧！',
        voiceId: 'l2TeacherStartArt'
      }
    ],
    getPaper: [
      {
        speaker: 'lydia',
        text: '拿到白白的画纸啦！再去拿彩色蜡笔就能画画了。',
        voiceId: 'l2GetPaper'
      }
    ],
    getCrayons: [
      {
        speaker: 'lydia',
        text: '拿到彩色蜡笔啦！回课桌画出最漂亮的太阳花吧！',
        voiceId: 'l2GetCrayons'
      }
    ],
    needArtSupplies: [
      {
        speaker: 'lydia',
        text: '画画还需要画纸和彩色蜡笔，先在教室里拿齐吧！',
        voiceId: 'l2NeedArtSupplies'
      }
    ],
    finishDrawing: [
      {
        speaker: 'lydia',
        text: '哇，大太阳花画好啦！快拿给孟老师看看吧！',
        voiceId: 'l2FinishDrawing'
      }
    ],
    teacherPraiseArtLunch: [
      {
        speaker: 'teacher',
        text: '画得太漂亮啦！我帮你贴到展示墙上。叮铃铃——中午到啦，快去午饭架拿上妈妈做的午饭，到餐桌吃午饭吧！',
        voiceId: 'l2TeacherPraiseArtLunch'
      }
    ],
    takeLunchToEat: [
      {
        speaker: 'lydia',
        text: '拿到午饭啦！闻起来好香，快去餐桌开动吧！',
        voiceId: 'l2TakeLunchToEat'
      }
    ],
    needLunchFirst: [
      {
        speaker: 'lydia',
        text: '先去午饭架把我的午饭拿过来，才能坐下吃午饭哦！',
        voiceId: 'l2NeedLunchFirst'
      }
    ],
    lunchComplete: [
      {
        speaker: 'lydia',
        text: '嗯，妈妈做的三明治和草莓太好吃啦！吃饱饱的，有力气去玩咯！',
        voiceId: 'l2EatingLunch'
      },
      {
        speaker: 'teacher',
        text: 'Lydia 吃得真香！现在是操场时间，右边通往操场的门打开啦，快去 Playground 玩吧！',
        voiceId: 'l2TeacherGoPlayground'
      }
    ],
    playSlide: [
      {
        speaker: 'lydia',
        text: '嗖——滑滑梯太好玩啦！',
        voiceId: 'l2PlaySlide'
      }
    ],
    playSwing: [
      {
        speaker: 'lydia',
        text: '秋千荡得好高呀，微风吹在脸上真舒服！',
        voiceId: 'l2PlaySwing'
      }
    ],
    playSandbox: [
      {
        speaker: 'lydia',
        text: '我在沙坑里堆了一座漂漂亮亮的小城堡！',
        voiceId: 'l2PlaySandbox'
      }
    ],
    friendAskBall: [
      {
        speaker: 'friend',
        text: 'Lydia，我的彩色小皮球滚进右边的灌木丛里啦，你能帮我捡回来吗？',
        voiceId: 'l2FriendAskBall'
      }
    ],
    foundBall: [
      {
        speaker: 'lydia',
        text: '找到彩色小皮球啦！快还给小伙伴吧！',
        voiceId: 'l2FoundBall'
      }
    ],
    friendThanks: [
      {
        speaker: 'friend',
        text: '太谢谢你啦 Lydia，你真是个热心的好朋友！',
        voiceId: 'l2FriendThanks'
      }
    ],
    dismissalBell: [
      {
        speaker: 'lydia',
        text: '叮铃铃——放学铃响啦！回 D8 教室拿上我的书包、午饭盒和太阳花画作，再去校道找妈妈吧！',
        voiceId: 'l2DismissalBell'
      }
    ],
    packBackpack: [
      {
        speaker: 'lydia',
        text: '背上小书包准备回家啦！',
        voiceId: 'l2PackBackpack'
      }
    ],
    packLunchbox: [
      {
        speaker: 'lydia',
        text: '把吃得干干净净的午饭盒也带上回家！',
        voiceId: 'l2PackLunchbox'
      }
    ],
    packArtwork: [
      {
        speaker: 'lydia',
        text: '拿上我画的大太阳花，待会儿要送给妈妈看！',
        voiceId: 'l2PackArtwork'
      }
    ],
    teacherStillSchool: [
      {
        speaker: 'teacher',
        text: '还没放学呢 Lydia，先去教室和操场完成今天的活动吧！',
        voiceId: 'l2TeacherStillSchool'
      }
    ],
    missingDismissalItems: [
      {
        speaker: 'teacher',
        text: 'Lydia 等一下哦，你还有东西落在 D8 教室里呢！记得把书包、午饭盒和太阳花画作都带齐，我们才能放学哦。',
        voiceId: 'l2TeacherMissingItems'
      },
      {
        speaker: 'lydia',
        text: '哎呀，我这就回 D8 教室把落下的东西拿齐！',
        voiceId: 'l2LydiaGoBackPack'
      }
    ],
    readyToGoHome: [
      {
        speaker: 'teacher',
        text: '东西都带齐啦！Lydia 今天找教室、画太阳花、乖乖吃午饭还帮了小伙伴，真棒！明天见哦！',
        voiceId: 'l2TeacherGoodbye'
      },
      {
        speaker: 'mom',
        text: '哇，这朵太阳花画得真好看！快上车吧 Lydia，我们回家咯！',
        voiceId: 'l2MomPickup'
      },
      {
        speaker: 'lydia',
        text: '孟老师再见！妈妈，我今天在学校玩得超级开心！',
        voiceId: 'l2LydiaGoHome'
      }
    ],
    sonaliWelcomeD7: [
      {
        speaker: 'sonali',
        text: '早安 Lydia！我是 Ms. Sonali。欢迎来 D7 教室，不过这里不是你的班级哦，你应该去旁边的 D8 教室找孟老师！',
        voiceId: 'l2SonaliNotYourClass'
      },
      {
        speaker: 'lydia',
        text: '谢谢 Ms. Sonali！那我和好朋友 Yuan Yuan 还有 Joyce 打个招呼，马上就去 D8 教室啦！',
        voiceId: 'l2LydiaReplySonali'
      }
    ],
    chatYuanYuan: [
      {
        speaker: 'lydia',
        text: '嗨 Yuan Yuan！原来你在 D7 教室玩积木呀，我差点走错班啦！',
        voiceId: 'l2LydiaToYuanYuan'
      },
      {
        speaker: 'yuanyuan',
        text: '嗨 Lydia！我是 Yuan Yuan，好开心见到你！快去旁边的 D8 教室吧，下课一起玩哦！',
        voiceId: 'l2YuanYuanReply'
      }
    ],
    chatJoyce: [
      {
        speaker: 'lydia',
        text: '嗨 Joyce！早上好呀，你在 D7 教室看绘本呢！',
        voiceId: 'l2LydiaToJoyce'
      },
      {
        speaker: 'joyce',
        text: '早上好 Lydia！我是 Joyce，你的 D8 教室就在隔壁哦，待会儿操场见！',
        voiceId: 'l2JoyceReply'
      }
    ],
    d7ClosedPlayground: [
      {
        speaker: 'lydia',
        text: 'D7 教室的门关着呢，Ms. Sonali、Yuan Yuan 和 Joyce 都去操场玩啦！',
        voiceId: 'l2D7ClosedPlayground'
      }
    ],
    chatYuanYuanPlayground: [
      {
        speaker: 'lydia',
        text: 'Yuan Yuan！你真的来操场啦，我们一起玩滑梯和秋千吧！',
        voiceId: 'l2PgLydiaToYuanYuan'
      },
      {
        speaker: 'yuanyuan',
        text: '耶，Lydia！太棒啦，我是 Yuan Yuan，操场的阳光好暖和，我们一起玩个痛快！',
        voiceId: 'l2PgYuanYuanReply'
      }
    ],
    chatJoycePlayground: [
      {
        speaker: 'lydia',
        text: 'Joyce！你也来操场玩啦，你看那个沙坑城堡好漂亮呀！',
        voiceId: 'l2PgLydiaToJoyce'
      },
      {
        speaker: 'joyce',
        text: '嗨 Lydia！我是 Joyce，我们一起堆沙子、玩滑梯，今天在学校太开心啦！',
        voiceId: 'l2PgJoyceReply'
      }
    ]
  };

  function getRoomMapId(roomId) {
    if (roomId === 'corridor_west') return 'courtyard';
    if (roomId === 'classroom_d7') return 'corridor_east';
    return roomId;
  }

  const roomMapOrder = [
    { id: 'dropoff', label: '校道' },
    { id: 'courtyard', label: '中庭' },
    { id: 'corridor_east', label: 'D区' },
    { id: 'classroom', label: 'D8教室' },
    { id: 'playground', label: '操场' }
  ];

  const rooms = {
    dropoff: {
      id: 'dropoff',
      name: '学校 · 校道接送点',
      shortName: '校道',
      surface: 'concrete',
      walkBounds: { minX: 115, maxX: 1125 },
      defaultSpawnX: 255,
      hotspots: [
        {
          id: 'teacher_dropoff',
          type: 'npc',
          label: '孟老师',
          actionVerb: '说话',
          rect: { x: 525, y: 270, w: 120, h: 325 },
          walkTargetX: 465,
          faceDir: 1
        },
        {
          id: 'pickup_car',
          type: 'npc',
          label: '妈妈的车',
          actionVerb: '回家',
          rect: { x: 110, y: 345, w: 390, h: 245 },
          walkTargetX: 460,
          faceDir: -1,
          visible: function (state) {
            return state.l2.stage === 'pack_up';
          }
        },
        {
          id: 'school_gate',
          type: 'portal',
          label: '进入校园',
          actionVerb: '进入',
          rect: { x: 1030, y: 215, w: 205, h: 380 },
          walkTargetX: 1105,
          faceDir: 1,
          targetRoom: 'courtyard',
          targetSpawnX: 165,
          targetFaceDir: 1
        }
      ]
    },

    courtyard: {
      id: 'courtyard',
      name: '校园 · 大树中庭',
      shortName: '中庭',
      surface: 'concrete',
      walkBounds: { minX: 130, maxX: 1135 },
      defaultSpawnX: 165,
      hotspots: [
        {
          id: 'to_dropoff',
          type: 'portal',
          label: '回校道',
          actionVerb: '返回',
          rect: { x: 30, y: 225, w: 155, h: 370 },
          walkTargetX: 145,
          faceDir: -1,
          targetRoom: 'dropoff',
          targetSpawnX: 1065,
          targetFaceDir: -1
        },
        {
          id: 'arch_west',
          type: 'portal',
          label: 'C 区走廊',
          actionVerb: '进入',
          rect: { x: 250, y: 230, w: 175, h: 300 },
          walkTargetX: 335,
          faceDir: -1,
          targetRoom: 'corridor_west',
          targetSpawnX: 1085,
          targetFaceDir: -1
        },
        {
          id: 'campus_sign',
          type: 'inspect',
          label: '校园指路牌',
          actionVerb: '查看',
          rect: { x: 560, y: 315, w: 170, h: 175 },
          walkTargetX: 645,
          faceDir: 1,
          speaker: 'lydia',
          text: '路牌写着左边是 C 区，右边是 D 区走廊！我的 D8 教室一定在右边！',
          voiceId: 'l2SignHint'
        },
        {
          id: 'flowerbed',
          type: 'inspect',
          label: '大树花坛',
          actionVerb: '看看',
          rect: { x: 790, y: 410, w: 190, h: 130 },
          walkTargetX: 880,
          faceDir: 1,
          speaker: 'lydia',
          text: '校园大树下面的小花开得真好看！',
          voiceId: 'l2Flowerbed'
        },
        {
          id: 'to_east',
          type: 'portal',
          label: 'D 区走廊',
          actionVerb: '前往',
          rect: { x: 1065, y: 215, w: 185, h: 380 },
          walkTargetX: 1120,
          faceDir: 1,
          targetRoom: 'corridor_east',
          targetSpawnX: 165,
          targetFaceDir: 1
        }
      ]
    },

    corridor_west: {
      id: 'corridor_west',
      name: '校园 · C 区走廊',
      shortName: 'C区',
      surface: 'tile',
      walkBounds: { minX: 170, maxX: 1125 },
      defaultSpawnX: 1085,
      hotspots: [
        {
          id: 'door_c4',
          type: 'inspect',
          label: 'C4 图书角',
          actionVerb: '敲门',
          rect: { x: 255, y: 235, w: 165, h: 300 },
          walkTargetX: 335,
          faceDir: 1,
          speaker: 'lydia',
          text: '这是 C4 图书角，里面有好多绘本呀！不过我的教室是 D8，得回中庭往右找。',
          voiceId: 'l2DoorC4'
        },
        {
          id: 'door_c5',
          type: 'inspect',
          label: 'C5 音乐室',
          actionVerb: '敲门',
          rect: { x: 600, y: 235, w: 165, h: 300 },
          walkTargetX: 682,
          faceDir: 1,
          speaker: 'lydia',
          text: '这是 C5 音乐室，听到小钢琴的声音啦！我的教室是 D8 哦。',
          voiceId: 'l2DoorC5'
        },
        {
          id: 'west_back_courtyard',
          type: 'portal',
          label: '回大树中庭',
          actionVerb: '返回',
          rect: { x: 1055, y: 215, w: 185, h: 380 },
          walkTargetX: 1110,
          faceDir: 1,
          targetRoom: 'courtyard',
          targetSpawnX: 350,
          targetFaceDir: 1
        }
      ]
    },

    corridor_east: {
      id: 'corridor_east',
      name: '校园 · D 区走廊',
      shortName: 'D区',
      surface: 'tile',
      walkBounds: { minX: 145, maxX: 1115 },
      defaultSpawnX: 165,
      hotspots: [
        {
          id: 'east_back_courtyard',
          type: 'portal',
          label: '回大树中庭',
          actionVerb: '返回',
          rect: { x: 35, y: 215, w: 165, h: 380 },
          walkTargetX: 155,
          faceDir: -1,
          targetRoom: 'courtyard',
          targetSpawnX: 1065,
          targetFaceDir: -1
        },
        {
          id: 'door_d6',
          type: 'inspect',
          label: 'D6 科学室',
          actionVerb: '敲门',
          rect: { x: 280, y: 235, w: 165, h: 300 },
          walkTargetX: 362,
          faceDir: 1,
          speaker: 'lydia',
          text: '这是 D6 科学室，桌上有放大镜！继续往右找找 D8 吧。',
          voiceId: 'l2DoorD6'
        },
        {
          id: 'door_d7',
          type: 'portal',
          label: 'D7 教室',
          actionVerb: '进入',
          rect: { x: 585, y: 235, w: 165, h: 300 },
          walkTargetX: 667,
          faceDir: 1,
          targetRoom: 'classroom_d7',
          targetSpawnX: 185,
          targetFaceDir: 1,
          visible: function (state) {
            return state.l2.stage !== 'playground' && state.l2.stage !== 'pack_up';
          }
        },
        {
          id: 'door_d7_closed',
          type: 'l2_action',
          label: 'D7 教室（已去操场）',
          actionVerb: '查看',
          rect: { x: 585, y: 235, w: 165, h: 300 },
          walkTargetX: 667,
          faceDir: 1,
          visible: function (state) {
            return state.l2.stage === 'playground' || state.l2.stage === 'pack_up';
          }
        },
        {
          id: 'door_d8',
          type: 'portal',
          label: 'D8 教室',
          actionVerb: '进入',
          rect: { x: 895, y: 225, w: 185, h: 315 },
          walkTargetX: 988,
          faceDir: 1,
          targetRoom: 'classroom',
          targetSpawnX: 180,
          targetFaceDir: 1
        }
      ]
    },

    classroom_d7: {
      id: 'classroom_d7',
      name: 'D7 教室',
      shortName: 'D7教室',
      surface: 'wood',
      walkBounds: { minX: 150, maxX: 1120 },
      defaultSpawnX: 185,
      hotspots: [
        {
          id: 'door_d7_hallway',
          type: 'portal',
          label: '回 D 区走廊',
          actionVerb: '离开',
          rect: { x: 35, y: 220, w: 135, h: 325 },
          walkTargetX: 155,
          faceDir: -1,
          targetRoom: 'corridor_east',
          targetSpawnX: 667,
          targetFaceDir: -1
        },
        {
          id: 'yuanyuan',
          type: 'npc',
          label: 'Yuan Yuan',
          actionVerb: '打招呼',
          rect: { x: 355, y: 365, w: 120, h: 225 },
          walkTargetX: 330,
          faceDir: 1
        },
        {
          id: 'joyce',
          type: 'npc',
          label: 'Joyce',
          actionVerb: '打招呼',
          rect: { x: 645, y: 365, w: 120, h: 225 },
          walkTargetX: 615,
          faceDir: 1
        },
        {
          id: 'ms_sonali',
          type: 'npc',
          label: 'Ms. Sonali',
          actionVerb: '说话',
          rect: { x: 920, y: 265, w: 135, h: 325 },
          walkTargetX: 855,
          faceDir: 1
        }
      ]
    },

    classroom: {
      id: 'classroom',
      name: 'D8 教室',
      shortName: 'D8教室',
      surface: 'wood',
      walkBounds: { minX: 150, maxX: 1125 },
      defaultSpawnX: 180,
      hotspots: [
        {
          id: 'door_hallway',
          type: 'portal',
          label: '回 D 区走廊',
          actionVerb: '离开',
          rect: { x: 35, y: 220, w: 135, h: 325 },
          walkTargetX: 155,
          faceDir: -1,
          targetRoom: 'corridor_east',
          targetSpawnX: 965,
          targetFaceDir: -1
        },
        {
          id: 'cubby',
          type: 'l2_action',
          label: 'Lydia 的储物格',
          actionVerb: '储物格',
          rect: { x: 185, y: 315, w: 135, h: 245 },
          walkTargetX: 255,
          faceDir: -1
        },
        {
          id: 'lunch_shelf',
          type: 'l2_action',
          label: '午饭架',
          actionVerb: '午饭架',
          rect: { x: 335, y: 330, w: 130, h: 225 },
          walkTargetX: 398,
          faceDir: -1
        },
        {
          id: 'art_wall',
          type: 'l2_action',
          label: '太阳花画作',
          actionVerb: '取回',
          rect: { x: 520, y: 150, w: 115, h: 120 },
          walkTargetX: 575,
          faceDir: -1,
          visible: function (state) {
            return state.l2.wallHasArtwork && state.l2.stage === 'pack_up';
          }
        },
        {
          id: 'art_paper',
          type: 'l2_action',
          label: '画纸',
          actionVerb: '拿起',
          rect: { x: 485, y: 345, w: 105, h: 90 },
          walkTargetX: 535,
          faceDir: -1,
          visible: function (state) {
            return state.l2.stage === 'art_class' && !state.l2.holding.paper && !state.l2.holding.artwork && !state.l2.wallHasArtwork;
          }
        },
        {
          id: 'crayon_box',
          type: 'l2_action',
          label: '彩色蜡笔',
          actionVerb: '拿起',
          rect: { x: 605, y: 345, w: 100, h: 90 },
          walkTargetX: 650,
          faceDir: 1,
          visible: function (state) {
            return state.l2.stage === 'art_class' && !state.l2.holding.crayons && !state.l2.holding.artwork && !state.l2.wallHasArtwork;
          }
        },
        {
          id: 'lydia_desk',
          type: 'l2_action',
          label: 'Lydia 的课桌',
          actionVerb: '画画',
          rect: { x: 525, y: 455, w: 155, h: 115 },
          walkTargetX: 602,
          faceDir: 1,
          visible: function (state) {
            return state.l2.stage === 'art_class' && !state.l2.holding.artwork && !state.l2.wallHasArtwork;
          }
        },
        {
          id: 'lunch_table',
          type: 'l2_action',
          label: '午餐桌',
          actionVerb: '吃午饭',
          rect: { x: 720, y: 430, w: 175, h: 140 },
          walkTargetX: 805,
          faceDir: 1,
          visible: function (state) {
            return state.l2.stage === 'lunch_time';
          }
        },
        {
          id: 'teacher_class',
          type: 'npc',
          label: '孟老师',
          actionVerb: '说话',
          rect: { x: 925, y: 265, w: 120, h: 320 },
          walkTargetX: 865,
          faceDir: 1,
          visible: function (state) {
            return state.l2.teacherInD8;
          }
        },
        {
          id: 'door_playground',
          type: 'portal',
          label: '去操场',
          actionVerb: '进入',
          rect: { x: 1085, y: 220, w: 155, h: 325 },
          walkTargetX: 1110,
          faceDir: 1,
          targetRoom: 'playground',
          targetSpawnX: 165,
          targetFaceDir: 1,
          visible: function (state) {
            return state.l2.stage === 'playground' || state.l2.stage === 'pack_up';
          }
        }
      ]
    },

    playground: {
      id: 'playground',
      name: '校园 · 操场 (Playground)',
      shortName: '操场',
      surface: 'concrete',
      walkBounds: { minX: 145, maxX: 1120 },
      defaultSpawnX: 165,
      hotspots: [
        {
          id: 'back_to_classroom',
          type: 'portal',
          label: '回 D8 教室',
          actionVerb: '返回',
          rect: { x: 30, y: 220, w: 135, h: 375 },
          walkTargetX: 150,
          faceDir: -1,
          targetRoom: 'classroom',
          targetSpawnX: 1065,
          targetFaceDir: -1
        },
        {
          id: 'teacher_playground',
          type: 'npc',
          label: '孟老师',
          actionVerb: '说话',
          rect: { x: 165, y: 270, w: 100, h: 325 },
          walkTargetX: 285,
          faceDir: -1,
          visible: function (state) {
            return state.l2.stage === 'pack_up' && state.l2.teacherOnPlayground && !state.l2.teacherWalkingBackToD8;
          }
        },
        {
          id: 'slide',
          type: 'l2_action',
          label: '大滑梯',
          actionVerb: '玩耍',
          rect: { x: 195, y: 255, w: 165, h: 295 },
          walkTargetX: 275,
          faceDir: 1
        },
        {
          id: 'pg_yuanyuan',
          type: 'npc',
          label: 'Yuan Yuan',
          actionVerb: '打招呼',
          rect: { x: 375, y: 375, w: 90, h: 215 },
          walkTargetX: 390,
          faceDir: 1,
          visible: function (state) {
            return state.l2.stage === 'playground' || state.l2.stage === 'pack_up';
          }
        },
        {
          id: 'swing',
          type: 'l2_action',
          label: '秋千',
          actionVerb: '荡秋千',
          rect: { x: 485, y: 255, w: 150, h: 285 },
          walkTargetX: 560,
          faceDir: 1
        },
        {
          id: 'sandbox',
          type: 'l2_action',
          label: '沙坑城堡',
          actionVerb: '堆沙子',
          rect: { x: 655, y: 465, w: 140, h: 105 },
          walkTargetX: 725,
          faceDir: 1
        },
        {
          id: 'pg_joyce',
          type: 'npc',
          label: 'Joyce',
          actionVerb: '打招呼',
          rect: { x: 810, y: 375, w: 85, h: 215 },
          walkTargetX: 825,
          faceDir: 1,
          visible: function (state) {
            return state.l2.stage === 'playground' || state.l2.stage === 'pack_up';
          }
        },
        {
          id: 'classmate',
          type: 'npc',
          label: '小伙伴',
          actionVerb: '说话',
          rect: { x: 915, y: 360, w: 90, h: 225 },
          walkTargetX: 905,
          faceDir: 1
        },
        {
          id: 'lost_ball',
          type: 'l2_action',
          label: '彩色小皮球',
          actionVerb: '捡起',
          rect: { x: 1045, y: 410, w: 130, h: 140 },
          walkTargetX: 1065,
          faceDir: 1,
          visible: function (state) {
            return !state.l2.holding.ball && !state.l2.helpedFriend;
          }
        }
      ]
    }
  };

  function getHudSlots(state) {
    const l2 = state.l2;
    if (l2.stage === 'maze') {
      return [
        { id: 'slot-backpack', iconType: 'backpack', label: '书包', collected: l2.holding.backpack },
        { id: 'slot-lunch', iconType: 'lunch', label: '午饭', collected: l2.holding.lunch },
        { id: 'slot-d8', iconType: 'classroom', label: '找D8', collected: false }
      ];
    }
    if (l2.stage === 'put_away') {
      return [
        { id: 'slot-cubby', iconType: 'backpack', label: '放书包', collected: l2.cubbyHasBackpack },
        { id: 'slot-shelf', iconType: 'lunch', label: '放午饭', collected: l2.shelfHasLunch }
      ];
    }
    if (l2.stage === 'art_class') {
      return [
        { id: 'slot-paper', iconType: 'paper', label: '画纸', collected: l2.holding.paper || l2.holding.artwork || l2.wallHasArtwork },
        { id: 'slot-crayons', iconType: 'crayons', label: '蜡笔', collected: l2.holding.crayons || l2.holding.artwork || l2.wallHasArtwork },
        { id: 'slot-art', iconType: 'artwork', label: '太阳花', collected: l2.holding.artwork || l2.wallHasArtwork }
      ];
    }
    if (l2.stage === 'lunch_time') {
      return [
        { id: 'slot-take-lunch', iconType: 'lunch', label: '拿午饭', collected: l2.holding.lunch || l2.lunchEaten },
        { id: 'slot-eat', iconType: 'sandwich', label: '吃午饭', collected: l2.lunchEaten }
      ];
    }
    if (l2.stage === 'playground') {
      return [
        { id: 'slot-play', iconType: 'toy', label: '玩设施', collected: l2.playedToy },
        { id: 'slot-ball', iconType: 'ball', label: '还皮球', collected: l2.helpedFriend }
      ];
    }
    // pack_up
    return [
      { id: 'slot-pack-bp', iconType: 'backpack', label: '书包', collected: l2.holding.backpack },
      { id: 'slot-pack-lu', iconType: 'lunch', label: '午饭盒', collected: l2.holding.lunch },
      { id: 'slot-pack-art', iconType: 'artwork', label: '太阳花', collected: l2.holding.artwork }
    ];
  }

  function getDismissalCheckDialogue(state) {
    const h = state.l2.holding;
    if (h.backpack && h.lunch && h.artwork) {
      return {
        outcome: 'ready',
        lines: dialogues.readyToGoHome
      };
    }
    return {
      outcome: 'missing',
      lines: dialogues.missingDismissalItems
    };
  }

  function getHotspotDialogue(hs) {
    if (!hs || !hs.text) return null;
    return {
      speaker: hs.speaker || 'lydia',
      text: hs.text,
      voiceId: hs.voiceId || null
    };
  }

  function getVisibleHotspots(roomId, state) {
    const room = rooms[roomId];
    if (!room) return [];
    return room.hotspots.filter(function (hs) {
      if (typeof hs.visible === 'function') {
        return hs.visible(state);
      }
      return true;
    });
  }

  window.LydiaGame.Level2Data = {
    WIDTH: WIDTH,
    HEIGHT: HEIGHT,
    WALK_Y: WALK_Y,
    WALK_SPEED: WALK_SPEED,
    speakerMeta: speakerMeta,
    roomMapOrder: roomMapOrder,
    getRoomMapId: getRoomMapId,
    rooms: rooms,
    dialogues: dialogues,
    getHudSlots: getHudSlots,
    getDismissalCheckDialogue: getDismissalCheckDialogue,
    getHotspotDialogue: getHotspotDialogue,
    getVisibleHotspots: getVisibleHotspots
  };
})();
