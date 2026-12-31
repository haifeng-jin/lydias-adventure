(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  const roomMapOrder = [
    { id: 'dining_kitchen', label: '晚餐厨房' },
    { id: 'bedroom_night', label: '夜晚卧室' },
    { id: 'bathroom', label: '卫生间' }
  ];

  const rooms = {
    dining_kitchen: {
      id: 'dining_kitchen',
      name: '一楼 · 温馨晚餐厨房',
      shortName: '厨房',
      surface: 'tile',
      walkBounds: { minX: 150, maxX: 1125 },
      defaultSpawnX: 250,
      hotspots: [
        {
          id: 'stairs_up',
          type: 'portal',
          label: '上楼回卧室',
          actionVerb: '上楼',
          rect: { x: 46, y: 212, w: 174, h: 310 },
          walkTargetX: 165,
          faceDir: -1,
          targetRoom: 'bedroom_night',
          targetSpawnX: 1080,
          targetFaceDir: -1
        },
        {
          id: 'fridge_evening',
          type: 'inspect',
          label: '冰箱上的太阳花',
          actionVerb: '看看',
          rect: { x: 268, y: 232, w: 140, h: 326 },
          walkTargetX: 350,
          faceDir: -1
        },
        {
          id: 'tableware_stack',
          type: 'item',
          label: '碗筷餐具',
          actionVerb: '拿起',
          rect: { x: 444, y: 376, w: 76, h: 58 },
          walkTargetX: 478,
          faceDir: 1,
          visible: function (state) {
            return !state.plot.tableSet && !state.plot.holdingTableware;
          }
        },
        {
          id: 'warm_milk',
          type: 'action',
          label: '睡前热牛奶',
          actionVerb: '喝牛奶',
          rect: { x: 446, y: 372, w: 72, h: 64 },
          walkTargetX: 478,
          faceDir: 1,
          visible: function (state) {
            return Boolean(state.plot.dinnerDone && !state.plot.milkDrunk);
          }
        },
        {
          id: 'mom_kitchen',
          type: 'npc',
          label: '妈妈',
          actionVerb: '帮忙',
          rect: { x: 506, y: 315, w: 88, h: 280 },
          walkTargetX: 486,
          faceDir: 1,
          charInRoom: ['mom', 'dining_kitchen'],
          visible: function (state) {
            return !(state.plot && state.plot.momGoingUpstairs);
          }
        },
        {
          id: 'dinner_table',
          type: 'action',
          label: '家庭餐桌',
          actionVerb: '摆桌/开饭',
          rect: { x: 624, y: 454, w: 308, h: 162 },
          walkTargetX: 778,
          faceDir: 1
        },
        {
          id: 'dad_kitchen',
          type: 'npc',
          label: '爸爸',
          actionVerb: '说话',
          rect: { x: 964, y: 300, w: 92, h: 295 },
          walkTargetX: 938,
          faceDir: 1,
          charInRoom: ['dad', 'dining_kitchen']
        },
        {
          id: 'garage_closed',
          type: 'inspect',
          label: '车库门',
          actionVerb: '看看',
          rect: { x: 1072, y: 222, w: 164, h: 300 },
          walkTargetX: 1055,
          faceDir: 1
        }
      ]
    },

    bedroom_night: {
      id: 'bedroom_night',
      name: '二楼 · 夜晚的卧室',
      shortName: '卧室',
      surface: 'wood',
      walkBounds: { minX: 160, maxX: 1125 },
      defaultSpawnX: 1080,
      hotspots: [
        {
          id: 'cozy_bed',
          type: 'action',
          label: '温暖的小床',
          actionVerb: '上床睡觉',
          rect: { x: 95, y: 385, w: 270, h: 185 },
          walkTargetX: 370,
          faceDir: -1
        },
        {
          id: 'mom_bedroom',
          type: 'npc',
          label: '妈妈',
          actionVerb: '听故事',
          rect: { x: 398, y: 312, w: 96, h: 280 },
          walkTargetX: 486,
          faceDir: -1,
          charInRoom: ['mom', 'bedroom_night']
        },
        {
          id: 'bedtime_shelf',
          type: 'action',
          label: '睡前故事书架',
          actionVerb: '选绘本',
          rect: { x: 498, y: 292, w: 108, h: 262 },
          walkTargetX: 545,
          faceDir: 1
        },
        {
          id: 'night_window',
          type: 'inspect',
          label: '星空窗户',
          actionVerb: '看星星',
          rect: { x: 642, y: 145, w: 192, h: 215 },
          walkTargetX: 740,
          faceDir: 1
        },
        {
          id: 'door_bathroom',
          type: 'portal',
          label: '去卫生间',
          actionVerb: '进入',
          rect: { x: 872, y: 222, w: 130, h: 300 },
          walkTargetX: 935,
          faceDir: 1,
          targetRoom: 'bathroom',
          targetSpawnX: 205,
          targetFaceDir: 1
        },
        {
          id: 'stairs_down',
          type: 'portal',
          label: '下楼回厨房',
          actionVerb: '下楼',
          rect: { x: 1054, y: 212, w: 180, h: 310 },
          walkTargetX: 1110,
          faceDir: 1,
          targetRoom: 'dining_kitchen',
          targetSpawnX: 195,
          targetFaceDir: 1
        }
      ]
    },

    bathroom: {
      id: 'bathroom',
      name: '二楼 · 泡泡卫生间',
      shortName: '卫生间',
      surface: 'tile',
      walkBounds: { minX: 165, maxX: 1110 },
      defaultSpawnX: 205,
      hotspots: [
        {
          id: 'door_bedroom',
          type: 'portal',
          label: '回卧室',
          actionVerb: '返回',
          rect: { x: 44, y: 222, w: 130, h: 300 },
          walkTargetX: 170,
          faceDir: -1,
          targetRoom: 'bedroom_night',
          targetSpawnX: 915,
          targetFaceDir: -1
        },
        {
          id: 'vanity_mirror',
          type: 'inspect',
          label: '泡泡镜子',
          actionVerb: '照镜子',
          rect: { x: 452, y: 130, w: 140, h: 180 },
          walkTargetX: 522,
          faceDir: 1
        },
        {
          id: 'sink_brush',
          type: 'action',
          label: '小牙刷与洗手池',
          actionVerb: '刷牙',
          rect: { x: 428, y: 334, w: 188, h: 222 },
          walkTargetX: 496,
          faceDir: 1
        },
        {
          id: 'bubble_tub',
          type: 'action',
          label: '泡泡浴缸与小黄鸭',
          actionVerb: '洗泡泡澡',
          rect: { x: 836, y: 372, w: 338, h: 180 },
          walkTargetX: 815,
          faceDir: 1
        }
      ]
    }
  };

  function getVisibleHotspots(roomId, state) {
    return window.LydiaGame.World.getVisibleHotspots(rooms, roomId, state);
  }

  window.LydiaGame.Content.Level4HomeRooms = {
    roomMapOrder: roomMapOrder,
    rooms: rooms,
    getVisibleHotspots: getVisibleHotspots
  };
})();
