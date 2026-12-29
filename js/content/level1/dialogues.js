(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};
  window.LydiaGame.Content.Level1Dialogues = (function () {
    const opening = [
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

    const boardingPassive = {
      speaker: 'lydia',
      text: '好耶！坐上妈妈的车，出发去上学咯！',
      voiceId: 'lydiaBoarding'
    };

    const inspect = {
      bed_bunny: {
        speaker: 'lydia',
        text: '小兔兔，你在被窝里乖乖等我放学回来哦！',
        voiceId: 'lydiaBedBunny'
      },
      alarm_clock: {
        speaker: 'lydia',
        text: '已经七点半啦，不能磨蹭，要抓紧时间准备上学！',
        voiceId: 'lydiaAlarmClock'
      },
      window_bedroom: {
        speaker: 'lydia',
        text: '外面阳光暖洋洋的，今天真是个上学的好天气！',
        voiceId: 'lydiaWindow'
      },
      fridgeBeforeLunch: {
        speaker: 'lydia',
        text: '冰箱上贴着我画的全家福！妈妈做的午饭已经放在餐桌上了。',
        voiceId: 'lydiaFridgeBeforeLunch'
      },
      fridgeAfterLunch: {
        speaker: 'lydia',
        text: '冰箱上贴着我画的全家福，真好看！',
        voiceId: 'lydiaFridgeAfterLunch'
      },
      wall_clock: {
        speaker: 'lydia',
        text: '滴答滴答……妈妈应该已经在楼下车库等我啦。',
        voiceId: 'lydiaWallClock'
      },
      scooter: {
        speaker: 'lydia',
        text: '是我心爱的粉色滑板车！不过今天坐妈妈的车去上学。',
        voiceId: 'lydiaScooter'
      }
    };

    function getPickup(itemId, inventory) {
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

    function getMomCheck(inventory) {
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

    function getInspect(hotspot, state) {
      if (!hotspot) return null;
      if (hotspot.id === 'fridge') {
        return state.plot.inventory.lunch ? inspect.fridgeAfterLunch : inspect.fridgeBeforeLunch;
      }
      return inspect[hotspot.id] || null;
    }

    return {
      opening: opening,
      garageFirstEnterHint: garageFirstEnterHint,
      boardingPassive: boardingPassive,
      inspect: inspect,
      getPickup: getPickup,
      getMomCheck: getMomCheck,
      getInspect: getInspect
    };
  })();
})();
