(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  const roomMapOrder = [
    { id: 'bedroom_saturday', label: '周六卧室' },
    { id: 'garage_saturday', label: '周六车库' },
    { id: 'scooter_road', label: '小区林荫滑板车道' },
    { id: 'space_park', label: '太空公园' }
  ];

  function isFanfanVisible(state) {
    const p = state && state.plot;
    if (!p) return true;
    return !p.fanfanHiding && !p.slideAnimating && !p.jumpAnimating;
  }

  function isLinlinVisible(state) {
    const p = state && state.plot;
    if (!p) return true;
    return !p.linlinHiding && !p.slideAnimating && !p.jumpAnimating;
  }

  function isHideSeekActive(state) {
    const p = state && state.plot;
    return Boolean(p && (p.hideSeekRound === 1 || p.hideSeekRound === 2) && (p.fanfanHiding || p.linlinHiding));
  }

  function isHideSpotClickable(state, roundOwner, hiderKey) {
    const p = state && state.plot;
    if (!p || p.hideSeekRound !== roundOwner || !p[hiderKey]) return false;
    if (p.pendingReveal && p.pendingReveal.hiderKey === hiderKey) return false;
    return true;
  }

  const rooms = {
    bedroom_saturday: {
      id: 'bedroom_saturday',
      name: '二楼 · 周六清晨的卧室',
      shortName: '卧室',
      surface: 'wood',
      walkBounds: { minX: 145, maxX: 1125 },
      defaultSpawnX: 350,
      hotspots: [
        {
          id: 'bed_sat',
          type: 'inspect',
          label: '温暖的小床',
          actionVerb: '看看',
          rect: { x: 95, y: 395, w: 270, h: 175 },
          walkTargetX: 390,
          faceDir: -1
        },
        {
          id: 'mom_bedroom_sat',
          type: 'npc',
          label: '妈妈',
          actionVerb: '打招呼',
          rect: { x: 516, y: 315, w: 94, h: 280 },
          walkTargetX: 468,
          faceDir: 1,
          charInRoom: ['mom', 'bedroom_saturday']
        },
        {
          id: 'window_sat',
          type: 'inspect',
          label: '周六阳光窗户',
          actionVerb: '看窗外',
          rect: { x: 680, y: 140, w: 225, h: 230 },
          walkTargetX: 790,
          faceDir: 1
        },
        {
          id: 'stairs_to_garage',
          type: 'portal',
          label: '下楼去车库',
          actionVerb: '下楼',
          rect: { x: 1054, y: 212, w: 180, h: 310 },
          walkTargetX: 1110,
          faceDir: 1,
          targetRoom: 'garage_saturday',
          targetSpawnX: 175,
          targetFaceDir: 1
        }
      ]
    },

    garage_saturday: {
      id: 'garage_saturday',
      name: '一楼 · 周六车库',
      shortName: '车库',
      surface: 'concrete',
      walkBounds: { minX: 145, maxX: 590 },
      defaultSpawnX: 175,
      hotspots: [
        {
          id: 'door_up_bedroom',
          type: 'portal',
          label: '上楼回卧室',
          actionVerb: '回卧室',
          rect: { x: 38, y: 224, w: 162, h: 298 },
          walkTargetX: 155,
          faceDir: -1,
          targetRoom: 'bedroom_saturday',
          targetSpawnX: 1080,
          targetFaceDir: -1
        },
        {
          id: 'pink_scooter_garage',
          type: 'action',
          label: '粉色滑板车',
          actionVerb: '骑车出发',
          rect: { x: 248, y: 455, w: 168, h: 152 },
          walkTargetX: 325,
          faceDir: 1,
          visible: function (state) {
            return !(state.plot && state.plot.scooterRiding);
          }
        },
        {
          id: 'family_car_sat',
          type: 'inspect',
          label: '爸爸妈妈的小汽车',
          actionVerb: '看看',
          rect: { x: 675, y: 410, w: 495, h: 210 },
          walkTargetX: 550,
          faceDir: 1
        }
      ]
    },

    scooter_road: {
      id: 'scooter_road',
      name: '户外 · 小区林荫滑板车道',
      shortName: '滑板车道',
      label: '小区林荫滑板车道',
      surface: 'asphalt',
      walkBounds: { minX: 120, maxX: 1180 },
      defaultSpawnX: 314,
      hotspots: []
    },

    space_park: {
      id: 'space_park',
      name: '户外 · 太空主题公园',
      shortName: '太空公园',
      surface: 'concrete',
      walkBounds: { minX: 155, maxX: 1145 },
      defaultSpawnX: 215,
      hotspots: [
        // Hide-and-Seek Spots (priority 4, visible only while actively searching; already-found spots disable automatically)
        {
          id: 'hide_bubble',
          type: 'action',
          label: '太空透明泡泡窗',
          actionVerb: '仔细看看',
          rect: { x: 480, y: 228, w: 106, h: 108 },
          walkTargetX: 533,
          faceDir: 1,
          visible: function (state) { return isHideSpotClickable(state, 1, 'fanfanHiding'); }
        },
        {
          id: 'hide_bench',
          type: 'action',
          label: '灰色公园长椅',
          actionVerb: '看看椅后',
          rect: { x: 758, y: 540, w: 288, h: 158 },
          walkTargetX: 732,
          faceDir: 1,
          visible: function (state) { return isHideSpotClickable(state, 1, 'linlinHiding'); }
        },
        {
          id: 'hide_rocket',
          type: 'action',
          label: '白色火箭尾翼',
          actionVerb: '看看后面',
          rect: { x: 800, y: 212, w: 130, h: 152 },
          walkTargetX: 855,
          faceDir: 1,
          visible: function (state) { return isHideSpotClickable(state, 2, 'fanfanHiding'); }
        },
        {
          id: 'hide_bushes',
          type: 'action',
          label: '公园左边草丛',
          actionVerb: '拨开看看',
          rect: { x: 14, y: 410, w: 136, h: 122 },
          walkTargetX: 170,
          faceDir: -1,
          visible: function (state) { return isHideSpotClickable(state, 2, 'linlinHiding'); }
        },
        // Strolling Miso & Owner (priority 4; visible only while strolling on-screen)
        {
          id: 'park_miso',
          type: 'action',
          label: 'Miso 小狗',
          actionVerb: '摸摸打招呼',
          rect: { x: 860, y: 462, w: 148, h: 140 },
          walkTargetX: 830,
          faceDir: 1,
          visible: function (state) {
            const p = state && state.plot;
            const m = state && state.characters && state.characters.miso;
            return Boolean(p && !p.scooterRidingHome && !p.misoOffscreen && m && m.x > 25 && m.x < 1255);
          }
        },
        {
          id: 'park_miso_owner',
          type: 'action',
          label: 'Miso 主人',
          actionVerb: '聊聊天',
          rect: { x: 990, y: 315, w: 104, h: 285 },
          walkTargetX: 935,
          faceDir: 1,
          visible: function (state) {
            const p = state && state.plot;
            const o = state && state.characters && state.characters.misoOwner;
            return Boolean(p && !p.scooterRidingHome && !p.misoOffscreen && o && o.x > 25 && o.x < 1255);
          }
        },
        // Friends Fanfan & Linlin (priority 4, rects synced dynamically to their standing positions)
        {
          id: 'park_fanfan',
          type: 'action',
          label: '番番',
          actionVerb: '一起玩',
          rect: { x: 486, y: 392, w: 92, h: 212 },
          walkTargetX: 446,
          faceDir: 1,
          visible: isFanfanVisible
        },
        {
          id: 'park_linlin',
          type: 'action',
          label: '琳琳',
          actionVerb: '一起玩',
          rect: { x: 604, y: 392, w: 92, h: 212 },
          walkTargetX: 726,
          faceDir: -1,
          visible: isLinlinVisible
        },
        // Parked Pink Scooter by the left entrance signpost
        {
          id: 'park_scooter',
          type: 'action',
          label: '粉色滑板车',
          actionVerb: '骑车回家',
          rect: { x: 98, y: 472, w: 132, h: 132 },
          walkTargetX: 205,
          faceDir: -1,
          visible: function (state) {
            return !(state.plot && state.plot.scooterRidingHome);
          }
        },
        // Playground Activities (priority 3 background panels so foreground characters are never blocked)
        {
          id: 'space_gears',
          type: 'npc',
          label: '黄色太空齿轮',
          actionVerb: '转动齿轮',
          rect: { x: 824, y: 356, w: 122, h: 136 },
          walkTargetX: 878,
          faceDir: 1,
          visible: function (state) {
            return !isHideSeekActive(state);
          }
        },
        {
          id: 'solar_jump',
          type: 'npc',
          label: '太阳系摸高板',
          actionVerb: '跳高比赛',
          rect: { x: 592, y: 222, w: 102, h: 152 },
          walkTargetX: 642,
          faceDir: 1,
          visible: function (state) {
            return !isHideSeekActive(state);
          }
        },
        {
          id: 'teal_slide',
          type: 'npc',
          label: '弯弯青色大滑梯',
          actionVerb: '滑滑梯',
          rect: { x: 356, y: 256, w: 350, h: 300 },
          walkTargetX: 695,
          faceDir: -1,
          visible: function (state) {
            return !isHideSeekActive(state);
          }
        }
      ]
    }
  };

  function getVisibleHotspots(roomId, state) {
    return window.LydiaGame.World.getVisibleHotspots(rooms, roomId, state);
  }

  window.LydiaGame.Content.Level6ParkRooms = {
    roomMapOrder: roomMapOrder,
    rooms: rooms,
    getVisibleHotspots: getVisibleHotspots
  };
})();
