(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  const roomMapOrder = [
    { id: 'enchanted_forest', label: '魔法森林' },
    { id: 'cloud_market', label: '彩虹集市' },
    { id: 'rose_garden', label: '玫瑰花园' },
    { id: 'starlight_plaza', label: '星光广场' },
    { id: 'mirror_lake', label: '冰雪镜湖' },
    { id: 'starlight_chasm', label: '长发峡谷' },
    { id: 'moon_castle', label: '月亮城堡' }
  ];

  const rooms = {
    starlight_plaza: {
      id: 'starlight_plaza',
      name: '梦境中心 · 星光广场',
      shortName: '星光广场',
      surface: 'tile',
      walkBounds: { minX: 110, maxX: 1170 },
      defaultSpawnX: 528,
      hotspots: [
        {
          id: 'to_cloud_market',
          type: 'portal',
          label: '去彩虹集市',
          actionVerb: '前往',
          rect: { x: 16, y: 245, w: 146, h: 280 },
          walkTargetX: 118,
          faceDir: -1,
          fullHeight: true,
          targetRoom: 'cloud_market',
          targetSpawnX: 1110,
          targetFaceDir: -1
        },
        {
          id: 'to_rose_garden',
          type: 'portal',
          label: '去玫瑰花园',
          actionVerb: '进入',
          rect: { x: 198, y: 242, w: 142, h: 284 },
          walkTargetX: 268,
          faceDir: -1,
          targetRoom: 'rose_garden',
          targetSpawnX: 185,
          targetFaceDir: 1
        },
        {
          id: 'dream_mom',
          type: 'npc',
          label: '梦境引路人·妈妈',
          actionVerb: '请教',
          rect: { x: 386, y: 312, w: 94, h: 280 },
          walkTargetX: 505,
          faceDir: -1
        },
        {
          id: 'moon_lantern_tower',
          type: 'action',
          label: '月亮灯塔',
          actionVerb: '镶嵌宝石',
          rect: { x: 558, y: 158, w: 164, h: 378 },
          walkTargetX: 545,
          faceDir: 1
        },
        {
          id: 'to_mirror_lake',
          type: 'portal',
          label: '去冰雪镜湖',
          actionVerb: '进入',
          rect: { x: 850, y: 242, w: 146, h: 284 },
          walkTargetX: 922,
          faceDir: 1,
          targetRoom: 'mirror_lake',
          targetSpawnX: 175,
          targetFaceDir: 1
        },
        {
          id: 'to_starlight_chasm',
          type: 'portal',
          label: '去长发峡谷',
          actionVerb: '前往',
          rect: { x: 1114, y: 245, w: 148, h: 280 },
          walkTargetX: 1165,
          faceDir: 1,
          fullHeight: true,
          targetRoom: 'starlight_chasm',
          targetSpawnX: 175,
          targetFaceDir: 1
        }
      ]
    },

    cloud_market: {
      id: 'cloud_market',
      name: '彩虹云端集市',
      shortName: '彩虹集市',
      surface: 'wood',
      walkBounds: { minX: 115, maxX: 1170 },
      defaultSpawnX: 1110,
      hotspots: [
        {
          id: 'to_enchanted_forest',
          type: 'portal',
          label: '去魔法森林',
          actionVerb: '进入',
          rect: { x: 18, y: 245, w: 146, h: 280 },
          walkTargetX: 120,
          faceDir: -1,
          fullHeight: true,
          targetRoom: 'enchanted_forest',
          targetSpawnX: 1110,
          targetFaceDir: -1
        },
        {
          id: 'dream_sherry',
          type: 'npc',
          label: '糖果店主·Sherry',
          actionVerb: '聊天',
          rect: { x: 358, y: 380, w: 96, h: 210 },
          walkTargetX: 485,
          faceDir: -1
        },
        {
          id: 'mystery_cloud_chest',
          type: 'action',
          label: '神秘云朵箱',
          actionVerb: '查看',
          rect: { x: 616, y: 422, w: 128, h: 116 },
          walkTargetX: 600,
          faceDir: 1
        },
        {
          id: 'dream_baker',
          type: 'npc',
          label: '星星面包师·小伙伴',
          actionVerb: '交谈',
          rect: { x: 928, y: 375, w: 96, h: 215 },
          walkTargetX: 880,
          faceDir: 1
        },
        {
          id: 'market_to_plaza',
          type: 'portal',
          label: '回星光广场',
          actionVerb: '返回',
          rect: { x: 1114, y: 245, w: 148, h: 280 },
          walkTargetX: 1165,
          faceDir: 1,
          fullHeight: true,
          targetRoom: 'starlight_plaza',
          targetSpawnX: 185,
          targetFaceDir: 1
        }
      ]
    },

    enchanted_forest: {
      id: 'enchanted_forest',
      name: '魔法森林树屋',
      shortName: '魔法森林',
      surface: 'wood',
      walkBounds: { minX: 165, maxX: 1170 },
      defaultSpawnX: 1110,
      hotspots: [
        {
          id: 'dream_sarah',
          type: 'npc',
          label: '魔法植物学家·Ms. Sarah',
          actionVerb: '请教',
          rect: { x: 262, y: 315, w: 98, h: 278 },
          walkTargetX: 400,
          faceDir: -1
        },
        {
          id: 'stone_frog_statue',
          type: 'action',
          label: '石头青蛙雕像',
          actionVerb: '施法唤醒',
          rect: { x: 576, y: 386, w: 144, h: 158 },
          walkTargetX: 548,
          faceDir: 1
        },
        {
          id: 'dream_joyce',
          type: 'npc',
          label: '害羞守卫·Joyce',
          actionVerb: '悄悄话',
          rect: { x: 906, y: 380, w: 98, h: 210 },
          walkTargetX: 865,
          faceDir: 1
        },
        {
          id: 'forest_to_market',
          type: 'portal',
          label: '回彩虹集市',
          actionVerb: '返回',
          rect: { x: 1114, y: 245, w: 148, h: 280 },
          walkTargetX: 1165,
          faceDir: 1,
          fullHeight: true,
          targetRoom: 'cloud_market',
          targetSpawnX: 180,
          targetFaceDir: 1
        }
      ]
    },

    mirror_lake: {
      id: 'mirror_lake',
      name: '冰雪镜湖',
      shortName: '冰雪镜湖',
      surface: 'tile',
      walkBounds: { minX: 115, maxX: 1105 },
      defaultSpawnX: 175,
      hotspots: [
        {
          id: 'lake_to_plaza',
          type: 'portal',
          label: '回星光广场',
          actionVerb: '返回',
          rect: { x: 18, y: 245, w: 146, h: 280 },
          walkTargetX: 120,
          faceDir: -1,
          fullHeight: true,
          targetRoom: 'starlight_plaza',
          targetSpawnX: 922,
          targetFaceDir: -1
        },
        {
          id: 'star_river',
          type: 'action',
          label: '星光河面',
          actionVerb: '结冰造桥',
          rect: { x: 495, y: 472, w: 290, h: 148 },
          walkTargetX: 448,
          faceDir: 1,
          visible: function (state) {
            return !state.plot.iceBridgeBuilt;
          }
        },
        {
          id: 'dream_dad',
          type: 'npc',
          label: '冰雪雕塑家·爸爸',
          actionVerb: '点亮冰莲',
          rect: { x: 916, y: 300, w: 108, h: 294 },
          walkTargetX: 878,
          faceDir: 1
        }
      ]
    },

    starlight_chasm: {
      id: 'starlight_chasm',
      name: '长发峡谷',
      shortName: '长发峡谷',
      surface: 'concrete',
      walkBounds: { minX: 115, maxX: 1165 },
      defaultSpawnX: 175,
      hotspots: [
        {
          id: 'chasm_to_plaza',
          type: 'portal',
          label: '回星光广场',
          actionVerb: '返回',
          rect: { x: 16, y: 245, w: 146, h: 280 },
          walkTargetX: 118,
          faceDir: -1,
          fullHeight: true,
          targetRoom: 'starlight_plaza',
          targetSpawnX: 1110,
          targetFaceDir: -1
        },
        {
          id: 'dream_meng',
          type: 'npc',
          label: '星光守桥人·Ms. Meng',
          actionVerb: '询问',
          rect: { x: 238, y: 312, w: 96, h: 280 },
          walkTargetX: 365,
          faceDir: -1
        },
        {
          id: 'moon_hook_swing',
          type: 'action',
          label: '星光悬钩 (长发荡过)',
          actionVerb: '荡过峡谷',
          rect: { x: 525, y: 155, w: 240, h: 375 },
          walkTargetX: 422,
          faceDir: 1
        },
        {
          id: 'to_moon_castle',
          type: 'portal',
          label: '进入月亮城堡',
          actionVerb: '进入',
          rect: { x: 1098, y: 238, w: 154, h: 288 },
          walkTargetX: 1125,
          faceDir: 1,
          targetRoom: 'moon_castle',
          targetSpawnX: 185,
          targetFaceDir: 1
        }
      ]
    },

    moon_castle: {
      id: 'moon_castle',
      name: '月亮城堡 · 棱镜圣殿',
      shortName: '月亮城堡',
      surface: 'tile',
      walkBounds: { minX: 120, maxX: 1140 },
      defaultSpawnX: 185,
      hotspots: [
        {
          id: 'castle_to_chasm',
          type: 'portal',
          label: '回长发峡谷',
          actionVerb: '返回',
          rect: { x: 18, y: 242, w: 146, h: 282 },
          walkTargetX: 125,
          faceDir: -1,
          fullHeight: true,
          targetRoom: 'starlight_chasm',
          targetSpawnX: 1030,
          targetFaceDir: -1
        },
        {
          id: 'prism_pedestal',
          type: 'action',
          label: '星光棱镜座',
          actionVerb: '解开封印',
          rect: { x: 562, y: 342, w: 156, h: 204 },
          walkTargetX: 540,
          faceDir: 1
        },
        {
          id: 'dream_sonali',
          type: 'npc',
          label: '月亮守护者·Ms. Sonali',
          actionVerb: '交谈',
          rect: { x: 836, y: 312, w: 98, h: 280 },
          walkTargetX: 780,
          faceDir: 1
        }
      ]
    },

    rose_garden: {
      id: 'rose_garden',
      name: '玫瑰梦境花园',
      shortName: '玫瑰花园',
      surface: 'grass',
      walkBounds: { minX: 115, maxX: 1120 },
      defaultSpawnX: 185,
      hotspots: [
        {
          id: 'rose_to_plaza',
          type: 'portal',
          label: '回星光广场',
          actionVerb: '返回',
          rect: { x: 18, y: 245, w: 146, h: 280 },
          walkTargetX: 120,
          faceDir: -1,
          fullHeight: true,
          targetRoom: 'starlight_plaza',
          targetSpawnX: 268,
          targetFaceDir: 1
        },
        {
          id: 'sleepy_dragon',
          type: 'npc',
          label: '月光小龙',
          actionVerb: '哄它入睡',
          rect: { x: 558, y: 368, w: 188, h: 174 },
          walkTargetX: 505,
          faceDir: 1
        },
        {
          id: 'dream_rose_bloom',
          type: 'action',
          label: '沉睡的梦境玫瑰',
          actionVerb: '查看',
          rect: { x: 880, y: 328, w: 176, h: 208 },
          walkTargetX: 832,
          faceDir: 1
        }
      ]
    }
  };

  function getVisibleHotspots(roomId, state) {
    return window.LydiaGame.World.getVisibleHotspots(rooms, roomId, state);
  }

  window.LydiaGame.Content.Level5DreamRooms = {
    roomMapOrder: roomMapOrder,
    rooms: rooms,
    getVisibleHotspots: getVisibleHotspots
  };
})();
