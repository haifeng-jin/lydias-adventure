(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  function completeReturnStorybook(plotCtx) {
    const plot = plotCtx.state.plot;
    const D = window.LydiaGame.Content.Level2Dialogues.dialogues;
    const PH = window.LydiaGame.Content.PlotHelpers;
    plot.holding.storybook = false;
    plot.returnedBook = true;
    PH.grantActionFeedback(plotCtx, 415, 495, D.returnStorybookToSherry, {
      colors: ['#ffe382', '#5fb3a9', '#f49bb4']
    });
  }

  function startD8FoundEnding(plotCtx) {
    const state = plotCtx.state;
    const plot = state.plot;
    const D = window.LydiaGame.Content.Level2Dialogues.dialogues;
    const PH = window.LydiaGame.Content.PlotHelpers;
    if (plot.endingActive || state.phase !== 'playing') return;
    plot.endingActive = true;
    PH.freezeLydia(state, 1);
    state.lydia.animState = 'happy';
    plotCtx.audio.playPickup();
    plotCtx.spawnPickupParticles(987, 360, ['#ffe382', '#f2b84b', '#e07a5f', '#7ab093']);
    plotCtx.startDialogue(D.foundD8Complete, function () {
      state.phase = 'ending';
      state.hoveredHotspotId = null;
      plot.d8FadeTimer = 0;
      plotCtx.audio.playDoor();
    }, { locked: true });
  }

  window.LydiaGame.Content.Level2 = {
    id: 2,
    meta: {
      numLabel: '第二关',
      title: '🏫 寻找 D8',
      desc: '校道下车 → 捡到 Sherry 的故事书 → 去 D7 还书 → 找到 D8 教室。',
      cardClass: 'level-card-l2'
    },
    initialRoom: 'dropoff',
    initialSpawnX: 300,
    get rooms() {
      return window.LydiaGame.Content.Level2Rooms.rooms;
    },
    get roomMapOrder() {
      return window.LydiaGame.Content.Level2Rooms.roomMapOrder;
    },
    getRoomMapId: function (roomId) {
      return window.LydiaGame.Content.Level2Rooms.getRoomMapId(roomId);
    },
    createInitialCharacters: function () {
      return {
        mom: { room: 'dropoff' },
        teacher: { room: 'dropoff', x: 745, faceDir: -1, pose: 'wave' },
        sonali: { room: 'classroom_d7', x: 985, faceDir: -1 },
        sherry: { room: 'classroom_d7', x: 415 },
        joyce: { room: 'classroom_d7', x: 705 }
      };
    },
    getMainTask: function (state) {
      const p = state.plot || {};
      const R = window.LydiaGame.Content.Level2Dialogues.taskReminders;
      if (!p.pickedBook) {
        return { id: 'l2_pick_book', label: '看看中庭地上有什么', reminder: R.l2_pick_book };
      }
      if (!p.returnedBook) {
        return { id: 'l2_return_book', label: '去 D7 把故事书还给 Sherry', reminder: R.l2_return_book };
      }
      return { id: 'l2_find_d8', label: '找到 D8 教室', reminder: R.l2_find_d8 };
    },
    createPlotState: function () {
      return {
        stage: 'maze',
        holding: {
          backpack: true,
          lunch: true,
          storybook: false
        },
        pickedBook: false,
        returnedBook: false,
        enteredD7: false,
        endingActive: false,
        d8FadeTimer: 0,
        skinEgg: null,
        rapunzelEgg: null,
        dropoffCarVisible: true,
        dropoffCarDeparting: false,
        carOffsetX: 0
      };
    },
    getHudSlots: function (state) {
      const p = state.plot;
      return [
        { id: 'slot-backpack', iconType: 'backpack', label: '书包', collected: p.holding.backpack },
        { id: 'slot-lunch', iconType: 'lunch', label: '午饭', collected: p.holding.lunch },
        { id: 'slot-storybook', iconType: 'paper', label: '故事书', collected: p.pickedBook },
        { id: 'slot-d8', iconType: 'classroom', label: '找D8', collected: p.endingActive }
      ];
    },
    getCompletionConfig: function () {
      return {
        title: '第二关完成！',
        desc: 'Lydia 把故事书还给了 Sherry，并顺利找到了自己的 D8 教室！',
        chips: ['📖 归还 Sherry 故事书', '🏫 找到 D8 教室'],
        nextLevelId: 3
      };
    },
    getTimeOfDay: function (state) {
      return window.LydiaGame.Scenes.Level2.getTimeOfDay(state);
    },
    getBgmTheme: function () {
      return 'campus_explore';
    },
    getInitialVoiceIds: function () {
      return ['l2MomDropoff', 'l2TeacherGreet', 'l2LydiaDropoff', 'l2BlockEastNeedBook', 'l2PickupStorybook'];
    },
    getAllVoiceIds: function () {
      return [
        'l2MomDropoff', 'l2TeacherGreet', 'l2LydiaDropoff',
        'l2BlockEastNeedBook', 'l2PickupStorybook', 'l2BlockD8NeedBook',
        'l2LydiaReturnBook', 'l2SherryThanksBook', 'l2FoundD8Complete',
        'l2TaskReturnBook', 'l2TaskFindD8', 'l2TeacherStillSchool',
        'l2SonaliNotYourClass', 'l2LydiaReplySonali',
        'l2LydiaToSherry', 'l2SherryReply', 'l2LydiaToJoyce', 'l2JoyceReply',
        'l2SignHint', 'l2Flowerbed', 'l2DoorC4', 'l2DoorC5', 'l2DoorD6',
        'l2TeacherRapunzelHair', 'l2SonaliRapunzelHair', 'l2SherryRapunzelHair', 'l2JoyceRapunzelHair',
        'l2TeacherElsaFreeze', 'l2SonaliElsaFreeze', 'l2SherryElsaFreeze', 'l2JoyceElsaFreeze',
        'l2TeacherRainbowXray', 'l2SonaliRainbowXray', 'l2SherryRainbowXray', 'l2JoyceRainbowXray',
        'classicBombWeirdUncle', 'classicBombLydiaLaugh',
        'wizardAnimalFrog', 'wizardAnimalCat', 'wizardAnimalPig',
        'wizardAnimalBunny', 'wizardAnimalOwl', 'wizardAnimalDog', 'wizardAnimalDuck'
      ];
    },
    renderScene: function (ctx, state, t) {
      window.LydiaGame.Scenes.Level2.render(ctx, state, t);
    },
    renderHero: function (ctx, state, t) {
      window.LydiaGame.Art.Characters.drawLydia(ctx, state, t, state.plot.holding);
    },
    isInputBlocked: function (state) {
      const PH = window.LydiaGame.Content.PlotHelpers;
      return Boolean(state.plot && state.plot.endingActive) || PH.hasActiveSkinEgg(state);
    },
    onStart: function (plotCtx) {
      const D = window.LydiaGame.Content.Level2Dialogues.dialogues;
      plotCtx.startDialogue(D.opening, function () {
        plotCtx.state.plot.dropoffCarDeparting = true;
        plotCtx.audio.playCarStart();
      });
    },
    onEnterRoom: function (plotCtx, roomId, stage) {
      const plot = plotCtx.state.plot;
      const D = window.LydiaGame.Content.Level2Dialogues.dialogues;
      if (stage === 'midpoint') {
        if (roomId !== 'dropoff' && plot.dropoffCarDeparting) {
          plot.dropoffCarDeparting = false;
          plot.dropoffCarVisible = false;
          plot.carOffsetX = 0;
          plotCtx.moveCharacter('mom', null);
        }
      } else if (stage === 'ready') {
        if (roomId === 'classroom_d7' && !plot.enteredD7) {
          plot.enteredD7 = true;
          window.LydiaGame.Content.PlotHelpers.markNormalTalkIfFirst(plotCtx.state, 'sonali');
          plotCtx.startDialogue(D.sonaliWelcomeD7);
        }
      }
    },
    onBeforePortal: function (plotCtx, hs) {
      const state = plotCtx.state;
      const plot = state.plot;
      const D = window.LydiaGame.Content.Level2Dialogues.dialogues;
      if (hs.id === 'to_east' && !plot.pickedBook) {
        state.lydia.faceDir = -1;
        plotCtx.startDialogue(D.blockEastNeedBook);
        return false;
      }
      if (hs.id === 'door_d8') {
        if (!plot.returnedBook) {
          state.lydia.faceDir = -1;
          plotCtx.startDialogue(D.blockD8NeedBook);
          return false;
        }
        startD8FoundEnding(plotCtx);
        return false;
      }
      return true;
    },
    onHotspotAction: function (plotCtx, hs) {
      const state = plotCtx.state;
      const plot = state.plot;
      const L2D = window.LydiaGame.Content.Level2Dialogues;
      const D = L2D.dialogues;
      const PH = window.LydiaGame.Content.PlotHelpers;

      if (hs.type === 'inspect') {
        state.stats.inspections += 1;
        const dlg = L2D.getInspect(hs);
        if (dlg) plotCtx.startDialogue([dlg]);
        return;
      }

      if (hs.id === 'sherry_storybook') {
        plot.pickedBook = true;
        plot.holding.storybook = true;
        state.lydia.animState = 'pickup';
        state.lydia.animTimer = 0.48;
        state.stats.inspections += 1;
        PH.grantActionFeedback(plotCtx, 500, 570, D.pickupStorybook, {
          colors: ['#4f8ec9', '#f2b84b', '#fff7cf', '#e06d53']
        });
        return;
      }

      if (hs.id === 'sherry') {
        state.stats.inspections += 1;
        if (plot.holding.storybook && !plot.returnedBook) {
          if (PH.tryTriggerSchoolSkinTalk(plotCtx, 'sherry', {
            targetX: 415,
            size: 'child',
            onDone: function () { completeReturnStorybook(plotCtx); }
          })) return;
          completeReturnStorybook(plotCtx);
          return;
        }
        if (PH.tryTriggerSchoolSkinTalk(plotCtx, 'sherry', { targetX: 415, size: 'child' })) return;
        plotCtx.startDialogue(D.chatSherry);
        return;
      }

      if (hs.id === 'joyce') {
        state.stats.inspections += 1;
        if (PH.tryTriggerSchoolSkinTalk(plotCtx, 'joyce', { targetX: 705, size: 'child' })) return;
        plotCtx.startDialogue(D.chatJoyce);
        return;
      }

      if (hs.id === 'ms_sonali') {
        if (PH.tryTriggerSchoolSkinTalk(plotCtx, 'sonali', { targetX: 985, size: 'adult' })) return;
        plotCtx.startDialogue(D.sonaliWelcomeD7);
        return;
      }

      if (hs.id === 'teacher_dropoff') {
        if (PH.tryTriggerSchoolSkinTalk(plotCtx, 'teacher', { size: 'adult' })) return;
        plotCtx.startDialogue(D.teacherStillSchool);
      }
    },
    onUpdate: function (plotCtx, dt) {
      const state = plotCtx.state;
      const plot = state.plot;
      const PH = window.LydiaGame.Content.PlotHelpers;

      if (plot.dropoffCarDeparting && state.currentRoom === 'dropoff') {
        plot.carOffsetX += 460 * dt;
        if (plot.carOffsetX > 1280) {
          plot.dropoffCarDeparting = false;
          plot.dropoffCarVisible = false;
          plot.carOffsetX = 0;
          plotCtx.moveCharacter('mom', null);
        }
      }

      if (state.phase === 'ending') {
        plot.d8FadeTimer = (plot.d8FadeTimer || 0) + dt;
        plotCtx.setFadeAlpha(Math.min(1, plot.d8FadeTimer / 0.55));
        if (plot.d8FadeTimer >= 0.6) {
          plotCtx.setFadeAlpha(0);
          plotCtx.finishLevel();
        }
        return true;
      }

      if (state.phase !== 'playing') return false;
      PH.stepSkinMagicEgg(plotCtx, dt);
      return false;
    }
  };
})();
