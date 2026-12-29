(function () {
  window.LydiaGame = window.LydiaGame || {};

  const levels = {};
  let levelOrder = [];
  let hudIcons = {};

  let canvas = null;
  let ctx = null;
  let dom = {};
  let state = null;
  let lastTimestamp = 0;
  let elapsedTime = 0;
  let rafId = null;
  let lastHudSignature = '';

  function registerLevel(levelDef) {
    if (!levelDef || levelDef.id == null) return;
    levels[levelDef.id] = levelDef;
    if (levelOrder.indexOf(levelDef.id) === -1) {
      levelOrder.push(levelDef.id);
    }
  }

  function getLevel(id) {
    return levels[id] || levels[levelOrder[0]];
  }

  function activeLevel() {
    return getLevel(state.level);
  }

  function createStateForLevel(levelId) {
    const C = window.LydiaGame.Constants;
    const Dialogue = window.LydiaGame.Dialogue;
    const lvDef = getLevel(levelId);
    const startRoom = lvDef.initialRoom;
    const spawnX = lvDef.initialSpawnX != null ? lvDef.initialSpawnX : 350;
    const plotState = typeof lvDef.createPlotState === 'function' ? lvDef.createPlotState() : {};
    const visited = {};
    const mapId = typeof lvDef.getRoomMapId === 'function' ? lvDef.getRoomMapId(startRoom) : startRoom;
    visited[mapId] = true;
    const World = window.LydiaGame.World;
    const initialChars = typeof lvDef.createInitialCharacters === 'function' ? lvDef.createInitialCharacters() : {};
    const charStore = World ? World.createCharacterStore(initialChars) : {};
    if (World) {
      charStore.lydia = World.createCharacterStore({ lydia: { room: startRoom, x: spawnX, faceDir: 1 } }).lydia;
    }

    const newState = {
      level: lvDef.id,
      phase: 'title',
      currentRoom: startRoom,
      visitedRooms: visited,
      characters: charStore,
      task: World ? World.createTaskState(null) : { id: null, label: '', reminder: null },
      plot: plotState,
      lydia: {
        x: spawnX,
        y: C.WALK_Y,
        targetX: spawnX,
        faceDir: 1,
        animState: 'idle',
        animTimer: 0,
        walkPhase: 0,
        stepTimer: 0,
        pendingAction: null,
        motion: {
          prevX: spawnX,
          vx: 0,
          speedNorm: 0,
          lean: 0,
          hairLag: 0,
          hairVel: 0,
          skirtSway: 0,
          skirtVel: 0
        }
      },
      speech: {
        speaker: null,
        talking: false,
        mouthOpen: 0,
        energy: 0,
        phase: 0
      },
      skeleton: window.LydiaGame.Skeleton ? window.LydiaGame.Skeleton.createPoseStore() : { entries: {} },
      pointer: {
        x: C.WIDTH / 2,
        y: C.HEIGHT * 0.55,
        active: false
      },
      dialogue: Dialogue.createEmptyDialogue('选择第一关或第二关，陪 Lydia 一起开始今天的上学冒险吧！'),
      hoveredHotspotId: null,
      hintTimer: 0,
      tapRipple: null,
      particles: [],
      transition: {
        active: false,
        alpha: 0,
        dir: 1,
        targetRoom: null,
        targetSpawnX: 0,
        targetFaceDir: 1
      },
      ending: {
        stage: null,
        timer: 0,
        carOffsetX: 0,
        doorOpen: 0,
        headlightsOn: false,
        puffTimer: 0
      },
      stats: {
        startTime: Date.now(),
        roomChanges: 0,
        inspections: 0
      }
    };
    if (World) {
      World.syncMainTask(newState, lvDef);
    }
    return newState;
  }

  function cacheDom() {
    dom = {
      roomBadge: document.getElementById('room-badge'),
      roomMap: document.getElementById('room-map'),
      inventoryTray: document.getElementById('inventory-tray'),
      btnLevels: document.getElementById('btn-levels'),
      btnHint: document.getElementById('btn-hint'),
      btnAudio: document.getElementById('btn-audio'),
      btnRestart: document.getElementById('btn-restart'),
      canvas: document.getElementById('game-canvas'),
      overlayStart: document.getElementById('overlay-start'),
      btnStartL1: document.getElementById('btn-start-l1'),
      btnStartL2: document.getElementById('btn-start-l2'),
      overlayComplete: document.getElementById('overlay-complete'),
      completeTitle: document.getElementById('complete-title'),
      completeDesc: document.getElementById('complete-desc'),
      completeItems: document.getElementById('complete-items'),
      completeStats: document.getElementById('complete-stats'),
      btnNextLevel: document.getElementById('btn-next-level'),
      btnReplay: document.getElementById('btn-replay'),
      btnBackLevels: document.getElementById('btn-back-levels'),
      dialogueBox: document.getElementById('dialogue-box'),
      dialogueSpeaker: document.getElementById('dialogue-speaker'),
      dialogueText: document.getElementById('dialogue-text'),
      dialogueNext: document.getElementById('dialogue-next')
    };
    canvas = dom.canvas;
    ctx = canvas ? canvas.getContext('2d') : null;
  }

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const C = window.LydiaGame.Constants;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(C.WIDTH * dpr);
    canvas.height = Math.round(C.HEIGHT * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function syncHud() {
    const AudioFX = window.LydiaGame.Audio;
    const World = window.LydiaGame.World;
    const lv = activeLevel();
    if (World) {
      World.syncMainTask(state, lv);
    }
    const room = lv.rooms[state.currentRoom];
    if (dom.roomBadge && room) {
      dom.roomBadge.textContent = room.name;
    }

    if (dom.roomMap && lv.roomMapOrder) {
      const mappedCurrent = typeof lv.getRoomMapId === 'function' ? lv.getRoomMapId(state.currentRoom) : state.currentRoom;
      dom.roomMap.innerHTML = lv.roomMapOrder
        .map(function (item, idx) {
          const isCurrent = item.id === mappedCurrent;
          const isVisited = Boolean(state.visitedRooms[item.id]);
          const cls = 'room-pill' + (isCurrent ? ' is-current' : '') + (isVisited ? ' is-visited' : '');
          const arrow = idx < lv.roomMapOrder.length - 1 ? '<span class="room-arrow" aria-hidden="true">›</span>' : '';
          return '<span class="' + cls + '" data-room="' + item.id + '">' + item.label + '</span>' + arrow;
        })
        .join('');
    }

    if (dom.inventoryTray && typeof lv.getHudSlots === 'function') {
      const slots = lv.getHudSlots(state);
      const sig = JSON.stringify(slots);
      if (sig !== lastHudSignature) {
        const prevMap = {};
        const prevNodes = dom.inventoryTray.querySelectorAll('.inv-slot');
        for (let i = 0; i < prevNodes.length; i++) {
          prevMap[prevNodes[i].id] = prevNodes[i].classList.contains('is-collected');
        }
        dom.inventoryTray.innerHTML = slots
          .map(function (s) {
            const cls = 'inv-slot' + (s.collected ? ' is-collected' : '');
            const icon = hudIcons[s.iconType] || '';
            return (
              '<div id="' + s.id + '" class="' + cls + '" aria-label="' + s.label + (s.collected ? '：已完成' : '：未完成') + '">' +
              '<span class="inv-icon" aria-hidden="true">' + icon + '</span>' +
              '<span class="inv-label">' + s.label + '</span>' +
              '<span class="inv-check" aria-hidden="true">✓</span>' +
              '</div>'
            );
          })
          .join('');
        slots.forEach(function (s) {
          if (s.collected && prevMap[s.id] === false) {
            const el = document.getElementById(s.id);
            if (el) {
              void el.offsetWidth;
              el.classList.add('just-picked');
            }
          }
        });
        lastHudSignature = sig;
      }
    }

    if (dom.btnAudio) {
      dom.btnAudio.textContent = AudioFX.isMuted() ? '🔇' : '🔊';
    }
    if (dom.btnHint) {
      dom.btnHint.classList.toggle('is-active', state.hintTimer > 0);
    }
  }

  function spawnPickupParticles(x, y, colors) {
    const cols = colors || ['#ffe382', '#fff7d2', '#f2b84b', '#e06d53', '#9ac9ae'];
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + Math.random() * 0.25;
      const spd = 65 + Math.random() * 115;
      state.particles.push({
        kind: 'star',
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        size: 7 + Math.random() * 7,
        life: 0.72 + Math.random() * 0.28,
        maxLife: 1.0,
        color: cols[i % cols.length]
      });
    }
  }

  function spawnCarPuff(x, y) {
    state.particles.push({
      kind: 'puff',
      x: x,
      y: y,
      vx: -45 - Math.random() * 35,
      vy: -14 - Math.random() * 16,
      size: 12 + Math.random() * 10,
      life: 0.55,
      maxLife: 0.55
    });
  }

  function triggerRoomTransition(targetRoom, spawnX, faceDir) {
    const AudioFX = window.LydiaGame.Audio;
    const Dialogue = window.LydiaGame.Dialogue;
    if (state.transition.active) return;
    Dialogue.cancel(state);
    AudioFX.playDoor();
    state.phase = 'transition';
    state.hoveredHotspotId = null;
    state.hintTimer = 0;
    state.transition = {
      active: true,
      alpha: 0,
      dir: 1,
      targetRoom: targetRoom,
      targetSpawnX: spawnX,
      targetFaceDir: faceDir
    };
    syncHud();
  }

  function finishLevel() {
    const lv = activeLevel();
    state.phase = 'complete';
    const secs = Math.max(1, Math.round((Date.now() - state.stats.startTime) / 1000));
    const cfg = typeof lv.getCompletionConfig === 'function' ? lv.getCompletionConfig(state) : {};
    if (dom.completeTitle) dom.completeTitle.textContent = cfg.title || '关卡完成！';
    if (dom.completeDesc) dom.completeDesc.textContent = cfg.desc || '';
    if (dom.completeItems && cfg.chips) {
      dom.completeItems.innerHTML = cfg.chips
        .map(function (c) {
          return '<div class="complete-chip">' + c + '</div>';
        })
        .join('');
    }
    if (dom.btnNextLevel) {
      if (cfg.nextLevelId && levels[cfg.nextLevelId]) {
        dom.btnNextLevel.classList.remove('is-hidden');
        dom.btnNextLevel.dataset.nextLevel = String(cfg.nextLevelId);
      } else {
        dom.btnNextLevel.classList.add('is-hidden');
      }
    }
    if (dom.completeStats) {
      dom.completeStats.textContent =
        '用时 ' + secs + ' 秒 · 切换房间 ' + state.stats.roomChanges + ' 次 · 调查互动 ' + state.stats.inspections + ' 次';
    }
    if (dom.overlayComplete) dom.overlayComplete.classList.remove('is-hidden');
    syncHud();
  }

  function remindMainTask(plotCtx) {
    const World = window.LydiaGame.World;
    const Dialogue = window.LydiaGame.Dialogue;
    if (!World) return false;
    World.syncMainTask(state, activeLevel());
    const lines = World.getTaskReminderLines(state);
    if (lines.length > 0) {
      Dialogue.start(state, lines);
      return true;
    }
    return false;
  }

  function makePlotContext() {
    const Dialogue = window.LydiaGame.Dialogue;
    const AudioFX = window.LydiaGame.Audio;
    const World = window.LydiaGame.World;
    const ctxObj = {
      state: state,
      audio: AudioFX,
      startDialogue: function (lines, onComplete) {
        Dialogue.start(state, lines, onComplete);
      },
      setPassiveDialogue: function (speaker, text) {
        Dialogue.setPassive(state, speaker, text);
      },
      moveCharacter: function (charId, roomId, opts) {
        return World ? World.setCharacterLocation(state, charId, roomId, opts) : null;
      },
      getCharacter: function (charId) {
        return World ? World.getCharacter(state, charId) : null;
      },
      getCharacterRoom: function (charId) {
        return World ? World.getCharacterRoom(state, charId) : null;
      },
      isCharacterInRoom: function (charId, roomId) {
        return World ? World.isCharacterInRoom(state, charId, roomId) : false;
      },
      setMainTask: function (taskDef) {
        return World ? World.setMainTask(state, taskDef) : null;
      },
      getMainTask: function () {
        return World ? World.syncMainTask(state, activeLevel()) : null;
      },
      remindMainTask: function () {
        return remindMainTask(ctxObj);
      },
      syncHud: syncHud,
      spawnPickupParticles: spawnPickupParticles,
      spawnCarPuff: spawnCarPuff,
      transitionToRoom: triggerRoomTransition,
      finishLevel: finishLevel
    };
    return ctxObj;
  }

  function startLevel(levelId) {
    const AudioFX = window.LydiaGame.Audio;
    const Dialogue = window.LydiaGame.Dialogue;
    AudioFX.unlock();
    AudioFX.stopVoice();
    AudioFX.playHint();
    state = createStateForLevel(levelId);
    lastHudSignature = '';
    if (dom.overlayStart) dom.overlayStart.classList.add('is-hidden');
    if (dom.overlayComplete) dom.overlayComplete.classList.add('is-hidden');
    state.phase = 'playing';
    state.stats.startTime = Date.now();
    syncHud();
    const lv = activeLevel();
    if (typeof lv.onStart === 'function') {
      lv.onStart(makePlotContext());
    }
  }

  function showLevelSelect() {
    const AudioFX = window.LydiaGame.Audio;
    const Dialogue = window.LydiaGame.Dialogue;
    AudioFX.unlock();
    Dialogue.cancel(state);
    state.phase = 'title';
    if (dom.overlayComplete) dom.overlayComplete.classList.add('is-hidden');
    if (dom.overlayStart) dom.overlayStart.classList.remove('is-hidden');
    Dialogue.setPassive(state, 'lydia', '选择第一关或第二关，陪 Lydia 一起开始今天的上学冒险吧！');
  }

  function resetLevel(autoStart) {
    if (autoStart) {
      startLevel(state.level);
    } else {
      showLevelSelect();
    }
  }

  function triggerHint() {
    const AudioFX = window.LydiaGame.Audio;
    if (state.phase !== 'playing') return;
    AudioFX.unlock();
    AudioFX.playHint();
    state.hintTimer = 3.2;
    syncHud();
  }

  function executeHotspotAction(hs) {
    const World = window.LydiaGame.World;
    const lv = activeLevel();
    const plotCtx = makePlotContext();
    state.lydia.faceDir = hs.faceDir || state.lydia.faceDir;
    state.lydia.pendingAction = null;

    if (World) {
      World.syncMainTask(state, lv);
      if (World.isHotspotOffTask(state, hs)) {
        state.stats.inspections += 1;
        remindMainTask(plotCtx);
        return;
      }
    }

    if (hs.type === 'portal') {
      triggerRoomTransition(hs.targetRoom, hs.targetSpawnX, hs.targetFaceDir);
      return;
    }

    if (typeof lv.onHotspotAction === 'function') {
      const res = lv.onHotspotAction(plotCtx, hs);
      if (res === 'remind' || res === false) {
        remindMainTask(plotCtx);
      }
    }
  }

  function clientToLogical(clientX, clientY) {
    const C = window.LydiaGame.Constants;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: 0, y: 0 };
    return {
      x: ((clientX - rect.left) / rect.width) * C.WIDTH,
      y: ((clientY - rect.top) / rect.height) * C.HEIGHT
    };
  }

  function findHotspotAt(x, y, pad) {
    const lv = activeLevel();
    const hotspots = lv.getVisibleHotspots(state.currentRoom, state);
    const priority = { item: 4, action: 4, npc: 3, portal: 2, inspect: 1 };
    let best = null;
    let bestScore = -1;
    for (let i = 0; i < hotspots.length; i++) {
      const hs = hotspots[i];
      const r = hs.rect;
      if (x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad) {
        const score = priority[hs.type] || 0;
        if (score > bestScore) {
          best = hs;
          bestScore = score;
        }
      }
    }
    return best;
  }

  function handleCanvasPointerDown(ev) {
    const C = window.LydiaGame.Constants;
    const AudioFX = window.LydiaGame.Audio;
    const Dialogue = window.LydiaGame.Dialogue;
    const lv = activeLevel();

    AudioFX.unlock();
    if (state.phase !== 'playing') return;
    if (state.dialogue.blocking) {
      ev.preventDefault();
      Dialogue.advance(state);
      return;
    }
    if (typeof lv.isInputBlocked === 'function' && lv.isInputBlocked(state)) {
      return;
    }

    const pt = clientToLogical(ev.clientX, ev.clientY);
    const pad = ev.pointerType === 'touch' || ev.pointerType === 'pen' ? 16 : 6;
    const hs = findHotspotAt(pt.x, pt.y, pad);
    const room = lv.rooms[state.currentRoom];

    if (hs) {
      state.lydia.pendingAction = hs;
      state.lydia.targetX = hs.walkTargetX;
      state.tapRipple = {
        x: hs.rect.x + hs.rect.w / 2,
        y: Math.min(C.WALK_Y + 6, hs.rect.y + hs.rect.h - 10),
        life: 0.48,
        maxLife: 0.48,
        isHotspot: true
      };
      if (Math.abs(state.lydia.x - hs.walkTargetX) <= 12) {
        executeHotspotAction(hs);
      }
      return;
    }

    state.lydia.pendingAction = null;
    const clampedX = Math.max(room.walkBounds.minX, Math.min(room.walkBounds.maxX, pt.x));
    state.lydia.targetX = clampedX;
    state.tapRipple = { x: clampedX, y: C.WALK_Y + 4, life: 0.42, maxLife: 0.42, isHotspot: false };
  }

  function handleCanvasPointerMove(ev) {
    if (ev.pointerType !== 'touch') {
      const pt = clientToLogical(ev.clientX, ev.clientY);
      state.pointer = { x: pt.x, y: pt.y, active: true };
      if (state.phase !== 'playing' || state.dialogue.blocking) {
        state.hoveredHotspotId = null;
        return;
      }
      const hs = findHotspotAt(pt.x, pt.y, 6);
      state.hoveredHotspotId = hs ? hs.id : null;
      return;
    }
    if (state.phase !== 'playing' || state.dialogue.blocking) {
      state.hoveredHotspotId = null;
    }
  }

  function updateParticles(dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        state.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind !== 'puff') p.vy += 170 * dt;
    }
  }

  function updateCharacterDynamics(dt) {
    const C = window.LydiaGame.Constants;
    const AudioFX = window.LydiaGame.Audio;
    if (!state) return;

    // 1. Active speech & real-time lip-sync envelope
    if (!state.speech) {
      state.speech = { speaker: null, talking: false, mouthOpen: 0, energy: 0, phase: 0 };
    }
    const sp = state.speech;
    const d = state.dialogue;
    const voiceActive = typeof AudioFX.isVoiceActive === 'function' ? AudioFX.isVoiceActive() : false;
    const dialogueSpeaking = Boolean(d && d.blocking && (d.waitingForVoice || d.shownChars < d.fullText.length || voiceActive));
    const passiveVoiceSpeaking = Boolean(d && !d.blocking && voiceActive && d.speaker);
    const isTalking = dialogueSpeaking || passiveVoiceSpeaking;

    if (isTalking) {
      sp.speaker = d.speaker || 'lydia';
      sp.talking = true;
      sp.phase += dt;
      const lvl = typeof AudioFX.getVoiceLevel === 'function' ? AudioFX.getVoiceLevel() : -1;
      let targetMouth = 0;
      if (lvl > 0 || (lvl === 0 && voiceActive && !AudioFX.isMuted())) {
        targetMouth = lvl > 0.02 ? Math.min(1, Math.max(0.05, lvl)) : lvl;
      } else {
        const p = sp.phase;
        const syl = Math.max(0, Math.sin(p * 15.5) * 0.55 + Math.sin(p * 23.0 + 1.1) * 0.3 + 0.25);
        const breathPause = Math.sin(p * 3.1) > -0.68 ? 1 : 0.08;
        targetMouth = Math.min(1, syl * breathPause);
      }
      sp.mouthOpen += (targetMouth - sp.mouthOpen) * Math.min(1, dt * 22);
      const targetEnergy = Math.min(1, 0.38 + targetMouth * 0.8);
      sp.energy += (targetEnergy - sp.energy) * Math.min(1, dt * 10);
    } else {
      sp.talking = false;
      sp.mouthOpen *= Math.max(0, 1 - dt * 16);
      sp.energy *= Math.max(0, 1 - dt * 10);
      if (sp.mouthOpen < 0.01) sp.mouthOpen = 0;
      if (sp.energy < 0.01) sp.energy = 0;
    }

    // 2. Lydia velocity & damped spring secondary motion (lean, hair buns, skirt hem)
    if (state.lydia) {
      if (!state.lydia.motion) {
        state.lydia.motion = {
          prevX: state.lydia.x,
          vx: 0,
          speedNorm: 0,
          lean: 0,
          hairLag: 0,
          hairVel: 0,
          skirtSway: 0,
          skirtVel: 0
        };
      }
      const m = state.lydia.motion;
      const rawVx = (state.lydia.x - m.prevX) / Math.max(dt, 0.004);
      m.prevX = state.lydia.x;
      const clampedVx = Math.max(-420, Math.min(420, rawVx));
      m.vx += (clampedVx - m.vx) * Math.min(1, dt * 14);
      m.speedNorm = Math.min(1, Math.abs(m.vx) / C.WALK_SPEED);

      const dirSign = state.lydia.faceDir >= 0 ? 1 : -1;
      const localVx = m.vx * dirSign;

      const targetLean = state.lydia.animState === 'walk'
        ? Math.sign(m.vx || dirSign) * dirSign * m.speedNorm * 0.075
        : 0;
      m.lean += (targetLean - m.lean) * Math.min(1, dt * 10);

      const targetHair = -localVx * 0.015;
      m.hairVel = Math.max(-80, Math.min(80, m.hairVel + ((targetHair - m.hairLag) * 140 - m.hairVel * 14) * dt));
      m.hairLag = Math.max(-9, Math.min(9, m.hairLag + m.hairVel * dt));

      const targetSkirt = -localVx * 0.024;
      m.skirtVel = Math.max(-80, Math.min(80, m.skirtVel + ((targetSkirt - m.skirtSway) * 110 - m.skirtVel * 12) * dt));
      m.skirtSway = Math.max(-10, Math.min(10, m.skirtSway + m.skirtVel * dt));
    }
  }

  function update(dt) {
    const C = window.LydiaGame.Constants;
    const AudioFX = window.LydiaGame.Audio;
    const Dialogue = window.LydiaGame.Dialogue;
    const lv = activeLevel();
    const plotCtx = makePlotContext();

    elapsedTime += dt;
    if (state.hintTimer > 0) {
      state.hintTimer = Math.max(0, state.hintTimer - dt);
      if (state.hintTimer === 0) syncHud();
    }
    if (state.tapRipple) {
      state.tapRipple.life -= dt;
      if (state.tapRipple.life <= 0) state.tapRipple = null;
    }
    updateParticles(dt);
    Dialogue.update(state, dt);

    // Room fade transition
    if (state.transition.active) {
      const tr = state.transition;
      tr.alpha += tr.dir * dt * 3.1;
      if (tr.dir > 0 && tr.alpha >= 1) {
        tr.alpha = 1;
        state.currentRoom = tr.targetRoom;
        const mapId = typeof lv.getRoomMapId === 'function' ? lv.getRoomMapId(tr.targetRoom) : tr.targetRoom;
        state.visitedRooms[mapId] = true;
        state.lydia.x = tr.targetSpawnX;
        state.lydia.targetX = tr.targetSpawnX;
        state.lydia.faceDir = tr.targetFaceDir;
        state.lydia.animState = 'idle';
        state.lydia.pendingAction = null;
        if (window.LydiaGame.World) {
          window.LydiaGame.World.setCharacterLocation(state, 'lydia', tr.targetRoom, {
            x: tr.targetSpawnX,
            faceDir: tr.targetFaceDir
          });
        }
        if (window.LydiaGame.Skeleton) {
          window.LydiaGame.Skeleton.resetPoseStore(state);
        }
        state.stats.roomChanges += 1;
        if (typeof lv.onEnterRoom === 'function') {
          lv.onEnterRoom(plotCtx, tr.targetRoom, 'midpoint');
        }
        syncHud();
        tr.dir = -1;
      } else if (tr.dir < 0 && tr.alpha <= 0) {
        tr.alpha = 0;
        tr.active = false;
        state.phase = 'playing';
        if (typeof lv.onEnterRoom === 'function') {
          lv.onEnterRoom(plotCtx, state.currentRoom, 'ready');
        }
      }
      updateCharacterDynamics(dt);
      return;
    }

    // Level-specific update (endings, custom animations, proximity events)
    if (typeof lv.onUpdate === 'function') {
      const handled = lv.onUpdate(plotCtx, dt);
      if (handled === true) {
        updateCharacterDynamics(dt);
        return;
      }
    }

    // Standard walking & pending action execution
    if (state.phase === 'playing') {
      if (state.lydia.animState === 'pickup') {
        state.lydia.animTimer -= dt;
        if (state.lydia.animTimer <= 0) state.lydia.animState = 'idle';
      }

      const busy =
        state.lydia.animState === 'pickup' ||
        (typeof lv.isInputBlocked === 'function' && lv.isInputBlocked(state));

      if (!state.dialogue.blocking && !busy) {
        const dx = state.lydia.targetX - state.lydia.x;
        if (Math.abs(dx) > 5) {
          const dir = dx > 0 ? 1 : -1;
          state.lydia.faceDir = dir;
          state.lydia.animState = 'walk';
          const move = Math.min(Math.abs(dx), C.WALK_SPEED * dt);
          state.lydia.x += dir * move;
          state.lydia.walkPhase += dt * 11.5;
          state.lydia.stepTimer -= dt;
          if (state.lydia.stepTimer <= 0) {
            const room = lv.rooms[state.currentRoom];
            AudioFX.playFootstep(room ? room.surface : 'wood');
            state.lydia.stepTimer = 0.27;
          }
        } else {
          state.lydia.x = state.lydia.targetX;
          if (state.lydia.animState === 'walk') state.lydia.animState = 'idle';
          if (state.lydia.pendingAction) {
            executeHotspotAction(state.lydia.pendingAction);
          }
        }
      }

      if (typeof lv.onPostMove === 'function') {
        lv.onPostMove(plotCtx);
      }
    }

    updateCharacterDynamics(dt);
  }

  function loop(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
    lastTimestamp = timestamp;
    update(dt);
    if (ctx) {
      window.LydiaGame.StageRenderer.render(ctx, activeLevel(), state, elapsedTime);
    }
    rafId = window.requestAnimationFrame(loop);
  }

  function handleMuteToggle() {
    const AudioFX = window.LydiaGame.Audio;
    const Dialogue = window.LydiaGame.Dialogue;
    const nowMuted = AudioFX.toggleMute();
    if (nowMuted) {
      Dialogue.onMuted(state);
    }
    syncHud();
  }

  function bindEvents() {
    const AudioFX = window.LydiaGame.Audio;
    const Dialogue = window.LydiaGame.Dialogue;
    window.addEventListener('resize', resizeCanvas);
    if (canvas) {
      canvas.addEventListener('pointerdown', handleCanvasPointerDown);
      canvas.addEventListener('pointermove', handleCanvasPointerMove);
      canvas.addEventListener('pointerleave', function () {
        state.hoveredHotspotId = null;
        if (state.pointer) state.pointer.active = false;
      });
    }
    if (dom.dialogueBox) {
      dom.dialogueBox.addEventListener('click', function () {
        AudioFX.unlock();
        if (state.phase === 'playing' && state.dialogue.blocking) Dialogue.advance(state);
      });
    }
    if (dom.btnStartL1) dom.btnStartL1.addEventListener('click', function () { startLevel(1); });
    if (dom.btnStartL2) dom.btnStartL2.addEventListener('click', function () { startLevel(2); });
    if (dom.btnLevels) dom.btnLevels.addEventListener('click', showLevelSelect);
    if (dom.btnBackLevels) dom.btnBackLevels.addEventListener('click', showLevelSelect);
    if (dom.btnNextLevel) {
      dom.btnNextLevel.addEventListener('click', function () {
        const nextId = Number(dom.btnNextLevel.dataset.nextLevel) || 2;
        startLevel(nextId);
      });
    }
    if (dom.btnReplay) dom.btnReplay.addEventListener('click', function () { resetLevel(true); });
    if (dom.btnHint) dom.btnHint.addEventListener('click', triggerHint);
    if (dom.btnAudio) dom.btnAudio.addEventListener('click', handleMuteToggle);
    if (dom.btnRestart) dom.btnRestart.addEventListener('click', function () { resetLevel(true); });

    window.addEventListener('keydown', function (ev) {
      if (ev.code === 'Space' && state.phase === 'playing') {
        ev.preventDefault();
        triggerHint();
      } else if (ev.code === 'Enter' && state.phase === 'playing' && state.dialogue.blocking) {
        ev.preventDefault();
        Dialogue.advance(state);
      } else if (ev.key === 'm' || ev.key === 'M') {
        handleMuteToggle();
      }
    });
  }

  function init(config) {
    cacheDom();
    if (!canvas || !ctx) return;
    const cfg = config || {};
    hudIcons = cfg.hudIcons || {};
    window.LydiaGame.Dialogue.configure({
      dom: {
        box: dom.dialogueBox,
        speaker: dom.dialogueSpeaker,
        text: dom.dialogueText,
        next: dom.dialogueNext
      },
      speakers: cfg.speakers || {}
    });
    state = createStateForLevel(levelOrder[0] || 1);
    resizeCanvas();
    syncHud();
    window.LydiaGame.Dialogue.syncDom(state);
    bindEvents();
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = window.requestAnimationFrame(loop);
  }

  window.LydiaGame.Engine = {
    registerLevel: registerLevel,
    getLevel: getLevel,
    createStateForLevel: createStateForLevel,
    init: init,
    startLevel: startLevel,
    resetLevel: resetLevel,
    showLevelSelect: showLevelSelect,
    getState: function () { return state; }
  };
})();
