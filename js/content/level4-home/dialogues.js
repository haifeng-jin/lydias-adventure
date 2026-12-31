(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  const dialogues = {
    opening: [
      { speaker: 'mom', text: 'Lydia 回家啦！晚餐马上就好，可以先帮妈妈拿台面上的碗筷摆到餐桌上吗？', voiceId: 'l4OpeningMom' },
      { speaker: 'dad', text: '爸爸也在准备美味的饺子哦！我们一家三口一起布置晚餐吧！', voiceId: 'l4OpeningDad' }
    ],
    pickupTableware: [
      { speaker: 'lydia', text: '好呀！我拿到小碗和筷子啦，快去把餐桌摆得漂漂亮亮的！', voiceId: 'l4PickupTableware' }
    ],
    setTableDone: [
      { speaker: 'lydia', text: '三个人的碗筷都摆整齐啦！接下来请妈妈和爸爸端菜上桌吧！', voiceId: 'l4SetTableDone' }
    ],
    momNeedTable: [
      { speaker: 'mom', text: '番茄鸡蛋汤热腾腾的快出锅啦，Lydia 先帮妈妈把碗筷摆到餐桌上吧！', voiceId: 'l4MomNeedTable' }
    ],
    momServeSoup: [
      { speaker: 'mom', text: '谢谢小帮手 Lydia！香喷喷的番茄鸡蛋汤上桌啦！', voiceId: 'l4MomServeSoup' },
      { speaker: 'lydia', text: '哇，好香呀！现在去叫爸爸把饺子端上来吧！', voiceId: 'l4CallDadDish' }
    ],
    dadNeedSoup: [
      { speaker: 'dad', text: '嘿嘿，爸爸的黄金饺子马上端过来！先看看妈妈那边的汤好没好吧。', voiceId: 'l4DadNeedSoup' }
    ],
    dadServeDish: [
      { speaker: 'dad', text: '当当当！金黄酥脆的饺子和西兰花也上桌啦！Lydia，快来餐桌一起吃晚饭吧！', voiceId: 'l4DadServeDish' }
    ],
    tableNeedFood: [
      { speaker: 'lydia', text: '餐桌摆好啦，等妈妈的汤和爸爸的菜都端上来就可以开饭啦！', voiceId: 'l4TableNeedFood' }
    ],
    dinnerStart: [
      { speaker: 'lydia', text: '开饭啦！今天在学校我画了一朵大太阳花，还和 Sherry、Joyce 在操场玩了很久呢！', voiceId: 'l4DinnerLydia' },
      { speaker: 'dad', text: '哇，我们的 Lydia 在学校真棒！多吃一点西兰花和饺子，长高高哦。', voiceId: 'l4DinnerDad' },
      { speaker: 'mom', text: '妈妈看到贴在冰箱上的太阳花啦，画得太好看了！', voiceId: 'l4DinnerMom' }
    ],
    dinnerFinished: [
      { speaker: 'dad', text: '吃得真饱！爸爸在台面上热了一杯温温的睡前牛奶，Lydia 喝完再去上楼刷牙哦。', voiceId: 'l4AfterDinnerDad' },
      { speaker: 'mom', text: '妈妈先上楼去卧室等你，一会儿给你讲睡前故事！', voiceId: 'l4MomGoUpstairs' }
    ],
    drinkMilk: [
      { speaker: 'lydia', text: '咕噜咕噜……温温的牛奶甜甜的好好喝！现在上楼去卧室准备睡觉啦！', voiceId: 'l4DrinkMilk' }
    ],
    dadAfterMilk: [
      { speaker: 'dad', text: '乖宝贝，喝完牛奶快上楼去刷牙，听妈妈讲故事早点睡觉吧！爸爸一会儿也来亲亲你。', voiceId: 'l4DadGoodnight' }
    ],
    inspectFridgeEvening: [
      { speaker: 'lydia', text: '妈妈把我今天画的太阳花贴在冰箱上啦，好开心！', voiceId: 'l4InspectFridge' }
    ],
    inspectGarageClosed: [
      { speaker: 'lydia', text: '天黑啦，小汽车也在车库里休息了，今晚不出门啦。', voiceId: 'l4GarageClosed' }
    ],
    bedroomMomGreet: [
      { speaker: 'mom', text: 'Lydia 上来啦！喝完牛奶要先去卫生间把小牙齿刷得亮晶晶的，然后再挑一本睡前绘本哦。', voiceId: 'l4BedroomMomGreet' }
    ],
    momNeedBrush: [
      { speaker: 'mom', text: '先去右边的卫生间刷完牙，再回来挑一本故事书吧！', voiceId: 'l4MomNeedBrush' }
    ],
    momNeedBook: [
      { speaker: 'mom', text: '牙齿刷得好干净呀！去书架上挑一本今晚想听的睡前绘本，然后上床盖好被子吧。', voiceId: 'l4MomNeedBook' }
    ],
    brushTeethDone: [
      { speaker: 'lydia', text: '刷呀刷呀，泡泡飞起来啦！小牙齿变得亮晶晶、香喷喷的啦！', voiceId: 'l4BrushDone' }
    ],
    alreadyBrushed: [
      { speaker: 'lydia', text: '牙齿已经刷得白白亮亮的啦，回卧室挑故事书吧！', voiceId: 'l4AlreadyBrushed' }
    ],
    inspectDuck: [
      { speaker: 'lydia', text: '小黄鸭在泡泡浴缸里晃呀晃，晚安小黄鸭！', voiceId: 'l4InspectDuck' }
    ],
    bathDone: [
      { speaker: 'lydia', text: '哗啦啦——洗完泡泡澡香喷喷的好舒服呀！小黄鸭拜拜！', voiceId: 'l4BathDone' }
    ],
    inspectMirror: [
      { speaker: 'lydia', text: '镜子里的我笑得真甜，这身打扮我也好喜欢呀！', voiceId: 'l4InspectMirror' }
    ],
    pickBedtimeBook: [
      { speaker: 'lydia', text: '今晚我想听《星光奇幻梦境》的故事！快上床请妈妈读给我听吧！', voiceId: 'l4PickBook' }
    ],
    shelfNeedBrush: [
      { speaker: 'lydia', text: '书架上有好多好看的绘本，先去卫生间刷好牙再回来拿吧！', voiceId: 'l4ShelfNeedBrush' }
    ],
    bedNeedBrush: [
      { speaker: 'lydia', text: '小被子好暖和呀，不过喝完牛奶一定要先去卫生间刷牙才能睡觉哦！', voiceId: 'l4BedNeedBrush' }
    ],
    bedNeedBook: [
      { speaker: 'lydia', text: '先去书架上拿那本睡前故事书，让妈妈给我们讲故事再睡觉吧！', voiceId: 'l4BedNeedBook' }
    ],
    inspectNightWindow: [
      { speaker: 'lydia', text: '窗外的月亮弯弯的，小星星在一闪一闪地跟我们说晚安呢！', voiceId: 'l4NightWindow' }
    ],
    bedtimeStory: [
      { speaker: 'mom', text: 'Lydia 盖好小被子啦，抱好小兔玩偶。妈妈开始讲《星光奇幻梦境》的故事咯……', voiceId: 'l4Story1' },
      { speaker: 'mom', text: '很久很久以前，在亮晶晶的星光广场上，有一座沉睡的月亮灯塔。', voiceId: 'l4Story2' },
      { speaker: 'mom', text: '只有学会切换五种魔法造型的小公主，才能和朋友们一起找回三颗梦境宝石，点亮整片星空……', voiceId: 'l4Story3' },
      { speaker: 'lydia', text: '唔……五种魔法造型……听起来……好好玩呀……晚安妈妈……', voiceId: 'l4StoryLydiaSleepy' },
      { speaker: 'mom', text: '晚安，我最爱的 Lydia，做个甜甜的奇幻好梦吧……', voiceId: 'l4StoryMomGoodnight' }
    ]
  };

  const taskReminders = {
    l4_get_tableware: [{ speaker: 'lydia', text: '先点击厨房台面上的小碗和筷子，帮妈妈摆好餐桌吧！', voiceId: 'l4RemindTableware' }],
    l4_set_table: [{ speaker: 'lydia', text: '拿着碗筷去点击中间的餐桌，把一家三口的餐具摆好吧！', voiceId: 'l4RemindSetTable' }],
    l4_serve_mom: [{ speaker: 'lydia', text: '点击妈妈，帮妈妈把热腾腾的番茄鸡蛋汤端上餐桌吧！', voiceId: 'l4RemindMomSoup' }],
    l4_serve_dad: [{ speaker: 'lydia', text: '点击爸爸，请爸爸把美味的饺子和西兰花端上餐桌吧！', voiceId: 'l4RemindDadDish' }],
    l4_eat_dinner: [{ speaker: 'lydia', text: '菜都上齐啦，点击餐桌和爸爸妈妈一起吃晚餐吧！', voiceId: 'l4RemindEatDinner' }],
    l4_drink_milk: [{ speaker: 'lydia', text: '点击台面上冒热气的睡前牛奶，喝完热牛奶再上楼吧！', voiceId: 'l4RemindMilk' }],
    l4_go_upstairs: [{ speaker: 'lydia', text: '点击左边的楼梯上楼回卧室，妈妈正在楼上等你呢！', voiceId: 'l4RemindUpstairs' }],
    l4_brush_teeth: [{ speaker: 'lydia', text: '先走进卧室右边的卫生间，点击洗手池上的小牙刷刷牙吧！', voiceId: 'l4RemindBrush' }],
    l4_pick_book: [{ speaker: 'lydia', text: '牙齿亮晶晶啦！去卧室书架上拿起睡前绘本吧！', voiceId: 'l4RemindBook' }],
    l4_sleep_story: [{ speaker: 'lydia', text: '点击小床或妈妈，盖好被子听妈妈讲睡前故事吧！', voiceId: 'l4RemindSleep' }]
  };

  window.LydiaGame.Content.Level4HomeDialogues = {
    dialogues: dialogues,
    taskReminders: taskReminders
  };
})();
