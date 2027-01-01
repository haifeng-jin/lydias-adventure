(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  // Single source of truth for Special Level 2 (10x10 Sleeping Beauty 100-Person Lawn) voices
  const dialogues = {
    start: [
      { speaker: 'lydia', text: '哇，大草坪上站了整整一百个人呀！快点一点他们，让睡美人把大家都哄睡着吧！', voiceId: 'l8SleepStart' }
    ],
    milestone25: [
      { speaker: 'lydia', text: '太棒啦！已经有二十五个人睡着打呼噜咯，继续加油！', voiceId: 'l8Sleep25' }
    ],
    milestone50: [
      { speaker: 'lydia', text: '哇塞，一半的人都睡着啦！大草坪好安静呀，继续点下去吧！', voiceId: 'l8Sleep50' }
    ],
    milestone75: [
      { speaker: 'lydia', text: '好厉害，已经睡着七十五个人啦，马上就要全部哄睡咯！', voiceId: 'l8Sleep75' }
    ],
    milestone90: [
      { speaker: 'lydia', text: '哇，只剩最后十个人啦，冲呀睡美人！', voiceId: 'l8Sleep90' }
    ],
    victory: [
      { speaker: 'lydia', text: '耶！一百个人全部睡着打呼噜啦！睡美人通关大成功！', voiceId: 'l8SleepWin' }
    ]
  };

  window.LydiaGame.Content.SpecialSleepDialogues = {
    dialogues: dialogues
  };
})();
