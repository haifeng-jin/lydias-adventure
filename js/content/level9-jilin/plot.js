(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  function getL9D() {
    return window.LydiaGame.Content.Level9JilinDialogues;
  }

  function tryTriggerMomSkinTalk(plotCtx) {
    const PH = window.LydiaGame.Content.PlotHelpers;
    const L1D = window.LydiaGame.Content.Level1Dialogues;
    const state = plotCtx.state;
    const mom = state.characters && state.characters.mom;
    if (!PH || !L1D || !mom) return false;
    const bySkin = L1D.skinEggBySkin || {};
    return PH.tryStartSkinMagicEgg(plotCtx, {
      charId: 'mom',
      targetX: mom.x,
      size: 'adult',
      linesBySkin: {
        classic: L1D.classicBombUncle,
        wizard: L1D.wizardAnimalById,
        rapunzel: bySkin.rapunzel,
        elsa: bySkin.elsa,
        rainbow: bySkin.rainbow,
        aurora: bySkin.aurora
      }
    });
  }

  function tryTriggerDadSkinTalk(plotCtx) {
    const PH = window.LydiaGame.Content.PlotHelpers;
    const state = plotCtx.state;
    const dad = state.characters && state.characters.dad;
    if (!PH || !dad) return false;
    return PH.tryTriggerSchoolSkinTalk(plotCtx, 'dad', {
      targetX: dad.x,
      size: 'adult'
    });
  }

  function tryTriggerLevel9CastSkinTalk(plotCtx, charId) {
    const PH = window.LydiaGame.Content.PlotHelpers;
    const L1D = window.LydiaGame.Content.Level1Dialogues;
    const L9D = getL9D();
    const state = plotCtx.state;
    const ch = state.characters && state.characters[charId];
    const magicMap = L9D && L9D.skinMagicBySpeaker && L9D.skinMagicBySpeaker[charId];
    if (!PH || !ch || !magicMap) return false;
    return PH.tryStartSkinMagicEgg(plotCtx, {
      charId: charId,
      targetX: ch.x,
      size: 'adult',
      linesBySkin: {
        classic: L1D && L1D.classicBombUncle,
        wizard: L1D && L1D.wizardAnimalById,
        rapunzel: magicMap.rapunzel,
        elsa: magicMap.elsa,
        rainbow: magicMap.rainbow,
        aurora: magicMap.aurora
      }
    });
  }

  function moveCastToCabin(plotCtx) {
    plotCtx.moveCharacter('dad', 'fuxing_cabin', { x: 192, faceDir: 1, pose: 'sit' });
    plotCtx.moveCharacter('mom', 'fuxing_cabin', { x: 352, faceDir: 1, pose: 'sit' });
    plotCtx.moveCharacter('conductor', 'fuxing_cabin', { x: 1010, faceDir: -1, pose: 'idle' });
  }

  function moveCastToJilin(plotCtx) {
    plotCtx.moveCharacter('conductor', null);
    plotCtx.moveCharacter('dad', 'jilin_reunion', { x: 124, faceDir: 1, pose: 'happy' });
    plotCtx.moveCharacter('mom', 'jilin_reunion', { x: 1112, faceDir: -1, pose: 'happy' });
    plotCtx.moveCharacter('grandpa', 'jilin_reunion', { x: 372, faceDir: 1, pose: 'wave' });
    plotCtx.moveCharacter('grandma', 'jilin_reunion', { x: 478, faceDir: 1, pose: 'happy' });
    plotCtx.moveCharacter('waigong', 'jilin_reunion', { x: 886, faceDir: -1, pose: 'wave' });
    plotCtx.moveCharacter('waipo', 'jilin_reunion', { x: 994, faceDir: -1, pose: 'happy' });
  }

  window.LydiaGame.Content.Level9Jilin = {
    id: 9,
    allowPointerDuringDialogue: true,
    meta: {
      numLabel: '第九关',
      title: '🚄 复兴号回吉林',
      desc: '暑假坐上时速 350 公里的银红复兴号高铁，从北京飞驰到美丽的夏日吉林市！挑战高铁窗台立硬币、欣赏松花江风光、给爷爷奶奶和姥爷姥姥送礼物，全家吃锅包肉和冰西瓜大团圆！',
      cardClass: 'level-card-l9'
    },
    initialRoom: 'beijing_station',
    initialSpawnX: 215,
    get rooms() {
      return window.LydiaGame.Content.Level9JilinRooms.rooms;
    },
    get roomMapOrder() {
      return window.LydiaGame.Content.Level9JilinRooms.roomMapOrder;
    },
    createPlotState: function () {
      return {
        gateScanned: false,
        boardingTrain: false,
        boardTimer: 0,
        boardFadeStarted: false,
        boardFadeTimer: 0,
        cabinVisited: false,
        trainSpeed: 180,
        coinChallengeDone: false,
        snacksEaten: false,
        arrivingJilin: false,
        arriveTimer: 0,
        jilinVisited: false,
        reunionGreeted: false,
        giftsShared: false,
        feastCelebrating: false,
        feastTimer: 0,
        feastDonePending: false,
        skinEgg: null,
        rapunzelEgg: null
      };
    },
    createInitialCharacters: function () {
      return {
        mom: { room: 'beijing_station', x: 518, faceDir: -1, pose: 'idle' },
        dad: { room: 'beijing_station', x: 630, faceDir: -1, pose: 'idle' },
        conductor: { room: 'beijing_station', x: 790, faceDir: -1, pose: 'wave' },
        grandpa: { room: 'jilin_reunion', x: 372, faceDir: 1, pose: 'wave' },
        grandma: { room: 'jilin_reunion', x: 478, faceDir: 1, pose: 'happy' },
        waigong: { room: 'jilin_reunion', x: 886, faceDir: -1, pose: 'wave' },
        waipo: { room: 'jilin_reunion', x: 994, faceDir: -1, pose: 'happy' }
      };
    },
    getNpcLocations: function (state) {
      const chars = (state && state.characters) || {};
      const out = {};
      ['mom', 'dad', 'conductor', 'grandpa', 'grandma', 'waigong', 'waipo'].forEach(function (id) {
        out[id] = chars[id] ? chars[id].room : null;
      });
      return out;
    },
    getMainTask: function (state) {
      const p = (state && state.plot) || {};
      const R = getL9D().taskReminders;
      if (state.currentRoom === 'beijing_station') {
        if (!p.gateScanned) {
          return { id: 'l9_scan_gate', label: '检票机嘀车票', reminder: R.l9_scan_gate };
        }
        return { id: 'l9_board_train', label: '登上复兴号高铁', reminder: R.l9_board_train };
      }
      if (state.currentRoom === 'fuxing_cabin') {
        if (!p.coinChallengeDone) {
          return { id: 'l9_coin_balance', label: '350 km/h 立硬币', reminder: R.l9_coin_balance };
        }
        return { id: 'l9_train_snacks', label: '吃夏日零食等进站', reminder: R.l9_train_snacks };
      }
      if (!p.reunionGreeted) {
        return { id: 'l9_greet_family', label: '向爷爷奶奶姥爷姥姥打招呼', reminder: R.l9_greet_family };
      }
      if (!p.giftsShared) {
        return { id: 'l9_share_gifts', label: '给长辈们分送礼物', reminder: R.l9_share_gifts };
      }
      return { id: 'l9_reunion_feast', label: '全家夏日大团圆开饭', reminder: R.l9_reunion_feast };
    },
    getTaskReminder: function (state) {
      const task = this.getMainTask(state);
      return (task && task.reminder) || [];
    },
    getCompletionConfig: function () {
      return {
        title: '回到美丽的夏日吉林市，全家大团圆啦！',
        desc: 'Lydia 坐着时速 350 公里的复兴号高铁从北京飞驰到夏日吉林市，完成了窗台立硬币挑战，把四份心意礼物送给了爷爷奶奶和姥爷姥姥，全家在松花江畔享用锅包肉、饺子和冰西瓜！',
        chips: ['🚄 350 km/h 复兴号', '🪙 窗台稳立金币', '🍉 夏日吉林全家团圆'],
        nextLevelId: null,
        showLevelSelectOnComplete: true
      };
    },
    getTimeOfDay: function () {
      return 'noon';
    },
    getBgmTheme: function () {
      return 'summer_jilin';
    },
    getInitialVoiceIds: function () {
      return [
        'l9OpenMom',
        'l9OpenDad',
        'l9OpenLydia',
        'l9GateScan',
        'l9BoardTrain'
      ];
    },
    getAllVoiceIds: function () {
      const Meta = window.LydiaGame.Content.CharactersMeta;
      const L1D = window.LydiaGame.Content.Level1Dialogues;
      const L2D = window.LydiaGame.Content.Level2Dialogues;
      return Meta && typeof Meta.collectVoiceIds === 'function'
        ? Meta.collectVoiceIds([
            getL9D(),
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
      window.LydiaGame.Scenes.Level9Jilin.render(ctx, state, t);
    },
    renderHero: function (ctx, state, t) {
      const plot = (state && state.plot) || {};
      if (plot.boardingTrain && (plot.boardTimer || 0) >= 0.35) {
        return;
      }
      window.LydiaGame.Art.Characters.drawLydia(ctx, state, t, {});
    },
    renderForeground: function (ctx, state, t) {
      if (window.LydiaGame.Scenes.Level9Jilin && typeof window.LydiaGame.Scenes.Level9Jilin.renderForeground === 'function') {
        window.LydiaGame.Scenes.Level9Jilin.renderForeground(ctx, state, t);
      }
    },
    isInputBlocked: function (state) {
      const p = state && state.plot;
      return Boolean(
        (p && (p.boardingTrain || p.arrivingJilin || p.feastCelebrating)) ||
        window.LydiaGame.Content.PlotHelpers.hasActiveSkinEgg(state)
      );
    },
    onStart: function (plotCtx) {
      const D = getL9D().dialogues;
      const PH = window.LydiaGame.Content.PlotHelpers;
      PH.markNormalTalkIfFirst(plotCtx.state, 'mom');
      PH.markNormalTalkIfFirst(plotCtx.state, 'dad');
      plotCtx.startDialogue(D.opening);
    },
    onEnterRoom: function (plotCtx, roomId, stage) {
      if (stage !== 'ready') return;
      const plot = plotCtx.state.plot;
      const D = getL9D().dialogues;
      if (roomId === 'fuxing_cabin' && !plot.cabinVisited) {
        plot.cabinVisited = true;
        plot.trainSpeed = 195;
        plotCtx.syncHud();
        plotCtx.startDialogue(D.cabinArrive);
      } else if (roomId === 'jilin_reunion' && !plot.jilinVisited) {
        plot.jilinVisited = true;
        plotCtx.syncHud();
        plotCtx.startDialogue(D.jilinArrive);
      }
    },
    onUpdate: function (plotCtx, dt) {
      const state = plotCtx.state;
      const plot = state.plot;
      const PH = window.LydiaGame.Content.PlotHelpers;

      if (PH.stepSkinMagicEgg(plotCtx, dt)) {
        return true;
      }

      // Smooth Fuxing HSR speedometer ramp up to 350 km/h!
      if (state.currentRoom === 'fuxing_cabin' && plot.trainSpeed < 350) {
        plot.trainSpeed = Math.min(350, plot.trainSpeed + dt * 52);
      }

      // Boarding Fuxing train transition (Beijing Station -> waits for boardTrain voice -> Fuxing Cabin)
      if (plot.boardingTrain) {
        const Dialogue = window.LydiaGame.Dialogue;
        const dActive = Dialogue ? Dialogue.isActive(state) : false;
        plot.boardTimer += dt;
        if (!plot.boardFadeStarted) {
          if (plot.boardTimer >= 0.85 && (!dActive || plot.boardTimer >= 12.0)) {
            plot.boardFadeStarted = true;
            plot.boardFadeTimer = 0;
          }
          return true;
        }
        plot.boardFadeTimer += dt;
        plotCtx.setFadeAlpha(Math.min(1, plot.boardFadeTimer / 0.55));
        if (plot.boardFadeTimer >= 0.58) {
          plot.boardingTrain = false;
          plot.boardTimer = 0;
          plot.boardFadeStarted = false;
          plot.boardFadeTimer = 0;
          moveCastToCabin(plotCtx);
          state.currentRoom = 'fuxing_cabin';
          state.visitedRooms.fuxing_cabin = true;
          state.lydia.x = 455;
          state.lydia.targetX = 455;
          state.lydia.faceDir = 1;
          state.lydia.pendingAction = null;
          state.lydia.animState = 'idle';
          state.hoveredHotspotId = null;
          plot.trainSpeed = 205;
          plotCtx.setFadeAlpha(0);
          if (window.LydiaGame.Skeleton) {
            window.LydiaGame.Skeleton.resetPoseStore(state);
          }
          if (!plot.cabinVisited) {
            plot.cabinVisited = true;
            plotCtx.syncHud();
            plotCtx.startDialogue(getL9D().dialogues.cabinArrive);
          }
        }
        return true;
      }

      // Arriving at Jilin Station -> Summer Songhua River Reunion Courtyard!
      if (plot.arrivingJilin) {
        plot.arriveTimer += dt;
        plotCtx.setFadeAlpha(Math.min(1, plot.arriveTimer / 0.65));
        if (plot.arriveTimer >= 0.72) {
          plot.arrivingJilin = false;
          plot.arriveTimer = 0;
          moveCastToJilin(plotCtx);
          state.currentRoom = 'jilin_reunion';
          state.visitedRooms.jilin_reunion = true;
          state.lydia.x = 210;
          state.lydia.targetX = 210;
          state.lydia.faceDir = 1;
          state.lydia.pendingAction = null;
          state.lydia.animState = 'happy';
          state.hoveredHotspotId = null;
          plotCtx.setFadeAlpha(0);
          if (window.LydiaGame.Skeleton) {
            window.LydiaGame.Skeleton.resetPoseStore(state);
          }
          if (!plot.jilinVisited) {
            plot.jilinVisited = true;
            plotCtx.syncHud();
            plotCtx.startDialogue(getL9D().dialogues.jilinArrive);
          }
        }
        return true;
      }

      // Final reunion feast celebration beat -> Level 9 Complete!
      if (plot.feastDonePending) {
        plot.feastTimer += dt;
        if (plot.feastTimer >= 1.15) {
          plot.feastDonePending = false;
          plot.feastCelebrating = false;
          plotCtx.finishLevel();
        }
        return true;
      }

      return false;
    },
    onHotspotAction: function (plotCtx, hs) {
      const state = plotCtx.state;
      const plot = state.plot;
      const D = getL9D().dialogues;
      const PH = window.LydiaGame.Content.PlotHelpers;
      const audio = plotCtx.audio;

      // ---- ACT 1: BEIJING HSR STATION ----
      if (hs.id === 'station_board') {
        plotCtx.startDialogue(D.inspectBoard);
        return;
      }
      if (hs.id === 'ticket_gate') {
        if (!plot.gateScanned) {
          plot.gateScanned = true;
          PH.grantActionFeedback(plotCtx, 358, 442, D.gateScan, {
            colors: ['#5ee898', '#ffe378', '#ffffff']
          });
        } else {
          plotCtx.startDialogue(D.gateScan);
        }
        return;
      }
      if (hs.id === 'station_mom') {
        if (tryTriggerMomSkinTalk(plotCtx)) return;
        plotCtx.startDialogue(D.momStationChat);
        return;
      }
      if (hs.id === 'station_dad') {
        if (tryTriggerDadSkinTalk(plotCtx)) return;
        plotCtx.startDialogue(D.dadStationChat);
        return;
      }
      if (hs.id === 'station_conductor') {
        if (tryTriggerLevel9CastSkinTalk(plotCtx, 'conductor')) return;
        plotCtx.startDialogue(D.conductorStationChat);
        return;
      }
      if (hs.id === 'fuxing_door') {
        if (!plot.gateScanned) {
          plotCtx.startDialogue(D.needGateFirst);
          return;
        }
        if (plot.boardingTrain) return;
        PH.freezeLydia(state, 1);
        state.lydia.x = 935;
        plot.boardingTrain = true;
        plot.boardTimer = 0;
        plot.boardFadeStarted = false;
        plot.boardFadeTimer = 0;
        if (audio && typeof audio.playSfx === 'function') {
          audio.playSfx('carStart');
        } else if (audio && typeof audio.playDoor === 'function') {
          audio.playDoor();
        }
        plotCtx.spawnPickupParticles(940, 400, ['#cf2a35', '#ffe378', '#ffffff']);
        plotCtx.startDialogue(D.boardTrain);
        plotCtx.syncHud();
        return;
      }

      // ---- ACT 2: FUXING HSR CABIN (350 KM/H) ----
      if (hs.id === 'cabin_dad') {
        if (tryTriggerDadSkinTalk(plotCtx)) return;
        plotCtx.startDialogue(D.dadCabinChat);
        return;
      }
      if (hs.id === 'cabin_mom') {
        if (tryTriggerMomSkinTalk(plotCtx)) return;
        plotCtx.startDialogue(D.momCabinChat);
        return;
      }
      if (hs.id === 'cabin_conductor') {
        if (tryTriggerLevel9CastSkinTalk(plotCtx, 'conductor')) return;
        plotCtx.startDialogue(D.conductorCabinChat);
        return;
      }
      if (hs.id === 'cabin_coin_sill') {
        const MG = window.LydiaGame.Content.Level9JilinMinigames;
        const onCoinWon = function () {
          const firstTime = !plot.coinChallengeDone;
          plot.coinChallengeDone = true;
          plot.trainSpeed = 350;
          plotCtx.spawnPickupParticles(598, 332, ['#ffe378', '#ffd449', '#72f29b', '#ffffff']);
          if (audio && typeof audio.playPickup === 'function') {
            audio.playPickup();
          }
          plotCtx.syncHud();
          if (firstTime) {
            plotCtx.startDialogue(D.coinChallengeDone);
          }
        };
        if (MG && typeof MG.openCoinBalanceMinigame === 'function') {
          PH.freezeLydia(state, 1);
          MG.openCoinBalanceMinigame({ audio: audio, onComplete: onCoinWon });
        } else {
          onCoinWon();
        }
        return;
      }
      if (hs.id === 'cabin_snacks') {
        if (!plot.coinChallengeDone) {
          plotCtx.startDialogue(D.needCoinFirst);
          return;
        }
        if (plot.arrivingJilin) return;
        plot.snacksEaten = true;
        PH.freezeLydia(state, 1);
        if (audio && typeof audio.playSfx === 'function') {
          audio.playSfx('yum');
        }
        plotCtx.spawnPickupParticles(808, 444, ['#ff6b78', '#ffe378', '#78d872', '#ffffff']);
        plotCtx.syncHud();
        plotCtx.startDialogue(D.trainSnacks, function () {
          plot.arrivingJilin = true;
          plot.arriveTimer = 0;
          if (audio && typeof audio.playDoor === 'function') {
            audio.playDoor();
          }
        }, { locked: true });
        return;
      }

      // ---- ACT 3: SUMMER JILIN CITY SONGHUA RIVER REUNION COURTYARD ----
      if (hs.id === 'songhua_river') {
        plotCtx.startDialogue(D.inspectRiver);
        return;
      }
      if (hs.id === 'jilin_dad') {
        if (tryTriggerDadSkinTalk(plotCtx)) return;
        plotCtx.startDialogue(D.dadJilinChat);
        return;
      }
      if (hs.id === 'jilin_mom') {
        if (tryTriggerMomSkinTalk(plotCtx)) return;
        plotCtx.startDialogue(D.momJilinChat);
        return;
      }

      if (
        hs.id === 'jilin_grandpa' ||
        hs.id === 'jilin_grandma' ||
        hs.id === 'jilin_waigong' ||
        hs.id === 'jilin_waipo'
      ) {
        if (!plot.reunionGreeted) {
          plot.reunionGreeted = true;
          PH.markNormalTalkIfFirst(state, 'grandpa');
          PH.markNormalTalkIfFirst(state, 'grandma');
          PH.markNormalTalkIfFirst(state, 'waigong');
          PH.markNormalTalkIfFirst(state, 'waipo');
          plotCtx.spawnPickupParticles(640, 420, ['#ffe378', '#ff9ec4', '#7ce89a', '#ffffff']);
          if (audio && typeof audio.playPickup === 'function') {
            audio.playPickup();
          }
          plotCtx.syncHud();
          plotCtx.startDialogue(D.reunionGreet);
          return;
        }
        const idMap = {
          jilin_grandpa: 'grandpa',
          jilin_grandma: 'grandma',
          jilin_waigong: 'waigong',
          jilin_waipo: 'waipo'
        };
        const chatMap = {
          grandpa: D.grandpaChat,
          grandma: D.grandmaChat,
          waigong: D.waigongChat,
          waipo: D.waipoChat
        };
        const charId = idMap[hs.id];
        if (tryTriggerLevel9CastSkinTalk(plotCtx, charId)) return;
        plotCtx.startDialogue(chatMap[charId]);
        return;
      }

      if (hs.id === 'gift_basket') {
        if (!plot.reunionGreeted) {
          plotCtx.startDialogue(D.needGreetFirst);
          return;
        }
        const MG = window.LydiaGame.Content.Level9JilinMinigames;
        const onGiftsWon = function () {
          const firstTime = !plot.giftsShared;
          plot.giftsShared = true;
          plotCtx.spawnPickupParticles(256, 536, ['#ffe378', '#ff9ec4', '#6fe0f2', '#9ef0a2', '#ffffff']);
          plotCtx.spawnPickupParticles(425, 420, ['#ffe378', '#ff9ec4', '#ffffff']);
          plotCtx.spawnPickupParticles(940, 420, ['#ffe378', '#6fe0f2', '#ffffff']);
          if (audio && typeof audio.playPickup === 'function') {
            audio.playPickup();
          }
          plotCtx.syncHud();
          if (firstTime) {
            plotCtx.startDialogue(D.giftsSharedDone);
          }
        };
        if (MG && typeof MG.openGiftShareMinigame === 'function') {
          PH.freezeLydia(state, 1);
          MG.openGiftShareMinigame({ audio: audio, onComplete: onGiftsWon });
        } else {
          onGiftsWon();
        }
        return;
      }

      if (hs.id === 'reunion_table') {
        if (!plot.reunionGreeted) {
          plotCtx.startDialogue(D.needGreetFirst);
          return;
        }
        if (!plot.giftsShared) {
          plotCtx.startDialogue(D.needGiftsFirst);
          return;
        }
        if (plot.feastCelebrating) return;
        plot.feastCelebrating = true;
        plot.feastTimer = 0;
        PH.freezeLydia(state, 1);
        state.lydia.animState = 'happy';
        if (audio && typeof audio.playSfx === 'function') {
          audio.playSfx('yum');
        }
        plotCtx.spawnPickupParticles(680, 460, ['#ffe378', '#ff7066', '#ff9ec4', '#7ce89a', '#ffffff']);
        plotCtx.syncHud();
        plotCtx.startDialogue(D.feastCelebrate, function () {
          plot.feastDonePending = true;
          plot.feastTimer = 0;
          plotCtx.spawnPickupParticles(640, 360, ['#ffe378', '#ff9ec4', '#6fe0f2', '#9ef0a2', '#ffffff']);
          if (audio && typeof audio.playPickup === 'function') {
            audio.playPickup();
          }
        }, { locked: true });
      }
    }
  };
})();
