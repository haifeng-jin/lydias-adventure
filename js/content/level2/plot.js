(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  const SIMPLE_DIALOGUE_HOTSPOTS = {
    door_d7_closed: { key: 'd7ClosedPlayground', inspect: false },
    pg_sherry: { key: 'chatSherryPlayground', inspect: true },
    pg_joyce: { key: 'chatJoycePlayground', inspect: true },
    ms_sonali: { key: 'sonaliWelcomeD7', inspect: false },
    sherry: { key: 'chatSherry', inspect: true },
    joyce: { key: 'chatJoyce', inspect: true },
    teacher_playground: { key: 'playgroundDismissal', inspect: false }
  };

  function hasWalkTag(plot, tag) {
    return Boolean(plot && plot.npcWalk && plot.npcWalk.tag === tag);
  }

  function startD8SwapToArt(plotCtx) {
    const D = window.LydiaGame.Content.Level2Dialogues.dialogues;
    const PH = window.LydiaGame.Content.PlotHelpers;
    PH.freezeLydia(plotCtx.state, 1);
    PH.startNpcWalk(plotCtx, {
      tag: 'meng_exit_for_art',
      charId: 'teacher',
      startX: 985,
      targetX: 120,
      speed: 330,
      surface: 'wood',
      phaseRate: 11,
      stepInterval: 0.26,
      faceDir: -1,
      walkPose: 'idle',
      onArrive: function () {
        plotCtx.audio.playDoor();
        plotCtx.moveCharacter('teacher', null);
        PH.startNpcWalk(plotCtx, {
          tag: 'sarah_enter_for_art',
          charId: 'sarah',
          room: 'classroom',
          startX: 120,
          targetX: 985,
          speed: 330,
          surface: 'wood',
          phaseRate: 11,
          stepInterval: 0.26,
          faceDir: 1,
          walkPose: 'idle',
          arriveFaceDir: -1,
          arrivePose: 'wave',
          onArrive: function () {
            plotCtx.state.plot.stage = 'art_class';
            plotCtx.syncHud();
            plotCtx.startDialogue(D.sarahStartArt, function () {
              const s = plotCtx.state.characters && plotCtx.state.characters.sarah;
              if (s) s.pose = 'idle';
            });
          }
        });
        plotCtx.syncHud();
      }
    });
    plotCtx.syncHud();
  }

  function startD8SwapToLunch(plotCtx) {
    const D = window.LydiaGame.Content.Level2Dialogues.dialogues;
    const PH = window.LydiaGame.Content.PlotHelpers;
    PH.freezeLydia(plotCtx.state);
    PH.startNpcWalk(plotCtx, {
      tag: 'sarah_exit_for_lunch',
      charId: 'sarah',
      startX: 985,
      targetX: 120,
      speed: 330,
      surface: 'wood',
      phaseRate: 11,
      stepInterval: 0.26,
      faceDir: -1,
      walkPose: 'idle',
      onArrive: function () {
        plotCtx.audio.playDoor();
        plotCtx.moveCharacter('sarah', null);
        PH.startNpcWalk(plotCtx, {
          tag: 'meng_return_for_lunch',
          charId: 'teacher',
          room: 'classroom',
          startX: 120,
          targetX: 985,
          speed: 330,
          surface: 'wood',
          phaseRate: 11,
          stepInterval: 0.26,
          faceDir: 1,
          walkPose: 'idle',
          arriveFaceDir: -1,
          arrivePose: 'idle',
          onArrive: function () {
            plotCtx.state.plot.stage = 'lunch_time';
            plotCtx.audio.playSchoolBell();
            plotCtx.syncHud();
            plotCtx.startDialogue(D.mengStartLunch);
          }
        });
        plotCtx.syncHud();
      }
    });
    plotCtx.syncHud();
  }

  function maybeFinishPutAway(plotCtx) {
    const plot = plotCtx.state.plot;
    const D = window.LydiaGame.Content.Level2Dialogues.dialogues;
    if (plot.stage === 'put_away' && plot.cubbyHasBackpack && plot.shelfHasLunch && !plot.npcWalk) {
      plotCtx.startDialogue(D.mengHandoffArt, function () {
        startD8SwapToArt(plotCtx);
      });
    }
  }

  function maybeFinishPlayground(plotCtx) {
    const state = plotCtx.state;
    const plot = state.plot;
    const D = window.LydiaGame.Content.Level2Dialogues.dialogues;
    const PH = window.LydiaGame.Content.PlotHelpers;
    if (plot.stage === 'playground' && plot.playedToy && plot.helpedFriend) {
      plot.stage = 'pack_up';
      plot.dropoffCarVisible = true;
      plot.dropoffCarDeparting = false;
      plot.carOffsetX = 0;
      plot.dropoffCheckedThisVisit = false;
      plotCtx.moveCharacter('mom', 'dropoff');
      PH.startNpcWalk(plotCtx, {
        tag: 'teacher_to_playground',
        charId: 'teacher',
        room: 'playground',
        startX: 115,
        targetX: 215,
        speed: 210,
        surface: 'concrete',
        phaseRate: 10,
        stepInterval: 0.3,
        faceDir: 1,
        walkPose: 'idle',
        arriveFaceDir: 1,
        arrivePose: 'wave',
        onArrive: function () {
          plotCtx.startDialogue(D.playgroundDismissal, function () {
            if (state.currentRoom === 'playground' && plotCtx.isCharacterInRoom('teacher', 'playground')) {
              PH.startNpcWalk(plotCtx, {
                tag: 'teacher_to_d8',
                charId: 'teacher',
                targetX: 115,
                speed: 210,
                surface: 'concrete',
                phaseRate: 10,
                stepInterval: 0.3,
                faceDir: -1,
                walkPose: 'idle',
                onArrive: function () {
                  plotCtx.moveCharacter('teacher', 'classroom', { x: 985, faceDir: -1, pose: 'idle' });
                  plotCtx.audio.playDoor();
                }
              });
            }
          });
        }
      });
      PH.freezeLydia(state, -1);
      plotCtx.audio.playSchoolBell();
      plotCtx.syncHud();
    }
  }

  function beginEnding(plotCtx) {
    const teacher = plotCtx.state.characters && plotCtx.state.characters.teacher;
    if (teacher) teacher.pose = 'happy';
    window.LydiaGame.Content.PlotHelpers.startCarEnding(plotCtx, {
      targetX: 290,
      faceDir: -1,
      initialHeadlights: true,
      puffOriginX: 110,
      puffY: 560,
      onCarOffset: function (st, offsetX) {
        st.plot.carOffsetX = offsetX;
      }
    });
  }

  function triggerDismissalCheck(plotCtx) {
    const state = plotCtx.state;
    const plot = state.plot;
    const L2D = window.LydiaGame.Content.Level2Dialogues;
    const D = L2D.dialogues;
    const PH = window.LydiaGame.Content.PlotHelpers;
    if (hasWalkTag(plot, 'teacher_to_car')) return;
    plot.dropoffCheckedThisVisit = true;
    state.lydia.pendingAction = null;

    const h = plot.holding;
    if (h.backpack && h.lunch && h.artwork) {
      if (!plotCtx.isCharacterInRoom('teacher', 'dropoff')) {
        PH.startNpcWalk(plotCtx, {
          tag: 'teacher_to_car',
          charId: 'teacher',
          room: 'dropoff',
          onlyInRoom: 'dropoff',
          startX: 1090,
          targetX: 585,
          speed: 250,
          surface: 'concrete',
          phaseRate: 10,
          stepInterval: 0.28,
          faceDir: -1,
          walkPose: 'idle',
          arriveFaceDir: -1,
          arrivePose: 'happy',
          onArrive: function () {
            state.lydia.animState = 'happy';
            plotCtx.startDialogue(D.readyToGoHome, function () {
              beginEnding(plotCtx);
            });
          }
        });
        PH.freezeLydia(state, 1);
        plotCtx.audio.playDoor();
        plotCtx.syncHud();
      } else {
        state.lydia.animState = 'happy';
        const teacher = state.characters && state.characters.teacher;
        if (teacher) teacher.pose = 'happy';
        plotCtx.startDialogue(D.readyToGoHome, function () {
          beginEnding(plotCtx);
        });
      }
    } else {
      // Keep Ms. Meng in D8 classroom; Mom prompts Lydia to remember what she forgot
      state.lydia.faceDir = -1;
      plotCtx.startDialogue(L2D.getMomForgotCheck(h));
    }
  }

  window.LydiaGame.Content.Level2 = {
    id: 2,
    meta: {
      numLabel: '第二关',
      title: '🏫 学校的一天',
      desc: '校道下车 → 找 D8 教室 → 美术课、吃午饭、操场玩耍 → 放学。',
      cardClass: 'level-card-l2'
    },
    initialRoom: 'dropoff',
    initialSpawnX: 320,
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
        teacher: { room: 'dropoff', x: 585, faceDir: -1, pose: 'wave' },
        sarah: { room: null, x: 985, faceDir: -1, pose: 'idle' },
        sonali: { room: 'classroom_d7', x: 985, faceDir: -1 },
        sherry: { room: 'classroom_d7', x: 415 },
        joyce: { room: 'classroom_d7', x: 705 },
        friend: { room: 'playground', x: 960 }
      };
    },
    getMainTask: function (state) {
      const p = state.plot || {};
      const R = window.LydiaGame.Content.Level2Dialogues.taskReminders;
      if (p.stage === 'maze') return { id: 'l2_find_d8', label: '找 D8 教室', reminder: R.l2_find_d8 };
      if (p.stage === 'put_away') return { id: 'l2_put_away', label: '放书包和午饭', reminder: R.l2_put_away };
      if (p.stage === 'art_class') return { id: 'l2_art_class', label: '画太阳花', reminder: R.l2_art_class };
      if (p.stage === 'lunch_time') return { id: 'l2_lunch_time', label: '吃午饭', reminder: R.l2_lunch_time };
      if (p.stage === 'playground') return { id: 'l2_playground', label: '操场活动', reminder: R.l2_playground };
      const h = p.holding || {};
      if (h.backpack && h.lunch && h.artwork) {
        return { id: 'l2_go_home', label: '去校道坐车回家', reminder: R.l2_go_home };
      }
      return { id: 'l2_pack_up', label: '回 D8 拿齐物品', reminder: R.l2_pack_up };
    },
    createPlotState: function () {
      return {
        stage: 'maze',
        holding: {
          backpack: true,
          lunch: true,
          paper: false,
          crayons: false,
          artwork: false,
          ball: false
        },
        cubbyHasBackpack: false,
        shelfHasLunch: false,
        wallHasArtwork: false,
        lunchEaten: false,
        playedToy: false,
        helpedFriend: false,
        enteredD7: false,
        enteredD8: false,
        npcWalk: null,
        dropoffCarVisible: true,
        dropoffCarDeparting: false,
        dropoffCheckedThisVisit: false,
        carOffsetX: 0
      };
    },
    getHudSlots: function (state) {
      const p = state.plot;
      if (p.stage === 'maze') {
        return [
          { id: 'slot-backpack', iconType: 'backpack', label: '书包', collected: p.holding.backpack },
          { id: 'slot-lunch', iconType: 'lunch', label: '午饭', collected: p.holding.lunch },
          { id: 'slot-d8', iconType: 'classroom', label: '找D8', collected: false }
        ];
      }
      if (p.stage === 'put_away') {
        return [
          { id: 'slot-cubby', iconType: 'backpack', label: '放书包', collected: p.cubbyHasBackpack },
          { id: 'slot-shelf', iconType: 'lunch', label: '放午饭', collected: p.shelfHasLunch }
        ];
      }
      if (p.stage === 'art_class') {
        return [
          { id: 'slot-paper', iconType: 'paper', label: '画纸', collected: p.holding.paper || p.holding.artwork || p.wallHasArtwork },
          { id: 'slot-crayons', iconType: 'crayons', label: '蜡笔', collected: p.holding.crayons || p.holding.artwork || p.wallHasArtwork },
          { id: 'slot-art', iconType: 'artwork', label: '太阳花', collected: p.holding.artwork || p.wallHasArtwork }
        ];
      }
      if (p.stage === 'lunch_time') {
        return [
          { id: 'slot-take-lunch', iconType: 'lunch', label: '拿午饭', collected: p.holding.lunch || p.lunchEaten },
          { id: 'slot-eat', iconType: 'sandwich', label: '吃午饭', collected: p.lunchEaten }
        ];
      }
      if (p.stage === 'playground') {
        return [
          { id: 'slot-play', iconType: 'toy', label: '玩设施', collected: p.playedToy },
          { id: 'slot-ball', iconType: 'ball', label: '还皮球', collected: p.helpedFriend }
        ];
      }
      return [
        { id: 'slot-pack-bp', iconType: 'backpack', label: '书包', collected: p.holding.backpack },
        { id: 'slot-pack-lu', iconType: 'lunch', label: '午饭盒', collected: p.holding.lunch },
        { id: 'slot-pack-art', iconType: 'artwork', label: '太阳花', collected: p.holding.artwork }
      ];
    },
    getCompletionConfig: function () {
      return {
        title: '第二关完成！',
        desc: 'Lydia 顺利找到 D8 教室、画了太阳花、吃光了妈妈做的午饭、帮了小伙伴，开开心心坐妈妈的车回家啦！',
        chips: ['🏫 找到 D8 教室', '🌻 完成太阳花画作', '🥪 吃光美味午饭', '🛝 操场助人为乐'],
        nextLevelId: null
      };
    },
    getTimeOfDay: function (state) {
      return window.LydiaGame.Scenes.Level2.getTimeOfDay(state);
    },
    renderScene: function (ctx, state, t) {
      window.LydiaGame.Scenes.Level2.render(ctx, state, t);
    },
    renderHero: function (ctx, state, t) {
      window.LydiaGame.Art.Characters.drawLydia(ctx, state, t, state.plot.holding);
    },
    isInputBlocked: function (state) {
      const a = state.lydia.animState;
      const w = state.plot.npcWalk;
      const blockingWalk = Boolean(w && w.tag !== 'teacher_to_d8');
      return a === 'eat' || a === 'slide' || a === 'swing' || blockingWalk;
    },
    onStart: function (plotCtx) {
      const D = window.LydiaGame.Content.Level2Dialogues.dialogues;
      plotCtx.startDialogue(D.opening, function () {
        plotCtx.state.plot.dropoffCarDeparting = true;
        plotCtx.audio.playCarStart();
      });
    },
    onEnterRoom: function (plotCtx, roomId, stage) {
      const state = plotCtx.state;
      const plot = state.plot;
      const D = window.LydiaGame.Content.Level2Dialogues.dialogues;

      if (stage === 'midpoint') {
        if (roomId !== 'dropoff' && plot.dropoffCarDeparting) {
          plot.dropoffCarDeparting = false;
          plot.dropoffCarVisible = false;
          plot.carOffsetX = 0;
          plotCtx.moveCharacter('mom', null);
        }
        if (roomId === 'dropoff') {
          plot.dropoffCheckedThisVisit = false;
        }
        if (roomId === 'classroom' && !plot.enteredD8) {
          plotCtx.moveCharacter('teacher', 'classroom', { x: 985, faceDir: -1, pose: 'idle' });
        }
        if (roomId === 'classroom' && plot.stage === 'pack_up' && plotCtx.isCharacterInRoom('teacher', 'playground')) {
          plot.npcWalk = null;
          plotCtx.moveCharacter('teacher', 'classroom', { x: 985, faceDir: -1, pose: 'idle' });
        }
      } else if (stage === 'ready') {
        if (roomId === 'dropoff' && plot.stage !== 'maze' && plot.stage !== 'pack_up') {
          plotCtx.remindMainTask();
        }
        if (roomId === 'classroom_d7' && !plot.enteredD7) {
          plot.enteredD7 = true;
          plotCtx.startDialogue(D.sonaliWelcomeD7);
        }
        if (roomId === 'classroom' && !plot.enteredD8) {
          plot.enteredD8 = true;
          plot.stage = 'put_away';
          plotCtx.syncHud();
          plotCtx.startDialogue(D.teacherWelcomeD8);
        }
      }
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

      const simple = SIMPLE_DIALOGUE_HOTSPOTS[hs.id];
      if (simple) {
        if (simple.inspect) state.stats.inspections += 1;
        plotCtx.startDialogue(D[simple.key]);
        return;
      }

      if (hs.id === 'teacher_dropoff' || hs.id === 'pickup_car') {
        if (plot.stage === 'pack_up') {
          triggerDismissalCheck(plotCtx);
        } else {
          plotCtx.startDialogue(D.teacherStillSchool);
        }
        return;
      }

      if (hs.id === 'cubby') {
        if (plot.stage === 'put_away' && !plot.cubbyHasBackpack) {
          plot.holding.backpack = false;
          plot.cubbyHasBackpack = true;
          PH.grantActionFeedback(plotCtx, 252, 445, D.putBackpack, {
            onComplete: function () { maybeFinishPutAway(plotCtx); }
          });
        } else if (plot.stage === 'pack_up' && plot.cubbyHasBackpack) {
          plot.cubbyHasBackpack = false;
          plot.holding.backpack = true;
          PH.grantActionFeedback(plotCtx, 252, 445, D.packBackpack);
        } else if (plot.stage === 'put_away') {
          plotCtx.startDialogue(D.needPutAway);
        } else {
          return 'remind';
        }
        return;
      }

      if (hs.id === 'lunch_shelf') {
        if (plot.stage === 'put_away' && !plot.shelfHasLunch) {
          plot.holding.lunch = false;
          plot.shelfHasLunch = true;
          PH.grantActionFeedback(plotCtx, 399, 445, D.putLunch, {
            onComplete: function () { maybeFinishPutAway(plotCtx); }
          });
        } else if (plot.stage === 'lunch_time' && plot.shelfHasLunch && !plot.lunchEaten) {
          plot.shelfHasLunch = false;
          plot.holding.lunch = true;
          PH.grantActionFeedback(plotCtx, 399, 445, D.takeLunchToEat);
        } else if (plot.stage === 'pack_up' && plot.shelfHasLunch) {
          plot.shelfHasLunch = false;
          plot.holding.lunch = true;
          PH.grantActionFeedback(plotCtx, 399, 445, D.packLunchbox);
        } else if (plot.stage === 'put_away') {
          plotCtx.startDialogue(D.needPutAway);
        } else {
          return 'remind';
        }
        return;
      }

      if (hs.id === 'art_paper') {
        plot.holding.paper = true;
        state.stats.inspections += 1;
        PH.grantActionFeedback(plotCtx, 535, 385, D.getPaper);
        return;
      }

      if (hs.id === 'crayon_box') {
        plot.holding.crayons = true;
        state.stats.inspections += 1;
        PH.grantActionFeedback(plotCtx, 650, 385, D.getCrayons);
        return;
      }

      if (hs.id === 'lydia_desk') {
        if (plot.holding.paper && plot.holding.crayons) {
          plot.holding.paper = false;
          plot.holding.crayons = false;
          plot.holding.artwork = true;
          state.lydia.animState = 'happy';
          PH.grantActionFeedback(plotCtx, 602, 480, D.finishDrawing, {
            colors: ['#f2b84b', '#e06d53', '#fff7cf', '#7ab093'],
            onComplete: function () { state.lydia.animState = 'idle'; }
          });
        } else {
          plotCtx.startDialogue(D.needArtSupplies);
        }
        return;
      }

      if (hs.id === 'sarah_class') {
        if (plot.stage === 'art_class' && plot.holding.artwork) {
          plot.holding.artwork = false;
          plot.wallHasArtwork = true;
          const s = state.characters && state.characters.sarah;
          if (s) s.pose = 'happy';
          PH.grantActionFeedback(plotCtx, 578, 220, D.sarahPraiseArt, {
            colors: ['#f2b84b', '#fff7cf', '#e06d53'],
            onComplete: function () { startD8SwapToLunch(plotCtx); }
          });
        } else if (plot.stage === 'art_class') {
          plotCtx.startDialogue(D.sarahStartArt);
        } else {
          return 'remind';
        }
        return;
      }

      if (hs.id === 'teacher_class') {
        if (plot.stage === 'put_away') {
          plotCtx.startDialogue(D.needPutAway);
        } else if (plot.stage === 'lunch_time') {
          plotCtx.startDialogue(D.needLunchFirst);
        } else if (plot.stage === 'playground') {
          plotCtx.startDialogue([D.lunchComplete[1]]);
        } else if (plot.holding.backpack && plot.holding.lunch && plot.holding.artwork) {
          plotCtx.startDialogue(D.teacherAllPackedGoCar);
        } else {
          plotCtx.startDialogue(D.missingDismissalItems);
        }
        return;
      }

      if (hs.id === 'lunch_table') {
        if (plot.holding.lunch) {
          state.lydia.animState = 'eat';
          state.lydia.animTimer = 1.45;
          plotCtx.audio.playYum();
          plotCtx.spawnPickupParticles(808, 455, ['#e06d53', '#f2b84b', '#ffbfd1']);
        } else {
          plotCtx.startDialogue(D.needLunchFirst);
        }
        return;
      }

      if (hs.id === 'art_wall') {
        if (plot.wallHasArtwork && plot.stage === 'pack_up') {
          plot.wallHasArtwork = false;
          plot.holding.artwork = true;
          PH.grantActionFeedback(plotCtx, 578, 218, D.packArtwork, { colors: ['#f2b84b', '#fff7cf'] });
        }
        return;
      }

      if (hs.id === 'slide') {
        state.lydia.animState = 'slide';
        state.lydia.animTimer = 0;
        plotCtx.audio.playSlide();
        plot.playedToy = true;
        state.stats.inspections += 1;
        plotCtx.syncHud();
        return;
      }

      if (hs.id === 'swing') {
        state.lydia.animState = 'swing';
        state.lydia.animTimer = 1.4;
        plotCtx.audio.playHint();
        plot.playedToy = true;
        state.stats.inspections += 1;
        plotCtx.syncHud();
        return;
      }

      if (hs.id === 'sandbox') {
        state.stats.inspections += 1;
        PH.grantActionFeedback(plotCtx, 725, 480, D.playSandbox, { colors: ['#f6dfb2', '#f2b84b', '#6f9e85'] });
        return;
      }

      if (hs.id === 'lost_ball') {
        plot.holding.ball = true;
        state.stats.inspections += 1;
        PH.grantActionFeedback(plotCtx, 1105, 495, D.foundBall);
        return;
      }

      if (hs.id === 'classmate') {
        if (plot.holding.ball) {
          plot.holding.ball = false;
          plot.helpedFriend = true;
          PH.grantActionFeedback(plotCtx, 960, 460, D.friendThanks, {
            colors: ['#ffe382', '#e06d53', '#5d86ad'],
            onComplete: function () { maybeFinishPlayground(plotCtx); }
          });
        } else if (plot.helpedFriend) {
          plotCtx.startDialogue(D.friendThanks);
        } else {
          plotCtx.startDialogue(D.friendAskBall);
        }
      }
    },
    onUpdate: function (plotCtx, dt) {
      const state = plotCtx.state;
      const plot = state.plot;
      const D = window.LydiaGame.Content.Level2Dialogues.dialogues;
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

      if (PH.updateCarEnding(plotCtx, dt)) return true;
      if (state.phase !== 'playing') return false;

      if (state.lydia.animState === 'eat') {
        state.lydia.animTimer -= dt;
        if (state.lydia.animTimer <= 0) {
          state.lydia.animState = 'idle';
          plot.holding.lunch = false;
          plot.shelfHasLunch = true;
          plot.lunchEaten = true;
          plot.stage = 'playground';
          plotCtx.moveCharacter('sherry', 'playground', { x: 420 });
          plotCtx.moveCharacter('joyce', 'playground', { x: 852 });
          plotCtx.moveCharacter('sonali', null);
          plotCtx.audio.playSchoolBell();
          plotCtx.syncHud();
          plotCtx.startDialogue(D.lunchComplete);
        }
      } else if (state.lydia.animState === 'slide') {
        state.lydia.animTimer += dt;
        if (state.lydia.animTimer >= 1.1) {
          state.lydia.animState = 'idle';
          state.lydia.animTimer = 0;
          state.lydia.x = 345;
          state.lydia.targetX = 345;
          plotCtx.startDialogue(D.playSlide, function () { maybeFinishPlayground(plotCtx); });
        }
      } else if (state.lydia.animState === 'swing') {
        state.lydia.animTimer -= dt;
        if (state.lydia.animTimer <= 0) {
          state.lydia.animState = 'idle';
          plotCtx.startDialogue(D.playSwing, function () { maybeFinishPlayground(plotCtx); });
        }
      }

      PH.stepNpcWalk(plotCtx, dt);
      return false;
    },
    onPostMove: function (plotCtx) {
      const state = plotCtx.state;
      window.LydiaGame.Content.PlotHelpers.checkProximityTrigger(
        state.currentRoom === 'dropoff' &&
        state.plot.stage === 'pack_up' &&
        !state.plot.dropoffCheckedThisVisit &&
        !state.lydia.pendingAction &&
        !state.dialogue.blocking &&
        state.lydia.x <= 515,
        function () { triggerDismissalCheck(plotCtx); }
      );
    }
  };
})();
