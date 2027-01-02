(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  const roomMapOrder = [
    { id: 'beijing_station', label: '北京高铁站' },
    { id: 'fuxing_cabin', label: '复兴号车厢' },
    { id: 'jilin_reunion', label: '吉林团圆院' }
  ];

  const rooms = {
    beijing_station: {
      id: 'beijing_station',
      name: '北京高铁站站台 · 复兴号候车',
      shortName: '北京高铁站',
      surface: 'tile',
      walkBounds: { minX: 115, maxX: 1140 },
      defaultSpawnX: 215,
      hotspots: [
        {
          id: 'station_board',
          type: 'inspect',
          label: '发车大屏幕',
          actionVerb: '看看',
          rect: { x: 420, y: 78, w: 340, h: 86 },
          walkTargetX: 540,
          faceDir: 1
        },
        {
          id: 'ticket_gate',
          type: 'action',
          label: '高铁检票机',
          actionVerb: '嘀车票',
          rect: { x: 294, y: 376, w: 128, h: 214 },
          walkTargetX: 274,
          faceDir: 1
        },
        {
          id: 'station_mom',
          type: 'npc',
          label: '妈妈',
          actionVerb: '聊聊天',
          rect: { x: 472, y: 315, w: 94, h: 280 },
          walkTargetX: 432,
          faceDir: 1,
          charInRoom: ['mom', 'beijing_station']
        },
        {
          id: 'station_dad',
          type: 'npc',
          label: '爸爸',
          actionVerb: '聊聊天',
          rect: { x: 582, y: 306, w: 96, h: 288 },
          walkTargetX: 656,
          faceDir: -1,
          charInRoom: ['dad', 'beijing_station']
        },
        {
          id: 'station_conductor',
          type: 'npc',
          label: '乘务员姐姐',
          actionVerb: '打招呼',
          rect: { x: 742, y: 312, w: 96, h: 282 },
          walkTargetX: 690,
          faceDir: 1,
          charInRoom: ['conductor', 'beijing_station']
        },
        {
          id: 'fuxing_door',
          type: 'action',
          label: '复兴号车门',
          actionVerb: '上车出发',
          rect: { x: 862, y: 274, w: 158, h: 262 },
          walkTargetX: 928,
          faceDir: 1
        }
      ]
    },

    fuxing_cabin: {
      id: 'fuxing_cabin',
      name: '复兴号高铁车厢 · 350 km/h',
      shortName: '复兴号车厢',
      surface: 'tile',
      walkBounds: { minX: 140, maxX: 1120 },
      defaultSpawnX: 455,
      hotspots: [
        {
          id: 'cabin_dad',
          type: 'npc',
          label: '爸爸',
          actionVerb: '聊聊天',
          rect: { x: 145, y: 312, w: 96, h: 280 },
          walkTargetX: 255,
          faceDir: -1,
          charInRoom: ['dad', 'fuxing_cabin']
        },
        {
          id: 'cabin_mom',
          type: 'npc',
          label: '妈妈',
          actionVerb: '聊聊天',
          rect: { x: 305, y: 318, w: 96, h: 274 },
          walkTargetX: 422,
          faceDir: -1,
          charInRoom: ['mom', 'fuxing_cabin']
        },
        {
          id: 'cabin_coin_sill',
          type: 'action',
          label: '窗台上的金币',
          actionVerb: '立硬币挑战',
          rect: { x: 515, y: 282, w: 165, h: 138 },
          walkTargetX: 595,
          faceDir: 1
        },
        {
          id: 'cabin_snacks',
          type: 'action',
          label: '夏日零食和冰西瓜汁',
          actionVerb: '品尝美味',
          rect: { x: 718, y: 382, w: 178, h: 132 },
          walkTargetX: 785,
          faceDir: 1
        },
        {
          id: 'cabin_conductor',
          type: 'npc',
          label: '乘务员姐姐',
          actionVerb: '聊聊天',
          rect: { x: 962, y: 312, w: 96, h: 280 },
          walkTargetX: 895,
          faceDir: 1,
          charInRoom: ['conductor', 'fuxing_cabin']
        }
      ]
    },

    jilin_reunion: {
      id: 'jilin_reunion',
      name: '夏日吉林市 · 松花江畔团圆小院',
      shortName: '吉林团圆院',
      surface: 'concrete',
      walkBounds: { minX: 115, maxX: 1165 },
      defaultSpawnX: 210,
      hotspots: [
        {
          id: 'songhua_river',
          type: 'inspect',
          label: '夏日松花江与荷花',
          actionVerb: '欣赏江景',
          rect: { x: 245, y: 155, w: 785, h: 135 },
          walkTargetX: 640,
          faceDir: 1
        },
        {
          id: 'jilin_dad',
          type: 'npc',
          label: '爸爸',
          actionVerb: '聊聊天',
          rect: { x: 78, y: 306, w: 94, h: 286 },
          walkTargetX: 184,
          faceDir: -1,
          charInRoom: ['dad', 'jilin_reunion']
        },
        {
          id: 'gift_basket',
          type: 'action',
          label: 'Lydia 的礼物篮',
          actionVerb: '分送礼物',
          rect: { x: 194, y: 486, w: 126, h: 112 },
          walkTargetX: 256,
          faceDir: 1
        },
        {
          id: 'jilin_grandpa',
          type: 'npc',
          label: '爷爷',
          actionVerb: '打招呼',
          rect: { x: 326, y: 312, w: 92, h: 280 },
          walkTargetX: 292,
          faceDir: 1,
          charInRoom: ['grandpa', 'jilin_reunion']
        },
        {
          id: 'jilin_grandma',
          type: 'npc',
          label: '奶奶',
          actionVerb: '打招呼',
          rect: { x: 432, y: 318, w: 92, h: 274 },
          walkTargetX: 505,
          faceDir: -1,
          charInRoom: ['grandma', 'jilin_reunion']
        },
        {
          id: 'reunion_table',
          type: 'action',
          label: '东北夏日团圆大餐',
          actionVerb: '全家干杯',
          rect: { x: 540, y: 410, w: 280, h: 184 },
          walkTargetX: 520,
          faceDir: 1
        },
        {
          id: 'jilin_waigong',
          type: 'npc',
          label: '姥爷',
          actionVerb: '打招呼',
          rect: { x: 840, y: 308, w: 92, h: 284 },
          walkTargetX: 790,
          faceDir: 1,
          charInRoom: ['waigong', 'jilin_reunion']
        },
        {
          id: 'jilin_waipo',
          type: 'npc',
          label: '姥姥',
          actionVerb: '打招呼',
          rect: { x: 948, y: 318, w: 92, h: 274 },
          walkTargetX: 1020,
          faceDir: -1,
          charInRoom: ['waipo', 'jilin_reunion']
        },
        {
          id: 'jilin_mom',
          type: 'npc',
          label: '妈妈',
          actionVerb: '聊聊天',
          rect: { x: 1066, y: 316, w: 92, h: 276 },
          walkTargetX: 1022,
          faceDir: 1,
          charInRoom: ['mom', 'jilin_reunion']
        }
      ]
    }
  };

  function getVisibleHotspots(roomId, state) {
    return window.LydiaGame.World.getVisibleHotspots(rooms, roomId, state);
  }

  window.LydiaGame.Content.Level9JilinRooms = {
    roomMapOrder: roomMapOrder,
    rooms: rooms,
    getVisibleHotspots: getVisibleHotspots
  };
})();
