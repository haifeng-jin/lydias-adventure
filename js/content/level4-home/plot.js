(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  function getCarriedItems(plot) {
    let heldItem = null;
    if (plot && plot.holdingTableware) {
      heldItem = 'tableware';
    } else if (plot && plot.hasBedtimeBook && !plot.readingStory && !plot.sleeping) {
      heldItem = 'bedtimeBook';
    }
    return {
      heldItem: heldItem,
      eatFood: 'dumpling'
    };
  }

  function startBedtimeStoryAndSleep(plotCtx) {
    const state = plotCtx.state;
    const plot = state.plot;
    const D = window.LydiaGame.Content.Level4HomeDialogues.dialogues;
    if (plot.readingStory || plot.sleeping) return;
    plot.readingStory = true;
    plot.storyRead = true;
    plot.asleep = false;
    plot.asleepChimePlayed = false;
    plot.storyDone = false;
    plot.transitionedToL5 = false;
    plot.sleepDim = 0;
    state.lydia.animState = 'sleep';
    state.lydia.sleepEyesClosed = false; // Awake & listening warmly until Mom finishes the story!
    state.lydia.targetX = 240;
    state.lydia.x = 240;
    state.lydia.pendingAction = null;
    const mom = state.characters && state.characters.mom;
    if (mom) {
      mom.x = 435;
      mom.faceDir = -1; // Turn left toward Lydia tucked in bed!
      mom.pose = 'idle';
    }
    if (plotCtx.audio && typeof plotCtx.audio.playSfx === 'function') {
      plotCtx.audio.playSfx('lullabyChime');
    }
    plotCtx.syncHud();
    plotCtx.startDialogue(D.bedtimeStory, function () {
      plot.storyDone = true;
      plot.asleep = true;
      plot.sleeping = true;
      state.lydia.sleepEyesClosed = true;
      plotCtx.syncHud();
    }, { locked: true });
  }

  window.LydiaGame.Content.Level4Home = {
    id: 4,
    meta: {
      numLabel: '第四关',
      title: '🌙 温馨晚安',
      desc: '和爸爸妈妈一起布置并享用温馨晚餐，喝热牛奶、刷牙、听睡前故事进入甜美梦乡。',
      cardClass: 'level-card-l4'
    },
    initialRoom: 'dining_kitchen',
    initialSpawnX: 260,
    get rooms() {
      return window.LydiaGame.Content.Level4HomeRooms.rooms;
    },
    get roomMapOrder() {
      return window.LydiaGame.Content.Level4HomeRooms.roomMapOrder;
    },
    createPlotState: function () {
      return {
        holdingTableware: false,
        tableSet: false,
        momServed: false,
        dadServed: false,
        dinnerDone: false,
        momGoingUpstairs: false,
        milkDrunk: false,
        bedroomGreeted: false,
        teethBrushed: false,
        hasBedtimeBook: false,
        readingStory: false,
        storyRead: false,
        storyDone: false,
        asleep: false,
        asleepChimePlayed: false,
        transitionedToL5: false,
        sleeping: false,
        sleepTimer: 0,
        sleepDim: 0,
        skinEgg: null,
        rapunzelEgg: null
      };
    },
    createInitialCharacters: function () {
      return {
        mom: { room: 'dining_kitchen', x: 548, faceDir: 1, pose: 'idle' },
        dad: { room: 'dining_kitchen', x: 1008, faceDir: -1, pose: 'idle' }
      };
    },
    getMainTask: function (state) {
      const p = state.plot || {};
      const R = window.LydiaGame.Content.Level4HomeDialogues.taskReminders;
      if (!p.tableSet && !p.holdingTableware) return { id: 'l4_get_tableware', label: '拿碗筷', reminder: R.l4_get_tableware };
      if (!p.tableSet && p.holdingTableware) return { id: 'l4_set_table', label: '摆餐桌', reminder: R.l4_set_table };
      if (!p.momServed) return { id: 'l4_serve_mom', label: '帮妈妈端汤', reminder: R.l4_serve_mom };
      if (!p.dadServed) return { id: 'l4_serve_dad', label: '请爸爸端菜', reminder: R.l4_serve_dad };
      if (!p.dinnerDone) return { id: 'l4_eat_dinner', label: '一起吃晚餐', reminder: R.l4_eat_dinner };
      if (!p.milkDrunk) return { id: 'l4_drink_milk', label: '喝睡前牛奶', reminder: R.l4_drink_milk };
      if (state.currentRoom === 'dining_kitchen') return { id: 'l4_go_upstairs', label: '上楼回卧室', reminder: R.l4_go_upstairs };
      if (!p.teethBrushed) return { id: 'l4_brush_teeth', label: '去卫生间刷牙', reminder: R.l4_brush_teeth };
      if (!p.hasBedtimeBook) return { id: 'l4_pick_book', label: '选睡前绘本', reminder: R.l4_pick_book };
      return { id: 'l4_sleep_story', label: '听故事睡觉', reminder: R.l4_sleep_story };
    },
    getCompletionConfig: function () {
      return {
        title: '第四关完成！',
        desc: 'Lydia 和爸爸妈妈吃完了温馨晚餐，喝了热牛奶、刷亮了牙齿，听着睡前故事甜甜地睡着啦！',
        chips: ['🍲 温馨家庭晚餐', '🥛 睡前热牛奶', '🪥 刷牙与睡前故事'],
        nextLevelId: 5
      };
    },
    getTimeOfDay: function (state) {
      return state && state.currentRoom === 'dining_kitchen' ? 'evening' : 'night';
    },
    getBgmTheme: function () {
      return 'evening_lullaby';
    },
    getInitialVoiceIds: function () {
      return [];
    },
    getAllVoiceIds: function () {
      const Meta = window.LydiaGame.Content.CharactersMeta;
      const L1D = window.LydiaGame.Content.Level1Dialogues;
      const L2D = window.LydiaGame.Content.Level2Dialogues;
      return Meta && typeof Meta.collectVoiceIds === 'function'
        ? Meta.collectVoiceIds([
            window.LydiaGame.Content.Level4HomeDialogues,
            L1D && L1D.skinEggBySkin,
            L1D && L1D.classicBombUncle,
            L1D && L1D.wizardAnimalById,
            L2D && L2D.rapunzelHairBySpeaker && L2D.rapunzelHairBySpeaker.dad,
            L2D && L2D.elsaFreezeBySpeaker && L2D.elsaFreezeBySpeaker.dad,
            L2D && L2D.rainbowXrayBySpeaker && L2D.rainbowXrayBySpeaker.dad,
            L2D && L2D.auroraSleepBySpeaker && L2D.auroraSleepBySpeaker.dad
          ])
        : [];
    },
    renderScene: function (ctx, state, t) {
      window.LydiaGame.Scenes.Level4Home.render(ctx, state, t);
    },
    renderHero: function (ctx, state, t) {
      window.LydiaGame.Art.Characters.drawLydia(ctx, state, t, getCarriedItems(state.plot));
    },
    renderForeground: function (ctx, state, t) {
      if (window.LydiaGame.Scenes.Level4Home && typeof window.LydiaGame.Scenes.Level4Home.renderForeground === 'function') {
        window.LydiaGame.Scenes.Level4Home.renderForeground(ctx, state, t, getCarriedItems(state.plot));
      }
    },
    isInputBlocked: function (state) {
      const anim = state && state.lydia && state.lydia.animState;
      return (
        anim === 'eat' ||
        anim === 'drink' ||
        anim === 'brush' ||
        anim === 'bath' ||
        anim === 'sleep' ||
        Boolean(state.plot && (state.plot.readingStory || state.plot.sleeping)) ||
        window.LydiaGame.Content.PlotHelpers.hasActiveSkinEgg(state)
      );
    },
    onStart: function (plotCtx) {
      const D = window.LydiaGame.Content.Level4HomeDialogues.dialogues;
      const PH = window.LydiaGame.Content.PlotHelpers;
      PH.markNormalTalkIfFirst(plotCtx.state, 'mom');
      PH.markNormalTalkIfFirst(plotCtx.state, 'dad');
      plotCtx.startDialogue(D.opening);
    },
    onBeforePortal: function (plotCtx, hs) {
      const plot = plotCtx.state.plot;
      if (hs.id === 'stairs_up' && !plot.milkDrunk) {
        return 'remind';
      }
      if (hs.id === 'stairs_up' && plot.momGoingUpstairs) {
        const mom = plotCtx.state.characters && plotCtx.state.characters.mom;
        plot.momGoingUpstairs = false;
        if (mom) {
          mom.walking = false;
          mom.alpha = 1;
          mom.stepUpY = 0;
        }
        plotCtx.moveCharacter('mom', 'bedroom_night', { x: 445, faceDir: 1, pose: 'idle' });
      }
      return true;
    },
    onEnterRoom: function (plotCtx, roomId, stage) {
      const state = plotCtx.state;
      const plot = state.plot;
      const D = window.LydiaGame.Content.Level4HomeDialogues.dialogues;
      if (roomId === 'bedroom_night') {
        const mom = state.characters && state.characters.mom;
        if (mom && !plot.readingStory) {
          mom.faceDir = 1; // Face RIGHT toward Lydia coming in from the right stairs / bathroom!
        }
        if (stage === 'ready' && !plot.bedroomGreeted) {
          plot.bedroomGreeted = true;
          window.LydiaGame.Content.PlotHelpers.markNormalTalkIfFirst(state, 'mom');
          plotCtx.startDialogue(D.bedroomMomGreet);
        }
      }
    },
    onHotspotAction: function (plotCtx, hs) {
      const state = plotCtx.state;
      const plot = state.plot;
      const D = window.LydiaGame.Content.Level4HomeDialogues.dialogues;
      const L1D = window.LydiaGame.Content.Level1Dialogues;
      const PH = window.LydiaGame.Content.PlotHelpers;

      // ---- ROOM 1: DINING KITCHEN ----
      if (hs.id === 'tableware_stack') {
        plot.holdingTableware = true;
        state.lydia.animState = 'pickup';
        state.lydia.animTimer = 0.45;
        PH.grantActionFeedback(plotCtx, 496, 405, D.pickupTableware);
        return;
      }

      if (hs.id === 'dinner_table') {
        if (plot.holdingTableware && !plot.tableSet) {
          plot.holdingTableware = false;
          plot.tableSet = true;
          state.lydia.animState = 'pickup';
          state.lydia.animTimer = 0.42;
          PH.grantActionFeedback(plotCtx, 795, 472, D.setTableDone, { colors: ['#ffe382', '#f2b8a2', '#9ac9ae'] });
          return;
        }
        if (!plot.tableSet) {
          return 'remind';
        }
        if (!plot.momServed || !plot.dadServed) {
          plotCtx.startDialogue(D.tableNeedFood);
          return;
        }
        if (!plot.dinnerDone) {
          // Seat all three family members around the dining table together!
          state.lydia.x = 778;
          state.lydia.targetX = 778;
          state.lydia.faceDir = 1;
          state.lydia.animState = 'eat';
          state.lydia.animTimer = 2.6;
          if (state.characters.mom) {
            state.characters.mom.x = 606;
            state.characters.mom.faceDir = 1;
            state.characters.mom.pose = 'sit';
          }
          if (state.characters.dad) {
            state.characters.dad.x = 950;
            state.characters.dad.faceDir = -1;
            state.characters.dad.pose = 'sit';
          }
          if (plotCtx.audio && typeof plotCtx.audio.playYum === 'function') plotCtx.audio.playYum();
          plotCtx.spawnPickupParticles(778, 464, ['#ffe382', '#e06d53', '#f2b84b', '#9ac9ae']);
          plotCtx.startDialogue(D.dinnerStart, function () {
            // Wait for eat animation or finish cleanly
            if (state.lydia.animState === 'eat' && state.lydia.animTimer > 0.35) {
              state.lydia.animTimer = 0.35;
            }
          }, { locked: true });
          return;
        }
        return 'remind';
      }

      if (hs.id === 'mom_kitchen') {
        if (plot.tableSet && !plot.momServed) {
          plot.momServed = true;
          if (state.characters.mom) state.characters.mom.pose = 'happy';
          PH.markNormalTalkIfFirst(state, 'mom');
          PH.grantActionFeedback(plotCtx, 738, 464, D.momServeSoup, {
            colors: ['#ffe382', '#e07a5f', '#fff7cf'],
            onComplete: function () {
              if (state.characters.mom) state.characters.mom.pose = 'idle';
            }
          });
          return;
        }
        if (PH.tryStartSkinMagicEgg(plotCtx, {
          charId: 'mom',
          targetX: 548,
          size: 'adult',
          linesBySkin: L1D && L1D.skinEggBySkin
        })) return;
        if (!plot.tableSet) {
          plotCtx.startDialogue(D.momNeedTable);
          return;
        }
        return 'remind';
      }

      if (hs.id === 'dad_kitchen') {
        if (plot.tableSet && plot.momServed && !plot.dadServed) {
          plot.dadServed = true;
          if (state.characters.dad) state.characters.dad.pose = 'happy';
          PH.markNormalTalkIfFirst(state, 'dad');
          PH.grantActionFeedback(plotCtx, 828, 466, D.dadServeDish, {
            colors: ['#ffe382', '#f2b84b', '#6fb06b'],
            onComplete: function () {
              if (state.characters.dad) state.characters.dad.pose = 'idle';
            }
          });
          return;
        }
        if (PH.tryTriggerSchoolSkinTalk(plotCtx, 'dad', { targetX: 1008, size: 'adult' })) return;
        if (!plot.tableSet || !plot.momServed) {
          plotCtx.startDialogue(D.dadNeedSoup);
          return;
        }
        if (plot.milkDrunk) {
          plotCtx.startDialogue(D.dadAfterMilk);
          return;
        }
        return 'remind';
      }

      if (hs.id === 'warm_milk') {
        if (!plot.dinnerDone || plot.milkDrunk) return;
        state.lydia.animState = 'drink';
        state.lydia.animTimer = 2.1;
        if (plotCtx.audio && typeof plotCtx.audio.playSfx === 'function') {
          plotCtx.audio.playSfx('milkSip');
        }
        plotCtx.spawnPickupParticles(496, 410, ['#fff9e6', '#ffe382', '#f2b8a2']);
        return;
      }

      if (hs.id === 'fridge_evening') {
        plotCtx.startDialogue(D.inspectFridgeEvening);
        return;
      }
      if (hs.id === 'garage_closed') {
        plotCtx.startDialogue(D.inspectGarageClosed);
        return;
      }

      // ---- ROOM 2: BEDROOM NIGHT ----
      if (hs.id === 'mom_bedroom') {
        if (plot.teethBrushed && plot.hasBedtimeBook) {
          startBedtimeStoryAndSleep(plotCtx);
          return;
        }
        if (PH.tryStartSkinMagicEgg(plotCtx, {
          charId: 'mom',
          targetX: 445,
          size: 'adult',
          linesBySkin: L1D && L1D.skinEggBySkin
        })) return;
        if (!plot.teethBrushed) {
          plotCtx.startDialogue(D.momNeedBrush);
          return;
        }
        plotCtx.startDialogue(D.momNeedBook);
        return;
      }

      if (hs.id === 'bedtime_shelf') {
        if (!plot.teethBrushed) {
          plotCtx.startDialogue(D.shelfNeedBrush);
          return;
        }
        if (!plot.hasBedtimeBook) {
          plot.hasBedtimeBook = true;
          state.lydia.animState = 'pickup';
          state.lydia.animTimer = 0.45;
          PH.grantActionFeedback(plotCtx, 551, 352, D.pickBedtimeBook, { colors: ['#ffe382', '#d5b8ff', '#8be4ff'] });
          return;
        }
        return 'remind';
      }

      if (hs.id === 'cozy_bed') {
        if (!plot.teethBrushed) {
          plotCtx.startDialogue(D.bedNeedBrush);
          return;
        }
        if (!plot.hasBedtimeBook) {
          plotCtx.startDialogue(D.bedNeedBook);
          return;
        }
        startBedtimeStoryAndSleep(plotCtx);
        return;
      }

      if (hs.id === 'night_window') {
        plotCtx.startDialogue(D.inspectNightWindow);
        return;
      }

      // ---- ROOM 3: BATHROOM ----
      if (hs.id === 'sink_brush') {
        if (plot.teethBrushed) {
          plotCtx.startDialogue(D.alreadyBrushed);
          return;
        }
        state.lydia.animState = 'brush';
        state.lydia.animTimer = 2.2;
        if (plotCtx.audio && typeof plotCtx.audio.playSfx === 'function') {
          plotCtx.audio.playSfx('brushTeeth');
        }
        plotCtx.spawnPickupParticles(530, 390, ['#e8fbff', '#9be2fa', '#fff7cf', '#f28aa8']);
        return;
      }

      if (hs.id === 'bubble_tub') {
        state.lydia.animState = 'bath';
        state.lydia.animTimer = 2.4;
        state.lydia.pendingAction = null;
        if (plotCtx.audio && typeof plotCtx.audio.playSfx === 'function') {
          plotCtx.audio.playSfx('brushTeeth');
        }
        plotCtx.spawnPickupParticles(975, 412, ['#e8fbff', '#9be2fa', '#ffffff', '#ffe382']);
        return;
      }

      if (hs.id === 'vanity_mirror') {
        plotCtx.startDialogue(D.inspectMirror);
        return;
      }
    },
    onUpdate: function (plotCtx, dt) {
      const state = plotCtx.state;
      const plot = state.plot;
      const D = window.LydiaGame.Content.Level4HomeDialogues.dialogues;
      const PH = window.LydiaGame.Content.PlotHelpers;
      if (state.phase !== 'playing') return false;

      if (state.lydia.animState === 'eat' && !state.dialogue.blocking) {
        state.lydia.animTimer -= dt;
        if (state.lydia.animTimer <= 0) {
          state.lydia.animState = 'idle';
          state.lydia.x = 612;
          state.lydia.targetX = 612;
          state.lydia.faceDir = 1;
          plot.dinnerDone = true;
          if (state.characters.mom) {
            state.characters.mom.x = 548;
            state.characters.mom.faceDir = 1;
            state.characters.mom.pose = 'idle';
          }
          if (state.characters.dad) {
            state.characters.dad.x = 1008;
            state.characters.dad.faceDir = -1;
            state.characters.dad.pose = 'idle';
          }
          plotCtx.startDialogue(D.dinnerFinished, function () {
            // Mom turns left and walks smoothly to the staircase to go upstairs!
            plot.momGoingUpstairs = true;
            const mom = state.characters && state.characters.mom;
            if (mom) {
              mom.faceDir = -1;
              mom.pose = 'idle';
              mom.walking = true;
              mom.walkPhase = 0;
              mom.alpha = 1;
              mom.stepUpY = 0;
            }
            plotCtx.syncHud();
          });
          plotCtx.syncHud();
        }
      } else if (state.lydia.animState === 'drink') {
        state.lydia.animTimer -= dt;
        if (state.lydia.animTimer <= 0) {
          state.lydia.animState = 'happy';
          plot.milkDrunk = true;
          plotCtx.syncHud();
          plotCtx.startDialogue(D.drinkMilk, function () {
            if (state.lydia.animState === 'happy') state.lydia.animState = 'idle';
          });
        }
      } else if (state.lydia.animState === 'brush') {
        state.lydia.animTimer -= dt;
        if (state.lydia.animTimer <= 0) {
          state.lydia.animState = 'happy';
          plot.teethBrushed = true;
          plotCtx.audio.playPickup();
          plotCtx.spawnPickupParticles(525, 385, ['#ffffff', '#a8ecff', '#ffe382']);
          plotCtx.syncHud();
          plotCtx.startDialogue(D.brushTeethDone, function () {
            if (state.lydia.animState === 'happy') state.lydia.animState = 'idle';
          });
        }
      } else if (state.lydia.animState === 'bath') {
        state.lydia.animTimer -= dt;
        if (Math.random() < 0.14) {
          plotCtx.spawnPickupParticles(958 + Math.random() * 80, 384 + Math.random() * 20, ['#e8fbff', '#ffffff', '#a8ecff']);
        }
        if (state.lydia.animTimer <= 0) {
          state.lydia.x = 815;
          state.lydia.targetX = 815;
          state.lydia.faceDir = 1;
          state.lydia.animState = 'happy';
          plotCtx.audio.playPickup();
          plotCtx.spawnPickupParticles(815, 510, ['#e8fbff', '#ffe382', '#ffffff']);
          plotCtx.startDialogue(D.bathDone, function () {
            if (state.lydia.animState === 'happy') state.lydia.animState = 'idle';
          });
        }
      } else if (plot.readingStory && !plot.transitionedToL5) {
        // Gradual bedtime-story fade: Lydia stays awake (eyes open, NO Zzz) through lines 0..3,
        // then drifts off to sleep (eyes close + Zzz appear) during Mom's final goodnight line
        // as the screen smoothly darkens straight into Level 5 (Dreamland)!
        const d = state.dialogue;
        const idx = d && d.blocking ? d.index : 5;
        if (idx >= 4 || plot.storyDone) {
          plot.asleep = true;
          state.lydia.sleepEyesClosed = true;
          if (!plot.asleepChimePlayed) {
            plot.asleepChimePlayed = true;
            if (plotCtx.audio && typeof plotCtx.audio.playSfx === 'function') {
              plotCtx.audio.playSfx('lullabyChime');
            }
            plotCtx.spawnPickupParticles(225, 420, ['#ffe994', '#fff7cf', '#d5b8ff', '#a8d8ff']);
          }
          const fadeRate = plot.storyDone ? 0.58 : 0.14;
          plot.sleepDim = Math.min(1, (plot.sleepDim || 0) + dt * fadeRate);
          if (plot.storyDone && plot.sleepDim >= 0.99) {
            plot.transitionedToL5 = true;
            if (window.LydiaGame.Engine && typeof window.LydiaGame.Engine.startLevel === 'function') {
              window.LydiaGame.Engine.startLevel(5, { silent: true, fadeIn: true });
            } else {
              plotCtx.finishLevel();
            }
            return true;
          }
        } else {
          const targetDim = idx === 0 ? 0.05 : (idx === 1 ? 0.15 : (idx === 2 ? 0.27 : 0.38));
          if ((plot.sleepDim || 0) < targetDim) {
            plot.sleepDim = Math.min(targetDim, (plot.sleepDim || 0) + dt * 0.10);
          }
        }
      }

      // Independent Mom upstairs walk choreography: walks left to the stairs, steps up & fades cleanly into bedroom_night!
      if (plot.momGoingUpstairs && state.characters && state.characters.mom) {
        const mom = state.characters.mom;
        if (mom.room === 'dining_kitchen') {
          mom.faceDir = -1;
          mom.walking = true;
          if (mom.x > 165) {
            mom.x = Math.max(165, mom.x - 215 * dt);
            mom.walkPhase = (mom.walkPhase || 0) + dt * 7.2;
          } else {
            mom.x = Math.max(116, mom.x - 88 * dt);
            mom.stepUpY = Math.max(-52, (mom.stepUpY || 0) - 96 * dt);
            mom.walkPhase = (mom.walkPhase || 0) + dt * 6.5;
            mom.alpha = Math.max(0, (mom.alpha != null ? mom.alpha : 1) - dt * 1.95);
            if (mom.alpha <= 0.02) {
              plot.momGoingUpstairs = false;
              mom.walking = false;
              mom.alpha = 1;
              mom.stepUpY = 0;
              plotCtx.moveCharacter('mom', 'bedroom_night', { x: 445, faceDir: 1, pose: 'idle' });
              plotCtx.syncHud();
            }
          }
        } else {
          plot.momGoingUpstairs = false;
        }
      }

      PH.stepSkinMagicEgg(plotCtx, dt);
      return false;
    }
  };
})();
