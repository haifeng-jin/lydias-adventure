(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  const Scene = window.LydiaGame.Scenes.SpecialSleep;
  const GRID = Scene.GRID;

  const AURORA_SPEED = 540; // Nimble princess glide speed across the 10x10 lawn
  const INSTANT_CAST_RANGE = 76;
  const CAST_DURATION = 0.36;

  // All 11 existing human characters from across Lydia's Adventure!
  const CHARACTER_POOL = [
    { charId: 'mom', size: 'adult' },
    { charId: 'dad', size: 'adult' },
    { charId: 'teacher', size: 'adult' },
    { charId: 'sarah', size: 'adult' },
    { charId: 'sonali', size: 'adult' },
    { charId: 'sherry', size: 'child' },
    { charId: 'joyce', size: 'child' },
    { charId: 'friend', size: 'child' },
    { charId: 'fanfan', size: 'child' },
    { charId: 'linlin', size: 'child' },
    { charId: 'misoOwner', size: 'adult' }
  ];

  function getDialogs() {
    const D = window.LydiaGame.Content.SpecialSleepDialogues;
    return (D && D.dialogues) || {};
  }

  function shuffleInPlace(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function buildRandom100Grid() {
    // Build a balanced random pool of 100 people drawn from existing characters (duplicates allowed!)
    const total = GRID.ROWS * GRID.COLS;
    const flat = [];
    for (let i = 0; i < total; i++) {
      // Guarantee every character appears multiple times + fill remainder randomly
      const def = i < CHARACTER_POOL.length * 8
        ? CHARACTER_POOL[i % CHARACTER_POOL.length]
        : CHARACTER_POOL[Math.floor(Math.random() * CHARACTER_POOL.length)];
      flat.push(def);
    }
    shuffleInPlace(flat);

    const grid = [];
    let idx = 0;
    for (let r = 0; r < GRID.ROWS; r++) {
      const rowArr = [];
      for (let c = 0; c < GRID.COLS; c++) {
        const def = flat[idx++];
        rowArr.push({
          uid: r * GRID.COLS + c + 1,
          row: r,
          col: c,
          charId: def.charId,
          size: def.size,
          x: GRID.cellCenterX(c),
          y: GRID.laneY(r),
          faceDir: Math.random() < 0.5 ? -1 : 1,
          bobPhase: Math.random() * Math.PI * 2,
          asleep: false,
          sleepTime: 0
        });
      }
      grid.push(rowArr);
    }
    return grid;
  }

  function computeSortRow(y) {
    const raw = (y - GRID.TOP + 7) / GRID.CELL_H - 1;
    return Math.max(0, Math.min(GRID.ROWS - 1, Math.round(raw)));
  }

  function createPlotState() {
    const startY = GRID.laneY(4);
    return {
      grid: buildRandom100Grid(),
      totalPeople: GRID.ROWS * GRID.COLS,
      asleepCount: 0,
      aurora: {
        x: 68,
        y: startY,
        targetX: 68,
        targetY: startY,
        sortRow: 4,
        faceDir: 1,
        walking: false,
        animTimer: 0,
        walkPhase: 0,
        stepTimer: 0,
        motion: { speedNorm: 0, lean: 0, hairLag: 0, skirtSway: 0 }
      },
      hoverCell: null,
      pendingTarget: null,
      activeCast: null,
      milestonesSpoken: {},
      completed: false,
      victoryTimer: 0
    };
  }

  function playNonBlockingVoice(plotCtx, key) {
    const D = getDialogs();
    const arr = D[key];
    const line = arr && arr[0];
    if (!line) return;
    if (plotCtx.setPassiveDialogue) {
      plotCtx.setPassiveDialogue(line.speaker || 'lydia', line.text);
    }
    if (plotCtx.audio && typeof plotCtx.audio.playVoice === 'function' && line.voiceId) {
      plotCtx.audio.playVoice(line.voiceId);
    }
  }

  function spawnVictoryFireworks(plotCtx) {
    const colors = ['#ff85bc', '#ffe382', '#d7a6ff', '#8be4ff', '#ffffff'];
    for (let i = 0; i < 9; i++) {
      const fx = GRID.LEFT + 80 + ((i * 137) % (GRID.RIGHT - GRID.LEFT - 160));
      const fy = GRID.TOP + 60 + ((i * 97) % (GRID.BOTTOM - GRID.TOP - 120));
      plotCtx.spawnPickupParticles(fx, fy, colors);
    }
  }

  function castSleepAt(plotCtx, person) {
    const state = plotCtx.state;
    const plot = state.plot;
    if (!person || person.asleep || plot.completed) return false;

    const aurora = plot.aurora;
    aurora.walking = false;
    aurora.faceDir = person.x >= aurora.x ? 1 : -1;
    plot.pendingTarget = null;

    // Permanent sleep — once asleep, they stay asleep forever!
    person.asleep = true;
    person.sleepTime = 0;
    plot.asleepCount += 1;

    plot.activeCast = {
      target: person,
      timer: 0,
      duration: CAST_DURATION
    };

    // Rosy-gold stardust burst & cozy snore + sleep magic chimes
    const headY = person.y - (person.size === 'child' ? 38 : 52);
    plotCtx.spawnPickupParticles(person.x, headY, ['#ff8fc8', '#ffe484', '#e0b3ff', '#ffffff']);
    if (plotCtx.audio) {
      if (typeof plotCtx.audio.playSfx === 'function') {
        plotCtx.audio.playSfx('sleepMagic');
      }
      if (typeof plotCtx.audio.playSnore === 'function') {
        plotCtx.audio.playSnore();
      }
    }

    // Milestone celebrations (non-blocking so tapping stays ultra-responsive!)
    const count = plot.asleepCount;
    if (count >= plot.totalPeople) {
      plot.completed = true;
      plot.victoryTimer = 0;
      spawnVictoryFireworks(plotCtx);
      playNonBlockingVoice(plotCtx, 'victory');
    } else if (count === 25 && !plot.milestonesSpoken[25]) {
      plot.milestonesSpoken[25] = true;
      playNonBlockingVoice(plotCtx, 'milestone25');
    } else if (count === 50 && !plot.milestonesSpoken[50]) {
      plot.milestonesSpoken[50] = true;
      playNonBlockingVoice(plotCtx, 'milestone50');
    } else if (count === 75 && !plot.milestonesSpoken[75]) {
      plot.milestonesSpoken[75] = true;
      playNonBlockingVoice(plotCtx, 'milestone75');
    } else if (count === 90 && !plot.milestonesSpoken[90]) {
      plot.milestonesSpoken[90] = true;
      playNonBlockingVoice(plotCtx, 'milestone90');
    } else if (plotCtx.setPassiveDialogue) {
      const remaining = plot.totalPeople - count;
      plotCtx.setPassiveDialogue('lydia', '睡美人已经哄睡 ' + count + ' / ' + plot.totalPeople + ' 个人啦，还剩 ' + remaining + ' 位醒着哦！');
    }

    return true;
  }

  function onPointerMove(plotCtx, pt) {
    const plot = plotCtx && plotCtx.state && plotCtx.state.plot;
    if (!plot) return;
    plot.hoverCell = pt ? GRID.hitTest(pt.x, pt.y) : null;
  }

  function onPointerDown(plotCtx, pt) {
    const state = plotCtx.state;
    const plot = state.plot;
    if (!plot || plot.completed) return true;

    const cell = GRID.hitTest(pt.x, pt.y);
    if (!cell) return true;

    const person = plot.grid && plot.grid[cell.row] && plot.grid[cell.row][cell.col];
    if (!person) return true;

    state.tapRipple = {
      x: person.x,
      y: person.y + 2,
      life: 0.42,
      maxLife: 0.42,
      isHotspot: !person.asleep
    };

    // Already asleep -> stays peacefully asleep forever (never wakes up!)
    if (person.asleep) {
      const headY = person.y - (person.size === 'child' ? 38 : 52);
      plotCtx.spawnPickupParticles(person.x, headY, ['#e6c4ff', '#ffd2eb', '#ffffff']);
      return true;
    }

    const aurora = plot.aurora;
    const distNow = Math.hypot(person.x - aurora.x, person.y - aurora.y);
    if (distNow <= INSTANT_CAST_RANGE) {
      castSleepAt(plotCtx, person);
      return true;
    }

    // Walk Aurora swiftly right next to the clicked awake person!
    const standOffset = aurora.x <= person.x ? -44 : 44;
    const standX = Math.max(44, Math.min(1254, person.x + standOffset));
    aurora.targetX = standX;
    aurora.targetY = person.y;
    aurora.walking = true;
    aurora.faceDir = standX >= aurora.x ? 1 : -1;
    plot.pendingTarget = person;
    return true;
  }

  function onUpdate(plotCtx, dt) {
    const state = plotCtx.state;
    const plot = state.plot;
    if (state.phase !== 'playing' || !plot) return true;

    // Enforce Sleeping Beauty skin exclusively
    if (state.skin !== 'aurora') {
      state.skin = 'aurora';
    }

    // Advance active sleep magic beam
    if (plot.activeCast) {
      plot.activeCast.timer += dt;
      if (plot.activeCast.timer >= plot.activeCast.duration) {
        plot.activeCast = null;
      }
    }

    // Victory celebration beat -> finishLevel()!
    if (plot.completed) {
      plot.victoryTimer += dt;
      if (plot.victoryTimer > 0.7 && plot.victoryTimer - dt <= 0.7) {
        spawnVictoryFireworks(plotCtx);
      }
      if (plot.victoryTimer >= 2.0) {
        plotCtx.finishLevel();
      }
      return true;
    }

    // Move Aurora smoothly toward her clicked awake target
    const aurora = plot.aurora;
    if (aurora && aurora.walking) {
      const dx = aurora.targetX - aurora.x;
      const dy = aurora.targetY - aurora.y;
      const dist = Math.hypot(dx, dy);
      const step = Math.min(dist, AURORA_SPEED * dt);

      if (dist <= 6) {
        aurora.x = aurora.targetX;
        aurora.y = aurora.targetY;
        aurora.sortRow = computeSortRow(aurora.y);
        aurora.walking = false;
        aurora.motion.speedNorm = 0;
        aurora.motion.lean *= 0.5;
        if (plot.pendingTarget && !plot.pendingTarget.asleep) {
          castSleepAt(plotCtx, plot.pendingTarget);
        } else {
          plot.pendingTarget = null;
        }
      } else {
        aurora.x += (dx / dist) * step;
        aurora.y += (dy / dist) * step;
        aurora.sortRow = computeSortRow(aurora.y);
        aurora.walkPhase += dt * 13.5;
        aurora.motion.speedNorm = 0.92;
        aurora.motion.lean = 0.06;
        if (Math.abs(dx) > 3) {
          aurora.faceDir = dx >= 0 ? 1 : -1;
        }
        aurora.stepTimer -= dt;
        if (aurora.stepTimer <= 0) {
          if (plotCtx.audio && typeof plotCtx.audio.playFootstep === 'function') {
            plotCtx.audio.playFootstep('grass');
          }
          aurora.stepTimer = 0.22;
        }
      }
    } else if (aurora) {
      aurora.motion.speedNorm *= Math.max(0, 1 - dt * 10);
      aurora.motion.lean *= Math.max(0, 1 - dt * 10);
      aurora.motion.hairLag *= Math.max(0, 1 - dt * 10);
      aurora.motion.skirtSway *= Math.max(0, 1 - dt * 10);
    }

    return true;
  }

  function onStart(plotCtx) {
    if (plotCtx && plotCtx.state) {
      plotCtx.state.skin = 'aurora';
    }
    playNonBlockingVoice(plotCtx, 'start');
  }

  const rooms = {
    sleep_lawn_100: {
      id: 'sleep_lawn_100',
      label: '百人沉睡草坪',
      surface: 'grass',
      walkBounds: { minX: 44, maxX: 1254 },
      hotspots: []
    }
  };

  const LevelSpecialSleep = {
    id: 8,
    forcedSkin: 'aurora',
    meta: {
      numLabel: '特别关二',
      title: '😴 百人沉睡草坪',
      cardClass: 'level-card-sleep100'
    },
    initialRoom: 'sleep_lawn_100',
    initialSpawnX: 68,
    rooms: rooms,
    createPlotState: createPlotState,
    createInitialCharacters: function () { return {}; },
    getBgmTheme: function () { return 'magic_garden'; },
    getTimeOfDay: function () { return 'morning'; },
    getMainTask: function () { return null; },
    getSquadMembers: function () { return []; },
    onPointerDown: onPointerDown,
    onPointerMove: onPointerMove,
    allowPointerDuringDialogue: true,
    isInputBlocked: function () { return false; },
    getInitialVoiceIds: function () {
      return ['l8SleepStart'];
    },
    getAllVoiceIds: function () {
      const Meta = window.LydiaGame.Content.CharactersMeta;
      const D = window.LydiaGame.Content.SpecialSleepDialogues;
      return Meta && typeof Meta.collectVoiceIds === 'function' ? Meta.collectVoiceIds(D) : [];
    },
    getCompletionConfig: function () {
      return {
        title: '特别关二通关！',
        desc: '睡美人成功用催眠魔法把 10 × 10 大草坪上的整整 100 个人全部哄睡着啦！',
        chips: ['👑 睡美人专属挑战', '😴 100 / 100 全部入睡'],
        nextLevelId: 7
      };
    },
    renderScene: Scene.render,
    onStart: onStart,
    onUpdate: onUpdate,
    _debug: {
      GRID: GRID,
      CHARACTER_POOL: CHARACTER_POOL,
      castSleepAt: castSleepAt
    }
  };

  window.LydiaGame.Content.LevelSpecialSleep = LevelSpecialSleep;
})();
