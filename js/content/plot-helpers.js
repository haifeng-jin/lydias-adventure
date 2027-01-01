(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  function freezeLydia(state, faceDir) {
    if (!state || !state.lydia) return;
    state.lydia.targetX = state.lydia.x;
    state.lydia.pendingAction = null;
    state.lydia.animState = 'idle';
    if (faceDir != null) state.lydia.faceDir = faceDir;
  }

  function grantActionFeedback(plotCtx, x, y, lines, opts) {
    const o = opts || {};
    if (o.sound !== false && plotCtx.audio && typeof plotCtx.audio.playPickup === 'function') {
      plotCtx.audio.playPickup();
    }
    plotCtx.spawnPickupParticles(x, y, o.colors);
    plotCtx.syncHud();
    if (lines) {
      plotCtx.startDialogue(lines, o.onComplete);
    }
  }

  function checkProximityTrigger(condition, triggerFn) {
    if (condition) triggerFn();
  }

  /**
   * Shared car-boarding & drive-away ending choreography used by Level 1 & Level 2.
   */
  function startCarEnding(plotCtx, cfg) {
    const state = plotCtx.state;
    const Engine = window.LydiaGame.Engine;
    const hasParentWalk = Boolean(cfg.parentCharId && state.characters && state.characters[cfg.parentCharId]);
    const endingOverrides = {
      stage: 'walkToCar',
      headlightsOn: Boolean(cfg.initialHeadlights),
      frontDoorOpen: 0,
      parentInCar: !hasParentWalk,
      parentWalking: hasParentWalk,
      parentWalkPhase: 0,
      parentBoardDelay: 0,
      lydiaBoardDelay: 0,
      frontDoorOpenedSfx: false,
      rearDoorOpenedSfx: false
    };
    state.phase = 'ending';
    state.hintTimer = 0;
    state.hoveredHotspotId = null;
    state.lydia.animState = 'walk';
    state.lydia.targetX = cfg.targetX;
    state.lydia.faceDir = cfg.faceDir;
    state.ending = Engine && typeof Engine.createEndingState === 'function'
      ? Engine.createEndingState(endingOverrides)
      : Object.assign({
          timer: 0,
          carOffsetX: 0,
          doorOpen: 0,
          puffTimer: 0
        }, endingOverrides);
    state.ending._cfg = cfg;
    if (hasParentWalk) {
      const parent = state.characters[cfg.parentCharId];
      parent.pose = 'idle';
      parent.walkPhase = 0;
      parent.stepTimer = 0;
      if (cfg.parentTargetX != null) {
        parent.faceDir = cfg.parentTargetX >= parent.x ? 1 : -1;
      }
    }
    if (cfg.passiveLine) {
      plotCtx.setPassiveDialogue(cfg.passiveLine.speaker, cfg.passiveLine.text);
      if (cfg.passiveLine.voiceId) {
        plotCtx.audio.playVoice(cfg.passiveLine.voiceId);
      }
    }
    plotCtx.syncHud();
  }

  function updateCarEnding(plotCtx, dt) {
    const state = plotCtx.state;
    if (state.phase !== 'ending') return false;
    const C = window.LydiaGame.Constants;
    const end = state.ending;
    const cfg = end._cfg || {};
    const playDoorOnce = function (flagKey) {
      if (!end[flagKey]) {
        end[flagKey] = true;
        if (plotCtx.audio && typeof plotCtx.audio.playDoor === 'function') {
          plotCtx.audio.playDoor();
        }
      }
    };

    if (end.stage === 'walkToCar') {
      // Lydia walks to the rear door, opens it, pauses briefly, boards, and closes it
      if (state.lydia.animState !== 'inCar') {
        const lydiaDist = Math.abs(state.lydia.targetX - state.lydia.x);
        if (lydiaDist <= 140) {
          playDoorOnce('rearDoorOpenedSfx');
          end.doorOpen = Math.min(1, (end.doorOpen || 0) + dt * 3.0);
        }
        const arrived = plotCtx.stepWalkTowards(state.lydia, state.lydia.targetX, {
          speed: C.WALK_SPEED * 0.96,
          surface: 'concrete',
          phaseRate: 11,
          stepInterval: 0.28,
          threshold: 6
        }, dt);
        if (!arrived) {
          state.lydia.animState = 'walk';
        } else {
          state.lydia.animState = 'idle';
          if (end.doorOpen >= 0.92) {
            end.lydiaBoardDelay = (end.lydiaBoardDelay || 0) + dt;
            if (end.lydiaBoardDelay >= 0.14) {
              state.lydia.animState = 'inCar';
            }
          }
        }
      } else {
        end.doorOpen = Math.max(0, (end.doorOpen || 0) - dt * 2.8);
      }

      // Parent walks to the front driver door, opens it, pauses briefly, boards, and closes it
      if (cfg.parentCharId && !end.parentInCar) {
        const parent = state.characters && state.characters[cfg.parentCharId];
        if (!parent || cfg.parentTargetX == null) {
          end.parentInCar = true;
          end.parentWalking = false;
        } else {
          const parentDist = Math.abs(cfg.parentTargetX - parent.x);
          if (parentDist <= 140) {
            playDoorOnce('frontDoorOpenedSfx');
            end.frontDoorOpen = Math.min(1, (end.frontDoorOpen || 0) + dt * 3.0);
          }
          const parentArrived = plotCtx.stepWalkTowards(parent, cfg.parentTargetX, {
            speed: C.WALK_SPEED * 0.88,
            surface: 'concrete',
            phaseRate: 9.8,
            stepInterval: 0.30,
            threshold: 5
          }, dt);
          if (!parentArrived) {
            end.parentWalking = true;
            end.parentWalkPhase = parent.walkPhase || 0;
          } else {
            end.parentWalking = false;
            parent.pose = 'idle';
            parent.faceDir = 1;
            if (end.frontDoorOpen >= 0.92) {
              end.parentBoardDelay = (end.parentBoardDelay || 0) + dt;
              if (end.parentBoardDelay >= 0.18) {
                end.parentInCar = true;
              }
            }
          }
        }
      } else if (end.parentInCar) {
        end.frontDoorOpen = Math.max(0, (end.frontDoorOpen || 0) - dt * 2.8);
      }

      const lydiaReady = state.lydia.animState === 'inCar';
      const parentReady = !cfg.parentCharId || Boolean(end.parentInCar);
      if (lydiaReady && parentReady) {
        end.stage = 'boardCar';
        end.timer = 0;
        plotCtx.audio.playCarStart();
      }
    } else if (end.stage === 'boardCar') {
      end.timer += dt;
      end.doorOpen = Math.max(0, (end.doorOpen || 0) - dt * 2.6);
      end.frontDoorOpen = Math.max(0, (end.frontDoorOpen || 0) - dt * 2.6);
      if (end.timer > 0.35) end.headlightsOn = true;
      if (end.timer >= 0.9 && end.doorOpen <= 0.01 && end.frontDoorOpen <= 0.01) {
        end.stage = 'driveAway';
        end.timer = 0;
      }
    } else if (end.stage === 'driveAway') {
      end.timer += dt;
      const speed = 150 + end.timer * 380;
      end.carOffsetX += speed * dt;
      if (typeof cfg.onCarOffset === 'function') {
        cfg.onCarOffset(state, end.carOffsetX);
      }
      end.puffTimer -= dt;
      if (end.puffTimer <= 0) {
        plotCtx.spawnCarPuff((cfg.puffOriginX || 0) + end.carOffsetX, cfg.puffY || 560);
        end.puffTimer = 0.1;
      }
      if (end.timer > 1.15) {
        plotCtx.setFadeAlpha((end.timer - 1.15) / 0.65);
      }
      if (end.timer >= 1.8) {
        plotCtx.setFadeAlpha(0);
        plotCtx.finishLevel();
      }
    }
    return true;
  }

  /**
   * Single NPC walking runner operating directly on `state.characters[charId]`.
   * Keeps character position strictly single-source-of-truth inside `state.characters`.
   */
  function startNpcWalk(plotCtx, opts) {
    const state = plotCtx.state;
    const plot = state.plot;
    if (opts.room !== undefined) {
      plotCtx.moveCharacter(opts.charId, opts.room, {
        x: opts.startX,
        faceDir: opts.faceDir,
        pose: opts.walkPose || 'idle'
      });
    } else if (state.characters && state.characters[opts.charId]) {
      const ch = state.characters[opts.charId];
      if (opts.startX !== undefined) ch.x = opts.startX;
      if (opts.faceDir !== undefined) ch.faceDir = opts.faceDir;
      ch.pose = opts.walkPose || 'idle';
    }
    plot.npcWalk = {
      tag: opts.tag || null,
      charId: opts.charId,
      room: opts.onlyInRoom || null,
      targetX: opts.targetX,
      speed: opts.speed || 250,
      surface: opts.surface || 'concrete',
      phaseRate: opts.phaseRate || 10,
      stepInterval: opts.stepInterval || 0.28,
      walkPhase: 0,
      stepTimer: 0,
      arriveFaceDir: opts.arriveFaceDir,
      arrivePose: opts.arrivePose,
      onArrive: opts.onArrive || null
    };
  }

  function stepNpcWalk(plotCtx, dt) {
    const state = plotCtx.state;
    const w = state.plot && state.plot.npcWalk;
    if (!w) return false;
    if (w.room && state.currentRoom !== w.room) return false;
    const ch = state.characters && state.characters[w.charId];
    if (!ch) {
      state.plot.npcWalk = null;
      return false;
    }
    const dir = w.targetX >= ch.x ? 1 : -1;
    ch.faceDir = dir;
    ch.x += dir * w.speed * dt;
    w.walkPhase += dt * w.phaseRate;
    w.stepTimer -= dt;
    if (w.stepTimer <= 0) {
      plotCtx.audio.playFootstep(w.surface);
      w.stepTimer = w.stepInterval;
    }
    const arrived = dir > 0 ? ch.x >= w.targetX : ch.x <= w.targetX;
    if (arrived) {
      ch.x = w.targetX;
      if (w.arriveFaceDir !== undefined) ch.faceDir = w.arriveFaceDir;
      if (w.arrivePose !== undefined) ch.pose = w.arrivePose;
      const cb = w.onArrive;
      state.plot.npcWalk = null;
      if (typeof cb === 'function') cb();
    }
    return true;
  }

  function getActiveSkinEgg(state) {
    const plot = state && state.plot;
    return (plot && (plot.skinEgg || plot.rapunzelEgg)) || null;
  }

  function hasActiveSkinEgg(state) {
    return Boolean(getActiveSkinEgg(state));
  }

  function playSkinEggSfx(plotCtx, kind, phase) {
    const audio = plotCtx && plotCtx.audio;
    if (!audio) return;
    if (kind === 'classic' && typeof audio.playSfx === 'function') {
      audio.playSfx(phase === 'smoke' ? 'smokePop' : 'bombThrow');
    } else if (kind === 'wizard' && typeof audio.playSfx === 'function') {
      audio.playSfx(phase === 'smoke' ? 'transfigurePop' : 'wandCast');
    } else if (kind === 'elsa' && typeof audio.playSfx === 'function') {
      audio.playSfx('iceMagic');
    } else if (kind === 'rainbow' && typeof audio.playSfx === 'function') {
      audio.playSfx('xrayScan');
    } else if (kind === 'aurora') {
      if (phase === 'snore' && typeof audio.playSnore === 'function') {
        audio.playSnore({ cycles: 2, volume: 0.28 });
      } else if (typeof audio.playSfx === 'function') {
        audio.playSfx('sleepMagic');
      }
    } else if (typeof audio.playHint === 'function') {
      audio.playHint();
    }
  }

  function pickWizardAnimal(state, preferredId) {
    const L1D = window.LydiaGame.Content.Level1Dialogues;
    const byId = (L1D && L1D.wizardAnimalById) || {};
    const order = (L1D && L1D.wizardAnimalOrder) || ['frog', 'cat', 'pig', 'bunny', 'owl', 'dog', 'duck'];
    if (preferredId && byId[preferredId]) {
      if (state && state.plot) state.plot.lastWizardAnimal = preferredId;
      return preferredId;
    }
    const last = state && state.plot ? state.plot.lastWizardAnimal : null;
    const pool = order.filter(function (id) { return id !== last && byId[id]; });
    const list = pool.length > 0 ? pool : order.filter(function (id) { return Boolean(byId[id]); });
    const chosen = list.length > 0
      ? list[Math.floor(Math.random() * list.length)]
      : 'frog';
    if (state && state.plot) state.plot.lastWizardAnimal = chosen;
    return chosen;
  }

  /**
   * Shared skin-magic Easter egg controller across all levels & NPCs
   * (supports 'classic', 'wizard', 'rapunzel', 'elsa', 'rainbow', and 'aurora').
   */
  function startSkinMagicEgg(plotCtx, cfg) {
    const state = plotCtx.state;
    const plot = state.plot;
    const C = window.LydiaGame.Constants;
    const L1D = window.LydiaGame.Content.Level1Dialogues;
    const kind = cfg.kind || 'rapunzel';
    const ch = state.characters && state.characters[cfg.charId];
    const targetX = cfg.targetX != null ? cfg.targetX : (ch && ch.x != null ? ch.x : 745);
    const targetY = cfg.targetY != null ? cfg.targetY : C.WALK_Y;
    const skipLydiaNudge = Boolean(cfg.skipLydiaNudge);
    const casterX = cfg.casterX != null ? cfg.casterX : state.lydia.x;
    const casterY = cfg.casterY != null ? cfg.casterY : C.WALK_Y;
    const dir = targetX >= casterX ? 1 : -1;

    let lines = cfg.lines;
    let animalId = cfg.animalId || null;
    if (kind === 'wizard') {
      const byId = (L1D && L1D.wizardAnimalById) || {};
      if (!Array.isArray(lines)) {
        animalId = pickWizardAnimal(state, animalId);
        lines = byId[animalId] || [];
      } else {
        animalId = animalId || (lines[0] && lines[0].speaker) || 'frog';
      }
    }

    if (!skipLydiaNudge) {
      // Ensure enough visual gap so hair tether / frost beam / sleep dust / bomb arc / wand beam reads cleanly on close NPCs
      const isGapWide = kind === 'classic' || kind === 'wizard' || kind === 'aurora';
      const minGap = kind === 'aurora' ? 106 : (isGapWide ? 88 : 76);
      const desiredGap = kind === 'aurora' ? 118 : (isGapWide ? 96 : 82);
      if (Math.abs(targetX - state.lydia.x) < minGap) {
        const lv = window.LydiaGame.Engine && window.LydiaGame.Engine.getLevel(state.level);
        const room = lv && lv.rooms && lv.rooms[state.currentRoom];
        const bounds = room && room.walkBounds ? room.walkBounds : { minX: 120, maxX: 1120 };
        const desiredX = targetX - dir * desiredGap;
        state.lydia.x = Math.max(bounds.minX, Math.min(bounds.maxX, desiredX));
      }
      freezeLydia(state, dir);
      state.lydia.animState = (kind === 'elsa' || kind === 'rainbow' || kind === 'aurora' || kind === 'classic' || kind === 'wizard') ? 'idle' : 'happy';
    }
    const egg = {
      kind: kind,
      animalId: animalId,
      charId: cfg.charId,
      casterId: cfg.casterId || null,
      casterX: cfg.casterX != null ? cfg.casterX : null,
      casterY: cfg.casterY != null ? cfg.casterY : null,
      particleX: cfg.particleX != null ? cfg.particleX : null,
      particleY: cfg.particleY != null ? cfg.particleY : null,
      skipLydiaNudge: skipLydiaNudge,
      size: cfg.size || 'adult',
      targetX: targetX,
      targetY: targetY,
      lines: lines,
      dialogueOpts: cfg.dialogueOpts || null,
      dialogueSeqId: null,
      onDone: cfg.onDone || null,
      phase: 'cast',
      timer: 0,
      castProgress: 0,
      wrapProgress: 0
    };
    plot.skinEgg = egg;
    plot.rapunzelEgg = kind === 'rapunzel' ? egg : null;
    playSkinEggSfx(plotCtx, kind);
  }

  function markNormalTalkIfFirst(state, charId) {
    if (!state || !state.plot || !charId) return;
    if (!state.plot.skinTalkCounts) state.plot.skinTalkCounts = {};
    if (!state.plot.skinTalkCounts[charId]) {
      state.plot.skinTalkCounts[charId] = 1;
    }
  }

  function tryStartSkinMagicEgg(plotCtx, cfg) {
    const state = plotCtx.state;
    if (!state || !state.plot || hasActiveSkinEgg(state) || !cfg) {
      return false;
    }
    const skin = state.skin;
    const lines = cfg.linesBySkin ? cfg.linesBySkin[skin] : (skin === (cfg.kind || 'rapunzel') ? cfg.lines : null);
    if (!lines) return false;
    const talkKey = cfg.talkKey || cfg.charId || '_default';
    if (!state.plot.skinTalkCounts) state.plot.skinTalkCounts = {};
    const nextCount = (state.plot.skinTalkCounts[talkKey] || 0) + 1;
    state.plot.skinTalkCounts[talkKey] = nextCount;
    // Alternate per character in a loop: normal (1, 3, 5...) -> Easter egg (2, 4, 6...)
    if (nextCount % 2 === 1) return false;
    startSkinMagicEgg(plotCtx, Object.assign({}, cfg, { kind: skin, lines: lines }));
    return true;
  }

  function stepSkinMagicEgg(plotCtx, dt) {
    const state = plotCtx.state;
    const plot = state.plot;
    const egg = getActiveSkinEgg(state);
    if (!egg) return false;

    const Easing = window.LydiaGame.Skeleton && window.LydiaGame.Skeleton.EASING;
    const easeOutCubic = (Easing && Easing.easeOutCubic) || function (p) { return 1 - Math.pow(1 - p, 3); };
    const easeInOut = (Easing && Easing.easeInOutCubic) || function (p) { return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; };

    function beginEggDialogue() {
      egg.phase = 'dialogue';
      egg.timer = 0;
      plotCtx.startDialogue(egg.lines, function () {
        const active = getActiveSkinEgg(state);
        if (active) {
          active.phase = 'release';
          active.timer = 0;
          playSkinEggSfx(plotCtx, active.kind, 'smoke');
        }
      }, Object.assign({ locked: true }, egg.dialogueOpts || {}));
      egg.dialogueSeqId = state.dialogue ? state.dialogue.seqId : null;
    }

    const isTransform = egg.kind === 'classic' || egg.kind === 'wizard';
    if (egg.phase === 'cast') {
      egg.timer += dt;
      const castDur = isTransform ? 0.68 : 0.5;
      const p = Math.min(1, egg.timer / castDur);
      egg.castProgress = isTransform ? p : easeOutCubic(p);
      if (p >= 1) {
        egg.phase = 'wrap';
        egg.timer = 0;
        egg.castProgress = 1;
        if (isTransform) {
          playSkinEggSfx(plotCtx, egg.kind, 'smoke');
          const popX = egg.particleX != null ? egg.particleX : egg.targetX;
          const popY = egg.particleY != null
            ? egg.particleY + (egg.size === 'child' ? 38 : 68)
            : egg.targetY - 12;
          const popColors = egg.kind === 'wizard'
            ? ['#ffe478', '#e5a8ff', '#ff9ecb', '#ffffff']
            : ['#ffffff', '#f5f6f8', '#e4e8ee', '#ffe478'];
          plotCtx.spawnPickupParticles(popX, popY, popColors);
        }
      }
    } else if (egg.phase === 'wrap') {
      egg.timer += dt;
      const wrapDur = isTransform ? 0.78 : 0.72;
      const p = Math.min(1, egg.timer / wrapDur);
      egg.wrapProgress = isTransform ? p : easeOutCubic(p);
      if (p >= 1) {
        egg.wrapProgress = 1;
        if (!egg.skipLydiaNudge) state.lydia.animState = 'idle';
        const burstX = egg.particleX != null ? egg.particleX : egg.targetX;
        const burstY = egg.particleY != null
          ? egg.particleY
          : egg.targetY - (egg.size === 'child' ? 92 : 155);
        const colors = egg.kind === 'classic'
          ? ['#ffffff', '#f5f5f2', '#e8ecf0', '#ffe478']
          : egg.kind === 'wizard'
            ? ['#ffe478', '#e5a8ff', '#ff9ecb', '#ffffff']
            : egg.kind === 'elsa'
              ? ['#b8f3ff', '#62d7ff', '#e8fbff', '#ffffff']
              : egg.kind === 'rainbow'
                ? ['#6ef7d8', '#7cf2ff', '#d6ff8a', '#ffffff']
                : egg.kind === 'aurora'
                  ? ['#ff9ec4', '#ffd86b', '#d9b3ff', '#fff7e8']
                  : ['#fae068', '#fff5b8', '#f3c43c', '#ffffff'];
        plotCtx.spawnPickupParticles(burstX, burstY, colors);
        if (egg.kind === 'aurora') {
          // Let the target fall fast asleep & erupt into loud unmistakable snores before sleep-talking!
          egg.phase = 'snore';
          egg.timer = 0;
          playSkinEggSfx(plotCtx, 'aurora', 'snore');
        } else {
          beginEggDialogue();
        }
      }
    } else if (egg.phase === 'snore') {
      egg.castProgress = 1;
      egg.wrapProgress = 1;
      egg.timer += dt;
      if (egg.timer >= 1.15) {
        beginEggDialogue();
      }
    } else if (egg.phase === 'dialogue') {
      egg.castProgress = 1;
      egg.wrapProgress = 1;
      const d = state.dialogue;
      if (!d || !d.blocking || (egg.dialogueSeqId != null && d.seqId !== egg.dialogueSeqId)) {
        egg.phase = 'release';
        egg.timer = 0;
        playSkinEggSfx(plotCtx, egg.kind, 'smoke');
      }
    } else if (egg.phase === 'release') {
      egg.timer += dt;
      const releaseDur = isTransform ? 0.60 : 0.55;
      if (isTransform) {
        egg.wrapProgress = Math.max(0, 1 - egg.timer / releaseDur);
        egg.castProgress = 0;
      } else if (egg.timer <= 0.32) {
        egg.wrapProgress = 1 - easeInOut(Math.min(1, egg.timer / 0.32));
      } else {
        egg.wrapProgress = 0;
        egg.castProgress = 1 - easeInOut(Math.min(1, (egg.timer - 0.32) / 0.23));
      }
      if (egg.timer >= releaseDur) {
        const done = egg.onDone;
        plot.skinEgg = null;
        plot.rapunzelEgg = null;
        if (typeof done === 'function') done();
      }
    }
    return true;
  }

  function startRapunzelHairEgg(plotCtx, cfg) {
    return startSkinMagicEgg(plotCtx, Object.assign({}, cfg, { kind: 'rapunzel' }));
  }

  function tryStartRapunzelHairEgg(plotCtx, cfg) {
    const state = plotCtx.state;
    if (!state || state.skin !== 'rapunzel') return false;
    return tryStartSkinMagicEgg(plotCtx, Object.assign({}, cfg, { kind: 'rapunzel' }));
  }

  function stepRapunzelHairEgg(plotCtx, dt) {
    return stepSkinMagicEgg(plotCtx, dt);
  }

  function tryTriggerSchoolSkinTalk(plotCtx, charId, opts) {
    const L1D = window.LydiaGame.Content.Level1Dialogues;
    const L2D = window.LydiaGame.Content.Level2Dialogues;
    const o = opts || {};
    const isChild = charId === 'sherry' || charId === 'joyce' || charId === 'friend';
    return tryStartSkinMagicEgg(plotCtx, {
      charId: charId,
      targetX: o.targetX,
      targetY: o.targetY,
      size: o.size || (isChild ? 'child' : 'adult'),
      linesBySkin: {
        classic: L1D && L1D.classicBombUncle,
        wizard: L1D && L1D.wizardAnimalById,
        rapunzel: L2D && L2D.rapunzelHairBySpeaker && L2D.rapunzelHairBySpeaker[charId],
        elsa: L2D && L2D.elsaFreezeBySpeaker && L2D.elsaFreezeBySpeaker[charId],
        rainbow: L2D && L2D.rainbowXrayBySpeaker && L2D.rainbowXrayBySpeaker[charId],
        aurora: L2D && L2D.auroraSleepBySpeaker && L2D.auroraSleepBySpeaker[charId]
      },
      onDone: o.onDone || null
    });
  }

  window.LydiaGame.Content.PlotHelpers = {
    freezeLydia: freezeLydia,
    grantActionFeedback: grantActionFeedback,
    checkProximityTrigger: checkProximityTrigger,
    startCarEnding: startCarEnding,
    updateCarEnding: updateCarEnding,
    startNpcWalk: startNpcWalk,
    stepNpcWalk: stepNpcWalk,
    getActiveSkinEgg: getActiveSkinEgg,
    hasActiveSkinEgg: hasActiveSkinEgg,
    markNormalTalkIfFirst: markNormalTalkIfFirst,
    pickWizardAnimal: pickWizardAnimal,
    startSkinMagicEgg: startSkinMagicEgg,
    tryStartSkinMagicEgg: tryStartSkinMagicEgg,
    stepSkinMagicEgg: stepSkinMagicEgg,
    tryTriggerSchoolSkinTalk: tryTriggerSchoolSkinTalk,
    startRapunzelHairEgg: startRapunzelHairEgg,
    tryStartRapunzelHairEgg: tryStartRapunzelHairEgg,
    stepRapunzelHairEgg: stepRapunzelHairEgg
  };
})();
