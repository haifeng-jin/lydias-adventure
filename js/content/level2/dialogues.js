(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  const dadFirstMeet = [
    {
      speaker: 'lydia',
      text: '爸爸，今天怎么是你来接我？',
      voiceId: 'l2LydiaSeeDad'
    },
    {
      speaker: 'dad',
      text: '是呀，因为爸爸很爱你的！',
      voiceId: 'l2DadPickupReply'
    }
  ];

  const dadPickupLine = {
    speaker: 'dad',
    text: '哇，这朵太阳花画得真好看！快上车吧 Lydia，爸爸带你回家咯！',
    voiceId: 'l2DadPickup'
  };

  const lydiaGoHomeDadLine = {
    speaker: 'lydia',
    text: 'Ms. Meng 再见！爸爸，我今天在学校玩得超级开心！',
    voiceId: 'l2LydiaGoHomeDad'
  };

  const dialogues = {
    opening: [
      {
        speaker: 'mom',
        text: 'Lydia，学校到啦！在学校要听 Ms. Meng 的话，放学妈妈再来接你哦！',
        voiceId: 'l2MomDropoff'
      },
      {
        speaker: 'teacher',
        text: 'Lydia 早安！妈妈路上小心呀。Lydia，顺着校园路牌往里走，找到我们的 D8 教室吧！',
        voiceId: 'l2TeacherGreet'
      },
      {
        speaker: 'lydia',
        text: '好的 Ms. Meng！妈妈再见，我去找 D8 教室啦！',
        voiceId: 'l2LydiaDropoff'
      }
    ],
    blockEastNeedBook: [
      {
        speaker: 'lydia',
        text: '等一下！中庭地上好像掉了什么东西，先去看看再走吧！',
        voiceId: 'l2BlockEastNeedBook'
      }
    ],
    pickupStorybook: [
      {
        speaker: 'lydia',
        text: '咦，地上有一本故事书，封面上写着 Sherry 的名字！她今天还要用它做 Show and Tell 呢，我得赶快去还给她！',
        voiceId: 'l2PickupStorybook'
      }
    ],
    blockD8NeedBook: [
      {
        speaker: 'lydia',
        text: '先不能进 D8 教室哦，我得先把故事书还给 Sherry，她还要用它做 Show and Tell 呢！',
        voiceId: 'l2BlockD8NeedBook'
      }
    ],
    returnStorybookToSherry: [
      {
        speaker: 'lydia',
        text: 'Sherry！我在中庭地上捡到了你的故事书，快还给你，你今天还要用它做 Show and Tell 呢！',
        voiceId: 'l2LydiaReturnBook'
      },
      {
        speaker: 'sherry',
        text: '哇，太谢谢你啦 Lydia！我正到处找我的故事书呢，今天 Show and Tell 全靠你啦！快去旁边的 D8 教室找 Ms. Meng 吧，下课操场见！',
        voiceId: 'l2SherryThanksBook'
      }
    ],
    foundD8Complete: [
      {
        speaker: 'lydia',
        text: '故事书还给 Sherry 啦，我也顺利找到 D8 教室咯！进去找 Ms. Meng 上课吧！',
        voiceId: 'l2FoundD8Complete'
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
    mengHandoffArt: [
      {
        speaker: 'teacher',
        text: '书包和午饭都放好啦，真乖！接下来是美术课，我请 Ms. Sarah 过来带你画画哦！',
        voiceId: 'l2MengHandoffArt'
      }
    ],
    sarahStartArt: [
      {
        speaker: 'sarah',
        text: '嗨 Lydia！我是 Ms. Sarah！现在上美术课啦，请你拿一张画纸和彩色蜡笔，在课桌上画一朵太阳花交给我吧！',
        voiceId: 'l2SarahStartArt'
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
        text: '哇，大太阳花画好啦！快拿给 Ms. Sarah 看看吧！',
        voiceId: 'l2FinishDrawing'
      }
    ],
    sarahPraiseArt: [
      {
        speaker: 'sarah',
        text: '哇，Lydia，这朵太阳花画得太漂亮啦！我帮你贴到展示墙上。美术课结束咯，我先回去啦，Ms. Meng 马上回来陪你吃午饭哦！',
        voiceId: 'l2SarahPraiseArt'
      }
    ],
    mengStartLunch: [
      {
        speaker: 'teacher',
        text: '叮铃铃——中午到啦 Lydia！Ms. Sarah 把你的太阳花贴得真好看！快去午饭架拿上妈妈做的午饭，到餐桌吃午饭吧！',
        voiceId: 'l2MengStartLunch'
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
    rapunzelHairTie: [
      {
        speaker: 'teacher',
        text: '哈哈 Lydia，你的金色大辫子比教室里的跳绳还要长呀，把 Ms. Meng 都缠住啦！',
        voiceId: 'l2TeacherRapunzelHair'
      }
    ],
    missingDismissalItems: [
      {
        speaker: 'teacher',
        text: 'Lydia，你还有东西落在这间教室里呢！记得把书包、午饭盒和太阳花画作都拿齐，再去找妈妈回家哦。',
        voiceId: 'l2TeacherMissingItems'
      },
      {
        speaker: 'lydia',
        text: '好的 Ms. Meng，我现在就在教室里把落下的东西都拿齐！',
        voiceId: 'l2LydiaGoBackPack'
      }
    ],
    playgroundDismissal: [
      {
        speaker: 'teacher',
        text: '放学啦 Lydia，可以回家咯！记得先回 D8 教室，把你的书包、午饭盒和太阳花画作都拿齐哦。',
        voiceId: 'l2TeacherPlaygroundDismissal'
      },
      {
        speaker: 'lydia',
        text: '太好啦，放学咯！我这就回 D8 教室把书包、午饭盒和太阳花画作都拿齐！',
        voiceId: 'l2LydiaPlaygroundDismissal'
      }
    ],
    teacherAllPackedGoCar: [
      {
        speaker: 'teacher',
        text: '书包、午饭盒和太阳花画作都拿齐啦，真棒 Lydia！妈妈的车已经在校道接送点等你了，快去找妈妈上车回家吧！',
        voiceId: 'l2TeacherAllPackedGoCar'
      },
      {
        speaker: 'lydia',
        text: '好呀 Ms. Meng，我现在就去校道找妈妈！',
        voiceId: 'l2LydiaAllPackedGoCar'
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
        text: 'Ms. Meng 再见！妈妈，我今天在学校玩得超级开心！',
        voiceId: 'l2LydiaGoHome'
      }
    ],
    dadFirstMeet: dadFirstMeet,
    readyToGoHomeDadFirst: [
      dadFirstMeet[0],
      dadFirstMeet[1],
      {
        speaker: 'teacher',
        text: '东西都带齐啦！Lydia 今天找教室、画太阳花、乖乖吃午饭还帮了小伙伴，真棒！明天见哦！',
        voiceId: 'l2TeacherGoodbye'
      },
      lydiaGoHomeDadLine
    ],
    readyToGoHomeDad: [
      {
        speaker: 'teacher',
        text: '东西都带齐啦！Lydia 今天找教室、画太阳花、乖乖吃午饭还帮了小伙伴，真棒！明天见哦！',
        voiceId: 'l2TeacherGoodbye'
      },
      dadPickupLine,
      lydiaGoHomeDadLine
    ],
    sonaliWelcomeD7: [
      {
        speaker: 'sonali',
        text: '早安 Lydia！我是 Ms. Sonali。欢迎来 D7 教室，不过这里不是你的班级哦，你应该去旁边的 D8 教室找 Ms. Meng！',
        voiceId: 'l2SonaliNotYourClass'
      },
      {
        speaker: 'lydia',
        text: '谢谢 Ms. Sonali！那我和好朋友 Sherry 还有 Joyce 打个招呼，马上就去 D8 教室啦！',
        voiceId: 'l2LydiaReplySonali'
      }
    ],
    chatSherry: [
      {
        speaker: 'lydia',
        text: '嗨 Sherry！原来你在 D7 教室玩积木呀，我差点走错班啦！',
        voiceId: 'l2LydiaToSherry'
      },
      {
        speaker: 'sherry',
        text: '嗨 Lydia！我是 Sherry，好开心见到你！快去旁边的 D8 教室吧，下课一起玩哦！',
        voiceId: 'l2SherryReply'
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
        text: 'D7 教室的门关着呢，Ms. Sonali、Sherry 和 Joyce 都去操场玩啦！',
        voiceId: 'l2D7ClosedPlayground'
      }
    ],
    chatSherryPlayground: [
      {
        speaker: 'lydia',
        text: 'Sherry！你真的来操场啦，我们一起玩滑梯和秋千吧！',
        voiceId: 'l2PgLydiaToSherry'
      },
      {
        speaker: 'sherry',
        text: '耶，Lydia！太棒啦，我是 Sherry，操场的阳光好暖和，我们一起玩个痛快！',
        voiceId: 'l2PgSherryReply'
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

  const inspect = {
    campus_sign: {
      speaker: 'lydia',
      text: '路牌写着左边是 C 区，右边是 D 区走廊！我的 D8 教室一定在右边！',
      voiceId: 'l2SignHint'
    },
    flowerbed: {
      speaker: 'lydia',
      text: '校园大树下面的小花开得真好看！',
      voiceId: 'l2Flowerbed'
    },
    door_c4: {
      speaker: 'lydia',
      text: '这是 C4 图书角，里面有好多绘本呀！不过我的教室是 D8，得回中庭往右找。',
      voiceId: 'l2DoorC4'
    },
    door_c5: {
      speaker: 'lydia',
      text: '这是 C5 音乐室，听到小钢琴的声音啦！我的教室是 D8 哦。',
      voiceId: 'l2DoorC5'
    },
    door_d6: {
      speaker: 'lydia',
      text: '这是 D6 科学室，桌上有放大镜！继续往右找找 D8 吧。',
      voiceId: 'l2DoorD6'
    }
  };

  const taskReminders = {
    l2_pick_book: {
      speaker: 'lydia',
      text: '等一下！中庭地上好像掉了什么东西，先去看看再走吧！',
      voiceId: 'l2BlockEastNeedBook'
    },
    l2_return_book: {
      speaker: 'lydia',
      text: '我现在得赶紧把故事书还给 Sherry，她今天还要用它做 Show and Tell 呢！',
      voiceId: 'l2TaskReturnBook'
    },
    l2_find_d8: {
      speaker: 'lydia',
      text: '我现在得先找到我的 D8 教室，Ms. Meng 还在等我呢！',
      voiceId: 'l2TaskFindD8'
    },
    l2_put_away: {
      speaker: 'lydia',
      text: '我现在要先回 D8 教室，把书包和午饭放好才行！',
      voiceId: 'l2TaskPutAway'
    },
    l2_art_class: {
      speaker: 'lydia',
      text: '现在是美术课时间，我要回 D8 教室画太阳花交给 Ms. Sarah！',
      voiceId: 'l2TaskArtClass'
    },
    l2_lunch_time: {
      speaker: 'lydia',
      text: '中午到啦，我得回 D8 教室吃妈妈做的午饭呢！',
      voiceId: 'l2TaskLunchTime'
    },
    l2_playground: {
      speaker: 'lydia',
      text: '现在是操场自由活动时间，快去操场玩设施、帮帮小伙伴吧！',
      voiceId: 'l2TaskPlayground'
    },
    l2_pack_up: {
      speaker: 'lydia',
      text: '已经放学啦，我得赶紧回 D8 教室把书包、午饭盒和太阳花画作拿齐！',
      voiceId: 'l2TaskPackUp'
    },
    l2_go_home: {
      speaker: 'lydia',
      text: '东西都拿齐啦！妈妈已经在校道接送点等我了，快去坐车回家吧！',
      voiceId: 'l2TaskGoHome'
    }
  };

  const forgotCheck = {
    prompt: {
      speaker: 'mom',
      text: 'Lydia，放学啦！先想想有没有落下什么东西在教室里呀？我们要把东西都带齐了再回家哦。',
      voiceId: 'l2MomCheckForgot'
    },
    dadPrompt: {
      speaker: 'dad',
      text: 'Lydia，放学啦！先想想有没有落下什么东西在教室里呀？我们要把东西都带齐了再回家哦。',
      voiceId: 'l2DadCheckForgot'
    },
    byMask: {
      '000': {
        speaker: 'lydia',
        text: '哎呀，我的书包、午饭盒和太阳花画作都忘在 D8 教室啦！我这就回去拿！',
        voiceId: 'l2LydiaForgotAll'
      },
      '001': {
        speaker: 'lydia',
        text: '哎呀，我的书包和午饭盒还忘在 D8 教室里呢！我马上去拿！',
        voiceId: 'l2LydiaForgotBpLu'
      },
      '010': {
        speaker: 'lydia',
        text: '哎呀，我的书包和太阳花画作还忘在 D8 教室里呢！我马上去拿！',
        voiceId: 'l2LydiaForgotBpArt'
      },
      '100': {
        speaker: 'lydia',
        text: '哎呀，我的午饭盒和太阳花画作还忘在 D8 教室里呢！我马上去拿！',
        voiceId: 'l2LydiaForgotLuArt'
      },
      '011': {
        speaker: 'lydia',
        text: '哎呀，我忘了拿小书包啦！它还在 D8 教室的储物格里，我马上去拿！',
        voiceId: 'l2LydiaForgotBp'
      },
      '101': {
        speaker: 'lydia',
        text: '哎呀，我忘了拿午饭盒啦！它还在 D8 教室的午饭架上，我马上去拿！',
        voiceId: 'l2LydiaForgotLu'
      },
      '110': {
        speaker: 'lydia',
        text: '哎呀，我忘了拿太阳花画作啦！它还贴在 D8 教室的展示墙上，我马上去拿！',
        voiceId: 'l2LydiaForgotArt'
      }
    }
  };

  function getParentForgotCheck(holding, parent, opts) {
    const bp = holding && holding.backpack ? '1' : '0';
    const lu = holding && holding.lunch ? '1' : '0';
    const art = holding && holding.artwork ? '1' : '0';
    const prompt = parent === 'dad' ? forgotCheck.dadPrompt : forgotCheck.prompt;
    const base = [prompt, forgotCheck.byMask[bp + lu + art] || forgotCheck.byMask['110']];
    if (parent === 'dad' && opts && opts.includeFirstMeet) {
      return dadFirstMeet.concat(base);
    }
    return base;
  }

  function getDadReadyDialogue(alreadyGreeted) {
    return alreadyGreeted ? dialogues.readyToGoHomeDad : dialogues.readyToGoHomeDadFirst;
  }

  function getMomForgotCheck(holding) {
    return getParentForgotCheck(holding, 'mom');
  }

  function getDismissalCheck(holding, isDad, opts) {
    const o = opts || {};
    if (holding.backpack && holding.lunch && holding.artwork) {
      return {
        outcome: 'ready',
        lines: isDad ? getDadReadyDialogue(Boolean(o.dadGreeted)) : dialogues.readyToGoHome
      };
    }
    return {
      outcome: 'missing',
      lines: getParentForgotCheck(holding, isDad ? 'dad' : 'mom', {
        includeFirstMeet: Boolean(isDad && !o.dadGreeted)
      })
    };
  }

  function getInspect(hs) {
    return (hs && inspect[hs.id]) || null;
  }

  const rapunzelHairBySpeaker = {
    dad: [{ speaker: 'dad', text: '哇哈哈，爸爸被 Lydia 的长发卷成金色春卷啦，动弹不得咯！', voiceId: 'l2DadRapunzelHair' }],
    teacher: dialogues.rapunzelHairTie,
    sarah: [{ speaker: 'sarah', text: '哇，这亮晶晶的金色长发像用大画笔画出来的金丝带，太有艺术感啦！', voiceId: 'l2SarahRapunzelHair' }],
    sonali: [{ speaker: 'sonali', text: '哎呀 Lydia，这闪闪发亮的金色长发把 Ms. Sonali 包成一份大礼物啦！', voiceId: 'l2SonaliRapunzelHair' }],
    sherry: [{ speaker: 'sherry', text: '咯咯咯，好痒呀 Lydia！你的长发像故事书里的魔法金绳一样把我捆住啦！', voiceId: 'l2SherryRapunzelHair' }],
    joyce: [{ speaker: 'joyce', text: '嘻嘻，Lydia 的金色长发软绵绵的，像一条暖和的金黄色大围巾围在我身上！', voiceId: 'l2JoyceRapunzelHair' }],
    friend: [{ speaker: 'friend', text: '哇塞！Lydia 的金色长发像超级蜘蛛侠的丝一样，把我转圈圈包起来啦！', voiceId: 'l2FriendRapunzelHair' }]
  };

  const elsaFreezeBySpeaker = {
    dad: [{ speaker: 'dad', text: '哇哦，艾莎公主把爸爸冻成大冰棍啦，连眼镜片上都结出小雪花咯！', voiceId: 'l2DadElsaFreeze' }],
    teacher: [{ speaker: 'teacher', text: '嘶——好清凉呀 Lydia！Ms. Meng 变成 D8 教室门口闪闪发光的冰雪雕像啦！', voiceId: 'l2TeacherElsaFreeze' }],
    sarah: [{ speaker: 'sarah', text: '哇，好漂亮的冰蓝色水晶！Ms. Sarah 想用蓝色蜡笔把这朵大雪花画下来！', voiceId: 'l2SarahElsaFreeze' }],
    sonali: [{ speaker: 'sonali', text: '哎呀呀，好凉爽的魔法冰雪，把 Ms. Sonali 冻成一座亮晶晶的小冰山啦！', voiceId: 'l2SonaliElsaFreeze' }],
    sherry: [{ speaker: 'sherry', text: '啊呀，凉丝丝的好好玩！Lydia 你把我变成冰雪城堡里的水晶小人啦！', voiceId: 'l2SherryElsaFreeze' }],
    joyce: [{ speaker: 'joyce', text: '哇！冰块里面亮晶晶的，好像下起了一场只属于我们的魔法小雪呀！', voiceId: 'l2JoyceElsaFreeze' }],
    friend: [{ speaker: 'friend', text: '呜哇，好冷好酷！我被冻成一动不动的小冰雕啦，连拍皮球都停在空中咯！', voiceId: 'l2FriendElsaFreeze' }]
  };

  const rainbowXrayBySpeaker = {
    dad: [{ speaker: 'dad', text: '哎呀不得了，彩虹光束把爸爸照得透透的，晚上吃的大饺子都被你数清楚啦！', voiceId: 'l2DadRainbowXray' }],
    teacher: [{ speaker: 'teacher', text: '哇，七彩光芒照在身上好神奇呀，连 Ms. Meng 的小红花贴纸都发光啦！', voiceId: 'l2TeacherRainbowXray' }],
    sarah: [{ speaker: 'sarah', text: '红橙黄绿青蓝紫！Lydia 的彩虹透视眼就像打翻了一整盒发光的魔法颜料！', voiceId: 'l2SarahRainbowXray' }],
    sonali: [{ speaker: 'sonali', text: '好耀眼的彩虹魔法呀！把 Ms. Sonali 照得像万花筒一样五颜六色！', voiceId: 'l2SonaliRainbowXray' }],
    sherry: [{ speaker: 'sherry', text: '哇塞！彩虹公主照出我的小骨头在跳舞啦，亮晶晶的好像霓虹灯！', voiceId: 'l2SherryRainbowXray' }],
    joyce: [{ speaker: 'joyce', text: '嘻嘻，身上亮起七种颜色的彩虹光，就像披上了一件会发光的魔法雨衣！', voiceId: 'l2JoyceRainbowXray' }],
    friend: [{ speaker: 'friend', text: '酷毙啦！Lydia 的彩虹射线把我变成透明的酷炫小机器人啦！', voiceId: 'l2FriendRainbowXray' }]
  };

  const auroraSleepBySpeaker = {
    dad: [{ speaker: 'dad', text: '呼噜——呼噜——爸爸本来还想陪你玩一会儿呢……眼皮怎么打架啦……呼噜噜……', voiceId: 'l2DadAuroraSleep' }],
    teacher: [{ speaker: 'teacher', text: '呼噜——呼噜——同学们乖乖午睡哦……Ms. Meng 先打个小盹……呼噜噜……', voiceId: 'l2TeacherAuroraSleep' }],
    sarah: [{ speaker: 'sarah', text: '呼噜——呼噜——我在梦里画了一朵会打呼噜的大太阳花……呼噜噜……', voiceId: 'l2SarahAuroraSleep' }],
    sonali: [{ speaker: 'sonali', text: '呼噜——呼噜——这朵玫瑰魔法好香好暖和……D7 教室也进入午睡时间啦……呼噜噜……', voiceId: 'l2SonaliAuroraSleep' }],
    sherry: [{ speaker: 'sherry', text: '呼噜——呼噜——我的积木城堡还没搭完呢……怎么就钻进云朵被窝啦……呼噜噜……', voiceId: 'l2SherryAuroraSleep' }],
    joyce: [{ speaker: 'joyce', text: '呼噜——呼噜——绘本里的小星星都在跟我说晚安啦……呼噜噜……', voiceId: 'l2JoyceAuroraSleep' }],
    friend: [{ speaker: 'friend', text: '呼噜——呼噜——小皮球别乱跑呀……等我睡醒再接着踢……呼噜噜……', voiceId: 'l2FriendAuroraSleep' }]
  };

  window.LydiaGame.Content.Level2Dialogues = {
    dialogues: dialogues,
    rapunzelHairBySpeaker: rapunzelHairBySpeaker,
    elsaFreezeBySpeaker: elsaFreezeBySpeaker,
    rainbowXrayBySpeaker: rainbowXrayBySpeaker,
    auroraSleepBySpeaker: auroraSleepBySpeaker,
    inspect: inspect,
    taskReminders: taskReminders,
    forgotCheck: forgotCheck,
    getParentForgotCheck: getParentForgotCheck,
    getDadReadyDialogue: getDadReadyDialogue,
    getMomForgotCheck: getMomForgotCheck,
    getDismissalCheck: getDismissalCheck,
    getInspect: getInspect
  };
})();
