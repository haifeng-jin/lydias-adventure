(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  function getRoomMapId(roomId) {
    if (roomId === 'corridor_west') return 'courtyard';
    if (roomId === 'classroom_d7') return 'corridor_east';
    return roomId;
  }

  const roomMapOrder = [
    { id: 'dropoff', label: '校道' },
    { id: 'courtyard', label: '中庭' },
    { id: 'corridor_east', label: 'D区' },
    { id: 'classroom', label: 'D8教室' },
    { id: 'playground', label: '操场' }
  ];

  const rooms = {
    dropoff: {
      id: 'dropoff',
      name: '学校 · 校道接送点',
      shortName: '校道',
      surface: 'concrete',
      walkBounds: { minX: 115, maxX: 1125 },
      defaultSpawnX: 255,
      hotspots: [
        {
          id: 'teacher_dropoff',
          type: 'npc',
          label: 'Ms. Meng',
          actionVerb: '说话',
          rect: { x: 685, y: 270, w: 120, h: 325 },
          walkTargetX: 635,
          faceDir: 1,
          charInRoom: ['teacher', 'dropoff'],
          visible: function (state) {
            return !(state.plot.npcWalk && state.plot.npcWalk.tag === 'teacher_to_car');
          }
        },
        {
          id: 'pickup_car',
          type: 'npc',
          label: '妈妈的车',
          actionVerb: '回家',
          rect: { x: 26, y: 312, w: 568, h: 288 },
          walkTargetX: 630,
          faceDir: -1,
          charInRoom: ['mom', 'dropoff'],
          visible: function (state) {
            return state.plot.stage === 'pack_up';
          }
        },
        {
          id: 'dad_dropoff',
          type: 'npc',
          label: '爸爸',
          actionVerb: '说话',
          rect: { x: 26, y: 310, w: 638, h: 290 },
          walkTargetX: 716,
          faceDir: -1,
          charInRoom: ['dad', 'dropoff'],
          visible: function (state) {
            return state.plot.stage === 'pack_up';
          }
        },
        {
          id: 'school_gate',
          type: 'portal',
          label: '进入校园',
          actionVerb: '进入',
          rect: { x: 1018, y: 210, w: 220, h: 274 },
          walkTargetX: 1105,
          faceDir: 1,
          targetRoom: 'courtyard',
          targetSpawnX: 165,
          targetFaceDir: 1
        }
      ]
    },

    courtyard: {
      id: 'courtyard',
      name: '校园 · 大树中庭',
      shortName: '中庭',
      surface: 'concrete',
      walkBounds: { minX: 130, maxX: 1135 },
      defaultSpawnX: 165,
      hotspots: [
        {
          id: 'to_dropoff',
          type: 'portal',
          label: '回校道',
          actionVerb: '返回',
          fullHeight: true,
          rect: { x: 0, y: 0, w: 185, h: 720 },
          walkTargetX: 145,
          faceDir: -1,
          targetRoom: 'dropoff',
          targetSpawnX: 1065,
          targetFaceDir: -1
        },
        {
          id: 'arch_west',
          type: 'portal',
          label: 'C 区走廊',
          actionVerb: '进入',
          rect: { x: 250, y: 232, w: 175, h: 268 },
          walkTargetX: 335,
          faceDir: -1,
          targetRoom: 'corridor_west',
          targetSpawnX: 1085,
          targetFaceDir: -1
        },
        {
          id: 'sherry_storybook',
          type: 'action',
          label: 'Sherry 的故事书',
          actionVerb: '捡起',
          rect: { x: 456, y: 536, w: 88, h: 74 },
          walkTargetX: 454,
          faceDir: 1,
          visible: function (state) {
            return Boolean(state.plot && state.plot.stage === 'maze' && !state.plot.pickedBook);
          }
        },
        {
          id: 'campus_sign',
          type: 'inspect',
          label: '校园指路牌',
          actionVerb: '查看',
          activeTasks: ['l2_pick_book', 'l2_return_book', 'l2_find_d8'],
          rect: { x: 560, y: 315, w: 170, h: 175 },
          walkTargetX: 645,
          faceDir: 1
        },
        {
          id: 'flowerbed',
          type: 'inspect',
          label: '大树花坛',
          actionVerb: '看看',
          rect: { x: 790, y: 410, w: 190, h: 130 },
          walkTargetX: 880,
          faceDir: 1
        },
        {
          id: 'to_east',
          type: 'portal',
          label: 'D 区走廊',
          actionVerb: '前往',
          fullHeight: true,
          rect: { x: 1065, y: 0, w: 215, h: 720 },
          walkTargetX: 1120,
          faceDir: 1,
          targetRoom: 'corridor_east',
          targetSpawnX: 165,
          targetFaceDir: 1
        }
      ]
    },

    corridor_west: {
      id: 'corridor_west',
      name: '校园 · C 区走廊',
      shortName: 'C区',
      surface: 'tile',
      walkBounds: { minX: 170, maxX: 1125 },
      defaultSpawnX: 1085,
      hotspots: [
        {
          id: 'door_c4',
          type: 'inspect',
          label: 'C4 图书角',
          actionVerb: '敲门',
          activeTasks: ['l2_pick_book', 'l2_return_book', 'l2_find_d8'],
          rect: { x: 255, y: 235, w: 165, h: 300 },
          walkTargetX: 335,
          faceDir: 1
        },
        {
          id: 'door_c5',
          type: 'inspect',
          label: 'C5 音乐室',
          actionVerb: '敲门',
          activeTasks: ['l2_pick_book', 'l2_return_book', 'l2_find_d8'],
          rect: { x: 600, y: 235, w: 165, h: 300 },
          walkTargetX: 682,
          faceDir: 1
        },
        {
          id: 'west_back_courtyard',
          type: 'portal',
          label: '回大树中庭',
          actionVerb: '返回',
          fullHeight: true,
          rect: { x: 1062, y: 0, w: 218, h: 720 },
          walkTargetX: 1110,
          faceDir: 1,
          targetRoom: 'courtyard',
          targetSpawnX: 350,
          targetFaceDir: 1
        }
      ]
    },

    corridor_east: {
      id: 'corridor_east',
      name: '校园 · D 区走廊',
      shortName: 'D区',
      surface: 'tile',
      walkBounds: { minX: 145, maxX: 1115 },
      defaultSpawnX: 165,
      hotspots: [
        {
          id: 'east_back_courtyard',
          type: 'portal',
          label: '回大树中庭',
          actionVerb: '返回',
          fullHeight: true,
          rect: { x: 0, y: 0, w: 194, h: 720 },
          walkTargetX: 155,
          faceDir: -1,
          targetRoom: 'courtyard',
          targetSpawnX: 1065,
          targetFaceDir: -1
        },
        {
          id: 'door_d6',
          type: 'inspect',
          label: 'D6 科学室',
          actionVerb: '敲门',
          activeTasks: ['l2_pick_book', 'l2_return_book', 'l2_find_d8'],
          rect: { x: 280, y: 235, w: 165, h: 300 },
          walkTargetX: 362,
          faceDir: 1
        },
        {
          id: 'door_d7',
          type: 'portal',
          label: 'D7 教室',
          actionVerb: '进入',
          activeTasks: ['l2_pick_book', 'l2_return_book', 'l2_find_d8'],
          rect: { x: 585, y: 235, w: 165, h: 300 },
          walkTargetX: 667,
          faceDir: 1,
          targetRoom: 'classroom_d7',
          targetSpawnX: 185,
          targetFaceDir: 1,
          charInRoom: ['sherry', 'classroom_d7']
        },
        {
          id: 'door_d7_closed',
          type: 'action',
          label: 'D7 教室（已去操场）',
          actionVerb: '查看',
          activeTasks: ['l2_playground'],
          rect: { x: 585, y: 235, w: 165, h: 300 },
          walkTargetX: 667,
          faceDir: 1,
          charNotInRoom: ['sherry', 'classroom_d7']
        },
        {
          id: 'door_d8',
          type: 'portal',
          label: 'D8 教室',
          actionVerb: '进入',
          rect: { x: 895, y: 225, w: 185, h: 315 },
          walkTargetX: 988,
          faceDir: 1,
          targetRoom: 'classroom',
          targetSpawnX: 180,
          targetFaceDir: 1
        }
      ]
    },

    classroom_d7: {
      id: 'classroom_d7',
      name: 'D7 教室',
      shortName: 'D7教室',
      surface: 'wood',
      walkBounds: { minX: 150, maxX: 1120 },
      defaultSpawnX: 185,
      hotspots: [
        {
          id: 'door_d7_hallway',
          type: 'portal',
          label: '回 D 区走廊',
          actionVerb: '离开',
          rect: { x: 36, y: 220, w: 128, h: 302 },
          walkTargetX: 155,
          faceDir: -1,
          targetRoom: 'corridor_east',
          targetSpawnX: 667,
          targetFaceDir: -1
        },
        {
          id: 'sherry',
          type: 'npc',
          label: 'Sherry',
          actionVerb: '打招呼',
          rect: { x: 355, y: 365, w: 120, h: 225 },
          walkTargetX: 330,
          faceDir: 1,
          charInRoom: ['sherry', 'classroom_d7']
        },
        {
          id: 'joyce',
          type: 'npc',
          label: 'Joyce',
          actionVerb: '打招呼',
          rect: { x: 645, y: 365, w: 120, h: 225 },
          walkTargetX: 615,
          faceDir: 1,
          charInRoom: ['joyce', 'classroom_d7']
        },
        {
          id: 'ms_sonali',
          type: 'npc',
          label: 'Ms. Sonali',
          actionVerb: '说话',
          rect: { x: 920, y: 265, w: 135, h: 325 },
          walkTargetX: 855,
          faceDir: 1,
          charInRoom: ['sonali', 'classroom_d7']
        }
      ]
    },

    classroom: {
      id: 'classroom',
      name: 'D8 教室',
      shortName: 'D8教室',
      surface: 'wood',
      walkBounds: { minX: 150, maxX: 1125 },
      defaultSpawnX: 180,
      hotspots: [
        {
          id: 'door_hallway',
          type: 'portal',
          label: '回 D 区走廊',
          actionVerb: '离开',
          rect: { x: 36, y: 220, w: 128, h: 302 },
          walkTargetX: 155,
          faceDir: -1,
          targetRoom: 'corridor_east',
          targetSpawnX: 965,
          targetFaceDir: -1
        },
        {
          id: 'cubby',
          type: 'action',
          label: 'Lydia 的储物格',
          actionVerb: '储物格',
          rect: { x: 185, y: 315, w: 135, h: 245 },
          walkTargetX: 255,
          faceDir: -1
        },
        {
          id: 'lunch_shelf',
          type: 'action',
          label: '午饭架',
          actionVerb: '午饭架',
          rect: { x: 335, y: 330, w: 130, h: 225 },
          walkTargetX: 398,
          faceDir: -1
        },
        {
          id: 'art_wall',
          type: 'action',
          label: '太阳花画作',
          actionVerb: '取回',
          rect: { x: 520, y: 150, w: 115, h: 120 },
          walkTargetX: 575,
          faceDir: -1,
          visible: function (state) {
            return state.plot.wallHasArtwork && state.plot.stage === 'pack_up';
          }
        },
        {
          id: 'art_paper',
          type: 'action',
          label: '画纸',
          actionVerb: '拿起',
          rect: { x: 485, y: 345, w: 105, h: 90 },
          walkTargetX: 535,
          faceDir: -1,
          visible: function (state) {
            return (
              state.plot.stage === 'art_class' &&
              !state.plot.holding.paper &&
              !state.plot.holding.artwork &&
              !state.plot.wallHasArtwork
            );
          }
        },
        {
          id: 'crayon_box',
          type: 'action',
          label: '彩色蜡笔',
          actionVerb: '拿起',
          rect: { x: 605, y: 345, w: 100, h: 90 },
          walkTargetX: 650,
          faceDir: 1,
          visible: function (state) {
            return (
              state.plot.stage === 'art_class' &&
              !state.plot.holding.crayons &&
              !state.plot.holding.artwork &&
              !state.plot.wallHasArtwork
            );
          }
        },
        {
          id: 'lydia_desk',
          type: 'action',
          label: 'Lydia 的课桌',
          actionVerb: '画画',
          rect: { x: 525, y: 455, w: 155, h: 115 },
          walkTargetX: 602,
          faceDir: 1,
          visible: function (state) {
            return state.plot.stage === 'art_class' && !state.plot.holding.artwork && !state.plot.wallHasArtwork;
          }
        },
        {
          id: 'lunch_table',
          type: 'action',
          label: '午餐桌',
          actionVerb: '吃午饭',
          rect: { x: 720, y: 430, w: 175, h: 140 },
          walkTargetX: 805,
          faceDir: 1,
          visible: function (state) {
            return state.plot.stage === 'lunch_time';
          }
        },
        {
          id: 'teacher_class',
          type: 'npc',
          label: 'Ms. Meng',
          actionVerb: '说话',
          rect: { x: 925, y: 265, w: 120, h: 320 },
          walkTargetX: 865,
          faceDir: 1,
          charInRoom: ['teacher', 'classroom'],
          visible: function (state) {
            return !state.plot.d8Swap && (!state.plot.npcWalk || state.plot.npcWalk.charId !== 'teacher');
          }
        },
        {
          id: 'sarah_class',
          type: 'npc',
          label: 'Ms. Sarah',
          actionVerb: '说话',
          rect: { x: 925, y: 265, w: 120, h: 320 },
          walkTargetX: 865,
          faceDir: 1,
          charInRoom: ['sarah', 'classroom'],
          visible: function (state) {
            return !state.plot.d8Swap && (!state.plot.npcWalk || state.plot.npcWalk.charId !== 'sarah');
          }
        },
        {
          id: 'door_playground',
          type: 'portal',
          label: '去操场',
          actionVerb: '进入',
          rect: { x: 1084, y: 218, w: 152, h: 304 },
          walkTargetX: 1110,
          faceDir: 1,
          targetRoom: 'playground',
          targetSpawnX: 165,
          targetFaceDir: 1,
          visible: function (state) {
            return state.plot.stage === 'playground' || state.plot.stage === 'pack_up';
          }
        }
      ]
    },

    playground: {
      id: 'playground',
      name: '校园 · 操场 (Playground)',
      shortName: '操场',
      surface: 'concrete',
      walkBounds: { minX: 145, maxX: 1120 },
      defaultSpawnX: 165,
      hotspots: [
        {
          id: 'back_to_classroom',
          type: 'portal',
          label: '回 D8 教室',
          actionVerb: '返回',
          rect: { x: 32, y: 220, w: 132, h: 315 },
          walkTargetX: 150,
          faceDir: -1,
          targetRoom: 'classroom',
          targetSpawnX: 1065,
          targetFaceDir: -1
        },
        {
          id: 'teacher_playground',
          type: 'npc',
          label: 'Ms. Meng',
          actionVerb: '说话',
          rect: { x: 165, y: 270, w: 100, h: 325 },
          walkTargetX: 285,
          faceDir: -1,
          charInRoom: ['teacher', 'playground'],
          visible: function (state) {
            return !(state.plot.npcWalk && state.plot.npcWalk.tag === 'teacher_to_d8');
          }
        },
        {
          id: 'slide',
          type: 'action',
          label: '大滑梯',
          actionVerb: '玩耍',
          rect: { x: 195, y: 255, w: 165, h: 295 },
          walkTargetX: 275,
          faceDir: 1
        },
        {
          id: 'pg_sherry',
          type: 'npc',
          label: 'Sherry',
          actionVerb: '打招呼',
          rect: { x: 375, y: 375, w: 90, h: 215 },
          walkTargetX: 390,
          faceDir: 1,
          charInRoom: ['sherry', 'playground']
        },
        {
          id: 'swing',
          type: 'action',
          label: '秋千',
          actionVerb: '荡秋千',
          rect: { x: 485, y: 255, w: 150, h: 285 },
          walkTargetX: 560,
          faceDir: 1
        },
        {
          id: 'sandbox',
          type: 'action',
          label: '沙坑城堡',
          actionVerb: '堆沙子',
          rect: { x: 655, y: 465, w: 140, h: 105 },
          walkTargetX: 725,
          faceDir: 1
        },
        {
          id: 'pg_joyce',
          type: 'npc',
          label: 'Joyce',
          actionVerb: '打招呼',
          rect: { x: 810, y: 375, w: 85, h: 215 },
          walkTargetX: 825,
          faceDir: 1,
          charInRoom: ['joyce', 'playground']
        },
        {
          id: 'classmate',
          type: 'npc',
          label: '小伙伴',
          actionVerb: '说话',
          rect: { x: 915, y: 360, w: 90, h: 225 },
          walkTargetX: 905,
          faceDir: 1,
          charInRoom: ['friend', 'playground']
        },
        {
          id: 'lost_ball',
          type: 'action',
          label: '彩色小皮球',
          actionVerb: '捡起',
          rect: { x: 1045, y: 410, w: 130, h: 140 },
          walkTargetX: 1065,
          faceDir: 1,
          visible: function (state) {
            return !state.plot.holding.ball && !state.plot.helpedFriend;
          }
        }
      ]
    }
  };

  function getVisibleHotspots(roomId, state) {
    return window.LydiaGame.World.getVisibleHotspots(rooms, roomId, state);
  }

  window.LydiaGame.Content.Level2Rooms = {
    roomMapOrder: roomMapOrder,
    getRoomMapId: getRoomMapId,
    rooms: rooms,
    getVisibleHotspots: getVisibleHotspots
  };
})();
