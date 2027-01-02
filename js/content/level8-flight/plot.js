(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  function getL8D() {
    return window.LydiaGame.Content.Level8FlightDialogues;
  }

  function getMG() {
    return window.LydiaGame.Content.Level8FlightMinigames;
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
    const L1D = window.LydiaGame.Content.Level1Dialogues;
    const L2D = window.LydiaGame.Content.Level2Dialogues;
    const state = plotCtx.state;
    const dad = state.characters && state.characters.dad;
    if (!PH || !L1D || !L2D || !dad) return false;
    return PH.tryStartSkinMagicEgg(plotCtx, {
      charId: 'dad',
      targetX: dad.x,
      size: 'adult',
      linesBySkin: {
        classic: L1D.classicBombUncle,
        wizard: L1D.wizardAnimalById,
        rapunzel: L2D.rapunzelHairBySpeaker && L2D.rapunzelHairBySpeaker.dad,
        elsa: L2D.elsaFreezeBySpeaker && L2D.elsaFreezeBySpeaker.dad,
        rainbow: L2D.rainbowXrayBySpeaker && L2D.rainbowXrayBySpeaker.dad,
        aurora: L2D.auroraSleepBySpeaker && L2D.auroraSleepBySpeaker.dad
      }
    });
  }

  function tryTriggerAttendantSkinTalk(plotCtx) {
    const PH = window.LydiaGame.Content.PlotHelpers;
    const L1D = window.LydiaGame.Content.Level1Dialogues;
    const L8D = getL8D();
    const state = plotCtx.state;
    const att = state.characters && state.characters.flightAttendant;
    const magicMap = L8D && L8D.skinMagicBySpeaker && L8D.skinMagicBySpeaker.flightAttendant;
    if (!PH || !att || !magicMap) return false;
    return PH.tryStartSkinMagicEgg(plotCtx, {
      charId: 'flightAttendant',
      targetX: att.x,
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

  function enterBeijingBaggageHall(plotCtx) {
    const state = plotCtx.state;
    const plot = state.plot;
    if (!plot || plot.baggageArrived) return;
    plot.baggageArrived = true;
    plot.pendingBeijingArrival = false;
    plot.beijingFadeActive = false;
    plot.beijingFadeTimer = 0;

    // Preserve single-location character invariant via moveCharacter!
    plotCtx.moveCharacter('mom', 'beijing_baggage', { x: 205, faceDir: 1, pose: 'happy' });
    plotCtx.moveCharacter('dad', 'beijing_baggage', { x: 385, faceDir: 1, pose: 'wave' });
    plotCtx.moveCharacter('flightAttendant', null);

    state.currentRoom = 'beijing_baggage';
    if (state.visitedRooms) state.visitedRooms.beijing_baggage = true;
    state.lydia.x = 285;
    state.lydia.targetX = 285;
    state.lydia.faceDir = 1;
    state.lydia.animState = 'idle';
    state.lydia.pendingAction = null;
    state.hoveredHotspotId = null;
    if (window.LydiaGame.Skeleton && typeof window.LydiaGame.Skeleton.resetPoseStore === 'function') {
      window.LydiaGame.Skeleton.resetPoseStore(state);
    }
    plotCtx.setFadeAlpha(0);
    plotCtx.syncHud();

    const D = getL8D().dialogues;
    plotCtx.startDialogue(D.baggageArrive);
  }

  function beginSunriseAndBeijingTransition(plotCtx) {
    const state = plotCtx.state;
    const plot = state.plot;
    if (!plot || plot.napDone) return;
    plot.napAnimating = false;
    plot.napDone = true;
    plot.flightPhase = 'sunrise';
    plot.routeProgress = 0.98;
    plot.pendingBeijingArrival = true;
    if (state.lydia) {
      state.lydia.animState = 'happy';
    }
    if (state.characters) {
      if (state.characters.mom) state.characters.mom.pose = 'happy';
      if (state.characters.dad) state.characters.dad.pose = 'happy';
    }
    if (plotCtx.audio && typeof plotCtx.audio.playPickup === 'function') {
      plotCtx.audio.playPickup();
    }
    plotCtx.spawnPickupParticles(515, 226, ['#ffe382', '#ffb878', '#fff5cc', '#ffffff']);
    plotCtx.syncHud();

    const D = getL8D().dialogues;
    plotCtx.startDialogue(D.sunriseArrive, function () {
      if (plot.pendingBeijingArrival && !plot.beijingFadeActive && !plot.baggageArrived) {
        plot.beijingFadeActive = true;
        plot.beijingFadeTimer = 0;
        if (plotCtx.audio && typeof plotCtx.audio.playDoor === 'function') {
          plotCtx.audio.playDoor();
        }
      }
    });
  }

  function serveCabinMeal(plotCtx) {
    const state = plotCtx.state;
    const plot = state.plot;
    const D = getL8D().dialogues;
    const PH = window.LydiaGame.Content.PlotHelpers;
    const audio = plotCtx.audio;

    plot.mealServed = true;
    plot.mealDone = true;
    plot.routeProgress = Math.max(plot.routeProgress || 0.25, 0.36);
    if (state.characters) {
      if (state.characters.flightAttendant) state.characters.flightAttendant.pose = 'happy';
      if (state.characters.mom) state.characters.mom.pose = 'sit';
      if (state.characters.dad) state.characters.dad.pose = 'sit';
    }
    PH.markNormalTalkIfFirst(state, 'flightAttendant');
    if (audio) {
      if (typeof audio.playSfx === 'function') {
        audio.playSfx('yum');
      } else if (typeof audio.playPickup === 'function') {
        audio.playPickup();
      }
    }
    plotCtx.spawnPickupParticles(446, 474, ['#ffe382', '#ff9ec4', '#ffb86c', '#ffffff']);
    plotCtx.spawnPickupParticles(564, 512, ['#ffe382', '#9be2f5', '#ffffff']);
    plotCtx.syncHud();
    plotCtx.startDialogue(D.mealEnjoy);
  }

  window.LydiaGame.Content.Level8Flight = {
    id: 8,
    allowPointerDuringDialogue: true,
    meta: {
      numLabel: '第八关',
      title: '✈️ 飞向北京',
      desc: '暑期坐大飞机从旧金山飞向北京！和爸爸妈妈并排坐好系上安全带、吃美味飞机餐、看跨太平洋航线地图、盖毛毯星空小睡，平安抵达北京机场找行李！',
      cardClass: 'level-card-l8'
    },
    initialRoom: 'cabin_flight',
    initialSpawnX: 508,
    get rooms() {
      return window.LydiaGame.Content.Level8FlightRooms.rooms;
    },
    get roomMapOrder() {
      return window.LydiaGame.Content.Level8FlightRooms.roomMapOrder;
    },
    createPlotState: function () {
      return {
        flightPhase: 'boarding', // 'boarding' | 'takeoff' | 'cruise' | 'night' | 'sunrise'
        skyTakeoffMix: 0,
        skyCruiseMix: 0,
        nightMix: 0,
        sunriseMix: 0,
        seatbeltDone: false,
        takeoffAnimating: false,
        takeoffTimer: 0,
        takeoffProgress: 0,
        mealCartReady: false,
        cartWalkingIn: false,
        mealServed: false,
        mealDone: false,
        routeMapDone: false,
        routeProgress: 0.08,
        napAnimating: false,
        napTimer: 0,
        napDone: false,
        pendingBeijingArrival: false,
        beijingFadeActive: false,
        beijingFadeTimer: 0,
        baggageArrived: false,
        baggageDone: false,
        pendingLevelFinish: false,
        skinEgg: null,
        rapunzelEgg: null
      };
    },
    createInitialCharacters: function () {
      return {
        mom: { room: 'cabin_flight', x: 618, faceDir: -1, pose: 'sit', walking: false, walkPhase: 0 },
        dad: { room: 'cabin_flight', x: 742, faceDir: -1, pose: 'sit', walking: false, walkPhase: 0 },
        flightAttendant: { room: 'cabin_flight', x: 1265, faceDir: -1, pose: 'pushCart', walking: false, walkPhase: 0 }
      };
    },
    getNpcLocations: function (state) {
      const chars = (state && state.characters) || {};
      const out = {};
      Object.keys(chars).forEach(function (id) {
        out[id] = chars[id] ? chars[id].room : null;
      });
      return out;
    },
    getMainTask: function (state) {
      const p = (state && state.plot) || {};
      const R = getL8D().taskReminders;
      if (state && state.currentRoom === 'beijing_baggage') {
        return { id: 'l8_baggage', label: '找飞机熊猫蓝色行李箱', reminder: R.l8_baggage };
      }
      if (!p.seatbeltDone) {
        return { id: 'l8_seatbelt', label: '系好飞机安全带', reminder: R.l8_seatbelt };
      }
      if (!p.mealDone) {
        return { id: 'l8_meal', label: '吃美味飞机餐', reminder: R.l8_meal };
      }
      if (!p.routeMapDone) {
        return { id: 'l8_map', label: '看跨太平洋航线', reminder: R.l8_map };
      }
      return { id: 'l8_nap', label: '盖毛毯星空小睡', reminder: R.l8_nap };
    },
    getTaskReminder: function (state) {
      const task = this.getMainTask(state);
      return task ? task.reminder : null;
    },
    getCompletionConfig: function () {
      return {
        title: '平安抵达北京！准备坐复兴号回吉林咯！',
        nextLevelId: 9
      };
    },
    getTimeOfDay: function (state) {
      const p = state && state.plot;
      if (state && state.currentRoom === 'beijing_baggage') return 'morning';
      if (p && p.flightPhase === 'night') return 'night';
      if (p && p.flightPhase === 'sunrise') return 'sunset';
      return 'morning';
    },
    getBgmTheme: function () {
      return 'sky_flight';
    },
    getInitialVoiceIds: function () {
      return ['l8FlOpen1', 'l8FlOpen2', 'l8FlMgBeltStart'];
    },
    getAllVoiceIds: function () {
      const Meta = window.LydiaGame.Content.CharactersMeta;
      const L1D = window.LydiaGame.Content.Level1Dialogues;
      const L2D = window.LydiaGame.Content.Level2Dialogues;
      return Meta && typeof Meta.collectVoiceIds === 'function'
        ? Meta.collectVoiceIds([
            getL8D(),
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
      window.LydiaGame.Scenes.Level8Flight.render(ctx, state, t);
    },
    renderHero: function (ctx, state, t) {
      // Inside cabin_flight, Lydia is drawn seated directly inside her 3-seat row depth stack!
      if (state && state.currentRoom === 'cabin_flight') {
        return;
      }
      window.LydiaGame.Art.Characters.drawLydia(ctx, state, t, {});
    },
    renderForeground: function (ctx, state, t) {
      if (window.LydiaGame.Scenes.Level8Flight && typeof window.LydiaGame.Scenes.Level8Flight.renderForeground === 'function') {
        window.LydiaGame.Scenes.Level8Flight.renderForeground(ctx, state, t);
      }
    },
    isInputBlocked: function (state) {
      const p = state && state.plot;
      return Boolean(
        (p && (p.takeoffAnimating || p.cartWalkingIn || p.napAnimating || p.beijingFadeActive)) ||
        window.LydiaGame.Content.PlotHelpers.hasActiveSkinEgg(state)
      );
    },
    onStart: function (plotCtx) {
      const MG = getMG();
      if (MG && typeof MG.close === 'function') {
        MG.close(false);
      }
      if (plotCtx.state && plotCtx.state.lydia) {
        plotCtx.state.lydia.x = 508;
        plotCtx.state.lydia.targetX = 508;
        plotCtx.state.lydia.faceDir = -1;
      }
      const D = getL8D().dialogues;
      plotCtx.startDialogue(D.opening);
    },
    onEnterRoom: function (plotCtx, roomId, stage) {
      if (stage !== 'ready') return;
      if (roomId === 'beijing_baggage' && !plotCtx.state.plot.baggageArrived) {
        plotCtx.state.plot.baggageArrived = true;
        plotCtx.syncHud();
        plotCtx.startDialogue(getL8D().dialogues.baggageArrive);
      }
    },
    onUpdate: function (plotCtx, dt) {
      const state = plotCtx.state;
      const plot = state.plot;
      const PH = window.LydiaGame.Content.PlotHelpers;
      const Dialogue = window.LydiaGame.Dialogue;
      const dActive = Dialogue ? Dialogue.isActive(state) : false;

      // Smooth continuous sky & cabin ambient lighting interpolation (zero jarring snaps!)
      const ph = plot.flightPhase || 'boarding';
      const tgtTakeoff = ph === 'takeoff' ? 1 : 0;
      const tgtCruise = (ph === 'cruise' || ph === 'night' || ph === 'sunrise') ? 1 : 0;
      const tgtNight = ph === 'night' ? 1 : 0;
      const tgtSunrise = ph === 'sunrise' ? 1 : 0;
      const fadeRate = Math.min(1, dt * 0.85);
      plot.skyTakeoffMix = (plot.skyTakeoffMix || 0) + (tgtTakeoff - (plot.skyTakeoffMix || 0)) * fadeRate;
      plot.skyCruiseMix = (plot.skyCruiseMix || 0) + (tgtCruise - (plot.skyCruiseMix || 0)) * fadeRate;
      plot.nightMix = (plot.nightMix || 0) + (tgtNight - (plot.nightMix || 0)) * fadeRate;
      plot.sunriseMix = (plot.sunriseMix || 0) + (tgtSunrise - (plot.sunriseMix || 0)) * fadeRate;

      // Keep Lydia anchored comfortably in her window seat while inside cabin_flight
      if (state.currentRoom === 'cabin_flight' && state.lydia) {
        state.lydia.x = 508;
        state.lydia.targetX = 508;
        state.lydia.faceDir = -1;
      }

      if (PH.stepSkinMagicEgg(plotCtx, dt)) {
        return true;
      }

      // Dramatic joyful Takeoff sequence (climbs above SF Bay & Golden Gate Bridge into blue sky!)
      if (plot.takeoffAnimating) {
        plot.takeoffTimer += dt;
        const dur = 3.2;
        plot.takeoffProgress = Math.min(1, plot.takeoffTimer / dur);
        plot.routeProgress = 0.08 + plot.takeoffProgress * 0.22;
        state.lydia.animState = 'happy';
        // Wait for takeoff climb AND takeoff dialogue to finish before Flight Attendant rolls in meal cart!
        if (plot.takeoffTimer >= dur && (!dActive || plot.takeoffTimer >= 14.0)) {
          plot.takeoffAnimating = false;
          plot.flightPhase = 'cruise';
          plot.mealCartReady = true;
          plot.cartWalkingIn = true;
          state.lydia.animState = 'idle';
          const att = state.characters && state.characters.flightAttendant;
          if (att) {
            att.x = 1265;
            att.faceDir = -1;
            att.walking = true;
            att.pose = 'pushCart';
          }
          plotCtx.spawnPickupParticles(438, 250, ['#ffe382', '#8fd3fa', '#ffffff']);
          plotCtx.syncHud();
        }
        return true;
      }

      // Flight Attendant visibly walking forward along the aisle pushing the metallic meal cart!
      if (plot.cartWalkingIn) {
        const att = state.characters && state.characters.flightAttendant;
        if (att) {
          att.faceDir = -1;
          att.walking = true;
          att.pose = 'pushCart';
          att.walkPhase = (att.walkPhase || 0) + dt * 7.8;
          att.x = Math.max(1042, att.x - 148 * dt);
          if (att.x <= 1042.5) {
            att.x = 1042;
            att.walking = false;
            att.pose = 'serve';
            plot.cartWalkingIn = false;
            plotCtx.spawnPickupParticles(952, 512, ['#ffe382', '#ff9ec4', '#ffffff']);
            plotCtx.syncHud();
            plotCtx.startDialogue(getL8D().dialogues.attendantMealArrive);
          }
        } else {
          plot.cartWalkingIn = false;
        }
        return true;
      }

      // Dreamy Starry Night Nap -> Smooth Golden Summer Sunrise over Beijing!
      if (plot.napAnimating) {
        plot.napTimer += dt;
        if (plot.napTimer >= 3.2 && !dActive) {
          beginSunriseAndBeijingTransition(plotCtx);
        } else if (plot.napTimer >= 18.0) {
          beginSunriseAndBeijingTransition(plotCtx);
        }
        return true;
      }

      // Smooth fade transition from Golden Sunrise Cabin into Beijing Arrival Baggage Hall!
      if (plot.beijingFadeActive) {
        plot.beijingFadeTimer += dt;
        plotCtx.setFadeAlpha(Math.min(1, plot.beijingFadeTimer / 0.72));
        if (plot.beijingFadeTimer >= 0.78) {
          enterBeijingBaggageHall(plotCtx);
        }
        return true;
      }

      // Self-healing guard: wait for sunrise dialogue AND sunrise lighting crossfade before entering Beijing hall!
      if (plot.pendingBeijingArrival && !dActive && !plot.beijingFadeActive && !plot.baggageArrived) {
        plot.beijingFadeActive = true;
        plot.beijingFadeTimer = 0;
        if (plotCtx.audio && typeof plotCtx.audio.playDoor === 'function') {
          plotCtx.audio.playDoor();
        }
        return true;
      }

      // Self-healing guard: if baggage celebration dialogue finished/dismissed, complete Level 8!
      if (plot.pendingLevelFinish && !dActive) {
        plot.pendingLevelFinish = false;
        plotCtx.finishLevel();
        return true;
      }

      return false;
    },
    onHotspotAction: function (plotCtx, hs) {
      const state = plotCtx.state;
      const plot = state.plot;
      const D = getL8D().dialogues;
      const PH = window.LydiaGame.Content.PlotHelpers;
      const MG = getMG();
      const audio = plotCtx.audio;

      // ---- ROOM 1: AIRPLANE CABIN ----
      if (hs.id === 'lydia_seat') {
        if (!plot.seatbeltDone) {
          const onBeltWon = function () {
            plot.seatbeltDone = true;
            plot.flightPhase = 'takeoff';
            plot.takeoffAnimating = true;
            plot.takeoffTimer = 0;
            plot.takeoffProgress = 0;
            if (state.characters) {
              if (state.characters.mom) state.characters.mom.pose = 'sit';
              if (state.characters.dad) state.characters.dad.pose = 'sit';
            }
            if (audio) {
              if (typeof audio.playCarStart === 'function') {
                audio.playCarStart();
              } else if (typeof audio.playPickup === 'function') {
                audio.playPickup();
              }
            }
            plotCtx.spawnPickupParticles(508, 490, ['#ffe382', '#73ccf8', '#ff9ec4', '#ffffff']);
            plotCtx.syncHud();
            plotCtx.startDialogue(D.seatbeltDone);
          };
          if (MG && typeof MG.openSeatbeltMinigame === 'function') {
            PH.freezeLydia(state, -1);
            MG.openSeatbeltMinigame({ audio: audio, onComplete: onBeltWon });
          } else {
            onBeltWon();
          }
          return;
        }
        plotCtx.remindMainTask();
        return;
      }

      if (hs.id === 'meal_cart') {
        if (!plot.mealCartReady || plot.cartWalkingIn) {
          plotCtx.remindMainTask();
          return;
        }
        if (!plot.mealDone) {
          serveCabinMeal(plotCtx);
          return;
        }
        plotCtx.startDialogue(D.mealEnjoy);
        return;
      }

      if (hs.id === 'flight_attendant') {
        if (plot.mealCartReady && !plot.cartWalkingIn && !plot.mealDone) {
          serveCabinMeal(plotCtx);
          return;
        }
        if (tryTriggerAttendantSkinTalk(plotCtx)) return;
        plotCtx.startDialogue(D.attendantChat);
        return;
      }

      if (hs.id === 'route_map') {
        if (!plot.mealDone) {
          plotCtx.remindMainTask();
          return;
        }
        const onRouteDone = function () {
          const firstTime = !plot.routeMapDone;
          plot.routeMapDone = true;
          plot.routeProgress = 0.84;
          plotCtx.spawnPickupParticles(350, 460, ['#ffe382', '#73ccf8', '#ffffff']);
          plotCtx.syncHud();
          if (firstTime) {
            plotCtx.startDialogue([D.routeMapView[1]]);
          }
        };
        if (MG && typeof MG.openRouteMapMinigame === 'function') {
          PH.freezeLydia(state, -1);
          MG.openRouteMapMinigame({ audio: audio, onComplete: onRouteDone });
        } else {
          onRouteDone();
        }
        return;
      }

      if (hs.id === 'cozy_blanket') {
        if (!plot.routeMapDone) {
          plotCtx.remindMainTask();
          return;
        }
        if (!plot.napDone && !plot.napAnimating) {
          PH.freezeLydia(state, -1);
          plot.flightPhase = 'night';
          plot.napAnimating = true;
          plot.napTimer = 0;
          if (audio) {
            if (typeof audio.playSfx === 'function') {
              audio.playSfx('lullabyChime');
            } else if (typeof audio.playHint === 'function') {
              audio.playHint();
            }
          }
          plotCtx.spawnPickupParticles(508, 470, ['#ffbfd8', '#fff5b8', '#d9b3ff', '#ffffff']);
          plotCtx.syncHud();
          plotCtx.startDialogue(D.nightNap);
          return;
        }
        return;
      }

      if (hs.id === 'mom_cabin' || hs.id === 'mom_baggage') {
        if (tryTriggerMomSkinTalk(plotCtx)) return;
        plotCtx.startDialogue(D.momCabinChat);
        return;
      }

      if (hs.id === 'dad_cabin' || hs.id === 'dad_baggage') {
        if (tryTriggerDadSkinTalk(plotCtx)) return;
        plotCtx.startDialogue(D.dadCabinChat);
        return;
      }

      // ---- ROOM 2: BEIJING BAGGAGE HALL ----
      if (hs.id === 'baggage_carousel') {
        if (plot.baggageDone) return;
        const onBagWon = function () {
          plot.baggageDone = true;
          plot.pendingLevelFinish = true;
          if (state.characters) {
            if (state.characters.mom) state.characters.mom.pose = 'happy';
            if (state.characters.dad) state.characters.dad.pose = 'happy';
          }
          if (state.lydia) {
            state.lydia.animState = 'happy';
          }
          plotCtx.spawnPickupParticles(455, 560, ['#ffe382', '#ff9ec4', '#6fe0f2', '#ffffff']);
          plotCtx.spawnPickupParticles(792, 502, ['#ffe382', '#ff9ec4', '#ffffff']);
          plotCtx.syncHud();
          plotCtx.startDialogue(D.baggageFound, function () {
            if (plot.pendingLevelFinish) {
              plot.pendingLevelFinish = false;
              plotCtx.finishLevel();
            }
          }, { locked: true });
        };
        if (MG && typeof MG.openBaggageCarouselMinigame === 'function') {
          PH.freezeLydia(state, 1);
          MG.openBaggageCarouselMinigame({ audio: audio, onComplete: onBagWon });
        } else {
          onBagWon();
        }
      }
    }
  };
})();
