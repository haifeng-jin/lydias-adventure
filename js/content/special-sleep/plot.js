(function () {
  window.LydiaGame = window.LydiaGame || {};
  window.LydiaGame.Content = window.LydiaGame.Content || {};

  const Scene = window.LydiaGame.Scenes.SpecialSleep;
  const GRID = Scene.GRID;

  const HERO_SPEED = 540; // Nimble princess glide speed across the staggered magic lawn
  const INSTANT_CAST_RANGE = 86;
  const CAST_DURATION = 0.38;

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

  const WIZARD_ANIMALS = ['frog', 'cat', 'pig', 'bunny', 'owl', 'dog', 'duck'];

  const SKIN_BUTTONS = [
    { id: 'classic', skin: 'classic', name: '可爱宝贝', accent: '#ef8354' },
    { id: 'wizard', skin: 'wizard', name: '魔法少女', accent: '#9b2936' },
    { id: 'rapunzel', skin: 'rapunzel', name: '长发公主', accent: '#d99826' },
    { id: 'elsa', skin: 'elsa', name: '艾莎公主', accent: '#2aa8d8' },
    { id: 'rainbow', skin: 'rainbow', name: '彩虹公主', accent: '#e82c8b' },
    { id: 'aurora', skin: 'aurora', name: '睡美人', accent: '#d84a83' }
  ];

  const EFFECT_FEEDBACK = {
    classic: { label: '变成了搞笑怪叔叔', colors: ['#b892e6', '#ffe484', '#d8d0e4', '#ffffff'] },
    wizard: { label: '变成了可爱小动物', colors: ['#ff94aa', '#ffe57f', '#a6f0b0', '#ffffff'] },
    rapunzel: { label: '被金色长发包起来啦', colors: ['#ffe47a', '#f2b830', '#fff7cc', '#ffffff'] },
    elsa: { label: '被冻成亮晶晶小冰雕啦', colors: ['#8ee4ff', '#d4f6ff', '#5ec8f2', '#ffffff'] },
    rainbow: { label: '被彩虹透视眼照亮啦', colors: ['#ff6b9a', '#ffe45c', '#5ce28a', '#59b8ff', '#b57cff'] },
    aurora: { label: '睡着打呼噜啦', colors: ['#ff8fc8', '#ffe484', '#e0b3ff', '#ffffff'] }
  };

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

  function buildStaggeredGrid() {
    // Count occupied alternating checkerboard squares (56 total for 7 x 16)
    let total = 0;
    for (let r = 0; r < GRID.ROWS; r++) {
      for (let c = 0; c < GRID.COLS; c++) {
        if (GRID.isOccupiedCell(r, c)) total += 1;
      }
    }

    // Guarantee balanced representation of all 11 cast members across the lawn
    const fullCycles = Math.floor(total / CHARACTER_POOL.length);
    const flat = [];
    for (let i = 0; i < total; i++) {
      const def = i < CHARACTER_POOL.length * fullCycles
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
        if (!GRID.isOccupiedCell(r, c)) {
          rowArr.push(null);
          continue;
        }
        const def = flat[idx++];
        rowArr.push({
          uid: idx,
          row: r,
          col: c,
          charId: def.charId,
          size: def.size,
          x: GRID.cellCenterX(c),
          y: GRID.laneY(r),
          faceDir: Math.random() < 0.5 ? -1 : 1,
          bobPhase: Math.random() * Math.PI * 2,
          effect: null,     // null | 'classic' | 'wizard' | 'rapunzel' | 'elsa' | 'rainbow' | 'aurora'
          animalId: null    // 'frog' | 'cat' | 'pig' | 'bunny' | 'owl' | 'dog' | 'duck' when effect === 'wizard'
        });
      }
      grid.push(rowArr);
    }
    return { grid: grid, totalPeople: total };
  }

  function recountEffects(plot) {
    const counts = { classic: 0, wizard: 0, rapunzel: 0, elsa: 0, rainbow: 0, aurora: 0 };
    const grid = plot.grid || [];
    for (let r = 0; r < grid.length; r++) {
      const row = grid[r];
      for (let c = 0; c < row.length; c++) {
        const eff = row[c] && row[c].effect;
        if (eff && counts[eff] != null) counts[eff] += 1;
      }
    }
    plot.counts = counts;
    return counts;
  }

  function pickRandomAnimal(prevAnimalId) {
    const pool = prevAnimalId
      ? WIZARD_ANIMALS.filter(function (id) { return id !== prevAnimalId; })
      : WIZARD_ANIMALS;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function computeSortRow(y) {
    const raw = (y - GRID.TOP + 8) / GRID.CELL_H - 1;
    return Math.max(0, Math.min(GRID.ROWS - 1, Math.round(raw)));
  }

  function createPlotState() {
    const midRow = Math.floor(GRID.ROWS / 2);
    const startY = GRID.laneY(midRow);
    const built = buildStaggeredGrid();
    return {
      grid: built.grid,
      totalPeople: built.totalPeople,
      counts: { classic: 0, wizard: 0, rapunzel: 0, elsa: 0, rainbow: 0, aurora: 0 },
      castTotal: 0,
      hero: {
        x: 68,
        y: startY,
        targetX: 68,
        targetY: startY,
        sortRow: midRow,
        faceDir: 1,
        walking: false,
        animTimer: 0,
        walkPhase: 0,
        stepTimer: 0,
        motion: { speedNorm: 0, lean: 0, hairLag: 0, skirtSway: 0 }
      },
      hoverCell: null,
      pendingTarget: null,
      activeCast: null
    };
  }

  function playCastSfx(audio, skin) {
    if (!audio) return;
    if (skin === 'classic') {
      if (audio.playSfx) {
        audio.playSfx('bombThrow');
        audio.playSfx('smokePop');
      }
    } else if (skin === 'wizard') {
      if (audio.playSfx) {
        audio.playSfx('wandCast');
        audio.playSfx('transfigurePop');
      }
    } else if (skin === 'elsa') {
      if (audio.playSfx) audio.playSfx('iceMagic');
    } else if (skin === 'rainbow') {
      if (audio.playSfx) audio.playSfx('xrayScan');
    } else if (skin === 'aurora') {
      if (audio.playSfx) audio.playSfx('sleepMagic');
      if (audio.playSnore) audio.playSnore();
    } else if (audio.playPickup) {
      audio.playPickup();
    }
  }

  function castMagicAt(plotCtx, person) {
    const state = plotCtx.state;
    const plot = state.plot;
    if (!person || !plot) return false;

    const skin = state.skin || 'classic';
    const hero = plot.hero;
    hero.walking = false;
    hero.faceDir = person.x >= hero.x ? 1 : -1;
    plot.pendingTarget = null;

    // Overwrite the person's state directly into the newly cast magic state!
    // Switching from classic (怪叔叔) or wizard (动物) to aurora/elsa/rapunzel/rainbow
    // automatically restores the original character AND applies the new magic state!
    person.effect = skin;
    if (skin === 'wizard') {
      person.animalId = pickRandomAnimal(person.animalId);
    } else {
      person.animalId = null;
    }

    plot.castTotal += 1;
    recountEffects(plot);

    plot.activeCast = {
      kind: skin,
      target: person,
      timer: 0,
      duration: CAST_DURATION
    };

    const fb = EFFECT_FEEDBACK[skin] || EFFECT_FEEDBACK.aurora;
    const headY = person.y - (person.size === 'child' ? 38 : 52);
    plotCtx.spawnPickupParticles(person.x, headY, fb.colors);
    playCastSfx(plotCtx.audio, skin);

    if (plotCtx.setPassiveDialogue) {
      const def = SKIN_BUTTONS.find(function (b) { return b.skin === skin; });
      const skinName = def ? def.name : 'Lydia';
      plotCtx.setPassiveDialogue('lydia', skinName + '施展魔法，对方' + fb.label + '！随时可以切换其他造型再变一次哦！');
    }
    return true;
  }

  function getSquadMembers() {
    return SKIN_BUTTONS.slice();
  }

  function getSelectedSquadId(state) {
    return (state && state.skin) || 'classic';
  }

  function onSelectSquadMember(plotCtx, id) {
    const def = SKIN_BUTTONS.find(function (b) { return b.id === id; });
    if (!def) return;
    if (window.LydiaGame.Engine && typeof window.LydiaGame.Engine.setSkin === 'function') {
      window.LydiaGame.Engine.setSkin(def.skin, { playSound: true, notifyLevel: false });
    }
    if (plotCtx && plotCtx.setPassiveDialogue) {
      plotCtx.setPassiveDialogue('lydia', '已切换为' + def.name + '！点击草坪上的任意小伙伴施展魔法吧！');
    }
  }

  function onSkinChanged(plotCtx, skinId) {
    const def = SKIN_BUTTONS.find(function (b) { return b.skin === skinId; });
    if (def && plotCtx && plotCtx.setPassiveDialogue && plotCtx.state && plotCtx.state.phase === 'playing') {
      plotCtx.setPassiveDialogue('lydia', '已切换为' + def.name + '！点击草坪上的任意小伙伴施展魔法吧！');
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
    if (!plot) return true;

    const cell = GRID.hitTest(pt.x, pt.y);
    if (!cell) return true;

    const person = plot.grid && plot.grid[cell.row] && plot.grid[cell.row][cell.col];
    if (!person) return true;

    state.tapRipple = {
      x: person.x,
      y: person.y + 2,
      life: 0.42,
      maxLife: 0.42,
      isHotspot: true
    };

    const hero = plot.hero;
    const distNow = Math.hypot(person.x - hero.x, person.y - hero.y);
    if (distNow <= INSTANT_CAST_RANGE) {
      castMagicAt(plotCtx, person);
      return true;
    }

    // Walk Lydia swiftly into the adjacent empty checkerboard square beside the clicked person!
    const preferLeft = person.col >= GRID.COLS - 1 ? true : (hero.x <= person.x);
    const standOffset = preferLeft ? -56 : 56;
    const standX = Math.max(44, Math.min(1254, person.x + standOffset));
    hero.targetX = standX;
    hero.targetY = person.y;
    hero.walking = true;
    hero.faceDir = standX >= hero.x ? 1 : -1;
    plot.pendingTarget = person;
    return true;
  }

  function onUpdate(plotCtx, dt) {
    const state = plotCtx.state;
    const plot = state.plot;
    if (state.phase !== 'playing' || !plot) return true;

    // Advance active magic cast beam
    if (plot.activeCast) {
      plot.activeCast.timer += dt;
      if (plot.activeCast.timer >= plot.activeCast.duration) {
        plot.activeCast = null;
      }
    }

    // Move Lydia smoothly toward her clicked target (endless sandbox — never ends!)
    const hero = plot.hero;
    if (hero && hero.walking) {
      const dx = hero.targetX - hero.x;
      const dy = hero.targetY - hero.y;
      const dist = Math.hypot(dx, dy);
      const step = Math.min(dist, HERO_SPEED * dt);

      if (dist <= 6) {
        hero.x = hero.targetX;
        hero.y = hero.targetY;
        hero.sortRow = computeSortRow(hero.y);
        hero.walking = false;
        hero.motion.speedNorm = 0;
        hero.motion.lean *= 0.5;
        if (plot.pendingTarget) {
          castMagicAt(plotCtx, plot.pendingTarget);
        }
      } else {
        hero.x += (dx / dist) * step;
        hero.y += (dy / dist) * step;
        hero.sortRow = computeSortRow(hero.y);
        hero.walkPhase += dt * 13.5;
        hero.motion.speedNorm = 0.92;
        hero.motion.lean = 0.06;
        if (Math.abs(dx) > 3) {
          hero.faceDir = dx >= 0 ? 1 : -1;
        }
        hero.stepTimer -= dt;
        if (hero.stepTimer <= 0) {
          if (plotCtx.audio && typeof plotCtx.audio.playFootstep === 'function') {
            plotCtx.audio.playFootstep('grass');
          }
          hero.stepTimer = 0.22;
        }
      }
    } else if (hero) {
      hero.motion.speedNorm *= Math.max(0, 1 - dt * 10);
      hero.motion.lean *= Math.max(0, 1 - dt * 10);
      hero.motion.hairLag *= Math.max(0, 1 - dt * 10);
      hero.motion.skirtSway *= Math.max(0, 1 - dt * 10);
    }

    return true;
  }

  function onStart(plotCtx) {
    const D = getDialogs();
    const line = D.start && D.start[0];
    if (line) {
      if (plotCtx.setPassiveDialogue) {
        plotCtx.setPassiveDialogue(line.speaker || 'lydia', line.text);
      }
      if (plotCtx.audio && typeof plotCtx.audio.playVoice === 'function' && line.voiceId) {
        plotCtx.audio.playVoice(line.voiceId);
      }
    }
  }

  const rooms = {
    magic_lawn_100: {
      id: 'magic_lawn_100',
      label: '魔法大草坪',
      surface: 'grass',
      walkBounds: { minX: 44, maxX: 1254 },
      hotspots: []
    }
  };

  const LevelSpecialSleep = {
    id: 8,
    meta: {
      numLabel: '特别关二',
      title: '✨ 魔法大草坪',
      cardClass: 'level-card-sleep100',
      isSpecial: true
    },
    initialRoom: 'magic_lawn_100',
    initialSpawnX: 68,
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
    isInputBlocked: function () { return false; },
    getInitialVoiceIds: function () {
      return ['l8MagicLawnStart'];
    },
    getAllVoiceIds: function () {
      const Meta = window.LydiaGame.Content.CharactersMeta;
      const D = window.LydiaGame.Content.SpecialSleepDialogues;
      return Meta && typeof Meta.collectVoiceIds === 'function' ? Meta.collectVoiceIds(D) : [];
    },
    getCompletionConfig: function () {
      return { title: '魔法大草坪好玩吗？', nextLevelId: 7 };
    },
    renderScene: Scene.render,
    onStart: onStart,
    onUpdate: onUpdate,
    _debug: {
      GRID: GRID,
      CHARACTER_POOL: CHARACTER_POOL,
      WIZARD_ANIMALS: WIZARD_ANIMALS,
      castMagicAt: castMagicAt
    }
  };

  window.LydiaGame.Content.LevelSpecialSleep = LevelSpecialSleep;
})();
