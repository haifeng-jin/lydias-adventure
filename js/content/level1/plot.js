(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  function beginEnding(plotCtx) {
    const D = window.LydiaGame.Content.Level1Dialogues;
    const PH = window.LydiaGame.Content.PlotHelpers;
    plotCtx.state.plot.momPose = 'idle';
    PH.startCarEnding(plotCtx, {
      targetX: 890,
      faceDir: 1,
      initialHeadlights: false,
      puffOriginX: 690,
      puffY: 564,
      parentCharId: 'mom',
      parentTargetX: 1036,
      passiveLine: D.boardingPassive
    });
  }

  function triggerMomCheck(plotCtx) {
    const state = plotCtx.state;
    const D = window.LydiaGame.Content.Level1Dialogues;
    const result = D.getMomCheck(state.plot.inventory);
    state.plot.momPose = result.momPose;
    state.lydia.faceDir = 1;
    state.lydia.pendingAction = null;
    state.plot.garageCheckedThisVisit = true;
    window.LydiaGame.Content.PlotHelpers.markNormalTalkIfFirst(state, 'mom');
    if (result.outcome === 'ready') {
      state.lydia.animState = 'happy';
      plotCtx.startDialogue(result.lines, function () {
        beginEnding(plotCtx);
      }, { locked: true });
    } else {
      state.lydia.animState = 'idle';
      plotCtx.startDialogue(result.lines, function () {
        state.plot.momPose = 'idle';
      });
    }
  }

  window.LydiaGame.Content.Level1 = {
    id: 1,
    meta: {
      numLabel: '第一关',
      title: '🎒 清晨出门',
      desc: '在家里拿起书包和午饭，下楼去车库找妈妈出发。',
      cardClass: ''
    },
    initialRoom: 'bedroom',
    initialSpawnX: 350,
    get rooms() {
      return window.LydiaGame.Content.Level1Rooms.rooms;
    },
    get roomMapOrder() {
      return window.LydiaGame.Content.Level1Rooms.roomMapOrder;
    },
    createPlotState: function () {
      return {
        inventory: { backpack: false, lunch: false },
        momPose: 'idle',
        garageVisited: false,
        garageCheckedThisVisit: false,
        skinEgg: null,
        rapunzelEgg: null
      };
    },
    createInitialCharacters: function () {
      return {
        mom: { room: 'garage', x: 612, faceDir: -1, pose: 'idle' }
      };
    },
    getMainTask: function (state) {
      const inv = (state.plot && state.plot.inventory) || {};
      const bp = Boolean(inv.backpack);
      const lu = Boolean(inv.lunch);
      const R = window.LydiaGame.Content.Level1Dialogues.taskReminders;
      if (!bp && !lu) return { id: 'l1_get_both', label: '拿书包和午饭', reminder: R.l1_get_both };
      if (!bp && lu) return { id: 'l1_get_backpack', label: '回卧室拿书包', reminder: R.l1_get_backpack };
      if (bp && !lu) return { id: 'l1_get_lunch', label: '去厨房拿午饭', reminder: R.l1_get_lunch };
      return { id: 'l1_go_garage', label: '去车库找妈妈', reminder: R.l1_go_garage };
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
    getBgmTheme: function () {
      return 'morning_home';
    },
    getInitialVoiceIds: function () {
      return ['lydiaOpening', 'lydiaPickupBackpackOnly', 'lydiaPickupLunchAll'];
    },
    getAllVoiceIds: function () {
      const Meta = window.LydiaGame.Content.CharactersMeta;
      return Meta && typeof Meta.collectVoiceIds === 'function'
        ? Meta.collectVoiceIds(window.LydiaGame.Content.Level1Dialogues)
        : [];
    },
    renderScene: function (ctx, state, t) {
      window.LydiaGame.Scenes.Level1.render(ctx, state, t);
    },
    renderHero: function (ctx, state, t) {
      window.LydiaGame.Art.Characters.drawLydia(ctx, state, t, state.plot.inventory);
    },
    isInputBlocked: function (state) {
      return window.LydiaGame.Content.PlotHelpers.hasActiveSkinEgg(state);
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
          if (state.phase === 'playing' && plotCtx.isCharacterInRoom('mom', 'garage')) {
            plotCtx.moveCharacter('mom', 'garage', { x: 612, faceDir: -1, pose: 'idle' });
          }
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
      const PH = window.LydiaGame.Content.PlotHelpers;

      if (hs.type === 'item') {
        if (state.plot.inventory[hs.itemId]) return;
        state.plot.inventory[hs.itemId] = true;
        state.lydia.animState = 'pickup';
        state.lydia.animTimer = 0.48;
        state.stats.inspections += 1;
        PH.grantActionFeedback(
          plotCtx,
          hs.rect.x + hs.rect.w / 2,
          hs.rect.y + hs.rect.h / 2,
          D.getPickup(hs.itemId, state.plot.inventory)
        );
        return;
      }

      if (hs.id === 'mom') {
        const ready = state.plot.inventory.backpack && state.plot.inventory.lunch;
        const momX = (state.characters && state.characters.mom && state.characters.mom.x) || 612;
        if (PH.tryStartSkinMagicEgg(plotCtx, {
          charId: 'mom',
          targetX: momX,
          size: 'adult',
          linesBySkin: D.skinEggBySkin,
          onDone: ready ? function () { triggerMomCheck(plotCtx); } : null
        })) {
          state.plot.garageCheckedThisVisit = true;
          return;
        }
        triggerMomCheck(plotCtx);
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
      const PH = window.LydiaGame.Content.PlotHelpers;
      if (PH.updateCarEnding(plotCtx, dt)) return true;
      if (plotCtx.state.phase === 'playing') {
        PH.stepSkinMagicEgg(plotCtx, dt);
      }
      return false;
    },
    onPostMove: function (plotCtx) {
      const state = plotCtx.state;
      window.LydiaGame.Content.PlotHelpers.checkProximityTrigger(
        state.currentRoom === 'garage' &&
        !state.plot.garageCheckedThisVisit &&
        !window.LydiaGame.Content.PlotHelpers.hasActiveSkinEgg(state) &&
        !state.lydia.pendingAction &&
        !state.dialogue.blocking &&
        state.lydia.x >= 485,
        function () { triggerMomCheck(plotCtx); }
      );
    }
  };
})();
