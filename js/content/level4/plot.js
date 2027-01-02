(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  const PlotHelpers = window.LydiaGame.Content.PlotHelpers;
  const Scene = window.LydiaGame.Scenes.Level4;
  const GRID = Scene.GRID;

  const MAX_ACTIVE_WALKERS = 4;
  const PRINCESS_SPEED = 240;

  const PRINCESS_DEFS = [
    { id: 'classic', poseId: 'lydia_classic', skin: 'classic', name: '可爱宝贝', accent: '#ef8354', row: 0, col: 1 },
    { id: 'rainbow', poseId: 'lydia_rainbow', skin: 'rainbow', name: '彩虹公主', accent: '#e82c8b', row: 1, col: 1 },
    { id: 'elsa', poseId: 'lydia_elsa', skin: 'elsa', name: '艾莎公主', accent: '#2aa8d8', row: 2, col: 1 },
    { id: 'rapunzel', poseId: 'lydia_rapunzel', skin: 'rapunzel', name: '长发公主', accent: '#9f4bc0', row: 3, col: 1 },
    { id: 'wizard', poseId: 'lydia_wizard', skin: 'wizard', name: '魔法少女', accent: '#9b2936', row: 4, col: 1 },
    { id: 'aurora', poseId: 'lydia_aurora', skin: 'aurora', name: '睡美人', accent: '#d84a83', row: 2, col: 2 }
  ];

  const NPC_POOL = [
    { charId: 'mom', size: 'adult', speed: 62 },
    { charId: 'dad', size: 'adult', speed: 60 },
    { charId: 'teacher', size: 'adult', speed: 56 },
    { charId: 'sarah', size: 'adult', speed: 60 },
    { charId: 'sonali', size: 'adult', speed: 58 },
    { charId: 'sherry', size: 'child', speed: 68 },
    { charId: 'joyce', size: 'child', speed: 64 },
    { charId: 'friend', size: 'child', speed: 72 },
    { charId: 'fanfan', size: 'child', speed: 68 },
    { charId: 'linlin', size: 'child', speed: 66 },
    { charId: 'misoOwner', size: 'adult', speed: 58 },
    { charId: 'miso', size: 'child', speed: 70 }
  ];

  function createPrincessState(def) {
    const x = GRID.cellCenterX(def.col);
    const y = GRID.laneY(def.row);
    return {
      id: def.id,
      poseId: def.poseId,
      skin: def.skin,
      name: def.name,
      accent: def.accent,
      row: def.row,
      col: def.col,
      sortRow: def.row,
      targetRow: def.row,
      targetCol: def.col,
      x: x,
      y: y,
      targetX: x,
      targetY: y,
      faceDir: 1,
      walking: false,
      animState: 'idle',
      animTimer: 0,
      walkPhase: 0,
      stepTimer: 0,
      motion: { speedNorm: 0, lean: 0, hairLag: 0, skirtSway: 0 }
    };
  }

  function createPlotState() {
    return {
      princesses: PRINCESS_DEFS.map(createPrincessState),
      selectedId: PRINCESS_DEFS[0].id,
      walkers: [],
      nextUid: 1,
      spawnTimer: 1.4,
      hoverCell: null,
      skinEgg: null,
      rapunzelEgg: null,
      encounters: 0
    };
  }

  function getMagicLines(charId, skin) {
    const L1D = window.LydiaGame.Content.Level1Dialogues;
    const L2D = window.LydiaGame.Content.Level2Dialogues;
    const L6D = window.LydiaGame.Content.Level6ParkDialogues;
    if (skin === 'classic') {
      return L1D && L1D.classicBombUncle && L1D.classicBombUncle.length > 0
        ? [L1D.classicBombUncle[0]]
        : null;
    }
    if (skin === 'wizard') {
      return L1D && L1D.wizardAnimalById ? L1D.wizardAnimalById : null;
    }
    if (charId === 'mom') {
      return L1D && L1D.skinEggBySkin && L1D.skinEggBySkin[skin];
    }
    if (L6D && L6D.skinMagicBySpeaker && L6D.skinMagicBySpeaker[charId] && L6D.skinMagicBySpeaker[charId][skin]) {
      return L6D.skinMagicBySpeaker[charId][skin];
    }
    if (!L2D) return null;
    if (skin === 'rapunzel') return L2D.rapunzelHairBySpeaker && L2D.rapunzelHairBySpeaker[charId];
    if (skin === 'elsa') return L2D.elsaFreezeBySpeaker && L2D.elsaFreezeBySpeaker[charId];
    if (skin === 'rainbow') return L2D.rainbowXrayBySpeaker && L2D.rainbowXrayBySpeaker[charId];
    if (skin === 'aurora') return L2D.auroraSleepBySpeaker && L2D.auroraSleepBySpeaker[charId];
    return null;
  }

  function getAllMagicVoiceIds() {
    const ids = [];
    const seen = {};
    const skins = ['classic', 'rainbow', 'elsa', 'rapunzel', 'wizard', 'aurora'];
    function pushLines(lines) {
      if (!Array.isArray(lines)) return;
      for (let k = 0; k < lines.length; k++) {
        const vid = lines[k] && lines[k].voiceId;
        if (vid && !seen[vid]) {
          seen[vid] = true;
          ids.push(vid);
        }
      }
    }
    for (let i = 0; i < NPC_POOL.length; i++) {
      const cid = NPC_POOL[i].charId;
      for (let s = 0; s < skins.length; s++) {
        const lines = getMagicLines(cid, skins[s]);
        if (Array.isArray(lines)) {
          pushLines(lines);
        } else if (lines && typeof lines === 'object') {
          Object.keys(lines).forEach(function (key) {
            pushLines(lines[key]);
          });
        }
      }
    }
    return ids;
  }

  function spawnWalker(plot, opts) {
    const o = opts || {};
    if (!plot || plot.walkers.length >= MAX_ACTIVE_WALKERS) return null;

    const usedIds = {};
    const blockedLanes = {};
    for (let i = 0; i < plot.walkers.length; i++) {
      const w = plot.walkers[i];
      usedIds[w.charId] = true;
      if (o.avoidAllOccupiedLanes || w.x > GRID.RIGHT - 210) {
        blockedLanes[w.row] = true;
      }
    }

    const availableNpcs = NPC_POOL.filter(function (entry) {
      return !usedIds[entry.charId];
    });
    if (availableNpcs.length === 0) return null;

    const openLanes = [];
    for (let r = 0; r < GRID.ROWS; r++) {
      if (!blockedLanes[r]) openLanes.push(r);
    }
    if (openLanes.length === 0) return null;

    const npc = availableNpcs[Math.floor(Math.random() * availableNpcs.length)];
    const row = o.row != null ? o.row : openLanes[Math.floor(Math.random() * openLanes.length)];
    const startX = o.x != null ? o.x : GRID.RIGHT + 54;
    const walker = {
      uid: plot.nextUid++,
      charId: npc.charId,
      size: npc.size,
      speed: npc.speed,
      row: row,
      x: startX,
      y: GRID.laneY(row),
      walkPhase: Math.random() * Math.PI * 2,
      paused: false,
      enchantedBy: {}
    };
    plot.walkers.push(walker);
    return walker;
  }

  function computeSortRow(y) {
    const raw = (y - GRID.TOP + 12) / GRID.CELL_H - 1;
    return Math.max(0, Math.min(GRID.ROWS - 1, Math.round(raw)));
  }

  function selectPrincess(plot, id, opts) {
    if (!plot || !id) return false;
    const found = plot.princesses.find(function (p) { return p.id === id; });
    if (!found) return false;
    plot.selectedId = found.id;
    if ((!opts || opts.syncEngine !== false) && window.LydiaGame.Engine && typeof window.LydiaGame.Engine.setSkin === 'function') {
      window.LydiaGame.Engine.setSkin(found.skin, { playSound: false, notifyLevel: false });
    }
    return true;
  }

  function onSkinChanged(plotCtx, skinId) {
    const plot = plotCtx && plotCtx.state && plotCtx.state.plot;
    if (!plot || !Array.isArray(plot.princesses)) return;
    const match = plot.princesses.find(function (p) { return p.skin === skinId; });
    if (match) {
      selectPrincess(plot, match.id, { syncEngine: false });
    }
  }

  function getSquadMembers(state) {
    const plot = state && state.plot;
    if (!plot || !Array.isArray(plot.princesses)) return [];
    return plot.princesses.map(function (p) {
      return { id: p.id, skin: p.skin, name: p.name, accent: p.accent };
    });
  }

  function getSelectedSquadId(state) {
    return (state && state.plot && state.plot.selectedId) || null;
  }

  function onSelectSquadMember(plotCtx, id) {
    const state = plotCtx && plotCtx.state;
    const plot = state && state.plot;
    if (!selectPrincess(plot, id)) return;
    if (state.dialogue.blocking || PlotHelpers.hasActiveSkinEgg(state)) return;
    if (plotCtx.audio && typeof plotCtx.audio.playHint === 'function') {
      plotCtx.audio.playHint();
    }
    const sel = plot.princesses.find(function (p) { return p.id === id; });
    if (sel) {
      plotCtx.setPassiveDialogue('lydia', '已切换为' + sel.name + '！点击草坪格子让她走过去吧。');
    }
  }

  function onPointerMove(plotCtx, pt) {
    const plot = plotCtx && plotCtx.state && plotCtx.state.plot;
    if (!plot) return;
    plot.hoverCell = pt ? GRID.hitTest(pt.x, pt.y) : null;
  }

  function onPointerDown(plotCtx, pt) {
    const state = plotCtx.state;
    const plot = state.plot;
    const cell = GRID.hitTest(pt.x, pt.y);
    if (!cell) return true;

    // Clicking on another princess switches control directly to her
    for (let i = 0; i < plot.princesses.length; i++) {
      const p = plot.princesses[i];
      if (p.id !== plot.selectedId && p.targetRow === cell.row && p.targetCol === cell.col) {
        selectPrincess(plot, p.id);
        state.tapRipple = {
          x: p.x,
          y: p.y + 4,
          life: 0.42,
          maxLife: 0.42,
          isHotspot: true
        };
        if (!state.dialogue.blocking && !PlotHelpers.hasActiveSkinEgg(state)) {
          if (plotCtx.audio && typeof plotCtx.audio.playHint === 'function') {
            plotCtx.audio.playHint();
          }
          plotCtx.setPassiveDialogue('lydia', '已切换为' + p.name + '！点击草坪格子让她走过去吧。');
        }
        return true;
      }
    }

    // Move currently selected princess to the clicked grid cell
    const sel = plot.princesses.find(function (p) { return p.id === plot.selectedId; });
    if (sel) {
      const activeEgg = PlotHelpers.getActiveSkinEgg(state);
      const isCastingSel = Boolean(activeEgg && activeEgg.casterId === sel.poseId);
      sel.targetRow = cell.row;
      sel.targetCol = cell.col;
      sel.targetX = GRID.cellCenterX(cell.col);
      sel.targetY = GRID.laneY(cell.row);
      const dist = Math.hypot(sel.targetX - sel.x, sel.targetY - sel.y);
      if (dist > 4) {
        sel.walking = true;
        if (!isCastingSel) {
          sel.animState = 'walk';
          if (Math.abs(sel.targetX - sel.x) > 4) {
            sel.faceDir = sel.targetX >= sel.x ? 1 : -1;
          }
        }
      }
      state.tapRipple = {
        x: sel.targetX,
        y: sel.targetY + 4,
        life: 0.42,
        maxLife: 0.42,
        isHotspot: false
      };
    }
    return true;
  }

  function updatePrincesses(plotCtx, dt) {
    const plot = plotCtx.state.plot;
    const princesses = plot.princesses;
    const activeEgg = PlotHelpers.getActiveSkinEgg(plotCtx.state);

    for (let i = 0; i < princesses.length; i++) {
      const p = princesses[i];
      const isCasting = Boolean(activeEgg && activeEgg.casterId === p.poseId);
      if (!isCasting && p.walking) {
        const dx = p.targetX - p.x;
        const dy = p.targetY - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= 4) {
          p.x = p.targetX;
          p.y = p.targetY;
          p.row = p.targetRow;
          p.col = p.targetCol;
          p.sortRow = p.row;
          p.walking = false;
          p.animState = 'idle';
          p.faceDir = 1;
          p.motion.speedNorm = 0;
          p.motion.lean *= 0.6;
        } else {
          const step = Math.min(dist, PRINCESS_SPEED * dt);
          p.x += (dx / dist) * step;
          p.y += (dy / dist) * step;
          p.sortRow = computeSortRow(p.y);
          p.walkPhase += dt * 11.5;
          p.motion.speedNorm = 0.85;
          p.motion.lean = 0.055;
          if (Math.abs(dx) > 4) {
            p.faceDir = dx >= 0 ? 1 : -1;
          }
          p.stepTimer -= dt;
          if (p.stepTimer <= 0) {
            if (plotCtx.audio && typeof plotCtx.audio.playFootstep === 'function') {
              plotCtx.audio.playFootstep('grass');
            }
            p.stepTimer = 0.28;
          }
        }
      } else {
        p.motion.speedNorm *= Math.max(0, 1 - dt * 10);
        p.motion.lean *= Math.max(0, 1 - dt * 10);
        p.motion.hairLag *= Math.max(0, 1 - dt * 10);
        p.motion.skirtSway *= Math.max(0, 1 - dt * 10);
      }
    }
  }

  function findEncounter(plot) {
    let best = null;
    let bestDist = Infinity;
    for (let i = 0; i < plot.walkers.length; i++) {
      const w = plot.walkers[i];
      if (w.x < GRID.LEFT + 10 || w.x > GRID.RIGHT + 8) continue;
      for (let j = 0; j < plot.princesses.length; j++) {
        const p = plot.princesses[j];
        if (w.enchantedBy[p.skin]) continue;
        if (Math.abs(p.y - w.y) > 38) continue;
        const dx = w.x - p.x;
        if (dx >= -22 && dx <= 96) {
          const dist = Math.abs(dx);
          if (dist < bestDist) {
            bestDist = dist;
            best = { princess: p, walker: w };
          }
        }
      }
    }
    return best;
  }

  function startEncounter(plotCtx, princess, walker) {
    const C = window.LydiaGame.Constants;
    const plot = plotCtx.state.plot;
    const lines = getMagicLines(walker.charId, princess.skin);
    if (!lines) return;

    walker.enchantedBy[princess.skin] = true;
    walker.paused = true;
    princess.faceDir = walker.x >= princess.x ? 1 : -1;
    princess.animState = princess.skin === 'rapunzel' ? 'happy' : 'idle';
    plot.encounters += 1;

    PlotHelpers.startSkinMagicEgg(plotCtx, {
      kind: princess.skin,
      charId: walker.charId,
      casterId: princess.poseId,
      casterX: princess.x / GRID.LANE_SCALE,
      casterY: C.WALK_Y,
      targetX: walker.x / GRID.LANE_SCALE,
      targetY: C.WALK_Y,
      particleX: walker.x,
      particleY: walker.y - (walker.size === 'child' ? 50 : 82),
      skipLydiaNudge: true,
      size: walker.size,
      lines: lines,
      dialogueOpts: { autoFinishWhenSilent: true },
      onDone: function () {
        walker.paused = false;
        princess.animState = princess.walking ? 'walk' : 'idle';
        if (princess.walking && Math.abs(princess.targetX - princess.x) > 4) {
          princess.faceDir = princess.targetX >= princess.x ? 1 : -1;
        } else {
          princess.faceDir = 1;
        }
      }
    });
    if (plot.skinEgg) {
      plot.skinEgg.walkerUid = walker.uid;
    }
  }

  function onUpdate(plotCtx, dt) {
    const state = plotCtx.state;
    const plot = state.plot;
    if (state.phase !== 'playing') return true;

    const magicActive = PlotHelpers.stepSkinMagicEgg(plotCtx, dt);
    updatePrincesses(plotCtx, dt);

    if (!magicActive) {
      // Advance walkers from right to left
      for (let i = plot.walkers.length - 1; i >= 0; i--) {
        const w = plot.walkers[i];
        if (!w.paused) {
          w.x -= w.speed * dt;
          w.walkPhase += dt * (w.size === 'child' ? 9.2 : 7.8);
        }
        if (w.x < GRID.LEFT - 90) {
          plot.walkers.splice(i, 1);
        }
      }

      // Periodically spawn a new unique NPC onto an open lane
      plot.spawnTimer -= dt;
      if (plot.spawnTimer <= 0) {
        spawnWalker(plot);
        plot.spawnTimer = 2.0 + Math.random() * 1.8;
      }

      // Trigger magic + dialogue when a princess meets an unenchanted walker on her lane
      if (!state.dialogue.blocking) {
        const hit = findEncounter(plot);
        if (hit) {
          startEncounter(plotCtx, hit.princess, hit.walker);
        }
      }
    }

    return true;
  }

  function onStart(plotCtx) {
    const plot = plotCtx.state.plot;
    onSkinChanged(plotCtx, plotCtx.state.skin);
    // Start with 2 distinct visitors strolling in immediately so the garden feels alive
    spawnWalker(plot, { row: 1, x: GRID.cellCenterX(6) + 28, avoidAllOccupiedLanes: true });
    spawnWalker(plot, { row: 3, x: GRID.cellCenterX(7) + 46, avoidAllOccupiedLanes: true });
    plot.spawnTimer = 2.2;
    plotCtx.setPassiveDialogue('lydia', '点击左上角头像切换六位角色，点击草坪格子移动，施展魔法打招呼吧！');
  }

  const rooms = {
    magic_garden: {
      id: 'magic_garden',
      label: '魔法花园',
      surface: 'grass',
      walkBounds: { minX: GRID.LEFT + 40, maxX: GRID.RIGHT - 40 },
      hotspots: []
    }
  };

  const LevelSpecial = {
    id: 101,
    meta: {
      numLabel: '特别关一',
      title: '🌸 魔法花园',
      cardClass: 'level-card-special',
      isSpecial: true
    },
    initialRoom: 'magic_garden',
    initialSpawnX: GRID.cellCenterX(1),
    rooms: rooms,
    createPlotState: createPlotState,
    createInitialCharacters: function () { return {}; },
    getBgmTheme: function () { return 'magic_garden'; },
    getTimeOfDay: function () { return 'morning'; },
    getMainTask: function () { return null; },
    getSquadMembers: getSquadMembers,
    getSelectedSquadId: getSelectedSquadId,
    onSelectSquadMember: onSelectSquadMember,
    onSkinChanged: onSkinChanged,
    onPointerDown: onPointerDown,
    onPointerMove: onPointerMove,
    allowPointerDuringDialogue: true,
    isInputBlocked: function () {
      return false;
    },
    getInitialVoiceIds: function () {
      return ['classicBombWeirdUncle', 'wizardAnimalFrog', 'wizardAnimalCat', 'l2TeacherRainbowXray', 'l2TeacherElsaFreeze', 'l2TeacherRapunzelHair'];
    },
    getAllVoiceIds: function () {
      return getAllMagicVoiceIds();
    },
    getCompletionConfig: function () {
      return { title: '魔法花园好玩吗？', nextLevelId: 1 };
    },
    renderScene: Scene.render,
    onStart: onStart,
    onUpdate: onUpdate,
    _debug: {
      GRID: GRID,
      NPC_POOL: NPC_POOL,
      MAX_ACTIVE_WALKERS: MAX_ACTIVE_WALKERS,
      spawnWalker: spawnWalker,
      findEncounter: findEncounter
    }
  };

  window.LydiaGame.Content.LevelSpecial = LevelSpecial;
  window.LydiaGame.Content.Level4 = LevelSpecial;
})();
