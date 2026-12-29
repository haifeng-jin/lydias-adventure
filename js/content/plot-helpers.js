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
    state.phase = 'ending';
    state.hintTimer = 0;
    state.hoveredHotspotId = null;
    state.lydia.animState = 'walk';
    state.lydia.targetX = cfg.targetX;
    state.lydia.faceDir = cfg.faceDir;
    state.ending = Engine && typeof Engine.createEndingState === 'function'
      ? Engine.createEndingState({
          stage: 'walkToCar',
          headlightsOn: Boolean(cfg.initialHeadlights)
        })
      : {
          stage: 'walkToCar',
          timer: 0,
          carOffsetX: 0,
          doorOpen: 0,
          headlightsOn: Boolean(cfg.initialHeadlights),
          puffTimer: 0
        };
    state.ending._cfg = cfg;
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

    if (end.stage === 'walkToCar') {
      end.doorOpen = Math.min(1, end.doorOpen + dt * 2.8);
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

  window.LydiaGame.Content.PlotHelpers = {
    freezeLydia: freezeLydia,
    grantActionFeedback: grantActionFeedback,
    checkProximityTrigger: checkProximityTrigger,
    startCarEnding: startCarEnding,
    updateCarEnding: updateCarEnding,
    startNpcWalk: startNpcWalk,
    stepNpcWalk: stepNpcWalk
  };
})();
