(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  function maybeFinishPutAway(plotCtx) {
    const plot = plotCtx.state.plot;
    const D = window.LydiaGame.Content.Level2Dialogues.dialogues;
    if (plot.stage === 'put_away' && plot.cubbyHasBackpack && plot.shelfHasLunch) {
      plot.stage = 'art_class';
      plotCtx.syncHud();
      plotCtx.startDialogue(D.teacherStartArt);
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
      plot.teacherInD8 = false;
      plot.teacherOnPlayground = true;
      plot.teacherPlaygroundX = 115;
      plot.teacherWalkingToPlayground = true;
      plot.teacherWalkingBackToD8 = false;
      plot.teacherWalkPhase = 0;
      plot.teacherStepTimer = 0;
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
    const L2D = window.LydiaGame.Content.Level2Dialogues;
    const res = L2D.getDismissalCheck(state.plot.holding);
    state.plot.dropoffCheckedThisVisit = true;
    state.lydia.pendingAction = null;
    if (res.outcome === 'ready') {
      state.lydia.animState = 'happy';
      state.plot.teacherPose = 'happy';
      plotCtx.startDialogue(res.lines, function () {
        beginEnding(plotCtx);
      });
    } else {
      state.plot.teacherPose = 'wave';
      plotCtx.startDialogue(res.lines);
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
        teacherInD8: true,
        teacherOnPlayground: false,
        teacherPlaygroundX: 115,
        teacherWalkingToPlayground: false,
        teacherWalkingBackToD8: false,
        teacherWalkPhase: 0,
        teacherStepTimer: 0,
        teacherPose: 'wave',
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
      return a === 'eat' || a === 'slide' || a === 'swing' || state.plot.teacherWalkingToPlayground;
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
        }
        if (roomId === 'dropoff') {
          plot.dropoffCheckedThisVisit = false;
        }
        if (roomId === 'classroom' && plot.stage === 'pack_up') {
          plot.teacherOnPlayground = false;
          plot.teacherWalkingToPlayground = false;
          plot.teacherWalkingBackToD8 = false;
          plot.teacherInD8 = true;
        }
      } else if (stage === 'ready') {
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

      if (hs.id === 'pg_yuanyuan') {
        state.stats.inspections += 1;
        plotCtx.startDialogue(D.chatYuanYuanPlayground);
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

      if (hs.id === 'yuanyuan') {
        state.stats.inspections += 1;
        plotCtx.startDialogue(D.chatYuanYuan);
        return;
      }

      if (hs.id === 'joyce') {
        state.stats.inspections += 1;
        plotCtx.startDialogue(D.chatJoyce);
        return;
      }

      if (hs.id === 'teacher_playground') {
        plotCtx.startDialogue(D.missingDismissalItems);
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

      if (hs.id === 'teacher_class') {
        if (plot.stage === 'put_away') {
          plotCtx.startDialogue(D.needPutAway);
        } else if (plot.stage === 'art_class' && plot.holding.artwork) {
          plot.holding.artwork = false;
          plot.wallHasArtwork = true;
          plot.stage = 'lunch_time';
          plotCtx.audio.playSchoolBell();
          plotCtx.spawnPickupParticles(578, 220, ['#f2b84b', '#fff7cf', '#e06d53']);
          plotCtx.syncHud();
          plotCtx.startDialogue(D.teacherPraiseArtLunch);
        } else if (plot.stage === 'art_class') {
          plotCtx.startDialogue(D.teacherStartArt);
        } else if (plot.stage === 'lunch_time') {
          plotCtx.startDialogue(D.needLunchFirst);
        } else if (plot.stage === 'playground') {
          plotCtx.startDialogue([D.lunchComplete[1]]);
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

      // 孟老师 walks onto Playground at dismissal, speaks, then walks back to D8
      if (plot.teacherWalkingToPlayground) {
        plot.teacherPlaygroundX += 210 * dt;
        plot.teacherWalkPhase += dt * 10;
        plot.teacherStepTimer -= dt;
        if (plot.teacherStepTimer <= 0) {
          plotCtx.audio.playFootstep('concrete');
          plot.teacherStepTimer = 0.3;
        }
        if (plot.teacherPlaygroundX >= 215) {
          plot.teacherPlaygroundX = 215;
          plot.teacherWalkingToPlayground = false;
          plotCtx.startDialogue(D.missingDismissalItems, function () {
            if (state.currentRoom === 'playground' && plot.teacherOnPlayground) {
              plot.teacherWalkingBackToD8 = true;
            }
          });
        }
      } else if (plot.teacherWalkingBackToD8) {
        plot.teacherPlaygroundX -= 210 * dt;
        plot.teacherWalkPhase += dt * 10;
        plot.teacherStepTimer -= dt;
        if (plot.teacherStepTimer <= 0) {
          plotCtx.audio.playFootstep('concrete');
          plot.teacherStepTimer = 0.3;
        }
        if (plot.teacherPlaygroundX <= 115) {
          plot.teacherPlaygroundX = 115;
          plot.teacherWalkingBackToD8 = false;
          plot.teacherOnPlayground = false;
          plot.teacherInD8 = true;
          plotCtx.audio.playDoor();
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
