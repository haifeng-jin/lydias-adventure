(function () {
  window.LydiaGame = window.LydiaGame || {};

  const WIDTH = 1280;
  const HEIGHT = 720;
  const WALK_Y = 598;
  const WALK_SPEED = 275;

  const speakerMeta = {
    lydia: { name: 'Lydia', cssClass: 'speaker-lydia' },
    mom: { name: '妈妈', cssClass: 'speaker-mom' },
    hint: { name: '小提示', cssClass: 'speaker-hint' }
  };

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
            return !state.inventory.backpack;
          }
        },
        {
          id: 'bed_bunny',
          type: 'inspect',
          label: '小兔玩偶',
          actionVerb: '查看',
          rect: { x: 95, y: 395, w: 270, h: 175 },
          walkTargetX: 390,
          faceDir: -1,
          line: '小兔兔，你在被窝里乖乖等我放学回来哦！',
          voiceId: 'lydiaBedBunny'
        },
        {
          id: 'alarm_clock',
          type: 'inspect',
          label: '小闹钟',
          actionVerb: '查看',
          rect: { x: 375, y: 425, w: 85, h: 75 },
          walkTargetX: 430,
          faceDir: -1,
          line: '已经七点半啦，不能磨蹭，要抓紧时间准备上学！',
          voiceId: 'lydiaAlarmClock'
        },
        {
          id: 'window_bedroom',
          type: 'inspect',
          label: '清晨的窗户',
          actionVerb: '看看',
          rect: { x: 680, y: 140, w: 225, h: 230 },
          walkTargetX: 790,
          faceDir: 1,
          line: '外面阳光暖洋洋的，今天真是个上学的好天气！',
          voiceId: 'lydiaWindow'
        },
        {
          id: 'stairs_down',
          type: 'portal',
          label: '下楼去一楼',
          actionVerb: '下楼',
          rect: { x: 1055, y: 215, w: 185, h: 380 },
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
          rect: { x: 40, y: 215, w: 180, h: 380 },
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
            return !state.inventory.lunch;
          }
        },
        {
          id: 'fridge',
          type: 'inspect',
          label: '冰箱',
          actionVerb: '查看',
          rect: { x: 265, y: 230, w: 150, h: 345 },
          walkTargetX: 350,
          faceDir: -1,
          getLine: function (state) {
            if (!state.inventory.lunch) {
              return '冰箱上贴着我画的全家福！妈妈做的午饭已经放在餐桌上了。';
            }
            return '冰箱上贴着我画的全家福，真好看！';
          },
          getVoiceId: function (state) {
            return !state.inventory.lunch ? 'lydiaFridgeBeforeLunch' : 'lydiaFridgeAfterLunch';
          }
        },
        {
          id: 'wall_clock',
          type: 'inspect',
          label: '挂钟',
          actionVerb: '看看',
          rect: { x: 515, y: 150, w: 95, h: 95 },
          walkTargetX: 560,
          faceDir: 1,
          line: '滴答滴答……妈妈应该已经在楼下车库等我啦。',
          voiceId: 'lydiaWallClock'
        },
        {
          id: 'door_garage',
          type: 'portal',
          label: '去车库',
          actionVerb: '进入',
          rect: { x: 1070, y: 220, w: 175, h: 375 },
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
          rect: { x: 35, y: 225, w: 170, h: 370 },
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
          faceDir: -1,
          line: '是我心爱的粉色滑板车！不过今天坐妈妈的车去上学。',
          voiceId: 'lydiaScooter'
        },
        {
          id: 'mom',
          type: 'npc',
          label: '妈妈',
          actionVerb: '说话',
          rect: { x: 605, y: 270, w: 135, h: 330 },
          walkTargetX: 560,
          faceDir: 1
        },
        {
          id: 'car',
          type: 'npc',
          label: '家里的汽车',
          actionVerb: '上车',
          rect: { x: 740, y: 315, w: 485, h: 280 },
          walkTargetX: 560,
          faceDir: 1
        }
      ]
    }
  };

  const openingDialogue = [
    {
      speaker: 'lydia',
      text: '嗯……早上好！今天要上学啦。先在家里找找我的书包和午饭，然后下楼去车库找妈妈吧！',
      voiceId: 'lydiaOpening'
    }
  ];

  const garageFirstEnterHint = {
    speaker: 'hint',
    text: '向右走靠近妈妈，或直接点击妈妈和汽车就能和她说话。'
  };

  function getPickupDialogue(itemId, inventory) {
    if (itemId === 'backpack') {
      if (inventory.lunch) {
        return [
          {
            speaker: 'lydia',
            text: '背上小书包啦！书包和午饭都拿齐了，快下楼去车库找妈妈吧！',
            voiceId: 'lydiaPickupBackpackAll'
          }
        ];
      }
      return [
        {
          speaker: 'lydia',
          text: '拿到小书包啦！现在去楼下厨房把午饭也带上吧。',
          voiceId: 'lydiaPickupBackpackOnly'
        }
      ];
    }

    if (itemId === 'lunch') {
      if (inventory.backpack) {
        return [
          {
            speaker: 'lydia',
            text: '拿到午饭便当啦！书包和午饭都齐了，可以去车库找妈妈出发咯！',
            voiceId: 'lydiaPickupLunchAll'
          }
        ];
      }
      return [
        {
          speaker: 'lydia',
          text: '拿到午饭啦！妈妈今天一定做了好吃的。对了，我的书包好像还在楼上卧室里！',
          voiceId: 'lydiaPickupLunchOnly'
        }
      ];
    }

    return [];
  }

  function getMomCheckDialogue(inventory) {
    const hasBackpack = Boolean(inventory && inventory.backpack);
    const hasLunch = Boolean(inventory && inventory.lunch);

    if (!hasBackpack && !hasLunch) {
      return {
        outcome: 'missingBoth',
        momPose: 'remind',
        lines: [
          {
            speaker: 'mom',
            text: 'Lydia，早安！你两手空空的呀——你需要带上书包和午饭，我们才能出发哦。',
            voiceId: 'momMissingBoth'
          },
          {
            speaker: 'lydia',
            text: '哎呀，我差点忘了！我这就回屋里去拿书包和午饭。',
            voiceId: 'lydiaMissingBoth'
          }
        ]
      };
    }

    if (!hasBackpack && hasLunch) {
      return {
        outcome: 'missingBackpack',
        momPose: 'remind',
        lines: [
          {
            speaker: 'mom',
            text: '午饭已经带好啦，真棒！不过你还需要带上书包，我们才能出发哦。',
            voiceId: 'momMissingBackpack'
          },
          {
            speaker: 'lydia',
            text: '好呀，我回楼上卧室把书包背上就来！',
            voiceId: 'lydiaMissingBackpack'
          }
        ]
      };
    }

    if (hasBackpack && !hasLunch) {
      return {
        outcome: 'missingLunch',
        momPose: 'remind',
        lines: [
          {
            speaker: 'mom',
            text: '小书包背上啦，真精神！不过你还需要带上午饭，我们才能出发哦。',
            voiceId: 'momMissingLunch'
          },
          {
            speaker: 'lydia',
            text: '对哦！午饭还放在厨房的餐桌上呢，我马上去拿！',
            voiceId: 'lydiaMissingLunch'
          }
        ]
      };
    }

    return {
      outcome: 'ready',
      momPose: 'happy',
      lines: [
        {
          speaker: 'mom',
          text: '书包和午饭都带齐啦，Lydia 真棒！快上车吧，我们出发去上学咯！',
          voiceId: 'momReady'
        },
        {
          speaker: 'lydia',
          text: '耶！妈妈，我们出发去上学啦！',
          voiceId: 'lydiaReady'
        }
      ]
    };
  }

  function getHotspotLine(hotspot, state) {
    if (!hotspot) return '';
    if (typeof hotspot.getLine === 'function') {
      return hotspot.getLine(state);
    }
    return hotspot.line || '';
  }

  function getHotspotDialogue(hotspot, state) {
    if (!hotspot) return null;
    const text = getHotspotLine(hotspot, state);
    if (!text) return null;
    const voiceId = typeof hotspot.getVoiceId === 'function'
      ? hotspot.getVoiceId(state)
      : (hotspot.voiceId || null);
    return {
      speaker: 'lydia',
      text: text,
      voiceId: voiceId
    };
  }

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

  window.LydiaGame.Level1Data = {
    WIDTH: WIDTH,
    HEIGHT: HEIGHT,
    WALK_Y: WALK_Y,
    WALK_SPEED: WALK_SPEED,
    roomOrder: ['bedroom', 'kitchen', 'garage'],
    rooms: rooms,
    speakerMeta: speakerMeta,
    openingDialogue: openingDialogue,
    garageFirstEnterHint: garageFirstEnterHint,
    getPickupDialogue: getPickupDialogue,
    getMomCheckDialogue: getMomCheckDialogue,
    getHotspotLine: getHotspotLine,
    getHotspotDialogue: getHotspotDialogue,
    getVisibleHotspots: getVisibleHotspots
  };
})();
