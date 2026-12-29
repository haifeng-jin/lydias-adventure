(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  function maybeFinishPutAway(plotCtx) {
    const state = plotCtx.state;
    const plot = state.plot;
    const D = window.LydiaGame.Content.Level2Dialogues.dialogues;
    if (plot.stage === 'put_away' && plot.cubbyHasBackpack && plot.shelfHasLunch && !plot.d8SwapStage) {
      plotCtx.startDialogue(D.mengHandoffArt, function () {
        plot.d8SwapStage = 'meng_exit_for_art';
        plot.teacherClassX = 985;
        plot.teacherWalkPhase = 0;
        plot.teacherStepTimer = 0;
        state.lydia.targetX = state.lydia.x;
        state.lydia.pendingAction = null;
        state.lydia.animState = 'idle';
        state.lydia.faceDir = 1;
        plotCtx.syncHud();
      });
    }
  }

  function maybeFinishPlayground(plotCtx) {
    const state = plotCtx.state;
    const plot = state.plot;
    if (plot.stage === 'playground' && plot.playedToy && plot.helpedFriend) {
      plot.stage = 'pack_up';
      plot.dropoffCarVisible = true;
      plot.dropoffCarDeparting = false;
      plot.carOffsetX = 0;
      plot.dropoffCheckedThisVisit = false;
      plot.teacherPlaygroundX = 115;
      plot.teacherWalkingToPlayground = true;
      plot.teacherWalkingBackToD8 = false;
      plot.teacherWalkingToCar = false;
      plot.teacherWalkPhase = 0;
      plot.teacherStepTimer = 0;
      plotCtx.moveCharacter('mom', 'dropoff');
      plotCtx.moveCharacter('teacher', 'playground', { x: 115, faceDir: 1, pose: 'idle' });
      state.lydia.targetX = state.lydia.x;
      state.lydia.pendingAction = null;
      state.lydia.animState = 'idle';
      state.lydia.faceDir = -1;
      plotCtx.audio.playSchoolBell();
      plotCtx.syncHud();
    }
  }

  function beginEnding(plotCtx) {
    const state = plotCtx.state;
    state.phase = 'ending';
    state.hintTimer = 0;
    state.hoveredHotspotId = null;
    state.plot.teacherPose = 'happy';
    state.lydia.animState = 'walk';
    state.lydia.targetX = 290;
    state.lydia.faceDir = -1;
    state.ending = {
      stage: 'l2WalkToCar',
      timer: 0,
      carOffsetX: 0,
      doorOpen: 0,
      headlightsOn: true,
      puffTimer: 0
    };
    plotCtx.syncHud();
  }

  function triggerDismissalCheck(plotCtx) {
    const state = plotCtx.state;
    const plot = state.plot;
    const L2D = window.LydiaGame.Content.Level2Dialogues;
    const D = L2D.dialogues;
    if (plot.teacherWalkingToCar) return;
    plot.dropoffCheckedThisVisit = true;
    state.lydia.pendingAction = null;

    const h = plot.holding;
    if (h.backpack && h.lunch && h.artwork) {
      if (!plotCtx.isCharacterInRoom('teacher', 'dropoff')) {
        plot.teacherDropoffX = 1090;
        plot.teacherWalkingToCar = true;
        plot.teacherWalkPhase = 0;
        plot.teacherStepTimer = 0;
        plotCtx.moveCharacter('teacher', 'dropoff', { x: 1090, faceDir: -1, pose: 'idle' });
        state.lydia.faceDir = 1;
        state.lydia.animState = 'idle';
        state.lydia.targetX = state.lydia.x;
        plotCtx.audio.playDoor();
        plotCtx.syncHud();
      } else {
        state.lydia.animState = 'happy';
        plot.teacherPose = 'happy';
        plotCtx.startDialogue(D.readyToGoHome, function () {
          beginEnding(plotCtx);
        });
      }
    } else {
      // Keep Teacher Meng in D8 classroom; Mom prompts Lydia to remember what she forgot
      state.lydia.faceDir = -1;
      plotCtx.startDialogue(L2D.getMomForgotCheck(h));
    }
  }

  window.LydiaGame.Content.Level2 = {
    id: 2,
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
    getVisibleHotspots: function (roomId, state) {
      return window.LydiaGame.Content.Level2Rooms.getVisibleHotspots(roomId, state);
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
        teacherPlaygroundX: 115,
        teacherDropoffX: 585,
        teacherClassX: 985,
        teacherWalkingToPlayground: false,
        teacherWalkingBackToD8: false,
        teacherWalkingToCar: false,
        teacherWalkPhase: 0,
        teacherStepTimer: 0,
        teacherPose: 'wave',
        d8SwapStage: null,
        sarahClassX: 985,
        sarahWalkPhase: 0,
        sarahStepTimer: 0,
        sarahPose: 'idle',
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
      return a === 'eat' || a === 'slide' || a === 'swing' || state.plot.teacherWalkingToPlayground || state.plot.teacherWalkingToCar || Boolean(state.plot.d8SwapStage);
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
          plot.teacherClassX = 985;
          plotCtx.moveCharacter('teacher', 'classroom', { x: 985, faceDir: -1, pose: 'idle' });
        }
        if (roomId === 'classroom' && plot.stage === 'pack_up' && plotCtx.isCharacterInRoom('teacher', 'playground')) {
          plot.teacherWalkingToPlayground = false;
          plot.teacherWalkingBackToD8 = false;
          plot.teacherClassX = 985;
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

      if (hs.type === 'inspect') {
        state.stats.inspections += 1;
        const dlg = L2D.getInspect(hs);
        if (dlg) plotCtx.startDialogue([dlg]);
        return;
      }

      if (hs.id === 'door_d7_closed') {
        plotCtx.startDialogue(D.d7ClosedPlayground);
        return;
      }

      if (hs.id === 'pg_sherry') {
        state.stats.inspections += 1;
        plotCtx.startDialogue(D.chatSherryPlayground);
        return;
      }

      if (hs.id === 'pg_joyce') {
        state.stats.inspections += 1;
        plotCtx.startDialogue(D.chatJoycePlayground);
        return;
      }

      if (hs.id === 'ms_sonali') {
        plotCtx.startDialogue(D.sonaliWelcomeD7);
        return;
      }

      if (hs.id === 'sherry') {
        state.stats.inspections += 1;
        plotCtx.startDialogue(D.chatSherry);
        return;
      }

      if (hs.id === 'joyce') {
        state.stats.inspections += 1;
        plotCtx.startDialogue(D.chatJoyce);
        return;
      }

      if (hs.id === 'teacher_playground') {
        plotCtx.startDialogue(D.playgroundDismissal);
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
          plotCtx.audio.playPickup();
          plotCtx.spawnPickupParticles(252, 445);
          plotCtx.syncHud();
          plotCtx.startDialogue(D.putBackpack, function () {
            maybeFinishPutAway(plotCtx);
          });
        } else if (plot.stage === 'pack_up' && plot.cubbyHasBackpack) {
          plot.cubbyHasBackpack = false;
          plot.holding.backpack = true;
          plotCtx.audio.playPickup();
          plotCtx.spawnPickupParticles(252, 445);
          plotCtx.syncHud();
          plotCtx.startDialogue(D.packBackpack);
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
          plotCtx.audio.playPickup();
          plotCtx.spawnPickupParticles(399, 445);
          plotCtx.syncHud();
          plotCtx.startDialogue(D.putLunch, function () {
            maybeFinishPutAway(plotCtx);
          });
        } else if (plot.stage === 'lunch_time' && plot.shelfHasLunch && !plot.lunchEaten) {
          plot.shelfHasLunch = false;
          plot.holding.lunch = true;
          plotCtx.audio.playPickup();
          plotCtx.spawnPickupParticles(399, 445);
          plotCtx.syncHud();
          plotCtx.startDialogue(D.takeLunchToEat);
        } else if (plot.stage === 'pack_up' && plot.shelfHasLunch) {
          plot.shelfHasLunch = false;
          plot.holding.lunch = true;
          plotCtx.audio.playPickup();
          plotCtx.spawnPickupParticles(399, 445);
          plotCtx.syncHud();
          plotCtx.startDialogue(D.packLunchbox);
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
        plotCtx.audio.playPickup();
        plotCtx.spawnPickupParticles(535, 385);
        plotCtx.syncHud();
        plotCtx.startDialogue(D.getPaper);
        return;
      }

      if (hs.id === 'crayon_box') {
        plot.holding.crayons = true;
        state.stats.inspections += 1;
        plotCtx.audio.playPickup();
        plotCtx.spawnPickupParticles(650, 385);
        plotCtx.syncHud();
        plotCtx.startDialogue(D.getCrayons);
        return;
      }

      if (hs.id === 'lydia_desk') {
        if (plot.holding.paper && plot.holding.crayons) {
          plot.holding.paper = false;
          plot.holding.crayons = false;
          plot.holding.artwork = true;
          state.lydia.animState = 'happy';
          plotCtx.audio.playPickup();
          plotCtx.spawnPickupParticles(602, 480, ['#f2b84b', '#e06d53', '#fff7cf', '#7ab093']);
          plotCtx.syncHud();
          plotCtx.startDialogue(D.finishDrawing, function () {
            state.lydia.animState = 'idle';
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
          plotCtx.audio.playPickup();
          plotCtx.spawnPickupParticles(578, 220, ['#f2b84b', '#fff7cf', '#e06d53']);
          plot.sarahPose = 'happy';
          plotCtx.syncHud();
          plotCtx.startDialogue(D.sarahPraiseArt, function () {
            plot.d8SwapStage = 'sarah_exit_for_lunch';
            plot.sarahClassX = 985;
            plot.sarahWalkPhase = 0;
            plot.sarahStepTimer = 0;
            plot.sarahPose = 'idle';
            state.lydia.targetX = state.lydia.x;
            state.lydia.pendingAction = null;
            state.lydia.animState = 'idle';
            plotCtx.syncHud();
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
          plotCtx.audio.playPickup();
          plotCtx.spawnPickupParticles(578, 218, ['#f2b84b', '#fff7cf']);
          plotCtx.syncHud();
          plotCtx.startDialogue(D.packArtwork);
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
        plotCtx.audio.playPickup();
        plotCtx.spawnPickupParticles(725, 480, ['#f6dfb2', '#f2b84b', '#6f9e85']);
        plotCtx.startDialogue(D.playSandbox);
        return;
      }

      if (hs.id === 'lost_ball') {
        plot.holding.ball = true;
        state.stats.inspections += 1;
        plotCtx.audio.playPickup();
        plotCtx.spawnPickupParticles(1105, 495);
        plotCtx.syncHud();
        plotCtx.startDialogue(D.foundBall);
        return;
      }

      if (hs.id === 'classmate') {
        if (plot.holding.ball) {
          plot.holding.ball = false;
          plot.helpedFriend = true;
          plotCtx.audio.playPickup();
          plotCtx.spawnPickupParticles(960, 460, ['#ffe382', '#e06d53', '#5d86ad']);
          plotCtx.syncHud();
          plotCtx.startDialogue(D.friendThanks, function () {
            maybeFinishPlayground(plotCtx);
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
      const C = window.LydiaGame.Constants;
      const D = window.LydiaGame.Content.Level2Dialogues.dialogues;

      // Opening drop-off car smoothly departs once Mom says goodbye
      if (plot.dropoffCarDeparting && state.currentRoom === 'dropoff') {
        plot.carOffsetX += 460 * dt;
        if (plot.carOffsetX > 1280) {
          plot.dropoffCarDeparting = false;
          plot.dropoffCarVisible = false;
          plot.carOffsetX = 0;
          plotCtx.moveCharacter('mom', null);
        }
      }

      // Sunset pickup ending choreography
      if (state.phase === 'ending') {
        const end = state.ending;
        if (end.stage === 'l2WalkToCar') {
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
          plot.carOffsetX += speed * dt;
          end.puffTimer -= dt;
          if (end.puffTimer <= 0) {
            plotCtx.spawnCarPuff(110 + plot.carOffsetX, 560);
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
      }

      if (state.phase !== 'playing') return false;

      // Custom Level 2 animations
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
          plotCtx.startDialogue(D.playSlide, function () {
            maybeFinishPlayground(plotCtx);
          });
        }
      } else if (state.lydia.animState === 'swing') {
        state.lydia.animTimer -= dt;
        if (state.lydia.animTimer <= 0) {
          state.lydia.animState = 'idle';
          plotCtx.startDialogue(D.playSwing, function () {
            maybeFinishPlayground(plotCtx);
          });
        }
      }

      // D8 teacher swap choreography: Ms. Meng <-> Ms. Sarah for art class
      if (plot.d8SwapStage === 'meng_exit_for_art') {
        plot.teacherClassX -= 330 * dt;
        plot.teacherWalkPhase += dt * 11;
        plot.teacherStepTimer -= dt;
        if (state.characters && state.characters.teacher) {
          state.characters.teacher.x = plot.teacherClassX;
        }
        if (plot.teacherStepTimer <= 0) {
          plotCtx.audio.playFootstep('wood');
          plot.teacherStepTimer = 0.26;
        }
        if (plot.teacherClassX <= 120) {
          plot.teacherClassX = 120;
          plotCtx.audio.playDoor();
          plotCtx.moveCharacter('teacher', null);
          plot.sarahClassX = 120;
          plot.sarahWalkPhase = 0;
          plot.sarahStepTimer = 0;
          plot.sarahPose = 'idle';
          plotCtx.moveCharacter('sarah', 'classroom', { x: 120, faceDir: 1, pose: 'idle' });
          plot.d8SwapStage = 'sarah_enter_for_art';
          plotCtx.syncHud();
        }
      } else if (plot.d8SwapStage === 'sarah_enter_for_art') {
        plot.sarahClassX += 330 * dt;
        plot.sarahWalkPhase += dt * 11;
        plot.sarahStepTimer -= dt;
        if (state.characters && state.characters.sarah) {
          state.characters.sarah.x = plot.sarahClassX;
        }
        if (plot.sarahStepTimer <= 0) {
          plotCtx.audio.playFootstep('wood');
          plot.sarahStepTimer = 0.26;
        }
        if (plot.sarahClassX >= 985) {
          plot.sarahClassX = 985;
          plot.d8SwapStage = null;
          plot.sarahPose = 'wave';
          if (state.characters && state.characters.sarah) {
            state.characters.sarah.x = 985;
            state.characters.sarah.faceDir = -1;
            state.characters.sarah.pose = 'wave';
          }
          plot.stage = 'art_class';
          plotCtx.syncHud();
          plotCtx.startDialogue(D.sarahStartArt, function () {
            plot.sarahPose = 'idle';
          });
        }
      } else if (plot.d8SwapStage === 'sarah_exit_for_lunch') {
        plot.sarahClassX -= 330 * dt;
        plot.sarahWalkPhase += dt * 11;
        plot.sarahStepTimer -= dt;
        if (state.characters && state.characters.sarah) {
          state.characters.sarah.x = plot.sarahClassX;
        }
        if (plot.sarahStepTimer <= 0) {
          plotCtx.audio.playFootstep('wood');
          plot.sarahStepTimer = 0.26;
        }
        if (plot.sarahClassX <= 120) {
          plot.sarahClassX = 120;
          plotCtx.audio.playDoor();
          plotCtx.moveCharacter('sarah', null);
          plot.teacherClassX = 120;
          plot.teacherWalkPhase = 0;
          plot.teacherStepTimer = 0;
          plotCtx.moveCharacter('teacher', 'classroom', { x: 120, faceDir: 1, pose: 'idle' });
          plot.d8SwapStage = 'meng_return_for_lunch';
          plotCtx.syncHud();
        }
      } else if (plot.d8SwapStage === 'meng_return_for_lunch') {
        plot.teacherClassX += 330 * dt;
        plot.teacherWalkPhase += dt * 11;
        plot.teacherStepTimer -= dt;
        if (state.characters && state.characters.teacher) {
          state.characters.teacher.x = plot.teacherClassX;
        }
        if (plot.teacherStepTimer <= 0) {
          plotCtx.audio.playFootstep('wood');
          plot.teacherStepTimer = 0.26;
        }
        if (plot.teacherClassX >= 985) {
          plot.teacherClassX = 985;
          plot.d8SwapStage = null;
          if (state.characters && state.characters.teacher) {
            state.characters.teacher.x = 985;
            state.characters.teacher.faceDir = -1;
            state.characters.teacher.pose = 'idle';
          }
          plot.stage = 'lunch_time';
          plotCtx.audio.playSchoolBell();
          plotCtx.syncHud();
          plotCtx.startDialogue(D.mengStartLunch);
        }
      }

      // Ms. Meng walks onto Playground at dismissal, speaks, then walks back to D8
      if (plot.teacherWalkingToPlayground) {
        plot.teacherPlaygroundX += 210 * dt;
        plot.teacherWalkPhase += dt * 10;
        plot.teacherStepTimer -= dt;
        if (state.characters && state.characters.teacher) {
          state.characters.teacher.x = plot.teacherPlaygroundX;
        }
        if (plot.teacherStepTimer <= 0) {
          plotCtx.audio.playFootstep('concrete');
          plot.teacherStepTimer = 0.3;
        }
        if (plot.teacherPlaygroundX >= 215) {
          plot.teacherPlaygroundX = 215;
          plot.teacherWalkingToPlayground = false;
          if (state.characters && state.characters.teacher) {
            state.characters.teacher.x = 215;
          }
          plotCtx.startDialogue(D.playgroundDismissal, function () {
            if (state.currentRoom === 'playground' && plotCtx.isCharacterInRoom('teacher', 'playground')) {
              plot.teacherWalkingBackToD8 = true;
            }
          });
        }
      } else if (plot.teacherWalkingBackToD8) {
        plot.teacherPlaygroundX -= 210 * dt;
        plot.teacherWalkPhase += dt * 10;
        plot.teacherStepTimer -= dt;
        if (state.characters && state.characters.teacher) {
          state.characters.teacher.x = plot.teacherPlaygroundX;
        }
        if (plot.teacherStepTimer <= 0) {
          plotCtx.audio.playFootstep('concrete');
          plot.teacherStepTimer = 0.3;
        }
        if (plot.teacherPlaygroundX <= 115) {
          plot.teacherPlaygroundX = 115;
          plot.teacherWalkingBackToD8 = false;
          plot.teacherClassX = 985;
          plotCtx.moveCharacter('teacher', 'classroom', { x: 985, faceDir: -1, pose: 'idle' });
          plotCtx.audio.playDoor();
        }
      }

      // Ms. Meng walks from school gate to Mom's car once Lydia has all dismissal items
      if (plot.teacherWalkingToCar && state.currentRoom === 'dropoff') {
        plot.teacherDropoffX -= 250 * dt;
        plot.teacherWalkPhase += dt * 10;
        plot.teacherStepTimer -= dt;
        if (state.characters && state.characters.teacher) {
          state.characters.teacher.x = plot.teacherDropoffX;
        }
        if (plot.teacherStepTimer <= 0) {
          plotCtx.audio.playFootstep('concrete');
          plot.teacherStepTimer = 0.28;
        }
        if (plot.teacherDropoffX <= 585) {
          plot.teacherDropoffX = 585;
          plot.teacherWalkingToCar = false;
          plot.teacherPose = 'happy';
          if (state.characters && state.characters.teacher) {
            state.characters.teacher.x = 585;
            state.characters.teacher.pose = 'happy';
          }
          state.lydia.animState = 'happy';
          plotCtx.startDialogue(D.readyToGoHome, function () {
            beginEnding(plotCtx);
          });
        }
      }

      return false;
    },
    onPostMove: function (plotCtx) {
      const state = plotCtx.state;
      if (
        state.currentRoom === 'dropoff' &&
        state.plot.stage === 'pack_up' &&
        !state.plot.dropoffCheckedThisVisit &&
        !state.lydia.pendingAction &&
        !state.dialogue.blocking &&
        state.lydia.x <= 515
      ) {
        triggerDismissalCheck(plotCtx);
      }
    }
  };
})();
