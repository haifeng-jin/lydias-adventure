(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  // Single source of truth for Special Level 2 (10x10 6-Skin 100-Person Magic Lawn Sandbox)
  const dialogues = {
    start: [
      { speaker: 'lydia', text: '哇，大草坪上站了整整一百个人呀！快切换左上角六种魔法造型，点一点大家变出各种好玩的魔法吧！', voiceId: 'l8SleepStart' }
    ]
  };

  window.LydiaGame.Content.SpecialSleepDialogues = {
    dialogues: dialogues
  };
})();
