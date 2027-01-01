(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  // Single source of truth for Special Level 2 (Staggered 6-Skin Magic Lawn Sandbox)
  const dialogues = {
    start: [
      { speaker: 'lydia', text: '哇，大草坪上站了好多小伙伴呀！快切换左上角六种魔法造型，点一点大家变出各种好玩的魔法吧！', voiceId: 'l8MagicLawnStart' }
    ]
  };

  window.LydiaGame.Content.SpecialSleepDialogues = {
    dialogues: dialogues
  };
})();
