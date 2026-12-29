(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  const roomMapOrder = [
    { id: 'bedroom', label: '卧室' },
    { id: 'kitchen', label: '厨房' },
    { id: 'garage', label: '车库' }
  ];

  const rooms = {
    bedroom: {
      id: 'bedroom',
      name: '二楼 · Lydia 的卧室',
      shortName: '卧室',
      surface: 'wood',
      walkBounds: { minX: 145, maxX: 1125 },
      defaultSpawnX: 350,
      hotspots: [
        {
          id: 'backpack',
          type: 'item',
          itemId: 'backpack',
          label: '小书包',
          actionVerb: '拿起',
          rect: { x: 510, y: 405, w: 125, h: 145 },
          walkTargetX: 505,
          faceDir: 1,
          visible: function (state) {
            return !state.plot.inventory.backpack;
          }
        },
        {
          id: 'bed_bunny',
          type: 'inspect',
          label: '小兔玩偶',
          actionVerb: '查看',
          rect: { x: 95, y: 395, w: 270, h: 175 },
          walkTargetX: 390,
          faceDir: -1
        },
        {
          id: 'alarm_clock',
          type: 'inspect',
          label: '小闹钟',
          actionVerb: '查看',
          rect: { x: 375, y: 425, w: 85, h: 75 },
          walkTargetX: 430,
          faceDir: -1
        },
        {
          id: 'window_bedroom',
          type: 'inspect',
          label: '清晨的窗户',
          actionVerb: '看看',
          rect: { x: 680, y: 140, w: 225, h: 230 },
          walkTargetX: 790,
          faceDir: 1
        },
        {
          id: 'stairs_down',
          type: 'portal',
          label: '下楼去一楼',
          actionVerb: '下楼',
          rect: { x: 1054, y: 212, w: 180, h: 310 },
          walkTargetX: 1110,
          faceDir: 1,
          targetRoom: 'kitchen',
          targetSpawnX: 195,
          targetFaceDir: 1
        }
      ]
    },

    kitchen: {
      id: 'kitchen',
      name: '一楼 · 厨房与客厅',
      shortName: '厨房',
      surface: 'tile',
      walkBounds: { minX: 150, maxX: 1125 },
      defaultSpawnX: 195,
      hotspots: [
        {
          id: 'stairs_up',
          type: 'portal',
          label: '上楼回卧室',
          actionVerb: '上楼',
          rect: { x: 46, y: 212, w: 174, h: 310 },
          walkTargetX: 165,
          faceDir: -1,
          targetRoom: 'bedroom',
          targetSpawnX: 1080,
          targetFaceDir: -1
        },
        {
          id: 'lunch',
          type: 'item',
          itemId: 'lunch',
          label: '午饭便当',
          actionVerb: '拿起',
          rect: { x: 690, y: 390, w: 135, h: 105 },
          walkTargetX: 665,
          faceDir: 1,
          visible: function (state) {
            return !state.plot.inventory.lunch;
          }
        },
        {
          id: 'fridge',
          type: 'inspect',
          label: '冰箱',
          actionVerb: '查看',
          rect: { x: 265, y: 230, w: 150, h: 345 },
          walkTargetX: 350,
          faceDir: -1
        },
        {
          id: 'wall_clock',
          type: 'inspect',
          label: '挂钟',
          actionVerb: '看看',
          rect: { x: 515, y: 150, w: 95, h: 95 },
          walkTargetX: 560,
          faceDir: 1
        },
        {
          id: 'door_garage',
          type: 'portal',
          label: '去车库',
          actionVerb: '进入',
          rect: { x: 1072, y: 222, w: 164, h: 300 },
          walkTargetX: 1110,
          faceDir: 1,
          targetRoom: 'garage',
          targetSpawnX: 180,
          targetFaceDir: 1
        }
      ]
    },

    garage: {
      id: 'garage',
      name: '一楼 · 车库',
      shortName: '车库',
      surface: 'concrete',
      walkBounds: { minX: 145, maxX: 610 },
      defaultSpawnX: 180,
      hotspots: [
        {
          id: 'door_house',
          type: 'portal',
          label: '回屋里',
          actionVerb: '返回',
          rect: { x: 38, y: 224, w: 162, h: 298 },
          walkTargetX: 155,
          faceDir: -1,
          targetRoom: 'kitchen',
          targetSpawnX: 1080,
          targetFaceDir: -1
        },
        {
          id: 'scooter',
          type: 'inspect',
          label: '粉色滑板车',
          actionVerb: '查看',
          rect: { x: 250, y: 425, w: 145, h: 155 },
          walkTargetX: 335,
          faceDir: -1
        },
        {
          id: 'mom',
          type: 'npc',
          label: '妈妈',
          actionVerb: '说话',
          rect: { x: 618, y: 310, w: 108, h: 290 },
          walkTargetX: 560,
          faceDir: 1,
          visible: function (state) {
            const World = window.LydiaGame.World;
            return !World || !state.characters ? true : World.isCharacterInRoom(state, 'mom', 'garage');
          }
        },
        {
          id: 'car',
          type: 'npc',
          label: '家里的汽车',
          actionVerb: '上车',
          rect: { x: 766, y: 360, w: 452, h: 230 },
          walkTargetX: 560,
          faceDir: 1
        }
      ]
    }
  };

  function getVisibleHotspots(roomId, state) {
    const room = rooms[roomId];
    if (!room) return [];
    return room.hotspots.filter(function (hs) {
      if (typeof hs.visible === 'function') {
        return hs.visible(state);
      }
      return true;
    });
  }

  window.LydiaGame.Content.Level1Rooms = {
    roomMapOrder: roomMapOrder,
    rooms: rooms,
    getVisibleHotspots: getVisibleHotspots
  };
})();
