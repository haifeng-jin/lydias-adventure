(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  function getL7D() {
    return window.LydiaGame.Content.Level7AirportDialogues;
  }

  function tryTriggerAirportSkinTalk(plotCtx, charId, opts) {
    const PH = window.LydiaGame.Content.PlotHelpers;
    const L1D = window.LydiaGame.Content.Level1Dialogues;
    const L2D = window.LydiaGame.Content.Level2Dialogues;
    const L7D = getL7D();
    const o = opts || {};
    if (!PH || !charId) return false;

    let linesBySkin = null;
    if (charId === 'mom' && L1D) {
      const bySkin = L1D.skinEggBySkin || {};
      linesBySkin = {
        classic: L1D.classicBombUncle,
        wizard: L1D.wizardAnimalById,
        rapunzel: bySkin.rapunzel,
        elsa: bySkin.elsa,
        rainbow: bySkin.rainbow,
        aurora: bySkin.aurora
      };
    } else if (charId === 'dad' && L1D && L2D) {
      linesBySkin = {
        classic: L1D.classicBombUncle,
        wizard: L1D.wizardAnimalById,
        rapunzel: L2D.rapunzelHairBySpeaker && L2D.rapunzelHairBySpeaker.dad,
        elsa: L2D.elsaFreezeBySpeaker && L2D.elsaFreezeBySpeaker.dad,
        rainbow: L2D.rainbowXrayBySpeaker && L2D.rainbowXrayBySpeaker.dad,
        aurora: L2D.auroraSleepBySpeaker && L2D.auroraSleepBySpeaker.dad
      };
    } else if (L7D && L7D.skinMagicBySpeaker && L7D.skinMagicBySpeaker[charId]) {
      const map = L7D.skinMagicBySpeaker[charId];
      linesBySkin = {
        classic: L1D && L1D.classicBombUncle,
        wizard: L1D && L1D.wizardAnimalById,
        rapunzel: map.rapunzel,
        elsa: map.elsa,
        rainbow: map.rainbow,
        aurora: map.aurora
      };
    }

    if (!linesBySkin) return false;
    return PH.tryStartSkinMagicEgg(plotCtx, {
      charId: charId,
      targetX: o.targetX,
      targetY: o.targetY,
      size: 'adult',
      linesBySkin: linesBySkin,
      onDone: o.onDone || null
    });
  }

  function syncSecurityFamilyHotspots(state) {
    if (!state || state.currentRoom !== 'sfo_security') return;
    const Rooms = window.LydiaGame.Content.Level7AirportRooms;
    const room = Rooms && Rooms.rooms && Rooms.rooms.sfo_security;
    if (!room || !room.hotspots) return;
    const chars = state.characters || {};
    for (let i = 0; i < room.hotspots.length; i++) {
      const hs = room.hotspots[i];
      if (hs.id === 'security_mom' && chars.mom) {
        const mx = chars.mom.x;
        hs.rect.x = Math.round(mx - 47);
        hs.walkTargetX = Math.max(125, Math.min(1125, Math.round(mx + (state.lydia.x <= mx ? -88 : 88))));
        hs.faceDir = state.lydia.x <= mx ? 1 : -1;
      } else if (hs.id === 'security_dad' && chars.dad) {
        const dx = chars.dad.x;
        hs.rect.x = Math.round(dx - 49);
        hs.walkTargetX = Math.max(125, Math.min(1125, Math.round(dx + (state.lydia.x <= dx ? -88 : 88))));
        hs.faceDir = state.lydia.x <= dx ? 1 : -1;
      }
    }
  }

  function openLuggageMinigameFlow(plotCtx) {
    const state = plotCtx.state;
    const plot = state.plot;
    const D = getL7D().dialogues;
    const PH = window.LydiaGame.Content.PlotHelpers;
    const MG = window.LydiaGame.Content.Level7AirportMinigames;
    const audio = plotCtx.audio;

    plot.pendingOpenTagMinigame = false;
    const onTagWon = function () {
      plot.checkedIn = true;
      plot.suitcaseSlideTimer = 1.55;
      if (state.characters && state.characters.airportAgent) {
        state.characters.airportAgent.pose = 'happy';
      }
      if (audio && typeof audio.playPickup === 'function') {
        audio.playPickup();
      }
      plotCtx.spawnPickupParticles(805, 420, ['#ffe382', '#6fe0f2', '#ff9ec4', '#ffffff']);
      plotCtx.spawnPickupParticles(1168, 376, ['#44d47c', '#ffe382', '#ffffff']);
      PH.markNormalTalkIfFirst(state, 'airportAgent');
      plotCtx.syncHud();
      plotCtx.startDialogue(D.checkinDone);
    };

    if (MG && typeof MG.openLuggageTagMinigame === 'function') {
      PH.freezeLydia(state, 1);
      MG.openLuggageTagMinigame({ audio: audio, onComplete: onTagWon });
    } else {
      onTagWon();
    }
  }

  function openSecurityMinigameFlow(plotCtx) {
    const state = plotCtx.state;
    const plot = state.plot;
    const D = getL7D().dialogues;
    const PH = window.LydiaGame.Content.PlotHelpers;
    const MG = window.LydiaGame.Content.Level7AirportMinigames;
    const audio = plotCtx.audio;

    const onSecWon = function () {
      const firstTime = !plot.securityScanned;
      plot.securityScanned = true;
      if (state.characters && state.characters.securityOfficer) {
        state.characters.securityOfficer.pose = 'happy';
      }
      if (audio && typeof audio.playSfx === 'function') {
        audio.playSfx('xrayScan');
      }
      plotCtx.spawnPickupParticles(584, 316, ['#6fe0f2', '#ffe382', '#a8f0a5', '#ffffff']);
      plotCtx.syncHud();
      if (firstTime) {
        plotCtx.startDialogue(D.securityDone);
      }
    };

    if (MG && typeof MG.openSecurityTrayMinigame === 'function') {
      PH.freezeLydia(state, 1);
      MG.openSecurityTrayMinigame({ audio: audio, skin: state.skin, onComplete: onSecWon });
    } else {
      onSecWon();
    }
  }

  const Level7Airport = {
    id: 7,
    allowPointerDuringDialogue: true,
    meta: {
      numLabel: '第七关',
      title: '🛫 旧金山出发',
      desc: '暑假旅行出发！在旧金山国际机场救出偷偷躲进行李箱的小粉兔、贴好贴纸拿 G8 登机牌、过彩色 X 光机与安检门、接满饮水机温水，找到 G8 登机口飞向北京！',
      cardClass: 'level-card-l7'
    },
    initialRoom: 'sfo_checkin',
    initialSpawnX: 430,
    get rooms() {
      return window.LydiaGame.Content.Level7AirportRooms.rooms;
    },
    get roomMapOrder() {
      return window.LydiaGame.Content.Level7AirportRooms.roomMapOrder;
    },
    createPlotState: function () {
      return {
        bunnyPeeking: false,
        bunnyRescued: false,
        pendingOpenTagMinigame: false,
        checkedIn: false,
        suitcaseSlideTimer: 0,
        securityVisited: false,
        securityScanned: false,
        archAnimating: false,
        archStage: null, // 'dadWalkToArch' | 'dadBeepDialogue' | 'familyPass'
        archTimer: 0,
        archLampState: 'idle', // 'idle' | 'yellow' | 'green'
        archPassed: false,
        gateVisited: false,
        waterFilled: false,
        waterFillTimer: 0,
        climbingPlaneProgress: 0,
        tugBoostTimer: 0,
        tugPhaseOffset: 0,
        g8ScanGreen: false,
        boardingAnim: false,
        boardingStage: null, // 'dialogue' | 'walkJetbridge'
        boardingTimer: 0,
        skinEgg: null,
        rapunzelEgg: null
      };
    },
    createInitialCharacters: function () {
      return {
        mom: { room: 'sfo_checkin', x: 205, faceDir: 1, pose: 'idle', walking: false, walkPhase: 0 },
        dad: { room: 'sfo_checkin', x: 335, faceDir: 1, pose: 'idle', walking: false, walkPhase: 0 },
        airportAgent: { room: 'sfo_checkin', x: 805, faceDir: -1, pose: 'idle', walking: false, walkPhase: 0 },
        securityOfficer: { room: 'sfo_security', x: 765, faceDir: -1, pose: 'idle', walking: false, walkPhase: 0 }
      };
    },
    getNpcLocations: function (state) {
      const chars = state && state.characters;
      if (!chars) {
        return {
          mom: 'sfo_checkin',
          dad: 'sfo_checkin',
          airportAgent: 'sfo_checkin',
          securityOfficer: 'sfo_security'
        };
      }
      return {
        mom: chars.mom ? chars.mom.room : null,
        dad: chars.dad ? chars.dad.room : null,
        airportAgent: chars.airportAgent ? chars.airportAgent.room : null,
        securityOfficer: chars.securityOfficer ? chars.securityOfficer.room : null
      };
    },
    getMainTask: function (state) {
      const p = (state && state.plot) || {};
      const R = getL7D().taskReminders;
      if (!p.bunnyRescued) {
        if (p.bunnyPeeking) {
          return { id: 'l7_rescue_bunny', label: '抱出小粉兔', reminder: R.l7_rescue_bunny };
        }
        return { id: 'l7_checkin_start', label: '去柜台托运行李', reminder: R.l7_checkin_start };
      }
      if (!p.checkedIn) {
        return { id: 'l7_tag_luggage', label: '贴行李贴纸拿登机牌', reminder: R.l7_tag_luggage };
      }
      if (state.currentRoom === 'sfo_checkin') {
        return { id: 'l7_go_security', label: '去右边过安检', reminder: R.l7_go_security };
      }
      if (!p.securityScanned) {
        return { id: 'l7_security_scan', label: '放安检筐过 X 光机', reminder: R.l7_security_scan };
      }
      if (!p.archPassed) {
        return { id: 'l7_security_arch', label: '走过安检门', reminder: R.l7_security_arch };
      }
      if (state.currentRoom === 'sfo_security') {
        return { id: 'l7_go_gate', label: '去候机厅找 G8', reminder: R.l7_go_gate };
      }
      if (!p.waterFilled) {
        return { id: 'l7_fill_water', label: '去蓝色饮水机接水', reminder: R.l7_fill_water };
      }
      return { id: 'l7_board_g8', label: '去 G8 登机口登机', reminder: R.l7_board_g8 };
    },
    getTaskReminder: function (state) {
      const task = Level7Airport.getMainTask(state);
      return task && task.reminder ? task.reminder : [];
    },
    getCompletionConfig: function () {
      return {
        title: '登机成功，准备飞向北京咯！',
        nextLevelId: 8
      };
    },
    getTimeOfDay: function () {
      return 'noon';
    },
    getBgmTheme: function () {
      return 'airport_sfo';
    },
    getInitialVoiceIds: function () {
      return ['l7OpenMom', 'l7OpenLydia', 'l7BunnyPeek', 'l7BunnyRescued'];
    },
    getAllVoiceIds: function () {
      const Meta = window.LydiaGame.Content.CharactersMeta;
      const L1D = window.LydiaGame.Content.Level1Dialogues;
      const L2D = window.LydiaGame.Content.Level2Dialogues;
      return Meta && typeof Meta.collectVoiceIds === 'function'
        ? Meta.collectVoiceIds([
            getL7D(),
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
      window.LydiaGame.Scenes.Level7Airport.render(ctx, state, t);
    },
    renderHero: function (ctx, state, t) {
      const Chars = window.LydiaGame.Art.Characters;
      const L7Scene = window.LydiaGame.Scenes.Level7Airport;
      const plot = (state && state.plot) || {};
      Chars.drawLydia(ctx, state, t, {});
      // Once rescued from the suitcase, Lydia carries her adorable pink plush bunny in her arms!
      if (plot.bunnyRescued && L7Scene && typeof L7Scene.drawPinkBunnyPlushie === 'function') {
        const dir = state.lydia.faceDir >= 0 ? 1 : -1;
        const bob = state.lydia.animState === 'walk' ? Math.abs(Math.sin((state.lydia.walkPhase || 0))) * 4.5 : Math.sin((t || 0) * 3.0) * 1.6;
        L7Scene.drawPinkBunnyPlushie(ctx, state.lydia.x + dir * 24, state.lydia.y - 98 - bob, 0.72, t, {});
      }
    },
    renderForeground: function (ctx, state, t) {
      const L7Scene = window.LydiaGame.Scenes.Level7Airport;
      if (L7Scene && typeof L7Scene.renderForeground === 'function') {
        L7Scene.renderForeground(ctx, state, t);
      }
    },
    isInputBlocked: function (state) {
      const p = state && state.plot;
      return Boolean(
        (p && (p.archAnimating || p.boardingAnim)) ||
        window.LydiaGame.Content.PlotHelpers.hasActiveSkinEgg(state)
      );
    },
    onStart: function (plotCtx) {
      const D = getL7D().dialogues;
      const PH = window.LydiaGame.Content.PlotHelpers;
      const MG = window.LydiaGame.Content.Level7AirportMinigames;
      if (MG && typeof MG.close === 'function') MG.close(false);
      PH.markNormalTalkIfFirst(plotCtx.state, 'mom');
      plotCtx.startDialogue(D.opening);
    },
    onBeforePortal: function (plotCtx, hs) {
      const plot = plotCtx.state.plot;
      if (hs.id === 'portal_to_security' && !plot.checkedIn) {
        return 'remind';
      }
      if (hs.id === 'portal_to_gate' && !plot.archPassed) {
        return 'remind';
      }
      return true;
    },
    onEnterRoom: function (plotCtx, roomId, stage) {
      if (stage !== 'ready') return;
      const state = plotCtx.state;
      const plot = state.plot;
      const D = getL7D().dialogues;
      const PH = window.LydiaGame.Content.PlotHelpers;

      // Single-location character sync so no NPC ever exists in two rooms simultaneously!
      if (roomId === 'sfo_checkin') {
        plotCtx.moveCharacter('mom', 'sfo_checkin', { x: 205, faceDir: 1, pose: 'idle' });
        plotCtx.moveCharacter('dad', 'sfo_checkin', { x: 335, faceDir: 1, pose: 'idle' });
        plotCtx.moveCharacter('airportAgent', 'sfo_checkin', { x: 805, faceDir: -1, pose: plot.checkedIn ? 'happy' : 'idle' });
      } else if (roomId === 'sfo_security') {
        plotCtx.moveCharacter('mom', 'sfo_security', { x: plot.archPassed ? 1055 : 230, faceDir: plot.archPassed ? -1 : 1, pose: 'idle' });
        plotCtx.moveCharacter('dad', 'sfo_security', { x: plot.archPassed ? 980 : 325, faceDir: plot.archPassed ? -1 : 1, pose: 'idle' });
        plotCtx.moveCharacter('securityOfficer', 'sfo_security', { x: 765, faceDir: -1, pose: plot.securityScanned ? 'happy' : 'idle' });
        syncSecurityFamilyHotspots(state);
        if (!plot.securityVisited) {
          plot.securityVisited = true;
          PH.markNormalTalkIfFirst(state, 'securityOfficer');
          plotCtx.syncHud();
          plotCtx.startDialogue(D.securityEnter);
        }
      } else if (roomId === 'sfo_gate') {
        plotCtx.moveCharacter('mom', 'sfo_gate', { x: 398, faceDir: 1, pose: 'idle' });
        plotCtx.moveCharacter('dad', 'sfo_gate', { x: 498, faceDir: 1, pose: 'idle' });
        plotCtx.moveCharacter('airportAgent', 'sfo_gate', { x: 1005, faceDir: -1, pose: 'wave' });
        if (!plot.gateVisited) {
          plot.gateVisited = true;
          plotCtx.syncHud();
          if (!plot.waterFilled) {
            plotCtx.startDialogue(D.needWater);
          }
        }
      }
      plotCtx.syncHud();
    },
    onUpdate: function (plotCtx, dt) {
      const state = plotCtx.state;
      const plot = state.plot;
      const PH = window.LydiaGame.Content.PlotHelpers;
      const Dialogue = window.LydiaGame.Dialogue;
      const D = getL7D().dialogues;
      const audio = plotCtx.audio;

      if (PH.stepSkinMagicEgg(plotCtx, dt)) {
        return true;
      }

      if (plot.suitcaseSlideTimer > 0) {
        plot.suitcaseSlideTimer = Math.max(0, plot.suitcaseSlideTimer - dt);
      }
      if (plot.waterFillTimer > 0) {
        plot.waterFillTimer = Math.max(0, plot.waterFillTimer - dt);
      }
      if (plot.tugBoostTimer > 0) {
        plot.tugBoostTimer = Math.max(0, plot.tugBoostTimer - dt);
      }
      if (plot.climbingPlaneProgress > 0) {
        plot.climbingPlaneProgress += dt * 0.24;
        if (plot.climbingPlaneProgress >= 1.15) {
          plot.climbingPlaneProgress = 0;
        }
      }

      // Self-healing open of Minigame 1 right after bunny rescue dialogue clears!
      if (plot.pendingOpenTagMinigame && !plot.checkedIn && state.currentRoom === 'sfo_checkin') {
        if (!Dialogue || !Dialogue.isActive(state)) {
          openLuggageMinigameFlow(plotCtx);
          return true;
        }
      }

      // Metal Detector Arch 2-Step Comedy Animation (Dad yellow coin beep -> Green "叮咚！" family walk-through!)
      if (plot.archAnimating) {
        const dad = state.characters && state.characters.dad;
        const mom = state.characters && state.characters.mom;
        if (plot.archStage === 'dadWalkToArch' && dad) {
          dad.walking = true;
          const arrived = plotCtx.stepWalkTowards(dad, 892, { speed: 245, surface: 'tile', phaseRate: 10.5 }, dt);
          if (arrived) {
            dad.walking = false;
            dad.faceDir = -1;
            plot.archLampState = 'yellow';
            plot.archStage = 'dadBeepDialogue';
            plot.archTimer = 0;
            if (audio && typeof audio.playSfx === 'function') {
              audio.playSfx('gearSpin');
            } else if (audio && typeof audio.playHint === 'function') {
              audio.playHint();
            }
            plotCtx.spawnPickupParticles(897, 250, ['#ffd53d', '#fff4b8', '#ff9a52']);
            PH.markNormalTalkIfFirst(state, 'dad');
            plotCtx.startDialogue(D.archBeep, function () {
              if (plot.archAnimating && plot.archStage === 'dadBeepDialogue') {
                plot.archStage = 'familyPass';
                plot.archTimer = 0;
                plot.archLampState = 'green';
                if (audio && typeof audio.playSfx === 'function') {
                  audio.playSfx('schoolBell');
                }
                plotCtx.spawnPickupParticles(897, 250, ['#44db7c', '#ffe382', '#ffffff']);
              }
            });
          }
          return true;
        }

        if (plot.archStage === 'dadBeepDialogue') {
          plot.archTimer += dt;
          // Self-healing guard if player taps past dialogue early
          if (plot.archTimer > 0.45 && (!Dialogue || !Dialogue.isActive(state))) {
            plot.archStage = 'familyPass';
            plot.archTimer = 0;
            plot.archLampState = 'green';
            if (audio && typeof audio.playSfx === 'function') {
              audio.playSfx('schoolBell');
            }
            plotCtx.spawnPickupParticles(897, 250, ['#44db7c', '#ffe382', '#ffffff']);
          }
          return true;
        }

        if (plot.archStage === 'familyPass') {
          let dadDone = true;
          let momDone = true;
          let lydiaDone = true;
          if (dad) {
            dadDone = plotCtx.stepWalkTowards(dad, 985, { speed: 220, surface: 'tile', phaseRate: 10 }, dt);
            dad.walking = !dadDone;
            if (dadDone) {
              dad.faceDir = -1;
              dad.pose = 'happy';
            }
          }
          if (mom) {
            momDone = plotCtx.stepWalkTowards(mom, 1055, { speed: 255, surface: 'tile', phaseRate: 10 }, dt);
            mom.walking = !momDone;
            if (momDone) {
              mom.faceDir = -1;
              mom.pose = 'happy';
            }
          }
          lydiaDone = plotCtx.stepWalkTowards(state.lydia, 922, { speed: 225, surface: 'tile', phaseRate: 11 }, dt);
          state.lydia.animState = lydiaDone ? 'happy' : 'walk';
          state.lydia.targetX = state.lydia.x;

          if (dadDone && momDone && lydiaDone) {
            plot.archAnimating = false;
            plot.archStage = null;
            plot.archPassed = true;
            plot.archLampState = 'green';
            state.lydia.animState = 'idle';
            state.lydia.faceDir = 1;
            if (state.characters && state.characters.securityOfficer) {
              state.characters.securityOfficer.pose = 'wave';
            }
            syncSecurityFamilyHotspots(state);
            plotCtx.spawnPickupParticles(1185, 376, ['#44db7c', '#ffe382', '#ffffff']);
            plotCtx.syncHud();
            plotCtx.startDialogue(D.archPass);
          }
          return true;
        }
      }

      // Gate G8 Boarding Pass Scan & Transparent Jet Bridge Finale!
      if (plot.boardingAnim) {
        const mom = state.characters && state.characters.mom;
        const dad = state.characters && state.characters.dad;
        const agent = state.characters && state.characters.airportAgent;

        if (plot.boardingStage === 'dialogue') {
          plot.boardingTimer += dt;
          if (agent) agent.pose = 'wave';
          if (mom) { mom.pose = 'wave'; mom.faceDir = 1; }
          if (dad) { dad.pose = 'wave'; dad.faceDir = 1; }
          state.lydia.animState = 'happy';
          if (plot.boardingTimer > 0.5 && (!Dialogue || !Dialogue.isActive(state))) {
            plot.boardingStage = 'walkJetbridge';
            plot.boardingTimer = 0;
            if (audio && typeof audio.playSfx === 'function') {
              audio.playSfx('scooterGlide');
            }
          }
          return true;
        }

        if (plot.boardingStage === 'walkJetbridge') {
          plot.boardingTimer += dt;
          if (agent) {
            agent.pose = 'wave';
            agent.faceDir = 1;
          }
          if (mom) {
            mom.walking = true;
            plotCtx.stepWalkTowards(mom, 1280, { speed: 245, surface: 'tile', phaseRate: 10 }, dt);
          }
          if (dad) {
            dad.walking = true;
            plotCtx.stepWalkTowards(dad, 1285, { speed: 235, surface: 'tile', phaseRate: 10 }, dt);
          }
          plotCtx.stepWalkTowards(state.lydia, 1265, { speed: 225, surface: 'tile', phaseRate: 11.5 }, dt);
          state.lydia.animState = 'walk';
          state.lydia.targetX = state.lydia.x;

          if (plot.boardingTimer > 1.05) {
            plotCtx.setFadeAlpha(Math.min(1, (plot.boardingTimer - 1.05) / 0.65));
          }
          if (plot.boardingTimer >= 1.75) {
            plot.boardingAnim = false;
            plotCtx.setFadeAlpha(0);
            plotCtx.finishLevel();
          }
          return true;
        }
      }

      if (state.currentRoom === 'sfo_security') {
        syncSecurityFamilyHotspots(state);
      }
      return false;
    },
    onHotspotAction: function (plotCtx, hs) {
      const state = plotCtx.state;
      const plot = state.plot;
      const D = getL7D().dialogues;
      const PH = window.LydiaGame.Content.PlotHelpers;
      const audio = plotCtx.audio;

      // ---- ROOM 1: SFO CHECK-IN HALL ----
      if (hs.id === 'checkin_board') {
        plotCtx.startDialogue(D.opening);
        return;
      }

      if (hs.id === 'checkin_bunny') {
        if (!plot.bunnyRescued) {
          plot.bunnyRescued = true;
          plot.bunnyPeeking = false;
          plot.pendingOpenTagMinigame = true;
          if (audio && typeof audio.playPickup === 'function') audio.playPickup();
          plotCtx.spawnPickupParticles(588, 434, ['#ff9ec4', '#ffe382', '#ffffff']);
          plotCtx.syncHud();
          plotCtx.startDialogue(D.bunnyRescued, function () {
            if (plot.pendingOpenTagMinigame && !plot.checkedIn) {
              openLuggageMinigameFlow(plotCtx);
            }
          });
        }
        return;
      }

      if (hs.id === 'checkin_luggage' || hs.id === 'checkin_counter') {
        if (plot.checkedIn) {
          plotCtx.startDialogue(D.checkinDone);
          return;
        }
        if (!plot.bunnyPeeking && !plot.bunnyRescued) {
          plot.bunnyPeeking = true;
          if (audio && typeof audio.playSfx === 'function') audio.playSfx('boingJump');
          plotCtx.spawnPickupParticles(588, 434, ['#ff9ec4', '#ffe382', '#ffffff']);
          plotCtx.syncHud();
          plotCtx.startDialogue(D.bunnyPeek);
          return;
        }
        if (plot.bunnyPeeking && !plot.bunnyRescued) {
          // Kid tapped luggage again while bunny is peeking — rescue it seamlessly!
          plot.bunnyRescued = true;
          plot.bunnyPeeking = false;
          plot.pendingOpenTagMinigame = true;
          if (audio && typeof audio.playPickup === 'function') audio.playPickup();
          plotCtx.spawnPickupParticles(588, 434, ['#ff9ec4', '#ffe382', '#ffffff']);
          plotCtx.syncHud();
          plotCtx.startDialogue(D.bunnyRescued, function () {
            if (plot.pendingOpenTagMinigame && !plot.checkedIn) {
              openLuggageMinigameFlow(plotCtx);
            }
          });
          return;
        }
        // Bunny already rescued -> open Luggage Tag Sticker Minigame!
        openLuggageMinigameFlow(plotCtx);
        return;
      }

      if (hs.id === 'checkin_agent') {
        const agent = state.characters && state.characters.airportAgent;
        if (agent && tryTriggerAirportSkinTalk(plotCtx, 'airportAgent', { targetX: agent.x, targetY: 578 })) {
          return;
        }
        if (!plot.checkedIn) {
          if (!plot.bunnyRescued && !plot.bunnyPeeking) {
            plot.bunnyPeeking = true;
            if (audio && typeof audio.playSfx === 'function') audio.playSfx('boingJump');
            plotCtx.spawnPickupParticles(588, 434, ['#ff9ec4', '#ffe382', '#ffffff']);
            plotCtx.syncHud();
            plotCtx.startDialogue(D.bunnyPeek);
          } else if (plot.bunnyRescued) {
            openLuggageMinigameFlow(plotCtx);
          } else {
            plotCtx.startDialogue(D.bunnyPeek);
          }
          return;
        }
        plotCtx.startDialogue(D.checkinDone);
        return;
      }

      // ---- ROOM 2: SFO SECURITY CHECKPOINT ----
      if (hs.id === 'security_conveyor') {
        openSecurityMinigameFlow(plotCtx);
        return;
      }

      if (hs.id === 'security_officer') {
        const off = state.characters && state.characters.securityOfficer;
        if (off && tryTriggerAirportSkinTalk(plotCtx, 'securityOfficer', { targetX: off.x })) {
          return;
        }
        if (!plot.securityScanned) {
          openSecurityMinigameFlow(plotCtx);
          return;
        }
        plotCtx.startDialogue(plot.archPassed ? D.archPass : D.securityDone);
        return;
      }

      if (hs.id === 'security_arch') {
        if (!plot.securityScanned) {
          plotCtx.remindMainTask();
          return;
        }
        if (plot.archPassed) {
          plotCtx.startDialogue(D.archPass);
          return;
        }
        if (plot.archAnimating) return;
        PH.freezeLydia(state, 1);
        plot.archAnimating = true;
        plot.archStage = 'dadWalkToArch';
        plot.archTimer = 0;
        plot.archLampState = 'idle';
        return;
      }

      // ---- ROOM 3: SFO INTERNATIONAL GATE HALL ----
      if (hs.id === 'gate_window_plane') {
        plot.climbingPlaneProgress = 0.01;
        plot.tugBoostTimer = 3.2;
        plot.tugPhaseOffset = (plot.tugPhaseOffset || 0) + 45;
        if (audio && typeof audio.playSfx === 'function') {
          audio.playSfx('scooterGlide');
        }
        plotCtx.spawnPickupParticles(520, 235, ['#6fe0f2', '#ffe382', '#ffffff']);
        plotCtx.startDialogue(D.windowPlane);
        return;
      }

      if (hs.id === 'gate_water_fountain') {
        plot.waterFilled = true;
        plot.waterFillTimer = 1.45;
        if (audio && typeof audio.playSfx === 'function') {
          audio.playSfx('milkSip');
        } else if (audio && typeof audio.playPickup === 'function') {
          audio.playPickup();
        }
        plotCtx.spawnPickupParticles(256, 482, ['#5ec3f2', '#b8f2ff', '#ffe382', '#ffffff']);
        plotCtx.syncHud();
        plotCtx.startDialogue(D.fillWater);
        return;
      }

      if (hs.id === 'gate_g6' || hs.id === 'gate_g7') {
        if (audio && typeof audio.playHint === 'function') audio.playHint();
        plotCtx.spawnPickupParticles(912, 405, ['#ffe382', '#ffd54f', '#ffffff']);
        plotCtx.startDialogue(D.wrongGate);
        return;
      }

      if (hs.id === 'gate_g8') {
        if (!plot.waterFilled) {
          plotCtx.startDialogue(D.needWater);
          return;
        }
        if (plot.boardingAnim) return;
        PH.freezeLydia(state, 1);
        plot.g8ScanGreen = true;
        plot.boardingAnim = true;
        plot.boardingStage = 'dialogue';
        plot.boardingTimer = 0;
        if (audio) {
          if (typeof audio.playSfx === 'function') audio.playSfx('gemPlace');
          else if (typeof audio.playPickup === 'function') audio.playPickup();
        }
        plotCtx.spawnPickupParticles(906, 462, ['#44db7c', '#ffe382', '#6fe0f2', '#ffffff']);
        plotCtx.syncHud();
        plotCtx.startDialogue(D.boardSuccess, function () {
          if (plot.boardingAnim && plot.boardingStage === 'dialogue') {
            plot.boardingStage = 'walkJetbridge';
            plot.boardingTimer = 0;
            if (audio && typeof audio.playSfx === 'function') {
              audio.playSfx('scooterGlide');
            }
          }
        }, { locked: true });
        return;
      }

      if (hs.id === 'gate_agent') {
        const agent = state.characters && state.characters.airportAgent;
        if (agent && tryTriggerAirportSkinTalk(plotCtx, 'airportAgent', { targetX: agent.x })) {
          return;
        }
        plotCtx.startDialogue(plot.waterFilled ? D.wrongGate : D.needWater);
        return;
      }

      // ---- FAMILY NPC CHATS (Mom & Dad across all 3 rooms, alternating with Skin Magic!) ----
      if (hs.id === 'checkin_mom' || hs.id === 'security_mom' || hs.id === 'gate_mom') {
        const mom = state.characters && state.characters.mom;
        if (mom && tryTriggerAirportSkinTalk(plotCtx, 'mom', { targetX: mom.x })) {
          return;
        }
        if (state.currentRoom === 'sfo_gate' && !plot.waterFilled) {
          plotCtx.startDialogue(D.needWater);
        } else {
          plotCtx.startDialogue([D.opening[0]]);
        }
        return;
      }

      if (hs.id === 'checkin_dad' || hs.id === 'security_dad' || hs.id === 'gate_dad') {
        const dad = state.characters && state.characters.dad;
        if (dad && tryTriggerAirportSkinTalk(plotCtx, 'dad', { targetX: dad.x })) {
          return;
        }
        plotCtx.startDialogue(D.dadChat);
      }
    }
  };

  window.LydiaGame.Content.Level7Airport = Level7Airport;
})();
