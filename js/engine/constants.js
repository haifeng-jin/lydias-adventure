(function () {
  window.LydiaGame = window.LydiaGame || {};

  window.LydiaGame.Constants = {
    ASSET_VERSION: '20261229-11',
    WIDTH: 1280,
    HEIGHT: 720,
    WALK_Y: 598,
    WALK_SPEED: 275,
    INK: '#3b2e35',
    INK_SOFT: '#4e3d45',
    FONT_FAMILY: '"PingFang SC", "Microsoft YaHei", sans-serif',
    DEFAULT_SPEAKER: 'lydia',
    HOTSPOT_TYPES: {
      item: { priority: 4, color: '#f2b84b' },
      action: { priority: 4, color: '#f2b84b' },
      npc: { priority: 3, color: '#7ab093' },
      portal: { priority: 2, color: '#82b6d9' },
      inspect: { priority: 1, color: '#fbf5e8' }
    }
  };
})();
