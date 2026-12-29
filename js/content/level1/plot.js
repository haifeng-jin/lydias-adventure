(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  function beginEnding(plotCtx) {
    const state = plotCtx.state;
    const D = window.LydiaGame.Content.Level1Dialogues;
    state.phase = 'ending';
    state.hintTimer = 0;
    state.hoveredHotspotId = null;
    state.plot.momPose = 'happy';
    state.lydia.animState = 'walk';
    state.lydia.targetX = 895;
    state.lydia.faceDir = 1;
    state.ending = {
      stage: 'walkToCar',
      timer: 0,
      carOffsetX: 0,
      doorOpen: 0,
      headlightsOn: false,
      puffTimer: 0
    };
    plotCtx.setPassiveDialogue(D.boardingPassive.speaker, D.boardingPassive.text);
    plotCtx.audio.playVoice(D.boardingPassive.voiceId);
    plotCtx.syncHud();
  }

  function triggerMomCheck(plotCtx) {
    const state = plotCtx.state;
    const D = window.LydiaGame.Content.Level1Dialogues;
    const result = D.getMomCheck(state.plot.inventory);
    state.plot.momPose = result.momPose;
    state.lydia.faceDir = 1;
    state.lydia.pendingAction = null;
    state.plot.garageCheckedThisVisit = true;
    if (result.outcome === 'ready') {
      state.lydia.animState = 'happy';
      plotCtx.startDialogue(result.lines, function () {
        beginEnding(plotCtx);
      });
    } else {
      state.lydia.animState = 'idle';
      plotCtx.startDialogue(result.lines, function () {
        state.plot.momPose = 'idle';
      });
    }
  }

  window.LydiaGame.Content.Level1 = {
    id: 1,
    initialRoom: 'bedroom',
    initialSpawnX: 350,
    get rooms() {
      return window.LydiaGame.Content.Level1Rooms.rooms;
    },
    get roomMapOrder() {
      return window.LydiaGame.Content.Level1Rooms.roomMapOrder;
    },
    getVisibleHotspots: function (roomId, state) {
      return window.LydiaGame.Content.Level1Rooms.getVisibleHotspots(roomId, state);
    },
    createPlotState: function () {
      return {
        inventory: { backpack: false, lunch: false },
        momPose: 'idle',
        garageVisited: false,
        garageCheckedThisVisit: false
      };
    },
    createInitialCharacters: function () {
      return {
        mom: { room: 'garage', x: 672, faceDir: -1, pose: 'idle' }
      };
    },
    getMainTask: function (state) {
      const inv = (state.plot && state.plot.inventory) || {};
      const bp = Boolean(inv.backpack);
      const lu = Boolean(inv.lunch);
      if (!bp && !lu) {
        return {
          id: 'l1_get_both',
          label: '拿书包和午饭',
          reminder: {
            speaker: 'lydia',
            text: '哎呀，我差点忘了！我这就回屋里去拿书包和午饭。',
            voiceId: 'lydiaMissingBoth'
          }
        };
      }
      if (!bp && lu) {
        return {
          id: 'l1_get_backpack',
          label: '回卧室拿书包',
          reminder: {
            speaker: 'lydia',
            text: '好呀，我回楼上卧室把书包背上就来！',
            voiceId: 'lydiaMissingBackpack'
          }
        };
      }
      if (bp && !lu) {
        return {
          id: 'l1_get_lunch',
          label: '去厨房拿午饭',
          reminder: {
            speaker: 'lydia',
            text: '对哦！午饭还放在厨房的餐桌上呢，我马上去拿！',
            voiceId: 'lydiaMissingLunch'
          }
        };
      }
      return {
        id: 'l1_go_garage',
        label: '去车库找妈妈',
        reminder: {
          speaker: 'lydia',
          text: '拿到午饭便当啦！书包和午饭都齐了，可以去车库找妈妈出发咯！',
          voiceId: 'lydiaPickupLunchAll'
        }
      };
    },
    getHudSlots: function (state) {
      return [
        { id: 'slot-backpack', iconType: 'backpack', label: '书包', collected: state.plot.inventory.backpack },
        { id: 'slot-lunch', iconType: 'lunch', label: '午饭', collected: state.plot.inventory.lunch }
      ];
    },
    getCompletionConfig: function () {
      return {
        title: '第一关完成！',
        desc: 'Lydia 带齐了书包和午饭，坐上妈妈的车开心出发去上学啦！',
        chips: ['🎒 书包已带上', '🍱 午饭已带上', '🚗 已顺利出发'],
        nextLevelId: 2
      };
    },
    getTimeOfDay: function () {
      return 'morning';
    },
    renderScene: function (ctx, state, t) {
      window.LydiaGame.Scenes.Level1.render(ctx, state, t);
    },
    renderHero: function (ctx, state, t) {
      window.LydiaGame.Art.Characters.drawLydia(ctx, state, t, state.plot.inventory);
    },
    onStart: function (plotCtx) {
      plotCtx.startDialogue(window.LydiaGame.Content.Level1Dialogues.opening);
    },
    onEnterRoom: function (plotCtx, roomId, stage) {
      const state = plotCtx.state;
      const D = window.LydiaGame.Content.Level1Dialogues;
      if (stage === 'midpoint') {
        state.plot.momPose = 'idle';
        if (roomId === 'garage') {
          state.plot.garageCheckedThisVisit = false;
          if (!state.plot.garageVisited) {
            state.plot.garageVisited = true;
            plotCtx.setPassiveDialogue(D.garageFirstEnterHint.speaker, D.garageFirstEnterHint.text);
          }
        }
      }
    },
    onHotspotAction: function (plotCtx, hs) {
      const state = plotCtx.state;
      const D = window.LydiaGame.Content.Level1Dialogues;

      if (hs.type === 'item') {
        if (state.plot.inventory[hs.itemId]) return;
        state.plot.inventory[hs.itemId] = true;
        state.lydia.animState = 'pickup';
        state.lydia.animTimer = 0.48;
        state.stats.inspections += 1;
        plotCtx.audio.playPickup();
        plotCtx.spawnPickupParticles(hs.rect.x + hs.rect.w / 2, hs.rect.y + hs.rect.h / 2);
        plotCtx.syncHud();
        plotCtx.startDialogue(D.getPickup(hs.itemId, state.plot.inventory));
        return;
      }

      if (hs.type === 'npc') {
        triggerMomCheck(plotCtx);
        return;
      }

      if (hs.type === 'inspect') {
        state.stats.inspections += 1;
        const dlg = D.getInspect(hs, state);
        if (dlg && dlg.text) {
          plotCtx.startDialogue([dlg]);
        }
      }
    },
    onUpdate: function (plotCtx, dt) {
      const state = plotCtx.state;
      const C = window.LydiaGame.Constants;

      if (state.phase !== 'ending') return false;
      const end = state.ending;

      if (end.stage === 'walkToCar') {
        end.doorOpen = Math.min(1, end.doorOpen + dt * 2.8);
        const dx = state.lydia.targetX - state.lydia.x;
        const dir = dx >= 0 ? 1 : -1;
        if (Math.abs(dx) > 6) {
          state.lydia.animState = 'walk';
          state.lydia.faceDir = dir;
          state.lydia.x += dir * Math.min(Math.abs(dx), C.WALK_SPEED * 0.96 * dt);
          state.lydia.walkPhase += dt * 11;
          state.lydia.stepTimer -= dt;
          if (state.lydia.stepTimer <= 0) {
            plotCtx.audio.playFootstep('concrete');
            state.lydia.stepTimer = 0.28;
          }
        } else {
          end.stage = 'boardCar';
          end.timer = 0;
          state.lydia.animState = 'inCar';
          plotCtx.audio.playCarStart();
        }
      } else if (end.stage === 'boardCar') {
        end.timer += dt;
        end.doorOpen = Math.max(0, end.doorOpen - dt * 2.4);
        if (end.timer > 0.35) end.headlightsOn = true;
        if (end.timer >= 0.9) {
          end.stage = 'driveAway';
          end.timer = 0;
        }
      } else if (end.stage === 'driveAway') {
        end.timer += dt;
        const speed = 150 + end.timer * 380;
        end.carOffsetX += speed * dt;
        end.puffTimer -= dt;
        if (end.puffTimer <= 0) {
          plotCtx.spawnCarPuff(768 + end.carOffsetX - 6, 566);
          end.puffTimer = 0.1;
        }
        if (end.timer > 1.15) {
          state.transition.alpha = Math.min(1, (end.timer - 1.15) / 0.65);
        }
        if (end.timer >= 1.8) {
          state.transition.alpha = 0;
          plotCtx.finishLevel();
        }
      }
      return true;
    },
    onPostMove: function (plotCtx) {
      const state = plotCtx.state;
      if (
        state.currentRoom === 'garage' &&
        !state.plot.garageCheckedThisVisit &&
        !state.lydia.pendingAction &&
        !state.dialogue.blocking &&
        state.lydia.x >= 535
      ) {
        triggerMomCheck(plotCtx);
      }
    }
  };
})();
