(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  const dialogues = {
    opening: [
      { speaker: 'mom', text: '欢迎来到星光奇幻梦境，Lydia！月亮灯塔的四颗梦境宝石不见了，星星游行还没办法开始呢。', voiceId: 'l5Open1' },
      { speaker: 'lydia', text: '哇！左上角有我的六个魔法造型按钮！我可以随时变身，帮大家找回四颗梦境宝石！', voiceId: 'l5Open2' }
    ],
    // Starlight Plaza — Moon Lantern Tower & Dream Mom
    towerEmpty: [
      { speaker: 'lydia', text: '月亮灯塔上有四个宝石凹槽：阳光水晶、冰晶雪花、梦境玫瑰和星光钥匙。快去各个梦境里找找吧！', voiceId: 'l5TowerEmpty' }
    ],
    towerPlaceOne: [
      { speaker: 'lydia', text: '太棒啦！把梦境宝石放进月亮灯塔，灯塔亮起一道温柔的光芒啦！', voiceId: 'l5TowerPlaceOne' }
    ],
    towerPlaceAll: [
      { speaker: 'lydia', text: '四颗梦境宝石全部归位！月亮灯塔点亮整片星空啦！', voiceId: 'l5TowerAll1' },
      { speaker: 'mom', text: '好厉害的梦境小英雄 Lydia！爸爸、老师和小伙伴们都来为你庆祝星光节啦！', voiceId: 'l5TowerAll2' },
      { speaker: 'dad', text: '这真是最棒的一场奇幻好梦！愿我们最爱的 Lydia 每天都像今天一样开心闪耀！', voiceId: 'l5TowerAll3' }
    ],
    momHintMarket: [
      { speaker: 'mom', text: '先去左边的彩虹云端集市看看吧，听说 Sherry 只愿意对戴王冠的彩虹公主说秘密暗号哦！', voiceId: 'l5MomHintMarket' }
    ],
    momHintForest: [
      { speaker: 'mom', text: '穿过彩虹集市往左就是魔法森林！Ms. Sarah 喜欢和魔法少女聊魔杖咒语，害羞的 Joyce 则最喜欢温柔的可爱宝贝哦！', voiceId: 'l5MomHintForest' }
    ],
    momHintRose: [
      { speaker: 'mom', text: '你已经从 Joyce 那里借到软绵绵的云朵抱枕啦！穿过左前方的玫瑰拱门去玫瑰花园，换上睡美人哄睡月光小龙，拿回冰晶风铃和梦境玫瑰吧！', voiceId: 'l5MomHintRose' }
    ],
    momHintLake: [
      { speaker: 'mom', text: '你已经拿到冰晶风铃啦！去星光广场北边的冰雪镜湖，换上艾莎公主把湖面冻成冰桥找爸爸吧！', voiceId: 'l5MomHintLake' }
    ],
    momHintChasm: [
      { speaker: 'mom', text: '金色魔力发带闪闪发光！去右边的长发峡谷，换成长发公主用金色长发荡过峡谷去月亮城堡吧！', voiceId: 'l5MomHintChasm' }
    ],
    momHintTower: [
      { speaker: 'mom', text: '四颗梦境宝石都找到啦！快把它们镶嵌进中间的月亮灯塔吧！', voiceId: 'l5MomHintTower' }
    ],
    momHintPlaceOne: [
      { speaker: 'mom', text: '你已经找到新的梦境宝石啦！可以先把它放进中间的月亮灯塔，再继续去寻找剩下的宝石哦！', voiceId: 'l5MomHintPlaceOne' }
    ],

    // Room 2: Rainbow Cloud Market
    sherryWrongSkin: [
      { speaker: 'sherry', text: '嘻嘻，你的裙子真好看！不过我的彩虹糖秘密只告诉戴着王冠的彩虹公主哦，快在左上角换身衣服吧！', voiceId: 'l5SherryWrong' }
    ],
    sherryRainbowSecret: [
      { speaker: 'sherry', text: '呀！真正的彩虹公主驾到！我悄悄告诉你：旁边的神秘云朵箱有看不见的彩虹锁，用你的彩虹透视眼照一下就能打开哦！', voiceId: 'l5SherrySecret' }
    ],
    sherryAfterSecret: [
      { speaker: 'sherry', text: '快用彩虹公主去照一照旁边的神秘云朵箱，里面藏着小星星面包师最需要的黄金蜂蜜糖呢！', voiceId: 'l5SherryAfter' }
    ],
    sherryGiveBaker: [
      { speaker: 'sherry', text: '太棒啦，你拿到黄金蜂蜜糖了！快把它交给右边烤炉旁的小星星面包师吧！', voiceId: 'l5SherryGiveBaker' }
    ],
    sherryAllDone: [
      { speaker: 'sherry', text: '你已经帮小星星面包师拿到黄金蜂蜜糖啦！快去其他梦境王国收集宝石，我们星光节见哦！', voiceId: 'l5SherryAllDone' }
    ],
    chestNeedSherry: [
      { speaker: 'lydia', text: '这个云朵箱子锁得紧紧的，先问问旁边糖果铺的 Sherry 知不知道打开它的秘密吧！', voiceId: 'l5ChestNeedSherry' }
    ],
    chestWrongSkin: [
      { speaker: 'lydia', text: '看不出彩虹锁在哪里……快切换成彩虹公主，用彩虹透视眼扫一扫箱子吧！', voiceId: 'l5ChestWrongSkin' }
    ],
    chestOpenHoney: [
      { speaker: 'lydia', text: '彩虹透视眼发现机关啦！咔哒——箱子打开了，里面是一罐闪闪发光的黄金蜂蜜糖！', voiceId: 'l5ChestOpen' }
    ],
    chestAlreadyOpen: [
      { speaker: 'lydia', text: '箱子里的黄金蜂蜜糖已经拿走啦！', voiceId: 'l5ChestEmpty' }
    ],
    bakerNeedHoney: [
      { speaker: 'friend', text: '呜呜，我的星光烤炉缺一罐黄金蜂蜜糖，烤不出香喷喷的星星饼干了……你能帮我找找吗？', voiceId: 'l5BakerNeedHoney' }
    ],
    bakerGiveFeather: [
      { speaker: 'friend', text: '哇！是黄金蜂蜜糖！星光烤炉重新亮起来啦！送你这根亮晶晶的猫头鹰羽毛作为谢礼，听说魔法森林里的石头青蛙很需要它哦！', voiceId: 'l5BakerThanks' }
    ],
    bakerDone: [
      { speaker: 'friend', text: '星星饼干烤得好香呀！祝你在魔法森林里顺利找到宝石哦！', voiceId: 'l5BakerDone' }
    ],
    bakerAfterForest: [
      { speaker: 'friend', text: '听说你已经在魔法森林唤醒青蛙拿到阳光水晶啦！快去其他梦境王国收集剩下的宝石吧！', voiceId: 'l5BakerAfterForest' }
    ],
    bakerAllDone: [
      { speaker: 'friend', text: '四颗梦境宝石都找齐啦！快回星光广场点亮月亮灯塔，我带着星星饼干去参加星光节！', voiceId: 'l5BakerAllDone' }
    ],

    // Room 3: Enchanted Forest
    sarahWrongSkin: [
      { speaker: 'sarah', text: '这片森林藏着古老的变形咒语，只有穿上学院魔法袍的魔法少女才能听懂我的口诀哦！', voiceId: 'l5SarahWrong' }
    ],
    sarahTeachWizard: [
      { speaker: 'sarah', text: '太好了，魔法少女！记住我的唤醒咒语：先集齐小星星面包师送的猫头鹰羽毛，再用魔杖点一下石头青蛙雕像，它就会醒过来哦！', voiceId: 'l5SarahTeach' }
    ],
    sarahRemindFeather: [
      { speaker: 'sarah', text: '只要拿着猫头鹰羽毛，保持魔法少女造型轻轻点一下石头青蛙，就能唤醒它啦！', voiceId: 'l5SarahRemind' }
    ],
    sarahAfterFrog: [
      { speaker: 'sarah', text: '魔法少女的唤醒咒语施展得太完美啦！快带着阳光水晶去寻找其他宝石、点亮月亮灯塔吧！', voiceId: 'l5SarahAfterFrog' }
    ],
    frogNeedSarah: [
      { speaker: 'lydia', text: '好大一只石头青蛙雕像！先换上魔法少女向旁边的 Ms. Sarah 请教唤醒它的咒语吧。', voiceId: 'l5FrogNeedSarah' }
    ],
    frogNeedFeather: [
      { speaker: 'lydia', text: '还缺一根猫头鹰羽毛呢！先去彩虹集市帮小星星面包师找黄金蜂蜜糖换猫头鹰羽毛吧！', voiceId: 'l5FrogNeedFeather' }
    ],
    frogWrongSkin: [
      { speaker: 'lydia', text: '羽毛准备好了，现在快切换成魔法少女，挥动魔法棒唤醒石头青蛙吧！', voiceId: 'l5FrogWrongSkin' }
    ],
    frogAwakenGem: [
      { speaker: 'lydia', text: '呼神护卫——星光唤醒！石头青蛙动起来啦！', voiceId: 'l5FrogSpell' },
      { speaker: 'frog', text: '呱呱！谢谢你叫醒我，魔法少女 Lydia！这颗阳光水晶一直由我保管，现在送给你点亮月亮灯塔吧！', voiceId: 'l5FrogGiveGem' }
    ],
    frogDone: [
      { speaker: 'frog', text: '呱呱！阳光水晶亮晶晶的，快去寻找其他梦境宝石吧！', voiceId: 'l5FrogDone' }
    ],
    frogAllDone: [
      { speaker: 'frog', text: '呱呱！四颗梦境宝石都集齐啦，快回星光广场把它们放进月亮灯塔，我也想去参加星光节！', voiceId: 'l5FrogAllDone' }
    ],
    joyceWrongSkin: [
      { speaker: 'joyce', text: '呀，戴王冠和拿魔法棒的样子好闪耀，我有点害羞……我只敢和穿平时温柔裙子的可爱宝贝 Lydia 说悄悄话！', voiceId: 'l5JoyceWrong' }
    ],
    joyceClassicGift: [
      { speaker: 'joyce', text: '太好了，是最温柔熟悉的可爱宝贝 Lydia！我的冰晶风铃被月光小龙借去玫瑰花园玩啦，它太兴奋怎么也睡不着！这只软绵绵的云朵抱枕借给你，带去玫瑰花园换上睡美人哄它睡着，就能拿回风铃哦！', voiceId: 'l5JoyceGift' }
    ],
    joyceDone: [
      { speaker: 'joyce', text: '拿着软绵绵的云朵抱枕去玫瑰花园，换上睡美人哄睡月光小龙，就能拿回冰晶风铃啦！', voiceId: 'l5JoyceDone' }
    ],
    joyceAfterRose: [
      { speaker: 'joyce', text: '太好啦，你哄睡月光小龙拿回冰晶风铃啦！快去冰雪镜湖用艾莎公主把风铃交给爸爸吧！', voiceId: 'l5JoyceAfterRose' }
    ],
    joyceAfterLake: [
      { speaker: 'joyce', text: '听说冰晶风铃帮你在冰雪镜湖盛开了冰晶莲花！快去点亮月亮灯塔，我们星光节见呀！', voiceId: 'l5JoyceAfterLake' }
    ],

    // Room 4: Frozen Mirror Lake
    riverWrongSkin: [
      { speaker: 'lydia', text: '星光河亮晶晶的好深呀，走不过去……快切换成艾莎公主，把湖面冻成一座冰桥吧！', voiceId: 'l5RiverWrong' }
    ],
    riverElsaFreeze: [
      { speaker: 'lydia', text: '冰雪魔法——亮晶晶的水晶冰桥出现吧！哇，现在可以走到湖心小岛找爸爸啦！', voiceId: 'l5RiverFreeze' }
    ],
    dadWrongSkin: [
      { speaker: 'dad', text: '哈哈，Lydia 过河来啦！不过这座冰晶莲花座只认艾莎公主的冰雪魔法，快变身成艾莎公主吧！', voiceId: 'l5DadWrong' }
    ],
    dadNeedWindchime: [
      { speaker: 'dad', text: '艾莎公主真酷！要想让冰晶莲花盛开，还需要一串冰晶风铃。听说魔法森林里害羞的 Joyce 知道风铃的下落，记得穿可爱宝贝的衣服去找她哦！', voiceId: 'l5DadNeedChime' }
    ],
    dadNeedRoseWindchime: [
      { speaker: 'dad', text: '艾莎公主真酷！你已经向 Joyce 借到云朵抱枕啦，快去星光广场左前方的玫瑰花园，换上睡美人哄睡月光小龙拿回冰晶风铃吧！', voiceId: 'l5DadNeedRoseChime' }
    ],
    dadGiveFrostAndRibbon: [
      { speaker: 'dad', text: '叮叮当当——冰晶风铃响起来了！冰晶雪花宝石盛开啦，爸爸还把这条金色魔力发带送给你，听说能帮长发公主荡过长发峡谷呢！', voiceId: 'l5DadGiveFrost' }
    ],
    dadDone: [
      { speaker: 'dad', text: '带上冰晶雪花和金色魔力发带，去星光广场右边的长发峡谷大显身手吧！', voiceId: 'l5DadDone' }
    ],
    dadAfterStar: [
      { speaker: 'dad', text: '爸爸听说你荡过峡谷拿到星光钥匙啦！快回星光广场把宝石放进月亮灯塔吧，爸爸马上来为你庆祝！', voiceId: 'l5DadAfterStar' }
    ],

    // Room 5: Starlight Chasm
    mengWrongSkin: [
      { speaker: 'teacher', text: '前面的长发峡谷太宽啦，走不过去呢！只有长发公主能用金色长发勾住上面的星光挂钩荡过去哦！', voiceId: 'l5MengWrong' }
    ],
    mengNeedRibbon: [
      { speaker: 'teacher', text: '长发公主来啦！不过峡谷的风很大，先去冰雪镜湖找爸爸拿到金色魔力发带，再点击上方的星光挂钩荡过去吧！', voiceId: 'l5MengNeedRibbon' }
    ],
    mengReadySwing: [
      { speaker: 'teacher', text: '金色魔力发带好耀眼！长发公主，快点击峡谷上方的星光悬钩，用你的金色长发帅气地荡过去吧！', voiceId: 'l5MengReady' }
    ],
    chasmWrongSkin: [
      { speaker: 'lydia', text: '这么宽的长发峡谷，得切换成长发公主用金色长发勾住星光悬钩荡过去才行！', voiceId: 'l5ChasmWrong' }
    ],
    chasmNeedRibbon: [
      { speaker: 'lydia', text: '风好大呀，先去冰雪镜湖找爸爸拿金色魔力发带绑好长发，才能稳稳荡过去哦！', voiceId: 'l5ChasmNeedRibbon' }
    ],
    chasmSwungSuccess: [
      { speaker: 'lydia', text: '哇呼——用金色长发荡过长发峡谷太刺激啦！金色星光桥也铺好了，快走进前面的月亮城堡吧！', voiceId: 'l5ChasmSuccess' }
    ],
    mengAfterSwing: [
      { speaker: 'teacher', text: '太勇敢啦 Lydia！金色星光桥已经搭好，快去月亮城堡找 Ms. Sonali 拿星光钥匙吧！', voiceId: 'l5MengAfter' }
    ],
    mengGoPlaza: [
      { speaker: 'teacher', text: '太棒啦 Lydia，你已经拿到星光钥匙啦！快穿过左边的传送门回星光广场，把宝石放进月亮灯塔吧！', voiceId: 'l5MengGoPlaza' }
    ],

    // Room 6: Moon Castle
    sonaliIntro: [
      { speaker: 'sonali', text: '欢迎来到月亮城堡，Lydia！星光钥匙就藏在水晶棱镜里：先用彩虹公主点亮七彩光束，再切换成魔法少女挥动魔杖就能打开它！', voiceId: 'l5SonaliIntro' }
    ],
    sonaliNeedWizard: [
      { speaker: 'sonali', text: '七彩光束已经照亮水晶棱镜啦！现在切换成魔法少女，轻轻点一下水晶座解开封印吧！', voiceId: 'l5SonaliNeedWizard' }
    ],
    sonaliDone: [
      { speaker: 'sonali', text: '四颗宝石都找齐啦！快回星光广场把它们放进月亮灯塔，开启盛大的星光节游行吧！', voiceId: 'l5SonaliDone' }
    ],
    sonaliNeedOthers: [
      { speaker: 'sonali', text: '星光钥匙已经属于你啦！记得回星光广场再去收集剩下的梦境宝石，把四颗宝石都放进月亮灯塔哦！', voiceId: 'l5SonaliNeedOthers' }
    ],
    pedestalNeedRainbow: [
      { speaker: 'lydia', text: '水晶棱镜还没被照亮呢！先切换成彩虹公主，用彩虹光芒点亮它吧！', voiceId: 'l5PedestalNeedRainbow' }
    ],
    pedestalRainbowLit: [
      { speaker: 'lydia', text: '哇！七彩彩虹光束照进棱镜里啦！现在切换成魔法少女，用魔杖轻轻一点就能拿到星光钥匙！', voiceId: 'l5PedestalRainbowLit' }
    ],
    pedestalNeedWizard: [
      { speaker: 'lydia', text: '彩虹光束已经亮起来啦，快切换成魔法少女用魔杖打开水晶罩吧！', voiceId: 'l5PedestalNeedWizard' }
    ],
    pedestalWizardOpen: [
      { speaker: 'lydia', text: '闪耀吧——星光钥匙到手啦！快回星光广场点亮月亮灯塔吧！', voiceId: 'l5PedestalOpen' }
    ],
    pedestalEmpty: [
      { speaker: 'lydia', text: '星光钥匙已经拿到啦，快回星光广场点亮月亮灯塔吧！', voiceId: 'l5PedestalEmpty' }
    ],

    // Room 7: Rose Dream Garden (Sleeping Beauty / Aurora Realm — linked to Joyce & Mirror Lake!)
    dragonWideAwake: [
      { speaker: 'dragon', text: '呼呼！这串冰晶风铃叮叮当当好好玩呀！我一点儿也不困，还要继续守着梦境玫瑰蹦蹦跳跳！', voiceId: 'l5DragonAwake' },
      { speaker: 'lydia', text: '月光小龙抱着冰晶风铃精神太好啦，得切换成温柔的睡美人，施展催眠魔法哄它甜甜入睡才行！', voiceId: 'l5DragonNeedAurora' }
    ],
    dragonNeedPillow: [
      { speaker: 'dragon', text: '唔，睡美人的魔法好温柔呀……可是草地硬邦邦的，缺一只软绵绵的云朵抱枕，我还是睡不着呀！', voiceId: 'l5DragonNeedPillow' },
      { speaker: 'lydia', text: '原来月光小龙需要软绵绵的云朵抱枕！先去魔法森林换上可爱宝贝，找害羞的 Joyce 借云朵抱枕吧！', voiceId: 'l5DragonNeedPillowLydia' }
    ],
    dragonFallAsleep: [
      { speaker: 'dragon', text: '呼噜——呼噜——云朵抱枕和睡美人的玫瑰魔法好温暖呀……我好困……呼噜噜……', voiceId: 'l5DragonSleepTalk' },
      { speaker: 'lydia', text: '太棒啦！月光小龙抱着云朵抱枕打着响亮的呼噜睡着了！我拿回了冰晶风铃，旁边的梦境玫瑰也盛开咯，快去摘下梦境玫瑰宝石吧！', voiceId: 'l5DragonSleptLydia' }
    ],
    dragonSnoozing: [
      { speaker: 'dragon', text: '呼噜——呼噜——抱着云朵抱枕做甜甜的玫瑰好梦……呼噜噜……', voiceId: 'l5DragonSnoozing' }
    ],
    roseNeedSleep: [
      { speaker: 'lydia', text: '这朵梦境玫瑰还在紧紧合着花苞呢！月光小龙一直摇着冰晶风铃睡不着，先切换成睡美人哄它睡着吧！', voiceId: 'l5RoseNeedSleep' }
    ],
    roseCollectGem: [
      { speaker: 'lydia', text: '哇，好闪耀的梦境玫瑰宝石！带着它和冰晶风铃回星光广场，再去冰雪镜湖找爸爸吧！', voiceId: 'l5RoseCollect' }
    ],
    roseAlreadyCollected: [
      { speaker: 'lydia', text: '梦境玫瑰宝石已经拿到啦，快去收集其他宝石并回星光广场点亮月亮灯塔吧！', voiceId: 'l5RoseDone' }
    ],
    roseAllDone: [
      { speaker: 'lydia', text: '四颗梦境宝石全都集齐啦！快回星光广场把它们放进月亮灯塔，开启盛大的星光节吧！', voiceId: 'l5RoseAllDone' }
    ]
  };

  window.LydiaGame.Content.Level5DreamDialogues = {
    dialogues: dialogues
  };
})();
