(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  function getL6D() {
    return window.LydiaGame.Content.Level6ParkDialogues;
  }

  function tryTriggerParkSkinTalk(plotCtx, charId, opts) {
    const PH = window.LydiaGame.Content.PlotHelpers;
    const L1D = window.LydiaGame.Content.Level1Dialogues;
    const L6D = getL6D();
    const o = opts || {};
    const magicMap = L6D && L6D.skinMagicBySpeaker && L6D.skinMagicBySpeaker[charId];
    if (!PH || !magicMap) return false;
    const isChild = charId === 'fanfan' || charId === 'linlin' || charId === 'miso';
    return PH.tryStartSkinMagicEgg(plotCtx, {
      charId: charId,
      targetX: o.targetX,
      targetY: o.targetY,
      size: o.size || (isChild ? 'child' : 'adult'),
      linesBySkin: {
        classic: L1D && L1D.classicBombUncle,
        wizard: L1D && L1D.wizardAnimalById,
        rapunzel: magicMap.rapunzel,
        elsa: magicMap.elsa,
        rainbow: magicMap.rainbow,
        aurora: magicMap.aurora
      },
      onDone: o.onDone || null
    });
  }

  function tryTriggerMomBedroomSkinTalk(plotCtx) {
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

  function syncDynamicParkHotspots(state) {
    if (!state || state.currentRoom !== 'space_park') return;
    const Rooms = window.LydiaGame.Content.Level6ParkRooms;
    const room = Rooms && Rooms.rooms && Rooms.rooms.space_park;
    if (!room || !room.hotspots) return;
    const chars = state.characters || {};
    for (let i = 0; i < room.hotspots.length; i++) {
      const hs = room.hotspots[i];
      if (hs.id === 'park_miso' && chars.miso) {
        const mx = chars.miso.x;
        hs.rect.x = Math.round(mx - 74);
        hs.rect.y = 462;
        hs.rect.w = 148;
        hs.rect.h = 140;
        hs.walkTargetX = Math.max(165, Math.min(1130, Math.round(mx + (state.lydia.x <= mx ? -102 : 102))));
        hs.faceDir = state.lydia.x <= mx ? 1 : -1;
      } else if (hs.id === 'park_miso_owner' && chars.misoOwner) {
        const ox = chars.misoOwner.x;
        hs.rect.x = Math.round(ox - 48);
        hs.rect.y = 310;
        hs.walkTargetX = Math.max(165, Math.min(1130, Math.round(ox + (state.lydia.x <= ox ? -96 : 96))));
        hs.faceDir = state.lydia.x <= ox ? 1 : -1;
      } else if (hs.id === 'park_fanfan' && chars.fanfan) {
        const fx = chars.fanfan.x;
        hs.rect.x = Math.round(fx - 46);
        hs.rect.y = 392;
        hs.walkTargetX = Math.max(165, Math.min(1130, Math.round(fx + (state.lydia.x <= fx ? -82 : 82))));
        hs.faceDir = state.lydia.x <= fx ? 1 : -1;
      } else if (hs.id === 'park_linlin' && chars.linlin) {
        const lx = chars.linlin.x;
        hs.rect.x = Math.round(lx - 46);
        hs.rect.y = 392;
        hs.walkTargetX = Math.max(165, Math.min(1130, Math.round(lx + (state.lydia.x <= lx ? -82 : 82))));
        hs.faceDir = state.lydia.x <= lx ? 1 : -1;
      }
    }
  }

  function stepMisoStroll(state, dt) {
    if (!state || state.currentRoom !== 'space_park') return;
    const plot = state.plot;
    const chars = state.characters;
    if (!plot || !chars || !chars.misoOwner || !chars.miso) return;

    const owner = chars.misoOwner;
    const miso = chars.miso;
    const PH = window.LydiaGame.Content.PlotHelpers;
    const egg = PH && PH.getActiveSkinEgg(state);
    const eggOnDuo = Boolean(egg && (egg.charId === 'miso' || egg.charId === 'misoOwner'));

    const Dialogue = window.LydiaGame.Dialogue;
    const dActive = Dialogue ? Dialogue.isActive(state) : false;
    const curSpeaker = dActive && state.dialogue ? state.dialogue.speaker : null;
    const duoTalking = curSpeaker === 'miso' || curSpeaker === 'misoOwner';
    const pendingId = state.lydia && state.lydia.pendingAction && state.lydia.pendingAction.id;
    const lydiaApproachingDuo = pendingId === 'park_miso' || pendingId === 'park_miso_owner';

    if (plot.misoPausedTimer > 0) {
      plot.misoPausedTimer = Math.max(0, plot.misoPausedTimer - dt);
    }

    // Off-screen cooldown between leisurely walks through the park!
    if (plot.misoOffscreen) {
      if (plot.scooterRidingHome || plot.goodbyeActive) {
        // Return warmly on the right side to wave goodbye when Lydia heads home!
        plot.misoOffscreen = false;
        plot.misoOffscreenTimer = 0;
        owner.x = 1046;
        miso.x = 908;
        owner.faceDir = -1;
        miso.faceDir = -1;
        owner.walking = false;
        miso.walking = false;
        owner.pose = 'wave';
        return;
      }
      plot.misoOffscreenTimer = Math.max(0, (plot.misoOffscreenTimer || 0) - dt);
      if (plot.misoOffscreenTimer <= 0) {
        plot.misoOffscreen = false;
        const nextDir = -(plot.misoPatrolDir || -1);
        plot.misoPatrolDir = nextDir;
        if (nextDir > 0) {
          // Enter from far-left edge strolling right
          owner.x = -168;
          miso.x = -30;
        } else {
          // Enter from far-right edge strolling left
          owner.x = 1448;
          miso.x = 1310;
        }
        owner.faceDir = nextDir;
        miso.faceDir = nextDir;
        owner.walking = true;
        miso.walking = true;
      }
      return;
    }

    const shouldPause = Boolean(
      eggOnDuo ||
      duoTalking ||
      lydiaApproachingDuo ||
      plot.misoPausedTimer > 0 ||
      plot.scooterRidingHome ||
      plot.goodbyeActive
    );

    if (shouldPause) {
      owner.walking = false;
      miso.walking = false;
      if (plot.scooterRidingHome || plot.goodbyeActive) {
        owner.pose = 'wave';
        owner.faceDir = state.lydia.x < owner.x ? -1 : 1;
        miso.faceDir = state.lydia.x < miso.x ? -1 : 1;
      } else if (duoTalking || lydiaApproachingDuo || eggOnDuo) {
        owner.pose = 'idle';
        owner.faceDir = state.lydia.x < owner.x ? -1 : 1;
        miso.faceDir = state.lydia.x < miso.x ? -1 : 1;
      }
      return;
    }

    owner.pose = 'idle';

    const dir = plot.misoPatrolDir || -1;
    const speed = 56;
    owner.faceDir = dir;
    owner.walking = true;
    owner.x += dir * speed * dt;
    owner.walkPhase = (owner.walkPhase || 0) + dt * 5.6;

    // Keep adult Labrador Miso trotting comfortably ~138px ahead of her owner on the leash!
    const desiredMisoX = owner.x + dir * 138;
    const dx = desiredMisoX - miso.x;
    if (Math.abs(dx) > 3) {
      const dogStep = Math.sign(dx) * Math.min(Math.abs(dx), 145 * dt);
      miso.x += dogStep;
      miso.faceDir = Math.abs(dx) > 12 ? Math.sign(dx) : dir;
      miso.walking = true;
      miso.walkPhase = (miso.walkPhase || 0) + dt * 7.8;
    } else {
      miso.x = desiredMisoX;
      miso.faceDir = dir;
      miso.walking = true;
      miso.walkPhase = (miso.walkPhase || 0) + dt * 7.4;
    }

    // Once both Owner & Miso walk completely out of the frame, rest off-screen before the next walk!
    if ((dir < 0 && owner.x <= -170) || (dir > 0 && owner.x >= 1450)) {
      plot.misoOffscreen = true;
      plot.misoOffscreenTimer = 7.5;
      owner.walking = false;
      miso.walking = false;
    }
  }

  function startHideSeekRound(plotCtx, roundNum) {
    const state = plotCtx.state;
    const plot = state.plot;
    plot.hideSeekRound = roundNum;
    plot.fanfanHiding = true;
    plot.linlinHiding = true;
    if (state.characters && state.characters.fanfan) {
      plotCtx.spawnPickupParticles(state.characters.fanfan.x, 510, ['#ffe382', '#9be2f5', '#ffffff']);
    }
    if (state.characters && state.characters.linlin) {
      plotCtx.spawnPickupParticles(state.characters.linlin.x, 510, ['#ffbfd8', '#ffe382', '#ffffff']);
    }
    if (plotCtx.audio && typeof plotCtx.audio.playPickup === 'function') {
      plotCtx.audio.playPickup();
    }
    plotCtx.syncHud();
  }

  function checkHideSeekRoundDone(plotCtx) {
    const state = plotCtx.state;
    const plot = state.plot;
    const D = getL6D().dialogues;
    if (plot.fanfanHiding || plot.linlinHiding) return false;

    if (plot.hideSeekRound === 1) {
      plot.hideSeekRound = 0;
      plot.round1Done = true;
      plot.pendingHideSeekNext = 'start_r2';
      plotCtx.syncHud();
      plotCtx.startDialogue(D.round1Complete, function () {
        if (plot.pendingHideSeekNext === 'start_r2') {
          plot.pendingHideSeekNext = null;
          startHideSeekRound(plotCtx, 2);
        }
      });
      return true;
    } else if (plot.hideSeekRound === 2) {
      plot.hideSeekRound = 0;
      plot.hideSeekDone = true;
      plot.gearsReady = true;
      plot.pendingHideSeekNext = null;
      if (state.characters) {
        if (state.characters.fanfan) {
          state.characters.fanfan.x = 768;
          state.characters.fanfan.faceDir = 1;
          state.characters.fanfan.pose = 'happy';
        }
        if (state.characters.linlin) {
          state.characters.linlin.x = 974;
          state.characters.linlin.faceDir = -1;
          state.characters.linlin.pose = 'happy';
        }
      }
      plotCtx.syncHud();
      plotCtx.startDialogue(D.round2Complete);
      return true;
    }
    return false;
  }

  /**
   * Reveals a hiding friend AFTER Lydia finishes her deduction line (or flushes
   * silently if the player immediately clicks the second friend's hiding spot).
   */
  function executePendingReveal(plotCtx, silent) {
    const state = plotCtx.state;
    const plot = state && state.plot;
    if (!plot || !plot.pendingReveal) return false;
    const cfg = plot.pendingReveal;
    plot.pendingReveal = null;

    plot[cfg.hiderKey] = false;
    const ch = state.characters && state.characters[cfg.charId];
    if (ch) {
      ch.x = cfg.landX;
      ch.faceDir = cfg.landFaceDir != null ? cfg.landFaceDir : (state.lydia.x < cfg.landX ? -1 : 1);
      ch.pose = 'happy';
    }
    plot[cfg.popTimerKey] = 0.52;

    if (plotCtx.audio) {
      if (typeof plotCtx.audio.playSfx === 'function') {
        plotCtx.audio.playSfx('boingJump');
      } else if (typeof plotCtx.audio.playPickup === 'function') {
        plotCtx.audio.playPickup();
      }
    }
    const colors = cfg.colors || ['#ffe382', '#9be2f5', '#ffffff'];
    plotCtx.spawnPickupParticles(cfg.fxX, cfg.fxY, colors);
    plotCtx.spawnPickupParticles(cfg.landX, 515, colors);
    plotCtx.syncHud();

    if (!silent && cfg.replyLine) {
      plotCtx.startDialogue([cfg.replyLine], function () {
        checkHideSeekRoundDone(plotCtx);
      });
    }
    return true;
  }

  /**
   * Starts a Hide & Seek discovery: Lydia delivers her deduction line FIRST while
   * the friend stays visibly hidden, then the friend pops out when Lydia finishes!
   */
  function startHideDiscovery(plotCtx, cfg) {
    const state = plotCtx.state;
    const plot = state && state.plot;
    if (!plot) return;
    if (plot.pendingReveal) {
      executePendingReveal(plotCtx, true);
    }
    plot.pendingReveal = cfg;
    plotCtx.startDialogue([cfg.deductionLine], function () {
      executePendingReveal(plotCtx, false);
    });
  }

  /**
   * Self-healing Hide & Seek progression guard: even if the player clicks another
   * hotspot/NPC mid-dialogue (cancelling an unlocked dialogue's onComplete), the
   * moment dialogue clears this guarantees any pending reveal or next stage ALWAYS advances!
   */
  function ensureHideSeekProgress(plotCtx) {
    const state = plotCtx.state;
    const plot = state && state.plot;
    if (!plot || state.currentRoom !== 'space_park' || plot.hideSeekDone) return;
    const Dialogue = window.LydiaGame.Dialogue;
    if (Dialogue && Dialogue.isActive(state)) return;

    if (plot.pendingReveal) {
      executePendingReveal(plotCtx, false);
      return;
    }
    if (plot.pendingHideSeekNext === 'start_r1') {
      plot.pendingHideSeekNext = null;
      startHideSeekRound(plotCtx, 1);
      return;
    }
    if (plot.pendingHideSeekNext === 'start_r2') {
      plot.pendingHideSeekNext = null;
      startHideSeekRound(plotCtx, 2);
      return;
    }
    if ((plot.hideSeekRound === 1 || plot.hideSeekRound === 2) && !plot.fanfanHiding && !plot.linlinHiding) {
      checkHideSeekRoundDone(plotCtx);
      return;
    }
    if (plot.friendsGreeted && plot.hideSeekRound === 0 && !plot.hideSeekDone) {
      startHideSeekRound(plotCtx, plot.round1Done ? 2 : 1);
    }
  }

  function evalSlidePoint(u) {
    // Follows the exact glossy sunlit deep-teal slide trough centerline from upper hood to exit lip!
    const t = Math.max(0, Math.min(1, u));
    const omt = 1 - t;
    const x0 = 422, y0 = 304;
    const x1 = 466, y1 = 388;
    const x2 = 568, y2 = 468;
    const x3 = 686, y3 = 536;
    const x = omt * omt * omt * x0 + 3 * omt * omt * t * x1 + 3 * omt * t * t * x2 + t * t * t * x3;
    const y = omt * omt * omt * y0 + 3 * omt * omt * t * y1 + 3 * omt * t * t * y2 + t * t * t * y3;
    return { x: x, y: y };
  }

  const SCOOTER_OBSTACLE_KINDS = ['puddle_duck', 'mini_cone', 'twig_pinecone', 'rainbow_puddle'];
  let activeRoadPlotCtx = null;

  function createScooterRoadState() {
    return {
      scrollX: 0,
      speed: 195,
      heroX: 314,
      rideY: 596,
      jumpActive: false,
      jumpTimer: 0,
      jumpDur: 1.15,
      jumpHeight: 122,
      jumpY: 0,
      tilt: 0,
      jumpBuffered: false,
      clearedCount: 0,
      totalTargets: 4,
      bumpCount: 0,
      bumpInvuln: 0,
      bumpWobble: 0,
      starPopTimer: 0,
      finishing: false,
      finishTimer: 0,
      exitGlideStarted: false,
      exitTimer: 0,
      puffTimer: 0,
      startedDialogue: false,
      nextObsId: 5,
      obstacles: [
        { id: 1, kind: 'puddle_duck', x: 860, cleared: false, bumped: false, sparkleTimer: 0 },
        { id: 2, kind: 'mini_cone', x: 1280, cleared: false, bumped: false, sparkleTimer: 0 },
        { id: 3, kind: 'twig_pinecone', x: 1700, cleared: false, bumped: false, sparkleTimer: 0 },
        { id: 4, kind: 'rainbow_puddle', x: 2120, cleared: false, bumped: false, sparkleTimer: 0 }
      ]
    };
  }

  function queueExtraScooterObstacle(road) {
    let maxX = 960;
    for (let i = 0; i < road.obstacles.length; i++) {
      if (road.obstacles[i].x > maxX) maxX = road.obstacles[i].x;
    }
    const id = road.nextObsId++;
    road.obstacles.push({
      id: id,
      kind: SCOOTER_OBSTACLE_KINDS[(id - 1) % SCOOTER_OBSTACLE_KINDS.length],
      x: Math.max(1220, maxX + 420),
      cleared: false,
      bumped: false,
      sparkleTimer: 0
    });
  }

  function launchScooterJump(plotCtx, road) {
    road.jumpActive = true;
    road.jumpTimer = 0;
    road.jumpBuffered = false;
    const audio = plotCtx && plotCtx.audio;
    if (audio) {
      if (typeof audio.playSfx === 'function') {
        audio.playSfx('boingJump');
      } else if (typeof audio.playPickup === 'function') {
        audio.playPickup();
      }
    }
    if (plotCtx && typeof plotCtx.spawnPickupParticles === 'function') {
      plotCtx.spawnPickupParticles(road.heroX, road.rideY - 12, ['#ff9ec4', '#ffe382', '#9be2f5', '#ffffff']);
    }
  }

  function triggerScooterRoadJump(plotCtx) {
    if (!plotCtx || !plotCtx.state || plotCtx.state.currentRoom !== 'scooter_road') return false;
    const plot = plotCtx.state.plot;
    const road = plot && plot.scooterRoad;
    if (!road || road.finishing) return true;
    if (!road.jumpActive) {
      launchScooterJump(plotCtx, road);
    } else if (road.jumpTimer / road.jumpDur >= 0.78) {
      road.jumpBuffered = true;
    }
    return true;
  }

  function startScooterRoadFinish(plotCtx) {
    const state = plotCtx.state;
    const road = state && state.plot && state.plot.scooterRoad;
    if (!road || road.finishing) return;
    road.finishing = true;
    road.finishTimer = 0;
    road.clearedCount = road.totalTargets;
    road.starPopTimer = 0.55;
    const audio = plotCtx.audio;
    if (audio) {
      if (typeof audio.playPickup === 'function') audio.playPickup();
      if (typeof audio.playSfx === 'function') audio.playSfx('scooterGlide');
    }
    plotCtx.spawnPickupParticles(road.heroX + 24, road.rideY - road.jumpY - 70, ['#ffe382', '#ff9ec4', '#9be2f5', '#ffffff']);
    plotCtx.spawnPickupParticles(640, 48, ['#ffe382', '#fff7c4', '#ff9ec4', '#ffffff']);
    plotCtx.startDialogue(getL6D().dialogues.scooterRoadArrive);
    plotCtx.syncHud();
  }

  function enterSpaceParkFromScooterRoad(plotCtx) {
    const state = plotCtx.state;
    const plot = state.plot;
    plot.scooterRoad = null;
    activeRoadPlotCtx = null;
    state.currentRoom = 'space_park';
    state.lydia.x = 215;
    state.lydia.targetX = 215;
    state.lydia.faceDir = 1;
    state.lydia.pendingAction = null;
    state.lydia.animState = 'idle';
    state.hoveredHotspotId = null;
    plotCtx.setFadeAlpha(0);
    syncDynamicParkHotspots(state);
    if (!plot.parkArrived) {
      plot.parkArrived = true;
      plotCtx.syncHud();
      plotCtx.startDialogue(getL6D().dialogues.parkArrive);
    } else {
      plotCtx.syncHud();
    }
  }

  function stepScooterRoad(plotCtx, dt) {
    const state = plotCtx.state;
    const plot = state.plot;
    if (!plot.scooterRoad) {
      plot.scooterRoad = createScooterRoadState();
    }
    const road = plot.scooterRoad;
    activeRoadPlotCtx = plotCtx;

    state.lydia.faceDir = 1;
    state.lydia.animState = 'scooter';
    state.lydia.x = road.heroX;
    state.lydia.targetX = road.heroX;

    if (!road.startedDialogue) {
      road.startedDialogue = true;
      plotCtx.startDialogue(getL6D().dialogues.scooterRoadStart);
    }

    if (road.bumpInvuln > 0) road.bumpInvuln = Math.max(0, road.bumpInvuln - dt);
    if (road.bumpWobble > 0) road.bumpWobble = Math.max(0, road.bumpWobble - dt);
    if (road.starPopTimer > 0) road.starPopTimer = Math.max(0, road.starPopTimer - dt);

    // Step smooth, floaty, kid-friendly parabolic jump arc
    if (road.jumpActive) {
      road.jumpTimer += dt;
      const u = Math.min(1, road.jumpTimer / road.jumpDur);
      road.jumpY = 4 * u * (1 - u) * road.jumpHeight;
      if (u < 0.48) {
        road.tilt = -0.14 * Math.sin((u / 0.48) * Math.PI * 0.5);
      } else {
        road.tilt = -0.14 * Math.cos(((u - 0.48) / 0.52) * Math.PI * 0.5);
      }
      if (u >= 1) {
        road.jumpActive = false;
        road.jumpTimer = 0;
        road.jumpY = 0;
        road.tilt = 0;
        plotCtx.spawnPickupParticles(road.heroX + 10, road.rideY - 6, ['#ffe382', '#ffbfd8', '#ffffff']);
        if (road.jumpBuffered && !road.finishing) {
          launchScooterJump(plotCtx, road);
        }
      }
    } else {
      road.jumpY = 0;
      road.tilt = 0;
    }

    // Celebratory cruise while arrival voice finishes, then glide off the right edge into Space Park!
    if (road.finishing) {
      const Dialogue = window.LydiaGame.Dialogue;
      const dActive = Dialogue ? Dialogue.isActive(state) : false;
      road.finishTimer += dt;
      // Clear any remaining road obstacles smoothly off-left while cruising
      for (let i = 0; i < road.obstacles.length; i++) {
        road.obstacles[i].x -= road.speed * 0.85 * dt;
      }
      road.obstacles = road.obstacles.filter(function (obs) { return obs.x > -180; });

      road.puffTimer -= dt;
      if (road.puffTimer <= 0) {
        plotCtx.spawnPickupParticles(road.heroX - 36, road.rideY - road.jumpY - 14, ['#ff9ec4', '#ffe382', '#ffffff']);
        road.puffTimer = road.exitGlideStarted ? 0.14 : 0.28;
      }

      if (!road.exitGlideStarted) {
        // Keep Lydia happily gliding along the wooden-wall sidewalk until arrival voice finishes!
        road.scrollX += road.speed * 0.85 * dt;
        if (road.finishTimer >= 1.15 && (!dActive || road.finishTimer >= 12.0)) {
          road.exitGlideStarted = true;
          road.exitTimer = 0;
        }
        return true;
      }

      road.exitTimer += dt;
      road.scrollX += road.speed * 0.45 * dt;
      if (!road.jumpActive || road.exitTimer > 0.25) {
        road.heroX += 460 * dt;
      }
      if (road.exitTimer > 0.45) {
        plotCtx.setFadeAlpha(Math.min(1, (road.exitTimer - 0.45) / 0.55));
      }
      if (road.exitTimer >= 1.05 || road.heroX > 1420) {
        enterSpaceParkFromScooterRoad(plotCtx);
      }
      return true;
    }

    // Calm forward cruise & obstacle scrolling
    road.scrollX += road.speed * dt;
    road.puffTimer -= dt;
    if (road.puffTimer <= 0 && !road.jumpActive) {
      plotCtx.spawnPickupParticles(road.heroX - 42, road.rideY - 10, ['#ffbfd8', '#fff5b8']);
      road.puffTimer = 0.42;
    }

    const D = getL6D().dialogues;
    const audio = plotCtx.audio;
    let remainingActive = 0;

    for (let i = 0; i < road.obstacles.length; i++) {
      const obs = road.obstacles[i];
      obs.x -= road.speed * dt;
      if (obs.sparkleTimer > 0) {
        obs.sparkleTimer = Math.max(0, obs.sparkleTimer - dt);
      }

      // 1. Forgiving bump check (narrow 36px hitbox, low 28px height, generous invulnerability!)
      if (!obs.cleared && !obs.bumped && road.bumpInvuln <= 0) {
        if (Math.abs(obs.x - road.heroX) < 18 && road.jumpY < 28) {
          obs.bumped = true;
          road.bumpCount += 1;
          road.bumpInvuln = 0.75;
          road.bumpWobble = 0.55;
          if (audio && typeof audio.playSfx === 'function') {
            audio.playSfx('boingJump');
          }
          plotCtx.spawnPickupParticles(road.heroX + 12, road.rideY - 16, ['#ffd27d', '#ffffff']);

          // Auto-clear safety net after 4 total bumps so a young child NEVER gets stuck!
          if (road.bumpCount >= 4) {
            startScooterRoadFinish(plotCtx);
            return true;
          }
          plotCtx.startDialogue(D.scooterRoadBump);
          queueExtraScooterObstacle(road);
          continue;
        }
      }

      // 2. Clean jump-over clear check!
      if (!obs.cleared && !obs.bumped && obs.x < road.heroX - 38) {
        obs.cleared = true;
        obs.sparkleTimer = 0.6;
        road.clearedCount = Math.min(road.totalTargets, road.clearedCount + 1);
        road.starPopTimer = 0.55;
        if (audio && typeof audio.playPickup === 'function') {
          audio.playPickup();
        }
        const starX = 640 - 124 + 82 + (road.clearedCount - 1) * 44;
        plotCtx.spawnPickupParticles(road.heroX + 10, road.rideY - road.jumpY - 62, ['#ffe382', '#ff9ec4', '#9be2f5', '#ffffff']);
        plotCtx.spawnPickupParticles(starX, 45, ['#ffe382', '#fff7c4', '#ffffff']);
        plotCtx.syncHud();

        if (road.clearedCount >= road.totalTargets) {
          startScooterRoadFinish(plotCtx);
          return true;
        }
        if (road.clearedCount === 1 || road.clearedCount === 3) {
          plotCtx.startDialogue(D.scooterRoadGood);
        }
      }

      if (!obs.cleared && !obs.bumped && obs.x >= road.heroX - 38) {
        remainingActive++;
      }
    }

    // Prune far off-screen obstacles and ensure enough gentle obstacles remain ahead
    road.obstacles = road.obstacles.filter(function (obs) { return obs.x > -180; });
    const needed = road.totalTargets - road.clearedCount;
    while (remainingActive < needed) {
      queueExtraScooterObstacle(road);
      remainingActive++;
    }
    return true;
  }

  // Optional Space / ArrowUp keyboard jump support while actively riding on scooter_road
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('keydown', function (ev) {
      if (ev.code !== 'Space' && ev.code !== 'ArrowUp') return;
      if (!activeRoadPlotCtx || !activeRoadPlotCtx.state) return;
      const st = activeRoadPlotCtx.state;
      if (st.phase !== 'playing' || st.currentRoom !== 'scooter_road') return;
      const modals = ['overlay-start', 'overlay-settings', 'overlay-skin', 'overlay-complete', 'overlay-minigame'];
      for (let i = 0; i < modals.length; i++) {
        const el = typeof document !== 'undefined' ? document.getElementById(modals[i]) : null;
        if (el && !el.classList.contains('is-hidden')) return;
      }
      ev.preventDefault();
      triggerScooterRoadJump(activeRoadPlotCtx);
    });
  }

  window.LydiaGame.Content.Level6Park = {
    id: 6,
    allowPointerDuringDialogue: true,
    evalSlidePoint: evalSlidePoint,
    meta: {
      numLabel: '第六关',
      title: '🛴 周六公园',
      desc: '星期六不用上学！骑上粉色滑板车去太空公园，和番番、琳琳捉迷藏、转齿轮、跳高、滑滑梯，还偶遇散步的 Miso 和它的主人！',
      cardClass: 'level-card-l6'
    },
    initialRoom: 'bedroom_saturday',
    initialSpawnX: 350,
    get rooms() {
      return window.LydiaGame.Content.Level6ParkRooms.rooms;
    },
    get roomMapOrder() {
      return window.LydiaGame.Content.Level6ParkRooms.roomMapOrder;
    },
    createPlotState: function () {
      return {
        garageVisited: false,
        parkArrived: false,
        scooterRoad: null,
        scooterRiding: false,
        scooterTimer: 0,
        scooterFadeStarted: false,
        scooterFadeTimer: 0,
        scooterPuffTimer: 0,
        scooterRidingHome: false,
        scooterHomeTimer: 0,
        goodbyeActive: false,
        friendsGreeted: false,
        hideSeekRound: 0,
        round1Done: false,
        pendingHideSeekNext: null,
        pendingReveal: null,
        fanfanHiding: false,
        linlinHiding: false,
        fanfanPopTimer: 0,
        linlinPopTimer: 0,
        hideSeekDone: false,
        gearsReady: false,
        gearsDone: false,
        gearsSpinTimer: 0,
        jumpAnimating: false,
        jumpTimer: 0,
        jumpDone: false,
        lydiaJumpY: 0,
        fanfanJumpY: 0,
        linlinJumpY: 0,
        slideAnimating: false,
        slideTimer: 0,
        slideLydiaLanded: false,
        slideFanfanLaunched: false,
        slideFanfanLanded: false,
        slideLinlinLaunched: false,
        slideLinlinLanded: false,
        slideDone: false,
        misoPatrolDir: -1,
        misoOffscreen: false,
        misoOffscreenTimer: 0,
        misoPausedTimer: 0,
        misoChatCount: 0,
        ownerChatCount: 0,
        skinEgg: null,
        rapunzelEgg: null
      };
    },
    createInitialCharacters: function () {
      return {
        mom: { room: 'bedroom_saturday', x: 560, faceDir: -1, pose: 'idle' },
        fanfan: { room: 'space_park', x: 532, faceDir: -1, pose: 'wave', walking: false, walkPhase: 0 },
        linlin: { room: 'space_park', x: 648, faceDir: -1, pose: 'happy', walking: false, walkPhase: 0 },
        misoOwner: { room: 'space_park', x: 1165, faceDir: -1, pose: 'idle', walking: true, walkPhase: 0 },
        miso: { room: 'space_park', x: 1027, faceDir: -1, pose: 'idle', walking: true, walkPhase: 0 }
      };
    },
    getMainTask: function (state) {
      const p = state.plot || {};
      const L6D = getL6D();
      const R = L6D.taskReminders;
      if (state.currentRoom === 'bedroom_saturday') {
        return { id: 'l6_go_garage', label: '下楼去车库', reminder: R.l6_go_garage };
      }
      if (state.currentRoom === 'garage_saturday') {
        return { id: 'l6_ride_scooter', label: '骑粉色滑板车出发', reminder: R.l6_ride_scooter };
      }
      if (state.currentRoom === 'scooter_road') {
        return { id: 'l6_scooter_road', label: '滑板车跨障碍去公园', reminder: L6D.dialogues.scooterRoadStart };
      }
      if (!p.friendsGreeted) {
        return { id: 'l6_greet_friends', label: '找番番和琳琳打招呼', reminder: R.l6_greet_friends };
      }
      if (p.hideSeekRound === 1) {
        return { id: 'l6_hide_seek_1', label: '捉迷藏 · 第一轮', reminder: R.l6_hide_seek_1 };
      }
      if (p.hideSeekRound === 2) {
        return { id: 'l6_hide_seek_2', label: '捉迷藏 · 第二轮', reminder: R.l6_hide_seek_2 };
      }
      if (!p.gearsDone) {
        return { id: 'l6_spin_gears', label: '转动黄色太空齿轮', reminder: R.l6_spin_gears };
      }
      if (!p.jumpDone) {
        return { id: 'l6_jump_solar', label: '太阳系跳高比赛', reminder: R.l6_jump_solar };
      }
      if (!p.slideDone) {
        return { id: 'l6_slide_play', label: '滑青色太空大滑梯', reminder: R.l6_slide_play };
      }
      return { id: 'l6_go_home', label: '骑滑板车回家', reminder: R.l6_go_home };
    },
    getCompletionConfig: function () {
      return {
        title: '第六关完成！',
        desc: 'Lydia 骑着粉色滑板车在太空公园和番番、琳琳玩了捉迷藏、太空齿轮、太阳系跳高和大滑梯，还认识了可爱的白拉布拉多 Miso 和它的主人！',
        chips: ['🛴 粉色滑板车出行', '🙈 公园捉迷藏冠军', '🐕 偶遇 Miso 与主人'],
        nextLevelId: 7
      };
    },
    getTimeOfDay: function () {
      return 'morning';
    },
    getBgmTheme: function () {
      return 'saturday_park';
    },
    getInitialVoiceIds: function () {
      return [];
    },
    getAllVoiceIds: function () {
      const Meta = window.LydiaGame.Content.CharactersMeta;
      const L1D = window.LydiaGame.Content.Level1Dialogues;
      return Meta && typeof Meta.collectVoiceIds === 'function'
        ? Meta.collectVoiceIds([
            getL6D(),
            L1D && L1D.skinEggBySkin,
            L1D && L1D.classicBombUncle,
            L1D && L1D.wizardAnimalById
          ])
        : [];
    },
    renderScene: function (ctx, state, t) {
      if (state && state.currentRoom === 'scooter_road') {
        const RoadScene = window.LydiaGame.Scenes && window.LydiaGame.Scenes.Level6ScooterRoad;
        if (RoadScene && typeof RoadScene.render === 'function') {
          RoadScene.render(ctx, state, t);
          return;
        }
      }
      window.LydiaGame.Scenes.Level6Park.render(ctx, state, t);
    },
    renderHero: function (ctx, state, t) {
      const C = window.LydiaGame.Constants;
      const Chars = window.LydiaGame.Art.Characters;
      const L6Scene = window.LydiaGame.Scenes.Level6Park;
      const RoadScene = window.LydiaGame.Scenes && window.LydiaGame.Scenes.Level6ScooterRoad;
      const plot = state.plot || {};

      if (state && state.currentRoom === 'scooter_road') {
        if (RoadScene && typeof RoadScene.renderHero === 'function') {
          RoadScene.renderHero(ctx, state, t);
          return;
        }
      }

      if (plot.scooterRiding || plot.scooterRidingHome) {
        const dir = state.lydia.faceDir || 1;
        if (RoadScene && typeof RoadScene.drawLydiaOnPinkScooter === 'function') {
          const Skel = window.LydiaGame.Skeleton;
          const speech = Skel ? Skel.getSpeakerSpeech(state, 'lydia') : { mouthOpen: 0, phase: 0 };
          RoadScene.drawLydiaOnPinkScooter(ctx, state.lydia.x, C.WALK_Y, 1.02, t, {
            faceDir: dir,
            skin: state.skin || 'classic',
            jumpY: Math.abs(Math.sin((t || 0) * 10)) * 1.4,
            speech: speech
          });
          return;
        }
        ctx.save();
        L6Scene.drawPinkScooter(ctx, state.lydia.x + dir * 2, C.WALK_Y, dir, t, {
          scale: 1.18,
          rolling: true,
          sparkle: true,
          lean: 0
        });
        const bob = Math.sin((t || 0) * 14) * 1.1;
        ctx.translate(0, -16 + bob);
        Chars.drawLydia(ctx, state, t, {});
        ctx.restore();
        return;
      }

      if (plot.jumpAnimating && plot.lydiaJumpY > 0.5) {
        ctx.save();
        ctx.translate(0, -plot.lydiaJumpY);
        Chars.drawLydia(ctx, state, t, {});
        ctx.restore();
        return;
      }

      if (plot.slideAnimating) {
        const st = plot.slideTimer || 0;
        if (st < 1.30) {
          const u = Math.min(1, st / 1.30);
          const pt = evalSlidePoint(u);
          const proxyState = Object.assign({}, state, {
            lydia: Object.assign({}, state.lydia, {
              x: 0,
              y: C.WALK_Y,
              faceDir: 1,
              animState: 'slide',
              slideCustomPos: true
            })
          });
          ctx.save();
          ctx.translate(pt.x, pt.y + 38);
          ctx.rotate(0.18 * (1 - u * 0.55));
          ctx.scale(0.90, 0.90);
          ctx.translate(0, -C.WALK_Y);
          Chars.drawLydia(ctx, proxyState, t, {});
          ctx.restore();
        } else {
          // Lydia landed cleanly at the exit, standing & cheering as Fanfan and Linlin swoosh down!
          const cheerState = Object.assign({}, state, {
            lydia: Object.assign({}, state.lydia, {
              x: 746,
              y: C.WALK_Y,
              faceDir: -1,
              animState: 'happy'
            })
          });
          Chars.drawLydia(ctx, cheerState, t, {});
        }
        return;
      }

      Chars.drawLydia(ctx, state, t, {});
    },
    renderForeground: function (ctx, state, t) {
      if (state && state.currentRoom === 'scooter_road') {
        const RoadScene = window.LydiaGame.Scenes && window.LydiaGame.Scenes.Level6ScooterRoad;
        if (RoadScene && typeof RoadScene.renderForeground === 'function') {
          RoadScene.renderForeground(ctx, state, t);
        }
        return;
      }
      if (window.LydiaGame.Scenes.Level6Park && typeof window.LydiaGame.Scenes.Level6Park.renderForeground === 'function') {
        window.LydiaGame.Scenes.Level6Park.renderForeground(ctx, state, t);
      }
    },
    isInputBlocked: function (state) {
      const p = state && state.plot;
      return Boolean(
        (p && (p.scooterRiding || p.scooterRidingHome || p.jumpAnimating || p.slideAnimating)) ||
        window.LydiaGame.Content.PlotHelpers.hasActiveSkinEgg(state)
      );
    },
    onPointerDown: function (plotCtx, pt, ev) {
      const state = plotCtx && plotCtx.state;
      if (!state) return false;
      if (state.currentRoom === 'scooter_road') {
        if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
        return triggerScooterRoadJump(plotCtx);
      }
      const Dialogue = window.LydiaGame.Dialogue;
      if (Dialogue && Dialogue.isLocked(state)) {
        if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
        Dialogue.advance(state);
        return true;
      }
      return false;
    },
    onStart: function (plotCtx) {
      const D = getL6D().dialogues;
      const PH = window.LydiaGame.Content.PlotHelpers;
      PH.markNormalTalkIfFirst(plotCtx.state, 'mom');
      plotCtx.startDialogue(D.opening);
    },
    onEnterRoom: function (plotCtx, roomId, stage) {
      if (stage !== 'ready') return;
      const plot = plotCtx.state.plot;
      const D = getL6D().dialogues;
      if (roomId === 'garage_saturday' && !plot.garageVisited) {
        plot.garageVisited = true;
        plotCtx.syncHud();
        plotCtx.startDialogue(D.garageEnter);
      } else if (roomId === 'scooter_road') {
        if (!plot.scooterRoad) {
          plot.scooterRoad = createScooterRoadState();
        }
        activeRoadPlotCtx = plotCtx;
        plotCtx.syncHud();
        if (!plot.scooterRoad.startedDialogue) {
          plot.scooterRoad.startedDialogue = true;
          plotCtx.startDialogue(D.scooterRoadStart);
        }
      } else if (roomId === 'space_park') {
        activeRoadPlotCtx = null;
        syncDynamicParkHotspots(plotCtx.state);
        if (!plot.parkArrived) {
          plot.parkArrived = true;
          plotCtx.syncHud();
          plotCtx.startDialogue(D.parkArrive);
        }
      }
    },
    onUpdate: function (plotCtx, dt) {
      const state = plotCtx.state;
      const plot = state.plot;
      const PH = window.LydiaGame.Content.PlotHelpers;
      const C = window.LydiaGame.Constants;

      if (state.currentRoom === 'scooter_road') {
        return stepScooterRoad(plotCtx, dt);
      }

      if (PH.stepSkinMagicEgg(plotCtx, dt)) {
        stepMisoStroll(state, dt);
        syncDynamicParkHotspots(state);
        return true;
      }

      if (plot.gearsSpinTimer > 0) {
        plot.gearsSpinTimer = Math.max(0, plot.gearsSpinTimer - dt);
      }
      if (plot.fanfanPopTimer > 0) {
        plot.fanfanPopTimer = Math.max(0, plot.fanfanPopTimer - dt);
      }
      if (plot.linlinPopTimer > 0) {
        plot.linlinPopTimer = Math.max(0, plot.linlinPopTimer - dt);
      }

      // Scooter ride OUT of garage -> waits for voice to finish before fading into Scooter Obstacle Road!
      if (plot.scooterRiding) {
        const Dialogue = window.LydiaGame.Dialogue;
        const dActive = Dialogue ? Dialogue.isActive(state) : false;
        plot.scooterTimer += dt;
        state.lydia.faceDir = 1;
        state.lydia.animState = 'scooter';
        if (state.lydia.x < 1380) {
          state.lydia.x += 380 * dt;
        }
        plot.scooterPuffTimer -= dt;
        if (plot.scooterPuffTimer <= 0 && state.lydia.x < 1340) {
          plotCtx.spawnPickupParticles(state.lydia.x - 28, C.WALK_Y - 12, ['#ff9ec4', '#ffe382', '#ffffff']);
          plot.scooterPuffTimer = 0.16;
        }
        if (!plot.scooterFadeStarted) {
          if (plot.scooterTimer >= 1.35 && (!dActive || plot.scooterTimer >= 12.0)) {
            plot.scooterFadeStarted = true;
            plot.scooterFadeTimer = 0;
          }
          return true;
        }
        plot.scooterFadeTimer += dt;
        plotCtx.setFadeAlpha(Math.min(1, plot.scooterFadeTimer / 0.55));
        if (plot.scooterFadeTimer >= 0.58) {
          plot.scooterRiding = false;
          plot.scooterTimer = 0;
          plot.scooterFadeStarted = false;
          plot.scooterFadeTimer = 0;
          plot.scooterRoad = createScooterRoadState();
          state.currentRoom = 'scooter_road';
          state.lydia.x = plot.scooterRoad.heroX;
          state.lydia.targetX = plot.scooterRoad.heroX;
          state.lydia.faceDir = 1;
          state.lydia.pendingAction = null;
          state.lydia.animState = 'scooter';
          state.hoveredHotspotId = null;
          plotCtx.setFadeAlpha(0);
          activeRoadPlotCtx = plotCtx;
          plot.scooterRoad.startedDialogue = true;
          plotCtx.syncHud();
          plotCtx.startDialogue(getL6D().dialogues.scooterRoadStart);
        }
        return true;
      }

      // Scooter ride HOME out of Space Park -> Level 6 Complete!
      if (plot.scooterRidingHome) {
        plot.scooterHomeTimer += dt;
        state.lydia.faceDir = -1;
        state.lydia.animState = 'scooter';
        state.lydia.x -= 360 * dt;
        plot.scooterPuffTimer -= dt;
        if (plot.scooterPuffTimer <= 0) {
          plotCtx.spawnPickupParticles(state.lydia.x + 28, C.WALK_Y - 12, ['#ff9ec4', '#ffe382', '#ffffff']);
          plot.scooterPuffTimer = 0.16;
        }
        stepMisoStroll(state, dt);
        if (plot.scooterHomeTimer > 0.85) {
          plotCtx.setFadeAlpha(Math.min(1, (plot.scooterHomeTimer - 0.85) / 0.65));
        }
        if (plot.scooterHomeTimer >= 1.55) {
          plot.scooterRidingHome = false;
          plotCtx.setFadeAlpha(0);
          plotCtx.finishLevel();
        }
        return true;
      }

      // Solar System Jump-High Contest animation
      if (plot.jumpAnimating) {
        plot.jumpTimer += dt;
        const dur = 1.65;
        const u = Math.min(1, plot.jumpTimer / dur);
        // Two joyful springy jumps reaching up to touch Saturn & Jupiter!
        const hop1 = u < 0.48 ? Math.sin((u / 0.48) * Math.PI) * 74 : 0;
        const hop2 = u >= 0.48 ? Math.sin(((u - 0.48) / 0.52) * Math.PI) * 98 : 0;
        plot.lydiaJumpY = Math.max(hop1, hop2);
        plot.fanfanJumpY = Math.sin(Math.min(1, u * 1.15) * Math.PI) * 66 + (u > 0.52 ? Math.sin(((u - 0.52) / 0.48) * Math.PI) * 82 : 0);
        plot.linlinJumpY = Math.sin(Math.max(0, Math.min(1, (u - 0.08) * 1.15)) * Math.PI) * 62 + (u > 0.55 ? Math.sin(((u - 0.55) / 0.45) * Math.PI) * 78 : 0);
        state.lydia.animState = 'happy';
        if (u >= 1) {
          plot.jumpAnimating = false;
          plot.lydiaJumpY = 0;
          plot.fanfanJumpY = 0;
          plot.linlinJumpY = 0;
          state.lydia.animState = 'idle';
          plotCtx.spawnPickupParticles(642, 275, ['#ffe382', '#9be2f5', '#ff9ec4', '#ffffff']);
          const firstTime = !plot.jumpDone;
          plot.jumpDone = true;
          if (state.characters) {
            if (state.characters.fanfan) {
              state.characters.fanfan.x = 768;
              state.characters.fanfan.faceDir = -1;
              state.characters.fanfan.pose = 'happy';
            }
            if (state.characters.linlin) {
              state.characters.linlin.x = 328;
              state.characters.linlin.faceDir = 1;
              state.characters.linlin.pose = 'happy';
            }
          }
          plotCtx.syncHud();
          if (firstTime) {
            plotCtx.startDialogue(getL6D().dialogues.jumpSolarDone);
          }
        }
        stepMisoStroll(state, dt);
        return true;
      }

      // Curved Teal Slide staggered 3-kid seated parade (Lydia -> Fanfan -> Linlin)!
      if (plot.slideAnimating) {
        plot.slideTimer += dt;
        const st = plot.slideTimer;
        const audio = plotCtx.audio;

        if (st >= 0.70 && !plot.slideFanfanLaunched) {
          plot.slideFanfanLaunched = true;
          if (audio && typeof audio.playSfx === 'function') {
            audio.playSfx('scooterGlide');
          }
        }
        if (st >= 1.30 && !plot.slideLydiaLanded) {
          plot.slideLydiaLanded = true;
          plotCtx.spawnPickupParticles(720, 550, ['#38a7bc', '#ffe382', '#ff9ec4', '#ffffff']);
        }
        if (st >= 1.40 && !plot.slideLinlinLaunched) {
          plot.slideLinlinLaunched = true;
          if (audio && typeof audio.playSfx === 'function') {
            audio.playSfx('scooterGlide');
          }
        }
        if (st >= 2.00 && !plot.slideFanfanLanded) {
          plot.slideFanfanLanded = true;
          plotCtx.spawnPickupParticles(800, 550, ['#ffe382', '#9be2f5', '#ffffff']);
        }
        if (st >= 2.70 && !plot.slideLinlinLanded) {
          plot.slideLinlinLanded = true;
          plotCtx.spawnPickupParticles(636, 550, ['#ffbfd8', '#ffe382', '#ffffff']);
        }

        if (st >= 2.95) {
          plot.slideAnimating = false;
          state.lydia.x = 746;
          state.lydia.targetX = 746;
          state.lydia.faceDir = -1;
          state.lydia.animState = 'happy';
          const firstTime = !plot.slideDone;
          plot.slideDone = true;
          if (state.characters) {
            if (state.characters.fanfan) {
              state.characters.fanfan.x = 834;
              state.characters.fanfan.faceDir = -1;
              state.characters.fanfan.pose = 'happy';
            }
            if (state.characters.linlin) {
              state.characters.linlin.x = 632;
              state.characters.linlin.faceDir = 1;
              state.characters.linlin.pose = 'happy';
            }
          }
          plotCtx.syncHud();
          if (firstTime) {
            plotCtx.startDialogue(getL6D().dialogues.slidePlayDone);
          }
        }
        stepMisoStroll(state, dt);
        return true;
      }

      ensureHideSeekProgress(plotCtx);
      stepMisoStroll(state, dt);
      syncDynamicParkHotspots(state);
      return false;
    },
    onHotspotAction: function (plotCtx, hs) {
      const state = plotCtx.state;
      const plot = state.plot;
      const D = getL6D().dialogues;
      const PH = window.LydiaGame.Content.PlotHelpers;
      const audio = plotCtx.audio;

      // ---- ACT 1: BEDROOM SATURDAY ----
      if (hs.id === 'bed_sat') {
        plotCtx.startDialogue(D.inspectBedSat);
        return;
      }
      if (hs.id === 'window_sat') {
        plotCtx.startDialogue(D.inspectWindowSat);
        return;
      }
      if (hs.id === 'mom_bedroom_sat') {
        if (tryTriggerMomBedroomSkinTalk(plotCtx)) return;
        plotCtx.startDialogue(D.bedroomMomChat);
        return;
      }

      // ---- ACT 2: GARAGE SATURDAY ----
      if (hs.id === 'family_car_sat') {
        plotCtx.startDialogue(D.inspectCarSat);
        return;
      }
      if (hs.id === 'pink_scooter_garage') {
        if (plot.scooterRiding) return;
        PH.freezeLydia(state, 1);
        state.lydia.x = 325;
        plot.scooterRiding = true;
        plot.scooterTimer = 0;
        plot.scooterFadeStarted = false;
        plot.scooterFadeTimer = 0;
        plot.scooterPuffTimer = 0;
        if (audio && typeof audio.playSfx === 'function') {
          audio.playSfx('scooterGlide');
        }
        plotCtx.spawnPickupParticles(325, 560, ['#ff9ec4', '#ffe382', '#ffffff']);
        plotCtx.startDialogue(D.rideScooterOut);
        plotCtx.syncHud();
        return;
      }

      // ---- ACT 3: SPACE PARK — AMBIENT MISO & OWNER (Always chat-able!) ----
      if (hs.id === 'park_miso') {
        const miso = state.characters && state.characters.miso;
        plot.misoPausedTimer = 3.5;
        if (audio && typeof audio.playSfx === 'function') {
          audio.playSfx('dogBark');
        }
        if (miso && tryTriggerParkSkinTalk(plotCtx, 'miso', { targetX: miso.x, size: 'child' })) {
          return;
        }
        plot.misoChatCount = (plot.misoChatCount || 0) + 1;
        plotCtx.startDialogue(plot.misoChatCount % 2 === 1 ? D.misoChat1 : D.misoChat2);
        return;
      }
      if (hs.id === 'park_miso_owner') {
        const owner = state.characters && state.characters.misoOwner;
        plot.misoPausedTimer = 3.5;
        if (owner && tryTriggerParkSkinTalk(plotCtx, 'misoOwner', { targetX: owner.x, size: 'adult' })) {
          return;
        }
        plot.ownerChatCount = (plot.ownerChatCount || 0) + 1;
        plotCtx.startDialogue(plot.ownerChatCount % 2 === 1 ? D.ownerChat1 : D.ownerChat2);
        return;
      }

      // ---- FRIENDS: FANFAN & LINLIN ----
      if (hs.id === 'park_fanfan' || hs.id === 'park_linlin') {
        if (!plot.friendsGreeted) {
          plot.friendsGreeted = true;
          plot.pendingHideSeekNext = 'start_r1';
          PH.markNormalTalkIfFirst(state, 'fanfan');
          PH.markNormalTalkIfFirst(state, 'linlin');
          plotCtx.syncHud();
          plotCtx.startDialogue(D.greetFriends, function () {
            if (plot.pendingHideSeekNext === 'start_r1') {
              plot.pendingHideSeekNext = null;
              startHideSeekRound(plotCtx, 1);
            }
          });
          return;
        }
        const charId = hs.id === 'park_fanfan' ? 'fanfan' : 'linlin';
        const ch = state.characters && state.characters[charId];
        if (ch && tryTriggerParkSkinTalk(plotCtx, charId, { targetX: ch.x, size: 'child' })) {
          return;
        }
        plotCtx.startDialogue(charId === 'fanfan' ? D.fanfanChat : D.linlinChat);
        return;
      }

      // ---- HIDE & SEEK SPOTS (ROUND 1 & ROUND 2 — Lydia deduces FIRST, friend pops out AFTER she finishes!) ----
      if (hs.id === 'hide_bubble') {
        if (plot.hideSeekRound === 1 && plot.fanfanHiding && !(plot.pendingReveal && plot.pendingReveal.hiderKey === 'fanfanHiding')) {
          startHideDiscovery(plotCtx, {
            charId: 'fanfan',
            hiderKey: 'fanfanHiding',
            popTimerKey: 'fanfanPopTimer',
            landX: 532,
            fxX: 533,
            fxY: 281,
            colors: ['#ffe382', '#9be2f5', '#ffffff'],
            deductionLine: D.foundFanfanR1[0],
            replyLine: D.foundFanfanR1[1]
          });
        }
        return;
      }

      if (hs.id === 'hide_bench') {
        if (plot.hideSeekRound === 1 && plot.linlinHiding && !(plot.pendingReveal && plot.pendingReveal.hiderKey === 'linlinHiding')) {
          startHideDiscovery(plotCtx, {
            charId: 'linlin',
            hiderKey: 'linlinHiding',
            popTimerKey: 'linlinPopTimer',
            landX: 768,
            fxX: 906,
            fxY: 540,
            colors: ['#ffbfd8', '#ffe382', '#ffffff'],
            deductionLine: D.foundLinlinR1[0],
            replyLine: D.foundLinlinR1[1]
          });
        }
        return;
      }

      if (hs.id === 'hide_rocket') {
        if (plot.hideSeekRound === 2 && plot.fanfanHiding && !(plot.pendingReveal && plot.pendingReveal.hiderKey === 'fanfanHiding')) {
          startHideDiscovery(plotCtx, {
            charId: 'fanfan',
            hiderKey: 'fanfanHiding',
            popTimerKey: 'fanfanPopTimer',
            landX: 810,
            fxX: 906,
            fxY: 300,
            colors: ['#ffe382', '#9be2f5', '#ffffff'],
            deductionLine: D.foundFanfanR2[0],
            replyLine: D.foundFanfanR2[1]
          });
        }
        return;
      }

      if (hs.id === 'hide_bushes') {
        if (plot.hideSeekRound === 2 && plot.linlinHiding && !(plot.pendingReveal && plot.pendingReveal.hiderKey === 'linlinHiding')) {
          startHideDiscovery(plotCtx, {
            charId: 'linlin',
            hiderKey: 'linlinHiding',
            popTimerKey: 'linlinPopTimer',
            landX: 278,
            landFaceDir: 1,
            fxX: 96,
            fxY: 455,
            colors: ['#ffe078', '#c8a6e8', '#ffffff'],
            deductionLine: D.foundLinlinR2[0],
            replyLine: D.foundLinlinR2[1]
          });
        }
        return;
      }

      // ---- SPACE PLAYGROUND ACTIVITIES (GEARS MINIGAME -> SOLAR JUMP MINIGAME -> TEAL SLIDE) ----
      if (hs.id === 'space_gears') {
        if (!plot.gearsReady) {
          plotCtx.remindMainTask();
          return;
        }
        const MG = window.LydiaGame.Content.Level6ParkMinigames;
        const onGearsWon = function () {
          plot.gearsSpinTimer = 3.2;
          if (audio && typeof audio.playSfx === 'function') {
            audio.playSfx('gearSpin');
          }
          plotCtx.spawnPickupParticles(885, 420, ['#ffd84c', '#fff3a6', '#38a7bc', '#ffffff']);
          plotCtx.spawnPickupParticles(734, 134, ['#ffe382', '#ffd449', '#ffffff']);
          plotCtx.spawnPickupParticles(996, 178, ['#ffe382', '#ffd449', '#ffffff']);
          const firstTime = !plot.gearsDone;
          plot.gearsDone = true;
          if (state.characters) {
            if (state.characters.fanfan) {
              state.characters.fanfan.x = 768;
              state.characters.fanfan.faceDir = 1;
              state.characters.fanfan.pose = 'happy';
            }
            if (state.characters.linlin) {
              state.characters.linlin.x = 974;
              state.characters.linlin.faceDir = -1;
              state.characters.linlin.pose = 'happy';
            }
          }
          plotCtx.syncHud();
          if (firstTime) {
            plotCtx.startDialogue(D.spinGearsDone);
          }
        };
        if (MG && typeof MG.openGearsMinigame === 'function') {
          PH.freezeLydia(state, 1);
          MG.openGearsMinigame({ audio: audio, onComplete: onGearsWon });
        } else {
          onGearsWon();
        }
        return;
      }

      if (hs.id === 'solar_jump') {
        if (!plot.gearsDone) {
          plotCtx.remindMainTask();
          return;
        }
        if (plot.jumpAnimating) return;
        const MG = window.LydiaGame.Content.Level6ParkMinigames;
        const onJumpWon = function () {
          PH.freezeLydia(state, 1);
          state.lydia.x = 642;
          if (state.characters) {
            if (state.characters.fanfan) {
              state.characters.fanfan.x = 564;
              state.characters.fanfan.faceDir = 1;
            }
            if (state.characters.linlin) {
              state.characters.linlin.x = 720;
              state.characters.linlin.faceDir = -1;
            }
          }
          plot.jumpAnimating = true;
          plot.jumpTimer = 0;
          if (audio && typeof audio.playSfx === 'function') {
            audio.playSfx('boingJump');
          }
        };
        if (MG && typeof MG.openJumpMinigame === 'function') {
          PH.freezeLydia(state, 1);
          MG.openJumpMinigame({ audio: audio, skin: state.skin, onComplete: onJumpWon });
        } else {
          onJumpWon();
        }
        return;
      }

      if (hs.id === 'teal_slide') {
        if (!plot.jumpDone) {
          plotCtx.remindMainTask();
          return;
        }
        if (plot.slideAnimating) return;
        PH.freezeLydia(state, 1);
        plot.slideAnimating = true;
        plot.slideTimer = 0;
        plot.slideLydiaLanded = false;
        plot.slideFanfanLaunched = false;
        plot.slideFanfanLanded = false;
        plot.slideLinlinLaunched = false;
        plot.slideLinlinLanded = false;
        if (audio && typeof audio.playSfx === 'function') {
          audio.playSfx('scooterGlide');
        }
        return;
      }

      // ---- PARKED PINK SCOOTER -> RIDE HOME ENDING ----
      if (hs.id === 'park_scooter') {
        if (!plot.slideDone) {
          plotCtx.startDialogue(D.scooterNotReady);
          return;
        }
        if (plot.goodbyeActive || plot.scooterRidingHome) return;
        plot.goodbyeActive = true;
        PH.freezeLydia(state, 1);
        state.lydia.x = 205;
        if (state.characters) {
          if (state.characters.fanfan) {
            state.characters.fanfan.x = 420;
            state.characters.fanfan.faceDir = -1;
            state.characters.fanfan.pose = 'wave';
          }
          if (state.characters.linlin) {
            state.characters.linlin.x = 515;
            state.characters.linlin.faceDir = -1;
            state.characters.linlin.pose = 'wave';
          }
        }
        plotCtx.syncHud();
        plotCtx.startDialogue(D.parkGoodbye, function () {
          plot.scooterRidingHome = true;
          plot.scooterHomeTimer = 0;
          plot.scooterPuffTimer = 0;
          state.lydia.faceDir = -1;
          state.lydia.x = 185;
          if (audio && typeof audio.playSfx === 'function') {
            audio.playSfx('scooterGlide');
          }
        }, { locked: true });
      }
    }
  };
})();
